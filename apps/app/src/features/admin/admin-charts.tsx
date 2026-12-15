/**
 * Wykresy panelu administratora: kafelki z liczbami, nowe konta w czasie (słupki), listy z paskami i mapa świata
 * (kartogram – im ciemniejszy kraj, tym więcej kont). Mapa jest rysowana w przeglądarce z gotowych
 * konturów (public/dane/mapa-swiata.json, Natural Earth 1:110m, odwzorowanie Equal Earth).
 * Kolory: jedna barwa (niebieski) od jasnej do ciemnej; w trybie ciemnym kolejność odwrócona,
 * żeby „mało” zlewało się z tłem, a „dużo” było najjaśniejsze.
 */
import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { Card, Text } from '@/components/ui';
import { radius, spacing } from '@/theme/tokens';
import { useAppColorScheme, useTheme } from '@/theme/use-theme';

import { accounts, countryName, flag } from './admin-api';
import type { Period } from './admin-stats';

/* ——— Kolory (sekwencyjna skala niebieska; kroki 250–700 / 650–200) ——— */

const SEQ = {
  light: ['#84b9f3', '#519ced', '#257de0', '#1b64be', '#0e3d7e'],
  dark: ['#0f4a96', '#1b64be', '#257de0', '#519ced', '#b6d5f8'],
} as const;
const BAR = { light: '#257de0', dark: '#338ced' } as const;
/** Progi klas mapy: 1, 2–4, 5–9, 10–49, 50+. */
const BINS = [1, 2, 5, 10, 50] as const;
const BIN_LABELS = ['1', '2–4', '5–9', '10–49', '50+'];

const binOf = (n: number) => {
  let b = -1;
  BINS.forEach((min, i) => {
    if (n >= min) b = i;
  });
  return b;
};

/* ——— Kafelek z liczbą ——— */

export function StatTile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <Card style={styles.tile}>
      <Text variant="label" color="muted" numberOfLines={1}>
        {label}
      </Text>
      <Text variant="listNumber" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      {note ? (
        <Text variant="small" color="muted" numberOfLines={1}>
          {note}
        </Text>
      ) : null}
    </Card>
  );
}

/* ——— Nowe konta w czasie (słupki: dni albo tygodnie) ——— */

const shortDate = (t: number) => new Date(t).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
const periodLabel = (start: number, unit: 'day' | 'week') => (unit === 'day' ? shortDate(start) : `${shortDate(start)} – ${shortDate(start + 6 * 86_400_000)}`);

