/**
 * Poradniki (strony pod wyszukiwarki): co liczy narzędzie, jak z niego skorzystać, przykład policzony
 * na żywo tym samym silnikiem co kalkulator, pytania i odpowiedzi oraz przycisk do narzędzia.
 */
import { calculateSheets, mmToPx, sheetWeightG, spineThickness, upsOnSheet } from '@printcalc/core';
import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { ChevronRight } from '@/components/icons';
import { Card, Hairline, KV, Label, Screen, Text } from '@/components/ui';
import { MEMBERS_ONLY } from '@/features/account/members';
import { PRINTERS, PRINTERS_UPDATED } from '@/features/printers/printers-data';
import { PRINT_TYPES } from '@/features/printers/printers-types';
import { CATEGORY_SPEC } from '@/features/spec/spec-data';
import { fmtDec, fmtInt } from '@/lib/format';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import GUIDES from './guides.json';

export type GuideId = (typeof GUIDES)[number]['id'];
export { GUIDES };

type Example = { title: string; rows: [string, string][]; note?: string };

/** Przykłady liczone silnikiem aplikacji – zawsze zgodne z wynikiem w narzędziu. */
function example(id: string): Example | null {
  switch (id) {
    case 'kalkulator-uzytkow': {
      const ups = upsOnSheet({ sheet: { width: 320, height: 450 }, item: { width: 148, height: 210 }, bleed: 3, gutter: 0, margins: { top: 10, right: 5, bottom: 5, left: 5 }, allowMixed: true });
      return {
        title: 'Przykład: ulotki A5 na arkuszu SRA3',
        rows: [
          ['Użytek A5 netto', '148 × 210 mm'],
          ['Ze spadem 3 mm', '154 × 216 mm'],
          ['Arkusz SRA3', '320 × 450 mm'],
          ['Marginesy', 'chwyt 10 mm, reszta 5 mm'],
          ['Użytków na arkuszu', fmtInt(ups)],
        ],
      };
    }
    case 'kalkulator-arkuszy': {
      const r = calculateSheets({ quantity: 5000, ups: 8, wastePercent: 5, wasteMinSheets: 20 });
      return {
        title: 'Przykład: 5000 ulotek po 8 na arkuszu',
        rows: [
          ['Arkusze netto (5000 ÷ 8, w górę)', fmtInt(r.netSheets)],
          ['Naddatek 5 % (min. 20 ark.)', fmtInt(r.wasteSheets)],
          ['Arkuszy do zakupu', fmtInt(r.grossSheets)],
        ],
      };
    }
    case 'kalkulator-papieru': {
      const g = sheetWeightG(707, 1000, 130);
      return {
        title: 'Przykład: arkusz B1, papier 130 g/m²',
        rows: [
          ['Powierzchnia B1 (707 × 1000 mm)', '0,707 m²'],
          ['1 arkusz', `${fmtDec(g, 1)} g`],
          ['1000 arkuszy', `${fmtDec(g, 1)} kg`],
          ['Ryza (500 ark.)', `${fmtDec((g * 500) / 1000, 1)} kg`],
          ['W 10 kg papieru', `${fmtInt(Math.floor(10_000 / g))} ark.`],
        ],
      };
    }
    case 'kalkulator-grzbietu':
      return {
        title: 'Przykład: 200 stron, papier offsetowy 80 g/m²',
        rows: [
          ['Kartek (200 ÷ 2)', '100'],
          // Ten sam wolumen co chip „offset” w przeliczniku grubości (1,25) – przykład daje wynik jak narzędzie.
          ['Grubość kartki (80 g × wolumen 1,25)', '100 µm'],
          ['Grzbiet bloku', `ok. ${fmtDec(spineThickness(200, 80, 1.25), 1)} mm`],
        ],
        note: 'Sam blok, bez okładki i kleju – grubość okładki dolicza kalkulator po wyborze oprawy.',
      };
    case 'kalkulator-dpi':
      return {
        title: 'Przykład: plik A4 w 300 DPI',
        rows: [
          ['A4 netto (210 × 297 mm)', `${fmtInt(mmToPx(210, 300))} × ${fmtInt(mmToPx(297, 300))} px`],
          ['Ze spadem 3 mm (216 × 303 mm)', `${fmtInt(mmToPx(216, 300))} × ${fmtInt(mmToPx(303, 300))} px`],
          ['A4 w 150 DPI', `${fmtInt(mmToPx(210, 150))} × ${fmtInt(mmToPx(297, 150))} px`],
        ],
      };
    case 'specyfikacja-do-druku':
      return {
        title: `Przykład: ulotka A5, spad ${CATEGORY_SPEC.leaflets.bleed} mm`,
        rows: [
          ['Format netto (po cięciu)', '148 × 210 mm'],
          ['Format brutto (plik ze spadem)', `${148 + 2 * CATEGORY_SPEC.leaflets.bleed} × ${210 + 2 * CATEGORY_SPEC.leaflets.bleed} mm`],
          ['Margines bezpieczeństwa', `teksty min. ${CATEGORY_SPEC.leaflets.safe} mm od krawędzi`],
          ['Kolory', 'CMYK, profil wg drukarni'],
          ['Zdjęcia', '300 DPI w skali 1:1'],
        ],
      };
    case 'baza-drukarni': {
      const regions = new Set(PRINTERS.map((p) => p.voivodeship)).size;
      return {
        title: `Co jest w bazie (stan: ${PRINTERS_UPDATED})`,
        rows: [
          ['Drukarni', fmtInt(PRINTERS.length)],
          ['Województw', fmtInt(regions)],
          ...PRINT_TYPES.map((t) => [t.label, fmtInt(PRINTERS.filter((p) => p.types.includes(t.key)).length)] as [string, string]),
        ],
      };
    }
    default:
      return null;
  }
}

