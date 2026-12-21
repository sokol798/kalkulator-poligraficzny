/**
 * Synchronizacja danych z kontem: własne formaty i arkusze, historia obliczeń i ustawienia.
 * Bieżące obliczenie (wpisane parametry) zostaje tylko na urządzeniu.
 *
 * Jak to działa: aplikacja śledzi zmiany w magazynie danych (czas zmiany każdego elementu, usunięcia),
 * a przy synchronizacji pobiera dane konta, łączy je z lokalnymi (sync-doc.ts – wygrywa nowsza zmiana)
 * i odsyła wynik. Serwer przyjmuje zapis tylko wtedy, gdy nikt nie zmienił danych w międzyczasie;
 * w przeciwnym razie łączymy jeszcze raz.
 */
import { AppState, Platform } from 'react-native';

import { ACCOUNTS_ENABLED } from '@/config/site';
import { BUILTIN_SHEETS, type LibraryFormat, type LibrarySheet } from '@/lib/library-data';
import { DEFAULT_SETTINGS, HISTORY_LIMIT, useAppStore, type HistoryEntry, type Settings } from '@/store/app-store';

import { api, ApiError, setSessionExpiredHandler } from './api';
import { useAuthStore } from './auth-store';
import { capEntries, docsEqual, mergeDocs, parseDoc, pruneTombstones, stableJson, TOMBSTONE_DAYS, type SyncDoc, type SyncEntry, type SyncValue } from './sync-doc';

type Doc = SyncDoc<LibraryFormat, LibrarySheet, HistoryEntry>;
const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[];
type Kind = 'f' | 's' | 'h';

interface Tracked {
  formats: LibraryFormat[];
  sheets: LibrarySheet[];
  history: HistoryEntry[];
  settings: Settings;
}

interface SyncResponse {
  rev: number;
  data?: unknown;
  unchanged?: boolean;
}

/** Ostatnio widziany stan magazynu – do wykrywania, co się zmieniło. null = śledzenie jeszcze nie ruszyło. */
let snapshot: Tracked | null = null;
/** true, gdy sami wpisujemy do magazynu dane z konta (to nie są zmiany użytkownika). */
let applying = false;
/** Licznik zmian użytkownika – pozwala zauważyć zmianę zrobioną w trakcie wysyłania. */
let changeCount = 0;
let pushTimer: ReturnType<typeof setTimeout> | null = null;
let running: Promise<void> | null = null;
let runAgain = false;
let lastAttemptAt = 0;

const pick = (s: Tracked): Tracked => ({ formats: s.formats, sheets: s.sheets, history: s.history, settings: s.settings });

/* ——— Śledzenie zmian ——— */

function track(next: Tracked): void {
  const prev = snapshot;
  if (!prev) return;
  if (prev.formats === next.formats && prev.sheets === next.sheets && prev.history === next.history && prev.settings === next.settings) return;
  snapshot = pick(next);
  if (applying) return;

  const auth = useAuthStore.getState();
  const loggedIn = auth.token != null;
  const now = Date.now();
  const stamps = { ...auth.stamps };
  const deleted = { ...auth.deleted };
  let changed = false;

  const diff = (kind: Kind, before: { id: string }[], after: { id: string }[]) => {
    if (before === after) return;
    const old = new Map(before.map((x) => [x.id, x]));
    for (const item of after) {
      const was = old.get(item.id);
      old.delete(item.id);
      if (was === item || (was && stableJson(was) === stableJson(item))) continue;
      const key = `${kind}:${item.id}`;
      // Zawsze później niż poprzednia zmiana tego elementu – także gdy zegar innego urządzenia się spieszył.
      stamps[key] = Math.max(now, (stamps[key] ?? 0) + 1, (deleted[key] ?? 0) + 1);
      delete deleted[key];
      changed = true;
    }
    for (const id of old.keys()) {
      const key = `${kind}:${id}`;
      // Usunięcia zapamiętujemy tylko przy zalogowanym koncie – po wylogowaniu zmiany są wyłącznie lokalne.
      if (loggedIn) deleted[key] = Math.max(now, (stamps[key] ?? 0) + 1);
      delete stamps[key];
      changed = true;
    }
  };
  diff('f', prev.formats, next.formats);
  diff('s', prev.sheets, next.sheets);
  diff('h', prev.history, next.history);
  if (prev.settings !== next.settings) {
    // Każda pozycja ustawień ma własny czas zmiany (klucz „st:nazwa”).
    for (const name of SETTING_KEYS) {
      if (prev.settings[name] === next.settings[name]) continue;
      const key = `st:${name}`;
      stamps[key] = Math.max(now, (stamps[key] ?? 0) + 1);
      changed = true;
    }
  }
  if (!changed) return;

  changeCount += 1;
  useAuthStore.setState({ stamps, deleted, dirty: loggedIn ? true : auth.dirty });
  if (loggedIn) schedulePush();
}

