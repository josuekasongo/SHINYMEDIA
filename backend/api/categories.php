<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = getDbConnection();

function slugifyCategory(string $text): string
{
    $ascii = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $text) ?: $text;
    $slug = strtolower(trim($ascii));
    $slug = preg_replace('/[^a-z0-9]+/', '-', $slug);
    return trim((string)$slug, '-') ?: 'categorie';
}

function formatCategoryRow(array $row): array
{
    return [
        'id' => (string)$row['id'],
        'name' => $row['name'],
        'slug' => $row['slug'],
        'path' => $row['custom_path'] ?: ('/category/' . $row['slug']),
        'sortOrder' => (int)$row['sort_order'],
        'isActive' => (bool)$row['is_active'],
    ];
}

if ($method === 'GET') {
    $authUser = getAuthenticatedUser();
    if ($authUser) {
        $stmt = $pdo->query('SELECT * FROM categories ORDER BY sort_order ASC, id ASC');
    } else {
        $stmt = $pdo->query('SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
    }

    $categories = array_map('formatCategoryRow', $stmt->fetchAll());
    jsonResponse(['categories' => $categories]);
}

if ($method === 'POST') {
    requireAuth();
    $input = getJsonInput();
    $name = trim((string)($input['name'] ?? ''));

    if ($name === '') {
        jsonResponse(['error' => 'Le nom de la rubrique est obligatoire.'], 422);
    }

    $slug = trim((string)($input['slug'] ?? '')) ?: slugifyCategory($name);
    $customPath = trim((string)($input['path'] ?? ''));
    $sortOrder = (int)($input['sortOrder'] ?? 0);
    $isActive = array_key_exists('isActive', $input) ? (!empty($input['isActive']) ? 1 : 0) : 1;

    $check = $pdo->prepare('SELECT id FROM categories WHERE slug = :slug LIMIT 1');
    $check->execute(['slug' => $slug]);
    if ($check->fetch()) {
        jsonResponse(['error' => 'Une rubrique avec cet identifiant existe déjà.'], 409);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO categories (name, slug, custom_path, sort_order, is_active)
         VALUES (:name, :slug, :custom_path, :sort_order, :is_active)'
    );
    $stmt->execute([
        'name' => $name,
        'slug' => $slug,
        'custom_path' => $customPath !== '' ? $customPath : null,
        'sort_order' => $sortOrder,
        'is_active' => $isActive,
    ]);

    $id = (int)$pdo->lastInsertId();
    $fetch = $pdo->prepare('SELECT * FROM categories WHERE id = :id');
    $fetch->execute(['id' => $id]);

    jsonResponse(['category' => formatCategoryRow($fetch->fetch())], 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    requireAuth();
    $input = getJsonInput();
    $id = (int)($_GET['id'] ?? ($input['id'] ?? 0));

    if ($id <= 0) {
        jsonResponse(['error' => 'Identifiant de la rubrique manquant.'], 422);
    }

    $stmt = $pdo->prepare('SELECT * FROM categories WHERE id = :id LIMIT 1');
    $stmt->execute(['id' => $id]);
    $existing = $stmt->fetch();
    if (!$existing) {
        jsonResponse(['error' => 'Rubrique introuvable.'], 404);
    }

    $name = array_key_exists('name', $input) ? trim((string)$input['name']) : $existing['name'];
    if ($name === '') {
        jsonResponse(['error' => 'Le nom ne peut pas être vide.'], 422);
    }

    $slug = array_key_exists('slug', $input) ? (trim((string)$input['slug']) ?: slugifyCategory($name)) : $existing['slug'];
    $customPath = array_key_exists('path', $input) ? trim((string)$input['path']) : ($existing['custom_path'] ?? '');
    $sortOrder = array_key_exists('sortOrder', $input) ? (int)$input['sortOrder'] : (int)$existing['sort_order'];
    $isActive = array_key_exists('isActive', $input) ? (!empty($input['isActive']) ? 1 : 0) : (int)$existing['is_active'];

    $upd = $pdo->prepare(
        'UPDATE categories
         SET name = :name,
             slug = :slug,
             custom_path = :custom_path,
             sort_order = :sort_order,
             is_active = :is_active
         WHERE id = :id'
    );
    $upd->execute([
        'name' => $name,
        'slug' => $slug,
        'custom_path' => $customPath !== '' ? $customPath : null,
        'sort_order' => $sortOrder,
        'is_active' => $isActive,
        'id' => $id,
    ]);

    $fetch = $pdo->prepare('SELECT * FROM categories WHERE id = :id');
    $fetch->execute(['id' => $id]);

    jsonResponse(['category' => formatCategoryRow($fetch->fetch())]);
}

if ($method === 'DELETE') {
    requireAuth();
    $input = getJsonInput();
    $id = (int)($_GET['id'] ?? ($input['id'] ?? 0));

    if ($id <= 0) {
        jsonResponse(['error' => 'Identifiant de la rubrique manquant.'], 422);
    }

    $stmt = $pdo->prepare('DELETE FROM categories WHERE id = :id');
    $stmt->execute(['id' => $id]);

    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Rubrique introuvable.'], 404);
    }

    jsonResponse(['message' => 'Rubrique supprimée.', 'id' => (string)$id]);
}

jsonResponse(['error' => 'Méthode non autorisée.'], 405);
