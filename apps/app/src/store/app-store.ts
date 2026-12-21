import type { ResolvedSheet } from '@/hooks/use-calculation';
/**
 * Stan aplikacji (zustand + persist): bieżące obliczenie, biblioteka, historia, ustawienia.
 * Wyniki nie są przechowywane – zawsze wyliczane z wejścia (hook use-calculation).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { hasMemberAccess } from '@/features/account/members';
import { BUILTIN_FORMATS, BUILTIN_SHEETS, newId, type LibraryFormat, type LibrarySheet } from '@/lib/library-data';

export type Rounding = 'up' | 'ten';
export type Unit = 'mm' | 'cm';
export type ThemeChoice = 'system' | 'light' | 'dark';

export interface Settings {
  /** Spad domyślny, mm. */
  bleed: number;
  /** Marginesy domyślne dla własnych arkuszy, mm. */
  marginTop: number;
  marginSides: number;
  grammage: number;
  defaultSheetId: string;
  rounding: Rounding;
  /** Naddatek technologiczny domyślny (0 = brak). */
  wastePercent: number;
  wasteMinSheets: number;
  /** Domyślna cena za arkusz (0 = nie licz kosztu). */
  pricePerSheet: number;
  /** Wycena: domyślny narzut i VAT (%). */
  marginPercent: number;
  vatPercent: number;
  /** Dane firmy drukowane na karcie, specyfikacji i wycenie (opcjonalne, tylko na urządzeniu). */
  companyName: string;
  companyContact: string;
  autoSave: boolean;
  unit: Unit;
  /** Motyw: biały, czarny lub wg systemu. */
  theme: ThemeChoice;
}

export const DEFAULT_SETTINGS: Settings = {
  bleed: 3,
  marginTop: 10,
  marginSides: 5,
  grammage: 130,
  defaultSheetId: 'sh-b1',
  rounding: 'up',
  wastePercent: 0,
  wasteMinSheets: 0,
  pricePerSheet: 0,
  marginPercent: 0,
  vatPercent: 23,
  companyName: '',
  companyContact: '',
  autoSave: false,
  unit: 'mm',
  theme: 'dark',
};

export interface CustomSheet {
  width: number;
  height: number;
  marginTop: number;
  marginSides: number;
}

export type LayoutMode = 'simple' | 'mixed';

export interface CalcInputs {
  width: number;
  height: number;
  /** Id formatu (wbudowanego lub własnego), gdy wymiar pochodzi z listy. */
  formatId: string | null;
  bleed: number;
  quantity: number;
  sheetId: string;
  /** Arkusz wpisany ręcznie w arkuszu wyboru (ma pierwszeństwo przed sheetId). */
  customSheet: CustomSheet | null;
  grammage: number;
  /** Margines górny (chwyt) dla tego obliczenia; null = z arkusza. */
  marginTop: number | null;
  /** Marginesy boczne i dolny dla tego obliczenia; null lub brak = z arkusza (starsze zapisy). */
  marginSides?: number | null;
  /**
   * Ułożenie użytków: „simple” – wszystkie w jednym kierunku (łatwiejsze cięcie), „mixed” – część może być
   * obrócona o 90°, gdy mieści się wtedy więcej. Brak = mieszane (starsze zapisy i linki).
   */
  layout?: LayoutMode;
  /** Naddatek w % dla tego obliczenia (używany, gdy włączony w ustawieniach). */
  wastePercent: number;
  /** Cena papieru za arkusz dla tego obliczenia. */
  pricePerSheet: number;
  /** Wycena: druk za arkusz, przygotowanie, obróbka (zł), narzut i VAT (%). */
  printPerSheet: number;
  /** Druk jedno- (1) lub dwustronny (2); brak = jednostronny (starsze zapisy). */
  printSides?: 1 | 2;
  setupCost: number;
  finishingCost: number;
  marginPercent: number;
  vatPercent: number;
}

export interface HistoryEntry {
  id: string;
  createdAt: number;
  name: string;
  starred: boolean;
  inputs: CalcInputs;
  summary: { sheets: number; ups: number; sheetName: string; weightKg: number; formatName: string; cost: number | null; sheet?: ResolvedSheet; rounding?: Rounding; wasteMinSheets?: number };
}

