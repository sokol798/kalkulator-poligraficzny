/**
 * Siatka kafelków z wymiarami (formaty / arkusze) w kolumnach.
 * Liczba kolumn zależy od szerokości: 2 (wąski telefon), 3 (telefon), 4–5 (tablet, komputer).
 */
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { FormatThumb, SectionLabel, Text } from '@/components/ui';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export interface GridItem {
  id: string;
  title: string;
  /** Wymiar, np. „148 × 210 mm”. */
  size: string;
  width: number;
  height: number;
  /** Dodatkowa linia, np. „9 użytków · 112 ark.”. */
  extra?: string;
  /** Wyróżnienie (aktualnie wybrany / domyślny). */
  selected?: boolean;
  /** Etykieta w rogu, np. „Wybrany”, „Domyślny”. */
  badge?: string;
  muted?: boolean;
}

export interface GridSection {
  key: string;
  title: string;
  items: GridItem[];
}

const GAP = 8;

function columnsFor(width: number): number {
  if (width < 330) return 2;
  if (width < 560) return 3;
  if (width < 760) return 4;
  return 5;
}

export function SizeGrid({ sections, onPress, onLongPress, accessibilityPrefix }: { sections: GridSection[]; onPress: (id: string) => void; onLongPress?: (id: string) => void; accessibilityPrefix?: string }) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const cols = columnsFor(width || 360);
  const tileW = width ? (width - GAP * (cols - 1)) / cols : undefined;

  return (
    <View onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} style={{ gap: spacing.lg }}>
      {sections
        .filter((s) => s.items.length)
        .map((s) => (
          <View key={s.key} style={{ gap: spacing.sm }}>
            <SectionLabel>{`${s.title} · ${s.items.length}`}</SectionLabel>
            <View style={styles.grid}>
              {s.items.map((it) => (
                <Pressable
                  key={it.id}
                  onPress={() => onPress(it.id)}
                  onLongPress={onLongPress ? () => onLongPress(it.id) : undefined}
                  accessibilityRole="button"
                  accessibilityState={{ selected: !!it.selected }}
                  accessibilityLabel={`${accessibilityPrefix ? `${accessibilityPrefix} ` : ''}${it.title}, ${it.size}${it.extra ? `, ${it.extra.replace('\n', ', ')}` : ''}`}
                  style={({ pressed }) => [
                    styles.tile,
                    {
                      width: tileW,
                      backgroundColor: it.selected ? theme.ink : theme.surface,
                      borderColor: it.selected ? theme.ink : theme.border,
                      opacity: pressed ? 0.75 : it.muted ? 0.55 : 1,
                    },
                  ]}>
                  <View style={styles.tileTop}>
                    <Text variant="item" color={it.selected ? 'onInk' : 'ink'} numberOfLines={2} style={{ flex: 1 }}>
                      {it.title}
                    </Text>
                    <FormatThumb width={it.width} height={it.height} max={22} />
                  </View>
                  <Text variant="small" color={it.selected ? 'onInk' : 'muted'} numberOfLines={1}>
                    {it.size}
                  </Text>
                  {it.extra ? (
                    <Text variant="label" color={it.selected ? 'onInk' : 'ink'} numberOfLines={2}>
                      {it.extra}
                    </Text>
                  ) : null}
                  {it.badge ? (
                    <Text variant="small" color={it.selected ? 'onInk' : 'muted'} style={{ fontSize: 10 }}>
                      {it.badge}
                    </Text>
                  ) : null}
                </Pressable>
              ))}
            </View>
          </View>
        ))}
    </View>
  );
}

/** Poziomy pasek filtrów serii: Wszystkie · A · B · … */
export function SeriesFilter({ options, value, onChange }: { options: { key: string; label: string }[]; value: string; onChange: (key: string) => void }) {
  const theme = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, paddingVertical: 2 }}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            style={({ pressed }) => [styles.filter, { backgroundColor: on ? theme.ink : theme.surface, borderColor: on ? theme.ink : theme.border, opacity: pressed ? 0.75 : 1 }]}>
            <Text variant="label" color={on ? 'onInk' : 'ink'}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function GridFooter({ children }: { children: ReactNode }) {
  return <View style={{ marginTop: spacing.sm }}>{children}</View>;
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  tile: { borderWidth: 1, borderRadius: radius.md, padding: 10, gap: 3, minHeight: 84 },
  tileTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  filter: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 14, minHeight: 36, alignItems: 'center', justifyContent: 'center' },
});
