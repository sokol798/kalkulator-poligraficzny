/** Testy serwera kont w wersji na hosting (PHP) – przez HTTP, na wbudowanym serwerze PHP. Uruchomienie: npm test -w @printcalc/hosting */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { after, before, describe, test } from 'node:test';

import { phpProblem, startHostingApi } from './server.mjs';

const ORIGIN = 'https://sokol798.github.io';
const APP_URL = 'https://sokol798.github.io/kalkulator-poligraficzny/';
const PASSWORD = 'Dluga-Fraza-Do-Testow-1';
const DAY = 24 * 60 * 60 * 1000;

const problem = phpProblem();
// Na komputerze bez PHP testy są pomijane; przy publikacji (CI) brak PHP jest błędem.
if (problem && process.env.CI) throw new Error(`Testy serwera na hosting wymagają PHP 8 z SQLite: ${problem}`);
const skip = problem ? `pominięte: ${problem}` : false;

const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function start(options = {}) {
  const api = await startHostingApi({ origins: [ORIGIN], appUrl: APP_URL, ...options });
  const call = async (method, route, opts = {}) => {
    const headers = { ...(opts.headers ?? {}) };
    if (opts.origin !== null) headers.Origin = opts.origin ?? ORIGIN;
    if (opts.token) headers.Authorization = `Bearer ${opts.token}`;
    if (opts.body !== undefined && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    const res = await fetch(api.local + route, { method, headers, body: opts.body === undefined ? undefined : typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body) });
    const text = await res.text();
    return { status: res.status, json: text ? JSON.parse(text) : null, headers: res.headers };
  };
  /** Bezpośredni dostęp do plików bazy (jak administrator przez FTP). */
  const db = (file, fn) => {
    const handle = new DatabaseSync(file);
    // Serwer może właśnie kończyć pracę po odesłaniu odpowiedzi (porządki, kopia) – czekamy na zwolnienie pliku.
    handle.exec('PRAGMA busy_timeout = 5000');
    try {
      return fn(handle);
    } finally {
      handle.close();
    }
  };
  /** Zeruje liczniki prób – wszystkie żądania testów przychodzą z jednego adresu. */
  const resetLimits = () => db(api.paths.limits, (h) => h.prepare('DELETE FROM limits').run());
  let n = 0;
  /** Nowe konto z własnym adresem; zwraca e-mail, klucz logowania i dane konta. */
  const account = async (name = '') => {
    resetLimits();
    const email = `osoba${++n}@przyklad.pl`;
    const res = await call('POST', '/v1/auth/register', { body: { email, password: PASSWORD, name } });
    assert.equal(res.status, 201);
    return { email, token: res.json.token, user: res.json.user };
  };
  /** Czeka na coś, co serwer robi już po odesłaniu odpowiedzi (e-mail, kopia zapasowa). */
  const eventually = async (fn, what) => {
    for (let i = 0; i < 100; i++) {
      const value = fn();
      if (value) return value;
      await sleep(50);
    }
    assert.fail(`nie doczekano się: ${what}`);
  };
  return { ...api, call, account, db, eventually, resetLimits };
}

