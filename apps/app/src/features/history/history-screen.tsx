import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { StarIcon, TrashIcon } from '@/components/icons';
import { Chip, Empty, IconButton, Label, ListItem, Screen, SectionLabel, Segmented, StackHeader, Text } from '@/components/ui';
import { useMemberAccess } from '@/features/account/members';
import { MembersGate } from '@/features/account/members-gate';
import { confirmDelete } from '@/features/library/library-screen';
import { t } from '@/i18n/pl';
import { CALC_ROUTE } from '@/lib/nav';
import { dayBucket, fmtDec, fmtInt, fmtTime, plural } from '@/lib/format';
import { findSheet, useAppStore, type HistoryEntry } from '@/store/app-store';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Filter = 'all' | 'starred';

/** Gdy konta są włączone, historia jest tylko dla zalogowanych – pozostałym pokazujemy zachętę do zalogowania. */
export function HistoryScreen() {
  const access = useMemberAccess();
  // Wpisy zapisane przed wprowadzeniem kont (albo pozostałe po wylogowaniu) zostają na urządzeniu.
  const waiting = useAppStore((s) => s.history.length);
  if (access === 'granted') {
    return (
      <Screen footer header={<StackHeader title={t.history.title} right={<Label>{t.history.range}</Label>} />}>
        <HistoryBody />
      </Screen>
    );
  }
  const note = waiting ? `Na tym urządzeniu: ${waiting} ${plural(waiting, 'zapisane obliczenie', 'zapisane obliczenia', 'zapisanych obliczeń')} – zobaczysz je po zalogowaniu.` : undefined;
  return <Screen footer header={<StackHeader title={t.history.title} />}>{access === 'locked' ? <MembersGate feature="history" note={note} /> : null}</Screen>;
}

/** Historia bez ramki ekranu – zakładka w profilu. Osobie bez konta pokazuje zachętę do zalogowania. */
export function HistorySection() {
  const access = useMemberAccess();
  const waiting = useAppStore((s) => s.history.length);
  if (access === 'granted') return <HistoryBody />;
  if (access !== 'locked') return null;
  const note = waiting ? `Na tym urządzeniu: ${waiting} ${plural(waiting, 'zapisane obliczenie', 'zapisane obliczenia', 'zapisanych obliczeń')} – zobaczysz je po zalogowaniu.` : undefined;
  return <MembersGate feature="history" note={note} />;
}

/** Otwiera zapisane obliczenie na karcie zlecenia. */
export function openHistoryEntry(h: HistoryEntry): void {
  useAppStore.getState().loadInputs(h.inputs);
  useAppStore.setState({ currentEntryId: h.id });
  router.push('/card');
}