interface AppState {
  inputs: CalcInputs;
  /** Id wpisu historii, który odpowiada bieżącemu obliczeniu (auto-zapis nadpisuje go). */
  currentEntryId: string | null;
  /**
   * Id wpisu utworzonego przez auto-zapis przy ostatnim „Oblicz” (tylko w tej sesji, nie trafia do pamięci).
   * Zmiany zrobione potem na ekranie wyniku (wycena, inny arkusz) nadpisują ten wpis zamiast tworzyć kolejny.
   */
  autoEntryId: string | null;
  settings: Settings;
  formats: LibraryFormat[];
  sheets: LibrarySheet[];
  history: HistoryEntry[];

  setInput: <K extends keyof CalcInputs>(key: K, value: CalcInputs[K]) => void;
  setSize: (width: number, height: number, formatId?: string | null) => void;
  applyFormat: (format: LibraryFormat) => void;
  applySheet: (sheetId: string, opts?: { keepMargins?: boolean }) => void;
  applyCustomSheet: (sheet: CustomSheet) => void;
  newCalculation: () => void;
  loadInputs: (inputs: CalcInputs) => void;

  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  resetSettings: () => void;
  clearHistory: () => void;
  clearLocalData: () => void;

  upsertFormat: (format: LibraryFormat) => void;
  removeFormat: (id: string) => void;
  upsertSheet: (sheet: LibrarySheet) => void;
  removeSheet: (id: string) => void;

  /** Zapisuje/aktualizuje wpis bieżącego obliczenia. Zwraca id wpisu. */
  /** Zapisuje bieżące obliczenie w historii i zwraca jego id („” – gdy historia wymaga zalogowania). */
  saveCurrent: (summary: HistoryEntry['summary'], opts?: { star?: boolean; name?: string; auto?: boolean; replaceAuto?: boolean }) => string;
  toggleStar: (id: string) => void;
  renameEntry: (id: string, name: string) => void;
  removeEntry: (id: string) => void;
}

/**
 * Limit historii: gdy wpisów jest za dużo, znikają najstarsze BEZ gwiazdki. Wpisy z gwiazdką (zapisane) zostają,
 * dopóki same nie przekroczą limitu – ta sama reguła co przy synchronizacji konta.
 */
export function capHistory(list: HistoryEntry[], limit = HISTORY_LIMIT): HistoryEntry[] {
  if (list.length <= limit) return list;
  const rank = (h: HistoryEntry) => (h.starred ? 1e15 : 0) + h.createdAt;
  const keep = new Set([...list].sort((a, b) => rank(b) - rank(a)).slice(0, limit).map((h) => h.id));
  return list.filter((h) => keep.has(h.id));
}

function inputsFromSettings(s: Settings): CalcInputs {
  return {
    width: 148,
    height: 210,
    formatId: 'f-a5',
    bleed: s.bleed,
    quantity: 1000,
    sheetId: s.defaultSheetId,
    customSheet: null,
    grammage: s.grammage,
    marginTop: null,
    marginSides: null,
    layout: 'mixed',
    wastePercent: s.wastePercent,
    pricePerSheet: s.pricePerSheet,
    printPerSheet: 0,
    printSides: 1,
    setupCost: 0,
    finishingCost: 0,
    marginPercent: s.marginPercent,
    vatPercent: s.vatPercent,
  };
}

