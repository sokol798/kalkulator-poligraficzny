/**
 * Wynik kalkulatora poligraficznego na osobnej stronie (/wynik): liczba arkuszy z podglądem rozkładu,
 * dane obliczenia, propozycja tańszego arkusza, wycena, porównanie nakładów i przejście do karty zlecenia.
 * Wynik liczy się na bieżąco z danych w pamięci, więc odświeżenie strony go nie gubi.
 */
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BookmarkIcon, ChevronRight, DocumentIcon } from '@/components/icons';
import { Columns } from '@/components/columns';
import { SheetPreview } from '@/components/sheet-preview';
import { Card, Chip, IconButton, Label, PillButton, Screen, StackHeader, Text } from '@/components/ui';
import { summaryOf } from '@/features/calculator/use-auto-save';
import { computeCalculation, suggestSheet, useCalculation } from '@/hooks/use-calculation';
import { useUnit } from '@/hooks/use-unit';
import { useWide } from '@/hooks/use-wide';
import { t } from '@/i18n/pl';
import { cardText, copyText, layoutText } from '@/lib/export';
import { fmtDec, fmtInt, fmtNum } from '@/lib/format';
import { CALC_ROUTE, goHome } from '@/lib/nav';
import { useAllSheets, useAppStore } from '@/store/app-store';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

/** Powrót do danych: zwykle cofamy się do kalkulatora, po wejściu z linku otwieramy go od nowa. */
export function backToInputs() {
  if (router.canGoBack()) router.back();
  else router.replace(CALC_ROUTE);
}

