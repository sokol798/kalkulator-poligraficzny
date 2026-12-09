/** Górny pasek w stylu czatu: okrągły przycisk menu po lewej, środek, akcja po prawej. */
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { MenuLinesIcon } from '@/components/icons';
import { IconButton } from '@/components/ui';
import { useShell } from '@/features/shell/shell-store';
import { useDockedNav } from '@/hooks/use-wide';
import { layout, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export function MenuButton() {
  const theme = useTheme();
  const open = useShell((s) => s.openDrawer);
  // Na komputerze menu jest stale widoczne po lewej – zostawiamy tylko odstęp (tytuł nadal na środku).
  if (useDockedNav()) return <View style={{ width: layout.control }} />;
  return (
    <IconButton accessibilityLabel="Otwórz menu" onPress={open}>
      <MenuLinesIcon color={theme.ink} />
    </IconButton>
  );
}

export function AppHeader({ center, right }: { center?: ReactNode; right?: ReactNode }) {
  return (
    <View style={styles.bar}>
      <MenuButton />
      <View style={styles.center}>{center}</View>
      {right ?? <View style={{ width: layout.control }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: layout.control },
  center: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center' },
});
