/** Profil użytkownika: dane konta, stan synchronizacji, zmiana nazwy i hasła, wylogowanie, usunięcie konta. */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CloudIcon, LockIcon, LogoutIcon, RefreshIcon, TrashIcon, UserIcon } from '@/components/icons';
import { TextField } from '@/components/text-field';
import { Card, Label, PillButton, Screen, SectionLabel, StackHeader, Text } from '@/components/ui';
import { ACCOUNTS_ENABLED } from '@/config/site';
import { Group, Item } from '@/features/settings/settings-screen';
import { fmtDate, plural } from '@/lib/format';
import { useAppStore } from '@/store/app-store';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { changePassword, deleteAccount, logout, refreshUser, updateName } from './account-actions';
import { LOGIN_ROUTE } from './account-routes';
import { AccountsOff, Avatar, Field, FormMessage, MIN_PASSWORD, PasswordField } from './account-ui';
import { ApiError } from './api';
import { useAuthReady, useAuthStore } from './auth-store';
import { syncNow } from './sync';

const ICON = 22;
const errorText = (err: unknown) => (err instanceof ApiError ? err.message : 'Coś poszło nie tak. Spróbuj ponownie.');
const day = (ts: number) => new Date(ts).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });

type Panel = 'name' | 'password' | 'delete' | null;

export function ProfileScreen() {
  const theme = useTheme();
  const ready = useAuthReady();
  const user = useAuthStore((s) => s.user);
  const signedIn = useAuthStore((s) => s.token != null);
  const [panel, setPanel] = useState<Panel>(null);
  const [leaving, setLeaving] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    if (ready && !signedIn) router.replace(LOGIN_ROUTE);
  }, [ready, signedIn]);
  useEffect(() => {
    if (ready && signedIn) void refreshUser();
  }, [ready, signedIn]);

  if (!ACCOUNTS_ENABLED) return <AccountsOff title="Konto" />;
  // Do chwili odczytania stanu konta pokazujemy sam nagłówek (tak jak w gotowym HTML strony).
  if (!ready || !user) return <Screen footer header={<StackHeader title="Konto" />} />;

  const toggle = (p: Exclude<Panel, null>) => () => {
    setSaved(null);
    setPanel((cur) => (cur === p ? null : p));
  };
  const leave = (everywhere: boolean) => async () => {
    if (leaving) return;
    setLeaving(true);
    await logout(everywhere);
    router.replace(LOGIN_ROUTE);
  };
  const done = (message: string) => {
    setPanel(null);
    setSaved(message);
  };

  return (
    <Screen footer header={<StackHeader title="Konto" />}>
      <Card style={styles.identity}>
        <Avatar user={user} size={56} />
        <View style={styles.identityText}>
          <Text variant="screenTitle" numberOfLines={1} accessibilityRole="header" aria-level={2}>
            {user.name || 'Twoje konto'}
          </Text>
          <Text variant="label" color="muted" numberOfLines={1}>
            {user.email}
          </Text>
          <Text variant="small" color="muted">{`Konto od ${day(user.createdAt)}`}</Text>
        </View>
      </Card>

      <SyncCard />

      {saved ? <FormMessage kind="ok">{saved}</FormMessage> : null}

      <SectionLabel>Dane konta</SectionLabel>
      <Group>
        <Item icon={(c) => <UserIcon color={c} size={ICON} />} title="Nazwa" value={user.name || 'dodaj'} onPress={toggle('name')} />
        <Item icon={(c) => <LockIcon color={c} size={ICON} />} title="Hasło" value="zmień" onPress={toggle('password')} last />
      </Group>
      {panel === 'name' ? <NameForm initial={user.name} onDone={() => done('Zapisano.')} /> : null}
      {panel === 'password' ? <PasswordForm onDone={() => done('Hasło zmienione. Inne urządzenia zostały wylogowane.')} /> : null}

      <SectionLabel>Sesja</SectionLabel>
      <Group>
        <Item icon={(c) => <LogoutIcon color={c} size={ICON} />} title={leaving ? 'Wylogowuję…' : 'Wyloguj'} hint="dane zostaną na tym urządzeniu i na koncie" onPress={leave(false)} />
        <Item icon={(c) => <LogoutIcon color={c} size={ICON} />} title="Wyloguj na wszystkich urządzeniach" onPress={leave(true)} last />
      </Group>

      <Group>
        <Item danger icon={(c) => <TrashIcon color={c} size={ICON} />} title="Usuń konto" hint="usuwa konto i dane zapisane na serwerze" onPress={toggle('delete')} last />
      </Group>
      {panel === 'delete' ? <DeleteForm /> : null}

      <Label style={{ textAlign: 'center', color: theme.muted }}>Bieżące obliczenie zostaje tylko na urządzeniu – na konto trafia historia, własne formaty i arkusze oraz ustawienia.</Label>
    </Screen>
  );
}

