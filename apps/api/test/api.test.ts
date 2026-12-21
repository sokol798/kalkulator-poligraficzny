/** Testy API na prawdziwym serwerze HTTP z bazą w pamięci. Uruchomienie: npm test -w @printcalc/api */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, request, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { after, before, describe, test } from 'node:test';
import { gzipSync } from 'node:zlib';

import { createApp, ipKey } from '../src/app.ts';
import { loadConfig } from '../src/config.ts';
import { dailyBackup, listBackups, pruneBackups, Store, storePaths } from '../src/db.ts';
import { GeoIp, refreshGeo } from '../src/geo.ts';
import type { Mailer, Message } from '../src/mail.ts';
import { hashPassword, verifyPassword } from '../src/passwords.ts';
import { RateLimiter } from '../src/rate-limit.ts';

const ORIGIN = 'https://drukstudio.site';
/** Szybkie parametry scrypt – tylko w testach. */
const FAST = { N: 1 << 10, r: 8, p: 1 };

interface Ctx {
  server: Server;
  base: string;
  store: Store;
  sent: Message[];
  /** fail = true: wysyłka e-maila kończy się błędem (np. skrzynka odrzuca logowanie). */
  mail: { fail: boolean };
  logs: string[];
  clock: { now: number };
  call: (method: string, path: string, opts?: { body?: unknown; token?: string; origin?: string | null; headers?: Record<string, string> }) => Promise<{ status: number; json: any; headers: Headers }>;
  close: () => Promise<void>;
}

async function start(env: Record<string, string> = {}, mail = true, extra: { geo?: GeoIp } = {}): Promise<Ctx> {
  // Potwierdzanie adresu kodem włączają tylko testy, które go dotyczą (VERIFY).
  const config = { ...loadConfig({ ALLOWED_ORIGINS: ORIGIN, DATA_DIR: '/tmp/unused', ...env }), emailVerification: env.EMAIL_VERIFICATION === 'on' };
  const store = new Store({ users: ':memory:', data: ':memory:' });
  const sent: Message[] = [];
  const logs: string[] = [];
  const mailState = { fail: false };
  const mailer: Mailer = {
    enabled: mail,
    send: async (m) => {
      if (mailState.fail) throw new Error('535 skrzynka odrzuciła logowanie');
      sent.push(m);
    },
  };
  const clock = { now: Date.UTC(2026, 11, 10, 12, 0, 0) };
  const server = createServer(createApp({ config, store, mailer, now: () => clock.now, passwordParams: FAST, log: (line) => void logs.push(line), geo: extra.geo }));
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const call: Ctx['call'] = async (method, path, opts = {}) => {
    const headers: Record<string, string> = { ...(opts.headers ?? {}) };
    if (opts.origin !== null) headers.Origin = opts.origin ?? ORIGIN;
    if (opts.token) headers.Authorization = `Bearer ${opts.token}`;
    if (opts.body !== undefined && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    const res = await fetch(base + path, { method, headers, body: opts.body === undefined ? undefined : typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body) });
    const text = await res.text();
    return { status: res.status, json: text ? JSON.parse(text) : null, headers: res.headers };
  };
  return {
    server,
    base,
    store,
    sent,
    mail: mailState,
    logs,
    clock,
    call,
    close: () =>
      new Promise<void>((resolve) => {
        server.closeAllConnections();
        server.close(() => {
          store.close();
          resolve();
        });
      }),
  };
}

/**
 * Żądanie wysyłane „na raty”: nagłówki i pół treści, potem `between()` (np. zmiana hasła gdzie indziej),
 * potem reszta. Tak wygląda powolny klient – albo ktoś, kto celowo czeka z dokończeniem żądania.
 */
function slowCall(ctx: Ctx, method: string, path: string, token: string, body: unknown, between: () => Promise<unknown>): Promise<number> {
  return new Promise((resolve, reject) => {
    const payload = Buffer.from(JSON.stringify(body));
    const url = new URL(ctx.base + path);
    const req = request(
      { host: url.hostname, port: url.port, path: url.pathname, method, headers: { Origin: ORIGIN, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'Content-Length': payload.length } },
      (res) => {
        res.resume();
        res.on('end', () => resolve(res.statusCode ?? 0));
      },
    );
    req.on('error', reject);
    const half = Math.floor(payload.length / 2);
    req.write(payload.subarray(0, half), () => {
      // Chwila, żeby serwer na pewno zaczął obsługę żądania, zanim zmienimy stan konta.
      setTimeout(() => void between().then(() => req.end(payload.subarray(half)), reject), 50);
    });
  });
}

/** Żądanie z dokładnie taką ścieżką, jaką podano (fetch poprawiłby błędny adres). */
function rawGet(ctx: Ctx, path: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = new URL(ctx.base);
    const req = request({ host: url.hostname, port: url.port, path, method: 'GET' }, (res) => {
      res.resume();
      res.on('end', () => resolve(res.statusCode ?? 0));
    });
    req.on('error', reject);
    req.end();
  });
}

const USER = { email: 'Anna.Nowak@Example.com', password: 'bardzo-dobre-haslo', name: '  Anna   Nowak ' };

describe('hasła', () => {
  test('skrót zawiera parametry i daje się zweryfikować', async () => {
    const hash = await hashPassword('zażółć gęślą jaźń', FAST);
    assert.match(hash, /^scrypt\$1024\$8\$1\$/);
    assert.equal(await verifyPassword('zażółć gęślą jaźń', hash), true);
    assert.equal(await verifyPassword('zazolc gesla jazn', hash), false);
    assert.equal(await verifyPassword('x', 'śmieci'), false);
  });

  test('ten sam tekst daje różne skróty (sól)', async () => {
    assert.notEqual(await hashPassword('to-samo-haslo', FAST), await hashPassword('to-samo-haslo', FAST));
  });
});