describe('serwer na hosting: konto', { skip }, () => {
  let ctx;
  before(async () => {
    ctx = await start();
  });
  after(() => ctx.stop());

  test('stan serwera', async () => {
    for (const route of ['/v1/health', '/', '']) {
      const res = await ctx.call('GET', route, { origin: null });
      assert.equal(res.status, 200);
      assert.deepEqual(res.json, { ok: true, service: 'drukstudio-api', version: '1.1.0', registration: true, passwordReset: true });
    }
    assert.equal((await ctx.call('GET', '/index.php/v1/health')).status, 200, 'działa też bez przepisywania adresów');
    const res = await ctx.call('GET', '/v1/health');
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-powered-by'), null);
  });

  test('rejestracja, logowanie, profil, wylogowanie', async () => {
    const reg = await ctx.call('POST', '/v1/auth/register', { body: { email: '  Anna@Przyklad.PL ', password: PASSWORD, name: '  Anna   Nowak ' } });
    assert.equal(reg.status, 201);
    assert.match(reg.json.token, /^ds_[\w-]{43}$/);
    assert.equal(reg.json.user.email, 'anna@przyklad.pl');
    assert.equal(reg.json.user.name, 'Anna Nowak');
    assert.match(reg.json.user.id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    assert.ok(Math.abs(reg.json.user.createdAt - Date.now()) < 60_000);

    assert.deepEqual((await ctx.call('POST', '/v1/auth/lookup', { body: { email: 'ANNA@przyklad.pl' } })).json, { exists: true });
    assert.deepEqual((await ctx.call('POST', '/v1/auth/lookup', { body: { email: 'nikt@przyklad.pl' } })).json, { exists: false });

    const again = await ctx.call('POST', '/v1/auth/register', { body: { email: 'anna@przyklad.pl', password: PASSWORD } });
    assert.equal(again.status, 409);
    assert.equal(again.json.error.code, 'email_taken');

    const bad = await ctx.call('POST', '/v1/auth/login', { body: { email: 'anna@przyklad.pl', password: 'zle-haslo-123' } });
    assert.equal(bad.status, 401);
    assert.equal(bad.json.error.code, 'invalid_credentials');
    const unknown = await ctx.call('POST', '/v1/auth/login', { body: { email: 'nikt@przyklad.pl', password: PASSWORD } });
    assert.deepEqual([unknown.status, unknown.json.error.code], [401, 'invalid_credentials']);

    const login = await ctx.call('POST', '/v1/auth/login', { body: { email: 'anna@przyklad.pl', password: PASSWORD } });
    assert.equal(login.status, 200);
    assert.notEqual(login.json.token, reg.json.token);

    const me = await ctx.call('GET', '/v1/me', { token: login.json.token });
    assert.deepEqual(me.json.user, reg.json.user);

    const renamed = await ctx.call('PATCH', '/v1/me', { token: login.json.token, body: { name: 'Drukarnia Nowak' } });
    assert.equal(renamed.json.user.name, 'Drukarnia Nowak');
    assert.equal((await ctx.call('GET', '/v1/me', { token: reg.json.token })).json.user.name, 'Drukarnia Nowak');
    assert.equal((await ctx.call('PATCH', '/v1/me', { token: login.json.token, body: {} })).status, 400);

    assert.equal((await ctx.call('POST', '/v1/auth/logout', { token: login.json.token })).status, 204);
    assert.equal((await ctx.call('GET', '/v1/me', { token: login.json.token })).status, 401);
    assert.equal((await ctx.call('GET', '/v1/me', { token: reg.json.token })).status, 200, 'drugie urządzenie zostaje zalogowane');
    assert.equal((await ctx.call('GET', '/v1/me')).status, 401);
    assert.equal((await ctx.call('GET', '/v1/me', { token: 'ds_nieistniejacy' })).status, 401);
  });

  test('w bazie nie ma hasła ani klucza logowania wprost', async () => {
    const a = await ctx.account();
    const rows = ctx.db(ctx.paths.users, (db) => ({ user: db.prepare('SELECT * FROM users WHERE email = ?').get(a.email), sessions: db.prepare('SELECT * FROM sessions WHERE user_id = ?').all(a.user.id) }));
    assert.match(rows.user.password_hash, /^\$2y\$/);
    assert.ok(!JSON.stringify(rows).includes(PASSWORD));
    assert.ok(!JSON.stringify(rows).includes(a.token));
    assert.equal(rows.sessions[0].token_hash, sha256(a.token));
  });

  test('słabe hasła i błędne dane', async () => {
    const reg = (body) => {
      ctx.resetLimits();
      return ctx.call('POST', '/v1/auth/register', { body });
    };
    for (const password of ['krotkie', 'password123', 'slabe@przyklad.pl', 'slabe', 'x'.repeat(201)]) {
      const res = await reg({ email: 'slabe@przyklad.pl', password });
      assert.deepEqual([res.status, res.json.error.code], [400, 'weak_password'], password.slice(0, 20));
    }
    assert.equal((await reg({ email: 'slabe@przyklad.pl', password: 'ąęśćżźń' })).status, 400, '7 znaków to 14 bajtów – liczą się znaki');
    assert.equal((await reg({ email: 'polskie@przyklad.pl', password: 'ąęśćżźńó' })).status, 201, '8 polskich znaków wystarcza');
    for (const email of ['bez-malpy', 'a@b', 'a b@przyklad.pl', 'a@przyklad.pl,b@przyklad.pl', 'a@przyklad.pl\nBcc: x@y.pl', 'ż@przyklad.pl', 123, null]) {
      const res = await reg({ email, password: PASSWORD });
      assert.deepEqual([res.status, res.json.error.code], [400, 'invalid_email'], String(email));
    }
    assert.equal((await reg({ email: 'nazwa@przyklad.pl', password: PASSWORD, name: 'x'.repeat(81) })).status, 400);
    assert.equal((await reg({ email: 'nazwa@przyklad.pl', password: PASSWORD, name: 5 })).status, 400);
    ctx.resetLimits();
    assert.equal((await ctx.call('POST', '/v1/auth/register', { body: '{zepsuty', headers: { 'Content-Type': 'application/json' } })).status, 400);
    assert.equal((await ctx.call('POST', '/v1/auth/register', { body: '[1]', headers: { 'Content-Type': 'application/json' } })).status, 400);
    assert.equal((await ctx.call('POST', '/v1/auth/register', { body: 'email=a', headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })).status, 415);
    assert.equal((await reg({ email: 'duzo@przyklad.pl', password: PASSWORD, name: 'x'.repeat(20_000) })).status, 413);
    assert.equal((await ctx.call('GET', '/v1/nie-ma')).status, 404);
    assert.equal((await ctx.call('GET', '/cokolwiek')).status, 404);
    assert.equal((await ctx.call('DELETE', '/v1/me')).status, 404);
  });

  test('długie hasło jest sprawdzane w całości (nie tylko pierwsze 72 znaki)', async () => {
    const long = `${'a'.repeat(100)}-koniec-1`;
    const reg = await ctx.call('POST', '/v1/auth/register', { body: { email: 'dlugie@przyklad.pl', password: long } });
    assert.equal(reg.status, 201);
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: 'dlugie@przyklad.pl', password: `${'a'.repeat(100)}-koniec-2` } })).status, 401);
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: 'dlugie@przyklad.pl', password: long } })).status, 200);
  });

  test('zmiana hasła kończy sesje na pozostałych urządzeniach', async () => {
    const a = await ctx.account();
    const other = (await ctx.call('POST', '/v1/auth/login', { body: { email: a.email, password: PASSWORD } })).json.token;
    const wrong = await ctx.call('POST', '/v1/me/password', { token: a.token, body: { currentPassword: 'nie-to-haslo-1', newPassword: 'Nowe-Haslo-Testowe-2' } });
    assert.deepEqual([wrong.status, wrong.json.error.code], [403, 'wrong_password']);
    assert.equal((await ctx.call('POST', '/v1/me/password', { token: a.token, body: { currentPassword: PASSWORD, newPassword: 'krotkie' } })).status, 400);
    assert.equal((await ctx.call('POST', '/v1/me/password', { token: a.token, body: { currentPassword: PASSWORD, newPassword: 'Nowe-Haslo-Testowe-2' } })).status, 204);
    assert.equal((await ctx.call('GET', '/v1/me', { token: a.token })).status, 200);
    assert.equal((await ctx.call('GET', '/v1/me', { token: other })).status, 401);
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: a.email, password: PASSWORD } })).status, 401);
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: a.email, password: 'Nowe-Haslo-Testowe-2' } })).status, 200);
  });

  test('wylogowanie wszędzie', async () => {
    const a = await ctx.account();
    const other = (await ctx.call('POST', '/v1/auth/login', { body: { email: a.email, password: PASSWORD } })).json.token;
    assert.equal((await ctx.call('POST', '/v1/auth/logout-all', { token: a.token })).status, 204);
    assert.equal((await ctx.call('GET', '/v1/me', { token: a.token })).status, 401);
    assert.equal((await ctx.call('GET', '/v1/me', { token: other })).status, 401);
  });

  test('sesja wygasa po 60 dniach bez używania, a używana się przedłuża; najwyżej 20 sesji', async () => {
    const a = await ctx.account();
    const hash = sha256(a.token);
    const row = () => ctx.db(ctx.paths.users, (db) => db.prepare('SELECT * FROM sessions WHERE token_hash = ?').get(hash));
    assert.ok(Math.abs(row().expires_at - (Date.now() + 60 * DAY)) < 60_000);

    // Ostatnio używana dwie godziny temu → kolejne użycie przesuwa termin.
    ctx.db(ctx.paths.users, (db) => db.prepare('UPDATE sessions SET last_used_at = last_used_at - 7200000, expires_at = expires_at - 7200000 WHERE token_hash = ?').run(hash));
    assert.equal((await ctx.call('GET', '/v1/me', { token: a.token })).status, 200);
    assert.ok(Math.abs(row().expires_at - (Date.now() + 60 * DAY)) < 60_000);

    ctx.db(ctx.paths.users, (db) => db.prepare('UPDATE sessions SET expires_at = ? WHERE token_hash = ?').run(Date.now() - 1000, hash));
    assert.equal((await ctx.call('GET', '/v1/me', { token: a.token })).status, 401);
    assert.equal(row(), undefined, 'wygasła sesja znika z bazy');

    for (let i = 0; i < 9; i++) await ctx.call('POST', '/v1/auth/login', { body: { email: a.email, password: PASSWORD } });
    ctx.db(ctx.paths.users, (db) => {
      const insert = db.prepare('INSERT INTO sessions (token_hash, user_id, created_at, last_used_at, expires_at) VALUES (?, ?, ?, ?, ?)');
      for (let i = 0; i < 15; i++) insert.run(`stara-${i}`, a.user.id, 1000 + i, 1000 + i, Date.now() + DAY);
    });
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: a.email, password: PASSWORD } })).status, 200);
    const left = ctx.db(ctx.paths.users, (db) => db.prepare('SELECT token_hash FROM sessions WHERE user_id = ? ORDER BY last_used_at').all(a.user.id).map((r) => r.token_hash));
    assert.equal(left.length, 20);
    assert.deepEqual(left.filter((h) => h.startsWith('stara-')), ['stara-5', 'stara-6', 'stara-7', 'stara-8', 'stara-9', 'stara-10', 'stara-11', 'stara-12', 'stara-13', 'stara-14']);
  });

  test('usunięcie konta usuwa też jego dane z drugiego pliku', async () => {
    const a = await ctx.account();
    const b = await ctx.account();
    for (const acc of [a, b]) assert.equal((await ctx.call('PUT', '/v1/sync', { token: acc.token, body: { baseRev: 0, data: { historia: [acc.email] } } })).status, 200);
    const docs = () => ctx.db(ctx.paths.data, (db) => db.prepare('SELECT user_id FROM documents').all().map((r) => r.user_id));
    assert.ok(docs().includes(a.user.id) && docs().includes(b.user.id));

    assert.equal((await ctx.call('POST', '/v1/me/delete', { token: a.token, body: { password: 'nie-to-haslo-1' } })).status, 403);
    assert.equal((await ctx.call('POST', '/v1/me/delete', { token: a.token, body: { password: PASSWORD } })).status, 204);
    assert.ok(!docs().includes(a.user.id) && docs().includes(b.user.id));
    assert.equal((await ctx.call('GET', '/v1/me', { token: a.token })).status, 401);
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: a.email, password: PASSWORD } })).status, 401);
    assert.deepEqual((await ctx.call('POST', '/v1/auth/lookup', { body: { email: a.email } })).json, { exists: false });
    assert.equal(ctx.db(ctx.paths.users, (db) => db.prepare('SELECT COUNT(*) AS n FROM sessions WHERE user_id = ?').get(a.user.id).n), 0);
  });
});

