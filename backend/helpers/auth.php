<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/response.php';

function base64UrlEncode(string $data): string
{
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64UrlDecode(string $data): string
{
    $remainder = strlen($data) % 4;
    if ($remainder) {
        $data .= str_repeat('=', 4 - $remainder);
    }
    return base64_decode(strtr($data, '-_', '+/')) ?: '';
}

function createAuthToken(array $user, int $ttlSeconds = 604800): string
{
    $header = base64UrlEncode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $payload = base64UrlEncode(json_encode([
        'sub' => (int)$user['id'],
        'email' => $user['email'],
        'role' => $user['role'],
        'iat' => time(),
        'exp' => time() + $ttlSeconds,
    ]));

    $signature = base64UrlEncode(
        hash_hmac('sha256', $header . '.' . $payload, JWT_SECRET, true)
    );

    return $header . '.' . $payload . '.' . $signature;
}

function getBearerToken(): ?string
{
    $candidates = [
        $_SERVER['HTTP_AUTHORIZATION'] ?? null,
        $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? null,
        $_SERVER['HTTP_X_AUTH_TOKEN'] ?? null,
    ];

    if (function_exists('apache_request_headers')) {
        $headers = apache_request_headers();
        foreach ($headers as $key => $val) {
            if (strcasecmp($key, 'Authorization') === 0 || strcasecmp($key, 'X-Auth-Token') === 0) {
                $candidates[] = $val;
            }
        }
    }

    foreach ($candidates as $headerValue) {
        if (!is_string($headerValue) || trim($headerValue) === '') {
            continue;
        }
        if (preg_match('/Bearer\s+(.+)/i', $headerValue, $matches)) {
            return trim($matches[1]);
        }
        return trim($headerValue);
    }

    return null;
}

function getAuthenticatedUser(): ?array
{
    $token = getBearerToken();
    if (!$token) {
        return null;
    }

    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return null;
    }

    [$header, $payload, $signature] = $parts;
    $expectedSignature = base64UrlEncode(
        hash_hmac('sha256', $header . '.' . $payload, JWT_SECRET, true)
    );

    if (!hash_equals($expectedSignature, $signature)) {
        return null;
    }

    $data = json_decode(base64UrlDecode($payload), true);
    if (!is_array($data) || empty($data['sub']) || empty($data['exp']) || $data['exp'] < time()) {
        return null;
    }

    try {
        $pdo = getDbConnection();
        $stmt = $pdo->prepare('SELECT id, name, email, role, created_at FROM users WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => (int)$data['sub']]);
        $user = $stmt->fetch();
        return $user ?: null;
    } catch (Throwable $e) {
        return null;
    }
}

function requireAuth(): array
{
    $user = getAuthenticatedUser();
    if (!$user) {
        jsonResponse(['error' => 'Authentification requise. Veuillez vous connecter.'], 401);
    }
    return $user;
}
