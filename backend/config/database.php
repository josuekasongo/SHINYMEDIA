<?php
// Chargement léger d'un éventuel fichier backend/.env (non versionné)
function loadEnvFile(string $path): void
{
    if (!is_file($path) || !is_readable($path)) {
        return;
    }

    $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return;
    }

    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || str_starts_with($trimmed, '#')) {
            continue;
        }
        $pos = strpos($trimmed, '=');
        if ($pos === false) {
            continue;
        }
        $name = trim(substr($trimmed, 0, $pos));
        $value = trim(substr($trimmed, $pos + 1));
        $value = trim($value, "\"'");
        if ($name !== '' && getenv($name) === false) {
            putenv("$name=$value");
            $_ENV[$name] = $value;
        }
    }
}

loadEnvFile(__DIR__ . '/../.env');

// Fuseau horaire de Goma (RDC Est : CAT UTC+2, sans changement d'heure)
date_default_timezone_set('Africa/Lubumbashi');

function isLocalHost(): bool
{
    $host = strtolower((string)($_SERVER['HTTP_HOST'] ?? 'localhost'));
    $hostOnly = explode(':', $host)[0];
    if (in_array($hostOnly, ['localhost', '127.0.0.1', '::1'], true)) {
        return true;
    }
    return str_ends_with($hostOnly, '.test') || str_ends_with($hostOnly, '.local');
}

$detectedEnv = getenv('APP_ENV') ?: (isLocalHost() ? 'development' : 'production');
define('APP_ENV', strtolower($detectedEnv));
define('IS_PRODUCTION', APP_ENV === 'production');

define('DB_HOST', getenv('SHINY_DB_HOST') ?: '127.0.0.1');
define('DB_PORT', getenv('SHINY_DB_PORT') ?: '3306');
define('DB_NAME', getenv('SHINY_DB_NAME') ?: 'shiny_media');
define('DB_USER', getenv('SHINY_DB_USER') ?: 'root');
define('DB_PASS', getenv('SHINY_DB_PASS') !== false ? getenv('SHINY_DB_PASS') : '');

function resolveJwtSecret(): string
{
    $envSecret = getenv('SHINY_JWT_SECRET');
    if (is_string($envSecret) && strlen(trim($envSecret)) >= 32) {
        return trim($envSecret);
    }

    $storageDir = __DIR__ . '/../storage';
    if (!is_dir($storageDir)) {
        @mkdir($storageDir, 0750, true);
    }

    $secretFile = $storageDir . '/.jwt_secret';
    if (is_file($secretFile) && is_readable($secretFile)) {
        $stored = trim((string)file_get_contents($secretFile));
        if (strlen($stored) >= 32) {
            return $stored;
        }
    }

    $generated = bin2hex(random_bytes(32));
    @file_put_contents($secretFile, $generated, LOCK_EX);
    @chmod($secretFile, 0600);
    return $generated;
}

define('JWT_SECRET', resolveJwtSecret());

function logBackendError(string $context, Throwable $e): void
{
    $logDir = __DIR__ . '/../storage/logs';
    if (!is_dir($logDir)) {
        @mkdir($logDir, 0750, true);
    }
    $entry = sprintf(
        "[%s] [%s] %s in %s:%d\n",
        gmdate('Y-m-d\TH:i:s\Z'),
        $context,
        $e->getMessage(),
        $e->getFile(),
        $e->getLine()
    );
    @file_put_contents($logDir . '/app.log', $entry, FILE_APPEND | LOCK_EX);
}

function getDbConnection(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        DB_HOST,
        DB_PORT,
        DB_NAME
    );

    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    $pdo->exec("SET time_zone = '+02:00'");

    return $pdo;
}

function getBackendBaseUrl(): string
{
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    $scheme = $isHttps ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? 'localhost';

    $scriptName = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? '');
    $basePath = preg_replace('#/(api/[^/]+|index\.php)$#', '', $scriptName);
    $basePath = rtrim((string)$basePath, '/');

    return $scheme . '://' . $host . $basePath;
}