export function ResultScreen() {
  const theme = useTheme();
  const unit = useUnit();
  const wide = useWide();
  const inputs = useAppStore((s) => s.inputs);
  const settings = useAppStore((s) => s.settings);
  const currentEntryId = useAppStore((s) => s.currentEntryId);
  const starred = useAppStore((s) => (s.currentEntryId ? s.history.find((h) => h.id === s.currentEntryId)?.starred : false)) ?? false;
  const { saveCurrent, toggleStar, applySheet, newCalculation } = useAppStore();
  const calc = useCalculation();
  const allSheets = useAllSheets();
  const suggestion = useMemo(() => (calc.issue ? null : suggestSheet(inputs, settings, allSheets, calc)), [inputs, settings, allSheets, calc]);
  const [note, setNote] = useState('');

  const onSave = () => {
    const id = saveCurrent(summaryOf(calc, settings), currentEntryId ? undefined : { star: true });
    if (currentEntryId) toggleStar(id);
  };
  const openCard = () => router.push('/card');
  const copyResult = () => {
    const saved = currentEntryId ? useAppStore.getState().history.find((h) => h.id === currentEntryId)?.name : '';
    const title = saved || `Obliczenie ${fmtNum(inputs.width, 1)} × ${fmtNum(inputs.height, 1)} mm`;
    copyText(cardText(title, inputs, calc), 'Wynik obliczenia').then(
      (r) => setNote(r === 'copied' ? 'Skopiowano wynik do schowka.' : ''),
      () => setNote('Nie udało się skopiować – użyj karty zlecenia.'),
    );
  };

  const header = (
    <StackHeader
      title="Wynik"
      backLabel="Wróć do danych"
      onBack={backToInputs}
      right={
        calc.issue ? undefined : (
          <IconButton accessibilityLabel={starred ? t.calc.saved : t.calc.save} onPress={onSave}>
            <BookmarkIcon color={theme.ink} filled={starred} />
          </IconButton>
        )
      }
    />
  );

  // Dane, z których policzono wynik – w skrócie, z przejściem do edycji.
  const dataCard = (
    <Card>
      <View style={styles.between}>
        <Label>Dane obliczenia</Label>
        <Chip small label="Zmień dane" onPress={backToInputs} />
      </View>
      <View style={styles.facts}>
        <Fact label="Format" value={`${calc.formatName} · ${unit.fmtSize(inputs.width, inputs.height)}`} />
        <Fact label="Nakład" value={`${fmtInt(inputs.quantity)} szt.`} />
        <Fact label="Arkusz" value={`${calc.sheet.name} · ${unit.fmtSize(calc.sheet.size.width, calc.sheet.size.height)}`} />
        <Fact label="Papier" value={`${inputs.grammage} g/m²`} />
        <Fact label="Spad" value={unit.fmtWithUnit(inputs.bleed)} />
        <Fact label="Naddatek" value={inputs.wastePercent > 0 ? `${String(inputs.wastePercent).replace('.', ',')} %` : 'bez naddatku'} />
      </View>
    </Card>
  );

  if (calc.issue) {
    return (
      <Screen footer="note" wide="medium" header={header}>
        <Card>
          <Label>{t.calc.youNeed}</Label>
          <Text variant="hero" color="muted">
            —
          </Text>
          <Text variant="label" color="danger">
            {t.calc.issues[calc.issue]}
          </Text>
        </Card>
        {dataCard}
        <PillButton title="Zmień dane" onPress={backToInputs} />
      </Screen>
    );
  }

  const resultCard = (
    <Pressable
      onPress={openCard}
      accessibilityRole="button"
      accessibilityLabel={`${t.calc.youNeed} ${fmtInt(calc.grossSheets)} ${t.calc.sheetsOf(calc.sheet.name, calc.grossSheets)}. Otwórz kartę zlecenia.`}
      style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.resultPress, { borderColor: hovered ? theme.border : 'transparent', opacity: pressed ? 0.85 : 1 }]}>
      <Card style={{ gap: spacing.lg }}>
        <View>
          <Label>{t.calc.youNeed}</Label>
          <Text variant="hero">{fmtInt(calc.grossSheets)}</Text>
          <Text variant="bodySemibold">{t.calc.sheetsOf(calc.sheet.name, calc.grossSheets)}</Text>
          {calc.wasteSheets > 0 ? <Label>{t.calc.plusWaste(fmtInt(calc.wasteSheets))}</Label> : null}
        </View>
        <View style={[styles.previewBox, { backgroundColor: theme.field }]}>
          <SheetPreview result={calc.imposition} maxWidth={wide ? 320 : 260} maxHeight={wide ? 260 : 200} accessibilityLabel={t.calc.preview} />
          <Text variant="label" color="muted" style={{ textAlign: 'center' }}>
            {`${calc.sheet.name} · ${layoutText(calc)} · ${calc.utilization} %`}
          </Text>
        </View>
        <View style={styles.lines}>
          <ResultLine main={`${calc.ups} na arkuszu`} sub={`wykorzystanie ${calc.utilization} %`} />
          <ResultLine main={t.calc.paperWeight(fmtDec(calc.totalWeightKg, 1))} sub={t.calc.perPiece(fmtDec(calc.pieceWeightG, 1), fmtDec(calc.runWeightKg, 1)).replace(/^\s*·\s*/, '')} />
          {calc.cost != null ? <ResultLine main={t.calc.cost(fmtDec(calc.cost, 2))} sub={t.calc.costPerPiece(fmtDec(calc.costPerPiece ?? 0, calc.costPerPiece != null && calc.costPerPiece < 0.1 ? 4 : 2)).replace(/^\s*·\s*/, '')} /> : null}
        </View>
        <View style={[styles.openCard, { borderTopColor: theme.border }]}>
          <DocumentIcon size={18} color={theme.ink} />
          <Text variant="bodySemibold" style={{ flex: 1 }}>
            {t.calc.card}
          </Text>
          <Text variant="label" color="muted">
            szczegóły, druk, PDF
          </Text>
          <ChevronRight color={theme.muted} size={12} />
        </View>
      </Card>
    </Pressable>
  );

  const main = (
    <>
      {resultCard}
      <View style={styles.links}>
        <Pressable onPress={() => router.push('/help')} accessibilityRole="link" hitSlop={8}>
          <Text variant="label" color="muted" style={{ textDecorationLine: 'underline' }}>
            Jak to policzono?
          </Text>
        </Pressable>
        {note ? (
          <Label accessibilityLiveRegion="polite" aria-live="polite">
            {note}
          </Label>
        ) : null}
      </View>
      {suggestion ? (
        <Card style={styles.between}>
          <View style={{ flex: 1, gap: 2 }}>
            <Label>{t.calc.suggestTitle}</Label>
            <Text variant="bodySemibold">{t.calc.suggestText(suggestion.sheet.name, fmtInt(suggestion.grossSheets), suggestion.savingPercent)}</Text>
          </View>
          <Chip small label={t.library.use} onPress={() => applySheet(suggestion.sheet.id)} accessibilityLabel={`${t.library.use}: ${suggestion.sheet.name}`} />
        </Card>
      ) : null}
      {dataCard}
    </>
  );

  const side = (
    <>
      {calc.quote ? (
        <Pressable onPress={() => router.push('/edit-quote')} accessibilityRole="button" accessibilityLabel="Wycena – edytuj" style={({ pressed }) => pressed && { opacity: 0.8 }}>
          <Card>
            <View style={styles.between}>
              <Label>Wycena</Label>
              <Text variant="label" color="muted">
                edytuj ›
              </Text>
            </View>
            <View style={styles.quoteRow}>
              <View style={{ flex: 1 }}>
                <Label>Netto</Label>
                <Text variant="heroSmall" style={{ fontSize: 30, lineHeight: 36 }}>{`${fmtDec(calc.quote.net, 2)} zł`}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Label>{`Brutto (VAT ${inputs.vatPercent ?? 23} %)`}</Label>
                <Text variant="heroSmall" style={{ fontSize: 30, lineHeight: 36 }}>{`${fmtDec(calc.quote.gross, 2)} zł`}</Text>
              </View>
            </View>
            <Label>{`za sztukę: ${fmtDec(calc.quote.netPerPiece, 4)} zł netto · ${fmtDec(calc.quote.grossPerPiece, 4)} zł brutto · koszt ${fmtDec(calc.quote.totalCost, 2)} zł`}</Label>
          </Card>
        </Pressable>
      ) : (
        <PillButton kind="dashed" title="+ Dodaj wycenę: druk, narzut, VAT" onPress={() => router.push('/edit-quote')} />
      )}
      <QuantityTiers />
      <PillButton title={t.calc.card} onPress={openCard} icon={<ChevronRight color={theme.onInk} />} />
      <View style={styles.actions}>
        <PillButton kind="secondary" title="Kopiuj wynik" onPress={copyResult} style={styles.action} />
        <PillButton kind="secondary" title="Zmień dane" onPress={backToInputs} style={styles.action} />
      </View>
      <PillButton
        kind="secondary"
        title={t.card.newCalc}
        onPress={() => {
          newCalculation();
          goHome();
        }}
      />
    </>
  );

  return (
    <Screen footer="note" wide header={header}>
      <Columns left={main} right={side} leftFlex={1} />
    </Screen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text variant="small" color="muted">
        {label}
      </Text>
      <Text variant="bodySemibold">{value}</Text>
    </View>
  );
}

