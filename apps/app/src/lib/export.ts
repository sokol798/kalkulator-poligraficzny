/** Eksport: PDF karty zlecenia (expo-print), udostępnianie, CSV historii. */
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';

import { layoutLabel, strategyLabel, type Calculation } from '@/hooks/use-calculation';
import { calcLink } from '@/lib/calc-link';
import { fmtDate, fmtDec, fmtInt, fmtNum, fmtRate, plural } from '@/lib/format';
import { useAppStore, type CalcInputs, type HistoryEntry } from '@/store/app-store';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Dane firmy z ustawień (opcjonalne) – nagłówek wydruków. */
export function companyHeader(): { name: string; contact: string } {
  const st = useAppStore.getState().settings;
  return { name: (st.companyName ?? '').trim(), contact: (st.companyContact ?? '').trim() };
}

/** „Druk (209 ark. × 2 str. × 0,50 zł)” – dwustronny liczy obie strony arkusza. */
export function printLabel(inputs: CalcInputs, sheets: number): string {
  const sides = inputs.printSides === 2 ? ' × 2 str.' : '';
  return `Druk (${fmtInt(sheets)} ark.${sides} × ${fmtRate(inputs.printPerSheet ?? 0)} zł)`;
}

export interface CardRow {
  label: string;
  value: string;
  /** Wiersz podsumowania (pogrubiony). */
  strong?: boolean;
}
export interface CardSection {
  title: string;
  rows: CardRow[];
}

/** Opis układu: „9 szt. · 3 × 3 · pion” albo „19 szt. · 15 + 4 obrócone”. */
export function layoutText(c: Calculation): string {
  const b = c.imposition.best;
  if (!b || !c.ups) return '—';
  if (b.strategy === 'mixed' && b.rotated > 0) return `${c.ups} szt. · ${c.ups - b.rotated} + ${b.rotated} ${plural(b.rotated, 'obrócony', 'obrócone', 'obróconych')}`;
  return `${c.ups} szt. · ${b.columns} × ${b.rows} · ${strategyLabel(c)}`;
}

/** Najważniejsze liczby na górze karty zlecenia. */
export function cardKeyFigures(inputs: CalcInputs, c: Calculation): { label: string; value: string; unit?: string }[] {
  const money = c.quote ? { label: 'Cena brutto', value: fmtDec(c.quote.gross, 2), unit: 'zł' } : c.cost != null ? { label: 'Koszt papieru', value: fmtDec(c.cost, 2), unit: 'zł' } : { label: 'Papier', value: fmtDec(c.totalWeightKg, 1), unit: 'kg' };
  return [
    { label: `Arkuszy ${c.sheet.name}`, value: c.ups ? fmtInt(c.grossSheets) : '—', unit: 'ark.' },
    { label: 'Nakład', value: fmtInt(inputs.quantity), unit: 'szt.' },
    { label: 'Na arkuszu', value: c.ups ? String(c.ups) : '—', unit: 'szt.' },
    money,
  ];
}

