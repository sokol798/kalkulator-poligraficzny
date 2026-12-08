/** Tytuł narzędzia ze strzałką i rozwijane menu wszystkich narzędzi. */
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { CalculatorIcon, ChevronDown, DocumentIcon, HomeIcon, PrinterIcon, RulerIcon, SheetIcon } from '@/components/icons';
import { Card, Text } from '@/components/ui';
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

export type ToolKey = 'calc' | 'basic' | 'convert' | 'spec' | 'printers';

export const TOOLS: { key: ToolKey; label: string; hint: string; route: '/poligraficzny' | '/kalkulator' | '/przelicznik' | '/specyfikacja' | '/drukarnie' }[] = [
  { key: 'calc', label: 'Kalkulator poligraficzny', hint: 'użytki, arkusze, papier', route: '/poligraficzny' },
  { key: 'basic', label: 'Kalkulator klasyczny', hint: '+ − × ÷ %', route: '/kalkulator' },
  { key: 'convert', label: 'Przelicznik', hint: 'jednostki, DPI, papier, grzbiet, m²', route: '/przelicznik' },
  { key: 'spec', label: 'Specyfikacja do druku', hint: 'spady, CMYK, profil ICC', route: '/specyfikacja' },
  { key: 'printers', label: 'Baza drukarni', hint: 'telefon, e-mail, strona', route: '/drukarnie' },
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

/** Menu pod strzałką: narzędzia jako kafelki (bieżące zaznaczone) + powrót na ekran główny. */
export function ToolsMenu({ active, onClose, extra = [] }: MenuProps) {
  const theme = useTheme();
  const go = (fn: () => void) => () => {
    onClose();
    fn();
  };
  const actions = extra.map((e) => ({ ...e, onPress: go(e.onPress) }));
  return (
    <Card style={{ gap: spacing.sm }} accessibilityRole="menu">
      <View style={styles.tiles}>
        {TOOLS.map((tool, i) => {
          const isActive = tool.key === active;
          // Przy nieparzystej liczbie narzędzi ostatni kafelek zajmuje cały wiersz – wtedy jest niski, z ikoną obok nazwy.
          const wide = i === TOOLS.length - 1 && TOOLS.length % 2 === 1;
          return (
            <Pressable
              key={tool.key}
              onPress={go(() => {
                if (!isActive) router.replace(tool.route);
              })}
              accessibilityRole="menuitem"
              accessibilityLabel={`${tool.label}: ${tool.hint}`}
              aria-current={isActive ? 'page' : undefined}
              style={({ pressed }) => [styles.tile, wide && styles.wide, { backgroundColor: isActive ? theme.ink : theme.field, opacity: pressed ? 0.7 : 1 }]}>
              <ToolIcon tool={tool.key} color={isActive ? theme.onInk : theme.ink} size={24} />
              <View style={{ gap: 2 }}>
                <Text variant="bodySemibold" color={isActive ? 'onInk' : 'ink'} style={styles.tileLabel}>
                  {tool.label}
                </Text>
                <Text variant="small" color={isActive ? 'onInk' : 'muted'}>
                  {tool.hint}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      {actions.length ? (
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
      <Pressable onPress={go(() => router.navigate('/'))} accessibilityRole="menuitem" style={({ pressed }) => [styles.home, { borderColor: theme.border, opacity: pressed ? 0.6 : 1 }]}>
        <HomeIcon color={theme.ink} />
        <Text variant="bodySemibold">Ekran główny</Text>
      </Pressable>
    </Card>
  );
}

export function ToolIcon({ tool, color, size }: { tool: ToolKey; color: string; size?: number }) {
  switch (tool) {
    case 'calc':
      return <SheetIcon color={color} size={size} />;
    case 'basic':
      return <CalculatorIcon color={color} size={size} />;
    case 'convert':
      return <RulerIcon color={color} size={size} />;
    case 'printers':
      return <PrinterIcon color={color} size={size} />;
    default:
      return <DocumentIcon color={color} size={size} />;
  }
}

const styles = StyleSheet.create({
  title: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  arrow: { width: 24, height: 24, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: { width: '47%', flexGrow: 1, minHeight: 124, borderRadius: radius.lg, padding: 12, gap: spacing.md, justifyContent: 'space-between' },
  wide: { width: '100%', minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' },
  tileLabel: { fontSize: 14, lineHeight: 18 },
  home: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, minHeight: 48, borderRadius: radius.md, borderWidth: 1 },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, minHeight: 48, borderRadius: radius.md, paddingHorizontal: spacing.sm },
});
