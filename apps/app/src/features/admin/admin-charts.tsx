/**
 * Wykresy panelu administratora: kafelki z liczbami, nowe konta w czasie (cienka linia z kropkami), listy z paskami i mapa świata
 * (kartogram – im ciemniejszy kraj, tym więcej kont). Mapa jest rysowana w przeglądarce z gotowych
 * konturów (public/dane/mapa-swiata.json, Natural Earth 1:110m, odwzorowanie Equal Earth).
 * Kolory: jedna barwa (niebieski) od jasnej do ciemnej; w trybie ciemnym kolejność odwrócona,
 * żeby „mało” zlewało się z tłem, a „dużo” było najjaśniejsze.
 */
import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line as SvgLine, Path } from 'react-native-svg';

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
        <Text variant="small" color="muted" numberOfLines={2}>
          {note}
        </Text>
      ) : null}
    </Card>
  );
}

/* ——— Nowe konta w czasie (cienka linia z kropkami: dni albo tygodnie) ——— */

const shortDate = (t: number) => new Date(t).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
const periodLabel = (start: number, unit: 'day' | 'week') => (unit === 'day' ? shortDate(start) : `${shortDate(start)} – ${shortDate(start + 6 * 86_400_000)}`);

/** Górna granica osi: „ładna” parzysta liczba (4, 6, 10, 20, 40, 60, 100…) – środek osi to zawsze całe konta, nie 2,5. */
export function niceTop(max: number): number {
  if (max <= 4) return 4;
  const pow = 10 ** Math.floor(Math.log10(max));
  for (const m of [1, 2, 4, 6, 10]) if (m * pow >= max && (m * pow) % 2 === 0) return m * pow;
  return 10 * pow;
}

export function TimeLine({ periods, unit }: { periods: Period[]; unit: 'day' | 'week' }) {
  const theme = useTheme();
  const scheme = useAppColorScheme();
  const color = BAR[scheme];
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const H = 150;
  const PAD_T = 10;
  const PAD_B = 6;
  const PAD_X = 8;
  const n = periods.length;
  const max = Math.max(0, ...periods.map((d) => d.users));
  const top = niceTop(max);
  const total = periods.reduce((s, d) => s + d.users, 0);
  const step = n > 1 ? (width - 2 * PAD_X) / (n - 1) : 0;
  const x = (i: number) => PAD_X + i * step;
  const y = (v: number) => PAD_T + (1 - v / top) * (H - PAD_T - PAD_B);
  const line = periods.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d.users).toFixed(1)}`).join(' ');
  const ticks = [top, top / 2, 0];
  const r = step >= 14 ? 4 : 3;
  const shown = hover != null ? periods[hover] : null;
  const what = unit === 'day' ? `ostatnie ${n} dni` : `ostatnie ${n} tygodni`;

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
        <View style={{ width: 22, height: H }}>
          {ticks.map((t) => (
            <Text key={t} variant="small" color="muted" style={{ position: 'absolute', right: 0, top: y(t) - 8, fontVariant: ['tabular-nums'] }}>
              {t}
            </Text>
          ))}
        </View>
        <View
          style={{ flex: 1, height: H }}
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
          role="img"
          aria-label={`Nowe konta, ${what}: razem ${accounts(total)}, najwięcej w jednym okresie: ${max}.`}>
          {width > 0 ? (
            <Svg width={width} height={H}>
              {ticks.map((t) => (
                <SvgLine key={t} x1={0} x2={width} y1={y(t)} y2={y(t)} stroke={theme.border} strokeWidth={1} />
              ))}
              {hover != null ? <SvgLine x1={x(hover)} x2={x(hover)} y1={PAD_T} y2={H - PAD_B} stroke={theme.muted} strokeWidth={1} strokeDasharray="3 3" /> : null}
              <Path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              {periods.map((d, i) => (
                <Circle key={d.key} cx={x(i)} cy={y(d.users)} r={hover === i ? r + 2 : r} fill={color} stroke={theme.surface} strokeWidth={2} />
              ))}
            </Svg>
          ) : null}
          {/* Pola najechania szersze niż kropki – cały pas nad danym dniem. */}
          {width > 0
            ? periods.map((d, i) => (
                <Pressable
                  key={d.key}
                  onHoverIn={() => setHover(i)}
                  onHoverOut={() => setHover((h) => (h === i ? null : h))}
                  onPress={() => setHover((h) => (h === i ? null : i))}
                  accessible={false}
                  style={{ position: 'absolute', top: 0, bottom: 0, left: Math.max(0, x(i) - Math.max(step, 2 * r) / 2), width: Math.max(step, 2 * r) }}
                />
              ))
            : null}
          {shown && hover != null && width > 0 ? (
            <View
              pointerEvents="none"
              style={[
                styles.tip,
                // Obok kropki (po stronie, gdzie jest więcej miejsca), nigdy na niej.
                { backgroundColor: theme.surface, borderColor: theme.border, left: x(hover) > width / 2 ? Math.max(0, x(hover) - 132) : Math.min(width - 120, x(hover) + 12), top: Math.min(Math.max(0, y(shown.users) - 22), H - 44) },
              ]}>
              <Text variant="small" color="muted" numberOfLines={1}>
                {periodLabel(shown.start, unit)}
              </Text>
              <Text variant="label" numberOfLines={1} style={{ fontVariant: ['tabular-nums'] }}>
                {accounts(shown.users)}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
      <View style={[styles.chartHead, { paddingLeft: 30 }]}>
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
  tip: { position: 'absolute', width: 120, borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, boxShadow: '0 4px 14px rgba(0,0,0,0.12)' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  swatch: { width: 14, height: 14, borderRadius: radius.sm / 2 },
});
