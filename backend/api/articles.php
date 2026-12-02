<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = getDbConnection();

function formatArticleRow(array $row): array
{
    $dateValue = $row['published_at'] ?? $row['created_at'] ?? date('Y-m-d H:i:s');
    $timestamp = strtotime((string)$dateValue) ?: time();

    return [
        'id' => (string)$row['id'],
        'title' => $row['title'],
        'summary' => $row['summary'] ?? '',
        'content' => $row['content'],
        'category' => $row['category'],
        'imageUrl' => $row['image_url'] ?? '',
        'fallbackImage' => $row['fallback_image'] ?? '',
        'author' => $row['author'],
        'status' => $row['status'],
        'isFeatured' => (bool)$row['is_featured'],
        'views' => (int)($row['views'] ?? 0),
        'date' => gmdate('Y-m-d\TH:i:s\Z', $timestamp),
    ];
}

function defaultFallbackForCategory(string $category): string
{
    $slug = strtolower(iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $category) ?: $category);
    $map = [
        'economie' => 'https://placehold.co/800x500/1e3a5f/ffffff?text=Economie',
        'politique' => 'https://placehold.co/800x500/1a1a2e/ffffff?text=Politique',
        'culture' => 'https://placehold.co/800x500/4a0e8f/ffffff?text=Culture',
        'sport' => 'https://placehold.co/800x500/1a472a/ffffff?text=Sport',
        'societe' => 'https://placehold.co/800x500/2c3e50/ffffff?text=Societe',
        'autres' => 'https://placehold.co/800x500/7f1d1d/ffffff?text=Autres',
    ];
    return $map[$slug] ?? 'https://placehold.co/800x500/0f172a/ffffff?text=SHINY+MEDIA';
}

