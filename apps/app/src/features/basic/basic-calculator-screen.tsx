/** Kalkulator klasyczny: + − × ÷ z kolejnością działań, %, ±, cofanie, taśma wyników, klawiatura (web). */
import {
  backspace,
  clear,
  clearLabel,
  equals,
  expressionText,
  formatEntry,
  formatNumber,
  initialBasicState,
  inputDecimal,
  inputDigit,
  inputOp,
  percent,
  toggleSign,
  type BasicCalcState,
  type BasicOp,
} from '@printcalc/core';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { RefreshIcon } from '@/components/icons';
import { Card, Screen, SectionLabel, Text } from '@/components/ui';
import { ToolHeader } from '@/features/tools/tool-header';
import { copyText } from '@/lib/export';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Key = { label: string; a11y: string; kind: 'num' | 'op' | 'fn' | 'eq'; run: (s: BasicCalcState) => BasicCalcState; op?: BasicOp };

const digit = (d: string): Key => ({ label: d, a11y: d, kind: 'num', run: (s) => inputDigit(s, d) });
const op = (o: BasicOp, a11y: string): Key => ({ label: o, a11y, kind: 'op', run: (s) => inputOp(s, o), op: o });

function fontFor(text: string) {
  const n = text.length;
  if (n <= 9) return 56;
  if (n <= 12) return 44;
  if (n <= 16) return 34;
  return 26;
}

