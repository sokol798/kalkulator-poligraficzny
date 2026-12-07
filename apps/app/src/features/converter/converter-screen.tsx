/**
 * Przelicznik: foldery z ikonami (jak foldery formatów). Dotknięcie folderu otwiera dane przeliczenie
 * pod adresem /przelicznik?k=… – działa „wstecz” w przeglądarce i gest cofania na iPhonie.
 */
import { effectiveDpi, fromMm, mmToPx, paperThicknessUm, pxToMm, sheetWeightG, sheetsInKg, toMm, type LengthUnit } from '@printcalc/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CategoryGrid } from '@/components/category-grid';
import { BackIcon } from '@/components/icons';
import { NumberField } from '@/components/number-field';
import { Card, Chip, KV, Label, Screen, SectionLabel, Segmented, Text } from '@/components/ui';
import { ConverterIcon, type ConverterKey } from '@/features/converter/converter-icons';
import { ToolHeader } from '@/features/tools/tool-header';
import { fmtInt, fmtNum } from '@/lib/format';
import { BUILTIN_FORMATS, BUILTIN_SHEETS } from '@/lib/library-data';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const FOLDERS: { key: ConverterKey; label: string; sub: string; hint: string }[] = [
  { key: 'length', label: 'Jednostki', sub: 'mm, cm, cale, punkty', hint: 'Wpisz wartość i wybierz jej jednostkę – reszta przelicza się od razu.' },
  { key: 'pixels', label: 'Piksele i DPI', sub: 'format → px', hint: 'Ile pikseli potrzeba na dany format w wybranej rozdzielczości.' },
  { key: 'photo', label: 'Zdjęcie do druku', sub: 'czy wystarczy?', hint: 'Wpisz rozmiar zdjęcia w pikselach i format, na którym ma być wydrukowane.' },
  { key: 'paper', label: 'Waga papieru', sub: 'kg ↔ arkusze, ryza', hint: 'Ile waży nakład arkuszy i ile arkuszy jest w kilogramach papieru.' },
  { key: 'stack', label: 'Grubość', sub: 'arkusz, stos', hint: 'Szacunkowa grubość arkusza z gramatury i rodzaju papieru.' },
  { key: 'spine', label: 'Grzbiet', sub: 'książki, katalogu', hint: 'Grubość grzbietu z liczby stron i papieru środka – do projektu okładki.' },
  { key: 'area', label: 'Powierzchnia', sub: 'm², banery, oczka', hint: 'Metry kwadratowe, koszt przy cenie za m² i oczka w banerze.' },
  { key: 'scale', label: 'Skalowanie', sub: 'proporcje, %', hint: 'Nowy rozmiar z zachowaniem proporcji i skala w procentach.' },
];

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
const PAPER_SHEETS = ['sh-b1', 'sh-b2', 'sh-b3', 'sh-sra3', 'sh-a3', 'sh-a4'];
const GSMS = [80, 90, 115, 130, 170, 250, 300, 350];
const BULKS = [
  { v: 0.9, label: 'kreda błysk' },
  { v: 1.0, label: 'kreda mat' },
  { v: 1.25, label: 'offset' },
  { v: 1.6, label: 'objętościowy' },
];
const AREA_PRESETS = [
  { label: 'Roll-up 85 × 200', w: 850, h: 2000 },
  { label: 'Baner 2 × 1 m', w: 2000, h: 1000 },
  { label: 'Baner 3 × 1 m', w: 3000, h: 1000 },
  { label: 'B1', w: 700, h: 1000 },
  { label: 'A0', w: 841, h: 1189 },
];

const num = (n: number, d = 2) => fmtNum(n, d);

