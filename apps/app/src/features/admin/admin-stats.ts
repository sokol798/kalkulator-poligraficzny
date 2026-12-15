/**
 * Statystyki panelu administratora liczone z listy kont (GET /v1/admin/users) – czysta logika, bez widoku.
 * „Aktywność” = ostatnie użycie którejkolwiek sesji (logowanie albo synchronizacja); konto bez sesji
 * (wylogowane wszędzie albo nieużywane ponad 60 dni) nie ma daty aktywności.
 */

export const DAY = 86_400_000;

export interface StatUser {
  createdAt: number;
  lastUsedAt: number | null;
  country: string;
  dataBytes: number;
}

export type Activity = 'today' | 'week' | 'month' | 'older' | 'none';

export const ACTIVITY: Array<{ key: Activity; label: string; hint?: string }> = [
  { key: 'today', label: 'Ostatnie 24 godziny' },
  { key: 'week', label: '1–7 dni temu' },
  { key: 'month', label: '8–30 dni temu' },
  { key: 'older', label: 'Ponad 30 dni temu' },
  { key: 'none', label: 'Bez zalogowanego urządzenia', hint: 'wylogowane wszędzie albo nieużywane ponad 60 dni' },
];

export function activityOf(u: Pick<StatUser, 'lastUsedAt'>, now: number): Activity {
  if (!u.lastUsedAt) return 'none';
  const d = now - u.lastUsedAt;
  if (d < DAY) return 'today';
  if (d < 7 * DAY) return 'week';
  if (d < 30 * DAY) return 'month';
  return 'older';
}

/** Konto „wróciło”, gdy było używane co najmniej dobę po założeniu. Liczymy tylko konta starsze niż doba. */
export const returned = (u: StatUser) => u.lastUsedAt != null && u.lastUsedAt - u.createdAt >= DAY;

export interface Overview {
  total: number;
  new7: number;
  newPrev7: number;
  new30: number;
  active7: number;
  active30: number;
  /** Konta starsze niż doba i ile z nich wróciło. */
  returnBase: number;
  returning: number;
  withData: number;
  dataBytes: number;
  activity: Array<{ key: Activity; label: string; hint?: string; users: number }>;
}

export function overview(users: StatUser[], now: number): Overview {
  const since = (t: number, days: number) => now - t < days * DAY;
  const counts = new Map<Activity, number>();
  let new7 = 0;
  let newPrev7 = 0;
  let new30 = 0;
  let returnBase = 0;
  let returning = 0;
  let withData = 0;
  let dataBytes = 0;
  for (const u of users) {
    const age = now - u.createdAt;
    if (age < 7 * DAY) new7++;
    else if (age < 14 * DAY) newPrev7++;
    if (age < 30 * DAY) new30++;
    if (age >= DAY) {
      returnBase++;
      if (returned(u)) returning++;
    }
    if (u.dataBytes > 0) withData++;
    dataBytes += u.dataBytes;
    const a = activityOf(u, now);
    counts.set(a, (counts.get(a) ?? 0) + 1);
  }
  return {
    total: users.length,
    new7,
    newPrev7,
    new30,
    active7: users.filter((u) => u.lastUsedAt != null && since(u.lastUsedAt, 7)).length,
    active30: users.filter((u) => u.lastUsedAt != null && since(u.lastUsedAt, 30)).length,
    returnBase,
    returning,
    withData,
    dataBytes,
    activity: ACTIVITY.map((a) => ({ ...a, users: counts.get(a.key) ?? 0 })),
  };
}

