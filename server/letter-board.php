<?php
// Private implementation: deploy alongside login.php, never into visualizer/.
// Präsentationsboard: Die Klasse lädt animierte Initialen hoch (ohne Login), alle sehen sie auf dem Board.
// Löschen und Leeren nur mit Lehrer-Sitzung. Gespeichert werden nur Name und geprüfte Formdaten, nie SVG-Code.
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function respond($status, $body) {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
const MAX_BODY_BYTES = 400000;
const MAX_NAME = 40;
const MAX_PATHS = 20;
const MAX_SEGMENTS = 1500;
const MAX_ENTRIES = 300;

$method = $_SERVER['REQUEST_METHOD'];
if (!in_array($method, ['GET', 'POST'], true)) {
    header('Allow: GET, POST');
    respond(405, ['error' => 'Methode nicht erlaubt.']);
}

// Lehrer-Sitzung nur lesen; ohne Sitzung bleibt das Board für die Klasse nutzbar.
$teacher = false;
$csrf = '';
$directory = __DIR__ . '/sessions';
if (is_dir($directory) && isset($_COOKIE['school_session'])) {
    $secure = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    ini_set('session.use_strict_mode', '1');
    ini_set('session.gc_maxlifetime', '2592000');
    session_save_path($directory);
    session_name('school_session');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $secure, 'httponly' => true, 'samesite' => 'Lax']);
    if (session_start()) {
        $teacher = !empty($_SESSION['authenticated']) && ($_SESSION['expires_at'] ?? 0) > time();
        if ($teacher) {
            if (empty($_SESSION['letter_board_csrf'])) $_SESSION['letter_board_csrf'] = bin2hex(random_bytes(32));
            $csrf = $_SESSION['letter_board_csrf'];
        }
        session_write_close();
    }
}

$input = [];
if ($method === 'POST') {
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) respond(415, ['error' => 'JSON erforderlich.']);
    $raw = file_get_contents('php://input', false, null, 0, MAX_BODY_BYTES + 1);
    if (strlen($raw) > MAX_BODY_BYTES) respond(413, ['error' => 'Die Animation ist zu groß.']);
    $input = json_decode($raw, true);
    if (!is_array($input)) respond(422, ['error' => 'Ungültige Anfrage.']);
}

// array_is_list gibt es erst ab PHP 8.1
if (!function_exists('array_is_list')) {
    function array_is_list(array $list) { return $list === [] || array_keys($list) === range(0, count($list) - 1); }
}
function validNumber($value) { return (is_int($value) || is_float($value)) && is_finite($value) && abs($value) <= 1e6; }
function validSegments($list) {
    $counts = ['M' => 2, 'C' => 6, 'Z' => 0];
    if (!is_array($list) || !array_is_list($list) || !$list || count($list) > MAX_SEGMENTS) return false;
    foreach ($list as $segment) {
        if (!is_array($segment) || !is_string($segment['type'] ?? null) || !array_key_exists($segment['type'], $counts)) return false;
        $values = $segment['values'] ?? null;
        if (!is_array($values) || !array_is_list($values) || count($values) !== $counts[$segment['type']]) return false;
        foreach ($values as $value) if (!validNumber($value)) return false;
    }
    return true;
}
// Entspricht validEntry() in src/components/views/Unterrichtsbaukasten/letterBoard.js.
function validEntry($entry) {
    if (!is_array($entry) || array_is_list($entry) || array_diff(array_keys($entry), ['name', 'viewBox', 'paths'])) return false;
    if (!is_string($entry['name'] ?? null) || !preg_match('/^.{0,' . MAX_NAME . '}$/uD', $entry['name'])) return false;
    $box = $entry['viewBox'] ?? null;
    if ($box !== null) {
        if (!is_array($box) || !array_is_list($box) || count($box) !== 4) return false;
        foreach ($box as $value) if (!validNumber($value)) return false;
        if ($box[2] <= 0 || $box[3] <= 0) return false;
    }
    $paths = $entry['paths'] ?? null;
    if (!is_array($paths) || !array_is_list($paths) || !$paths || count($paths) > MAX_PATHS) return false;
    $total = 0;
    foreach ($paths as $path) {
        if (!is_array($path) || !validSegments($path['from'] ?? null) || !validSegments($path['to'] ?? null) || count($path['from']) !== count($path['to'])) return false;
        foreach ($path['from'] as $index => $segment) if ($segment['type'] !== $path['to'][$index]['type']) return false;
        $total += count($path['from']);
        if ($total > MAX_SEGMENTS) return false;
        if (!is_string($path['fill'] ?? null) || !preg_match('/^(#[0-9a-f]{3,8}|[a-z]{3,20}|rgba?\([\d\s.,%]{1,40}\))$/iD', $path['fill'])) return false;
        if (!in_array($path['fillRule'] ?? null, ['nonzero', 'evenodd'], true)) return false;
    }
    return true;
}

