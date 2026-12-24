/** Ekran dokumentu prawnego (regulamin / polityka prywatności / licencje). */
import { Link, type Href } from 'expo-router';
import Head from 'expo-router/head';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';

import { ChevronRight } from '@/components/icons';
import { Card, Hairline, Label, Screen, StackHeader, Text } from '@/components/ui';
import { SITE } from '@/config/site';
import { cookiesSections, privacySections, termsSections, type LegalItem, type LegalSection } from '@/features/legal/legal-texts';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

/** Wszystkie dokumenty – każdy pokazuje na dole odnośniki do pozostałych. */
const DOCS: { title: string; href: string }[] = [
  { title: 'Regulamin', href: '/regulamin' },
  { title: 'Polityka prywatności', href: '/polityka-prywatnosci' },
  { title: 'Polityka cookies', href: '/polityka-cookies' },
  { title: 'Licencje', href: '/licencje' },
];

function RelatedDocs({ current }: { current: string }) {
  const theme = useTheme();
  const items = DOCS.filter((d) => d.title !== current);
  return (
    <Card style={{ paddingVertical: 4, gap: 0 }}>
      {items.map((d, i) => (
        <View key={d.href}>
          {/* <Link asChild> przekazuje dalej tylko pojedynczy obiekt stylu, stąd StyleSheet.flatten. */}
          <Link href={d.href as Href} asChild>
            <Pressable accessibilityRole="link" style={StyleSheet.flatten(styles.docLink)}>
              <Text variant="body" style={{ flex: 1 }}>
                {d.title}
              </Text>
              <ChevronRight color={theme.muted} />
            </Pressable>
          </Link>
          {i < items.length - 1 ? <Hairline /> : null}
        </View>
      ))}
    </Card>
  );
}

/** Wiersz z numerem po lewej („1.” albo „1)”) i treścią, która nie wchodzi pod numer. */
function Numbered({ mark, width, children }: { mark: string; width: number; children: React.ReactNode }) {
  return (
    <View style={styles.numbered}>
      <Text variant="label" color="muted" style={[styles.line, { width }]}>
        {mark}
      </Text>
      <View style={styles.numberedBody}>{children}</View>
    </View>
  );
}

function Item({ item, index }: { item: LegalItem; index: number }) {
  const text = typeof item === 'string' ? item : item.text;
  return (
    <Numbered mark={`${index + 1}.`} width={26}>
      <Text variant="label" style={styles.line}>
        {text}
      </Text>
      {typeof item === 'string'
        ? null
        : item.list.map((point, i) => (
            <Numbered key={i} mark={`${i + 1})`} width={22}>
              <Text variant="label" style={styles.line}>
                {point}
              </Text>
            </Numbered>
          ))}
    </Numbered>
  );
}

/** Tabela jako lista wpisów (pierwsza kolumna = tytuł wpisu) – tak samo czytelna na telefonie i na komputerze. */
function LegalTable({ head, rows }: NonNullable<LegalSection['table']>) {
  return rows.map((row, i) => (
    <View key={i} style={{ gap: 6 }}>
      {i > 0 ? <Hairline /> : null}
      <Text variant="label" style={[styles.line, styles.strong]}>
        {row[0]}
      </Text>
      {row.slice(1).map((cell, c) => (
        <Text key={c} variant="label" style={styles.line}>
          <Text variant="label" color="muted">{`${head[c + 1]}: `}</Text>
          {cell}
        </Text>
      ))}
    </View>
  ));
}

function Doc({ title, sections, children, dated = true }: { title: string; sections: LegalSection[]; children?: React.ReactNode; dated?: boolean }) {
  return (
    <Screen header={<StackHeader title={title} />} footer>
      <Head>
        <title>{`${title} · ${SITE.name}`}</title>
      </Head>
      {dated ? <Label style={{ marginHorizontal: spacing.xs, fontSize: 12 }}>{`Obowiązuje od ${SITE.legalDate}`}</Label> : null}
      {sections.map((s) => (
        <Card key={s.title} style={{ gap: spacing.sm }}>
          <Text variant="bodySemibold" accessibilityRole="header" aria-level={2}>
            {s.title}
          </Text>
          {s.lead ? (
            <Text variant="label" style={styles.line}>
              {s.lead}
            </Text>
          ) : null}
          {s.paragraphs?.map((p, i) => (
            <Text key={i} variant="label" style={styles.line}>
              {p}
            </Text>
          ))}
          {s.items?.map((it, i) => <Item key={i} item={it} index={i} />)}
          {s.defs?.map(([word, meaning], i) => (
            <Numbered key={word} mark={`${i + 1})`} width={26}>
              <Text variant="label" style={styles.line}>
                <Text variant="label" style={styles.strong}>
                  {word}
                </Text>
                {` – ${meaning}`}
              </Text>
            </Numbered>
          ))}
          {s.table ? <LegalTable {...s.table} /> : null}
        </Card>
      ))}
      {children}
      <Text variant="bodySemibold" accessibilityRole="header" aria-level={2} style={{ marginTop: spacing.sm, marginHorizontal: spacing.xs }}>
        Pozostałe dokumenty
      </Text>
      <RelatedDocs current={title} />
    </Screen>
  );
}

export function TermsScreen() {
  return <Doc title="Regulamin" sections={termsSections()} />;
}

export function CookiesScreen() {
  return <Doc title="Polityka cookies" sections={cookiesSections()} />;
}

export function PrivacyScreen() {
  return <Doc title="Polityka prywatności" sections={privacySections()} />;
}

const LICENSES: LegalSection[] = [
  {
    title: 'Czcionka Inter',
    paragraphs: ['© The Inter Project Authors. Licencja SIL Open Font License 1.1. Pełny tekst licencji: fonts/OFL.txt.'],
  },
  {
    title: 'Biblioteki programistyczne',
    paragraphs: [
      'Serwis korzysta z bibliotek open source, m.in. React, React Native for Web, Expo, Expo Router, React Native SVG, Zustand. Są one udostępnione głównie na licencji MIT. Pełna lista pakietów wraz z tekstami licencji i informacjami o prawach autorskich: licencje.txt.',
      'Fragmenty szablonu create-expo-app: © 650 Industries, Inc. (Expo), licencja MIT.',
    ],
  },
];

export function LicensesScreen() {
  const base = Platform.OS === 'web' ? `${(process.env.EXPO_BASE_URL ?? '').replace(/\/$/, '')}/` : SITE.url;
  return (
    <Doc title="Licencje" sections={LICENSES} dated={false}>
      <Card style={{ gap: spacing.sm }}>
        {[
          ['Pełna lista licencji (licencje.txt)', `${base}licencje.txt`],
          ['Licencja czcionki Inter (OFL.txt)', `${base}fonts/OFL.txt`],
        ].map(([label, href]) => (
          <Pressable key={href} accessibilityRole="link" onPress={() => void Linking.openURL(href!)}>
            <Text variant="body" style={{ textDecorationLine: 'underline' }}>
              {label}
            </Text>
          </Pressable>
        ))}
        <View />
      </Card>
    </Doc>
  );
}

const styles = StyleSheet.create({
  line: { lineHeight: 20 },
  strong: { fontWeight: '600' },
  numbered: { flexDirection: 'row' },
  numberedBody: { flex: 1, minWidth: 0, gap: 4 },
  docLink: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingVertical: 6 },
});
