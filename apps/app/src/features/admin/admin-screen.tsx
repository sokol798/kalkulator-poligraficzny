/**
 * /admin – panel administratora. Logowanie jak zwykle; panel otwiera się kontom z uprawnieniami
 * (nadaje je polecenie na serwerze: `drukstudio admin <e-mail>`). Zakładki: przegląd (co wymaga uwagi, najważniejsze
 * liczby, nowe konta, aktywność, kraje, stan serwera), użytkownicy (wyszukiwanie, filtry kraju i aktywności, sortowanie),
 * mapa (kraj z adresu IP przy logowaniu; kliknięcie kraju pokazuje jego konta) i zgłoszenia z formularza /zgloszenie.
 * Statystyki liczymy w przeglądarce z listy kont (admin-stats.ts).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { RefreshIcon } from '@/components/icons';
import { TextField } from '@/components/text-field';
import { SeriesFilter } from '@/components/size-grid';
import { Card, Chip, Empty, IconButton, KV, Label, ListItem, PillButton, Screen, SectionLabel, Segmented, StackHeader, Text } from '@/components/ui';
import { ACCOUNTS_ENABLED } from '@/config/site';
import { refreshUser } from '@/features/account/account-actions';
import { AccountsOff, Checkbox, Field, FormCard, FormMessage } from '@/features/account/account-ui';
import { ApiError } from '@/features/account/api';
import { errorText } from '@/features/account/auth-flow';
import { openAuthDialog } from '@/features/account/auth-dialog';
import { useAuthReady, useAuthStore } from '@/features/account/auth-store';
import { REPORT_KINDS } from '@/features/reports/report-actions';
import { useWide } from '@/hooks/use-wide';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import {
  accounts,
  adminDeleteReport,
  adminBlockUser,
  adminDeleteUser,
  adminLogoutUser,
  adminReports,
  adminReportStatus,
  adminResetLink,
  adminSummary,
  adminUnblockUser,
  adminUpdateUser,
  adminUsers,
  ago,
  bytes,
  countryName,
  date,
  dateTime,
  flag,
  type AdminReport,
  type AdminSummary,
  type AdminUser,
  plural,
} from './admin-api';
import { MeterList, StatTile, TimeLine, WorldMap } from './admin-charts';
import { countries as countryStats, delta, filterUsers, newPerDay, newPerWeek, overview, percent, DAY, type UserFilter, type UserSort } from './admin-stats';

type Tab = 'overview' | 'users' | 'map' | 'reports';

export function AdminScreen() {
  const theme = useTheme();
  const wideTabs = useWide();
  const ready = useAuthReady();
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = useState<Tab>('overview');
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  /** Filtr kraju listy kont – ustawiany też z mapy i z przeglądu ('' = nieznany kraj, null = wszystkie). */
  const [country, setCountry] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);
  const [loading, setLoading] = useState(false);

  // Uprawnienia mogły się zmienić po zalogowaniu – odświeżamy dane konta.
  useEffect(() => {
    if (token) void refreshUser();
  }, [token]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, u] = await Promise.all([adminSummary(), adminUsers()]);
      setSummary(s);
      setUsers(u);
      setDenied(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) setDenied(true);
      else setError(errorText(err));
    }
    setLoading(false);
  }, []);

  const isAdmin = !!token && user?.admin === true;
  useEffect(() => {
    if (isAdmin) void load();
  }, [isAdmin, load]);

  if (!ACCOUNTS_ENABLED) return <AccountsOff title="Panel administratora" />;

  const header = (
    <StackHeader
      title="Panel administratora"
      right={
        isAdmin ? (
          <IconButton accessibilityLabel="Odśwież" onPress={() => void load()} disabled={loading}>
            <RefreshIcon color={theme.ink} />
          </IconButton>
        ) : undefined
      }
    />
  );

  if (!ready) return <Screen header={header}>{null}</Screen>;

  if (!token) {
    return (
      <Screen footer header={header}>
        <FormCard title="Zaloguj się" lead="Panel administratora otwiera się po zalogowaniu kontem z uprawnieniami.">
          <PillButton title="Zaloguj się" onPress={openAuthDialog} />
        </FormCard>
      </Screen>
    );
  }

  if (!isAdmin || denied) {
    return (
      <Screen footer header={header}>
        <FormCard title="Brak dostępu" lead="To konto nie ma uprawnień administratora.">
          <Text variant="label" color="muted">
            Uprawnienia nadaje się na serwerze poleceniem „admin”, podając adres e-mail konta (instrukcja w apps/api/README.md). Potem odśwież tę stronę.
          </Text>
        </FormCard>
      </Screen>
    );
  }

  const open = summary?.stats.openReports ?? 0;
  const showCountry = (cc: string) => {
    setCountry(cc);
    setTab('users');
  };
  return (
    <Screen footer wide="medium" header={header}>
      <Segmented<Tab>
        surface
        value={tab}
        onChange={setTab}
        options={[
          { value: 'overview', label: 'Przegląd' },
          { value: 'users', label: 'Konta' },
          { value: 'map', label: 'Mapa' },
          // Na telefonie pełny napis z licznikiem się nie mieści – zostaje skrót, żeby liczba była widoczna.
          { value: 'reports', label: open ? (wideTabs ? `Zgłoszenia (${open})` : `Zgł. (${open})`) : 'Zgłoszenia' },
        ]}
      />
      {error ? <FormMessage>{error}</FormMessage> : null}
      {tab === 'overview' ? summary && users ? <Overview summary={summary} users={users} onTab={setTab} onCountry={showCountry} /> : <Loading /> : null}
      {tab === 'users' ? users ? <Users users={users} country={country} onCountry={setCountry} onReload={() => void load()} onRemoved={(id) => setUsers((l) => l?.filter((x) => x.id !== id) ?? null)} /> : <Loading /> : null}
      {tab === 'map' ? summary && users ? <MapTab summary={summary} users={users} onCountry={showCountry} /> : <Loading /> : null}
      {tab === 'reports' ? <Reports onChange={() => void load()} /> : null}
    </Screen>
  );
}

