/**
 * Menu boczne (szuflada) w stylu czatu: narzędzia, biblioteka i historia, ostatnie obliczenia,
 * a na dole konto (albo zachęta do zalogowania), „Nowe obliczenie” i ustawienia. Otwiera je przycisk z dwiema kreskami
 * w lewym górnym rogu.
 */
import { router, useGlobalSearchParams, usePathname } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type PressableInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChevronRight, ComposeIcon, GearIcon, HistoryIcon, HomeIcon, LibraryIcon, LockIcon, ShieldIcon, UserIcon } from '@/components/icons';
import { LogoMark } from '@/components/logo-mark';
import { Hairline, IconButton, PillButton, Text } from '@/components/ui';
import { ACCOUNTS_ENABLED, SITE } from '@/config/site';
import { Avatar } from '@/features/account/account-ui';
import { openAuthDialog } from '@/features/account/auth-dialog';
import { useAuthReady, useSignedInUser } from '@/features/account/auth-store';
import { isMemberTool, useMemberAccess } from '@/features/account/members';
import { TOOLS, ToolIcon } from '@/features/calculator/functions-menu';
import { useHistory } from '@/features/history/use-history';
import { t } from '@/i18n/pl';
import { SIDE_NAV_WIDTH, useDockedNav } from '@/hooks/use-wide';
import { useAppStore, type HistoryEntry } from '@/store/app-store';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { useShell } from './shell-store';

const RECENT = 8;

/** Stałe menu po lewej stronie na komputerze (ta sama zawartość co szuflada). */
export function SideNav() {
  const pathname = usePathname();
  return <Panel pathname={pathname} onClose={() => undefined} docked />;
}

export function AppDrawer() {
  const docked = useDockedNav();
  const open = useShell((s) => s.drawer) && !docked;
  const close = useShell((s) => s.closeDrawer);
  const pathname = usePathname();
  const anim = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(false);

  // Zamykamy po przejściu na inny ekran.
  useEffect(() => {
    close();
  }, [pathname, close]);

  useEffect(() => {
    const native = Platform.OS !== 'web';
    if (open) {
      setMounted(true);
      Animated.timing(anim, { toValue: 1, duration: 200, useNativeDriver: native }).start();
    } else {
      Animated.timing(anim, { toValue: 0, duration: 150, useNativeDriver: native }).start(({ finished }) => finished && setMounted(false));
    }
  }, [open, anim]);

  // Esc zamyka menu (web).
  useEffect(() => {
    if (!open || Platform.OS !== 'web') return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    globalThis.addEventListener?.('keydown', onKey);
    return () => globalThis.removeEventListener?.('keydown', onKey);
  }, [open, close]);

  if (!mounted) return null;
  return <Panel anim={anim} pathname={pathname} onClose={close} />;
}

