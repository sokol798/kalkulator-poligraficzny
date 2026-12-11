<?php
/**
 * Serwer kont DrukStudio w wersji na zwykły hosting (PHP + SQLite, bez osobnej bazy i bez własnego procesu).
 * Te same adresy i odpowiedzi co serwer z apps/api (Node.js) – aplikacja nie rozróżnia, z którym rozmawia.
 *
 *   GET    /v1/health                 stan serwera i dostępne funkcje
 *   POST   /v1/auth/lookup            { email }                       → { exists }
 *   POST   /v1/auth/register          { email, password, name? }      → { token, user }
 *   POST   /v1/auth/login             { email, password }             → { token, user }
 *   POST   /v1/auth/logout                                            → 204
 *   POST   /v1/auth/logout-all                                        → 204
 *   POST   /v1/auth/forgot            { email }                       → 202
 *   POST   /v1/auth/reset             { token, password }             → 204
 *   GET    /v1/me                                                     → { user }
 *   PATCH  /v1/me                     { name }                        → { user }
 *   POST   /v1/me/password            { currentPassword, newPassword } → 204
 *   POST   /v1/me/delete              { password }                    → 204
 *   GET    /v1/sync[?since=rev]                                       → { rev, updatedAt, data } | { rev, unchanged: true }
 *   PUT    /v1/sync                   { baseRev, data }               → { rev, updatedAt } | 409 { rev, updatedAt, data }
 *
 * Dane leżą w trzech katalogach obok katalogu „www” (poza stroną, więc nie da się ich pobrać przeglądarką):
 *   uzytkownicy/konta.db – konta, sesje (tylko skrót klucza), jednorazowe kody do ustawienia hasła,
 *   uzytkownicy/limity.db – liczniki prób (klucz to skrót, bez adresu IP i e-maila) i stan porządków,
 *   baza/dane.db         – to, co konta zapisują (historia obliczeń, formaty, ustawienia),
 *   kopia/               – kopia obu plików raz na dobę, trzymana 30 dni.
 */
declare(strict_types=1);

namespace DrukStudio;

const API_VERSION = '1.1.0';

const MINUTE = 60000;
const HOUR = 3600000;
const DAY = 86400000;
// Czas sesji, liczba sesji i ważność linku do hasła są podane w regulaminie i polityce prywatności
// (apps/app/src/features/legal/legal-texts.ts) – przy zmianie trzeba poprawić oba miejsca.
const SESSION_TTL = 60 * DAY;
const SESSION_TOUCH = HOUR;
const MAX_SESSIONS = 20;
const RESET_TTL_MINUTES = 60;
const SMALL_BODY = 16384;
/** Największy rozmiar zsynchronizowanych danych jednego konta, w bajtach. */
const MAX_DOC_BYTES = 1048576;
/** Kopie zapasowe starsze niż tyle dni są usuwane (tyle obiecuje polityka prywatności). */
const BACKUP_DAYS = 30;
const BCRYPT_COST = 11;
/** Skrót „na niby” (koszt jak BCRYPT_COST): logowanie na nieistniejące konto trwa tyle samo co na prawdziwe. */
const DUMMY_HASH = '$2y$11$9ujEmQdtNUGiuhFWnbcOdueM3Lpir0eFoG3C1okg56y6f3X8S8ghi';

const DIR_USERS = 'uzytkownicy';
const DIR_DATA = 'baza';
const DIR_BACKUP = 'kopia';

/** Najczęstsze hasła – odrzucamy je od razu (lista krótka, liczy się przede wszystkim długość hasła). */
const COMMON_PASSWORDS = [
    '12345678', '123456789', '1234567890', '12341234', '11111111', '00000000', '87654321', 'password', 'password1', 'password123',
    'qwertyui', 'qwerty123', 'qwertyuiop', 'qwerty12', '1qaz2wsx', 'zaq12wsx', 'zaq1@wsx', 'iloveyou', 'admin123', 'abc12345',
    'haslo123', 'haslo1234', 'polska123', 'polska12', 'kochamcie', 'drukstudio', 'drukarnia', 'poligrafia', 'letmein123', 'welcome123',
];

/** Zawartość pliku .htaccess w katalogach z danymi – na wypadek, gdyby ktoś wgrał je do środka „www”. */
const DENY_HTACCESS = "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nOrder allow,deny\nDeny from all\n</IfModule>\n";

final class HttpError extends \Exception
{
    public int $status;
    public string $errorCode;
    /** @var array<string, mixed> */
    public array $extra;

    /** @param array<string, mixed> $extra */
    public function __construct(int $status, string $errorCode, string $message, array $extra = [])
    {
        parent::__construct($message);
        $this->status = $status;
        $this->errorCode = $errorCode;
        $this->extra = $extra;
    }
}

function nowMs(): int
{
    return (int) floor(microtime(true) * 1000);
}

/** @param mixed $value */
function jsonText($value): string
{
    $text = json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION);
    if ($text === false) {
        throw new HttpError(400, 'bad_request', 'Dane mają zbyt złożoną strukturę.');
    }
    return $text;
}

/* ——— Ustawienia ——— */

/**
 * Ustawienia z pliku config.php (obok index.php). Brak pliku albo pozycji = wartości domyślne.
 * @return array{origins: string[], appUrl: string, mailFrom: string, mailReplyTo: string, registration: bool, dataDir: string, mailDir: string, bcryptCost: int}
 */
function loadConfig(string $apiDir): array
{
    $file = $apiDir . '/config.php';
    $raw = is_file($file) ? require $file : [];
    if (!is_array($raw)) {
        $raw = [];
    }
    $origins = [];
    foreach ((array) ($raw['allowed_origins'] ?? ['https://sokol798.github.io']) as $origin) {
        $origin = rtrim(trim((string) $origin), '/');
        if ($origin === '') {
            continue;
        }
        if (!preg_match('~^https?://[^/]+$~', $origin)) {
            throw new \RuntimeException("config.php: „{$origin}” w allowed_origins nie wygląda na adres strony (np. https://sokol798.github.io)");
        }
        $origins[] = $origin;
    }
    $appUrl = trim((string) ($raw['app_url'] ?? 'https://sokol798.github.io/kalkulator-poligraficzny/'));
    if (!preg_match('~^https?://~', $appUrl)) {
        throw new \RuntimeException('config.php: app_url musi zaczynać się od https://');
    }
    if (substr($appUrl, -1) !== '/') {
        $appUrl .= '/';
    }
    $dataDir = (string) ($raw['data_dir'] ?? '');
    return [
        'origins' => $origins,
        'appUrl' => $appUrl,
        'mailFrom' => trim((string) ($raw['mail_from'] ?? '')),
        'mailReplyTo' => trim((string) ($raw['mail_reply_to'] ?? '')),
        'registration' => (bool) ($raw['registration'] ?? true),
        // Domyślnie katalog nad „www” – ten, do którego logujesz się przez FTP.
        'dataDir' => $dataDir !== '' ? rtrim($dataDir, '/') : dirname($apiDir, 2),
        // Tylko do testów: zamiast wysyłać e-maile, zapisuje je jako pliki w tym katalogu.
        'mailDir' => (string) ($raw['mail_dir'] ?? ''),
        'bcryptCost' => (int) ($raw['bcrypt_cost'] ?? BCRYPT_COST),
    ];
}

/* ——— Katalogi z danymi ——— */

