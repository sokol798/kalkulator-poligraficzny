/** Eksport: PDF karty zlecenia (expo-print), udostępnianie, CSV historii. */
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';

import { strategyLabel, type Calculation } from '@/hooks/use-calculation';
import { calcLink } from '@/lib/calc-link';
import { fmtDate, fmtDec, fmtInt, fmtNum } from '@/lib/format';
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
  return `Druk (${fmtInt(sheets)} ark.${sides} × ${fmtDec(inputs.printPerSheet ?? 0, 2)} zł)`;
}

function quoteLines(inputs: CalcInputs, c: Calculation): [string, string][] {
  const q = c.quote;
  if (!q) return [];
  return [
    [printLabel(inputs, c.grossSheets), `${fmtDec(q.printCost, 2)} zł`],
    ['Przygotowanie + obróbka', `${fmtDec((inputs.setupCost ?? 0) + (inputs.finishingCost ?? 0), 2)} zł`],
    ['Koszt razem', `${fmtDec(q.totalCost, 2)} zł`],
    [`Narzut ${fmtDec(inputs.marginPercent ?? 0, 0)} %`, `${fmtDec(q.margin, 2)} zł`],
    ['Cena netto', `${fmtDec(q.net, 2)} zł`],
    [`VAT ${inputs.vatPercent ?? 23} %`, `${fmtDec(q.vat, 2)} zł`],
    ['Cena brutto', `${fmtDec(q.gross, 2)} zł`],
    ['Za sztukę netto / brutto', `${fmtDec(q.netPerPiece, 4)} / ${fmtDec(q.grossPerPiece, 4)} zł`],
  ];
}

export function cardText(name: string, inputs: CalcInputs, c: Calculation, when = Date.now()): string {
  const co = companyHeader();
  return [
    ...(co.name ? [[co.name, co.contact].filter(Boolean).join(' · ')] : []),
    name || `Obliczenie ${c.formatName}`,
    `Arkuszy ${c.sheet.name}: ${fmtInt(c.grossSheets)}${c.wasteSheets ? ` (${fmtInt(c.sheets)} + naddatek ${fmtInt(c.wasteSheets)})` : ''}`,
    `Nakład: ${fmtInt(inputs.quantity)} szt.`,
    `Układ: ${c.ups} na arkuszu (${strategyLabel(c)}), ostatni arkusz nakładu ${c.lastSheetUps} z ${c.ups} szt.`,
    `Format netto: ${fmtNum(inputs.width)} × ${fmtNum(inputs.height)} mm, spady ${fmtNum(inputs.bleed)} mm (${fmtNum(c.itemWithBleed.width)} × ${fmtNum(c.itemWithBleed.height)} mm)`,
    `Arkusz: ${c.sheet.name} ${fmtNum(c.sheet.size.width)} × ${fmtNum(c.sheet.size.height)} mm, marginesy ${fmtNum(c.sheet.marginTop)} / ${fmtNum(c.sheet.marginSides)} mm`,
    `Wykorzystanie arkusza: ${c.utilization} %`,
    `Papier: ${inputs.grammage} g/m², ${fmtDec(c.totalWeightKg, 1)} kg (${fmtInt(c.grossSheets)} × ${fmtDec(c.sheetWeightG, 1)} g)`,
    ...(c.cost != null ? [`Koszt papieru: ${fmtDec(c.cost, 2)} zł (${fmtInt(c.grossSheets)} × ${fmtDec(inputs.pricePerSheet, 2)} zł)`] : []),
    `Cięcia gilotyną (szac.): ${c.cuts} na arkusz`,
    ...quoteLines(inputs, c).map(([k, v]) => `${k}: ${v}`),
    `Data: ${fmtDate(when)}`,
    `Link do obliczenia: ${calcLink(inputs)}`,
  ].join('\n');
}

function previewSvg(c: Calculation): string {
  if (c.imposition.best && !c.imposition.best.items.length) return '<p>Podgląd pominięto ze względu na liczbę użytków.</p>';
  const { sheet, margins } = c.imposition.input;
  const scale = 220 / Math.max(sheet.width, sheet.height);
  const w = sheet.width * scale;
  const h = sheet.height * scale;
  const items = (c.imposition.best?.items ?? [])
    .map((it, i) => {
      const x = it.x * scale;
      const y = it.y * scale;
      const iw = Math.max(0.2, it.width * scale - 1);
      const ih = Math.max(0.2, it.height * scale - 1);
      return `<rect x="${x}" y="${y}" width="${iw}" height="${ih}" fill="#fff" stroke="#dbe0e5"/>${c.ups <= 100 ? `<text x="${x + iw / 2}" y="${y + ih / 2 + 4}" font-size="10" text-anchor="middle" fill="#5c6670">${i + 1}</text>` : ''}`;
    })
    .join('');
  const grip = margins.top ? `<line x1="0" y1="${margins.top * scale}" x2="${w}" y2="${margins.top * scale}" stroke="#5c6670" stroke-dasharray="3 2"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#eceff2" rx="4"/>${grip}${items}</svg>`;
}

