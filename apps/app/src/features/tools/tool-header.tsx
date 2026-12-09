/** Nagłówek każdego narzędzia (styl czatu): menu boczne · nazwa narzędzia · „⋯” (historia, biblioteka, ustawienia, pomoc, kontakt). */
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { ChevronRight, GearIcon, HelpIcon, HistoryIcon, HomeIcon, LibraryIcon, MailIcon, MoreIcon } from '@/components/icons';
import { Card, Hairline, IconButton, Text } from '@/components/ui';
import { SITE } from '@/config/site';
import { TOOLS, type MenuItem, type ToolKey } from '@/features/calculator/functions-menu';
import { t } from '@/i18n/pl';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export function ToolHeader({ active, extra = [] }: { active: ToolKey; extra?: MenuItem[] }) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const title = TOOLS.find((x) => x.key === active)!.label;
  return (
    <View style={{ gap: spacing.md }}>
      <AppHeader
        center={
          <Text variant="headerTitle" accessibilityRole="header" numberOfLines={1} style={styles.title}>
            {title}
          </Text>
        }
        right={
          <IconButton accessibilityLabel={open ? 'Zamknij menu' : 'Więcej opcji'} onPress={() => setOpen((v) => !v)} dark={open}>
            <MoreIcon color={open ? theme.onInk : theme.ink} />
          </IconButton>
        }
      />
      {open ? <MoreMenu extra={extra} onClose={() => setOpen(false)} /> : null}
    </View>
  );
}

/** Otwiera program pocztowy; gdy go nie ma, pokazuje adres do skopiowania. */
export function openContact(): void {
  void Linking.openURL(`mailto:${SITE.contactEmail}`).catch(() => {
    if (Platform.OS === 'web') globalThis.alert?.(`Napisz na: ${SITE.contactEmail}`);
    else Alert.alert('Kontakt', SITE.contactEmail);
  });
}

/** Karta z pozycjami menu (ikona · nazwa · strzałka albo własny element po prawej). */
export function MenuCard({ items }: { items: (MenuItem & { right?: React.ReactNode; accessibilityLabel?: string })[] }) {
  const theme = useTheme();
  return (
    <Card style={{ paddingVertical: 4, gap: 0 }} accessibilityRole="menu">
      {items.map((it, i) => (
        <View key={it.label}>
          <Pressable onPress={it.onPress} accessibilityRole="menuitem" accessibilityLabel={it.accessibilityLabel} style={({ pressed }) => [styles.item, { opacity: pressed ? 0.6 : 1 }]}>
            {it.icon}
            <Text variant="body" style={{ flex: 1 }}>
              {it.label}
            </Text>
            {it.right ?? <ChevronRight color={theme.muted} />}
          </Pressable>
          {i < items.length - 1 ? <Hairline /> : null}
        </View>
      ))}
    </Card>
  );
}

/** Menu „⋯” narzędzi: funkcje bieżącego narzędzia, ekran główny, historia, biblioteka, ustawienia, pomoc i kontakt. */
export function MoreMenu({ onClose, extra = [] }: { onClose: () => void; extra?: MenuItem[] }) {
  const theme = useTheme();
  const go = (fn: () => void) => () => {
    onClose();
    fn();
  };
  return (
    <MenuCard
      items={[
        ...extra.map((e) => ({ ...e, onPress: go(e.onPress) })),
        { label: 'Ekran główny', icon: <HomeIcon color={theme.ink} />, onPress: go(() => router.navigate('/')) },
        { label: t.history.title, icon: <HistoryIcon color={theme.ink} />, onPress: go(() => router.push('/history')) },
        { label: t.library.title, icon: <LibraryIcon color={theme.ink} />, onPress: go(() => router.push('/library')) },
        { label: t.settings.title, icon: <GearIcon color={theme.ink} />, onPress: go(() => router.push('/settings')) },
        { label: t.settings.howWeCount, icon: <HelpIcon color={theme.ink} />, onPress: go(() => router.push('/help')) },
        { label: t.settings.contact, icon: <MailIcon color={theme.ink} />, onPress: go(openContact) },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingVertical: 6 },
  title: { flex: 1, textAlign: 'center', fontSize: 17, lineHeight: 22 },
});
