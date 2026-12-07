/** Wbudowane arkusze i formaty widoczne w bibliotece i w arkuszach wyboru. */
import type { Size } from '@printcalc/core';

import { PRODUCT_FORMATS, type ProductCategory } from '@/lib/product-formats';

export type SheetGroup = 'offset' | 'digital' | 'large';

/** Serie arkuszy – kolejność = kolejność sekcji na liście. */
export const SHEET_SERIES = [
  { key: 'A', label: 'Seria A' },
  { key: 'B', label: 'Seria B' },
  { key: 'RA', label: 'Seria RA' },
  { key: 'SRA', label: 'Seria SRA' },
  { key: 'trade', label: 'Handlowe' },
  { key: 'long', label: 'Długie (cyfra)' },
] as const;
export type SheetSeries = (typeof SHEET_SERIES)[number]['key'];

export interface LibrarySheet {
  id: string;
  name: string;
  width: number;
  height: number;
  /** Margines górny (pas chwytu maszyny), mm. */
  marginTop: number;
  /** Marginesy boczne i dolny, mm. */
  marginSides: number;
  /** Rodzaj maszyny – używany do podpowiedzi arkusza z mniejszym zużyciem papieru. */
  group: SheetGroup;
  /** Seria na liście (brak = własny arkusz). */
  series?: SheetSeries;
  builtin?: boolean;
}

export interface LibraryFormat {
  id: string;
  name: string;
  width: number;
  height: number;
  /** Spad na stronę, mm. null = użyj domyślnego z ustawień. */
  bleed: number | null;
  builtin?: boolean;
  /** Folder produktu (brak = własny format). */
  category?: ProductCategory;
  /** Format po złożeniu (produkty składane; width/height to format rozłożony). */
  folded?: { width: number; height: number };
  /** Naklejka okrągła – width = height = średnica. */
  round?: boolean;
}

/** Marginesy typowe dla wielkości arkusza: duży offset 15, pełny 12, połówka 10, ćwiartka 8, cyfra 5 mm. */
function sheet(id: string, name: string, width: number, height: number, series: SheetSeries, group: SheetGroup, marginTop: number): LibrarySheet {
  return { id, name, width, height, marginTop, marginSides: 5, group, series, builtin: true };
}

export const BUILTIN_SHEETS: LibrarySheet[] = [
  // Seria A (ISO 216)
  sheet('sh-a0', 'A0', 841, 1189, 'A', 'large', 15),
  sheet('sh-a1', 'A1', 594, 841, 'A', 'offset', 12),
  sheet('sh-a2', 'A2', 420, 594, 'A', 'offset', 10),
  sheet('sh-a3', 'A3', 297, 420, 'A', 'digital', 5),
  sheet('sh-a3plus', 'A3+', 329, 483, 'A', 'digital', 5),
  sheet('sh-a4', 'A4', 210, 297, 'A', 'digital', 5),
  // Seria B (ISO 216)
  sheet('sh-b0', 'B0', 1000, 1414, 'B', 'large', 15),
  sheet('sh-b1', 'B1', 707, 1000, 'B', 'offset', 12),
  sheet('sh-b2', 'B2', 500, 707, 'B', 'offset', 10),
  sheet('sh-b3', 'B3', 353, 500, 'B', 'offset', 8),
  // Seria RA (ISO 217)
  sheet('sh-ra0', 'RA0', 860, 1220, 'RA', 'large', 15),
  sheet('sh-ra1', 'RA1', 610, 860, 'RA', 'offset', 12),
  sheet('sh-ra2', 'RA2', 430, 610, 'RA', 'offset', 10),
  sheet('sh-ra3', 'RA3', 305, 430, 'RA', 'digital', 5),
  sheet('sh-ra4', 'RA4', 215, 305, 'RA', 'digital', 5),
  // Seria SRA (ISO 217)
  sheet('sh-sra0', 'SRA0', 900, 1280, 'SRA', 'large', 15),
  sheet('sh-sra1', 'SRA1', 640, 900, 'SRA', 'offset', 12),
  sheet('sh-sra2', 'SRA2', 450, 640, 'SRA', 'offset', 10),
  sheet('sh-sra3', 'SRA3', 320, 450, 'SRA', 'digital', 5),
  sheet('sh-sra3plus', 'SRA3+', 330, 487, 'SRA', 'digital', 5),
  sheet('sh-sra4', 'SRA4', 225, 320, 'SRA', 'digital', 5),
  // Formaty handlowe papierni i drukarni
  sheet('sh-720x1020', 'B1+', 720, 1020, 'trade', 'offset', 12),
  sheet('sh-b2plus', 'B2+', 530, 750, 'trade', 'offset', 10),
  sheet('sh-700x1000', '700 × 1000', 700, 1000, 'trade', 'offset', 12),
  sheet('sh-500x700', '500 × 700', 500, 700, 'trade', 'offset', 10),
  sheet('sh-350x500', '350 × 500', 350, 500, 'trade', 'offset', 8),
  sheet('sh-1000x1400', '1000 × 1400', 1000, 1400, 'trade', 'large', 15),
  sheet('sh-640x880', '640 × 880', 640, 880, 'trade', 'offset', 12),
  sheet('sh-520x720', '520 × 720', 520, 720, 'trade', 'offset', 10),
  sheet('sh-480x650', '480 × 650', 480, 650, 'trade', 'offset', 10),
  sheet('sh-360x520', '360 × 520', 360, 520, 'trade', 'offset', 8),
  sheet('sh-320x464', '320 × 464', 320, 464, 'trade', 'digital', 5),
  // Długie arkusze maszyn cyfrowych (banery, okładki, foldery)
  sheet('sh-330x660', '330 × 660', 330, 660, 'long', 'digital', 5),
  sheet('sh-330x700', '330 × 700', 330, 700, 'long', 'digital', 5),
  sheet('sh-330x1200', '330 × 1200', 330, 1200, 'long', 'digital', 5),
];

/** Formaty produktów – z bazy w product-formats.ts (foldery jak w menu produktów). */
export const BUILTIN_FORMATS: LibraryFormat[] = PRODUCT_FORMATS.map((f) => ({
  id: f.id,
  name: f.name,
  width: f.width,
  height: f.height,
  bleed: f.bleed,
  builtin: true,
  category: f.category,
  ...(f.folded ? { folded: f.folded } : {}),
  ...(f.round ? { round: true } : {}),
}));

/** Szybkie chipy w kalkulatorze. */
export const QUICK_FORMAT_IDS = ['f-a5', 'f-a4', 'f-a6', 'f-dl'];
export const QUICK_SHEET_IDS = ['sh-b1', 'sh-b2', 'sh-sra3'];
export const QUICK_GRAMMAGES = [80, 130, 170, 300];
export const BLEED_OPTIONS = [0, 2, 3, 5];
export const MARGIN_TOP_OPTIONS = [0, 8, 10, 12];
export const MARGIN_SIDES_OPTIONS = [0, 3, 5, 10];
export const WASTE_OPTIONS = [0, 3, 5, 10];
export const QUANTITY_MAX = 500_000;

export const sizeOf = (x: { width: number; height: number }): Size => ({ width: x.width, height: x.height });

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
