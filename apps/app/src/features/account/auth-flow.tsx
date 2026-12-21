/**
 * Logowanie i rejestracja w jednym oknie z przełącznikiem „Zaloguj się | Zarejestruj się”.
 * Logowanie: e-mail i hasło. Rejestracja: e-mail, potem 4-cyfrowy kod z e-maila (gdy serwer potwierdza adresy),
 * a po nim hasło i zgody; gdy konto z tym adresem już istnieje, okno przełącza się na logowanie.
 * Ten sam formularz jest w oknie nad stroną (AuthDialog) i na stronach /logowanie oraz /rejestracja.
 */
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Linking, Platform, Pressable, View } from 'react-native';

import { TextField } from '@/components/text-field';
import { PillButton, Segmented, Text } from '@/components/ui';
import { spacing } from '@/theme/tokens';

import { accountExists, deviceDataJoins, getServerInfo, login, register, startVerification, verifyCode, type ServerInfo } from './account-actions';
import { FORGOT_ROUTE } from './account-routes';
import { Checkbox, EmailField, Field, FormMessage, isEmail, LockedEmail, PASSWORD_HINT, PasswordField, passwordProblem, TextLink } from './account-ui';
import { ApiError } from './api';
import { useAuthStore } from './auth-store';
import { CodeBoxes } from './code-boxes';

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

export type AuthMode = 'login' | 'register';
type Step = 'email' | 'login' | 'create' | 'code';

const MODES: { value: AuthMode; label: string }[] = [
  { value: 'login', label: 'Zaloguj się' },
  { value: 'register', label: 'Zarejestruj się' },
];

/** Kod potwierdzający adres e-mail: 4 cyfry, ważny 15 minut (tak samo w serwerze kont: apps/api/src/app.ts). */
const CODE_DIGITS = 4;
const CODE_MINUTES = 15;
/** Po wysłaniu kodu kolejny można zamówić po tylu sekundach. */
const RESEND_SECONDS = 30;

const LEAD = 'Miej wszystko w jednym miejscu: specyfikację do druku, bazę drukarni, historię obliczeń i swoje ustawienia – na każdym urządzeniu.';
const HEAD: Record<Step, { title: string; lead: string | null }> = {
  email: { title: 'Konto DrukStudio', lead: LEAD },
  login: { title: 'Konto DrukStudio', lead: LEAD },
  create: { title: 'Utwórz konto', lead: 'Nie ma jeszcze konta z tym adresem. Ustaw hasło.' },
  code: { title: 'Sprawdź skrzynkę', lead: null },
};