try {
    if (!is_file(__DIR__ . '/database-config.php')) respond(503, ['error' => 'Die Datenbank ist noch nicht eingerichtet.']);
    $config = require __DIR__ . '/database-config.php';
    $db = new PDO('mysql:host=' . $config['host'] . ';port=' . (int)($config['port'] ?? 3306) . ';dbname=' . $config['name'] . ';charset=utf8mb4', $config['user'], $config['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    if ($method === 'GET') {
        $entries = [];
        foreach ($db->query('SELECT entry_id, entry_json, created_at FROM school_letter_board ORDER BY created_at, entry_id') as $row) {
            $entry = json_decode($row['entry_json'], true);
            if (is_array($entry)) $entries[] = ['id' => $row['entry_id'], 'createdAt' => $row['created_at']] + $entry;
        }
        respond(200, ['entries' => $entries, 'teacher' => $teacher, 'csrf' => $csrf]);
    }
    $action = $input['action'] ?? '';
    if ($action === 'add') {
        if (array_diff(array_keys($input), ['action', 'entry']) || !validEntry($input['entry'] ?? null)) respond(422, ['error' => 'Die Animation ist ungültig.']);
        if ((int)$db->query('SELECT COUNT(*) FROM school_letter_board')->fetchColumn() >= MAX_ENTRIES) respond(429, ['error' => 'Das Board ist voll. Bitte sag deiner Lehrkraft Bescheid.']);
        $id = bin2hex(random_bytes(16));
        $query = $db->prepare('INSERT INTO school_letter_board (entry_id, entry_json) VALUES (?, ?)');
        $query->execute([$id, json_encode($input['entry'], JSON_UNESCAPED_UNICODE)]);
        respond(200, ['ok' => true, 'id' => $id]);
    }
    // Löschen nur für die angemeldete Lehrkraft
    if (!$teacher) respond(401, ['error' => 'Nur die Lehrkraft kann Einträge löschen.']);
    if (!hash_equals($csrf, $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) respond(403, ['error' => 'Bitte lade die Seite neu und versuche es erneut.']);
    if ($action === 'delete') {
        $id = $input['id'] ?? null;
        if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/D', $id)) respond(422, ['error' => 'Ungültiger Eintrag.']);
        $query = $db->prepare('DELETE FROM school_letter_board WHERE entry_id = ?');
        $query->execute([$id]);
        respond(200, ['ok' => true]);
    }
    if ($action === 'clear') {
        $db->exec('DELETE FROM school_letter_board');
        respond(200, ['ok' => true]);
    }
    respond(422, ['error' => 'Unbekannte Aktion.']);
} catch (Throwable $error) {
    error_log('Letter board database operation failed: ' . get_class($error));
    respond(503, ['error' => 'Das Board konnte nicht geladen oder gespeichert werden. Bitte die PHP-Datei und Datenbanktabelle auf STRATO prüfen.']);
}
