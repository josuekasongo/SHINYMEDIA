<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/security.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

function formatMessageRow(array $row): array
{
    $timestamp = strtotime((string)($row['created_at'] ?? 'now')) ?: time();
    return [
        'id' => (string)$row['id'],
        'name' => $row['name'],
        'email' => $row['email'],
        'subject' => $row['subject'],
        'message' => $row['message'],
        'isRead' => (bool)$row['is_read'],
        'createdAt' => gmdate('Y-m-d\TH:i:s\Z', $timestamp),
    ];
}

try {
    $pdo = getDbConnection();

    if ($method === 'POST') {
        $input = getJsonInput();

        // Champ honeypot anti-bot silencieux
        if (!empty($input['website'])) {
            jsonResponse(['message' => 'Votre message a bien été enregistré.'], 201);
        }

        checkRateLimit($pdo, 'contact_message', 5, 600);

        $name = validateLength((string)($input['name'] ?? ''), 120, 'Le nom');
        $email = validateLength((string)($input['email'] ?? ''), 180, 'L\'email');
        $subject = validateLength((string)($input['subject'] ?? ''), 255, 'Le sujet');
        $message = validateLength((string)($input['message'] ?? ''), 5000, 'Le message');

        if ($name === '' || $email === '' || $subject === '' || $message === '') {
            jsonResponse(['error' => 'Tous les champs du formulaire sont obligatoires.'], 422);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            jsonResponse(['error' => 'Adresse email invalide.'], 422);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO messages (name, email, subject, message) VALUES (:name, :email, :subject, :message)'
        );
        $stmt->execute([
            'name' => $name,
            'email' => $email,
            'subject' => $subject,
            'message' => $message,
        ]);

        $id = (int)$pdo->lastInsertId();
        $fetch = $pdo->prepare('SELECT * FROM messages WHERE id = :id');
        $fetch->execute(['id' => $id]);

        jsonResponse([
            'message' => 'Votre message a bien été enregistré.',
            'data' => formatMessageRow($fetch->fetch()),
        ], 201);
    }

    if ($method === 'GET') {
        requireAuth();
        $stmt = $pdo->query('SELECT * FROM messages ORDER BY created_at DESC, id DESC');
        $messages = array_map('formatMessageRow', $stmt->fetchAll());
        jsonResponse(['messages' => $messages]);
    }

    if ($method === 'PATCH') {
        $user = requireAuth();
        $input = getJsonInput();
        $id = (int)($_GET['id'] ?? ($input['id'] ?? 0));

        if ($id <= 0) {
            jsonResponse(['error' => 'Identifiant du message manquant.'], 422);
        }

        $isRead = !empty($input['isRead']) ? 1 : 0;
        $stmt = $pdo->prepare('UPDATE messages SET is_read = :is_read WHERE id = :id');
        $stmt->execute(['is_read' => $isRead, 'id' => $id]);

        $fetch = $pdo->prepare('SELECT * FROM messages WHERE id = :id');
        $fetch->execute(['id' => $id]);
        $row = $fetch->fetch();

        if (!$row) {
            jsonResponse(['error' => 'Message introuvable.'], 404);
        }

        recordAuditLog($pdo, (int)$user['id'], $user['email'], 'UPDATE_MESSAGE', 'messages', (string)$id, $isRead ? 'read' : 'unread');
        jsonResponse(['data' => formatMessageRow($row)]);
    }

    if ($method === 'DELETE') {
        $user = requireAuth();
        $input = getJsonInput();
        $id = (int)($_GET['id'] ?? ($input['id'] ?? 0));

        if ($id <= 0) {
            jsonResponse(['error' => 'Identifiant du message manquant.'], 422);
        }

        $fetch = $pdo->prepare('SELECT * FROM messages WHERE id = :id LIMIT 1');
        $fetch->execute(['id' => $id]);
        $existing = $fetch->fetch();

        if (!$existing) {
            jsonResponse(['error' => 'Message introuvable.'], 404);
        }

        $pdo->beginTransaction();
        saveDeletedRecord(
            $pdo,
            'messages',
            (string)$id,
            $existing['subject'] . ' (' . $existing['name'] . ')',
            $existing,
            $user['email']
        );
        $stmt = $pdo->prepare('DELETE FROM messages WHERE id = :id');
        $stmt->execute(['id' => $id]);
        $pdo->commit();

        recordAuditLog($pdo, (int)$user['id'], $user['email'], 'DELETE', 'messages', (string)$id, $existing['subject']);
        jsonResponse(['message' => 'Message supprimé (récupérable dans la corbeille).', 'id' => (string)$id]);
    }

    jsonResponse(['error' => 'Méthode non autorisée.'], 405);
} catch (Throwable $e) {
    serverErrorResponse('messages', $e, 'Erreur lors du traitement des messages.');
}
