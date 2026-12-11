/** „O DrukStudio” – krótki opis serwisu i jego narzędzi (pigułka „DrukStudio” na ekranie głównym i „i” w ustawieniach). */
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Card, Label, PillButton, Screen, StackHeader, Text } from '@/components/ui';
import { ACCOUNTS_ENABLED, SITE } from '@/config/site';
import { TOOLS, ToolIcon } from '@/features/calculator/functions-menu';
import { openContact } from '@/features/tools/tool-header';
import { spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

const WHAT: Record<string, string> = {
  calc: 'Liczy, ile użytków zmieści się na arkuszu i ile arkuszy potrzeba na nakład – z naddatkiem, wagą i kosztem papieru, wyceną z narzutem i VAT oraz kartą zlecenia do PDF.',
  basic: 'Zwykły kalkulator z kolejnością działań i procentami. Działa też z klawiatury.',
  convert: 'Jednostki długości, piksele i DPI, waga i grubość papieru, grzbiet książki, powierzchnia m² i skalowanie formatu.',
  spec: 'Dla wybranego produktu podaje format pliku ze spadami, margines bezpieczeństwa, profil ICC, limit farby i rozdzielczość – gotowe do wysłania grafikowi.',
  printers: 'Lista drukarni z całej Polski z telefonem, e-mailem i stroną – z wyszukiwarką oraz filtrem województwa i rodzaju druku.',
};

export function AboutScreen() {
  const theme = useTheme();
  return (
    <Screen footer header={<StackHeader title="O DrukStudio" />}>
      <Card style={{ gap: spacing.sm }}>
        <Text variant="bodySemibold">Co to jest</Text>
        <Label style={styles.p}>DrukStudio – poligrafia w jednym miejscu. To darmowy zestaw narzędzi dla drukarni, grafików i osób zamawiających druk. Działa w przeglądarce na telefonie i komputerze – także bez internetu, po pierwszym otwarciu.</Label>
      </Card>

      <Card style={{ gap: 0, paddingVertical: spacing.sm }}>
        {TOOLS.map((tool) => (
          <Pressable key={tool.key} onPress={() => router.push(tool.route)} accessibilityRole="link" accessibilityLabel={`${tool.label}. ${WHAT[tool.key]}`} style={({ pressed }) => [styles.tool, { opacity: pressed ? 0.6 : 1 }]}>
            <View style={{ marginTop: 2 }}>
              <ToolIcon tool={tool.key} color={theme.ink} size={22} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="bodySemibold">{tool.label}</Text>
              <Label style={styles.p}>{WHAT[tool.key]}</Label>
            </View>
          </Pressable>
        ))}
      </Card>

      <Card style={{ gap: spacing.sm }}>
        <Text variant="bodySemibold">{ACCOUNTS_ENABLED ? 'Kalkulatory bez logowania, bez śledzenia' : 'Bez logowania, bez śledzenia'}</Text>
        <Label style={styles.p}>
          {ACCOUNTS_ENABLED
            ? 'Kalkulatory i przelicznik działają bez konta. Specyfikacja do druku, baza drukarni i historia obliczeń są dostępne po założeniu bezpłatnego konta – wtedy Twoje ustawienia, własne formaty i historia są zapisane także na koncie, żeby były na innych urządzeniach. Nie ma cookies ani analityki.'
            : 'Nie ma kont, cookies ani analityki. Ustawienia, własne formaty i historia obliczeń są zapisane wyłącznie w Twojej przeglądarce.'}
        </Label>
      </Card>

      <View style={styles.actions}>
        <PillButton kind="secondary" title="Jak liczymy użytki" onPress={() => router.push('/help')} style={{ flex: 1 }} />
        <PillButton kind="secondary" title="Napisz do nas" onPress={openContact} style={{ flex: 1 }} />
      </View>
      <Label style={{ textAlign: 'center' }}>{`Wersja ${SITE.version} · ${SITE.contactEmail}`}</Label>
    </Screen>
  );
}

const styles = StyleSheet.create({
  p: { lineHeight: 20 },
  tool: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, paddingVertical: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.sm },
});
