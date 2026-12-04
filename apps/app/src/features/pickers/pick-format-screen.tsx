import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CloseIcon, PlusIcon, SearchIcon } from '@/components/icons';
import { SeriesFilter, SizeGrid, type GridSection } from '@/components/size-grid';
import { TextField } from '@/components/text-field';
import { IconButton, PillButton, Screen, Text } from '@/components/ui';
import { useUnit } from '@/hooks/use-unit';
import { t } from '@/i18n/pl';
import { FORMAT_SERIES, type LibraryFormat } from '@/lib/library-data';
import { goBack } from '@/lib/nav';
import { useAllFormats, useAppStore } from '@/store/app-store';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const ALL = 'all';

export function PickFormatScreen() {
  const theme = useTheme();
  const unit = useUnit();
  const formats = useAllFormats();
  const history = useAppStore((s) => s.history);
  const currentId = useAppStore((s) => s.inputs.formatId);
  const applyFormat = useAppStore((s) => s.applyFormat);
  const [q, setQ] = useState('');
  const [series, setSeries] = useState<string>(ALL);

  const sections = useMemo<GridSection[]>(() => {
    const query = q.trim().toLowerCase().replace(',', '.');
    const match = (f: LibraryFormat) =>
      !query || f.name.toLowerCase().includes(query) || `${f.width}×${f.height}`.includes(query.replace(/\s|x/g, '×')) || `${f.width}`.startsWith(query) || `${f.height}`.startsWith(query);
    const tile = (f: LibraryFormat) => ({
      id: f.id,
      title: f.name,
      size: unit.fmtSize(f.width, f.height),
      width: f.width,
      height: f.height,
      extra: f.bleed != null ? `${t.library.bleed} ${unit.fmtWithUnit(f.bleed)}` : undefined,
      selected: f.id === currentId,
    });
    const out: GridSection[] = [];
    if (series === ALL && !query) {
      const recentIds = Array.from(new Set(history.map((h) => h.inputs.formatId).filter((x): x is string => !!x))).slice(0, 4);
      const recent = recentIds.map((id) => formats.find((f) => f.id === id)).filter((f): f is LibraryFormat => !!f);
      out.push({ key: 'recent', title: t.pickFormat.recent, items: recent.map(tile) });
    }
    if (series === ALL || series === 'mine') out.push({ key: 'mine', title: t.pickFormat.mine, items: formats.filter((f) => !f.builtin && match(f)).map(tile) });
    for (const s of FORMAT_SERIES) {
      if (series !== ALL && series !== s.key) continue;
      out.push({ key: s.key, title: s.label, items: formats.filter((f) => f.builtin && f.series === s.key && match(f)).map(tile) });
    }
    return out;
  }, [formats, history, q, series, currentId, unit]);

  const hasMine = formats.some((f) => !f.builtin);
  const filters = [{ key: ALL, label: t.pickFormat.all }, ...(hasMine ? [{ key: 'mine', label: t.pickFormat.mine }] : []), ...FORMAT_SERIES.map((s) => ({ key: s.key, label: s.label.replace('Seria ', '').replace(' (koperty)', '') }))];

  const pick = (id: string) => {
    const f = formats.find((x) => x.id === id);
    if (!f) return;
    applyFormat(f);
    goBack();
  };

  return (
    <Screen
      header={
        <View style={styles.head}>
          <Text variant="headerTitle" style={{ fontSize: 18 }}>
            {t.pickFormat.title}
          </Text>
          <IconButton accessibilityLabel={t.common.close} onPress={() => goBack()} size={36} style={{ backgroundColor: theme.field }}>
            <CloseIcon color={theme.ink} />
          </IconButton>
        </View>
      }>
      <TextField value={q} onChangeText={setQ} placeholder={t.pickFormat.search} icon={<SearchIcon color={theme.muted} />} accessibilityLabel={t.pickFormat.search} />
      <SeriesFilter options={filters} value={series} onChange={setSeries} />
      <SizeGrid sections={sections} onPress={pick} />
      {sections.every((s) => !s.items.length) ? <Text variant="label" color="muted">{t.pickFormat.none}</Text> : null}
      <PillButton kind="dashed" title={t.pickFormat.custom} icon={<PlusIcon color={theme.ink} />} onPress={() => router.replace('/new-format')} style={{ marginTop: spacing.sm }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
