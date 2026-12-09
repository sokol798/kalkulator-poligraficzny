/**
 * Produkcja i wycena: liczba cięć na gilotynie, wycena zlecenia (netto/brutto/za sztukę), papier kg ↔ arkusze.
 */
import type { Layout } from './types';
import { round } from './units';

/**
 * Szacunkowa liczba cięć gilotyną dla układu: liczba różnych linii cięcia pionowych + poziomych
 * (krawędzie użytków netto). Przy spadzie lub odstępie sąsiednie użytki wymagają dwóch cięć.
 */
export function guillotineCuts(layout: Layout | null, bleed: number): number {
  if (!layout || layout.ups === 0) return 0;
  const xs = new Set<number>();
  const ys = new Set<number>();
  if (layout.items.length) {
    for (const it of layout.items) {
      xs.add(round(it.x + bleed, 2));
      xs.add(round(it.x + it.width - bleed, 2));
      ys.add(round(it.y + bleed, 2));
      ys.add(round(it.y + it.height - bleed, 2));
    }
    return xs.size + ys.size;
  }
  // Bez geometrii (bardzo dużo użytków): wzór dla siatki.
  const shared = bleed === 0;
  return shared ? layout.columns + 1 + layout.rows + 1 : 2 * layout.columns + 2 * layout.rows;
}

export interface QuoteInput {
  sheets: number;
  quantity: number;
  /** Koszt papieru (zł) lub 0. */
  paperCost: number;
  /** Druk za jedną stronę arkusza (zł) – przelot / klik. */
  printPerSheet: number;
  /** Liczba zadrukowanych stron arkusza: 1 – jednostronnie, 2 – dwustronnie (awers + rewers). Domyślnie 1. */
  sides?: 1 | 2;
  /** Przygotowanie (płyty, ustawienie maszyny), zł jednorazowo. */
  setupCost: number;
  /** Obróbka / uszlachetnienie, zł za całe zlecenie. */
  finishingCost: number;
  /** Narzut / marża w % od kosztu. */
  marginPercent: number;
  /** Stawka VAT w %. */
  vatPercent: number;
}

export interface QuoteResult {
  printCost: number;
  totalCost: number;
  margin: number;
  net: number;
  vat: number;
  gross: number;
  netPerPiece: number;
  grossPerPiece: number;
}

export function calculateQuote(q: QuoteInput): QuoteResult {
  const printCost = q.sheets * (q.sides === 2 ? 2 : 1) * Math.max(0, q.printPerSheet);
  const totalCost = Math.max(0, q.paperCost) + printCost + Math.max(0, q.setupCost) + Math.max(0, q.finishingCost);
  const margin = (totalCost * Math.max(0, q.marginPercent)) / 100;
  const net = totalCost + margin;
  const vat = (net * Math.max(0, q.vatPercent)) / 100;
  const gross = net + vat;
  const per = (v: number) => (q.quantity > 0 ? round(v / q.quantity, 4) : 0);
  return {
    printCost: round(printCost, 2),
    totalCost: round(totalCost, 2),
    margin: round(margin, 2),
    net: round(net, 2),
    vat: round(vat, 2),
    gross: round(gross, 2),
    netPerPiece: per(net),
    grossPerPiece: per(gross),
  };
}

/** Masa jednego arkusza (g). */
export function sheetWeightG(widthMm: number, heightMm: number, grammage: number): number {
  return ((widthMm * heightMm) / 1_000_000) * grammage;
}

/** Ile arkuszy waży `kg` kilogramów (zaokrąglone w dół). */
export function sheetsInKg(kg: number, widthMm: number, heightMm: number, grammage: number): number {
  const g = sheetWeightG(widthMm, heightMm, grammage);
  return g > 0 ? Math.floor((kg * 1000) / g + 1e-9) : 0;
}

/** Grubość papieru w mikrometrach: gramatura × wolumen (cm³/g). */
export function paperThicknessUm(grammage: number, bulk: number): number {
  return round(grammage * bulk, 1);
}
