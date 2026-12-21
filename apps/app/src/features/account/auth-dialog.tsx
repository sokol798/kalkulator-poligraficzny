/**
 * Okno logowania i rejestracji (przełącznik „Zaloguj się | Zarejestruj się”) nad bieżącą stroną. Otwierają je przyciski na ekranie głównym,
 * karta w menu bocznym, pozycja „Konto” w ustawieniach oraz funkcje tylko dla zalogowanych (baza drukarni,
 * historia) – bez przechodzenia na osobny ekran.
 */
import { router, usePathname } from 'expo-router';
import { useEffect, useRef, type RefObject } from 'react';
import { Animated, Platform, ScrollView, StyleSheet, useWindowDimensions, View, type ViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';

import { CloseIcon } from '@/components/icons';
import { Layer } from '@/components/layer';
import { IconButton } from '@/components/ui';
import { ACCOUNTS_ENABLED } from '@/config/site';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { PROFILE_ROUTE } from './account-routes';
import { AuthFlow, type AuthMode } from './auth-flow';

const useAuthDialog = create<{ open: boolean; stay: boolean; mode: AuthMode }>()(() => ({ open: false, stay: false, mode: 'login' }));

/** Web: element, z którego otwarto okno – po zamknięciu fokus wraca na niego. */
let opener: { focus?: (options?: { preventScroll?: boolean }) => void; isConnected?: boolean } | null = null;

function show(stay: boolean, mode: AuthMode = 'login'): void {
  if (!ACCOUNTS_ENABLED) return;
  opener = Platform.OS === 'web' && typeof document !== 'undefined' ? document.activeElement : null;
  useAuthDialog.setState({ open: true, stay, mode });
}

/** Okno logowania; „register” otwiera je od razu na zakładce „Zarejestruj się”. Inny argument (np. zdarzenie kliknięcia) = logowanie. */
export function openAuthDialog(mode?: unknown): void {
  show(false, mode === 'register' ? 'register' : 'login');
}

/**
 * To samo okno otwarte z funkcji tylko dla zalogowanych (baza drukarni, historia, zapis obliczenia):
 * także po założeniu konta zostajemy na tej stronie – od razu widać to, po co ktoś się logował.
 */
export function openMembersDialog(): void {
  show(true);
}

export function closeAuthDialog(): void {
  useAuthDialog.setState({ open: false });
}

export function AuthDialog() {
  const open = useAuthDialog((s) => s.open);
  const pathname = usePathname();

  // Przejście na inny ekran (np. „Nie pamiętasz hasła?”) zamyka okno.
  useEffect(() => closeAuthDialog(), [pathname]);

  if (!ACCOUNTS_ENABLED) return null;
  return (
    <Layer visible={open} onClose={closeAuthDialog} label="Logowanie i rejestracja">
      {open ? <Body /> : null}
    </Layer>
  );
}

function Body() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const mode = useAuthDialog((s) => s.mode);
  const card = useRef<ViewInstance>(null);
  const anim = useRef(new Animated.Value(0)).current;
  // Kursor od razu w polu e-mail tylko tam, gdzie jest klawiatura – na telefonie nie wysuwamy jej bez pytania.
  const keyboard = Platform.OS === 'web' && typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches;

  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 160, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [anim]);
  useDialogKeyboard(card);

  const done = (how: 'login' | 'register') => {
    const { stay } = useAuthDialog.getState();
    closeAuthDialog();
    // Po zalogowaniu zostajemy tam, gdzie byliśmy; nowe konto pokazuje profil (stan zapisu danych) –
    // chyba że okno otwarto z funkcji dla zalogowanych.
    if (how === 'register' && !stay) router.push(PROFILE_ROUTE);
  };
  // Na telefonie okno jest bliżej góry – pod spodem zostaje miejsce na klawiaturę.
  const phone = width < 600;

  return (
    <View style={styles.fill}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: theme.scrim, opacity: anim }]}>
        {/* Stuknięcie w tło nie zamyka okna – na telefonie to częsty odruch przy chowaniu klawiatury, a zamknięcie
            kasowało wpisany e-mail, hasło i potwierdzenie kodem. Zamyka przycisk X (i Escape na pustym formularzu). */}
        <View style={styles.fill} aria-hidden />
      </Animated.View>
      <View
        pointerEvents="box-none"
        style={[styles.center, { paddingTop: insets.top + (phone ? Math.max(spacing.lg, Math.round(height * 0.07)) : spacing.lg), paddingBottom: insets.bottom + spacing.lg }, phone && styles.top]}>
        <Animated.View style={[styles.frame, { opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }]}>
          <View ref={card} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }, Platform.OS === 'web' && ({ outlineStyle: 'none' } as object)]}>
            <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <AuthFlow onDone={done} autoFocus={keyboard} inDialog initialMode={mode} />
            </ScrollView>
            <View style={styles.close}>
              <IconButton accessibilityLabel="Zamknij okno logowania" onPress={closeAuthDialog} bordered={false} size={36} style={{ backgroundColor: theme.field }}>
                <CloseIcon color={theme.ink} size={18} />
              </IconButton>
            </View>
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

/**
 * Web: fokus zostaje w oknie (Tab krąży po jego polach i przyciskach), a po zamknięciu wraca tam, skąd je otwarto.
 * Gdy żadne pole nie przejęło fokusu (telefon), dostaje go samo okno – czytnik ekranu zaczyna od jego treści.
 * Escape obsługujemy tutaj, bo pola tekstowe nie przepuszczają klawiszy dalej (Layer nie zobaczyłby go z pola e-mail).
 */
function useDialogKeyboard(ref: RefObject<ViewInstance | null>): void {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const root = () => ref.current as unknown as HTMLElement | null;
    const timer = setTimeout(() => {
      const el = root();
      if (!el || el.contains(document.activeElement)) return;
      el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    }, 60);
    const onKey = (e: KeyboardEvent) => {
      const el = root();
      if (e.key === 'Escape') {
        // Escape zamyka tylko pusty formularz – wpisanych danych nie gubimy przypadkowym klawiszem.
        const typed = el ? [...el.querySelectorAll<HTMLInputElement>('input')].some((input) => input.value !== '') : false;
        if (!typed) closeAuthDialog();
        return;
      }
      if (e.key !== 'Tab' || !el) return;
      const items = [...el.querySelectorAll<HTMLElement>('a[href], button, input, textarea, [tabindex]:not([tabindex="-1"])')].filter((item) => !item.hasAttribute('disabled') && item.getClientRects().length > 0);
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      const active = document.activeElement;
      const outside = !el.contains(active) || active === el;
      if (e.shiftKey ? outside || active === first : outside || active === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKey, true);
      if (opener?.isConnected) opener.focus?.({ preventScroll: true });
      opener = null;
    };
  }, [ref]);
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
  top: { justifyContent: 'flex-start' },
  frame: { width: '100%', maxWidth: 440, maxHeight: '100%', flexShrink: 1 },
  card: { flexShrink: 1, borderWidth: 1, borderRadius: radius.sheet, overflow: 'hidden', boxShadow: '0 18px 60px rgba(0,0,0,0.28)' },
  body: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 24 },
  close: { position: 'absolute', top: 14, right: 14 },
});
