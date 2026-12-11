/** Karta „tylko dla zalogowanych” – pokazywana zamiast specyfikacji do druku, bazy drukarni i historii osobie bez konta. */
import { StyleSheet, View } from 'react-native';

import { LockIcon } from '@/components/icons';
import { Card, Label, PillButton, Text } from '@/components/ui';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { openMembersDialog } from './auth-dialog';

const COPY = {
  spec: {
    title: 'Specyfikacja do druku jest dla zalogowanych',
    text: 'Zaloguj się albo załóż bezpłatne konto, żeby przygotować specyfikację pliku do druku: spady, margines bezpieczny, kolory i profil ICC.',
  },
  printers: {
    title: 'Baza drukarni jest dla zalogowanych',
    text: 'Zaloguj się albo załóż bezpłatne konto, żeby przeglądać drukarnie z całej Polski – z telefonem, e-mailem i stroną, z wyszukiwarką i filtrami.',
  },
  history: {
    title: 'Historia jest dla zalogowanych',
    text: 'Zaloguj się albo załóż bezpłatne konto, żeby zapisywać obliczenia i wracać do nich na każdym urządzeniu.',
  },
} as const;

export type MembersFeature = keyof typeof COPY;

export function MembersGate({ feature, note }: { feature: MembersFeature; note?: string }) {
  const theme = useTheme();
  const copy = COPY[feature];
  return (
    <Card style={styles.card}>
      <View style={[styles.icon, { backgroundColor: theme.field }]}>
        <LockIcon color={theme.ink} size={22} />
      </View>
      <Text variant="item" accessibilityRole="header" aria-level={2} style={styles.center}>
        {copy.title}
      </Text>
      <Label style={styles.center}>{copy.text}</Label>
      {note ? <Label style={styles.center}>{note}</Label> : null}
      <PillButton title="Zaloguj się lub załóż konto" onPress={openMembersDialog} style={styles.button} />
      <Label style={[styles.center, { fontSize: 12 }]}>Konto jest bezpłatne. Kalkulatory i przelicznik działają bez logowania.</Label>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, alignItems: 'center', alignSelf: 'center', width: '100%', maxWidth: 520, paddingVertical: spacing.xl },
  icon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  button: { alignSelf: 'stretch' },
});
