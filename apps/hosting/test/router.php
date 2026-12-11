<?php
// Tylko do testów (wbudowany serwer PHP): udaje regułę z .htaccess – wszystko pod /api/ obsługuje index.php.
$path = (string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if ($path === '/api' || strncmp($path, '/api/', 5) === 0) {
    $_SERVER['SCRIPT_NAME'] = '/api/index.php';
    require $_SERVER['DOCUMENT_ROOT'] . '/api/index.php';
    return true;
}
return false;