describe('konto', () => {
  let ctx: Ctx;
  before(async () => {
    ctx = await start();
  });
  after(() => ctx.close());

  test('health pokazuje dostępne funkcje', async () => {
    const res = await ctx.call('GET', '/v1/health');
    assert.equal(res.status, 200);
    assert.deepEqual({ ok: res.json.ok, registration: res.json.registration, passwordReset: res.json.passwordReset }, { ok: true, registration: true, passwordReset: true });
    assert.equal(res.headers.get('access-control-allow-origin'), ORIGIN);
    assert.equal(res.headers.get('cache-control'), 'no-store');
  });

  let token = '';

  test('rejestracja: normalizuje e-mail i nazwę, zwraca token', async () => {
    const res = await ctx.call('POST', '/v1/auth/register', { body: USER });
    assert.equal(res.status, 201);
    assert.equal(res.json.user.email, 'anna.nowak@example.com');
    assert.equal(res.json.user.name, 'Anna Nowak');
    assert.match(res.json.token, /^ds_[\w-]{43}$/);
    assert.equal(res.json.user.password_hash, undefined);
    token = res.json.token;
    // W bazie nie ma hasła ani tokenu w jawnej postaci.
    const row = ctx.store.userByEmail('anna.nowak@example.com')!;
    assert.match(row.password_hash, /^scrypt\$/);
    assert.equal(ctx.store.sessionByHash(token), undefined);
  });

  test('rejestracja: drugi raz ten sam adres → 409', async () => {
    const res = await ctx.call('POST', '/v1/auth/register', { body: { ...USER, email: 'ANNA.NOWAK@example.com' } });
    assert.equal(res.status, 409);
    assert.equal(res.json.error.code, 'email_taken');
  });

  test('rejestracja: walidacja e-maila i hasła', async () => {
    const bad = async (body: unknown, code: string) => {
      const res = await ctx.call('POST', '/v1/auth/register', { body });
      assert.equal(res.status, 400);
      assert.equal(res.json.error.code, code);
    };
    await bad({ email: 'to-nie-email', password: 'bardzo-dobre-haslo' }, 'invalid_email');
    await bad({ email: 'a@b.pl', password: '' }, 'weak_password');
    await bad({ email: 'a@b.pl' }, 'weak_password');
    await bad({ email: 'a@b.pl', password: 'x'.repeat(201) }, 'weak_password');
    await bad({ email: 'a@b.pl', password: 'bardzo-dobre-haslo', name: 'x'.repeat(81) }, 'bad_request');
  });

  test('hasło wybiera użytkownik: krótkie i popularne też są przyjmowane', async () => {
    const fresh = await start();
    try {
      for (const [email, password] of [['krotkie@b.pl', '1'], ['popularne@b.pl', 'Password123'], ['jan.kowalski@b.pl', 'jan.kowalski'], ['polskie@b.pl', 'ą']]) {
        const res = await fresh.call('POST', '/v1/auth/register', { body: { email, password } });
        assert.equal(res.status, 201, password);
        assert.equal((await fresh.call('POST', '/v1/auth/login', { body: { email, password } })).status, 200, password);
      }
    } finally {
      await fresh.close();
    }
  });

  test('rejestracja: „adresy”, które program pocztowy rozbiłby na kilku odbiorców, są odrzucane', async () => {
    const fresh = await start();
    try {
      for (const email of ['a,ofiara@example.com', 'x;ofiara@example.com', 'ktos<ofiara@example.com>', '"a b"@example.com', 'a@example.com\u001b[2K', 'a\u0000@example.com', 'a@b', 'józef@example.com', 'a@-example.com']) {
        const res = await fresh.call('POST', '/v1/auth/register', { body: { email, password: 'bardzo-dobre-haslo' } });
        assert.equal(res.status, 400, email);
        assert.equal(res.json.error.code, 'invalid_email', email);
      }
      assert.equal(fresh.store.stats().users, 0);
    } finally {
      await fresh.close();
    }
    // Zwykłe adresy – także z plusem i subdomeną – przechodzą.
    const other = await start();
    try {
      for (const email of ['jan.kowalski+druk@poczta.example.pl', 'biuro@drukarnia-przyklad.pl', 'A_B-c@x.io']) {
        assert.equal((await other.call('POST', '/v1/auth/register', { body: { email, password: 'bardzo-dobre-haslo' } })).status, 201, email);
      }
    } finally {
      await other.close();
    }
  });

  test('żądanie bez JSON-a albo z błędnym JSON-em jest odrzucane', async () => {
    const plain = await ctx.call('POST', '/v1/auth/login', { body: 'email=a', headers: { 'Content-Type': 'text/plain' } });
    assert.equal(plain.status, 415);
    const broken = await ctx.call('POST', '/v1/auth/login', { body: '{"email":' });
    assert.equal(broken.status, 400);
    const array = await ctx.call('POST', '/v1/auth/login', { body: '[]' });
    assert.equal(array.status, 400);
    const big = await ctx.call('POST', '/v1/auth/login', { body: { email: 'a@b.pl', password: 'x'.repeat(20_000) } });
    assert.equal(big.status, 413);
  });

  test('logowanie: dobre hasło, złe hasło, nieznane konto', async () => {
    const ok = await ctx.call('POST', '/v1/auth/login', { body: { email: ' anna.nowak@EXAMPLE.com ', password: USER.password } });
    assert.equal(ok.status, 200);
    assert.equal(ok.json.user.email, 'anna.nowak@example.com');
    assert.notEqual(ok.json.token, token);
    const wrong = await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: 'zle-haslo-123' } });
    const unknown = await ctx.call('POST', '/v1/auth/login', { body: { email: 'nikt@example.com', password: 'zle-haslo-123' } });
    // Ta sama odpowiedź – nie zdradzamy, czy konto istnieje.
    assert.equal(wrong.status, 401);
    assert.deepEqual(wrong.json, unknown.json);
    assert.equal(wrong.json.error.code, 'invalid_credentials');
  });

  test('profil: odczyt, zmiana nazwy, brak dostępu bez tokenu', async () => {
    assert.equal((await ctx.call('GET', '/v1/me')).status, 401);
    assert.equal((await ctx.call('GET', '/v1/me', { token: 'ds_nieprawdziwy' })).status, 401);
    const me = await ctx.call('GET', '/v1/me', { token });
    assert.equal(me.json.user.name, 'Anna Nowak');
    const renamed = await ctx.call('PATCH', '/v1/me', { token, body: { name: 'Drukarnia Nowak' } });
    assert.equal(renamed.json.user.name, 'Drukarnia Nowak');
    assert.equal((await ctx.call('GET', '/v1/me', { token })).json.user.name, 'Drukarnia Nowak');
    // Żądanie bez nazwy niczego nie kasuje.
    assert.equal((await ctx.call('PATCH', '/v1/me', { token, body: {} })).status, 400);
    assert.equal((await ctx.call('PATCH', '/v1/me', { token, body: { name: null } })).status, 400);
    assert.equal((await ctx.call('GET', '/v1/me', { token })).json.user.name, 'Drukarnia Nowak');
  });

  test('zmiana hasła: wymaga obecnego, wylogowuje inne urządzenia', async () => {
    const other = (await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: USER.password } })).json.token as string;
    const wrong = await ctx.call('POST', '/v1/me/password', { token, body: { currentPassword: 'nie-to-haslo', newPassword: 'nowe-lepsze-haslo' } });
    assert.equal(wrong.status, 403);
    assert.equal(wrong.json.error.code, 'wrong_password');
    const weak = await ctx.call('POST', '/v1/me/password', { token, body: { currentPassword: USER.password, newPassword: '' } });
    assert.equal(weak.status, 400);
    const ok = await ctx.call('POST', '/v1/me/password', { token, body: { currentPassword: USER.password, newPassword: 'nowe-lepsze-haslo' } });
    assert.equal(ok.status, 204);
    assert.equal((await ctx.call('GET', '/v1/me', { token })).status, 200);
    assert.equal((await ctx.call('GET', '/v1/me', { token: other })).status, 401);
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: USER.password } })).status, 401);
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: 'nowe-lepsze-haslo' } })).status, 200);
  });

  test('wylogowanie unieważnia token; „wszędzie” unieważnia wszystkie', async () => {
    const a = (await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: 'nowe-lepsze-haslo' } })).json.token as string;
    const b = (await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: 'nowe-lepsze-haslo' } })).json.token as string;
    assert.equal((await ctx.call('POST', '/v1/auth/logout', { token: a })).status, 204);
    assert.equal((await ctx.call('GET', '/v1/me', { token: a })).status, 401);
    assert.equal((await ctx.call('GET', '/v1/me', { token: b })).status, 200);
    assert.equal((await ctx.call('POST', '/v1/auth/logout-all', { token: b })).status, 204);
    assert.equal((await ctx.call('GET', '/v1/me', { token: b })).status, 401);
    assert.equal((await ctx.call('GET', '/v1/me', { token })).status, 401);
  });

  test('sesja wygasa po 60 dniach bez używania, a używana się przedłuża', async () => {
    const t = (await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: 'nowe-lepsze-haslo' } })).json.token as string;
    ctx.clock.now += 59 * 24 * 3600 * 1000;
    assert.equal((await ctx.call('GET', '/v1/me', { token: t })).status, 200);
    ctx.clock.now += 59 * 24 * 3600 * 1000;
    assert.equal((await ctx.call('GET', '/v1/me', { token: t })).status, 200);
    ctx.clock.now += 61 * 24 * 3600 * 1000;
    assert.equal((await ctx.call('GET', '/v1/me', { token: t })).status, 401);
  });

  test('usunięcie konta: wymaga hasła, usuwa dane, adres znów wolny', async () => {
    const t = (await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: 'nowe-lepsze-haslo' } })).json.token as string;
    await ctx.call('PUT', '/v1/sync', { token: t, body: { baseRev: 0, data: { v: 1 } } });
    assert.equal((await ctx.call('POST', '/v1/me/delete', { token: t, body: { password: 'zle' } })).status, 403);
    assert.equal((await ctx.call('POST', '/v1/me/delete', { token: t, body: { password: 'nowe-lepsze-haslo' } })).status, 204);
    assert.equal((await ctx.call('GET', '/v1/me', { token: t })).status, 401);
    assert.deepEqual(ctx.store.stats(), { users: 0, sessions: 0, documents: 0 });
    assert.equal((await ctx.call('POST', '/v1/auth/register', { body: USER })).status, 201);
  });
});

describe('zmiany konta w trakcie obsługi żądania', () => {
  let ctx: Ctx;
  before(async () => {
    ctx = await start();
  });
  after(() => ctx.close());

  const account = async (email: string) => (await ctx.call('POST', '/v1/auth/register', { body: { email, password: 'haslo-poczatkowe' } })).json.token as string;
  const resetTo = async (email: string, password: string) => {
    await ctx.call('POST', '/v1/auth/forgot', { body: { email } });
    const token = /nowe-haslo#kod=([\w-]+)/.exec(ctx.sent.at(-1)!.text)![1]!;
    assert.equal((await ctx.call('POST', '/v1/auth/reset', { body: { token, password } })).status, 204);
  };

  test('zmiana hasła rozpoczęta przed resetem nie nadpisuje nowego hasła', async () => {
    const stolen = await account('a@example.com');
    // Ktoś z przejętą sesją i starym hasłem zaczyna zmianę hasła; właściciel w tym czasie ustawia nowe linkiem z e-maila.
    const status = await slowCall(ctx, 'POST', '/v1/me/password', stolen, { currentPassword: 'haslo-poczatkowe', newPassword: 'haslo-napastnika' }, () => resetTo('a@example.com', 'haslo-wlasciciela'));
    assert.equal(status, 401);
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: 'a@example.com', password: 'haslo-wlasciciela' } })).status, 200);
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: 'a@example.com', password: 'haslo-napastnika' } })).status, 401);
  });

  test('usunięcie konta rozpoczęte przed zmianą hasła nie usuwa konta', async () => {
    const stolen = await account('b@example.com');
    const status = await slowCall(ctx, 'POST', '/v1/me/delete', stolen, { password: 'haslo-poczatkowe' }, () => resetTo('b@example.com', 'haslo-wlasciciela'));
    assert.equal(status, 401);
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: 'b@example.com', password: 'haslo-wlasciciela' } })).status, 200);
  });

  test('zapis danych i zmiana nazwy po „wyloguj wszędzie” są odrzucane', async () => {
    const first = await account('c@example.com');
    const second = (await ctx.call('POST', '/v1/auth/login', { body: { email: 'c@example.com', password: 'haslo-poczatkowe' } })).json.token as string;
    const logoutAll = () => ctx.call('POST', '/v1/auth/logout-all', { token: second });
    assert.equal(await slowCall(ctx, 'PUT', '/v1/sync', first, { baseRev: 0, data: { v: 1, uwaga: 'nie powinno się zapisać' } }, logoutAll), 401);
    const third = (await ctx.call('POST', '/v1/auth/login', { body: { email: 'c@example.com', password: 'haslo-poczatkowe' } })).json.token as string;
    assert.equal((await ctx.call('GET', '/v1/sync', { token: third })).json.rev, 0);
    const fourth = (await ctx.call('POST', '/v1/auth/login', { body: { email: 'c@example.com', password: 'haslo-poczatkowe' } })).json.token as string;
    assert.equal(await slowCall(ctx, 'PATCH', '/v1/me', third, { name: 'Zmieniona po wylogowaniu' }, () => ctx.call('POST', '/v1/auth/logout-all', { token: fourth })), 401);
  });

  test('klient, który rozłączył się w połowie żądania, nie zostawia błędu serwera w logu', async () => {
    const token = await account('d@example.com');
    const before = ctx.logs.length;
    await new Promise<void>((resolve) => {
      const url = new URL(ctx.base);
      const req = request({ host: url.hostname, port: url.port, path: '/v1/sync', method: 'PUT', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'Content-Length': 500 } });
      req.on('error', () => undefined);
      req.write('{"baseRev":0,', () => setTimeout(() => (req.destroy(), resolve()), 50));
    });
    await new Promise((resolve) => setTimeout(resolve, 100));
    const lines = ctx.logs.slice(before);
    assert.equal(lines.filter((l) => l.startsWith('BŁĄD')).length, 0, lines.join('\n'));
    assert.ok(lines.some((l) => l.includes('PUT /v1/sync 400')), lines.join('\n'));
  });
});