export function BasicCalculatorScreen() {
  const theme = useTheme();
  const [s, setS] = useState<BasicCalcState>(initialBasicState);
  const [tape, setTape] = useState<{ expr: string; result: string; value: string }[]>([]);
  const [msg, setMsg] = useState('');
  const stateRef = useRef(s);
  stateRef.current = s;

  const apply = (k: Key) => {
    setMsg('');
    // Liczymy poza funkcją aktualizującą stan – bez efektów ubocznych (taśma nie dubluje wpisów).
    const prev = stateRef.current;
    const next = k.run(prev);
    stateRef.current = next;
    setS(next);
    if (k.kind === 'eq' && next.justEvaluated && !prev.justEvaluated && next.lastExpression && !next.error && next.lastExpression.includes(' ')) {
      setTape((t) => [{ expr: next.lastExpression, result: formatEntry(next.entry), value: next.entry }, ...t].slice(0, 12));
    }
  };

  const keys: Key[][] = [
    [
      { label: clearLabel(s), a11y: clearLabel(s) === 'C' ? 'Wyczyść liczbę' : 'Wyczyść wszystko', kind: 'fn', run: clear },
      { label: '⌫', a11y: 'Cofnij', kind: 'fn', run: backspace },
      { label: '%', a11y: 'Procent', kind: 'fn', run: percent },
      op('÷', 'Dzielenie'),
    ],
    [digit('7'), digit('8'), digit('9'), op('×', 'Mnożenie')],
    [digit('4'), digit('5'), digit('6'), op('−', 'Odejmowanie')],
    [digit('1'), digit('2'), digit('3'), op('+', 'Dodawanie')],
    [
      { label: '±', a11y: 'Zmień znak', kind: 'fn', run: toggleSign },
      digit('0'),
      { label: ',', a11y: 'Przecinek', kind: 'num', run: inputDecimal },
      { label: '=', a11y: 'Równa się', kind: 'eq', run: equals },
    ],
  ];
  const flat = keys.flat();

  // Klawiatura komputera (web): cyfry, + - * / x : , . % Enter = Backspace Escape Delete
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && /input|textarea/i.test(target.tagName)) return;
      // Fokus na przycisku lub linku spoza klawiatury kalkulatora (menu, „Wyczyść”, boczne menu): Enter i spacja
      // mają uruchomić ten przycisk, a nie „=”.
      if (e.key === 'Enter' && target?.closest?.('button, a, [role="button"], [role="link"], [role="menuitem"]') && !target.closest('#klawiatura-kalkulatora')) return;
      const map: Record<string, string> = { '*': '×', x: '×', X: '×', '/': '÷', ':': '÷', '-': '−', '+': '+', '.': ',', ',': ',', Enter: '=', '=': '=', '%': '%', Backspace: '⌫', Escape: 'AC', Delete: 'AC' };
      const label = /^\d$/.test(e.key) ? e.key : map[e.key];
      if (!label) return;
      const k = label === 'AC' ? flat.find((x) => x.label === 'AC' || x.label === 'C') : flat.find((x) => x.label === label);
      if (!k) return;
      // Faza przechwytywania: Enter nie „klika” ostatnio wciśniętego klawisza ekranowego.
      e.preventDefault();
      e.stopPropagation();
      apply(label === 'AC' ? { ...k, run: () => initialBasicState() } : k);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s]);

  const pendingOp = s.entry === '' ? (s.tokens[s.tokens.length - 1] as BasicOp | undefined) : undefined;
  // Gdy czeka operator, pokazujemy ostatnią wpisaną liczbę (jak w telefonie) – wynik częściowy myliłby przy × i ÷.
  const lastNumber = s.tokens[s.tokens.length - 2];
  const display = s.error ? s.error : s.entry !== '' ? formatEntry(s.entry) : formatNumber(typeof lastNumber === 'number' ? lastNumber : 0);
  const expression = s.error ? `${s.lastExpression} =` : s.justEvaluated ? (s.lastExpression ? `${s.lastExpression} =` : '') : expressionText(s);

  const copyResult = async () => {
    if (s.error) return;
    try {
      const r = await copyText(display.replace(/\s/g, '').replace(/−/g, '-'), 'Wynik');
      if (r === 'copied') setMsg('Wynik skopiowany');
    } catch {
      setMsg('');
    }
  };

  const clearMenu = [
    {
      label: 'Wyczyść dane',
      icon: <RefreshIcon size={20} color={theme.ink} />,
      onPress: () => {
        stateRef.current = initialBasicState();
        setS(stateRef.current);
        setTape([]);
        setMsg('');
      },
    },
  ];

  return (
    <Screen footer header={<ToolHeader active="basic" extra={clearMenu} />}>
      <Card style={{ gap: spacing.sm }}>
        <Pressable onPress={() => void copyResult()} accessibilityRole="button" accessibilityLabel={`Wynik ${display}. Dotknij, aby skopiować.`} style={styles.display}>
          <Text variant="label" color="muted" numberOfLines={2} style={styles.expr}>
            {expression || ' '}
          </Text>
          <Text
            variant="hero"
            color={s.error ? 'danger' : 'ink'}
            numberOfLines={1}
            accessibilityLiveRegion="polite"
            style={[styles.value, { fontSize: s.error ? 24 : fontFor(display), lineHeight: s.error ? 32 : fontFor(display) + 6 }]}>
            {display}
          </Text>
          {msg ? (
            <Text variant="small" color="muted" style={{ textAlign: 'right' }}>
              {msg}
            </Text>
          ) : null}
        </Pressable>

        <View style={styles.pad} nativeID="klawiatura-kalkulatora">
          {keys.map((row, ri) => (
            <View key={ri} style={styles.row}>
              {row.map((k) => {
                const isOp = k.kind === 'op';
                const active = isOp && pendingOp === k.op;
                const bg = k.kind === 'eq' ? theme.ink : isOp ? (active ? theme.surface : theme.ink) : k.kind === 'fn' ? theme.border : theme.field;
                const fg = k.kind === 'eq' ? 'onInk' : isOp ? (active ? 'ink' : 'onInk') : 'ink';
                return (
                  <Pressable
                    key={k.a11y}
                    onPress={() => apply(k)}
                    accessibilityRole="button"
                    accessibilityLabel={k.a11y}
                    accessibilityState={{ selected: active }}
                    style={({ pressed }) => [styles.key, { backgroundColor: bg, borderColor: active ? theme.ink : 'transparent', opacity: pressed ? 0.7 : 1 }]}>
                    <Text variant="input" color={fg} style={{ fontSize: k.kind === 'num' ? 26 : 24 }}>
                      {k.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </Card>

      {tape.length ? (
        <Card style={{ gap: 0 }}>
          <View style={styles.tapeHead}>
            <SectionLabel>Ostatnie wyniki</SectionLabel>
            <Pressable onPress={() => setTape([])} accessibilityRole="button" hitSlop={8}>
              <Text variant="label" color="muted">
                Wyczyść
              </Text>
            </Pressable>
          </View>
          {tape.map((t, i) => (
            <Pressable
              key={`${i}-${t.expr}`}
              onPress={() => setS({ ...initialBasicState(), entry: t.value, justEvaluated: true, lastExpression: t.expr })}
              accessibilityRole="button"
              accessibilityLabel={`${t.expr} = ${t.result}. Użyj wyniku.`}
              style={({ pressed }) => [styles.tapeRow, { borderBottomColor: theme.border, borderBottomWidth: i < tape.length - 1 ? StyleSheet.hairlineWidth : 0, opacity: pressed ? 0.6 : 1 }]}>
              <Text variant="label" color="muted" style={{ flex: 1 }} numberOfLines={1}>
                {t.expr}
              </Text>
              <Text variant="bodySemibold">{`= ${t.result}`}</Text>
            </Pressable>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  display: { alignItems: 'stretch', paddingVertical: spacing.sm, minHeight: 110, justifyContent: 'flex-end' },
  expr: { textAlign: 'right', minHeight: 18 },
  value: { textAlign: 'right' },
  pad: { gap: 10 },
  row: { flexDirection: 'row', gap: 10 },
  key: { flex: 1, height: 64, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  tapeHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xs },
  tapeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 10 },
});
