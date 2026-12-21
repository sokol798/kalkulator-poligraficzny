/**
 * Klasyczny kalkulator (jak w telefonie): + − × ÷ z kolejnością działań, %, ±, cofanie, C/AC.
 * Bez eval – wyrażenie liczone algorytmem stacji rozrządowej. Wyniki zaokrąglane do 12 cyfr znaczących,
 * więc 0,1 + 0,2 = 0,3. Wyniki pośrednie (i wynik użyty w następnym działaniu) mają 15 cyfr, więc 1 ÷ 3 × 3 = 1.
 */

export type BasicOp = '+' | '−' | '×' | '÷';

export interface BasicCalcState {
  /** Liczby i operatory wpisane przed bieżącą liczbą. */
  tokens: (number | BasicOp)[];
  /** Bieżąca liczba jako tekst (kropka dziesiętna); '' = czekamy na liczbę po operatorze. */
  entry: string;
  /** Ostatnie wciśnięcie to „=”. */
  justEvaluated: boolean;
  /** Ostatnie pełne działanie, np. „2 + 3 × 4”. */
  lastExpression: string;
  error: string | null;
  /**
   * Dokładniejsza wartość wyniku pokazanego we wpisie (15 cyfr zamiast 12) – używana, gdy liczymy dalej na wyniku
   * („1 ÷ 3 =”, potem „× 3 =” daje 1). Ważna tylko dopóki wpis się nie zmienił.
   */
  exact?: { entry: string; value: number };
}

export const MAX_DIGITS = 15;

export function initialBasicState(): BasicCalcState {
  return { tokens: [], entry: '0', justEvaluated: false, lastExpression: '', error: null };
}

const PREC: Record<BasicOp, number> = { '+': 1, '−': 1, '×': 2, '÷': 2 };

/**
 * Zaokrąglenie do 12 cyfr znaczących (usuwa błędy typu 0.30000000000000004).
 * Liczby całkowite znane dokładnie (do 2⁵³) zostają bez zmian, żeby 9 999 999 × 9 999 999 = 99 999 980 000 001.
 */
export function clean(n: number): number {
  if (!Number.isFinite(n) || n === 0) return n === 0 ? 0 : n;
  if (Number.isSafeInteger(n)) return n;
  return Number(n.toPrecision(12));
}

/** Wynik pośredni: 15 cyfr znaczących – tyle, ile liczba naprawdę niesie, bez „ogona” błędu zaokrągleń. */
function mid(n: number): number {
  if (!Number.isFinite(n) || n === 0) return n === 0 ? 0 : n;
  if (Number.isSafeInteger(n)) return n;
  return Number(n.toPrecision(15));
}

/** Liczy listę [liczba, op, liczba, …] z kolejnością działań. Zwraca NaN przy dzieleniu przez zero. */
export function evaluateTokens(tokens: (number | BasicOp)[]): number {
  return clean(evaluateRaw(tokens));
}

/** Jak evaluateTokens, ale wynik z 15 cyframi – do dalszych działań, nie do pokazania. */
function evaluateRaw(tokens: (number | BasicOp)[]): number {
  const out: number[] = [];
  const ops: BasicOp[] = [];
  const apply = () => {
    const op = ops.pop()!;
    const b = out.pop()!;
    const a = out.pop()!;
    if (op === '÷' && b === 0) {
      out.push(NaN);
      return;
    }
    // Porządkujemy wynik po każdym działaniu (nie tylko na końcu), żeby 0,1 + 0,2 − 0,3 dało 0, a nie 5,55e−17.
    // Po drodze zostaje 15 cyfr (do 12 zaokrąglamy dopiero wynik końcowy) – inaczej 1 ÷ 3 × 3 dałoby 0,999999999999.
    // Suma lub różnica znikomo mała względem składników to błąd zaokrągleń, nie wynik.
    let r = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b;
    if ((op === '+' || op === '−') && Math.abs(r) < Math.max(Math.abs(a), Math.abs(b)) * 1e-12) r = 0;
    out.push(mid(r));
  };
  for (const t of tokens) {
    if (typeof t === 'number') out.push(t);
    else {
      while (ops.length && PREC[ops[ops.length - 1]!] >= PREC[t]) apply();
      ops.push(t);
    }
  }
  while (ops.length) apply();
  return out[0] ?? 0;
}

/** Wartość bieżącego wpisu: dla nietkniętego wyniku – jego dokładniejsza postać. */
const entryValue = (s: BasicCalcState) => (s.exact && s.exact.entry === s.entry ? s.exact.value : Number(s.entry));

const lastToken = (s: BasicCalcState) => s.tokens[s.tokens.length - 1];
const digitsIn = (entry: string) => entry.replace(/[^0-9]/g, '').length;

/**
 * Liczba do tekstu wpisu. Bardzo duże (≥ 10¹⁵) i bardzo małe wartości – w zapisie wykładniczym,
 * bo pełne cyfry sugerowałyby dokładność, której liczba zmiennoprzecinkowa już nie ma.
 */
function toEntry(n: number): string {
  const c = clean(n);
  if (Math.abs(c) >= 1e15 || (c !== 0 && Math.abs(c) < 1e-9)) return c.toExponential();
  return String(c);
}

const isExp = (entry: string) => /e/i.test(entry);

export function inputDigit(s: BasicCalcState, d: string): BasicCalcState {
  if (s.error || s.justEvaluated) return { ...initialBasicState(), entry: d };
  // Liczby w zapisie wykładniczym (bardzo duże / małe) nie są edytowalne – cyfra zaczyna nową liczbę.
  if (isExp(s.entry)) return { ...s, entry: d };
  if (s.entry === '0') return { ...s, entry: d };
  if (s.entry === '-0') return { ...s, entry: `-${d}` };
  if (digitsIn(s.entry) >= MAX_DIGITS) return s;
  return { ...s, entry: s.entry + d };
}

