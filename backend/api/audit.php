<?php
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/security.php';
require_once __DIR__ . '/../config/database.php';

sendCorsHeaders();

$currentUser = requireAuth();
if (!isAdminRole($currentUser['role'] ?? null)) {
    jsonResponse(['error' => 'Accès réservé aux administrateurs.'], 403);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

function formatAuditRow(array $row): array
{
    return [
        'id' => (string)$row['id'],
        'actorEmail' => $row['actor_email'],
        'action' => $row['action'],
        'entity' => $row['entity'],
        'entityId' => $row['entity_id'],
        'details' => $row['details'],
        'ipAddress' => $row['ip_address'],
        'isArchived' => (bool)($row['is_archived'] ?? 0),
        'expiresAt' => !empty($row['expires_at'])
            ? gmdate('Y-m-d\TH:i:s\Z', strtotime((string)$row['expires_at']))
            : null,
        'createdAt' => gmdate('Y-m-d\TH:i:s\Z', strtotime((string)$row['created_at']) ?: time()),
    ];
}

function formatDeletedRecord(array $row): array
{
    return [
        'id' => (string)$row['id'],
        'entity' => $row['entity'],
        'originalId' => $row['original_id'],
        'label' => $row['label'],
        'deletedBy' => $row['deleted_by'],
        'deletedAt' => gmdate('Y-m-d\TH:i:s\Z', strtotime((string)$row['deleted_at']) ?: time()),
    ];
}

try {
    $pdo = getDbConnection();

    // Archiver automatiquement les entrées du journal dont le chronomètre a expiré
    $pdo->exec('UPDATE audit_logs SET is_archived = 1 WHERE is_archived = 0 AND expires_at IS NOT NULL AND expires_at <= NOW()');

    if ($method === 'GET') {
        $limit = isset($_GET['limit']) ? min(200, max(10, (int)$_GET['limit'])) : 50;
        $retentionMinutes = getAuditRetentionMinutes($pdo);

        $stmt = $pdo->prepare('SELECT * FROM audit_logs WHERE is_archived = 0 ORDER BY id DESC LIMIT :lim');
        $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
        $stmt->execute();
        $logs = array_map('formatAuditRow', $stmt->fetchAll());

        $archStmt = $pdo->prepare('SELECT * FROM audit_logs WHERE is_archived = 1 ORDER BY id DESC LIMIT 100');
        $archStmt->execute();
        $archivedLogs = array_map('formatAuditRow', $archStmt->fetchAll());

        $delStmt = $pdo->query('SELECT * FROM deleted_records WHERE restored_at IS NULL ORDER BY id DESC LIMIT 100');
        $deletedRecords = array_map('formatDeletedRecord', $delStmt->fetchAll());

        jsonResponse([
            'logs' => $logs,
            'archivedLogs' => $archivedLogs,
            'retentionMinutes' => $retentionMinutes,
            'deletedRecords' => $deletedRecords,
        ]);
    }

    if ($method === 'POST' || $method === 'PUT') {
        $input = getJsonInput();
        $action = (string)($input['action'] ?? '');

        if ($action === 'set_retention') {
            $minutes = max(0, min(525600, (int)($input['retentionMinutes'] ?? 0)));
            $json = json_encode(['auditRetentionMinutes' => $minutes], JSON_UNESCAPED_UNICODE);

            $pdo->prepare(
                "INSERT INTO site_settings (section_key, content_json)
                 VALUES ('security', :json)
                 ON DUPLICATE KEY UPDATE content_json = VALUES(content_json)"
            )->execute(['json' => $json]);

            if ($minutes === 0) {
                $pdo->exec('UPDATE audit_logs SET expires_at = NULL WHERE is_archived = 0');
            } else {
                $upd = $pdo->prepare(
                    'UPDATE audit_logs
                     SET expires_at = DATE_ADD(created_at, INTERVAL :mins MINUTE)
                     WHERE is_archived = 0'
                );
                $upd->bindValue(':mins', $minutes, PDO::PARAM_INT);
                $upd->execute();

                $pdo->exec('UPDATE audit_logs SET is_archived = 1 WHERE is_archived = 0 AND expires_at IS NOT NULL AND expires_at <= NOW()');
            }

            recordAuditLog($pdo, (int)$currentUser['id'], $currentUser['email'], 'SET_TIMER', 'audit_logs', null, $minutes > 0 ? "$minutes min" : 'Permanent');
            jsonResponse([
                'message' => $minutes > 0 ? "Chronomètre réglé sur $minutes minute(s)." : 'Chronomètre désactivé (conservation permanente).',
                'retentionMinutes' => $minutes,
            ]);
        }

        if ($action === 'archive_active') {
            $pdo->exec('UPDATE audit_logs SET is_archived = 1 WHERE is_archived = 0');
            jsonResponse(['message' => 'Journal actif vidé (entrées déplacées vers Entrées disparues).']);
        }

        if ($action === 'delete_log') {
            $logId = (int)($input['id'] ?? 0);
            if ($logId <= 0) {
                jsonResponse(['error' => 'Identifiant du log manquant.'], 422);
            }
            $permanent = !empty($input['permanent']);

            $chk = $pdo->prepare('SELECT id, is_archived FROM audit_logs WHERE id = :id LIMIT 1');
            $chk->execute(['id' => $logId]);
            $row = $chk->fetch();
            if (!$row) {
                jsonResponse(['error' => 'Entrée du journal introuvable.'], 404);
            }

            if ($permanent || (int)$row['is_archived'] === 1) {
                $pdo->prepare('DELETE FROM audit_logs WHERE id = :id')->execute(['id' => $logId]);
                jsonResponse(['message' => 'Entrée du journal supprimée définitivement.']);
            } else {
                $pdo->prepare('UPDATE audit_logs SET is_archived = 1 WHERE id = :id')->execute(['id' => $logId]);
                jsonResponse(['message' => 'Entrée supprimée du journal actif (récupérable dans Entrées disparues).']);
            }
        }

        if ($action === 'purge_archived_logs') {
            $pdo->exec('DELETE FROM audit_logs WHERE is_archived = 1');
            jsonResponse(['message' => 'Toutes les entrées archivées du journal ont été supprimées définitivement.']);
        }

        if ($action === 'restore_log') {
            $logId = (int)($input['id'] ?? 0);
            if ($logId <= 0) {
                jsonResponse(['error' => 'Identifiant du log manquant.'], 422);
            }
            $retentionMinutes = getAuditRetentionMinutes($pdo);
            $newExp = $retentionMinutes > 0 ? date('Y-m-d H:i:s', time() + ($retentionMinutes * 60)) : null;

            $stmt = $pdo->prepare('UPDATE audit_logs SET is_archived = 0, expires_at = :exp WHERE id = :id');
            $stmt->execute(['exp' => $newExp, 'id' => $logId]);
            jsonResponse(['message' => 'Entrée du journal restaurée.']);
        }

        if ($action === 'restore_all_logs') {
            $retentionMinutes = getAuditRetentionMinutes($pdo);
            $newExp = $retentionMinutes > 0 ? date('Y-m-d H:i:s', time() + ($retentionMinutes * 60)) : null;

            $stmt = $pdo->prepare('UPDATE audit_logs SET is_archived = 0, expires_at = :exp WHERE is_archived = 1');
            $stmt->execute(['exp' => $newExp]);
            jsonResponse(['message' => 'Toutes les entrées disparues du journal ont été récupérées.']);
        }

        if ($action === 'restore_record') {
            $recId = (int)($input['id'] ?? 0);
            if ($recId <= 0) {
                jsonResponse(['error' => 'Identifiant de sauvegarde manquant.'], 422);
            }

            $stmt = $pdo->prepare('SELECT * FROM deleted_records WHERE id = :id AND restored_at IS NULL LIMIT 1');
            $stmt->execute(['id' => $recId]);
            $rec = $stmt->fetch();

            if (!$rec) {
                jsonResponse(['error' => 'Donnée introuvable ou déjà restaurée.'], 404);
            }

            $payload = json_decode((string)$rec['data_json'], true);
            if (!is_array($payload)) {
                jsonResponse(['error' => 'Données de sauvegarde corrompues.'], 500);
            }

            $pdo->beginTransaction();

            if ($rec['entity'] === 'articles') {
                $art = $payload['article'] ?? $payload;
                $checkId = $pdo->prepare('SELECT id FROM articles WHERE id = :id');
                $checkId->execute(['id' => (int)$art['id']]);
                $idFree = !$checkId->fetch();

                if ($idFree) {
                    $ins = $pdo->prepare(
                        'INSERT INTO articles (id, title, summary, content, category, image_url, fallback_image, author, status, is_featured, views, user_id, published_at)
                         VALUES (:id, :title, :summary, :content, :category, :image_url, :fallback_image, :author, :status, :is_featured, :views, :user_id, :published_at)'
                    );
                    $ins->execute([
                        'id' => (int)$art['id'],
                        'title' => $art['title'],
                        'summary' => $art['summary'] ?? '',
                        'content' => $art['content'],
                        'category' => $art['category'],
                        'image_url' => $art['image_url'] ?? '',
                        'fallback_image' => $art['fallback_image'] ?? '',
                        'author' => $art['author'],
                        'status' => $art['status'] ?? 'published',
                        'is_featured' => (int)($art['is_featured'] ?? 0),
                        'views' => (int)($art['views'] ?? 0),
                        'user_id' => $art['user_id'] ? (int)$art['user_id'] : null,
                        'published_at' => $art['published_at'] ?? date('Y-m-d H:i:s'),
                    ]);
                    $restoredArticleId = (int)$art['id'];
                } else {
                    $ins = $pdo->prepare(
                        'INSERT INTO articles (title, summary, content, category, image_url, fallback_image, author, status, is_featured, views, user_id, published_at)
                         VALUES (:title, :summary, :content, :category, :image_url, :fallback_image, :author, :status, :is_featured, :views, :user_id, :published_at)'
                    );
                    $ins->execute([
                        'title' => $art['title'],
                        'summary' => $art['summary'] ?? '',
                        'content' => $art['content'],
                        'category' => $art['category'],
                        'image_url' => $art['image_url'] ?? '',
                        'fallback_image' => $art['fallback_image'] ?? '',
                        'author' => $art['author'],
                        'status' => $art['status'] ?? 'published',
                        'is_featured' => (int)($art['is_featured'] ?? 0),
                        'views' => (int)($art['views'] ?? 0),
                        'user_id' => $art['user_id'] ? (int)$art['user_id'] : null,
                        'published_at' => $art['published_at'] ?? date('Y-m-d H:i:s'),
                    ]);
                    $restoredArticleId = (int)$pdo->lastInsertId();
                }

                foreach (($payload['comments'] ?? []) as $cm) {
                    $cIns = $pdo->prepare(
                        'INSERT INTO comments (article_id, author_name, content, status, created_at)
                         VALUES (:aid, :author_name, :content, :status, :created_at)'
                    );
                    $cIns->execute([
                        'aid' => $restoredArticleId,
                        'author_name' => $cm['author_name'],
                        'content' => $cm['content'],
                        'status' => $cm['status'] ?? 'approved',
                        'created_at' => $cm['created_at'] ?? date('Y-m-d H:i:s'),
                    ]);
                }
            } elseif ($rec['entity'] === 'categories') {
                $slugCheck = $pdo->prepare('SELECT id FROM categories WHERE slug = :slug');
                $slugCheck->execute(['slug' => $payload['slug']]);
                $slug = $slugCheck->fetch() ? ($payload['slug'] . '-' . time()) : $payload['slug'];

                $ins = $pdo->prepare(
                    'INSERT INTO categories (name, slug, custom_path, sort_order, is_active)
                     VALUES (:name, :slug, :custom_path, :sort_order, :is_active)'
                );
                $ins->execute([
                    'name' => $payload['name'],
                    'slug' => $slug,
                    'custom_path' => $payload['custom_path'] ?? null,
                    'sort_order' => (int)($payload['sort_order'] ?? 0),
                    'is_active' => (int)($payload['is_active'] ?? 1),
                ]);
            } elseif ($rec['entity'] === 'messages') {
                $ins = $pdo->prepare(
                    'INSERT INTO messages (name, email, subject, message, is_read, created_at)
                     VALUES (:name, :email, :subject, :message, :is_read, :created_at)'
                );
                $ins->execute([
                    'name' => $payload['name'],
                    'email' => $payload['email'],
                    'subject' => $payload['subject'],
                    'message' => $payload['message'],
                    'is_read' => (int)($payload['is_read'] ?? 0),
                    'created_at' => $payload['created_at'] ?? date('Y-m-d H:i:s'),
                ]);
            } elseif ($rec['entity'] === 'comments') {
                $aCheck = $pdo->prepare('SELECT id FROM articles WHERE id = :id');
                $aCheck->execute(['id' => (int)$payload['article_id']]);
                if (!$aCheck->fetch()) {
                    $pdo->rollBack();
                    jsonResponse(['error' => 'Restaurez d\'abord l\'article associé avant ce commentaire.'], 422);
                }
                $ins = $pdo->prepare(
                    'INSERT INTO comments (article_id, author_name, content, status, created_at)
                     VALUES (:aid, :author_name, :content, :status, :created_at)'
                );
                $ins->execute([
                    'aid' => (int)$payload['article_id'],
                    'author_name' => $payload['author_name'],
                    'content' => $payload['content'],
                    'status' => $payload['status'] ?? 'approved',
                    'created_at' => $payload['created_at'] ?? date('Y-m-d H:i:s'),
                ]);
            } else {
                $pdo->rollBack();
                jsonResponse(['error' => 'Type de donnée non restaurable.'], 422);
            }

            $pdo->prepare('UPDATE deleted_records SET restored_at = NOW() WHERE id = :id')
                ->execute(['id' => $recId]);
            $pdo->commit();

            recordAuditLog($pdo, (int)$currentUser['id'], $currentUser['email'], 'RESTORE', $rec['entity'], (string)$rec['original_id'], $rec['label']);
            jsonResponse(['message' => 'Donnée récupérée et restaurée dans la base de données.']);
        }

        if ($action === 'purge_record') {
            if (!isSuperAdminRole($currentUser['role'] ?? null)) {
                jsonResponse(['error' => 'Seul l\'Admin Principal peut supprimer définitivement une sauvegarde.'], 403);
            }
            $recId = (int)($input['id'] ?? 0);
            $pdo->prepare('DELETE FROM deleted_records WHERE id = :id')->execute(['id' => $recId]);
            jsonResponse(['message' => 'Sauvegarde supprimée définitivement.']);
        }

        jsonResponse(['error' => 'Action non reconnue.'], 400);
    }

    jsonResponse(['error' => 'Méthode non autorisée.'], 405);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    serverErrorResponse('audit', $e, 'Erreur lors de la lecture du journal d\'audit.');
}
