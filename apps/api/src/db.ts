/**
 * Baza danych: SQLite wbudowany w Node.js (node:sqlite), bez osobnego serwera bazy. Dane leżą w DATA_DIR w trzech katalogach:
 *   uzytkownicy/konta.db – konta, sesje (w bazie tylko skrót tokenu), jednorazowe kody do ustawienia hasła, zgłoszenia,
 *   baza/dane.db         – to, co konta zapisują: dane do synchronizacji (historia, formaty, ustawienia),
 *   kopia/               – kopie zapasowe obu plików (osobny katalog na każdą kopię).
 */
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync, type StatementSync } from 'node:sqlite';

/** Nazwy katalogów w DATA_DIR. */
export const DIR_USERS = 'uzytkownicy';
export const DIR_DATA = 'baza';
export const DIR_BACKUP = 'kopia';
const FILE_USERS = 'konta.db';
const FILE_DATA = 'dane.db';

/** Kopie zapasowe starsze niż tyle dni są usuwane (tyle obiecuje polityka prywatności). */
export const BACKUP_DAYS = 30;
/** Tyle najnowszych kopii zostaje zawsze, niezależnie od wieku (np. gdy nowe kopie przestały się udawać). */
export const BACKUP_KEEP_MIN = 3;
/** Powyżej tylu danych bez konta (i ponad 10 % wszystkich) porządki niczego nie kasują – patrz Store.cleanup. */
export const ORPHAN_LIMIT = 10;
const DAY_MS = 24 * 60 * 60 * 1000;
/** Katalog jednej kopii: data i godzina (UTC), np. 2026-12-11_03-30-00. */
const BACKUP_NAME = /^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}$/;

export interface StorePaths {
  /** Plik z kontami (albo ":memory:"). */
  users: string;
  /** Plik z danymi kont (albo ":memory:"). */
  data: string;
}

/** Ścieżki plików bazy w katalogu z danymi; tworzy brakujące katalogi. */
export function storePaths(dataDir: string): StorePaths & { backupDir: string } {
  for (const dir of [DIR_USERS, DIR_DATA, DIR_BACKUP]) mkdirSync(path.join(dataDir, dir), { recursive: true });
  return {
    users: path.join(dataDir, DIR_USERS, FILE_USERS),
    data: path.join(dataDir, DIR_DATA, FILE_DATA),
    backupDir: path.join(dataDir, DIR_BACKUP),
  };
}

export interface UserRow {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: number;
  updated_at: number;
  /** 1 = administrator (panel administratora). Ustawia polecenie `cli.ts admin`. */
  is_admin?: number;
  /** Kod kraju (np. PL) ustalony z adresu IP przy ostatnim logowaniu lub użyciu konta; '' = nieznany. */
  country?: string;
  /** Konto zablokowane przez administratora (od kiedy, ms); null = aktywne. Zablokowane konto nie może się zalogować. */
  blocked_at?: number | null;
  /** Powód blokady widoczny dla administratora i podawany przy próbie logowania ('' = bez powodu). */
  blocked_reason?: string;
}

export interface ReportRow {
  id: number;
  created_at: number;
  kind: string;
  message: string;
  /** Adres do odpowiedzi podany w formularzu ('' = bez odpowiedzi). */
  contact: string;
  user_id: string | null;
  /** Strona, z której wysłano zgłoszenie (np. /drukarnie). */
  page: string;
  status: 'open' | 'closed';
  closed_at: number | null;
}

/** Zamknięte zgłoszenia znikają po tylu dniach (tyle obiecuje polityka prywatności). */
export const REPORT_CLOSED_DAYS = 90;

export interface SessionRow {
  token_hash: string;
  user_id: string;
  created_at: number;
  last_used_at: number;
  expires_at: number;
}

export interface DocumentRow {
  rev: number;
  data: string;
  updated_at: number;
}

