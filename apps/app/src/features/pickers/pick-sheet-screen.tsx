import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CloseIcon } from '@/components/icons';
import { NumberField } from '@/components/number-field';
import { PaperThumb } from '@/components/paper-thumb';
import { SeriesFilter, SizeGrid, type GridItem, type GridSection } from '@/components/size-grid';
import { IconButton, PillButton, Screen, SectionLabel, Text } from '@/components/ui';
import { quickUps, resolveSheet, SHEET_MAX_MM, SHEET_MIN_MM } from '@/hooks/use-calculation';
import { useUnit } from '@/hooks/use-unit';
import { t } from '@/i18n/pl';
import { SHEET_SERIES } from '@/lib/library-data';
import { useAllSheets, useAppStore } from '@/store/app-store';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { goBack } from '@/lib/nav';

const ALL = 'all';

export function PickSheetScreen() {
  const theme = useTheme();
  const unit = useUnit();
  const sheets = useAllSheets();
  const inputs = useAppStore((s) => s.inputs);
  const { applySheet, applyCustomSheet } = useAppStore();
  const settings = useAppStore((s) => s.settings);
  const [custom, setCustom] = useState({ width: inputs.customSheet?.width ?? 0, height: inputs.customSheet?.height ?? 0, marginTop: inputs.customSheet?.marginTop ?? settings.marginTop, marginSides: inputs.customSheet?.marginSides ?? settings.marginSides });

  const rows = useMemo(() => {
    const mine = sheets.filter((x) => !x.builtin);
    const longest = Math.max(1, ...sheets.map((s) => Math.max(s.width, s.height)));
    return sheets.map((s) => {
      // Tak, jak zadziała wybór: z marginesami tego arkusza (ręcznie ustawione wybór z listy zeruje).
      const probe = { ...inputs, customSheet: null, sheetId: s.id, marginTop: null, marginSides: null };
      return {
        sheet: s,
        fits: quickUps(probe, resolveSheet(probe, mine), settings).ups > 0,
        // Ikony w lekko spłaszczonej skali: widać, który arkusz jest większy, a małe pozostają czytelne.
        thumb: Math.round(Math.max(26, 60 * Math.pow(Math.max(s.width, s.height) / longest, 0.55))),
      };
    });
  }, [sheets, inputs, settings]);
  const [series, setSeries] = useState<string>(ALL);
  const sections = useMemo<GridSection[]>(() => {
    const tile = (r: (typeof rows)[number]): GridItem => {
      const selected = !inputs.customSheet && inputs.sheetId === r.sheet.id;
      return {
        id: r.sheet.id,
        title: r.sheet.name,
        size: r.sheet.name.includes('×') ? `${t.pickSheet.margins} ${unit.fmt(r.sheet.marginTop)} / ${unit.fmt(r.sheet.marginSides)}` : unit.fmtSize(r.sheet.width, r.sheet.height),
        width: r.sheet.width,
        height: r.sheet.height,
        extra: r.fits ? undefined : t.pickSheet.noFit,
        selected,
        muted: !r.fits,
        preview: <PaperThumb width={r.sheet.width} height={r.sheet.height} size={r.thumb} />,
      };
    };
    const out: GridSection[] = [];
    if (series === ALL || series === 'mine') out.push({ key: 'mine', title: t.pickFormat.mine, items: rows.filter((r) => !r.sheet.builtin).map(tile) });
    for (const s of SHEET_SERIES) {
      if (series !== ALL && series !== s.key) continue;
      out.push({ key: s.key, title: s.label, items: rows.filter((r) => r.sheet.builtin && r.sheet.series === s.key).map(tile) });
    }
    return out;
  }, [rows, series, inputs.customSheet, inputs.sheetId, unit]);
  const hasMine = sheets.some((s) => !s.builtin);
  const filters = [{ key: ALL, label: t.pickFormat.all }, ...(hasMine ? [{ key: 'mine', label: t.pickFormat.mine }] : []), ...SHEET_SERIES.map((s) => ({ key: s.key, label: s.label.replace('Seria ', '') }))];

  const pick = (id: string) => {
    applySheet(id);
    goBack();
  };
  const useCustom = () => {
    if (custom.width > 0 && custom.height > 0) {
      applyCustomSheet(custom);
      goBack();
    }
  };

  return (
    <Screen
      wide="medium"
      header={
        <View style={styles.head}>
          <Text variant="headerTitle" accessibilityRole="header" aria-level={1} style={{ fontSize: 18 }}>
            {t.pickSheet.title}
          </Text>
          <IconButton accessibilityLabel={t.common.close} onPress={() => goBack()} size={36} style={{ backgroundColor: theme.field }}>
            <CloseIcon color={theme.ink} />
          </IconButton>
        </View>
      }>
      <SeriesFilter options={filters} value={series} onChange={setSeries} />
      <SizeGrid sections={sections} onPress={pick} />
      <View>
        <SectionLabel style={{ marginBottom: spacing.sm }}>{t.pickSheet.custom}</SectionLabel>
        <View style={styles.customRow}>
          <NumberField max={unit.toDisplay(SHEET_MAX_MM)} value={unit.toDisplay(custom.width)} onChange={(v) => setCustom({ ...custom, width: unit.fromDisplay(v) })} decimals={unit.digits} size="md" placeholder={t.pickSheet.w} caption={`${t.pickSheet.w} ${unit.unit}`} accessibilityLabel={`${t.pickSheet.w} ${unit.unit}`} format={(n) => (n ? String(n).replace('.', ',') : '')} />
          <Text variant="value" color="muted" style={{ marginTop: 11 }}>
            ×
          </Text>
          <NumberField max={unit.toDisplay(SHEET_MAX_MM)} value={unit.toDisplay(custom.height)} onChange={(v) => setCustom({ ...custom, height: unit.fromDisplay(v) })} decimals={unit.digits} size="md" placeholder={t.pickSheet.h} caption={`${t.pickSheet.h} ${unit.unit}`} accessibilityLabel={`${t.pickSheet.h} ${unit.unit}`} format={(n) => (n ? String(n).replace('.', ',') : '')} />
          <NumberField max={unit.toDisplay(100)} value={unit.toDisplay(custom.marginTop)} onChange={(v) => setCustom({ ...custom, marginTop: unit.fromDisplay(v) })} decimals={unit.digits} size="md" caption={`${t.pickSheet.marginTop} ${unit.unit}`} accessibilityLabel={`${t.pickSheet.marginTop} ${unit.unit}`} />
          <NumberField max={unit.toDisplay(100)} value={unit.toDisplay(custom.marginSides)} onChange={(v) => setCustom({ ...custom, marginSides: unit.fromDisplay(v) })} decimals={unit.digits} size="md" caption={`${t.pickSheet.marginSides} ${unit.unit}`} accessibilityLabel={`${t.pickSheet.marginSides} ${unit.unit}`} />
        </View>
      </View>
      <PillButton title={t.pickSheet.useCustom} onPress={useCustom} disabled={!(custom.width >= SHEET_MIN_MM && custom.height >= SHEET_MIN_MM)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  customRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
});
