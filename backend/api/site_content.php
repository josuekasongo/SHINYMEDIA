<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = getDbConnection();

if ($method === 'GET') {
    $section = $_GET['section'] ?? null;

    if ($section) {
        $stmt = $pdo->prepare('SELECT section_key, content_json FROM site_settings WHERE section_key = :key LIMIT 1');
        $stmt->execute(['key' => $section]);
        $row = $stmt->fetch();
        if (!$row) {
            jsonResponse(['error' => 'Section introuvable.'], 404);
        }
        jsonResponse([
            'section' => $row['section_key'],
            'content' => json_decode($row['content_json'], true) ?: [],
        ]);
    }

    $stmt = $pdo->query('SELECT section_key, content_json FROM site_settings');
    $sections = [];
    foreach ($stmt->fetchAll() as $row) {
        $sections[$row['section_key']] = json_decode($row['content_json'], true) ?: [];
    }

    jsonResponse(['sections' => $sections]);
}

if ($method === 'PUT' || $method === 'POST') {
    requireAuth();
    $input = getJsonInput();
    $section = trim((string)($input['section'] ?? ($_GET['section'] ?? '')));
    $content = $input['content'] ?? null;

    if ($section === '' || !is_array($content)) {
        jsonResponse(['error' => 'Section et contenu JSON valides requis.'], 422);
    }

    $allowedSections = ['general', 'home', 'apropos', 'services', 'contact', 'autres'];
    if (!in_array($section, $allowedSections, true)) {
        jsonResponse(['error' => 'Section non autorisée.'], 422);
    }

    $json = json_encode($content, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $stmt = $pdo->prepare(
        'INSERT INTO site_settings (section_key, content_json)
         VALUES (:section_key, :content_json)
         ON DUPLICATE KEY UPDATE content_json = VALUES(content_json)'
    );
    $stmt->execute([
        'section_key' => $section,
        'content_json' => $json,
    ]);

    jsonResponse([
        'section' => $section,
        'content' => $content,
        'message' => 'Contenu de la page enregistré.',
    ]);
}

jsonResponse(['error' => 'Méthode non autorisée.'], 405);
