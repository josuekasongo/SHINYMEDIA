<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/security.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

$currentUser = requireAuth();
if (($currentUser['role'] ?? '') !== 'admin') {
    jsonResponse(['error' => 'Accès réservé aux administrateurs.'], 403);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    $pdo = getDbConnection();

    if ($method === 'GET') {
        $stmt = $pdo->query('SELECT id, name, email, role, is_active, last_login_at, created_at FROM users ORDER BY id ASC');
        $users = array_map(function ($row) {
            return [
                'id' => (string)$row['id'],
                'name' => $row['name'],
                'email' => $row['email'],
                'role' => $row['role'],
                'isActive' => (bool)$row['is_active'],
                'lastLoginAt' => $row['last_login_at'] ? gmdate('Y-m-d\TH:i:s\Z', strtotime((string)$row['last_login_at'])) : null,
                'createdAt' => gmdate('Y-m-d\TH:i:s\Z', strtotime((string)$row['created_at']) ?: time()),
            ];
        }, $stmt->fetchAll());

        jsonResponse(['users' => $users]);
    }

    if ($method === 'POST') {
        $input = getJsonInput();
        $name = validateLength((string)($input['name'] ?? ''), 120, 'Le nom');
        $email = validateLength((string)($input['email'] ?? ''), 180, 'L\'email');
        $password = (string)($input['password'] ?? '');
        $role = (($input['role'] ?? 'redacteur') === 'admin') ? 'admin' : 'redacteur';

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

        $fetch = $pdo->prepare('SELECT id, name, email, role, is_active, created_at FROM users WHERE id = :id');
        $fetch->execute(['id' => $newId]);
        $created = $fetch->fetch();

        jsonResponse([
            'user' => [
                'id' => (string)$created['id'],
                'name' => $created['name'],
                'email' => $created['email'],
                'role' => $created['role'],
                'isActive' => (bool)$created['is_active'],
                'createdAt' => gmdate('Y-m-d\TH:i:s\Z', strtotime((string)$created['created_at']) ?: time()),
            ],
        ], 201);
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

        $stmt = $pdo->prepare('DELETE FROM users WHERE id = :id');
        $stmt->execute(['id' => $id]);

        if ($stmt->rowCount() === 0) {
            jsonResponse(['error' => 'Utilisateur introuvable.'], 404);
        }

        recordAuditLog($pdo, (int)$currentUser['id'], $currentUser['email'], 'DELETE', 'users', (string)$id);
        jsonResponse(['message' => 'Compte supprimé.', 'id' => (string)$id]);
    }

    jsonResponse(['error' => 'Méthode non autorisée.'], 405);
} catch (Throwable $e) {
    serverErrorResponse('users', $e, 'Erreur lors de la gestion des comptes.');
}
