import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { BookmarkIcon, ChevronDown, ChevronRight, DocumentIcon, RefreshIcon, SheetIcon } from '@/components/icons';
import { Columns } from '@/components/columns';
import { NumberField } from '@/components/number-field';
import { SheetPreview } from '@/components/sheet-preview';
import { ValueTile } from '@/components/value-tile';
import { Card, Chip, IconButton, Label, PillButton, Screen, Text } from '@/components/ui';
import { ToolHeader } from '@/features/tools/tool-header';
import { summaryOf } from '@/features/calculator/use-auto-save';
import { computeCalculation, suggestSheet, useCalculation } from '@/hooks/use-calculation';
import { useUnit } from '@/hooks/use-unit';
import { useWide } from '@/hooks/use-wide';
import { t } from '@/i18n/pl';
import { parseCalcLink } from '@/lib/calc-link';
import { cardText, copyText } from '@/lib/export';
import { fmtDec, fmtInt, fmtNum } from '@/lib/format';
import { BLEED_OPTIONS, BUILTIN_FORMATS, MARGIN_TOP_OPTIONS, QUICK_FORMAT_IDS, QUICK_GRAMMAGES } from '@/lib/library-data';
import { findFormat, findSheet, useAllSheets, useAppStore } from '@/store/app-store';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export function CalculatorScreen() {
  const theme = useTheme();
  const unit = useUnit();
  const inputs = useAppStore((s) => s.inputs);
  const settings = useAppStore((s) => s.settings);
  const myFormats = useAppStore((s) => s.formats);
  const { setInput, setSize, applyFormat, applySheet, saveCurrent, toggleStar } = useAppStore();
  const currentEntryId = useAppStore((s) => s.currentEntryId);
  const starred = useAppStore((s) => (s.currentEntryId ? s.history.find((h) => h.id === s.currentEntryId)?.starred : false)) ?? false;
  const calc = useCalculation();
  const wide = useWide();
  const allSheets = useAllSheets();
  const [computed, setComputed] = useState(false);
  const [note, setNote] = useState('');
  const firstRender = useRef(true);
  const suggestion = useMemo(() => (computed ? suggestSheet(inputs, settings, allSheets, calc) : null), [computed, inputs, settings, allSheets, calc]);

  const skipReset = useRef(false);
  const params = useLocalSearchParams();

  // Wynik pokazujemy dopiero po „Oblicz”; każda zmiana danych chowa go ponownie
  // (poza kwotami wyceny i ceną – te tylko przeliczają widoczny wynik).
  const { pricePerSheet: _p, printPerSheet: _d, printSides: _ps, setupCost: _s, finishingCost: _f, marginPercent: _m, vatPercent: _v, ...jobInputs } = inputs;
  const jobKey = JSON.stringify(jobInputs);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (skipReset.current) {
      skipReset.current = false;
      return;
    }
    setComputed(false);
    setNote('');
  }, [jobKey]);

  // Otwarcie „linku do obliczenia” (np. z forum): wstawiamy dane z adresu i od razu pokazujemy wynik.
  useEffect(() => {
    const parsed = parseCalcLink(params);
    if (!parsed) return;
    const apply = () => {
      const st = useAppStore.getState();
      if (parsed.sheetId && !findSheet(parsed.sheetId, st.sheets)) {
        delete parsed.sheetId;
        delete parsed.customSheet;
      }
      // Format z linku zostaje tylko, gdy zgadza się z wymiarami (w dowolnej orientacji).
      const lf = parsed.formatId ? findFormat(parsed.formatId, st.formats) : undefined;
      const sameSize = lf && ((lf.width === parsed.width && lf.height === parsed.height) || (lf.width === parsed.height && lf.height === parsed.width));
      if (!sameSize) parsed.formatId = null;
      // Bez nazwy formatu w linku rozpoznajemy go po wymiarach (np. 90 × 50 → „Wizytówka 90 × 50”).
      if (!parsed.formatId) parsed.formatId = [...st.formats, ...BUILTIN_FORMATS].find((f) => f.width === parsed.width && f.height === parsed.height)?.id ?? null;
      skipReset.current = true;
      st.loadInputs({ ...st.inputs, ...parsed });
      setComputed(true);
      // Czyścimy adres, żeby odświeżenie strony nie nadpisało późniejszych zmian danymi z linku.
      router.setParams(Object.fromEntries(Object.keys(params).map((k) => [k, undefined])) as never);
    };
    if (useAppStore.persist.hasHydrated()) apply();
    else return useAppStore.persist.onFinishHydration(apply);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Na komputerze Enter = „Oblicz” (tylko gdy ten ekran jest na wierzchu).
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'web' || typeof window === 'undefined') return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key !== 'Enter' || e.ctrlKey || e.metaKey || e.altKey) return;
        const tag = (e.target as HTMLElement | null)?.tagName ?? '';
        if (/^(button|a|textarea)$/i.test(tag) || (e.target as HTMLElement | null)?.getAttribute?.('role') === 'button') return;
        e.preventDefault();
        computeRef.current();
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, []),
  );

  const compute = () => {
    setComputed(true);
    if (settings.autoSave && !calc.issue) saveCurrent(summaryOf(calc, settings));
  };

  const computeRef = useRef(compute);
  computeRef.current = compute;

  const quickFormats = QUICK_FORMAT_IDS.map((id) => findFormat(id, myFormats)!).filter(Boolean);
  const selectedFormat = findFormat(inputs.formatId, myFormats);
  const showExtraFormat = selectedFormat && !QUICK_FORMAT_IDS.includes(selectedFormat.id);

  const customGrammage = !QUICK_GRAMMAGES.includes(inputs.grammage);
  const customBleed = !BLEED_OPTIONS.includes(inputs.bleed);
  const marginTop = calc.sheet.marginTop;
  const customMargin = !MARGIN_TOP_OPTIONS.includes(marginTop);

  const onSave = () => {
    const id = saveCurrent(summaryOf(calc, settings), currentEntryId ? undefined : { star: true });
    if (currentEntryId) toggleStar(id);
  };

  /** Pole „inne” w rzędzie chipów. */
  const otherField = (opts: { value: number; isCustom: boolean; onChange: (v: number) => void; decimals: number; max?: number; label: string; width?: number }) => (
    <NumberField
      value={opts.isCustom ? opts.value : 0}
      onChange={opts.onChange}
      decimals={opts.decimals}
      max={opts.max}
      size="sm"
      pill
      placeholder={t.calc.otherPl}
      accessibilityLabel={`${opts.label}: ${t.calc.otherPl}`}
      format={(n) => (opts.isCustom && n > 0 ? String(Math.round(n * 100) / 100).replace('.', ',') : '')}
      width={opts.width ?? 64}
      on={opts.isCustom}
    />
  );

  const copyResult = () => {
    const saved = currentEntryId ? useAppStore.getState().history.find((h) => h.id === currentEntryId)?.name : '';
    const title = saved || `Obliczenie ${fmtNum(inputs.width, 1)} × ${fmtNum(inputs.height, 1)} mm`;
    copyText(cardText(title, inputs, calc), 'Wynik obliczenia').then(
      (r) => setNote(r === 'copied' ? 'Skopiowano wynik do schowka.' : ''),
      () => setNote('Nie udało się skopiować – użyj karty zlecenia.'),
    );
  };
  const toolMenu = [
    ...(computed && !calc.issue ? [{ label: 'Kopiuj wynik', icon: <DocumentIcon size={20} color={theme.ink} />, onPress: copyResult }] : []),
    { label: 'Wyczyść dane', icon: <RefreshIcon size={20} color={theme.ink} />, onPress: () => useAppStore.getState().newCalculation() },
  ];

  const formatCard = (
    <Card>
      <Label>{t.calc.format}</Label>
      <View style={styles.chips}>
        {quickFormats.map((f) => (
          <Chip key={f.id} label={f.name} on={inputs.formatId === f.id} onPress={() => applyFormat(f)} />
        ))}
        {showExtraFormat && selectedFormat ? <Chip label={selectedFormat.name} on onPress={() => router.push('/pick-format')} /> : null}
        <Chip label={t.calc.more} dashed onPress={() => router.push('/pick-format')} icon={<ChevronDown color={theme.ink} />} />
      </View>
      <View style={styles.sizeRow}>
        <NumberField min={unit.toDisplay(1)} max={unit.toDisplay(10000)} value={unit.toDisplay(inputs.width)} onChange={(v) => setSize(unit.fromDisplay(v), inputs.height)} decimals={unit.digits} accessibilityLabel={`${t.calc.width} ${unit.unit}`} caption={`${t.calc.width} ${unit.unit}`} />
        <Text variant="value" color="muted" style={styles.times}>
          ×
        </Text>
        <NumberField min={unit.toDisplay(1)} max={unit.toDisplay(10000)} value={unit.toDisplay(inputs.height)} onChange={(v) => setSize(inputs.width, unit.fromDisplay(v))} decimals={unit.digits} accessibilityLabel={`${t.calc.height} ${unit.unit}`} caption={`${t.calc.height} ${unit.unit}`} />
      </View>
    </Card>
  );

  const inputsColumn = (
    <>
      {formatCard}

      {/* Nakład | Arkusz – kafelki, dotknięcie otwiera edycję / listę */}
      <View style={styles.twoCol}>
        <ValueTile label={t.calc.quantity} value={fmtInt(inputs.quantity)} unit={t.common.pcs} onPress={() => router.push('/edit-quantity')} accessibilityLabel={t.calc.editQuantity} />
        <ValueTile label={t.calc.sheet} value={calc.sheet.name} sub={unit.fmtSize(calc.sheet.size.width, calc.sheet.size.height)} onPress={() => router.push('/pick-sheet')} accessibilityLabel={t.pickSheet.title} />
      </View>

      {/* Cena za arkusz | Naddatek – kafelki */}
      <View style={styles.twoCol}>
        <ValueTile
          label={t.calc.priceCard}
          value={inputs.pricePerSheet > 0 ? fmtDec(inputs.pricePerSheet, 2) : '—'}
          unit={inputs.pricePerSheet > 0 ? t.settings.pln : undefined}
          muted={!(inputs.pricePerSheet > 0)}
          sub={inputs.pricePerSheet > 0 ? undefined : t.calc.priceHint}
          onPress={() => router.push('/edit-price')}
          accessibilityLabel={t.calc.editPrice}
        />
        <ValueTile
          label={t.calc.wasteCard}
          value={inputs.wastePercent > 0 ? String(inputs.wastePercent).replace('.', ',') : '—'}
          unit={inputs.wastePercent > 0 ? '%' : undefined}
          muted={!(inputs.wastePercent > 0)}
          sub={inputs.wastePercent > 0 ? undefined : t.calc.wasteHint}
          onPress={() => router.push('/edit-waste')}
          accessibilityLabel={t.calc.editWaste}
        />
      </View>

      {/* Papier */}
      <Card>
        <Label>{t.calc.paper}</Label>
        <View style={styles.chips}>
          {QUICK_GRAMMAGES.map((g) => (
            <Chip key={g} label={String(g)} on={inputs.grammage === g} onPress={() => setInput('grammage', g)} />
          ))}
          {otherField({
            value: inputs.grammage,
            isCustom: customGrammage,
            onChange: (v) => setInput('grammage', v),
            decimals: 0,
            max: 1000,
            label: t.calc.paper,
            width: 72,
          })}
        </View>
      </Card>

      {/* Spady | Marginesy */}
      <View style={styles.twoCol}>
        <Card style={styles.col}>
          <Label>{t.calc.bleed(unit.unit)}</Label>
          <View style={styles.chips}>
            {BLEED_OPTIONS.map((b) => (
              <Chip key={b} small label={unit.fmt(b)} on={inputs.bleed === b} onPress={() => setInput('bleed', b)} />
            ))}
            {otherField({
              value: unit.toDisplay(inputs.bleed),
              isCustom: customBleed,
              onChange: (v) => setInput('bleed', unit.fromDisplay(v)),
              decimals: unit.digits,
              max: unit.toDisplay(50),
              label: t.calc.bleed(unit.unit),
            })}
          </View>
        </Card>
        <Card style={styles.col}>
          <Label>{t.calc.margins(unit.unit)}</Label>
          <View style={styles.chips}>
            {MARGIN_TOP_OPTIONS.map((m) => (
              <Chip key={m} small label={unit.fmt(m)} on={marginTop === m} onPress={() => setInput('marginTop', m)} />
            ))}
            {otherField({
              value: unit.toDisplay(marginTop),
              isCustom: customMargin,
              onChange: (v) => setInput('marginTop', unit.fromDisplay(v)),
              decimals: unit.digits,
              max: unit.toDisplay(100),
              label: t.calc.margins(unit.unit),
            })}
          </View>
          <Label style={{ fontSize: 12 }}>{t.calc.marginsSides(unit.fmtWithUnit(calc.sheet.marginSides))}</Label>
        </Card>
      </View>
    </>
  );

  const openCard = () => router.push('/card');

  const resultColumn = (
    <>
      {/* Wynik – po kliknięciu „Oblicz”; całość otwiera kartę zlecenia */}
      {computed ? (
        calc.issue ? (
          <Card>
            <Label>{t.calc.youNeed}</Label>
            <Text variant="hero" color="muted">
              —
            </Text>
            <Text variant="label" color="danger">
              {t.calc.issues[calc.issue]}
            </Text>
          </Card>
        ) : (
          <Pressable
            onPress={openCard}
            accessibilityRole="button"
            accessibilityLabel={`${t.calc.youNeed} ${fmtInt(calc.grossSheets)} ${t.calc.sheetsOf(calc.sheet.name, calc.grossSheets)}. Otwórz kartę zlecenia.`}
            style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.resultPress, { borderColor: hovered ? theme.border : 'transparent', opacity: pressed ? 0.85 : 1 }]}>
            <Card>
              <View style={styles.resultRow}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Label>{t.calc.youNeed}</Label>
                  <Text variant="hero">{fmtInt(calc.grossSheets)}</Text>
                  <ResultLine main={t.calc.sheetsOf(calc.sheet.name, calc.grossSheets)} sub={t.calc.perSheet(calc.ups, calc.utilization).replace(/^\s*·\s*/, '')} />
                  <ResultLine main={t.calc.paperWeight(fmtDec(calc.totalWeightKg, 1))} sub={t.calc.perPiece(fmtDec(calc.pieceWeightG, 1), fmtDec(calc.runWeightKg, 1)).replace(/^\s*·\s*/, '')} />
                  {calc.cost != null ? <ResultLine main={t.calc.cost(fmtDec(calc.cost, 2))} sub={t.calc.costPerPiece(fmtDec(calc.costPerPiece ?? 0, calc.costPerPiece != null && calc.costPerPiece < 0.1 ? 4 : 2)).replace(/^\s*·\s*/, '')} /> : null}
                  {calc.wasteSheets > 0 ? <Label>{t.calc.plusWaste(fmtInt(calc.wasteSheets))}</Label> : null}
                </View>
                <SheetPreview result={calc.imposition} maxWidth={wide ? 150 : 86} maxHeight={wide ? 190 : 120} />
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
        )
      ) : wide ? (
        <Card style={styles.placeholder}>
          <SheetIcon color={theme.muted} size={40} />
          <Text variant="bodySemibold" style={{ textAlign: 'center' }}>
            Wynik pojawi się tutaj
          </Text>
          <Label style={{ textAlign: 'center' }}>Ustaw format, nakład i arkusz po lewej, potem kliknij „Oblicz” albo naciśnij Enter.</Label>
        </Card>
      ) : null}

      {computed && !calc.issue ? (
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
      ) : null}

      {computed && suggestion ? (
        <Card style={styles.between}>
          <View style={{ flex: 1, gap: 2 }}>
            <Label>{t.calc.suggestTitle}</Label>
            <Text variant="bodySemibold">{t.calc.suggestText(suggestion.sheet.name, fmtInt(suggestion.grossSheets), suggestion.savingPercent)}</Text>
          </View>
          <Chip small label={t.library.use} onPress={() => applySheet(suggestion.sheet.id)} accessibilityLabel={`${t.library.use}: ${suggestion.sheet.name}`} />
        </Card>
      ) : null}

      {computed && !calc.issue ? (
        calc.quote ? (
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
        )
      ) : null}

      {computed && !calc.issue ? <QuantityTiers /> : null}

      <View style={styles.actions}>
        {computed ? (
          <>
            <PillButton title={t.calc.card} onPress={openCard} icon={<ChevronRight color={theme.onInk} />} style={{ flex: 1 }} disabled={!!calc.issue} />
            <IconButton accessibilityLabel={starred ? t.calc.saved : t.calc.save} onPress={!calc.issue ? onSave : undefined} bordered size={50}>
              <BookmarkIcon color={theme.ink} filled={starred} />
            </IconButton>
          </>
        ) : (
          <PillButton title={t.calc.compute} onPress={compute} style={{ flex: 1 }} />
        )}
      </View>
      {computed ? (
        <PillButton
          kind="secondary"
          title={t.calc.reset}
          onPress={() => {
            useAppStore.getState().newCalculation();
            setComputed(false);
          }}
        />
      ) : null}
    </>
  );

  return (
    <Screen footer="note" wide header={<ToolHeader active="calc" extra={toolMenu} />}>
      <Columns left={inputsColumn} right={resultColumn} />
    </Screen>
  );
}

/** Linia wyniku: wartość i pod nią szczegóły (bez łamania w pół opisu). */
function ResultLine({ main, sub }: { main: string; sub: string }) {
  return (
    <View style={{ marginTop: 4 }}>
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
    for (const t of STD) if (t >= q / 4 && t <= q * 10 && t !== q) set.add(t);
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
          <View
            key={n}
            style={[
              styles.tierRow,
              {
                borderBottomColor: theme.border,
                backgroundColor: current ? theme.field : 'transparent',
              },
            ]}>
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
  quoteRow: { flexDirection: 'row', gap: spacing.md },
  tierRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderRadius: 6,
  },
  tierCell: { flex: 1, textAlign: 'right' },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    alignItems: 'center',
  },
  sizeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  times: { width: 20, textAlign: 'center', marginTop: 13 },
  between: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  twoCol: { flexDirection: 'row', gap: spacing.md },
  col: { flex: 1, minWidth: 0 },
  resultRow: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  actions: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  resultPress: { borderRadius: 18, borderWidth: 2, margin: -2 },
  openCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12 },
  placeholder: { alignItems: 'center', justifyContent: 'center', gap: spacing.md, paddingVertical: 48, paddingHorizontal: 32 },
  links: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.xs },
});
