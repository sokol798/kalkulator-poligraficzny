/**
 * Logowanie i rejestracja w jednym formularzu: najpierw sam e-mail, a potem – zależnie od tego, czy konto
 * z tym adresem istnieje – hasło albo krótki formularz nowego konta. Ten sam formularz jest w oknie nad
 * stroną (AuthDialog) i na stronach /logowanie oraz /rejestracja.
 */
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Linking, Platform, Pressable, View } from 'react-native';

import { TextField } from '@/components/text-field';
import { PillButton, Text } from '@/components/ui';
import { spacing } from '@/theme/tokens';

import { accountExists, confirmRegistration, getServerInfo, login, register, type ServerInfo } from './account-actions';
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

type Step = 'email' | 'login' | 'create' | 'code';

/** Kod potwierdzający adres e-mail ma 4 cyfry (tak samo w serwerze kont: apps/api/src/app.ts). */
const CODE_DIGITS = 4;

const HEAD: Record<Step, { title: string; lead: string | null }> = {
  email: { title: 'Zaloguj się lub zarejestruj', lead: 'Miej wszystko w jednym miejscu: specyfikację do druku, bazę drukarni, historię obliczeń i swoje ustawienia – na każdym urządzeniu.' },
  login: { title: 'Wpisz hasło', lead: null },
  create: { title: 'Utwórz konto', lead: 'Nie ma jeszcze konta z tym adresem. Ustaw hasło – dane z tego urządzenia zapiszą się na koncie.' },
  code: { title: 'Wpisz kod z e-maila', lead: null },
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
  /** Dane nowego konta czekające na kod z e-maila – potrzebne do ponownego wysłania kodu. */
  const pending = useRef<{ email: string; password: string; name: string } | null>(null);
  const [code, setCode] = useState('');
  /** Potwierdzenie pod polem kodu, np. „Wysłaliśmy nowy kod”. */
  const [codeNote, setCodeNote] = useState<string | null>(null);

  const go = (next: Step) => {
    setStep(next);
    setPassword('');
    setError(null);
    setBusy(false);
  };
  const changeEmail = () => {
    pending.current = null;
    setCode('');
    setCodeNote(null);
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
      const input = { email, password, name: name.trim() };
      if ((await register(input)) === 'code') {
        // Serwer wysłał kod na podany adres – konto powstanie po jego wpisaniu.
        pending.current = input;
        setCode('');
        setCodeNote(null);
        go('code');
        return;
      }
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

  const alreadyExists = () => {
    pending.current = null;
    setHint('Konto z tym adresem już istnieje. Wpisz hasło, aby się zalogować.');
    setUnsure(false);
    go('login');
  };

  const confirmCode = async (value = code) => {
    if (busy) return;
    if (value.length !== CODE_DIGITS) return setError(`Wpisz ${CODE_DIGITS} cyfry z wiadomości e-mail.`);
    setBusy(true);
    setError(null);
    setCodeNote(null);
    try {
      await confirmRegistration(email, value);
      pending.current = null;
      onDone('register');
    } catch (err) {
      if (err instanceof ApiError && err.code === 'email_taken') return alreadyExists();
      setCode('');
      setError(errorText(err));
      setBusy(false);
    }
  };

  const resendCode = async () => {
    const input = pending.current;
    if (busy || !input) return;
    setBusy(true);
    setError(null);
    setCodeNote(null);
    try {
      if ((await register(input)) === 'code') {
        setCode('');
        setCodeNote('Wysłaliśmy nowy kod. Poprzedni już nie działa.');
        setBusy(false);
      } else {
        onDone('register');
      }
    } catch (err) {
      if (err instanceof ApiError && err.code === 'email_taken') return alreadyExists();
      setError(errorText(err));
      setBusy(false);
    }
  };

  const typeCode = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, CODE_DIGITS);
    setCode(digits);
    if (error) setError(null);
    // Komplet cyfr (także wklejony albo podpowiedziany przez telefon) wysyłamy od razu.
    if (digits.length === CODE_DIGITS && digits !== code) void confirmCode(digits);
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
            Konto jest bezpłatne. Kalkulatory i przelicznik działają bez logowania.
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

      {step === 'code' ? (
        <>
          <LockedEmail value={email} onChange={changeEmail} />
          <Text variant="label" color="muted">
            Wysłaliśmy na ten adres wiadomość z {CODE_DIGITS}-cyfrowym kodem. Wpisz go, aby potwierdzić adres i utworzyć konto. Kod działa 15 minut – jeśli wiadomości nie ma, zajrzyj do spamu.
          </Text>
          <Field label="Kod z e-maila">
            <TextField
              value={code}
              onChangeText={typeCode}
              onSubmitEditing={() => void confirmCode()}
              accessibilityLabel={`Kod z e-maila, ${CODE_DIGITS} cyfry`}
              autoFocus
              keyboardType="number-pad"
              inputMode="numeric"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              autoCorrect={false}
              maxLength={CODE_DIGITS + 1}
              placeholder="0000"
              style={{ fontSize: 24, letterSpacing: 8, textAlign: 'center' }}
            />
          </Field>
          {error ? <FormMessage>{error}</FormMessage> : codeNote ? <FormMessage kind="ok">{codeNote}</FormMessage> : null}
          <PillButton title={busy ? 'Sprawdzam…' : 'Potwierdź i utwórz konto'} onPress={() => void confirmCode()} disabled={busy} />
          <TextLink center label="Wyślij kod jeszcze raz" onPress={() => void resendCode()} />
        </>
      ) : null}
    </View>
  );
}