export function ConverterScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ k?: string }>();
  // Gotowy HTML strony ma listę folderów; folder z adresu włączamy dopiero po starcie (bez błędu hydratacji).
  const [k, setK] = useState<string | undefined>(undefined);
  useEffect(() => setK(params.k), [params.k]);
  const open = FOLDERS.find((f) => f.key === k);

  if (!open) {
    return (
      <Screen footer header={<ToolHeader active="convert" />}>
        <Label>Wybierz, co chcesz przeliczyć.</Label>
        <CategoryGrid folders={FOLDERS.map((f) => ({ key: f.key, label: f.label, sub: f.sub, icon: <ConverterIcon k={f.key} color={theme.muted} /> }))} onOpen={(k) => router.push({ pathname: '/przelicznik', params: { k } })} />
      </Screen>
    );
  }

  const back = () => (router.canGoBack() ? router.back() : router.replace('/przelicznik'));
  return (
    <Screen footer header={<ToolHeader active="convert" />}>
      <Pressable onPress={back} accessibilityRole="button" style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}>
        <BackIcon color={theme.ink} size={14} />
        <Text variant="label">Wszystkie przeliczniki</Text>
      </Pressable>
      <View style={styles.folderHead}>
        <ConverterIcon k={open.key} color={theme.ink} size={26} />
        <Text variant="screenTitle" style={{ flex: 1 }} accessibilityRole="header">
          {open.label}
        </Text>
      </View>
      <Label>{open.hint}</Label>
      {open.key === 'length' ? <LengthTool /> : null}
      {open.key === 'pixels' ? <PixelsTool /> : null}
      {open.key === 'photo' ? <PhotoTool /> : null}
      {open.key === 'paper' ? <PaperTool /> : null}
      {open.key === 'stack' ? <StackTool /> : null}
      {open.key === 'spine' ? <SpineTool /> : null}
      {open.key === 'area' ? <AreaTool /> : null}
      {open.key === 'scale' ? <ScaleTool /> : null}
    </Screen>
  );
}

/* ——— Wspólne pola ——— */

function SizeInputs({ w, h, setW, setH, what, unit = 'mm', max = 10000, decimals = 1 }: { w: number; h: number; setW: (v: number) => void; setH: (v: number) => void; what: string; unit?: string; max?: number; decimals?: number }) {
  return (
    <View style={styles.sizeRow}>
      <NumberField value={w} onChange={setW} min={1} max={max} decimals={decimals} caption={`szerokość ${unit}`} format={unit === 'px' ? fmtInt : undefined} accessibilityLabel={`Szerokość ${what} w ${unit}`} />
      <Text variant="value" color="muted" style={{ marginTop: 13 }}>
        ×
      </Text>
      <NumberField value={h} onChange={setH} min={1} max={max} decimals={decimals} caption={`wysokość ${unit}`} format={unit === 'px' ? fmtInt : undefined} accessibilityLabel={`Wysokość ${what} w ${unit}`} />
    </View>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.between}>
      <Label style={{ flex: 1 }}>{label}</Label>
      {children}
    </View>
  );
}

function useFormatDpi() {
  const [w, setW] = useState(210);
  const [h, setH] = useState(297);
  const [bleed, setBleed] = useState(3);
  const [dpi, setDpi] = useState(300);
  return { w, h, setW, setH, bleed, setBleed, dpi, setDpi, bw: w + 2 * bleed, bh: h + 2 * bleed };
}

