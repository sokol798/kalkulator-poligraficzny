import { View } from 'react-native';

import { Card, Label, Screen, StackHeader, Text } from '@/components/ui';
import { GuideLinks } from '@/features/guides/guide-screen';
import { t } from '@/i18n/pl';
import { spacing } from '@/theme/tokens';

export function HelpScreen() {
  return (
    <Screen header={<StackHeader title={t.help.title} />}>
      {t.help.sections.map(([title, body]) => (
        <Card key={title} style={{ gap: spacing.xs }}>
          <Text variant="bodySemibold">{title}</Text>
          <Label>{body}</Label>
        </Card>
      ))}
      <Text variant="bodySemibold" accessibilityRole="header" aria-level={2} style={{ marginTop: spacing.sm }}>
        Poradniki
      </Text>
      <GuideLinks />
      <View style={{ height: spacing.lg }} />
    </Screen>
  );
}