/** Linia wyniku: wartość i pod nią szczegóły. */
function ResultLine({ main, sub }: { main: string; sub: string }) {
  return (
    <View style={styles.line}>
      <Text variant="bodySemibold">{main}</Text>
      <Label>{sub}</Label>
    </View>
  );
}

/** Porównanie nakładów: arkusze, cena (lub papier) i cena za sztukę dla kilku wielkości nakładu. */
function QuantityTiers() {
  const theme = useTheme();
  const inputs = useAppStore((s) => s.inputs);
  const settings = useAppStore((s) => s.settings);
  const mySheets = useAppStore((s) => s.sheets);
  const rows = useMemo(() => {
    const STD = [100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000];
    const q = inputs.quantity;
    const set = new Set<number>([q]);
    for (const n of STD) if (n >= q / 4 && n <= q * 10 && n !== q) set.add(n);
    const list = [...set].sort((a, b) => a - b);
    const i = list.indexOf(q);
    const pick = list.slice(Math.max(0, i - 2), Math.max(0, i - 2) + 5);
    return pick.map((n) => ({
      n,
      c: computeCalculation({ ...inputs, quantity: n }, settings, mySheets, ''),
    }));
  }, [inputs, settings, mySheets]);
  const withPrice = rows.some((r) => r.c.quote || r.c.cost != null);
  return (
    <Card style={{ gap: 0 }}>
      <Label>Porównaj nakłady</Label>
      <View style={[styles.tierRow, { borderBottomColor: theme.border }]}>
        <Text variant="small" color="muted" style={styles.tierCell}>
          Nakład
        </Text>
        <Text variant="small" color="muted" style={styles.tierCell}>
          Arkusze
        </Text>
        <Text variant="small" color="muted" style={styles.tierCell}>
          {withPrice ? 'Cena zł' : 'Papier kg'}
        </Text>
        <Text variant="small" color="muted" style={styles.tierCell}>
          {withPrice ? 'Za szt. zł' : 'Za szt. g'}
        </Text>
      </View>
      {rows.map(({ n, c }) => {
        const price = c.quote ? c.quote.gross : c.cost;
        const per = c.quote ? c.quote.grossPerPiece : c.costPerPiece;
        const current = n === inputs.quantity;
        return (
          <View key={n} style={[styles.tierRow, { borderBottomColor: theme.border, backgroundColor: current ? theme.field : 'transparent' }]}>
            <Text variant={current ? 'bodySemibold' : 'body'} style={styles.tierCell}>
              {fmtInt(n)}
            </Text>
            <Text variant="body" style={styles.tierCell}>
              {fmtInt(c.grossSheets)}
            </Text>
            <Text variant="body" style={styles.tierCell}>
              {withPrice ? (price != null ? fmtDec(price, 2) : '—') : fmtDec(c.totalWeightKg, 1)}
            </Text>
            <Text variant="body" style={styles.tierCell}>
              {withPrice ? (per != null ? fmtDec(per, 3) : '—') : fmtDec(c.pieceWeightG, 1)}
            </Text>
          </View>
        );
      })}
      <Text variant="small" color="muted" style={{ marginTop: spacing.sm }}>
        {withPrice ? (rows.some((r) => r.c.quote) ? 'Cena brutto z wyceny.' : 'Koszt papieru.') : 'Dodaj cenę papieru lub wycenę, aby porównać ceny.'}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  resultPress: { borderRadius: 18, borderWidth: 2, margin: -2 },
  previewBox: { borderRadius: radius.md, padding: spacing.lg, alignItems: 'center', gap: spacing.sm },
  lines: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  line: { flexGrow: 1, flexBasis: 150, minWidth: 0 },
  openCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12 },
  links: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.xs },
  facts: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.md, columnGap: spacing.lg },
  fact: { flexGrow: 1, flexBasis: 140, minWidth: 0, gap: 2 },
  quoteRow: { flexDirection: 'row', gap: spacing.md },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  action: { flexGrow: 1, flexBasis: 140 },
  tierRow: { flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 4, borderBottomWidth: StyleSheet.hairlineWidth, borderRadius: 6 },
  tierCell: { flex: 1, textAlign: 'right' },
});
