<?php
return function (PDO $db): void {
    migrationColumn($db, 'school_exam_checklists', 'written', 'BOOLEAN NOT NULL DEFAULT FALSE AFTER accommodation');
};