export function inputDecimal(s: BasicCalcState): BasicCalcState {
  if (s.error || s.justEvaluated) return { ...initialBasicState(), entry: '0.' };
  if (s.entry === '' || isExp(s.entry)) return { ...s, entry: '0.' };
  if (s.entry.includes('.')) return s;
  return { ...s, entry: `${s.entry}.` };
}

export function inputOp(s: BasicCalcState, op: BasicOp): BasicCalcState {
  if (s.error) return s;
  if (s.entry === '') {
    if (typeof lastToken(s) === 'string') return { ...s, tokens: [...s.tokens.slice(0, -1), op] };
    return s;
  }
  return { ...s, tokens: [...s.tokens, entryValue(s), op], entry: '', justEvaluated: false };
}

export function equals(s: BasicCalcState): BasicCalcState {
  if (s.error || s.justEvaluated) return s;
  let tokens = s.entry === '' ? s.tokens.slice(0, -1) : [...s.tokens, entryValue(s)];
  if (!tokens.length) return s;
  // „5 + =” – zostaje sama liczba; wynik to ta liczba (bez zawieszonego operatora).
  if (tokens.length === 1) return { tokens: [], entry: toEntry(tokens[0] as number), justEvaluated: true, lastExpression: s.lastExpression, error: null };
  const raw = evaluateRaw(tokens);
  const result = clean(raw);
  const expr = tokens.map((t) => (typeof t === 'number' ? formatNumber(t) : t)).join(' ');
  tokens = [];
  if (Number.isNaN(result)) return { ...initialBasicState(), entry: '0', lastExpression: expr, error: 'Nie można dzielić przez zero' };
  if (!Number.isFinite(result)) return { ...initialBasicState(), entry: '0', lastExpression: expr, error: 'Wynik poza zakresem' };
  const entry = toEntry(result);
  return { tokens, entry, justEvaluated: true, lastExpression: expr, error: null, exact: { entry, value: raw } };
}

/** % – samodzielnie dzieli przez 100; po „a + b” lub „a − b” liczy b % z a (200 + 10 % = 220). */
export function percent(s: BasicCalcState): BasicCalcState {
  if (s.error || s.entry === '') return s;
  const v = entryValue(s);
  const op = lastToken(s);
  if ((op === '+' || op === '−') && s.tokens.length >= 2) {
    const base = evaluateTokens(s.tokens.slice(0, -1));
    return { ...s, entry: toEntry((base * v) / 100), justEvaluated: false };
  }
  return { ...s, entry: toEntry(v / 100), justEvaluated: false };
}

export function toggleSign(s: BasicCalcState): BasicCalcState {
  if (s.error) return s;
  if (s.entry === '') return { ...s, entry: '-0' };
  return { ...s, entry: s.entry.startsWith('-') ? s.entry.slice(1) : `-${s.entry}`, justEvaluated: false };
}

export function backspace(s: BasicCalcState): BasicCalcState {
  if (s.error) return initialBasicState();
  if (s.justEvaluated) return { ...s, lastExpression: '', justEvaluated: false };
  // Po operatorze: usuwamy operator i wracamy do edycji poprzedniej liczby.
  if (s.entry === '') {
    if (s.tokens.length < 2) return s;
    const prev = s.tokens[s.tokens.length - 2] as number;
    return { ...s, tokens: s.tokens.slice(0, -2), entry: String(prev) };
  }
  if (isExp(s.entry)) return { ...s, entry: s.tokens.length ? '' : '0' };
  const next = s.entry.slice(0, -1);
  if (next === '' || next === '-') return { ...s, entry: s.tokens.length ? '' : '0' };
  return { ...s, entry: next };
}

/** C czyści bieżącą liczbę, AC wszystko. */
export function clearLabel(s: BasicCalcState): 'C' | 'AC' {
  return s.entry !== '' && s.entry !== '0' && !s.justEvaluated && !s.error ? 'C' : 'AC';
}
export function clear(s: BasicCalcState): BasicCalcState {
  return clearLabel(s) === 'C' ? { ...s, entry: s.tokens.length ? '' : '0' } : initialBasicState();
}

/** Formatowanie po polsku: spacje tysięcy, przecinek dziesiętny. */
export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return '—';
  const c = clean(n);
  if (Math.abs(c) >= 1e15 || (c !== 0 && Math.abs(c) < 1e-6)) return c.toExponential(8).replace('.', ',').replace(/,?0+e/, 'e').replace('-', '−');
  const [int, frac] = String(Math.abs(c)).split('.');
  const grouped = int!.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${c < 0 ? '−' : ''}${grouped}${frac ? `,${frac}` : ''}`;
}

/** Wpis do wyświetlenia (zachowuje wpisane zera po przecinku, np. „1,50”). */
export function formatEntry(entry: string): string {
  if (entry === '') return '';
  if (/e/i.test(entry)) return formatNumber(Number(entry));
  const neg = entry.startsWith('-');
  const [int, frac] = entry.replace('-', '').split('.');
  const grouped = (int || '0').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${neg ? '−' : ''}${grouped}${frac !== undefined ? `,${frac}` : ''}`;
}

/** Tekst bieżącego wyrażenia, np. „12 + 3 ×”. */
export function expressionText(s: BasicCalcState): string {
  return s.tokens.map((t) => (typeof t === 'number' ? formatNumber(t) : t)).join(' ');
}
