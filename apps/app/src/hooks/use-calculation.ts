/** Łączy stan wejściowy z silnikiem @printcalc/core. */
import { calculateImposition, calculatePaper, calculateQuote, calculateSheets, guillotineCuts, round, upsOnSheet, type QuoteResult, type ImpositionInput, type ImpositionResult, type Size } from '@printcalc/core';
import { useMemo } from 'react';

import type { LibrarySheet } from '@/lib/library-data';
import { findFormat, findSheet, useAppStore, type CalcInputs, type Settings } from '@/store/app-store';

export interface ResolvedSheet {
  name: string;
  size: Size;
  marginTop: number;
  marginSides: number;
  isCustom: boolean;
}

export interface Calculation {
  sheet: ResolvedSheet;
  formatName: string;
  imposition: ImpositionResult;
  ups: number;
  utilization: number; // 0–100
  /** Arkuszy netto (po zaokrągleniu). */
  sheets: number;
  /** Naddatek w arkuszach (0, gdy wyłączony). */
  wasteSheets: number;
  /** Arkuszy do zakupu (netto + naddatek). */
  grossSheets: number;
  /** Użytków na ostatnim (niepełnym) arkuszu. */
  lastSheetUps: number;
  /** Zapełnienie ostatniego arkusza z nakładem, 0–100. */
  lastSheetPercent: number;
  /** Arkusze dodane przez zaokrąglenie do pełnych 10. */
  roundingExtra: number;
  /** Koszt papieru (brutto × cena za arkusz) lub null, gdy wyłączony. */
  cost: number | null;
  /** Koszt papieru na 1 egzemplarz lub null. */
  costPerPiece: number | null;
  /** Problem z danymi wejściowymi (null = dane poprawne). */
  issue: InputIssue | null;
  /** Szacunkowa liczba cięć gilotyną na arkusz. */
  cuts: number;
  /** Wycena (null, gdy nie podano druku, przygotowania, obróbki ani narzutu). */
  quote: QuoteResult | null;
  sheetWeightG: number;
  totalWeightKg: number;
  pieceWeightG: number;
  runWeightKg: number;
  itemWithBleed: Size;
}

export type InputIssue = 'size' | 'quantity' | 'sheetRange' | 'tooBig';

/** Silnik liczy arkusze od 1 mm do 10 m (rola). */
export const SHEET_MIN_MM = 1;
export const SHEET_MAX_MM = 10000;

/** Sprawdza dane wejściowe zanim cokolwiek policzymy – żeby pokazać konkretny komunikat zamiast „nie mieści się”. */
export function validateInputs(inputs: CalcInputs, ups: number): InputIssue | null {
  if (!(inputs.width > 0) || !(inputs.height > 0)) return 'size';
  if (!(inputs.quantity > 0)) return 'quantity';
  if (inputs.customSheet && ![inputs.customSheet.width, inputs.customSheet.height].every((v) => v >= SHEET_MIN_MM && v <= SHEET_MAX_MM)) return 'sheetRange';
  if (ups === 0) return 'tooBig';
  return null;
}

export function resolveSheet(inputs: CalcInputs, mySheets: LibrarySheet[]): ResolvedSheet {
  const top = (fromSheet: number) => (inputs.marginTop == null ? fromSheet : inputs.marginTop);
  const sides = (fromSheet: number) => (inputs.marginSides == null ? fromSheet : inputs.marginSides);
  if (inputs.customSheet) {
    const c = inputs.customSheet;
    return { name: `${trim(c.width)} × ${trim(c.height)}`, size: { width: c.width, height: c.height }, marginTop: top(c.marginTop), marginSides: sides(c.marginSides), isCustom: true };
  }
  const s = findSheet(inputs.sheetId, mySheets) ?? findSheet('sh-b1', [])!;
  return { name: s.name, size: { width: s.width, height: s.height }, marginTop: top(s.marginTop), marginSides: sides(s.marginSides), isCustom: false };
}

export function buildImpositionInput(inputs: CalcInputs, sheet: ResolvedSheet): ImpositionInput {
  return {
    sheet: sheet.size,
    item: { width: inputs.width, height: inputs.height },
    bleed: inputs.bleed,
    gutter: 0,
    margins: { top: sheet.marginTop, right: sheet.marginSides, bottom: sheet.marginSides, left: sheet.marginSides },
    allowMixed: inputs.layout !== 'simple',
  };
}