function LinkRow({ href, label, last }: { href: string; label: string; last?: boolean }) {
  const theme = useTheme();
  return (
    <>
      <Link href={href as Href} asChild>
        <Pressable accessibilityRole="link" style={styles.linkRow}>
          <Text variant="body" style={{ flex: 1 }}>
            {label}
          </Text>
          <ChevronRight color={theme.muted} />
        </Pressable>
      </Link>
      {last ? null : <Hairline />}
    </>
  );
}

// Uwaga: <Link asChild> przekazuje dalej tylko pojedynczy obiekt stylu – tablicę i funkcję (pressed) gubi,
// dlatego style są spłaszczane (StyleSheet.flatten).

/** Lista poradników (np. na stronie „Jak liczymy”). */
export function GuideLinks({ exclude }: { exclude?: string }) {
  const items = GUIDES.filter((g) => g.id !== exclude);
  return (
    <Card style={{ paddingVertical: 4, gap: 0 }}>
      {items.map((g, i) => (
        <LinkRow key={g.id} href={`/${g.id}`} label={g.nav} last={i === items.length - 1} />
      ))}
    </Card>
  );
}

export function GuideScreen({ id }: { id: GuideId }) {
  const theme = useTheme();
  const g = GUIDES.find((x) => x.id === id)!;
  const ex = example(g.id);
  return (
    <Screen footer header={<AppHeader center={<View style={{ flex: 1 }} />} />}>
      <View style={{ gap: spacing.md }}>
        <Text variant="screenTitle" accessibilityRole="header" aria-level={1} style={styles.h1}>
          {g.h1}
        </Text>
        <Text variant="body" style={{ color: theme.muted }}>
          {g.intro}
        </Text>

        <Link href={g.cta.href as Href} asChild>
          <Pressable accessibilityRole="link" style={StyleSheet.flatten([styles.cta, { backgroundColor: theme.accent }])}>
            <Text variant="bodySemibold" style={{ color: theme.onAccent }}>
              {g.cta.label}
            </Text>
          </Pressable>
        </Link>

        {MEMBERS_ONLY && g.id === 'baza-drukarni' ? <Label>Baza drukarni jest dostępna po zalogowaniu – konto jest bezpłatne.</Label> : null}
        {MEMBERS_ONLY && g.id === 'specyfikacja-do-druku' ? <Label>Generator specyfikacji jest dostępny po zalogowaniu – konto jest bezpłatne.</Label> : null}

        <Card style={{ gap: spacing.sm }}>
          <Text variant="bodySemibold" accessibilityRole="header" aria-level={2}>
            {g.stepsTitle ?? 'Jak to policzyć'}
          </Text>
          {g.steps.map((s, i) => (
            <View key={s} style={styles.step}>
              <Text variant="bodySemibold" style={[styles.stepNo, { backgroundColor: theme.field }]}>
                {i + 1}
              </Text>
              <Text variant="body" style={{ flex: 1 }}>
                {s}
              </Text>
            </View>
          ))}
        </Card>

        {ex ? (
          <Card style={{ gap: spacing.xs }}>
            <Text variant="bodySemibold" accessibilityRole="header" aria-level={2}>
              {ex.title}
            </Text>
            <View>
              {ex.rows.map(([k, v], i) => (
                <KV key={k} label={k} value={v} last={i === ex.rows.length - 1} />
              ))}
            </View>
            {ex.note ? <Label style={{ fontSize: 12 }}>{ex.note}</Label> : null}
          </Card>
        ) : null}

        <Card style={{ gap: spacing.md }}>
          <Text variant="bodySemibold" accessibilityRole="header" aria-level={2}>
            Najczęstsze pytania
          </Text>
          {g.faq.map(([q, a]) => (
            <View key={q} style={{ gap: 2 }}>
              <Text variant="bodySemibold" accessibilityRole="header" aria-level={3} style={{ fontSize: 15 }}>
                {q}
              </Text>
              <Label>{a}</Label>
            </View>
          ))}
        </Card>

        <Label style={{ fontSize: 12 }}>Wyniki są orientacyjne i nie zastępują wiążącej wyceny drukarni.</Label>

        <Text variant="bodySemibold" accessibilityRole="header" aria-level={2}>
          Inne poradniki
        </Text>
        <GuideLinks exclude={g.id} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 26, lineHeight: 32 },
  cta: { alignSelf: 'flex-start', minHeight: 48, justifyContent: 'center', paddingHorizontal: 22, borderRadius: radius.pill },
  step: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  stepNo: { width: 26, height: 26, borderRadius: 13, textAlign: 'center', lineHeight: 26, overflow: 'hidden', fontSize: 14 },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingVertical: 6 },
});
