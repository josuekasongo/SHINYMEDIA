<?php
require_once __DIR__ . '/helpers/response.php';
require_once __DIR__ . '/config/database.php';

sendCorsHeaders();

try {
    $pdo = getDbConnection();
    $pdo->query('SELECT 1');
    jsonResponse([
        'status' => 'ok',
        'service' => 'SHINY MEDIA API',
        'database' => 'connected'
    ]);
} catch (Throwable $e) {
    jsonResponse([
        'status' => 'error',
        'service' => 'SHINY MEDIA API',
        'database' => 'disconnected',
        'message' => $e->getMessage()
    ], 500);
}
