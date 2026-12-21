/**
 * Karta zlecenia: elegancki „dokument” z wynikiem obliczenia – nazwa i data, najważniejsze liczby,
 * rozkład na arkuszu oraz sekcje: produkt, arkusz i układ, arkusze i papier, koszt / wycena.
 * Te same sekcje trafiają do PDF i do tekstu do skopiowania.
 */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { BookmarkIcon, LinkIcon, PrinterIcon, ShareIcon } from '@/components/icons';
import { SheetPreview } from '@/components/sheet-preview';
import { TextField } from '@/components/text-field';
import { Card, Chip, IconButton, Label, PillButton, Screen, SectionLabel, StackHeader, Text } from '@/components/ui';
import { openMembersDialog } from '@/features/account/auth-dialog';
import { confirmDelete } from '@/features/library/library-screen';
import { hasMemberAccess } from '@/features/account/members';
import { summaryOf } from '@/features/calculator/use-auto-save';
import { useCurrentEntry } from '@/features/history/use-history';
import { computeCalculation, useCalculation } from '@/hooks/use-calculation';
import { useWide } from '@/hooks/use-wide';
import { t } from '@/i18n/pl';
import { calcLink, hasQuote } from '@/lib/calc-link';
import { cardKeyFigures, cardSections, cardText, copyCalcLink, exportCardPdf, layoutText, shareCard, companyHeader, type CardSection } from '@/lib/export';
import { CALC_ROUTE, goHome } from '@/lib/nav';
import { fmtDate, fmtInt } from '@/lib/format';
import { useAppStore } from '@/store/app-store';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

