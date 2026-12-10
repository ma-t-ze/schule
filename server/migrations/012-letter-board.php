<?php
return function (PDO $db) {
    // Präsentationsboard: animierte Initialen der Klasse (nur Name und geprüfte Formdaten als JSON).
    $db->exec("CREATE TABLE IF NOT EXISTS school_letter_board (
        entry_id CHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
        entry_json MEDIUMTEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
};