describe('ustawienie nowego hasła z e-maila', () => {
  let ctx: Ctx;
  before(async () => {
    ctx = await start({ APP_URL: 'https://drukstudio.site' });
    await ctx.call('POST', '/v1/auth/register', { body: USER });
  });
  after(() => ctx.close());

  const linkToken = (m: Message) => /nowe-haslo#kod=([\w-]+)/.exec(m.text)![1]!;

  test('nieznany adres: ta sama odpowiedź, bez e-maila', async () => {
    const res = await ctx.call('POST', '/v1/auth/forgot', { body: { email: 'nikt@example.com' } });
    assert.equal(res.status, 202);
    assert.equal(ctx.sent.length, 0);
  });

  test('znany adres: e-mail z jednorazowym linkiem do aplikacji', async () => {
    const res = await ctx.call('POST', '/v1/auth/forgot', { body: { email: USER.email } });
    assert.equal(res.status, 202);
    assert.equal(ctx.sent.length, 1);
    const mail = ctx.sent[0]!;
    assert.equal(mail.to, 'anna.nowak@example.com');
    assert.ok(mail.text.includes('https://drukstudio.site/nowe-haslo#kod='));
    assert.ok(mail.html.includes('Ustaw nowe hasło'));
  });

  test('puste hasło nie zużywa linku; dobry link działa raz i wylogowuje urządzenia', async () => {
    const old = (await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: USER.password } })).json.token as string;
    const token = linkToken(ctx.sent[0]!);
    const weak = await ctx.call('POST', '/v1/auth/reset', { body: { token, password: '' } });
    assert.equal(weak.status, 400);
    assert.equal(weak.json.error.code, 'weak_password');
    const ok = await ctx.call('POST', '/v1/auth/reset', { body: { token, password: 'calkiem-nowe-haslo' } });
    assert.equal(ok.status, 204);
    const again = await ctx.call('POST', '/v1/auth/reset', { body: { token, password: 'jeszcze-inne-haslo' } });
    assert.equal(again.status, 400);
    assert.equal(again.json.error.code, 'invalid_token');
    assert.equal((await ctx.call('GET', '/v1/me', { token: old })).status, 401);
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: 'calkiem-nowe-haslo' } })).status, 200);
  });

  test('kolejna prośba nie psuje wcześniejszego linku; użycie jednego unieważnia pozostałe', async () => {
    await ctx.call('POST', '/v1/auth/forgot', { body: { email: USER.email } });
    const first = linkToken(ctx.sent.at(-1)!);
    // Np. obca osoba prosi o link na ten sam adres – link właściciela musi dalej działać.
    await ctx.call('POST', '/v1/auth/forgot', { body: { email: USER.email } });
    const second = linkToken(ctx.sent.at(-1)!);
    assert.notEqual(first, second);
    assert.equal((await ctx.call('POST', '/v1/auth/reset', { body: { token: first, password: 'calkiem-nowe-haslo-2' } })).status, 204);
    assert.equal((await ctx.call('POST', '/v1/auth/reset', { body: { token: second, password: 'calkiem-nowe-haslo-3' } })).status, 400);
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: 'calkiem-nowe-haslo-2' } })).status, 200);
  });

  test('link wygasa po godzinie', async () => {
    ctx.clock.now += 2 * 3600 * 1000;
    await ctx.call('POST', '/v1/auth/forgot', { body: { email: USER.email } });
    const token = linkToken(ctx.sent.at(-1)!);
    ctx.clock.now += 61 * 60 * 1000;
    const res = await ctx.call('POST', '/v1/auth/reset', { body: { token, password: 'calkiem-nowe-haslo-4' } });
    assert.equal(res.status, 400);
    assert.equal(res.json.error.code, 'invalid_token');
  });

  test('za długie hasło jest odrzucane, ale nie zużywa linku', async () => {
    ctx.clock.now += 2 * 3600 * 1000;
    await ctx.call('POST', '/v1/auth/forgot', { body: { email: USER.email } });
    const token = linkToken(ctx.sent.at(-1)!);
    const weak = await ctx.call('POST', '/v1/auth/reset', { body: { token, password: 'x'.repeat(201) } });
    assert.equal(weak.status, 400);
    assert.equal(weak.json.error.code, 'weak_password');
    assert.equal((await ctx.call('POST', '/v1/auth/reset', { body: { token, password: 'calkiem-nowe-haslo-5' } })).status, 204);
  });

  test('zmiana hasła w profilu i „wyloguj wszędzie” unieważniają wysłane linki', async () => {
    ctx.clock.now += 2 * 3600 * 1000;
    const session = (await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: 'calkiem-nowe-haslo-5' } })).json.token as string;
    await ctx.call('POST', '/v1/auth/forgot', { body: { email: USER.email } });
    const beforeChange = linkToken(ctx.sent.at(-1)!);
    assert.equal((await ctx.call('POST', '/v1/me/password', { token: session, body: { currentPassword: 'calkiem-nowe-haslo-5', newPassword: 'calkiem-nowe-haslo-6' } })).status, 204);
    assert.equal((await ctx.call('POST', '/v1/auth/reset', { body: { token: beforeChange, password: 'haslo-z-starego-linku' } })).status, 400);
    await ctx.call('POST', '/v1/auth/forgot', { body: { email: USER.email } });
    const beforeLogout = linkToken(ctx.sent.at(-1)!);
    assert.equal((await ctx.call('POST', '/v1/auth/logout-all', { token: session })).status, 204);
    assert.equal((await ctx.call('POST', '/v1/auth/reset', { body: { token: beforeLogout, password: 'haslo-z-starego-linku' } })).status, 400);
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: 'calkiem-nowe-haslo-6' } })).status, 200);
  });

  test('limit próśb o link na adres', async () => {
    ctx.clock.now += 2 * 3600 * 1000;
    const statuses: number[] = [];
    for (let i = 0; i < 4; i++) statuses.push((await ctx.call('POST', '/v1/auth/forgot', { body: { email: USER.email } })).status);
    assert.deepEqual(statuses, [202, 202, 202, 429]);
  });

  test('bez SMTP reset z e-maila jest wyłączony', async () => {
    const noMail = await start({}, false);
    try {
      assert.equal((await noMail.call('GET', '/v1/health')).json.passwordReset, false);
      const res = await noMail.call('POST', '/v1/auth/forgot', { body: { email: USER.email } });
      assert.equal(res.status, 503);
      assert.equal(res.json.error.code, 'reset_unavailable');
    } finally {
      await noMail.close();
    }
  });
});

describe('nowe hasło z e-maila przy wyczerpanym limicie logowania', () => {
  let ctx: Ctx;
  before(async () => {
    ctx = await start({ APP_URL: 'https://drukstudio.site', TRUST_PROXY: '1' });
  });
  after(() => ctx.close());
  const linkToken = (m: Message) => /nowe-haslo#kod=([\w-]+)/.exec(m.text)![1]!;

  test('nowe hasło z prośbą o zalogowanie: od razu sesja – także gdy limit prób logowania jest wyczerpany', async () => {
    const email = 'odcieta@example.com';
    await ctx.call('POST', '/v1/auth/register', { body: { email, password: 'haslo-poczatkowe' } });
    // Obca osoba wyczerpuje limit 50 prób na konto z kilku adresów.
    for (let i = 0; i < 50; i++) await ctx.call('POST', '/v1/auth/login', { body: { email, password: 'zgaduje' }, headers: { 'X-Forwarded-For': `7.7.${i % 6}.1` } });
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email, password: 'haslo-poczatkowe' }, headers: { 'X-Forwarded-For': '8.8.8.1' } })).status, 429);
    await ctx.call('POST', '/v1/auth/forgot', { body: { email }, headers: { 'X-Forwarded-For': '8.8.8.1' } });
    const res = await ctx.call('POST', '/v1/auth/reset', { body: { token: linkToken(ctx.sent.at(-1)!), password: 'nowe-haslo-wlasciciela', signIn: true }, headers: { 'X-Forwarded-For': '8.8.8.1' } });
    assert.equal(res.status, 200);
    assert.equal(res.json.user.email, email);
    assert.equal((await ctx.call('GET', '/v1/me', { token: res.json.token as string })).status, 200);
  });
});

describe('synchronizacja', () => {
  let ctx: Ctx;
  let token = '';
  before(async () => {
    ctx = await start({ MAX_DOC_KB: '8' });
    token = (await ctx.call('POST', '/v1/auth/register', { body: USER })).json.token;
  });
  after(() => ctx.close());

  test('nowe konto nie ma danych', async () => {
    assert.equal((await ctx.call('GET', '/v1/sync')).status, 401);
    const res = await ctx.call('GET', '/v1/sync', { token });
    assert.deepEqual(res.json, { rev: 0, updatedAt: null, data: null });
  });

  test('zapis podnosi wersję; odczyt zwraca to samo', async () => {
    const put = await ctx.call('PUT', '/v1/sync', { token, body: { baseRev: 0, data: { v: 1, history: [{ id: 'h-1' }] } } });
    assert.equal(put.status, 200);
    assert.equal(put.json.rev, 1);
    const get = await ctx.call('GET', '/v1/sync', { token });
    assert.deepEqual(get.json.data, { v: 1, history: [{ id: 'h-1' }] });
    assert.equal(get.json.rev, 1);
    const same = await ctx.call('GET', '/v1/sync?since=1', { token });
    assert.deepEqual(same.json, { rev: 1, updatedAt: get.json.updatedAt, unchanged: true });
    const older = await ctx.call('GET', '/v1/sync?since=0', { token });
    assert.equal(older.json.rev, 1);
    assert.ok(older.json.data);
  });

  test('zapis ze starą wersją → 409 z aktualnymi danymi (drugie urządzenie)', async () => {
    const stale = await ctx.call('PUT', '/v1/sync', { token, body: { baseRev: 0, data: { v: 1, history: [] } } });
    assert.equal(stale.status, 409);
    assert.equal(stale.json.rev, 1);
    assert.deepEqual(stale.json.data, { v: 1, history: [{ id: 'h-1' }] });
    const ok = await ctx.call('PUT', '/v1/sync', { token, body: { baseRev: 1, data: { v: 1, history: [{ id: 'h-1' }, { id: 'h-2' }] } } });
    assert.equal(ok.json.rev, 2);
  });

  test('walidacja i limit rozmiaru', async () => {
    assert.equal((await ctx.call('PUT', '/v1/sync', { token, body: { baseRev: -1, data: {} } })).status, 400);
    assert.equal((await ctx.call('PUT', '/v1/sync', { token, body: { baseRev: 2, data: [] } })).status, 400);
    assert.equal((await ctx.call('PUT', '/v1/sync', { token, body: { baseRev: 2, data: { blob: 'x'.repeat(9000) } } })).status, 413);
    // Skrajnie zagnieżdżone dane to błąd żądania, a nie awaria serwera.
    const deep = `{"baseRev":2,"data":{"a":${'['.repeat(3000)}${']'.repeat(3000)}}}`;
    const nested = await ctx.call('PUT', '/v1/sync', { token, body: deep });
    assert.ok(nested.status === 400 || nested.status === 200, `status ${nested.status}`);
    assert.equal(ctx.logs.filter((l) => l.startsWith('BŁĄD')).length, 0);
  });

  test('dane jednego konta nie są widoczne dla drugiego', async () => {
    const other = (await ctx.call('POST', '/v1/auth/register', { body: { email: 'inny@example.com', password: 'bardzo-dobre-haslo' } })).json.token as string;
    assert.deepEqual((await ctx.call('GET', '/v1/sync', { token: other })).json, { rev: 0, updatedAt: null, data: null });
  });
});

