/**
 * Link do obliczenia: parametry w adresie (np. ?w=148&h=210&q=1000&s=sh-b1), żeby wynik można było
 * wkleić na forum albo wysłać klientowi. Otwarcie linku ustawia te same dane w kalkulatorze.
 */
import { SITE } from '@/config/site';
import { BUILTIN_SHEETS, QUANTITY_MAX } from '@/lib/library-data';
import { useAppStore, type CalcInputs, type CustomSheet } from '@/store/app-store';

type Params = Record<string, string | string[] | undefined>;

const num = (v: unknown, min: number, max: number): number | undefined => {
  const s = Array.isArray(v) ? v[0] : v;
  if (typeof s !== 'string' || s.trim() === '') return undefined;
  const n = Number(s.replace(',', '.'));
  return Number.isFinite(n) && n >= min && n <= max ? n : undefined;
};
const str = (v: unknown, re: RegExp): string | undefined => {
  const s = Array.isArray(v) ? v[0] : v;
  return typeof s === 'string' && re.test(s) ? s : undefined;
};

/**
 * Arkusz z WŁASNEJ biblioteki nadawcy: odbiorca takiego arkusza nie ma, więc zapisujemy w linku jego wymiary
 * i marginesy wprost (jak arkusz wpisany ręcznie), a nie wewnętrzny identyfikator.
 */
function ownSheetOf(i: CalcInputs): CustomSheet | null {
  if (i.customSheet || BUILTIN_SHEETS.some((s) => s.id === i.sheetId)) return null;
  const own = useAppStore.getState().sheets.find((s) => s.id === i.sheetId);
  return own ? { width: own.width, height: own.height, marginTop: own.marginTop, marginSides: own.marginSides } : null;
}

export function calcLink(i: CalcInputs): string {
  const ownSheet = ownSheetOf(i);
  const p = new URLSearchParams();
  p.set('w', String(i.width));
  p.set('h', String(i.height));
  if (i.formatId) p.set('f', i.formatId);
  p.set('b', String(i.bleed));
  p.set('q', String(i.quantity));
  const cs = i.customSheet ?? ownSheet ?? null;
  if (cs) p.set('cs', `${cs.width}x${cs.height}x${cs.marginTop}x${cs.marginSides}`);
  else p.set('s', i.sheetId);
  if (i.marginTop != null) p.set('m', String(i.marginTop));
  if (i.marginSides != null) p.set('ms', String(i.marginSides));
  // Ułożenie proste zapisujemy w linku; brak parametru = mieszane (tak działały starsze linki).
  if (i.layout === 'simple') p.set('u', 'p');
  p.set('g', String(i.grammage));
  if (i.wastePercent > 0) p.set('n', String(i.wastePercent));
  if (i.pricePerSheet > 0) p.set('p', String(i.pricePerSheet));
  // Wycena: druk za arkusz (pp), dwustronny (ps=2), przygotowanie (sc), obróbka (fc), narzut % (mp), VAT % (v).
  if ((i.printPerSheet ?? 0) > 0) p.set('pp', String(i.printPerSheet));
  if (i.printSides === 2) p.set('ps', '2');
  if ((i.setupCost ?? 0) > 0) p.set('sc', String(i.setupCost));
  if ((i.finishingCost ?? 0) > 0) p.set('fc', String(i.finishingCost));
  if ((i.marginPercent ?? 0) > 0) p.set('mp', String(i.marginPercent));
  const quoted = (i.printPerSheet ?? 0) > 0 || (i.setupCost ?? 0) > 0 || (i.finishingCost ?? 0) > 0 || (i.marginPercent ?? 0) > 0;
  if (quoted) p.set('v', String(i.vatPercent ?? 23));
  return `${SITE.url}poligraficzny?${p.toString()}`;
}

/** Odczytuje parametry z adresu. Zwraca tylko poprawne pola (lub null, gdy w adresie nie ma obliczenia). */
export function parseCalcLink(params: Params): Partial<CalcInputs> | null {
  const width = num(params.w, 1, 10000);
  const height = num(params.h, 1, 10000);
  if (width == null || height == null) return null;
  const out: Partial<CalcInputs> = { width, height, formatId: str(params.f, /^[\w-]{1,80}$/) ?? null };
  const b = num(params.b, 0, 50);
  if (b != null) out.bleed = b;
  const q = num(params.q, 1, QUANTITY_MAX);
  if (q != null) out.quantity = Math.round(q);
  const cs = str(params.cs, /^\d+(\.\d+)?x\d+(\.\d+)?x\d+(\.\d+)?x\d+(\.\d+)?$/);
  if (cs) {
    const [w, h, mt, ms] = cs.split('x').map(Number) as [number, number, number, number];
    if (w >= 1 && h >= 1 && w <= 10000 && h <= 10000) out.customSheet = { width: w, height: h, marginTop: Math.min(mt, 100), marginSides: Math.min(ms, 100) };
  } else {
    const s = str(params.s, /^[\w-]{1,80}$/);
    if (s) {
      out.sheetId = s;
      out.customSheet = null;
    }
  }
  const m = num(params.m, 0, 100);
  out.marginTop = m ?? null;
  out.marginSides = num(params.ms, 0, 100) ?? null;
  out.layout = str(params.u, /^p$/) ? 'simple' : 'mixed';
  const g = num(params.g, 1, 2000);
  if (g != null) out.grammage = g;
  out.wastePercent = num(params.n, 0, 100) ?? 0;
  out.pricePerSheet = num(params.p, 0, 100000) ?? 0;
  // Wycena zawsze z linku (albo wyzerowana) – nigdy z poprzedniego obliczenia osoby, która link otwiera.
  out.printPerSheet = num(params.pp, 0, 1_000_000) ?? 0;
  out.printSides = str(params.ps, /^2$/) ? 2 : 1;
  out.setupCost = num(params.sc, 0, 1_000_000) ?? 0;
  out.finishingCost = num(params.fc, 0, 1_000_000) ?? 0;
  out.marginPercent = num(params.mp, 0, 1000) ?? 0;
  const vat = num(params.v, 0, 100);
  if (vat != null) out.vatPercent = vat;
  return out;
}
