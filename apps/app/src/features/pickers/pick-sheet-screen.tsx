import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CloseIcon } from '@/components/icons';
import { NumberField } from '@/components/number-field';
import { SheetThumb } from '@/components/sheet-thumb';
import { SeriesFilter, SizeGrid, type GridItem, type GridSection } from '@/components/size-grid';
import { IconButton, Label, PillButton, Screen, SectionLabel, Text } from '@/components/ui';
import { quickSheet, resolveSheet, useCalculation } from '@/hooks/use-calculation';
import { useUnit } from '@/hooks/use-unit';
import { t } from '@/i18n/pl';
import { fmtInt } from '@/lib/format';
import { SHEET_SERIES } from '@/lib/library-data';
import { useAllSheets, useAppStore } from '@/store/app-store';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';
import { goBack } from '@/lib/nav';

const ALL = 'all';
/** Do tylu użytków miniatura rysuje każdy z osobna; powyżej – sam zajęty obszar. */
const PREVIEW_LIMIT = 160;

export function PickSheetScreen() {
  const theme = useTheme();
  const unit = useUnit();
  const sheets = useAllSheets();
  const inputs = useAppStore((s) => s.inputs);
  const { applySheet, applyCustomSheet } = useAppStore();
  const calc = useCalculation();
  const settings = useAppStore((s) => s.settings);
  const [custom, setCustom] = useState({ width: inputs.customSheet?.width ?? 0, height: inputs.customSheet?.height ?? 0, marginTop: inputs.customSheet?.marginTop ?? settings.marginTop, marginSides: inputs.customSheet?.marginSides ?? settings.marginSides });

  const rows = useMemo(() => {
    const mine = sheets.filter((x) => !x.builtin);
    const list = sheets.map((s) => {
      const probe = { ...inputs, customSheet: null, sheetId: s.id };
      const q = quickSheet(probe, resolveSheet(probe, mine), settings, PREVIEW_LIMIT);
      return { sheet: s, ...q, paper: q.sheets * s.width * s.height };
    });
    // Najmniejsze zużycie papieru (m²) liczymy osobno dla offsetu, cyfry i wielkiego formatu – tak jak podpowiedź w kalkulatorze.
    const least = new Map<string, number>();
    const fitting = new Map<string, number>();
    for (const r of list) {
      if (!r.sheets) continue;
      least.set(r.sheet.group, Math.min(least.get(r.sheet.group) ?? Infinity, r.paper));
      fitting.set(r.sheet.group, (fitting.get(r.sheet.group) ?? 0) + 1);
    }
    const longest = Math.max(1, ...list.map((r) => r.sheet.height));
    return list.map((r) => ({
      ...r,
      best: r.sheets > 0 && (fitting.get(r.sheet.group) ?? 0) > 1 && r.paper <= (least.get(r.sheet.group) ?? 0) * 1.0001,
      // Miniatury w lekko spłaszczonej skali, żeby było widać różnicę wielkości arkuszy, a małe pozostały czytelne.
      thumb: Math.round(Math.max(30, 64 * Math.pow(r.sheet.height / longest, 0.45))),
    }));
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
        extra: r.ups ? `${t.pickSheet.upsOn(r.ups)}\n${fmtInt(r.sheets)} ${t.pickSheet.ark}` : t.pickSheet.noFit,
        selected,
        muted: !r.ups,
        preview: <SheetThumb sheet={{ width: r.sheet.width, height: r.sheet.height }} layout={r.layout} marginTop={r.sheet.marginTop} marginSides={r.sheet.marginSides} height={r.thumb} />,
        stat: r.ups ? { value: fmtInt(r.ups), label: t.pickSheet.upsWord(r.ups) } : undefined,
        detail: r.ups && r.sheets ? `${fmtInt(r.sheets)} ${t.pickSheet.ark}` : undefined,
        meter: r.ups ? { value: r.utilization / 100, label: `${r.utilization}%`, accessibilityLabel: t.pickSheet.utilization(r.utilization) } : undefined,
        highlight: r.best ? { label: t.pickSheet.leastPaper, sub: t.pickSheet[r.sheet.group], accessibilityLabel: t.pickSheet.least[r.sheet.group] } : undefined,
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
      header={
        <View style={styles.head}>
          <Text variant="headerTitle" style={{ fontSize: 18 }}>
            {t.pickSheet.title}
          </Text>
          <IconButton accessibilityLabel={t.common.close} onPress={() => goBack()} size={36} style={{ backgroundColor: theme.field }}>
            <CloseIcon color={theme.ink} />
          </IconButton>
        </View>
      }>
      <Label>{t.pickSheet.hint(calc.formatName, fmtInt(inputs.quantity))}</Label>
      <SeriesFilter options={filters} value={series} onChange={setSeries} />
      <SizeGrid sections={sections} onPress={pick} />
      <View>
        <SectionLabel style={{ marginBottom: spacing.sm }}>{t.pickSheet.custom}</SectionLabel>
        <View style={styles.customRow}>
          <NumberField value={unit.toDisplay(custom.width)} onChange={(v) => setCustom({ ...custom, width: unit.fromDisplay(v) })} decimals={unit.digits} size="md" placeholder={t.pickSheet.w} caption={`${t.pickSheet.w} ${unit.unit}`} accessibilityLabel={`${t.pickSheet.w} ${unit.unit}`} format={(n) => (n ? String(n).replace('.', ',') : '')} />
          <Text variant="value" color="muted" style={{ marginTop: 11 }}>
            ×
          </Text>
          <NumberField value={unit.toDisplay(custom.height)} onChange={(v) => setCustom({ ...custom, height: unit.fromDisplay(v) })} decimals={unit.digits} size="md" placeholder={t.pickSheet.h} caption={`${t.pickSheet.h} ${unit.unit}`} accessibilityLabel={`${t.pickSheet.h} ${unit.unit}`} format={(n) => (n ? String(n).replace('.', ',') : '')} />
          <NumberField value={unit.toDisplay(custom.marginTop)} onChange={(v) => setCustom({ ...custom, marginTop: unit.fromDisplay(v) })} decimals={unit.digits} size="md" caption={`${t.pickSheet.marginTop} ${unit.unit}`} accessibilityLabel={`${t.pickSheet.marginTop} ${unit.unit}`} />
          <NumberField value={unit.toDisplay(custom.marginSides)} onChange={(v) => setCustom({ ...custom, marginSides: unit.fromDisplay(v) })} decimals={unit.digits} size="md" caption={`${t.pickSheet.marginSides} ${unit.unit}`} accessibilityLabel={`${t.pickSheet.marginSides} ${unit.unit}`} />
        </View>
      </View>
      <PillButton title={t.pickSheet.useCustom} onPress={useCustom} disabled={!(custom.width > 0 && custom.height > 0)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  customRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
});