function HistoryBody() {
  const theme = useTheme();
  const history = useAppStore((s) => s.history);
  const { loadInputs, toggleStar, removeEntry } = useAppStore();
  const mySheets = useAppStore((s) => s.sheets);
  const autoSave = useAppStore((s) => s.settings.autoSave);
  const [filter, setFilter] = useState<Filter>('all');
  // Lista pokazuje ostatnie 30 dni i wpisy z gwiazdką. Starsze nadal są zapisane (do limitu historii) –
  // przycisk pod listą je odsłania, żeby dało się je obejrzeć i usunąć.
  const [showOlder, setShowOlder] = useState(false);

  const older = useMemo(() => {
    const cutoff = Date.now() - 30 * 86_400_000;
    return history.filter((h) => h.createdAt < cutoff && !h.starred).length;
  }, [history]);

  const groups = useMemo(() => {
    const cutoff = Date.now() - 30 * 86_400_000;
    const list = history.filter((h) => (filter === 'starred' ? h.starred : showOlder || h.createdAt >= cutoff || h.starred));
    const g: Record<'today' | 'yesterday' | 'earlier', HistoryEntry[]> = { today: [], yesterday: [], earlier: [] };
    for (const h of list) g[dayBucket(h.createdAt)].push(h);
    return [
      { key: 'today', title: t.history.today, items: g.today },
      { key: 'yesterday', title: t.history.yesterday, items: g.yesterday },
      { key: 'earlier', title: t.history.earlier, items: g.earlier },
    ].filter((x) => x.items.length);
  }, [history, filter, showOlder]);

  const open = openHistoryEntry;
  const repeat = (h: HistoryEntry) => {
    // Własny arkusz z tego wpisu mógł zostać usunięty z biblioteki – wtedy liczymy na arkuszu zapamiętanym
    // we wpisie (wymiary i marginesy), żeby powtórka dała ten sam wynik co karta.
    const saved = h.summary.sheet;
    const gone = !h.inputs.customSheet && !findSheet(h.inputs.sheetId, mySheets) && saved;
    loadInputs(gone ? { ...h.inputs, customSheet: { width: saved.size.width, height: saved.size.height, marginTop: saved.marginTop, marginSides: saved.marginSides } } : h.inputs);
    router.navigate(CALC_ROUTE);
  };

  return (
    <>
      <Segmented<Filter> surface value={filter} onChange={setFilter} options={[{ value: 'all', label: t.history.all }, { value: 'starred', label: t.history.starred }]} />
      {groups.length === 0 ? <Empty>{filter === 'starred' ? t.history.emptyStarred : older > 0 ? t.history.emptyRecent : autoSave ? t.history.empty : t.history.emptyManual}</Empty> : null}
      {groups.map((g) => (
        <View key={g.key} style={{ gap: spacing.sm }}>
          <SectionLabel>{g.title}</SectionLabel>
          {g.items.map((h) => (
            <ListItem key={h.id} style={{ minHeight: 76, paddingVertical: spacing.sm }}>
              <Text variant="listNumber" style={{ minWidth: 56 }}>
                {fmtInt(h.summary.sheets)}
              </Text>
              <Pressable onPress={() => open(h)} accessibilityRole="button" style={{ flex: 1, minWidth: 0 }}>
                <Text variant="bodySemibold" numberOfLines={1}>
                  {h.name || t.history.untitled(h.summary.formatName)}
                </Text>
                <Label numberOfLines={2}>
                  {`${h.summary.formatName} · ${fmtInt(h.inputs.quantity)} szt. · ${h.summary.sheetName} · ${h.inputs.grammage} g · ${fmtDec(h.summary.weightKg, 1)} kg · ${fmtTime(h.createdAt)}`}
                </Label>
              </Pressable>
              <View style={styles.side}>
                <View style={styles.icons}>
                  {/* Gwiazdka jest osobnym przyciskiem obok (nie w środku wiersza) – chybienie nie otwiera karty. */}
                  <IconButton
                    accessibilityLabel={`${h.starred ? t.calc.saved : t.calc.save}: ${h.name || t.history.untitled(h.summary.formatName)}`}
                    onPress={() => toggleStar(h.id)}
                    size={40}
                    bordered={false}
                    style={{ backgroundColor: 'transparent' }}>
                    <StarIcon color={theme.ink} filled={h.starred} size={18} />
                  </IconButton>
                  <IconButton
                    accessibilityLabel={`${t.library.delete}: ${h.name || t.history.untitled(h.summary.formatName)}`}
                    onPress={() => confirmDelete(h.name || t.history.untitled(h.summary.formatName), () => removeEntry(h.id))}
                    size={40}
                    bordered={false}
                    style={{ backgroundColor: 'transparent' }}>
                    <TrashIcon color={theme.muted} />
                  </IconButton>
                </View>
                <Chip small label={t.history.repeat} onPress={() => repeat(h)} />
              </View>
            </ListItem>
          ))}
        </View>
      ))}
      {filter === 'all' && older > 0 && !showOlder ? (
        <View style={{ alignItems: 'center' }}>
          <Chip label={t.history.showOlder(older)} onPress={() => setShowOlder(true)} />
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  side: { alignItems: 'flex-end', gap: 2 },
  icons: { flexDirection: 'row', alignItems: 'center' },
});
