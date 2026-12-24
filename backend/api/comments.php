<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/security.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

function formatCommentRow(array $row): array
{
    return [
        'id' => (string)$row['id'],
        'articleId' => (string)$row['article_id'],
        'articleTitle' => $row['article_title'] ?? null,
        'authorName' => $row['author_name'],
        'content' => $row['content'],
        'status' => $row['status'],
        'createdAt' => gmdate('Y-m-d\TH:i:s\Z', strtotime((string)($row['created_at'] ?? 'now')) ?: time()),
    ];
}

try {
    $pdo = getDbConnection();

    if ($method === 'GET') {
        $articleId = isset($_GET['article_id']) ? (int)$_GET['article_id'] : 0;

        if ($articleId > 0) {
            $stmt = $pdo->prepare(
                "SELECT * FROM comments WHERE article_id = :article_id AND status = 'approved' ORDER BY created_at DESC, id DESC"
            );
            $stmt->execute(['article_id' => $articleId]);
            $comments = array_map('formatCommentRow', $stmt->fetchAll());
            jsonResponse(['comments' => $comments]);
        }

        requireAuth();
        $stmt = $pdo->query(
            'SELECT c.*, a.title AS article_title
             FROM comments c
             LEFT JOIN articles a ON a.id = c.article_id
             ORDER BY c.created_at DESC, c.id DESC'
        );
        $comments = array_map('formatCommentRow', $stmt->fetchAll());
        jsonResponse(['comments' => $comments]);
    }

    if ($method === 'POST') {
        $input = getJsonInput();

        if (!empty($input['website'])) {
            jsonResponse(['message' => 'Commentaire enregistré.'], 201);
        }

        checkRateLimit($pdo, 'comment_post', 10, 600);

        $articleId = (int)($input['articleId'] ?? 0);
        $authorName = validateLength((string)($input['authorName'] ?? ''), 120, 'Le nom');
        $content = validateLength((string)($input['content'] ?? ''), 2000, 'Le commentaire');

        if ($articleId <= 0 || $authorName === '' || $content === '') {
            jsonResponse(['error' => 'Nom et commentaire sont obligatoires.'], 422);
        }

        $check = $pdo->prepare("SELECT id FROM articles WHERE id = :id AND status = 'published' LIMIT 1");
        $check->execute(['id' => $articleId]);
        if (!$check->fetch()) {
            jsonResponse(['error' => 'Article introuvable ou non publié.'], 404);
        }

        $stmt = $pdo->prepare(
            'INSERT INTO comments (article_id, author_name, content, status) VALUES (:article_id, :author_name, :content, :status)'
        );
        $stmt->execute([
            'article_id' => $articleId,
            'author_name' => $authorName,
            'content' => $content,
            'status' => 'approved',
        ]);

        $id = (int)$pdo->lastInsertId();
        $fetch = $pdo->prepare('SELECT * FROM comments WHERE id = :id');
        $fetch->execute(['id' => $id]);

        jsonResponse(['comment' => formatCommentRow($fetch->fetch())], 201);
    }

    if ($method === 'PATCH') {
        $user = requireAuth();
        $input = getJsonInput();
        $id = (int)($_GET['id'] ?? ($input['id'] ?? 0));
        $status = (($input['status'] ?? 'approved') === 'hidden') ? 'hidden' : 'approved';

        if ($id <= 0) {
            jsonResponse(['error' => 'Identifiant du commentaire manquant.'], 422);
        }

        $stmt = $pdo->prepare('UPDATE comments SET status = :status WHERE id = :id');
        $stmt->execute(['status' => $status, 'id' => $id]);

        $fetch = $pdo->prepare('SELECT c.*, a.title AS article_title FROM comments c LEFT JOIN articles a ON a.id = c.article_id WHERE c.id = :id');
        $fetch->execute(['id' => $id]);
        $row = $fetch->fetch();

        if (!$row) {
            jsonResponse(['error' => 'Commentaire introuvable.'], 404);
        }

        recordAuditLog($pdo, (int)$user['id'], $user['email'], 'MODERATE', 'comments', (string)$id, $status);
        jsonResponse(['comment' => formatCommentRow($row)]);
    }

    if ($method === 'DELETE') {
        $user = requireAuth();
        $input = getJsonInput();
        $id = (int)($_GET['id'] ?? ($input['id'] ?? 0));

        if ($id <= 0) {
            jsonResponse(['error' => 'Identifiant du commentaire manquant.'], 422);
        }

        $fetch = $pdo->prepare('SELECT * FROM comments WHERE id = :id LIMIT 1');
        $fetch->execute(['id' => $id]);
        $existing = $fetch->fetch();

        if (!$existing) {
            jsonResponse(['error' => 'Commentaire introuvable.'], 404);
        }

        $pdo->beginTransaction();
        saveDeletedRecord(
            $pdo,
            'comments',
            (string)$id,
            $existing['author_name'] . ': ' . mb_substr((string)$existing['content'], 0, 80, 'UTF-8'),
            $existing,
            $user['email']
        );
        $stmt = $pdo->prepare('DELETE FROM comments WHERE id = :id');
        $stmt->execute(['id' => $id]);
        $pdo->commit();

        recordAuditLog($pdo, (int)$user['id'], $user['email'], 'DELETE', 'comments', (string)$id);
        jsonResponse(['message' => 'Commentaire supprimé (récupérable dans la corbeille).', 'id' => (string)$id]);
    }

    jsonResponse(['error' => 'Méthode non autorisée.'], 405);
} catch (Throwable $e) {
    serverErrorResponse('comments', $e, 'Erreur lors du traitement des commentaires.');
}
