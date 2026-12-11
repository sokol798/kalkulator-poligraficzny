/**
 * Logowanie i rejestracja w jednym formularzu: najpierw sam e-mail, a potem – zależnie od tego, czy konto
 * z tym adresem istnieje – hasło albo krótki formularz nowego konta. Ten sam formularz jest w oknie nad
 * stroną (AuthDialog) i na stronach /logowanie oraz /rejestracja.
 */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, View } from 'react-native';

import { TextField } from '@/components/text-field';
import { PillButton, Text } from '@/components/ui';
import { spacing } from '@/theme/tokens';

import { accountExists, getServerInfo, login, register, type ServerInfo } from './account-actions';
import { FORGOT_ROUTE } from './account-routes';
import { Checkbox, EmailField, Field, FormMessage, isEmail, LockedEmail, MIN_PASSWORD, PasswordField, TextLink } from './account-ui';
import { ApiError } from './api';
import { useAuthStore } from './auth-store';

export const errorText = (err: unknown) => (err instanceof ApiError ? err.message : 'Coś poszło nie tak. Spróbuj ponownie.');

/** Co serwer ma włączone; null, dopóki nie odpowie (albo gdy nie ma połączenia). */
export function useServerInfo(): ServerInfo | null {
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

/** Regulamin i polityka otwierają się w nowej karcie, żeby nie zgubić wypełnionego formularza. */
function openDocument(path: 'regulamin' | 'polityka-prywatnosci'): void {
  if (Platform.OS === 'web') void Linking.openURL(`${(process.env.EXPO_BASE_URL ?? '').replace(/\/$/, '')}/${path}`).catch(() => undefined);
  else router.push(`/${path}`);
}

type Step = 'email' | 'login' | 'create';

const HEAD: Record<Step, { title: string; lead: string | null }> = {
  email: { title: 'Zaloguj się lub zarejestruj', lead: 'Konto otwiera bazę drukarni i historię obliczeń. Twoje formaty, arkusze i ustawienia są takie same na każdym urządzeniu.' },
  login: { title: 'Wpisz hasło', lead: null },
  create: { title: 'Utwórz konto', lead: 'Nie ma jeszcze konta z tym adresem. Ustaw hasło – dane z tego urządzenia zapiszą się na koncie.' },
};

export function AuthFlow({
  onDone,
  autoFocus,
  inDialog,
}: {
  /** Po zalogowaniu albo utworzeniu konta. */
  onDone: (how: 'login' | 'register') => void;
  /** Kursor od razu w polu e-mail (tylko w oknie – gotowy HTML strony nie może się różnić od pierwszego renderu). */
  autoFocus?: boolean;
  /** W oknie nad stroną tytuł zostawia miejsce na przycisk zamknięcia. */
  inDialog?: boolean;
}) {
  const notice = useAuthStore((s) => s.notice);
  const info = useServerInfo();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Wyjaśnienie nad polem hasła, np. że konto z tym adresem już istnieje. */
  const [hint, setHint] = useState<string | null>(null);
  /** Serwer nie umiał powiedzieć, czy konto istnieje – przy haśle pokazujemy też drogę do nowego konta. */
  const [unsure, setUnsure] = useState(false);
  /** Powrót do pierwszego kroku („Zmień”) ustawia kursor w polu e-mail. */
  const [returned, setReturned] = useState(false);

  const go = (next: Step) => {
    setStep(next);
    setPassword('');
    setError(null);
    setBusy(false);
  };
  const changeEmail = () => {
    setHint(null);
    setReturned(true);
    go('email');
  };

  const checkEmail = async () => {
    if (busy) return;
    const address = email.trim();
    if (!isEmail(address)) return setError('Podaj poprawny adres e-mail.');
    setBusy(true);
    setError(null);
    setHint(null);
    try {
      const exists = await accountExists(address);
      setEmail(address);
      setUnsure(false);
      go(exists ? 'login' : 'create');
    } catch (err) {
      // Starsza wersja serwera kont nie zna tego pytania – wtedy pytamy o hasło i zostawiamy drogę do nowego konta.
      if (err instanceof ApiError && err.code === 'not_found') {
        setEmail(address);
        setUnsure(true);
        go('login');
        return;
      }
      setError(errorText(err));
      setBusy(false);
    }
  };

  const signIn = async () => {
    if (busy) return;
    if (!password) return setError('Wpisz hasło.');
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      onDone('login');
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  const closed = info?.registration === false;
  const create = async () => {
    if (busy || closed) return;
    if ([...password].length < MIN_PASSWORD) return setError(`Hasło musi mieć co najmniej ${MIN_PASSWORD} znaków.`);
    if (!accepted) return setError('Zaznacz, że akceptujesz regulamin i znasz politykę prywatności.');
    setBusy(true);
    setError(null);
    try {
      await register({ email, password, name: name.trim() });
      onDone('register');
    } catch (err) {
      // Ktoś (albo inna karta) założył konto z tym adresem w międzyczasie.
      if (err instanceof ApiError && err.code === 'email_taken') {
        setHint('Konto z tym adresem już istnieje. Wpisz hasło, aby się zalogować.');
        setUnsure(false);
        go('login');
        return;
      }
      setError(errorText(err));
      setBusy(false);
    }
  };

  const doc = (label: string, path: 'regulamin' | 'polityka-prywatnosci') => (
    <Text variant="label" accessibilityRole="link" onPress={() => openDocument(path)} style={{ textDecorationLine: 'underline' }}>
      {label}
    </Text>
  );
  const head = HEAD[step];

  return (
    // Klucz = krok: pola każdego kroku powstają od nowa (kursor trafia do pierwszego pola, „Pokaż hasło” się zeruje).
    <View key={step} style={{ gap: spacing.lg }}>
      <View style={{ gap: spacing.xs }}>
        <Text variant="screenTitle" accessibilityRole="header" aria-level={2} style={inDialog ? { paddingRight: 40 } : undefined}>
          {head.title}
        </Text>
        {head.lead ? (
          <Text variant="label" color="muted">
            {head.lead}
          </Text>
        ) : null}
      </View>

      {step === 'email' ? (
        <>
          {notice && !error ? <FormMessage kind="info">{notice}</FormMessage> : null}
          <EmailField value={email} onChangeText={setEmail} onSubmit={checkEmail} autoFocus={autoFocus || returned} />
          {error ? <FormMessage>{error}</FormMessage> : null}
          <PillButton title={busy ? 'Sprawdzam…' : 'Kontynuuj'} onPress={checkEmail} disabled={busy} />
          <Text variant="small" color="muted" style={{ textAlign: 'center' }}>
            Konto jest bezpłatne. Kalkulatory, przelicznik i specyfikacja działają bez logowania.
          </Text>
        </>
      ) : null}

      {step === 'login' ? (
        <>
          {hint && !error ? <FormMessage kind="info">{hint}</FormMessage> : null}
          <LockedEmail value={email} onChange={changeEmail} />
          <PasswordField value={password} onChangeText={setPassword} onSubmit={signIn} autoFocus />
          {error ? <FormMessage>{error}</FormMessage> : null}
          <PillButton title={busy ? 'Loguję…' : 'Zaloguj się'} onPress={signIn} disabled={busy} />
          <TextLink center label="Nie pamiętasz hasła?" onPress={() => router.push(FORGOT_ROUTE)} />
          {unsure && !closed ? <TextLink center label="Nie masz konta? Utwórz je" onPress={() => go('create')} /> : null}
        </>
      ) : null}

      {step === 'create' ? (
        <>
          <LockedEmail value={email} onChange={changeEmail} />
          {closed ? (
            <FormMessage kind="info">Zakładanie nowych kont jest teraz wyłączone. Jeśli masz konto pod innym adresem, zmień e-mail powyżej.</FormMessage>
          ) : (
            <>
              <PasswordField isNew value={password} onChangeText={setPassword} onSubmit={create} autoFocus hint={`Co najmniej ${MIN_PASSWORD} znaków. Najlepiej kilka słów albo hasło z menedżera haseł.`} />
              <Field label="Imię lub nazwa firmy" optional>
                <TextField value={name} onChangeText={setName} onSubmitEditing={create} accessibilityLabel="Imię lub nazwa firmy" autoComplete="name" textContentType="name" maxLength={80} />
              </Field>
              <Checkbox checked={accepted} onChange={setAccepted} label="Akceptuję regulamin i znam politykę prywatności">
                <Pressable onPress={() => setAccepted((v) => !v)} accessible={false}>
                  <Text variant="label" color="muted">
                    Akceptuję {doc('regulamin', 'regulamin')} i znam {doc('politykę prywatności', 'polityka-prywatnosci')}.
                  </Text>
                </Pressable>
              </Checkbox>
              {error ? <FormMessage>{error}</FormMessage> : null}
              <PillButton title={busy ? 'Tworzę konto…' : 'Utwórz konto'} onPress={create} disabled={busy} />
            </>
          )}
        </>
      ) : null}
    </View>
  );
}
