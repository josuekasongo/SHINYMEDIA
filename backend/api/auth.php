<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $user = requireAuth();
    jsonResponse(['user' => $user]);
}

if ($method === 'POST') {
    $input = getJsonInput();
    $action = $input['action'] ?? 'login';

    if ($action === 'logout') {
        jsonResponse(['message' => 'Déconnexion réussie.']);
    }

    if ($action === 'change_password') {
        $user = requireAuth();
        $currentPassword = (string)($input['currentPassword'] ?? '');
        $newPassword = (string)($input['newPassword'] ?? '');

        if (strlen($newPassword) < 6) {
            jsonResponse(['error' => 'Le nouveau mot de passe doit contenir au moins 6 caractères.'], 422);
        }

        $pdo = getDbConnection();
        $stmt = $pdo->prepare('SELECT id, password_hash FROM users WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => (int)$user['id']]);
        $row = $stmt->fetch();

        if (!$row || !password_verify($currentPassword, $row['password_hash'])) {
            jsonResponse(['error' => 'Mot de passe actuel incorrect.'], 401);
        }

        $update = $pdo->prepare('UPDATE users SET password_hash = :hash WHERE id = :id');
        $update->execute([
            'hash' => password_hash($newPassword, PASSWORD_BCRYPT),
            'id' => (int)$user['id'],
        ]);

        jsonResponse(['message' => 'Mot de passe mis à jour avec succès.']);
    }

    // Connexion standard
    $email = trim((string)($input['email'] ?? ''));
    $password = (string)($input['password'] ?? '');

    if ($email === '' || $password === '') {
        jsonResponse(['error' => 'Veuillez renseigner votre email et votre mot de passe.'], 422);
    }

    try {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password_hash'])) {
            jsonResponse(['error' => 'Identifiants invalides. Vérifiez votre email et mot de passe.'], 401);
        }

        unset($user['password_hash']);
        $token = createAuthToken($user);

        jsonResponse([
            'token' => $token,
            'user' => $user,
        ]);
    } catch (Throwable $e) {
        jsonResponse(['error' => 'Erreur serveur lors de la connexion.', 'details' => $e->getMessage()], 500);
    }
}

jsonResponse(['error' => 'Méthode non autorisée.'], 405);