function Loading() {
  return <Empty>Wczytuję…</Empty>;
}

/* ——— Przegląd ——— */

/** Kopia zapasowa robi się raz na dobę – starsza niż 2 dni oznacza, że coś jest nie tak. */
const BACKUP_LATE = 2 * DAY;

type Health = 'good' | 'warning';
const STATUS = { good: '#0aac23', warning: '#fbb315' } as const;

function Overview({ summary, users, onTab, onCountry }: { summary: AdminSummary; users: AdminUser[]; onTab: (t: Tab) => void; onCountry: (cc: string) => void }) {
  const { stats, server } = summary;
  const wide = useWide();
  const [range, setRange] = useState<'day' | 'week'>('day');
  const now = Date.now();
  const o = useMemo(() => overview(users, now), [users, now]);
  const periods = useMemo(() => (range === 'day' ? newPerDay(users, now, 30) : newPerWeek(users, now, 12)), [users, now, range]);
  const top = useMemo(() => countryStats(users, now).filter((c) => c.country).slice(0, 5), [users, now]);
  const backupLate = !server.lastBackup || now - server.lastBackup > BACKUP_LATE;

  // Tylko to, co wymaga działania.
  const attention: Array<{ key: string; text: string; action?: { title: string; onPress: () => void } }> = [];
  if (stats.openReports) attention.push({ key: 'reports', text: `${stats.openReports} ${plural(stats.openReports, 'zgłoszenie czeka', 'zgłoszenia czekają', 'zgłoszeń czeka')} na odpowiedź.`, action: { title: 'Otwórz zgłoszenia', onPress: () => onTab('reports') } });
  if (!server.mail) attention.push({ key: 'mail', text: 'Poczta nie jest ustawiona – nie działa kod przy zakładaniu konta ani link do nowego hasła. Na serwerze: drukstudio poczta.' });
  if (backupLate) attention.push({ key: 'backup', text: `Ostatnia kopia zapasowa: ${server.lastBackup ? dateTime(server.lastBackup) : 'brak'}. Sprawdź serwer: drukstudio stan.` });
  if (!server.geo.ready) attention.push({ key: 'geo', text: 'Baza krajów jest niedostępna – nowe logowania nie dostają kraju.' });

  const half = { width: wide ? '48.5%' : '100%', flexGrow: 1 } as const;
  return (
    <>
      <Card style={{ gap: spacing.md }}>
        {attention.length ? (
          attention.map((a) => (
            <View key={a.key} style={styles.attention}>
              <StatusDot status="warning" />
              <Text variant="label" style={{ flex: 1 }}>
                {a.text}
              </Text>
              {a.action ? <PillButton kind="secondary" title={a.action.title} onPress={a.action.onPress} /> : null}
            </View>
          ))
        ) : (
          <View style={styles.attention}>
            <StatusDot status="good" />
            <Text variant="label" style={{ flex: 1 }}>
              Wszystko działa – brak zgłoszeń do załatwienia, poczta i kopie zapasowe w porządku.
            </Text>
          </View>
        )}
      </Card>

      <View style={styles.tiles}>
        {[
          { label: 'Konta', value: o.total.toLocaleString('pl-PL'), note: `+${o.new30.toLocaleString('pl-PL')} w ostatnich 30 dniach` },
          { label: 'Nowe w 7 dni', value: o.new7.toLocaleString('pl-PL'), note: delta(o.new7, o.newPrev7) },
          { label: 'Aktywne w 7 dni', value: o.active7.toLocaleString('pl-PL'), note: `${percent(o.active7, o.total)} wszystkich kont` },
          { label: 'Wracają', value: percent(o.returning, o.returnBase), note: o.returnBase ? `${o.returning} z ${o.returnBase} kont wróciło` : 'konta mają mniej niż dobę' },
        ].map((t) => (
          <View key={t.label} style={{ width: wide ? '23.5%' : '48.5%', flexGrow: 1 }}>
            <StatTile {...t} />
          </View>
        ))}
      </View>

      <Card style={{ gap: spacing.md }}>
        <View style={styles.cardHead}>
          <Text variant="bodySemibold">Nowe konta</Text>
          <Segmented<'day' | 'week'>
            value={range}
            onChange={setRange}
            style={{ minWidth: 220 }}
            options={[
              { value: 'day', label: '30 dni' },
              { value: 'week', label: '12 tygodni' },
            ]}
          />
        </View>
        <TimeLine periods={periods} unit={range} />
      </Card>

      <View style={styles.tiles}>
        <Card style={[half, { gap: spacing.md }]}>
          <Text variant="bodySemibold">Kiedy konta były ostatnio używane</Text>
          <MeterList label="Ostatnia aktywność kont" total={o.total} rows={o.activity.map((a) => ({ key: a.key, label: a.label, value: a.users, hint: a.hint }))} />
        </Card>
        <Card style={[half, { gap: spacing.md }]}>
          <View style={styles.cardHead}>
            <Text variant="bodySemibold">Najwięcej kont</Text>
            <Chip small label="Mapa" onPress={() => onTab('map')} />
          </View>
          {top.length ? (
            <MeterList
              label="Kraje z największą liczbą kont"
              total={o.total}
              rows={top.map((c) => ({ key: c.country, label: `${flag(c.country)}  ${countryName(c.country)}`, value: c.users, onPress: () => onCountry(c.country) }))}
            />
          ) : (
            <Text variant="label" color="muted">
              Nie znamy jeszcze kraju żadnego konta – zapisuje się przy logowaniu i synchronizacji.
            </Text>
          )}
        </Card>
      </View>

      <SectionLabel>Serwer</SectionLabel>
      <Card>
        <StatusRow label="Wysyłanie e-maili" value={server.mail ? 'działa' : 'nie ustawione'} status={server.mail ? 'good' : 'warning'} />
        <StatusRow label="Kod potwierdzający e-mail" value={server.emailVerification ? 'włączony' : 'wyłączony'} status={server.emailVerification ? 'good' : 'warning'} />
        <StatusRow label="Ostatnia kopia zapasowa" value={server.lastBackup ? dateTime(server.lastBackup) : 'brak'} status={backupLate ? 'warning' : 'good'} />
        <StatusRow label="Baza krajów (adres IP)" value={server.geo.ready ? `gotowa${server.geo.fileDate ? `, z ${date(server.geo.fileDate)}` : ''}` : 'niedostępna'} status={server.geo.ready ? 'good' : 'warning'} />
        <StatusRow label="Zakładanie kont" value={server.registration ? 'włączone' : 'wyłączone'} />
        <StatusRow label="Dane na kontach" value={`${bytes(o.dataBytes)} · ${accounts(o.withData)} z danymi`} />
        <StatusRow label="Wersja serwera kont" value={server.version} last />
      </Card>
    </>
  );
}

