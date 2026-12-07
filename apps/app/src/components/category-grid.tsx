/** Siatka folderów (kategorii) w dwóch kolumnach – ikona + nazwa + liczba formatów. */
import { Pressable, StyleSheet, View } from 'react-native';

import { CategoryIcon } from '@/components/category-icons';
import { ChevronRight } from '@/components/icons';
import { Text } from '@/components/ui';
import type { ProductCategory } from '@/lib/product-formats';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export interface FolderItem {
  key: ProductCategory | 'mine' | 'recent';
  label: string;
  count: number;
}

export function CategoryGrid({ folders, onOpen }: { folders: FolderItem[]; onOpen: (key: FolderItem['key']) => void }) {
  const theme = useTheme();
  return (
    <View style={[styles.box, { backgroundColor: theme.surface }]}>
      {folders.map((f) => (
        <Pressable
          key={f.key}
          onPress={() => onOpen(f.key)}
          accessibilityRole="button"
          accessibilityLabel={`${f.label}, ${f.count || 'własny wymiar'}`}
          style={({ pressed }) => [styles.item, { opacity: pressed ? 0.6 : 1 }]}>
          <CategoryIcon category={f.key} color={theme.muted} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text variant="bodySemibold" numberOfLines={2}>
              {f.label}
            </Text>
            <Text variant="small" color="muted">
              {f.count ? `${f.count}` : 'własny wymiar'}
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
