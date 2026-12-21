import type { ImpositionInput, ImpositionResult, Layout, Orientation, PlacedItem, Size } from './types';
import { round } from './units';

const EPS = 1e-6;

/** Wymiar użytku brutto (ze spadem) w podanej orientacji. */
function bruttoFor(item: Size, bleed: number, orientation: Orientation): Size {
  const w = item.width + 2 * bleed;
  const h = item.height + 2 * bleed;
  return orientation === 'portrait' ? { width: w, height: h } : { width: h, height: w };
}

/** Ile elementów o kroku `pitch` mieści się na odcinku `space`, gdy element ma wymiar `size` (ostatni bez odstępu). */
function fitCount(space: number, size: number, gutter: number): number {
  if (size <= 0 || space + EPS < size) return 0;
  return Math.floor((space + gutter + EPS) / (size + gutter));
}

interface Grid {
  x: number;
  y: number;
  cols: number;
  rows: number;
  cell: Size;
  gutter: number;
  orientation: Orientation;
}

function grid(x: number, y: number, cols: number, rows: number, cell: Size, gutter: number, orientation: Orientation): Grid {
  return { x, y, cols, rows, cell, gutter, orientation };
}

function placeGrids(grids: Grid[], limit: number): PlacedItem[] {
  const items: PlacedItem[] = [];
  for (const { x, y, cols, rows, cell, gutter, orientation } of grids) {
    for (let r = 0; r < rows && items.length < limit; r++) {
      for (let c = 0; c < cols && items.length < limit; c++) {
        items.push({ x: x + c * (cell.width + gutter), y: y + r * (cell.height + gutter), ...cell, orientation });
      }
    }
  }
  return items;
}

type Candidate = Layout & { grids: Grid[] };

function finalizeLayout(
  strategy: Layout['strategy'],
  grids: Grid[],
  columns: number,
  rows: number,
  printable: Size,
  itemNet: Size,
  originX: number,
  originY: number,
  sheet: Size,
): Candidate {
  const ups = grids.reduce((sum, g) => sum + g.cols * g.rows, 0);
  let maxX = originX;
  let maxY = originY;
  for (const g of grids) {
    if (!g.cols || !g.rows) continue;
    maxX = Math.max(maxX, g.x + g.cols * (g.cell.width + g.gutter) - g.gutter);
    maxY = Math.max(maxY, g.y + g.rows * (g.cell.height + g.gutter) - g.gutter);
  }
  const usedArea: Size = { width: round(maxX - originX, 3), height: round(maxY - originY, 3) };
  const filled = grids.filter((g) => g.cols > 0 && g.rows > 0);
  const portrait = filled.filter((g) => g.orientation === 'portrait').reduce((n, g) => n + g.cols * g.rows, 0);
  const netArea = ups * itemNet.width * itemNet.height;
  // Wykorzystanie i odpad liczymy od całego arkusza (z marginesami i chwytem) – za taki papier płaci drukarnia.
  const sheetArea = sheet.width * sheet.height;
  return {
    strategy,
    ups,
    columns,
    rows,
    items: [],
    grids,
    utilization: sheetArea > 0 ? round(netArea / sheetArea, 4) : 0,
    wasteArea: round(Math.max(0, sheetArea - netArea), 1),
    usedArea,
    leftover: {
      right: round(Math.max(0, printable.width - usedArea.width), 3),
      bottom: round(Math.max(0, printable.height - usedArea.height), 3),
    },
    blocks: filled.length,
    rotated: Math.min(portrait, ups - portrait),
    // Linie cięcia liczymy dopiero dla układów, które zostają w wyniku (withCuts) – przy tysiącach wariantów
    // układu mieszanego liczenie ich dla każdego z osobna potrafiło zawiesić stronę.
    cuts: 0,
  };
}

/** Uzupełnia liczbę cięć gilotyną w gotowym układzie. */
function withCuts(layout: Candidate, itemNet: Size, sheet: Size): Candidate {
  const filled = layout.grids.filter((g) => g.cols > 0 && g.rows > 0);
  const first = filled[0];
  const twoBleeds = first ? first.cell.width - (first.orientation === 'portrait' ? itemNet.width : itemNet.height) : 0;
  return { ...layout, cuts: countCuts(filled, twoBleeds, sheet) };
}

/**
 * Linie cięcia gilotyną: różne położenia krawędzi użytków netto w pionie i w poziomie (liczone z bloków,
 * więc działa też przy tysiącach użytków, bez rysowania każdego). Spad = (brutto − netto) / 2.
 * Linia na samej krawędzi arkusza nie jest cięciem (użytki dochodzą do brzegu – nie ma tam czego odcinać).
 */