function StatusDot({ status }: { status: Health }) {
  return <View style={[styles.dot, { backgroundColor: STATUS[status] }]} accessibilityElementsHidden importantForAccessibility="no" />;
}

function StatusRow({ label, value, status, last }: { label: string; value: string; status?: Health; last?: boolean }) {
  return (
    <View style={[styles.statusRow, !last && styles.rowBorder]}>
      <Text variant="body" style={{ flex: 1 }}>
        {label}
      </Text>
      {status ? <StatusDot status={status} /> : null}
      <Text variant="label" color={status === 'warning' ? 'ink' : 'muted'} style={{ textAlign: 'right', flexShrink: 1 }}>
        {value}
      </Text>
    </View>
  );
}

/* ——— Mapa ——— */

function MapTab({ summary, users, onCountry }: { summary: AdminSummary; users: AdminUser[]; onCountry: (cc: string) => void }) {
  const now = Date.now();
  const list = useMemo(() => countryStats(users, now), [users, now]);
  const known = list.filter((c) => c.country);
  return (
    <>
      <Card style={{ gap: spacing.md }}>
        <View style={styles.cardHead}>
          <Text variant="bodySemibold">Skąd są użytkownicy</Text>
          <Text variant="label" color="muted">
            {`${known.length} ${known.length === 1 ? 'kraj' : known.length >= 2 && known.length <= 4 ? 'kraje' : 'krajów'}`}
          </Text>
        </View>
        <WorldMap countries={list.map((c) => ({ country: c.country, users: c.users }))} onSelect={onCountry} />
      </Card>
      <SectionLabel>Kraje – kliknij, aby zobaczyć konta</SectionLabel>
      {list.length ? (
        <Card>
          <MeterList
            label="Liczba kont w krajach"
            total={users.length}
            rows={list.map((c) => ({
              key: c.country || '?',
              label: c.country ? `${flag(c.country)}  ${countryName(c.country)}` : '🌐  Nieznany kraj',
              value: c.users,
              hint: c.country ? `aktywne w 30 dni: ${c.active30}` : 'konta bez logowania od tej wersji albo adresy spoza bazy',
              onPress: () => onCountry(c.country),
            }))}
          />
        </Card>
      ) : (
        <Empty>Brak kont.</Empty>
      )}
      <Label>
        {`Kraj ustalamy z adresu IP w lokalnej bazie na serwerze – bez wysyłania adresów do innych firm. Zapisujemy sam kod kraju, nie adres IP ani miasto. Dane krajów: ${summary.server.geo.source} · kontury: Natural Earth.`}
      </Label>
    </>
  );
}

