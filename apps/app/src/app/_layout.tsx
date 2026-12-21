import '@/global.css';

import { DarkTheme, DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { AuthDialog } from '@/features/account/auth-dialog';
import { startAccountSync } from '@/features/account/sync';
import { AppDrawer, SideNav } from '@/features/shell/app-drawer';
import { useDockedNav } from '@/hooks/use-wide';
import { useAppFonts } from '@/hooks/use-app-fonts';
import { registerOffline } from '@/lib/offline';
import { isStaleChunkError, recoverFromStaleChunk } from '@/lib/stale-version';
import { useStoreHydrated } from '@/store/app-store';
import { palette } from '@/theme/tokens';
import { useAppColorScheme } from '@/theme/use-theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const scheme = useAppColorScheme();
  const colors = palette[scheme === 'dark' ? 'dark' : 'light'];
  const [fontsLoaded, fontError] = useAppFonts();
  const docked = useDockedNav();

  useEffect(() => {
    if (fontsLoaded || fontError || Platform.OS === 'web') SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    registerOffline();
  }, []);

  // Tło strony i kolor paska przeglądarki idą za motywem. Po wczytaniu ustawień zdejmujemy też klasy startowe,
  // którymi skrypt w <head> chowa czarną stronę przed osobami z motywem białym (patrz scripts/postbuild-web.mjs).
  const hydrated = useStoreHydrated();
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined' || !hydrated) return;
    const root = document.documentElement;
    root.style.background = colors.bg;
    document.body.style.background = colors.bg;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colors.bg);
    root.classList.remove('ds-boot', 'ds-light');
  }, [hydrated, colors.bg]);

  // Konto (jeśli jest włączone): śledzenie zmian i synchronizacja danych w tle.
  useEffect(() => startAccountSync(), []);

  if (!fontsLoaded && !fontError && Platform.OS !== 'web') return null;

  const nav = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const sheet = { presentation: 'formSheet' as const, sheetAllowedDetents: [0.82, 1], sheetGrabberVisible: true, sheetCornerRadius: 24, headerShown: false };

  return (
    <ThemeProvider value={{ ...nav, colors: { ...nav.colors, background: colors.bg, card: colors.surface, border: colors.border, text: colors.ink, primary: colors.ink } }}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <View style={{ flex: 1, flexDirection: 'row' }}>
      {docked ? <SideNav /> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Screen name="poligraficzny" options={{ animation: 'none' }} />
        <Stack.Screen name="kalkulator" options={{ animation: 'none' }} />
        <Stack.Screen name="przelicznik" options={{ animation: 'none' }} />
        <Stack.Screen name="specyfikacja" options={{ animation: 'none' }} />
        <Stack.Screen name="drukarnie" options={{ animation: 'none' }} />
        <Stack.Screen name="library" />
        <Stack.Screen name="history" />
        <Stack.Screen name="pick-format" options={sheet} />
        <Stack.Screen name="pick-sheet" options={sheet} />
        <Stack.Screen name="edit-quantity" options={sheet} />
        <Stack.Screen name="edit-price" options={sheet} />
        <Stack.Screen name="edit-waste" options={sheet} />
        <Stack.Screen name="edit-quote" options={sheet} />
        <Stack.Screen name="wynik" />
        <Stack.Screen name="card" />
        <Stack.Screen name="new-format" />
        <Stack.Screen name="new-sheet" />
        <Stack.Screen name="logowanie" />
        <Stack.Screen name="rejestracja" />
        <Stack.Screen name="reset-hasla" />
        <Stack.Screen name="nowe-haslo" />
        <Stack.Screen name="profil" />
        <Stack.Screen name="zgloszenie" />
        <Stack.Screen name="admin" />
        <Stack.Screen name="settings/index" />
        <Stack.Screen name="settings/[item]" />
        <Stack.Screen name="help" />
        <Stack.Screen name="o-kalkulatorze" />
        <Stack.Screen name="regulamin" />
        <Stack.Screen name="polityka-prywatnosci" />
        <Stack.Screen name="licencje" />
        <Stack.Screen name="polityka-cookies" />
      </Stack>
      </View>
      <AppDrawer />
      <AuthDialog />
      </View>
    </ThemeProvider>
  );
}

/** Ekran awaryjny zamiast pustej strony, gdy coś pójdzie nie tak. */
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => Promise<void> }) {
  // Plik ekranu ze starej wersji (po publikacji nowej) – wczytujemy stronę od nowa.
  const stale = isStaleChunkError(error);
  useEffect(() => {
    if (stale) recoverFromStaleChunk(error);
  }, [stale, error]);
  const reset = () => {
    try {
      if (Platform.OS === 'web') {
        globalThis.localStorage?.removeItem('printcalc-v3');
        // Wylogowujemy też konto: dane z konta wrócą po ponownym zalogowaniu.
        globalThis.localStorage?.removeItem('printcalc-auth');
      }
    } catch {
      // brak dostępu do pamięci – pomijamy
    }
    // Uszkodzone dane siedzą też w pamięci otwartej strony – samo „spróbuj ponownie” wracało do tego samego błędu.
    // Wczytujemy stronę od nowa, od ekranu głównego.
    if (Platform.OS === 'web' && globalThis.location) globalThis.location.replace(`${process.env.EXPO_BASE_URL ?? ''}/`);
    else void retry();
  };
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12, backgroundColor: '#0b0c0e' }}>
      <Text style={{ fontSize: 20, fontWeight: '600', color: '#f2f2f0', textAlign: 'center' }}>{stale ? 'Jest nowa wersja kalkulatora' : 'Coś poszło nie tak'}</Text>
      <Text style={{ fontSize: 14, color: '#a0a4ab', textAlign: 'center', maxWidth: 420 }}>
        {stale ? 'Wczytuję ją… Jeśli strona się nie odświeży, dotknij „Odśwież stronę”. Twoje dane zostają.' : 'Spróbuj ponownie. Jeśli błąd się powtarza, wyczyść zapisane dane aplikacji – historia i ustawienia zostaną usunięte.'}
      </Text>
      {stale ? null : <Text style={{ fontSize: 12, color: '#a0a4ab', textAlign: 'center' }}>{error.message}</Text>}
      {stale ? (
        <Pressable onPress={() => globalThis.location?.reload()} accessibilityRole="button" style={{ backgroundColor: '#f2f2f0', borderRadius: 999, paddingHorizontal: 22, paddingVertical: 12 }}>
          <Text style={{ color: '#141517', fontWeight: '600' }}>Odśwież stronę</Text>
        </Pressable>
      ) : null}
      {stale ? null : (
        <>
          <Pressable onPress={() => void retry()} accessibilityRole="button" style={{ backgroundColor: '#f2f2f0', borderRadius: 999, paddingHorizontal: 22, paddingVertical: 12 }}>
            <Text style={{ color: '#141517', fontWeight: '600' }}>Spróbuj ponownie</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              router.replace('/');
              void retry();
            }}
            accessibilityRole="button"
            style={{ borderRadius: 999, borderWidth: 1, borderColor: '#2e3137', paddingHorizontal: 22, paddingVertical: 12 }}>
            <Text style={{ color: '#f2f2f0' }}>Wróć do ekranu głównego</Text>
          </Pressable>
          <Pressable onPress={reset} accessibilityRole="button" style={{ borderRadius: 999, borderWidth: 1, borderColor: '#2e3137', paddingHorizontal: 22, paddingVertical: 12 }}>
            <Text style={{ color: '#f2f2f0' }}>Wyczyść dane i uruchom ponownie</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}