function FormatDpiInputs({ f }: { f: ReturnType<typeof useFormatDpi> }) {
  const presetId = BUILTIN_FORMATS.find((x) => QUICK.includes(x.id) && x.width === f.w && x.height === f.h)?.id;
  return (
    <>
      <View style={styles.chips}>
        {QUICK.map((id) => {
          const x = BUILTIN_FORMATS.find((y) => y.id === id);
          if (!x) return null;
          return (
            <Chip
              key={id}
              small
              label={x.category === 'posters' ? `Plakat ${x.name}` : x.category === 'cards' ? `Wizytówka ${x.width} × ${x.height}` : x.name}
              on={presetId === id}
              onPress={() => {
                f.setW(x.width);
                f.setH(x.height);
              }}
            />
          );
        })}
      </View>
      <SizeInputs w={f.w} h={f.h} setW={f.setW} setH={f.setH} what="formatu" />
      <Field label="Spad (mm z każdej strony)">
        <NumberField value={f.bleed} onChange={f.setBleed} decimals={1} max={50} size="sm" width={72} accessibilityLabel="Spad w mm" />
      </Field>
      <Label>Rozdzielczość (DPI)</Label>
      <View style={styles.chips}>
        {DPIS.map((d) => (
          <Chip key={d} small label={String(d)} on={f.dpi === d} onPress={() => f.setDpi(d)} />
        ))}
        <NumberField value={DPIS.includes(f.dpi) ? 0 : f.dpi} onChange={(v) => v > 0 && f.setDpi(v)} decimals={0} max={4800} size="sm" pill placeholder="inne" width={72} format={(n) => (n ? String(n) : '')} accessibilityLabel="Inna rozdzielczość DPI" />
      </View>
    </>
  );
}

function GsmChips({ gsm, setGsm }: { gsm: number; setGsm: (v: number) => void }) {
  return (
    <>
      <Label>Gramatura (g/m²)</Label>
      <View style={styles.chips}>
        {GSMS.map((g) => (
          <Chip key={g} small label={String(g)} on={gsm === g} onPress={() => setGsm(g)} />
        ))}
        <NumberField value={GSMS.includes(gsm) ? 0 : gsm} onChange={(v) => v > 0 && setGsm(v)} decimals={0} max={2000} size="sm" pill placeholder="inna" width={72} format={(n) => (n ? String(n) : '')} accessibilityLabel="Inna gramatura" />
      </View>
    </>
  );
}

function BulkChips({ bulk, setBulk }: { bulk: number; setBulk: (v: number) => void }) {
  return (
    <>
      <Label>Rodzaj papieru</Label>
      <View style={styles.chips}>
        {BULKS.map((b) => (
          <Chip key={b.v} small label={b.label} on={bulk === b.v} onPress={() => setBulk(b.v)} />
        ))}
      </View>
    </>
  );
}

/* ——— Narzędzia ——— */

function LengthTool() {
  const [value, setValue] = useState(210);
  const [unit, setUnit] = useState<LengthUnit>('mm');
  const mm = toMm(value, unit);
  return (
    <Card>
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
  );
}

function PixelsTool() {
  const f = useFormatDpi();
  return (
    <Card>
      <FormatDpiInputs f={f} />
      <View>
        <KV label="Format netto" value={`${fmtInt(mmToPx(f.w, f.dpi))} × ${fmtInt(mmToPx(f.h, f.dpi))} px`} />
        <KV label={`Ze spadem (${num(f.bw, 1)} × ${num(f.bh, 1)} mm)`} value={`${fmtInt(mmToPx(f.bw, f.dpi))} × ${fmtInt(mmToPx(f.bh, f.dpi))} px`} />
        <KV label="Megapiksele (ze spadem)" value={`${num((mmToPx(f.bw, f.dpi) * mmToPx(f.bh, f.dpi)) / 1e6, 1)} MP`} last />
      </View>
    </Card>
  );
}