/** Ile użytków mieści się na arkuszu przy ułożeniu prostym i mieszanym – do wyboru ułożenia w kalkulatorze. */
export function layoutUps(inputs: CalcInputs, sheet: ResolvedSheet): { simple: number; mixed: number } {
  if (!(inputs.width > 0) || !(inputs.height > 0)) return { simple: 0, mixed: 0 };
  return {
    simple: upsOnSheet(buildImpositionInput({ ...inputs, layout: 'simple' }, sheet)),
    mixed: upsOnSheet(buildImpositionInput({ ...inputs, layout: 'mixed' }, sheet)),
  };
}

/**
 * Wybrane ułożenie (brak = mieszane). Gdy wybrano mieszane, a obracanie nic nie daje, mówimy to wprost –
 * żeby nikt nie szukał obróconych użytków na podglądzie.
 */
export function layoutLabel(inputs: Pick<CalcInputs, 'layout'>, c?: Calculation): string {
  if (inputs.layout === 'simple') return 'proste';
  const b = c?.imposition.best;
  if (b && b.strategy !== 'mixed') return 'mieszane (tu wszystkie w jednym kierunku)';
  return 'mieszane';
}

/** Naddatek w arkuszach, w górę do pełnego arkusza. round(…, 6): 375 × 8,8 % to w komputerze 33,00000000000001. */
export function wasteByPercent(netSheets: number, percent: number): number {
  return Math.ceil(round((netSheets * percent) / 100, 6));
}

export function roundSheets(n: number, rounding: Settings['rounding']): number {
  return rounding === 'ten' ? Math.ceil(n / 10) * 10 : n;
}

export function computeCalculation(inputs: CalcInputs, settings: Settings, mySheets: LibrarySheet[], formatName: string, savedSheet?: ResolvedSheet): Calculation {
  const sheet = savedSheet ?? resolveSheet(inputs, mySheets);
  const imposition = calculateImposition(buildImpositionInput(inputs, sheet), 400);
  const ups = inputs.width > 0 && inputs.height > 0 ? (imposition.best?.ups ?? 0) : 0;
  const net = calculateSheets({ quantity: inputs.quantity, ups, wastePercent: 0, wasteMinSheets: 0 });
  // Naddatek liczymy od arkuszy netto, a zaokrąglenie „do 10” stosujemy do sumy, którą faktycznie się zamawia.
  const netSheets = net.netSheets;
  const rawWaste = inputs.wastePercent > 0 && netSheets > 0 ? Math.max(wasteByPercent(netSheets, inputs.wastePercent), Math.max(0, settings.wasteMinSheets)) : 0;
  const grossSheets = roundSheets(netSheets + rawWaste, settings.rounding);
  const wasteSheets = rawWaste;
  const sheets = grossSheets - wasteSheets;
  const lastSheetUps = ups > 0 && net.netSheets > 0 ? inputs.quantity - (net.netSheets - 1) * ups : 0;
  const lastSheetPercent = ups > 0 ? Math.round((lastSheetUps / ups) * 100) : 0;
  /** Arkusze dodane przez zaokrąglenie „do 10” (zapas). */
  const roundingExtra = Math.max(0, sheets - netSheets);
  const paper = calculatePaper({ sheet: sheet.size, grammage: inputs.grammage, sheets: grossSheets });
  const cost = inputs.pricePerSheet > 0 ? round(grossSheets * inputs.pricePerSheet, 2) : null;
  const costPerPiece = cost != null && inputs.quantity > 0 ? round(cost / inputs.quantity, 4) : null;
  const issue = validateInputs(inputs, ups);
  const cuts = guillotineCuts(imposition.best, inputs.bleed);
  const hasQuote = (inputs.printPerSheet ?? 0) > 0 || (inputs.setupCost ?? 0) > 0 || (inputs.finishingCost ?? 0) > 0 || (inputs.marginPercent ?? 0) > 0;
  const quote =
    hasQuote && !issue
      ? calculateQuote({
          sheets: grossSheets,
          quantity: inputs.quantity,
          paperCost: cost ?? 0,
          printPerSheet: inputs.printPerSheet ?? 0,
          sides: inputs.printSides === 2 ? 2 : 1,
          setupCost: inputs.setupCost ?? 0,
          finishingCost: inputs.finishingCost ?? 0,
          marginPercent: inputs.marginPercent ?? 0,
          vatPercent: inputs.vatPercent ?? 23,
        })
      : null;
  const pieceWeightG = ((inputs.width * inputs.height) / 1_000_000) * inputs.grammage;
  return {
    sheet,
    formatName,
    imposition,
    ups,
    utilization: Math.round((imposition.best?.utilization ?? 0) * 100),
    sheets,
    wasteSheets,
    grossSheets,
    lastSheetUps,
    lastSheetPercent,
    roundingExtra,
    cost,
    costPerPiece,
    issue,
    cuts,
    quote,
    sheetWeightG: paper.sheetWeightG,
    totalWeightKg: paper.totalWeightKg,
    pieceWeightG: round(pieceWeightG, 2),
    runWeightKg: round((pieceWeightG * inputs.quantity) / 1000, 2),
    itemWithBleed: imposition.itemWithBleed,
  };
}

