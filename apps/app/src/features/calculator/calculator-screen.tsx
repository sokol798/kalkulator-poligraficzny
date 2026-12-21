import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { ChevronDown, ChevronRight, RefreshIcon } from '@/components/icons';
import { NumberField } from '@/components/number-field';
import { ValueTile } from '@/components/value-tile';
import { Card, Chip, Label, PillButton, Screen, SectionLabel, Segmented, Text } from '@/components/ui';
import { hasMemberAccess } from '@/features/account/members';
import { ToolHeader } from '@/features/tools/tool-header';
import { summaryOf } from '@/features/calculator/use-auto-save';
import { layoutUps, useCalculation } from '@/hooks/use-calculation';
import { useUnit } from '@/hooks/use-unit';
import { useWide } from '@/hooks/use-wide';
import { t } from '@/i18n/pl';
import { parseCalcLink } from '@/lib/calc-link';
import { fmtInt, fmtRate } from '@/lib/format';
import { BLEED_OPTIONS, BUILTIN_FORMATS, MARGIN_SIDES_OPTIONS, MARGIN_TOP_OPTIONS, QUICK_FORMAT_IDS, QUICK_GRAMMAGES } from '@/lib/library-data';
import { RESULT_ROUTE } from '@/lib/nav';
import { findFormat, findSheet, useAppStore, type LayoutMode } from '@/store/app-store';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

