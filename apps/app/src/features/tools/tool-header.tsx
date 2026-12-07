/** Nagłówek każdego narzędzia: tytuł ze strzałką (menu narzędzi) + koło zębate. */
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { GearIcon } from '@/components/icons';
import { IconButton, TabHeader } from '@/components/ui';
import { MenuTitle, TOOLS, ToolsMenu, type MenuItem, type ToolKey } from '@/features/calculator/functions-menu';
import { t } from '@/i18n/pl';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export function ToolHeader({ active, extra }: { active: ToolKey; extra?: MenuItem[] }) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const title = TOOLS.find((x) => x.key === active)!.label;
  return (
    <View style={{ gap: spacing.md }}>
      <TabHeader
        title={<MenuTitle title={title} open={open} onToggle={() => setOpen((v) => !v)} />}
        right={
          <IconButton accessibilityLabel={t.settings.title} onPress={() => router.push('/settings')}>
            <GearIcon color={theme.ink} />
          </IconButton>
        }
      />
      {open ? <ToolsMenu active={active} extra={extra} onClose={() => setOpen(false)} /> : null}
    </View>
  );
}