/* ——— Konta (lista użytkowników) ——— */

const PAGE = 200;
const FILTERS: Array<{ value: UserFilter; label: string }> = [
  { value: 'all', label: 'Wszystkie' },
  { value: 'active7', label: 'Aktywne' },
  { value: 'new7', label: 'Nowe' },
  { value: 'inactive30', label: 'Uśpione' },
];
const FILTER_HINT: Record<UserFilter, string> = {
  all: '',
  active7: 'używane w ostatnich 7 dniach',
  new7: 'założone w ostatnich 7 dniach',
  inactive30: 'nieużywane od ponad 30 dni',
  blocked: 'zablokowane',
};
const SORTS: Array<{ value: UserSort; label: string }> = [
  { value: 'new', label: 'Najnowsze' },
  { value: 'active', label: 'Ostatnio aktywne' },
  { value: 'email', label: 'A–Z' },
];
const ANY = '*';
const UNKNOWN = '?';

function Users({ users, country, onCountry, onReload, onRemoved }: { users: AdminUser[]; country: string | null; onCountry: (cc: string | null) => void; onReload: () => void; onRemoved: (id: string) => void }) {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<UserFilter>('all');
  const [sort, setSort] = useState<UserSort>('new');
  const [shown, setShown] = useState(PAGE);
  const [openId, setOpenId] = useState<string | null>(null);
  const now = Date.now();

  const countryOptions = useMemo(
    () => [
      { key: ANY, label: 'Wszystkie kraje' },
      ...countryStats(users, now).map((c) => ({ key: c.country || UNKNOWN, label: `${c.country ? `${flag(c.country)} ${countryName(c.country)}` : 'Nieznany'} · ${c.users}` })),
    ],
    [users, now],
  );
  // Rozwinięte konto zostaje na liście także wtedy, gdy po zmianie (np. adresu e-mail) przestało pasować do
  // wyszukiwania – inaczej znikało razem z potwierdzeniem zapisu.
  const found = useMemo(() => {
    const list = filterUsers(users, { q, country, filter, sort }, now);
    const opened = openId ? users.find((u) => u.id === openId) : undefined;
    return opened && !list.some((u) => u.id === opened.id) ? [opened, ...list] : list;
  }, [users, q, country, filter, sort, now, openId]);
  const filtered = !!q.trim() || country != null || filter !== 'all';
  const blockedCount = users.filter((u) => u.blockedAt).length;
  const reset = () => setShown(PAGE);

  return (
    <>
      <TextField value={q} onChangeText={(t) => (setQ(t), reset())} placeholder="Szukaj: e-mail albo nazwa" surface pill accessibilityLabel="Szukaj użytkownika" autoCorrect={false} autoCapitalize="none" />
      <SeriesFilter options={countryOptions} value={country == null ? ANY : country || UNKNOWN} onChange={(k) => (onCountry(k === ANY ? null : k === UNKNOWN ? '' : k), reset())} />
      <Segmented<UserFilter> value={filter} onChange={(f) => (setFilter(f), reset())} options={FILTERS} />
      <View style={styles.sortRow}>
        <Text variant="label" color="muted">
          Sortuj:
        </Text>
        {SORTS.map((x) => (
          <Chip key={x.value} small label={x.label} on={sort === x.value} onPress={() => setSort(x.value)} />
        ))}
        {blockedCount ? <Chip small label={`Zablokowane · ${blockedCount}`} on={filter === 'blocked'} onPress={() => (setFilter((f) => (f === 'blocked' ? 'all' : 'blocked')), reset())} /> : null}
      </View>
      <View style={styles.cardHead}>
        <Label>{filtered ? `Znaleziono: ${found.length} z ${users.length}${filter !== 'all' ? ` (${FILTER_HINT[filter]})` : ''}` : `Wszystkie konta: ${users.length}`}</Label>
        {filtered ? <Chip small label="Wyczyść filtry" onPress={() => (setQ(''), setFilter('all'), onCountry(null), reset())} /> : null}
      </View>
      {found.slice(0, shown).map((u) => (
        <UserItem
          key={u.id}
          user={u}
          open={openId === u.id}
          onToggle={() => setOpenId((id) => (id === u.id ? null : u.id))}
          onDeleted={() => {
            setOpenId(null);
            onRemoved(u.id);
          }}
          onChanged={onReload}
        />
      ))}
      {found.length > shown ? <PillButton kind="secondary" title={`Pokaż więcej (${found.length - shown})`} onPress={() => setShown((n) => n + PAGE)} /> : null}
      {!found.length ? <Empty>{filtered ? 'Żadne konto nie pasuje do filtrów.' : 'Brak kont.'}</Empty> : null}
    </>
  );
}

