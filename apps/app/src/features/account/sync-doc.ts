/**
 * Dokument synchronizacji konta i łączenie zmian z dwóch urządzeń. Czysta logika – bez Reacta i bez sieci
 * (testy: apps/app/tests/sync-doc.test.ts).
 *
 * Każdy element (własny format, arkusz, wpis historii) ma czas ostatniej zmiany `t`. Usunięcie zostawia
 * „nagrobek” (`del`) z czasem usunięcia – dzięki temu usunięty wpis nie wraca z drugiego urządzenia.
 * Przy łączeniu wygrywa nowsza zmiana. Ustawienia łączymy osobno dla każdej pozycji (np. motyw, spad),
 * więc zmiana motywu na jednym urządzeniu nie nadpisuje danych firmy wpisanych na drugim.
 */

export interface SyncEntry<T> {
  id: string;
  /** Czas ostatniej zmiany albo usunięcia (ms). */
  t: number;
  /** Wartość; brak przy usuniętym elemencie. */
  v?: T;
  del?: 1;
}

/** Jedna pozycja ustawień z czasem ostatniej zmiany. */
export interface SyncValue {
  t: number;
  v: unknown;
}

export interface SyncDoc<F = unknown, Sh = unknown, H = unknown> {
  v: 1;
  /** Tylko pozycje zmienione przez użytkownika (nietknięte wartości domyślne nie biorą udziału w łączeniu). */
  settings: Record<string, SyncValue>;
  formats: SyncEntry<F>[];
  sheets: SyncEntry<Sh>[];
  history: SyncEntry<H>[];
}

export const DOC_VERSION = 1;
/** Po tylu dniach nagrobek znika (urządzenie nieużywane dłużej mogłoby przywrócić usunięty wpis). */
export const TOMBSTONE_DAYS = 180;

