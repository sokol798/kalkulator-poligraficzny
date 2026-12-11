/**
 * /admin – panel administratora. Logowanie jak zwykle; panel otwiera się kontom z uprawnieniami
 * (nadaje je polecenie na serwerze: `node src/cli.ts admin <e-mail>`). Zakładki: przegląd, użytkownicy,
 * mapa (kraj z adresu IP przy logowaniu) i zgłoszenia z formularza /zgloszenie.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { RefreshIcon } from '@/components/icons';
import { TextField } from '@/components/text-field';
import { Card, Chip, Empty, IconButton, KV, Label, ListItem, PillButton, Screen, SectionLabel, Segmented, StackHeader, Text } from '@/components/ui';
import { ACCOUNTS_ENABLED } from '@/config/site';
import { refreshUser } from '@/features/account/account-actions';
import { AccountsOff, FormCard, FormMessage } from '@/features/account/account-ui';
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
  adminDeleteUser,
  adminLogoutUser,
  adminReports,
  adminReportStatus,
  adminResetLink,
  adminSummary,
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
} from './admin-api';
import { DailyBars, StatTile, WorldMap } from './admin-charts';

type Tab = 'overview' | 'users' | 'map' | 'reports';

export function AdminScreen() {
  const theme = useTheme();
  const ready = useAuthReady();
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = useState<Tab>('overview');
  const [summary, setSummary] = useState<AdminSummary | null>(null);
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
      setSummary(await adminSummary());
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
  return (
    <Screen footer wide="medium" header={header}>
      <Segmented<Tab>
        surface
        value={tab}
        onChange={setTab}
        options={[
          { value: 'overview', label: 'Przegląd' },
          { value: 'users', label: 'Użytkownicy' },
          { value: 'map', label: 'Mapa' },
          { value: 'reports', label: open ? `Zgłoszenia (${open})` : 'Zgłoszenia' },
        ]}
      />
      {error ? <FormMessage>{error}</FormMessage> : null}
      {tab === 'overview' ? summary ? <Overview summary={summary} /> : <Loading /> : null}
      {tab === 'users' ? <Users /> : null}
      {tab === 'map' ? summary ? <MapTab summary={summary} /> : <Loading /> : null}
      {tab === 'reports' ? <Reports onChange={() => void load()} /> : null}
    </Screen>
  );
}

function Loading() {
  return <Empty>Wczytuję…</Empty>;
}

/* ——— Przegląd ——— */

function Overview({ summary }: { summary: AdminSummary }) {
  const { stats, server } = summary;
  const wide = useWide();
  return (
    <>
      <View style={styles.tiles}>
        {[
          { label: 'Konta', value: stats.users.toLocaleString('pl-PL'), note: `+${stats.newMonth} w 30 dni` },
          { label: 'Nowe w 7 dni', value: stats.newWeek.toLocaleString('pl-PL'), note: 'założone konta' },
          { label: 'Aktywne w 7 dni', value: stats.activeWeek.toLocaleString('pl-PL'), note: 'logowanie lub synchronizacja' },
          { label: 'Zgłoszenia', value: stats.openReports.toLocaleString('pl-PL'), note: 'do załatwienia' },
          { label: 'Urządzenia', value: stats.sessions.toLocaleString('pl-PL'), note: 'zalogowane sesje' },
          { label: 'Dane na kontach', value: bytes(stats.dataBytes), note: `${accounts(stats.documents)} z danymi` },
        ].map((t) => (
          <View key={t.label} style={{ width: wide ? '32%' : '48.5%', flexGrow: 1 }}>
            <StatTile {...t} />
          </View>
        ))}
      </View>
      <DailyBars perDay={stats.perDay} />
      <SectionLabel>Serwer</SectionLabel>
      <Card>
        <KV label="Wersja serwera kont" value={server.version} />
        <KV label="Zakładanie kont" value={server.registration ? 'włączone' : 'wyłączone'} />
        <KV label="Wysyłanie e-maili" value={server.mail ? 'działa' : 'nie ustawione (poczta.sh)'} />
        <KV label="Kod potwierdzający e-mail" value={server.emailVerification ? 'włączony' : 'wyłączony'} />
        <KV label="Baza krajów (adres IP)" value={server.geo.ready ? `gotowa${server.geo.fileDate ? `, z ${date(server.geo.fileDate)}` : ''}` : 'niedostępna'} />
        <KV label="Ostatnia kopia zapasowa" value={server.lastBackup ? dateTime(server.lastBackup) : 'brak'} last />
      </Card>
      {!server.mail ? (
        <FormMessage kind="info">Bez ustawionej skrzynki nie działa kod potwierdzający przy zakładaniu konta ani link do nowego hasła. Link do hasła możesz wygenerować w zakładce Użytkownicy.</FormMessage>
      ) : null}
    </>
  );
}