export function TimeBars({ periods, unit }: { periods: Period[]; unit: 'day' | 'week' }) {
  const theme = useTheme();
  const scheme = useAppColorScheme();
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...periods.map((d) => d.users));
  const total = periods.reduce((s, d) => s + d.users, 0);
  const shown = hover != null ? periods[hover] : null;
  const HEIGHT = 120;
  const what = unit === 'day' ? `ostatnie ${periods.length} dni` : `ostatnie ${periods.length} tygodni`;

  return (
    <View style={{ gap: spacing.md }}>
      <View style={styles.chartHead}>
        <Text variant="label" color="muted">
          {what}
        </Text>
        <Text variant="label" aria-live="polite" style={{ fontVariant: ['tabular-nums'] }}>
          {shown ? `${periodLabel(shown.start, unit)}: ${accounts(shown.users)}` : `razem ${accounts(total)}`}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <View style={{ height: HEIGHT, justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <Text variant="small" color="muted">
            {max}
          </Text>
          <Text variant="small" color="muted">
            0
          </Text>
        </View>
        <View style={[styles.plot, { height: HEIGHT, borderBottomColor: theme.border }]} role="img" aria-label={`Nowe konta, ${what}: razem ${accounts(total)}, najwięcej w jednym okresie: ${max}.`}>
          <View style={[styles.gridLine, { top: 0, backgroundColor: theme.border }]} />
          <View style={[styles.gridLine, { top: HEIGHT / 2, backgroundColor: theme.border }]} />
          {periods.map((d, i) => (
            <Pressable
              key={d.key}
              onHoverIn={() => setHover(i)}
              onHoverOut={() => setHover((h) => (h === i ? null : h))}
              onPress={() => setHover((h) => (h === i ? null : i))}
              accessible={false}
              style={styles.barSlot}>
              <View
                style={{
                  height: d.users ? Math.max(3, (d.users / max) * HEIGHT) : 0,
                  backgroundColor: BAR[scheme],
                  borderTopLeftRadius: 4,
                  borderTopRightRadius: 4,
                  opacity: hover == null || hover === i ? 1 : 0.45,
                }}
              />
            </Pressable>
          ))}
        </View>
      </View>
      <View style={[styles.chartHead, { paddingLeft: 24 }]}>
        <Text variant="small" color="muted">
          {periods[0] ? periodLabel(periods[0].start, unit) : ''}
        </Text>
        <Text variant="small" color="muted">
          {unit === 'day' ? 'dziś' : 'ten tydzień'}
        </Text>
      </View>
    </View>
  );
}

/* ——— Lista z paskami (część całości: aktywność, kraje) ——— */

export interface MeterRow {
  key: string;
  label: string;
  value: number;
  /** Druga linia pod nazwą, np. wyjaśnienie. */
  hint?: string;
  /** Tekst po prawej (domyślnie: liczba i udział). */
  right?: string;
  onPress?: () => void;
}

export function MeterList({ rows, total, label }: { rows: MeterRow[]; total: number; label: string }) {
  const theme = useTheme();
  const scheme = useAppColorScheme();
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <View style={{ gap: spacing.md }} accessibilityLabel={label}>
      {rows.map((r) => {
        const body = (
          <View style={{ gap: 6 }}>
            <View style={styles.meterHead}>
              <Text variant="body" numberOfLines={1} style={{ flex: 1 }}>
                {r.label}
              </Text>
              <Text variant="bodySemibold" style={{ fontVariant: ['tabular-nums'] }}>
                {r.right ?? `${r.value.toLocaleString('pl-PL')} · ${total ? Math.round((r.value / total) * 100) : 0}%`}
              </Text>
            </View>
            <View style={[styles.track, { backgroundColor: theme.field }]}>
              {r.value ? <View style={{ width: `${Math.max(2, (r.value / max) * 100)}%`, height: '100%', borderRadius: 4, backgroundColor: BAR[scheme] }} /> : null}
            </View>
            {r.hint ? (
              <Text variant="small" color="muted">
                {r.hint}
              </Text>
            ) : null}
          </View>
        );
        return r.onPress ? (
          <Pressable key={r.key} onPress={r.onPress} accessibilityRole="button" accessibilityHint="Pokaż te konta" style={({ pressed }) => pressed && { opacity: 0.7 }}>
            {body}
          </Pressable>
        ) : (
          <View key={r.key}>{body}</View>
        );
      })}
    </View>
  );
}

/* ——— Mapa świata ——— */

interface MapData {
  width: number;
  height: number;
  countries: Array<{ cc: string; d: string }>;
}

let mapCache: Promise<MapData> | null = null;
function loadMap(): Promise<MapData> {
  const base = (process.env.EXPO_BASE_URL ?? '').replace(/\/$/, '');
  mapCache ??= fetch(`${base}/dane/mapa-swiata.json`)
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<MapData>;
    })
    .catch((err: unknown) => {
      mapCache = null;
      throw err;
    });
  return mapCache;
}

