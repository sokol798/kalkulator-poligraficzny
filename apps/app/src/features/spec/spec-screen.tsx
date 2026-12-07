/** Generator specyfikacji pliku do druku: produkt, format, spady, margines, kolor, rozdzielczość, checklista. */
import { mmToPx } from '@printcalc/core';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { CategoryIcon } from '@/components/category-icons';
import { NumberField } from '@/components/number-field';
import { Card, Chip, KV, Label, PillButton, Screen, SectionLabel, Segmented, Text } from '@/components/ui';
import { CATEGORY_SPEC, METHODS, PAPERS, baseChecklist, colorRules, type PaperKind, type PrintMethod } from '@/features/spec/spec-data';
import { ToolHeader } from '@/features/tools/tool-header';
import { SITE } from '@/config/site';
import { companyHeader, companyHtml, copyText, printHtml } from '@/lib/export';
import { fmtInt, fmtNum } from '@/lib/format';
import { BUILTIN_FORMATS, type LibraryFormat } from '@/lib/library-data';
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/lib/product-formats';
import { useAppStore } from '@/store/app-store';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export function SpecScreen() {
  const theme = useTheme();
  const [category, setCategory] = useState<ProductCategory>('leaflets');
  const formats = useMemo(() => BUILTIN_FORMATS.filter((f) => f.category === category), [category]);
  const [formatId, setFormatId] = useState<string | null>('f-a5');
  const [w, setW] = useState(148);
  const [h, setH] = useState(210);
  const cs = CATEGORY_SPEC[category];
  const [bleed, setBleed] = useState(cs.bleed);
  const [safe, setSafe] = useState(cs.safe);
  const [method, setMethod] = useState<PrintMethod>(cs.method);
  const [paper, setPaper] = useState<PaperKind>('coated');
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState('');

  // Otwarcie linku do specyfikacji: ustawiamy produkt, format, spady, margines i druk z adresu.
  const params = useLocalSearchParams<{ c?: string; w?: string; h?: string; b?: string; s?: string; m?: string; p?: string; f?: string }>();
  useEffect(() => {
    const c = params.c as ProductCategory | undefined;
    if (!c || !PRODUCT_CATEGORIES.some((x) => x.key === c)) return;
    const n = (v: string | undefined, min: number, max: number, def: number) => {
      const x = Number(v);
      return Number.isFinite(x) && x >= min && x <= max ? x : def;
    };
    setCategory(c);
    setW(n(params.w, 1, 10000, 148));
    setH(n(params.h, 1, 10000, 210));
    setBleed(n(params.b, 0, 50, CATEGORY_SPEC[c].bleed));
    setSafe(n(params.s, 0, 200, CATEGORY_SPEC[c].safe));
    if (params.m === 'offset' || params.m === 'digital' || params.m === 'large') setMethod(params.m);
    if (params.p === 'coated' || params.p === 'uncoated') setPaper(params.p);
    const f = BUILTIN_FORMATS.find((x) => x.id === params.f && x.category === c);
    setFormatId(f ? f.id : null);
    router.setParams({ c: undefined, w: undefined, h: undefined, b: undefined, s: undefined, m: undefined, p: undefined, f: undefined } as never);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = formats.find((f) => f.id === formatId);
  const productName = PRODUCT_CATEGORIES.find((c) => c.key === category)?.label ?? '';
  const formatName = selected ? `${selected.name}${selected.round ? '' : ''}` : 'Własny';
  const rules = colorRules(method, paper);

  const pickCategory = (c: ProductCategory) => {
    setCategory(c);
    const d = CATEGORY_SPEC[c];
    setBleed(d.bleed);
    setSafe(d.safe);
    setMethod(d.method);
    const first = BUILTIN_FORMATS.find((f) => f.category === c);
    if (first) pickFormat(first);
    else setFormatId(null);
    setDone({});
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
  const ascii = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/Ł/g, 'L');
  const fileName = `${ascii(productName.split(' ')[0]!.toLowerCase())}_${String(w).replace('.', '-')}x${String(h).replace('.', '-')}mm_spad${String(bleed).replace('.', '-')}_CMYK.pdf`;

  const rows: [string, string][] = [
    ['Produkt', `${productName} · ${formatName}`],
    ['Format netto (po obcięciu)', `${fmtNum(w, 1)} × ${fmtNum(h, 1)} mm${selected?.round ? ' (okrągły)' : ''}`],
    ...(selected?.folded ? ([['Po złożeniu', `${fmtNum(selected.folded.width, 1)} × ${fmtNum(selected.folded.height, 1)} mm`]] as [string, string][]) : []),
    ['Spady', bleed > 0 ? `${fmtNum(bleed, 1)} mm z każdej strony` : 'bez spadów'],
    ['Format pliku (brutto)', `${fmtNum(bw, 1)} × ${fmtNum(bh, 1)} mm`],
    ['Margines bezpieczeństwa', `${fmtNum(safe, 1)} mm od cięcia`],
    ['Pole bezpieczne', `${fmtNum(sw, 1)} × ${fmtNum(sh, 1)} mm`],
    ['Druk', `${METHODS.find((m) => m.value === method)!.label}${method !== 'large' ? ` · ${PAPERS.find((p) => p.value === paper)!.label.toLowerCase()}` : ''}`],
    ['Kolory', rules.colorMode],
    ['Profil ICC', rules.profile],
    ['Limit farby (TAC)', rules.tac],
    ['Rozdzielczość', rules.dpiText],
    [`Plik w ${rules.dpi} dpi`, `${fmtInt(mmToPx(bw, rules.dpi))} × ${fmtInt(mmToPx(bh, rules.dpi))} px`],
    ['Czerń', `${rules.blackText}; ${rules.richBlack}`],
    ['Format pliku', rules.pdf],
    ['Nazwa pliku (propozycja)', fileName],
  ];
  const checklist = [...baseChecklist(method, bleed, safe), ...(cs.checks ?? [])];
  // Zaznaczenia przypięte do treści punktu – zmiana spadu lub druku nie przenosi „ptaszka” na inny punkt.
  const doneCount = checklist.filter((c) => done[c]).length;

  const asText = () =>
    [
      ...(companyHeader().name ? [[companyHeader().name, companyHeader().contact].filter(Boolean).join(' · ')] : []),
      `SPECYFIKACJA PLIKU DO DRUKU – ${productName.toUpperCase()}`,
      '',
      ...rows.map(([k, v]) => `${k}: ${v}`),
      ...(cs.notes.length ? ['', 'Uwagi:', ...cs.notes.map((n) => `- ${n}`)] : []),
      '',
      'Checklista przygotowania pliku:',
      ...checklist.map((c) => `[${done[c] ? 'x' : ' '}] ${c}`),
      '',
      'Wartości typowe – potwierdź profil, spady i limit farby z drukarnią.',
      `Link do specyfikacji: ${specLink()}`,
    ].join('\n');

  const asHtml = () => `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Specyfikacja – ${esc(productName)}</title>
<style>body{font-family:Inter,-apple-system,Helvetica,Arial,sans-serif;color:#111;margin:28px;font-size:13px}h1{font-size:20px;margin:0 0 4px}.sub{color:#5c6670;margin-bottom:18px}table{border-collapse:collapse;width:100%}td{padding:6px 0;border-bottom:1px solid #dbe0e5;vertical-align:top}td:first-child{color:#5c6670;width:38%;padding-right:12px}h2{font-size:14px;margin:20px 0 6px}li{margin:4px 0}.box{display:inline-block;width:11px;height:11px;border:1px solid #111;margin-right:6px;vertical-align:-1px}</style></head><body>
${companyHtml()}<h1>Specyfikacja pliku do druku</h1><div class="sub">${esc(productName)} · ${esc(formatName)} · kalkulator poligraficzny</div>
<table>${rows.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table>
${cs.notes.length ? `<h2>Uwagi</h2><ul>${cs.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
<h2>Checklista przygotowania pliku</h2><div>${checklist.map((c) => `<div style="margin:5px 0"><span class="box">${done[c] ? '✓' : ''}</span>${esc(c)}</div>`).join('')}</div>
<p style="color:#5c6670;margin-top:18px">Wartości typowe – potwierdź profil ICC, spady i limit farby z drukarnią.</p></body></html>`;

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
  /** Link otwierający tę samą specyfikację (np. dla grafika). */
  const specLink = () => {
    const p = new URLSearchParams({ c: category, w: String(w), h: String(h), b: String(bleed), s: String(safe), m: method, p: paper });
    if (formatId) p.set('f', formatId);
    return `${SITE.url}specyfikacja?${p.toString()}`;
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
    const body = [...rows.map(([k, v]) => `${k}: ${v}`), '', `Pełna specyfikacja z checklistą: ${specLink()}`].join('\n');
    const url = `mailto:?subject=${encodeURIComponent(`Specyfikacja pliku do druku – ${productName} ${fmtNum(w, 1)} × ${fmtNum(h, 1)} mm`)}&body=${encodeURIComponent(body)}`;
    void Linking.openURL(url).catch(() => setMsg('Brak programu pocztowego – użyj „Kopiuj specyfikację”.'));
  };

  const toCalculator = () => {
    const st = useAppStore.getState();
    st.loadInputs({ ...st.inputs, width: w, height: h, formatId: selected?.id ?? null, bleed });
    router.replace('/');
  };

  return (
    <Screen footer header={<ToolHeader active="spec" />}>
      {/* Produkt */}
      <Card>
        <SectionLabel>1. Produkt</SectionLabel>
        <View style={styles.cats} role="radiogroup" aria-label="Produkt">
          {PRODUCT_CATEGORIES.map((c) => {
            const on = c.key === category;
            return (
              <Pressable
                key={c.key}
                onPress={() => pickCategory(c.key)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                aria-checked={on}
                style={({ pressed }) => [styles.cat, { backgroundColor: on ? theme.ink : theme.surface, borderColor: on ? theme.ink : theme.border, opacity: pressed ? 0.7 : 1 }]}>
                <CategoryIcon category={c.key} color={on ? theme.onInk : theme.muted} size={18} />
                <Text variant="label" color={on ? 'onInk' : 'ink'} numberOfLines={1}>
                  {c.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      {/* Format */}
      <Card>
        <SectionLabel>2. Format</SectionLabel>
        {formats.length ? (
          <View style={styles.chips}>
            {formats.map((f) => (
              <Chip key={f.id} small label={f.name} on={f.id === formatId} onPress={() => pickFormat(f)} />
            ))}
            <Chip small label="Własny" on={!formatId} onPress={() => setFormatId(null)} />
          </View>
        ) : (
          <Label>Wpisz format rozłożonego wykroju.</Label>
        )}
        <View style={styles.sizeRow}>
          <NumberField value={w} onChange={(v) => { setW(v); setFormatId(null); }} min={1} max={10000} decimals={1} caption="szerokość mm" accessibilityLabel="Szerokość netto w mm" />
          <Text variant="value" color="muted" style={{ marginTop: 13 }}>
            ×
          </Text>
          <NumberField value={h} onChange={(v) => { setH(v); setFormatId(null); }} min={1} max={10000} decimals={1} caption="wysokość mm" accessibilityLabel="Wysokość netto w mm" />
        </View>
        <View style={styles.between}>
          <Label>Spad (mm z każdej strony)</Label>
          <NumberField value={bleed} onChange={setBleed} decimals={1} max={50} size="sm" width={72} accessibilityLabel="Spad w mm" />
        </View>
        <View style={styles.between}>
          <Label>Margines bezpieczeństwa (mm)</Label>
          <NumberField value={safe} onChange={setSafe} decimals={1} max={200} size="sm" width={72} accessibilityLabel="Margines bezpieczeństwa w mm" />
        </View>
      </Card>

      {/* Druk */}
      <Card>
        <SectionLabel>3. Druk</SectionLabel>
        <Segmented<PrintMethod> value={method} onChange={setMethod} options={METHODS} />
        {method !== 'large' ? <Segmented<PaperKind> value={paper} onChange={setPaper} options={PAPERS} /> : null}
      </Card>

      {/* Specyfikacja */}
      <Card style={{ gap: 0 }}>
        <SectionLabel>Specyfikacja</SectionLabel>
        <SafeAreaPreview w={w} h={h} bleed={bleed} safe={safe} />
        {rows.map(([k, v], i) => (
          <KV key={k} label={k} value={v} last={i === rows.length - 1} />
        ))}
      </Card>

      {cs.notes.length ? (
        <Card>
          <SectionLabel>Uwagi dla tego produktu</SectionLabel>
          {cs.notes.map((n) => (
            <Text key={n} variant="label">{`• ${n}`}</Text>
          ))}
        </Card>
      ) : null}

      {/* Checklista */}
      <Card>
        <View style={styles.between}>
          <SectionLabel>Checklista pliku</SectionLabel>
          <Text variant="label" color={doneCount === checklist.length ? 'ink' : 'muted'}>{`${doneCount} / ${checklist.length}`}</Text>
        </View>
        {checklist.map((c) => {
          const on = !!done[c];
          return (
            <Pressable
              key={c}
              onPress={() => setDone({ ...done, [c]: !on })}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              aria-checked={on}
              style={({ pressed }) => [styles.check, pressed && { opacity: 0.7 }]}>
              <View style={[styles.box, { borderColor: on ? theme.ink : theme.muted, backgroundColor: on ? theme.ink : 'transparent' }]}>
                {on ? <Text variant="small" color="onInk">✓</Text> : null}
              </View>
              <Text variant="label" color={on ? 'muted' : 'ink'} style={[{ flex: 1 }, on && { textDecorationLine: 'line-through' }]}>
                {c}
              </Text>
            </Pressable>
          );
        })}
      </Card>

      {msg ? <Text variant="label" accessibilityLiveRegion="polite">{msg}</Text> : null}
      <View style={styles.actions}>
        <PillButton kind="secondary" title="Kopiuj specyfikację" onPress={() => void copy()} style={{ flex: 1 }} />
        <PillButton kind="secondary" title="Drukuj / PDF" onPress={() => void print()} style={{ flex: 1 }} />
      </View>
      <View style={styles.actions}>
        <PillButton kind="secondary" title="Kopiuj link" onPress={() => void copyLink()} style={{ flex: 1 }} />
        <PillButton kind="secondary" title="Wyślij e-mailem" onPress={mail} style={{ flex: 1 }} />
      </View>
      <PillButton title="Policz arkusze dla tego formatu" onPress={toCalculator} />
      <Label style={{ textAlign: 'center' }}>Wartości typowe dla polskich drukarni – potwierdź profil ICC, spady i limit farby z wybraną drukarnią.</Label>
    </Screen>
  );
}

/** Schemat: format brutto (spad), netto (linia cięcia) i pole bezpieczne. */
function SafeAreaPreview({ w, h, bleed, safe }: { w: number; h: number; bleed: number; safe: number }) {
  const theme = useTheme();
  const bw = w + 2 * bleed;
  const bh = h + 2 * bleed;
  const scale = Math.min(150 / bw, 150 / bh);
  return (
    <View style={styles.previewRow}>
      <View style={{ width: bw * scale, height: bh * scale, backgroundColor: theme.field, borderRadius: 3, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: w * scale, height: h * scale, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.ink, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: Math.max(0, (w - 2 * safe) * scale), height: Math.max(0, (h - 2 * safe) * scale), borderWidth: 1, borderStyle: 'dashed', borderColor: theme.muted }} />
        </View>
      </View>
      <View style={{ gap: 6, flex: 1 }}>
        <Legend color={theme.field} label="spad – tło do krawędzi" border={theme.border} />
        <Legend color={theme.surface} label="format netto – linia cięcia" border={theme.ink} />
        <Legend color="transparent" label="pole bezpieczne – tekst i logo" border={theme.muted} dashed />
      </View>
    </View>
  );
}

function Legend({ color, label, border, dashed }: { color: string; label: string; border: string; dashed?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ width: 14, height: 14, backgroundColor: color, borderWidth: 1, borderColor: border, borderStyle: dashed ? 'dashed' : 'solid', borderRadius: 2 }} />
      <Label style={{ flex: 1 }}>{label}</Label>
    </View>
  );
}

const styles = StyleSheet.create({
  cats: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  cat: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 12, minHeight: 38 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
  sizeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  check: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, paddingVertical: 6, minHeight: 36 },
  box: { width: 20, height: 20, borderRadius: 5, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  actions: { flexDirection: 'row', gap: spacing.sm },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.md },
});