describe('dostęp z przeglądarki (CORS) i limity', () => {
  let ctx: Ctx;
  before(async () => {
    ctx = await start({ TRUST_PROXY: '1' });
  });
  after(() => ctx.close());

  test('preflight z dozwolonej strony', async () => {
    const res = await ctx.call('OPTIONS', '/v1/sync', { headers: { 'Access-Control-Request-Method': 'PUT', 'Access-Control-Request-Headers': 'authorization,content-type' } });
    assert.equal(res.status, 204);
    assert.equal(res.headers.get('access-control-allow-origin'), ORIGIN);
    assert.match(res.headers.get('access-control-allow-headers') ?? '', /Authorization/);
    assert.match(res.headers.get('access-control-allow-methods') ?? '', /PUT/);
  });

  test('obca strona jest odrzucana', async () => {
    const pre = await ctx.call('OPTIONS', '/v1/auth/login', { origin: 'https://zla-strona.example' });
    assert.equal(pre.status, 403);
    assert.equal(pre.headers.get('access-control-allow-origin'), null);
    const post = await ctx.call('POST', '/v1/auth/login', { origin: 'https://zla-strona.example', body: { email: 'a@b.pl', password: 'bardzo-dobre-haslo' } });
    assert.equal(post.status, 403);
    assert.equal(post.json.error.code, 'origin_not_allowed');
  });

  test('bez nagłówka Origin (np. curl) API odpowiada', async () => {
    assert.equal((await ctx.call('GET', '/v1/health', { origin: null })).status, 200);
  });

  test('nieznany adres → 404', async () => {
    const res = await ctx.call('GET', '/v1/nic-tu-nie-ma');
    assert.equal(res.status, 404);
    assert.equal(res.json.error.code, 'not_found');
  });

  test('zgadywanie hasła: po 10 próbach z jednego adresu IP → 429; właściciel z innego adresu loguje się dalej', async () => {
    await ctx.call('POST', '/v1/auth/register', { body: USER, headers: { 'X-Forwarded-For': '10.0.0.1' } });
    const statuses: number[] = [];
    let last: Awaited<ReturnType<Ctx['call']>> | undefined;
    for (let i = 0; i < 11; i++) {
      // Pierwszy wpis nagłówka podaje klient (zmienia go co próbę) – liczy się ostatni, dopisany przez proxy.
      last = await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: `zle-haslo-${i}` }, headers: { 'X-Forwarded-For': `1.2.3.${i}, 10.0.1.1` } });
      statuses.push(last.status);
    }
    assert.deepEqual(statuses, [...Array<number>(10).fill(401), 429]);
    assert.equal(last!.json.error.code, 'rate_limited');
    assert.ok(Number(last!.headers.get('retry-after')) > 0);
    // Obca osoba nie zablokowała konta: z innego adresu dobre hasło działa od razu.
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: USER.password }, headers: { 'X-Forwarded-For': '10.0.9.9' } })).status, 200);
    // A po upływie okna – także z tamtego adresu.
    ctx.clock.now += 16 * 60 * 1000;
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: USER.password }, headers: { 'X-Forwarded-For': '10.0.1.1' } })).status, 200);
  });

  test('zgadywanie hasła z wielu adresów: limit 50 prób na konto na godzinę', async () => {
    ctx.clock.now += 2 * 3600 * 1000;
    const statuses: number[] = [];
    for (let i = 0; i < 51; i++) {
      const res = await ctx.call('POST', '/v1/auth/login', { body: { email: USER.email, password: `zle-haslo-${i}` }, headers: { 'X-Forwarded-For': `10.1.${Math.floor(i / 200)}.${i % 200}` } });
      statuses.push(res.status);
    }
    assert.deepEqual(statuses, [...Array<number>(50).fill(401), 429]);
    ctx.clock.now += 61 * 60 * 1000;
  });

  test('adres IPv6: cała podsieć /64 liczy się jak jeden adres', () => {
    assert.equal(ipKey('2001:db8:1:2:aaaa:bbbb:cccc:dddd'), '2001:db8:1:2::/64');
    assert.equal(ipKey('2001:0db8:0001:0002::1'), '2001:db8:1:2::/64');
    assert.equal(ipKey('2001:db8::1'), '2001:db8:0:0::/64');
    assert.equal(ipKey('::1'), '0:0:0:0::/64');
    assert.equal(ipKey('::ffff:192.168.1.7'), '192.168.1.7');
    assert.equal(ipKey('203.0.113.9'), '203.0.113.9');
  });

  test('licznik prób: przy zalewie znikają najstarsze wpisy, a nie wszystkie', () => {
    let t = 0;
    const limiter = new RateLimiter(() => t);
    for (let i = 0; i < 10; i++) limiter.hit('login:ofiara@example.com', 10, 3_600_000);
    for (let i = 0; i < 2_500; i++) {
      t += 1;
      limiter.hit(`all:10.0.${Math.floor(i / 250)}.${i % 250}`, 300, 3_600_000);
    }
    // Licznik zgadywania hasła nadal pamięta 10 prób.
    assert.ok(limiter.hit('login:ofiara@example.com', 10, 3_600_000) > 0);
  });

  test('licznik prób: zalew zapytań z wielu adresów nie zeruje limitu zgadywania hasła', () => {
    let t = 0;
    const limiter = new RateLimiter(() => t);
    // Chroniony licznik (tak serwer oznacza login:, pw:, code:, forgot:) – 50 prób wyczerpuje limit.
    for (let i = 0; i < 50; i++) limiter.hit('login:ofiara@example.com', 50, 3_600_000, true);
    assert.ok(limiter.hit('login:ofiara@example.com', 50, 3_600_000, true) > 0);
    // 120 000 zapytań z różnych adresów (więcej, niż serwer pamięta zwykłych liczników).
    for (let i = 0; i < 120_000; i++) {
      t += 1;
      limiter.hit(`lookup:10.${(i >> 16) & 255}.${(i >> 8) & 255}.${i & 255}`, 15, 900_000);
    }
    assert.ok(limiter.size <= 100_001);
    assert.ok(limiter.hit('login:ofiara@example.com', 50, 3_600_000, true) > 0, 'limit zgadywania hasła przetrwał zalew');
  });

  test('licznik prób: wygasłe wpisy (z adresem IP lub e-mailem w kluczu) znikają z pamięci', () => {
    let t = 0;
    const limiter = new RateLimiter(() => t);
    limiter.hit('login:ktos@example.com|203.0.113.9', 10, 900_000);
    limiter.hit('forgot:ktos@example.com', 3, 3_600_000);
    assert.equal(limiter.size, 2);
    t = 900_000;
    limiter.purge();
    assert.equal(limiter.size, 1);
    t = 3_600_000;
    limiter.purge();
    assert.equal(limiter.size, 0);
    // Po wygaśnięciu licznik zaczyna od zera.
    assert.equal(limiter.hit('forgot:ktos@example.com', 3, 3_600_000), 0);
  });

  test('licznik prób: w pamięci są tylko skróty kluczy, bez adresu IP i e-maila', () => {
    const limiter = new RateLimiter(() => 0);
    limiter.hit('login:ktos@example.com|203.0.113.9', 10, 900_000);
    const keys = [...(limiter as unknown as { buckets: Map<string, unknown> }).buckets.keys()];
    assert.equal(keys.length, 1);
    assert.ok(!/ktos|example|203\.0/.test(keys[0] ?? ''), keys[0]);
    // Sekret skrótu jest losowy dla każdego procesu – ten sam klucz w innym procesie ma inny skrót.
    const other = new RateLimiter(() => 0);
    other.hit('login:ktos@example.com|203.0.113.9', 10, 900_000);
    assert.notEqual(keys[0], [...(other as unknown as { buckets: Map<string, unknown> }).buckets.keys()][0]);
  });

  test('błędny adres żądania → 400 (i liczy się do limitu), bez błędu serwera', async () => {
    const before = ctx.logs.length;
    assert.equal(await rawGet(ctx, '//'), 400);
    assert.equal(await rawGet(ctx, '/v1/health%00'), 404);
    assert.equal(ctx.logs.slice(before).filter((l) => l.startsWith('BŁĄD')).length, 0);
  });

  test('log: kontrola stanu nie jest zapisywana, a odrzucone z powodu limitu są zliczane razem', async () => {
    const quiet = await start({ TRUST_PROXY: '1' });
    try {
      for (let i = 0; i < 5; i++) await quiet.call('GET', '/v1/health');
      assert.equal(quiet.logs.length, 0);
      for (let i = 0; i < 320; i++) await quiet.call('GET', '/v1/nic', { headers: { 'X-Forwarded-For': '10.3.0.1' } });
      assert.equal(quiet.logs.filter((l) => l.includes(' 404 ')).length, 300);
      assert.deepEqual(
        quiet.logs.filter((l) => l.includes('429')).map((l) => l.replace(/^\S+ /, '')),
        ['odrzucone z powodu limitu (429): 1'],
      );
      quiet.clock.now += 61_000;
      await quiet.call('GET', '/v1/nic', { headers: { 'X-Forwarded-For': '10.3.0.1' } });
      for (let i = 0; i < 301; i++) await quiet.call('GET', '/v1/nic', { headers: { 'X-Forwarded-For': '10.3.0.2' } });
      assert.equal(quiet.logs.filter((l) => l.includes('429')).at(-1)?.replace(/^\S+ /, ''), 'odrzucone z powodu limitu (429): 20');
    } finally {
      await quiet.close();
    }
  });

  test('rejestracja: limit na adres IP (ostatni wpis X-Forwarded-For)', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 11; i++) {
      const res = await ctx.call('POST', '/v1/auth/register', { body: { email: `u${i}@example.com`, password: 'bardzo-dobre-haslo' }, headers: { 'X-Forwarded-For': `9.9.9.${i}, 10.0.2.1` } });
      statuses.push(res.status);
    }
    assert.deepEqual(statuses, [...Array<number>(10).fill(201), 429]);
  });

  test('rejestrację można zamknąć', async () => {
    const closed = await start({ REGISTRATION: 'closed' });
    try {
      const res = await closed.call('POST', '/v1/auth/register', { body: USER });
      assert.equal(res.status, 403);
      assert.equal(res.json.error.code, 'registration_closed');
      assert.equal((await closed.call('GET', '/v1/health')).json.registration, false);
    } finally {
      await closed.close();
    }
  });
});