/* ——— Mapa ——— */

function MapTab({ summary }: { summary: AdminSummary }) {
  const known = summary.countries.filter((c) => c.country);
  const unknown = summary.countries.find((c) => !c.country)?.users ?? 0;
  const total = summary.stats.users;
  return (
    <>
      <WorldMap countries={summary.countries} />
      <SectionLabel>Kraje</SectionLabel>
      {known.length ? (
        <Card>
          {known.map((c, i) => (
            <View key={c.country} style={[styles.countryRow, i < known.length - 1 && styles.rowBorder]}>
              <Text variant="body" style={{ flex: 1 }} numberOfLines={1}>{`${flag(c.country)}  ${countryName(c.country)}`}</Text>
              <Text variant="bodySemibold" style={{ fontVariant: ['tabular-nums'] }}>
                {c.users.toLocaleString('pl-PL')}
              </Text>
              <Text variant="label" color="muted" style={styles.share}>
                {`${Math.round((c.users / Math.max(1, total)) * 100)}%`}
              </Text>
            </View>
          ))}
        </Card>
      ) : (
        <Empty>Nie znamy jeszcze kraju żadnego konta. Kraj zapisuje się przy logowaniu i synchronizacji.</Empty>
      )}
      {unknown ? <Label>{`Nieznany kraj: ${accounts(unknown)} (np. konta, które nie logowały się od tej wersji, albo adresy spoza bazy).`}</Label> : null}
      <Label>
        {`Kraj ustalamy z adresu IP w lokalnej bazie na serwerze – bez wysyłania adresów do innych firm. Zapisujemy sam kod kraju, nie adres IP ani miasto. Dane krajów: ${summary.server.geo.source} · kontury: Natural Earth.`}
      </Label>
    </>
  );
}

/* ——— Użytkownicy ——— */

const PAGE = 50;

function Users() {
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(PAGE);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setUsers(await adminUsers());
      setError(null);
    } catch (err) {
      setError(errorText(err));
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const found = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (users ?? [])
      .filter((u) => !needle || `${u.email} ${u.name} ${countryName(u.country)} ${u.country}`.toLowerCase().includes(needle))
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [users, q]);

  if (error) return <FormMessage>{error}</FormMessage>;
  if (!users) return <Loading />;
  return (
    <>
      <TextField value={q} onChangeText={(t) => (setQ(t), setShown(PAGE))} placeholder="Szukaj: e-mail, nazwa, kraj" surface pill accessibilityLabel="Szukaj użytkownika" autoCorrect={false} autoCapitalize="none" />
      <Label>{q.trim() ? `Znaleziono: ${found.length} z ${users.length}` : `Wszystkie konta: ${users.length}, najnowsze na górze`}</Label>
      {found.slice(0, shown).map((u) => (
        <UserItem
          key={u.id}
          user={u}
          open={openId === u.id}
          onToggle={() => setOpenId((id) => (id === u.id ? null : u.id))}
          onDeleted={() => {
            setOpenId(null);
            setUsers((list) => list?.filter((x) => x.id !== u.id) ?? null);
          }}
          onChanged={() => void load()}
        />
      ))}
      {found.length > shown ? <PillButton kind="secondary" title={`Pokaż więcej (${found.length - shown})`} onPress={() => setShown((n) => n + PAGE)} /> : null}
      {!found.length ? <Empty>Brak kont.</Empty> : null}
    </>
  );
}

