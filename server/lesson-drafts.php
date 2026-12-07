<?php
// Private implementation: deploy alongside login.php, never into visualizer/.
// Speichert Unterrichtsentwürfe des Unterrichtsbaukastens, damit sie lokal und online verfügbar sind.
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function respond($status, $body) {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
$secure = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
$directory = __DIR__ . '/sessions';
if (!is_dir($directory)) respond(503, ['error' => 'Die Login-Sitzung ist nicht verfügbar.']);
ini_set('session.use_strict_mode', '1');
ini_set('session.gc_maxlifetime', '2592000');
session_save_path($directory);
session_name('school_session');
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $secure, 'httponly' => true, 'samesite' => 'Lax']);
if (!session_start()) respond(503, ['error' => 'Die Login-Sitzung ist nicht verfügbar.']);
if (empty($_SESSION['authenticated']) || ($_SESSION['expires_at'] ?? 0) <= time()) {
    respond(401, ['error' => 'Bitte melde dich erneut an.']);
}
$method = $_SERVER['REQUEST_METHOD'];
if (!in_array($method, ['GET', 'POST'], true)) {
    header('Allow: GET, POST');
    respond(405, ['error' => 'Methode nicht erlaubt.']);
}
if (empty($_SESSION['lesson_drafts_csrf'])) $_SESSION['lesson_drafts_csrf'] = bin2hex(random_bytes(32));
$csrf = $_SESSION['lesson_drafts_csrf'];
if ($method === 'POST') {
    if (!hash_equals($csrf, $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) respond(403, ['error' => 'Bitte lade die Seite neu und versuche es erneut.']);
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) respond(415, ['error' => 'JSON erforderlich.']);
}
session_write_close();

const MAX_DRAFT_BYTES = 3000000;
$input = [];
if ($method === 'POST') {
    $raw = file_get_contents('php://input', false, null, 0, MAX_DRAFT_BYTES + 1);
    if (strlen($raw) > MAX_DRAFT_BYTES) respond(413, ['error' => 'Der Unterrichtsentwurf ist zu groß zum Speichern.']);
    $input = json_decode($raw, true);
    if (!is_array($input) || array_diff(array_keys($input), ['action', 'draft', 'id', 'deletedAt'])) respond(422, ['error' => 'Ungültige Anfrage.']);
}
function validId($id) { return is_string($id) && preg_match('/^[a-zA-Z0-9-]{1,100}$/D', $id); }
// ISO-Zeitpunkt aus dem Browser; nur für den Vergleich „neuer/älter“ verwendet.
function validTime($value) { return is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/D', $value); }

try {
    if (!is_file(__DIR__ . '/database-config.php')) respond(503, ['error' => 'Die Datenbank ist noch nicht eingerichtet.']);
    $config = require __DIR__ . '/database-config.php';
    $db = new PDO('mysql:host=' . $config['host'] . ';port=' . (int)($config['port'] ?? 3306) . ';dbname=' . $config['name'] . ';charset=utf8mb4', $config['user'], $config['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    if ($method === 'GET') {
        $drafts = [];
        $deleted = [];
        foreach ($db->query('SELECT draft_id, draft_json, updated_at_client, deleted FROM school_lesson_drafts') as $row) {
            if ((int)$row['deleted']) { $deleted[] = ['id' => $row['draft_id'], 'deletedAt' => $row['updated_at_client']]; continue; }
            $draft = json_decode($row['draft_json'], true);
            if (is_array($draft)) $drafts[] = $draft;
        }
        respond(200, ['drafts' => $drafts, 'deleted' => $deleted, 'csrf' => $csrf]);
    }
    $action = $input['action'] ?? '';
    if ($action === 'save') {
        $draft = $input['draft'] ?? null;
        if (!is_array($draft) || !validId($draft['id'] ?? null) || !is_string($draft['title'] ?? null) || !is_string($draft['text'] ?? null) || !validTime($draft['updatedAt'] ?? null) || !empty($draft['isExample'])) respond(422, ['error' => 'Ungültiger Unterrichtsentwurf.']);
        $json = json_encode($draft, JSON_UNESCAPED_UNICODE);
        // Nur ein neuerer Stand ersetzt den gespeicherten (auch gegenüber einer Löschung).
        $query = $db->prepare('INSERT INTO school_lesson_drafts (draft_id, draft_json, updated_at_client, deleted) VALUES (?, ?, ?, 0)
            ON DUPLICATE KEY UPDATE
              draft_json = IF(VALUES(updated_at_client) > updated_at_client, VALUES(draft_json), draft_json),
              deleted = IF(VALUES(updated_at_client) > updated_at_client, 0, deleted),
              updated_at_client = GREATEST(updated_at_client, VALUES(updated_at_client))');
        $query->execute([$draft['id'], $json, $draft['updatedAt']]);
        respond(200, ['ok' => true]);
    }
    if ($action === 'delete') {
        $id = $input['id'] ?? null;
        $deletedAt = $input['deletedAt'] ?? null;
        if (!validId($id) || !validTime($deletedAt)) respond(422, ['error' => 'Ungültige Löschanfrage.']);
        $query = $db->prepare("INSERT INTO school_lesson_drafts (draft_id, draft_json, updated_at_client, deleted) VALUES (?, '', ?, 1)
            ON DUPLICATE KEY UPDATE
              draft_json = IF(VALUES(updated_at_client) >= updated_at_client, '', draft_json),
              deleted = IF(VALUES(updated_at_client) >= updated_at_client, 1, deleted),
              updated_at_client = GREATEST(updated_at_client, VALUES(updated_at_client))");
        $query->execute([$id, $deletedAt]);
        respond(200, ['ok' => true]);
    }
    respond(422, ['error' => 'Unbekannte Aktion.']);
} catch (Throwable $error) {
    error_log('Lesson draft database operation failed: ' . get_class($error));
    respond(503, ['error' => 'Unterrichtsentwürfe konnten nicht geladen oder gespeichert werden. Bitte die PHP-Datei und Datenbanktabelle auf STRATO prüfen.']);
}
