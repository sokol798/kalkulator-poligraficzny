<?php
// Serwer kont DrukStudio na zwykłym hostingu. Cała obsługa jest w src/app.php, ustawienia w config.php.
// Ten plik celowo jest napisany tak, żeby uruchomił się także na starym PHP i powiedział, co poprawić.
if (PHP_VERSION_ID < 80000) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo '{"error":{"code":"server_error","message":"Serwer kont wymaga PHP 8.0 lub nowszego, a hosting używa ' . PHP_VERSION . '. Zmień wersję PHP w panelu hostingu."}}';
    exit;
}
require __DIR__ . '/src/app.php';
\DrukStudio\main(__DIR__);