describe('serwer na hosting: ustawienie nowego hasła z e-maila', { skip }, () => {
  let ctx;
  before(async () => {
    ctx = await start();
  });
  after(() => ctx.stop());

  test('link z e-maila działa raz, kończy wszystkie sesje, a błąd w haśle go nie zużywa', async () => {
    const a = await ctx.account();
    const before = ctx.mails().length;
    const res = await ctx.call('POST', '/v1/auth/forgot', { body: { email: a.email.toUpperCase() } });
    assert.deepEqual([res.status, res.json], [202, { ok: true }]);
    const mail = await ctx.eventually(() => ctx.mails()[before], 'e-mail z linkiem');
    assert.equal(mail.to, a.email);
    assert.equal(mail.subject, 'DrukStudio – ustaw nowe hasło');
    const link = /https:\/\/\S+/.exec(mail.text)[0];
    assert.match(link, /^https:\/\/sokol798\.github\.io\/kalkulator-poligraficzny\/nowe-haslo#kod=[\w-]{43}$/);
    assert.ok(mail.html.includes(link) && mail.text.includes('60 minut'));
    const token = link.split('#kod=')[1];
    assert.ok(!ctx.db(ctx.paths.users, (db) => JSON.stringify(db.prepare('SELECT * FROM reset_tokens').all())).includes(token), 'w bazie jest tylko skrót kodu');

    const weak = await ctx.call('POST', '/v1/auth/reset', { body: { token, password: 'krotkie' } });
    assert.deepEqual([weak.status, weak.json.error.code], [400, 'weak_password']);
    assert.equal((await ctx.call('POST', '/v1/auth/reset', { body: { token, password: 'Haslo-Z-Linku-Testowe-3' } })).status, 204);
    const used = await ctx.call('POST', '/v1/auth/reset', { body: { token, password: 'Haslo-Z-Linku-Testowe-4' } });
    assert.deepEqual([used.status, used.json.error.code], [400, 'invalid_token']);

    assert.equal((await ctx.call('GET', '/v1/me', { token: a.token })).status, 401, 'stare sesje są zakończone');
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: a.email, password: PASSWORD } })).status, 401);
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: a.email, password: 'Haslo-Z-Linku-Testowe-3' } })).status, 200);
  });

  test('nieznany adres: ta sama odpowiedź, bez e-maila; wygasły i zmyślony kod nie działają', async () => {
    const before = ctx.mails().length;
    const res = await ctx.call('POST', '/v1/auth/forgot', { body: { email: 'nikt@przyklad.pl' } });
    assert.deepEqual([res.status, res.json], [202, { ok: true }]);

    const a = await ctx.account();
    await ctx.call('POST', '/v1/auth/forgot', { body: { email: a.email } });
    const mail = await ctx.eventually(() => ctx.mails()[before], 'e-mail z linkiem');
    assert.equal(mail.to, a.email, 'jedyna nowa wiadomość jest do istniejącego konta');
    const token = mail.text.split('#kod=')[1].split(/\s/)[0];
    ctx.db(ctx.paths.users, (db) => db.prepare('UPDATE reset_tokens SET expires_at = ?').run(Date.now() - 1000));
    assert.equal((await ctx.call('POST', '/v1/auth/reset', { body: { token, password: 'Haslo-Z-Linku-Testowe-3' } })).json.error.code, 'invalid_token');
    assert.equal((await ctx.call('POST', '/v1/auth/reset', { body: { token: 'x'.repeat(43), password: 'Haslo-Z-Linku-Testowe-3' } })).json.error.code, 'invalid_token');
    assert.equal((await ctx.call('POST', '/v1/auth/reset', { body: { token: 'krotki', password: 'Haslo-Z-Linku-Testowe-3' } })).json.error.code, 'invalid_token');
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: a.email, password: PASSWORD } })).status, 200);
  });

  test('najwyżej 3 prośby o link na godzinę dla jednego adresu', async () => {
    const a = await ctx.account();
    for (let i = 0; i < 3; i++) assert.equal((await ctx.call('POST', '/v1/auth/forgot', { body: { email: a.email } })).status, 202);
    const res = await ctx.call('POST', '/v1/auth/forgot', { body: { email: a.email } });
    assert.deepEqual([res.status, res.json.error.code], [429, 'rate_limited']);
    assert.ok(Number(res.headers.get('retry-after')) > 3000 && res.json.retryAfter === Number(res.headers.get('retry-after')));
  });

  test('bez nadawcy e-maili przypominanie hasła jest wyłączone', async () => {
    const off = await start({ mail: false });
    try {
      assert.equal((await off.call('GET', '/v1/health')).json.passwordReset, false);
      const res = await off.call('POST', '/v1/auth/forgot', { body: { email: 'a@przyklad.pl' } });
      assert.deepEqual([res.status, res.json.error.code], [503, 'reset_unavailable']);
    } finally {
      off.stop();
    }
  });
});

