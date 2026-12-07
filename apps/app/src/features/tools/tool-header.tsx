/** Nagłówek narzędzia: tytuł + koło zębate; pod spodem przełącznik narzędzi. */
import { router } from 'expo-router';
import { View } from 'react-native';

import { GearIcon } from '@/components/icons';
import { IconButton, TabHeader } from '@/components/ui';
import { ToolSwitcher, type ToolKey } from '@/features/tools/tool-switcher';
import { t } from '@/i18n/pl';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export function ToolHeader({ title, active }: { title: React.ReactNode; active: ToolKey }) {
  const theme = useTheme();
  return (
    <View style={{ gap: spacing.md }}>
      <TabHeader
        title={title}
        right={
          <IconButton accessibilityLabel={t.settings.title} onPress={() => router.push('/settings')}>
            <GearIcon color={theme.ink} />
          </IconButton>
        }
      />
      <ToolSwitcher active={active} />
    </View>
  );
}
