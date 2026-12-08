/**
 * Ekran powitalny (adres główny): pytanie „Co dziś liczymy?”, przycisk „+” (wybór konkretnego obliczenia)
 * i lista narzędzi.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CategoryGrid, type FolderItem } from '@/components/category-grid';
import { CloseIcon, MoreIcon, PlusIcon } from '@/components/icons';
import { IconButton, Label, Screen, TabHeader, Text } from '@/components/ui';
import { TOOLS, ToolIcon } from '@/features/calculator/functions-menu';
import { CONVERTER_FOLDERS } from '@/features/converter/converter-folders';
import { ConverterIcon } from '@/features/converter/converter-icons';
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
  const [open, setOpen] = useState<'new' | 'more' | null>(null);

  // Starsze linki do obliczeń (…/?w=90&h=50…) prowadziły na adres główny – przekazujemy je do kalkulatora.
  useEffect(() => {
    if (parseCalcLink(params)) router.replace({ pathname: CALC_ROUTE, params: params as Record<string, string> });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // „+”: konkretne obliczenia – narzędzia i każdy przelicznik osobno.
  const choices: (FolderItem & { go: () => void })[] = [
    { key: 'calc', label: 'Arkusze i użytki', sub: 'nakład, papier, wycena', icon: <ToolIcon tool="calc" color={theme.muted} size={22} />, go: () => router.push(CALC_ROUTE) },
    { key: 'spec', label: 'Specyfikacja', sub: 'plik do druku', icon: <ToolIcon tool="spec" color={theme.muted} size={22} />, go: () => router.push('/specyfikacja') },
    { key: 'basic', label: 'Kalkulator', sub: '+ − × ÷ %', icon: <ToolIcon tool="basic" color={theme.muted} size={22} />, go: () => router.push('/kalkulator') },
    ...CONVERTER_FOLDERS.map((f) => ({
      key: f.key,
      label: f.label,
      sub: f.sub,
      icon: <ConverterIcon k={f.key} color={theme.muted} />,
      go: () => router.push({ pathname: '/przelicznik', params: { k: f.key, from: 'home' } }),
    })),
  ];
  const pick = (key: string) => {
    setOpen(null);
    choices.find((c) => c.key === key)?.go();
  };

  return (
    <Screen
      footer
      header={
        <View style={{ gap: spacing.md }}>
          <TabHeader
            title="Kalkulator poligraficzny"
            right={
              <View style={styles.headerBtns}>
                <IconButton dark={open !== 'new'} accessibilityLabel={open === 'new' ? 'Zamknij wybór obliczenia' : 'Nowe obliczenie'} onPress={() => setOpen((v) => (v === 'new' ? null : 'new'))}>
                  {open === 'new' ? <CloseIcon color={theme.ink} /> : <PlusIcon color={theme.onInk} size={18} />}
                </IconButton>
                <IconButton accessibilityLabel={open === 'more' ? 'Zamknij menu' : 'Więcej opcji'} onPress={() => setOpen((v) => (v === 'more' ? null : 'more'))} style={open === 'more' ? { backgroundColor: theme.ink } : undefined}>
                  <MoreIcon color={open === 'more' ? theme.onInk : theme.ink} />
                </IconButton>
              </View>
            }
          />
          {open === 'more' ? <MoreMenu onClose={() => setOpen(null)} /> : null}
          {open === 'new' ? (
            <View style={{ gap: spacing.sm }}>
              <Label>Co chcesz policzyć?</Label>
              <CategoryGrid folders={choices} onOpen={pick} />
            </View>
          ) : null}
        </View>
      }>
      <View style={styles.hero}>
        <Text variant="screenTitle" accessibilityRole="header" aria-level={1} style={styles.h1}>
          Co dziś liczymy?
        </Text>
        <Label style={styles.lead}>Dotknij + u góry i wybierz, co chcesz policzyć. Za darmo, bez logowania – dane zostają na Twoim urządzeniu.</Label>
      </View>

      <View style={styles.list}>
        {TOOLS.map((tool) => (
          <Pressable key={tool.key} onPress={() => router.push(tool.route)} accessibilityRole="button" accessibilityLabel={`${tool.label}: ${HINTS[tool.key]}`} style={({ pressed }) => [styles.row, { opacity: pressed ? 0.55 : 1 }]}>
            <ToolIcon tool={tool.key} color={theme.muted} size={24} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text variant="item" style={styles.rowLabel}>
                {tool.label}
              </Text>
              <Text variant="label" color="muted">
                {HINTS[tool.key]}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerBtns: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  hero: { alignItems: 'center', gap: spacing.sm, marginTop: 40, marginBottom: spacing.lg },
  h1: { fontSize: 30, lineHeight: 36, letterSpacing: -0.6, textAlign: 'center' },
  lead: { textAlign: 'center', maxWidth: 320 },
  list: { gap: 2, paddingHorizontal: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, minHeight: 60, paddingVertical: spacing.sm },
  rowLabel: { fontSize: 17, lineHeight: 23 },
});