/** Data i godzina w czasie urządzenia, w zapisie rozumianym przez Excela: RRRR-MM-DD GG:MM. */
export function localStamp(ts: number): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Karta zlecenia ułożona w sekcje – ta sama na ekranie, w PDF i w tekście do skopiowania. */
export function cardSections(inputs: CalcInputs, c: Calculation): CardSection[] {
  const size = (w: number, h: number) => `${fmtNum(w)} × ${fmtNum(h)} mm`;
  const named = c.formatName && !/×/.test(c.formatName) ? ` · ${c.formatName}` : '';
  const out: CardSection[] = [
    {
      title: 'Produkt',
      rows: [
        { label: 'Format netto', value: `${size(inputs.width, inputs.height)}${named}` },
        { label: `Ze spadami ${fmtNum(inputs.bleed)} mm`, value: size(c.itemWithBleed.width, c.itemWithBleed.height) },
        { label: 'Nakład', value: `${fmtInt(inputs.quantity)} szt.` },
        { label: 'Papier', value: `${inputs.grammage} g/m²` },
      ],
    },
    {
      title: 'Arkusz i układ',
      rows: [
        { label: 'Arkusz', value: `${c.sheet.name} · ${size(c.sheet.size.width, c.sheet.size.height)}` },
        { label: 'Marginesy (chwyt / boki)', value: `${fmtNum(c.sheet.marginTop)} / ${fmtNum(c.sheet.marginSides)} mm` },
        { label: 'Użytki na arkuszu', value: layoutText(c) },
        { label: 'Ułożenie', value: layoutLabel(inputs, c) },
        { label: 'Wykorzystanie arkusza', value: `${c.utilization} %` },
        { label: 'Ostatni arkusz nakładu', value: c.ups ? `${c.lastSheetUps} z ${c.ups} szt.` : '—' },
        { label: 'Cięcia gilotyną (szac.)', value: `${c.cuts} na arkusz` },
      ],
    },
    {
      title: 'Arkusze i papier',
      rows: [
        { label: 'Arkusze na nakład', value: `${fmtInt(c.sheets)} ark.${c.roundingExtra ? ` (w tym ${c.roundingExtra} zapasu)` : ''}` },
        ...(c.wasteSheets > 0 ? [{ label: `Naddatek ${fmtNum(inputs.wastePercent, 1)} %`, value: `+ ${fmtInt(c.wasteSheets)} ark.` }] : []),
        { label: 'Razem do zakupu', value: `${fmtInt(c.grossSheets)} ark. ${c.sheet.name}`, strong: true },
        { label: 'Waga arkusza', value: `${fmtDec(c.sheetWeightG, 1)} g` },
        { label: 'Waga papieru', value: `${fmtDec(c.totalWeightKg, 1)} kg` },
        { label: 'Waga 1 szt. / nakładu', value: `${fmtDec(c.pieceWeightG, 1)} g / ${fmtDec(c.runWeightKg, 1)} kg` },
      ],
    },
  ];
  const costs: CardRow[] = [];
  if (c.cost != null) {
    costs.push({ label: `Papier (${fmtInt(c.grossSheets)} × ${fmtRate(inputs.pricePerSheet)} zł)`, value: `${fmtDec(c.cost, 2)} zł` });
    if (!c.quote) costs.push({ label: 'Papier na 1 szt.', value: `${fmtDec(c.costPerPiece ?? 0, (c.costPerPiece ?? 0) < 0.1 ? 4 : 2)} zł`, strong: true });
  }
  const q = c.quote;
  if (q) {
    if ((inputs.printPerSheet ?? 0) > 0) costs.push({ label: printLabel(inputs, c.grossSheets), value: `${fmtDec(q.printCost, 2)} zł` });
    const extra = (inputs.setupCost ?? 0) + (inputs.finishingCost ?? 0);
    if (extra > 0) costs.push({ label: 'Przygotowanie i obróbka', value: `${fmtDec(extra, 2)} zł` });
    costs.push({ label: 'Koszt razem', value: `${fmtDec(q.totalCost, 2)} zł` });
    if (q.margin > 0) costs.push({ label: `Narzut ${fmtNum(inputs.marginPercent ?? 0, 2)} %`, value: `${fmtDec(q.margin, 2)} zł` });
    costs.push({ label: 'Cena netto', value: `${fmtDec(q.net, 2)} zł` });
    costs.push({ label: `VAT ${inputs.vatPercent ?? 23} %`, value: `${fmtDec(q.vat, 2)} zł` });
    costs.push({ label: 'Cena brutto', value: `${fmtDec(q.gross, 2)} zł`, strong: true });
    costs.push({ label: 'Za sztukę netto / brutto', value: `${fmtDec(q.netPerPiece, 4)} / ${fmtDec(q.grossPerPiece, 4)} zł` });
  }
  if (costs.length) out.push({ title: q ? 'Wycena' : 'Koszt', rows: costs });
  return out;
}

export function cardText(name: string, inputs: CalcInputs, c: Calculation, when = Date.now()): string {
  const co = companyHeader();
  return [
    ...(co.name ? [[co.name, co.contact].filter(Boolean).join(' · ')] : []),
    `KARTA ZLECENIA – ${name || `Obliczenie ${c.formatName}`}`,
    `Data: ${fmtDate(when)}`,
    ...cardSections(inputs, c).flatMap((sec) => ['', sec.title.toUpperCase(), ...sec.rows.map((r) => `${r.label}: ${r.value}`)]),
    '',
    `Link do obliczenia: ${calcLink(inputs)}`,
  ].join('\n');
}