function UserItem({ user: u, open, onToggle, onDeleted, onChanged }: { user: AdminUser; open: boolean; onToggle: () => void; onDeleted: () => void; onChanged: () => void }) {
  const me = useAuthStore((s) => s.user?.id === u.id);
  const theme = useTheme();
  const wide = useWide();
  const active = !!u.lastUsedAt && Date.now() - u.lastUsedAt < 7 * DAY;
  const blocked = !!u.blockedAt;

  return (
    <View style={{ gap: spacing.sm }}>
    <ListItem onPress={onToggle} style={{ gap: spacing.sm, alignItems: 'stretch', flexDirection: 'column', ...(blocked ? { borderWidth: 1, borderColor: theme.danger } : {}) }}>
      <View style={[styles.userRow, !wide && { flexDirection: 'column', alignItems: 'stretch', gap: 4 }]}>
        <View style={[styles.userHead, wide && { flex: 1, minWidth: 0 }]}>
          {blocked ? <View style={[styles.dot, { backgroundColor: theme.danger }]} /> : active ? <StatusDot status="good" /> : <View style={[styles.dot, { backgroundColor: theme.border }]} />}
          <View style={{ flexShrink: 1, minWidth: 0 }}>
            <Text variant="item" numberOfLines={1}>
              {u.email}
            </Text>
            {u.name ? (
              <Text variant="label" color="muted" numberOfLines={1}>
                {u.name}
              </Text>
            ) : null}
          </View>
          {u.admin ? <Chip small label="admin" on /> : null}
          {blocked ? <Chip small label="zablokowane" /> : null}
        </View>
        <Text variant="label" color="muted" numberOfLines={wide ? 1 : 2} style={wide ? { width: 360, textAlign: 'right' } : undefined}>
          {[`${flag(u.country)} ${countryName(u.country)}`, `od ${date(u.createdAt)}`, `aktywne: ${ago(u.lastUsedAt)}`].join(' · ')}
        </Text>
        <Text variant="label" style={wide ? { width: 90, textAlign: 'right' } : undefined}>
          {open ? 'Zwiń ▲' : 'Zarządzaj ▼'}
        </Text>
      </View>
    </ListItem>
      {open ? (
        <Card>
          <UserManage user={u} me={me} onDeleted={onDeleted} onChanged={onChanged} />
        </Card>
      ) : null}
    </View>
  );
}