const USERS_SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  last_used_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS reset_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS reset_tokens_user ON reset_tokens(user_id);
CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at INTEGER NOT NULL,
  kind TEXT NOT NULL,
  message TEXT NOT NULL,
  contact TEXT NOT NULL DEFAULT '',
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  page TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open',
  closed_at INTEGER
);
CREATE INDEX IF NOT EXISTS reports_status ON reports(status, created_at);
`;

/** Kolumny dodane w kolejnych wersjach – starsza baza dostaje je przy starcie (dane zostają). */
const USER_COLUMNS: Array<[string, string]> = [
  ['is_admin', 'INTEGER NOT NULL DEFAULT 0'],
  ['country', "TEXT NOT NULL DEFAULT ''"],
  ['blocked_at', 'INTEGER'],
  ['blocked_reason', "TEXT NOT NULL DEFAULT ''"],
  // Ostatnia aktywność konta (logowanie, użycie sesji). Zapisana przy koncie, bo sesje znikają po wylogowaniu.
  ['last_active_at', 'INTEGER'],
];

/**
 * Dane kont leżą w osobnym pliku (dołączonym jako „dane”). Klucz obcy nie sięga do innego pliku,
 * więc dane usuwamy razem z kontem samodzielnie (deleteUser), a porządki usuwają ewentualne sieroty.
 */
const DATA_SCHEMA = `
CREATE TABLE IF NOT EXISTS dane.documents (
  user_id TEXT PRIMARY KEY,
  rev INTEGER NOT NULL,
  data TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
`;

export class Store {
  private readonly db: DatabaseSync;
  private readonly statements = new Map<string, StatementSync>();

  /** Ścieżki do obu plików bazy; ":memory:" = baza w pamięci (testy). */
  constructor(paths: StorePaths) {
    this.db = new DatabaseSync(paths.users);
    this.db.prepare('ATTACH DATABASE ? AS dane').run(paths.data);
    this.db.exec('PRAGMA main.journal_mode = WAL; PRAGMA dane.journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
    this.db.exec(USERS_SCHEMA);
    this.db.exec(DATA_SCHEMA);
    const have = new Set((this.db.prepare('PRAGMA main.table_info(users)').all() as Array<{ name: string }>).map((c) => c.name));
    for (const [name, type] of USER_COLUMNS) if (!have.has(name)) this.db.exec(`ALTER TABLE users ADD COLUMN ${name} ${type}`);
  }

  /** Baza w katalogu z danymi (tworzy katalogi uzytkownicy, baza i kopia). */
  static open(dataDir: string): Store {
    return new Store(storePaths(dataDir));
  }

  close(): void {
    this.statements.clear();
    this.db.close();
  }

  private sql(text: string): StatementSync {
    let st = this.statements.get(text);
    if (!st) {
      st = this.db.prepare(text);
      this.statements.set(text, st);
    }
    return st;
  }

  private transaction<T>(fn: () => T): T {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn();
      this.db.exec('COMMIT');
      return result;
    } catch (err) {
      try {
        this.db.exec('ROLLBACK');
      } catch {
        // Baza wycofała już transakcję sama (np. pełny dysk) – ważny jest pierwotny błąd, nie „brak transakcji”.
      }
      throw err;
    }
  }

  /* ——— Konta ——— */

  /** Zwraca false, gdy konto z tym adresem już istnieje. */
  createUser(user: UserRow): boolean {
    const res = this.sql('INSERT OR IGNORE INTO users (id, email, name, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)').run(
      user.id,
      user.email,
      user.name,
      user.password_hash,
      user.created_at,
      user.updated_at,
    );
    return Number(res.changes) === 1;
  }

  userByEmail(email: string): UserRow | undefined {
    return this.sql('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined;
  }

  userById(id: string): UserRow | undefined {
    return this.sql('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
  }

  updateUserName(id: string, name: string, now: number): void {
    this.sql('UPDATE users SET name = ?, updated_at = ? WHERE id = ?').run(name, now, id);
  }

  /** Uprawnienia administratora; false, gdy nie ma takiego konta. */
  setAdmin(email: string, admin: boolean): boolean {
    return Number(this.sql('UPDATE users SET is_admin = ? WHERE email = ?').run(admin ? 1 : 0, email).changes) === 1;
  }

  setAdminById(id: string, admin: boolean): void {
    this.sql('UPDATE users SET is_admin = ? WHERE id = ?').run(admin ? 1 : 0, id);
  }

  /** Blokada konta (at = od kiedy) albo jej zdjęcie (at = null). */
  setBlocked(id: string, at: number | null, reason: string): void {
    this.sql('UPDATE users SET blocked_at = ?, blocked_reason = ? WHERE id = ?').run(at, at == null ? '' : reason, id);
  }

  /** Zmiana adresu e-mail; false, gdy adres ma już inne konto. */
  updateUserEmail(id: string, email: string, now: number): boolean {
    try {
      this.sql('UPDATE users SET email = ?, updated_at = ? WHERE id = ?').run(email, now, id);
      return true;
    } catch (err) {
      if (err instanceof Error && /UNIQUE/i.test(err.message)) return false;
      throw err;
    }
  }

  /** Odnotowuje aktywność konta (logowanie albo użycie sesji). */
  touchUser(id: string, now: number): void {
    this.sql('UPDATE users SET last_active_at = ? WHERE id = ?').run(now, id);
  }

  setCountry(id: string, country: string): void {
    this.sql('UPDATE users SET country = ? WHERE id = ? AND country <> ?').run(country, id, country);
  }

  updateUserPassword(id: string, passwordHash: string, now: number): void {
    this.sql('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(passwordHash, now, id);
  }

  /** Usuwa konto razem z danymi (osobny plik) oraz sesjami i kodami (ON DELETE CASCADE). */
  deleteUser(id: string): boolean {
    return this.transaction(() => {
      this.sql('DELETE FROM documents WHERE user_id = ?').run(id);
      return Number(this.sql('DELETE FROM users WHERE id = ?').run(id).changes) === 1;
    });
  }

  listUsers(): Array<Pick<UserRow, 'id' | 'email' | 'name' | 'created_at'> & { is_admin: number; country: string; blocked_at: number | null; blocked_reason: string; sessions: number; last_used_at: number | null; doc_bytes: number | null }> {
    return this.sql(
      `SELECT u.id, u.email, u.name, u.created_at, u.is_admin, u.country, u.blocked_at, u.blocked_reason,
              (SELECT COUNT(*) FROM sessions s WHERE s.user_id = u.id) AS sessions,
              NULLIF(MAX(COALESCE(u.last_active_at, 0), COALESCE((SELECT MAX(last_used_at) FROM sessions s WHERE s.user_id = u.id), 0)), 0) AS last_used_at,
              (SELECT LENGTH(CAST(data AS BLOB)) FROM documents d WHERE d.user_id = u.id) AS doc_bytes
       FROM users u ORDER BY u.created_at`,
    ).all() as never;
  }

  /** Liczba kont w każdym kraju ('' = nieznany), od największej. */
  countries(): Array<{ country: string; users: number }> {
    return this.sql('SELECT country, COUNT(*) AS users FROM users GROUP BY country ORDER BY users DESC, country').all() as never;
  }

  /** Liczby do panelu administratora. */
  summary(now: number): { users: number; newWeek: number; newMonth: number; activeWeek: number; sessions: number; documents: number; openReports: number; dataBytes: number; perDay: Array<{ day: string; users: number }> } {
    const one = (sql: string, ...args: number[]) => Number((this.db.prepare(sql).get(...args) as { n: number | null }).n ?? 0);
    const week = now - 7 * DAY_MS;
    const month = now - 30 * DAY_MS;
    const perDay = this.db
      .prepare(`SELECT strftime('%Y-%m-%d', created_at / 1000, 'unixepoch') AS day, COUNT(*) AS users FROM users WHERE created_at > ? GROUP BY day ORDER BY day`)
      .all(month) as Array<{ day: string; users: number }>;
    return {
      users: one('SELECT COUNT(*) AS n FROM users'),
      newWeek: one('SELECT COUNT(*) AS n FROM users WHERE created_at > ?', week),
      newMonth: one('SELECT COUNT(*) AS n FROM users WHERE created_at > ?', month),
      activeWeek: one('SELECT COUNT(*) AS n FROM users u WHERE COALESCE(u.last_active_at, 0) > ? OR EXISTS (SELECT 1 FROM sessions s WHERE s.user_id = u.id AND s.last_used_at > ?)', week, week),
      sessions: one('SELECT COUNT(*) AS n FROM sessions'),
      documents: one('SELECT COUNT(*) AS n FROM documents'),
      openReports: one("SELECT COUNT(*) AS n FROM reports WHERE status = 'open'"),
      dataBytes: one('SELECT SUM(LENGTH(CAST(data AS BLOB))) AS n FROM documents'),
      perDay: perDay.map((r) => ({ day: r.day, users: Number(r.users) })),
    };
  }

  /* ——— Zgłoszenia z formularza w Serwisie ——— */

  createReport(report: Omit<ReportRow, 'id' | 'status' | 'closed_at'>): number {
    const res = this.sql('INSERT INTO reports (created_at, kind, message, contact, user_id, page) VALUES (?, ?, ?, ?, ?, ?)').run(
      report.created_at,
      report.kind,
      report.message,
      report.contact,
      report.user_id,
      report.page,
    );
    return Number(res.lastInsertRowid);
  }

  countReports(status: 'open' | 'closed'): number {
    return Number((this.sql('SELECT COUNT(*) AS n FROM reports WHERE status = ?').get(status) as { n: number }).n);
  }

  /** Zgłoszenia (najnowsze najpierw) z adresem konta, jeśli zgłaszający był zalogowany. */
  listReports(status: 'open' | 'closed', limit = 500): Array<ReportRow & { user_email: string | null }> {
    return this.sql(
      `SELECT r.*, u.email AS user_email FROM reports r LEFT JOIN users u ON u.id = r.user_id
       WHERE r.status = ? ORDER BY r.created_at DESC, r.id DESC LIMIT ?`,
    ).all(status, limit) as never;
  }

  setReportStatus(id: number, status: 'open' | 'closed', now: number): boolean {
    return Number(this.sql('UPDATE reports SET status = ?, closed_at = ? WHERE id = ?').run(status, status === 'closed' ? now : null, id).changes) === 1;
  }

  deleteReport(id: number): boolean {
    return Number(this.sql('DELETE FROM reports WHERE id = ?').run(id).changes) === 1;
  }

  /* ——— Sesje ——— */

  createSession(session: SessionRow, keep: number): void {
    this.transaction(() => {
      this.sql('INSERT INTO sessions (token_hash, user_id, created_at, last_used_at, expires_at) VALUES (?, ?, ?, ?, ?)').run(
        session.token_hash,
        session.user_id,
        session.created_at,
        session.last_used_at,
        session.expires_at,
      );
      // Najwyżej `keep` sesji na konto – najdawniej używane wygasają.
      this.sql(
        `DELETE FROM sessions WHERE user_id = ? AND token_hash NOT IN (
           SELECT token_hash FROM sessions WHERE user_id = ? ORDER BY last_used_at DESC, created_at DESC LIMIT ?)`,
      ).run(session.user_id, session.user_id, keep);
    });
  }

  sessionByHash(tokenHash: string): SessionRow | undefined {
    return this.sql('SELECT * FROM sessions WHERE token_hash = ?').get(tokenHash) as SessionRow | undefined;
  }

  touchSession(tokenHash: string, now: number, expiresAt: number): void {
    this.sql('UPDATE sessions SET last_used_at = ?, expires_at = ? WHERE token_hash = ?').run(now, expiresAt, tokenHash);
  }

  deleteSession(tokenHash: string): void {
    this.sql('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
  }

  /** Usuwa sesje konta; `exceptHash` zostawia jedną (bieżące urządzenie). */
  deleteUserSessions(userId: string, exceptHash = ''): void {
    this.sql('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?').run(userId, exceptHash);
  }

  /* ——— Jednorazowe kody do ustawienia nowego hasła ——— */

  /**
   * Nowy kod nie unieważnia wcześniejszych, jeszcze ważnych – inaczej obca osoba, prosząc o link
   * na cudzy adres, psułaby link, który właściciel konta ma już w skrzynce. Kodów jest najwyżej `keep`.
   */
  createResetToken(tokenHash: string, userId: string, now: number, expiresAt: number, keep = 5): void {
    this.transaction(() => {
      this.sql('DELETE FROM reset_tokens WHERE user_id = ? AND expires_at <= ?').run(userId, now);
      this.sql('INSERT INTO reset_tokens (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)').run(tokenHash, userId, now, expiresAt);
      this.sql(
        `DELETE FROM reset_tokens WHERE user_id = ? AND token_hash NOT IN (
           SELECT token_hash FROM reset_tokens WHERE user_id = ? ORDER BY created_at DESC, rowid DESC LIMIT ?)`,
      ).run(userId, userId, keep);
    });
  }

  /** Sprawdza kod bez zużywania go: id konta, gdy kod istnieje i jest ważny. */
  resetTokenUser(tokenHash: string, now: number): string | null {
    const row = this.sql('SELECT user_id, expires_at FROM reset_tokens WHERE token_hash = ?').get(tokenHash) as { user_id: string; expires_at: number } | undefined;
    return row && row.expires_at > now ? row.user_id : null;
  }

  /** Po zmianie hasła (albo „wyloguj wszędzie”) stare linki z e-maili przestają działać. */
  deleteUserResetTokens(userId: string): void {
    this.sql('DELETE FROM reset_tokens WHERE user_id = ?').run(userId);
  }

  /** Zużywa kod: zwraca id konta, gdy kod istnieje i jest ważny; kod zawsze znika. */
  takeResetToken(tokenHash: string, now: number): string | null {
    return this.transaction(() => {
      const row = this.sql('SELECT user_id, expires_at FROM reset_tokens WHERE token_hash = ?').get(tokenHash) as { user_id: string; expires_at: number } | undefined;
      if (!row) return null;
      this.sql('DELETE FROM reset_tokens WHERE token_hash = ?').run(tokenHash);
      return row.expires_at > now ? row.user_id : null;
    });
  }

  /* ——— Dane do synchronizacji (jeden dokument JSON na konto, z numerem wersji) ——— */

  getDocument(userId: string): DocumentRow | undefined {
    return this.sql('SELECT rev, data, updated_at FROM documents WHERE user_id = ?').get(userId) as DocumentRow | undefined;
  }

  /**
   * Zapisuje dokument tylko wtedy, gdy klient widział jego aktualną wersję (`baseRev`).
   * W przeciwnym razie zwraca aktualny dokument – klient łączy zmiany i próbuje ponownie.
   */
  putDocument(userId: string, baseRev: number, data: string, now: number): { ok: true; rev: number } | { ok: false; current: DocumentRow | undefined } {
    return this.transaction(() => {
      const current = this.getDocument(userId);
      if ((current?.rev ?? 0) !== baseRev) return { ok: false as const, current };
      const rev = baseRev + 1;
      this.sql(
        `INSERT INTO documents (user_id, rev, data, updated_at) VALUES (?, ?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET rev = excluded.rev, data = excluded.data, updated_at = excluded.updated_at`,
      ).run(userId, rev, data, now);
      return { ok: true as const, rev };
    });
  }

  /* ——— Porządki i administracja ——— */

  /**
   * Usuwa wygasłe sesje i kody, dane, po których nie ma już konta, oraz dawno zamknięte zgłoszenia.
   * Dane bez konta („sieroty”) to normalnie pojedyncze przypadki. Gdy jest ich dużo, plik kont najpewniej zniknął
   * albo został podmieniony starszym (pomyłka przy odtwarzaniu, przeprowadzka) – wtedy NIC nie kasujemy
   * i zwracamy liczbę sierot, żeby serwer zapisał ostrzeżenie. Zwraca 0, gdy wszystko w porządku.
   */
  cleanup(now: number): number {
    this.sql('DELETE FROM sessions WHERE expires_at <= ?').run(now);
    this.sql('DELETE FROM reset_tokens WHERE expires_at <= ?').run(now);
    const count = (sql: string) => Number((this.sql(sql).get() as { n: number }).n);
    const orphans = count('SELECT COUNT(*) AS n FROM documents WHERE user_id NOT IN (SELECT id FROM users)');
    const documents = count('SELECT COUNT(*) AS n FROM documents');
    const suspicious = orphans > ORPHAN_LIMIT && orphans * 10 > documents;
    if (orphans > 0 && !suspicious) this.sql('DELETE FROM documents WHERE user_id NOT IN (SELECT id FROM users)').run();
    this.sql("DELETE FROM reports WHERE status = 'closed' AND closed_at <= ?").run(now - REPORT_CLOSED_DAYS * DAY_MS);
    return suspicious ? orphans : 0;
  }

  stats(): { users: number; sessions: number; documents: number } {
    const count = (table: string) => Number((this.db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n);
    return { users: count('users'), sessions: count('sessions'), documents: count('documents') };
  }

  /**
   * Spójna kopia obu plików bazy do nowego katalogu w `backupDir` (można ją robić przy działającym serwerze).
   * Zwraca ścieżkę katalogu z kopią.
   */
  backup(backupDir: string, now = Date.now()): string {
    const dir = path.join(backupDir, backupName(now));
    // Kopia powstaje w katalogu roboczym (*.tmp) i dostaje właściwą nazwę dopiero w komplecie – przerwana
    // (brak prądu, zabity proces) nie udaje dobrej. Ślady po przerwanych kopiach sprzątamy przy następnej.
    mkdirSync(backupDir, { recursive: true, mode: 0o700 });
    for (const name of readdirSync(backupDir)) if (name.endsWith('.tmp')) rmSync(path.join(backupDir, name), { recursive: true, force: true });
    const tmp = `${dir}.tmp`;
    mkdirSync(tmp, { recursive: true, mode: 0o700 });
    try {
      this.db.prepare('VACUUM main INTO ?').run(path.join(tmp, FILE_USERS));
      this.db.prepare('VACUUM dane INTO ?').run(path.join(tmp, FILE_DATA));
      rmSync(dir, { recursive: true, force: true });
      renameSync(tmp, dir);
    } catch (err) {
      // Niepełna kopia (np. zabrakło miejsca) nie może udawać dobrej.
      rmSync(tmp, { recursive: true, force: true });
      throw err;
    }
    return dir;
  }
}

function backupName(ms: number): string {
  return new Date(ms).toISOString().slice(0, 19).replace('T', '_').replaceAll(':', '-');
}

/** Kiedy powstała kopia o tej nazwie katalogu (ms) albo null, gdy to nie jest katalog kopii. */
function backupTime(name: string): number | null {
  if (!BACKUP_NAME.test(name)) return null;
  const ms = Date.parse(`${name.slice(0, 10)}T${name.slice(11).replaceAll('-', ':')}Z`);
  return Number.isNaN(ms) ? null : ms;
}

/** Kopie w katalogu `backupDir`, od najstarszej. Inne pliki i katalogi pomija. */
export function listBackups(backupDir: string): Array<{ name: string; time: number }> {
  let names: string[];
  try {
    names = readdirSync(backupDir);
  } catch {
    return [];
  }
  const found: Array<{ name: string; time: number }> = [];
  for (const name of names) {
    const time = backupTime(name);
    if (time == null || !statSync(path.join(backupDir, name)).isDirectory()) continue;
    // Katalog bez obu plików to ślad po przerwanej kopii (ze starszej wersji serwera) – nie jest kopią.
    if (!existsSync(path.join(backupDir, name, FILE_USERS)) || !existsSync(path.join(backupDir, name, FILE_DATA))) continue;
    found.push({ name, time });
  }
  return found.sort((a, b) => a.time - b.time);
}

/** Usuwa kopie starsze niż BACKUP_DAYS dni, ale zawsze zostawia BACKUP_KEEP_MIN najnowszych; zwraca nazwy usuniętych. */
export function pruneBackups(backupDir: string, now = Date.now()): string[] {
  const removed: string[] = [];
  const all = listBackups(backupDir);
  for (const { name, time } of all.slice(0, Math.max(0, all.length - BACKUP_KEEP_MIN))) {
    if (time >= now - BACKUP_DAYS * DAY_MS) continue;
    rmSync(path.join(backupDir, name), { recursive: true, force: true });
    removed.push(name);
  }
  return removed;
}

/**
 * Codzienna kopia: robi nową, gdy ostatnia ma ponad dobę (albo nie ma żadnej), i usuwa przeterminowane.
 * Zwraca ścieżkę nowej kopii albo null, gdy nie była potrzebna.
 */
export function dailyBackup(store: Store, backupDir: string, now = Date.now()): string | null {
  const last = listBackups(backupDir).at(-1);
  if (last && now - last.time < DAY_MS) return null;
  // Stare kopie usuwamy dopiero PO udanej nowej – nieudana kopia (pełny dysk) nie zostawi serwera bez żadnej.
  const dir = store.backup(backupDir, now);
  pruneBackups(backupDir, now);
  return dir;
}
