/**
 * Przeglądarka formatów: foldery produktów (2 kolumny, ikony) → kafelki z wymiarami w folderze.
 * Wyszukiwanie przeszukuje wszystkie foldery. W każdym folderze jest „Własny wymiar”.
 */
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CategoryGrid, type FolderItem } from '@/components/category-grid';
import { CategoryIcon } from '@/components/category-icons';
import { BackIcon, PlusIcon, SearchIcon } from '@/components/icons';
import { SizeGrid, type GridItem, type GridSection } from '@/components/size-grid';
import { TextField } from '@/components/text-field';
import { Label, PillButton, Text } from '@/components/ui';
import { useUnit } from '@/hooks/use-unit';
import { t } from '@/i18n/pl';
import type { LibraryFormat } from '@/lib/library-data';
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/lib/product-formats';
import { useAllFormats, useAppStore } from '@/store/app-store';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type FolderKey = ProductCategory | 'mine';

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
  const history = useAppStore((s) => s.history);
  const [q, setQ] = useState('');
  const [folder, setFolder] = useState<FolderKey | null>(null);

  const tile = (f: LibraryFormat): GridItem => ({
    id: f.id,
    title: f.name,
    size: f.round ? `Ø ${unit.fmtWithUnit(f.width)}` : unit.fmtSize(f.width, f.height),
    width: f.width,
    height: f.height,
    extra: f.folded ? `${t.formats.folded} ${unit.fmtSize(f.folded.width, f.folded.height, false)}` : f.bleed != null ? `${t.library.bleed} ${unit.fmtWithUnit(f.bleed)}` : undefined,
    selected: f.id === selectedId,
  });

  const mine = formats.filter((f) => !f.builtin);
  const query = q.trim().toLowerCase().replace(',', '.');

  const searchSections = useMemo<GridSection[]>(() => {
    if (!query) return [];
    const nq = query.replace(/\s*[x×*]\s*/g, '×').replace(/\s+/g, '');
    const match = (f: LibraryFormat) =>
      f.name.toLowerCase().includes(query) || `${f.width}×${f.height}`.includes(nq) || `${f.width}`.startsWith(query) || `${f.height}`.startsWith(query);
    const out: GridSection[] = [];
    if (withRecentAndMine) out.push({ key: 'mine', title: t.pickFormat.mine, items: mine.filter(match).map(tile) });
    for (const c of PRODUCT_CATEGORIES) out.push({ key: c.key, title: c.label, items: formats.filter((f) => f.builtin && f.category === c.key && match(f)).map(tile) });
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
    return (
      <View style={styles.col}>
        <Pressable onPress={() => setFolder(null)} accessibilityRole="button" style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}>
          <BackIcon color={theme.ink} size={14} />
          <Text variant="label">{t.formats.allFolders}</Text>
        </Pressable>
        <View style={styles.folderHead}>
          <CategoryIcon category={folder} color={theme.ink} size={26} />
          <Text variant="screenTitle" accessibilityRole="header" aria-level={2} style={{ flex: 1 }}>
            {cat?.label ?? t.pickFormat.mine}
          </Text>
        </View>
        {cat?.hint ? <Label>{cat.hint}</Label> : null}
        <SizeGrid sections={[{ key: folder, title: t.formats.formatsIn(items.length), items: items.map(tile) }]} onPress={pickId} />
        <PillButton kind="dashed" title={t.pickFormat.custom} icon={<PlusIcon color={theme.ink} />} onPress={() => custom(false)} />
        {folder === 'labels' ? <PillButton kind="dashed" title={t.formats.customDiameter} icon={<PlusIcon color={theme.ink} />} onPress={() => custom(true)} /> : null}
      </View>
    );
  }

  return (
    <View style={styles.col}>
      {search}
      {recent.length ? <SizeGrid sections={[{ key: 'recent', title: t.pickFormat.recent, items: recent.map(tile) }]} onPress={pickId} /> : null}
      <Label style={{ marginHorizontal: spacing.xs }}>{t.formats.foldersHint}</Label>
      <CategoryGrid folders={folders} onOpen={(k) => setFolder(k as FolderKey)} />
      <PillButton kind="dashed" title={t.pickFormat.custom} icon={<PlusIcon color={theme.ink} />} onPress={() => custom(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  col: { gap: spacing.md },
  back: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, alignSelf: 'flex-start', minHeight: 36 },
  folderHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
