/** Siatka folderów (kategorii) w dwóch kolumnach – ikona + nazwa + liczba formatów. */
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { CategoryIcon } from '@/components/category-icons';
import { ChevronRight } from '@/components/icons';
import { Text } from '@/components/ui';
import type { ProductCategory } from '@/lib/product-formats';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export interface FolderItem {
  key: string;
  label: string;
  count?: number;
  /** Podpis pod nazwą zamiast liczby formatów. */
  sub?: string;
  /** Własna ikona (domyślnie ikona kategorii produktu). */
  icon?: ReactNode;
}

export function CategoryGrid({ folders, onOpen, flat }: { folders: FolderItem[]; onOpen: (key: FolderItem['key']) => void; /** Bez własnego tła i marginesów – do osadzenia w innej karcie. */ flat?: boolean }) {
  const theme = useTheme();
  // Na bardzo wąskich telefonach (np. iPhone SE 1. gen.) jedna kolumna – nazwy nie łamią się w pół słowa.
  // Szerokość znamy dopiero po starcie (gotowy HTML jest budowany bez ekranu).
  const width = useWindowDimensions().width;
  const [narrow, setNarrow] = useState(false);
  useEffect(() => setNarrow(width > 0 && width < 360), [width]);
  return (
    <View style={[styles.box, flat ? { paddingHorizontal: 0, paddingVertical: 0 } : { backgroundColor: theme.surface }]}>
      {folders.map((f) => (
        <Pressable
          key={f.key}
          onPress={() => onOpen(f.key)}
          accessibilityRole="button"
          accessibilityLabel={`${f.label}, ${f.sub ?? (f.count || 'własny wymiar')}`}
          style={({ pressed }) => [styles.item, narrow && { width: '100%' }, { opacity: pressed ? 0.6 : 1 }]}>
          {f.icon ?? <CategoryIcon category={f.key as ProductCategory | 'mine' | 'recent'} color={theme.muted} />}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text variant="bodySemibold" numberOfLines={2}>
              {f.label}
            </Text>
            <Text variant="small" color="muted">
              {f.sub ?? (f.count ? `${f.count}` : 'własny wymiar')}
            </Text>
          </View>
          <ChevronRight color={theme.border} size={12} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md },
  item: { width: '47%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56, paddingVertical: spacing.sm },
});
