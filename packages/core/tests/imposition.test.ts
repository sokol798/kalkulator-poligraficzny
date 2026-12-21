import { describe, expect, it } from 'vitest';
import { calculateImposition, type ImpositionInput } from '../src';

const noMargins = { top: 0, right: 0, bottom: 0, left: 0 };

function base(partial: Partial<ImpositionInput> = {}): ImpositionInput {
  return {
    sheet: { width: 320, height: 450 },
    item: { width: 90, height: 50 },
    bleed: 0,
    gutter: 0,
    margins: noMargins,
    allowMixed: true,
    ...partial,
  };
}

describe('calculateImposition – siatka', () => {
  it('A4 na SRA3 bez spadu: 2 użytki', () => {
    const r = calculateImposition(base({ item: { width: 210, height: 297 } }));
    expect(r.best?.ups).toBe(2);
  });

  it('A4 ze spadem 3 mm na SRA3: nadal 2 użytki', () => {
    const r = calculateImposition(base({ item: { width: 210, height: 297 }, bleed: 3 }));
    expect(r.best?.ups).toBe(2);
    expect(r.itemWithBleed).toEqual({ width: 216, height: 303 });
  });

  it('A4 na B1 (707×1000): 9 użytków bez spadu (3×3)', () => {
    const r = calculateImposition(base({ sheet: { width: 707, height: 1000 }, item: { width: 210, height: 297 } }));
    expect(r.best?.ups).toBe(9);
  });

  it('A4 ze spadem 3 i łapką 10 mm na B1: 6 użytków (3×2 w poziomie)', () => {
    const r = calculateImposition(
      base({ sheet: { width: 707, height: 1000 }, item: { width: 210, height: 297 }, bleed: 3, margins: { top: 10, right: 5, bottom: 5, left: 5 } }),
    );
    // zadruk 697×985: pion 3×3=9? 216*3=648 ≤697, 303*3=909 ≤985 → 9
    expect(r.best?.ups).toBe(9);
  });

  it('wizytówki 90×50 ze spadem 2 i odstępem 2 na SRA3 z marginesem 10', () => {
    const r = calculateImposition(
      base({ bleed: 2, gutter: 2, margins: { top: 10, right: 10, bottom: 10, left: 10 } }),
    );
    // zadruk 300×430, brutto 94×54 pitch 96×56 → pion: 3×7=21; poziom (54×94): 5×4=20; mieszany może dać więcej
    expect(r.best?.ups).toBeGreaterThanOrEqual(21);
    expect(r.candidates[0]).toBe(r.best);
  });

  it('użytek większy od arkusza → brak układu', () => {
    const r = calculateImposition(base({ item: { width: 400, height: 500 } }));
    expect(r.best).toBeNull();
    expect(r.candidates).toHaveLength(0);
  });

  it('forceOrientation ogranicza kandydatów', () => {
    const r = calculateImposition(base({ item: { width: 210, height: 297 }, forceOrientation: 'landscape' }));
    expect(r.candidates.every((c) => c.strategy === 'grid-landscape')).toBe(true);
    expect(r.best?.ups).toBe(2); // 297 szer. na 320 → 1 kolumna, 450/210 → 2 wiersze
  });
});