function PhotoTool() {
  const f = useFormatDpi();
  const [pw, setPw] = useState(4000);
  const [ph, setPh] = useState(3000);
  const best = Math.max(Math.min(effectiveDpi(pw, f.bw), effectiveDpi(ph, f.bh)), Math.min(effectiveDpi(pw, f.bh), effectiveDpi(ph, f.bw)));
  return (
    <>
      <Card>
        <SectionLabel>Zdjęcie</SectionLabel>
        <SizeInputs w={pw} h={ph} setW={setPw} setH={setPh} what="zdjęcia" unit="px" max={200000} decimals={0} />
      </Card>
      <Card>
        <SectionLabel>Wydruk</SectionLabel>
        <FormatDpiInputs f={f} />
      </Card>
      <Card>
        <View>
          <KV label={`Maks. rozmiar przy ${f.dpi} dpi`} value={`${num(pxToMm(pw, f.dpi), 0)} × ${num(pxToMm(ph, f.dpi), 0)} mm`} />
          <KV label={`Efektywne DPI na ${num(f.bw, 1)} × ${num(f.bh, 1)} mm`} value={`${num(best, 0)} dpi`} last />
        </View>
        <Text variant="bodySemibold" color={best >= f.dpi * 0.83 ? 'ink' : 'danger'}>
          {best >= f.dpi
            ? '✓ Wystarczy do druku w tej rozdzielczości.'
            : best >= f.dpi * 0.83
              ? `≈ Na granicy: ${num(best, 0)} z ${f.dpi} dpi – zwykle akceptowalne, ale ostrość może być nieco słabsza.`
              : `✗ Za mała rozdzielczość – zdjęcie zostanie rozciągnięte (${num(best, 0)} z ${f.dpi} dpi).`}
        </Text>
      </Card>
    </>
  );
}

function PaperTool() {
  const [sw, setSw] = useState(707);
  const [sh, setSh] = useState(1000);
  const [gsm, setGsm] = useState(130);
  const [count, setCount] = useState(1000);
  const [kg, setKg] = useState(25);
  const sheetG = sheetWeightG(sw, sh, gsm);
  const preset = BUILTIN_SHEETS.find((x) => PAPER_SHEETS.includes(x.id) && x.width === sw && x.height === sh)?.id;
  return (
    <Card>
      <Label>Arkusz</Label>
      <View style={styles.chips}>
        {PAPER_SHEETS.map((id) => {
          const x = BUILTIN_SHEETS.find((y) => y.id === id);
          if (!x) return null;
          return (
            <Chip
              key={id}
              small
              label={x.name}
              on={preset === id}
              onPress={() => {
                setSw(x.width);
                setSh(x.height);
              }}
            />
          );
        })}
      </View>
      <SizeInputs w={sw} h={sh} setW={setSw} setH={setSh} what="arkusza" />
      <GsmChips gsm={gsm} setGsm={setGsm} />
      <Field label="Arkuszy">
        <NumberField value={count} onChange={setCount} decimals={0} max={10_000_000} size="sm" width={110} format={fmtInt} accessibilityLabel="Liczba arkuszy" />
      </Field>
      <Field label="Kilogramów">
        <NumberField value={kg} onChange={setKg} decimals={2} max={1_000_000} size="sm" width={110} accessibilityLabel="Masa papieru w kg" />
      </Field>
      <View>
        <KV label="1 arkusz" value={`${num(sheetG, 2)} g`} />
        <KV label={`${fmtInt(count)} ark.`} value={`${num((sheetG * count) / 1000, 2)} kg`} />
        <KV label={`${num(kg, 2)} kg`} value={`${fmtInt(sheetsInKg(kg, sw, sh, gsm))} ark.`} />
        <KV label="Ryza (500 ark.)" value={`${num((sheetG * 500) / 1000, 2)} kg`} last />
      </View>
    </Card>
  );
}

function StackTool() {
  const [gsm, setGsm] = useState(130);
  const [bulk, setBulk] = useState(0.9);
  const [count, setCount] = useState(1000);
  const [height, setHeight] = useState(100);
  const thick = paperThicknessUm(gsm, bulk);
  return (
    <Card>
      <GsmChips gsm={gsm} setGsm={setGsm} />
      <BulkChips bulk={bulk} setBulk={setBulk} />
      <Field label="Arkuszy w stosie">
        <NumberField value={count} onChange={setCount} decimals={0} max={10_000_000} size="sm" width={110} format={fmtInt} accessibilityLabel="Liczba arkuszy w stosie" />
      </Field>
      <Field label="Wysokość stosu (mm)">
        <NumberField value={height} onChange={setHeight} decimals={1} max={100_000} size="sm" width={110} accessibilityLabel="Wysokość stosu w mm" />
      </Field>
      <View>
        <KV label="Grubość arkusza" value={`ok. ${num(thick, 0)} µm (${num(thick / 1000, 3)} mm)`} />
        <KV label={`Stos ${fmtInt(count)} ark.`} value={`ok. ${num((thick * count) / 1000, 1)} mm`} />
        <KV label={`Stos ${num(height, 1)} mm`} value={`ok. ${fmtInt(Math.floor((height * 1000) / thick))} ark.`} last />
      </View>
      <Label style={{ fontSize: 12 }}>Grubość = gramatura × wolumen. Wolumen zależy od producenta – dokładną wartość podaje karta katalogowa papieru.</Label>
    </Card>
  );
}

