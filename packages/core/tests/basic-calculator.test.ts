import { describe, expect, it } from 'vitest';
import { evaluateTokens, backspace, clear, clearLabel, equals, formatEntry, formatNumber, initialBasicState, inputDecimal, inputDigit, inputOp, percent, toggleSign, type BasicCalcState } from '../src';

/** Wpisuje sekwencję klawiszy, np. '2+3*4='. */
function press(keys: string, s: BasicCalcState = initialBasicState()): BasicCalcState {
  for (const k of keys) {
    if (/\d/.test(k)) s = inputDigit(s, k);
    else if (k === '.') s = inputDecimal(s);
    else if (k === '+') s = inputOp(s, '+');
    else if (k === '-') s = inputOp(s, '−');
    else if (k === '*') s = inputOp(s, '×');
    else if (k === '/') s = inputOp(s, '÷');
    else if (k === '=') s = equals(s);
    else if (k === '%') s = percent(s);
    else if (k === '~') s = toggleSign(s);
    else if (k === '<') s = backspace(s);
    else if (k === 'c') s = clear(s);
  }
  return s;
}

describe('kalkulator klasyczny', () => {
  it('kolejność działań', () => {
    expect(press('2+3*4=').entry).toBe('14');
    expect(press('10-6/2=').entry).toBe('7');
  });
  it('bez błędów zmiennoprzecinkowych', () => {
    expect(press('.1+.2=').entry).toBe('0.3');
    expect(press('1.1*3=').entry).toBe('3.3');
  });
  it('dzielenie', () => {
    expect(press('10/4=').entry).toBe('2.5');
    const e = press('5/0=');
    expect(e.error).toBeTruthy();
    expect(press('7', e).entry).toBe('7');
  });
  it('procent', () => {
    expect(press('50%').entry).toBe('0.5');
    expect(press('200+10%=').entry).toBe('220');
    expect(press('200-25%=').entry).toBe('150');
    expect(press('80*25%=').entry).toBe('20');
  });
  it('zmiana znaku i cofanie', () => {
    expect(press('12~').entry).toBe('-12');
    expect(press('123<').entry).toBe('12');
    expect(press('5+3<').entry).toBe('');
  });
  it('wynik jako początek kolejnego działania, nowa cyfra zaczyna od nowa', () => {
    expect(press('2+3=*4=').entry).toBe('20');
    expect(press('2+3=7').entry).toBe('7');
  });
  it('zmiana operatora', () => {
    expect(press('6+*2=').entry).toBe('12');
  });
  it('C i AC', () => {
    const s = press('5+12');
    expect(clearLabel(s)).toBe('C');
    expect(clear(s).entry).toBe('');
    expect(press('3=*4=').entry).toBe('12');
    expect(clear(press('5+12c')).tokens).toEqual([]);
  });
  it('formatowanie po polsku', () => {
    expect(formatNumber(1234567.5)).toBe('1 234 567,5');
    expect(formatNumber(-0.25)).toBe('−0,25');
    expect(formatEntry('1000.50')).toBe('1 000,50');
  });
});

describe('kalkulator klasyczny – przypadki brzegowe', () => {
  it('cofnięcie operatora wraca do poprzedniej liczby', () => {
    expect(press('2+<+3=').entry).toBe('5');
    expect(press('12*<<4=').entry).toBe('14');
  });
  it('„5 + =” daje 5 i można liczyć dalej', () => {
    expect(press('5+=').entry).toBe('5');
    expect(press('5+=+3=').entry).toBe('8');
  });
  it('dzielenie przez zero i przekroczenie zakresu mają różne komunikaty', () => {
    expect(press('5/0=').error).toBe('Nie można dzielić przez zero');
    const big = equals({ ...initialBasicState(), tokens: [1e300, '×'], entry: '1e300' });
    expect(big.error).toBe('Wynik poza zakresem');
  });
  it('wynik w zapisie wykładniczym nie jest edytowany cyfra po cyfrze', () => {
    const s = press('999999999999999*99999999=');
    expect(s.entry).toMatch(/e/);
    expect(press('<5', s).entry).toBe('5');
    expect(press('<.', s).entry).toBe('0.');
  });
  it('duże iloczyny: dokładnie do 2⁵³, dalej zapis wykładniczy zamiast fałszywych zer', () => {
    expect(press('9999999*9999999=').entry).toBe('99999980000001');
    expect(press('123456789*1000000=').entry).toBe('123456789000000');
    const big = press('99999999*99999999=');
    expect(big.entry).toMatch(/e/);
    expect(formatEntry(big.entry)).toBe('9,9999998e+15');
    expect(press('0.1+0.2=').entry).toBe('0.3');
    expect(press('1.1*1.1=').entry).toBe('1.21');
  });
  it('zapis wykładniczy bez zbędnego przecinka', () => {
    expect(formatNumber(1e21)).toBe('1e+21');
    expect(formatNumber(1.5e-7)).toBe('1,5e−7');
    expect(formatNumber(1e-7)).toBe('1e−7');
  });
});

describe('kalkulator klasyczny – łańcuch działań bez błędów zaokrągleń', () => {
  it('0,1 + 0,2 − 0,3 = 0', () => {
    expect(evaluateTokens([0.1, '+', 0.2, '−', 0.3])).toBe(0);
    expect(evaluateTokens([1.1, '+', 2.2, '−', 3.3])).toBe(0);
  });
  it('dzielenie i mnożenie z powrotem daje okrągły wynik', () => {
    expect(evaluateTokens([1, '÷', 3, '×', 3])).toBe(1);
    expect(evaluateTokens([100, '÷', 3, '×', 3])).toBe(100);
    expect(evaluateTokens([1000, '÷', 7, '×', 7])).toBe(1000);
    expect(evaluateTokens([1, '÷', 3, '+', 1, '÷', 3, '+', 1, '÷', 3])).toBe(1);
    expect(press('1/3*3=').entry).toBe('1');
  });
  it('liczenie dalej na wyniku: 1 ÷ 3 =, potem × 3 = daje 1', () => {
    const third = press('1/3=');
    expect(third.entry).toBe('0.333333333333');
    expect(press('*3=', third).entry).toBe('1');
    expect(press('100/3=*3=').entry).toBe('100');
    // Wynik zmieniony ręcznie (±) liczy się już z tego, co widać.
    expect(press('2/3=').entry).toBe('0.666666666667');
  });
  it('kwoty z groszami', () => {
    expect(evaluateTokens([8.62, '+', 16.4, '−', 25.01])).toBe(0.01);
    expect(evaluateTokens([0.1, '×', 3])).toBe(0.3);
  });
});
