/** Kwadratowy kafelek z wartością; dotknięcie otwiera edycję. */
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
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ text: `${value}${unit ? ` ${unit}` : ''}` }}
      style={({ pressed }) => [styles.tile, { backgroundColor: theme.surface, opacity: pressed ? 0.75 : 1 }]}>
      <View style={styles.top}>
        <Label>{label}</Label>
        <ChevronRight color={theme.muted} size={12} />
      </View>
      <View style={styles.valueRow}>
        <Text variant="heroSmall" color={muted ? 'muted' : 'ink'} numberOfLines={1} style={{ flexShrink: 1, ...fitFont(value) }}>
          {value}
        </Text>
        {unit ? (
          <Text variant="label" color="muted">
            {unit}
          </Text>
        ) : null}
      </View>
      <Label style={{ fontSize: 11 }} numberOfLines={1}>
        {sub ?? t.calc.tapToEdit}
      </Label>
    </Pressable>
  );
}

/** Pełna liczba zawsze widoczna: im dłuższa wartość, tym mniejsza czcionka (zamiast ucinania „35…”). */
function fitFont(value: string): { fontSize: number; lineHeight: number; letterSpacing: number } {
  const n = value.length;
  if (n <= 4) return { fontSize: 48, lineHeight: 52, letterSpacing: -1.9 };
  if (n <= 5) return { fontSize: 40, lineHeight: 46, letterSpacing: -1.5 };
  if (n <= 6) return { fontSize: 34, lineHeight: 40, letterSpacing: -1.2 };
  return { fontSize: 28, lineHeight: 34, letterSpacing: -0.8 };
}

const styles = StyleSheet.create({
  tile: { flex: 1, minWidth: 0, aspectRatio: 1.15, borderRadius: radius.lg, padding: spacing.lg, justifyContent: 'space-between' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.xs },
  valueRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs },
});