function schedulePush(): void {
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    pushTimer = null;
    void syncNow();
  }, 2000);
}

/* ——— Dokument z danych lokalnych ——— */

function buildLocalDoc(now: number): Doc {
  const app = useAppStore.getState();
  const auth = useAuthStore.getState();
  const cutoff = now - TOMBSTONE_DAYS * 86_400_000;
  const entries = <T extends { id: string }>(kind: Kind, items: T[], fallback: (item: T) => number): SyncEntry<T>[] => {
    const alive = new Set(items.map((x) => x.id));
    const prefix = `${kind}:`;
    const dead: SyncEntry<T>[] = Object.entries(auth.deleted)
      .filter(([key, t]) => key.startsWith(prefix) && t >= cutoff && !alive.has(key.slice(prefix.length)))
      .map(([key, t]) => ({ id: key.slice(prefix.length), t, del: 1 as const }));
    return [...items.map((v) => ({ id: v.id, t: auth.stamps[prefix + v.id] ?? fallback(v), v })), ...dead];
  };
  // Nietknięte wartości domyślne nie biorą udziału w łączeniu – nie mogą nadpisać ustawień z konta.
  const settings: Record<string, SyncValue> = {};
  for (const name of SETTING_KEYS) {
    const t = auth.stamps[`st:${name}`];
    const value = app.settings[name];
    if (t) settings[name] = { t, v: value };
    else if (value !== DEFAULT_SETTINGS[name]) settings[name] = { t: 1, v: value }; // zmienione, zanim włączono konta
  }
  return {
    v: 1,
    settings,
    formats: entries('f', app.formats, () => 1),
    sheets: entries('s', app.sheets, () => 1),
    history: entries('h', app.history, (h) => (h.createdAt > 0 ? h.createdAt : 1)),
  };
}

/* ——— Kontrola danych z serwera (dokument mógł zapisać inny, np. starszy, egzemplarz aplikacji) ——— */

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isStr = (v: unknown, max = 300): v is string => typeof v === 'string' && v.length <= max;
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

function validFormat(id: string, v: unknown): v is LibraryFormat {
  return isObj(v) && v.id === id && isStr(v.name) && isNum(v.width) && isNum(v.height) && v.width > 0 && v.height > 0 && (v.bleed === null || isNum(v.bleed));
}

function validSheet(id: string, v: unknown): v is LibrarySheet {
  return (
    isObj(v) && v.id === id && isStr(v.name) && isNum(v.width) && isNum(v.height) && v.width > 0 && v.height > 0 &&
    isNum(v.marginTop) && isNum(v.marginSides) && (v.group === 'offset' || v.group === 'digital' || v.group === 'large')
  );
}

function validHistory(id: string, v: unknown): v is HistoryEntry {
  if (!isObj(v) || v.id !== id || !isNum(v.createdAt) || !isStr(v.name) || typeof v.starred !== 'boolean' || !isObj(v.inputs) || !isObj(v.summary)) return false;
  const i = v.inputs;
  const s = v.summary;
  return (
    isNum(i.width) && isNum(i.height) && isNum(i.quantity) && isNum(i.bleed) && isNum(i.grammage) && isStr(i.sheetId) &&
    isNum(s.sheets) && isNum(s.ups) && isNum(s.weightKg) && isStr(s.sheetName) && isStr(s.formatName) && (s.cost === null || isNum(s.cost))
  );
}