/** Dane do obliczenia w jednej kolumnie; „Oblicz” otwiera wynik na osobnej stronie (/wynik). */
export function CalculatorScreen() {
  const theme = useTheme();
  const unit = useUnit();
  const inputs = useAppStore((s) => s.inputs);
  const settings = useAppStore((s) => s.settings);
  const myFormats = useAppStore((s) => s.formats);
  const { setInput, setSize, applyFormat, saveCurrent } = useAppStore();
  const calc = useCalculation();
  const wide = useWide();
  // Błąd danych (np. użytek większy niż arkusz) pokazujemy tutaj – wynik otwiera się na osobnej stronie.
  const [showIssue, setShowIssue] = useState(false);
  const params = useLocalSearchParams();

  const { pricePerSheet: _p, printPerSheet: _d, printSides: _ps, setupCost: _s, finishingCost: _f, marginPercent: _m, vatPercent: _v, ...jobInputs } = inputs;
  const jobKey = JSON.stringify(jobInputs);
  useEffect(() => setShowIssue(false), [jobKey]);

  // Otwarcie „linku do obliczenia” (np. z forum): wstawiamy dane z adresu i od razu otwieramy wynik.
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
      st.loadInputs({ ...st.inputs, ...parsed });
      // Czyścimy adres, żeby powrót do kalkulatora nie wczytał danych z linku ponownie.
      router.setParams(Object.fromEntries(Object.keys(params).map((k) => [k, undefined])) as never);
      router.push(RESULT_ROUTE);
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
      // Faza przechwytywania: pole tekstowe zatrzymuje Enter dla siebie, więc zwykły nasłuch go nie widział
      // (trzeba było nacisnąć dwa razy).
      window.addEventListener('keydown', onKey, true);
      return () => window.removeEventListener('keydown', onKey, true);
    }, []),
  );

  const compute = () => {
    if (calc.issue) {
      setShowIssue(true);
      return;
    }
    if (settings.autoSave && hasMemberAccess()) saveCurrent(summaryOf(calc, settings), { auto: true });
    router.push(RESULT_ROUTE);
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
  const marginSides = calc.sheet.marginSides;
  const customSides = !MARGIN_SIDES_OPTIONS.includes(marginSides);

  /** Pole „inne” w rzędzie chipów. */
  const otherField = (opts: { value: number; isCustom: boolean; onChange: (v: number) => void; decimals: number; min?: number; max?: number; label: string; width?: number }) => (
    <NumberField
      value={opts.isCustom ? opts.value : 0}
      onChange={opts.onChange}
      decimals={opts.decimals}
      min={opts.min}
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

  const toolMenu = [{ label: 'Wyczyść dane', icon: <RefreshIcon size={20} color={theme.ink} />, onPress: () => useAppStore.getState().newCalculation() }];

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

  // Spady i marginesy w jednej karcie: trzy podpisane rzędy (na szerokim ekranie obok siebie, na telefonie pod sobą).
  // Każda wartość ma własny podpis i własne chipy – nic nie wygląda jak wspólna liczba dla kilku krawędzi.
  const choiceRow = (opts: { title: string; hint: string; options: number[]; value: number; isCustom: boolean; onChange: (v: number) => void; max: number }) => (
    <View style={wide ? styles.col : undefined}>
      <Text variant="small" numberOfLines={1}>
        {opts.title}
      </Text>
      <Text variant="small" color="muted" numberOfLines={1} style={styles.rowHint}>
        {opts.hint}
      </Text>
      <View style={styles.chips}>
        {opts.options.map((v) => (
          <Chip key={v} small label={unit.fmt(v)} on={opts.value === v} onPress={() => opts.onChange(v)} accessibilityLabel={`${opts.title}: ${unit.fmtWithUnit(v)}`} />
        ))}
        {otherField({
          value: unit.toDisplay(opts.value),
          isCustom: opts.isCustom,
          onChange: (v) => opts.onChange(unit.fromDisplay(v)),
          decimals: unit.digits,
          max: unit.toDisplay(opts.max),
          label: opts.title,
        })}
      </View>
    </View>
  );
  const marginsCard = (
    <Card>
      <Label>{t.calc.bleedMargins(unit.unit)}</Label>
      <View style={wide ? styles.threeCol : styles.rows}>
        {choiceRow({ title: t.calc.bleed, hint: t.calc.bleedHint, options: BLEED_OPTIONS, value: inputs.bleed, isCustom: customBleed, onChange: (v) => setInput('bleed', v), max: 50 })}
        {choiceRow({ title: t.calc.marginTop, hint: t.calc.marginTopHint, options: MARGIN_TOP_OPTIONS, value: marginTop, isCustom: customMargin, onChange: (v) => setInput('marginTop', v), max: 100 })}
        {choiceRow({ title: t.calc.marginSides, hint: t.calc.marginSidesHint, options: MARGIN_SIDES_OPTIONS, value: marginSides, isCustom: customSides, onChange: (v) => setInput('marginSides', v), max: 100 })}
      </View>
    </Card>
  );

  // Ułożenie: proste (jeden kierunek) albo mieszane (część obrócona). Liczbę użytków pokazuje wynik.
  const layout: LayoutMode = inputs.layout === 'simple' ? 'simple' : 'mixed';
  const fit = layoutUps(inputs, calc.sheet);
  const layoutCard = (
    <Card>
      <Label>{t.calc.arrange}</Label>
      <Segmented<LayoutMode>
        value={layout}
        onChange={(v) => setInput('layout', v)}
        options={[
          { value: 'simple', label: t.calc.arrangeSimple },
          { value: 'mixed', label: t.calc.arrangeMixed },
        ]}
      />
      {fit.mixed === 0 && inputs.width > 0 && inputs.height > 0 ? (
        <Text variant="small" color="danger">
          {t.calc.noFit}
        </Text>
      ) : (
        <Label style={styles.hint}>{fit.simple === fit.mixed ? t.calc.arrangeSame : layout === 'simple' ? (fit.mixed > fit.simple ? t.calc.arrangeSimpleMore : t.calc.arrangeSimpleHint) : t.calc.arrangeMixedHint}</Label>
      )}
    </Card>
  );

  const form = (
    <>
      {formatCard}

      {/* Nakład | Arkusz – kafelki, dotknięcie otwiera edycję / listę */}
      <View style={styles.twoCol}>
        <ValueTile label={t.calc.quantity} value={fmtInt(inputs.quantity)} unit={t.common.pcs} onPress={() => router.push('/edit-quantity')} accessibilityLabel={t.calc.editQuantity} />
        <ValueTile label={t.calc.sheet} value={calc.sheet.name} sub={unit.fmtSize(calc.sheet.size.width, calc.sheet.size.height)} onPress={() => router.push('/pick-sheet')} accessibilityLabel={t.pickSheet.title} />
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
            // Najlżejsze papiery (bibułka) mają kilkanaście g/m² – zero dawałoby wagę 0 kg bez ostrzeżenia.
            min: 10,
            max: 1000,
            label: t.calc.paper,
            width: 72,
          })}
        </View>
      </Card>

      {marginsCard}

      {layoutCard}

      {/* Opcjonalne: cena za arkusz | naddatek – te same kafelki co nakład i arkusz */}
      <SectionLabel>{t.calc.optional}</SectionLabel>
      <View style={styles.twoCol}>
        <ValueTile
          label={t.calc.priceCard}
          value={inputs.pricePerSheet > 0 ? fmtRate(inputs.pricePerSheet) : '—'}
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

      {showIssue && calc.issue ? (
        <Card accessibilityLiveRegion="polite" aria-live="polite">
          <Text variant="label" color="danger">
            {t.calc.issues[calc.issue]}
          </Text>
        </Card>
      ) : null}
      <PillButton title={t.calc.compute} onPress={compute} icon={<ChevronRight color={theme.onInk} />} />
      {wide ? <Label style={{ textAlign: 'center' }}>Wynik otworzy się na osobnej stronie. Możesz też nacisnąć Enter.</Label> : null}
    </>
  );

  return (
    <Screen footer="note" wide="medium" header={<ToolHeader active="calc" extra={toolMenu} />}>
      {/* Jeden ciąg od najważniejszego: format, nakład i arkusz, papier, spady i marginesy, ułożenie, opcje. */}
      {form}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
  sizeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  times: { width: 20, textAlign: 'center', marginTop: 13 },
  twoCol: { flexDirection: 'row', gap: spacing.md },
  col: { flex: 1, minWidth: 0 },
  threeCol: { flexDirection: 'row', gap: spacing.lg },
  rows: { gap: spacing.md },
  rowHint: { fontSize: 12, marginBottom: spacing.sm },
  hint: { fontSize: 12 },
});
