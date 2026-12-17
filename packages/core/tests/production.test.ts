import { describe, expect, it } from 'vitest';
import { calculateImposition, calculateQuote, guillotineCuts, paperThicknessUm, sheetWeightG, sheetsInKg } from '../src';

const noMargins = { top: 0, right: 0, bottom: 0, left: 0 };

describe('cięcia gilotyną', () => {
  it('siatka bez spadu: wspólne linie (3 kolumny × 2 rzędy = 4 + 3 cięcia)', () => {
    const r = calculateImposition({ sheet: { width: 300, height: 200 }, item: { width: 100, height: 100 }, bleed: 0, gutter: 0, margins: noMargins, allowMixed: false, forceOrientation: 'portrait' });
    expect(guillotineCuts(r.best, 0)).toBe(7);
  });
  it('siatka ze spadem: każdy użytek obcinany osobno (2 × 3 + 2 × 2 = 10)', () => {
    const r = calculateImposition({ sheet: { width: 320, height: 220 }, item: { width: 100, height: 100 }, bleed: 3, gutter: 0, margins: noMargins, allowMixed: false, forceOrientation: 'portrait' });
    expect(r.best?.columns).toBe(3);
    expect(r.best?.rows).toBe(2);
    expect(guillotineCuts(r.best, 3)).toBe(10);
  });
  it('brak układu = 0 cięć', () => {
    expect(guillotineCuts(null, 3)).toBe(0);
  });
});

describe('wycena', () => {
  it('koszt, marża, VAT i cena za sztukę', () => {
    const q = calculateQuote({ sheets: 100, quantity: 1000, paperCost: 120, printPerSheet: 2, setupCost: 150, finishingCost: 30, marginPercent: 25, vatPercent: 23 });
    expect(q.printCost).toBe(200);
    expect(q.totalCost).toBe(500);
    expect(q.net).toBe(625);
    expect(q.gross).toBeCloseTo(768.75, 2);
    expect(q.netPerPiece).toBe(0.625);
  });
  it('druk dwustronny podwaja koszt druku, nie papieru', () => {
    const base = { sheets: 100, quantity: 1000, paperCost: 50, printPerSheet: 0.5, setupCost: 0, finishingCost: 0, marginPercent: 0, vatPercent: 0 };
    expect(calculateQuote(base).printCost).toBe(50);
    expect(calculateQuote({ ...base, sides: 2 }).printCost).toBe(100);
    expect(calculateQuote({ ...base, sides: 2 }).totalCost).toBe(150);
  });
  it('zerowy nakład nie dzieli przez zero', () => {
    expect(calculateQuote({ sheets: 0, quantity: 0, paperCost: 0, printPerSheet: 1, setupCost: 10, finishingCost: 0, marginPercent: 0, vatPercent: 23 }).grossPerPiece).toBe(0);
  });
});

describe('papier', () => {
  it('dane kontrolne: arkusz 0,5 m² (500 × 1000 mm) i 150 g/m² waży 75 g', () => {
    expect(sheetWeightG(500, 1000, 150)).toBeCloseTo(75, 6);
  });
  it('arkusz B1 707 × 1000, 130 g waży ok. 91,9 g; w 10 kg mieści się 108 arkuszy', () => {
    expect(sheetWeightG(707, 1000, 130)).toBeCloseTo(91.91, 2);
    expect(sheetsInKg(10, 707, 1000, 130)).toBe(108);
  });
  it('grubość: 130 g × wolumen 0,9 = 117 µm', () => {
    expect(paperThicknessUm(130, 0.9)).toBe(117);
  });
});

describe('wycena – kwoty zgadzają się co do grosza', () => {
  it('koszt + narzut = netto, netto + VAT = brutto', () => {
    for (const [paper, print, pct] of [[92.37, 0.385, 17.5], [115.43, 0.07, 33], [10.01, 1.115, 12.3]] as const) {
      const q = calculateQuote({ sheets: 209, quantity: 1000, paperCost: paper, printPerSheet: print, setupCost: 33.33, finishingCost: 0, marginPercent: pct, vatPercent: 23 });
      expect(Math.round((q.totalCost + q.margin) * 100)).toBe(Math.round(q.net * 100));
      expect(Math.round((q.net + q.vat) * 100)).toBe(Math.round(q.gross * 100));
    }
  });
});
