<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/security.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    jsonResponse(['error' => 'Méthode non autorisée.'], 405);
}

$user = requireAuth();

try {
    $pdo = getDbConnection();
    checkRateLimit($pdo, 'upload:' . $user['id'], 30, 600);

    if (empty($_FILES['image'])) {
        jsonResponse(['error' => 'Aucun fichier image reçu.'], 422);
    }

    $file = $_FILES['image'];
    if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
        jsonResponse(['error' => 'Erreur lors du téléversement du fichier.'], 400);
    }

    $maxSize = 5 * 1024 * 1024; // 5 Mo
    if ($file['size'] <= 0 || $file['size'] > $maxSize) {
        jsonResponse(['error' => 'L\'image doit peser entre 1 octet et 5 Mo.'], 422);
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

    // Vérification réelle des dimensions d'image pour bloquer les faux fichiers
    $imgInfo = @getimagesize($file['tmp_name']);
    if ($imgInfo === false || empty($imgInfo[0]) || empty($imgInfo[1])) {
        jsonResponse(['error' => 'Le fichier envoyé n\'est pas une image valide.'], 422);
    }

    $uploadsDir = __DIR__ . '/../uploads';
    if (!is_dir($uploadsDir)) {
        mkdir($uploadsDir, 0755, true);
    }

    $filename = 'shiny_' . date('Ymd_His') . '_' . bin2hex(random_bytes(8)) . '.' . $allowedTypes[$mimeType];
    $targetPath = $uploadsDir . DIRECTORY_SEPARATOR . $filename;

    if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
        jsonResponse(['error' => 'Impossible d\'enregistrer l\'image sur le serveur.'], 500);
    }

    @chmod($targetPath, 0644);
    $url = getBackendBaseUrl() . '/uploads/' . $filename;
    recordAuditLog($pdo, (int)$user['id'], $user['email'], 'UPLOAD_IMAGE', 'uploads', $filename);

    jsonResponse(['url' => $url, 'filename' => $filename], 201);
} catch (Throwable $e) {
    serverErrorResponse('upload', $e, 'Erreur lors du téléversement.');
}
