/**
 * Wynik kalkulatora poligraficznego na osobnej stronie (/wynik): liczba arkuszy z podglądem rozkładu,
 * dane obliczenia, propozycja tańszego arkusza, wycena i przejście do karty zlecenia.
 * Wynik liczy się na bieżąco z danych w pamięci, więc odświeżenie strony go nie gubi.
 */
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { BookmarkIcon, ChevronRight, DocumentIcon } from '@/components/icons';
import { SheetPreview } from '@/components/sheet-preview';
import { Card, Chip, IconButton, Label, PillButton, Screen, StackHeader, Text } from '@/components/ui';
import { openMembersDialog } from '@/features/account/auth-dialog';
import { hasMemberAccess } from '@/features/account/members';
import { summaryOf } from '@/features/calculator/use-auto-save';
import { useCurrentEntry } from '@/features/history/use-history';
import { layoutLabel, suggestSheet, useCalculation } from '@/hooks/use-calculation';
import { useUnit } from '@/hooks/use-unit';
import { useWide } from '@/hooks/use-wide';
import { t } from '@/i18n/pl';
import { cardText, copyText, layoutText } from '@/lib/export';
import { fmtDec, fmtInt, fmtNum } from '@/lib/format';
import { CALC_ROUTE, goHome } from '@/lib/nav';
import { useAllSheets, useAppStore } from '@/store/app-store';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

/** Nazwa, która sama jest wymiarem („105 × 148”, „450 × 640”) – bez własnego słowa. */
const ONLY_SIZE = /^[\d\s,.]+×[\d\s,.]+$/;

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
  // Zapisane obliczenie (wpis historii) – widoczne tylko z dostępem do historii.
  const entry = useCurrentEntry();
  const starred = entry?.starred ?? false;
  const { saveCurrent, toggleStar, applySheet, newCalculation } = useAppStore();
  const calc = useCalculation();
  const allSheets = useAllSheets();
  const suggestion = useMemo(() => (calc.issue ? null : suggestSheet(inputs, settings, allSheets, calc)), [inputs, settings, allSheets, calc]);
  const [note, setNote] = useState('');

  // Auto-zapis obejmuje też zmiany zrobione już na wyniku (wycena, cena papieru, naddatek, „Użyj” przy podpowiedzi):
  // po powrocie na ten ekran nadpisujemy wpis utworzony przy „Oblicz”, zamiast zostawiać w historii wersję bez ceny.
  const autoEntryId = useAppStore((s) => s.autoEntryId);
  useFocusEffect(
    useCallback(() => {
      if (!settings.autoSave || entry || !autoEntryId || calc.issue || !hasMemberAccess()) return;
      saveCurrent(summaryOf(calc, settings), { auto: true, replaceAuto: true });
    }, [settings, entry, autoEntryId, calc, saveCurrent]),
  );

  const onSave = () => {
    // Historia jest dla zalogowanych – zamiast zapisu otwieramy okno logowania.
    if (!hasMemberAccess()) return openMembersDialog();
    const id = saveCurrent(summaryOf(calc, settings), entry ? undefined : { star: true });
    if (entry) toggleStar(id);
  };
  const openCard = () => router.push('/card');
  const copyResult = () => {
    const saved = entry?.name ?? '';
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
        {/* Gdy nazwa sama jest wymiarem („105 × 148”), nie powtarzamy go drugi raz. */}
        <Fact label="Format" value={ONLY_SIZE.test(calc.formatName) ? unit.fmtSize(inputs.width, inputs.height) : `${calc.formatName} · ${unit.fmtSize(inputs.width, inputs.height)}`} />
        <Fact label="Nakład" value={`${fmtInt(inputs.quantity)} szt.`} />
        <Fact label="Arkusz" value={ONLY_SIZE.test(calc.sheet.name) ? unit.fmtSize(calc.sheet.size.width, calc.sheet.size.height) : `${calc.sheet.name} · ${unit.fmtSize(calc.sheet.size.width, calc.sheet.size.height)}`} />
        <Fact label="Papier" value={`${inputs.grammage} g/m²`} />
        <Fact label="Spad" value={unit.fmtWithUnit(inputs.bleed)} />
        <Fact label="Marginesy" value={`${unit.fmt(calc.sheet.marginTop)} / ${unit.fmtWithUnit(calc.sheet.marginSides)}`} />
        <Fact label="Ułożenie" value={layoutLabel(inputs, calc)} />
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
            {`${calc.sheet.name} · ${layoutText(calc)}`}
          </Text>
          {calc.imposition.best?.strategy === 'mixed' ? (
            <Text variant="small" color="muted" style={{ textAlign: 'center' }}>
              Użytki w innym odcieniu są obrócone o 90°.
            </Text>
          ) : null}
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
        <Pressable onPress={() => router.push('/help')} accessibilityRole="link" hitSlop={8} style={{ paddingVertical: 12, marginVertical: -12 }}>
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
          <Chip small label={t.library.use} onPress={() => applySheet(suggestion.sheet.id, { keepMargins: true })} accessibilityLabel={`${t.library.use}: ${suggestion.sheet.name}`} />
        </Card>
      ) : null}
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
      {dataCard}
      <PillButton title={t.calc.card} onPress={openCard} icon={<ChevronRight color={theme.onInk} />} />
      <View style={styles.actions}>
        <PillButton kind="secondary" title="Kopiuj wynik" onPress={copyResult} style={styles.action} />
        <PillButton
          kind="secondary"
          title={t.card.newCalc}
          onPress={() => {
            newCalculation();
            goHome();
          }}
          style={styles.action}
        />
      </View>
    </>
  );

  return (
    <Screen footer="note" wide="medium" header={header}>
      {/* Jeden ciąg – wszystko pod sobą, także na komputerze. */}
      {main}
      {side}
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
});
