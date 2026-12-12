/**
 * Ekran główny w stylu czatu: u góry menu (szuflada), logowanie albo awatar konta i przełącznik motywu; na środku pytanie
 * „Co dziś liczymy?”; na dole lista narzędzi.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuButton } from '@/components/app-header';
import { LockIcon, MoonIcon, SunIcon } from '@/components/icons';
import { Footer, IconButton, PillButton, Text } from '@/components/ui';
import { ACCOUNTS_ENABLED } from '@/config/site';
import { Avatar } from '@/features/account/account-ui';
import { openAuthDialog } from '@/features/account/auth-dialog';
import { useAuthReady, useSignedInUser } from '@/features/account/auth-store';
import { isMemberTool, useMemberAccess } from '@/features/account/members';
import { TOOLS, ToolIcon, type ToolKey } from '@/features/calculator/functions-menu';
import { parseCalcLink } from '@/lib/calc-link';
import { CALC_ROUTE } from '@/lib/nav';
import { useWide, useWindowWidth } from '@/hooks/use-wide';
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
  /** Narzędzie tylko dla zalogowanych, a ta osoba nie jest zalogowana. */
  locked: boolean;
}

export function WelcomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const dark = useAppColorScheme() === 'dark';
  const setSetting = useAppStore((s) => s.setSetting);
  const params = useLocalSearchParams();
  const wide = useWide();
  const account = useSignedInUser();
  // Do chwili odczytania stanu konta nie pokazujemy ani przycisków logowania, ani awatara (tak jak w gotowym HTML strony).
  const accountKnown = useAuthReady();
  // Drugi przycisk mieści się obok pierwszego dopiero na szerszym ekranie.
  const roomy = useWindowWidth() >= 480;

  // Starsze linki do obliczeń (…/?w=90&h=50…) prowadziły na adres główny – przekazujemy je do kalkulatora.
  useEffect(() => {
    if (parseCalcLink(params)) router.replace({ pathname: CALC_ROUTE, params: params as Record<string, string> });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Specyfikacja i baza drukarni są dla zalogowanych – niezalogowanej osobie pokazujemy przy nich kłódkę (wejście prowadzi do zachęty).
  const membersLocked = useMemberAccess() === 'locked';
  const rows: Hit[] = TOOLS.map((tool) => {
    const locked = membersLocked && isMemberTool(tool.key);
    return { key: tool.key, label: tool.label, hint: locked ? `po zalogowaniu: ${HINTS[tool.key]}` : HINTS[tool.key], icon: (c: string) => <ToolIcon tool={tool.key} color={c} size={22} />, open: () => router.push(tool.route), locked };
  });

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.sm }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={[styles.col, wide && { maxWidth: 980 }]}>
          <View role="banner" style={{ gap: spacing.md }}>
            <View style={styles.top}>
              <MenuButton />
              <View style={{ flex: 1 }} />
              {ACCOUNTS_ENABLED && accountKnown ? (
                account ? (
                  <IconButton accessibilityLabel={`Konto: ${account.name || account.email}`} onPress={() => router.push('/profil')} bordered={false} style={{ backgroundColor: 'transparent' }}>
                    <Avatar user={account} size={layout.control} />
                  </IconButton>
                ) : (
                  <>
                    <PillButton title="Zaloguj się" onPress={openAuthDialog} style={styles.topPill} />
                    {roomy ? <PillButton kind="secondary" title="Zarejestruj się" onPress={() => openAuthDialog('register')} style={styles.topPill} /> : null}
                  </>
                )
              ) : null}
              <IconButton accessibilityLabel={`Tryb ciemny: ${dark ? 'włączony' : 'wyłączony'}`} onPress={() => setSetting('theme', dark ? 'light' : 'dark')}>
                {dark ? <SunIcon color={theme.ink} size={20} /> : <MoonIcon color={theme.ink} size={19} />}
              </IconButton>
            </View>
          </View>

          <View role="main" style={styles.main}>
            <View style={[styles.hero, wide && styles.heroWide]}>
              <Text variant="screenTitle" accessibilityRole="header" aria-level={1} style={styles.h1}>
                Co dziś liczymy?
              </Text>
            </View>

            {wide ? (
              <View style={styles.cards}>
                {rows.map((r) => (
                  <Pressable
                    key={r.key}
                    onPress={r.open}
                    accessibilityRole="link"
                    accessibilityLabel={`${r.label}: ${r.hint}`}
                    style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.card, { backgroundColor: theme.surface, borderColor: hovered ? theme.ink : theme.surface, opacity: pressed ? 0.7 : 1 }]}>
                    <View style={[styles.cardIcon, { backgroundColor: theme.field }]}>{r.icon(theme.ink)}</View>
                    {r.locked ? (
                      <View style={styles.cardLock}>
                        <LockIcon color={theme.muted} size={18} />
                      </View>
                    ) : null}
                    <Text variant="item" style={styles.rowLabel}>
                      {r.label}
                    </Text>
                    <Text variant="label" color="muted">
                      {r.hint}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : (
              <View style={styles.list}>
                {rows.map((r) => (
                  <Pressable key={r.key} onPress={r.open} accessibilityRole="link" accessibilityLabel={`${r.label}: ${r.hint}`} style={({ pressed }) => [styles.row, { opacity: pressed ? 0.55 : 1 }]}>
                    {r.icon(theme.muted)}
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text variant="item" style={styles.rowLabel} numberOfLines={1}>
                        {r.label}
                      </Text>
                    </View>
                    {r.locked ? <LockIcon color={theme.muted} size={17} /> : null}
                  </Pressable>
                ))}
              </View>
            )}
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
  topPill: { minHeight: layout.control, paddingHorizontal: 16 },
  main: { flex: 1, gap: spacing.md },
  hero: { flex: 1, minHeight: 120, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xl },
  h1: { fontSize: 28, lineHeight: 34, letterSpacing: -0.6, textAlign: 'center' },
  list: { paddingHorizontal: spacing.sm, paddingBottom: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, minHeight: 52, paddingVertical: 6 },
  rowLabel: { fontSize: 17, lineHeight: 23 },
  heroWide: { flex: 0, minHeight: 0, paddingTop: 72, paddingBottom: 32 },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, paddingBottom: spacing.xl },
  card: { width: 'calc((100% - 20px) / 3)' as unknown as number, borderWidth: 1, borderRadius: 20, padding: 20, gap: 6, minHeight: 150 },
  cardIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  cardLock: { position: 'absolute', top: 20, right: 20 },
});