function countCuts(grids: Grid[], twoBleeds: number, sheet: Size): number {
  const bleed = Math.max(0, twoBleeds / 2);
  const xs = new Set<number>();
  const ys = new Set<number>();
  const addX = (x: number) => {
    if (x > 0.005 && x < sheet.width - 0.005) xs.add(round(x, 2));
  };
  const addY = (y: number) => {
    if (y > 0.005 && y < sheet.height - 0.005) ys.add(round(y, 2));
  };
  for (const g of grids) {
    for (let c = 0; c < g.cols; c++) {
      const x = g.x + c * (g.cell.width + g.gutter);
      addX(x + bleed);
      addX(x + g.cell.width - bleed);
    }
    for (let r = 0; r < g.rows; r++) {
      const y = g.y + r * (g.cell.height + g.gutter);
      addY(y + bleed);
      addY(y + g.cell.height - bleed);
    }
  }
  return xs.size + ys.size;
}

/** Prosty układ siatkowy w jednej orientacji. */
function gridLayout(
  input: ImpositionInput,
  printable: Size,
  originX: number,
  originY: number,
  orientation: Orientation,
): Candidate {
  const cell = bruttoFor(input.item, input.bleed, orientation);
  const cols = fitCount(printable.width, cell.width, input.gutter);
  const rows = fitCount(printable.height, cell.height, input.gutter);
  const grids = [grid(originX, originY, cols, rows, cell, input.gutter, orientation)];
  return finalizeLayout(
    orientation === 'portrait' ? 'grid-portrait' : 'grid-landscape',
    grids,
    cols,
    rows,
    printable,
    input.item,
    originX,
    originY,
    input.sheet,
  );
}

/**
 * Układ mieszany (gilotynowy): główna siatka w orientacji A, a w pozostałym pasku
 * (prawym lub dolnym) użytki w orientacji B. Sprawdzamy wszystkie liczby kolumn/wierszy
 * głównej siatki, bo czasem opłaca się oddać jedną kolumnę, żeby zmieścić więcej w pasku.
 */
function mixedLayouts(input: ImpositionInput, printable: Size, originX: number, originY: number): Candidate[] {
  const g = input.gutter;
  const results: Candidate[] = [];
  const orientations: Orientation[] = ['portrait', 'landscape'];

  for (const main of orientations) {
    const other: Orientation = main === 'portrait' ? 'landscape' : 'portrait';
    const a = bruttoFor(input.item, input.bleed, main);
    const b = bruttoFor(input.item, input.bleed, other);
    const maxCols = fitCount(printable.width, a.width, g);
    const maxRows = fitCount(printable.height, a.height, g);
    if (maxCols === 0 || maxRows === 0) continue;

    // Wariant 1: pasek po prawej (pełna wysokość), główna siatka ma `cols` kolumn.
    for (let cols = 1; cols <= maxCols; cols++) {
      const usedW = cols * a.width + (cols - 1) * g;
      const stripW = printable.width - usedW - g;
      const sCols = fitCount(stripW, b.width, g);
      const sRows = fitCount(printable.height, b.height, g);
      if (sCols * sRows === 0) continue;
      const grids = [
        grid(originX, originY, cols, maxRows, a, g, main),
        grid(originX + usedW + g, originY, sCols, sRows, b, g, other),
      ];
      results.push(finalizeLayout('mixed', grids, cols + sCols, Math.max(maxRows, sRows), printable, input.item, originX, originY, input.sheet));
    }

    // Wariant 2: pasek na dole (pełna szerokość), główna siatka ma `rows` wierszy.
    for (let rows = 1; rows <= maxRows; rows++) {
      const usedH = rows * a.height + (rows - 1) * g;
      const stripH = printable.height - usedH - g;
      const sRows = fitCount(stripH, b.height, g);
      const sCols = fitCount(printable.width, b.width, g);
      if (sCols * sRows === 0) continue;
      const grids = [
        grid(originX, originY, maxCols, rows, a, g, main),
        grid(originX, originY + usedH + g, sCols, sRows, b, g, other),
      ];
      results.push(finalizeLayout('mixed', grids, Math.max(maxCols, sCols), rows + sRows, printable, input.item, originX, originY, input.sheet));
    }
  }
  return results;
}