/** Stan synchronizacji i to, co jest zapisane na koncie. */
function SyncCard() {
  const theme = useTheme();
  const status = useAuthStore((s) => s.status);
  const syncError = useAuthStore((s) => s.syncError);
  const lastSyncedAt = useAuthStore((s) => s.lastSyncedAt);
  const dirty = useAuthStore((s) => s.dirty);
  const history = useAppStore((s) => s.history.length);
  const formats = useAppStore((s) => s.formats.length);
  const sheets = useAppStore((s) => s.sheets.length);

  const line =
    status === 'syncing'
      ? 'Synchronizuję…'
      : status === 'offline'
        ? 'Brak połączenia z serwerem. Zmiany wyślemy, gdy wróci internet.'
        : status === 'error'
          ? (syncError ?? 'Synchronizacja nie powiodła się.')
          : lastSyncedAt
            ? `${dirty ? 'Są nowe zmiany do wysłania. Ostatnio' : 'Wszystko zapisane na koncie. Ostatnio'}: ${fmtDate(lastSyncedAt)}`
            : 'Łączę dane z tego urządzenia z kontem…';
  const problem = status === 'offline' || status === 'error';

  return (
    <Card>
      <View style={styles.syncHead}>
        <CloudIcon color={theme.ink} size={22} />
        <Text variant="bodySemibold" style={{ flex: 1 }}>
          Synchronizacja
        </Text>
      </View>
      <Text variant="label" role="status" style={{ color: problem ? theme.danger : theme.muted }}>
        {line}
      </Text>
      <View style={styles.counts}>
        <Count value={history} label={plural(history, 'obliczenie', 'obliczenia', 'obliczeń')} />
        <Count value={formats} label={plural(formats, 'własny format', 'własne formaty', 'własnych formatów')} />
        <Count value={sheets} label={plural(sheets, 'własny arkusz', 'własne arkusze', 'własnych arkuszy')} />
      </View>
      <PillButton kind="secondary" title="Synchronizuj teraz" icon={<RefreshIcon color={theme.ink} size={18} />} onPress={() => void syncNow()} disabled={status === 'syncing'} />
    </Card>
  );
}

function Count({ value, label }: { value: number; label: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.count, { backgroundColor: theme.field }]}>
      <Text variant="value">{value}</Text>
      <Text variant="small" color="muted" numberOfLines={2} style={{ textAlign: 'center' }}>
        {label}
      </Text>
    </View>
  );
}

function NameForm({ initial, onDone }: { initial: string; onDone: () => void }) {
  const [name, setName] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await updateName(name.trim());
      onDone();
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };
  return (
    <Card>
      <Field label="Imię lub nazwa firmy" hint="Widoczna tylko dla Ciebie – w profilu i w menu.">
        <TextField value={name} onChangeText={setName} onSubmitEditing={submit} accessibilityLabel="Imię lub nazwa firmy" autoComplete="name" maxLength={80} autoFocus />
      </Field>
      {error ? <FormMessage>{error}</FormMessage> : null}
      <PillButton title={busy ? 'Zapisuję…' : 'Zapisz'} onPress={submit} disabled={busy} />
    </Card>
  );
}

function PasswordForm({ onDone }: { onDone: () => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async () => {
    if (busy) return;
    if (!current) return setError('Wpisz obecne hasło.');
    if ([...next].length < MIN_PASSWORD) return setError(`Nowe hasło musi mieć co najmniej ${MIN_PASSWORD} znaków.`);
    setBusy(true);
    setError(null);
    try {
      await changePassword(current, next);
      onDone();
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };
  return (
    <Card>
      <PasswordField label="Obecne hasło" value={current} onChangeText={setCurrent} onSubmit={submit} />
      <PasswordField isNew label="Nowe hasło" value={next} onChangeText={setNext} onSubmit={submit} hint={`Co najmniej ${MIN_PASSWORD} znaków.`} />
      {error ? <FormMessage>{error}</FormMessage> : null}
      <PillButton title={busy ? 'Zapisuję…' : 'Zmień hasło'} onPress={submit} disabled={busy} />
    </Card>
  );
}

function DeleteForm() {
  const theme = useTheme();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async () => {
    if (busy) return;
    if (!password) return setError('Wpisz hasło, aby potwierdzić.');
    setBusy(true);
    setError(null);
    try {
      await deleteAccount(password);
      router.replace(LOGIN_ROUTE);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };
  return (
    <Card>
      <Text variant="label" color="muted">
        Usuniemy konto, adres e-mail i wszystkie dane zapisane na serwerze. Tego nie da się cofnąć. Dane na tym urządzeniu zostaną – usuniesz je w Ustawieniach.
      </Text>
      <PasswordField label="Hasło – dla potwierdzenia" value={password} onChangeText={setPassword} onSubmit={submit} />
      {error ? <FormMessage>{error}</FormMessage> : null}
      <PillButton title={busy ? 'Usuwam…' : 'Usuń konto na zawsze'} onPress={submit} disabled={busy} style={{ backgroundColor: theme.danger, borderColor: theme.danger }} />
    </Card>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingVertical: 18 },
  identityText: { flex: 1, minWidth: 0, gap: 2 },
  syncHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  counts: { flexDirection: 'row', gap: spacing.sm },
  count: { flex: 1, minWidth: 0, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 6, alignItems: 'center', gap: 2 },
});
