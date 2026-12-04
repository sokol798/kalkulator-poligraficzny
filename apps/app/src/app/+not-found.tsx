import { Link, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export default function NotFoundScreen() {
  const theme = useTheme();
  return (
    <>
      <Stack.Screen options={{ title: 'Nie znaleziono' }} />
      <View style={[styles.wrap, { backgroundColor: theme.bg }]}>
        <Text variant="screenTitle">Nie ma takiej strony</Text>
        <Text variant="label" color="muted" style={{ textAlign: 'center' }}>
          Link może być nieaktualny albo niepełny.
        </Text>
        <Link href="/" style={[styles.btn, { backgroundColor: theme.ink }]}>
          <Text variant="bodySemibold" color="onInk">
            Otwórz kalkulator
          </Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
  btn: { borderRadius: 999, paddingHorizontal: 24, paddingVertical: 14, marginTop: spacing.sm },
});