/** Klucz dnia w czasie lokalnym (2026-12-15). */
export function dayKey(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Początek tygodnia (poniedziałek, 00:00 czasu lokalnego). */
export function weekStart(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

export interface Period {
  key: string;
  /** Początek okresu (ms). */
  start: number;
  users: number;
}

/** Nowe konta w każdym z ostatnich `days` dni (najstarszy pierwszy, ostatni = dziś). */
export function newPerDay(users: StatUser[], now: number, days = 30): Period[] {
  const byDay = new Map<string, number>();
  for (const u of users) byDay.set(dayKey(u.createdAt), (byDay.get(dayKey(u.createdAt)) ?? 0) + 1);
  const today = new Date(now);
  today.setHours(12, 0, 0, 0);
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (days - 1 - i));
    const key = dayKey(d.getTime());
    d.setHours(0, 0, 0, 0);
    return { key, start: d.getTime(), users: byDay.get(key) ?? 0 };
  });
}

/** Nowe konta w każdym z ostatnich `weeks` tygodni (pon–niedz; ostatni = bieżący tydzień). */
export function newPerWeek(users: StatUser[], now: number, weeks = 12): Period[] {
  const byWeek = new Map<number, number>();
  for (const u of users) {
    const w = weekStart(u.createdAt);
    byWeek.set(w, (byWeek.get(w) ?? 0) + 1);
  }
  const current = weekStart(now);
  return Array.from({ length: weeks }, (_, i) => {
    const d = new Date(current);
    d.setDate(d.getDate() - 7 * (weeks - 1 - i));
    const start = weekStart(d.getTime());
    return { key: dayKey(start), start, users: byWeek.get(start) ?? 0 };
  });
}

export interface CountryStat {
  country: string;
  users: number;
  active30: number;
}

/** Kraje od największej liczby kont ('' = nieznany – zawsze na końcu). */
export function countries(users: StatUser[], now: number): CountryStat[] {
  const map = new Map<string, CountryStat>();
  for (const u of users) {
    const c = map.get(u.country) ?? { country: u.country, users: 0, active30: 0 };
    c.users++;
    if (u.lastUsedAt != null && now - u.lastUsedAt < 30 * DAY) c.active30++;
    map.set(u.country, c);
  }
  return [...map.values()].sort((a, b) => Number(!a.country) - Number(!b.country) || b.users - a.users || a.country.localeCompare(b.country));
}

/* ——— Filtry listy kont ——— */

export type UserFilter = 'all' | 'active7' | 'new7' | 'inactive30' | 'blocked';
export type UserSort = 'new' | 'active' | 'email';

export interface FilterableUser extends StatUser {
  email: string;
  name: string;
  blockedAt?: number | null;
}

export function filterUsers<T extends FilterableUser>(users: T[], opts: { q?: string; country?: string | null; filter?: UserFilter; sort?: UserSort }, now: number): T[] {
  const needle = (opts.q ?? '').trim().toLowerCase();
  const list = users.filter((u) => {
    if (opts.country != null && u.country !== opts.country) return false;
    if (needle && !`${u.email} ${u.name}`.toLowerCase().includes(needle)) return false;
    switch (opts.filter ?? 'all') {
      case 'active7':
        return u.lastUsedAt != null && now - u.lastUsedAt < 7 * DAY;
      case 'new7':
        return now - u.createdAt < 7 * DAY;
      case 'inactive30':
        return u.lastUsedAt == null || now - u.lastUsedAt >= 30 * DAY;
      case 'blocked':
        return !!u.blockedAt;
      default:
        return true;
    }
  });
  const sort = opts.sort ?? 'new';
  return list.sort((a, b) =>
    sort === 'email' ? a.email.localeCompare(b.email) : sort === 'active' ? (b.lastUsedAt ?? 0) - (a.lastUsedAt ?? 0) || b.createdAt - a.createdAt : b.createdAt - a.createdAt,
  );
}

/** Zmiana względem poprzedniego okresu, np. „+3 wobec poprzednich 7 dni”. */
export function delta(now: number, prev: number): string {
  const d = now - prev;
  if (d === 0) return 'tyle samo co tydzień wcześniej';
  return `${d > 0 ? '+' : '−'}${Math.abs(d).toLocaleString('pl-PL')} wobec tygodnia wcześniej`;
}

export const percent = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : '–');
