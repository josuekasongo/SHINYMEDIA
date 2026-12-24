<?php
require_once __DIR__ . '/../config/database.php';

function getAllowedOrigins(): array
{
    $raw = getenv('SHINY_ALLOWED_ORIGINS');
    if (is_string($raw) && trim($raw) !== '') {
        return array_values(array_filter(array_map('trim', explode(',', $raw))));
    }

    return [
        'https://josuekasongo.github.io',
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost',
        'http://127.0.0.1',
    ];
}

function sendSecurityHeaders(): void
{
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
}

function sendCorsHeaders(): void
{
    sendSecurityHeaders();

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $allowed = getAllowedOrigins();
    $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $selfOrigin = isset($_SERVER['HTTP_HOST']) ? ($scheme . '://' . $_SERVER['HTTP_HOST']) : '';

    if ($origin !== '') {
        $isAllowed = in_array('*', $allowed, true)
            || in_array($origin, $allowed, true)
            || ($selfOrigin !== '' && strcasecmp($origin, $selfOrigin) === 0);

        if ($isAllowed) {
            header('Access-Control-Allow-Origin: ' . $origin);
            header('Vary: Origin');
        }
    }

    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Auth-Token');
    header('Content-Type: application/json; charset=UTF-8');

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function jsonResponse(array $data, int $statusCode = 200): void
{
    http_response_code($statusCode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function serverErrorResponse(string $context, Throwable $e, string $publicMessage = 'Erreur interne du serveur.'): void
{
    logBackendError($context, $e);
    $payload = ['error' => $publicMessage];
    if (!IS_PRODUCTION) {
        $payload['details'] = $e->getMessage();
    }
    jsonResponse($payload, 500);
}

function getJsonInput(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return [];
    }
    if (strlen($raw) > 2 * 1024 * 1024) {
        jsonResponse(['error' => 'Requête trop volumineuse.'], 413);
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}