describe('calculateImposition – układ mieszany', () => {
  it('mieszany daje więcej niż czysta siatka w klasycznym przypadku', () => {
    // Arkusz 500×700, użytek 200×150: siatka pion (200×150): 2×4=8; poziom (150×200): 3×3=9; mieszany: 3 kolumny×3 wiersze poziom (450×600) + pasek dolny 100 → nic; pasek prawy 50 → nic.
    // Lepszy przykład: 700×1000, użytek 300×200.
    const r = calculateImposition(base({ sheet: { width: 700, height: 1000 }, item: { width: 300, height: 200 } }));
    // pion 300×200: 2×5=10; poziom 200×300: 3×3=9; mieszany: 2 kolumny pion (600) ×5 + pasek 100 → nic;
    // 1 kolumna pion (300×200)×5=5 + pasek 400 szer: poziom 200×300 → 2×3=6 → 11
    expect(r.best?.ups).toBe(11);
    expect(r.best?.strategy).toBe('mixed');
  });

  it('allowMixed=false wyłącza układ mieszany', () => {
    const r = calculateImposition(base({ sheet: { width: 700, height: 1000 }, item: { width: 300, height: 200 }, allowMixed: false }));
    expect(r.best?.ups).toBe(10);
    expect(r.candidates.every((c) => c.strategy !== 'mixed')).toBe(true);
  });

  it('ułożenie proste i mieszane: wizytówki 90 × 50 na SRA3 – 21 i 24 szt.', () => {
    const job = { sheet: { width: 320, height: 450 }, item: { width: 90, height: 50 }, bleed: 3, margins: { top: 5, right: 5, bottom: 5, left: 5 } };
    const simple = calculateImposition(base({ ...job, allowMixed: false }));
    const mixed = calculateImposition(base({ ...job, allowMixed: true }));
    expect(simple.best?.ups).toBe(21);
    expect(simple.best?.strategy).not.toBe('mixed');
    expect(mixed.best?.ups).toBe(24);
    expect(mixed.best?.strategy).toBe('mixed');
    expect(mixed.best?.rotated).toBeGreaterThan(0);
  });

  it('układ mieszany jest najlepszym układem gilotynowym (porównanie z pełnym przeszukaniem)', () => {
    // Niezależne, wolne przeszukanie wszystkich cięć gilotyną (rekurencja z pamięcią) – wzorzec do porównania.
    const reference = (W: number, H: number, a: number, b: number): number => {
      const memo = new Map<string, number>();
      const fit = (s: number, x: number) => Math.floor(s / x + 1e-9);
      const cuts = (len: number) => {
        const set = new Set<number>();
        for (let i = 0; i * a <= len; i++) for (let j = 0; i * a + j * b <= len; j++) if (i * a + j * b > 0 && i * a + j * b < len) set.add(i * a + j * b);
        return [...set];
      };
      const f = (w: number, h: number): number => {
        const key = `${w}x${h}`;
        const known = memo.get(key);
        if (known !== undefined) return known;
        let r = Math.max(fit(w, a) * fit(h, b), fit(w, b) * fit(h, a));
        for (const x of cuts(w)) r = Math.max(r, f(x, h) + f(w - x, h));
        for (const y of cuts(h)) r = Math.max(r, f(w, y) + f(w, h - y));
        memo.set(key, r);
        return r;
      };
      return f(W, H);
    };
    const sheets = [[690, 983], [440, 685], [310, 440], [287, 410], [697, 983]] as const;
    const items = [[96, 56], [90, 50], [111, 154], [80, 111], [106, 156], [126, 206], [62, 90]] as const;
    for (const [w, h] of sheets) {
      for (const [iw, ih] of items) {
        const r = calculateImposition(base({ sheet: { width: w, height: h }, item: { width: iw, height: ih }, bleed: 0, allowMixed: true }), 0);
        expect(r.best?.ups, `${iw}×${ih} na ${w}×${h}`).toBe(reference(w, h, iw, ih));
      }
    }
  });

  it('użytki w układzie mieszanym nie nachodzą na siebie i mieszczą się w polu zadruku', () => {
    const margins = { top: 12, right: 5, bottom: 5, left: 5 };
    for (const [w, h] of [[148, 210], [105, 148], [90, 50], [85, 55], [100, 150], [74, 105], [120, 200], [114, 162]] as const) {
      for (const [sw, sh] of [[707, 1000], [700, 1000], [500, 707], [320, 450], [450, 640]] as const) {
        const r = calculateImposition(base({ sheet: { width: sw, height: sh }, item: { width: w, height: h }, bleed: 3, gutter: 2, margins, allowMixed: true }));
        const items = r.best?.items ?? [];
        expect(items.length).toBe(r.best?.ups ?? 0);
        for (const it of items) {
          expect(it.x).toBeGreaterThanOrEqual(margins.left - 1e-6);
          expect(it.y).toBeGreaterThanOrEqual(margins.top - 1e-6);
          expect(it.x + it.width).toBeLessThanOrEqual(sw - margins.right + 1e-6);
          expect(it.y + it.height).toBeLessThanOrEqual(sh - margins.bottom + 1e-6);
        }
        for (let i = 0; i < items.length; i++) {
          for (let j = i + 1; j < items.length; j++) {
            const p = items[i]!;
            const q = items[j]!;
            const overlap = p.x < q.x + q.width - 1e-6 && q.x < p.x + p.width - 1e-6 && p.y < q.y + q.height - 1e-6 && q.y < p.y + p.height - 1e-6;
            expect(overlap).toBe(false);
          }
        }
      }
    }
  });

  it('bardzo małe użytki na dużym arkuszu liczą się szybko', () => {
    const t = performance.now();
    const r = calculateImposition(base({ sheet: { width: 1000, height: 1400 }, item: { width: 20, height: 10 }, bleed: 1, allowMixed: true }), 0);
    expect(r.best?.ups).toBeGreaterThan(5000);
    expect(performance.now() - t).toBeLessThan(1500);
  });

  it('użytki 1 × 1 mm na arkuszu 10 × 10 m z układem mieszanym nie zawieszają obliczeń', () => {
    const start = performance.now();
    const r = calculateImposition({ sheet: { width: 10000, height: 10000 }, item: { width: 1, height: 1 }, bleed: 0, gutter: 0, margins: { top: 0, right: 0, bottom: 0, left: 0 }, allowMixed: true }, 400);
    expect(r.best?.ups).toBe(100_000_000);
    expect(performance.now() - start).toBeLessThan(2000);
  });
  it('układ mieszany nigdy nie daje mniej użytków niż prosty', () => {
    for (const [w, h] of [[148, 210], [210, 297], [105, 148], [99, 210], [90, 50], [100, 150], [55, 85]] as const) {
      for (const [sw, sh] of [[707, 1000], [500, 707], [320, 450], [297, 420], [330, 487]] as const) {
        const job = { sheet: { width: sw, height: sh }, item: { width: w, height: h }, bleed: 3 };
        const simple = calculateImposition(base({ ...job, allowMixed: false })).best?.ups ?? 0;
        const mixed = calculateImposition(base({ ...job, allowMixed: true })).best?.ups ?? 0;
        expect(mixed).toBeGreaterThanOrEqual(simple);
      }
    }
  });

  it('użytki nie nachodzą na siebie i mieszczą się w obszarze zadruku', () => {
    const input = base({
      sheet: { width: 700, height: 1000 },
      item: { width: 300, height: 200 },
      bleed: 3,
      gutter: 4,
      margins: { top: 12, right: 6, bottom: 6, left: 6 },
    });
    const r = calculateImposition(input);
    for (const layout of r.candidates) {
      for (const it of layout.items) {
        expect(it.x).toBeGreaterThanOrEqual(input.margins.left - 1e-6);
        expect(it.y).toBeGreaterThanOrEqual(input.margins.top - 1e-6);
        expect(it.x + it.width).toBeLessThanOrEqual(input.sheet.width - input.margins.right + 1e-6);
        expect(it.y + it.height).toBeLessThanOrEqual(input.sheet.height - input.margins.bottom + 1e-6);
      }
      for (let i = 0; i < layout.items.length; i++) {
        for (let j = i + 1; j < layout.items.length; j++) {
          const a = layout.items[i]!;
          const b = layout.items[j]!;
          const overlap =
            a.x < b.x + b.width - 1e-6 && b.x < a.x + a.width - 1e-6 && a.y < b.y + b.height - 1e-6 && b.y < a.y + a.height - 1e-6;
          expect(overlap).toBe(false);
        }
      }
    }
  });

  it('kandydaci są posortowani malejąco po liczbie użytków', () => {
    const r = calculateImposition(base({ bleed: 2, gutter: 2 }));
    for (let i = 1; i < r.candidates.length; i++) {
      expect(r.candidates[i - 1]!.ups).toBeGreaterThanOrEqual(r.candidates[i]!.ups);
    }
  });
});

describe('limity podglądu', () => {
  it('zachowuje liczbę użytków bez tworzenia geometrii', () => {
    const input = base({ sheet: { width: 10000, height: 10000 }, item: { width: 1, height: 1 }, forceOrientation: 'portrait' });
    const result = calculateImposition(input, 400);
    expect(result.best?.ups).toBe(100_000_000);
    expect(result.best?.items).toEqual([]);
    expect(result.best?.usedArea).toEqual(input.sheet);
  });

  it('pomija obliczenie dla wymiarów spoza dozwolonego zakresu', () => {
    expect(calculateImposition(base({ item: { width: 0.001, height: 1 } }), 400).best).toBeNull();
  });

  it('wybiera ten sam wariant w trybie porównania i podglądu', () => {
    const input = base({ gutter: 2, bleed: 3 });
    const preview = calculateImposition(input, 400);
    const comparison = calculateImposition(input, 0);
    expect(comparison.best).toEqual({ ...preview.best, items: [] });
  });
});