function previewSvg(c: Calculation): string {
  if (c.imposition.best && !c.imposition.best.items.length) return '<p>Podgląd pominięto ze względu na liczbę użytków.</p>';
  const { sheet, margins } = c.imposition.input;
  const scale = 220 / Math.max(sheet.width, sheet.height);
  const w = sheet.width * scale;
  const h = sheet.height * scale;
  const all = c.imposition.best?.items ?? [];
  // Obrócone o 90° (mniejszość w układzie mieszanym) – ciemniejsze, jak na ekranie.
  const main = all.filter((it) => it.orientation === 'portrait').length * 2 >= all.length ? 'portrait' : 'landscape';
  const items = all
    .map((it, i) => {
      const x = it.x * scale;
      const y = it.y * scale;
      const iw = Math.max(0.2, it.width * scale - 1);
      const ih = Math.max(0.2, it.height * scale - 1);
      return `<rect x="${x}" y="${y}" width="${iw}" height="${ih}" fill="${it.orientation === main ? '#fff' : '#cfd6e0'}" stroke="#dbe0e5"/>${c.ups <= 100 ? `<text x="${x + iw / 2}" y="${y + ih / 2 + 4}" font-size="10" text-anchor="middle" fill="#5c6670">${i + 1}</text>` : ''}`;
    })
    .join('');
  const grip = margins.top ? `<line x1="0" y1="${margins.top * scale}" x2="${w}" y2="${margins.top * scale}" stroke="#5c6670" stroke-dasharray="3 2"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#eceff2" rx="4"/>${grip}${items}</svg>`;
}

export function cardHtml(name: string, inputs: CalcInputs, c: Calculation, when = Date.now()): string {
  const title = name || `Obliczenie ${c.formatName}`;
  const figures = cardKeyFigures(inputs, c)
    .map((f) => `<div class="fig"><div class="lbl">${esc(f.label)}</div><div class="num">${esc(f.value)}${f.unit ? ` <small>${esc(f.unit)}</small>` : ''}</div></div>`)
    .join('');
  const sections = cardSections(inputs, c)
    .map((sec) => `<section><h2>${esc(sec.title)}</h2><table>${sec.rows.map((r) => `<tr${r.strong ? ' class="strong"' : ''}><td>${esc(r.label)}</td><td>${esc(r.value)}</td></tr>`).join('')}</table></section>`)
    .join('');
  return `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
*{box-sizing:border-box}body{font-family:Inter,-apple-system,Helvetica,Arial,sans-serif;color:#111;margin:32px;font-size:13px;line-height:1.4}
.head{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #111;padding-bottom:10px;margin-bottom:18px}
.kicker{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#5c6670;font-weight:600}h1{font-size:22px;margin:2px 0 0;letter-spacing:-.3px}
.date{color:#5c6670;text-align:right}.figs{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:20px}
.fig{border:1px solid #dbe0e5;border-radius:10px;padding:10px 12px}.lbl{color:#5c6670;font-size:11px}.num{font-size:24px;font-weight:600;letter-spacing:-.6px;margin-top:2px}.num small{font-size:12px;color:#5c6670;font-weight:500;letter-spacing:0}
.body{display:grid;grid-template-columns:240px 1fr;gap:24px;align-items:start}.prev{text-align:center;color:#5c6670;font-size:11px}.prev svg{display:block;margin:0 auto 6px}
section{break-inside:avoid;margin-bottom:14px}h2{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#5c6670;margin:0 0 4px;font-weight:600}
table{border-collapse:collapse;width:100%}td{padding:5px 0;border-bottom:1px solid #e6e9ed;vertical-align:top}td:last-child{text-align:right;padding-left:12px}tr.strong td{font-weight:700;border-bottom:1.5px solid #111}
.foot{margin-top:18px;color:#5c6670;font-size:11px}
</style></head><body>
${companyHtml()}<div class="head"><div><div class="kicker">Karta zlecenia</div><h1>${esc(title)}</h1></div><div class="date">${esc(fmtDate(when))}</div></div>
<div class="figs">${figures}</div>
<div class="body"><div class="prev">${previewSvg(c)}${esc(c.sheet.name)} · ${esc(layoutText(c))}</div><div>${sections}</div></div>
<div class="foot">Wyliczenie orientacyjne – przed zamówieniem potwierdź z drukarnią arkusz, marginesy i naddatek.</div>
</body></html>`;
}

/** Nagłówek HTML z danymi firmy (pusty, gdy nie ustawiono). */
export function companyHtml(): string {
  const co = companyHeader();
  if (!co.name) return '';
  return `<div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #111;padding-bottom:8px;margin-bottom:18px"><b style="font-size:16px">${esc(co.name)}</b><span style="color:#5c6670">${esc(co.contact)}</span></div>`;
}

/** Drukuje (lub zapisuje jako PDF) dowolny dokument HTML: web – ukryta ramka, aplikacja – plik PDF i udostępnianie. */
export async function printHtml(html: string, title: string): Promise<void> {
  if (Platform.OS === 'web') {
    const frame = document.createElement('iframe');
    frame.title = title;
    frame.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;border:0';
    await new Promise<void>((resolve, reject) => {
      frame.onload = () => {
        const win = frame.contentWindow;
        if (!win || typeof win.print !== 'function') {
          frame.remove();
          reject(new Error('Drukowanie niedostępne'));
          return;
        }
        win.addEventListener('afterprint', () => frame.remove(), { once: true });
        try {
          win.focus();
          win.print();
          resolve();
        } catch (error) {
          frame.remove();
          reject(error);
        }
      };
      frame.srcdoc = html.replace('</style>', '@page{size:A4;margin:14mm}@media print{body{margin:0}}</style>');
      document.body.appendChild(frame);
    });
    return;
  }
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: title });
  }
}

