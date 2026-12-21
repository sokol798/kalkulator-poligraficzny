/**
 * API kont DrukStudio (JSON po HTTPS). Logowanie tokenem w nagłówku Authorization (bez cookies),
 * bo aplikacja działa pod innym adresem niż serwer.
 *
 *   GET    /v1/health                 stan serwera i dostępne funkcje
 *   POST   /v1/auth/register/start    { email }                       → 202 { verification } – 4-cyfrowy kod na e-mail
 *                                     (gdy serwer potwierdza adresy; inaczej 200 { verification: null })
 *   POST   /v1/auth/register/verify   { email, code }                 → { ticket } – adres potwierdzony
 *   POST   /v1/auth/register          { email, password, name?, ticket? } → 201 { token, user }
 *   POST   /v1/auth/login             { email, password }             → { token, user }
 *   POST   /v1/auth/logout                                            → 204
 *   POST   /v1/auth/logout-all        wylogowanie na wszystkich urządzeniach → 204
 *   POST   /v1/auth/forgot            { email }                       → 202 (zawsze, gdy adres jest poprawny)
 *   POST   /v1/auth/reset             { token, password }             → 204
 *   GET    /v1/me                                                     → { user }
 *   PATCH  /v1/me                     { name }                        → { user }
 *   POST   /v1/me/password            { currentPassword, newPassword } → 204
 *   POST   /v1/me/delete              { password }                    → 204 (usuwa konto i dane)
 *   GET    /v1/sync[?since=rev]                                       → { rev, updatedAt, data } | { rev, unchanged: true }
 *   PUT    /v1/sync                   { baseRev, data }               → { rev, updatedAt } | 409 { rev, updatedAt, data }
 *   POST   /v1/reports                { kind, message, contact?, page? } → 201 – zgłoszenie z formularza (także bez konta)
 *
 * Panel administratora (konto z uprawnieniami – `cli.ts admin <e-mail>`):
 *   GET    /v1/admin/summary          liczby, kraje, stan serwera
 *   GET    /v1/admin/users            lista kont
 *   POST   /v1/admin/users/reset-link { id }                          → { link }
 *   POST   /v1/admin/users/logout     { id }                          → 204 (wylogowanie na wszystkich urządzeniach)
 *   POST   /v1/admin/users/delete     { id, confirm: e-mail konta }   → 204
 *   POST   /v1/admin/users/block      { id, reason? }                 → 204 (blokada: koniec sesji, logowanie niemożliwe)
 *   POST   /v1/admin/users/unblock    { id }                          → 204
 *   POST   /v1/admin/users/update     { id, name?, email?, admin? }   → { user }
 *   GET    /v1/admin/reports?status=open|closed                       → { reports }
 *   POST   /v1/admin/reports/status   { id, status }                  → 204
 *   POST   /v1/admin/reports/delete   { id }                          → 204
 */
import { createHash, randomBytes, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

import type { Config } from './config.ts';
import { listBackups, type Store, type UserRow } from './db.ts';
import { GEO_SOURCE, type GeoIp } from './geo.ts';
import { resetPasswordMessage, verificationCodeMessage, type Mailer } from './mail.ts';
import { DEFAULT_PARAMS, hashPassword, verifyPassword, type ScryptParams } from './passwords.ts';
import { RateLimiter } from './rate-limit.ts';

export const API_VERSION = '1.5.0';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
// Czas sesji, liczba sesji i ważność linku do hasła są podane w regulaminie i polityce prywatności
// (apps/app/src/features/legal/legal-texts.ts) oraz w serwerze na hosting (apps/hosting) – przy zmianie
// trzeba poprawić wszystkie miejsca.
/** Sesja wygasa po 60 dniach bez używania. */
const SESSION_TTL = 60 * DAY;
const SESSION_TOUCH = HOUR;
const MAX_SESSIONS = 20;
export const RESET_TTL_MINUTES = 60;
/** Kod potwierdzający adres e-mail przy rejestracji: 4 cyfry, ważny kwadrans, najwyżej 5 prób wpisania. */
export const CODE_TTL_MINUTES = 15;
export const CODE_ATTEMPTS = 5;
/** Po potwierdzeniu adresu tyle minut na ustawienie hasła i utworzenie konta. */
export const TICKET_TTL_MINUTES = 30;
/** Najwyżej tyle rozpoczętych rejestracji naraz czeka na kod (najstarsze ustępują miejsca nowym). */
const MAX_PENDING = 2000;
/** Rodzaje zgłoszeń z formularza w Serwisie. */
export const REPORT_KINDS = ['blad', 'drukarnia', 'pomysl', 'inne'] as const;
/** Gdy tyle zgłoszeń czeka nieprzeczytanych, formularz przestaje przyjmować nowe (ochrona dysku przed zalewem). */
const MAX_OPEN_REPORTS = 5000;
const SMALL_BODY = 16 * 1024;

export interface AppDeps {
  config: Config;
  store: Store;
  mailer: Mailer;
  now?: () => number;
  passwordParams?: ScryptParams;
  log?: (line: string) => void;
  /** Licznik prób. Serwer podaje własny, żeby co minutę usuwać z niego wygasłe wpisy. */
  limiter?: RateLimiter;
  /** Kraj z adresu IP (przy koncie zapisywany jest tylko kod kraju). */
  geo?: GeoIp;
  /** Katalog kopii zapasowych – panel administratora pokazuje ostatnią. */
  backupDir?: string;
}

/**
 * Rejestracja w toku – tylko w pamięci serwera (nie w bazie ani kopiach zapasowych). Najpierw kod wysłany na adres,
 * po jego wpisaniu „bilet”, z którym w ciągu pół godziny można ustawić hasło i utworzyć konto. Po ponownym
 * uruchomieniu serwera wystarczy poprosić o nowy kod.
 */
interface PendingCode {
  code: string;
  expiresAt: number;
  attemptsLeft: number;
}
interface Ticket {
  hash: string;
  expiresAt: number;
}

class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly extra: Record<string, unknown>;

  constructor(status: number, code: string, message: string, extra: Record<string, unknown> = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.extra = extra;
  }
}


