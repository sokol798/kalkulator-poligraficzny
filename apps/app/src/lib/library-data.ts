/** Wbudowane arkusze i formaty widoczne w bibliotece i w arkuszach wyboru. */
import type { Size } from '@printcalc/core';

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

/** Serie formatów (produktów netto). */
export const FORMAT_SERIES = [
  { key: 'A', label: 'Seria A' },
  { key: 'B', label: 'Seria B' },
  { key: 'C', label: 'Seria C (koperty)' },
  { key: 'leaflet', label: 'Ulotki i foldery' },
  { key: 'card', label: 'Wizytówki i karty' },
  { key: 'square', label: 'Kwadraty' },
  { key: 'poster', label: 'Plakaty' },
  { key: 'other', label: 'Inne' },
] as const;
export type FormatSeries = (typeof FORMAT_SERIES)[number]['key'];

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
  /** Seria na liście (brak = własny format). */
  series?: FormatSeries;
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
  sheet('sh-a3plus', 'A3+', 329, 483, 'A', 'digital', 5),
  sheet('sh-a3', 'A3', 297, 420, 'A', 'digital', 5),
  sheet('sh-a4', 'A4', 210, 297, 'A', 'digital', 5),
  // Seria B – formaty drukarskie stosowane w Polsce (B1 = 700 × 1000)
  sheet('sh-b0', 'B0', 1000, 1414, 'B', 'large', 15),
  sheet('sh-b1', 'B1', 700, 1000, 'B', 'offset', 12),
  sheet('sh-b2', 'B2', 500, 700, 'B', 'offset', 10),
  sheet('sh-b3', 'B3', 350, 500, 'B', 'offset', 8),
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
  sheet('sh-sra3plus', 'SRA3+', 330, 487, 'SRA', 'digital', 5),
  sheet('sh-sra3', 'SRA3', 320, 450, 'SRA', 'digital', 5),
  sheet('sh-sra4', 'SRA4', 225, 320, 'SRA', 'digital', 5),
  // Formaty handlowe papierni i drukarni
  sheet('sh-1000x1400', '1000 × 1400', 1000, 1400, 'trade', 'large', 15),
  sheet('sh-720x1020', '720 × 1020', 720, 1020, 'trade', 'offset', 12),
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

function fmt(id: string, name: string, width: number, height: number, series: FormatSeries, bleed: number | null = null): LibraryFormat {
  return { id, name, width, height, bleed, series, builtin: true };
}

export const BUILTIN_FORMATS: LibraryFormat[] = [
  // Seria A
  fmt('f-a0', 'A0', 841, 1189, 'A'),
  fmt('f-a1', 'A1', 594, 841, 'A'),
  fmt('f-a2', 'A2', 420, 594, 'A'),
  fmt('f-a3', 'A3', 297, 420, 'A'),
  fmt('f-a4', 'A4', 210, 297, 'A'),
  fmt('f-a5', 'A5', 148, 210, 'A'),
  fmt('f-a6', 'A6', 105, 148, 'A'),
  fmt('f-a7', 'A7', 74, 105, 'A'),
  fmt('f-a8', 'A8', 52, 74, 'A'),
  // Seria B (ISO 216)
  fmt('f-b1', 'B1', 707, 1000, 'B'),
  fmt('f-b2', 'B2', 500, 707, 'B'),
  fmt('f-b3', 'B3', 353, 500, 'B'),
  fmt('f-b4', 'B4', 250, 353, 'B'),
  fmt('f-b5', 'B5', 176, 250, 'B'),
  fmt('f-b6', 'B6', 125, 176, 'B'),
  fmt('f-b7', 'B7', 88, 125, 'B'),
  // Seria C – koperty i druki do kopert
  fmt('f-c4', 'C4', 229, 324, 'C'),
  fmt('f-c5', 'C5', 162, 229, 'C'),
  fmt('f-c6', 'C6', 114, 162, 'C'),
  fmt('f-c65', 'C6/5', 114, 229, 'C'),
  fmt('f-dlk', 'DL koperta', 110, 220, 'C'),
  // Ulotki i foldery (wymiary netto po złożeniu i rozłożone)
  fmt('f-dl', 'DL', 99, 210, 'leaflet'),
  fmt('f-dl2', '2 × DL (A4 do złamania)', 198, 210, 'leaflet'),
  fmt('f-a4fold', 'A4 rozłożony (3 × DL)', 297, 210, 'leaflet'),
  fmt('f-a5fold', 'A5 rozłożony (2 × A6)', 210, 148, 'leaflet'),
  fmt('f-a4x2', 'A3 rozłożony (2 × A4)', 420, 297, 'leaflet'),
  // Wizytówki i karty
  fmt('f-wiz', 'Wizytówka 90 × 50', 90, 50, 'card', 2),
  fmt('f-wiz85', 'Wizytówka 85 × 55', 85, 55, 'card', 2),
  fmt('f-wiz9055', 'Wizytówka 90 × 55', 90, 55, 'card', 2),
  fmt('f-wiz-sq', 'Wizytówka kwadrat', 55, 55, 'card', 2),
  fmt('f-karta', 'Karta 86 × 54', 86, 54, 'card', 2),
  fmt('f-poczt', 'Pocztówka 100 × 150', 100, 150, 'card'),
  fmt('f-zaproszenie', 'Zaproszenie 120 × 170', 120, 170, 'card'),
  fmt('f-zakladka', 'Zakładka 50 × 200', 50, 200, 'card', 2),
  fmt('f-zawieszka', 'Zawieszka 50 × 90', 50, 90, 'card', 2),
  // Kwadraty
  fmt('f-kw100', '100 × 100', 100, 100, 'square'),
  fmt('f-kw120', '120 × 120', 120, 120, 'square'),
  fmt('f-kw148', '148 × 148', 148, 148, 'square'),
  fmt('f-kw150', '150 × 150', 150, 150, 'square'),
  fmt('f-kw200', '200 × 200', 200, 200, 'square'),
  fmt('f-kw210', '210 × 210', 210, 210, 'square'),
  fmt('f-kw297', '297 × 297', 297, 297, 'square'),
  // Plakaty (formaty drukarskie)
  fmt('f-plakat-b1', 'Plakat B1', 700, 1000, 'poster'),
  fmt('f-plakat-b2', 'Plakat B2', 500, 700, 'poster'),
  fmt('f-plakat-b3', 'Plakat B3', 350, 500, 'poster'),
  fmt('f-plakat-a1', 'Plakat A1', 594, 841, 'poster'),
  fmt('f-plakat-a2', 'Plakat A2', 420, 594, 'poster'),
  fmt('f-plakat-a3', 'Plakat A3', 297, 420, 'poster'),
  // Inne
  fmt('f-letter', 'US Letter', 216, 279, 'other'),
  fmt('f-legal', 'US Legal', 216, 356, 'other'),
  fmt('f-kalendarz', 'Kalendarz trójdzielny', 310, 810, 'other'),
  fmt('f-teczka', 'Teczka A4 (rozłożona)', 470, 330, 'other'),
];

/** Szybkie chipy w kalkulatorze. */
export const QUICK_FORMAT_IDS = ['f-a5', 'f-a4', 'f-a6', 'f-dl'];
export const QUICK_SHEET_IDS = ['sh-b1', 'sh-b2'];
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
