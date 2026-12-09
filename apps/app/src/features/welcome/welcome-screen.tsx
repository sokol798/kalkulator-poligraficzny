/**
 * Ekran główny w stylu czatu: u góry menu (szuflada), nazwa i przełącznik motywu; na środku pytanie
 * „Co dziś liczymy?”; na dole lista narzędzi i pole „Szukaj” (narzędzia, przeliczniki, baza drukarni).
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuButton } from '@/components/app-header';
import { ArrowUpIcon, MoonIcon, PrinterIcon, SearchIcon, SunIcon } from '@/components/icons';
import { LogoMark } from '@/components/logo-mark';
import { Footer, IconButton, Text } from '@/components/ui';
import { SITE } from '@/config/site';
import { TOOLS, ToolIcon, type ToolKey } from '@/features/calculator/functions-menu';
import { CONVERTER_FOLDERS } from '@/features/converter/converter-folders';
import { ConverterIcon } from '@/features/converter/converter-icons';
import { useShell } from '@/features/shell/shell-store';
import { parseCalcLink } from '@/lib/calc-link';
import { CALC_ROUTE } from '@/lib/nav';
import { useAppStore } from '@/store/app-store';
import { layout, radius, spacing } from '@/theme/tokens';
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

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ł/g, 'l');

function search(query: string): Hit[] {
  const q = norm(query.trim());
  if (!q) return [];
  const words = q.split(/\s+/);
  const match = (text: string) => {
    const n = norm(text);
    return words.every((w) => n.includes(w));
  };
  const hits: Hit[] = [];
  for (const tool of TOOLS) {
    if (match(`${tool.label} ${tool.hint} ${HINTS[tool.key]}`))
      hits.push({ key: tool.key, label: tool.label, hint: tool.hint, icon: (c) => <ToolIcon tool={tool.key} color={c} size={22} />, open: () => router.push(tool.route) });
  }
  for (const f of CONVERTER_FOLDERS) {
    if (match(`${f.label} ${f.sub} przelicznik`))
      hits.push({ key: `conv-${f.key}`, label: f.label, hint: `Przelicznik · ${f.sub}`, icon: (c) => <ConverterIcon k={f.key} color={c} />, open: () => router.push({ pathname: '/przelicznik', params: { k: f.key, from: 'home' } }) });
  }
  if (q.length >= 2)
    hits.push({ key: 'printers-q', label: `Szukaj „${query.trim()}” w bazie drukarni`, hint: 'nazwa firmy lub miasto', icon: (c) => <PrinterIcon color={c} size={22} />, open: () => router.push({ pathname: '/drukarnie', params: { q: query.trim() } }) });
  return hits.slice(0, 7);
}

export function WelcomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const dark = useAppColorScheme() === 'dark';
  const setSetting = useAppStore((s) => s.setSetting);
  const params = useLocalSearchParams();
  const searchTick = useShell((s) => s.searchTick);
  const input = useRef<TextInputInstance>(null);
  const [q, setQ] = useState('');
  const [focused, setFocused] = useState(false);

  // Starsze linki do obliczeń (…/?w=90&h=50…) prowadziły na adres główny – przekazujemy je do kalkulatora.
  useEffect(() => {
    if (parseCalcLink(params)) router.replace({ pathname: CALC_ROUTE, params: params as Record<string, string> });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // „Szukaj” w menu bocznym ustawia kursor w polu wyszukiwania.
  useEffect(() => {
    if (!searchTick) return;
    const id = setTimeout(() => input.current?.focus(), 250);
    return () => clearTimeout(id);
  }, [searchTick]);

  const hits = useMemo(() => search(q), [q]);
  const submit = () => hits[0]?.open();

  const rows: Hit[] = q.trim()
    ? hits
    : TOOLS.map((tool) => ({ key: tool.key, label: tool.label, hint: HINTS[tool.key], icon: (c: string) => <ToolIcon tool={tool.key} color={c} size={22} />, open: () => router.push(tool.route) }));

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
              <Pressable
                onPress={() => router.push('/o-kalkulatorze')}
                accessibilityRole="link"
                accessibilityLabel={`O ${SITE.name}`}
                style={({ pressed }) => [styles.brand, { backgroundColor: theme.surface, borderColor: theme.border, opacity: pressed ? 0.75 : 1 }]}>
                <LogoMark size={28} />
                <Text variant="bodySemibold" style={styles.brandText}>
                  {SITE.name}
                </Text>
              </Pressable>
              <View style={{ flex: 1 }} />
              <IconButton accessibilityLabel={`Tryb ciemny: ${dark ? 'włączony' : 'wyłączony'}`} onPress={() => setSetting('theme', dark ? 'light' : 'dark')}>
                {dark ? <SunIcon color={theme.ink} size={20} /> : <MoonIcon color={theme.ink} size={19} />}
              </IconButton>
            </View>
            <Text variant="label" color="muted" style={{ textAlign: 'center' }}>
              {SITE.tagline}
            </Text>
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
                    {q.trim() ? (
                      <Text variant="small" color="muted" numberOfLines={1}>
                        {r.hint}
                      </Text>
                    ) : null}
                  </View>
                </Pressable>
              ))}
            </View>

            <View style={[styles.bar, { backgroundColor: theme.surface, borderColor: focused ? theme.muted : theme.border }]}>
              <SearchIcon color={theme.muted} size={20} />
              <TextInput
                ref={input}
                value={q}
                onChangeText={setQ}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onSubmitEditing={submit}
                placeholder="Szukaj w DrukStudio"
                placeholderTextColor={theme.muted}
                accessibilityLabel="Szukaj narzędzia, przelicznika lub drukarni"
                returnKeyType="search"
                autoCorrect={false}
                style={[styles.input, { color: theme.ink }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}
              />
              <Pressable
                onPress={submit}
                disabled={!hits.length}
                accessibilityRole="button"
                accessibilityLabel="Otwórz pierwszy wynik"
                style={({ pressed }) => [styles.send, { backgroundColor: theme.accent, opacity: !hits.length ? 0.35 : pressed ? 0.85 : 1 }]}>
                <ArrowUpIcon color={theme.onAccent} size={20} />
              </Pressable>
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
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, height: layout.control, borderRadius: radius.pill, borderWidth: 1, paddingLeft: 8, paddingRight: 16 },
  brandText: { fontSize: 16 },
  main: { flex: 1, gap: spacing.md },
  hero: { flex: 1, minHeight: 120, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xl },
  h1: { fontSize: 28, lineHeight: 34, letterSpacing: -0.6, textAlign: 'center' },
  list: { paddingHorizontal: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, minHeight: 52, paddingVertical: 6 },
  rowLabel: { fontSize: 17, lineHeight: 23 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 58, borderRadius: 29, borderWidth: 1, paddingLeft: 18, paddingRight: 8, boxShadow: '0 2px 10px rgba(17,17,17,0.06)' },
  input: { flex: 1, minWidth: 0, fontSize: 16, paddingVertical: 12 },
  send: { width: 42, height: 42, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