export function AuthFlow({
  onDone,
  autoFocus,
  inDialog,
  initialMode = 'login',
}: {
  /** Po zalogowaniu albo utworzeniu konta. */
  onDone: (how: 'login' | 'register') => void;
  /** Kursor od razu w polu e-mail (tylko w oknie – gotowy HTML strony nie może się różnić od pierwszego renderu). */
  autoFocus?: boolean;
  /** W oknie nad stroną tytuł zostawia miejsce na przycisk zamknięcia. */
  inDialog?: boolean;
  /** Która zakładka jest otwarta na początku. */
  initialMode?: AuthMode;
}) {
  const notice = useAuthStore((s) => s.notice);
  const info = useServerInfo();
  const [step, setStep] = useState<Step>(initialMode === 'register' ? 'email' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Wyjaśnienie nad polem hasła, np. że konto z tym adresem już istnieje. */
  const [hint, setHint] = useState<string | null>(null);
  /** Powrót do pierwszego kroku („Zmień”, zmiana zakładki) ustawia kursor w polu e-mail. */
  const [returned, setReturned] = useState(false);
  /** Bilet z serwera po poprawnym kodzie – z nim powstaje konto (ważny 30 minut). */
  const ticket = useRef<string | null>(null);
  /** Adres potwierdzony kodem – formularz nowego konta mówi o tym zamiast zwykłego wstępu. */
  const [verified, setVerified] = useState(false);
  const [code, setCode] = useState('');
  /** Potwierdzenie pod polem kodu, np. „Wysłaliśmy nowy kod”. */
  const [codeNote, setCodeNote] = useState<string | null>(null);
  /** Sekundy do chwili, gdy można zamówić kolejny kod. */
  const [cooldown, setCooldown] = useState(0);
  /** Rejestracja wyłączona na serwerze (odpowiedź na próbę założenia konta). */
  const [closedNow, setClosedNow] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const go = (next: Step) => {
    setStep(next);
    setPassword('');
    setError(null);
    setBusy(false);
  };
  const changeEmail = () => {
    ticket.current = null;
    setVerified(false);
    setCode('');
    setCodeNote(null);
    setHint(null);
    setReturned(true);
    go('email');
  };
  /** Przełącznik „Zaloguj się | Zarejestruj się” – wpisany adres zostaje. */
  const switchMode = (mode: AuthMode) => {
    ticket.current = null;
    setVerified(false);
    setHint(null);
    setReturned(true);
    go(mode === 'login' ? 'login' : 'email');
  };

  const checkEmail = async () => {
    if (busy) return;
    const address = email.trim();
    if (!isEmail(address)) return setError('Podaj poprawny adres e-mail.');
    setBusy(true);
    setError(null);
    setHint(null);
    setEmail(address);
    try {
      if (await accountExists(address)) return alreadyExists();
    } catch (err) {
      // Starsza wersja serwera kont nie zna tego pytania – istniejące konto wykryje dopiero próba rejestracji.
      if (!(err instanceof ApiError && err.code === 'not_found')) {
        setError(errorText(err));
        setBusy(false);
        return;
      }
    }
    await beginCreate(address);
  };

  const signIn = async () => {
    if (busy) return;
    const address = email.trim();
    if (!isEmail(address)) return setError('Podaj poprawny adres e-mail.');
    if (!password) return setError('Wpisz hasło.');
    setBusy(true);
    setError(null);
    setEmail(address);
    try {
      await login(address, password);
      onDone('login');
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  const closed = info?.registration === false || closedNow;

  const alreadyExists = () => {
    ticket.current = null;
    setVerified(false);
    setHint('Konto z tym adresem już istnieje. Wpisz hasło, aby się zalogować.');
    go('login');
  };

  /** Krok po e-mailu przy nowym koncie: kod na e-mail (gdy serwer potwierdza adresy) albo od razu hasło. */
  const beginCreate = async (address: string) => {
    if (closed) return go('create');
    setBusy(true);
    setError(null);
    try {
      const sent = await startVerification(address);
      ticket.current = null;
      setVerified(false);
      setCode('');
      setCodeNote(null);
      if (sent) setCooldown(RESEND_SECONDS);
      go(sent ? 'code' : 'create');
    } catch (err) {
      if (err instanceof ApiError && err.code === 'email_taken') return alreadyExists();
      if (err instanceof ApiError && err.code === 'registration_closed') {
        setClosedNow(true);
        return go('create');
      }
      setError(errorText(err));
      setBusy(false);
    }
  };

  const create = async () => {
    if (busy || closed) return;
    const problem = passwordProblem(password);
    if (problem) return setError(problem);
    if (!accepted) return setError('Zaznacz, że akceptujesz regulamin i znasz politykę prywatności.');
    setBusy(true);
    setError(null);
    try {
      await register({ email, password, name: name.trim(), ...(ticket.current ? { ticket: ticket.current } : {}) });
      ticket.current = null;
      onDone('register');
    } catch (err) {
      // Ktoś (albo inna karta) założył konto z tym adresem w międzyczasie.
      if (err instanceof ApiError && err.code === 'email_taken') return alreadyExists();
      // Potwierdzenie wygasło (30 minut) albo serwer zaczął potwierdzać adresy – wysyłamy nowy kod.
      if (err instanceof ApiError && err.code === 'verification_required') {
        await beginCreate(email);
        setCodeNote('Potwierdzenie adresu wygasło. Wysłaliśmy nowy kod – po jego wpisaniu dokończysz zakładanie konta.');
        return;
      }
      setError(errorText(err));
      setBusy(false);
    }
  };

  const confirmCode = async (value = code) => {
    if (busy) return;
    if (value.length !== CODE_DIGITS) return setError(`Wpisz ${CODE_DIGITS} cyfry z wiadomości e-mail.`);
    setBusy(true);
    setError(null);
    setCodeNote(null);
    try {
      ticket.current = await verifyCode(email, value);
      setVerified(true);
      go('create');
    } catch (err) {
      setCode('');
      setError(errorText(err));
      setBusy(false);
    }
  };

  const resendCode = async () => {
    if (busy || cooldown > 0) return;
    setBusy(true);
    setError(null);
    setCodeNote(null);
    try {
      if (await startVerification(email)) {
        setCode('');
        setCooldown(RESEND_SECONDS);
        setCodeNote('Wysłaliśmy nowy kod. Poprzedni już nie działa.');
        setBusy(false);
      } else {
        go('create');
      }
    } catch (err) {
      if (err instanceof ApiError && err.code === 'email_taken') return alreadyExists();
      setError(errorText(err));
      setBusy(false);
    }
  };

  const typeCode = (digits: string) => {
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
  // Dane z urządzenia dołączą do nowego konta – chyba że zostały tu po innym koncie (wtedy przy logowaniu pytamy, co z nimi zrobić).
  const joins = deviceDataJoins(email);
  const head = step === 'create' ? (verified ? { title: 'Utwórz konto', lead: null } : { title: 'Utwórz konto', lead: `${HEAD.create.lead}${joins ? ' Dane z tego urządzenia zapiszą się na koncie.' : ''}` }) : HEAD[step];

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

      {step === 'email' || step === 'login' ? <Segmented options={MODES} value={step === 'login' ? 'login' : 'register'} onChange={switchMode} /> : null}

      {step === 'email' ? (
        <>
          {notice && !error ? <FormMessage kind="info">{notice}</FormMessage> : null}
          {closed ? (
            <FormMessage kind="info">Zakładanie nowych kont jest teraz wyłączone. Jeśli masz już konto, wybierz „Zaloguj się”.</FormMessage>
          ) : (
            <>
              <EmailField value={email} onChangeText={setEmail} onSubmit={checkEmail} autoFocus={autoFocus || returned} />
              {error ? <FormMessage>{error}</FormMessage> : null}
              <PillButton title={busy ? 'Sprawdzam…' : 'Kontynuuj'} onPress={checkEmail} disabled={busy} />
              <Text variant="small" color="muted" style={{ textAlign: 'center' }}>
                Konto jest bezpłatne. Kalkulatory i przelicznik działają bez logowania.
              </Text>
            </>
          )}
        </>
      ) : null}

      {step === 'login' ? (
        <>
          {hint && !error ? <FormMessage kind="info">{hint}</FormMessage> : notice && !error ? <FormMessage kind="info">{notice}</FormMessage> : null}
          <EmailField value={email} onChangeText={setEmail} onSubmit={signIn} autoFocus={!hint && (autoFocus || returned)} />
          <PasswordField value={password} onChangeText={setPassword} onSubmit={signIn} autoFocus={!!hint} />
          {error ? <FormMessage>{error}</FormMessage> : null}
          <PillButton title={busy ? 'Loguję…' : 'Zaloguj się'} onPress={signIn} disabled={busy} />
          <TextLink center label="Nie pamiętasz hasła?" onPress={() => router.push(FORGOT_ROUTE)} />
        </>
      ) : null}

      {step === 'create' ? (
        <>
          {verified ? <FormMessage kind="ok">{`Adres potwierdzony. Ustaw jeszcze hasło${joins ? ' – dane z tego urządzenia zapiszą się na koncie' : ''}.`}</FormMessage> : null}
          <LockedEmail value={email} onChange={changeEmail} />
          {closed ? (
            <FormMessage kind="info">Zakładanie nowych kont jest teraz wyłączone. Jeśli masz konto pod innym adresem, zmień e-mail powyżej.</FormMessage>
          ) : (
            <>
              <PasswordField isNew value={password} onChangeText={setPassword} onSubmit={create} autoFocus hint={PASSWORD_HINT} />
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
          <View style={{ gap: spacing.xs }}>
            <Text variant="body">
              Wysłaliśmy {CODE_DIGITS}-cyfrowy kod na adres{' '}
              <Text variant="bodySemibold" style={{ wordBreak: 'break-all' } as object}>
                {email}
              </Text>
              .
            </Text>
            <Text variant="label" color="muted">
              Wpisz go poniżej, aby potwierdzić, że to Twój adres. Kod działa {CODE_MINUTES} minut. Nie widzisz wiadomości? Zajrzyj do spamu lub ofert.
            </Text>
          </View>
          <View style={{ paddingVertical: spacing.sm }}>
            <CodeBoxes digits={CODE_DIGITS} value={code} onChange={typeCode} onSubmit={() => void confirmCode()} invalid={!!error} disabled={busy} autoFocus />
          </View>
          {error ? <FormMessage>{error}</FormMessage> : codeNote ? <FormMessage kind="ok">{codeNote}</FormMessage> : null}
          <PillButton title={busy ? 'Sprawdzam…' : 'Dalej'} onPress={() => void confirmCode()} disabled={busy || code.length !== CODE_DIGITS} />
          <View style={{ alignItems: 'center', gap: spacing.md }}>
            {cooldown > 0 ? (
              <Text variant="label" color="muted" aria-live="polite">
                Nowy kod możesz wysłać za {cooldown} s
              </Text>
            ) : (
              <TextLink center label="Wyślij kod jeszcze raz" onPress={() => void resendCode()} />
            )}
            <TextLink center label="Zmień adres e-mail" onPress={changeEmail} />
          </View>
        </>
      ) : null}
    </View>
  );
}