export function WorldMap({ countries, onSelect }: { countries: Array<{ country: string; users: number }>; onSelect?: (cc: string) => void }) {
  const theme = useTheme();
  const scheme = useAppColorScheme();
  const [map, setMap] = useState<MapData | null>(null);
  const [failed, setFailed] = useState(false);
  const [hover, setHover] = useState<{ cc: string; x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const counts = useMemo(() => new Map(countries.filter((c) => c.country).map((c) => [c.country, c.users])), [countries]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let alive = true;
    loadMap()
      .then((m) => alive && setMap(m))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  if (Platform.OS !== 'web') return null;
  const ramp = SEQ[scheme];
  const fill = (cc: string) => {
    const b = binOf(counts.get(cc) ?? 0);
    return b < 0 ? theme.field : ramp[b];
  };
  const move = (cc: string) => (e: ReactMouseEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (r) setHover({ cc, x: e.clientX - r.left, y: e.clientY - r.top });
  };
  const width = box.current?.clientWidth ?? 600;
  const hovered = hover ? { name: countryName(hover.cc), n: counts.get(hover.cc) ?? 0 } : null;

  return (
    <View style={{ gap: spacing.md }}>
      {failed ? (
        <Text variant="label" color="muted">
          Nie udało się wczytać mapy. Liczby krajów są w tabeli poniżej.
        </Text>
      ) : (
        <div ref={box} style={{ position: 'relative', width: '100%' }} onMouseLeave={() => setHover(null)}>
          <svg
            viewBox={map ? `0 0 ${map.width} ${map.height}` : '0 0 960 470'}
            style={{ width: '100%', height: 'auto', display: 'block' }}
            role="img"
            aria-label={`Mapa świata: konta w ${counts.size} ${counts.size === 1 ? 'kraju' : 'krajach'}. Szczegóły w tabeli pod mapą.`}>
            {map?.countries.map((c) => (
              <path
                key={c.cc}
                d={c.d}
                fill={fill(c.cc)}
                stroke={hover?.cc === c.cc ? theme.ink : theme.surface}
                strokeWidth={hover?.cc === c.cc ? 1.4 : 0.6}
                strokeLinejoin="round"
                onMouseMove={move(c.cc)}
                onClick={(e) => {
                  move(c.cc)(e);
                  if (onSelect && counts.get(c.cc)) onSelect(c.cc);
                }}
                style={{ cursor: onSelect && counts.get(c.cc) ? 'pointer' : 'default' }}
              />
            ))}
            {/* Kraj pod kursorem rysujemy jeszcze raz na wierzchu, żeby obramowanie nie chowało się pod sąsiadami. */}
            {hover && map
              ? map.countries
                  .filter((c) => c.cc === hover.cc)
                  .map((c) => <path key="hover" d={c.d} fill="none" stroke={theme.ink} strokeWidth={1.4} strokeLinejoin="round" pointerEvents="none" />)
              : null}
          </svg>
          {hover && hovered ? (
            <div
              role="status"
              style={{
                position: 'absolute',
                left: Math.min(Math.max(hover.x + 12, 0), width - 240),
                top: Math.max(hover.y - 52, 0),
                pointerEvents: 'none',
                background: theme.surface,
                color: theme.ink,
                border: `1px solid ${theme.border}`,
                borderRadius: 10,
                padding: '6px 10px',
                boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
                whiteSpace: 'nowrap',
                font: '500 13px/18px Inter, system-ui, sans-serif',
              }}>
              <div style={{ fontWeight: 600 }}>{`${flag(hover.cc)} ${hovered.name}`}</div>
              <div style={{ color: theme.muted }}>{hovered.n ? `${accounts(hovered.n)}${onSelect ? ' – kliknij, aby zobaczyć' : ''}` : 'brak kont'}</div>
            </div>
          ) : null}
        </div>
      )}
      <View style={styles.legend} accessibilityLabel="Legenda: liczba kont w kraju">
        <Text variant="small" color="muted">
          Liczba kont:
        </Text>
        <LegendItem color={theme.field} label="0" border={theme.border} />
        {BIN_LABELS.map((label, i) => (
          <LegendItem key={label} color={ramp[i]!} label={label} />
        ))}
      </View>
    </View>
  );
}

function LegendItem({ color, label, border }: { color: string; label: string; border?: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.swatch, { backgroundColor: color }, border ? { borderWidth: 1, borderColor: border } : null]} />
      <Text variant="small" color="muted">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flexGrow: 1, gap: 2, paddingVertical: spacing.md },
  meterHead: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.md },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  chartHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: spacing.md, flexWrap: 'wrap' },
  plot: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: 2, borderBottomWidth: 1, position: 'relative' },
  gridLine: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth },
  barSlot: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  swatch: { width: 14, height: 14, borderRadius: radius.sm / 2 },
});
