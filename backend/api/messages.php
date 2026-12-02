<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = getDbConnection();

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

if ($method === 'POST') {
    $input = getJsonInput();
    $name = trim((string)($input['name'] ?? ''));
    $email = trim((string)($input['email'] ?? ''));
    $subject = trim((string)($input['subject'] ?? ''));
    $message = trim((string)($input['message'] ?? ''));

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
    requireAuth();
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

    jsonResponse(['data' => formatMessageRow($row)]);
}

if ($method === 'DELETE') {
    requireAuth();
    $input = getJsonInput();
    $id = (int)($_GET['id'] ?? ($input['id'] ?? 0));

    if ($id <= 0) {
        jsonResponse(['error' => 'Identifiant du message manquant.'], 422);
    }

    $stmt = $pdo->prepare('DELETE FROM messages WHERE id = :id');
    $stmt->execute(['id' => $id]);

    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Message introuvable.'], 404);
    }

    jsonResponse(['message' => 'Message supprimé.', 'id' => (string)$id]);
}

jsonResponse(['error' => 'Méthode non autorisée.'], 405);
