/**
 * Dwie kolumny na szerokim ekranie: dane po lewej, wynik po prawej (przyklejony przy przewijaniu).
 * Na telefonie zawartość obu kolumn idzie jedna pod drugą.
 */
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';

import { useWide } from '@/hooks/use-wide';
import { spacing } from '@/theme/tokens';

export function Columns({ left, right, leftFlex = 1.1, sticky = true }: { left: ReactNode; right: ReactNode; leftFlex?: number; sticky?: boolean }) {
  const wide = useWide();
  if (!wide) {
    return (
      <>
        {left}
        {right}
      </>
    );
  }
  const stick = (sticky && Platform.OS === 'web' ? { position: 'sticky', top: spacing.md } : null) as ViewStyle | null;
  return (
    <View style={styles.row}>
      <View style={[styles.col, { flex: leftFlex }]}>{left}</View>
      <View style={[styles.col, { flex: 1 }, stick]}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.lg },
  col: { minWidth: 0, gap: spacing.md },
});
