/** Nagłówek każdego narzędzia (styl czatu): menu boczne · nazwa narzędzia · „⋯” (rozwijane menu: historia, biblioteka, ustawienia, pomoc, kontakt). */
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Linking, Platform, Pressable, StyleSheet, useWindowDimensions, View, type PressableInstance, type ViewInstance } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { GearIcon, HelpIcon, HistoryIcon, LibraryIcon, MailIcon, MoreIcon } from '@/components/icons';
import { Layer } from '@/components/layer';
import { Hairline, IconButton, Text } from '@/components/ui';
import { SITE } from '@/config/site';
import { TOOLS, type MenuItem, type ToolKey } from '@/features/calculator/functions-menu';
import { t } from '@/i18n/pl';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export function ToolHeader({ active, extra = [] }: { active: ToolKey; extra?: MenuItem[] }) {
  const theme = useTheme();
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const btn = useRef<ViewInstance>(null);
  const title = TOOLS.find((x) => x.key === active)!.label;
  const open = () => btn.current?.measureInWindow((x, y, w, h) => setAnchor({ top: y + h + 8, right: x + w }));
  return (
    <AppHeader
      center={
        <Text variant="headerTitle" accessibilityRole="header" aria-level={1} numberOfLines={1} style={styles.title}>
          {title}
        </Text>
      }
      right={
        <View ref={btn} collapsable={false}>
          <IconButton accessibilityLabel="Więcej opcji" aria-expanded={anchor != null} aria-haspopup="menu" onPress={open}>
            <MoreIcon color={theme.ink} />
          </IconButton>
          <MoreMenu anchor={anchor} extra={extra} onClose={() => setAnchor(null)} />
        </View>
      }
    />
  );
}

type Anchor = { top: number; right: number };

/** Fokus na pierwszą pozycję po otwarciu menu (klawiatura, czytniki ekranu). */
const focusOnMount = (node: PressableInstance | null) => node?.focus?.();

/** Otwiera program pocztowy; gdy go nie ma, pokazuje adres do skopiowania. */
export function openContact(): void {
  void Linking.openURL(`mailto:${SITE.contactEmail}`).catch(() => {
    if (Platform.OS === 'web') globalThis.alert?.(`Napisz na: ${SITE.contactEmail}`);
    else Alert.alert('Kontakt', SITE.contactEmail);
  });
}

/** Menu „⋯” narzędzi (rozwijane jak w aplikacjach czatu): funkcje narzędzia, historia, biblioteka, ustawienia, pomoc i kontakt. */
function MoreMenu({ anchor, onClose, extra }: { anchor: Anchor | null; onClose: () => void; extra: MenuItem[] }) {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const go = (fn: () => void) => () => {
    onClose();
    fn();
  };
  const groups: MenuItem[][] = [
    extra,
    [
      { label: t.history.title, icon: <HistoryIcon size={20} color={theme.ink} />, onPress: () => router.push('/history') },
      { label: t.library.title, icon: <LibraryIcon size={20} color={theme.ink} />, onPress: () => router.push('/library') },
      { label: t.settings.title, icon: <GearIcon size={20} color={theme.ink} />, onPress: () => router.push('/settings') },
    ],
    [
      { label: 'Jak liczymy', icon: <HelpIcon size={20} color={theme.ink} />, onPress: () => router.push('/help') },
      { label: 'Kontakt i zgłoszenia', icon: <MailIcon size={20} color={theme.ink} />, onPress: openContact },
    ],
  ].filter((g) => g.length > 0);
  return (
    <Layer visible={anchor != null} onClose={onClose} label="Więcej opcji">
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Zamknij menu" accessibilityRole="button" />
      {anchor ? (
        <View
          accessibilityRole="menu"
          aria-label="Więcej opcji"
          style={[styles.pop, { top: anchor.top, right: Math.max(spacing.md, width - anchor.right), backgroundColor: theme.surface, borderColor: theme.border }]}>
          {groups.map((g, gi) => (
            <View key={gi}>
              {gi > 0 ? <View style={styles.sep}><Hairline /></View> : null}
              {g.map((it, i) => (
                <Pressable
                  key={it.label}
                  ref={gi === 0 && i === 0 ? focusOnMount : undefined}
                  onPress={go(it.onPress)}
                  accessibilityRole="menuitem"
                  style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.item, (pressed || hovered) && { backgroundColor: theme.field }]}>
                  <View style={styles.icon}>{it.icon}</View>
                  <Text variant="body" numberOfLines={1} style={styles.label}>
                    {it.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          ))}
        </View>
      ) : null}
    </Layer>
  );
}

const styles = StyleSheet.create({
  title: { flex: 1, textAlign: 'center', fontSize: 17, lineHeight: 22 },
  pop: { position: 'absolute', width: 244, borderWidth: 1, borderRadius: 20, padding: 6, boxShadow: '0 10px 32px rgba(17,17,17,0.16)' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, paddingHorizontal: 12, borderRadius: 14 },
  icon: { width: 22, alignItems: 'center' },
  sep: { marginVertical: 6, marginHorizontal: 12 },
  label: { flex: 1, fontSize: 15 },
});