describe('serwer na hosting: synchronizacja', { skip }, () => {
  let ctx;
  before(async () => {
    ctx = await start();
  });
  after(() => ctx.stop());

  test('zapis z kontrolą wersji i odczyt', async () => {
    const a = await ctx.account();
    assert.deepEqual((await ctx.call('GET', '/v1/sync', { token: a.token })).json, { rev: 0, updatedAt: null, data: null });

    // Dane wracają dokładnie takie, jakie przyszły: puste obiekty i tablice, liczby, polskie znaki, ukośniki.
    const data = { ustawienia: {}, formaty: [], historia: [{ id: 'h1', nazwa: 'Ulotka „A5” – żółć', cena: 12.5, ilosc: 1000, duza: 1765432198765, ulamek: 0.1, zero: 0, minus: -3, link: 'https://x.pl/a?b=1&c=2', pusty: null, tak: true, '': 'pusty klucz', 123: 'liczbowy klucz' }] };
    const put = await ctx.call('PUT', '/v1/sync', { token: a.token, body: { baseRev: 0, data } });
    assert.equal(put.status, 200);
    assert.equal(put.json.rev, 1);
    const get = await ctx.call('GET', '/v1/sync', { token: a.token });
    assert.deepEqual(get.json, { rev: 1, updatedAt: put.json.updatedAt, data });

    assert.deepEqual((await ctx.call('GET', '/v1/sync?since=1', { token: a.token })).json, { rev: 1, updatedAt: put.json.updatedAt, unchanged: true });
    assert.deepEqual((await ctx.call('GET', '/v1/sync?since=0', { token: a.token })).json.data, data);

    const stale = await ctx.call('PUT', '/v1/sync', { token: a.token, body: { baseRev: 0, data: { inne: 1 } } });
    assert.equal(stale.status, 409);
    assert.deepEqual(stale.json, { error: { code: 'conflict', message: 'Dane na koncie zmieniły się na innym urządzeniu.' }, rev: 1, updatedAt: put.json.updatedAt, data });

    const next = await ctx.call('PUT', '/v1/sync', { token: a.token, body: { baseRev: 1, data: { historia: [] } } });
    assert.deepEqual([next.status, next.json.rev], [200, 2]);
    assert.deepEqual((await ctx.call('GET', '/v1/sync', { token: a.token })).json.data, { historia: [] });
  });

  test('konta nie widzą nawzajem swoich danych; błędne żądania', async () => {
    const a = await ctx.account();
    const b = await ctx.account();
    await ctx.call('PUT', '/v1/sync', { token: a.token, body: { baseRev: 0, data: { czyje: 'a' } } });
    assert.deepEqual((await ctx.call('GET', '/v1/sync', { token: b.token })).json, { rev: 0, updatedAt: null, data: null });
    assert.equal((await ctx.call('GET', '/v1/sync')).status, 401);
    assert.equal((await ctx.call('PUT', '/v1/sync', { body: { baseRev: 0, data: {} } })).status, 401);
    for (const body of [{ baseRev: -1, data: {} }, { baseRev: 1.5, data: {} }, { baseRev: '0', data: {} }, { data: {} }, { baseRev: 0, data: [] }, { baseRev: 0, data: 'tekst' }, { baseRev: 0 }]) {
      assert.equal((await ctx.call('PUT', '/v1/sync', { token: b.token, body })).status, 400, JSON.stringify(body));
    }
    const conflictEmpty = await ctx.call('PUT', '/v1/sync', { token: b.token, body: { baseRev: 3, data: {} } });
    assert.deepEqual([conflictEmpty.status, conflictEmpty.json.rev, conflictEmpty.json.data], [409, 0, null]);
  });

  test('limit rozmiaru danych konta: 1 MB', async () => {
    const a = await ctx.account();
    const ok = await ctx.call('PUT', '/v1/sync', { token: a.token, body: { baseRev: 0, data: { tekst: 'x'.repeat(1_000_000) } } });
    assert.equal(ok.status, 200);
    const big = await ctx.call('PUT', '/v1/sync', { token: a.token, body: { baseRev: 1, data: { tekst: 'x'.repeat(1_048_576) } } });
    assert.deepEqual([big.status, big.json.error.code], [413, 'too_large']);
    const huge = await ctx.call('PUT', '/v1/sync', { token: a.token, body: { baseRev: 1, data: { tekst: 'x'.repeat(1_200_000) } } });
    assert.deepEqual([huge.status, huge.json.error.code], [413, 'too_large']);
    assert.equal((await ctx.call('GET', '/v1/sync?since=1', { token: a.token })).json.unchanged, true);
  });

  test('po zmianie hasła na innym urządzeniu stara sesja niczego nie zapisze', async () => {
    const a = await ctx.account();
    const other = (await ctx.call('POST', '/v1/auth/login', { body: { email: a.email, password: PASSWORD } })).json.token;
    await ctx.call('POST', '/v1/me/password', { token: other, body: { currentPassword: PASSWORD, newPassword: 'Nowe-Haslo-Testowe-2' } });
    assert.equal((await ctx.call('PUT', '/v1/sync', { token: a.token, body: { baseRev: 0, data: { a: 1 } } })).status, 401);
    assert.deepEqual((await ctx.call('GET', '/v1/sync', { token: other })).json.data, null);
  });
});