/**
 * Optymalny układ gilotynowy (mieszany): największa liczba użytków, jaką da się ułożyć tak, żeby arkusz dało się
 * pociąć gilotyną – każde cięcie biegnie przez cały kawałek papieru. Kawałek dzielimy pionowo albo poziomo
 * w miejscu, które jest sumą szerokości użytków w obu orientacjach (punkty rastra), a w każdym kawałku układamy
 * zwykłą siatkę w jednej z orientacji. Przy remisie wybieramy układ z mniejszą liczbą bloków (prostsze cięcie).
 * Długości liczymy razem z odstępem po każdym użytku, więc podział nie zostawia podwójnego odstępu.
 * Zwraca null, gdy przeszukanie byłoby zbyt kosztowne (bardzo małe użytki na dużym arkuszu) – wtedy wystarcza
 * prostszy układ z jednym paskiem (mixedLayouts).
 */
const GUILLOTINE_BUDGET = 3_000_000;
/** Tyle układów najwyżej zwraca calculateImposition (posortowane od najlepszego). */
const MAX_CANDIDATES = 40;

function guillotineLayout(input: ImpositionInput, printable: Size, originX: number, originY: number): Candidate | null {
  const g = input.gutter;
  const a = bruttoFor(input.item, input.bleed, 'portrait');
  const A = { w: a.width + g, h: a.height + g };
  const L0 = printable.width + g;
  const M0 = printable.height + g;
  if (A.w <= 0 || A.h <= 0 || L0 <= 0 || M0 <= 0) return null;
  const q = (v: number) => Math.round(v * 1000) / 1000;
  // Punkty rastra: sumy szerokości użytków w obu orientacjach (i·A + j·B), nie dłuższe niż odcinek.
  const raster = (len: number, s1: number, s2: number): number[] | null => {
    const set = new Set<number>([0]);
    for (let i = 0; i * s1 <= len + EPS; i++) {
      for (let j = 0; i * s1 + j * s2 <= len + EPS; j++) {
        set.add(q(i * s1 + j * s2));
        if (set.size > 2500) return null;
      }
    }
    return [...set].sort((x, y) => x - y);
  };
  const PW = raster(L0, A.w, A.h);
  const PH = raster(M0, A.h, A.w);
  if (!PW || !PH || PW.length < 2 || PH.length < 2) return null;
  const nW = PW.length;
  const nH = PH.length;
  if (nW * nH * (nW + nH) > GUILLOTINE_BUDGET * 2) return null;
  // Największy punkt rastra nie większy niż `len` (indeks).
  const down = (P: number[], len: number) => {
    let lo = 0;
    let hi = P.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (P[mid]! <= len + EPS) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };
  const fit = (len: number, step: number) => Math.floor(len / step + EPS);
  const size = nW * nH;
  const ups = new Int32Array(size);
  const blocks = new Int32Array(size);
  // Wybór: 0 = siatka pionowa, 1 = siatka pozioma, 2 = cięcie pionowe w PW[arg], 3 = cięcie poziome w PH[arg].
  const kind = new Uint8Array(size);
  const arg = new Int32Array(size);
  for (let wi = 0; wi < nW; wi++) {
    const L = PW[wi]!;
    for (let hi = 0; hi < nH; hi++) {
      const M = PH[hi]!;
      const k = wi * nH + hi;
      const pu = fit(L, A.w) * fit(M, A.h);
      const lu = fit(L, A.h) * fit(M, A.w);
      let best = pu >= lu ? pu : lu;
      let bestBlocks = best > 0 ? 1 : 0;
      let bestKind = pu >= lu ? 0 : 1;
      let bestArg = 0;
      for (let xi = 1; xi < wi && PW[xi]! <= L / 2 + EPS; xi++) {
        const r = down(PW, L - PW[xi]!);
        const k1 = xi * nH + hi;
        const k2 = r * nH + hi;
        const u = ups[k1]! + ups[k2]!;
        const b = blocks[k1]! + blocks[k2]!;
        if (u > best || (u === best && u > 0 && b < bestBlocks)) {
          best = u;
          bestBlocks = b;
          bestKind = 2;
          bestArg = xi;
        }
      }
      for (let yi = 1; yi < hi && PH[yi]! <= M / 2 + EPS; yi++) {
        const r = down(PH, M - PH[yi]!);
        const k1 = wi * nH + yi;
        const k2 = wi * nH + r;
        const u = ups[k1]! + ups[k2]!;
        const b = blocks[k1]! + blocks[k2]!;
        if (u > best || (u === best && u > 0 && b < bestBlocks)) {
          best = u;
          bestBlocks = b;
          bestKind = 3;
          bestArg = yi;
        }
      }
      ups[k] = best;
      blocks[k] = bestBlocks;
      kind[k] = bestKind;
      arg[k] = bestArg;
    }
  }
  const grids: Grid[] = [];
  const build = (wi: number, hi: number, x: number, y: number): void => {
    const k = wi * nH + hi;
    if (!ups[k]) return;
    const L = PW[wi]!;
    const M = PH[hi]!;
    if (kind[k] === 0 || kind[k] === 1) {
      const o: Orientation = kind[k] === 0 ? 'portrait' : 'landscape';
      const cell = bruttoFor(input.item, input.bleed, o);
      grids.push(grid(x, y, fit(L, cell.width + g), fit(M, cell.height + g), cell, g, o));
    } else if (kind[k] === 2) {
      const xi = arg[k]!;
      build(xi, hi, x, y);
      build(down(PW, L - PW[xi]!), hi, x + PW[xi]!, y);
    } else {
      const yi = arg[k]!;
      build(wi, yi, x, y);
      build(wi, down(PH, M - PH[yi]!), x, y + PH[yi]!);
    }
  };
  build(nW - 1, nH - 1, originX, originY);
  if (new Set(grids.map((x) => x.orientation)).size < 2) return null;
  return finalizeLayout('mixed', grids, 0, 0, printable, input.item, originX, originY, input.sheet);
}