export function CardScreen() {
  const theme = useTheme();
  const wide = useWide();
  const currentInputs = useAppStore((s) => s.inputs);
  const { saveCurrent, toggleStar, renameEntry, removeEntry, newCalculation } = useAppStore();
  const entry = useCurrentEntry();
  const inputs = entry?.inputs ?? currentInputs;
  const liveCalc = useCalculation();
  const settings = useAppStore((s) => s.settings);
  const sheets = useAppStore((s) => s.sheets);
  const calc = entry
    ? computeCalculation(
        entry.inputs,
        {
          ...settings,
          rounding: entry.summary.rounding ?? settings.rounding,
          wasteMinSheets: entry.summary.wasteMinSheets ?? settings.wasteMinSheets,
        },
        sheets,
        entry.summary.formatName,
        entry.summary.sheet,
      )
    : liveCalc;
  const [exportMessage, setExportMessage] = useState('');
  const [shareText, setShareText] = useState('');
  const [name, setName] = useState(entry?.name ?? '');
  // Bieżący czas ustawiamy dopiero w przeglądarce – inaczej strona zbudowana wcześniej różni się od wyrenderowanej (błąd hydratacji).
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);
  const when = entry?.createdAt ?? now ?? undefined;
  const company = companyHeader();

  // Wpis z historii jest dostępny dopiero po wczytaniu danych i sprawdzeniu logowania – wtedy wpisujemy jego nazwę
  // w pole (inaczej pole było puste, a wyjście z niego kasowało nazwę w historii).
  const entryId = entry?.id;
  useEffect(() => {
    if (entry) setName(entry.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entryId]);

  const persistName = () => {
    if (entry && name !== entry.name) renameEntry(entry.id, name);
  };
  const remove = () =>
    entry &&
    confirmDelete(entry.name || t.history.untitled(entry.summary.formatName), () => {
      removeEntry(entry.id);
      if (router.canGoBack()) router.back();
      else router.replace('/history');
    });
  // Wpis zapisany starszą wersją aplikacji: lista historii pamięta liczby z dnia zapisu, a karta liczy od nowa.
  const savedDiffers = entry && !calc.issue && (entry.summary.sheets !== calc.grossSheets || entry.summary.ups !== calc.ups);
  const onStar = () => {
    // Historia jest dla zalogowanych – zamiast zapisu otwieramy okno logowania.
    if (!hasMemberAccess()) return openMembersDialog();
    if (entry) toggleStar(entry.id);
    else if (calc.ups) saveCurrent(summaryOf(calc, settings), { name, star: true });
  };
  const print = async () => {
    setExportMessage('');
    try {
      await exportCardPdf(name, inputs, calc, when);
    } catch {
      setExportMessage('Nie udało się otworzyć druku. Otwórz kalkulator w Safari lub Chrome i spróbuj ponownie.');
    }
  };
  const share = async () => {
    setExportMessage('');
    setShareText('');
    try {
      const method = await shareCard(name, inputs, calc, when);
      if (method === 'copied') setExportMessage('Wynik skopiowany.');
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      setShareText(cardText(name, inputs, calc, when));
    }
  };
  const copyLink = async () => {
    setExportMessage('');
    setShareText('');
    try {
      const r = await copyCalcLink(inputs);
      if (r === 'copied') setExportMessage(hasQuote(inputs) ? t.card.linkCopiedNoQuote : t.card.linkCopied);
    } catch {
      setShareText(calcLink(inputs));
    }
  };

  const figures = cardKeyFigures(inputs, calc);
  const sections = cardSections(inputs, calc);

  const preview = (
    <View style={[styles.previewBox, { backgroundColor: theme.field }]}>
      <SheetPreview result={calc.imposition} maxWidth={wide ? 300 : 240} maxHeight={wide ? 300 : 220} numbered accessibilityLabel={t.calc.preview} />
      <Text variant="label" color="muted" style={{ textAlign: 'center' }}>
        {`${calc.sheet.name} · ${layoutText(calc)} · ${calc.utilization} %`}
      </Text>
      {calc.imposition.best?.strategy === 'mixed' ? (
        <Text variant="small" color="muted" style={{ textAlign: 'center' }}>
          Użytki w innym odcieniu są obrócone o 90°.
        </Text>
      ) : null}
    </View>
  );

  return (
    <Screen
      wide="medium"
      header={
        <StackHeader
          title={t.card.title}
          right={
            <IconButton accessibilityLabel={entry?.starred ? t.calc.saved : t.calc.save} onPress={onStar}>
              <BookmarkIcon color={theme.ink} filled={!!entry?.starred} />
            </IconButton>
          }
        />
      }>
      {/* Dokument */}
      <View style={[styles.doc, { backgroundColor: theme.surface }, Platform.OS === 'web' && ({ boxShadow: '0 1px 2px rgba(17,17,17,0.04), 0 8px 28px rgba(17,17,17,0.06)' } as object)]}>
        <View style={[styles.docHead, { borderBottomColor: theme.ink }]}>
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            <Text variant="section" color="muted">
              {company.name ? `${company.name} · karta zlecenia` : 'Karta zlecenia'}
            </Text>
            <TextField value={name} onChangeText={setName} onBlur={persistName} placeholder={t.history.untitled(calc.formatName)} accessibilityLabel={t.card.name} />
          </View>
          <View style={{ alignItems: 'flex-end', gap: 2 }}>
            <Text variant="small" color="muted">
              {t.card.date}
            </Text>
            <Text variant="bodySemibold">{when ? fmtDate(when) : '—'}</Text>
          </View>
        </View>

        <View style={styles.figures}>
          {figures.map((f, i) => (
            <View key={f.label} style={[styles.figure, { borderColor: i === 0 ? theme.ink : theme.border, backgroundColor: i === 0 ? theme.ink : 'transparent' }, wide ? { flexBasis: '22%' } : { flexBasis: '45%' }]}>
              <Text variant="small" color={i === 0 ? 'onInk' : 'muted'} numberOfLines={1}>
                {f.label}
              </Text>
              <Text variant="heroSmall" color={i === 0 ? 'onInk' : 'ink'} numberOfLines={1} adjustsFontSizeToFit style={styles.figureValue}>
                {f.value}
                {f.unit ? (
                  <Text variant="label" color={i === 0 ? 'onInk' : 'muted'}>
                    {` ${f.unit}`}
                  </Text>
                ) : null}
              </Text>
            </View>
          ))}
        </View>

        {wide ? (
          <View style={styles.body}>
            <View style={{ width: 320, gap: spacing.lg }}>
              {preview}
              {sections.slice(0, 1).map((sec) => (
                <Section key={sec.title} section={sec} />
              ))}
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: spacing.lg }}>
              {sections.slice(1).map((sec) => (
                <Section key={sec.title} section={sec} />
              ))}
            </View>
          </View>
        ) : (
          <View style={{ gap: spacing.lg }}>
            {preview}
            {sections.map((sec) => (
              <Section key={sec.title} section={sec} />
            ))}
          </View>
        )}
        <Text variant="small" color="muted">
          Wyliczenie orientacyjne – przed zamówieniem potwierdź z drukarnią arkusz, marginesy i naddatek.
        </Text>
      </View>

      {entry && !entry.summary.sheet ? <Label>Starszy wpis. Szczegóły obliczono ponownie z bieżącymi ustawieniami.</Label> : null}
      {savedDiffers ? (
        <Label>{`Przy zapisie wyszło: ${fmtInt(entry.summary.sheets)} ark. (${fmtInt(entry.summary.ups)} na arkuszu). Od tego czasu poprawiliśmy liczenie – karta pokazuje aktualny wynik.`}</Label>
      ) : null}
      {exportMessage ? <Text accessibilityLiveRegion="polite">{exportMessage}</Text> : null}
      {shareText ? (
        <Card>
          <Label>Skopiuj tekst wyniku</Label>
          <Text selectable>{shareText}</Text>
        </Card>
      ) : null}

      <View style={[styles.actions, wide && { maxWidth: 860 }]}>
        <PillButton title={t.card.pdf} icon={<PrinterIcon color={theme.onInk} />} style={styles.action} disabled={!calc.ups} onPress={() => void print()} />
        <PillButton kind="secondary" title={t.card.share} icon={<ShareIcon color={theme.ink} />} style={styles.action} disabled={!calc.ups} onPress={() => void share()} />
        <PillButton kind="secondary" title={t.card.copyLink} icon={<LinkIcon color={theme.ink} />} style={styles.action} disabled={!calc.ups} onPress={() => void copyLink()} />
      </View>
      {Platform.OS === 'web' ? <Label style={{ textAlign: 'center' }}>{t.card.pdfHint}</Label> : null}
      <View style={styles.actions}>
        <PillButton kind="secondary" title="Zmień dane" onPress={() => router.dismissTo(CALC_ROUTE)} style={styles.action} />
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
      {entry ? (
        <View style={{ alignItems: 'center' }}>
          <Chip label={t.card.remove} onPress={remove} accessibilityLabel={t.card.remove} />
        </View>
      ) : null}
    </Screen>
  );
}

