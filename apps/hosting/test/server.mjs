// Uruchamia serwer kont w wersji na hosting (PHP) na czas testów: kopia katalogu „ftp” w katalogu tymczasowym,
// ustawienia testowe w config.php i wbudowany serwer PHP zamiast Apache. Używa go też test dymny aplikacji.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ftpDir = path.resolve(here, '../ftp');

/** Czy na tym komputerze jest PHP 8 z obsługą SQLite? Zwraca opis braku albo pusty tekst. */
export function phpProblem() {
  const res = spawnSync('php', ['-r', 'echo PHP_VERSION_ID >= 80000 && in_array("sqlite", PDO::getAvailableDrivers(), true) ? "ok" : "brak";'], { encoding: 'utf8' });
  if (res.error) return 'nie znaleziono programu „php”';
  return res.stdout.trim() === 'ok' ? '' : 'PHP jest starsze niż 8.0 albo nie ma rozszerzenia pdo_sqlite';
}

const php = (value) => `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

/**
 * @param {{ origins: string[], appUrl: string, mail?: boolean, registration?: boolean }} options
 */
/**
 * Usuwa katalog z danymi serwera. Serwer mógł właśnie coś do niego dopisać (kopia zapasowa po odpowiedzi),
 * a wtedy pojedyncze usuwanie kończy się błędem „katalog nie jest pusty” – ponawiamy od początku.
 */
export function removeDir(dir) {
  for (let attempt = 0; ; attempt++) {
    try {
      fs.rmSync(dir, { recursive: true, force: true });
      return;
    } catch (error) {
      if (attempt >= 40 || !['ENOTEMPTY', 'EBUSY', 'EPERM'].includes(error.code)) throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
    }
  }
}

export async function startHostingApi({ origins, appUrl, mail = true, registration = true }) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'drukstudio-hosting-'));
  fs.cpSync(ftpDir, root, { recursive: true });
  const mailDir = path.join(root, 'poczta-testowa');
  fs.mkdirSync(mailDir);
  // Układ jak na hostingu: dane w katalogach obok „www” (domyślne miejsce – bez data_dir w ustawieniach).
  fs.writeFileSync(
    path.join(root, 'www/api/config.php'),
    `<?php\nreturn [\n  'allowed_origins' => [${origins.map(php).join(', ')}],\n  'app_url' => ${php(appUrl)},\n  'mail_from' => ${mail ? php('DrukStudio <no-reply@przyklad.pl>') : "''"},\n  'mail_dir' => ${mail ? php(mailDir) : "''"},\n  'registration' => ${registration ? 'true' : 'false'},\n  'bcrypt_cost' => 4,\n];\n`,
  );
  const port = await new Promise((resolve) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => {
      const p = s.address().port;
      s.close(() => resolve(p));
    });
  });
  const proc = spawn('php', ['-d', 'log_errors=1', '-d', 'display_errors=0', '-S', `127.0.0.1:${port}`, '-t', path.join(root, 'www'), path.join(here, 'router.php')], { stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  proc.stdout.on('data', (d) => (log += d));
  proc.stderr.on('data', (d) => (log += d));
  const local = `http://127.0.0.1:${port}/api`;
  let up = false;
  for (let i = 0; i < 100 && !up; i++) {
    try {
      up = (await fetch(`${local}/v1/health`)).ok;
    } catch {
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  if (!up) {
    proc.kill();
    throw new Error(`Serwer kont (PHP) nie wystartował:\n${log}`);
  }
  // Pierwsze żądanie uruchamia po odpowiedzi porządki i kopię zapasową. Wbudowany serwer PHP obsługuje żądania
  // po kolei, więc odpowiedź na drugie przychodzi dopiero, gdy tamte prace się skończą – testy startują na czysto.
  await fetch(`${local}/v1/health`).catch(() => undefined);
  return {
    /** Adres serwera – odpowiednik https://domena/api. */
    local,
    root,
    /** Dziennik serwera PHP; błędy serwera kont zaczynają się od „DrukStudio API: BŁĄD”. */
    log: () => log,
    paths: {
      users: path.join(root, 'uzytkownicy/konta.db'),
      data: path.join(root, 'baza/dane.db'),
      limits: path.join(root, 'uzytkownicy/limity.db'),
      backupDir: path.join(root, 'kopia'),
    },
    /** Wiadomości, które serwer „wysłał” (od najstarszej). */
    mails: () =>
      fs
        .readdirSync(mailDir)
        .map((name) => ({ name, time: fs.statSync(path.join(mailDir, name)).mtimeMs }))
        .sort((a, b) => a.time - b.time)
        .map(({ name }) => JSON.parse(fs.readFileSync(path.join(mailDir, name), 'utf8'))),
    stop: () => {
      proc.kill();
      removeDir(root);
    },
  };
}
