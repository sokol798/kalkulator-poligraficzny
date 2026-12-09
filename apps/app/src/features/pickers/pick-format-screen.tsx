import { StyleSheet, View } from 'react-native';

import { CloseIcon } from '@/components/icons';
import { IconButton, Screen, Text } from '@/components/ui';
import { FormatBrowser } from '@/features/pickers/format-browser';
import { t } from '@/i18n/pl';
import { goBack } from '@/lib/nav';
import { useAppStore } from '@/store/app-store';
import { router } from 'expo-router';
import { useTheme } from '@/theme/use-theme';

export function PickFormatScreen() {
  const theme = useTheme();
  const currentId = useAppStore((s) => s.inputs.formatId);
  const applyFormat = useAppStore((s) => s.applyFormat);

  return (
    <Screen
      wide="medium"
      header={
        <View style={styles.head}>
          <Text variant="headerTitle" accessibilityRole="header" aria-level={1} style={{ fontSize: 18 }}>
            {t.pickFormat.title}
          </Text>
          <IconButton accessibilityLabel={t.common.close} onPress={() => goBack()} size={36} style={{ backgroundColor: theme.field }}>
            <CloseIcon color={theme.ink} />
          </IconButton>
        </View>
      }>
      <FormatBrowser
        selectedId={currentId}
        onPick={(f) => {
          applyFormat(f);
          goBack();
        }}
        onCustom={(round) => router.replace({ pathname: '/new-format', params: round ? { round: '1' } : {} })}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
