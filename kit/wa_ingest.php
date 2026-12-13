<?php
/**
 * Developed by Mohammad Rameez Imdad (Rameez Scripts)
 * WhatsApp: https://wa.me/923435347417 (For Custom Projects)
 * YouTube: https://www.youtube.com/@rameezimdad (Subscribe for more!)
 *
 * WA AI Reply → your own PHP / MySQL app.
 * 1. Fill the 5 lines below (database login + the API key from WA AI Reply › My portal › Make a key).
 * 2. Upload this file to your site, e.g. https://yoursite.com/api/wa_ingest.php
 * 3. Paste that URL + the same key in the extension, press Test connection: the tables are made then.
 * Tables: waai_chats (one row per chat) · waai_messages (every message, both ways) · waai_records (orders, bookings, screening rows).
 * PHP 8+, MySQL 5.7+ / MariaDB 10.3+.
 */

const DB_HOST = 'localhost';
const DB_USER = 'db_user';
const DB_PASS = 'db_password';
const DB_NAME = 'db_name';
const WA_KEY  = 'paste-the-key-from-the-extension-here';

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function out(int $code, array $body): void {
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(200, ['ok' => true, 'app' => 'WA AI Reply receiver']);
if (strlen(WA_KEY) < 32 || str_starts_with(WA_KEY, 'paste-')) out(500, ['ok' => false, 'error' => 'Set WA_KEY in wa_ingest.php first (32+ characters, the same key as in the extension)']);

// key: Bearer header, or X-WA-Key when the host strips Authorization
$auth = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
$key  = preg_match('/^Bearer\s+(\S+)$/i', $auth, $m) ? $m[1] : ($_SERVER['HTTP_X_WA_KEY'] ?? '');
if (!is_string($key) || !hash_equals(WA_KEY, $key)) out(401, ['ok' => false, 'error' => 'Wrong API key']);

$raw = file_get_contents('php://input', false, null, 0, 2097153);
if ($raw === false || strlen($raw) > 2097152) out(413, ['ok' => false, 'error' => 'Request too large']);
$evs = json_decode($raw, true)['events'] ?? null;
if (!is_array($evs) || count($evs) > 200) out(400, ['ok' => false, 'error' => 'Bad request']);

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
try {
    $db = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    $db->set_charset('utf8mb4');
} catch (mysqli_sql_exception $e) {
    out(500, ['ok' => false, 'error' => 'Database login failed: check DB_HOST, DB_USER, DB_PASS and DB_NAME']);
}

function makeTables(mysqli $db): void {
    $opt = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
    $db->query("CREATE TABLE IF NOT EXISTS waai_chats (
        chat_id VARCHAR(64) NOT NULL PRIMARY KEY,
        name VARCHAR(190) NOT NULL DEFAULT '',
        phone VARCHAR(32) NOT NULL DEFAULT '',
        is_group TINYINT(1) NOT NULL DEFAULT 0,
        last_dir ENUM('in','out') NULL,
        last_text VARCHAR(500) NOT NULL DEFAULT '',
        last_at DATETIME NULL,
        msgs INT UNSIGNED NOT NULL DEFAULT 0,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY idx_last (last_at)) $opt");
    $db->query("CREATE TABLE IF NOT EXISTS waai_messages (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        msg_id VARCHAR(128) NOT NULL,
        chat_id VARCHAR(64) NOT NULL,
        dir ENUM('in','out') NOT NULL,
        by_who ENUM('customer','me','bot') NOT NULL,
        kind VARCHAR(20) NOT NULL DEFAULT 'text',
        body TEXT NOT NULL,
        sent_at DATETIME NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_msg (msg_id),
        KEY idx_chat (chat_id, sent_at)) $opt");
    $db->query("CREATE TABLE IF NOT EXISTS waai_records (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        type VARCHAR(16) NOT NULL,
        ref_id VARCHAR(64) NOT NULL,
        chat_id VARCHAR(64) NOT NULL DEFAULT '',
        data MEDIUMTEXT NULL,
        deleted TINYINT(1) NOT NULL DEFAULT 0,
        changed_at DATETIME NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_ref (type, ref_id),
        KEY idx_chat (chat_id)) $opt");
}

$str  = fn($v, int $n) => is_scalar($v) ? mb_substr(trim((string) $v), 0, $n) : '';
$utc  = fn(int $t) => gmdate('Y-m-d H:i:s', $t > 0 ? $t : time());
$isId = fn(string $id) => (bool) preg_match('/^[\w.-]{3,40}@(c\.us|lid|g\.us)$/', $id);

function save(mysqli $db, array $evs, callable $str, callable $utc, callable $isId): array {
    $n = ['saved' => 0, 'dup' => 0, 'skipped' => 0];
    $msg = $db->prepare('INSERT IGNORE INTO waai_messages (msg_id, chat_id, dir, by_who, kind, body, sent_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
    // one row per chat; last_at goes last so the IFs compare against the old value
    $chat = $db->prepare("INSERT INTO waai_chats (chat_id, name, phone, is_group, last_dir, last_text, last_at, msgs) VALUES (?, ?, ?, ?, ?, ?, ?, 1)
        ON DUPLICATE KEY UPDATE name = IF(VALUES(name) <> '', VALUES(name), name), phone = IF(VALUES(phone) <> '', VALUES(phone), phone),
        last_dir = IF(last_at IS NULL OR VALUES(last_at) >= last_at, VALUES(last_dir), last_dir),
        last_text = IF(last_at IS NULL OR VALUES(last_at) >= last_at, VALUES(last_text), last_text),
        last_at = IF(last_at IS NULL OR VALUES(last_at) >= last_at, VALUES(last_at), last_at), msgs = msgs + 1");
    $rec = $db->prepare('INSERT INTO waai_records (type, ref_id, chat_id, data, deleted, changed_at) VALUES (?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE chat_id = VALUES(chat_id), data = IF(VALUES(deleted) = 1, data, VALUES(data)), deleted = VALUES(deleted), changed_at = VALUES(changed_at)');
    $db->begin_transaction();
    foreach ($evs as $e) {
        $type = is_array($e) ? ($e['type'] ?? '') : '';
        if ($type === 'ping') continue;
        if ($type === 'message') {
            $c = is_array($e['chat'] ?? null) ? $e['chat'] : [];
            $id = $str($e['id'] ?? '', 128); $cid = $str($c['id'] ?? '', 64);
            $dir = ($e['dir'] ?? '') === 'out' ? 'out' : 'in';
            $by = in_array($e['by'] ?? '', ['customer', 'me', 'bot'], true) ? $e['by'] : ($dir === 'in' ? 'customer' : 'me');
            if ($id === '' || !$isId($cid)) { $n['skipped']++; continue; }
            $kind = preg_replace('/[^a-z ]/', '', strtolower($str($e['kind'] ?? 'text', 20))) ?: 'text';
            $body = $str($e['text'] ?? '', 4000);
            $body = $body !== '' ? $body : "[$kind]";
            $at = $utc((int) ($e['t'] ?? 0));
            $msg->bind_param('sssssss', $id, $cid, $dir, $by, $kind, $body, $at);
            $msg->execute();
            if ($msg->affected_rows < 1) { $n['dup']++; continue; }
            $name = $str($c['name'] ?? '', 190); $phone = preg_replace('/\D/', '', $str($c['phone'] ?? '', 32));
            $grp = str_ends_with($cid, '@g.us') ? 1 : 0; $last = mb_substr($body, 0, 500);
            $chat->bind_param('sssisss', $cid, $name, $phone, $grp, $dir, $last, $at);
            $chat->execute();
            $n['saved']++;
            continue;
        }
        if (in_array($type, ['order', 'booking', 'screen'], true)) {
            $ref = $str($e['key'] ?? '', 64); $cid = $str($e['chatId'] ?? '', 64);
            if ($ref === '') { $n['skipped']++; continue; }
            $del = !empty($e['deleted']) ? 1 : 0;
            $data = $del ? null : json_encode($e['data'] ?? null, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            $ts = strtotime($str($e['at'] ?? '', 40)); $at = $utc($ts === false ? 0 : $ts);
            $rec->bind_param('ssssis', $type, $ref, $cid, $data, $del, $at);
            $rec->execute();
            $n['saved']++;
            continue;
        }
        $n['skipped']++;
    }
    $db->commit();
    return $n;
}

$ping = (bool) array_filter($evs, fn($e) => is_array($e) && ($e['type'] ?? '') === 'ping');
try {
    $ping && makeTables($db);
    try { $res = save($db, $evs, $str, $utc, $isId); }
    catch (mysqli_sql_exception $e) {
        if ($e->getCode() !== 1146) throw $e; // table missing: make them, once
        $db->rollback();
        makeTables($db);
        $res = save($db, $evs, $str, $utc, $isId);
    }
} catch (mysqli_sql_exception $e) {
    out(500, ['ok' => false, 'error' => 'Database error ' . $e->getCode() . '. Check that the database user can create tables.']);
}
out(200, ['ok' => true] + $res + ($ping ? ['ready' => true, 'app' => 'WA AI Reply receiver'] : []));
