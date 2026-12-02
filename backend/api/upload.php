<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    jsonResponse(['error' => 'Méthode non autorisée.'], 405);
}

requireAuth();

if (empty($_FILES['image'])) {
    jsonResponse(['error' => 'Aucun fichier image reçu.'], 422);
}

$file = $_FILES['image'];
if ($file['error'] !== UPLOAD_ERR_OK) {
    jsonResponse(['error' => 'Erreur lors du téléversement du fichier.'], 400);
}

$maxSize = 5 * 1024 * 1024; // 5 Mo
if ($file['size'] > $maxSize) {
    jsonResponse(['error' => 'L\'image ne doit pas dépasser 5 Mo.'], 422);
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mimeType = $finfo->file($file['tmp_name']);
$allowedTypes = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
    'image/gif' => 'gif',
];

if (!isset($allowedTypes[$mimeType])) {
    jsonResponse(['error' => 'Format non supporté (JPG, PNG, WEBP ou GIF uniquement).'], 422);
}

$uploadsDir = __DIR__ . '/../uploads';
if (!is_dir($uploadsDir)) {
    mkdir($uploadsDir, 0755, true);
}

$filename = 'shiny_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $allowedTypes[$mimeType];
$targetPath = $uploadsDir . DIRECTORY_SEPARATOR . $filename;

if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    jsonResponse(['error' => 'Impossible d\'enregistrer l\'image sur le serveur.'], 500);
}

$url = getBackendBaseUrl() . '/uploads/' . $filename;
jsonResponse(['url' => $url, 'filename' => $filename], 201);