/** Uzupełnia pola dodane w nowszych wersjach (tak jak migracja magazynu), żeby stary wpis dało się otworzyć. */
function completeHistory(h: HistoryEntry): HistoryEntry {
  const i = h.inputs as Partial<HistoryEntry['inputs']>;
  if (isNum(i.printPerSheet) && isNum(i.setupCost) && isNum(i.finishingCost) && isNum(i.marginPercent) && isNum(i.vatPercent) && isNum(i.wastePercent) && isNum(i.pricePerSheet) && i.marginTop !== undefined && i.customSheet !== undefined && i.formatId !== undefined) return h;
  const defaults: Partial<HistoryEntry['inputs']> = { formatId: null, customSheet: null, marginTop: null, wastePercent: 0, pricePerSheet: 0, printPerSheet: 0, setupCost: 0, finishingCost: 0, marginPercent: 0, vatPercent: 23 };
  return { ...h, inputs: { ...defaults, ...h.inputs } };
}

/** Zostawia tylko znane pozycje ustawień o poprawnym typie. */
function cleanSettings(raw: Record<string, SyncValue>): Record<string, SyncValue> {
  const out: Record<string, SyncValue> = {};
  for (const name of SETTING_KEYS) {
    const entry = raw[name];
    if (!entry) continue;
    const def = DEFAULT_SETTINGS[name];
    const value = entry.v;
    if (typeof value !== typeof def) continue;
    if (typeof def === 'number' && !isNum(value)) continue;
    if (typeof def === 'string' && !isStr(value, 500)) continue;
    if (name === 'rounding' && value !== 'up' && value !== 'ten') continue;
    if (name === 'unit' && value !== 'mm' && value !== 'cm') continue;
    if (name === 'theme' && value !== 'system' && value !== 'light' && value !== 'dark') continue;
    out[name] = entry;
  }
  return out;
}

function cleanDoc(doc: SyncDoc): Doc {
  const keep = <T>(list: SyncEntry<unknown>[], valid: (id: string, v: unknown) => v is T, fix: (v: T) => T = (v) => v): SyncEntry<T>[] => {
    const out: SyncEntry<T>[] = [];
    for (const e of list) {
      if (e.del) out.push({ id: e.id, t: e.t, del: 1 });
      else if (valid(e.id, e.v)) out.push({ id: e.id, t: e.t, v: fix(e.v) });
    }
    return out;
  };
  return {
    v: 1,
    settings: cleanSettings(doc.settings),
    formats: keep(doc.formats, validFormat),
    sheets: keep(doc.sheets, validSheet),
    history: keep(doc.history, validHistory, completeHistory),
  };
}

/* ——— Wpisanie połączonych danych do aplikacji ——— */

/** Kolejność jak na urządzeniu; nowe elementy z konta trafiają na początek listy. */
function orderLike<T extends { id: string }>(local: T[], merged: T[]): T[] {
  const byId = new Map(merged.map((x) => [x.id, x]));
  const kept: T[] = [];
  for (const item of local) {
    const m = byId.get(item.id);
    if (!m) continue;
    byId.delete(item.id);
    kept.push(stableJson(m) === stableJson(item) ? item : m);
  }
  return [...byId.values(), ...kept];
}

/** Historia: kolejność z urządzenia, nowe wpisy z konta wstawiamy według daty (najnowsze wyżej). */
function orderHistory(local: HistoryEntry[], merged: HistoryEntry[]): HistoryEntry[] {
  const localIds = new Set(local.map((h) => h.id));
  const out = orderLike(local, merged).filter((h) => localIds.has(h.id));
  const fresh = merged.filter((h) => !localIds.has(h.id)).sort((a, b) => b.createdAt - a.createdAt);
  for (const h of fresh) {
    const at = out.findIndex((x) => x.createdAt < h.createdAt);
    if (at === -1) out.push(h);
    else out.splice(at, 0, h);
  }
  return out;
}

