/**
 * Ekrany przed zalogowaniem: logowanie, nowe konto, prośba o link do nowego hasła i ustawienie hasła z linku.
 * Aplikacja działa bez konta – te ekrany są dodatkiem dla osób, które chcą mieć dane na kilku urządzeniach.
 */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { TextField } from '@/components/text-field';
import { Card, PillButton, Screen, StackHeader, Text } from '@/components/ui';
import { ACCOUNTS_ENABLED, SITE } from '@/config/site';
import { spacing } from '@/theme/tokens';

import { getServerInfo, login, register, requestPasswordReset, setNewPassword, type ServerInfo } from './account-actions';
import { AccountsOff, Checkbox, EmailField, Field, FormCard, FormMessage, isEmail, MIN_PASSWORD, PasswordField, TextLink } from './account-ui';
import { ApiError } from './api';
import { useAuthReady, useAuthStore } from './auth-store';

export const LOGIN_ROUTE = '/logowanie' as const;
export const REGISTER_ROUTE = '/rejestracja' as const;
export const PROFILE_ROUTE = '/profil' as const;
export const FORGOT_ROUTE = '/reset-hasla' as const;

const errorText = (err: unknown) => (err instanceof ApiError ? err.message : 'Coś poszło nie tak. Spróbuj ponownie.');

/** Zalogowana osoba nie ma czego szukać na ekranach logowania – przenosimy ją do profilu. */
function useRedirectWhenSignedIn(): void {
  const ready = useAuthReady();
  const signedIn = useAuthStore((s) => s.token != null);
  useEffect(() => {
    if (ready && signedIn) router.replace(PROFILE_ROUTE);
  }, [ready, signedIn]);
}