describe('pierwszy krok okna logowania: czy konto z tym adresem istnieje', () => {
  let ctx: Ctx;
  before(async () => {
    ctx = await start({ TRUST_PROXY: '1' });
  });
  after(() => ctx.close());

  const from = (ip: string) => ({ 'X-Forwarded-For': ip });

  test('nieznany adres → exists: false, po rejestracji → true (wielkość liter i spacje bez znaczenia)', async () => {
    const before = await ctx.call('POST', '/v1/auth/lookup', { body: { email: USER.email }, headers: from('1.1.1.1') });
    assert.equal(before.status, 200);
    assert.deepEqual(before.json, { exists: false });
    assert.equal(before.headers.get('cache-control'), 'no-store');
    assert.equal((await ctx.call('POST', '/v1/auth/register', { body: USER, headers: from('1.1.1.1') })).status, 201);
    const after = await ctx.call('POST', '/v1/auth/lookup', { body: { email: `  ${USER.email.toUpperCase()} ` }, headers: from('1.1.1.1') });
    assert.deepEqual(after.json, { exists: true });
  });

  test('odpowiedź nie zawiera nic poza informacją „jest / nie ma”', async () => {
    const res = await ctx.call('POST', '/v1/auth/lookup', { body: { email: USER.email }, headers: from('1.1.1.2') });
    assert.deepEqual(Object.keys(res.json), ['exists']);
  });

  test('błędny adres albo brak adresu → 400', async () => {
    for (const email of ['to-nie-adres', '', 'a@b', 42, null, 'a@example.com, b@example.com']) {
      const res = await ctx.call('POST', '/v1/auth/lookup', { body: { email }, headers: from('1.1.1.3') });
      assert.equal(res.status, 400, String(email));
      assert.equal(res.json.error.code, 'invalid_email');
    }
    assert.equal((await ctx.call('POST', '/v1/auth/lookup', { body: {}, headers: from('1.1.1.3') })).status, 400);
    assert.equal((await ctx.call('GET', '/v1/auth/lookup', { headers: from('1.1.1.3') })).status, 404);
  });

  test('limit: 15 pytań na 15 minut z jednego adresu IP; inny adres pyta dalej', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 16; i++) statuses.push((await ctx.call('POST', '/v1/auth/lookup', { body: { email: `kto${i}@example.com` }, headers: from('2.2.2.2') })).status);
    assert.deepEqual(statuses, [...Array<number>(15).fill(200), 429]);
    assert.equal((await ctx.call('POST', '/v1/auth/lookup', { body: { email: USER.email }, headers: from('2.2.2.3') })).status, 200);
    ctx.clock.now += 15 * 60_000 + 1;
    assert.equal((await ctx.call('POST', '/v1/auth/lookup', { body: { email: USER.email }, headers: from('2.2.2.2') })).status, 200);
  });

  test('działa także przy zamkniętej rejestracji (istniejące konta muszą się logować)', async () => {
    const closed = await start({ REGISTRATION: 'closed' });
    try {
      const res = await closed.call('POST', '/v1/auth/lookup', { body: { email: USER.email } });
      assert.equal(res.status, 200);
      assert.deepEqual(res.json, { exists: false });
    } finally {
      await closed.close();
    }
  });
});

describe('potwierdzanie adresu e-mail kodem (e-mail → kod → hasło)', () => {
  let ctx: Ctx;
  before(async () => {
    ctx = await start({ EMAIL_VERIFICATION: 'on', TRUST_PROXY: '1' });
  });
  after(() => ctx.close());

  const PASS = 'bardzo-dobre-haslo';
  const codeFrom = (m: Message) => /^\s{4}(\d{4})$/m.exec(m.text)![1]!;
  const wrong = (code: string) => (code === '0000' ? '0001' : '0000');
  const from = (ip: string) => ({ 'X-Forwarded-For': ip });
  /** Cała rejestracja: kod → bilet → konto. */
  const signUp = async (email: string, ip: string, password = PASS) => {
    assert.equal((await ctx.call('POST', '/v1/auth/register/start', { body: { email }, headers: from(ip) })).status, 202);
    const verify = await ctx.call('POST', '/v1/auth/register/verify', { body: { email, code: codeFrom(ctx.sent.at(-1)!) }, headers: from(ip) });
    assert.equal(verify.status, 200);
    return ctx.call('POST', '/v1/auth/register', { body: { email, password, name: 'Nowy', ticket: verify.json.ticket }, headers: from(ip) });
  };

  test('serwer mówi, że potwierdza adresy; bez wysyłki e-maili konto powstaje od razu', async () => {
    assert.equal((await ctx.call('GET', '/v1/health')).json.emailVerification, true);
    const off = await start({ EMAIL_VERIFICATION: 'on' }, false);
    try {
      assert.equal((await off.call('GET', '/v1/health')).json.emailVerification, false);
      const startRes = await off.call('POST', '/v1/auth/register/start', { body: { email: USER.email } });
      assert.deepEqual([startRes.status, startRes.json], [200, { verification: null }]);
      assert.equal((await off.call('POST', '/v1/auth/register', { body: USER })).status, 201);
    } finally {
      await off.close();
    }
  });

  test('kod przychodzi zaraz po podaniu adresu; konto powstaje dopiero z biletem', async () => {
    const email = 'nowy@example.com';
    const res = await ctx.call('POST', '/v1/auth/register/start', { body: { email: 'Nowy@Example.com' }, headers: from('2.2.1.1') });
    assert.equal(res.status, 202);
    assert.deepEqual(res.json, { verification: { sent: true, expiresInMinutes: 15, digits: 4 } });
    const mail = ctx.sent.at(-1)!;
    assert.equal(mail.to, email);
    const code = codeFrom(mail);
    assert.match(mail.subject, new RegExp(`kod potwierdzający: ${code}$`));
    assert.ok(mail.html.includes(code));
    assert.equal(ctx.store.userByEmail(email), undefined);

    // Bez biletu (np. stara wersja strony) – nie da się założyć konta.
    const noTicket = await ctx.call('POST', '/v1/auth/register', { body: { email, password: PASS }, headers: from('2.2.1.1') });
    assert.equal(noTicket.json.error.code, 'verification_required');

    const bad = await ctx.call('POST', '/v1/auth/register/verify', { body: { email, code: wrong(code) }, headers: from('2.2.1.1') });
    assert.equal(bad.status, 400);
    assert.equal(bad.json.error.code, 'wrong_code');
    assert.equal(bad.json.attemptsLeft, 4);

    const ok = await ctx.call('POST', '/v1/auth/register/verify', { body: { email, code: `${code.slice(0, 2)} ${code.slice(2)}` }, headers: from('2.2.1.1') });
    assert.equal(ok.status, 200);
    assert.equal(typeof ok.json.ticket, 'string');
    assert.equal(ctx.store.userByEmail(email), undefined);
    // Kod jest jednorazowy.
    assert.equal((await ctx.call('POST', '/v1/auth/register/verify', { body: { email, code }, headers: from('2.2.1.1') })).json.error.code, 'code_expired');

    // Bilet działa tylko dla swojego adresu.
    const other = await ctx.call('POST', '/v1/auth/register', { body: { email: 'inny@example.com', password: PASS, ticket: ok.json.ticket }, headers: from('2.2.1.1') });
    assert.equal(other.json.error.code, 'verification_required');
    // Puste hasło nie zużywa biletu.
    assert.equal((await ctx.call('POST', '/v1/auth/register', { body: { email, password: '', ticket: ok.json.ticket }, headers: from('2.2.1.1') })).json.error.code, 'weak_password');
    const created = await ctx.call('POST', '/v1/auth/register', { body: { email, password: PASS, name: 'Nowy', ticket: ok.json.ticket }, headers: from('2.2.1.1') });
    assert.equal(created.status, 201);
    assert.equal(created.json.user.name, 'Nowy');
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email, password: PASS }, headers: from('2.2.1.1') })).status, 200);
    // Bilet jest jednorazowy.
    assert.equal((await ctx.call('POST', '/v1/auth/register', { body: { email, password: PASS, ticket: ok.json.ticket }, headers: from('2.2.1.1') })).json.error.code, 'verification_required');
    assert.ok(!ctx.logs.some((l) => l.includes(code) || l.includes(email)));
  });

  test('zajęty adres: bez kodu', async () => {
    const before = ctx.sent.length;
    const res = await ctx.call('POST', '/v1/auth/register/start', { body: { email: 'nowy@example.com' }, headers: from('2.2.1.2') });
    assert.equal(res.status, 409);
    assert.equal(res.json.error.code, 'email_taken');
    assert.equal(ctx.sent.length, before);
  });

  test('po 5 błędnych próbach kod przestaje działać – nawet poprawny', async () => {
    const email = 'proby@example.com';
    await ctx.call('POST', '/v1/auth/register/start', { body: { email }, headers: from('2.2.2.1') });
    const code = codeFrom(ctx.sent.at(-1)!);
    for (let i = 4; i >= 1; i--) {
      const res = await ctx.call('POST', '/v1/auth/register/verify', { body: { email, code: wrong(code) }, headers: from('2.2.2.1') });
      assert.equal(res.json.attemptsLeft, i);
    }
    assert.equal((await ctx.call('POST', '/v1/auth/register/verify', { body: { email, code: wrong(code) }, headers: from('2.2.2.1') })).json.error.code, 'code_expired');
    assert.equal((await ctx.call('POST', '/v1/auth/register/verify', { body: { email, code }, headers: from('2.2.2.1') })).json.error.code, 'code_expired');
  });

  test('kod wygasa po 15 minutach, bilet po 30; nowy kod unieważnia poprzedni', async () => {
    const email = 'czas@example.com';
    await ctx.call('POST', '/v1/auth/register/start', { body: { email }, headers: from('2.2.2.2') });
    const first = codeFrom(ctx.sent.at(-1)!);
    ctx.clock.now += 15 * 60_000;
    assert.equal((await ctx.call('POST', '/v1/auth/register/verify', { body: { email, code: first }, headers: from('2.2.2.2') })).json.error.code, 'code_expired');

    await ctx.call('POST', '/v1/auth/register/start', { body: { email }, headers: from('2.2.2.2') });
    const second = codeFrom(ctx.sent.at(-1)!);
    await ctx.call('POST', '/v1/auth/register/start', { body: { email }, headers: from('2.2.2.2') });
    const third = codeFrom(ctx.sent.at(-1)!);
    if (second !== third) assert.equal((await ctx.call('POST', '/v1/auth/register/verify', { body: { email, code: second }, headers: from('2.2.2.2') })).json.error.code, 'wrong_code');
    const ok = await ctx.call('POST', '/v1/auth/register/verify', { body: { email, code: third }, headers: from('2.2.2.2') });
    ctx.clock.now += 30 * 60_000;
    assert.equal((await ctx.call('POST', '/v1/auth/register', { body: { email, password: PASS, ticket: ok.json.ticket }, headers: from('2.2.2.2') })).json.error.code, 'verification_required');
  });

  test('najwyżej 3 kody na godzinę na jeden adres', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 4; i++) statuses.push((await ctx.call('POST', '/v1/auth/register/start', { body: { email: 'limit@example.com' }, headers: from(`2.2.3.${i}`) })).status);
    assert.deepEqual(statuses, [202, 202, 202, 429]);
  });

  test('nieudana wysyłka: błąd i brak czekającego kodu', async () => {
    const email = 'awaria@example.com';
    ctx.mail.fail = true;
    try {
      const res = await ctx.call('POST', '/v1/auth/register/start', { body: { email }, headers: from('2.2.2.5') });
      assert.equal(res.status, 502);
      assert.equal(res.json.error.code, 'mail_failed');
    } finally {
      ctx.mail.fail = false;
    }
    assert.equal((await ctx.call('POST', '/v1/auth/register/verify', { body: { email, code: '0000' }, headers: from('2.2.2.5') })).json.error.code, 'code_expired');
  });

  test('konto założone w międzyczasie: bilet go nie nadpisuje', async () => {
    const email = 'wyscig@example.com';
    await ctx.call('POST', '/v1/auth/register/start', { body: { email }, headers: from('2.2.2.6') });
    const ok = await ctx.call('POST', '/v1/auth/register/verify', { body: { email, code: codeFrom(ctx.sent.at(-1)!) }, headers: from('2.2.2.6') });
    ctx.store.createUser({ id: 'x-wyscig', email, name: '', password_hash: 'x', created_at: 1, updated_at: 1 });
    const res = await ctx.call('POST', '/v1/auth/register', { body: { email, password: PASS, ticket: ok.json.ticket }, headers: from('2.2.2.6') });
    assert.equal(res.status, 409);
    assert.equal(ctx.store.userByEmail(email)?.id, 'x-wyscig');
  });

  test('pełna ścieżka działa też dla kolejnego konta', async () => {
    assert.equal((await signUp('drugi@example.com', '2.2.2.7')).status, 201);
  });
});