const sameList = (a: { id: string }[], b: { id: string }[]) => a.length === b.length && a.every((x, i) => x === b[i]);

function applyMerged(merged: Doc): void {
  const app = useAppStore.getState();
  const alive = <T>(list: SyncEntry<T>[]): T[] => list.filter((e) => !e.del && e.v !== undefined).map((e) => e.v as T);

  const formats = orderLike(app.formats, alive(merged.formats));
  const sheets = orderLike(app.sheets, alive(merged.sheets));
  const history = orderHistory(app.history, alive(merged.history));
  let settings = app.settings;
  for (const name of SETTING_KEYS) {
    const entry = merged.settings[name];
    if (entry && settings[name] !== entry.v) settings = { ...settings, [name]: entry.v };
  }
  // Domyślny arkusz mógł zostać usunięty na innym urządzeniu.
  if (!sheets.some((s) => s.id === settings.defaultSheetId) && !BUILTIN_SHEETS.some((s) => s.id === settings.defaultSheetId)) {
    settings = { ...settings, defaultSheetId: DEFAULT_SETTINGS.defaultSheetId };
  }

  const stamps: Record<string, number> = {};
  const deleted: Record<string, number> = {};
  const index = (kind: Kind, list: SyncEntry<unknown>[]) => {
    for (const e of list) (e.del ? deleted : stamps)[`${kind}:${e.id}`] = e.t;
  };
  index('f', merged.formats);
  index('s', merged.sheets);
  index('h', merged.history);
  for (const [name, entry] of Object.entries(merged.settings)) stamps[`st:${name}`] = entry.t;
  useAuthStore.setState({ stamps, deleted });

  const patch: Partial<Tracked> & { currentEntryId?: string | null } = {};
  if (!sameList(formats, app.formats)) patch.formats = formats;
  if (!sameList(sheets, app.sheets)) patch.sheets = sheets;
  if (!sameList(history, app.history)) patch.history = history;
  if (settings !== app.settings) patch.settings = settings;
  if (app.currentEntryId && !history.some((h) => h.id === app.currentEntryId)) patch.currentEntryId = null;
  if (Object.keys(patch).length === 0) return;
  applying = true;
  try {
    useAppStore.setState(patch);
  } finally {
    applying = false;
  }
}

/* ——— Synchronizacja ——— */

function expireSession(): void {
  const s = useAuthStore.getState();
  useAuthStore.setState({ token: null, user: null, dataOwner: s.dataOwner ?? s.user?.id ?? null, dataOwnerEmail: s.dataOwnerEmail ?? s.user?.email ?? null, rev: 0, status: 'idle', syncError: null, notice: 'Sesja wygasła. Zaloguj się ponownie – dane na tym urządzeniu zostały.' });
}

// Każde żądanie z kluczem logowania, które serwer odrzuci jako wygasłe, od razu wylogowuje to urządzenie
// (ekran profilu przenosi wtedy na logowanie) – ale tylko, gdy chodzi o bieżącą sesję.
setSessionExpiredHandler((token) => {
  if (useAuthStore.getState().token === token) expireSession();
});

/** Najważniejsze wpisy historii przy przekroczeniu limitu: oznaczone gwiazdką, potem najnowsze. */
const historyRank = (h: HistoryEntry) => (h.starred ? 1e15 : 0) + h.createdAt;

