/** Tytuł narzędzia ze strzałką i rozwijane menu wszystkich narzędzi. */
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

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

/** Menu pod strzałką: 6 kwadratowych kafelków – 5 narzędzi (bieżące zaznaczone) + ekran główny. 2 kolumny na telefonie, 3 na szerszym ekranie. */
export function ToolsMenu({ active, onClose, extra = [] }: MenuProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const go = (fn: () => void) => () => {
    onClose();
    fn();
  };
  const actions = extra.map((e) => ({ ...e, onPress: go(e.onPress) }));
  const cols = width >= 480 ? 3 : 2;
  const size = width ? Math.floor((width - spacing.sm * (cols - 1)) / cols) : undefined;
  const tiles = [
    ...TOOLS.map((tool) => ({ key: tool.key, label: tool.label, hint: tool.hint, icon: (c: string) => <ToolIcon tool={tool.key} color={c} size={24} />, active: tool.key === active, a11y: `${tool.label}: ${tool.hint}`, onPress: () => router.replace(tool.route) })),
    { key: 'home', label: 'Ekran główny', hint: 'start i wybór narzędzia', icon: (c: string) => <HomeIcon color={c} size={24} />, active: false, a11y: 'Ekran główny', onPress: () => router.navigate('/') },
  ];
  return (
    <Card style={{ gap: spacing.sm }} accessibilityRole="menu">
      <View style={styles.tiles} onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}>
        {tiles.map((tile) => (
          <Pressable
            key={tile.key}
            onPress={go(() => {
              if (!tile.active) tile.onPress();
            })}
            accessibilityRole="menuitem"
            accessibilityLabel={tile.a11y}
            aria-current={tile.active ? 'page' : undefined}
            style={({ pressed }) => [styles.tile, size ? { width: size, height: size } : styles.tileFallback, { backgroundColor: tile.active ? theme.ink : theme.field, opacity: pressed ? 0.7 : 1 }]}>
            {tile.icon(tile.active ? theme.onInk : theme.ink)}
            <View style={{ gap: 2 }}>
              <Text variant="bodySemibold" color={tile.active ? 'onInk' : 'ink'} style={styles.tileLabel}>
                {tile.label}
              </Text>
              <Text variant="small" color={tile.active ? 'onInk' : 'muted'} numberOfLines={3}>
                {tile.hint}
              </Text>
            </View>
          </Pressable>
        ))}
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
  tile: { borderRadius: radius.lg, padding: 12, gap: spacing.sm, justifyContent: 'space-between', overflow: 'hidden' },
  tileFallback: { width: '48%', aspectRatio: 1 },
  tileLabel: { fontSize: 14, lineHeight: 18 },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, minHeight: 48, borderRadius: radius.md, paddingHorizontal: spacing.sm },
});
