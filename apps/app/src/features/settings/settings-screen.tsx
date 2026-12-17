/** Ustawienia w stylu czatu: zaokrąglone grupy, ikona · nazwa · wartość · strzałka; każda pozycja otwiera własny ekran. */
import { router } from 'expo-router';
import type { PropsWithChildren, ReactNode } from 'react';
import { Alert, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';

import {
  BanknoteIcon,
  BleedIcon,
  BuildingIcon,
  ChevronRight,
  CloseIcon,
  DocumentIcon,
  DownloadIcon,
  HelpIcon,
  HistoryIcon,
  InfoIcon,
  LibraryIcon,
  LockIcon,
  MailIcon,
  MarginIcon,
  MoonIcon,
  PercentIcon,
  ReceiptIcon,
  RefreshIcon,
  RoundUpIcon,
  RulerIcon,
  SheetIcon,
  ShieldIcon,
  TrashIcon,
  UserIcon,
} from '@/components/icons';
import { IconButton, Label, Screen, SectionLabel, Text, Toggle } from '@/components/ui';
import { ACCOUNTS_ENABLED, SITE } from '@/config/site';
import { clearDeviceData, logoutAndClearDevice } from '@/features/account/account-actions';
import { openAuthDialog, openMembersDialog } from '@/features/account/auth-dialog';
import { useSignedInUser } from '@/features/account/auth-store';
import { useMemberAccess } from '@/features/account/members';
import { ConverterIcon } from '@/features/converter/converter-icons';
import { useHistory } from '@/features/history/use-history';
import { useUnit } from '@/hooks/use-unit';
import { t } from '@/i18n/pl';
import { exportHistoryCsv } from '@/lib/export';
import { findSheet, useAppStore } from '@/store/app-store';
import { layout, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

function confirm(message: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm(message)) onOk();
    return;
  }
  Alert.alert('', message, [{ text: t.newFormat.cancel, style: 'cancel' }, { text: t.common.ok, style: 'destructive', onPress: onOk }]);
}

const ICON = 22;

/** Zaokrąglona grupa pozycji. */
export function Group({ children }: PropsWithChildren) {
  const theme = useTheme();
  return <View style={[styles.group, { backgroundColor: theme.surface, borderColor: theme.border }]}>{children}</View>;
}

/** Pozycja: ikona · nazwa (i podpis) · wartość · strzałka. Kreska oddzielająca zaczyna się za ikoną. */
export function Item({ icon, title, hint, value, onPress, last, right, danger }: { icon: (c: string) => ReactNode; title: string; hint?: string; value?: string; onPress?: () => void; last?: boolean; right?: ReactNode; danger?: boolean }) {
  const theme = useTheme();
  const color = danger ? theme.danger : theme.ink;
  const body = (
    <View style={styles.item}>
      <View style={styles.icon}>{icon(color)}</View>
      <View style={styles.text}>
        <Text variant="body" style={[styles.title, danger && { color: theme.danger }]}>
          {title}
        </Text>
        {hint ? (
          <Text variant="small" color="muted">
            {hint}
          </Text>
        ) : null}
      </View>
      {value ? (
        <Text variant="body" color="muted" numberOfLines={1} style={styles.value}>
          {value}
        </Text>
      ) : null}
      {right ?? (onPress ? <ChevronRight color={theme.muted} /> : null)}
      {last ? null : <View style={[styles.sep, { backgroundColor: theme.border }]} />}
    </View>
  );
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => pressed && { backgroundColor: theme.field }}>
      {body}
    </Pressable>
  ) : (
    body
  );
}

export function SettingsScreen() {
  const theme = useTheme();
  return (
    <Screen
      header={
        <View style={styles.header}>
          <IconButton accessibilityLabel="Zamknij ustawienia" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
            <CloseIcon color={theme.ink} />
          </IconButton>
          <Text variant="headerTitle" accessibilityRole="header" aria-level={1} style={styles.headerTitle}>
            {t.settings.title}
          </Text>
          <IconButton accessibilityLabel={`O ${SITE.name}`} onPress={() => router.push('/o-kalkulatorze')}>
            <InfoIcon color={theme.ink} size={20} />
          </IconButton>
        </View>
      }>
      <SettingsBody />
    </Screen>
  );
}

