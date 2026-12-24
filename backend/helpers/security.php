<?php
require_once __DIR__ . '/response.php';

function getClientIp(): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    return substr((string)$ip, 0, 45);
}

function checkRateLimit(PDO $pdo, string $bucket, int $maxAttempts, int $windowSeconds): void
{
    try {
        $key = hash('sha256', $bucket . '|' . getClientIp());
        $now = time();

        $pdo->prepare('DELETE FROM rate_limits WHERE reset_at < :now')->execute(['now' => $now]);

        $stmt = $pdo->prepare('SELECT attempts, reset_at FROM rate_limits WHERE rate_key = :key LIMIT 1');
        $stmt->execute(['key' => $key]);
        $row = $stmt->fetch();

        if (!$row) {
            $ins = $pdo->prepare(
                'INSERT INTO rate_limits (rate_key, attempts, reset_at) VALUES (:key, 1, :reset_at)'
            );
            $ins->execute(['key' => $key, 'reset_at' => $now + $windowSeconds]);
            return;
        }

        if ((int)$row['attempts'] >= $maxAttempts) {
            $retryAfter = max(1, (int)$row['reset_at'] - $now);
            header('Retry-After: ' . $retryAfter);
            jsonResponse([
                'error' => 'Trop de tentatives. Veuillez réessayer dans quelques minutes.',
                'retryAfter' => $retryAfter,
            ], 429);
        }

        $upd = $pdo->prepare('UPDATE rate_limits SET attempts = attempts + 1 WHERE rate_key = :key');
        $upd->execute(['key' => $key]);
    } catch (Throwable $e) {
        logBackendError('rate_limit', $e);
    }
}

function clearRateLimit(PDO $pdo, string $bucket): void
{
    try {
        $key = hash('sha256', $bucket . '|' . getClientIp());
        $pdo->prepare('DELETE FROM rate_limits WHERE rate_key = :key')->execute(['key' => $key]);
    } catch (Throwable $e) {
        logBackendError('clear_rate_limit', $e);
    }
}

function getAuditRetentionMinutes(PDO $pdo): int
{
    try {
        $stmt = $pdo->prepare("SELECT content_json FROM site_settings WHERE section_key = 'security' LIMIT 1");
        $stmt->execute();
        $row = $stmt->fetch();
        if ($row) {
            $data = json_decode((string)$row['content_json'], true);
            if (is_array($data) && isset($data['auditRetentionMinutes'])) {
                return max(0, (int)$data['auditRetentionMinutes']);
            }
        }
    } catch (Throwable $e) {
        logBackendError('audit_retention', $e);
    }
    return 0;
}

function recordAuditLog(PDO $pdo, ?int $userId, string $actorEmail, string $action, string $entity, ?string $entityId = null, string $details = ''): void
{
    try {
        $retentionMinutes = getAuditRetentionMinutes($pdo);
        $expiresAt = $retentionMinutes > 0
            ? date('Y-m-d H:i:s', time() + ($retentionMinutes * 60))
            : null;

        $stmt = $pdo->prepare(
            'INSERT INTO audit_logs (user_id, actor_email, action, entity, entity_id, details, ip_address, is_archived, expires_at)
             VALUES (:user_id, :actor_email, :action, :entity, :entity_id, :details, :ip_address, 0, :expires_at)'
        );
        $stmt->execute([
            'user_id' => $userId,
            'actor_email' => substr($actorEmail, 0, 180),
            'action' => substr($action, 0, 80),
            'entity' => substr($entity, 0, 80),
            'entity_id' => $entityId !== null ? substr($entityId, 0, 64) : null,
            'details' => substr($details, 0, 500),
            'ip_address' => getClientIp(),
            'expires_at' => $expiresAt,
        ]);
    } catch (Throwable $e) {
        logBackendError('audit_log', $e);
    }
}

function saveDeletedRecord(PDO $pdo, string $entity, string $originalId, string $label, array $data, string $deletedBy): void
{
    try {
        $stmt = $pdo->prepare(
            'INSERT INTO deleted_records (entity, original_id, label, data_json, deleted_by)
             VALUES (:entity, :original_id, :label, :data_json, :deleted_by)'
        );
        $stmt->execute([
            'entity' => substr($entity, 0, 60),
            'original_id' => substr($originalId, 0, 64),
            'label' => substr($label, 0, 255),
            'data_json' => json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            'deleted_by' => substr($deletedBy, 0, 180),
        ]);
    } catch (Throwable $e) {
        logBackendError('save_deleted_record', $e);
    }
}

function isSafeHttpUrl(?string $url): bool
{
    if (!$url || trim($url) === '') {
        return true;
    }
    $trimmed = trim($url);
    if (str_starts_with($trimmed, '/') || str_starts_with($trimmed, 'data:image/')) {
        return true;
    }
    $parsed = parse_url($trimmed);
    if (!is_array($parsed) || empty($parsed['scheme'])) {
        return false;
    }
    return in_array(strtolower($parsed['scheme']), ['http', 'https'], true);
}

function validateLength(string $value, int $maxLength, string $fieldName): string
{
    $trimmed = trim($value);
    if (mb_strlen($trimmed, 'UTF-8') > $maxLength) {
        jsonResponse(['error' => "$fieldName dépasse la limite autorisée ($maxLength caractères)."], 422);
    }
    return $trimmed;
}