/**
 * Ścieżki plików w katalogu z danymi; tworzy brakujące katalogi i zabezpiecza je przed otwarciem z przeglądarki.
 * @return array{users: string, data: string, limits: string, backupDir: string}
 */
function storePaths(string $dataDir): array
{
    foreach ([DIR_USERS, DIR_DATA, DIR_BACKUP] as $name) {
        $dir = $dataDir . '/' . $name;
        if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
            throw new \RuntimeException("Nie mogę utworzyć katalogu „{$name}” obok katalogu „www”. Utwórz go przez FTP (razem z katalogami: uzytkownicy, baza, kopia).");
        }
        if (!is_writable($dir)) {
            throw new \RuntimeException("Serwer nie może zapisywać w katalogu „{$name}”. Ustaw mu przez FTP prawa zapisu (705 albo 755).");
        }
        if (!is_file($dir . '/.htaccess')) {
            @file_put_contents($dir . '/.htaccess', DENY_HTACCESS);
        }
    }
    return [
        'users' => $dataDir . '/' . DIR_USERS . '/konta.db',
        'data' => $dataDir . '/' . DIR_DATA . '/dane.db',
        'limits' => $dataDir . '/' . DIR_USERS . '/limity.db',
        'backupDir' => $dataDir . '/' . DIR_BACKUP,
    ];
}

function openSqlite(string $file): \PDO
{
    if (!class_exists(\PDO::class) || !in_array('sqlite', \PDO::getAvailableDrivers(), true)) {
        throw new \RuntimeException('Na tym hostingu brakuje obsługi SQLite w PHP (rozszerzenie pdo_sqlite). Włącz je w panelu hostingu albo zapytaj o nie pomoc techniczną.');
    }
    $db = new \PDO('sqlite:' . $file, null, null, [
        \PDO::ATTR_ERRMODE => \PDO::ERRMODE_EXCEPTION,
        \PDO::ATTR_DEFAULT_FETCH_MODE => \PDO::FETCH_ASSOC,
        \PDO::ATTR_TIMEOUT => 5,
    ]);
    $db->exec('PRAGMA busy_timeout = 5000');
    return $db;
}

/* ——— Baza: konta (uzytkownicy/konta.db) i ich dane (baza/dane.db, dołączone jako „dane”) ——— */

final class Store
{
    private \PDO $db;
    /** @var array<string, \PDOStatement> */
    private array $statements = [];