describe('serwer na hosting: dostęp z przeglądarki (CORS) i limity', { skip }, () => {
  let ctx;
  before(async () => {
    ctx = await start();
  });
  after(() => ctx.stop());

  test('tylko dozwolone strony', async () => {
    const ok = await ctx.call('GET', '/v1/health');
    assert.equal(ok.headers.get('access-control-allow-origin'), ORIGIN);
    assert.equal(ok.headers.get('access-control-expose-headers'), 'Retry-After');
    assert.match(ok.headers.get('vary') ?? '', /Origin/);

    const foreign = await ctx.call('GET', '/v1/health', { origin: 'https://obca-strona.pl' });
    assert.deepEqual([foreign.status, foreign.json.error.code], [403, 'origin_not_allowed']);
    assert.equal(foreign.headers.get('access-control-allow-origin'), null);
    assert.equal((await ctx.call('POST', '/v1/auth/login', { origin: 'https://obca-strona.pl', body: { email: 'a@przyklad.pl', password: PASSWORD } })).status, 403);

    const pre = await ctx.call('OPTIONS', '/v1/sync', { headers: { 'Access-Control-Request-Method': 'PUT', 'Access-Control-Request-Headers': 'authorization,content-type' } });
    assert.equal(pre.status, 204);
    assert.equal(pre.headers.get('access-control-allow-methods'), 'GET, POST, PUT, PATCH, OPTIONS');
    assert.equal(pre.headers.get('access-control-allow-headers'), 'Authorization, Content-Type');
    assert.equal((await ctx.call('OPTIONS', '/v1/sync', { origin: 'https://obca-strona.pl' })).status, 403);
  });

  test('zgadywanie hasła: 10 prób na konto z jednego adresu, potem przerwa', async () => {
    const a = await ctx.account();
    for (let i = 0; i < 10; i++) assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: a.email, password: `zle-haslo-${i}` } })).status, 401);
    const blocked = await ctx.call('POST', '/v1/auth/login', { body: { email: a.email, password: PASSWORD } });
    assert.deepEqual([blocked.status, blocked.json.error.code], [429, 'rate_limited']);
    const wait = Number(blocked.headers.get('retry-after'));
    assert.ok(wait > 800 && wait <= 900 && blocked.json.retryAfter === wait);
    // Inne konto z tego samego adresu loguje się normalnie.
    const b = await ctx.account();
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: b.email, password: PASSWORD } })).status, 200);

    // Liczniki są w pliku jako skróty – bez adresu IP i e-maila; wygasłe znikają przy kolejnym liczeniu.
    const rows = ctx.db(ctx.paths.limits, (db) => db.prepare('SELECT key, count, reset_at FROM limits').all());
    assert.ok(rows.length > 0 && rows.every((r) => /^[0-9a-f]{64}$/.test(r.key)));
    assert.ok(!JSON.stringify(rows).includes('127.0.0.1') && !JSON.stringify(rows).includes('przyklad'));
    ctx.db(ctx.paths.limits, (db) => db.prepare('UPDATE limits SET reset_at = ?').run(Date.now() - 1000));
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: a.email, password: PASSWORD } })).status, 200, 'po upływie czasu znów można się zalogować');
    const afterwards = ctx.db(ctx.paths.limits, (db) => db.prepare('SELECT reset_at FROM limits').all());
    assert.ok(afterwards.length > 0 && afterwards.every((r) => r.reset_at > Date.now()), 'wygasłe liczniki zostały usunięte');
  });

  test('zamknięta rejestracja', async () => {
    const closed = await start({ registration: false });
    try {
      assert.equal((await closed.call('GET', '/v1/health')).json.registration, false);
      const res = await closed.call('POST', '/v1/auth/register', { body: { email: 'a@przyklad.pl', password: PASSWORD } });
      assert.deepEqual([res.status, res.json.error.code], [403, 'registration_closed']);
    } finally {
      closed.stop();
    }
  });
});

