<?php
return function (PDO $db) {
    // Zeitpunkte kommen als ISO-Text aus dem Browser (gleich lang, daher als Text vergleichbar).
    $db->exec("CREATE TABLE IF NOT EXISTS school_lesson_drafts (
        draft_id VARCHAR(100) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
        draft_json MEDIUMTEXT NOT NULL,
        updated_at_client VARCHAR(30) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
        deleted BOOLEAN NOT NULL DEFAULT FALSE,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
};