    public function __construct(string $usersFile, string $dataFile)
    {
        $this->db = openSqlite($usersFile);
        $attach = $this->db->prepare('ATTACH DATABASE ? AS dane');
        $attach->execute([$dataFile]);
        $this->db->exec('PRAGMA foreign_keys = ON');
        if ((int) $this->db->query('PRAGMA main.user_version')->fetchColumn() < 1) {
            $this->db->exec(
                'CREATE TABLE IF NOT EXISTS users (
                   id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL DEFAULT \'\',
                   password_hash TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);
                 CREATE TABLE IF NOT EXISTS sessions (
                   token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                   created_at INTEGER NOT NULL, last_used_at INTEGER NOT NULL, expires_at INTEGER NOT NULL);
                 CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
                 CREATE TABLE IF NOT EXISTS reset_tokens (
                   token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                   created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL);
                 CREATE INDEX IF NOT EXISTS reset_tokens_user ON reset_tokens(user_id);
                 PRAGMA main.user_version = 1;'
            );
        }
        if ((int) $this->db->query('PRAGMA dane.user_version')->fetchColumn() < 1) {
            // Klucz obcy nie sięga do innego pliku – dane usuwamy razem z kontem samodzielnie (deleteUser).
            $this->db->exec(
                'CREATE TABLE IF NOT EXISTS dane.documents (
                   user_id TEXT PRIMARY KEY, rev INTEGER NOT NULL, data TEXT NOT NULL, updated_at INTEGER NOT NULL);
                 PRAGMA dane.user_version = 1;'
            );
        }
    }

    /** @param array<int, mixed> $params */
    private function run(string $sql, array $params = []): \PDOStatement
    {
        $st = $this->statements[$sql] ?? ($this->statements[$sql] = $this->db->prepare($sql));
        $st->execute($params);
        return $st;
    }

    /**
     * @param array<int, mixed> $params
     * @return array<string, mixed>|null
     */
    private function row(string $sql, array $params = []): ?array
    {
        $st = $this->run($sql, $params);
        $row = $st->fetch();
        $st->closeCursor();
        return $row === false ? null : $row;
    }

    /**
     * @template T
     * @param callable(): T $fn
     * @return T
     */
    public function transaction(callable $fn)
    {
        $this->db->exec('BEGIN IMMEDIATE');
        try {
            $result = $fn();
            $this->db->exec('COMMIT');
            return $result;
        } catch (\Throwable $err) {
            $this->db->exec('ROLLBACK');
            throw $err;
        }
    }

    /* Konta */

    /**
     * Zwraca false, gdy konto z tym adresem już istnieje.
     * @param array{id: string, email: string, name: string, password_hash: string, created_at: int, updated_at: int} $user
     */
    public function createUser(array $user): bool
    {
        $st = $this->run(
            'INSERT OR IGNORE INTO users (id, email, name, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
            [$user['id'], $user['email'], $user['name'], $user['password_hash'], $user['created_at'], $user['updated_at']]
        );
        return $st->rowCount() === 1;
    }

    /** @return array<string, mixed>|null */
    public function userByEmail(string $email): ?array
    {
        return $this->row('SELECT * FROM users WHERE email = ?', [$email]);
    }

    /** @return array<string, mixed>|null */
    public function userById(string $id): ?array
    {
        return $this->row('SELECT * FROM users WHERE id = ?', [$id]);
    }

    public function updateUserName(string $id, string $name, int $now): void
    {
        $this->run('UPDATE users SET name = ?, updated_at = ? WHERE id = ?', [$name, $now, $id]);
    }

    public function updateUserPassword(string $id, string $hash, int $now): void
    {
        $this->run('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?', [$hash, $now, $id]);
    }

    /** Usuwa konto razem z danymi (osobny plik) oraz sesjami i kodami (ON DELETE CASCADE). */
    public function deleteUser(string $id): bool
    {
        return $this->transaction(function () use ($id): bool {
            $this->run('DELETE FROM documents WHERE user_id = ?', [$id]);
            return $this->run('DELETE FROM users WHERE id = ?', [$id])->rowCount() === 1;
        });
    }

    /* Sesje */

    public function createSession(string $tokenHash, string $userId, int $now, int $expiresAt, int $keep): void
    {
        $this->transaction(function () use ($tokenHash, $userId, $now, $expiresAt, $keep): void {
            $this->run('INSERT INTO sessions (token_hash, user_id, created_at, last_used_at, expires_at) VALUES (?, ?, ?, ?, ?)', [$tokenHash, $userId, $now, $now, $expiresAt]);
            // Najwyżej $keep sesji na konto – najdawniej używane wygasają.
            $this->run(
                'DELETE FROM sessions WHERE user_id = ? AND token_hash NOT IN (
                   SELECT token_hash FROM sessions WHERE user_id = ? ORDER BY last_used_at DESC, created_at DESC LIMIT ?)',
                [$userId, $userId, $keep]
            );
        });
    }

    /** @return array<string, mixed>|null */
    public function sessionByHash(string $tokenHash): ?array
    {
        return $this->row('SELECT * FROM sessions WHERE token_hash = ?', [$tokenHash]);
    }

    public function touchSession(string $tokenHash, int $now, int $expiresAt): void
    {
        $this->run('UPDATE sessions SET last_used_at = ?, expires_at = ? WHERE token_hash = ?', [$now, $expiresAt, $tokenHash]);
    }

    public function deleteSession(string $tokenHash): void
    {
        $this->run('DELETE FROM sessions WHERE token_hash = ?', [$tokenHash]);
    }

    /** Usuwa sesje konta; $exceptHash zostawia jedną (bieżące urządzenie). */
    public function deleteUserSessions(string $userId, string $exceptHash = ''): void
    {
        $this->run('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?', [$userId, $exceptHash]);
    }

    /* Jednorazowe kody do ustawienia nowego hasła */

    /**
     * Nowy kod nie unieważnia wcześniejszych, jeszcze ważnych – inaczej obca osoba, prosząc o link
     * na cudzy adres, psułaby link, który właściciel konta ma już w skrzynce. Kodów jest najwyżej $keep.
     */
    public function createResetToken(string $tokenHash, string $userId, int $now, int $expiresAt, int $keep = 5): void
    {
        $this->transaction(function () use ($tokenHash, $userId, $now, $expiresAt, $keep): void {
            $this->run('DELETE FROM reset_tokens WHERE user_id = ? AND expires_at <= ?', [$userId, $now]);
            $this->run('INSERT INTO reset_tokens (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)', [$tokenHash, $userId, $now, $expiresAt]);
            $this->run(
                'DELETE FROM reset_tokens WHERE user_id = ? AND token_hash NOT IN (
                   SELECT token_hash FROM reset_tokens WHERE user_id = ? ORDER BY created_at DESC, rowid DESC LIMIT ?)',
                [$userId, $userId, $keep]
            );
        });
    }

    /** Sprawdza kod bez zużywania go: id konta, gdy kod istnieje i jest ważny. */
    public function resetTokenUser(string $tokenHash, int $now): ?string
    {
        $row = $this->row('SELECT user_id, expires_at FROM reset_tokens WHERE token_hash = ?', [$tokenHash]);
        return $row && (int) $row['expires_at'] > $now ? (string) $row['user_id'] : null;
    }

    public function deleteUserResetTokens(string $userId): void
    {
        $this->run('DELETE FROM reset_tokens WHERE user_id = ?', [$userId]);
    }

    /* Dane do synchronizacji (jeden dokument JSON na konto, z numerem wersji) */

    /** @return array{rev: int, data: string, updated_at: int}|null */
    public function getDocument(string $userId): ?array
    {
        $row = $this->row('SELECT rev, data, updated_at FROM documents WHERE user_id = ?', [$userId]);
        return $row ? ['rev' => (int) $row['rev'], 'data' => (string) $row['data'], 'updated_at' => (int) $row['updated_at']] : null;
    }

    /**
     * Zapisuje dokument tylko wtedy, gdy klient widział jego aktualną wersję ($baseRev).
     * W przeciwnym razie zwraca aktualny dokument – klient łączy zmiany i próbuje ponownie.
     * Wewnątrz transakcji sprawdza też, czy sesja i hasło konta są wciąż te same ($guard).
     * @param callable(): void $guard
     * @return array{ok: bool, rev?: int, current?: array{rev: int, data: string, updated_at: int}|null}
     */
    public function putDocument(string $userId, int $baseRev, string $data, int $now, callable $guard): array
    {
        return $this->transaction(function () use ($userId, $baseRev, $data, $now, $guard): array {
            $guard();
            $current = $this->getDocument($userId);
            if (($current['rev'] ?? 0) !== $baseRev) {
                return ['ok' => false, 'current' => $current];
            }
            $rev = $baseRev + 1;
            if ($current) {
                $this->run('UPDATE documents SET rev = ?, data = ?, updated_at = ? WHERE user_id = ?', [$rev, $data, $now, $userId]);
            } else {
                $this->run('INSERT INTO documents (user_id, rev, data, updated_at) VALUES (?, ?, ?, ?)', [$userId, $rev, $data, $now]);
            }
            return ['ok' => true, 'rev' => $rev];
        });
    }

    /* Porządki i kopie */

    /** Usuwa wygasłe sesje i kody oraz dane, po których nie ma już konta. */
    public function cleanup(int $now): void
    {
        $this->run('DELETE FROM sessions WHERE expires_at <= ?', [$now]);
        $this->run('DELETE FROM reset_tokens WHERE expires_at <= ?', [$now]);
        $this->run('DELETE FROM documents WHERE user_id NOT IN (SELECT id FROM users)');
    }

    /**
     * Spójna kopia obu plików bazy do nowego katalogu w $backupDir. Zwraca ścieżkę katalogu z kopią.
     * $plainCopy wymusza drugi sposób (kopiowanie plików pod blokadą) – używany, gdy SQLite na hostingu
     * jest za stary na „VACUUM INTO”.
     */
    public function backup(string $backupDir, int $now, bool $plainCopy = false): string
    {
        $dir = $backupDir . '/' . gmdate('Y-m-d_H-i-s', intdiv($now, 1000));
        if (!is_dir($dir) && !mkdir($dir, 0700, true)) {
            throw new \RuntimeException('Nie mogę utworzyć katalogu na kopię zapasową.');
        }
        $targets = ['main' => $dir . '/konta.db', 'dane' => $dir . '/dane.db'];
        try {
            $done = false;
            if (!$plainCopy) {
                try {
                    foreach ($targets as $schema => $file) {
                        $this->db->exec("VACUUM {$schema} INTO " . $this->db->quote($file));
                    }
                    $done = true;
                } catch (\PDOException $err) {
                    foreach ($targets as $file) {
                        @unlink($file);
                    }
                }
            }
            if (!$done) {
                $files = [];
                foreach ($this->db->query('PRAGMA database_list')->fetchAll() as $entry) {
                    $files[(string) $entry['name']] = (string) $entry['file'];
                }
                // Blokada zapisu na obu plikach: w tym czasie nikt ich nie zmieni, więc kopia jest spójna.
                $this->transaction(function () use ($targets, $files): void {
                    foreach ($targets as $schema => $file) {
                        if (!copy($files[$schema], $file)) {
                            throw new \RuntimeException('Nie udało się skopiować pliku bazy.');
                        }
                    }
                });
            }
        } catch (\Throwable $err) {
            // Niepełna kopia (np. zabrakło miejsca) nie może udawać dobrej.
            removeBackup($dir);
            throw $err;
        }
        return $dir;
    }
}

/** Kiedy powstała kopia o tej nazwie katalogu (ms) albo null, gdy to nie jest katalog kopii. */
function backupTime(string $name): ?int
{
    if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})_(\d{2})-(\d{2})-(\d{2})$/', $name, $m)) {
        return null;
    }
    $time = gmmktime((int) $m[4], (int) $m[5], (int) $m[6], (int) $m[2], (int) $m[3], (int) $m[1]);
    return $time === false ? null : $time * 1000;
}

/**
 * Kopie w katalogu $backupDir, od najstarszej. Inne pliki i katalogi pomija.
 * @return array<int, array{name: string, time: int}>
 */
