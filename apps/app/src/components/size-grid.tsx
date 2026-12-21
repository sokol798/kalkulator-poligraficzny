/**
 * Siatka kafelków z wymiarami (formaty / arkusze) w kolumnach.
 * Liczba kolumn zależy od szerokości: 2 (wąski telefon), 3 (telefon), 4–5 (tablet, komputer).
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { CheckIcon } from '@/components/icons';
import { FormatThumb, SectionLabel, Text } from '@/components/ui';
import { useWide } from '@/hooks/use-wide';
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
  /** Bogaty kafelek: miniatura nad tytułem (zamiast małego prostokąta w rogu). */
  preview?: ReactNode;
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
              {s.items.map((it) => {
                const label = `${accessibilityPrefix ? `${accessibilityPrefix} ` : ''}${it.title}${it.size ? `, ${it.size}` : ''}${it.extra ? `, ${it.extra.replace('\n', ', ')}` : ''}`;
                const rich = it.preview !== undefined;
                const inverse = !!it.selected && !rich;
                return (
                  <Pressable
                    key={it.id}
                    onPress={() => onPress(it.id)}
                    onLongPress={onLongPress ? () => onLongPress(it.id) : undefined}
                    accessibilityRole="button"
                    accessibilityState={{ selected: !!it.selected }}
                    accessibilityLabel={label}
                    style={({ pressed }) => [
                      styles.tile,
                      rich && styles.rich,
                      {
                        width: tileW,
                        backgroundColor: inverse ? theme.ink : theme.surface,
                        borderColor: it.selected ? theme.ink : theme.border,
                        opacity: pressed ? 0.75 : it.muted ? 0.55 : 1,
                      },
                      rich && it.selected ? { borderWidth: 2, padding: 7 } : null,
                    ]}>
                    {rich ? (
                      <View style={[styles.preview, { backgroundColor: theme.field }]}>
                        {it.preview}
                        {it.selected ? (
                          <View style={[styles.check, { backgroundColor: theme.ink }]}>
                            <CheckIcon color={theme.onInk} />
                          </View>
                        ) : null}
                      </View>
                    ) : null}
                    <View style={styles.tileTop}>
                      <Text variant="item" color={inverse ? 'onInk' : 'ink'} numberOfLines={2} style={{ flex: 1 }}>
                        {it.title}
                      </Text>
                      {rich ? null : <FormatThumb width={it.width} height={it.height} max={22} />}
                    </View>
                    {it.size ? (
                      <Text variant="small" color={inverse ? 'onInk' : 'muted'} numberOfLines={1}>
                        {it.size}
                      </Text>
                    ) : null}
                    {it.extra ? (
                      <Text variant="label" color={inverse ? 'onInk' : 'ink'} numberOfLines={2}>
                        {it.extra}
                      </Text>
                    ) : null}
                    {it.badge ? (
                      <Text variant="small" color={inverse ? 'onInk' : 'muted'} style={{ fontSize: 12 }}>
                        {it.badge}
                      </Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
    </View>
  );
}

/** Poziomy pasek filtrów serii: Wszystkie · A · B · … */
export function SeriesFilter({ options, value, onChange }: { options: { key: string; label: string }[]; value: string; onChange: (key: string) => void }) {
  const theme = useTheme();
  const wide = useWide();
  // Wybrany filtr zawsze widoczny (np. folder otwarty z siatki może być daleko na liście).
  const scroller = useRef<{ scrollTo: (o: { x: number; animated?: boolean }) => void } | null>(null);
  const xs = useRef<Record<string, number>>({});
  useEffect(() => {
    const x = xs.current[value];
    if (x != null) scroller.current?.scrollTo({ x: Math.max(0, x - 24), animated: true });
  }, [value]);
  const pills = options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable
            key={o.key}
            onLayout={(e) => {
              xs.current[o.key] = e.nativeEvent.layout.x;
              if (o.key === value && e.nativeEvent.layout.x > 0) scroller.current?.scrollTo({ x: Math.max(0, e.nativeEvent.layout.x - 24), animated: false });
            }}
            onPress={() => onChange(o.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            aria-pressed={on}
            style={({ pressed }) => [styles.filter, { backgroundColor: on ? theme.ink : theme.surface, borderColor: on ? theme.ink : theme.border, opacity: pressed ? 0.75 : 1 }]}>
            <Text variant="label" color={on ? 'onInk' : 'ink'}>
              {o.label}
            </Text>
          </Pressable>
        );
      });
  // Komputer: kółko myszy nie przewija paska w bok, więc pigułki zawijają się do kolejnych rzędów – widać wszystkie.
  if (wide) return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingVertical: 2 }}>{pills}</View>;
  return (
    <ScrollView ref={scroller as never} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, paddingVertical: 2 }}>
      {pills}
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
  rich: { padding: 8, gap: 1, minHeight: 0 },
  preview: { height: 84, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  check: { position: 'absolute', top: 5, right: 5, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  filter: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 14, minHeight: 36, alignItems: 'center', justifyContent: 'center' },
});
