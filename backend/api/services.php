<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = getDbConnection();

function formatServiceRow(array $row): array
{
    $details = json_decode((string)($row['details_json'] ?? '[]'), true);
    return [
        'id' => (string)$row['id'],
        'name' => $row['name'],
        'desc' => $row['description'],
        'longDesc' => $row['long_desc'] ?? '',
        'iconName' => $row['icon_name'] ?: 'Video',
        'image' => $row['image_url'] ?? '',
        'details' => is_array($details) ? $details : [],
        'sortOrder' => (int)$row['sort_order'],
        'isActive' => (bool)$row['is_active'],
    ];
}

if ($method === 'GET') {
    $authUser = getAuthenticatedUser();
    if ($authUser) {
        $stmt = $pdo->query('SELECT * FROM services ORDER BY sort_order ASC, id ASC');
    } else {
        $stmt = $pdo->query('SELECT * FROM services WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
    }

    $services = array_map('formatServiceRow', $stmt->fetchAll());
    jsonResponse(['services' => $services]);
}

if ($method === 'POST') {
    requireAuth();
    $input = getJsonInput();

    $name = trim((string)($input['name'] ?? ''));
    $desc = trim((string)($input['desc'] ?? ''));
    if ($name === '' || $desc === '') {
        jsonResponse(['error' => 'Le nom et la description courte sont obligatoires.'], 422);
    }

    $longDesc = trim((string)($input['longDesc'] ?? ''));
    $iconName = trim((string)($input['iconName'] ?? 'Video')) ?: 'Video';
    $image = trim((string)($input['image'] ?? ''));
    $details = is_array($input['details'] ?? null) ? array_values(array_filter(array_map('trim', $input['details']))) : [];
    $sortOrder = (int)($input['sortOrder'] ?? 0);
    $isActive = array_key_exists('isActive', $input) ? (!empty($input['isActive']) ? 1 : 0) : 1;

    $stmt = $pdo->prepare(
        'INSERT INTO services (name, description, long_desc, icon_name, image_url, details_json, sort_order, is_active)
         VALUES (:name, :description, :long_desc, :icon_name, :image_url, :details_json, :sort_order, :is_active)'
    );
    $stmt->execute([
        'name' => $name,
        'description' => $desc,
        'long_desc' => $longDesc,
        'icon_name' => $iconName,
        'image_url' => $image,
        'details_json' => json_encode($details, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
        'sort_order' => $sortOrder,
        'is_active' => $isActive,
    ]);

    $id = (int)$pdo->lastInsertId();
    $fetch = $pdo->prepare('SELECT * FROM services WHERE id = :id');
    $fetch->execute(['id' => $id]);

    jsonResponse(['service' => formatServiceRow($fetch->fetch())], 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    requireAuth();
    $input = getJsonInput();
    $id = (int)($_GET['id'] ?? ($input['id'] ?? 0));

    if ($id <= 0) {
        jsonResponse(['error' => 'Identifiant du service manquant.'], 422);
    }

    $stmt = $pdo->prepare('SELECT * FROM services WHERE id = :id LIMIT 1');
    $stmt->execute(['id' => $id]);
    $existing = $stmt->fetch();
    if (!$existing) {
        jsonResponse(['error' => 'Service introuvable.'], 404);
    }

    $name = array_key_exists('name', $input) ? trim((string)$input['name']) : $existing['name'];
    $desc = array_key_exists('desc', $input) ? trim((string)$input['desc']) : $existing['description'];
    if ($name === '' || $desc === '') {
        jsonResponse(['error' => 'Le nom et la description sont obligatoires.'], 422);
    }

    $longDesc = array_key_exists('longDesc', $input) ? trim((string)$input['longDesc']) : $existing['long_desc'];
    $iconName = array_key_exists('iconName', $input) ? (trim((string)$input['iconName']) ?: 'Video') : $existing['icon_name'];
    $image = array_key_exists('image', $input) ? trim((string)$input['image']) : $existing['image_url'];
    $detailsJson = array_key_exists('details', $input) && is_array($input['details'])
        ? json_encode(array_values(array_filter(array_map('trim', $input['details']))), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)
        : $existing['details_json'];
    $sortOrder = array_key_exists('sortOrder', $input) ? (int)$input['sortOrder'] : (int)$existing['sort_order'];
    $isActive = array_key_exists('isActive', $input) ? (!empty($input['isActive']) ? 1 : 0) : (int)$existing['is_active'];

    $upd = $pdo->prepare(
        'UPDATE services
         SET name = :name,
             description = :description,
             long_desc = :long_desc,
             icon_name = :icon_name,
             image_url = :image_url,
             details_json = :details_json,
             sort_order = :sort_order,
             is_active = :is_active
         WHERE id = :id'
    );
    $upd->execute([
        'name' => $name,
        'description' => $desc,
        'long_desc' => $longDesc,
        'icon_name' => $iconName,
        'image_url' => $image,
        'details_json' => $detailsJson,
        'sort_order' => $sortOrder,
        'is_active' => $isActive,
        'id' => $id,
    ]);

    $fetch = $pdo->prepare('SELECT * FROM services WHERE id = :id');
    $fetch->execute(['id' => $id]);

    jsonResponse(['service' => formatServiceRow($fetch->fetch())]);
}

if ($method === 'DELETE') {
    requireAuth();
    $input = getJsonInput();
    $id = (int)($_GET['id'] ?? ($input['id'] ?? 0));

    if ($id <= 0) {
        jsonResponse(['error' => 'Identifiant du service manquant.'], 422);
    }

    $stmt = $pdo->prepare('DELETE FROM services WHERE id = :id');
    $stmt->execute(['id' => $id]);

    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Service introuvable.'], 404);
    }

    jsonResponse(['message' => 'Service supprimé.', 'id' => (string)$id]);
}

jsonResponse(['error' => 'Méthode non autorisée.'], 405);