function listBackups(string $backupDir): array
{
    $found = [];
    foreach (@scandir($backupDir) ?: [] as $name) {
        $time = backupTime($name);
        if ($time !== null && is_dir($backupDir . '/' . $name)) {
            $found[] = ['name' => $name, 'time' => $time];
        }
    }
    usort($found, static fn (array $a, array $b): int => $a['time'] <=> $b['time']);
    return $found;
}

function removeBackup(string $dir): void
{
    foreach (@scandir($dir) ?: [] as $name) {
        if ($name !== '.' && $name !== '..') {
            @unlink($dir . '/' . $name);
        }
    }
    @rmdir($dir);
}

/** Usuwa kopie starsze niż BACKUP_DAYS dni. */
function pruneBackups(string $backupDir, int $now): void
{
    foreach (listBackups($backupDir) as $copy) {
        if ($copy['time'] < $now - BACKUP_DAYS * DAY) {
            removeBackup($backupDir . '/' . $copy['name']);
        }
    }
}

/** Codzienna kopia: robi nową, gdy ostatnia ma ponad dobę (albo nie ma żadnej), i usuwa przeterminowane. */
function dailyBackup(Store $store, string $backupDir, int $now): ?string
{
    pruneBackups($backupDir, $now);
    $copies = listBackups($backupDir);
    $last = $copies ? $copies[count($copies) - 1] : null;
    if ($last && $now - $last['time'] < DAY) {
        return null;
    }
    return $store->backup($backupDir, $now);
}

/* ——— Liczniki prób i stan porządków (uzytkownicy/limity.db) ——— */

/**
 * PHP nie ma pamięci między żądaniami, więc liczniki leżą w małym pliku. Kluczem jest skrót (HMAC z losowym
 * sekretem tego serwera), a nie sam adres IP czy e-mail; wygasłe liczniki usuwa każde kolejne liczenie.
 */
final class Limiter
{
    private \PDO $db;
    private string $secret;

    public function __construct(string $file)
    {
        $this->db = openSqlite($file);
        if ((int) $this->db->query('PRAGMA user_version')->fetchColumn() < 1) {
            $this->db->exec(
                'CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, reset_at INTEGER NOT NULL);
                 CREATE INDEX IF NOT EXISTS limits_reset ON limits(reset_at);
                 CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
                 PRAGMA user_version = 1;'
            );
        }
        $secret = $this->meta('secret');
        if ($secret === null) {
            $st = $this->db->prepare('INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)');
            $st->execute(['secret', bin2hex(random_bytes(32))]);
            $secret = (string) $this->meta('secret');
        }
        $this->secret = $secret;
    }

    private function meta(string $key): ?string
    {
        $st = $this->db->prepare('SELECT value FROM meta WHERE key = ?');
        $st->execute([$key]);
        $value = $st->fetchColumn();
        return $value === false ? null : (string) $value;
    }

    /** Zalicza próbę. Zwraca 0, gdy wolno, albo liczbę sekund do odczekania, gdy limit został przekroczony. */
    public function hit(string $key, int $limit, int $windowMs, int $now): int
    {
        $hash = hash_hmac('sha256', $key, $this->secret);
        $this->db->exec('BEGIN IMMEDIATE');
        try {
            $this->db->prepare('DELETE FROM limits WHERE reset_at <= ?')->execute([$now]);
            $st = $this->db->prepare('SELECT count, reset_at FROM limits WHERE key = ?');
            $st->execute([$hash]);
            $row = $st->fetch();
            if ($row) {
                $count = (int) $row['count'] + 1;
                $resetAt = (int) $row['reset_at'];
                $this->db->prepare('UPDATE limits SET count = ? WHERE key = ?')->execute([$count, $hash]);
            } else {
                $count = 1;
                $resetAt = $now + $windowMs;
                $this->db->prepare('INSERT INTO limits (key, count, reset_at) VALUES (?, ?, ?)')->execute([$hash, $count, $resetAt]);
            }
            $this->db->exec('COMMIT');
        } catch (\Throwable $err) {
            $this->db->exec('ROLLBACK');
            throw $err;
        }
        return $count > $limit ? max(1, (int) ceil(($resetAt - $now) / 1000)) : 0;
    }

    /**
     * Czy pora na porządki (raz na godzinę)? Gdy tak, od razu zapisuje nową godzinę – dwa żądania naraz
     * nie zrobią ich podwójnie.
     */
    public function claimMaintenance(int $now): bool
    {
        $last = $this->meta('maintenance_at');
        if ($last !== null && $now - (int) $last < HOUR) {
            return false;
        }
        if ($last === null) {
            $st = $this->db->prepare('INSERT OR IGNORE INTO meta (key, value) VALUES (?, ?)');
            $st->execute(['maintenance_at', (string) $now]);
        } else {
            $st = $this->db->prepare('UPDATE meta SET value = ? WHERE key = ? AND value = ?');
            $st->execute([(string) $now, 'maintenance_at', $last]);
        }
        $claimed = $st->rowCount() === 1;
        if ($claimed) {
            $this->db->prepare('DELETE FROM limits WHERE reset_at <= ?')->execute([$now]);
        }
        return $claimed;
    }
}

/* ——— Sprawdzanie danych z żądania ——— */

/** @param mixed $value */
function parseEmail($value): string
{
    $email = is_string($value) ? strtolower(trim($value)) : '';
    // Tylko zwykłe adresy (litery łacińskie, cyfry, typowe znaki). Bez przecinków, średników, nawiasów i znaków
    // sterujących – program pocztowy mógłby potraktować taki „adres” jako kilku odbiorców.
    $pattern = '/^[a-z0-9.!#$%&\'*+\/=?^_`{|}~-]{1,64}@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z][a-z0-9-]*[a-z0-9]$/D';
    if (strlen($email) > 254 || !preg_match($pattern, $email)) {
        throw new HttpError(400, 'invalid_email', 'Podaj poprawny adres e-mail.');
    }
    return $email;
}

/** Liczba znaków (nie bajtów) w tekście UTF-8; -1, gdy tekst nie jest poprawnym UTF-8. */
function charLength(string $text): int
{
    $count = preg_match_all('/./su', $text);
    return $count === false ? -1 : $count;
}

/** @param mixed $value */
function parsePassword($value, string $email): string
{
    $password = is_string($value) ? $value : '';
    $length = charLength($password);
    if ($length < 8) {
        throw new HttpError(400, 'weak_password', 'Hasło musi mieć co najmniej 8 znaków.');
    }
    if ($length > 200) {
        throw new HttpError(400, 'weak_password', 'Hasło może mieć najwyżej 200 znaków.');
    }
    $lower = function_exists('mb_strtolower') ? mb_strtolower($password, 'UTF-8') : strtolower($password);
    if (in_array($lower, COMMON_PASSWORDS, true) || $lower === $email || $lower === explode('@', $email)[0]) {
        throw new HttpError(400, 'weak_password', 'To hasło jest zbyt łatwe do odgadnięcia. Wybierz inne.');
    }
    return $password;
}

/** @param mixed $value */
function parseName($value): string
{
    if ($value === null) {
        return '';
    }
    if (!is_string($value)) {
        throw new HttpError(400, 'bad_request', 'Nieprawidłowa nazwa.');
    }
    // Bez znaków sterujących; nadmiarowe spacje sklejamy.
    $name = preg_replace('/[\x{0000}-\x{001f}\x{007f}]/u', ' ', $value);
    $name = $name === null ? null : preg_replace('/\s+/u', ' ', $name);
    if ($name === null) {
        throw new HttpError(400, 'bad_request', 'Nieprawidłowa nazwa.');
    }
    $name = trim($name);
    if (charLength($name) > 80) {
        throw new HttpError(400, 'bad_request', 'Nazwa może mieć najwyżej 80 znaków.');
    }
    return $name;
}