async function runOnce(): Promise<void> {
  const token = useAuthStore.getState().token;
  if (!token || !snapshot) return;
  lastAttemptAt = Date.now();
  useAuthStore.setState({ status: 'syncing', syncError: null });
  try {
    let remote = await api<SyncResponse>('GET', `/v1/sync?since=${useAuthStore.getState().rev}`, { token });
    for (let attempt = 0; attempt < 5; attempt++) {
      if (useAuthStore.getState().token !== token) return;
      const mark = changeCount;
      const now = Date.now();
      let push: Doc | null;
      if (remote.unchanged) {
        // Na koncie nic nowego: wysyłamy tylko wtedy, gdy coś zmieniło się tutaj.
        push = useAuthStore.getState().dirty ? buildLocalDoc(now) : null;
      } else {
        const parsed = remote.data == null ? null : parseDoc(remote.data);
        if (parsed && !parsed.ok && parsed.reason === 'newer') {
          useAuthStore.setState({ status: 'error', syncError: 'Dane na koncie zapisała nowsza wersja aplikacji. Odśwież stronę, aby ją pobrać.' });
          return;
        }
        if (parsed?.ok) {
          const merged = pruneTombstones(mergeDocs(buildLocalDoc(now), cleanDoc(parsed.doc)), now);
          merged.history = capEntries(merged.history, HISTORY_LIMIT, historyRank, now);
          applyMerged(merged);
          push = docsEqual(merged, parsed.doc) ? null : merged;
        } else {
          // Konto bez danych (albo z nieczytelnymi) – zapisujemy na nim dane z tego urządzenia.
          push = buildLocalDoc(now);
        }
      }
      let rev = remote.rev;
      if (push) {
        try {
          rev = (await api<{ rev: number }>('PUT', '/v1/sync', { token, body: { baseRev: remote.rev, data: push } })).rev;
        } catch (err) {
          if (err instanceof ApiError && err.code === 'conflict' && err.data && typeof err.data.rev === 'number') {
            remote = { rev: err.data.rev, data: err.data.data };
            continue;
          }
          throw err;
        }
      }
      if (useAuthStore.getState().token !== token) return;
      const stillDirty = changeCount !== mark;
      useAuthStore.setState({ rev, lastSyncedAt: Date.now(), dirty: stillDirty, status: 'idle', syncError: null });
      if (stillDirty) runAgain = true;
      return;
    }
    useAuthStore.setState({ status: 'error', syncError: 'Dane zmieniają się jednocześnie na kilku urządzeniach. Spróbujemy ponownie za chwilę.' });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return expireSession();
    const temporary = err instanceof ApiError && err.temporary;
    const message = err instanceof ApiError ? (err.code === 'too_large' ? 'Na koncie nie mieści się już więcej danych. Usuń część historii.' : err.message) : 'Synchronizacja nie powiodła się. Spróbuj ponownie.';
    useAuthStore.setState({ status: temporary ? 'offline' : 'error', syncError: message });
  }
}

/** Synchronizuje teraz. Nigdy nie rzuca błędu – wynik widać w stanie konta (status, syncError). */
export function syncNow(): Promise<void> {
  if (!ACCOUNTS_ENABLED) return Promise.resolve();
  if (running) {
    runAgain = true;
    return running;
  }
  running = (async () => {
    try {
      do {
        runAgain = false;
        await runOnce();
      } while (runAgain && useAuthStore.getState().token);
    } finally {
      running = null;
    }
  })();
  return running;
}

function syncIfStale(olderThanMs: number): void {
  if (useAuthStore.getState().token && Date.now() - lastAttemptAt >= olderThanMs) void syncNow();
}

/**
 * Druga karta przeglądarki z tą samą stroną. Każda karta trzyma własną kopię danych i zapisuje ją w całości,
 * więc karta otwarta wcześniej kasowała to, co dodano w nowszej (formaty, historia, dane firmy), a po zmianie konta
 * w jednej karcie druga potrafiła wysłać dane starego konta na nowe. Dlatego gdy inna karta zapisze dane:
 *  – biblioteka, historia i ustawienia są przejmowane od razu (bieżące obliczenie zostaje własne dla każdej karty),
 *  – znaczniki synchronizacji są przejmowane, a po zalogowaniu, wylogowaniu lub zmianie konta karta wczytuje się od nowa.
 */
