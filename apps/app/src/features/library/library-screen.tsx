import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Platform, View } from 'react-native';

import { PlusIcon, TrashIcon } from '@/components/icons';
import { PaperThumb } from '@/components/paper-thumb';
import { SeriesFilter, SizeGrid, type GridItem, type GridSection } from '@/components/size-grid';
import { Chip, Empty, FormatThumb, IconButton, Label, ListItem, PillButton, Screen, SectionLabel, Segmented, StackHeader, Text } from '@/components/ui';
import { FormatBrowser } from '@/features/pickers/format-browser';
import { useUnit } from '@/hooks/use-unit';
import { t } from '@/i18n/pl';
import { CALC_ROUTE } from '@/lib/nav';
import { SHEET_SERIES, type LibraryFormat, type LibrarySheet } from '@/lib/library-data';
import { useAllFormats, useAllSheets, useAppStore } from '@/store/app-store';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Tab = 'formats' | 'sheets';

export function LibraryScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ tab?: string }>();
  // Zakładkę z adresu ustawiamy po pierwszym renderze – statyczny HTML zawsze ma „Formaty” (bez błędu hydratacji).
  const [tab, setTab] = useState<Tab>('formats');
  useEffect(() => {
    if (params.tab === 'sheets') setTab('sheets');
  }, [params.tab]);
  const isSheets = tab === 'sheets';

  return (
    <Screen
      footer
      wide="medium"
      header={
        <StackHeader
          title={t.library.title}
          right={
            <IconButton dark accessibilityLabel={isSheets ? t.library.addSheet : t.library.addFormat} onPress={() => router.push(isSheets ? '/new-sheet' : '/new-format')}>
              <PlusIcon color={theme.onInk} />
            </IconButton>
          }
        />
      }>
      <Segmented<Tab> surface value={tab} onChange={setTab} options={[{ value: 'formats', label: t.library.formats }, { value: 'sheets', label: t.library.sheets }]} />
      {isSheets ? <SheetsList /> : <FormatsList />}
    </Screen>
  );
}

export function confirmDelete(name: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm(`${t.library.delete}: ${name}?`)) onOk();
    return;
  }
  Alert.alert(t.library.delete, name, [{ text: t.newFormat.cancel, style: 'cancel' }, { text: t.library.delete, style: 'destructive', onPress: onOk }]);
}

function FormatsList() {
  const theme = useTheme();
  const unit = useUnit();
  const formats = useAllFormats();
  const settingsBleed = useAppStore((s) => s.settings.bleed);
  const { applyFormat, removeFormat } = useAppStore();
  const mine = formats.filter((f) => !f.builtin);

  const use = (f: LibraryFormat) => {
    applyFormat(f);
    router.navigate(CALC_ROUTE);
  };

  return (
    <>
      <SectionLabel>{t.library.mine}</SectionLabel>
      {mine.length === 0 ? <Empty>{t.library.empty}</Empty> : null}
      {mine.map((f) => (
        <ListItem key={f.id} onPress={() => router.push({ pathname: '/new-format', params: { id: f.id } })}>
          <FormatThumb width={f.width} height={f.height} />
          <View style={{ flex: 1 }}>
            <Text variant="bodySemibold">{f.name}</Text>
            <Label>{`${unit.fmtSize(f.width, f.height, false)} · ${t.library.bleed} ${unit.fmt(f.bleed ?? settingsBleed)}`}</Label>
          </View>
          <IconButton accessibilityLabel={`${t.library.delete} ${f.name}`} onPress={() => confirmDelete(f.name, () => removeFormat(f.id))} size={36}>
            <TrashIcon color={theme.muted} />
          </IconButton>
          <Chip small label={t.library.use} onPress={() => use(f)} />
        </ListItem>
      ))}
      <SectionLabel>{t.library.standard}</SectionLabel>
      <FormatBrowser withRecentAndMine={false} onPick={use} surfaceSearch />
    </>
  );
}

/** Arkusze – te same kafelki z rysunkiem arkusza, grupy i filtry co przy wyborze arkusza w kalkulatorze. */
function SheetsList() {
  const unit = useUnit();
  const sheets = useAllSheets();
  const defaultId = useAppStore((s) => s.settings.defaultSheetId);
  const { setSetting } = useAppStore();
  const hasMine = sheets.some((s) => !s.builtin);
  const [series, setSeries] = useState('all');

  const sections = useMemo<GridSection[]>(() => {
    const longest = Math.max(1, ...sheets.map((s) => Math.max(s.width, s.height)));
    const tile = (sh: LibrarySheet): GridItem => {
      const margins = `marg. ${unit.fmt(sh.marginTop)} / ${unit.fmt(sh.marginSides)}`;
      const named = sh.name.includes('×');
      return {
        id: sh.id,
        title: sh.name,
        size: named ? margins : unit.fmtSize(sh.width, sh.height),
        width: sh.width,
        height: sh.height,
        selected: sh.id === defaultId,
        badge: [sh.id === defaultId ? t.library.default : !sh.builtin ? 'edytuj' : '', named ? '' : margins].filter(Boolean).join(' · '),
        // Ta sama skala co w kalkulatorze: widać, który arkusz jest większy, a małe pozostają czytelne.
        preview: <PaperThumb width={sh.width} height={sh.height} size={Math.round(Math.max(26, 60 * Math.pow(Math.max(sh.width, sh.height) / longest, 0.55)))} />,
      };
    };
    const out: GridSection[] = [];
    if (series === 'all' || series === 'mine') out.push({ key: 'mine', title: t.pickFormat.mine, items: sheets.filter((sh) => !sh.builtin).map(tile) });
    for (const x of SHEET_SERIES) {
      if (series !== 'all' && series !== x.key) continue;
      out.push({ key: x.key, title: x.label, items: sheets.filter((sh) => sh.builtin && sh.series === x.key).map(tile) });
    }
    return out;
  }, [sheets, series, defaultId, unit]);
  const filters = [{ key: 'all', label: t.pickFormat.all }, ...(hasMine ? [{ key: 'mine', label: t.pickFormat.mine }] : []), ...SHEET_SERIES.map((x) => ({ key: x.key, label: x.label.replace('Seria ', '') }))];

  const press = (id: string) => {
    const sh = sheets.find((x) => x.id === id);
    if (sh && !sh.builtin) router.push({ pathname: '/new-sheet', params: { id } });
    else setSetting('defaultSheetId', id);
  };

  return (
    <>
      <Label style={{ marginHorizontal: spacing.xs }}>{hasMine ? `${t.library.sheetHint} Własne arkusze otwierają się do edycji.` : t.library.sheetHint}</Label>
      <SeriesFilter options={filters} value={series} onChange={setSeries} />
      <SizeGrid sections={sections} onPress={press} accessibilityPrefix={t.library.default} />
      {!hasMine ? <PillButton kind="dashed" title={`+ ${t.library.addSheet}`} onPress={() => router.push('/new-sheet')} /> : null}
    </>
  );
}