/**
 * Klucz licznika prób dla adresu IP. Jeden klient IPv6 dostaje zwykle całą podsieć /64 –
 * liczymy ją jak jeden adres, inaczej zmienianie końcówki adresu omijałoby limity.
 */
function ipKey(string $ip): string
{
    if (preg_match('/^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/i', $ip, $m)) {
        return $m[1];
    }
    $packed = strpos($ip, ':') !== false ? @inet_pton(explode('%', $ip)[0]) : false;
    if ($packed === false || strlen($packed) !== 16) {
        return substr($ip, 0, 64);
    }
    $groups = [];
    foreach (str_split(bin2hex(substr($packed, 0, 8)), 4) as $group) {
        $groups[] = ltrim($group, '0') === '' ? '0' : ltrim($group, '0');
    }
    return implode(':', $groups) . '::/64';
}

function hashPassword(string $password, int $cost): string
{
    // Skrót SHA-256 przed bcrypt: bcrypt bierze pod uwagę tylko pierwsze 72 bajty hasła.
    return password_hash(base64_encode(hash('sha256', $password, true)), PASSWORD_BCRYPT, ['cost' => $cost]);
}

function verifyPassword(string $password, string $hash): bool
{
    return password_verify(base64_encode(hash('sha256', $password, true)), $hash);
}

/** Losowy tekst z liter, cyfr, „-” i „_” (jak base64url). */
function randomToken(int $bytes): string
{
    return rtrim(strtr(base64_encode(random_bytes($bytes)), '+/', '-_'), '=');
}

