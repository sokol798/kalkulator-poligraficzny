/** Ekran dokumentu prawnego (regulamin / polityka prywatności / licencje). */
import { Link, type Href } from 'expo-router';
import Head from 'expo-router/head';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';

import { ChevronRight } from '@/components/icons';
import { Card, Hairline, Label, Screen, StackHeader, Text } from '@/components/ui';
import { ACCOUNTS_ENABLED, SITE } from '@/config/site';
import { cookiesSections, privacySections, termsSections, type LegalSection } from '@/features/legal/legal-texts';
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

function Doc({ title, intro, sections, children, dated = true }: { title: string; intro?: string; sections: LegalSection[]; children?: React.ReactNode; dated?: boolean }) {
  return (
    <Screen header={<StackHeader title={title} />} footer>
      <Head>
        <title>{`${title} · ${SITE.name}`}</title>
      </Head>
      {dated ? <Label style={{ marginHorizontal: spacing.xs, fontSize: 12 }}>{`Obowiązuje od ${SITE.legalDate}`}</Label> : null}
      {intro ? <Label style={{ marginHorizontal: spacing.xs }}>{intro}</Label> : null}
      {sections.map((s) => (
        <Card key={s.title} style={{ gap: spacing.sm }}>
          <Text variant="bodySemibold" accessibilityRole="header" aria-level={2}>
            {s.title}
          </Text>
          {s.paragraphs.map((p, i) => (
            <Text key={i} variant="label" style={{ lineHeight: 20 }}>
              {p}
            </Text>
          ))}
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
  return (
    <Doc
      title="Regulamin"
      intro={
        ACCOUNTS_ENABLED
          ? 'Krótko: wszystko jest bezpłatne. Kalkulatory i przelicznik działają bez konta. Specyfikacja do druku, baza drukarni i historia obliczeń są dla zalogowanych – konto jest bezpłatne i daje też te same dane na kilku urządzeniach. Wyniki są orientacyjne – przed zamówieniem potwierdź je z drukarnią.'
          : 'Krótko: narzędzia są bezpłatne i działają bez konta. Wyniki są orientacyjne – przed zamówieniem potwierdź je z drukarnią.'
      }
      sections={termsSections()}
    />
  );
}

export function CookiesScreen() {
  return <Doc title="Polityka cookies" intro="Krótko: DrukStudio nie używa plików cookies. W przeglądarce zapisuje tylko to, co jest konieczne do działania, dlatego nie pokazujemy baneru z prośbą o zgodę." sections={cookiesSections()} />;
}

export function PrivacyScreen() {
  return (
    <Doc
      title="Polityka prywatności"
      intro={
        ACCOUNTS_ENABLED
          ? 'Krótko: bez konta wszystko, co wpisujesz, zostaje na Twoim urządzeniu. Konto jest dobrowolne i otwiera specyfikację do druku, bazę drukarni oraz historię obliczeń. Jeśli je założysz, Twoje ustawienia, własne formaty i arkusze oraz historia są też przechowywane na naszym serwerze – po to, żeby były dostępne na innych urządzeniach. Poza tym dane osobowe przetwarzamy tylko wtedy, gdy do nas napiszesz, oraz w bazie drukarni (publiczne dane kontaktowe firm).'
          : 'Krótko: nie zbieramy danych o Tobie – wszystko, co wpisujesz, zostaje na Twoim urządzeniu. Dane osobowe przetwarzamy tylko wtedy, gdy do nas napiszesz, oraz w bazie drukarni (publiczne dane kontaktowe firm).'
      }
      sections={privacySections()}
    />
  );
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
  docLink: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingVertical: 6 },
});