/** Co serwer ma włączone; null, dopóki nie odpowie (albo gdy nie ma połączenia). */
function useServerInfo(): ServerInfo | null {
  const [info, setInfo] = useState<ServerInfo | null>(null);
  useEffect(() => {
    let alive = true;
    getServerInfo()
      .then((i) => alive && setInfo(i))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);
  return info;
}

function SwitchCard({ question, action, onPress }: { question: string; action: string; onPress: () => void }) {
  return (
    <Card style={{ gap: spacing.md }}>
      <Text variant="label" color="muted" style={{ textAlign: 'center' }}>
        {question}
      </Text>
      <PillButton kind="secondary" title={action} onPress={onPress} />
    </Card>
  );
}

export function LoginScreen() {
  useRedirectWhenSignedIn();
  const notice = useAuthStore((s) => s.notice);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!ACCOUNTS_ENABLED) return <AccountsOff title="Logowanie" />;

  const submit = async () => {
    if (busy) return;
    if (!isEmail(email)) return setError('Podaj poprawny adres e-mail.');
    if (!password) return setError('Wpisz hasło.');
    setBusy(true);
    setError(null);
    try {
      await login(email.trim(), password);
      router.replace(PROFILE_ROUTE);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <Screen footer header={<StackHeader title="Logowanie" />}>
      <FormCard title="Zaloguj się" lead="Historia, własne formaty i arkusze oraz ustawienia – takie same na każdym urządzeniu.">
        {notice && !error ? <FormMessage kind="info">{notice}</FormMessage> : null}
        <EmailField value={email} onChangeText={setEmail} onSubmit={submit} />
        <PasswordField value={password} onChangeText={setPassword} onSubmit={submit} />
        {error ? <FormMessage>{error}</FormMessage> : null}
        <PillButton title={busy ? 'Loguję…' : 'Zaloguj się'} onPress={submit} disabled={busy} />
        <TextLink center label="Nie pamiętasz hasła?" onPress={() => router.push(FORGOT_ROUTE)} />
      </FormCard>
      <SwitchCard question="Nie masz jeszcze konta?" action="Utwórz konto" onPress={() => router.replace(REGISTER_ROUTE)} />
    </Screen>
  );
}

export function RegisterScreen() {
  useRedirectWhenSignedIn();
  const info = useServerInfo();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!ACCOUNTS_ENABLED) return <AccountsOff title="Nowe konto" />;

  const closed = info?.registration === false;
  const submit = async () => {
    if (busy || closed) return;
    if (!isEmail(email)) return setError('Podaj poprawny adres e-mail.');
    if ([...password].length < MIN_PASSWORD) return setError(`Hasło musi mieć co najmniej ${MIN_PASSWORD} znaków.`);
    if (!accepted) return setError('Zaznacz zgodę na regulamin i politykę prywatności.');
    setBusy(true);
    setError(null);
    try {
      await register({ email: email.trim(), password, name: name.trim() });
      router.replace(PROFILE_ROUTE);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };
  const doc = (label: string, href: '/regulamin' | '/polityka-prywatnosci') => (
    <Text variant="label" accessibilityRole="link" onPress={() => router.push(href)} style={{ textDecorationLine: 'underline' }}>
      {label}
    </Text>
  );

  return (
    <Screen footer header={<StackHeader title="Nowe konto" />}>
      <FormCard title="Utwórz konto" lead="Konto jest bezpłatne. Po rejestracji dane z tego urządzenia – historia, własne formaty i arkusze, ustawienia – zapiszą się na koncie.">
        {closed ? <FormMessage kind="info">Zakładanie nowych kont jest teraz wyłączone. Jeśli masz już konto, zaloguj się.</FormMessage> : null}
        <Field label="Imię lub nazwa firmy" optional>
          <TextField value={name} onChangeText={setName} accessibilityLabel="Imię lub nazwa firmy" autoComplete="name" textContentType="name" maxLength={80} />
        </Field>
        <EmailField value={email} onChangeText={setEmail} onSubmit={submit} />
        <PasswordField isNew value={password} onChangeText={setPassword} onSubmit={submit} hint={`Co najmniej ${MIN_PASSWORD} znaków. Najlepiej kilka słów albo hasło z menedżera haseł.`} />
        <Checkbox checked={accepted} onChange={setAccepted} label="Akceptuję regulamin i politykę prywatności">
          <Pressable onPress={() => setAccepted((v) => !v)} accessible={false}>
            <Text variant="label" color="muted">
              Akceptuję {doc('regulamin', '/regulamin')} i {doc('politykę prywatności', '/polityka-prywatnosci')}.
            </Text>
          </Pressable>
        </Checkbox>
        {error ? <FormMessage>{error}</FormMessage> : null}
        <PillButton title={busy ? 'Tworzę konto…' : 'Utwórz konto'} onPress={submit} disabled={busy || closed} />
      </FormCard>
      <SwitchCard question="Masz już konto?" action="Zaloguj się" onPress={() => router.replace(LOGIN_ROUTE)} />
    </Screen>
  );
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
    if ([...password].length < MIN_PASSWORD) return setError(`Hasło musi mieć co najmniej ${MIN_PASSWORD} znaków.`);
    setBusy(true);
    setError(null);
    try {
      await setNewPassword(code, password);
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
            <FormMessage kind="ok">Hasło zostało zmienione. Zaloguj się nowym hasłem.</FormMessage>
            <PillButton title="Zaloguj się" onPress={() => router.replace(LOGIN_ROUTE)} />
          </>
        ) : code === null ? (
          <>
            <FormMessage>Ten link jest niepełny albo nieaktualny. Otwórz go ponownie z e-maila albo poproś o nowy.</FormMessage>
            <PillButton title="Poproś o nowy link" onPress={() => router.replace(FORGOT_ROUTE)} />
          </>
        ) : (
          <View style={{ gap: spacing.lg }}>
            <PasswordField isNew label="Nowe hasło" value={password} onChangeText={setPassword} onSubmit={submit} hint={`Co najmniej ${MIN_PASSWORD} znaków.`} />
            {error ? <FormMessage>{error}</FormMessage> : null}
            <PillButton title={busy ? 'Zapisuję…' : 'Zapisz hasło'} onPress={submit} disabled={busy || !code} />
            {error ? <TextLink center label="Poproś o nowy link" onPress={() => router.replace(FORGOT_ROUTE)} /> : null}
          </View>
        )}
      </FormCard>
    </Screen>
  );
}
