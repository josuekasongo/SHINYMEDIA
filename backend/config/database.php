<?php
// Configuration de la connexion MySQL (Laragon par défaut)
define('DB_HOST', getenv('SHINY_DB_HOST') ?: '127.0.0.1');
define('DB_PORT', getenv('SHINY_DB_PORT') ?: '3306');
define('DB_NAME', getenv('SHINY_DB_NAME') ?: 'shiny_media');
define('DB_USER', getenv('SHINY_DB_USER') ?: 'root');
define('DB_PASS', getenv('SHINY_DB_PASS') !== false ? getenv('SHINY_DB_PASS') : '');
define('JWT_SECRET', getenv('SHINY_JWT_SECRET') ?: 'shiny-media-secret-key-2026-change-in-prod');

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

    return $pdo;
}

function getBackendBaseUrl(): string
{
    $isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    $scheme = $isHttps ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? 'localhost';

    $scriptName = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? '');
    // Retire /api/xxx.php ou /index.php pour obtenir la racine du backend
    $basePath = preg_replace('#/(api/[^/]+|index\.php)$#', '', $scriptName);
    $basePath = rtrim((string)$basePath, '/');

    return $scheme . '://' . $host . $basePath;
}
