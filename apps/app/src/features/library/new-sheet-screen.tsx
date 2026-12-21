import { goBack, goHome } from '@/lib/nav';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CloseIcon, TrashIcon } from '@/components/icons';
import { confirmDelete } from '@/features/library/library-screen';
import { NumberField } from '@/components/number-field';
import { TextField } from '@/components/text-field';
import { Card, Chip, Empty, IconButton, Label, PillButton, Row, Screen, Segmented, StackHeader, Text, Toggle } from '@/components/ui';
import { trim } from '@/hooks/use-calculation';
import { useUnit } from '@/hooks/use-unit';
import { t } from '@/i18n/pl';
import { MARGIN_SIDES_OPTIONS, MARGIN_TOP_OPTIONS, newId, type LibrarySheet, type SheetGroup } from '@/lib/library-data';
import { useAppStore, useStoreHydrated } from '@/store/app-store';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

/** Ekran „Nowy arkusz” / „Edytuj arkusz”. Formularz rysujemy dopiero, gdy dane użytkownika są wczytane. */
export function NewSheetScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const hydrated = useStoreHydrated();
  const editing = useAppStore((s) => s.sheets.find((x) => x.id === id));
  if (hydrated && (!id || editing)) return <SheetForm key={editing?.id ?? 'new'} editing={editing} />;
  return (
    <Screen
      header={
        <StackHeader
          title={hydrated && id ? t.newSheet.editTitle : t.newSheet.title}
          right={
            <IconButton accessibilityLabel={t.newFormat.cancel} onPress={() => goBack()}>
              <CloseIcon color={theme.ink} />
            </IconButton>
          }
        />
      }>
      {hydrated ? (
        <>
          <Empty>{t.newSheet.missing}</Empty>
          <PillButton title={t.newSheet.toLibrary} onPress={() => goBack()} />
        </>
      ) : null}
    </Screen>
  );
}

function SheetForm({ editing }: { editing?: LibrarySheet }) {
  const theme = useTheme();
  const unit = useUnit();
  const settings = useAppStore((s) => s.settings);
  const defaultSheetId = settings.defaultSheetId;
  const { upsertSheet, setSetting, applySheet, removeSheet } = useAppStore();

  const [width, setWidth] = useState(editing?.width ?? 640);
  const [height, setHeight] = useState(editing?.height ?? 900);
  const [name, setName] = useState(editing?.name ?? '');
  const [marginTop, setMarginTop] = useState(editing?.marginTop ?? settings.marginTop);
  const [marginSides, setMarginSides] = useState(editing?.marginSides ?? settings.marginSides);
  const [group, setGroup] = useState<SheetGroup>(editing?.group ?? 'offset');
  const [makeDefault, setMakeDefault] = useState(editing ? editing.id === defaultSheetId : false);

  const save = (use: boolean) => {
    const s: LibrarySheet = { id: editing?.id ?? newId('sh'), name: name.trim() || `${trim(width)} × ${trim(height)}`, width, height, marginTop, marginSides, group };
    upsertSheet(s);
    if (makeDefault) setSetting('defaultSheetId', s.id);
    if (use) {
      applySheet(s.id);
      goHome();
    } else goBack();
  };

  return (
    <Screen
      header={
        <StackHeader
          title={editing ? t.newSheet.editTitle : t.newSheet.title}
          right={
            <IconButton accessibilityLabel={t.newFormat.cancel} onPress={() => goBack()}>
              <CloseIcon color={theme.ink} />
            </IconButton>
          }
        />
      }>
      <Card>
        <View style={styles.between}>
          <Text variant="bodySemibold">{t.newSheet.size}</Text>
          <Label>{unit.unit}</Label>
        </View>
        <View style={styles.sizeRow}>
          <NumberField min={unit.toDisplay(1)} max={unit.toDisplay(10000)} value={unit.toDisplay(width)} onChange={(v) => setWidth(unit.fromDisplay(v))} decimals={unit.digits} accessibilityLabel={t.calc.width} />
          <Text variant="value" color="muted">
            ×
          </Text>
          <NumberField min={unit.toDisplay(1)} max={unit.toDisplay(10000)} value={unit.toDisplay(height)} onChange={(v) => setHeight(unit.fromDisplay(v))} decimals={unit.digits} accessibilityLabel={t.calc.height} />
        </View>
      </Card>
      <Card>
        <Label>
          {t.newSheet.name} <Text variant="label" color="muted" style={{ fontWeight: '400' }}>{t.newFormat.optional}</Text>
        </Label>
        <TextField value={name} onChangeText={setName} placeholder={t.newSheet.namePlaceholder} accessibilityLabel={t.newSheet.name} />
      </Card>
      <Card>
        <Label>{t.newSheet.marginTop}</Label>
        <View style={styles.chips}>
          {MARGIN_TOP_OPTIONS.map((g) => (
            <Chip key={g} small label={unit.fmt(g)} on={marginTop === g} onPress={() => setMarginTop(g)} />
          ))}
          <NumberField value={MARGIN_TOP_OPTIONS.includes(marginTop) ? 0 : unit.toDisplay(marginTop)} onChange={(v) => setMarginTop(unit.fromDisplay(v))} decimals={unit.digits} size="sm" pill placeholder={t.newFormat.otherBleed} accessibilityLabel={`${t.newSheet.marginTop} ${t.newFormat.otherBleed}`} format={(n) => (n ? String(n).replace('.', ',') : '')} width={80} />
        </View>
        <Label style={{ marginTop: spacing.sm }}>{t.newSheet.marginSides}</Label>
        <View style={styles.chips}>
          {MARGIN_SIDES_OPTIONS.map((g) => (
            <Chip key={g} small label={unit.fmt(g)} on={marginSides === g} onPress={() => setMarginSides(g)} />
          ))}
          <NumberField value={MARGIN_SIDES_OPTIONS.includes(marginSides) ? 0 : unit.toDisplay(marginSides)} onChange={(v) => setMarginSides(unit.fromDisplay(v))} decimals={unit.digits} size="sm" pill placeholder={t.newFormat.otherBleed} accessibilityLabel={`${t.newSheet.marginSides} ${t.newFormat.otherBleed}`} format={(n) => (n ? String(n).replace('.', ',') : '')} width={80} />
        </View>
        <Row title={t.newSheet.group}>
          <Segmented<SheetGroup> value={group} onChange={setGroup} options={[{ value: 'offset', label: t.newSheet.offset }, { value: 'digital', label: t.newSheet.digital }, { value: 'large', label: t.newSheet.large }]} style={{ width: 230 }} />
        </Row>
        <Row title={t.newSheet.setDefault} last>
          <Toggle value={makeDefault} onChange={setMakeDefault} accessibilityLabel={t.newSheet.setDefault} />
        </Row>
      </Card>
      <View style={styles.actions}>
        <PillButton title={t.newFormat.saveUse} onPress={() => save(true)} style={{ flex: 1 }} disabled={!(width > 0 && height > 0)} />
        <PillButton kind="secondary" title={t.newFormat.save} onPress={() => save(false)} disabled={!(width > 0 && height > 0)} />
      </View>
      {editing ? (
        <PillButton
          kind="secondary"
          title="Usuń arkusz"
          icon={<TrashIcon color={theme.danger} />}
          onPress={() =>
            confirmDelete(editing.name, () => {
              removeSheet(editing.id);
              goBack();
            })
          }
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sizeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
});
