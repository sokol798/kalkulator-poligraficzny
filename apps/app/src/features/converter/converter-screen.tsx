/** Przelicznik: długości (mm, cm, m, cale, punkty) oraz DPI ↔ piksele dla wybranego formatu. */
import { effectiveDpi, fromMm, mmToPx, pxToMm, toMm, type LengthUnit } from '@printcalc/core';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NumberField } from '@/components/number-field';
import { Card, Chip, KV, Label, Screen, SectionLabel, Segmented, Text } from '@/components/ui';
import { ToolHeader } from '@/features/tools/tool-header';
import { fmtInt, fmtNum } from '@/lib/format';
import { BUILTIN_FORMATS } from '@/lib/library-data';
import { spacing } from '@/theme/tokens';

const UNITS: { value: LengthUnit; label: string; long: string; digits: number }[] = [
  { value: 'mm', label: 'mm', long: 'milimetry', digits: 2 },
  { value: 'cm', label: 'cm', long: 'centymetry', digits: 3 },
  { value: 'm', label: 'm', long: 'metry', digits: 5 },
  { value: 'in', label: 'cal', long: 'cale (″)', digits: 4 },
  { value: 'pt', label: 'pt', long: 'punkty DTP (1/72″)', digits: 2 },
  { value: 'didot', label: 'Didot', long: 'punkty Didota', digits: 2 },
];

const QUICK = ['f-a6', 'f-a5', 'f-a4', 'f-a3', 'f-a2', 'f-wiz', 'f-poczt', 'f-plakat-b2'];
const DPIS = [72, 150, 300, 600];

const num = (n: number, d = 2) => fmtNum(n, d);