function uuid(): string
{
    $b = random_bytes(16);
    $b[6] = chr((ord($b[6]) & 0x0f) | 0x40);
    $b[8] = chr((ord($b[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($b), 4));
}

/** Link z e-maila: kod jest po znaku #, więc nie trafia do logów serwera strony. */
function resetLink(string $appUrl, string $token): string
{
    return $appUrl . 'nowe-haslo#kod=' . $token;
}

/* ——— E-maile ——— */

/** @return array{to: string, subject: string, text: string, html: string} */
function resetPasswordMessage(string $to, string $link, int $minutes): array
{
    $text = implode("\n", [
        'Dzień dobry,',
        '',
        'ktoś (najpewniej Ty) poprosił o ustawienie nowego hasła do konta DrukStudio.',
        'Otwórz ten link, aby ustawić nowe hasło:',
        '',
        $link,
        '',
        "Link działa przez {$minutes} minut i można go użyć tylko raz.",
        'Jeśli to nie Ty, zignoruj tę wiadomość – hasło się nie zmieni.',
        '',
        'DrukStudio',
    ]);
    $safe = htmlspecialchars($link, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $html = '<!doctype html><html lang="pl"><body style="margin:0;padding:24px;background:#eceff2;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111">'
        . '<div style="max-width:480px;margin:0 auto;background:#fff;border-radius:16px;padding:28px">'
        . '<p style="margin:0 0 16px;font-size:18px;font-weight:600">Nowe hasło do konta DrukStudio</p>'
        . '<p style="margin:0 0 20px;font-size:15px;line-height:22px">Ktoś (najpewniej Ty) poprosił o ustawienie nowego hasła. Kliknij przycisk, aby je ustawić.</p>'
        . '<p style="margin:0 0 20px"><a href="' . $safe . '" style="display:inline-block;background:#111;color:#fff;text-decoration:none;border-radius:999px;padding:13px 24px;font-size:15px;font-weight:600">Ustaw nowe hasło</a></p>'
        . '<p style="margin:0 0 12px;font-size:13px;line-height:19px;color:#5c6670">Link działa przez ' . $minutes . ' minut i można go użyć tylko raz. Jeśli przycisk nie działa, skopiuj ten adres do przeglądarki:<br><span style="word-break:break-all">' . $safe . '</span></p>'
        . '<p style="margin:0;font-size:13px;line-height:19px;color:#5c6670">Jeśli to nie Ty, zignoruj tę wiadomość – hasło się nie zmieni.</p>'
        . '</div></body></html>';
    return ['to' => $to, 'subject' => 'DrukStudio – ustaw nowe hasło', 'text' => $text, 'html' => $html];
}

/** Sam adres z „Nazwa <adres@domena>” albo „adres@domena”; pusty tekst, gdy to nie jest adres. */
function mailAddress(string $from): string
{
    $address = preg_match('/<([^<>]+)>\s*$/', $from, $m) ? $m[1] : $from;
    $address = strtolower(trim($address));
    try {
        return parseEmail($address);
    } catch (HttpError $err) {
        return '';
    }
}

/** @param array<string, mixed> $config */
function mailEnabled(array $config): bool
{
    if ($config['mailDir'] !== '') {
        return true;
    }
    return mailAddress($config['mailFrom']) !== '' && function_exists('mail');
}

/**
 * Wysyła wiadomość funkcją mail() hostingu (tekst + HTML). Zwraca false, gdy hosting jej nie przyjął.
 * @param array<string, mixed> $config
 * @param array{to: string, subject: string, text: string, html: string} $message
 */
function sendMail(array $config, array $message): bool
{
    if ($config['mailDir'] !== '') {
        return file_put_contents($config['mailDir'] . '/' . bin2hex(random_bytes(8)) . '.json', jsonText($message)) !== false;
    }
    $fromAddress = mailAddress($config['mailFrom']);
    $boundary = 'ds-' . bin2hex(random_bytes(12));
    $headers = [
        'From: DrukStudio <' . $fromAddress . '>',
        'MIME-Version: 1.0',
        'Content-Type: multipart/alternative; boundary="' . $boundary . '"',
        'Auto-Submitted: auto-generated',
    ];
    $replyTo = mailAddress($config['mailReplyTo']);
    if ($replyTo !== '') {
        $headers[] = 'Reply-To: ' . $replyTo;
    }
    $part = static fn (string $type, string $content): string => "--{$boundary}\r\nContent-Type: {$type}; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($content), 76, "\r\n");
    $body = $part('text/plain', $message['text']) . $part('text/html', $message['html']) . "--{$boundary}--\r\n";
    $subject = '=?UTF-8?B?' . base64_encode($message['subject']) . '?=';
    // Adres odbiorcy przeszedł parseEmail – nie zawiera znaków, którymi dałoby się dopisać nagłówki albo odbiorców.
    return @mail($message['to'], $subject, $body, implode("\r\n", $headers), '-f' . $fromAddress);
}

/* ——— Obsługa żądania ——— */

final class App
{
    /** @var array<string, mixed> */
    private array $config;
    private ?Store $store = null;
    private ?Limiter $limiter = null;
    /** @var array{users: string, data: string, limits: string, backupDir: string}|null */
    private ?array $paths = null;
    /** @var array<int, callable(): void> */
    private array $afterResponse = [];

    /** @param array<string, mixed> $config */
    public function __construct(array $config)
    {
        $this->config = $config;
    }

    /** @return array{users: string, data: string, limits: string, backupDir: string} */
    private function paths(): array
    {
        return $this->paths ?? ($this->paths = storePaths($this->config['dataDir']));
    }

    private function store(): Store
    {
        if (!$this->store) {
            $paths = $this->paths();
            $this->store = new Store($paths['users'], $paths['data']);
        }
        return $this->store;
    }

    private function limiter(): Limiter
    {
        return $this->limiter ?? ($this->limiter = new Limiter($this->paths()['limits']));
    }

    private function limit(string $key, int $max, int $windowMs): void
    {
        $wait = $this->limiter()->hit($key, $max, $windowMs, nowMs());
        if ($wait) {
            throw new HttpError(429, 'rate_limited', 'Za dużo prób. Spróbuj ponownie za chwilę.', ['retryAfter' => $wait]);
        }
    }

    private function readJson(int $maxBytes): \stdClass
    {
        if (!preg_match('~^application/json\b~i', (string) ($_SERVER['CONTENT_TYPE'] ?? $_SERVER['HTTP_CONTENT_TYPE'] ?? ''))) {
            throw new HttpError(415, 'bad_request', 'Wymagany nagłówek Content-Type: application/json.');
        }
        $tooLarge = static fn (): HttpError => new HttpError(413, 'too_large', 'Za dużo danych w jednym żądaniu.');
        if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > $maxBytes) {
            throw $tooLarge();
        }
        $raw = file_get_contents('php://input', false, null, 0, $maxBytes + 1);
        if ($raw === false) {
            throw new HttpError(400, 'bad_request', 'Połączenie zostało przerwane.');
        }
        if (strlen($raw) > $maxBytes) {
            throw $tooLarge();
        }
        $parsed = json_decode($raw, false, 256);
        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new HttpError(400, 'bad_request', 'Nieprawidłowy JSON.');
        }
        if (!$parsed instanceof \stdClass) {
            throw new HttpError(400, 'bad_request', 'Oczekiwano obiektu JSON.');
        }
        return $parsed;
    }

    private function startSession(string $userId): string
    {
        $token = 'ds_' . randomToken(32);
        $now = nowMs();
        $this->store()->createSession(hash('sha256', $token), $userId, $now, $now + SESSION_TTL, MAX_SESSIONS);
        return $token;
    }

    private static function unauthorized(): HttpError
    {
        return new HttpError(401, 'unauthorized', 'Sesja wygasła. Zaloguj się ponownie.');
    }

    /** Nagłówek Authorization – część hostingów przekazuje go do PHP pod inną nazwą (zob. .htaccess). */
    private static function authorizationHeader(): string
    {
        foreach (['HTTP_AUTHORIZATION', 'REDIRECT_HTTP_AUTHORIZATION', 'REDIRECT_REDIRECT_HTTP_AUTHORIZATION'] as $name) {
            if (!empty($_SERVER[$name])) {
                return (string) $_SERVER[$name];
            }
        }
        if (function_exists('apache_request_headers')) {
            foreach ((array) apache_request_headers() as $name => $value) {
                if (strcasecmp((string) $name, 'Authorization') === 0) {
                    return (string) $value;
                }
            }
        }
        return '';
    }

    /** @return array{user: array<string, mixed>, tokenHash: string} */
    private function authenticate(): array
    {
        if (!preg_match('/^Bearer\s+(\S+)$/i', self::authorizationHeader(), $m)) {
            throw self::unauthorized();
        }
        $tokenHash = hash('sha256', $m[1]);
        $store = $this->store();
        $session = $store->sessionByHash($tokenHash);
        $now = nowMs();
        if (!$session) {
            throw self::unauthorized();
        }
        if ((int) $session['expires_at'] <= $now) {
            $store->deleteSession($tokenHash);
            throw self::unauthorized();
        }
        $user = $store->userById((string) $session['user_id']);
        if (!$user) {
            throw self::unauthorized();
        }
        if ($now - (int) $session['last_used_at'] > SESSION_TOUCH) {
            $store->touchSession($tokenHash, $now, $now + SESSION_TTL);
        }
        return ['user' => $user, 'tokenHash' => $tokenHash];
    }

    /**
     * Liczenie skrótu hasła trwa – w tym czasie ktoś mógł zmienić hasło albo wylogować to urządzenie.
     * Dlatego tuż przed zapisem sprawdzamy jeszcze raz, że sesja istnieje, a hasło konta jest tym samym,
     * które widzieliśmy na początku.
     * @param array<string, mixed> $user
     */
    private function assertStillSignedIn(string $tokenHash, array $user): void
    {
        $store = $this->store();
        $session = $store->sessionByHash($tokenHash);
        $current = $session && $session['user_id'] === $user['id'] && (int) $session['expires_at'] > nowMs() ? $store->userById((string) $user['id']) : null;
        if (!$current || $current['password_hash'] !== $user['password_hash']) {
            throw self::unauthorized();
        }
    }

    /**
     * Sprawdza hasło konta; licznik chroni przed zgadywaniem hasła z przejętej sesji.
     * @param array<string, mixed> $user
     * @param mixed $value
     */
    private function requirePassword(array $user, $value): void
    {
        $this->limit('pw:' . $user['id'], 10, 15 * MINUTE);
        if (!is_string($value) || !verifyPassword($value, (string) $user['password_hash'])) {
            throw new HttpError(403, 'wrong_password', 'Nieprawidłowe obecne hasło.');
        }
    }

    /**
     * @param array<string, mixed> $user
     * @return array{id: string, email: string, name: string, createdAt: int}
     */
    private static function publicUser(array $user): array
    {
        return ['id' => (string) $user['id'], 'email' => (string) $user['email'], 'name' => (string) $user['name'], 'createdAt' => (int) $user['created_at']];
    }

    /**
     * @return array{0: int, 1: string|null} kod odpowiedzi i gotowy tekst JSON (albo null – bez treści)
     */
    private function route(string $method, string $path, string $ip): array
    {
        $config = $this->config;
        $json = static fn (int $status, array $body): array => [$status, jsonText($body)];

        switch ($method . ' ' . $path) {
            case 'GET /':
            case 'GET /v1/health':
                // Otwiera bazę – jeśli katalogów nie da się utworzyć albo brakuje SQLite, widać to od razu tutaj.
                $this->store();
                $this->limiter();
                return $json(200, ['ok' => true, 'service' => 'drukstudio-api', 'version' => API_VERSION, 'registration' => $config['registration'], 'passwordReset' => mailEnabled($config)]);

            // Pierwszy krok okna „Zaloguj się lub zarejestruj”: czy dla tego adresu pokazać pole hasła, czy formularz
            // nowego konta. To samo zdradza już rejestracja („konto istnieje”), więc pilnujemy tu tylko tempa pytań.
            case 'POST /v1/auth/lookup':
                $this->limit("lookup:{$ip}", 30, 15 * MINUTE);
                $body = $this->readJson(SMALL_BODY);
                $email = parseEmail($body->email ?? null);
                return $json(200, ['exists' => $this->store()->userByEmail($email) !== null]);

            case 'POST /v1/auth/register':
                if (!$config['registration']) {
                    throw new HttpError(403, 'registration_closed', 'Zakładanie nowych kont jest teraz wyłączone.');
                }
                $this->limit("register:{$ip}", 10, HOUR);
                $body = $this->readJson(SMALL_BODY);
                $email = parseEmail($body->email ?? null);
                $password = parsePassword($body->password ?? null, $email);
                $name = parseName($body->name ?? null);
                $taken = static fn (): HttpError => new HttpError(409, 'email_taken', 'Konto z tym adresem e-mail już istnieje. Zaloguj się albo ustaw nowe hasło.');
                if ($this->store()->userByEmail($email)) {
                    throw $taken();
                }
                $now = nowMs();
                $user = ['id' => uuid(), 'email' => $email, 'name' => $name, 'password_hash' => hashPassword($password, $config['bcryptCost']), 'created_at' => $now, 'updated_at' => $now];
                if (!$this->store()->createUser($user)) {
                    throw $taken();
                }
                return $json(201, ['token' => $this->startSession($user['id']), 'user' => self::publicUser($user)]);

            case 'POST /v1/auth/login':
                $this->limit("login-ip:{$ip}", 30, 15 * MINUTE);
                $body = $this->readJson(SMALL_BODY);
                $invalid = static fn (): HttpError => new HttpError(401, 'invalid_credentials', 'Nieprawidłowy e-mail lub hasło.');
                try {
                    $email = parseEmail($body->email ?? null);
                } catch (HttpError $err) {
                    throw $invalid();
                }
                // Ścisły limit liczy próby z jednego adresu IP na jedno konto – obca osoba nie zablokuje logowania
                // właścicielowi. Luźniejszy limit na samo konto chroni przed zgadywaniem hasła z wielu adresów naraz.
                $this->limit("login:{$email}|{$ip}", 10, 15 * MINUTE);
                $this->limit("login:{$email}", 50, HOUR);
                $password = is_string($body->password ?? null) ? $body->password : '';
                $user = $this->store()->userByEmail($email);
                $ok = verifyPassword($password, $user ? (string) $user['password_hash'] : DUMMY_HASH);
                if (!$user || !$ok) {
                    throw $invalid();
                }
                // Sprawdzanie hasła trwa – jeśli w tym czasie zostało zmienione, stare już nie loguje.
                if (($this->store()->userById((string) $user['id'])['password_hash'] ?? null) !== $user['password_hash']) {
                    throw $invalid();
                }
                return $json(200, ['token' => $this->startSession((string) $user['id']), 'user' => self::publicUser($user)]);

            case 'POST /v1/auth/logout':
                $auth = $this->authenticate();
                $this->store()->deleteSession($auth['tokenHash']);
                return [204, null];

            case 'POST /v1/auth/logout-all':
                $auth = $this->authenticate();
                $this->store()->deleteUserSessions((string) $auth['user']['id']);
                $this->store()->deleteUserResetTokens((string) $auth['user']['id']);
                return [204, null];

            case 'POST /v1/auth/forgot':
                if (!mailEnabled($config)) {
                    throw new HttpError(503, 'reset_unavailable', 'Wysyłka e-maili nie jest włączona. Napisz do nas – pomożemy ustawić nowe hasło.');
                }
                $this->limit("forgot-ip:{$ip}", 10, HOUR);
                $body = $this->readJson(SMALL_BODY);
                $email = parseEmail($body->email ?? null);
                $this->limit("forgot:{$email}", 3, HOUR);
                $user = $this->store()->userByEmail($email);
                if ($user) {
                    $token = randomToken(32);
                    $now = nowMs();
                    $this->store()->createResetToken(hash('sha256', $token), (string) $user['id'], $now, $now + RESET_TTL_MINUTES * MINUTE);
                    // Wysyłka po odesłaniu odpowiedzi – jest ona taka sama i równie szybka niezależnie od tego, czy konto istnieje.
                    $message = resetPasswordMessage((string) $user['email'], resetLink($config['appUrl'], $token), RESET_TTL_MINUTES);
                    $this->afterResponse[] = static function () use ($config, $message): void {
                        if (!sendMail($config, $message)) {
                            error_log('DrukStudio API: BŁĄD wysyłki e-maila – hosting nie przyjął wiadomości');
                        }
                    };
                }
                return $json(202, ['ok' => true]);

            case 'POST /v1/auth/reset':
                $this->limit("reset-ip:{$ip}", 20, HOUR);
                $body = $this->readJson(SMALL_BODY);
                $token = is_string($body->token ?? null) ? $body->token : '';
                $invalid = static fn (): HttpError => new HttpError(400, 'invalid_token', 'Link do ustawienia hasła jest nieważny albo został już użyty. Poproś o nowy.');
                if (strlen($token) < 20 || strlen($token) > 200) {
                    throw $invalid();
                }
                $tokenHash = hash('sha256', $token);
                $store = $this->store();
                // Kod na razie tylko sprawdzamy – błąd w haśle nie może zużyć jednorazowego linku.
                $userId = $store->resetTokenUser($tokenHash, nowMs());
                $user = $userId !== null ? $store->userById($userId) : null;
                if (!$user) {
                    throw $invalid();
                }
                $password = parsePassword($body->password ?? null, (string) $user['email']);
                $hash = hashPassword($password, $config['bcryptCost']);
                // Zużycie kodu, nowe hasło i wylogowanie – jedną transakcją. Gdy dwa żądania przyszły naraz, wygrywa jedno.
                $store->transaction(static function () use ($store, $tokenHash, $user, $hash, $invalid): void {
                    $now = nowMs();
                    if ($store->resetTokenUser($tokenHash, $now) !== $user['id']) {
                        throw $invalid();
                    }
                    $store->updateUserPassword((string) $user['id'], $hash, $now);
                    $store->deleteUserSessions((string) $user['id']);
                    $store->deleteUserResetTokens((string) $user['id']);
                });
                return [204, null];

            case 'GET /v1/me':
                return $json(200, ['user' => self::publicUser($this->authenticate()['user'])]);

            case 'PATCH /v1/me':
                $auth = $this->authenticate();
                $body = $this->readJson(SMALL_BODY);
                if (!is_string($body->name ?? null)) {
                    throw new HttpError(400, 'bad_request', 'Podaj nazwę (może być pusta).');
                }
                $name = parseName($body->name);
                $this->assertStillSignedIn($auth['tokenHash'], $auth['user']);
                $this->store()->updateUserName((string) $auth['user']['id'], $name, nowMs());
                return $json(200, ['user' => self::publicUser(['name' => $name] + $auth['user'])]);

            case 'POST /v1/me/password':
                $auth = $this->authenticate();
                $user = $auth['user'];
                $body = $this->readJson(SMALL_BODY);
                $this->requirePassword($user, $body->currentPassword ?? null);
                $password = parsePassword($body->newPassword ?? null, (string) $user['email']);
                $hash = hashPassword($password, $config['bcryptCost']);
                $store = $this->store();
                $store->transaction(function () use ($store, $auth, $user, $hash): void {
                    $this->assertStillSignedIn($auth['tokenHash'], $user);
                    $store->updateUserPassword((string) $user['id'], $hash, nowMs());
                    // Inne urządzenia trzeba zalogować od nowa; bieżące zostaje. Stare linki z e-maili przestają działać.
                    $store->deleteUserSessions((string) $user['id'], $auth['tokenHash']);
                    $store->deleteUserResetTokens((string) $user['id']);
                });
                return [204, null];

            case 'POST /v1/me/delete':
                $auth = $this->authenticate();
                $body = $this->readJson(SMALL_BODY);
                $this->requirePassword($auth['user'], $body->password ?? null);
                $this->assertStillSignedIn($auth['tokenHash'], $auth['user']);
                $this->store()->deleteUser((string) $auth['user']['id']);
                return [204, null];

            case 'GET /v1/sync':
                $auth = $this->authenticate();
                $doc = $this->store()->getDocument((string) $auth['user']['id']);
                if (!$doc) {
                    return $json(200, ['rev' => 0, 'updatedAt' => null, 'data' => null]);
                }
                $since = $_GET['since'] ?? null;
                if (is_string($since) && $since !== '' && is_numeric($since) && (float) $since === (float) $doc['rev']) {
                    return $json(200, ['rev' => $doc['rev'], 'updatedAt' => $doc['updated_at'], 'unchanged' => true]);
                }
                // Zapisany dokument wstawiamy bez zmian – jest już tekstem JSON.
                return [200, '{"rev":' . $doc['rev'] . ',"updatedAt":' . $doc['updated_at'] . ',"data":' . $doc['data'] . '}'];

            case 'PUT /v1/sync':
                $auth = $this->authenticate();
                $user = $auth['user'];
                $this->limit('sync:' . $user['id'], 120, MINUTE);
                $body = $this->readJson(MAX_DOC_BYTES + SMALL_BODY);
                $baseRev = $body->baseRev ?? null;
                if (is_float($baseRev) && floor($baseRev) === $baseRev && abs($baseRev) < 9.0e15) {
                    $baseRev = (int) $baseRev;
                }
                if (!is_int($baseRev) || $baseRev < 0) {
                    throw new HttpError(400, 'bad_request', 'Pole baseRev musi być liczbą całkowitą.');
                }
                $data = $body->data ?? null;
                if (!$data instanceof \stdClass) {
                    throw new HttpError(400, 'bad_request', 'Pole data musi być obiektem.');
                }
                $text = jsonText($data);
                if (strlen($text) > MAX_DOC_BYTES) {
                    throw new HttpError(413, 'too_large', 'Dane konta przekraczają dozwolony rozmiar.');
                }
                $now = nowMs();
                $result = $this->store()->putDocument((string) $user['id'], $baseRev, $text, $now, function () use ($auth, $user): void {
                    $this->assertStillSignedIn($auth['tokenHash'], $user);
                });
                if ($result['ok']) {
                    return $json(200, ['rev' => $result['rev'], 'updatedAt' => $now]);
                }
                $current = $result['current'] ?? null;
                return [
                    409,
                    '{"error":' . jsonText(['code' => 'conflict', 'message' => 'Dane na koncie zmieniły się na innym urządzeniu.'])
                        . ',"rev":' . ($current['rev'] ?? 0)
                        . ',"updatedAt":' . ($current ? $current['updated_at'] : 'null')
                        . ',"data":' . ($current ? $current['data'] : 'null') . '}',
                ];

            default:
                throw new HttpError(404, 'not_found', 'Nie ma takiego adresu.');
        }
    }

    /** Adres żądania względem katalogu API: „/v1/health”, „/” itd. */
    private static function requestPath(): string
    {
        $uri = (string) (parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH) ?: '/');
        $base = rtrim(str_replace('\\', '/', dirname((string) ($_SERVER['SCRIPT_NAME'] ?? '/index.php'))), '/');
        if ($base !== '' && strncmp($uri, $base, strlen($base)) === 0) {
            $uri = substr($uri, strlen($base));
        }
        if (strncmp($uri, '/index.php', 10) === 0) {
            $uri = substr($uri, 10);
        }
        return $uri === '' ? '/' : $uri;
    }

    public function handle(): void
    {
        ignore_user_abort(true);
        $method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
        $path = self::requestPath();
        $status = 500;
        $payload = null;

        header_remove('X-Powered-By');
        header('Cache-Control: no-store');
        header('X-Content-Type-Options: nosniff');
        header('Referrer-Policy: no-referrer');
        header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");
        header('Vary: Origin');

        try {
            $origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
            $allowed = $origin !== '' && in_array($origin, $this->config['origins'], true);
            if ($allowed) {
                header('Access-Control-Allow-Origin: ' . $origin);
                header('Access-Control-Expose-Headers: Retry-After');
            }
            $notAllowed = static fn (): HttpError => new HttpError(403, 'origin_not_allowed', 'Ta strona nie ma dostępu do API.');
            if ($method === 'OPTIONS') {
                if (!$allowed) {
                    throw $notAllowed();
                }
                header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, OPTIONS');
                header('Access-Control-Allow-Headers: Authorization, Content-Type');
                header('Access-Control-Max-Age: 86400');
                $status = 204;
            } else {
                // Przeglądarka zawsze podaje Origin przy żądaniach z innej strony – obce strony odrzucamy.
                if ($origin !== '' && !$allowed) {
                    throw $notAllowed();
                }
                [$status, $payload] = $this->route($method, $path, ipKey((string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown')));
            }
        } catch (HttpError $err) {
            $status = $err->status;
            $payload = jsonText(['error' => ['code' => $err->errorCode, 'message' => $err->getMessage()]] + $err->extra);
            if (isset($err->extra['retryAfter'])) {
                header('Retry-After: ' . (int) $err->extra['retryAfter']);
            }
        } catch (\Throwable $err) {
            $status = 500;
            $message = 'Błąd serwera. Spróbuj ponownie za chwilę.';
            // Kłopot z katalogami albo brak SQLite: właściciel serwera ma zobaczyć przyczynę przy sprawdzaniu /v1/health.
            if ($err instanceof \RuntimeException && !$err instanceof \PDOException && ($path === '/' || $path === '/v1/health')) {
                $message = $err->getMessage();
            }
            $payload = jsonText(['error' => ['code' => 'server_error', 'message' => $message]]);
            // W dzienniku nie ma adresów IP, e-maili ani treści żądań.
            error_log('DrukStudio API: BŁĄD ' . $method . ' ' . substr($path, 0, 60) . ': ' . get_class($err) . ': ' . $err->getMessage());
        }

        http_response_code($status);
        if ($payload !== null) {
            header('Content-Type: application/json; charset=utf-8');
            header('Content-Length: ' . strlen($payload));
            echo $payload;
        }
        $this->finish($method);
    }

    /** Po odesłaniu odpowiedzi: wysyłka e-maila oraz – raz na godzinę – porządki i codzienna kopia. */
    private function finish(string $method): void
    {
        if (function_exists('fastcgi_finish_request')) {
            fastcgi_finish_request();
        } else {
            while (ob_get_level() > 0) {
                ob_end_flush();
            }
            flush();
        }
        foreach ($this->afterResponse as $task) {
            try {
                $task();
            } catch (\Throwable $err) {
                error_log('DrukStudio API: BŁĄD po odpowiedzi: ' . get_class($err) . ': ' . $err->getMessage());
            }
        }
        if ($method === 'OPTIONS') {
            return;
        }
        try {
            $now = nowMs();
            if ($this->limiter()->claimMaintenance($now)) {
                $this->store()->cleanup($now);
                dailyBackup($this->store(), $this->paths()['backupDir'], $now);
            }
        } catch (\Throwable $err) {
            error_log('DrukStudio API: BŁĄD porządków lub kopii zapasowej: ' . get_class($err) . ': ' . $err->getMessage());
        }
    }
}

function main(string $apiDir): void
{
    try {
        $config = loadConfig($apiDir);
    } catch (\Throwable $err) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo jsonText(['error' => ['code' => 'server_error', 'message' => 'Błąd w pliku config.php: ' . $err->getMessage()]]);
        return;
    }
    (new App($config))->handle();
}