export const HISTORY_LIMIT = 200;

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      inputs: inputsFromSettings(DEFAULT_SETTINGS),
      currentEntryId: null,
      autoEntryId: null,
      settings: DEFAULT_SETTINGS,
      formats: [],
      sheets: [],
      history: [],

      setInput: (key, value) => set((s) => ({ inputs: { ...s.inputs, [key]: value }, currentEntryId: null })),
      setSize: (width, height, formatId = null) => set((s) => ({ inputs: { ...s.inputs, width, height, formatId }, currentEntryId: null })),
      applyFormat: (f) =>
        set((s) => ({
          inputs: { ...s.inputs, width: f.width, height: f.height, formatId: f.id, bleed: f.bleed ?? s.settings.bleed },
          currentEntryId: null,
        })),
      // Wybór z listy arkuszy przywraca marginesy tego arkusza; „Użyj” przy podpowiedzi zostawia ustawione ręcznie.
      applySheet: (sheetId, opts) =>
        set((s) => ({
          inputs: { ...s.inputs, sheetId, customSheet: null, ...(opts?.keepMargins ? {} : { marginTop: null, marginSides: null }) },
          currentEntryId: null,
        })),
      applyCustomSheet: (customSheet) => set((s) => ({ inputs: { ...s.inputs, customSheet, marginTop: null, marginSides: null }, currentEntryId: null })),
      newCalculation: () => set((s) => ({ inputs: inputsFromSettings(s.settings), currentEntryId: null, autoEntryId: null })),
      loadInputs: (inputs) => set({ inputs: { ...inputs }, currentEntryId: null, autoEntryId: null }),

      setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value }, ...(key === 'rounding' || key === 'wasteMinSheets' ? { currentEntryId: null } : {}) })),
      // Dane firmy (nazwa i kontakt na wydrukach) to nie „ustawienie obliczeń” – reset ich nie kasuje.
      resetSettings: () => set((s) => ({ settings: { ...DEFAULT_SETTINGS, companyName: s.settings.companyName, companyContact: s.settings.companyContact } })),
      clearHistory: () => set((s) => ({ history: s.history.filter((h) => h.starred), currentEntryId: null, autoEntryId: null })),

      clearLocalData: () => {
        set({ inputs: inputsFromSettings(DEFAULT_SETTINGS), currentEntryId: null, autoEntryId: null, settings: DEFAULT_SETTINGS, formats: [], sheets: [], history: [] });
        void useAppStore.persist.clearStorage();
      },

      upsertFormat: (format) =>
        set((s) => ({
          formats: s.formats.some((f) => f.id === format.id) ? s.formats.map((f) => (f.id === format.id ? format : f)) : [format, ...s.formats],
          // Poprawiony format, który jest właśnie wybrany w kalkulatorze: kalkulator liczy od razu nowe wymiary.
          ...(s.inputs.formatId === format.id && (s.inputs.width !== format.width || s.inputs.height !== format.height || (format.bleed != null && s.inputs.bleed !== format.bleed))
            ? { inputs: { ...s.inputs, width: format.width, height: format.height, bleed: format.bleed ?? s.inputs.bleed }, currentEntryId: null }
            : {}),
        })),
      removeFormat: (id) => set((s) => ({ formats: s.formats.filter((f) => f.id !== id) })),
      upsertSheet: (sheet) =>
        set((s) => ({ sheets: s.sheets.some((x) => x.id === sheet.id) ? s.sheets.map((x) => (x.id === sheet.id ? sheet : x)) : [sheet, ...s.sheets] })),
      removeSheet: (id) =>
        set((s) => ({
          sheets: s.sheets.filter((x) => x.id !== id),
          settings: s.settings.defaultSheetId === id ? { ...s.settings, defaultSheetId: DEFAULT_SETTINGS.defaultSheetId } : s.settings,
          // Usunięty arkusz był wybrany w kalkulatorze: wybieramy jawnie arkusz domyślny (zamiast liczyć „po cichu” na B1).
          ...(s.inputs.sheetId === id && !s.inputs.customSheet
            ? { inputs: { ...s.inputs, sheetId: s.settings.defaultSheetId === id ? DEFAULT_SETTINGS.defaultSheetId : s.settings.defaultSheetId, marginTop: null, marginSides: null }, currentEntryId: null }
            : {}),
        })),

      saveCurrent: (summary, opts) => {
        // Historia jest tylko dla zalogowanych (gdy konta są włączone) – ekrany pytają wtedy o logowanie; to drugie zabezpieczenie.
        if (!hasMemberAccess()) return '';
        const s = get();
        const existing =
          (s.currentEntryId ? s.history.find((h) => h.id === s.currentEntryId) : undefined) ??
          (opts?.replaceAuto && s.autoEntryId ? s.history.find((h) => h.id === s.autoEntryId) : undefined);
        const id = existing?.id ?? newId('h');
        const entry: HistoryEntry = {
          id,
          createdAt: existing?.createdAt ?? Date.now(),
          name: opts?.name ?? existing?.name ?? '',
          starred: opts?.star ?? existing?.starred ?? false,
          inputs: { ...s.inputs },
          summary,
        };
        const rest = s.history.filter((h) => h.id !== id);
        set({ history: capHistory([entry, ...rest]), currentEntryId: id, ...(opts?.auto ? { autoEntryId: id } : {}) });
        return id;
      },
      toggleStar: (id) => set((s) => ({ history: s.history.map((h) => (h.id === id ? { ...h, starred: !h.starred } : h)) })),
      renameEntry: (id, name) => set((s) => ({ history: s.history.map((h) => (h.id === id ? { ...h, name } : h)) })),
      removeEntry: (id) =>
        set((s) => ({
          history: s.history.filter((h) => h.id !== id),
          currentEntryId: s.currentEntryId === id ? null : s.currentEntryId,
          autoEntryId: s.autoEntryId === id ? null : s.autoEntryId,
        })),
    }),
    {
      name: 'printcalc-v3',
      version: 9,
      migrate: (persisted, version) => {
        const st = persisted as Partial<AppState>;
        if (version < 4 && st.inputs) st.inputs = { ...st.inputs, marginTop: st.inputs.marginTop ?? null };
        if (version < 6 && st.settings) {
          const old = st.settings as Partial<Settings> & { wasteEnabled?: boolean; priceEnabled?: boolean };
          const { wasteEnabled, priceEnabled, ...rest } = old;
          st.settings = {
            ...DEFAULT_SETTINGS,
            ...rest,
            wastePercent: wasteEnabled ? (rest.wastePercent ?? 5) : 0,
            pricePerSheet: priceEnabled ? (rest.pricePerSheet ?? 0) : 0,
          };
          // Wcześniej naddatek i cena były wyłączane przełącznikiem, a w danych zostawały wartości domyślne.
          // Zerujemy je w bieżących danych i w historii, żeby „Powtórz” dawało ten sam wynik co zapisany.
          const norm = (i: CalcInputs): CalcInputs => ({
            ...i,
            marginTop: i.marginTop ?? null,
            wastePercent: wasteEnabled ? i.wastePercent ?? 0 : 0,
            pricePerSheet: priceEnabled ? i.pricePerSheet ?? 0 : 0,
          });
          if (st.inputs) st.inputs = norm(st.inputs);
          if (st.history) st.history = st.history.map((h) => ({ ...h, inputs: norm(h.inputs) }));
        }
        if (version < 8) {
          const q = { printPerSheet: 0, setupCost: 0, finishingCost: 0, marginPercent: 0, vatPercent: 23 };
          if (st.settings) st.settings = { ...DEFAULT_SETTINGS, ...st.settings };
          if (st.inputs) st.inputs = { ...q, ...st.inputs };
          if (st.history) st.history = st.history.map((h) => ({ ...h, inputs: { ...q, ...h.inputs } }));
        }
        if (version < 9 && st.settings) {
          // Od wersji 1.20 domyślny jest motyw czarny. Wcześniej „biały” zapisywał się sam jako domyślny,
          // więc przełączamy wszystkich raz na czarny; biały można włączyć z powrotem w ustawieniach.
          st.settings = { ...st.settings, theme: 'dark' };
        }
        return st as AppState;
      },
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ inputs: s.inputs, currentEntryId: s.currentEntryId, settings: s.settings, formats: s.formats, sheets: s.sheets, history: s.history }),
    },
  ),
);

