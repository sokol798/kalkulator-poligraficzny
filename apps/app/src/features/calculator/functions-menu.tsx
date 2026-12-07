/** Tytuł narzędzia ze strzałką i rozwijane menu wszystkich narzędzi. */
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { CalculatorIcon, ChecklistIcon, ChevronDown, ChevronRight, GearIcon, HistoryIcon, LibraryIcon, RulerIcon, SheetIcon } from '@/components/icons';
import { Card, Hairline, Text } from '@/components/ui';
import { t } from '@/i18n/pl';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export function MenuTitle({ title, open, onToggle }: { title: string; open: boolean; onToggle: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="button"
      accessibilityLabel={`${title} – ${open ? t.menu.close : t.menu.open}`.toLowerCase().replace(/^./, (c) => c.toUpperCase())}
      accessibilityState={{ expanded: open }}
      hitSlop={8}
      style={({ pressed }) => [styles.title, pressed && { opacity: 0.7 }]}>
      <Text variant="screenTitle">{title}</Text>
      <View style={[styles.arrow, { backgroundColor: theme.surface, transform: [{ rotate: open ? '180deg' : '0deg' }] }]}>
        <ChevronDown color={theme.ink} size={11} />
      </View>
    </Pressable>
  );
}

export type ToolKey = 'calc' | 'basic' | 'convert' | 'spec';

export const TOOLS: { key: ToolKey; label: string; hint: string; route: '/' | '/kalkulator' | '/przelicznik' | '/specyfikacja' }[] = [
  { key: 'calc', label: 'Kalkulator poligraficzny', hint: 'użytki, arkusze, papier', route: '/' },
  { key: 'basic', label: 'Kalkulator klasyczny', hint: '+ − × ÷ %', route: '/kalkulator' },
  { key: 'convert', label: 'Przelicznik', hint: 'mm, cm, cale, punkty, DPI', route: '/przelicznik' },
  { key: 'spec', label: 'Specyfikacja do druku', hint: 'spady, CMYK, checklista', route: '/specyfikacja' },
];

export interface MenuItem {
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
  disabled?: boolean;
}

interface MenuProps {
  active: ToolKey;
  onClose: () => void;
  /** Dodatkowe funkcje bieżącego narzędzia (np. karta zlecenia w kalkulatorze). */
  extra?: MenuItem[];
}

/** Menu pod strzałką: wszystkie narzędzia + funkcje bieżącego narzędzia + biblioteka, historia, ustawienia. */
export function ToolsMenu({ active, onClose, extra = [] }: MenuProps) {
  const theme = useTheme();
  const go = (fn: () => void) => () => {
    onClose();
    fn();
  };
  const common: MenuItem[] = [
    { label: t.menu.library, icon: <LibraryIcon color={theme.ink} />, onPress: go(() => router.navigate('/library')) },
    { label: t.menu.history, icon: <HistoryIcon color={theme.ink} />, onPress: go(() => router.navigate('/history')) },
    { label: t.menu.settings, icon: <GearIcon color={theme.ink} />, onPress: go(() => router.push('/settings')) },
  ];
  const sections: { title: string; items: MenuItem[] }[] = [
    {
      title: 'Narzędzia',
      items: TOOLS.map((tool) => ({
        label: tool.label,
        icon: <ToolIcon tool={tool.key} color={tool.key === active ? theme.onInk : theme.ink} />,
        onPress: go(() => {
          if (tool.key !== active) router.replace(tool.route);
        }),
      })),
    },
    { title: 'Więcej', items: common },
  ];
  const actions = extra.map((e) => ({ ...e, onPress: go(e.onPress) }));
  return (
    <Card style={{ paddingVertical: 6, gap: 0 }} accessibilityRole="menu">
      {sections.map((sec, si) => (
        <View key={sec.title} style={si ? { marginTop: spacing.sm } : undefined}>
          {si === 1 && actions.length ? (
            <View style={styles.actions}>
              {actions.map((a) => (
                <Pressable
                  key={a.label}
                  onPress={a.onPress}
                  disabled={a.disabled}
                  accessibilityRole="menuitem"
                  accessibilityState={{ disabled: !!a.disabled }}
                  style={({ pressed }) => [styles.action, { backgroundColor: theme.field, opacity: a.disabled ? 0.4 : pressed ? 0.7 : 1 }]}>
                  {a.icon}
                  <Text variant="label" numberOfLines={1}>
                    {a.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          <Text variant="section" color="muted" style={{ marginTop: spacing.xs, marginBottom: 2 }}>
            {sec.title}
          </Text>
          {sec.items.map((it, i) => {
            const tool = si === 0 ? TOOLS[i] : undefined;
            const isActive = tool?.key === active;
            return (
              <View key={it.label}>
                <Pressable
                  onPress={it.onPress}
                  disabled={it.disabled}
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected: isActive, disabled: !!it.disabled }}
                  style={({ pressed }) => [styles.item, isActive && { backgroundColor: theme.ink, borderRadius: radius.md, paddingHorizontal: spacing.sm, marginHorizontal: -spacing.sm }, { opacity: it.disabled ? 0.4 : pressed ? 0.6 : 1 }]}>
                  {it.icon}
                  <View style={{ flex: 1 }}>
                    <Text variant="body" color={isActive ? 'onInk' : 'ink'}>
                      {it.label}
                    </Text>
                    {tool ? (
                      <Text variant="small" color={isActive ? 'onInk' : 'muted'}>
                        {tool.hint}
                      </Text>
                    ) : null}
                  </View>
                  {isActive ? null : <ChevronRight color={theme.muted} />}
                </Pressable>
                {i < sec.items.length - 1 && !isActive && TOOLS[i + 1]?.key !== active ? <Hairline /> : null}
              </View>
            );
          })}
        </View>
      ))}
    </Card>
  );
}

function ToolIcon({ tool, color }: { tool: ToolKey; color: string }) {
  switch (tool) {
    case 'calc':
      return <SheetIcon color={color} />;
    case 'basic':
      return <CalculatorIcon color={color} />;
    case 'convert':
      return <RulerIcon color={color} />;
    default:
      return <ChecklistIcon color={color} />;
  }
}

const styles = StyleSheet.create({
  title: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  arrow: { width: 24, height: 24, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingVertical: 6 },
  actions: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md, marginTop: spacing.xs },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, minHeight: 48, borderRadius: radius.md, paddingHorizontal: spacing.sm },
});