export function cardHtml(name: string, inputs: CalcInputs, c: Calculation, when = Date.now()): string {
  const rows: [string, string][] = [
    ['Format netto', `${fmtNum(inputs.width)} × ${fmtNum(inputs.height)} mm (${c.formatName})`],
    [`Ze spadami ${fmtNum(inputs.bleed)} mm`, `${fmtNum(c.itemWithBleed.width)} × ${fmtNum(c.itemWithBleed.height)} mm`],
    ['Arkusz · marginesy', `${c.sheet.name} ${fmtNum(c.sheet.size.width)} × ${fmtNum(c.sheet.size.height)} · ${fmtNum(c.sheet.marginTop)} / ${fmtNum(c.sheet.marginSides)} mm`],
    ['Użytki na arkuszu', `${c.ups} szt. · ${strategyLabel(c)}`],
    ['Ostatni arkusz nakładu', `${c.lastSheetUps} z ${c.ups} szt.`],
    ['Wykorzystanie pola zadruku', `${c.utilization} %`],
    ...(c.wasteSheets ? ([[`Naddatek (${fmtNum(inputs.wastePercent, 1)} %)`, `${fmtInt(c.sheets)} + ${fmtInt(c.wasteSheets)} = ${fmtInt(c.grossSheets)} ark.`]] as [string, string][]) : []),
    [`Waga arkuszy (${fmtInt(c.grossSheets)} × ${fmtDec(c.sheetWeightG, 1)} g)`, `${fmtDec(c.totalWeightKg, 1)} kg`],
    ...(c.cost != null ? ([['Koszt papieru', `${fmtDec(c.cost, 2)} zł`], ['Koszt papieru na 1 szt.', `${fmtDec(c.costPerPiece ?? 0, (c.costPerPiece ?? 0) < 0.1 ? 4 : 2)} zł`]] as [string, string][]) : []),
    ['Cięcia gilotyną (szac.)', `${c.cuts} na arkusz`],
    ...quoteLines(inputs, c),
    ['Data', fmtDate(when)],
  ];
  return `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>${esc(name || 'Karta zlecenia')}</title>
<style>body{font-family:Inter,-apple-system,Helvetica,Arial,sans-serif;color:#111;margin:32px;font-size:14px}h1{font-size:22px;margin:0 0 4px}.sub{color:#5c6670;margin-bottom:24px}.top{display:flex;gap:28px;align-items:flex-start}.big{font-size:56px;font-weight:600;letter-spacing:-2px;line-height:1}.lbl{color:#5c6670;font-size:12px}.kv{display:grid;grid-template-columns:1fr auto;gap:8px 24px;margin-top:24px;border-top:1px solid #dbe0e5}.kv div{padding:8px 0;border-bottom:1px solid #dbe0e5}.stat{margin-top:10px}.stat b{font-size:16px}</style></head><body>
${companyHtml()}<h1>${esc(name || `Obliczenie ${c.formatName}`)}</h1><div class="sub">Karta zlecenia</div>
<div class="top">${previewSvg(c)}<div><div class="lbl">Arkuszy ${esc(c.sheet.name)}</div><div class="big">${fmtInt(c.grossSheets)}</div>
<div class="stat"><div class="lbl">Nakład</div><b>${fmtInt(inputs.quantity)} szt.</b></div>
<div class="stat"><div class="lbl">Użytki na arkuszu</div><b>${c.ups} szt.</b></div>
<div class="stat"><div class="lbl">Papier</div><b>${inputs.grammage} g/m² · ${fmtDec(c.totalWeightKg, 1)} kg</b></div></div></div>
<div class="kv">${rows.map(([k, v]) => `<div class="lbl">${esc(k)}</div><div>${esc(v)}</div>`).join('')}</div>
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
      new Date(e.createdAt).toISOString(),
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
  const filename = `historia-${new Date().toISOString().slice(0, 10)}.csv`;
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
