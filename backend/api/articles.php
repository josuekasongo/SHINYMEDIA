<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/security.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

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
    ];
    return $map[$slug] ?? 'https://placehold.co/800x500/0f172a/ffffff?text=SHINY+MEDIA';
}

try {
    $pdo = getDbConnection();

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

            // Limiter l'incrément à 1 vue / 5 min par IP et par article
            $viewKey = hash('sha256', 'view:' . $viewId . '|' . getClientIp());
            $now = time();
            $chk = $pdo->prepare('SELECT reset_at FROM rate_limits WHERE rate_key = :k LIMIT 1');
            $chk->execute(['k' => $viewKey]);
            $existingView = $chk->fetch();

            if (!$existingView || (int)$existingView['reset_at'] < $now) {
                $pdo->prepare("UPDATE articles SET views = views + 1 WHERE id = :id AND status = 'published'")
                    ->execute(['id' => $viewId]);
                $pdo->prepare(
                    'INSERT INTO rate_limits (rate_key, attempts, reset_at) VALUES (:k, 1, :r)
                     ON DUPLICATE KEY UPDATE reset_at = VALUES(reset_at)'
                )->execute(['k' => $viewKey, 'r' => $now + 300]);
            }

            $fetch = $pdo->prepare('SELECT views FROM articles WHERE id = :id LIMIT 1');
            $fetch->execute(['id' => $viewId]);
            $row = $fetch->fetch();
            jsonResponse(['views' => (int)($row['views'] ?? 0)]);
        }

        $user = requireAuth();

        $title = validateLength((string)($input['title'] ?? ''), 255, 'Le titre');
        $content = validateLength((string)($input['content'] ?? ''), 100000, 'Le contenu');

        if ($title === '' || $content === '') {
            jsonResponse(['error' => 'Le titre et le contenu sont obligatoires.'], 422);
        }

        $category = validateLength((string)($input['category'] ?? 'Politique'), 80, 'La catégorie') ?: 'Politique';
        $summary = validateLength((string)($input['summary'] ?? ''), 1000, 'Le résumé');
        $imageUrl = trim((string)($input['imageUrl'] ?? ''));
        $fallbackImage = trim((string)($input['fallbackImage'] ?? '')) ?: defaultFallbackForCategory($category);

        if (!isSafeHttpUrl($imageUrl) || !isSafeHttpUrl($fallbackImage)) {
            jsonResponse(['error' => 'URL d\'image non autorisée.'], 422);
        }

        $author = validateLength((string)($input['author'] ?? ''), 120, 'L\'auteur') ?: $user['name'];
        $status = (($input['status'] ?? 'published') === 'draft') ? 'draft' : 'published';
        $isFeatured = !empty($input['isFeatured']) ? 1 : 0;

        $pdo->beginTransaction();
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
        $pdo->commit();

        recordAuditLog($pdo, (int)$user['id'], $user['email'], 'CREATE', 'articles', (string)$newId, $title);

        $fetch = $pdo->prepare('SELECT * FROM articles WHERE id = :id');
        $fetch->execute(['id' => $newId]);
        $created = $fetch->fetch();

        jsonResponse(['article' => formatArticleRow($created)], 201);
    }

    if ($method === 'PUT' || $method === 'PATCH') {
        $user = requireAuth();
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

        if ($method === 'PATCH' && isset($input['toggleStatus'])) {
            $nextStatus = $existing['status'] === 'published' ? 'draft' : 'published';
            $upd = $pdo->prepare('UPDATE articles SET status = :status WHERE id = :id');
            $upd->execute(['status' => $nextStatus, 'id' => $id]);
            recordAuditLog($pdo, (int)$user['id'], $user['email'], 'TOGGLE_STATUS', 'articles', (string)$id, $nextStatus);
        } else {
            $title = array_key_exists('title', $input)
                ? validateLength((string)$input['title'], 255, 'Le titre')
                : $existing['title'];
            $content = array_key_exists('content', $input)
                ? validateLength((string)$input['content'], 100000, 'Le contenu')
                : $existing['content'];

            if ($title === '' || $content === '') {
                jsonResponse(['error' => 'Le titre et le contenu ne peuvent pas être vides.'], 422);
            }

            $category = array_key_exists('category', $input)
                ? validateLength((string)$input['category'], 80, 'La catégorie')
                : $existing['category'];
            $summary = array_key_exists('summary', $input)
                ? validateLength((string)$input['summary'], 1000, 'Le résumé')
                : $existing['summary'];
            $imageUrl = array_key_exists('imageUrl', $input) ? trim((string)$input['imageUrl']) : $existing['image_url'];
            $fallbackImage = array_key_exists('fallbackImage', $input)
                ? trim((string)$input['fallbackImage'])
                : ($existing['fallback_image'] ?: defaultFallbackForCategory($category));

            if (!isSafeHttpUrl($imageUrl) || !isSafeHttpUrl($fallbackImage)) {
                jsonResponse(['error' => 'URL d\'image non autorisée.'], 422);
            }

            $author = array_key_exists('author', $input)
                ? validateLength((string)$input['author'], 120, 'L\'auteur')
                : $existing['author'];
            $status = array_key_exists('status', $input)
                ? (($input['status'] === 'draft') ? 'draft' : 'published')
                : $existing['status'];
            $isFeatured = array_key_exists('isFeatured', $input)
                ? (!empty($input['isFeatured']) ? 1 : 0)
                : (int)$existing['is_featured'];

            $pdo->beginTransaction();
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
            $pdo->commit();
            recordAuditLog($pdo, (int)$user['id'], $user['email'], 'UPDATE', 'articles', (string)$id, $title);
        }

        $fetch = $pdo->prepare('SELECT * FROM articles WHERE id = :id');
        $fetch->execute(['id' => $id]);
        $updated = $fetch->fetch();

        jsonResponse(['article' => formatArticleRow($updated)]);
    }

    if ($method === 'DELETE') {
        $user = requireAuth();
        $input = getJsonInput();
        $id = (int)($_GET['id'] ?? ($input['id'] ?? 0));

        if ($id <= 0) {
            jsonResponse(['error' => 'Identifiant de l\'article manquant.'], 422);
        }

        $fetch = $pdo->prepare('SELECT * FROM articles WHERE id = :id LIMIT 1');
        $fetch->execute(['id' => $id]);
        $existing = $fetch->fetch();

        if (!$existing) {
            jsonResponse(['error' => 'Article introuvable.'], 404);
        }

        $cStmt = $pdo->prepare('SELECT * FROM comments WHERE article_id = :id');
        $cStmt->execute(['id' => $id]);
        $comments = $cStmt->fetchAll();

        $pdo->beginTransaction();
        saveDeletedRecord(
            $pdo,
            'articles',
            (string)$id,
            $existing['title'],
            ['article' => $existing, 'comments' => $comments],
            $user['email']
        );

        $stmt = $pdo->prepare('DELETE FROM articles WHERE id = :id');
        $stmt->execute(['id' => $id]);
        $pdo->commit();

        recordAuditLog($pdo, (int)$user['id'], $user['email'], 'DELETE', 'articles', (string)$id, $existing['title']);
        jsonResponse(['message' => 'Article supprimé et sauvegardé dans la corbeille de récupération.', 'id' => (string)$id]);
    }

    jsonResponse(['error' => 'Méthode non autorisée.'], 405);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    serverErrorResponse('articles', $e, 'Erreur lors du traitement des articles.');
}