/** JSON z kluczami w stałej kolejności – do porównywania wartości niezależnie od kolejności pól. */
export function stableJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`;
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    return `{${Object.keys(obj)
      .filter((k) => obj[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableJson(obj[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(value ?? null);
}

/** Która wersja elementu wygrywa. Wynik nie zależy od kolejności argumentów – oba urządzenia dojdą do tego samego. */
function newer<T>(a: SyncEntry<T>, b: SyncEntry<T>): SyncEntry<T> {
  if (a.t !== b.t) return a.t > b.t ? a : b;
  if (!!a.del !== !!b.del) return a.del ? a : b;
  return stableJson(a.v) >= stableJson(b.v) ? a : b;
}

export function mergeEntries<T>(a: SyncEntry<T>[], b: SyncEntry<T>[]): SyncEntry<T>[] {
  const byId = new Map<string, SyncEntry<T>>();
  for (const e of a) {
    const seen = byId.get(e.id);
    byId.set(e.id, seen ? newer(seen, e) : e);
  }
  for (const e of b) {
    const seen = byId.get(e.id);
    byId.set(e.id, seen ? newer(seen, e) : e);
  }
  return [...byId.values()];
}

export function mergeSettings(a: Record<string, SyncValue>, b: Record<string, SyncValue>): Record<string, SyncValue> {
  const out: Record<string, SyncValue> = { ...a };
  for (const [key, theirs] of Object.entries(b)) {
    const mine = out[key];
    if (!mine || theirs.t > mine.t || (theirs.t === mine.t && stableJson(theirs.v) > stableJson(mine.v))) out[key] = theirs;
  }
  return out;
}

export function mergeDocs<F, Sh, H>(a: SyncDoc<F, Sh, H>, b: SyncDoc<F, Sh, H>): SyncDoc<F, Sh, H> {
  return {
    v: DOC_VERSION,
    settings: mergeSettings(a.settings, b.settings),
    formats: mergeEntries(a.formats, b.formats),
    sheets: mergeEntries(a.sheets, b.sheets),
    history: mergeEntries(a.history, b.history),
  };
}

const canonical = <T>(list: SyncEntry<T>[]) =>
  [...list]
    .sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0))
    .map((e) => (e.del ? `${e.id}|${e.t}|x` : `${e.id}|${e.t}|${stableJson(e.v)}`))
    .join('\n');

/** Czy dwa dokumenty niosą te same dane (kolejność elementów nie ma znaczenia). */
export function docsEqual(a: SyncDoc, b: SyncDoc): boolean {
  const s = (d: SyncDoc) =>
    Object.keys(d.settings)
      .sort()
      .map((k) => `${k}|${d.settings[k]!.t}|${stableJson(d.settings[k]!.v)}`)
      .join('\n');
  return s(a) === s(b) && canonical(a.formats) === canonical(b.formats) && canonical(a.sheets) === canonical(b.sheets) && canonical(a.history) === canonical(b.history);
}

/** Usuwa stare nagrobki. */
export function pruneTombstones<F, Sh, H>(doc: SyncDoc<F, Sh, H>, now: number): SyncDoc<F, Sh, H> {
  const cutoff = now - TOMBSTONE_DAYS * 86_400_000;
  const keep = <T>(list: SyncEntry<T>[]) => list.filter((e) => !e.del || e.t >= cutoff);
  return { ...doc, formats: keep(doc.formats), sheets: keep(doc.sheets), history: keep(doc.history) };
}

/**
 * Ogranicza liczbę żywych elementów: zostawia `limit` najważniejszych wg `rank` (większy = ważniejszy),
 * a pozostałe zamienia w nagrobki, żeby zniknęły też z innych urządzeń.
 */
export function capEntries<T>(list: SyncEntry<T>[], limit: number, rank: (value: T) => number, now: number): SyncEntry<T>[] {
  const alive = list.filter((e) => !e.del && e.v !== undefined);
  if (alive.length <= limit) return list;
  const drop = new Set(
    [...alive]
      .sort((x, y) => rank(y.v as T) - rank(x.v as T) || (x.id < y.id ? -1 : 1))
      .slice(limit)
      .map((e) => e.id),
  );
  return list.map((e) => (drop.has(e.id) ? { id: e.id, t: Math.max(now, e.t + 1), del: 1 as const } : e));
}

export type ParsedDoc = { ok: true; doc: SyncDoc } | { ok: false; reason: 'newer' | 'invalid' };

function parseEntries(raw: unknown): SyncEntry<unknown>[] {
  if (!Array.isArray(raw)) return [];
  const out: SyncEntry<unknown>[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const e = item as Record<string, unknown>;
    if (typeof e.id !== 'string' || e.id === '' || e.id.length > 80 || typeof e.t !== 'number' || !Number.isFinite(e.t)) continue;
    if (e.del) out.push({ id: e.id, t: e.t, del: 1 });
    else if (e.v && typeof e.v === 'object') out.push({ id: e.id, t: e.t, v: e.v });
  }
  return out;
}

/**
 * Sprawdza ogólny kształt dokumentu z serwera. Wartości elementów sprawdza osobno warstwa aplikacji
 * (sync.ts), bo tylko ona zna typy formatów, arkuszy i historii.
 */
export function parseDoc(raw: unknown): ParsedDoc {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, reason: 'invalid' };
  const d = raw as Record<string, unknown>;
  if (typeof d.v !== 'number') return { ok: false, reason: 'invalid' };
  // Dokument zapisany przez nowszą wersję aplikacji – nie ruszamy go, żeby niczego nie zepsuć.
  if (d.v > DOC_VERSION) return { ok: false, reason: 'newer' };
  const settings: Record<string, SyncValue> = {};
  if (d.settings && typeof d.settings === 'object' && !Array.isArray(d.settings)) {
    for (const [key, raw] of Object.entries(d.settings as Record<string, unknown>)) {
      const e = raw as { t?: unknown; v?: unknown } | null;
      if (key.length <= 60 && e && typeof e === 'object' && typeof e.t === 'number' && Number.isFinite(e.t) && e.v !== undefined) settings[key] = { t: e.t, v: e.v };
    }
  }
  return { ok: true, doc: { v: DOC_VERSION, settings, formats: parseEntries(d.formats), sheets: parseEntries(d.sheets), history: parseEntries(d.history) } };
}