/** Porównanie układów: więcej użytków > prostszy układ (siatka przed mieszanym, mniej bloków) > mniejszy odpad. */
export function compareLayouts(x: Layout, y: Layout): number {
  if (y.ups !== x.ups) return y.ups - x.ups;
  const simple = (l: Layout) => (l.strategy === 'mixed' ? 1 : 0);
  if (simple(x) !== simple(y)) return simple(x) - simple(y);
  if ((x.blocks ?? 1) !== (y.blocks ?? 1)) return (x.blocks ?? 1) - (y.blocks ?? 1);
  return y.utilization - x.utilization;
}

/** Główna funkcja: oblicza najlepsze ułożenie użytków na arkuszu. */
export function calculateImposition(input: ImpositionInput, previewLimit?: number): ImpositionResult {
  const m = input.margins;
  const printable: Size = {
    width: Math.max(0, input.sheet.width - m.left - m.right),
    height: Math.max(0, input.sheet.height - m.top - m.bottom),
  };
  const itemWithBleed = bruttoFor(input.item, input.bleed, 'portrait');
  const pitch: Size = { width: itemWithBleed.width + input.gutter, height: itemWithBleed.height + input.gutter };

  const positiveSize = (size: Size) =>
    [size.width, size.height].every((value) => Number.isFinite(value) && value >= 1 && value <= 10000);
  if (!positiveSize(input.item) || !positiveSize(input.sheet) ||
      ![input.bleed, input.gutter, m.left, m.right, m.top, m.bottom].every((value) => Number.isFinite(value) && value >= 0)) {
    return { input, printableArea: printable, itemWithBleed, pitch, best: null, candidates: [] };
  }
  const candidates: Candidate[] = [];
  const originX = m.left;
  const originY = m.top;

  const orientations: Orientation[] = input.forceOrientation ? [input.forceOrientation] : ['portrait', 'landscape'];
  for (const o of orientations) {
    const l = gridLayout(input, printable, originX, originY, o);
    if (l.ups > 0) candidates.push(l);
  }
  if (input.allowMixed && !input.forceOrientation) {
    for (const l of mixedLayouts(input, printable, originX, originY)) {
      if (l.ups > 0) candidates.push(l);
    }
    const optimal = guillotineLayout(input, printable, originX, originY);
    if (optimal && optimal.ups > 0) candidates.push(optimal);
  }

  // Usuwamy duplikaty (ten sam ups + strategia + utilization) i sortujemy.
  const seen = new Set<string>();
  const unique = candidates.filter((l) => {
    const key = `${l.strategy}:${l.ups}:${l.columns}x${l.rows}:${l.utilization}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  unique.sort(compareLayouts);
  // W wyniku zostaje najlepszy układ i najbliższe mu warianty; dopiero dla nich liczymy cięcia.
  const kept = unique.slice(0, MAX_CANDIDATES).map((l) => withCuts(l, input.item, input.sheet));

  const layouts = kept.map(({ grids, ...layout }, index) => ({
    ...layout,
    items: placeGrids(grids, previewLimit === undefined ? layout.ups : index === 0 && layout.ups <= previewLimit ? previewLimit : 0),
  }));

  return {
    input,
    printableArea: printable,
    itemWithBleed,
    pitch,
    best: layouts[0] ?? null,
    candidates: layouts,
  };
}

/**
 * Szybka wersja: tylko liczba użytków (bez geometrii). Przydatna do porównywania wielu formatów arkusza.
 */
export function upsOnSheet(input: ImpositionInput): number {
  return calculateImposition(input, 0).best?.ups ?? 0;
}
