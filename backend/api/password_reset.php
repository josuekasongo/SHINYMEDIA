<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/security.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    jsonResponse(['error' => 'Méthode non autorisée.'], 405);
}

function dispatchResetEmail(string $toEmail, string $userName, string $code): void
{
    $host = $_SERVER['HTTP_HOST'] ?? 'shinymedia.com';
    $hostOnly = explode(':', (string)$host)[0];
    $from = getenv('SHINY_MAIL_FROM') ?: ('no-reply@' . $hostOnly);

    $subject = 'SHINY MÉDIA - Code de réinitialisation de mot de passe';
    $body = "Bonjour $userName,\n\n"
        . "Voici votre code de réinitialisation (valable 15 minutes) : $code\n\n"
        . "Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.\n";

    $headers = "From: SHINY MEDIA <$from>\r\n"
        . "Content-Type: text/plain; charset=UTF-8\r\n";

    if (IS_PRODUCTION) {
        @mail($toEmail, $subject, $body, $headers);
    } else {
        $logDir = __DIR__ . '/../storage/logs';
        if (!is_dir($logDir)) {
            @mkdir($logDir, 0750, true);
        }
        $logEntry = sprintf(
            "[%s] TO: %s | CODE: %s\n",
            gmdate('Y-m-d\TH:i:s\Z'),
            $toEmail,
            $code
        );
        @file_put_contents($logDir . '/mail.log', $logEntry, FILE_APPEND | LOCK_EX);
    }
}

try {
    $pdo = getDbConnection();
    $input = getJsonInput();
    $action = (string)($input['action'] ?? 'request');

    if ($action === 'request') {
        $email = strtolower(validateLength((string)($input['email'] ?? ''), 180, 'E-mail'));
        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonResponse(['error' => 'Veuillez saisir une adresse e-mail valide.'], 422);
        }

        checkRateLimit($pdo, 'pw_reset_req:' . $email, 6, 900);

        $stmt = $pdo->prepare('SELECT id, name, email, is_active FROM users WHERE LOWER(email) = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        $responsePayload = [
            'message' => 'Si un compte actif correspond à cette adresse e-mail, un code de réinitialisation valable 15 minutes a été généré.',
        ];

        if ($user && (bool)$user['is_active']) {
            $userId = (int)$user['id'];
            $code = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
            $tokenHash = hash('sha256', $code);

            $pdo->beginTransaction();
            $pdo->prepare('UPDATE password_resets SET used_at = NOW() WHERE user_id = :uid AND used_at IS NULL')
                ->execute(['uid' => $userId]);

            $ins = $pdo->prepare(
                'INSERT INTO password_resets (user_id, token_hash, expires_at)
                 VALUES (:uid, :hash, DATE_ADD(NOW(), INTERVAL 15 MINUTE))'
            );
            $ins->execute([
                'uid' => $userId,
                'hash' => $tokenHash,
            ]);
            $pdo->commit();

            dispatchResetEmail($user['email'], $user['name'], $code);
            recordAuditLog($pdo, $userId, $user['email'], 'PASSWORD_RESET_REQUEST', 'auth', (string)$userId);

            if (!IS_PRODUCTION) {
                $responsePayload['devCode'] = $code;
            }
        }

        jsonResponse($responsePayload);
    }

    if ($action === 'confirm') {
        $email = strtolower(validateLength((string)($input['email'] ?? ''), 180, 'E-mail'));
        $rawCode = (string)($input['code'] ?? '');
        $code = preg_replace('/\D+/', '', $rawCode);
        $newPassword = (string)($input['newPassword'] ?? '');

        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonResponse(['error' => 'Adresse e-mail invalide.'], 422);
        }

        if (!preg_match('/^\d{6}$/', (string)$code)) {
            jsonResponse(['error' => 'Le code de vérification doit comporter 6 chiffres.'], 422);
        }

        if (strlen($newPassword) < 8) {
            jsonResponse(['error' => 'Le nouveau mot de passe doit contenir au moins 8 caractères.'], 422);
        }

        $bucket = 'pw_reset_confirm:' . $email;
        checkRateLimit($pdo, $bucket, 8, 900);

        $stmt = $pdo->prepare('SELECT id, name, email, role, token_version, is_active, created_at FROM users WHERE LOWER(email) = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        if (!$user || !(bool)$user['is_active']) {
            jsonResponse(['error' => 'Code invalide ou expiré.'], 400);
        }

        $userId = (int)$user['id'];
        $resetStmt = $pdo->prepare(
            'SELECT id, token_hash
             FROM password_resets
             WHERE user_id = :uid AND used_at IS NULL AND expires_at > NOW()
             ORDER BY id DESC LIMIT 1'
        );
        $resetStmt->execute(['uid' => $userId]);
        $resetRow = $resetStmt->fetch();

        if (!$resetRow || !hash_equals($resetRow['token_hash'], hash('sha256', (string)$code))) {
            recordAuditLog($pdo, $userId, $user['email'], 'PASSWORD_RESET_FAILED', 'auth', (string)$userId);
            jsonResponse(['error' => 'Code invalide ou expiré. Demandez un nouveau code.'], 400);
        }

        $newVersion = (int)$user['token_version'] + 1;

        $pdo->beginTransaction();
        $pdo->prepare('UPDATE password_resets SET used_at = NOW() WHERE id = :id')
            ->execute(['id' => (int)$resetRow['id']]);
        $pdo->prepare(
            'UPDATE users
             SET password_hash = :hash,
                 token_version = :tv,
                 must_change_password = 0,
                 last_login_at = NOW()
             WHERE id = :uid'
        )->execute([
            'hash' => password_hash($newPassword, PASSWORD_BCRYPT),
            'tv' => $newVersion,
            'uid' => $userId,
        ]);
        $pdo->commit();

        clearRateLimit($pdo, $bucket);
        clearRateLimit($pdo, 'login:' . $email);
        clearRateLimit($pdo, 'pw_reset_req:' . $email);
        recordAuditLog($pdo, $userId, $user['email'], 'PASSWORD_RESET_SUCCESS', 'users', (string)$userId);

        $freshUser = [
            'id' => (string)$user['id'],
            'name' => $user['name'],
            'email' => $user['email'],
            'role' => $user['role'],
            'token_version' => $newVersion,
            'mustChangePassword' => false,
            'createdAt' => $user['created_at'],
        ];
        $token = createAuthToken($freshUser);

        jsonResponse([
            'message' => 'Mot de passe réinitialisé avec succès !',
            'token' => $token,
            'user' => [
                'id' => $freshUser['id'],
                'name' => $freshUser['name'],
                'email' => $freshUser['email'],
                'role' => $freshUser['role'],
                'mustChangePassword' => false,
                'createdAt' => $freshUser['createdAt'],
            ],
        ]);
    }

    jsonResponse(['error' => 'Action non reconnue.'], 400);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    serverErrorResponse('password_reset', $e, 'Erreur lors de la réinitialisation du mot de passe.');
}