describe('serwer na hosting: katalogi uzytkownicy, baza, kopia', { skip }, () => {
  let ctx;
  before(async () => {
    ctx = await start();
  });
  after(() => ctx.stop());

  const copies = () => fs.readdirSync(ctx.paths.backupDir).filter((n) => /^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}$/.test(n)).sort();

  test('dane leżą w katalogach obok „www”, zamkniętych dla przeglądarki', async () => {
    await ctx.account();
    assert.deepEqual(fs.readdirSync(ctx.root).sort(), ['baza', 'kopia', 'poczta-testowa', 'uzytkownicy', 'www']);
    assert.ok(fs.existsSync(ctx.paths.users) && fs.existsSync(ctx.paths.data) && fs.existsSync(ctx.paths.limits));
    for (const dir of ['baza', 'uzytkownicy', 'kopia']) assert.match(fs.readFileSync(path.join(ctx.root, dir, '.htaccess'), 'utf8'), /Require all denied/);
    assert.ok(!fs.readdirSync(path.join(ctx.root, 'www/api')).some((n) => n.endsWith('.db')), 'w katalogu strony nie ma plików bazy');
    const tables = (file) => ctx.db(file, (db) => db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all().map((r) => r.name));
    assert.deepEqual(tables(ctx.paths.users), ['reset_tokens', 'sessions', 'users']);
    assert.deepEqual(tables(ctx.paths.data), ['documents']);
  });

  test('pierwsza kopia robi się sama i zawiera oba pliki', async () => {
    const a = await ctx.account();
    await ctx.call('PUT', '/v1/sync', { token: a.token, body: { baseRev: 0, data: { historia: ['w kopii'] } } });
    // Kopia powstała przy pierwszym żądaniu; wymuszamy kolejną, żeby zawierała to konto.
    await ctx.eventually(() => copies().length >= 1, 'pierwsza kopia zapasowa');
    const first = copies();
    ctx.db(ctx.paths.limits, (db) => db.prepare("UPDATE meta SET value = '0' WHERE key = 'maintenance_at'").run());
    for (const name of first) fs.renameSync(path.join(ctx.paths.backupDir, name), path.join(ctx.paths.backupDir, name.replace(/^\d{4}/, '2026').replace(/-\d{2}-\d{2}_/, '-01-05_')));
    await ctx.call('GET', '/v1/health');
    const name = await ctx.eventually(() => copies().find((n) => !n.startsWith('2026-01-05')), 'kolejna kopia po dobie');
    const dir = path.join(ctx.paths.backupDir, name);
    await ctx.eventually(() => fs.existsSync(path.join(dir, 'dane.db')), 'drugi plik kopii');
    assert.deepEqual(fs.readdirSync(dir).sort(), ['dane.db', 'konta.db']);
    assert.ok(ctx.db(path.join(dir, 'konta.db'), (db) => db.prepare('SELECT email FROM users').all().map((r) => r.email)).includes(a.email));
    assert.equal(ctx.db(path.join(dir, 'dane.db'), (db) => db.prepare('SELECT data FROM documents WHERE user_id = ?').get(a.user.id).data), '{"historia":["w kopii"]}');
  });

  test('kopia najwyżej raz na dobę; starsze niż 30 dni znikają; porządki usuwają wygasłe sesje i dane bez konta', async () => {
    const a = await ctx.account();
    const stamp = (ms) => new Date(ms).toISOString().slice(0, 19).replace('T', '_').replaceAll(':', '-');
    for (const name of copies()) fs.rmSync(path.join(ctx.paths.backupDir, name), { recursive: true });
    const old = stamp(Date.now() - 31 * DAY);
    const recent = stamp(Date.now() - 2 * 60 * 60 * 1000);
    for (const name of [old, recent]) {
      fs.mkdirSync(path.join(ctx.paths.backupDir, name));
      fs.writeFileSync(path.join(ctx.paths.backupDir, name, 'konta.db'), 'x');
    }
    fs.writeFileSync(path.join(ctx.paths.backupDir, 'notatka.txt'), 'moje');
    ctx.db(ctx.paths.users, (db) => db.prepare('INSERT INTO sessions (token_hash, user_id, created_at, last_used_at, expires_at) VALUES (?, ?, 1, 1, 2)').run('wygasla', a.user.id));
    ctx.db(ctx.paths.data, (db) => db.prepare("INSERT INTO documents (user_id, rev, data, updated_at) VALUES ('nikt', 1, '{}', 1)").run());
    ctx.db(ctx.paths.limits, (db) => db.prepare("UPDATE meta SET value = '0' WHERE key = 'maintenance_at'").run());

    await ctx.call('GET', '/v1/health');
    await ctx.eventually(() => !fs.existsSync(path.join(ctx.paths.backupDir, old)), 'usunięcie kopii sprzed 31 dni');
    await ctx.eventually(() => ctx.db(ctx.paths.data, (db) => db.prepare("SELECT COUNT(*) AS n FROM documents WHERE user_id = 'nikt'").get().n) === 0, 'usunięcie danych bez konta');
    assert.equal(ctx.db(ctx.paths.users, (db) => db.prepare("SELECT COUNT(*) AS n FROM sessions WHERE token_hash = 'wygasla'").get().n), 0);
    assert.deepEqual(copies(), [recent], 'kopia sprzed dwóch godzin wystarcza – nowej nie ma');
    assert.equal(fs.readFileSync(path.join(ctx.paths.backupDir, 'notatka.txt'), 'utf8'), 'moje');

    // Porządki są raz na godzinę: kolejne żądania niczego nie ruszają.
    fs.rmSync(path.join(ctx.paths.backupDir, recent), { recursive: true });
    await ctx.call('GET', '/v1/health');
    await sleep(300);
    assert.deepEqual(copies(), []);
  });

  test('w dzienniku serwera nie ma błędów', () => {
    assert.ok(!ctx.log().includes('BŁĄD'), ctx.log().split('\n').filter((l) => l.includes('BŁĄD')).slice(0, 3).join('\n'));
  });
});

