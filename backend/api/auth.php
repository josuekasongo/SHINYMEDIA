<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/security.php';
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

    try {
        $pdo = getDbConnection();

        if ($action === 'logout') {
            $user = getAuthenticatedUser();
            if ($user) {
                $pdo->prepare('UPDATE users SET token_version = token_version + 1 WHERE id = :id')
                    ->execute(['id' => (int)$user['id']]);
                recordAuditLog($pdo, (int)$user['id'], $user['email'], 'LOGOUT', 'auth');
            }
            jsonResponse(['message' => 'Déconnexion réussie.']);
        }

        if ($action === 'change_password') {
            $user = requireAuth();
            $currentPassword = (string)($input['currentPassword'] ?? '');
            $newPassword = (string)($input['newPassword'] ?? '');

            if (strlen($newPassword) < 8) {
                jsonResponse(['error' => 'Le nouveau mot de passe doit contenir au moins 8 caractères.'], 422);
            }

            $stmt = $pdo->prepare('SELECT id, email, name, role, password_hash, token_version FROM users WHERE id = :id LIMIT 1');
            $stmt->execute(['id' => (int)$user['id']]);
            $row = $stmt->fetch();

            if (!$row || !password_verify($currentPassword, $row['password_hash'])) {
                jsonResponse(['error' => 'Mot de passe actuel incorrect.'], 401);
            }

            $newVersion = (int)$row['token_version'] + 1;
            $update = $pdo->prepare(
                'UPDATE users
                 SET password_hash = :hash,
                     token_version = :tv,
                     must_change_password = 0
                 WHERE id = :id'
            );
            $update->execute([
                'hash' => password_hash($newPassword, PASSWORD_BCRYPT),
                'tv' => $newVersion,
                'id' => (int)$user['id'],
            ]);

            $freshUser = [
                'id' => (string)$row['id'],
                'name' => $row['name'],
                'email' => $row['email'],
                'role' => $row['role'],
                'token_version' => $newVersion,
                'mustChangePassword' => false,
            ];
            $newToken = createAuthToken($freshUser);
            recordAuditLog($pdo, (int)$row['id'], $row['email'], 'CHANGE_PASSWORD', 'users', (string)$row['id']);

            jsonResponse([
                'message' => 'Mot de passe mis à jour avec succès.',
                'token' => $newToken,
                'user' => [
                    'id' => $freshUser['id'],
                    'name' => $freshUser['name'],
                    'email' => $freshUser['email'],
                    'role' => $freshUser['role'],
                    'mustChangePassword' => false,
                ],
            ]);
        }

        if ($action === 'change_email') {
            $user = requireAuth();
            $newEmail = strtolower(validateLength((string)($input['newEmail'] ?? ''), 180, 'Nouvelle adresse e-mail'));
            $currentPassword = (string)($input['currentPassword'] ?? '');

            if ($newEmail === '' || !filter_var($newEmail, FILTER_VALIDATE_EMAIL)) {
                jsonResponse(['error' => 'Veuillez saisir une nouvelle adresse e-mail valide.'], 422);
            }
            if ($currentPassword === '') {
                jsonResponse(['error' => 'Votre mot de passe actuel est requis pour modifier votre e-mail.'], 422);
            }

            $stmt = $pdo->prepare(
                'SELECT id, email, name, role, password_hash, token_version, must_change_password
                 FROM users WHERE id = :id LIMIT 1'
            );
            $stmt->execute(['id' => (int)$user['id']]);
            $row = $stmt->fetch();

            if (!$row || !password_verify($currentPassword, $row['password_hash'])) {
                jsonResponse(['error' => 'Mot de passe actuel incorrect.'], 401);
            }

            if (strtolower((string)$row['email']) === $newEmail) {
                jsonResponse(['error' => 'La nouvelle adresse e-mail est identique à l\'actuelle.'], 422);
            }

            $dup = $pdo->prepare('SELECT id FROM users WHERE LOWER(email) = :email AND id != :id LIMIT 1');
            $dup->execute(['email' => $newEmail, 'id' => (int)$user['id']]);
            if ($dup->fetch()) {
                jsonResponse(['error' => 'Cette adresse e-mail est déjà utilisée par un autre compte.'], 409);
            }

            $newVersion = (int)$row['token_version'] + 1;
            $update = $pdo->prepare(
                'UPDATE users
                 SET email = :email,
                     token_version = :tv
                 WHERE id = :id'
            );
            $update->execute([
                'email' => $newEmail,
                'tv' => $newVersion,
                'id' => (int)$row['id'],
            ]);

            $freshUser = [
                'id' => (string)$row['id'],
                'name' => $row['name'],
                'email' => $newEmail,
                'role' => $row['role'],
                'token_version' => $newVersion,
                'mustChangePassword' => (bool)$row['must_change_password'],
            ];
            $newToken = createAuthToken($freshUser);
            recordAuditLog($pdo, (int)$row['id'], $newEmail, 'CHANGE_EMAIL', 'users', (string)$row['id'], "{$row['email']} -> $newEmail");

            jsonResponse([
                'message' => 'Adresse e-mail mise à jour avec succès.',
                'token' => $newToken,
                'user' => [
                    'id' => $freshUser['id'],
                    'name' => $freshUser['name'],
                    'email' => $freshUser['email'],
                    'role' => $freshUser['role'],
                    'mustChangePassword' => $freshUser['mustChangePassword'],
                ],
            ]);
        }

        // Connexion standard avec limitation anti-brute-force (5 essais / 15 min)
        $email = validateLength((string)($input['email'] ?? ''), 180, 'Email');
        $password = (string)($input['password'] ?? '');

        if ($email === '' || $password === '') {
            jsonResponse(['error' => 'Veuillez renseigner votre email et votre mot de passe.'], 422);
        }

        $bucket = 'login:' . strtolower($email);
        checkRateLimit($pdo, $bucket, 5, 900);

        $stmt = $pdo->prepare(
            'SELECT id, name, email, password_hash, role, token_version, must_change_password, is_active, created_at
             FROM users
             WHERE email = :email LIMIT 1'
        );
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        if (!$user || !(bool)$user['is_active'] || !password_verify($password, $user['password_hash'])) {
            recordAuditLog($pdo, null, $email, 'LOGIN_FAILED', 'auth', null, 'Identifiants invalides');
            jsonResponse(['error' => 'Identifiants invalides. Vérifiez votre email et mot de passe.'], 401);
        }

        clearRateLimit($pdo, $bucket);

        $pdo->prepare('UPDATE users SET last_login_at = NOW() WHERE id = :id')
            ->execute(['id' => (int)$user['id']]);

        $token = createAuthToken($user);
        recordAuditLog($pdo, (int)$user['id'], $user['email'], 'LOGIN_SUCCESS', 'auth', (string)$user['id']);

        jsonResponse([
            'token' => $token,
            'user' => [
                'id' => (string)$user['id'],
                'name' => $user['name'],
                'email' => $user['email'],
                'role' => $user['role'],
                'mustChangePassword' => (bool)$user['must_change_password'],
                'createdAt' => $user['created_at'],
            ],
        ]);
    } catch (Throwable $e) {
        serverErrorResponse('auth', $e, 'Erreur serveur lors de l\'authentification.');
    }
}

jsonResponse(['error' => 'Méthode non autorisée.'], 405);