/* ——— Selektory pomocnicze ——— */

/**
 * Czy dane z pamięci urządzenia są już wczytane. Na początku zawsze „nie” (strona zbudowana wcześniej nie zna
 * danych użytkownika), więc ekrany edycji czekają z formularzem – inaczej pokazałyby wartości domyślne.
 */
export function useStoreHydrated(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (useAppStore.persist.hasHydrated()) setOk(true);
    else return useAppStore.persist.onFinishHydration(() => setOk(true));
  }, []);
  return ok;
}

export function useAllSheets(): LibrarySheet[] {
  const mine = useAppStore((s) => s.sheets);
  return useMemo(() => [...mine, ...BUILTIN_SHEETS], [mine]);
}

export function useAllFormats(): LibraryFormat[] {
  const mine = useAppStore((s) => s.formats);
  return useMemo(() => [...mine, ...BUILTIN_FORMATS], [mine]);
}

export function findSheet(id: string, mine: LibrarySheet[]): LibrarySheet | undefined {
  return mine.find((s) => s.id === id) ?? BUILTIN_SHEETS.find((s) => s.id === id);
}

export function findFormat(id: string | null, mine: LibraryFormat[]): LibraryFormat | undefined {
  if (!id) return undefined;
  return mine.find((f) => f.id === id) ?? BUILTIN_FORMATS.find((f) => f.id === id);
}