/** Lista ustawień bez ramki ekranu. `embedded` = zakładka w profilu: bez pozycji konta (jest w zakładce Profil). */
export function SettingsBody({ embedded }: { embedded?: boolean }) {
  const unit = useUnit();
  const s = useAppStore((x) => x.settings);
  const mySheets = useAppStore((x) => x.sheets);
  const history = useHistory();
  // Historia jest dla zalogowanych – niezalogowanej osobie zamiast jej ustawień pokazujemy zachętę.
  const historyLocked = useMemberAccess() === 'locked';
  const { setSetting, resetSettings, clearHistory } = useAppStore();
  const account = useSignedInUser();
  const defaultSheet = findSheet(s.defaultSheetId, mySheets);
  // Przy zalogowanym koncie „usuń z urządzenia” najpierw wylogowuje – inaczej usunięcie przeszłoby na konto.
  const clearDevice = () =>
    account
      ? confirm('Wylogujemy Cię i usuniemy z tego urządzenia historię, zapisane zlecenia, własne formaty i ustawienia. Dane zapisane na koncie zostaną.', () => {
          void logoutAndClearDevice().then((result) => {
            if (result === 'unsynced') confirm('Ostatnie zmiany nie trafiły na konto (brak połączenia albo błąd serwera). Jeśli usuniesz dane teraz, te zmiany przepadną. Usunąć mimo to?', () => void logoutAndClearDevice(true));
          });
        })
      : confirm('Usunąć historię, zapisane zlecenia, własne formaty i ustawienia kalkulatora?', clearDeviceData);
  const open = (item: string) => () => router.push(`/settings/${item}` as never);
  const contact = () => void Linking.openURL(`mailto:${SITE.contactEmail}`).catch(() => (Platform.OS === 'web' ? globalThis.alert?.(`Napisz na: ${SITE.contactEmail}`) : Alert.alert('Kontakt', SITE.contactEmail)));
  const pct = (v: number) => `${String(v).replace('.', ',')} %`;

  return (
    <>
      {ACCOUNTS_ENABLED && !embedded ? (
        <Group>
          <Item
            icon={(c) => <UserIcon color={c} size={ICON} />}
            title={account ? account.name || account.email : 'Konto'}
            hint={account ? 'dane zapisują się na koncie' : 'wszystko w jednym miejscu: specyfikacja, baza drukarni, historia'}
            onPress={() => (account ? router.push('/profil') : openAuthDialog())}
            last
          />
        </Group>
      ) : null}

      <Group>
        <Item icon={(c) => <LibraryIcon color={c} size={ICON} />} title={t.library.title} hint={t.settings.libraryHint} onPress={() => router.push('/library')} />
        <Item icon={(c) => <HistoryIcon color={c} size={ICON} />} title={t.history.title} value={historyLocked ? 'po zalogowaniu' : t.common.entries(history.length)} onPress={() => router.push('/history')} last />
      </Group>

      <Group>
        <Item icon={(c) => <BuildingIcon color={c} size={ICON} />} title="Dane firmy na wydrukach" hint={s.companyName ? s.companyName : 'nazwa i kontakt na karcie zlecenia, wycenie i specyfikacji'} onPress={open('company')} last />
      </Group>

      <SectionLabel>{t.settings.calc}</SectionLabel>
      <Group>
        <Item icon={(c) => <BleedIcon color={c} size={ICON} />} title={t.settings.bleed} value={unit.fmtWithUnit(s.bleed)} onPress={open('bleed')} />
        <Item icon={(c) => <MarginIcon color={c} size={ICON} />} title={t.settings.margins} value={`${unit.fmt(s.marginTop)} / ${unit.fmtWithUnit(s.marginSides)}`} onPress={open('margins')} />
        <Item icon={(c) => <SheetIcon color={c} size={ICON} />} title={t.settings.defaultSheet} value={defaultSheet ? defaultSheet.name : '—'} onPress={() => router.push({ pathname: '/library', params: { tab: 'sheets' } })} />
        <Item icon={(c) => <RoundUpIcon color={c} size={ICON} />} title={t.settings.rounding} value={s.rounding === 'up' ? t.settings.roundUp : t.settings.roundTen} onPress={open('rounding')} last />
      </Group>

      <SectionLabel>{t.settings.paper}</SectionLabel>
      <Group>
        <Item icon={(c) => <ConverterIcon k="paper" color={c} size={ICON} />} title={t.settings.grammage} value={`${s.grammage} g/m²`} onPress={open('grammage')} />
        <Item icon={(c) => <PercentIcon color={c} size={ICON} />} title={t.settings.waste} value={s.wastePercent > 0 ? pct(s.wastePercent) : t.settings.off} onPress={open('waste')} />
        <Item icon={(c) => <BanknoteIcon color={c} size={ICON} />} title={t.settings.price} value={s.pricePerSheet > 0 ? `${s.pricePerSheet.toFixed(2).replace('.', ',')} ${t.settings.pln}` : t.settings.off} onPress={open('price')} />
        <Item icon={(c) => <ReceiptIcon color={c} size={ICON} />} title="Narzut i VAT" value={`${pct(s.marginPercent ?? 0)} · VAT ${s.vatPercent ?? 23} %`} onPress={open('quote')} last />
      </Group>

      <SectionLabel>{t.settings.display}</SectionLabel>
      <Group>
        <Item icon={(c) => <MoonIcon color={c} size={ICON} />} title={t.settings.theme} value={s.theme === 'light' ? t.settings.themeLight : s.theme === 'dark' ? t.settings.themeDark : t.settings.themeSystem} onPress={open('theme')} />
        <Item icon={(c) => <RulerIcon color={c} size={ICON} />} title={t.settings.unit} value={s.unit} onPress={open('unit')} last />
      </Group>

      <SectionLabel>{t.settings.history}</SectionLabel>
      <Group>
        {historyLocked ? (
          <Item icon={(c) => <LockIcon color={c} size={ICON} />} title="Historia jest dla zalogowanych" hint="zaloguj się albo załóż konto, żeby zapisywać obliczenia" onPress={openMembersDialog} last />
        ) : (
          <>
            <Item icon={(c) => <HistoryIcon color={c} size={ICON} />} title={t.settings.autoSave} hint={t.settings.autoSaveHint} right={<Toggle value={s.autoSave} onChange={(v) => setSetting('autoSave', v)} accessibilityLabel={t.settings.autoSave} />} />
            <Item icon={(c) => <DownloadIcon color={c} size={ICON} />} title={t.settings.exportCsv} onPress={() => void exportHistoryCsv(history)} />
            <Item icon={(c) => <TrashIcon color={c} size={ICON} />} title={t.settings.clearHistory} hint={t.settings.clearHistoryHint} onPress={() => confirm(t.settings.clearHistoryConfirm, clearHistory)} last />
          </>
        )}
      </Group>

      <SectionLabel>{t.settings.help}</SectionLabel>
      <Group>
        <Item icon={(c) => <HelpIcon color={c} size={ICON} />} title={t.settings.howWeCount} onPress={() => router.push('/help')} />
        <Item icon={(c) => <MailIcon color={c} size={ICON} />} title={t.settings.contact} hint={SITE.contactEmail} onPress={contact} />
        <Item icon={(c) => <InfoIcon color={c} size={ICON} />} title={`O ${SITE.name}`} onPress={() => router.push('/o-kalkulatorze')} last />
      </Group>

      <SectionLabel>{t.settings.legal}</SectionLabel>
      <Group>
        <Item icon={(c) => <DocumentIcon color={c} size={ICON} />} title={t.footer.terms} onPress={() => router.push('/regulamin')} />
        <Item icon={(c) => <ShieldIcon color={c} size={ICON} />} title={t.settings.privacyPolicy} onPress={() => router.push('/polityka-prywatnosci')} />
        <Item icon={(c) => <ShieldIcon color={c} size={ICON} />} title="Polityka cookies" onPress={() => router.push('/polityka-cookies')} />
        <Item icon={(c) => <DocumentIcon color={c} size={ICON} />} title={t.footer.licenses} onPress={() => router.push('/licencje')} last />
      </Group>

      <Group>
        <Item icon={(c) => <RefreshIcon color={c} size={ICON} />} title={t.settings.resetSettings} onPress={() => confirm(t.settings.resetConfirm, resetSettings)} />
        <Item danger icon={(c) => <TrashIcon color={c} size={ICON} />} title="Usuń dane z tego urządzenia" hint={account ? 'wyloguje i wyczyści urządzenie; dane na koncie zostaną' : 'historia, zlecenia, własne formaty i ustawienia'} onPress={clearDevice} last />
      </Group>

      <Label style={{ textAlign: 'center', marginTop: spacing.sm }}>{`${SITE.name} · ${t.settings.version} ${SITE.version}`}</Label>
    </>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, minHeight: layout.control, marginBottom: spacing.sm },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 18, lineHeight: 24 },
  group: { borderRadius: 26, borderWidth: 1, overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 58, paddingVertical: 10, paddingLeft: 18, paddingRight: 16 },
  icon: { width: 24, alignItems: 'center' },
  text: { flex: 1, minWidth: 0, gap: 2 },
  title: { fontSize: 16, lineHeight: 21 },
  value: { flexShrink: 1, maxWidth: '45%', textAlign: 'right' },
  sep: { position: 'absolute', left: 56, right: 0, bottom: 0, height: StyleSheet.hairlineWidth },
});
