/**
 * Baza danych: SQLite wbudowany w Node.js (node:sqlite) – jeden plik w katalogu DATA_DIR, bez osobnego serwera bazy.
 * Tabele: konta, sesje (w bazie tylko skrót tokenu), jednorazowe kody do ustawienia hasła, dane do synchronizacji.
 */
import { DatabaseSync, type StatementSync } from 'node:sqlite';

export interface UserRow {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: number;
  updated_at: number;
}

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

const SCHEMA = `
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
CREATE TABLE IF NOT EXISTS documents (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  rev INTEGER NOT NULL,
  data TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
`;

export class Store {
  private readonly db: DatabaseSync;
  private readonly statements = new Map<string, StatementSync>();

  /** `file` = ścieżka do pliku bazy albo ":memory:" (testy). */
  constructor(file: string) {
    this.db = new DatabaseSync(file);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
    this.db.exec(SCHEMA);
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
      this.db.exec('ROLLBACK');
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

  updateUserPassword(id: string, passwordHash: string, now: number): void {
    this.sql('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(passwordHash, now, id);
  }

  /** Usuwa konto razem z sesjami, kodami i danymi (ON DELETE CASCADE). */
  deleteUser(id: string): boolean {
    return Number(this.sql('DELETE FROM users WHERE id = ?').run(id).changes) === 1;
  }

  listUsers(): Array<Pick<UserRow, 'id' | 'email' | 'name' | 'created_at'> & { last_used_at: number | null; doc_bytes: number | null }> {
    return this.sql(
      `SELECT u.id, u.email, u.name, u.created_at,
              (SELECT MAX(last_used_at) FROM sessions s WHERE s.user_id = u.id) AS last_used_at,
              (SELECT LENGTH(data) FROM documents d WHERE d.user_id = u.id) AS doc_bytes
       FROM users u ORDER BY u.created_at`,
    ).all() as never;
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

  /** Usuwa wygasłe sesje i kody. */
  cleanup(now: number): void {
    this.sql('DELETE FROM sessions WHERE expires_at <= ?').run(now);
    this.sql('DELETE FROM reset_tokens WHERE expires_at <= ?').run(now);
  }

  stats(): { users: number; sessions: number; documents: number } {
    const count = (table: string) => Number((this.db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n);
    return { users: count('users'), sessions: count('sessions'), documents: count('documents') };
  }

  /** Spójna kopia całej bazy do nowego pliku (można ją robić przy działającym serwerze). */
  backup(file: string): void {
    this.db.prepare('VACUUM INTO ?').run(file);
  }
}