describe('panel administratora i zgłoszenia', () => {
  let ctx: Ctx;
  let geoDir: string;
  let admin: string;
  let anna: string;
  before(async () => {
    geoDir = mkdtempSync(path.join(tmpdir(), 'geo-'));
    const geoFile = path.join(geoDir, 'kraje.csv');
    writeFileSync(geoFile, ['0.0.0.0,0.255.255.255,ZZ', '5.0.0.0,5.255.255.255,PL', '7.0.0.0,7.255.255.255,DE', '2a01::,2a01:ffff:ffff:ffff:ffff:ffff:ffff:ffff,FR'].join('\n'));
    const geo = new GeoIp();
    await geo.load(geoFile);
    ctx = await start({ TRUST_PROXY: '1', APP_URL: 'https://drukstudio.site/' }, true, { geo });
    const reg = async (email: string, ip: string) => (await ctx.call('POST', '/v1/auth/register', { body: { email, password: 'bardzo-dobre-haslo' }, headers: { 'X-Forwarded-For': ip } })).json.token as string;
    admin = await reg('szef@example.com', '5.1.1.1');
    anna = await reg('anna@example.com', '7.1.1.1');
    await reg('pierre@example.com', '2a01:cb00::1');
    await reg('nikt@example.com', '127.0.0.1');
  });
  after(async () => {
    await ctx.close();
    rmSync(geoDir, { recursive: true, force: true });
  });

  test('kraj z adresu IP: zapisany sam kod kraju', () => {
    const country = (email: string) => ctx.store.userByEmail(email)?.country;
    assert.deepEqual(['szef', 'anna', 'pierre', 'nikt'].map((n) => country(`${n}@example.com`)), ['PL', 'DE', 'FR', '']);
  });

  test('panel tylko dla administratora', async () => {
    for (const path of ['/v1/admin/summary', '/v1/admin/users', '/v1/admin/reports']) {
      assert.equal((await ctx.call('GET', path)).status, 401, path);
      assert.equal((await ctx.call('GET', path, { token: admin })).status, 403, path);
    }
    assert.equal((await ctx.call('GET', '/v1/me', { token: admin })).json.user.admin, undefined);
    assert.ok(ctx.store.setAdmin('szef@example.com', true));
    assert.equal((await ctx.call('GET', '/v1/me', { token: admin })).json.user.admin, true);
    assert.equal((await ctx.call('GET', '/v1/admin/summary', { token: admin })).status, 200);
    assert.equal((await ctx.call('GET', '/v1/admin/users', { token: anna })).status, 403);
  });

  test('podsumowanie i lista kont', async () => {
    const summary = (await ctx.call('GET', '/v1/admin/summary', { token: admin })).json;
    assert.equal(summary.stats.users, 4);
    assert.equal(summary.stats.newWeek, 4);
    assert.equal(summary.stats.activeWeek, 4);
    assert.deepEqual(summary.stats.perDay, [{ day: '2026-12-10', users: 4 }]);
    assert.deepEqual(
      summary.countries.map((c: { country: string; users: number }) => `${c.country || '?'}:${c.users}`).sort(),
      ['?:1', 'DE:1', 'FR:1', 'PL:1'],
    );
    assert.equal(summary.server.geo.ready, true);
    assert.equal(summary.server.mail, true);
    const users = (await ctx.call('GET', '/v1/admin/users', { token: admin })).json.users;
    assert.equal(users.length, 4);
    const szef = users.find((u: { email: string }) => u.email === 'szef@example.com');
    assert.equal(szef.admin, true);
    assert.equal(szef.country, 'PL');
    assert.equal(szef.sessions, 1);
    assert.ok(!('password_hash' in szef) && !Object.values(szef).some((v) => typeof v === 'string' && v.startsWith('scrypt')));
  });

  test('akcje na koncie: link do hasła, wylogowanie, usunięcie z potwierdzeniem', async () => {
    const id = ctx.store.userByEmail('anna@example.com')!.id;
    const link = await ctx.call('POST', '/v1/admin/users/reset-link', { token: admin, body: { id } });
    assert.match(link.json.link, /^https:\/\/drukstudio\.site\/nowe-haslo#kod=[\w-]{20,}$/);
    const token = link.json.link.split('#kod=')[1];
    assert.equal((await ctx.call('POST', '/v1/auth/reset', { body: { token, password: 'nowe-haslo-anny' } })).status, 204);

    const again = (await ctx.call('POST', '/v1/auth/login', { body: { email: 'anna@example.com', password: 'nowe-haslo-anny' } })).json.token as string;
    assert.equal((await ctx.call('POST', '/v1/admin/users/logout', { token: admin, body: { id } })).status, 204);
    assert.equal((await ctx.call('GET', '/v1/me', { token: again })).status, 401);
    // Po wylogowaniu konto nie ma sesji, ale data ostatniej aktywności zostaje (panel nie pokaże „nigdy”).
    const afterLogout = (await ctx.call('GET', '/v1/admin/users', { token: admin })).json.users.find((u: { id: string }) => u.id === id);
    assert.equal(afterLogout.sessions, 0);
    assert.ok(afterLogout.lastUsedAt > 0);

    const noConfirm = await ctx.call('POST', '/v1/admin/users/delete', { token: admin, body: { id, confirm: 'inny@example.com' } });
    assert.equal(noConfirm.status, 400);
    const self = await ctx.call('POST', '/v1/admin/users/delete', { token: admin, body: { id: ctx.store.userByEmail('szef@example.com')!.id, confirm: 'szef@example.com' } });
    assert.equal(self.status, 400);
    assert.equal((await ctx.call('POST', '/v1/admin/users/delete', { token: admin, body: { id, confirm: 'Anna@Example.com' } })).status, 204);
    assert.equal(ctx.store.userByEmail('anna@example.com'), undefined);
    assert.equal((await ctx.call('POST', '/v1/admin/users/delete', { token: admin, body: { id, confirm: 'anna@example.com' } })).status, 404);
  });

  test('blokada konta: koniec sesji, logowanie z komunikatem dopiero po dobrym haśle, odblokowanie', async () => {
    const login = (password = 'bardzo-dobre-haslo') => ctx.call('POST', '/v1/auth/login', { body: { email: 'pierre@example.com', password }, headers: { 'X-Forwarded-For': '9.9.9.1' } });
    const token = (await login()).json.token as string;
    const id = ctx.store.userByEmail('pierre@example.com')!.id;
    const self = ctx.store.userByEmail('szef@example.com')!.id;
    assert.equal((await ctx.call('POST', '/v1/admin/users/block', { token, body: { id } })).status, 403);
    assert.equal((await ctx.call('POST', '/v1/admin/users/block', { token: admin, body: { id: self } })).status, 400);
    assert.equal((await ctx.call('POST', '/v1/admin/users/block', { token: admin, body: { id, reason: 'x'.repeat(201) } })).status, 400);
    assert.equal((await ctx.call('POST', '/v1/admin/users/block', { token: admin, body: { id, reason: 'Spam w zgłoszeniach' } })).status, 204);
    assert.equal((await ctx.call('GET', '/v1/me', { token })).status, 401);
    assert.equal((await login('zle-haslo')).status, 401);
    const blocked = await login();
    assert.equal(blocked.status, 403);
    assert.equal(blocked.json.error.code, 'account_blocked');
    assert.match(blocked.json.error.message, /zablokowane.*Spam w zgłoszeniach/);
    const listed = (await ctx.call('GET', '/v1/admin/users', { token: admin })).json.users.find((u: { id: string }) => u.id === id);
    assert.ok(listed.blockedAt > 0);
    assert.equal(listed.blockedReason, 'Spam w zgłoszeniach');
    assert.equal((await ctx.call('POST', '/v1/admin/users/unblock', { token: admin, body: { id } })).status, 204);
    assert.equal((await login()).status, 200);
    assert.equal(ctx.store.userById(id)!.blocked_reason, '');
  });

  test('zmiana adresu e-mail przez administratora wylogowuje dotychczasowe urządzenia', async () => {
    const reg = await ctx.call('POST', '/v1/auth/register', { body: { email: 'zmiana@example.com', password: 'bardzo-dobre-haslo' }, headers: { 'X-Forwarded-For': '9.9.8.1' } });
    const token = reg.json.token as string;
    const id = ctx.store.userByEmail('zmiana@example.com')!.id;
    assert.equal((await ctx.call('GET', '/v1/me', { token })).status, 200);
    assert.equal((await ctx.call('POST', '/v1/admin/users/update', { token: admin, body: { id, name: 'Tylko nazwa' } })).status, 200);
    assert.equal((await ctx.call('GET', '/v1/me', { token })).status, 200);
    assert.equal((await ctx.call('POST', '/v1/admin/users/update', { token: admin, body: { id, email: 'nowy-adres@example.com' } })).status, 200);
    assert.equal((await ctx.call('GET', '/v1/me', { token })).status, 401);
    ctx.store.deleteUser(id);
  });

  test('edycja konta: nazwa, adres e-mail, uprawnienia', async () => {
    const id = ctx.store.userByEmail('pierre@example.com')!.id;
    const self = ctx.store.userByEmail('szef@example.com')!.id;
    const update = (body: Record<string, unknown>) => ctx.call('POST', '/v1/admin/users/update', { token: admin, body: { id, ...body } });
    const res = await update({ name: '  Pierre   Dupont ', email: 'Pierre.Dupont@Example.com', admin: true });
    assert.equal(res.status, 200);
    assert.deepEqual(res.json.user, { id, email: 'pierre.dupont@example.com', name: 'Pierre Dupont', admin: true });
    assert.equal((await ctx.call('POST', '/v1/auth/login', { body: { email: 'pierre.dupont@example.com', password: 'bardzo-dobre-haslo' }, headers: { 'X-Forwarded-For': '9.9.9.2' } })).status, 200);
    assert.equal((await update({ email: 'szef@example.com' })).status, 409);
    assert.equal((await update({ email: 'zly adres' })).status, 400);
    assert.equal((await update({ admin: 'tak' })).status, 400);
    assert.equal((await update({ admin: false })).status, 200);
    assert.equal(ctx.store.userById(id)!.is_admin, 0);
    assert.equal((await ctx.call('POST', '/v1/admin/users/update', { token: admin, body: { id: self, admin: false } })).status, 400);
    const pierre = (await ctx.call('POST', '/v1/auth/login', { body: { email: 'pierre.dupont@example.com', password: 'bardzo-dobre-haslo' }, headers: { 'X-Forwarded-For': '9.9.9.3' } })).json.token as string;
    assert.equal((await ctx.call('POST', '/v1/admin/users/update', { token: pierre, body: { id, name: 'x' } })).status, 403);
  });

  test('zgłoszenia: formularz (z kontem i bez), lista, zamknięcie, usunięcie', async () => {
    const guest = await ctx.call('POST', '/v1/reports', { body: { kind: 'drukarnia', message: 'Drukarnia X ma nowy numer telefonu.', contact: 'Gosc@Example.com', page: '/drukarnie' }, headers: { 'X-Forwarded-For': '9.1.1.1' } });
    assert.equal(guest.status, 201);
    const member = await ctx.call('POST', '/v1/reports', { token: admin, body: { kind: 'zly-rodzaj', message: 'Kalkulator liczy\r\nźle grzbiet.\u0007', page: 'javascript:alert(1)' }, headers: { 'X-Forwarded-For': '9.1.1.2' } });
    assert.equal(member.status, 201);
    assert.equal((await ctx.call('POST', '/v1/reports', { body: { message: 'krótko' }, headers: { 'X-Forwarded-For': '9.1.1.3' } })).status, 400);
    assert.equal((await ctx.call('POST', '/v1/reports', { body: { message: 'x'.repeat(3001) }, headers: { 'X-Forwarded-For': '9.1.1.3' } })).status, 400);
    assert.equal((await ctx.call('POST', '/v1/reports', { body: { message: 'Poprawna treść zgłoszenia', contact: 'zly adres' }, headers: { 'X-Forwarded-For': '9.1.1.3' } })).status, 400);

    const open = (await ctx.call('GET', '/v1/admin/reports', { token: admin })).json;
    assert.equal(open.open, 2);
    const [second, first] = open.reports;
    assert.deepEqual([first.kind, first.contact, first.page, first.userEmail], ['drukarnia', 'gosc@example.com', '/drukarnie', null]);
    assert.deepEqual([second.kind, second.message, second.page, second.userEmail], ['inne', 'Kalkulator liczy\nźle grzbiet.', '', 'szef@example.com']);

    assert.equal((await ctx.call('POST', '/v1/admin/reports/status', { token: admin, body: { id: first.id, status: 'closed' } })).status, 204);
    const closed = (await ctx.call('GET', '/v1/admin/reports?status=closed', { token: admin })).json;
    assert.deepEqual([closed.open, closed.closed, closed.reports[0].id], [1, 1, first.id]);
    assert.equal((await ctx.call('GET', '/v1/admin/summary', { token: admin })).json.stats.openReports, 1);
    assert.equal((await ctx.call('POST', '/v1/admin/reports/delete', { token: admin, body: { id: second.id } })).status, 204);
    assert.equal((await ctx.call('POST', '/v1/admin/reports/delete', { token: admin, body: { id: second.id } })).status, 404);

    // Zamknięte zgłoszenia znikają po 90 dniach.
    ctx.store.cleanup(ctx.clock.now + 91 * 24 * 3600_000);
    assert.equal(ctx.store.countReports('closed'), 0);
  });

  test('limit zgłoszeń z jednego adresu', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) statuses.push((await ctx.call('POST', '/v1/reports', { body: { message: `Zgłoszenie numer ${i}` }, headers: { 'X-Forwarded-For': '9.9.9.9' } })).status);
    assert.deepEqual(statuses, [201, 201, 201, 201, 201, 429]);
  });
});