function Panel({ anim, pathname, onClose, docked }: { anim?: Animated.Value; pathname: string; onClose: () => void; docked?: boolean }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width: screen, height: screenHeight } = useWindowDimensions();
  const width = Math.min(340, Math.round(screen * 0.86));
  const history = useHistory();
  // Baza drukarni i historia są dla zalogowanych – niezalogowanej osobie pokazujemy przy nich kłódkę.
  const locked = useMemberAccess() === 'locked';
  const account = useSignedInUser();
  const accountKnown = useAuthReady();
  const first = useRef<PressableInstance>(null);
  // Otwarty konkretny przelicznik (…/przelicznik?k=…): pozycja „Przelicznik” w menu wraca wtedy do listy przeliczników.
  const openConverter = Boolean(useGlobalSearchParams<{ k?: string }>().k);

  // Fokus na pierwszą pozycję – klawiatura i czytnik ekranu zaczynają w menu.
  useEffect(() => {
    if (Platform.OS === 'web' && !docked) (first.current as unknown as HTMLElement | null)?.focus?.();
  }, [docked]);

  const go = (path: Parameters<typeof router.navigate>[0]) => () => {
    onClose();
    router.navigate(path);
  };
  const openEntry = (h: HistoryEntry) => () => {
    const s = useAppStore.getState();
    s.loadInputs(h.inputs);
    useAppStore.setState({ currentEntryId: h.id });
    onClose();
    router.push('/card');
  };
  // Zachęta do zalogowania otwiera okno nad bieżącą stroną. Na stronie logowania jej nie ma – formularz już tam jest.
  const signIn = () => {
    onClose();
    openAuthDialog();
  };
  const onSignInPage = pathname === '/logowanie' || pathname === '/rejestracja';
  const [choosing, setChoosing] = useState(false);
  // „Nowe obliczenie” → wybór narzędzia; kalkulator poligraficzny startuje od czystych danych.
  const start = (tool: (typeof TOOLS)[number]) => () => {
    if (tool.key === 'calc') useAppStore.getState().newCalculation();
    onClose();
    router.navigate(tool.route);
  };

  type NavEntry = { key: string; label: string; icon: (c: string) => ReactNode; path: Parameters<typeof router.navigate>[0]; match: string; locked?: boolean };
  const groups: NavEntry[][] = [
    [
      { key: 'home', label: 'Ekran główny', icon: (c) => <HomeIcon color={c} size={21} />, path: '/', match: '/' },
      ...TOOLS.map((tool) => ({ key: tool.key, label: tool.label, icon: (c: string) => <ToolIcon tool={tool.key} color={c} size={21} />, path: tool.route, match: tool.route, locked: locked && isMemberTool(tool.key) })),
    ],
    [
      { key: 'library', label: t.library.title, icon: (c) => <LibraryIcon color={c} size={21} />, path: '/library', match: '/library' },
      { key: 'history', label: t.history.title, icon: (c) => <HistoryIcon color={c} size={21} />, path: '/history', match: '/history', locked },
      ...(account?.admin ? [{ key: 'admin', label: 'Panel administratora', icon: (c: string) => <ShieldIcon color={c} size={21} />, path: '/admin' as const, match: '/admin' }] : []),
    ],
  ];
  const recent = history.slice(0, RECENT);

  const content = (
    <>
        <View style={styles.head}>
          <Pressable onPress={go('/')} accessibilityRole="link" accessibilityLabel={`${SITE.name} – ekran główny`} style={({ pressed }) => [styles.brand, pressed && { opacity: 0.7 }]}>
            <LogoMark size={30} />
            <Text variant="screenTitle" style={styles.brandText}>
              {SITE.name}
            </Text>
          </Pressable>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {groups.map((group, g) => (
            <View key={g}>
              {g > 0 ? (
                <View style={styles.divider}>
                  <Hairline />
                </View>
              ) : null}
              <View style={styles.nav}>
                {group.map((it) => {
                  const active = pathname === it.match;
                  return (
                    <Pressable
                      key={it.key}
                      ref={it.key === 'home' ? first : undefined}
                      onPress={active && !(it.key === 'convert' && openConverter) ? onClose : go(it.path)}
                      accessibilityRole="link"
                      accessibilityLabel={it.locked ? `${it.label} – po zalogowaniu` : undefined}
                      aria-current={active ? 'page' : undefined}
                      style={({ pressed }) => [styles.navItem, { backgroundColor: active ? theme.field : 'transparent', opacity: pressed ? 0.6 : 1 }]}>
                      {it.icon(theme.ink)}
                      <Text variant="item" style={styles.navLabel} numberOfLines={1}>
                        {it.label}
                      </Text>
                      {it.locked ? (
                        <View style={styles.navLock}>
                          <LockIcon color={theme.muted} size={15} />
                        </View>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}

          <View style={styles.divider}>
            <Hairline />
          </View>

          <Text variant="label" color="muted" style={styles.recentTitle}>
            Ostatnie obliczenia
          </Text>
          {recent.length ? (
            recent.map((h) => (
              <Pressable key={h.id} onPress={openEntry(h)} accessibilityRole="link" style={({ pressed }) => [styles.recent, pressed && { opacity: 0.6 }]}>
                <Text variant="body" style={styles.recentText} numberOfLines={1}>
                  {h.name || t.history.untitled(h.summary.formatName)}
                </Text>
              </Pressable>
            ))
          ) : (
            <Text variant="label" color="muted" style={styles.recentEmpty}>
              {locked ? 'Zobaczysz je po zalogowaniu.' : 'Tu pojawią się obliczenia zapisane w kalkulatorze poligraficznym.'}
            </Text>
          )}
        </ScrollView>

        {choosing ? (
          <View style={[styles.chooser, { backgroundColor: theme.surface, borderColor: theme.border }]} accessibilityRole="menu" aria-label="Wybierz narzędzie">
            <Text variant="label" color="muted" style={styles.chooserTitle}>
              Co chcesz policzyć?
            </Text>
            {TOOLS.map((tool) => (
              <Pressable key={tool.key} onPress={start(tool)} accessibilityRole="menuitem" accessibilityLabel={locked && isMemberTool(tool.key) ? `${tool.label} – po zalogowaniu` : tool.label} style={({ pressed }) => [styles.choice, { backgroundColor: pressed ? theme.field : 'transparent' }]}>
                <ToolIcon tool={tool.key} color={theme.ink} size={21} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text variant="bodySemibold" numberOfLines={1}>
                    {tool.label}
                  </Text>
                  <Text variant="small" color="muted" numberOfLines={1}>
                    {tool.hint}
                  </Text>
                </View>
                {locked && isMemberTool(tool.key) ? <LockIcon color={theme.muted} size={15} /> : null}
              </Pressable>
            ))}
          </View>
        ) : null}

        {/* Zalogowana osoba ma swój profil pod awatarem na dole menu – zachęta jest tylko dla niezalogowanych. */}
        {!ACCOUNTS_ENABLED || !accountKnown || account || choosing || onSignInPage ? null : screenHeight >= 700 ? (
          <View style={[styles.promo, { backgroundColor: theme.field }]}>
            <Text variant="bodySemibold">Miej wszystko w jednym miejscu</Text>
            <Text variant="small" color="muted">
              Specyfikacja, baza drukarni i historia – z bezpłatnym kontem.
            </Text>
            <PillButton kind="secondary" title="Zaloguj się" onPress={signIn} style={styles.promoButton} />
          </View>
        ) : (
          // Niski ekran: sama linijka zamiast karty, żeby menu nie trzeba było przewijać po każdą pozycję.
          <Pressable
            onPress={signIn}
            accessibilityRole="button"
            accessibilityLabel="Zaloguj się"
            style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.account, { backgroundColor: hovered ? theme.field : 'transparent', opacity: pressed ? 0.6 : 1 }]}>
            <View style={[styles.accountIcon, { backgroundColor: theme.field }]}>
              <UserIcon color={theme.ink} size={19} />
            </View>
            <View style={styles.accountText}>
              <Text variant="bodySemibold" numberOfLines={1}>
                Zaloguj się
              </Text>
              <Text variant="small" color="muted" numberOfLines={1}>
                wszystko w jednym miejscu
              </Text>
            </View>
            <ChevronRight color={theme.muted} />
          </Pressable>
        )}

        <View style={[styles.foot, { borderTopColor: theme.border }]}>
          <Pressable onPress={() => setChoosing((v) => !v)} accessibilityRole="button" aria-expanded={choosing} style={({ pressed }) => [styles.cta, { backgroundColor: theme.accent, opacity: pressed ? 0.85 : 1 }]}>
            <ComposeIcon color={theme.onAccent} size={20} />
            <Text variant="bodySemibold" color="onAccent" style={{ fontSize: 16 }}>
              Nowe obliczenie
            </Text>
          </Pressable>
          {ACCOUNTS_ENABLED ? (
            // Profil – jedno miejsce na konto, historię, ustawienia i aktywność (zamiast osobnego przycisku ustawień).
            <IconButton accessibilityLabel={account ? `Profil: ${account.name || account.email}` : 'Profil'} onPress={go('/profil')} size={48}>
              {account ? <Avatar user={account} size={34} /> : <UserIcon color={theme.ink} size={22} />}
            </IconButton>
          ) : (
            <IconButton accessibilityLabel={t.settings.title} onPress={go('/settings')} size={48}>
              <GearIcon color={theme.ink} size={22} />
            </IconButton>
          )}
        </View>
    </>
  );

  if (docked || !anim) {
    return (
      <View role="navigation" aria-label="Menu" style={[styles.docked, { backgroundColor: theme.surface, borderRightColor: theme.border, paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.lg }]}>
        {content}
      </View>
    );
  }

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: theme.scrim, opacity: anim }]}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Zamknij menu" accessibilityRole="button" />
      </Animated.View>
      <Animated.View
        role="dialog"
        aria-modal
        aria-label="Menu"
        style={[
          styles.panel,
          {
            width,
            backgroundColor: theme.surface,
            paddingTop: insets.top + spacing.xl,
            paddingBottom: insets.bottom + spacing.lg,
            transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] }) }],
          },
        ]}>
        {content}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  docked: { width: SIDE_NAV_WIDTH, height: '100%', paddingHorizontal: spacing.lg, borderRightWidth: StyleSheet.hairlineWidth },
  panel: { position: 'absolute', top: 0, bottom: 0, left: 0, paddingHorizontal: spacing.lg, borderTopRightRadius: 28, borderBottomRightRadius: 28 },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg, paddingHorizontal: 4 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexShrink: 1 },
  brandText: { fontSize: 22, lineHeight: 28, letterSpacing: -0.4 },
  scroll: { paddingBottom: spacing.xl },
  nav: { gap: 4 },
  navItem: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 46, paddingHorizontal: 12, borderRadius: radius.md },
  navLabel: { fontSize: 16, lineHeight: 21, flexShrink: 1 },
  navLock: { marginLeft: 'auto' },
  divider: { marginVertical: spacing.md, marginHorizontal: 12 },
  recentTitle: { marginHorizontal: 12, marginTop: spacing.xs, marginBottom: spacing.sm },
  recent: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 12 },
  recentText: { fontSize: 15, lineHeight: 20 },
  recentEmpty: { marginHorizontal: 12 },
  account: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 10, paddingVertical: 8, marginTop: spacing.xs, marginBottom: spacing.sm, borderRadius: radius.md },
  accountIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  promo: { borderRadius: radius.lg, padding: 14, gap: spacing.sm, marginTop: spacing.xs, marginBottom: spacing.sm },
  promoButton: { minHeight: 40, alignSelf: 'flex-start', paddingHorizontal: 18, marginTop: 4 },
  accountText: { flex: 1, minWidth: 0, gap: 1 },
  foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, paddingTop: spacing.lg, marginTop: spacing.xs, borderTopWidth: StyleSheet.hairlineWidth },
  chooser: { borderWidth: 1, borderRadius: 22, paddingVertical: spacing.sm, marginTop: spacing.sm, boxShadow: '0 6px 24px rgba(17,17,17,0.10)' },
  chooserTitle: { marginHorizontal: 16, marginTop: 4, marginBottom: 2 },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 52, paddingHorizontal: 16, paddingVertical: 6 },
  cta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 48, borderRadius: radius.pill, paddingHorizontal: 22 },
});
