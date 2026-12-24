<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/security.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

$currentUser = requireAuth();
if (!isAdminRole($currentUser['role'] ?? null)) {
    jsonResponse(['error' => 'Accès réservé aux administrateurs.'], 403);
}

$isSuperAdmin = isSuperAdminRole($currentUser['role'] ?? null);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

function formatUserRow(array $row): array
{
    return [
        'id' => (string)$row['id'],
        'name' => $row['name'],
        'email' => $row['email'],
        'role' => $row['role'],
        'isActive' => (bool)$row['is_active'],
        'lastLoginAt' => !empty($row['last_login_at'])
            ? gmdate('Y-m-d\TH:i:s\Z', strtotime((string)$row['last_login_at']))
            : null,
        'createdAt' => gmdate('Y-m-d\TH:i:s\Z', strtotime((string)($row['created_at'] ?? 'now')) ?: time()),
    ];
}

try {
    $pdo = getDbConnection();

    if ($method === 'GET') {
        $stmt = $pdo->query(
            "SELECT id, name, email, role, is_active, last_login_at, created_at
             FROM users
             ORDER BY FIELD(role, 'super_admin', 'admin', 'redacteur'), id ASC"
        );
        $users = array_map('formatUserRow', $stmt->fetchAll());

        jsonResponse(['users' => $users]);
    }

    if ($method === 'POST') {
        $input = getJsonInput();
        $name = validateLength((string)($input['name'] ?? ''), 120, 'Le nom');
        $email = validateLength((string)($input['email'] ?? ''), 180, 'L\'email');
        $password = (string)($input['password'] ?? '');
        $requestedRole = (string)($input['role'] ?? 'redacteur');

        if ($requestedRole === 'super_admin') {
            jsonResponse(['error' => 'Impossible de créer un second Admin Principal.'], 403);
        }

        $role = ($requestedRole === 'admin') ? 'admin' : 'redacteur';

        if ($role === 'admin' && !$isSuperAdmin) {
            jsonResponse(['error' => 'Seul l\'Admin Principal peut créer un autre administrateur.'], 403);
        }

        if ($name === '' || $email === '' || strlen($password) < 8) {
            jsonResponse(['error' => 'Nom, email valide et mot de passe (8 caractères min.) requis.'], 422);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonResponse(['error' => 'Adresse email invalide.'], 422);
        }

        $check = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
        $check->execute(['email' => $email]);
        if ($check->fetch()) {
            jsonResponse(['error' => 'Un compte utilise déjà cette adresse email.'], 409);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO users (name, email, password_hash, role, must_change_password)
             VALUES (:name, :email, :password_hash, :role, 0)'
        );
        $stmt->execute([
            'name' => $name,
            'email' => $email,
            'password_hash' => password_hash($password, PASSWORD_BCRYPT),
            'role' => $role,
        ]);

        $newId = (int)$pdo->lastInsertId();
        recordAuditLog($pdo, (int)$currentUser['id'], $currentUser['email'], 'CREATE', 'users', (string)$newId, "$email ($role)");

        $fetch = $pdo->prepare('SELECT id, name, email, role, is_active, last_login_at, created_at FROM users WHERE id = :id');
        $fetch->execute(['id' => $newId]);

        jsonResponse(['user' => formatUserRow($fetch->fetch())], 201);
    }

    if ($method === 'PATCH' || $method === 'PUT') {
        if (!$isSuperAdmin) {
            jsonResponse(['error' => 'Seul l\'Admin Principal peut modifier les comptes de l\'équipe.'], 403);
        }

        $input = getJsonInput();
        $id = (int)($_GET['id'] ?? ($input['id'] ?? 0));
        $newRole = isset($input['role']) ? (string)$input['role'] : null;
        $newEmail = isset($input['email'])
            ? strtolower(validateLength((string)$input['email'], 180, 'E-mail'))
            : null;

        if ($id <= 0 || ($newRole === null && $newEmail === null)) {
            jsonResponse(['error' => 'Identifiant et champ à modifier requis.'], 422);
        }

        if ($newRole !== null && !in_array($newRole, ['admin', 'redacteur'], true)) {
            jsonResponse(['error' => 'Rôle invalide (admin ou redacteur uniquement).'], 422);
        }

        if ($newEmail !== null && ($newEmail === '' || !filter_var($newEmail, FILTER_VALIDATE_EMAIL))) {
            jsonResponse(['error' => 'Adresse e-mail invalide.'], 422);
        }

        $stmt = $pdo->prepare('SELECT id, email, role FROM users WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $target = $stmt->fetch();

        if (!$target) {
            jsonResponse(['error' => 'Utilisateur introuvable.'], 404);
        }

        if ($target['role'] === 'super_admin') {
            jsonResponse(['error' => 'Le compte Admin Principal ne peut pas être modifié depuis la liste d\'équipe.'], 403);
        }

        $updates = ['token_version = token_version + 1'];
        $params = ['id' => $id];
        $auditActions = [];

        if ($newRole !== null && $newRole !== $target['role']) {
            $updates[] = 'role = :role';
            $params['role'] = $newRole;
            $auditActions[] = "role: {$target['role']} -> $newRole";
        }

        if ($newEmail !== null && $newEmail !== strtolower((string)$target['email'])) {
            $dup = $pdo->prepare('SELECT id FROM users WHERE LOWER(email) = :email AND id != :id LIMIT 1');
            $dup->execute(['email' => $newEmail, 'id' => $id]);
            if ($dup->fetch()) {
                jsonResponse(['error' => 'Cette adresse e-mail est déjà utilisée par un autre compte.'], 409);
            }
            $updates[] = 'email = :email';
            $params['email'] = $newEmail;
            $auditActions[] = "email: {$target['email']} -> $newEmail";
        }

        $sql = 'UPDATE users SET ' . implode(', ', $updates) . ' WHERE id = :id';
        $pdo->prepare($sql)->execute($params);

        if ($auditActions) {
            recordAuditLog($pdo, (int)$currentUser['id'], $currentUser['email'], 'UPDATE_USER', 'users', (string)$id, implode(' | ', $auditActions));
        }

        $fetch = $pdo->prepare('SELECT id, name, email, role, is_active, last_login_at, created_at FROM users WHERE id = :id');
        $fetch->execute(['id' => $id]);

        jsonResponse(['user' => formatUserRow($fetch->fetch())]);
    }

    if ($method === 'DELETE') {
        $input = getJsonInput();
        $id = (int)($_GET['id'] ?? ($input['id'] ?? 0));

        if ($id <= 0) {
            jsonResponse(['error' => 'Identifiant utilisateur manquant.'], 422);
        }

        if ($id === (int)$currentUser['id']) {
            jsonResponse(['error' => 'Vous ne pouvez pas supprimer votre propre compte connecté.'], 422);
        }

        $targetStmt = $pdo->prepare('SELECT id, email, role FROM users WHERE id = :id LIMIT 1');
        $targetStmt->execute(['id' => $id]);
        $target = $targetStmt->fetch();

        if (!$target) {
            jsonResponse(['error' => 'Utilisateur introuvable.'], 404);
        }

        if ($target['role'] === 'super_admin') {
            jsonResponse(['error' => 'L\'Admin Principal est protégé et ne peut pas être supprimé.'], 403);
        }

        if ($target['role'] === 'admin' && !$isSuperAdmin) {
            jsonResponse(['error' => 'Seul l\'Admin Principal peut supprimer un autre administrateur.'], 403);
        }

        $stmt = $pdo->prepare('DELETE FROM users WHERE id = :id');
        $stmt->execute(['id' => $id]);

        recordAuditLog($pdo, (int)$currentUser['id'], $currentUser['email'], 'DELETE', 'users', (string)$id, "{$target['email']} ({$target['role']})");
        jsonResponse(['message' => 'Compte supprimé.', 'id' => (string)$id]);
    }

    jsonResponse(['error' => 'Méthode non autorisée.'], 405);
} catch (Throwable $e) {
    serverErrorResponse('users', $e, 'Erreur lors de la gestion des comptes.');
}
