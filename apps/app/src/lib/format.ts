/** Formatowanie liczb po polsku. */
export function fmtInt(n: number): string {
  return Math.round(n).toLocaleString('pl-PL').replace(/ /g, ' ');
}
export function fmtDec(n: number, digits = 1): string {
  return n.toLocaleString('pl-PL', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
export function fmtDate(ts: number): string {
  return new Date(ts).toLocaleString('pl-PL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
export function fmtTime(ts: number): string {
  return new Date(ts).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
}
export function dayBucket(ts: number, now = Date.now()): 'today' | 'yesterday' | 'earlier' {
  const d = new Date(ts);
  const n = new Date(now);
  const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  if (sameDay(d, n)) return 'today';
  const y = new Date(now - 86_400_000);
  if (sameDay(d, y)) return 'yesterday';
  return 'earlier';
}

/**
 * Stawka „za arkusz”: co najmniej grosze, a gdy wpisano dokładniej – do 4 miejsc (0,385 zostaje 0,385, nie 0,39),
 * żeby pokazywana cena była tą, z której liczymy.
 */
export function fmtRate(n: number): string {
  if (!Number.isFinite(n)) return '';
  return n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
}
/** Stawkę przechowujemy z dokładnością do 4 miejsc, kwoty jednorazowe – do groszy. */
export const roundRate = (n: number) => Math.round(n * 1e4) / 1e4;
export const roundMoney = (n: number) => Math.round(n * 100) / 100;

/** Polska odmiana liczebników: 1 arkusz, 2–4 arkusze, 5+ arkuszy (z wyjątkiem 12–14). */
export function plural(n: number, one: string, few: string, many: string): string {
  const a = Math.abs(Math.trunc(n));
  if (a === 1) return one;
  const d = a % 10;
  const dd = a % 100;
  return d >= 2 && d <= 4 && (dd < 12 || dd > 14) ? few : many;
}

/** Liczba po polsku bez zbędnych zer i błędów zmiennoprzecinkowych (2.3000000004 → „2,3”). */
export function fmtNum(n: number, maxDigits = 2): string {
  if (!Number.isFinite(n)) return '';
  return n.toLocaleString('pl-PL', { maximumFractionDigits: maxDigits, useGrouping: false });
}
