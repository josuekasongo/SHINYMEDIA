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
        'database' => 'connected',
        'environment' => IS_PRODUCTION ? 'production' : 'development',
    ]);
} catch (Throwable $e) {
    serverErrorResponse('health_check', $e, 'Service temporairement indisponible.');
}