function Section({ section }: { section: CardSection }) {
  const theme = useTheme();
  return (
    <View>
      <SectionLabel style={{ marginBottom: spacing.xs, marginHorizontal: 0, marginTop: 0 }}>{section.title}</SectionLabel>
      {section.rows.map((r, i) => (
        <View
          key={r.label}
          style={[
            styles.row,
            { borderBottomColor: r.strong ? theme.ink : theme.border, borderBottomWidth: r.strong ? 1.5 : i === section.rows.length - 1 ? 0 : StyleSheet.hairlineWidth },
          ]}>
          <Text variant={r.strong ? 'bodySemibold' : 'label'} color={r.strong ? 'ink' : 'muted'} style={{ flex: 1 }}>
            {r.label}
          </Text>
          <Text variant={r.strong ? 'bodySemibold' : 'body'} style={[styles.rowValue, Platform.OS === 'web' && ({ overflowWrap: 'anywhere' } as object)]}>
            {r.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  doc: { borderRadius: radius.xl, padding: 20, gap: spacing.lg },
  docHead: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.lg, borderBottomWidth: 2, paddingBottom: spacing.md },
  figures: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  figure: { flexGrow: 1, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10, gap: 2, minWidth: 0 },
  figureValue: { fontSize: 26, lineHeight: 32, letterSpacing: -0.8 },
  previewBox: { borderRadius: radius.md, padding: spacing.lg, alignItems: 'center', gap: spacing.sm },
  body: { flexDirection: 'row', gap: spacing.xl, alignItems: 'flex-start' },
  row: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.md, paddingVertical: 8 },
  rowValue: { textAlign: 'right', flexShrink: 1, maxWidth: '62%' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  action: { flexGrow: 1, flexBasis: 160 },
});
