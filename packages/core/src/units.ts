/** Konwersje jednostek. Wewnętrznie wszystko w mm. */

export type LengthUnit = 'mm' | 'cm' | 'm' | 'in' | 'pt' | 'didot';

/**
 * Współczynniki do mm. `pt` = punkt DTP / PostScript (1/72 cala = 0,3528 mm), używany w programach graficznych.
 * `didot` = punkt typograficzny Didota (0,376065 mm), tradycyjna miara w polskiej typografii (1 cycero = 12 pt Didota).
 */
export const TO_MM: Record<LengthUnit, number> = {
  mm: 1,
  cm: 10,
  m: 1000,
  in: 25.4,
  pt: 25.4 / 72,
  didot: 0.376065,
};

export function toMm(value: number, unit: LengthUnit): number {
  return value * TO_MM[unit];
}

export function fromMm(valueMm: number, unit: LengthUnit): number {
  return valueMm / TO_MM[unit];
}

/**
 * Zaokrąglenie do `digits` miejsc po przecinku (bez błędów typu 0.1+0.2). Połówki idą w górę, tak jak
 * na fakturze: 8,165 → 8,17. Przed zaokrągleniem obcinamy „ogon” błędu ułamka (15 cyfr znaczących),
 * bo 8.165 * 100 to w komputerze 816.4999999999999.
 */
export function round(value: number, digits = 2): number {
  if (!Number.isFinite(value)) return value;
  const f = 10 ** digits;
  return Math.round(Number((value * f).toPrecision(15))) / f;
}

/** Formatowanie wymiaru "210 × 297 mm". */
export function formatSize(size: { width: number; height: number }, unit: LengthUnit = 'mm', digits = 1): string {
  const w = round(fromMm(size.width, unit), digits);
  const h = round(fromMm(size.height, unit), digits);
  return `${trimZeros(w)} × ${trimZeros(h)} ${unit}`;
}

function trimZeros(n: number): string {
  return Number.isInteger(n) ? String(n) : String(n).replace(/\.?0+$/, '');
}

/** Powierzchnia prostokąta w m² (wymiary w mm). */
export function areaM2(size: { width: number; height: number }): number {
  return (size.width * size.height) / 1_000_000;
}

/* ——— Rozdzielczość: DPI ↔ piksele ——— */

/**
 * Liczba pikseli na długość `mm` przy rozdzielczości `dpi`, zaokrąglona do najbliższej całości –
 * tak jak w programach graficznych i tabelach formatów (A4 w 300 dpi = 2480 × 3508 px).
 */
export function mmToPx(mm: number, dpi: number): number {
  return Math.round(round((mm / 25.4) * dpi, 6));
}

/** Długość w mm, którą zajmie `px` pikseli przy rozdzielczości `dpi`. */
export function pxToMm(px: number, dpi: number): number {
  return (px / dpi) * 25.4;
}

/** Efektywna rozdzielczość obrazu o `px` pikselach rozciągniętego na `mm` milimetrów. */
export function effectiveDpi(px: number, mm: number): number {
  return mm > 0 ? (px / mm) * 25.4 : 0;
}