describe('baza krajów (adres IP → kraj)', () => {
  test('wyszukiwanie w zakresach IPv4 i IPv6 (także z nieposortowanego pliku)', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'geo-'));
    try {
      const file = path.join(dir, 'k.csv.gz');
      writeFileSync(file, gzipSync(['0.0.0.0,0.255.255.255,ZZ', '255.255.255.0,255.255.255.255,US', '1.0.0.0,1.0.0.255,AU', '2001:200::,2001:200:ffff:ffff:ffff:ffff:ffff:ffff,JP', '1.0.1.0,1.0.3.255,CN'].join('\n')));
      const geo = new GeoIp();
      assert.equal(geo.country('1.0.0.1'), '');
      await geo.load(file);
      assert.deepEqual(
        ['1.0.0.0', '1.0.0.255', '1.0.2.7', '1.0.4.0', '0.1.2.3', '255.255.255.255', '::ffff:1.0.1.1', '2001:200:10::1', '2001:201::1', 'nie-ip'].map((ip) => geo.country(ip)),
        ['AU', 'AU', 'CN', '', '', 'US', 'CN', 'JP', '', ''],
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('pobieranie: bieżący miesiąc, a gdy go nie ma – poprzedni; zła odpowiedź nie nadpisuje bazy', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'geo-'));
    try {
      const asked: string[] = [];
      const lines = ['5.0.0.0,5.255.255.255,PL'];
      for (let i = 10; i < 250; i++) for (let j = 0; j < 16; j++) lines.push(`${i}.${j * 16}.0.0,${i}.${j * 16 + 15}.255.255,${['DE', 'FR', 'CZ', 'SK'][(i + j) % 4]}`);
      const good = gzipSync(lines.join('\n'));
      const fetchImpl = (async (url: string) => {
        asked.push(String(url).slice(-14));
        return String(url).includes('2027-01') ? new Response('nie ma', { status: 404 }) : new Response(good);
      }) as typeof fetch;
      const logs: string[] = [];
      const geo = new GeoIp();
      await refreshGeo(geo, { dataDir: dir, log: (l) => logs.push(l), now: Date.UTC(2027, 0, 2), fetchImpl });
      assert.deepEqual(asked, ['2027-01.csv.gz', '2026-12.csv.gz']);
      assert.equal(geo.country('5.6.7.8'), 'PL');
      // Świeży plik – bez pobierania.
      await refreshGeo(geo, { dataDir: dir, log: (l) => logs.push(l), now: Date.UTC(2027, 0, 3), fetchImpl });
      assert.equal(asked.length, 2);
      // Po miesiącu – serwer zwraca stronę błędu zamiast pliku; stara baza zostaje.
      const bad = (async () => new Response('<html>błąd</html>'.repeat(200))) as unknown as typeof fetch;
      await refreshGeo(geo, { dataDir: dir, log: (l) => logs.push(l), now: Date.now() + 40 * 24 * 3600_000, fetchImpl: bad });
      assert.equal(geo.country('5.6.7.8'), 'PL');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('starsza baza danych', () => {
  test('przy starcie dostaje nowe kolumny, dane zostają', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'mig-'));
    try {
      const paths = storePaths(dir);
      const old = new DatabaseSync(paths.users);
      old.exec(`CREATE TABLE users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL DEFAULT '', password_hash TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);
                INSERT INTO users VALUES ('u1', 'stary@example.com', 'Stary', 'h', 1, 1);`);
      old.close();
      const store = new Store(paths);
      const user = store.userByEmail('stary@example.com')!;
      assert.deepEqual([user.name, user.is_admin, user.country], ['Stary', 0, '']);
      assert.ok(store.setAdmin('stary@example.com', true));
      store.close();
      // Drugie otwarcie niczego nie psuje.
      const again = new Store(paths);
      assert.equal(again.userByEmail('stary@example.com')!.is_admin, 1);
      again.close();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('konfiguracja', () => {
  test('wartości domyślne', () => {
    const c = loadConfig({});
    assert.deepEqual(c.allowedOrigins, ['https://drukstudio.site']);
    assert.equal(c.appUrl, 'https://drukstudio.site/');
    assert.equal(c.port, 8787);
    assert.equal(c.smtp, null);
    assert.equal(c.registrationOpen, true);
  });

  test('SMTP i kilka dozwolonych stron', () => {
    const c = loadConfig({ ALLOWED_ORIGINS: 'https://a.pl/, https://b.pl', SMTP_HOST: 'ssl0.ovh.net', SMTP_USER: 'konta@a.pl', SMTP_PASS: 'x', SMTP_PORT: '587' });
    assert.deepEqual(c.allowedOrigins, ['https://a.pl', 'https://b.pl']);
    assert.deepEqual(c.smtp, { host: 'ssl0.ovh.net', port: 587, secure: false, user: 'konta@a.pl', pass: 'x', from: 'DrukStudio <konta@a.pl>' });
  });

  test('błędne wartości są zgłaszane po polsku', () => {
    assert.throws(() => loadConfig({ ALLOWED_ORIGINS: 'drukstudio.site' }), /ALLOWED_ORIGINS/);
    assert.throws(() => loadConfig({ PORT: 'abc' }), /PORT/);
    assert.throws(() => loadConfig({ SMTP_HOST: 'smtp.x.pl' }), /MAIL_FROM/);
  });
});

describe('katalogi z danymi: uzytkownicy, baza, kopia', () => {
  const DAY = 24 * 60 * 60 * 1000;
  const T0 = Date.UTC(2026, 11, 11, 3, 30, 0);
  const user = (id: string, email: string) => ({ id, email, name: '', password_hash: 'x', created_at: T0, updated_at: T0 });
  let dir = '';

  before(() => {
    dir = mkdtempSync(path.join(tmpdir(), 'drukstudio-test-'));
  });
  after(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  test('konta i ich dane leżą w osobnych plikach, a kopia zawiera oba', () => {
    const data = path.join(dir, 'a');
    const paths = storePaths(data);
    assert.deepEqual(readdirSync(data).sort(), ['baza', 'kopia', 'uzytkownicy']);
    const store = new Store(paths);
    assert.ok(store.createUser(user('u1', 'anna@przyklad.pl')));
    assert.deepEqual(store.putDocument('u1', 0, '{"historia":[1]}', T0), { ok: true, rev: 1 });
    assert.ok(existsSync(path.join(data, 'uzytkownicy', 'konta.db')));
    assert.ok(existsSync(path.join(data, 'baza', 'dane.db')));

    const copy = store.backup(paths.backupDir, T0);
    assert.equal(copy, path.join(data, 'kopia', '2026-12-11_03-30-00'));
    assert.deepEqual(readdirSync(copy).sort(), ['dane.db', 'konta.db']);
    store.close();

    // Kopia otwiera się jak zwykła baza i ma te same dane; po ponownym starcie serwera dane też są na miejscu.
    for (const p of [{ users: path.join(copy, 'konta.db'), data: path.join(copy, 'dane.db') }, paths]) {
      const again = new Store(p);
      assert.equal(again.userByEmail('anna@przyklad.pl')?.id, 'u1');
      assert.equal(again.getDocument('u1')?.data, '{"historia":[1]}');
      again.close();
    }
  });

  test('usunięcie konta usuwa też jego dane z drugiego pliku; porządki usuwają dane bez konta', () => {
    const store = new Store({ users: ':memory:', data: ':memory:' });
    for (const id of ['u1', 'u2']) {
      store.createUser(user(id, `${id}@przyklad.pl`));
      store.putDocument(id, 0, '{}', T0);
    }
    assert.equal(store.deleteUser('u1'), true);
    assert.equal(store.getDocument('u1'), undefined);
    assert.equal(store.getDocument('u2')?.rev, 1);
    assert.equal(store.deleteUser('u1'), false);

    store.putDocument('nikt', 0, '{}', T0);
    store.cleanup(T0);
    assert.equal(store.getDocument('nikt'), undefined);
    assert.equal(store.getDocument('u2')?.rev, 1);
    assert.deepEqual(store.stats(), { users: 1, sessions: 0, documents: 1 });
    store.close();
  });

  test('porządki: pojedyncze dane bez konta znikają, masowych nie ruszamy (zniknięcie pliku kont)', () => {
    const paths = storePaths(path.join(dir, 'sieroty'));
    const store = new Store(paths);
    const docs = () => store.stats().documents;
    for (let i = 0; i < 20; i++) store.putDocument(`brak-konta-${i}`, 0, '{}', T0);
    assert.equal(docs(), 20);
    // 20 zapisów i żadnego konta: wygląda na utratę pliku kont – niczego nie kasujemy, zwracamy liczbę do ostrzeżenia.
    assert.equal(store.cleanup(T0), 20);
    assert.equal(docs(), 20);
    store.close();

    const paths2 = storePaths(path.join(dir, 'sierota'));
    const store2 = new Store(paths2);
    store2.putDocument('brak-konta', 0, '{}', T0);
    assert.equal(store2.cleanup(T0), 0);
    assert.equal(store2.stats().documents, 0);
    store2.close();
  });

  test('przerwana kopia (pusty katalog, katalog roboczy) nie liczy się jako kopia i nie blokuje nowej', () => {
    const paths = storePaths(path.join(dir, 'przerwana'));
    const store = new Store(paths);
    mkdirSync(path.join(paths.backupDir, '2026-12-11_03-29-58'), { recursive: true });
    mkdirSync(path.join(paths.backupDir, '2026-12-11_03-29-59.tmp'));
    assert.deepEqual(listBackups(paths.backupDir), []);
    assert.ok(dailyBackup(store, paths.backupDir, T0), 'nowa kopia powstaje mimo śladu po przerwanej');
    assert.deepEqual(listBackups(paths.backupDir).map((b) => b.name), ['2026-12-11_03-30-00']);
    assert.ok(!existsSync(path.join(paths.backupDir, '2026-12-11_03-29-59.tmp')), 'katalog roboczy posprzątany');
    store.close();
  });

  test('kopia powstaje raz na dobę, a starsze niż 30 dni znikają', () => {
    const paths = storePaths(path.join(dir, 'b'));
    const store = new Store(paths);
    const names = () => listBackups(paths.backupDir).map((b) => b.name);

    assert.ok(dailyBackup(store, paths.backupDir, T0));
    assert.equal(dailyBackup(store, paths.backupDir, T0 + DAY - 1000), null);
    assert.ok(dailyBackup(store, paths.backupDir, T0 + DAY));
    assert.deepEqual(names(), ['2026-12-11_03-30-00', '2026-12-12_03-30-00']);

    // Trzy najnowsze kopie zostają zawsze, nawet gdy są starsze niż 30 dni; obce pliki w katalogu są nietknięte.
    writeFileSync(path.join(paths.backupDir, 'notatka.txt'), 'x');
    mkdirSync(path.join(paths.backupDir, 'moje'));
    assert.ok(dailyBackup(store, paths.backupDir, T0 + 30 * DAY + 1000));
    assert.deepEqual(names(), ['2026-12-11_03-30-00', '2026-12-12_03-30-00', '2027-01-10_03-30-01']);
    // Czwarta kopia: najstarsza (ponad 30 dni) znika dopiero teraz, po udanym zrobieniu nowej.
    assert.ok(dailyBackup(store, paths.backupDir, T0 + 31 * DAY + 2000));
    assert.deepEqual(names(), ['2026-12-12_03-30-00', '2027-01-10_03-30-01', '2027-01-11_03-30-02']);
    assert.deepEqual(pruneBackups(paths.backupDir, T0 + 100 * DAY), []);
    assert.deepEqual(readdirSync(paths.backupDir).sort(), ['2026-12-12_03-30-00', '2027-01-10_03-30-01', '2027-01-11_03-30-02', 'moje', 'notatka.txt']);
    store.close();
  });
});
