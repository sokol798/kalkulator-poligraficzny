/**
 * Profil użytkownika – jedno miejsce na wszystko, co „moje”, w czterech zakładkach:
 * Profil (dane konta, synchronizacja, hasło, wylogowanie, usunięcie konta), Historia, Ustawienia i Aktywność.
 * Zakładka jest w adresie (/profil?tab=historia), więc działa odświeżenie strony i bezpośredni link.
 * Osoba bez konta też tu wejdzie: Ustawienia działają bez logowania, pozostałe zakładki pokazują zachętę.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CloudIcon, HistoryIcon, LockIcon, LogoutIcon, RefreshIcon, ShieldIcon, TrashIcon, UserIcon } from '@/components/icons';
import { TextField } from '@/components/text-field';
import { Card, Empty, Label, PillButton, Screen, SectionLabel, Segmented, StackHeader, Text } from '@/components/ui';
import { ACCOUNTS_ENABLED } from '@/config/site';
import { HistorySection, openHistoryEntry } from '@/features/history/history-screen';
import { Group, Item, SettingsBody } from '@/features/settings/settings-screen';
import { t } from '@/i18n/pl';
import { confirmAsync } from '@/lib/confirm';
import { fmtDate, fmtInt, plural } from '@/lib/format';
import { useAppStore } from '@/store/app-store';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { changePassword, deleteAccount, logout, refreshUser, updateName } from './account-actions';
import { LOGIN_ROUTE } from './account-routes';
import { AccountsOff, Avatar, Field, FormMessage, PASSWORD_HINT, PasswordField, passwordProblem } from './account-ui';
import { ApiError, type AccountUser } from './api';
import { useAuthReady, useAuthStore } from './auth-store';
import { MembersGate } from './members-gate';
import { syncNow } from './sync';

const ICON = 22;
const errorText = (err: unknown) => (err instanceof ApiError ? err.message : 'Coś poszło nie tak. Spróbuj ponownie.');
const day = (ts: number) => new Date(ts).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric' });

type Panel = 'name' | 'password' | 'delete' | null;

type Tab = 'profil' | 'historia' | 'ustawienia' | 'aktywnosc';
const TABS: { value: Tab; label: string }[] = [
  { value: 'profil', label: 'Profil' },
  { value: 'historia', label: 'Historia' },
  { value: 'ustawienia', label: 'Ustawienia' },
  { value: 'aktywnosc', label: 'Aktywność' },
];
const RECENT = 8;

export function ProfileScreen() {
  const ready = useAuthReady();
  const user = useAuthStore((s) => s.user);
  const signedIn = useAuthStore((s) => s.token != null);
  const params = useLocalSearchParams<{ tab?: string }>();
  const tab: Tab = TABS.find((x) => x.value === params.tab)?.value ?? 'profil';
  const setTab = (next: Tab) => router.setParams({ tab: next === 'profil' ? undefined : next } as never);

  // Wylogowanie, usunięcie konta albo wygaśnięcie sesji na tej stronie → strona logowania (tam jest komunikat).
  // Kto wchodzi tu bez konta, zostaje: ma zakładkę Ustawienia i zachętę do zalogowania.
  const wasSignedIn = useRef(false);
  useEffect(() => {
    if (!ready) return;
    if (signedIn) wasSignedIn.current = true;
    else if (wasSignedIn.current) {
      wasSignedIn.current = false;
      router.replace(LOGIN_ROUTE);
    }
  }, [ready, signedIn]);
  useEffect(() => {
    if (ready && signedIn) void refreshUser();
  }, [ready, signedIn]);

  if (!ACCOUNTS_ENABLED) return <AccountsOff title="Profil" />;
  // Do chwili odczytania stanu konta pokazujemy sam nagłówek (tak jak w gotowym HTML strony).
  if (!ready) return <Screen footer header={<StackHeader title="Profil" />} />;
  const account = signedIn ? user : null;

  return (
    <Screen footer header={<StackHeader title="Profil" />}>
      <Segmented<Tab> surface value={tab} onChange={setTab} options={TABS} />
      {tab === 'profil' ? account ? <AccountPanel user={account} /> : <MembersGate feature="profile" /> : null}
      {tab === 'historia' ? <HistorySection /> : null}
      {tab === 'ustawienia' ? <SettingsBody embedded /> : null}
      {tab === 'aktywnosc' ? account ? <ActivityPanel user={account} onAllHistory={() => setTab('historia')} /> : <MembersGate feature="activity" /> : null}
    </Screen>
  );
}

/** Zakładka „Profil”: dane konta, synchronizacja, hasło, wylogowanie, usunięcie konta. */
function AccountPanel({ user }: { user: AccountUser }) {
  const theme = useTheme();
  const [panel, setPanel] = useState<Panel>(null);
  const [leaving, setLeaving] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  const toggle = (p: Exclude<Panel, null>) => () => {
    setSaved(null);
    setPanel((cur) => (cur === p ? null : p));
  };
  // Po wylogowaniu stronę logowania otwiera ProfileScreen (reaguje na zniknięcie sesji).
  const leave = async () => {
    if (leaving) return;
    setLeaving(true);
    if ((await logout()) === 'unsynced') {
      // Brak internetu albo błąd serwera: ostatnie zmiany są tylko na tym urządzeniu.
      const ok = await confirmAsync('Ostatnie zmiany nie trafiły jeszcze na konto (brak połączenia albo błąd serwera). Zostaną na tym urządzeniu i zapiszą się na koncie, gdy zalogujesz się tu ponownie.\n\nWylogować mimo to?', 'Wyloguj');
      if (ok) await logout(false, true);
      else setLeaving(false);
    }
  };
  const done = (message: string) => {
    setPanel(null);
    setSaved(message);
  };

  return (
    <>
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

      {user.admin ? (
        <>
          <SectionLabel>Administracja</SectionLabel>
          <Group>
            <Item icon={(c) => <ShieldIcon color={c} size={ICON} />} title="Panel administratora" hint="użytkownicy, mapa, zgłoszenia" onPress={() => router.push('/admin')} last />
          </Group>
        </>
      ) : null}

      <SectionLabel>Sesja</SectionLabel>
      <Group>
        <Item icon={(c) => <LogoutIcon color={c} size={ICON} />} title={leaving ? 'Wylogowuję…' : 'Wyloguj'} onPress={leave} last />
      </Group>

      <Group>
        <Item danger icon={(c) => <TrashIcon color={c} size={ICON} />} title="Usuń konto" hint="usuwa konto i dane zapisane na serwerze" onPress={toggle('delete')} last />
      </Group>
      {panel === 'delete' ? <DeleteForm /> : null}

      <Label style={{ textAlign: 'center', color: theme.muted }}>Bieżące obliczenie zostaje tylko na urządzeniu – na konto trafia historia, własne formaty i arkusze oraz ustawienia.</Label>
    </>
  );
}

