/**
 * Siatka kafelków z wymiarami (formaty / arkusze) w kolumnach.
 * Liczba kolumn zależy od szerokości: 2 (wąski telefon), 3 (telefon), 4–5 (tablet, komputer).
 */
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { CheckIcon, StarIcon } from '@/components/icons';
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
  /** Bogaty kafelek: miniatura nad tytułem (zamiast małego prostokąta w rogu). */
  preview?: ReactNode;
  /** Wyróżniona liczba z podpisem, np. „26” + „użytków” (zastępuje `extra` na ekranie; `extra` zostaje dla czytników). */
  stat?: { value: string; label: string };
  /** Wiersz pod liczbą, np. „8 ark.”. */
  detail?: string;
  /** Pasek 0–1 z podpisem, np. wykorzystanie arkusza. */
  meter?: { value: number; label: string; accessibilityLabel: string };
  /** Wyróżnik: gwiazdka na miniaturze i podpis pod paskiem, np. „Najmniej papieru” + „Offset”. */
  highlight?: { label: string; sub?: string; accessibilityLabel: string };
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
                const label = `${accessibilityPrefix ? `${accessibilityPrefix} ` : ''}${it.title}, ${it.size}${it.extra ? `, ${it.extra.replace('\n', ', ')}` : ''}${it.meter ? `, ${it.meter.accessibilityLabel}` : ''}${it.highlight ? `, ${it.highlight.accessibilityLabel}` : ''}`;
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
                        {it.highlight ? (
                          <View style={[styles.check, styles.star, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                            <StarIcon size={11} color={theme.ink} filled />
                          </View>
                        ) : null}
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
                    <Text variant="small" color={inverse ? 'onInk' : 'muted'} numberOfLines={1}>
                      {it.size}
                    </Text>
                    {it.stat ? (
                      <View style={styles.stat}>
                        <Text variant="listNumber" style={styles.statValue}>
                          {it.stat.value}
                        </Text>
                        <Text variant="small" color="muted" numberOfLines={1} style={{ flexShrink: 1 }}>
                          {it.stat.label}
                        </Text>
                      </View>
                    ) : it.extra ? (
                      <Text variant="label" color={inverse ? 'onInk' : 'ink'} numberOfLines={2}>
                        {it.extra}
                      </Text>
                    ) : null}
                    {it.detail || it.meter ? (
                      <View style={styles.detail}>
                        <Text variant="label" numberOfLines={1} style={{ flexShrink: 1 }}>
                          {it.detail}
                        </Text>
                        {it.meter ? (
                          <Text variant="small" color="muted">
                            {it.meter.label}
                          </Text>
                        ) : null}
                      </View>
                    ) : null}
                    {it.meter ? (
                      <View style={[styles.meter, { backgroundColor: theme.field }]}>
                        <View style={{ width: `${Math.round(Math.max(0, Math.min(1, it.meter.value)) * 100)}%`, backgroundColor: theme.ink, borderRadius: 2 }} />
                      </View>
                    ) : null}
                    {it.highlight ? (
                      <View style={styles.highlight}>
                        <Text variant="small" numberOfLines={2} style={styles.highlightText}>
                          {it.highlight.label}
                        </Text>
                        {it.highlight.sub ? (
                          <Text variant="small" color="muted" numberOfLines={1} style={{ fontSize: 11, lineHeight: 14 }}>
                            {it.highlight.sub}
                          </Text>
                        ) : null}
                      </View>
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
  rich: { padding: 8, gap: 2 },
  preview: { height: 78, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  check: { position: 'absolute', top: 5, right: 5, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  stat: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 2 },
  statValue: { fontSize: 22, lineHeight: 26 },
  detail: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 4 },
  meter: { height: 4, borderRadius: 2, flexDirection: 'row', overflow: 'hidden', marginTop: 2 },
  star: { right: undefined, left: 5, borderWidth: 1 },
  highlight: { marginTop: 5 },
  highlightText: { fontSize: 11, lineHeight: 14, fontWeight: '600' },
  filter: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 14, minHeight: 36, alignItems: 'center', justifyContent: 'center' },
});