const BINDINGS = [
  { value: 'perfect', label: 'klejona', extra: 0.5 },
  { value: 'hard', label: 'twarda', extra: 3.5 },
  { value: 'saddle', label: 'zeszytowa', extra: 0 },
] as const;

function SpineTool() {
  const [pages, setPages] = useState(120);
  const [gsm, setGsm] = useState(90);
  const [bulk, setBulk] = useState(1.25);
  const [binding, setBinding] = useState<(typeof BINDINGS)[number]['value']>('perfect');
  const b = BINDINGS.find((x) => x.value === binding) ?? BINDINGS[0];
  const block = ((pages / 2) * paperThicknessUm(gsm, bulk)) / 1000;
  const spine = block + b.extra;
  return (
    <Card>
      <Field label="Liczba stron (środek)">
        <NumberField value={pages} onChange={setPages} decimals={0} min={4} max={5000} size="sm" width={110} format={fmtInt} accessibilityLabel="Liczba stron" />
      </Field>
      <GsmChips gsm={gsm} setGsm={setGsm} />
      <BulkChips bulk={bulk} setBulk={setBulk} />
      <Label>Oprawa</Label>
      <Segmented value={binding} onChange={setBinding} options={BINDINGS.map((x) => ({ value: x.value, label: x.label }))} />
      <View>
        <KV label="Kartek" value={fmtInt(Math.ceil(pages / 2))} />
        <KV label="Grubość bloku" value={`ok. ${num(block, 1)} mm`} />
        <KV label={binding === 'saddle' ? 'Grzbiet' : `Grzbiet okładki (${b.label})`} value={binding === 'saddle' ? 'bez grzbietu' : `ok. ${num(spine, 1)} mm`} last />
      </View>
      {binding === 'saddle' && pages % 4 !== 0 ? (
        <Text variant="bodySemibold" color="danger">
          Przy oprawie zeszytowej liczba stron musi być wielokrotnością 4 (np. {Math.ceil(pages / 4) * 4}).
        </Text>
      ) : null}
      {binding === 'saddle' && block > 4 ? <Label>Blok ma ponad 4 mm – przy tej objętości zwykle wybiera się oprawę klejoną.</Label> : null}
      <Label style={{ fontSize: 12 }}>Wynik orientacyjny. Dokładny grzbiet podaje drukarnia po wyborze papieru – warto go potwierdzić przed wysłaniem okładki.</Label>
    </Card>
  );
}

