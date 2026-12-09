/** Ekran dokumentu prawnego (regulamin / polityka prywatności / licencje). */
import Head from 'expo-router/head';
import { Linking, Platform, Pressable, View } from 'react-native';

import { Card, Label, Screen, StackHeader, Text } from '@/components/ui';
import { SITE } from '@/config/site';
import { privacySections, termsSections, type LegalSection } from '@/features/legal/legal-texts';
import { spacing } from '@/theme/tokens';

function Doc({ title, intro, sections, children }: { title: string; intro?: string; sections: LegalSection[]; children?: React.ReactNode }) {
  return (
    <Screen header={<StackHeader title={title} />} footer>
      <Head>
        <title>{`${title} · ${SITE.name}`}</title>
      </Head>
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
    </Screen>
  );
}

export function TermsScreen() {
  return <Doc title="Regulamin" sections={termsSections()} />;
}

export function PrivacyScreen() {
  return <Doc title="Polityka prywatności" intro="Krótko: nie zbieramy danych o Tobie – wszystko, co wpisujesz, zostaje na Twoim urządzeniu. Dane osobowe przetwarzamy tylko wtedy, gdy do nas napiszesz, oraz w bazie drukarni (publiczne dane kontaktowe firm)." sections={privacySections()} />;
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
    <Doc title="Licencje" sections={LICENSES}>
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
