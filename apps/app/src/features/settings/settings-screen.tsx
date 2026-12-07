/** Ustawienia: lista sekcji; każda pozycja otwiera własny ekran (jak w ustawieniach systemowych). */
import { router } from 'expo-router';
import { Alert, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';

import { ChevronRight, HistoryIcon, LibraryIcon } from '@/components/icons';
import { Card, Label, PillButton, Row, Screen, SectionLabel, Text, Toggle, StackHeader } from '@/components/ui';
import { SITE } from '@/config/site';
import { useUnit } from '@/hooks/use-unit';
import { t } from '@/i18n/pl';
import { exportHistoryCsv } from '@/lib/export';
import { findSheet, useAppStore } from '@/store/app-store';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

function confirm(message: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm(message)) onOk();
    return;
  }
  Alert.alert('', message, [{ text: t.newFormat.cancel, style: 'cancel' }, { text: t.common.ok, style: 'destructive', onPress: onOk }]);
}

export function SettingsScreen() {
  const theme = useTheme();
  const unit = useUnit();
  const s = useAppStore((x) => x.settings);
  const mySheets = useAppStore((x) => x.sheets);
  const history = useAppStore((x) => x.history);
  const { setSetting, resetSettings, clearHistory, clearLocalData } = useAppStore();
  const defaultSheet = findSheet(s.defaultSheetId, mySheets);

  const Value = ({ children }: { children: string }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Text variant="body" color="muted">
        {children}
      </Text>
      <ChevronRight color={theme.muted} />
    </View>
  );
  const open = (item: string) => () => router.push(`/settings/${item}` as never);

  return (
    <Screen header={<StackHeader title={t.settings.title} />}>
      <View style={styles.quick}>
        <Pressable onPress={() => router.push('/library')} accessibilityRole="button" style={({ pressed }) => [styles.quickTile, { backgroundColor: theme.surface, opacity: pressed ? 0.7 : 1 }]}>
          <LibraryIcon color={theme.ink} size={22} />
          <Text variant="bodySemibold">{t.library.title}</Text>
          <Label>{t.settings.libraryHint}</Label>
        </Pressable>
        <Pressable onPress={() => router.push('/history')} accessibilityRole="button" style={({ pressed }) => [styles.quickTile, { backgroundColor: theme.surface, opacity: pressed ? 0.7 : 1 }]}>
          <HistoryIcon color={theme.ink} size={22} />
          <Text variant="bodySemibold">{t.history.title}</Text>
          <Label>{t.common.entries(history.length)}</Label>
        </Pressable>
      </View>

      <SectionLabel>{t.settings.calc}</SectionLabel>
      <Card style={{ paddingVertical: 2, gap: 0 }}>
        <Row title={t.settings.bleed} onPress={open('bleed')}>
          <Value>{unit.fmtWithUnit(s.bleed)}</Value>
        </Row>
        <Row title={t.settings.margins} onPress={open('margins')}>
          <Value>{`${unit.fmt(s.marginTop)} / ${unit.fmtWithUnit(s.marginSides)}`}</Value>
        </Row>
        <Row title={t.settings.defaultSheet} onPress={() => router.push({ pathname: '/library', params: { tab: 'sheets' } })}>
          <Value>{defaultSheet ? defaultSheet.name : '—'}</Value>
        </Row>
        <Row title={t.settings.rounding} onPress={open('rounding')} last>
          <Value>{s.rounding === 'up' ? t.settings.roundUp : t.settings.roundTen}</Value>
        </Row>
      </Card>

      <SectionLabel>{t.settings.paper}</SectionLabel>
      <Card style={{ paddingVertical: 2, gap: 0 }}>
        <Row title={t.settings.grammage} onPress={open('grammage')}>
          <Value>{`${s.grammage} g/m²`}</Value>
        </Row>
        <Row title={t.settings.waste} onPress={open('waste')}>
          <Value>{s.wastePercent > 0 ? `${String(s.wastePercent).replace('.', ',')} %` : t.settings.off}</Value>
        </Row>
        <Row title={t.settings.price} onPress={open('price')} last>
          <Value>{s.pricePerSheet > 0 ? `${s.pricePerSheet.toFixed(2).replace('.', ',')} ${t.settings.pln}` : t.settings.off}</Value>
        </Row>
      </Card>

      <SectionLabel>Wycena i wydruki</SectionLabel>
      <Card style={{ paddingVertical: 2, gap: 0 }}>
        <Row title="Narzut i VAT" onPress={open('quote')}>
          <Value>{`${String(s.marginPercent ?? 0).replace('.', ',')} % · VAT ${s.vatPercent ?? 23} %`}</Value>
        </Row>
        <Row title="Dane firmy na wydrukach" onPress={open('company')} last>
          <Value>{s.companyName ? s.companyName : 'brak'}</Value>
        </Row>
      </Card>

      <SectionLabel>{t.settings.history}</SectionLabel>
      <Card style={{ paddingVertical: 2, gap: 0 }}>
        <Row title={t.settings.autoSave} hint={t.settings.autoSaveHint}>
          <Toggle value={s.autoSave} onChange={(v) => setSetting('autoSave', v)} accessibilityLabel={t.settings.autoSave} />
        </Row>
        <Row title={t.settings.exportCsv} onPress={() => void exportHistoryCsv(history)}>
          <ChevronRight color={theme.muted} />
        </Row>
        <Row title={t.settings.clearHistory} hint={t.settings.clearHistoryHint} onPress={() => confirm(t.settings.clearHistoryConfirm, clearHistory)} last>
          <ChevronRight color={theme.muted} />
        </Row>
      </Card>

      <SectionLabel>{t.settings.display}</SectionLabel>
      <Card style={{ paddingVertical: 2, gap: 0 }}>
        <Row title={t.settings.theme} onPress={open('theme')}>
          <Value>{s.theme === 'light' ? t.settings.themeLight : s.theme === 'dark' ? t.settings.themeDark : t.settings.themeSystem}</Value>
        </Row>
        <Row title={t.settings.unit} onPress={open('unit')} last>
          <Value>{s.unit}</Value>
        </Row>
      </Card>

      <SectionLabel>{t.settings.help}</SectionLabel>
      <Card style={{ paddingVertical: 2, gap: 0 }}>
        <Row title={t.settings.howWeCount} onPress={() => router.push('/help')}>
          <ChevronRight color={theme.muted} />
        </Row>
        <Row title={t.settings.contact} hint={SITE.contactEmail} onPress={() => void Linking.openURL(`mailto:${SITE.contactEmail}`).catch(() => (Platform.OS === 'web' ? globalThis.alert?.(`Napisz na: ${SITE.contactEmail}`) : Alert.alert('Kontakt', SITE.contactEmail)))}>
          <ChevronRight color={theme.muted} />
        </Row>
        <Row title="Usuń dane z tego urządzenia" onPress={() => confirm('Usunąć historię, zapisane zlecenia, własne formaty i ustawienia kalkulatora?', clearLocalData)}>
          <ChevronRight color={theme.muted} />
        </Row>
        <Row title={t.settings.resetSettings} onPress={() => confirm(t.settings.resetConfirm, resetSettings)} last>
          <ChevronRight color={theme.muted} />
        </Row>
      </Card>

      <SectionLabel>{t.settings.legal}</SectionLabel>
      <Card style={{ paddingVertical: 2, gap: 0 }}>
        <Row title={t.footer.terms} onPress={() => router.push('/regulamin')}>
          <ChevronRight color={theme.muted} />
        </Row>
        <Row title={t.settings.privacyPolicy} onPress={() => router.push('/polityka-prywatnosci')}>
          <ChevronRight color={theme.muted} />
        </Row>
        <Row title={t.footer.licenses} onPress={() => router.push('/licencje')} last>
          <ChevronRight color={theme.muted} />
        </Row>
      </Card>

      <Label style={{ textAlign: 'center', marginTop: spacing.sm }}>{`${t.settings.version} ${SITE.version}`}</Label>
      <PillButton title={t.settings.done} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  quick: { flexDirection: 'row', gap: spacing.md },
  quickTile: { flex: 1, borderRadius: 16, padding: spacing.lg, gap: spacing.xs, minHeight: 104 },
});
