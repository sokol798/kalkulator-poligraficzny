/** Panel administratora: zapytania do serwera kont (apps/api – /v1/admin/*). Działają tylko z konta z uprawnieniami. */
import { api } from '@/features/account/api';
import { useAuthStore } from '@/features/account/auth-store';

export interface AdminSummary {
  stats: {
    users: number;
    newWeek: number;
    newMonth: number;
    activeWeek: number;
    sessions: number;
    documents: number;
    openReports: number;
    dataBytes: number;
    perDay: Array<{ day: string; users: number }>;
  };
  countries: Array<{ country: string; users: number }>;
  server: {
    version: string;
    registration: boolean;
    mail: boolean;
    emailVerification: boolean;
    geo: { ready: boolean; fileDate: number | null; source: string };
    lastBackup: number | null;
  };
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  createdAt: number;
  lastUsedAt: number | null;
  sessions: number;
  dataBytes: number;
  country: string;
  admin: boolean;
  /** Od kiedy konto jest zablokowane (ms); null = aktywne. */
  blockedAt: number | null;
  blockedReason: string;
}

export interface AdminReport {
  id: number;
  createdAt: number;
  kind: string;
  message: string;
  contact: string;
  userEmail: string | null;
  page: string;
  status: 'open' | 'closed';
  closedAt: number | null;
}

const token = () => useAuthStore.getState().token;

export const adminSummary = () => api<AdminSummary>('GET', '/v1/admin/summary', { token: token() });
export const adminUsers = async () => (await api<{ users: AdminUser[] }>('GET', '/v1/admin/users', { token: token() })).users;
export const adminResetLink = (id: string) => api<{ link: string; expiresInMinutes: number }>('POST', '/v1/admin/users/reset-link', { token: token(), body: { id } });
export const adminLogoutUser = (id: string) => api('POST', '/v1/admin/users/logout', { token: token(), body: { id } });
export const adminDeleteUser = (id: string, confirm: string) => api('POST', '/v1/admin/users/delete', { token: token(), body: { id, confirm } });
export const adminBlockUser = (id: string, reason: string) => api('POST', '/v1/admin/users/block', { token: token(), body: { id, reason } });
export const adminUnblockUser = (id: string) => api('POST', '/v1/admin/users/unblock', { token: token(), body: { id } });
export const adminUpdateUser = (id: string, patch: { name?: string; email?: string; admin?: boolean }) =>
  api<{ user: { id: string; email: string; name: string; admin: boolean } }>('POST', '/v1/admin/users/update', { token: token(), body: { id, ...patch } });
export const adminReports = (status: 'open' | 'closed') => api<{ reports: AdminReport[]; open: number; closed: number }>('GET', `/v1/admin/reports?status=${status}`, { token: token() });
export const adminReportStatus = (id: number, status: 'open' | 'closed') => api('POST', '/v1/admin/reports/status', { token: token(), body: { id, status } });
export const adminDeleteReport = (id: number) => api('POST', '/v1/admin/reports/delete', { token: token(), body: { id } });

/** Nazwa kraju po polsku z kodu (PL → Polska). */
let regionNames: Intl.DisplayNames | null | undefined;
export function countryName(cc: string): string {
  if (!cc) return 'Nieznany';
  if (regionNames === undefined) {
    try {
      regionNames = new Intl.DisplayNames(['pl'], { type: 'region' });
    } catch {
      regionNames = null;
    }
  }
  try {
    return regionNames?.of(cc) ?? cc;
  } catch {
    return cc;
  }
}

/** Flaga z kodu kraju (litery regionalne Unicode). */
export const flag = (cc: string) => (/^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 0x1f1a5 + c.charCodeAt(0))) : '🌐');

export const plural = (n: number, one: string, few: string, many: string) => {
  if (n === 1) return one;
  const d = n % 10;
  const h = n % 100;
  return d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many;
};
export const accounts = (n: number) => `${n.toLocaleString('pl-PL')} ${plural(n, 'konto', 'konta', 'kont')}`;

export function bytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toLocaleString('pl-PL', { maximumFractionDigits: 1 })} KB`;
  return `${(n / 1024 / 1024).toLocaleString('pl-PL', { maximumFractionDigits: 1 })} MB`;
}

export const dateTime = (t: number) => new Date(t).toLocaleString('pl-PL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const date = (t: number) => new Date(t).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short', year: 'numeric' });

/** „5 min temu”, „wczoraj”… – do kolumny „ostatnio aktywne”. */
export function ago(t: number | null, now = Date.now()): string {
  if (!t) return 'nigdy';
  const min = Math.round((now - t) / 60_000);
  if (min < 2) return 'przed chwilą';
  if (min < 60) return `${min} min temu`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} godz. temu`;
  const d = Math.round(h / 24);
  if (d === 1) return 'wczoraj';
  if (d < 30) return `${d} ${plural(d, 'dzień', 'dni', 'dni')} temu`;
  return date(t);
}
