/**
 * Ekran powitalny (adres główny): pytanie „Co dziś liczymy?”, lista narzędzi i szybki start –
 * wpisany format otwiera kalkulator poligraficzny od razu z wynikiem.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { MoreIcon } from '@/components/icons';
import { NumberField } from '@/components/number-field';
import { Card, IconButton, Label, PillButton, Screen, TabHeader, Text } from '@/components/ui';
import { TOOLS, ToolIcon } from '@/features/calculator/functions-menu';
import { MoreMenu } from '@/features/tools/tool-header';
import { parseCalcLink } from '@/lib/calc-link';
import { CALC_ROUTE } from '@/lib/nav';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const HINTS: Record<string, string> = {
  calc: 'ile użytków na arkuszu, ile arkuszy na nakład, wycena',
  basic: 'szybkie działania i procenty',
  convert: 'jednostki, DPI, waga papieru, grzbiet, m²',
  spec: 'spady, CMYK i profil ICC dla grafika',
};

export function WelcomeScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams();
  const [more, setMore] = useState(false);
  const [w, setW] = useState(0);
  const [h, setH] = useState(0);

  // Starsze linki do obliczeń (…/?w=90&h=50…) prowadziły na adres główny – przekazujemy je do kalkulatora.
  useEffect(() => {
    if (parseCalcLink(params)) router.replace({ pathname: CALC_ROUTE, params: params as Record<string, string> });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const quickStart = () => {
    if (w > 0 && h > 0) router.push({ pathname: CALC_ROUTE, params: { w: String(w), h: String(h) } });
    else router.push(CALC_ROUTE);
  };

  return (
    <Screen
      footer
      header={
        <View style={{ gap: spacing.md }}>
          <TabHeader
            title="Kalkulator poligraficzny"
            right={
              <IconButton accessibilityLabel={more ? 'Zamknij menu' : 'Więcej opcji'} onPress={() => setMore((v) => !v)} style={more ? { backgroundColor: theme.ink } : undefined}>
                <MoreIcon color={more ? theme.onInk : theme.ink} />
              </IconButton>
            }
          />
          {more ? <MoreMenu onClose={() => setMore(false)} /> : null}
        </View>
      }>
      <View style={styles.hero}>
        <Text variant="screenTitle" accessibilityRole="header" aria-level={1} style={styles.h1}>
          Co dziś liczymy?
        </Text>
        <Label style={styles.lead}>Darmowe narzędzia dla drukarni i grafików. Bez logowania – dane zostają na Twoim urządzeniu.</Label>
      </View>

      <View style={styles.list}>
        {TOOLS.map((tool) => (
          <Pressable key={tool.key} onPress={() => router.push(tool.route)} accessibilityRole="button" accessibilityLabel={`${tool.label}: ${HINTS[tool.key]}`} style={({ pressed }) => [styles.row, { opacity: pressed ? 0.55 : 1 }]}>
            <ToolIcon tool={tool.key} color={theme.muted} size={24} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text variant="item" style={styles.rowLabel}>{tool.label}</Text>
              <Text variant="label" color="muted">
                {HINTS[tool.key]}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>

      <Card style={{ marginTop: spacing.sm }}>
        <Label>Szybki start – wpisz format użytku (mm)</Label>
        <View style={styles.sizeRow}>
          <NumberField value={w} onChange={setW} max={10000} decimals={1} placeholder="np. 90" format={(n) => (n > 0 ? String(n).replace('.', ',') : '')} caption="szerokość mm" accessibilityLabel="Szerokość użytku w mm" />
          <Text variant="value" color="muted" style={{ marginTop: 13 }}>
            ×
          </Text>
          <NumberField value={h} onChange={setH} max={10000} decimals={1} placeholder="np. 50" format={(n) => (n > 0 ? String(n).replace('.', ',') : '')} caption="wysokość mm" accessibilityLabel="Wysokość użytku w mm" />
        </View>
        <PillButton title="Policz arkusze" onPress={quickStart} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.sm, marginTop: 40, marginBottom: spacing.lg },
  h1: { fontSize: 30, lineHeight: 36, letterSpacing: -0.6, textAlign: 'center' },
  lead: { textAlign: 'center', maxWidth: 320 },
  list: { gap: 2, paddingHorizontal: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, minHeight: 60, paddingVertical: spacing.sm },
  rowLabel: { fontSize: 17, lineHeight: 23 },
  sizeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
});