export async function exportCardPdf(name: string, inputs: CalcInputs, c: Calculation, when?: number): Promise<void> {
  await printHtml(cardHtml(name, inputs, c, when), name || 'Karta zlecenia');
}

/** Kopiuje tekst do schowka (web) albo otwiera systemowe udostępnianie (aplikacja). */
export async function copyText(text: string, title: string): Promise<'copied' | 'shared'> {
  if (Platform.OS === 'web') {
    const nav = globalThis.navigator as Navigator & { clipboard?: { writeText(s: string): Promise<void> } };
    if (!nav.clipboard) throw new Error('Schowek niedostępny');
    await nav.clipboard.writeText(text);
    return 'copied';
  }
  await Share.share({ message: text, title });
  return 'shared';
}

export async function shareCard(name: string, inputs: CalcInputs, c: Calculation, when?: number): Promise<'shared' | 'copied'> {
  const text = cardText(name, inputs, c, when);
  if (Platform.OS === 'web') {
    const nav = globalThis.navigator as Navigator & { share?: (d: { text: string; title?: string }) => Promise<void>; clipboard?: { writeText(s: string): Promise<void> } };
    if (nav.share) {
      try {
        await nav.share({ title: name || 'Karta zlecenia', text });
        return 'shared';
      } catch (error) {
        // Anulowanie przez użytkownika przekazujemy dalej; np. NotAllowedError – próbujemy schowka.
        if (error instanceof Error && error.name === 'AbortError') throw error;
      }
    }
    if (!nav.clipboard) throw new Error('Schowek niedostępny');
    await nav.clipboard.writeText(text);
    return 'copied';
  }
  await Share.share({ message: text, title: name || 'Karta zlecenia' });
  return 'shared';
}

export function historyCsv(entries: HistoryEntry[]): string {
  const head = ['data', 'nazwa', 'format', 'szerokosc_mm', 'wysokosc_mm', 'spad_mm', 'naklad', 'arkusz', 'uzytkow_na_arkuszu', 'arkuszy', 'gramatura', 'waga_kg', 'koszt_pln', 'zapisane'];
  // Plik dla polskiego Excela: średnik jako separator i przecinek dziesiętny (inaczej 2.3 staje się datą).
  const cell = (v: string | number | boolean) => {
    // Plik dla polskiego Excela: przecinek dziesiętny (inaczej 2.3 staje się datą) i ochrona przed formułami.
    let s = typeof v === 'number' ? String(Math.round(v * 10000) / 10000).replace('.', ',') : String(v);
    if (typeof v === 'string' && (/^\s*[=+@-]/.test(s) || /^[\t\r\n]/.test(s))) s = "'" + s;
    return /[";\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = entries.map((e) =>
    [
      localStamp(e.createdAt),
      e.name,
      e.summary.formatName,
      e.inputs.width,
      e.inputs.height,
      e.inputs.bleed,
      e.inputs.quantity,
      e.summary.sheetName,
      e.summary.ups,
      e.summary.sheets,
      e.inputs.grammage,
      e.summary.weightKg,
      e.summary.cost ?? '',
      e.starred ? 1 : 0,
    ]
      .map(cell)
      .join(';'),
  );
  return '﻿' + [head.join(';'), ...lines].join('\n');
}

export async function exportHistoryCsv(entries: HistoryEntry[]): Promise<void> {
  const csv = historyCsv(entries);
  const filename = `historia-${localStamp(Date.now()).slice(0, 10)}.csv`;
  if (Platform.OS === 'web') {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  const file = new File(Paths.cache, filename);
  if (file.exists) file.delete();
  file.create();
  file.write(csv);
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: filename });
}

/** Kopiuje link do obliczenia (web: schowek; aplikacja: systemowe udostępnianie). */
export async function copyCalcLink(inputs: CalcInputs): Promise<'copied' | 'shared'> {
  const url = calcLink(inputs);
  if (Platform.OS === 'web') {
    const nav = globalThis.navigator as Navigator & { clipboard?: { writeText(s: string): Promise<void> } };
    if (!nav.clipboard) throw new Error('Schowek niedostępny');
    await nav.clipboard.writeText(url);
    return 'copied';
  }
  await Share.share({ message: url });
  return 'shared';
}
