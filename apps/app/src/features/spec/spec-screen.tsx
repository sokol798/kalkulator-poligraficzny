/**
 * Generator specyfikacji pliku do druku w trzech krokach: produkt (także własny), format i druk
 * (technika, papier, kolory, zadruk, folia, dodatki, liczba stron, program).
 * Wynik: rysunek spadu i pola bezpiecznego z trzema wymiarami, krótkie kafelki „Plik do druku”
 * (kolory, rozdzielczość, format, profil, czerń, strony), reszta pod „Więcej szczegółów” i uwagi.
 * PDF, kopiowany tekst i e-mail zawierają pełną listę.
 */
import { mmToPx } from '@printcalc/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Linking, Platform, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { CategoryIcon } from '@/components/category-icons';
import { Columns } from '@/components/columns';
import { CheckIcon, ChevronDown, PlusIcon, RefreshIcon } from '@/components/icons';
import { NumberField } from '@/components/number-field';
import { TextField } from '@/components/text-field';
import { Card, Chip, Label, PillButton, Screen, SectionLabel, Segmented, Text } from '@/components/ui';
import { SITE } from '@/config/site';
import { COLORS, CATEGORY_SPEC, CUSTOM_SPEC, EXTRAS, LAMINATIONS, LAMINATION_NOTES, METHODS, PAPERS, SIDES, SOFTWARE, colorCode, colorRules, exportHint, type ColorKind, type Extra, type Lamination, type PaperKind, type PrintMethod, type Sides, type Software } from '@/features/spec/spec-data';
import { MembersGate } from '@/features/account/members-gate';
import { useMemberAccess } from '@/features/account/members';
import { ToolHeader } from '@/features/tools/tool-header';
import { companyHeader, companyHtml, copyText, printHtml } from '@/lib/export';
import { fmtInt, fmtNum, plural } from '@/lib/format';
import { BUILTIN_FORMATS, type LibraryFormat } from '@/lib/library-data';
import { CALC_ROUTE } from '@/lib/nav';
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/lib/product-formats';
import { useAppStore } from '@/store/app-store';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

type ProductKey = ProductCategory | 'custom';
/** Najczęściej zamawiane – widoczne od razu; reszta po „Więcej”. */
const POPULAR: ProductCategory[] = ['leaflets', 'cards', 'posters', 'folded', 'books', 'labels'];
const FORMATS_SHOWN = 8;

interface SpecRow {
  label: string;
  value: string;
}

/** Dodatki zaznaczane od razu dla produktów, które prawie zawsze ich wymagają. */
const DEFAULT_EXTRAS: Partial<Record<ProductKey, Extra[]>> = { packaging: ['diecut', 'crease'], folders: ['diecut', 'crease'] };
const EXTRA_KEYS = EXTRAS.map((e) => e.value);
const FILE_NAME_LABEL = 'Nazwa pliku';
const TILE_GAP = 8;

/** Specyfikacja jest dla zalogowanych (gdy konta są włączone) – osoba bez konta widzi zachętę do logowania. */
export function SpecScreen() {
  const access = useMemberAccess();
  // Link do specyfikacji: parametry zostają w adresie, więc po zalogowaniu otworzy się właśnie ta specyfikacja.
  const fromLink = useLocalSearchParams<{ c?: string }>().c != null;
  if (access === 'granted') return <SpecTool />;
  // Do chwili odczytania stanu konta strona jest pusta (tak jak w gotowym HTML) – zalogowanej osobie nie miga zachęta.
  return (
    <Screen footer wide header={<ToolHeader active="spec" />}>
      {access === 'locked' ? <MembersGate feature="spec" note={fromLink ? 'Po zalogowaniu zobaczysz specyfikację z tego linku.' : undefined} /> : null}
    </Screen>
  );
}

