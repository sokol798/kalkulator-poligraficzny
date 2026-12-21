/**
 * Ekrany przed zalogowaniem: logowanie i nowe konto (wspólny formularz z auth-flow.tsx), prośba o link do nowego
 * hasła i ustawienie hasła z linku. Kalkulatory działają bez konta; konto otwiera specyfikację, bazę drukarni i historię
 * (members.ts) i daje te same dane na kilku urządzeniach.
 */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Card, PillButton, Screen, StackHeader } from '@/components/ui';
import { ACCOUNTS_ENABLED, SITE } from '@/config/site';
import { spacing } from '@/theme/tokens';

import { requestPasswordReset, setNewPassword } from './account-actions';
import { FORGOT_ROUTE, LOGIN_ROUTE, PROFILE_ROUTE } from './account-routes';
import { AccountsOff, EmailField, FormCard, FormMessage, isEmail, PASSWORD_HINT, PasswordField, passwordProblem, TextLink } from './account-ui';
import { AuthFlow, errorText, useServerInfo } from './auth-flow';
import { useAuthReady, useAuthStore } from './auth-store';

/** Zalogowana osoba nie ma czego szukać na ekranach logowania – przenosimy ją do profilu. */
function useRedirectWhenSignedIn(): void {
  const ready = useAuthReady();
  const signedIn = useAuthStore((s) => s.token != null);
  useEffect(() => {
    if (ready && signedIn) router.replace(PROFILE_ROUTE);
  }, [ready, signedIn]);
}

/** Strona z tym samym formularzem co okno logowania (adres otwarty bezpośrednio, powrót z profilu, wygasła sesja). */
function AuthPage({ title, mode }: { title: string; mode: 'login' | 'register' }) {
  useRedirectWhenSignedIn();
  if (!ACCOUNTS_ENABLED) return <AccountsOff title={title} />;
  return (
    <Screen footer header={<StackHeader title={title} />}>
      <Card style={{ paddingVertical: 20 }}>
        <AuthFlow onDone={() => router.replace(PROFILE_ROUTE)} initialMode={mode} />
      </Card>
    </Screen>
  );
}

export function LoginScreen() {
  return <AuthPage title="Logowanie" mode="login" />;
}

export function RegisterScreen() {
  return <AuthPage title="Nowe konto" mode="register" />;
}

export function ForgotPasswordScreen() {
  const info = useServerInfo();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (!ACCOUNTS_ENABLED) return <AccountsOff title="Nowe hasło" />;

  const unavailable = info?.passwordReset === false;
  const submit = async () => {
    if (busy || unavailable) return;
    if (!isEmail(email)) return setError('Podaj poprawny adres e-mail.');
    setBusy(true);
    setError(null);
    try {
      await requestPasswordReset(email.trim());
      setSent(true);
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  return (
    <Screen footer header={<StackHeader title="Nowe hasło" />}>
      <FormCard title="Nie pamiętasz hasła?" lead="Podaj e-mail konta. Wyślemy link, którym ustawisz nowe hasło.">
        {unavailable ? (
          <FormMessage kind="info">{`Wysyłanie e-maili nie jest jeszcze włączone. Napisz na ${SITE.contactEmail} z adresu przypisanego do konta – pomożemy ustawić nowe hasło.`}</FormMessage>
        ) : sent ? (
          <>
            <FormMessage kind="ok">Jeśli konto z tym adresem istnieje, wysłaliśmy na nie link. Działa przez 60 minut. Sprawdź też folder ze spamem.</FormMessage>
            <PillButton kind="secondary" title="Wróć do logowania" onPress={() => router.replace(LOGIN_ROUTE)} />
          </>
        ) : (
          <>
            <EmailField value={email} onChangeText={setEmail} onSubmit={submit} />
            {error ? <FormMessage>{error}</FormMessage> : null}
            <PillButton title={busy ? 'Wysyłam…' : 'Wyślij link'} onPress={submit} disabled={busy} />
          </>
        )}
      </FormCard>
    </Screen>
  );
}

/** Ekran z linku w e-mailu: …/nowe-haslo#kod=… (kod jest po znaku #, więc nie trafia do serwera strony). */
export function NewPasswordScreen() {
  // Kod czytamy po starcie w przeglądarce – gotowy HTML strony go nie zna (ten sam pierwszy render).
  const [code, setCode] = useState<string | null | undefined>(undefined);
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const hash = typeof location !== 'undefined' ? location.hash : '';
    const value = /[#&]kod=([\w-]{20,200})/.exec(hash)?.[1] ?? null;
    setCode(value);
    if (!value || typeof history === 'undefined') return;
    // Usuwamy kod z adresu, żeby nie został w historii przeglądarki. Nawigacja aplikacji tuż po starcie
    // wpisuje adres na nowo, dlatego powtarzamy to po chwili (stan historii zostaje bez zmian).
    const clear = () => {
      if (location.hash.includes('kod=')) history.replaceState(history.state, '', location.pathname + location.search);
    };
    const timers = [0, 400, 1500].map((ms) => setTimeout(clear, ms));
    return () => timers.forEach(clearTimeout);
  }, []);

  if (!ACCOUNTS_ENABLED) return <AccountsOff title="Nowe hasło" />;

  const submit = async () => {
    if (busy || !code) return;
    const problem = passwordProblem(password, 'nowe hasło');
    if (problem) return setError(problem);
    setBusy(true);
    setError(null);
    try {
      setSignedIn(await setNewPassword(code, password));
      setDone(true);
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  return (
    <Screen footer header={<StackHeader title="Nowe hasło" onBack={() => router.replace(LOGIN_ROUTE)} backLabel="Do logowania" />}>
      <FormCard title="Ustaw nowe hasło" lead={done ? undefined : 'Po zapisaniu hasła zalogujesz się nim na każdym urządzeniu. Wszystkie dotychczasowe sesje zostaną wylogowane.'}>
        {done ? (
          <>
            <FormMessage kind="ok">{signedIn ? 'Hasło zostało zmienione. Jesteś już zalogowany na tym urządzeniu.' : 'Hasło zostało zmienione. Zaloguj się nowym hasłem.'}</FormMessage>
            {signedIn ? <PillButton title="Przejdź do profilu" onPress={() => router.replace(PROFILE_ROUTE)} /> : <PillButton title="Zaloguj się" onPress={() => router.replace(LOGIN_ROUTE)} />}
          </>
        ) : code === null ? (
          <>
            <FormMessage>Ten link jest niepełny albo nieaktualny. Otwórz go ponownie z e-maila albo poproś o nowy.</FormMessage>
            <PillButton title="Poproś o nowy link" onPress={() => router.replace(FORGOT_ROUTE)} />
          </>
        ) : (
          <View style={{ gap: spacing.lg }}>
            <PasswordField isNew label="Nowe hasło" value={password} onChangeText={setPassword} onSubmit={submit} hint={PASSWORD_HINT} />
            {error ? <FormMessage>{error}</FormMessage> : null}
            <PillButton title={busy ? 'Zapisuję…' : 'Zapisz hasło'} onPress={submit} disabled={busy || !code} />
            {error ? <TextLink center label="Poproś o nowy link" onPress={() => router.replace(FORGOT_ROUTE)} /> : null}
          </View>
        )}
      </FormCard>
    </Screen>
  );
}