describe('serwer na hosting: kłopoty z instalacją są opisane po ludzku', { skip }, () => {
  test('brak prawa zapisu w katalogu z danymi', async (t) => {
    if (process.getuid?.() === 0) return t.skip('administrator może zapisywać wszędzie');
    const ctx = await start();
    try {
      fs.rmSync(path.join(ctx.root, 'kopia'), { recursive: true });
      fs.rmSync(path.join(ctx.root, 'baza'), { recursive: true });
      fs.mkdirSync(path.join(ctx.root, 'baza'), { mode: 0o500 });
      const res = await ctx.call('GET', '/v1/health');
      assert.equal(res.status, 500);
      assert.match(res.json.error.message, /katalogu „baza”/);
    } finally {
      fs.chmodSync(path.join(ctx.root, 'baza'), 0o700);
      ctx.stop();
    }
  });

  test('brakujące katalogi tworzą się same; błąd w config.php jest zgłaszany', async () => {
    const ctx = await start();
    try {
      for (const dir of ['baza', 'uzytkownicy', 'kopia']) fs.rmSync(path.join(ctx.root, dir), { recursive: true });
      assert.equal((await ctx.call('GET', '/v1/health')).status, 200);
      for (const dir of ['baza', 'uzytkownicy', 'kopia']) assert.ok(fs.existsSync(path.join(ctx.root, dir, '.htaccess')), dir);

      fs.writeFileSync(path.join(ctx.root, 'www/api/config.php'), "<?php\nreturn ['allowed_origins' => ['sokol798.github.io']];\n");
      const res = await ctx.call('GET', '/v1/health');
      assert.equal(res.status, 500);
      assert.match(res.json.error.message, /config\.php.*allowed_origins/);
    } finally {
      ctx.stop();
    }
  });
});
