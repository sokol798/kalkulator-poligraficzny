/**
 * Ekran powitalny (adres główny): pytanie „Co dziś liczymy?”, przycisk „+” (cztery narzędzia;
 * Przelicznik rozwija listę przeliczników), menu „⋯” (opis, regulamin, kontakt, tryb ciemny) i lista narzędzi.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CategoryGrid } from '@/components/category-grid';
import { LogoMark } from '@/components/logo-mark';
import { ChevronDown, ChevronRight, CloseIcon, DocumentIcon, InfoIcon, MailIcon, MoonIcon, MoreIcon, PlusIcon } from '@/components/icons';
import { Card, Hairline, IconButton, Screen, TabHeader, Text } from '@/components/ui';
import { TOOLS, ToolIcon, type ToolKey } from '@/features/calculator/functions-menu';
import { SITE } from '@/config/site';
import { CONVERTER_FOLDERS } from '@/features/converter/converter-folders';
import { ConverterIcon } from '@/features/converter/converter-icons';
import { MenuCard, openContact } from '@/features/tools/tool-header';
import { parseCalcLink } from '@/lib/calc-link';
import { CALC_ROUTE } from '@/lib/nav';
import { useAppStore } from '@/store/app-store';
import { spacing } from '@/theme/tokens';
import { useAppColorScheme, useTheme } from '@/theme/use-theme';

const HINTS: Record<ToolKey, string> = {
  calc: 'ile użytków na arkuszu, ile arkuszy na nakład, wycena',
  basic: 'szybkie działania i procenty',
  convert: 'jednostki, DPI, waga papieru, grzbiet, m²',
  spec: 'spady, CMYK i profil ICC dla grafika',
  printers: 'drukarnie z całej Polski z telefonem i e-mailem',
};

export function WelcomeScreen() {
  const theme = useTheme();
  const dark = useAppColorScheme() === 'dark';
  const setSetting = useAppStore((s) => s.setSetting);
  const params = useLocalSearchParams();
  const [open, setOpen] = useState<'new' | 'more' | null>(null);
  const [converters, setConverters] = useState(false);

  // Starsze linki do obliczeń (…/?w=90&h=50…) prowadziły na adres główny – przekazujemy je do kalkulatora.
  useEffect(() => {
    if (parseCalcLink(params)) router.replace({ pathname: CALC_ROUTE, params: params as Record<string, string> });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = (which: 'new' | 'more') => {
    setConverters(false);
    setOpen((v) => (v === which ? null : which));
  };
  const go = (fn: () => void) => () => {
    setOpen(null);
    fn();
  };

  return (
    <Screen
      footer
      header={
        <View style={{ gap: spacing.md }}>
          <TabHeader
            title={
              <View style={styles.brand}>
                <LogoMark size={44} />
                <View style={{ flexShrink: 1 }}>
                  <Text variant="screenTitle" accessibilityRole="header">
                    {SITE.name}
                  </Text>
                  <Text variant="small" color="muted" numberOfLines={1}>
                    {SITE.tagline}
                  </Text>
                </View>
              </View>
            }
            right={
              <View style={styles.headerBtns}>
                <IconButton dark={open !== 'new'} accessibilityLabel={open === 'new' ? 'Zamknij wybór narzędzia' : 'Nowe obliczenie'} onPress={() => toggle('new')}>
                  {open === 'new' ? <CloseIcon color={theme.ink} /> : <PlusIcon color={theme.onInk} size={18} />}
                </IconButton>
                <IconButton accessibilityLabel={open === 'more' ? 'Zamknij menu' : 'Więcej opcji'} onPress={() => toggle('more')} style={open === 'more' ? { backgroundColor: theme.ink } : undefined}>
                  <MoreIcon color={open === 'more' ? theme.onInk : theme.ink} />
                </IconButton>
              </View>
            }
          />

          {/* „⋯”: opis, regulamin, kontakt + szybki przełącznik trybu ciemnego */}
          {open === 'more' ? (
            <MenuCard
              items={[
                { label: 'O DrukStudio', icon: <InfoIcon color={theme.ink} />, onPress: go(() => router.push('/o-kalkulatorze')) },
                { label: 'Regulamin', icon: <DocumentIcon color={theme.ink} />, onPress: go(() => router.push('/regulamin')) },
                { label: 'Kontakt', icon: <MailIcon color={theme.ink} />, onPress: go(openContact) },
                {
                  label: 'Tryb ciemny',
                  icon: <MoonIcon color={theme.ink} />,
                  onPress: () => setSetting('theme', dark ? 'light' : 'dark'),
                  accessibilityLabel: `Tryb ciemny: ${dark ? 'włączony' : 'wyłączony'}`,
                  right: (
                    <View style={[styles.track, { backgroundColor: dark ? theme.ink : theme.field, alignItems: dark ? 'flex-end' : 'flex-start' }]}>
                      <View style={[styles.knob, { backgroundColor: dark ? theme.onInk : theme.surface }]} />
                    </View>
                  ),
                },
              ]}
            />
          ) : null}

          {/* „+”: cztery narzędzia; Przelicznik rozwija pod sobą listę przeliczników */}
          {open === 'new' ? (
            <Card style={{ paddingVertical: 4, gap: 0 }}>
              {TOOLS.map((tool, i) => {
                const expandable = tool.key === 'convert';
                return (
                  <View key={tool.key}>
                    <Pressable
                      onPress={expandable ? () => setConverters((v) => !v) : go(() => router.push(tool.route))}
                      accessibilityRole="button"
                      accessibilityLabel={expandable ? `${tool.label}: ${converters ? 'ukryj' : 'pokaż'} listę przeliczników` : `Otwórz: ${tool.label}`}
                      aria-expanded={expandable ? converters : undefined}
                      style={({ pressed }) => [styles.choice, { opacity: pressed ? 0.6 : 1 }]}>
                      <ToolIcon tool={tool.key} color={theme.ink} size={20} />
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text variant="bodySemibold">{tool.label}</Text>
                        <Text variant="small" color="muted">
                          {HINTS[tool.key]}
                        </Text>
                      </View>
                      {expandable ? (
                        <View style={converters ? { transform: [{ rotate: '180deg' }] } : undefined}>
                          <ChevronDown color={theme.muted} size={12} />
                        </View>
                      ) : (
                        <ChevronRight color={theme.muted} />
                      )}
                    </Pressable>
                    {expandable && converters ? (
                      <View style={{ marginBottom: spacing.sm }}>
                        <CategoryGrid
                          flat
                          folders={CONVERTER_FOLDERS.map((f) => ({ key: f.key, label: f.label, sub: f.sub, icon: <ConverterIcon k={f.key} color={theme.muted} /> }))}
                          onOpen={(k) => go(() => router.push({ pathname: '/przelicznik', params: { k, from: 'home' } }))()}
                        />
                      </View>
                    ) : null}
                    {i < TOOLS.length - 1 ? <Hairline /> : null}
                  </View>
                );
              })}
            </Card>
          ) : null}
        </View>
      }>
      <View style={styles.hero}>
        <Text variant="screenTitle" accessibilityRole="header" aria-level={1} style={styles.h1}>
          Co dziś liczymy?
        </Text>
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
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexShrink: 1 },
  hero: { alignItems: 'center', marginTop: 40, marginBottom: spacing.xl },
  h1: { fontSize: 30, lineHeight: 36, letterSpacing: -0.6, textAlign: 'center' },
  list: { gap: 2, paddingHorizontal: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, minHeight: 60, paddingVertical: spacing.sm },
  rowLabel: { fontSize: 17, lineHeight: 23 },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8 },
  track: { width: 44, height: 26, borderRadius: 13, padding: 3, justifyContent: 'center' },
  knob: { width: 20, height: 20, borderRadius: 10 },
});
