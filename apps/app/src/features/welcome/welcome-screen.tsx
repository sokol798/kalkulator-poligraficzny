/**
 * Ekran główny w stylu czatu: u góry menu (szuflada) i przełącznik motywu; na środku pytanie
 * „Co dziś liczymy?”; na dole lista narzędzi.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuButton } from '@/components/app-header';
import { MoonIcon, SunIcon } from '@/components/icons';
import { Footer, IconButton, Text } from '@/components/ui';
import { TOOLS, ToolIcon, type ToolKey } from '@/features/calculator/functions-menu';
import { parseCalcLink } from '@/lib/calc-link';
import { CALC_ROUTE } from '@/lib/nav';
import { useAppStore } from '@/store/app-store';
import { layout, spacing } from '@/theme/tokens';
import { useAppColorScheme, useTheme } from '@/theme/use-theme';

const HINTS: Record<ToolKey, string> = {
  calc: 'ile użytków na arkuszu, ile arkuszy na nakład, wycena',
  basic: 'szybkie działania i procenty',
  convert: 'jednostki, DPI, waga papieru, grzbiet, m²',
  spec: 'spady, CMYK i profil ICC dla grafika',
  printers: 'drukarnie z całej Polski z telefonem i e-mailem',
};

interface Hit {
  key: string;
  label: string;
  hint: string;
  icon: (color: string) => ReactNode;
  open: () => void;
}

export function WelcomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const dark = useAppColorScheme() === 'dark';
  const setSetting = useAppStore((s) => s.setSetting);
  const params = useLocalSearchParams();

  // Starsze linki do obliczeń (…/?w=90&h=50…) prowadziły na adres główny – przekazujemy je do kalkulatora.
  useEffect(() => {
    if (parseCalcLink(params)) router.replace({ pathname: CALC_ROUTE, params: params as Record<string, string> });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rows: Hit[] = TOOLS.map((tool) => ({ key: tool.key, label: tool.label, hint: HINTS[tool.key], icon: (c: string) => <ToolIcon tool={tool.key} color={c} size={22} />, open: () => router.push(tool.route) }));

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.sm }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.col}>
          <View role="banner" style={{ gap: spacing.md }}>
            <View style={styles.top}>
              <MenuButton />
              <View style={{ flex: 1 }} />
              <IconButton accessibilityLabel={`Tryb ciemny: ${dark ? 'włączony' : 'wyłączony'}`} onPress={() => setSetting('theme', dark ? 'light' : 'dark')}>
                {dark ? <SunIcon color={theme.ink} size={20} /> : <MoonIcon color={theme.ink} size={19} />}
              </IconButton>
            </View>
          </View>

          <View role="main" style={styles.main}>
            <View style={styles.hero}>
              <Text variant="screenTitle" accessibilityRole="header" aria-level={1} style={styles.h1}>
                Co dziś liczymy?
              </Text>
            </View>

            <View style={styles.list}>
              {rows.map((r) => (
                <Pressable key={r.key} onPress={r.open} accessibilityRole="link" accessibilityLabel={`${r.label}: ${r.hint}`} style={({ pressed }) => [styles.row, { opacity: pressed ? 0.55 : 1 }]}>
                  {r.icon(theme.muted)}
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text variant="item" style={styles.rowLabel} numberOfLines={1}>
                      {r.label}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>

          </View>

          <Footer />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flexGrow: 1, alignItems: 'center', paddingHorizontal: layout.pagePadding },
  col: { flex: 1, width: '100%', maxWidth: layout.maxContentWidth, gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  main: { flex: 1, gap: spacing.md },
  hero: { flex: 1, minHeight: 120, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xl },
  h1: { fontSize: 28, lineHeight: 34, letterSpacing: -0.6, textAlign: 'center' },
  list: { paddingHorizontal: spacing.sm, paddingBottom: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, minHeight: 52, paddingVertical: 6 },
  rowLabel: { fontSize: 17, lineHeight: 23 },
});
