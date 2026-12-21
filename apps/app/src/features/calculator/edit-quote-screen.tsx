/** Arkusz dolny: wycena zlecenia – druk, przygotowanie, obróbka, narzut, VAT; podgląd na żywo. */
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CloseIcon } from '@/components/icons';
import { NumberField } from '@/components/number-field';
import { Card, Chip, IconButton, KV, Label, PillButton, Row, Screen, Text } from '@/components/ui';
import { useCalculation } from '@/hooks/use-calculation';
import { CALC_ROUTE } from '@/lib/nav';
import { printLabel } from '@/lib/export';
import { fmtDec, fmtInt, fmtNum, fmtRate, roundMoney, roundRate } from '@/lib/format';
import { useAppStore } from '@/store/app-store';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const VATS = [23, 8, 5, 0];
const zl = (n: number, d = 2) => `${fmtDec(n, d)} zł`;
const money = (n: number) => (n > 0 ? n.toFixed(2).replace('.', ',') : '');
/** Stawki „za arkusz” pokazujemy tak dokładnie, jak je wpisano (do 4 miejsc); kwoty jednorazowe – w groszach. */
const rate = (n: number) => (n > 0 ? fmtRate(n).replace(/\s/g, '') : '');
const PER_SHEET = new Set(['printPerSheet', 'pricePerSheet']);

export function EditQuoteScreen() {
  const theme = useTheme();
  const inputs = useAppStore((s) => s.inputs);
  const { setInput, setSetting } = useAppStore();
  const calc = useCalculation();
  const q = calc.quote;
  const close = () => (router.canGoBack() ? router.back() : router.replace(CALC_ROUTE));

  const field = (label: string, hint: string, key: 'printPerSheet' | 'setupCost' | 'finishingCost' | 'pricePerSheet', unit = 'zł') => (
    <Row title={label} hint={hint}>
      <View style={styles.inline}>
        <NumberField value={inputs[key] ?? 0} onChange={(v) => setInput(key, PER_SHEET.has(key) ? roundRate(v) : roundMoney(v))} decimals={2} max={1_000_000} size="md" width={110} placeholder="0,00" format={PER_SHEET.has(key) ? rate : money} accessibilityLabel={label} />
        <Label>{unit}</Label>
      </View>
    </Row>
  );

  return (
    <Screen
      header={
        <View style={styles.head}>
          <Text variant="headerTitle" accessibilityRole="header" aria-level={1} style={{ fontSize: 18 }}>
            Wycena zlecenia
          </Text>
          <IconButton accessibilityLabel="Zamknij" onPress={close} size={36} style={{ backgroundColor: theme.field }}>
            <CloseIcon color={theme.ink} />
          </IconButton>
        </View>
      }>
      <Label>{`${fmtInt(inputs.quantity)} szt. · ${fmtInt(calc.grossSheets)} ark. ${calc.sheet.name}. Wpisz tylko to, co chcesz policzyć – puste pola się pomija.`}</Label>
      <Card style={{ paddingVertical: 2, gap: 0 }}>
        {field('Papier za arkusz', 'cena zakupu papieru', 'pricePerSheet')}
        <Row title="Druk" hint={inputs.printSides === 2 ? 'awers + rewers – stawka liczona 2 razy' : 'tylko awers'}>
          <View style={styles.chips}>
            <Chip small label="1 strona" on={inputs.printSides !== 2} onPress={() => setInput('printSides', 1)} accessibilityLabel="Druk jednostronny" />
            <Chip small label="2 strony" on={inputs.printSides === 2} onPress={() => setInput('printSides', 2)} accessibilityLabel="Druk dwustronny (awers i rewers)" />
          </View>
        </Row>
        {field('Druk za stronę arkusza', 'stawka za przelot / klik', 'printPerSheet')}
        {field('Przygotowanie', 'płyty, narząd – jednorazowo', 'setupCost')}
        {field('Obróbka', 'cięcie, big, lakier – za całość', 'finishingCost')}
        <Row title="Narzut" hint="% od kosztów">
          <View style={styles.inline}>
            <NumberField value={inputs.marginPercent ?? 0} onChange={(v) => setInput('marginPercent', v)} decimals={1} max={1000} size="md" width={90} placeholder="0" format={(n) => (n > 0 ? String(n).replace('.', ',') : '')} accessibilityLabel="Narzut w procentach" />
            <Label>%</Label>
          </View>
        </Row>
        <Row title="VAT" last>
          <View style={styles.chips}>
            {VATS.map((v) => (
              <Chip key={v} small label={`${v} %`} on={(inputs.vatPercent ?? 23) === v} onPress={() => setInput('vatPercent', v)} />
            ))}
          </View>
        </Row>
      </Card>

      {q ? (
        <Card style={{ gap: 0 }}>
          <KV label="Papier" value={zl(calc.cost ?? 0)} />
          <KV label={printLabel(inputs, calc.grossSheets)} value={zl(q.printCost)} />
          <KV label="Przygotowanie + obróbka" value={zl((inputs.setupCost ?? 0) + (inputs.finishingCost ?? 0))} />
          <KV label="Koszt razem" value={zl(q.totalCost)} />
          <KV label={`Narzut ${fmtNum(inputs.marginPercent ?? 0, 2)} %`} value={zl(q.margin)} />
          <KV label="Cena netto" value={zl(q.net)} />
          <KV label={`VAT ${inputs.vatPercent ?? 23} %`} value={zl(q.vat)} />
          <KV label="Cena brutto" value={zl(q.gross)} />
          <KV label="Za sztukę netto / brutto" value={`${fmtDec(q.netPerPiece, 4)} / ${fmtDec(q.grossPerPiece, 4)} zł`} last />
        </Card>
      ) : (
        <Label>Podaj druk, przygotowanie, obróbkę albo narzut, a pojawi się cena netto i brutto.</Label>
      )}

      <PillButton title="Gotowe" onPress={close} />
      <View style={styles.row2}>
        <PillButton
          kind="secondary"
          title="Zapamiętaj narzut i VAT"
          onPress={() => {
            setSetting('marginPercent', inputs.marginPercent ?? 0);
            setSetting('vatPercent', inputs.vatPercent ?? 23);
          }}
          style={{ flex: 1 }}
        />
        <PillButton
          kind="secondary"
          title="Wyczyść"
          onPress={() => {
            setInput('printPerSheet', 0);
            setInput('printSides', 1);
            setInput('setupCost', 0);
            setInput('finishingCost', 0);
            setInput('marginPercent', 0);
          }}
          style={{ flex: 1 }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  inline: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  chips: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end', flexShrink: 1, maxWidth: 160 },
  row2: { flexDirection: 'row', gap: spacing.sm },
});