const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

/** Do dziennika nie trafiają adresy e-mail – także te cytowane w błędach serwera pocztowego. */
export const redactEmails = (text: string) => text.replace(/[^\s<>"'(),;:]+@[^\s<>"'(),;:]+/g, '[adres]');

function publicUser(user: UserRow) {
  return { id: user.id, email: user.email, name: user.name, createdAt: user.created_at, ...(user.is_admin ? { admin: true } : {}) };
}

/**
 * Tylko zwykłe adresy (litery łacińskie, cyfry, typowe znaki). Bez przecinków, średników, nawiasów i znaków
 * sterujących – program pocztowy mógłby potraktować taki „adres” jako kilku odbiorców albo wysłać list komuś innemu.
 */
const EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z][a-z0-9-]*[a-z0-9]$/;

function parseEmail(value: unknown): string {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (email.length > 254 || !EMAIL.test(email)) throw new HttpError(400, 'invalid_email', 'Podaj poprawny adres e-mail.');
  return email;
}

/**
 * Klucz licznika prób dla adresu IP. Jeden klient IPv6 dostaje zwykle całą podsieć /64 –
 * liczymy ją jak jeden adres, inaczej zmienianie końcówki adresu omijałoby limity.
 */
export function ipKey(ip: string): string {
  const v4 = /^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(ip);
  if (v4?.[1]) return v4[1];
  if (!ip.includes(':')) return ip.slice(0, 64);
  const [head = '', tail = ''] = (ip.split('%')[0] ?? '').toLowerCase().split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups = ip.includes('::') ? [...left, ...new Array<string>(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right] : left;
  return `${groups
    .slice(0, 4)
    .map((g) => g.replace(/^0+(?=.)/, '').slice(0, 4))
    .join(':')}::/64`;
}

/** Hasło wybiera użytkownik – bez wymagań co do siły. Odrzucamy tylko puste i dłuższe niż 200 znaków (limit techniczny). */
function parsePassword(value: unknown): string {
  const password = typeof value === 'string' ? value : '';
  if (!password) throw new HttpError(400, 'weak_password', 'Wpisz hasło.');
  if ([...password].length > 200) throw new HttpError(400, 'weak_password', 'Hasło może mieć najwyżej 200 znaków.');
  return password;
}

function parseName(value: unknown): string {
  if (value == null) return '';
  if (typeof value !== 'string') throw new HttpError(400, 'bad_request', 'Nieprawidłowa nazwa.');
  // Bez znaków sterujących; nadmiarowe spacje sklejamy.
  const name = value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  if ([...name].length > 80) throw new HttpError(400, 'bad_request', 'Nazwa może mieć najwyżej 80 znaków.');
  return name;
}

export function createApp(deps: AppDeps): (req: IncomingMessage, res: ServerResponse) => void {
  const { config, store, mailer } = deps;
  const now = deps.now ?? Date.now;
  const params = deps.passwordParams ?? DEFAULT_PARAMS;
  const log = deps.log ?? ((line: string) => console.log(line));
  const limiter = deps.limiter ?? new RateLimiter(now);
  const origins = new Set(config.allowedOrigins);
  /** Nowe konto powstaje dopiero po wpisaniu kodu wysłanego na jego adres e-mail. */
  const verifyEmail = config.emailVerification && mailer.enabled;
  /** Żądania odrzucone z powodu limitu od ostatniego wpisu w logu. */
  let limited = 0;
  let limitedLoggedAt = -Infinity;

  // Skrót „na niby”: przy logowaniu na nieistniejące konto liczymy go tak samo długo jak prawdziwy,
  // żeby czas odpowiedzi nie zdradzał, czy konto istnieje.
  const pending = new Map<string, PendingCode>();
  const tickets = new Map<string, Ticket>();
  function prunePending(t: number): void {
    for (const map of [pending, tickets] as Array<Map<string, { expiresAt: number }>>) {
      for (const [email, p] of map) if (p.expiresAt <= t) map.delete(email);
      // Map pamięta kolejność dodawania – pierwsze wpisy są najstarsze.
      for (const email of map.keys()) {
        if (map.size < MAX_PENDING) break;
        map.delete(email);
      }
    }
  }

  // Porzucone rejestracje: adres i kod znikają z pamięci po czasie także wtedy, gdy nikt inny się nie rejestruje.
  setInterval(() => prunePending(now()), 60_000).unref();

  let dummyHash: Promise<string> | null = null;
  const emailTaken = () => new HttpError(409, 'email_taken', 'Konto z tym adresem e-mail już istnieje. Zaloguj się albo ustaw nowe hasło.');
  const getDummyHash = () => (dummyHash ??= hashPassword(randomBytes(18).toString('base64'), params));

  /** Adres IP klienta – tylko do liczników prób i ustalenia kraju; nigdzie go nie zapisujemy. */
  function clientAddress(req: IncomingMessage): string {
    if (config.trustProxy) {
      const header = req.headers['x-forwarded-for'];
      const list = (Array.isArray(header) ? header.join(',') : (header ?? ''))
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      // Ostatni wpis dopisało nasze proxy – wcześniejsze mógł podać klient.
      const last = list.at(-1);
      if (last) return last;
    }
    return req.socket.remoteAddress ?? 'unknown';
  }

  /** Zapisuje przy koncie kraj, z którego łączy się użytkownik (sam kod kraju, bez adresu IP). */
  function noteCountry(userId: string, req: IncomingMessage): void {
    const country = deps.geo?.country(clientAddress(req)) ?? '';
    if (country) store.setCountry(userId, country);
  }

  /** Liczniki, które pilnują haseł i kodów konkretnego konta – nie mogą zniknąć przy zalewie zapytań. */
  const PROTECTED_LIMIT = /^(login|pw|code|forgot):/;
  function limit(key: string, max: number, windowMs: number): void {
    const wait = limiter.hit(key, max, windowMs, PROTECTED_LIMIT.test(key));
    if (wait) throw new HttpError(429, 'rate_limited', 'Za dużo prób. Spróbuj ponownie za chwilę.', { retryAfter: wait });
  }

  async function readJson(req: IncomingMessage, maxBytes: number): Promise<Record<string, unknown>> {
    if (!/^application\/json\b/i.test(String(req.headers['content-type'] ?? ''))) {
      throw new HttpError(415, 'bad_request', 'Wymagany nagłówek Content-Type: application/json.');
    }
    const tooLarge = () => new HttpError(413, 'too_large', 'Za dużo danych w jednym żądaniu.');
    if (Number(req.headers['content-length'] ?? 0) > maxBytes) throw tooLarge();
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req as AsyncIterable<Buffer>) {
      size += chunk.length;
      if (size > maxBytes) throw tooLarge();
      chunks.push(chunk);
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      throw new HttpError(400, 'bad_request', 'Nieprawidłowy JSON.');
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new HttpError(400, 'bad_request', 'Oczekiwano obiektu JSON.');
    return parsed as Record<string, unknown>;
  }

  function startSession(userId: string): string {
    const token = `ds_${randomBytes(32).toString('base64url')}`;
    const t = now();
    store.createSession({ token_hash: sha256(token), user_id: userId, created_at: t, last_used_at: t, expires_at: t + SESSION_TTL }, MAX_SESSIONS);
    store.touchUser(userId, t);
    return token;
  }

  const unauthorized = () => new HttpError(401, 'unauthorized', 'Sesja wygasła. Zaloguj się ponownie.');

  function authenticate(req: IncomingMessage): { user: UserRow; tokenHash: string } {
    const match = /^Bearer\s+(\S+)$/i.exec(String(req.headers.authorization ?? ''));
    if (!match?.[1]) throw unauthorized();
    const tokenHash = sha256(match[1]);
    const session = store.sessionByHash(tokenHash);
    const t = now();
    if (!session) throw unauthorized();
    if (session.expires_at <= t) {
      store.deleteSession(tokenHash);
      throw unauthorized();
    }
    const user = store.userById(session.user_id);
    if (!user) throw unauthorized();
    // Zablokowane konto: sesje usuwa już blokada – to tylko zabezpieczenie na wypadek wyścigu.
    if (user.blocked_at) {
      store.deleteUserSessions(user.id);
      throw unauthorized();
    }
    if (t - session.last_used_at > SESSION_TOUCH) {
      store.touchSession(tokenHash, t, t + SESSION_TTL);
      store.touchUser(user.id, t);
      noteCountry(user.id, req);
    }
    return { user, tokenHash };
  }

  function requireAdmin(req: IncomingMessage): UserRow {
    const { user } = authenticate(req);
    if (!user.is_admin) throw new HttpError(403, 'forbidden', 'Ta część jest tylko dla administratora.');
    return user;
  }

  function userFromBody(body: Record<string, unknown>): UserRow {
    const user = typeof body.id === 'string' ? store.userById(body.id) : undefined;
    if (!user) throw new HttpError(404, 'not_found', 'Nie ma takiego konta.');
    return user;
  }

  /** Zalogowany użytkownik, jeśli żądanie ma ważną sesję – bez błędu, gdy jej nie ma (np. formularz zgłoszeń). */
  function optionalUser(req: IncomingMessage): UserRow | undefined {
    if (!req.headers.authorization) return undefined;
    try {
      return authenticate(req).user;
    } catch {
      return undefined;
    }
  }

  /**
   * Czytanie żądania i liczenie skrótu hasła trwają – w tym czasie ktoś mógł zmienić hasło albo wylogować
   * to urządzenie. Dlatego tuż przed zapisem (bez żadnego `await` po drodze) sprawdzamy jeszcze raz,
   * że sesja istnieje, a hasło konta jest tym samym, które widzieliśmy na początku.
   */
  function assertStillSignedIn(tokenHash: string, user: UserRow): void {
    const session = store.sessionByHash(tokenHash);
    const current = session && session.user_id === user.id && session.expires_at > now() ? store.userById(user.id) : undefined;
    if (!current || current.password_hash !== user.password_hash) throw unauthorized();
  }

  /** Sprawdza hasło konta; licznik chroni przed zgadywaniem hasła z przejętej sesji. */
  async function requirePassword(user: UserRow, value: unknown): Promise<void> {
    limit(`pw:${user.id}`, 10, 15 * MINUTE);
    if (typeof value !== 'string' || !(await verifyPassword(value, user.password_hash))) {
      throw new HttpError(403, 'wrong_password', 'Nieprawidłowe obecne hasło.');
    }
  }

  async function route(req: IncomingMessage, url: URL, ip: string): Promise<{ status: number; body?: unknown }> {
    switch (`${req.method} ${url.pathname}`) {
      case 'GET /':
      case 'GET /v1/health':
        return { status: 200, body: { ok: true, service: 'drukstudio-api', version: API_VERSION, registration: config.registrationOpen, passwordReset: mailer.enabled, emailVerification: verifyEmail, reports: true } };

      // Pierwszy krok rejestracji w oknie „Zaloguj się | Zarejestruj się”: czy adres ma już konto (okno przechodzi do logowania), czy formularz
      // nowego konta. To samo zdradza już rejestracja („konto istnieje”), więc pilnujemy tu tylko tempa pytań.
      case 'POST /v1/auth/lookup': {
        limit(`lookup:${ip}`, 15, 15 * MINUTE);
        limit(`lookup-day:${ip}`, 100, 24 * HOUR);
        const body = await readJson(req, SMALL_BODY);
        const email = parseEmail(body.email);
        return { status: 200, body: { exists: store.userByEmail(email) != null } };
      }

      // Rejestracja, krok 1 (gdy serwer potwierdza adresy): kod na podany adres – zaraz po wpisaniu e-maila.
      case 'POST /v1/auth/register/start': {
        if (!config.registrationOpen) throw new HttpError(403, 'registration_closed', 'Zakładanie nowych kont jest teraz wyłączone.');
        limit(`register-start:${ip}`, 10, HOUR);
        const body = await readJson(req, SMALL_BODY);
        const email = parseEmail(body.email);
        if (!verifyEmail) return { status: 200, body: { verification: null } };
        if (store.userByEmail(email)) throw emailTaken();
        // Najwyżej 3 kody na godzinę na jeden adres – ogranicza i zgadywanie kodu, i zasypywanie cudzej skrzynki.
        limit(`code:${email}`, 3, HOUR);
        const code = String(randomInt(0, 10_000)).padStart(4, '0');
        const t = now();
        prunePending(t);
        const entry: PendingCode = { code, expiresAt: t + CODE_TTL_MINUTES * MINUTE, attemptsLeft: CODE_ATTEMPTS };
        pending.set(email, entry);
        tickets.delete(email);
        try {
          await mailer.send(verificationCodeMessage(email, code, CODE_TTL_MINUTES));
        } catch (err) {
          if (pending.get(email) === entry) pending.delete(email);
          log(`BŁĄD wysyłki e-maila: ${redactEmails(err instanceof Error ? err.message : String(err))}`);
          throw new HttpError(502, 'mail_failed', 'Nie udało się wysłać kodu na ten adres. Sprawdź adres i spróbuj ponownie za chwilę.');
        }
        return { status: 202, body: { verification: { sent: true, expiresInMinutes: CODE_TTL_MINUTES, digits: 4 } } };
      }

      // Rejestracja, krok 2: kod z e-maila → bilet, z którym można utworzyć konto.
      case 'POST /v1/auth/register/verify': {
        limit(`confirm:${ip}`, 30, 15 * MINUTE);
        const body = await readJson(req, SMALL_BODY);
        const email = parseEmail(body.email);
        const code = typeof body.code === 'string' ? body.code.replace(/\s+/g, '') : '';
        const t = now();
        const entry = pending.get(email);
        if (!entry || entry.expiresAt <= t) {
          pending.delete(email);
          throw new HttpError(400, 'code_expired', 'Kod wygasł albo został już użyty. Poproś o nowy kod.');
        }
        // Próbę liczymy przed porównaniem; po ostatniej błędnej kod przestaje działać.
        entry.attemptsLeft -= 1;
        const ok = /^\d{4}$/.test(code) && timingSafeEqual(Buffer.from(code), Buffer.from(entry.code));
        if (!ok) {
          if (entry.attemptsLeft <= 0) {
            pending.delete(email);
            throw new HttpError(400, 'code_expired', 'Za dużo błędnych prób. Poproś o nowy kod.');
          }
          throw new HttpError(400, 'wrong_code', `Nieprawidłowy kod. Pozostało prób: ${entry.attemptsLeft}.`, { attemptsLeft: entry.attemptsLeft });
        }
        pending.delete(email);
        const ticket = randomBytes(24).toString('base64url');
        tickets.set(email, { hash: sha256(ticket), expiresAt: t + TICKET_TTL_MINUTES * MINUTE });
        return { status: 200, body: { ticket, expiresInMinutes: TICKET_TTL_MINUTES } };
      }

      // Rejestracja, krok 3: hasło (i nazwa). Gdy serwer potwierdza adresy – tylko z biletem z kroku 2.
      case 'POST /v1/auth/register': {
        if (!config.registrationOpen) throw new HttpError(403, 'registration_closed', 'Zakładanie nowych kont jest teraz wyłączone.');
        limit(`register:${ip}`, 10, HOUR);
        const body = await readJson(req, SMALL_BODY);
        const email = parseEmail(body.email);
        if (verifyEmail) {
          const ticket = tickets.get(email);
          const given = typeof body.ticket === 'string' ? body.ticket : '';
          if (!ticket || ticket.expiresAt <= now() || !given || sha256(given) !== ticket.hash) {
            throw new HttpError(400, 'verification_required', 'Najpierw potwierdź adres e-mail kodem z wiadomości.');
          }
        }
        const password = parsePassword(body.password);
        const name = parseName(body.name);
        if (store.userByEmail(email)) throw emailTaken();
        const t = now();
        const user: UserRow = { id: randomUUID(), email, name, password_hash: await hashPassword(password, params), created_at: t, updated_at: t };
        if (!store.createUser(user)) throw emailTaken();
        tickets.delete(email);
        noteCountry(user.id, req);
        return { status: 201, body: { token: startSession(user.id), user: publicUser(user) } };
      }

      case 'POST /v1/auth/login': {
        limit(`login-ip:${ip}`, 30, 15 * MINUTE);
        const body = await readJson(req, SMALL_BODY);
        const invalid = () => new HttpError(401, 'invalid_credentials', 'Nieprawidłowy e-mail lub hasło.');
        let email: string;
        try {
          email = parseEmail(body.email);
        } catch {
          throw invalid();
        }
        // Ścisły limit liczy próby z jednego adresu IP na jedno konto – obca osoba nie zablokuje logowania
        // właścicielowi. Luźniejszy limit na samo konto chroni przed zgadywaniem hasła z wielu adresów naraz.
        limit(`login:${email}|${ip}`, 10, 15 * MINUTE);
        limit(`login:${email}`, 50, HOUR);
        const password = typeof body.password === 'string' ? body.password : '';
        const user = store.userByEmail(email);
        const ok = await verifyPassword(password, user?.password_hash ?? (await getDummyHash()));
        if (!user || !ok) throw invalid();
        // Sprawdzanie hasła trwa – jeśli w tym czasie zostało zmienione, stare już nie loguje.
        if (store.userById(user.id)?.password_hash !== user.password_hash) throw invalid();
        // O blokadzie mówimy dopiero po poprawnym haśle – obca osoba nie dowie się, że konto jest zablokowane.
        if (user.blocked_at) {
          throw new HttpError(403, 'account_blocked', `To konto jest zablokowane${user.blocked_reason ? ` (powód: ${user.blocked_reason})` : ''}. Jeśli to pomyłka, napisz do nas przez „Kontakt i zgłoszenia”.`);
        }
        noteCountry(user.id, req);
        return { status: 200, body: { token: startSession(user.id), user: publicUser(user) } };
      }

      case 'POST /v1/auth/logout': {
        const { tokenHash } = authenticate(req);
        store.deleteSession(tokenHash);
        return { status: 204 };
      }

      case 'POST /v1/auth/logout-all': {
        const { user } = authenticate(req);
        store.deleteUserSessions(user.id);
        store.deleteUserResetTokens(user.id);
        return { status: 204 };
      }

      case 'POST /v1/auth/forgot': {
        if (!mailer.enabled) throw new HttpError(503, 'reset_unavailable', 'Wysyłka e-maili nie jest włączona. Napisz do nas – pomożemy ustawić nowe hasło.');
        limit(`forgot-ip:${ip}`, 10, HOUR);
        const body = await readJson(req, SMALL_BODY);
        const email = parseEmail(body.email);
        limit(`forgot:${email}`, 3, HOUR);
        const user = store.userByEmail(email);
        if (user && !user.blocked_at) {
          const token = randomBytes(32).toString('base64url');
          const t = now();
          store.createResetToken(sha256(token), user.id, t, t + RESET_TTL_MINUTES * MINUTE);
          // Wysyłka w tle – odpowiedź jest taka sama i równie szybka niezależnie od tego, czy konto istnieje.
          void mailer.send(resetPasswordMessage(user.email, resetLink(config.appUrl, token), RESET_TTL_MINUTES)).catch((err: unknown) => {
            log(`BŁĄD wysyłki e-maila: ${redactEmails(err instanceof Error ? err.message : String(err))}`);
          });
        }
        return { status: 202, body: { ok: true } };
      }

      case 'POST /v1/auth/reset': {
        limit(`reset-ip:${ip}`, 20, HOUR);
        const body = await readJson(req, SMALL_BODY);
        const token = typeof body.token === 'string' ? body.token : '';
        const invalid = () => new HttpError(400, 'invalid_token', 'Link do ustawienia hasła jest nieważny albo został już użyty. Poproś o nowy.');
        if (token.length < 20 || token.length > 200) throw invalid();
        const tokenHash = sha256(token);
        // Kod na razie tylko sprawdzamy – błąd w haśle nie może zużyć jednorazowego linku.
        const userId = store.resetTokenUser(tokenHash, now());
        const user = userId ? store.userById(userId) : undefined;
        if (!user) throw invalid();
        const password = parsePassword(body.password);
        const hash = await hashPassword(password, params);
        // Zużycie kodu, nowe hasło i wylogowanie – jednym ciągiem. Gdy dwa żądania przyszły naraz, wygrywa jedno.
        if (store.takeResetToken(tokenHash, now()) !== user.id) throw invalid();
        store.updateUserPassword(user.id, hash, now());
        store.deleteUserSessions(user.id);
        store.deleteUserResetTokens(user.id);
        // Na prośbę aplikacji (signIn) od razu logujemy: kto ma dostęp do skrzynki, odzyskuje konto także wtedy,
        // gdy obca osoba błędnymi hasłami wyczerpała limit prób logowania. Zablokowane konto – bez sesji.
        if (body.signIn === true && !user.blocked_at) {
          noteCountry(user.id, req);
          const fresh = store.userById(user.id) ?? user;
          return { status: 200, body: { token: startSession(user.id), user: publicUser(fresh) } };
        }
        return { status: 204 };
      }

      case 'GET /v1/me': {
        const { user } = authenticate(req);
        return { status: 200, body: { user: publicUser(user) } };
      }

      case 'PATCH /v1/me': {
        const { user, tokenHash } = authenticate(req);
        const body = await readJson(req, SMALL_BODY);
        if (typeof body.name !== 'string') throw new HttpError(400, 'bad_request', 'Podaj nazwę (może być pusta).');
        const name = parseName(body.name);
        assertStillSignedIn(tokenHash, user);
        store.updateUserName(user.id, name, now());
        return { status: 200, body: { user: publicUser({ ...user, name }) } };
      }

      case 'POST /v1/me/password': {
        const { user, tokenHash } = authenticate(req);
        const body = await readJson(req, SMALL_BODY);
        await requirePassword(user, body.currentPassword);
        const password = parsePassword(body.newPassword);
        const hash = await hashPassword(password, params);
        assertStillSignedIn(tokenHash, user);
        store.updateUserPassword(user.id, hash, now());
        // Inne urządzenia trzeba zalogować od nowa; bieżące zostaje. Stare linki z e-maili przestają działać.
        store.deleteUserSessions(user.id, tokenHash);
        store.deleteUserResetTokens(user.id);
        return { status: 204 };
      }

      case 'POST /v1/me/delete': {
        const { user, tokenHash } = authenticate(req);
        const body = await readJson(req, SMALL_BODY);
        await requirePassword(user, body.password);
        assertStillSignedIn(tokenHash, user);
        store.deleteUser(user.id);
        return { status: 204 };
      }

      case 'GET /v1/sync': {
        const { user } = authenticate(req);
        const doc = store.getDocument(user.id);
        if (!doc) return { status: 200, body: { rev: 0, updatedAt: null, data: null } };
        const since = url.searchParams.get('since');
        if (since != null && since !== '' && Number(since) === doc.rev) return { status: 200, body: { rev: doc.rev, updatedAt: doc.updated_at, unchanged: true } };
        return { status: 200, body: { rev: doc.rev, updatedAt: doc.updated_at, data: JSON.parse(doc.data) as unknown } };
      }

      case 'PUT /v1/sync': {
        const { user, tokenHash } = authenticate(req);
        limit(`sync:${user.id}`, 120, MINUTE);
        const body = await readJson(req, config.maxDocBytes + SMALL_BODY);
        assertStillSignedIn(tokenHash, user);
        const baseRev = body.baseRev;
        if (typeof baseRev !== 'number' || !Number.isInteger(baseRev) || baseRev < 0) throw new HttpError(400, 'bad_request', 'Pole baseRev musi być liczbą całkowitą.');
        const data = body.data;
        if (!data || typeof data !== 'object' || Array.isArray(data)) throw new HttpError(400, 'bad_request', 'Pole data musi być obiektem.');
        let text: string;
        try {
          text = JSON.stringify(data);
        } catch {
          // Bardzo głęboko zagnieżdżone dane (przepełnienie stosu przy zapisie).
          throw new HttpError(400, 'bad_request', 'Dane mają zbyt złożoną strukturę.');
        }
        if (Buffer.byteLength(text) > config.maxDocBytes) throw new HttpError(413, 'too_large', 'Dane konta przekraczają dozwolony rozmiar.');
        const t = now();
        const result = store.putDocument(user.id, baseRev, text, t);
        if (result.ok) return { status: 200, body: { rev: result.rev, updatedAt: t } };
        const current = result.current;
        return {
          status: 409,
          body: {
            error: { code: 'conflict', message: 'Dane na koncie zmieniły się na innym urządzeniu.' },
            rev: current?.rev ?? 0,
            updatedAt: current?.updated_at ?? null,
            data: current ? (JSON.parse(current.data) as unknown) : null,
          },
        };
      }

      case 'POST /v1/reports': {
        limit(`report:${ip}`, 5, HOUR);
        limit(`report-day:${ip}`, 20, DAY);
        const body = await readJson(req, SMALL_BODY);
        const kind = typeof body.kind === 'string' && (REPORT_KINDS as readonly string[]).includes(body.kind) ? body.kind : 'inne';
        const message = typeof body.message === 'string' ? body.message.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim() : '';
        if ([...message].length < 10) throw new HttpError(400, 'bad_request', 'Opisz sprawę w kilku słowach (co najmniej 10 znaków).');
        if ([...message].length > 3000) throw new HttpError(400, 'bad_request', 'Zgłoszenie może mieć najwyżej 3000 znaków.');
        const contact = typeof body.contact === 'string' && body.contact.trim() ? parseEmail(body.contact) : '';
        // Adres do odpowiedzi trafia do linku „Odpisz” w panelu – bez znaków, które w linku mailto: dodają odbiorców.
        if (contact && !/^[a-z0-9._+-]+@/.test(contact)) throw new HttpError(400, 'invalid_email', 'Podaj zwykły adres e-mail do odpowiedzi (litery, cyfry, kropka, myślnik).');
        const page = typeof body.page === 'string' && /^\/[\w\-/.%]*$/.test(body.page) ? body.page.slice(0, 120) : '';
        if (store.countReports('open') >= MAX_OPEN_REPORTS) throw new HttpError(503, 'reports_full', 'Formularz chwilowo nie przyjmuje zgłoszeń. Napisz do nas e-mailem.');
        const user = optionalUser(req);
        store.createReport({ created_at: now(), kind, message, contact, user_id: user?.id ?? null, page });
        return { status: 201, body: { ok: true } };
      }

      case 'GET /v1/admin/summary': {
        requireAdmin(req);
        const t = now();
        const lastBackup = deps.backupDir ? (listBackups(deps.backupDir).at(-1) ?? null) : null;
        return {
          status: 200,
          body: {
            stats: store.summary(t),
            countries: store.countries(),
            server: {
              version: API_VERSION,
              registration: config.registrationOpen,
              mail: mailer.enabled,
              emailVerification: verifyEmail,
              geo: { ready: deps.geo?.ready ?? false, fileDate: deps.geo?.fileDate ?? null, source: GEO_SOURCE },
              lastBackup: lastBackup?.time ?? null,
            },
          },
        };
      }

      case 'GET /v1/admin/users': {
        requireAdmin(req);
        const users = store.listUsers().map((u) => ({
          id: u.id,
          email: u.email,
          name: u.name,
          createdAt: u.created_at,
          lastUsedAt: u.last_used_at,
          sessions: Number(u.sessions),
          dataBytes: u.doc_bytes ?? 0,
          country: u.country,
          admin: u.is_admin === 1,
          blockedAt: u.blocked_at ?? null,
          blockedReason: u.blocked_reason ?? '',
        }));
        return { status: 200, body: { users } };
      }

      case 'POST /v1/admin/users/reset-link': {
        requireAdmin(req);
        const user = userFromBody(await readJson(req, SMALL_BODY));
        const token = randomBytes(32).toString('base64url');
        const t = now();
        store.createResetToken(sha256(token), user.id, t, t + RESET_TTL_MINUTES * MINUTE);
        return { status: 200, body: { link: resetLink(config.appUrl, token), expiresInMinutes: RESET_TTL_MINUTES } };
      }

      case 'POST /v1/admin/users/logout': {
        requireAdmin(req);
        const user = userFromBody(await readJson(req, SMALL_BODY));
        store.deleteUserSessions(user.id);
        store.deleteUserResetTokens(user.id);
        return { status: 204 };
      }

      case 'POST /v1/admin/users/delete': {
        const admin = requireAdmin(req);
        const body = await readJson(req, SMALL_BODY);
        const user = userFromBody(body);
        if (user.id === admin.id) throw new HttpError(400, 'bad_request', 'Własne konto usuniesz w Profilu.');
        if (typeof body.confirm !== 'string' || body.confirm.trim().toLowerCase() !== user.email) {
          throw new HttpError(400, 'bad_request', 'Wpisz adres e-mail usuwanego konta, aby potwierdzić.');
        }
        store.deleteUser(user.id);
        return { status: 204 };
      }

      case 'POST /v1/admin/users/block': {
        const admin = requireAdmin(req);
        const body = await readJson(req, SMALL_BODY);
        const user = userFromBody(body);
        if (user.id === admin.id) throw new HttpError(400, 'bad_request', 'Nie możesz zablokować własnego konta.');
        const reason = (typeof body.reason === 'string' ? body.reason : '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
        if ([...reason].length > 200) throw new HttpError(400, 'bad_request', 'Powód może mieć najwyżej 200 znaków.');
        store.setBlocked(user.id, now(), reason);
        store.deleteUserSessions(user.id);
        store.deleteUserResetTokens(user.id);
        return { status: 204 };
      }

      case 'POST /v1/admin/users/unblock': {
        requireAdmin(req);
        const user = userFromBody(await readJson(req, SMALL_BODY));
        store.setBlocked(user.id, null, '');
        return { status: 204 };
      }

      case 'POST /v1/admin/users/update': {
        const admin = requireAdmin(req);
        const body = await readJson(req, SMALL_BODY);
        const user = userFromBody(body);
        const t = now();
        const name = body.name === undefined ? undefined : parseName(body.name);
        const email = body.email === undefined ? undefined : parseEmail(body.email);
        if (body.admin !== undefined && typeof body.admin !== 'boolean') throw new HttpError(400, 'bad_request', 'Nieprawidłowa wartość uprawnień.');
        if (body.admin === false && user.id === admin.id) throw new HttpError(400, 'bad_request', 'Nie możesz odebrać uprawnień administratora sobie.');
        if (email !== undefined && email !== user.email) {
          if (!store.updateUserEmail(user.id, email, t)) throw new HttpError(409, 'email_taken', 'Inne konto ma już ten adres e-mail.');
          // Link do nowego hasła wysłany na stary adres przestaje działać, a dotychczasowe urządzenia są wylogowane
          // (adres zmienia się zwykle po utracie skrzynki albo przejęciu konta). Własnej sesji admin nie traci.
          store.deleteUserResetTokens(user.id);
          if (user.id !== admin.id) store.deleteUserSessions(user.id);
        }
        if (name !== undefined && name !== user.name) store.updateUserName(user.id, name, t);
        if (typeof body.admin === 'boolean') store.setAdminById(user.id, body.admin);
        const updated = store.userById(user.id)!;
        return { status: 200, body: { user: { id: updated.id, email: updated.email, name: updated.name, admin: updated.is_admin === 1 } } };
      }

      case 'GET /v1/admin/reports': {
        requireAdmin(req);
        const status = url.searchParams.get('status') === 'closed' ? 'closed' : 'open';
        const reports = store.listReports(status).map((r) => ({
          id: r.id,
          createdAt: r.created_at,
          kind: r.kind,
          message: r.message,
          contact: r.contact,
          userEmail: r.user_email,
          page: r.page,
          status: r.status,
          closedAt: r.closed_at,
        }));
        return { status: 200, body: { reports, open: store.countReports('open'), closed: store.countReports('closed') } };
      }

      case 'POST /v1/admin/reports/status': {
        requireAdmin(req);
        const body = await readJson(req, SMALL_BODY);
        const status = body.status === 'closed' ? 'closed' : body.status === 'open' ? 'open' : null;
        if (typeof body.id !== 'number' || !status) throw new HttpError(400, 'bad_request', 'Podaj numer zgłoszenia i stan (open albo closed).');
        if (!store.setReportStatus(body.id, status, now())) throw new HttpError(404, 'not_found', 'Nie ma takiego zgłoszenia.');
        return { status: 204 };
      }

      case 'POST /v1/admin/reports/delete': {
        requireAdmin(req);
        const body = await readJson(req, SMALL_BODY);
        if (typeof body.id !== 'number' || !store.deleteReport(body.id)) throw new HttpError(404, 'not_found', 'Nie ma takiego zgłoszenia.');
        return { status: 204 };
      }

      default:
        throw new HttpError(404, 'not_found', 'Nie ma takiego adresu.');
    }
  }

  async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const started = now();
    let pathname = '/';
    let status = 500;
    let body: unknown;

    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    res.setHeader('Vary', 'Origin');

    try {
      const origin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
      const allowed = origin !== '' && origins.has(origin);
      if (allowed) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Expose-Headers', 'Retry-After');
      }
      // Licznik na samym początku – obejmuje też żądania, które za chwilę odrzucimy.
      const ip = ipKey(clientAddress(req));
      limit(`all:${ip}`, 300, MINUTE);
      let url: URL;
      try {
        url = new URL(req.url ?? '/', 'http://localhost');
      } catch {
        throw new HttpError(400, 'bad_request', 'Nieprawidłowy adres.');
      }
      pathname = url.pathname;
      if (req.method === 'OPTIONS') {
        if (!allowed) throw new HttpError(403, 'origin_not_allowed', 'Ta strona nie ma dostępu do API.');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
        res.setHeader('Access-Control-Max-Age', '86400');
        status = 204;
      } else {
        // Przeglądarka zawsze podaje Origin przy żądaniach z innej strony – obce strony odrzucamy.
        if (origin !== '' && !allowed) throw new HttpError(403, 'origin_not_allowed', 'Ta strona nie ma dostępu do API.');
        ({ status, body } = await route(req, url, ip));
      }
    } catch (err) {
      if (err instanceof HttpError) {
        status = err.status;
        body = { error: { code: err.code, message: err.message }, ...err.extra };
        if (typeof err.extra.retryAfter === 'number') res.setHeader('Retry-After', String(err.extra.retryAfter));
        // Nieprzeczytana reszta zbyt dużego żądania – zamykamy połączenie.
        if (status === 413) res.setHeader('Connection', 'close');
      } else if (!req.complete && (req.destroyed || (err as { code?: string }).code === 'ECONNRESET')) {
        // Klient rozłączył się w trakcie wysyłania – to nie błąd serwera i nie ma komu odpowiadać.
        status = 400;
        body = { error: { code: 'bad_request', message: 'Połączenie zostało przerwane.' } };
      } else {
        status = 500;
        body = { error: { code: 'server_error', message: 'Błąd serwera. Spróbuj ponownie za chwilę.' } };
        log(`BŁĄD ${req.method} ${pathname.slice(0, 60)}: ${err instanceof Error ? (err.stack ?? err.message) : String(err)}`);
      }
    }

    if (body === undefined) {
      res.writeHead(status).end();
    } else {
      const payload = JSON.stringify(body);
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(payload) }).end(payload);
    }
    // W logu nie ma adresów IP, e-maili ani treści żądań. Kontroli stanu (co 30 s z Dockera) nie zapisujemy,
    // a odrzucone z powodu limitu zliczamy razem – inaczej zalew żądań zapełniałby dysk logami.
    const t = now();
    if (status === 429) {
      limited += 1;
      if (t - limitedLoggedAt >= MINUTE) {
        log(`${new Date(t).toISOString()} odrzucone z powodu limitu (429): ${limited}`);
        limited = 0;
        limitedLoggedAt = t;
      }
    } else if (!(status === 200 && pathname === '/v1/health')) {
      log(`${new Date(t).toISOString()} ${req.method} ${pathname.slice(0, 60)} ${status} ${t - started}ms`);
    }
  }

  return (req, res) => {
    handle(req, res).catch((err: unknown) => {
      log(`BŁĄD krytyczny: ${err instanceof Error ? (err.stack ?? err.message) : String(err)}`);
      if (!res.headersSent) res.writeHead(500);
      res.end();
    });
  };
}

/** Link z e-maila: kod jest po znaku #, więc nie trafia do logów serwera strony. */
export function resetLink(appUrl: string, token: string): string {
  return `${appUrl}nowe-haslo#kod=${token}`;
}
