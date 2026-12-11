/** Wysyłanie zgłoszeń z formularza /zgloszenie na serwer kont (bez konta też można). */
import { API_URL, SITE } from '@/config/site';
import { api } from '@/features/account/api';
import { useAuthStore } from '@/features/account/auth-store';

export type ReportKind = 'blad' | 'drukarnia' | 'pomysl' | 'inne';

export const REPORT_KINDS: { value: ReportKind; label: string; subject: string }[] = [
  { value: 'blad', label: 'Błąd', subject: 'Błąd na stronie' },
  { value: 'drukarnia', label: 'Drukarnia', subject: 'Baza drukarni – zgłoszenie' },
  { value: 'pomysl', label: 'Pomysł', subject: 'Pomysł' },
  { value: 'inne', label: 'Inne', subject: 'Wiadomość' },
];

export const isReportKind = (v: unknown): v is ReportKind => REPORT_KINDS.some((k) => k.value === v);

/** Limity jak na serwerze kont (apps/api/src/app.ts). */
export const REPORT_MIN = 10;
export const REPORT_MAX = 3000;

export async function sendReport(input: { kind: ReportKind; message: string; contact: string; page: string }): Promise<void> {
  await api('POST', '/v1/reports', { token: useAuthStore.getState().token, body: input });
}

/** Gdy formularz nie działa (brak serwera kont albo serwer bez zgłoszeń) – zwykły e-mail. */
export function reportMailto(kind: ReportKind, message = ''): string {
  const subject = REPORT_KINDS.find((k) => k.value === kind)?.subject ?? 'Wiadomość';
  return `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(`DrukStudio – ${subject}`)}${message ? `&body=${encodeURIComponent(message)}` : ''}`;
}

export const REPORTS_POSSIBLE = API_URL !== '';
