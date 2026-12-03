<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

$currentUser = requireAuth();
if (!isAdminRole($currentUser['role'] ?? null)) {
    jsonResponse(['error' => 'Accès réservé aux administrateurs.'], 403);
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    jsonResponse(['error' => 'Méthode non autorisée.'], 405);
}

try {
    $pdo = getDbConnection();
    $limit = isset($_GET['limit']) ? min(200, max(10, (int)$_GET['limit'])) : 50;
    $stmt = $pdo->prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT :lim');
    $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
    $stmt->execute();

    $logs = array_map(function ($row) {
        return [
            'id' => (string)$row['id'],
            'actorEmail' => $row['actor_email'],
            'action' => $row['action'],
            'entity' => $row['entity'],
            'entityId' => $row['entity_id'],
            'details' => $row['details'],
            'ipAddress' => $row['ip_address'],
            'createdAt' => gmdate('Y-m-d\TH:i:s\Z', strtotime((string)$row['created_at']) ?: time()),
        ];
    }, $stmt->fetchAll());

    jsonResponse(['logs' => $logs]);
} catch (Throwable $e) {
    serverErrorResponse('audit', $e, 'Erreur lors de la lecture du journal d\'audit.');
}