export function ConverterScreen() {
  // ——— Długość ———
  const [value, setValue] = useState(210);
  const [unit, setUnit] = useState<LengthUnit>('mm');
  const mm = toMm(value, unit);

  // ——— DPI ↔ px ———
  const [w, setW] = useState(210);
  const [h, setH] = useState(297);
  const [bleed, setBleed] = useState(3);
  const [dpi, setDpi] = useState(300);
  const presetId = BUILTIN_FORMATS.find((f) => QUICK.includes(f.id) && f.width === w && f.height === h)?.id;
  const bw = w + 2 * bleed;
  const bh = h + 2 * bleed;

  // ——— Zdjęcie → format ———
  const [pw, setPw] = useState(4000);
  const [ph, setPh] = useState(3000);
  const maxW = pxToMm(pw, dpi);
  const maxH = pxToMm(ph, dpi);
  const fitDpi = Math.min(effectiveDpi(pw, bw), effectiveDpi(ph, bh));
  const fitDpiRot = Math.min(effectiveDpi(pw, bh), effectiveDpi(ph, bw));
  const bestFit = Math.max(fitDpi, fitDpiRot);

  return (
    <Screen footer header={<ToolHeader active="convert" />}>
      {/* Długość */}
      <Card>
        <SectionLabel>Jednostki długości</SectionLabel>
        <View style={styles.row}>
          <NumberField value={value} onChange={setValue} decimals={4} max={1_000_000} accessibilityLabel="Wartość do przeliczenia" />
        </View>
        <Segmented<LengthUnit> value={unit} onChange={setUnit} options={UNITS.map((u) => ({ value: u.value, label: u.label }))} />
        <View>
          {UNITS.map((u, i) => (
            <KV key={u.value} label={u.long} value={`${num(fromMm(mm, u.value), u.digits)} ${u.label}`} last={i === UNITS.length - 1} />
          ))}
        </View>
        <Label style={{ fontSize: 12 }}>1 cal = 25,4 mm · 1 pt DTP = 1/72 cala ≈ 0,3528 mm · 1 pt Didota ≈ 0,3761 mm (12 pt = 1 cycero)</Label>
      </Card>

      {/* DPI ↔ px */}
      <Card>
        <SectionLabel>DPI ↔ piksele dla formatu</SectionLabel>
        <View style={styles.chips}>
          {QUICK.map((id) => {
            const f = BUILTIN_FORMATS.find((x) => x.id === id);
            if (!f) return null;
            return (
              <Chip
                key={id}
                small
                label={f.category === 'posters' ? `Plakat ${f.name}` : f.category === 'cards' ? `Wizytówka ${f.width} × ${f.height}` : f.name}
                on={presetId === id}
                onPress={() => {
                  setW(f.width);
                  setH(f.height);
                }}
              />
            );
          })}
        </View>
        <View style={styles.sizeRow}>
          <NumberField value={w} onChange={setW} min={1} max={10000} decimals={1} caption="szerokość mm" accessibilityLabel="Szerokość formatu w mm" />
          <Text variant="value" color="muted" style={{ marginTop: 13 }}>
            ×
          </Text>
          <NumberField value={h} onChange={setH} min={1} max={10000} decimals={1} caption="wysokość mm" accessibilityLabel="Wysokość formatu w mm" />
        </View>
        <View style={styles.between}>
          <Label>Spad (mm z każdej strony)</Label>
          <NumberField value={bleed} onChange={setBleed} decimals={1} max={50} size="sm" width={72} accessibilityLabel="Spad w mm" />
        </View>
        <Label>Rozdzielczość (DPI)</Label>
        <View style={styles.chips}>
          {DPIS.map((d) => (
            <Chip key={d} small label={String(d)} on={dpi === d} onPress={() => setDpi(d)} />
          ))}
          <NumberField value={DPIS.includes(dpi) ? 0 : dpi} onChange={(v) => v > 0 && setDpi(v)} decimals={0} max={4800} size="sm" pill placeholder="inne" width={72} format={(n) => (n ? String(n) : '')} accessibilityLabel="Inna rozdzielczość DPI" />
        </View>
        <View>
          <KV label="Format netto" value={`${fmtInt(mmToPx(w, dpi))} × ${fmtInt(mmToPx(h, dpi))} px`} />
          <KV label={`Ze spadem (${num(bw, 1)} × ${num(bh, 1)} mm)`} value={`${fmtInt(mmToPx(bw, dpi))} × ${fmtInt(mmToPx(bh, dpi))} px`} />
          <KV label="Megapiksele (ze spadem)" value={`${num((mmToPx(bw, dpi) * mmToPx(bh, dpi)) / 1e6, 1)} MP`} last />
        </View>
      </Card>

      {/* Zdjęcie → format */}
      <Card>
        <SectionLabel>Czy zdjęcie wystarczy?</SectionLabel>
        <Label>Wpisz rozmiar zdjęcia w pikselach. Liczymy dla formatu i rozdzielczości z karty wyżej.</Label>
        <View style={styles.sizeRow}>
          <NumberField value={pw} onChange={setPw} min={1} max={200000} decimals={0} caption="szerokość px" format={fmtInt} accessibilityLabel="Szerokość zdjęcia w pikselach" />
          <Text variant="value" color="muted" style={{ marginTop: 13 }}>
            ×
          </Text>
          <NumberField value={ph} onChange={setPh} min={1} max={200000} decimals={0} caption="wysokość px" format={fmtInt} accessibilityLabel="Wysokość zdjęcia w pikselach" />
        </View>
        <View>
          <KV label={`Maks. rozmiar przy ${dpi} dpi`} value={`${num(maxW, 0)} × ${num(maxH, 0)} mm`} />
          <KV label={`Efektywne DPI na ${num(bw, 1)} × ${num(bh, 1)} mm`} value={`${num(bestFit, 0)} dpi`} last />
        </View>
        <Text variant="bodySemibold" color={bestFit >= dpi * 0.83 ? 'ink' : 'danger'}>
          {bestFit >= dpi
            ? '✓ Wystarczy do druku w tej rozdzielczości.'
            : bestFit >= dpi * 0.83
              ? `≈ Na granicy: ${num(bestFit, 0)} z ${dpi} dpi – zwykle akceptowalne, ale ostrość może być nieco słabsza.`
              : `✗ Za mała rozdzielczość – zdjęcie zostanie rozciągnięte (${num(bestFit, 0)} z ${dpi} dpi).`}
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
  sizeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
});
