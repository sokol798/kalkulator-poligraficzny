/** Konfiguracja serwera – wyłącznie ze zmiennych środowiskowych (plik .env przy docker compose). */
import path from 'node:path';

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
}

export interface Config {
  host: string;
  port: number;
  /** Katalog z bazą danych (SQLite). */
  dataDir: string;
  /** Adresy stron, które mogą korzystać z API (nagłówek Origin). */
  allowedOrigins: string[];
  /** Adres aplikacji – do linków w e-mailach (np. ustawienie nowego hasła). */
  appUrl: string;
  /** true, gdy serwer stoi za proxy (Caddy, nginx) – adres klienta bierzemy z X-Forwarded-For. */
  trustProxy: boolean;
  /** null = brak wysyłki e-maili (reset hasła tylko z konsoli serwera). */
  smtp: SmtpConfig | null;
  registrationOpen: boolean;
  /** Potwierdzanie adresu e-mail kodem przy zakładaniu konta. Działa tylko razem z wysyłką e-maili (smtp). */
  emailVerification: boolean;
  /** Największy rozmiar zsynchronizowanych danych jednego konta, w bajtach. */
  maxDocBytes: number;
}

const DEFAULT_ORIGIN = 'https://drukstudio.site';
const DEFAULT_APP_URL = 'https://drukstudio.site/';

/**
 * Włącznik z pliku ustawień. Nieznana wartość (np. literówka) nie wyłącza funkcji po cichu: zostaje ustawienie
 * domyślne, a w dzienniku pojawia się ostrzeżenie (serwer startuje dalej – strona nie może przez to stanąć).
 */
function flag(value: string | undefined, fallback: boolean, name: string): boolean {
  if (value == null || value.trim() === '') return fallback;
  const v = value.trim().toLowerCase();
  if (/^(1|true|yes|on|open|tak)$/.test(v)) return true;
  if (/^(0|false|no|off|closed|nie)$/.test(v)) return false;
  console.warn(`UWAGA: ${name} ma nieznaną wartość „${value.trim()}” – używam ustawienia domyślnego (${fallback ? 'włączone' : 'wyłączone'}). Wpisz 1 albo 0.`);
  return fallback;
}

function int(value: string | undefined, fallback: number, name: string): number {
  if (value == null || value.trim() === '') return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0) throw new Error(`Zmienna ${name} musi być liczbą całkowitą, a jest: ${value}`);
  return n;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const origins = (env.ALLOWED_ORIGINS ?? DEFAULT_ORIGIN)
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  for (const o of origins) {
    if (!/^https?:\/\/[^/]+$/.test(o)) throw new Error(`ALLOWED_ORIGINS: „${o}” nie wygląda na adres strony (np. https://drukstudio.site)`);
  }
  let appUrl = (env.APP_URL ?? DEFAULT_APP_URL).trim();
  if (!/^https?:\/\//.test(appUrl)) throw new Error(`APP_URL musi zaczynać się od https:// – jest: ${appUrl}`);
  if (!appUrl.endsWith('/')) appUrl += '/';

  const smtpHost = (env.SMTP_HOST ?? '').trim();
  let smtp: SmtpConfig | null = null;
  if (smtpHost) {
    const port = int(env.SMTP_PORT, 465, 'SMTP_PORT');
    const user = (env.SMTP_USER ?? '').trim();
    const from = (env.MAIL_FROM ?? '').trim() || (user.includes('@') ? `DrukStudio <${user}>` : '');
    if (!from) throw new Error('Ustaw MAIL_FROM (np. DrukStudio <konta@twojadomena.pl>) – bez nadawcy nie da się wysyłać e-maili.');
    smtp = { host: smtpHost, port, secure: flag(env.SMTP_SECURE, port === 465, 'SMTP_SECURE'), user, pass: env.SMTP_PASS ?? '', from };
  }

  return {
    host: (env.HOST ?? '0.0.0.0').trim(),
    port: int(env.PORT, 8787, 'PORT'),
    dataDir: path.resolve(env.DATA_DIR ?? './data'),
    allowedOrigins: origins,
    appUrl,
    trustProxy: flag(env.TRUST_PROXY, false, 'TRUST_PROXY'),
    smtp,
    registrationOpen: flag(env.REGISTRATION, true, 'REGISTRATION'),
    emailVerification: smtp != null && flag(env.EMAIL_VERIFICATION, true, 'EMAIL_VERIFICATION'),
    maxDocBytes: int(env.MAX_DOC_KB, 1024, 'MAX_DOC_KB') * 1024,
  };
}