if ($method === 'GET') {
    $authUser = getAuthenticatedUser();
    $id = isset($_GET['id']) ? (int)$_GET['id'] : null;

    if ($id) {
        $stmt = $pdo->prepare('SELECT * FROM articles WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();

        if (!$row || ($row['status'] !== 'published' && !$authUser)) {
            jsonResponse(['error' => 'Article introuvable.'], 404);
        }

        jsonResponse(['article' => formatArticleRow($row)]);
    }

    if ($authUser) {
        $stmt = $pdo->query('SELECT * FROM articles ORDER BY published_at DESC, id DESC');
    } else {
        $stmt = $pdo->query("SELECT * FROM articles WHERE status = 'published' ORDER BY published_at DESC, id DESC");
    }

    $articles = array_map('formatArticleRow', $stmt->fetchAll());
    jsonResponse(['articles' => $articles]);
}

if ($method === 'POST') {
    $input = getJsonInput();
    $action = $_GET['action'] ?? ($input['action'] ?? '');

    if ($action === 'view') {
        $viewId = (int)($_GET['id'] ?? ($input['id'] ?? 0));
        if ($viewId <= 0) {
            jsonResponse(['error' => 'Identifiant invalide.'], 422);
        }
        $stmt = $pdo->prepare('UPDATE articles SET views = views + 1 WHERE id = :id');
        $stmt->execute(['id' => $viewId]);

        $fetch = $pdo->prepare('SELECT views FROM articles WHERE id = :id LIMIT 1');
        $fetch->execute(['id' => $viewId]);
        $row = $fetch->fetch();
        jsonResponse(['views' => (int)($row['views'] ?? 0)]);
    }

    $user = requireAuth();

    $title = trim((string)($input['title'] ?? ''));
    $content = trim((string)($input['content'] ?? ''));

    if ($title === '' || $content === '') {
        jsonResponse(['error' => 'Le titre et le contenu sont obligatoires.'], 422);
    }

    $category = trim((string)($input['category'] ?? 'Politique')) ?: 'Politique';
    $summary = trim((string)($input['summary'] ?? ''));
    $imageUrl = trim((string)($input['imageUrl'] ?? ''));
    $fallbackImage = trim((string)($input['fallbackImage'] ?? '')) ?: defaultFallbackForCategory($category);
    $author = trim((string)($input['author'] ?? '')) ?: $user['name'];
    $status = (($input['status'] ?? 'published') === 'draft') ? 'draft' : 'published';
    $isFeatured = !empty($input['isFeatured']) ? 1 : 0;

    if ($isFeatured) {
        $pdo->exec('UPDATE articles SET is_featured = 0');
    }

    $stmt = $pdo->prepare(
        'INSERT INTO articles (title, summary, content, category, image_url, fallback_image, author, status, is_featured, user_id, published_at)
         VALUES (:title, :summary, :content, :category, :image_url, :fallback_image, :author, :status, :is_featured, :user_id, NOW())'
    );
    $stmt->execute([
        'title' => $title,
        'summary' => $summary,
        'content' => $content,
        'category' => $category,
        'image_url' => $imageUrl,
        'fallback_image' => $fallbackImage,
        'author' => $author,
        'status' => $status,
        'is_featured' => $isFeatured,
        'user_id' => (int)$user['id'],
    ]);

    $newId = (int)$pdo->lastInsertId();
    $fetch = $pdo->prepare('SELECT * FROM articles WHERE id = :id');
    $fetch->execute(['id' => $newId]);
    $created = $fetch->fetch();

    jsonResponse(['article' => formatArticleRow($created)], 201);
}

if ($method === 'PUT' || $method === 'PATCH') {
    requireAuth();
    $input = getJsonInput();
    $id = (int)($_GET['id'] ?? ($input['id'] ?? 0));

    if ($id <= 0) {
        jsonResponse(['error' => 'Identifiant de l\'article manquant.'], 422);
    }

    $stmt = $pdo->prepare('SELECT * FROM articles WHERE id = :id LIMIT 1');
    $stmt->execute(['id' => $id]);
    $existing = $stmt->fetch();

    if (!$existing) {
        jsonResponse(['error' => 'Article introuvable.'], 404);
    }

    // Bascule rapide de statut uniquement si demandé
    if ($method === 'PATCH' && isset($input['toggleStatus'])) {
        $nextStatus = $existing['status'] === 'published' ? 'draft' : 'published';
        $upd = $pdo->prepare('UPDATE articles SET status = :status WHERE id = :id');
        $upd->execute(['status' => $nextStatus, 'id' => $id]);
    } else {
        $title = array_key_exists('title', $input) ? trim((string)$input['title']) : $existing['title'];
        $content = array_key_exists('content', $input) ? trim((string)$input['content']) : $existing['content'];

        if ($title === '' || $content === '') {
            jsonResponse(['error' => 'Le titre et le contenu ne peuvent pas être vides.'], 422);
        }

        $category = array_key_exists('category', $input) ? trim((string)$input['category']) : $existing['category'];
        $summary = array_key_exists('summary', $input) ? trim((string)$input['summary']) : $existing['summary'];
        $imageUrl = array_key_exists('imageUrl', $input) ? trim((string)$input['imageUrl']) : $existing['image_url'];
        $fallbackImage = array_key_exists('fallbackImage', $input)
            ? trim((string)$input['fallbackImage'])
            : ($existing['fallback_image'] ?: defaultFallbackForCategory($category));
        $author = array_key_exists('author', $input) ? trim((string)$input['author']) : $existing['author'];
        $status = array_key_exists('status', $input)
            ? (($input['status'] === 'draft') ? 'draft' : 'published')
            : $existing['status'];
        $isFeatured = array_key_exists('isFeatured', $input)
            ? (!empty($input['isFeatured']) ? 1 : 0)
            : (int)$existing['is_featured'];

        if ($isFeatured) {
            $pdo->prepare('UPDATE articles SET is_featured = 0 WHERE id != :id')->execute(['id' => $id]);
        }

        $upd = $pdo->prepare(
            'UPDATE articles
             SET title = :title,
                 summary = :summary,
                 content = :content,
                 category = :category,
                 image_url = :image_url,
                 fallback_image = :fallback_image,
                 author = :author,
                 status = :status,
                 is_featured = :is_featured
             WHERE id = :id'
        );
        $upd->execute([
            'title' => $title,
            'summary' => $summary,
            'content' => $content,
            'category' => $category,
            'image_url' => $imageUrl,
            'fallback_image' => $fallbackImage,
            'author' => $author,
            'status' => $status,
            'is_featured' => $isFeatured,
            'id' => $id,
        ]);
    }

    $fetch = $pdo->prepare('SELECT * FROM articles WHERE id = :id');
    $fetch->execute(['id' => $id]);
    $updated = $fetch->fetch();

    jsonResponse(['article' => formatArticleRow($updated)]);
}

if ($method === 'DELETE') {
    requireAuth();
    $input = getJsonInput();
    $id = (int)($_GET['id'] ?? ($input['id'] ?? 0));

    if ($id <= 0) {
        jsonResponse(['error' => 'Identifiant de l\'article manquant.'], 422);
    }

    $stmt = $pdo->prepare('DELETE FROM articles WHERE id = :id');
    $stmt->execute(['id' => $id]);

    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Article introuvable.'], 404);
    }

    jsonResponse(['message' => 'Article supprimé avec succès.', 'id' => (string)$id]);
}

jsonResponse(['error' => 'Méthode non autorisée.'], 405);