/** Zakładka „Aktywność”: podsumowanie pracy i ostatnie zapisane obliczenia (z danych, które już są na urządzeniu i koncie). */
function ActivityPanel({ user, onAllHistory }: { user: AccountUser; onAllHistory: () => void }) {
  const history = useAppStore((s) => s.history);
  const formats = useAppStore((s) => s.formats.length);
  const sheets = useAppStore((s) => s.sheets.length);
  const lastSyncedAt = useAuthStore((s) => s.lastSyncedAt);
  const monthAgo = Date.now() - 30 * 86_400_000;
  const month = history.filter((h) => h.createdAt >= monthAgo).length;
  const starred = history.filter((h) => h.starred).length;
  const recent = [...history].sort((a, b) => b.createdAt - a.createdAt).slice(0, RECENT);

  return (
    <>
      <Card>
        <Text variant="bodySemibold" accessibilityRole="header" aria-level={2}>
          Podsumowanie
        </Text>
        <View style={styles.counts}>
          <Count value={history.length} label={`${plural(history.length, 'obliczenie', 'obliczenia', 'obliczeń')} w historii`} />
          <Count value={month} label="z ostatnich 30 dni" />
          <Count value={starred} label={`${plural(starred, 'zapisane', 'zapisane', 'zapisanych')} ★`} />
        </View>
        <View style={styles.counts}>
          <Count value={formats} label={plural(formats, 'własny format', 'własne formaty', 'własnych formatów')} />
          <Count value={sheets} label={plural(sheets, 'własny arkusz', 'własne arkusze', 'własnych arkuszy')} />
        </View>
      </Card>

      <SectionLabel>Konto</SectionLabel>
      <Group>
        <Item icon={(c) => <UserIcon color={c} size={ICON} />} title="Konto od" value={day(user.createdAt)} />
        <Item icon={(c) => <CloudIcon color={c} size={ICON} />} title="Synchronizacja" value={lastSyncedAt ? fmtDate(lastSyncedAt) : '—'} last />
      </Group>

      <SectionLabel>Ostatnie obliczenia</SectionLabel>
      {recent.length === 0 ? (
        <Empty>Jeszcze nic tu nie ma. Zapisane obliczenia pojawią się tutaj.</Empty>
      ) : (
        <Group>
          {recent.map((h) => (
            <Item
              key={h.id}
              icon={(c) => <HistoryIcon color={c} size={ICON} />}
              title={h.name || t.history.untitled(h.summary.formatName)}
              hint={`${fmtInt(h.inputs.quantity)} szt. · ${h.summary.sheetName} · ${fmtDate(h.createdAt)}`}
              onPress={() => openHistoryEntry(h)}
            />
          ))}
          <Item icon={(c) => <HistoryIcon color={c} size={ICON} />} title="Cała historia" onPress={onAllHistory} last />
        </Group>
      )}
    </>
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
    const problem = passwordProblem(next, 'nowe hasło');
    if (problem) return setError(problem);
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
      <PasswordField isNew label="Nowe hasło" value={next} onChangeText={setNext} onSubmit={submit} hint={PASSWORD_HINT} />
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
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };
  return (
    <Card>
      <Text variant="label" color="muted">
        Usuniemy konto, adres e-mail i wszystkie dane zapisane na serwerze. Tego nie da się cofnąć. Dane na tym urządzeniu zostaną i dołączą do konta, na które ktoś zaloguje się tu jako następny – jeśli tego nie chcesz, usuń je w Ustawieniach.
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
