import { describe, expect, it } from 'vitest';
import { effectiveDpi, fromMm, mmToPx, pxToMm, toMm } from '../src';

describe('przeliczanie długości', () => {
  it('mm ↔ cm ↔ m', () => {
    expect(fromMm(1234, 'cm')).toBeCloseTo(123.4, 10);
    expect(fromMm(1234, 'm')).toBeCloseTo(1.234, 10);
    expect(toMm(2.5, 'm')).toBe(2500);
  });
  it('cale ↔ mm', () => {
    expect(toMm(1, 'in')).toBe(25.4);
    expect(fromMm(210, 'in')).toBeCloseTo(8.2677, 4);
  });
  it('punkty DTP i Didota', () => {
    expect(toMm(72, 'pt')).toBeCloseTo(25.4, 10);
    expect(toMm(12, 'pt')).toBeCloseTo(4.2333, 4);
    expect(toMm(12, 'didot')).toBeCloseTo(4.5128, 4); // 1 cycero
  });
});

describe('DPI ↔ piksele', () => {
  it('A4 w 300 dpi to 2481 × 3508 px', () => {
    expect(mmToPx(210, 300)).toBe(2481);
    expect(mmToPx(297, 300)).toBe(3508);
  });
  it('A4 ze spadem 3 mm w 300 dpi', () => {
    expect(mmToPx(216, 300)).toBe(2552);
    expect(mmToPx(303, 300)).toBe(3579);
  });
  it('1 cal przy 300 dpi to dokładnie 300 px', () => {
    expect(mmToPx(25.4, 300)).toBe(300);
    expect(pxToMm(300, 300)).toBeCloseTo(25.4, 10);
  });
  it('efektywna rozdzielczość zdjęcia na formacie', () => {
    expect(effectiveDpi(3000, 254)).toBeCloseTo(300, 10);
    expect(effectiveDpi(1200, 297)).toBeCloseTo(102.6, 1);
  });
});
