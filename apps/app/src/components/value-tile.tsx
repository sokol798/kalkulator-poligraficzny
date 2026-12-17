/** Kafelek z wartością (etykieta, wartość, jedna linia opisu) – wszystkie mają tę samą wysokość; dotknięcie otwiera edycję. */
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ChevronRight } from '@/components/icons';
import { Label, Text } from '@/components/ui';
import { t } from '@/i18n/pl';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

interface Props {
  label: string;
  value: string;
  unit?: string;
  muted?: boolean;
  /** Dodatkowy opis pod wartością (zamiast podpowiedzi „dotknij”). */
  sub?: string;
  onPress: () => void;
  accessibilityLabel: string;
}

export function ValueTile({ label, value, unit, muted, sub, onPress, accessibilityLabel }: Props) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  return (
    <Pressable
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityHint={accessibilityLabel}
      accessibilityValue={{ text: `${value}${unit ? ` ${unit}` : ''}` }}
      style={({ pressed }) => [styles.tile, { backgroundColor: theme.surface, opacity: pressed ? 0.75 : 1 }]}>
      <View style={styles.top}>
        <Label>{label}</Label>
        <ChevronRight color={theme.muted} size={12} />
      </View>
      <View style={styles.valueRow}>
        <Text variant="heroSmall" color={muted ? 'muted' : 'ink'} numberOfLines={1} style={{ flexShrink: 1, ...fitFont(value, unit, width) }}>
          {value}
        </Text>
        {unit ? (
          <Text variant="label" color="muted">
            {unit}
          </Text>
        ) : null}
      </View>
      <Label style={{ fontSize: 12 }} numberOfLines={1}>
        {sub ?? t.calc.tapToEdit}
      </Label>
    </Pressable>
  );
}

/**
 * Pełna liczba zawsze widoczna: czcionka dopasowana do szerokości kafelka i długości wartości (z jednostką),
 * zamiast ucinania „50…”. Do pomiaru (pierwszy render) – ostrożne rozmiary wg liczby znaków.
 */
function fitFont(value: string, unit: string | undefined, tileWidth: number): { fontSize: number; lineHeight: number; letterSpacing: number } {
  const n = Math.max(1, value.length);
  const unitW = unit ? unit.length * 7.4 + 6 : 0;
  const avail = tileWidth > 0 ? tileWidth - 2 * spacing.lg - unitW - 2 : 140 - unitW;
  // Średnia szerokość znaku Inter 600 z ciasnym odstępem ≈ 0,6 wysokości czcionki.
  const size = Math.round(Math.max(18, Math.min(MAX_FONT, avail / (n * 0.6))));
  return { fontSize: size, lineHeight: Math.round(size * 1.1), letterSpacing: -size * 0.04 };
}

/** Największa czcionka wartości – ta sama we wszystkich kafelkach, żeby pasowały do siebie. */
const MAX_FONT = 32;

const styles = StyleSheet.create({
  tile: { flex: 1, minWidth: 0, height: 116, gap: spacing.sm, borderRadius: radius.lg, padding: spacing.lg, justifyContent: 'space-between' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs },
});