/** Zarządzanie kontem: dane konta, dostęp, blokada, usunięcie. */
function UserManage({ user: u, me, onDeleted, onChanged }: { user: AdminUser; me: boolean; onDeleted: () => void; onChanged: () => void }) {
  const theme = useTheme();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [name, setName] = useState(u.name);
  const [email, setEmail] = useState(u.email);
  const [admin, setAdmin] = useState(u.admin);
  const [blocking, setBlocking] = useState(false);
  const [reason, setReason] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [confirm, setConfirm] = useState('');
  const changed = name.trim() !== u.name || email.trim().toLowerCase() !== u.email || admin !== u.admin;
  const danger = { backgroundColor: theme.danger, borderColor: theme.danger };

  const run = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      await fn();
    } catch (err) {
      setMsg({ kind: 'error', text: errorText(err) });
    }
    setBusy(false);
  };
  const save = () =>
    run(async () => {
      const patch: { name?: string; email?: string; admin?: boolean } = {};
      if (name.trim() !== u.name) patch.name = name.trim();
      if (email.trim().toLowerCase() !== u.email) patch.email = email.trim();
      if (admin !== u.admin) patch.admin = admin;
      await adminUpdateUser(u.id, patch);
      setMsg({ kind: 'ok', text: patch.email ? 'Zapisane. Nowy adres służy od teraz do logowania – daj znać tej osobie.' : 'Zapisane.' });
      onChanged();
    });
  const makeLink = () =>
    run(async () => {
      const res = await adminResetLink(u.id);
      setLink(res.link);
      let copied = false;
      try {
        await (globalThis.navigator as Navigator | undefined)?.clipboard?.writeText(res.link);
        copied = true;
      } catch {
        // brak dostępu do schowka – link jest widoczny niżej
      }
      setMsg({ kind: 'ok', text: `${copied ? 'Link skopiowany do schowka. ' : ''}Działa ${res.expiresInMinutes} minut – wyślij go tej osobie (np. e-mailem na ${u.email}).` });
    });
  const logoutAll = () =>
    run(async () => {
      await adminLogoutUser(u.id);
      setMsg({ kind: 'ok', text: 'Konto wylogowane na wszystkich urządzeniach.' });
      onChanged();
    });
  const block = () =>
    run(async () => {
      await adminBlockUser(u.id, reason.trim());
      setBlocking(false);
      setLink(null);
      setReason('');
      setMsg({ kind: 'ok', text: 'Konto zablokowane – wylogowane wszędzie, nie można się na nie zalogować.' });
      onChanged();
    });
  const unblock = () =>
    run(async () => {
      await adminUnblockUser(u.id);
      setMsg({ kind: 'ok', text: 'Konto odblokowane – można się znów zalogować.' });
      onChanged();
    });
  const remove = () =>
    run(async () => {
      await adminDeleteUser(u.id, confirm);
      onDeleted();
    });

  return (
    <View style={{ gap: spacing.lg }}>
      <View>
        <KV label="Zalogowane urządzenia" value={String(u.sessions)} />
        <KV label="Dane na koncie" value={u.dataBytes ? bytes(u.dataBytes) : 'brak'} />
        <KV label="Ostatnia aktywność" value={u.lastUsedAt ? dateTime(u.lastUsedAt) : 'brak'} />
        <KV label="Konto założone" value={dateTime(u.createdAt)} last={!u.blockedAt} />
        {u.blockedAt ? <KV label="Zablokowane" value={`${dateTime(u.blockedAt)}${u.blockedReason ? ` – ${u.blockedReason}` : ''}`} last /> : null}
      </View>
      {msg ? <FormMessage kind={msg.kind}>{msg.text}</FormMessage> : null}

      <View style={{ gap: spacing.sm }}>
        <Text variant="bodySemibold">Dane konta</Text>
        <Field label="Nazwa" optional>
          <TextField value={name} onChangeText={setName} placeholder="np. imię lub nazwa firmy" accessibilityLabel="Nazwa konta" maxLength={80} />
        </Field>
        <Field label="Adres e-mail (do logowania)">
          <TextField value={email} onChangeText={setEmail} accessibilityLabel="Adres e-mail konta" autoCapitalize="none" autoCorrect={false} keyboardType="email-address" />
        </Field>
        {me ? (
          <Label>To Twoje konto – uprawnień administratora nie odbierzesz sam sobie.</Label>
        ) : (
          <Checkbox checked={admin} onChange={setAdmin} label="Administrator – dostęp do tego panelu">
            <Text variant="label">Administrator – dostęp do tego panelu</Text>
          </Checkbox>
        )}
        <PillButton title={busy ? 'Zapisuję…' : 'Zapisz zmiany'} onPress={() => void save()} disabled={busy || !changed || !email.trim()} style={{ alignSelf: 'flex-start' }} />
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text variant="bodySemibold">Dostęp</Text>
        {link ? <TextField value={link} readOnly accessibilityLabel="Link do nowego hasła" selectTextOnFocus style={{ fontSize: 12 }} /> : null}
        <View style={styles.actions}>
          <PillButton kind="secondary" title="Link do nowego hasła" onPress={() => void makeLink()} disabled={busy || !!u.blockedAt} />
          {/* Własnego konta tu nie wylogowujemy – panel zostałby otwarty bez sesji; od tego jest „Wyloguj” w Profilu. */}
          <PillButton kind="secondary" title="Wyloguj wszędzie" onPress={() => void logoutAll()} disabled={busy || u.sessions === 0 || me} />
        </View>
      </View>

      {!me ? (
        <View style={{ gap: spacing.sm }}>
          <Text variant="bodySemibold">Blokada</Text>
          {u.blockedAt ? (
            <>
              <Label>Konto jest zablokowane: nie można się na nie zalogować. Dane zostają na serwerze.</Label>
              <PillButton title={busy ? 'Odblokowuję…' : 'Odblokuj konto'} onPress={() => void unblock()} disabled={busy} style={{ alignSelf: 'flex-start' }} />
            </>
          ) : blocking ? (
            <Card style={{ gap: spacing.md, borderWidth: 1, borderColor: theme.danger }}>
              <Text variant="label">Osoba zostanie wylogowana na wszystkich urządzeniach i nie zaloguje się, dopóki nie odblokujesz konta. Dane zostają. Przy próbie logowania zobaczy, że konto jest zablokowane (i powód, jeśli go wpiszesz).</Text>
              <TextField value={reason} onChangeText={setReason} placeholder="Powód (opcjonalnie), np. spam" accessibilityLabel="Powód blokady" maxLength={200} />
              <View style={styles.actions}>
                <PillButton title={busy ? 'Blokuję…' : 'Zablokuj konto'} onPress={() => void block()} disabled={busy} style={danger} />
                <PillButton kind="secondary" title="Anuluj" onPress={() => (setBlocking(false), setReason(''))} disabled={busy} />
              </View>
            </Card>
          ) : (
            <PillButton kind="secondary" title="Zablokuj konto…" onPress={() => setBlocking(true)} disabled={busy} style={{ alignSelf: 'flex-start' }} />
          )}
        </View>
      ) : null}

      {!me ? (
        <View style={{ gap: spacing.sm }}>
          <Text variant="bodySemibold">Usunięcie</Text>
          {confirming ? (
            <Card style={{ gap: spacing.md, borderWidth: 1, borderColor: theme.danger }}>
              <Text variant="label">{`Usunięcie konta i jego danych z serwera jest nieodwracalne. Wpisz adres ${u.email}, aby potwierdzić.`}</Text>
              <TextField value={confirm} onChangeText={setConfirm} accessibilityLabel="Adres e-mail usuwanego konta" autoCapitalize="none" autoCorrect={false} placeholder={u.email} />
              <View style={styles.actions}>
                <PillButton title={busy ? 'Usuwam…' : 'Usuń konto na zawsze'} onPress={() => void remove()} disabled={busy || confirm.trim().toLowerCase() !== u.email} style={danger} />
                <PillButton kind="secondary" title="Anuluj" onPress={() => (setConfirming(false), setConfirm(''))} disabled={busy} />
              </View>
            </Card>
          ) : (
            <PillButton kind="secondary" title="Usuń konto…" onPress={() => setConfirming(true)} disabled={busy} style={{ alignSelf: 'flex-start' }} />
          )}
        </View>
      ) : (
        <Label>To Twoje konto – usuniesz je w Profilu.</Label>
      )}
    </View>
  );
}