function UserItem({ user: u, open, onToggle, onDeleted, onChanged }: { user: AdminUser; open: boolean; onToggle: () => void; onDeleted: () => void; onChanged: () => void }) {
  const me = useAuthStore((s) => s.user?.id === u.id);
  const theme = useTheme();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [confirm, setConfirm] = useState('');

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
      setMsg({ kind: 'ok', text: `${copied ? 'Link skopiowany do schowka. ' : ''}Działa ${res.expiresInMinutes} minut – wyślij go tej osobie (np. e-mailem z ${u.email}).` });
    });
  const logoutAll = () =>
    run(async () => {
      await adminLogoutUser(u.id);
      setMsg({ kind: 'ok', text: 'Konto wylogowane na wszystkich urządzeniach.' });
      onChanged();
    });
  const remove = () =>
    run(async () => {
      await adminDeleteUser(u.id, confirm);
      onDeleted();
    });

  return (
    <ListItem onPress={onToggle} style={{ gap: spacing.sm, alignItems: 'stretch', flexDirection: 'column' }}>
      <View style={styles.userHead}>
        <Text variant="item" numberOfLines={1} style={{ flexShrink: 1 }}>
          {u.email}
        </Text>
        {u.admin ? <Chip small label="admin" on /> : null}
      </View>
      <Text variant="label" color="muted" numberOfLines={2}>
        {[u.name || null, `${flag(u.country)} ${countryName(u.country)}`, `od ${date(u.createdAt)}`, `aktywne: ${ago(u.lastUsedAt)}`].filter(Boolean).join(' · ')}
      </Text>
      {open ? (
        <View style={{ gap: spacing.md, paddingTop: spacing.sm }}>
          <View>
            <KV label="Zalogowane urządzenia" value={String(u.sessions)} />
            <KV label="Dane na koncie" value={u.dataBytes ? bytes(u.dataBytes) : 'brak'} />
            <KV label="Ostatnia aktywność" value={u.lastUsedAt ? dateTime(u.lastUsedAt) : 'nigdy'} />
            <KV label="Konto założone" value={dateTime(u.createdAt)} last />
          </View>
          {msg ? <FormMessage kind={msg.kind}>{msg.text}</FormMessage> : null}
          {link ? (
            <TextField value={link} readOnly accessibilityLabel="Link do nowego hasła" selectTextOnFocus style={{ fontSize: 12 }} />
          ) : null}
          <View style={styles.actions}>
            <PillButton kind="secondary" title="Link do nowego hasła" onPress={() => void makeLink()} disabled={busy} />
            <PillButton kind="secondary" title="Wyloguj wszędzie" onPress={() => void logoutAll()} disabled={busy || u.sessions === 0} />
            {!me ? <PillButton kind="secondary" title="Usuń konto…" onPress={() => setConfirming((v) => !v)} disabled={busy} /> : null}
          </View>
          {confirming && !me ? (
            <Card style={{ gap: spacing.md, borderWidth: 1, borderColor: theme.danger }}>
              <Text variant="label">{`Usunięcie konta i jego danych z serwera jest nieodwracalne. Wpisz adres ${u.email}, aby potwierdzić.`}</Text>
              <TextField value={confirm} onChangeText={setConfirm} accessibilityLabel="Adres e-mail usuwanego konta" autoCapitalize="none" autoCorrect={false} placeholder={u.email} />
              <PillButton
                title={busy ? 'Usuwam…' : 'Usuń konto na zawsze'}
                onPress={() => void remove()}
                disabled={busy || confirm.trim().toLowerCase() !== u.email}
                style={{ backgroundColor: theme.danger, borderColor: theme.danger }}
              />
            </Card>
          ) : null}
          {me ? <Label>To Twoje konto – usuniesz je w Profilu.</Label> : null}
        </View>
      ) : null}
    </ListItem>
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
        {reply ? <PillButton kind="secondary" title="Odpisz" onPress={() => void Linking.openURL(`mailto:${reply}?subject=${subject}&body=${quote}`).catch(() => undefined)} /> : null}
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
  countryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(127,127,127,0.35)' },
  share: { width: 44, textAlign: 'right', fontVariant: ['tabular-nums'] },
  userHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
