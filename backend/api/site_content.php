<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/security.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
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
        $user = requireAuth();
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

        // Validation des URLs sociales dans la section general
        if ($section === 'general') {
            foreach (['facebookUrl', 'instagramUrl', 'twitterUrl', 'youtubeUrl'] as $urlKey) {
                if (!empty($content[$urlKey]) && !isSafeHttpUrl((string)$content[$urlKey])) {
                    jsonResponse(['error' => "Lien social invalide ($urlKey)."], 422);
                }
            }
        }

        $sanitized = [];
        foreach ($content as $k => $v) {
            if (is_string($k) && (is_string($v) || is_numeric($v) || is_bool($v))) {
                $sanitized[$k] = is_string($v) ? mb_substr($v, 0, 5000, 'UTF-8') : $v;
            }
        }

        $json = json_encode($sanitized, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $stmt = $pdo->prepare(
            'INSERT INTO site_settings (section_key, content_json)
             VALUES (:section_key, :content_json)
             ON DUPLICATE KEY UPDATE content_json = VALUES(content_json)'
        );
        $stmt->execute([
            'section_key' => $section,
            'content_json' => $json,
        ]);

        recordAuditLog($pdo, (int)$user['id'], $user['email'], 'UPDATE', 'site_settings', $section);

        jsonResponse([
            'section' => $section,
            'content' => $sanitized,
            'message' => 'Contenu de la page enregistré.',
        ]);
    }

    jsonResponse(['error' => 'Méthode non autorisée.'], 405);
} catch (Throwable $e) {
    serverErrorResponse('site_content', $e, 'Erreur lors de la sauvegarde du contenu.');
}