function watchOtherTabs(): () => void {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return () => undefined;
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== 'printcalc-v3' && e.key !== 'printcalc-auth') return;
    try {
      // Dane usunięte w innej karcie („Usuń dane z tego urządzenia”) – zaczynamy od nowa także tutaj.
      if (e.newValue == null) return window.location.reload();
      const saved = JSON.parse(e.newValue) as { state?: Record<string, unknown>; version?: number };
      const st = saved.state;
      if (!st) return;
      if (e.key === 'printcalc-auth') {
        const auth = useAuthStore.getState();
        const user = st.user as { id?: string } | null | undefined;
        if ((st.token ?? null) !== auth.token || (user?.id ?? null) !== (auth.user?.id ?? null)) return window.location.reload();
        const next = { rev: st.rev, lastSyncedAt: st.lastSyncedAt, dirty: st.dirty, stamps: st.stamps, deleted: st.deleted, dataOwner: st.dataOwner ?? null, dataOwnerEmail: st.dataOwnerEmail ?? null, user: st.user };
        const cur = { rev: auth.rev, lastSyncedAt: auth.lastSyncedAt, dirty: auth.dirty, stamps: auth.stamps, deleted: auth.deleted, dataOwner: auth.dataOwner ?? null, dataOwnerEmail: auth.dataOwnerEmail ?? null, user: auth.user };
        if (!same(next, cur)) useAuthStore.setState(next as Partial<ReturnType<typeof useAuthStore.getState>>);
        return;
      }
      // Dane zapisane przez inną (nowszą lub starszą) wersję aplikacji zostawiamy – wczyta je odświeżenie strony.
      if (saved.version !== useAppStore.persist.getOptions().version) return;
      const app = useAppStore.getState();
      const next = { formats: st.formats, sheets: st.sheets, history: st.history, settings: st.settings };
      if (!Array.isArray(next.formats) || !Array.isArray(next.sheets) || !Array.isArray(next.history) || !next.settings) return;
      if (same(next, pick(app))) return;
      const history = next.history as HistoryEntry[];
      applying = true;
      try {
        useAppStore.setState({ ...(next as Tracked), ...(app.currentEntryId && !history.some((h) => h.id === app.currentEntryId) ? { currentEntryId: null } : {}) });
      } finally {
        applying = false;
      }
      if (snapshot) snapshot = pick(useAppStore.getState());
    } catch {
      // nieczytelny zapis – pomijamy; ta karta zostaje przy swoich danych
    }
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}

/** Włącza śledzenie zmian i automatyczną synchronizację. Wywoływane raz, z głównego układu aplikacji. */
export function startAccountSync(): () => void {
  const stopTabs = watchOtherTabs();
  if (!ACCOUNTS_ENABLED) return stopTabs;
  const cleanups: (() => void)[] = [stopTabs];
  let stopped = false;

  const begin = () => {
    if (stopped || snapshot || !useAppStore.persist.hasHydrated() || !useAuthStore.persist.hasHydrated()) return;
    snapshot = pick(useAppStore.getState());
    cleanups.push(useAppStore.subscribe(track));
    if (useAuthStore.getState().token) void syncNow();
  };
  cleanups.push(useAppStore.persist.onFinishHydration(begin), useAuthStore.persist.onFinishHydration(begin));
  begin();

  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncIfStale(30_000);
      // Przy chowaniu karty wysyłamy od razu to, co czeka (nie czekamy 2 s).
      else if (useAuthStore.getState().dirty) void syncNow();
    };
    const onOnline = () => syncIfStale(0);
    document.addEventListener('visibilitychange', onVisibility);
    globalThis.addEventListener('online', onOnline);
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') syncIfStale(5 * 60_000);
    }, 60_000);
    cleanups.push(() => {
      document.removeEventListener('visibilitychange', onVisibility);
      globalThis.removeEventListener('online', onOnline);
      clearInterval(interval);
    });
  } else if (Platform.OS !== 'web') {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncIfStale(30_000);
      else if (useAuthStore.getState().dirty) void syncNow();
    });
    cleanups.push(() => sub.remove());
  }

  return () => {
    stopped = true;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = null;
    snapshot = null;
    for (const fn of cleanups) fn();
  };
}