/** Liczba użytków i arkuszy do zakupu (z naddatkiem i zaokrągleniem) dla dowolnego arkusza – do listy wyboru. */
export function quickUps(inputs: CalcInputs, sheet: ResolvedSheet, settings: Settings): { ups: number; sheets: number } {
  const ups = inputs.width > 0 && inputs.height > 0 ? upsOnSheet(buildImpositionInput(inputs, sheet)) : 0;
  if (!ups || inputs.quantity <= 0) return { ups, sheets: 0 };
  const net = Math.ceil(inputs.quantity / ups);
  const waste = inputs.wastePercent > 0 ? Math.max(wasteByPercent(net, inputs.wastePercent), Math.max(0, settings.wasteMinSheets)) : 0;
  return { ups, sheets: roundSheets(net + waste, settings.rounding) };
}

export function useCalculation(): Calculation {
  const inputs = useAppStore((s) => s.inputs);
  const settings = useAppStore((s) => s.settings);
  const mySheets = useAppStore((s) => s.sheets);
  const myFormats = useAppStore((s) => s.formats);
  return useMemo(() => {
    const f = findFormat(inputs.formatId, myFormats);
    const formatName = f?.name ?? `${trim(inputs.width)} × ${trim(inputs.height)}`;
    return computeCalculation(inputs, settings, mySheets, formatName);
  }, [inputs, settings, mySheets, myFormats]);
}

export function strategyLabel(c: Calculation): string {
  const strategy = c.imposition.best?.strategy;
  if (strategy === 'mixed') return 'układ mieszany';
  if (strategy !== 'grid-portrait' && strategy !== 'grid-landscape') return '—';
  // Napis mówi, jak użytek faktycznie leży na arkuszu (a nie, czy obrócono go względem wpisanych wymiarów):
  // wizytówka 90 × 50 ułożona bez obracania leży poziomo.
  const { width, height } = c.imposition.input.item;
  if (width === height) return 'kwadrat';
  return (strategy === 'grid-portrait') === (height > width) ? 'pion' : 'poziom';
}

export function trim(n: number): string {
  return String(Math.round(n * 10) / 10).replace('.', ',');
}

export interface SheetSuggestion {
  sheet: LibrarySheet;
  ups: number;
  grossSheets: number;
  /** Oszczędność papieru w % powierzchni względem bieżącego arkusza. */
  savingPercent: number;
}

/**
 * Szuka arkusza z tej samej grupy (offset / cyfra / wielki format), na którym ten sam nakład zużyje
 * wyraźnie mniej papieru (m²). Zwraca null, gdy bieżący arkusz jest już najlepszy lub różnica < 5 %.
 */
export function suggestSheet(inputs: CalcInputs, settings: Settings, allSheets: LibrarySheet[], current: Calculation): SheetSuggestion | null {
  if (current.issue || inputs.customSheet) return null;
  const cur = allSheets.find((s) => s.id === inputs.sheetId);
  if (!cur) return null;
  const area = (w: number, h: number) => (w * h) / 1_000_000;
  const curArea = area(cur.width, cur.height) * current.grossSheets;
  let best: SheetSuggestion | null = null;
  for (const s of allSheets) {
    if (s.id === cur.id || s.group !== cur.group) continue;
    // Liczymy tak, jak zadziała „Użyj”: ręcznie ustawione marginesy zostają (wymaga ich maszyna, nie arkusz),
    // a gdy ich nie ma – obowiązują marginesy proponowanego arkusza.
    const c = computeCalculation({ ...inputs, sheetId: s.id, customSheet: null }, settings, allSheets.filter((x) => !x.builtin), '');
    if (c.issue || c.grossSheets === 0) continue;
    const a = area(s.width, s.height) * c.grossSheets;
    const saving = Math.round((1 - a / curArea) * 100);
    if (saving >= 5 && (!best || saving > best.savingPercent)) best = { sheet: s, ups: c.ups, grossSheets: c.grossSheets, savingPercent: saving };
  }
  return best;
}