function SpecTool() {
  const theme = useTheme();
  const [category, setCategory] = useState<ProductKey>('leaflets');
  const [customName, setCustomName] = useState('');
  const formats = useMemo(() => (category === 'custom' ? [] : BUILTIN_FORMATS.filter((f) => f.category === category)), [category]);
  const [formatId, setFormatId] = useState<string | null>('f-a5');
  const [w, setW] = useState(148);
  const [h, setH] = useState(210);
  const cs = category === 'custom' ? CUSTOM_SPEC : CATEGORY_SPEC[category];
  const [bleed, setBleed] = useState(cs.bleed);
  const [safe, setSafe] = useState(cs.safe);
  const [method, setMethod] = useState<PrintMethod>(cs.method);
  const [paper, setPaper] = useState<PaperKind>(cs.paper);
  const [colors, setColors] = useState<ColorKind>('cmyk');
  const [sides, setSides] = useState<Sides>(cs.sides);
  const [pantones, setPantones] = useState(1);
  const [lamination, setLamination] = useState<Lamination>('none');
  const [extras, setExtras] = useState<Extra[]>([]);
  const [pages, setPages] = useState(48);
  const [software, setSoftware] = useState<Software>('any');
  const [allProducts, setAllProducts] = useState(false);
  const [allFormats, setAllFormats] = useState(false);
  const [msg, setMsg] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [factsWidth, setFactsWidth] = useState(0);
  // Na wąskim telefonie (do 375 px) „Soft touch” nie mieści się w przełączniku – tam krótsza nazwa.
  const { width: windowWidth } = useWindowDimensions();
  const laminationOptions = windowWidth > 0 && windowWidth < 390 ? LAMINATIONS.map((l) => (l.value === 'soft' ? { ...l, label: 'Soft' } : l)) : LAMINATIONS;

  // Otwarcie linku do specyfikacji: ustawiamy produkt, format, spady, margines i druk z adresu.
  const params = useLocalSearchParams<{ c?: string; n?: string; w?: string; h?: string; b?: string; s?: string; m?: string; p?: string; f?: string; k?: string; d?: string; pc?: string; fo?: string; x?: string; pg?: string; sw?: string }>();
  useEffect(() => {
    const c = params.c as ProductKey | undefined;
    if (!c || !(c === 'custom' || PRODUCT_CATEGORIES.some((x) => x.key === c && x.key !== 'iso'))) return;
    const n = (v: string | undefined, min: number, max: number, def: number) => {
      const x = Number(v);
      return Number.isFinite(x) && x >= min && x <= max ? x : def;
    };
    const d = c === 'custom' ? CUSTOM_SPEC : CATEGORY_SPEC[c];
    setCategory(c);
    if (c === 'custom') setCustomName(String(params.n ?? '').slice(0, 60));
    setW(n(params.w, 1, 10000, 148));
    setH(n(params.h, 1, 10000, 210));
    setBleed(n(params.b, 0, 50, d.bleed));
    setSafe(n(params.s, 0, 200, d.safe));
    if (params.m === 'offset' || params.m === 'digital' || params.m === 'large') setMethod(params.m);
    if (params.p === 'coated' || params.p === 'uncoated') setPaper(params.p);
    if (params.k === 'cmyk' || params.k === 'bw' || params.k === 'pantone') setColors(params.k);
    if (params.d === '1' || params.d === '2') setSides(Number(params.d) as Sides);
    setPantones(n(params.pc, 1, 4, 1));
    if (LAMINATIONS.some((l) => l.value === params.fo)) setLamination(params.fo as Lamination);
    setExtras(String(params.x ?? '').split(',').filter((e): e is Extra => EXTRA_KEYS.includes(e as Extra)));
    setPages(n(params.pg, 4, 2000, 48));
    if (SOFTWARE.some((x) => x.value === params.sw)) setSoftware(params.sw as Software);
    const f = BUILTIN_FORMATS.find((x) => x.id === params.f && x.category === c);
    setFormatId(f ? f.id : null);
    if (c !== 'custom' && !POPULAR.includes(c)) setAllProducts(true);
    router.setParams({ c: undefined, n: undefined, w: undefined, h: undefined, b: undefined, s: undefined, m: undefined, p: undefined, f: undefined, k: undefined, d: undefined, pc: undefined, fo: undefined, x: undefined, pg: undefined, sw: undefined } as never);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = formats.find((f) => f.id === formatId);
  const productName = category === 'custom' ? customName.trim() || 'Produkt własny' : (PRODUCT_CATEGORIES.find((c) => c.key === category)?.label ?? '');
  const formatName = selected ? selected.name : 'własny wymiar';
  const rules = colorRules(method, paper, colors);

  const pickCategory = (c: ProductKey) => {
    setCategory(c);
    setAllFormats(false);
    const d = c === 'custom' ? CUSTOM_SPEC : CATEGORY_SPEC[c];
    setBleed(d.bleed);
    setSafe(d.safe);
    setMethod(d.method);
    setSides(d.sides);
    setPaper(d.paper);
    setExtras(DEFAULT_EXTRAS[c] ?? []);
    const first = c === 'custom' ? undefined : BUILTIN_FORMATS.find((f) => f.category === c);
    if (first) pickFormat(first);
    else setFormatId(null);
  };
  const pickFormat = (f: LibraryFormat) => {
    setFormatId(f.id);
    setW(f.width);
    setH(f.height);
  };

  const bw = w + 2 * bleed;
  const bh = h + 2 * bleed;
  const sw = Math.max(0, w - 2 * safe);
  const sh = Math.max(0, h - 2 * safe);
  // Nazwa pliku bez polskich znaków i spacji – bezpieczna dla systemów drukarni.
  const ascii = (x: string) => x.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/Ł/g, 'L');
  const slug = ascii(productName.split(' ')[0]!.toLowerCase()).replace(/[^a-z0-9]+/g, '') || 'produkt';
  const fileName = `${slug}_${String(w).replace('.', '-')}x${String(h).replace('.', '-')}mm_spad${String(bleed).replace('.', '-')}_${colors === 'bw' ? 'K' : 'CMYK'}.pdf`;
  const methodLabel = METHODS.find((m) => m.value === method)!.label;
  const paperLabel = method !== 'large' ? PAPERS.find((p) => p.value === paper)!.label.toLowerCase() : '';
  const code = colorCode(colors, sides, pantones);
  const isBook = category === 'books';
  const lam = method !== 'large' ? lamination : 'none';
  const lamLabel = LAMINATIONS.find((l) => l.value === lam)!.label.toLowerCase();
  const chosenExtras = EXTRAS.filter((e) => extras.includes(e.value));
  const spots = [...(colors === 'pantone' ? [`Pantone ×${pantones}`] : []), ...chosenExtras.filter((e) => e.spot).map((e) => e.spot!)];
  const blank = isBook && pages % 4 ? 4 - (pages % 4) : 0;
  const pagesText = isBook
    ? `wnętrze: ${pages} ${plural(pages, 'strona', 'strony', 'stron')} po kolei (pojedyncze strony)${blank ? ` – dodaj ${blank} ${plural(blank, 'pustą', 'puste', 'pustych')} do wielokrotności 4` : ''}; okładka osobno jako rozkładówka`
    : sides === 1
      ? '1 strona'
      : category === 'folded'
        ? '2 strony: zewnętrzna i wewnętrzna'
        : '2 strony w jednym PDF: awers, rewers';
  const pagesShort = isBook ? `${pages}${blank ? ` + ${blank} ${plural(blank, 'pusta', 'puste', 'pustych')}` : ''} + okładka` : sides === 1 ? '1 strona' : category === 'folded' ? '2: zewnętrzna i wewnętrzna' : '2: awers i rewers';
  // Lakier UV, złocenie, wykrojnik itp. to kolory dodatkowe – wtedy nie piszemy „bez kolorów dodatkowych”.
  const finishSpots = chosenExtras.some((e) => e.spot);
  const colorText =
    colors === 'bw'
      ? 'tylko czerń (K) lub skala szarości'
      : colors === 'pantone'
        ? `CMYK + ${pantones} Pantone jako kolory dodatkowe`
        : method === 'large'
          ? 'CMYK (część drukarni przyjmie RGB)'
          : finishSpots
            ? 'CMYK, bez RGB; kolory dodatkowe tylko na wykończenia (lista niżej)'
            : 'CMYK, bez RGB i kolorów dodatkowych';
  const swLabel = SOFTWARE.find((x) => x.value === software)!.label;
  const howToExport = exportHint(software, bleed, rules.pdf, rules.dpi, colors);
  const withPx = software === 'photoshop' || software === 'canva' || software === 'affinity';

  const printText = `${methodLabel}${paperLabel ? ` · ${paperLabel}` : ''}${lam !== 'none' ? ` · folia ${lamLabel}` : ''}`;
  const colorShort = colors === 'bw' ? 'Czerń (K)' : colors === 'pantone' ? `CMYK + ${pantones} Pantone` : 'CMYK';
  const pxSize = `${fmtInt(mmToPx(bw, rules.dpi))} × ${fmtInt(mmToPx(bh, rules.dpi))} px`;

  // Na ekranie: tylko najważniejsze ustawienia, każde w jednym krótkim kafelku.
  const facts: SpecRow[] = [
    { label: 'Kolory', value: `${colorShort} · ${code}` },
    { label: 'Rozdzielczość', value: rules.dpiShort },
    { label: 'Format pliku', value: rules.pdfShort },
    { label: 'Profil ICC', value: rules.profileShort },
    { label: 'Czarny tekst', value: rules.blackShort },
    { label: 'Strony', value: pagesShort },
    ...(withPx ? [{ label: `Piksele (${rules.dpi} dpi)`, value: pxSize }] : []),
    ...(spots.length ? [{ label: 'Kolory dodatkowe', value: spots.join(', ') }] : []),
  ];
  // Rzadziej potrzebne – zwinięte pod „Więcej szczegółów”.
  const details: SpecRow[] = [
    { label: 'Limit farby (TAC)', value: rules.tac },
    { label: 'Czerń', value: `${rules.blackText}, ${rules.richBlack}` },
    { label: 'Zdjęcia i grafika', value: rules.dpiText },
    { label: 'Format pliku', value: rules.pdf },
    { label: 'Profil ICC', value: rules.profile },
    ...(isBook ? [{ label: 'Strony', value: pagesText }] : []),
    { label: FILE_NAME_LABEL, value: fileName },
  ];
  // Pełna lista do PDF, kopiowanego tekstu i e-maila.
  const rows: SpecRow[] = [
    { label: 'Druk', value: `${printText} · ${code}` },
    { label: 'Kolory', value: colorText },
    { label: 'Format pliku', value: rules.pdf },
    { label: 'Profil ICC', value: rules.profile },
    { label: 'Limit farby', value: rules.tac },
    { label: 'Czerń', value: `${rules.blackText}, ${rules.richBlack}` },
    { label: 'Zdjęcia', value: rules.dpiText },
    ...(withPx ? [{ label: `Wymiar w ${rules.dpi} dpi`, value: pxSize }] : []),
    { label: 'Strony', value: pagesText },
    ...(spots.length ? [{ label: 'Kolory dodatkowe', value: spots.join(', ') }] : []),
    { label: FILE_NAME_LABEL, value: fileName },
    ...(howToExport ? [{ label: `Eksport (${swLabel})`, value: howToExport }] : []),
  ];
  const notes = [...cs.notes, ...(LAMINATION_NOTES[lam] ? [LAMINATION_NOTES[lam]!] : []), ...chosenExtras.map((e) => e.note), ...(colors === 'pantone' ? ['Kolory Pantone nazwij dokładnie jak we wzorniku (np. PANTONE 186 C) i nie zamieniaj ich na CMYK.'] : [])];
  const dims: SpecRow[] = [
    { label: 'Plik ze spadem', value: `${fmtNum(bw, 1)} × ${fmtNum(bh, 1)} mm` },
    { label: 'Format netto', value: `${fmtNum(w, 1)} × ${fmtNum(h, 1)} mm${selected?.round ? ' (okrągły)' : ''}${selected?.folded ? `, po złożeniu ${fmtNum(selected.folded.width, 1)} × ${fmtNum(selected.folded.height, 1)} mm` : ''}` },
    { label: 'Spad', value: bleed > 0 ? `${fmtNum(bleed, 1)} mm z każdej strony` : 'bez spadu' },
    { label: 'Pole bezpieczne', value: `${fmtNum(sw, 1)} × ${fmtNum(sh, 1)} mm (${fmtNum(safe, 1)} mm od cięcia)` },
  ];

  /** Link otwierający tę samą specyfikację (np. dla grafika). */
  const specLink = () => {
    const p = new URLSearchParams({ c: category, w: String(w), h: String(h), b: String(bleed), s: String(safe), m: method, p: paper, k: colors, d: String(sides) });
    if (colors === 'pantone') p.set('pc', String(pantones));
    if (lamination !== 'none') p.set('fo', lamination);
    if (extras.length) p.set('x', extras.join(','));
    if (isBook) p.set('pg', String(pages));
    if (software !== 'any') p.set('sw', software);
    if (category === 'custom' && customName.trim()) p.set('n', customName.trim());
    if (formatId) p.set('f', formatId);
    return `${SITE.url}specyfikacja?${p.toString()}`;
  };

  const asText = () =>
    [
      ...(companyHeader().name ? [[companyHeader().name, companyHeader().contact].filter(Boolean).join(' · ')] : []),
      `SPECYFIKACJA PLIKU DO DRUKU – ${productName.toUpperCase()} (${formatName})`,
      '',
      'WYMIARY',
      ...dims.map((r) => `${r.label}: ${r.value}`),
      '',
      'PLIK DO DRUKU',
      ...rows.map((r) => `${r.label}: ${r.value}`),
      ...(notes.length ? ['', 'UWAGI', ...notes.map((n) => `- ${n}`)] : []),
      '',
      'Wartości typowe – potwierdź profil, spady i limit farby z drukarnią.',
      `Link do specyfikacji: ${specLink()}`,
    ].join('\n');

  const asHtml = () => `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Specyfikacja – ${esc(productName)}</title>
<style>*{box-sizing:border-box}body{font-family:Inter,-apple-system,Helvetica,Arial,sans-serif;color:#111;margin:28px;font-size:13px;line-height:1.4;font-feature-settings:"calt" 0}
.head{border-bottom:2px solid #111;padding-bottom:10px;margin-bottom:16px}.kicker{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#5c6670;font-weight:600}h1{font-size:21px;margin:2px 0 0}
.figs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:18px}.fig{border:1px solid #dbe0e5;border-radius:10px;padding:10px 12px}.fig b{display:block;font-size:19px;margin-top:2px}.lbl{color:#5c6670;font-size:11px}
h2{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#5c6670;margin:16px 0 4px}table{border-collapse:collapse;width:100%}td{padding:6px 0;border-bottom:1px solid #e6e9ed;vertical-align:top}td:first-child{color:#5c6670;width:36%;padding-right:12px}li{margin:4px 0}section{break-inside:avoid}</style></head><body>
${companyHtml()}<div class="head"><div class="kicker">Specyfikacja pliku do druku</div><h1>${esc(productName)} · ${esc(formatName)}</h1><div class="lbl" style="font-size:13px;margin-top:2px">${esc(printText)}</div></div>
<div class="figs"><div class="fig"><span class="lbl">Plik ze spadem</span><b>${fmtNum(bw, 1)} × ${fmtNum(bh, 1)} mm</b></div><div class="fig"><span class="lbl">Format netto</span><b>${fmtNum(w, 1)} × ${fmtNum(h, 1)} mm</b></div><div class="fig"><span class="lbl">Kolory</span><b>${esc(colorShort)} · ${esc(code)}</b></div></div>
<section><h2>Wymiary</h2><table>${dims.map((r) => `<tr><td>${esc(r.label)}</td><td>${esc(r.value)}</td></tr>`).join('')}</table></section>
<section><h2>Plik do druku</h2><table>${rows.map((r) => `<tr><td>${esc(r.label)}</td><td>${esc(r.value)}</td></tr>`).join('')}</table></section>
${notes.length ? `<section><h2>Uwagi</h2><ul>${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></section>` : ''}
<p style="color:#5c6670;margin-top:18px">Wartości typowe – potwierdź profil ICC, spady i limit farby z drukarnią. DrukStudio</p></body></html>`;

  const copy = async () => {
    setMsg('');
    try {
      const r = await copyText(asText(), 'Specyfikacja do druku');
      if (r === 'copied') setMsg('Specyfikacja skopiowana – wklej ją w mailu do grafika lub drukarni.');
    } catch {
      setMsg('Nie udało się skopiować. Użyj „Drukuj / PDF”.');
    }
  };
  const print = async () => {
    setMsg('');
    try {
      await printHtml(asHtml(), `Specyfikacja – ${productName}`);
    } catch {
      setMsg('Nie udało się otworzyć druku. Spróbuj w Safari lub Chrome.');
    }
  };
  const copyLink = async () => {
    setMsg('');
    try {
      const r = await copyText(specLink(), 'Link do specyfikacji');
      if (r === 'copied') setMsg('Link skopiowany – otworzy tę samą specyfikację.');
    } catch {
      setMsg(specLink());
    }
  };
  const mail = () => {
    const body = [...dims, ...rows].map((r) => `${r.label}: ${r.value}`).concat(['', `Pełna specyfikacja: ${specLink()}`]).join('\n');
    const url = `mailto:?subject=${encodeURIComponent(`Specyfikacja pliku do druku – ${productName} ${fmtNum(w, 1)} × ${fmtNum(h, 1)} mm`)}&body=${encodeURIComponent(body)}`;
    void Linking.openURL(url).catch(() => setMsg('Brak programu pocztowego – użyj „Kopiuj tekst”.'));
  };

  const toCalculator = () => {
    const st = useAppStore.getState();
    st.loadInputs({ ...st.inputs, width: w, height: h, formatId: selected?.id ?? null, bleed });
    // „push”, nie „replace”: specyfikacja zostaje pod spodem i „wstecz” wraca do niej z zachowanymi ustawieniami.
    router.push(CALC_ROUTE);
  };

  const reset = () => {
    const d = CATEGORY_SPEC.leaflets;
    setCategory('leaflets');
    setCustomName('');
    setFormatId('f-a5');
    setW(148);
    setH(210);
    setBleed(d.bleed);
    setSafe(d.safe);
    setMethod(d.method);
    setPaper(d.paper);
    setColors('cmyk');
    setSides(d.sides);
    setPantones(1);
    setLamination('none');
    setExtras([]);
    setPages(48);
    setSoftware('any');
    setAllProducts(false);
    setAllFormats(false);
    setMsg('');
  };
  const clearMenu = [{ label: 'Wyczyść dane', icon: <RefreshIcon size={20} color={theme.ink} />, onPress: reset }];

  // Produkty: popularne + wybrany (jeśli spoza listy) albo wszystkie.
  // „Formaty A, B, C” to folder samych wymiarów, nie produkt – w specyfikacji go nie ma.
  const products = PRODUCT_CATEGORIES.filter((c) => c.key !== 'iso');
  const shownProducts = allProducts ? products : products.filter((c) => POPULAR.includes(c.key) || c.key === category);
  const hiddenCount = products.length - shownProducts.length;
  const selIndex = formats.findIndex((f) => f.id === formatId);
  const shownFormats = allFormats || formats.length <= FORMATS_SHOWN + 1 ? formats : formats.filter((_, i) => i < FORMATS_SHOWN || i === selIndex);

  const productStep = (
    <Card>
      <SectionLabel>1. Produkt</SectionLabel>
      <View style={styles.cats} role="radiogroup" aria-label="Produkt">
        {shownProducts.map((c) => (
          <ProductChip key={c.key} label={c.label} icon={(col) => <CategoryIcon category={c.key} color={col} size={18} />} on={c.key === category} onPress={() => pickCategory(c.key)} />
        ))}
        <ProductChip label="Własny" icon={(col) => <PlusIcon color={col} size={16} />} on={category === 'custom'} onPress={() => pickCategory('custom')} />
        {hiddenCount > 0 ? <Chip small dashed label={`Więcej (${hiddenCount})`} icon={<ChevronDown color={theme.ink} />} onPress={() => setAllProducts(true)} /> : null}
      </View>
      {category === 'custom' ? (
        <View style={{ gap: spacing.xs }}>
          <TextField value={customName} onChangeText={setCustomName} placeholder="Nazwa, np. naklejka na słoik, zawieszka" accessibilityLabel="Nazwa własnego produktu" maxLength={60} />
          <Label>Wpisz poniżej wymiar netto. Spad i margines ustawiliśmy na typowe 3 mm – zmień, jeśli drukarnia podała inne.</Label>
        </View>
      ) : null}
    </Card>
  );

  const formatStep = (
    <Card>
      <SectionLabel>2. Format</SectionLabel>
      {formats.length ? (
        <View style={styles.chips}>
          {shownFormats.map((f) => (
            <Chip key={f.id} small label={f.name} on={f.id === formatId} onPress={() => pickFormat(f)} />
          ))}
          {shownFormats.length < formats.length ? <Chip small dashed label={`Więcej (${formats.length - shownFormats.length})`} icon={<ChevronDown color={theme.ink} />} onPress={() => setAllFormats(true)} /> : null}
          <Chip small label="Własny" on={!formatId} onPress={() => setFormatId(null)} />
        </View>
      ) : category === 'packaging' ? (
        <Label>Wpisz format rozłożonego wykroju.</Label>
      ) : null}
      <View style={styles.sizeRow}>
        <NumberField
          value={w}
          onChange={(v) => {
            setW(v);
            setFormatId(null);
          }}
          min={1}
          max={10000}
          decimals={1}
          caption="szerokość mm"
          accessibilityLabel="Szerokość netto w mm"
        />
        <Text variant="value" color="muted" style={{ marginTop: 13 }}>
          ×
        </Text>
        <NumberField
          value={h}
          onChange={(v) => {
            setH(v);
            setFormatId(null);
          }}
          min={1}
          max={10000}
          decimals={1}
          caption="wysokość mm"
          accessibilityLabel="Wysokość netto w mm"
        />
      </View>
      <View style={styles.sizeRow}>
        <NumberField value={bleed} onChange={setBleed} decimals={1} max={50} size="md" caption="spad mm" accessibilityLabel="Spad w mm z każdej strony" />
        <NumberField value={safe} onChange={setSafe} decimals={1} max={200} size="md" caption="margines bezpieczeństwa mm" accessibilityLabel="Margines bezpieczeństwa w mm" />
      </View>
    </Card>
  );

  const printStep = (
    <Card>
      <SectionLabel>3. Druk</SectionLabel>
      <View style={styles.methods} role="radiogroup" aria-label="Technika druku">
        {METHODS.map((m) => {
          const on = m.value === method;
          return (
            <Pressable
              key={m.value}
              onPress={() => setMethod(m.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              aria-checked={on}
              accessibilityLabel={`${m.label}: ${m.hint}`}
              style={({ pressed }) => [styles.method, { borderColor: on ? theme.ink : theme.border, backgroundColor: on ? theme.ink : theme.surface, opacity: pressed ? 0.8 : 1 }]}>
              <Text variant="bodySemibold" color={on ? 'onInk' : 'ink'}>
                {m.label}
              </Text>
              <Text variant="small" color={on ? 'onInk' : 'muted'}>
                {m.hint}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {method !== 'large' ? (
        <View style={styles.option}>
          <Label>Papier</Label>
          <Segmented<PaperKind> value={paper} onChange={setPaper} options={PAPERS} />
          <Text variant="small" color="muted">
            {PAPERS.find((p) => p.value === paper)!.hint}
          </Text>
        </View>
      ) : null}
      <View style={styles.twoOptions}>
        <View style={[styles.option, { flexGrow: 1, flexBasis: 280 }]}>
          <Label>Kolory</Label>
          <Segmented<ColorKind> value={colors} onChange={setColors} options={COLORS} />
          {colors === 'pantone' ? (
            <View style={styles.chips} role="radiogroup" aria-label="Liczba kolorów Pantone">
              <Text variant="small" color="muted">
                Ile kolorów Pantone:
              </Text>
              {[1, 2, 3, 4].map((n) => (
                <Chip key={n} small label={String(n)} on={pantones === n} onPress={() => setPantones(n)} accessibilityLabel={`Pantone: ${n}`} />
              ))}
            </View>
          ) : null}
        </View>
        <View style={[styles.option, { flexGrow: 1, flexBasis: 280 }]}>
          <Label>Zadruk</Label>
          <Segmented<'1' | '2'> value={String(sides) as '1' | '2'} onChange={(v) => setSides(Number(v) as Sides)} options={SIDES} />
        </View>
      </View>
      <Text variant="small" color="muted">{`Kolorystyka w drukarni: ${code} (${colors === 'bw' ? 'czarny' : colors === 'pantone' ? `CMYK + ${pantones} Pantone` : 'CMYK'}${sides === 2 ? ' z obu stron' : ' z jednej strony'}).`}</Text>

      {isBook ? (
        <View style={styles.option}>
          <Label>Liczba stron wnętrza</Label>
          <View style={styles.chips}>
            <NumberField value={pages} onChange={(v) => setPages(Math.max(4, Math.round(v)))} min={4} max={2000} decimals={0} size="md" width={120} accessibilityLabel="Liczba stron wnętrza" />
            <Text variant="small" color={blank ? 'danger' : 'muted'} style={{ flex: 1, minWidth: 160 }}>
              {blank ? `Nie dzieli się przez 4 – dodaj ${blank} ${plural(blank, 'pustą stronę', 'puste strony', 'pustych stron')} (arkusz składa się po 4 strony).` : 'Wielokrotność 4 – w sam raz do oprawy.'}
            </Text>
          </View>
        </View>
      ) : null}

      {method !== 'large' ? (
        <View style={styles.option}>
          <Label>Folia (laminowanie)</Label>
          <Segmented<Lamination> value={lamination} onChange={setLamination} options={laminationOptions} />
        </View>
      ) : null}

      <View style={styles.option}>
        <Label>Dodatki i wykończenie</Label>
        <View style={styles.chips}>
          {EXTRAS.map((e) => {
            const on = extras.includes(e.value);
            return (
              <Chip
                key={e.value}
                small
                label={e.label}
                on={on}
                icon={on ? <CheckIcon color={theme.onInk} /> : undefined}
                onPress={() => setExtras((x) => (on ? x.filter((y) => y !== e.value) : [...x, e.value]))}
                accessibilityLabel={`${e.label}: ${on ? 'wybrane' : 'niewybrane'}`}
              />
            );
          })}
        </View>
        <Text variant="small" color="muted">
          Zaznacz, co zamawiasz – dopiszemy, jak to przygotować w pliku.
        </Text>
      </View>

      <View style={styles.option}>
        <Label>Program, w którym przygotujesz plik</Label>
        <View style={styles.chips} role="radiogroup" aria-label="Program">
          {SOFTWARE.map((x) => (
            <Chip key={x.value} small label={x.label} on={software === x.value} onPress={() => setSoftware(x.value)} />
          ))}
        </View>
      </View>
    </Card>
  );

  const result = (
    <>
      <Card style={{ gap: spacing.lg }}>
        <View style={{ gap: 2 }}>
          <SectionLabel style={styles.flatLabel}>Specyfikacja</SectionLabel>
          <Text variant="screenTitle">{`${productName} · ${formatName}`}</Text>
          <Text variant="label" color="muted">
            {printText}
          </Text>
        </View>

        {/* Wymiary: rysunek i legenda w tych samych oznaczeniach */}
        <View style={styles.summary}>
          {/* Na bardzo wąskim telefonie mniejszy rysunek – główny wymiar zostaje w jednej linii. */}
          <SafeAreaPreview w={w} h={h} bleed={bleed} safe={safe} small={factsWidth > 0 && factsWidth < 300} />
          <View style={{ flex: 1, minWidth: 0, gap: spacing.md }}>
            <Big label={bleed > 0 ? `Wymiar pliku – ze spadem ${fmtNum(bleed, 1)} mm` : 'Wymiar pliku – bez spadu'} value={`${fmtNum(bw, 1)} × ${fmtNum(bh, 1)} mm`} kind="bleed" />
            <Big label="Format po obcięciu" value={`${fmtNum(w, 1)} × ${fmtNum(h, 1)} mm`} sub={selected?.folded ? `po złożeniu ${fmtNum(selected.folded.width, 1)} × ${fmtNum(selected.folded.height, 1)} mm` : undefined} kind="trim" />
            <Big label="Pole na tekst i logo" value={`${fmtNum(sw, 1)} × ${fmtNum(sh, 1)} mm`} sub={`${fmtNum(safe, 1)} mm od linii cięcia`} kind="safe" />
          </View>
        </View>

        {/* Najważniejsze ustawienia pliku – krótkie kafelki */}
        <View>
          <SectionLabel style={[styles.flatLabel, { marginBottom: spacing.sm }]}>Plik do druku</SectionLabel>
          <View style={styles.facts} onLayout={(e) => setFactsWidth(e.nativeEvent.layout.width)}>
            {facts.map((f) => {
              const cols = factsWidth >= 430 ? 3 : 2;
              const width = factsWidth ? (factsWidth - TILE_GAP * (cols - 1)) / cols : undefined;
              return (
                <View key={f.label} style={[styles.fact, { backgroundColor: theme.field }, width ? { width } : { flexBasis: '46%', flexGrow: 1 }]}>
                  <Text variant="small" color="muted" numberOfLines={1}>
                    {f.label}
                  </Text>
                  <Text variant="bodySemibold" selectable>
                    {f.value}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {howToExport ? (
          <View style={{ gap: spacing.xs }}>
            <SectionLabel style={styles.flatLabel}>{`Eksport z programu ${swLabel}`}</SectionLabel>
            <Text variant="label" selectable>
              {howToExport}
            </Text>
          </View>
        ) : null}

        {/* Reszta na życzenie */}
        <View>
          <Pressable
            onPress={() => setShowDetails((v) => !v)}
            accessibilityRole="button"
            accessibilityState={{ expanded: showDetails }}
            aria-expanded={showDetails}
            style={({ pressed }) => [styles.detailsToggle, { borderTopColor: theme.border, opacity: pressed ? 0.7 : 1 }]}>
            <Text variant="label" style={{ flex: 1 }}>
              {showDetails ? 'Ukryj szczegóły' : 'Więcej szczegółów'}
            </Text>
            {showDetails ? null : (
              <Text variant="small" color="muted" numberOfLines={1} style={{ flexShrink: 1 }}>
                limit farby, czerń, nazwa pliku
              </Text>
            )}
            <View style={showDetails ? { transform: [{ rotate: '180deg' }] } : undefined}>
              <ChevronDown color={theme.muted} />
            </View>
          </Pressable>
          {showDetails
            ? details.map((r) => (
                <View key={r.label} style={[styles.row, { borderTopColor: theme.border }]}>
                  <Text variant="label" color="muted" style={styles.rowLabel}>
                    {r.label}
                  </Text>
                  <Text
                    variant="label"
                    selectable
                    style={[styles.rowValue, Platform.OS === 'web' ? ({ overflowWrap: 'anywhere' } as object) : null, r.label === FILE_NAME_LABEL && Platform.OS === 'web' ? ({ fontFeatureSettings: '"calt" 0' } as object) : null]}>
                    {r.value}
                  </Text>
                </View>
              ))
            : null}
        </View>
      </Card>

      {notes.length ? (
        <Card>
          <SectionLabel style={styles.flatLabel}>Uwagi</SectionLabel>
          {notes.map((n) => (
            <Text key={n} variant="label">{`• ${n}`}</Text>
          ))}
        </Card>
      ) : null}
      {msg ? (
        <Text variant="label" accessibilityLiveRegion="polite">
          {msg}
        </Text>
      ) : null}
      <PillButton title="Drukuj / PDF" onPress={() => void print()} />
      <View style={styles.actions}>
        <PillButton kind="secondary" title="Kopiuj tekst" onPress={() => void copy()} style={styles.action} />
        <PillButton kind="secondary" title="Kopiuj link" onPress={() => void copyLink()} style={styles.action} />
        <PillButton kind="secondary" title="Wyślij e-mailem" onPress={mail} style={styles.action} />
      </View>
      <PillButton kind="secondary" title="Policz arkusze dla tego formatu" onPress={toCalculator} />
      <Label style={{ textAlign: 'center' }}>Wartości typowe – przed wysłaniem pliku potwierdź je z drukarnią.</Label>
    </>
  );

  return (
    <Screen footer wide header={<ToolHeader active="spec" extra={clearMenu} />}>
      <Columns
        leftFlex={1}
        sticky={false}
        left={
          <>
            {productStep}
            {formatStep}
            {printStep}
          </>
        }
        right={result}
      />
    </Screen>
  );
}

function ProductChip({ label, icon, on, onPress }: { label: string; icon: (color: string) => ReactNode; on: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      aria-checked={on}
      accessibilityLabel={label}
      style={({ pressed }) => [styles.cat, { backgroundColor: on ? theme.ink : theme.surface, borderColor: on ? theme.ink : theme.border, opacity: pressed ? 0.7 : 1 }]}>
      {icon(on ? theme.onInk : theme.muted)}
      <Text variant="label" color={on ? 'onInk' : 'ink'} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Wymiar z kwadracikiem w stylu rysunku obok (spad / linia cięcia / pole bezpieczne). */
function Big({ label, value, sub, kind }: { label: string; value: string; sub?: string; kind: 'bleed' | 'trim' | 'safe' }) {
  const theme = useTheme();
  const swatch = kind === 'bleed' ? { backgroundColor: theme.field, borderColor: theme.border } : kind === 'trim' ? { backgroundColor: theme.surface, borderColor: theme.ink } : { backgroundColor: 'transparent', borderColor: theme.muted, borderStyle: 'dashed' as const };
  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
      <View style={[{ width: 12, height: 12, marginTop: 3, borderRadius: 2, borderWidth: 1 }, swatch]} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="small" color="muted">
          {label}
        </Text>
        <Text variant={kind === 'bleed' ? 'value' : 'bodySemibold'} style={kind === 'bleed' ? { fontSize: 20, lineHeight: 26 } : undefined}>
          {value}
        </Text>
        {sub ? (
          <Text variant="small" color="muted">
            {sub}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/** Schemat: format brutto (spad), netto (linia cięcia) i pole bezpieczne. */
function SafeAreaPreview({ w, h, bleed, safe, small }: { w: number; h: number; bleed: number; safe: number; small?: boolean }) {
  const theme = useTheme();
  const bw = w + 2 * bleed;
  const bh = h + 2 * bleed;
  const scale = small ? Math.min(72 / bw, 100 / bh) : Math.min(120 / bw, 140 / bh);
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: Math.max(bw * scale, 40), alignItems: 'center' }}>
      <View style={{ width: bw * scale, height: bh * scale, backgroundColor: theme.field, borderRadius: 3, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border }}>
        <View style={{ width: w * scale, height: h * scale, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.ink, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: Math.max(0, (w - 2 * safe) * scale), height: Math.max(0, (h - 2 * safe) * scale), borderWidth: 1, borderStyle: 'dashed', borderColor: theme.muted }} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cats: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
  cat: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 12, minHeight: 38 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
  sizeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  flatLabel: { marginHorizontal: 0, marginTop: 0, marginBottom: 0 },
  methods: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  method: { flexGrow: 1, flexBasis: 90, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, gap: 2 },
  option: { gap: spacing.sm },
  twoOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  summary: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: TILE_GAP },
  fact: { borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, gap: 2, minWidth: 0 },
  detailsToggle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12, paddingBottom: 4, minHeight: 40 },
  row: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md, rowGap: 2, borderTopWidth: StyleSheet.hairlineWidth, paddingVertical: 9 },
  rowLabel: { width: 128, flexShrink: 0 },
  // Na telefonie etykieta trafia nad wartość (łamanie wiersza), na szerszym ekranie stoją obok siebie.
  rowValue: { flex: 1, minWidth: 210 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  action: { flexGrow: 1, flexBasis: 150 },
});