/* ——— Zgłoszenia ——— */

const kindLabel = (k: string) => REPORT_KINDS.find((x) => x.value === k)?.label ?? 'Inne';

function Reports({ onChange }: { onChange: () => void }) {
  const [status, setStatus] = useState<'open' | 'closed'>('open');
  const [data, setData] = useState<{ reports: AdminReport[]; open: number; closed: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (s: 'open' | 'closed') => {
    try {
      setData(await adminReports(s));
      setError(null);
    } catch (err) {
      setError(errorText(err));
    }
  }, []);
  useEffect(() => {
    setData(null);
    void load(status);
  }, [status, load]);

  const act = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      await load(status);
      onChange();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <>
      <Segmented<'open' | 'closed'>
        value={status}
        onChange={setStatus}
        options={[
          { value: 'open', label: data ? `Do załatwienia (${data.open})` : 'Do załatwienia' },
          { value: 'closed', label: data ? `Załatwione (${data.closed})` : 'Załatwione' },
        ]}
      />
      {error ? <FormMessage>{error}</FormMessage> : null}
      {!data ? <Loading /> : null}
      {data && !data.reports.length ? <Empty>{status === 'open' ? 'Nie ma nowych zgłoszeń.' : 'Brak załatwionych zgłoszeń. Usuwamy je automatycznie po 90 dniach.'}</Empty> : null}
      {data?.reports.map((r) => (
        <ReportItem key={r.id} report={r} onAct={act} />
      ))}
      {status === 'closed' && data?.reports.length ? <Label>Załatwione zgłoszenia usuwamy automatycznie 90 dni po zamknięciu.</Label> : null}
    </>
  );
}

