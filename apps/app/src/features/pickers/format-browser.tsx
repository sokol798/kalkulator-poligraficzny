/**
 * Przeglądarka formatów: foldery produktów (2 kolumny, ikony) → kafelki z wymiarami w folderze.
 * Wyszukiwanie przeszukuje wszystkie foldery. W każdym folderze jest „Własny wymiar”.
 */
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CategoryGrid, type FolderItem } from '@/components/category-grid';
import { CategoryIcon } from '@/components/category-icons';
import { PlusIcon, SearchIcon } from '@/components/icons';
import { ProductThumb } from '@/components/product-thumb';
import { SeriesFilter, SizeGrid, type GridItem, type GridSection } from '@/components/size-grid';
import { TextField } from '@/components/text-field';
import { Chip, Label, PillButton, Text } from '@/components/ui';
import { useHistory } from '@/features/history/use-history';
import { useUnit } from '@/hooks/use-unit';
import { t } from '@/i18n/pl';
import type { LibraryFormat } from '@/lib/library-data';
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/lib/product-formats';
import { useAllFormats, useAppStore } from '@/store/app-store';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type FolderKey = ProductCategory | 'mine';
const ALL = 'all';

/** Podział zawartości folderu na czytelne grupy (np. naklejki prostokątne i okrągłe). */
function groupsOf(folder: FolderKey, items: LibraryFormat[]): { key: string; title: string; items: LibraryFormat[] }[] {
  const by = (pairs: [string, (f: LibraryFormat) => boolean][]) => {
    const rest = new Set(items);
    const out = pairs.map(([title, test]) => {
      const list = items.filter((f) => rest.has(f) && test(f));
      list.forEach((f) => rest.delete(f));
      return { key: `${folder}-${title}`, title, items: list };
    });
    if (rest.size) out.push({ key: `${folder}-inne`, title: 'Pozostałe', items: [...rest] });
    return out;
  };
  const square = (f: LibraryFormat) => f.width === f.height;
  switch (folder) {
    case 'labels':
      return by([['Prostokątne', (f) => !f.round], ['Okrągłe', (f) => !!f.round]]);
    case 'tickets':
      return by([['Bilety', (f) => f.name.startsWith('Bilet')], ['Vouchery', () => true]]);
    case 'banners':
      return by([['Roll-upy i X-bannery', (f) => /roll|x-banner/i.test(f.name)], ['Banery', () => true]]);
    case 'calendars':
      return by([['Ścienne dzielone', (f) => /dzieln/i.test(f.name)], ['Biurkowe', (f) => /biurk/i.test(f.name)], ['Plakatowe i arkuszowe', () => true]]);
    case 'leaflets':
    case 'invitations':
    case 'menus':
    case 'books':
      return by([['Standardowe', (f) => !square(f) && !/prostok|album/i.test(f.name)], ['Kwadratowe', square], ['Inne proporcje', () => true]]);
    case 'iso':
      return by([['Seria A', (f) => /^\d?A\d/.test(f.name)], ['Seria B', (f) => /^B\d/.test(f.name)], ['Seria C – koperty', () => true]]);
    case 'posters':
      return by([['Seria A', (f) => /^A\d/.test(f.name)], ['Seria B', (f) => /^B\d/.test(f.name)], ['Ramowe (cm)', () => true]]);
    case 'envelopes':
      return by([['Seria C', (f) => /^C\d/.test(f.name) && !f.name.includes('/')], ['DL i C6/C5', (f) => /DL|\//.test(f.name)], ['Seria B', () => true]]);
    default:
      return [{ key: folder, title: t.formats.formatsIn(items.length), items }];
  }
}

interface Props {
  onPick: (f: LibraryFormat) => void;
  selectedId?: string | null;
  /** Pokaż „Ostatnio używane” i folder „Moje”. */
  withRecentAndMine?: boolean;
  /** Akcja „Własny wymiar” (domyślnie: ekran nowego formatu). */
  onCustom?: (round: boolean) => void;
  surfaceSearch?: boolean;
}

export function FormatBrowser({ onPick, selectedId, withRecentAndMine = true, onCustom, surfaceSearch }: Props) {
  const theme = useTheme();
  const unit = useUnit();
  const formats = useAllFormats();
  const history = useHistory();
  const [q, setQ] = useState('');
  const [folder, setFolder] = useState<FolderKey | null>(null);

  /** Kafelek z rysunkiem produktu; wielkość rysunku względem największego formatu w grupie. */
  const tile = (f: LibraryFormat, longest = Math.max(f.width, f.height)): GridItem => ({
    ...plainTile(f),
    preview: <ProductThumb width={f.width} height={f.height} category={f.category} round={f.round} folded={f.folded} size={Math.round(Math.max(26, 62 * Math.pow(Math.max(f.width, f.height) / Math.max(1, longest), 0.5)))} />,
  });
  const section = (key: string, title: string, list: LibraryFormat[]): GridSection => {
    const longest = Math.max(1, ...list.map((f) => Math.max(f.width, f.height)));
    return { key, title, items: list.map((f) => tile(f, longest)) };
  };
  const plainTile = (f: LibraryFormat): GridItem => {
    const size = f.round ? `Ø ${unit.fmtWithUnit(f.width)}` : unit.fmtSize(f.width, f.height);
    // Nazwa „50 × 30” już mówi o wymiarze – nie powtarzamy go w drugiej linii.
    const digits = (x: string) => x.replace(/[^0-9]+/g, ' ').trim();
    const sameAsName = digits(f.name) !== '' && digits(f.name) === digits(size);
    return {
      id: f.id,
      title: f.name,
      size: sameAsName ? '' : size,
      width: f.width,
      height: f.height,
      // Spad własnych formatów pokazujemy przy kafelku; spad folderu – raz, w opisie folderu.
      extra: f.folded ? `${t.formats.folded} ${unit.fmtSize(f.folded.width, f.folded.height, false)}` : !f.builtin && f.bleed != null ? `${t.library.bleed} ${unit.fmtWithUnit(f.bleed)}` : undefined,
      selected: f.id === selectedId,
    };
  };


  const mine = formats.filter((f) => !f.builtin);
  const query = q.trim().toLowerCase().replace(',', '.');

  const searchSections = useMemo<GridSection[]>(() => {
    if (!query) return [];
    const nq = query.replace(/\s*[x×*]\s*/g, '×').replace(/\s+/g, '');
    const match = (f: LibraryFormat) =>
      f.name.toLowerCase().includes(query) || `${f.width}×${f.height}`.includes(nq) || `${f.width}`.startsWith(query) || `${f.height}`.startsWith(query);
    const out: GridSection[] = [];
    if (withRecentAndMine) out.push(section('mine', t.pickFormat.mine, mine.filter(match)));
    for (const c of PRODUCT_CATEGORIES) out.push(section(c.key, c.label, formats.filter((f) => f.builtin && f.category === c.key && match(f))));
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, formats, selectedId, unit.unit]);

  const recent = useMemo(() => {
    if (!withRecentAndMine) return [];
    const ids = Array.from(new Set(history.map((h) => h.inputs.formatId).filter((x): x is string => !!x))).slice(0, 6);
    return ids.map((id) => formats.find((f) => f.id === id)).filter((f): f is LibraryFormat => !!f);
  }, [history, formats, withRecentAndMine]);

  const folders: FolderItem[] = [
    ...(withRecentAndMine && mine.length ? [{ key: 'mine' as const, label: t.pickFormat.mine, count: mine.length }] : []),
    ...PRODUCT_CATEGORIES.map((c) => ({ key: c.key, label: c.label, count: formats.filter((f) => f.builtin && f.category === c.key).length })),
  ];

  const pickId = (id: string) => {
    const f = formats.find((x) => x.id === id);
    if (f) onPick(f);
  };
  const custom = (round: boolean) => (onCustom ? onCustom(round) : router.push({ pathname: '/new-format', params: round ? { round: '1' } : {} }));

  const search = (
    <TextField
      value={q}
      onChangeText={setQ}
      placeholder={t.pickFormat.search}
      surface={surfaceSearch}
      pill={surfaceSearch}
      icon={<SearchIcon color={theme.muted} />}
      accessibilityLabel={t.pickFormat.search}
    />
  );

  if (query) {
    const any = searchSections.some((s) => s.items.length);
    return (
      <View style={styles.col}>
        {search}
        <SizeGrid sections={searchSections} onPress={pickId} />
        {!any ? <Label>{t.pickFormat.none}</Label> : null}
        <PillButton kind="dashed" title={t.pickFormat.custom} icon={<PlusIcon color={theme.ink} />} onPress={() => custom(false)} />
      </View>
    );
  }

  if (folder) {
    const cat = PRODUCT_CATEGORIES.find((c) => c.key === folder);
    const items = folder === 'mine' ? mine : formats.filter((f) => f.builtin && f.category === folder);
    const filters = [{ key: ALL, label: t.pickFormat.all }, ...folders.map((f) => ({ key: f.key, label: f.label }))];
    return (
      <View style={styles.col}>
        <SeriesFilter options={filters} value={folder} onChange={(k) => setFolder(k === ALL ? null : (k as FolderKey))} />
        <View style={styles.folderHead}>
          <CategoryIcon category={folder} color={theme.ink} size={26} />
          <Text variant="screenTitle" accessibilityRole="header" aria-level={2} style={{ flex: 1 }}>
            {cat?.label ?? t.pickFormat.mine}
          </Text>
          <Chip small label={t.pickFormat.allFolders} onPress={() => setFolder(null)} />
        </View>
        {cat?.hint || cat?.bleed != null ? <Label>{[cat?.bleed != null ? `Spad ${unit.fmtWithUnit(cat.bleed)} z każdej strony.` : '', cat?.hint ?? ''].filter(Boolean).join(' ')}</Label> : null}
        <SizeGrid sections={groupsOf(folder, items).map((g) => section(g.key, g.title, g.items))} onPress={pickId} />
        <PillButton kind="dashed" title={t.pickFormat.custom} icon={<PlusIcon color={theme.ink} />} onPress={() => custom(false)} />
        {folder === 'labels' ? <PillButton kind="dashed" title={t.formats.customDiameter} icon={<PlusIcon color={theme.ink} />} onPress={() => custom(true)} /> : null}
      </View>
    );
  }

  return (
    <View style={styles.col}>
      {search}
      {recent.length ? <SizeGrid sections={[section('recent', t.pickFormat.recent, recent)]} onPress={pickId} /> : null}
      <Label style={{ marginHorizontal: spacing.xs }}>{t.formats.foldersHint}</Label>
      <CategoryGrid folders={folders} onOpen={(k) => setFolder(k as FolderKey)} />
      <PillButton kind="dashed" title={t.pickFormat.custom} icon={<PlusIcon color={theme.ink} />} onPress={() => custom(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  col: { gap: spacing.md },
  folderHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
