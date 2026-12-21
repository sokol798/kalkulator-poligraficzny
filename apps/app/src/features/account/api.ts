/** Połączenie z serwerem kont (JSON po HTTPS, token w nagłówku Authorization – bez cookies). */
import { API_URL } from '@/config/site';

export interface AccountUser {
  id: string;
  email: string;
  name: string;
  createdAt: number;
  /** Konto z dostępem do panelu administratora (/admin). */
  admin?: boolean;
}

export interface AuthResponse {
  token: string;
  user: AccountUser;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  /** Pełna odpowiedź serwera (np. aktualne dane przy konflikcie synchronizacji). */
  readonly data: Record<string, unknown> | null;

  constructor(status: number, code: string, message: string, data: Record<string, unknown> | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.data = data;
  }

  /** Brak internetu albo serwer chwilowo nie odpowiada – warto spróbować później. */
  get temporary(): boolean {
    return this.code === 'network' || this.status >= 500;
  }
}

function waitText(seconds: unknown): string {
  const s = typeof seconds === 'number' && seconds > 0 ? seconds : 0;
  if (!s) return 'za chwilę';
  if (s < 90) return 'za minutę';
  const min = Math.ceil(s / 60);
  if (min < 60) return `za ${min} min`;
  // Limity dobowe (np. zgłoszenia): serwer każe czekać nawet do 24 godzin.
  const hours = Math.ceil(min / 60);
  return hours <= 1 ? 'za godzinę' : hours >= 20 ? 'jutro' : `za ${hours} godz.`;
}

function messageFor(status: number, code: string, data: Record<string, unknown> | null): string {
  if (code === 'rate_limited') return `Za dużo prób. Spróbuj ponownie ${waitText(data?.retryAfter)}.`;
  const fromServer = (data?.error as { message?: unknown } | undefined)?.message;
  if (typeof fromServer === 'string' && fromServer) return fromServer;
  if (status >= 500) return 'Serwer kont chwilowo nie odpowiada. Spróbuj ponownie za kilka minut.';
  return 'Coś poszło nie tak. Spróbuj ponownie.';
}

/**
 * Wygasła sesja wykryta przy dowolnym żądaniu z kluczem logowania (zmiana nazwy, hasła, panel administratora) –
 * a nie dopiero przy synchronizacji. Funkcję rejestruje sync.ts (wylogowuje to urządzenie z komunikatem).
 */
let onSessionExpired: ((token: string) => void) | null = null;
export function setSessionExpiredHandler(fn: (token: string) => void): void {
  onSessionExpired = fn;
}

export async function api<T>(method: 'GET' | 'POST' | 'PUT' | 'PATCH', path: string, opts: { token?: string | null; body?: unknown } = {}): Promise<T> {
  if (!API_URL) throw new ApiError(0, 'disabled', 'Konta nie są jeszcze dostępne.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);
  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: {
        ...(opts.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
      },
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      signal: controller.signal,
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    });
  } catch {
    throw new ApiError(0, 'network', 'Brak połączenia z serwerem kont. Sprawdź internet i spróbuj ponownie.');
  } finally {
    clearTimeout(timer);
  }
  if (res.status === 204) return undefined as T;
  let data: Record<string, unknown> | null = null;
  try {
    const parsed: unknown = await res.json();
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) data = parsed as Record<string, unknown>;
  } catch {
    // odpowiedź bez JSON-a (np. błąd serwera pośredniczącego)
  }
  if (res.ok && data) return data as T;
  const code = (data?.error as { code?: unknown } | undefined)?.code;
  if (res.status === 401 && code === 'unauthorized' && opts.token) onSessionExpired?.(opts.token);
  throw new ApiError(res.status, typeof code === 'string' ? code : `http_${res.status}`, messageFor(res.status, typeof code === 'string' ? code : '', data), data);
}