function ReportItem({ report: r, onAct }: { report: AdminReport; onAct: (fn: () => Promise<unknown>) => Promise<void> }) {
  const theme = useTheme();
  const [sure, setSure] = useState(false);
  const reply = r.contact || r.userEmail;
  const subject = encodeURIComponent(`Re: DrukStudio – ${kindLabel(r.kind)}`);
  const quote = encodeURIComponent(`\n\n> ${r.message.split('\n').join('\n> ')}`);
  return (
    <Card style={{ gap: spacing.md }}>
      <View style={styles.userHead}>
        <Chip small label={kindLabel(r.kind)} on />
        <Text variant="label" color="muted" style={{ flex: 1 }} numberOfLines={1}>
          {`${dateTime(r.createdAt)}${r.page ? ` · ${r.page}` : ''}`}
        </Text>
      </View>
      <Text variant="body" selectable>
        {r.message}
      </Text>
      <Text variant="label" color="muted" selectable>
        {[r.contact ? `odpowiedź na: ${r.contact}` : 'bez adresu do odpowiedzi', r.userEmail ? `konto: ${r.userEmail}` : 'bez konta'].join(' · ')}
      </Text>
      <View style={styles.actions}>
        {reply ? <PillButton kind="secondary" title="Odpisz" onPress={() => void Linking.openURL(`mailto:${encodeURIComponent(reply)}?subject=${subject}&body=${quote}`).catch(() => undefined)} /> : null}
        {r.status === 'open' ? (
          <PillButton title="Załatwione" onPress={() => void onAct(() => adminReportStatus(r.id, 'closed'))} />
        ) : (
          <PillButton kind="secondary" title="Otwórz ponownie" onPress={() => void onAct(() => adminReportStatus(r.id, 'open'))} />
        )}
        {sure ? (
          <PillButton title="Na pewno usuń" onPress={() => void onAct(() => adminDeleteReport(r.id))} style={{ backgroundColor: theme.danger, borderColor: theme.danger }} />
        ) : (
          <PillButton kind="secondary" title="Usuń" onPress={() => setSure(true)} />
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  attention: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexWrap: 'wrap' },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, flexWrap: 'wrap' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md },
  dot: { width: 10, height: 10, borderRadius: 5 },
  sortRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm },
  countryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(127,127,127,0.35)' },
  share: { width: 44, textAlign: 'right', fontVariant: ['tabular-nums'] },
  userHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