function AreaTool() {
  const [w, setW] = useState(2000);
  const [h, setH] = useState(1000);
  const [qty, setQty] = useState(1);
  const [price, setPrice] = useState(0);
  const [step, setStep] = useState(50);
  const m2 = (w * h) / 1e6;
  const perim = (2 * (w + h)) / 1000;
  const eyelets = Math.max(4, 2 * (Math.ceil(w / (step * 10)) + Math.ceil(h / (step * 10))));
  return (
    <Card>
      <View style={styles.chips}>
        {AREA_PRESETS.map((p) => (
          <Chip
            key={p.label}
            small
            label={p.label}
            on={w === p.w && h === p.h}
            onPress={() => {
              setW(p.w);
              setH(p.h);
            }}
          />
        ))}
      </View>
      <SizeInputs w={w} h={h} setW={setW} setH={setH} what="wydruku" max={100_000} />
      <Field label="Sztuk">
        <NumberField value={qty} onChange={setQty} decimals={0} min={1} max={1_000_000} size="sm" width={110} format={fmtInt} accessibilityLabel="Liczba sztuk" />
      </Field>
      <Field label="Cena za m² (zł, opcjonalnie)">
        <NumberField value={price} onChange={setPrice} decimals={2} max={100_000} size="sm" width={110} placeholder="0,00" format={(n) => (n > 0 ? num(n, 2) : '')} accessibilityLabel="Cena za metr kwadratowy" />
      </Field>
      <Field label="Oczka co (cm)">
        <NumberField value={step} onChange={(v) => v > 0 && setStep(v)} decimals={0} min={10} max={200} size="sm" width={110} accessibilityLabel="Odstęp oczek w cm" />
      </Field>
      <View>
        <KV label="1 sztuka" value={`${num(m2, 3)} m²`} />
        <KV label={`Razem (${fmtInt(qty)} szt.)`} value={`${num(m2 * qty, 2)} m²`} />
        {price > 0 ? <KV label="Koszt" value={`${num(m2 * qty * price, 2)} zł`} /> : null}
        <KV label="Obwód 1 szt. (zgrzew, listwa)" value={`${num(perim, 2)} m`} />
        <KV label={`Oczka co ${step} cm`} value={`ok. ${fmtInt(eyelets)} szt. na sztukę`} last />
      </View>
    </Card>
  );
}

type ScaleMode = 'width' | 'height' | 'percent';

function ScaleTool() {
  const [ow, setOw] = useState(210);
  const [oh, setOh] = useState(297);
  const [mode, setMode] = useState<ScaleMode>('width');
  const [target, setTarget] = useState(500);
  const [pct, setPct] = useState(141.4);
  const ratio = mode === 'width' ? target / ow : mode === 'height' ? target / oh : pct / 100;
  const nw = ow * ratio;
  const nh = oh * ratio;
  return (
    <Card>
      <Label>Oryginał (mm)</Label>
      <SizeInputs w={ow} h={oh} setW={setOw} setH={setOh} what="oryginału" />
      <Label>Znam nową…</Label>
      <Segmented<ScaleMode> value={mode} onChange={setMode} options={[{ value: 'width', label: 'szerokość' }, { value: 'height', label: 'wysokość' }, { value: 'percent', label: 'skalę %' }]} />
      {mode === 'percent' ? (
        <>
          <View style={styles.chips}>
            {[50, 70.7, 141.4, 200].map((p) => (
              <Chip key={p} small label={`${num(p, 1)} %`} on={pct === p} onPress={() => setPct(p)} />
            ))}
          </View>
          <Field label="Skala (%)">
            <NumberField value={pct} onChange={(v) => v > 0 && setPct(v)} decimals={1} max={100_000} size="sm" width={110} accessibilityLabel="Skala w procentach" />
          </Field>
        </>
      ) : (
        <Field label={mode === 'width' ? 'Nowa szerokość (mm)' : 'Nowa wysokość (mm)'}>
          <NumberField value={target} onChange={(v) => v > 0 && setTarget(v)} decimals={1} max={100_000} size="sm" width={110} accessibilityLabel={mode === 'width' ? 'Nowa szerokość w mm' : 'Nowa wysokość w mm'} />
        </Field>
      )}
      <View>
        <KV label="Nowy rozmiar" value={`${num(nw, 1)} × ${num(nh, 1)} mm`} />
        <KV label="Skala" value={`${num(ratio * 100, 1)} %`} />
        <KV label="Proporcje" value={`1 : ${num(oh / ow, 3)}`} last />
      </View>
      <Label style={{ fontSize: 12 }}>Seria A: następny większy format = 141,4 %, mniejszy = 70,7 %.</Label>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
  sizeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  back: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, alignSelf: 'flex-start', minHeight: 36 },
  folderHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
