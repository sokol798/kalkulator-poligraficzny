/**
 * Baza drukarni: lista firm z kontaktem (telefon, e-mail, strona), wyszukiwarka i filtry. Dane są wbudowane – bez połączeń z serwerem.
 * Gdy konta są włączone, bazę widzą tylko zalogowani; pozostałym pokazujemy zachętę do zalogowania.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Linking, Platform, Pressable, StyleSheet, View } from 'react-native';

import { GlobeIcon, MailIcon, PhoneIcon, RefreshIcon, SearchIcon } from '@/components/icons';
import { SeriesFilter } from '@/components/size-grid';
import { TextField } from '@/components/text-field';
import { Card, Label, PillButton, Screen, SectionLabel, Text } from '@/components/ui';
import { useWide } from '@/hooks/use-wide';
import { useMemberAccess } from '@/features/account/members';
import { MembersGate } from '@/features/account/members-gate';
import { ToolHeader } from '@/features/tools/tool-header';
import { plural } from '@/lib/format';
import { radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { PRINTERS, PRINTERS_UPDATED } from './printers-data';
import { PRINT_TYPES, type Printer } from './printers-types';

const ALL = 'all';
/** Tyle wpisów pokazujemy naraz – resztę dokłada przycisk „Pokaż kolejne”. */
const PAGE = 30;
const collator = new Intl.Collator('pl');
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Do wyszukiwania: małe litery bez polskich znaków. */
const fold = (s: string) =>
  s
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
const domain = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, '');
const typeNames = (p: Printer) => PRINT_TYPES.filter((x) => p.types.includes(x.key)).map((x) => x.short).join(', ');

const VOIVODESHIPS = [...new Set(PRINTERS.map((p) => p.voivodeship))].sort(collator.compare);
/** Cała baza w kolejności listy: województwo, miasto, nazwa. */
const SORTED = [...PRINTERS].sort((a, b) => collator.compare(a.voivodeship, b.voivodeship) || collator.compare(a.city, b.city) || collator.compare(a.name, b.name));
/** Tekst każdej drukarni do przeszukiwania (nazwa, miasto, województwo, opis, rodzaje druku) – liczony raz. */
const HAYSTACK = new Map(SORTED.map((p) => [p, fold(`${p.name} ${p.city} ${p.voivodeship} ${p.description} ${PRINT_TYPES.filter((x) => p.types.includes(x.key)).map((x) => `${x.short} ${x.label}`).join(' ')}`)]));

export function PrintersScreen() {
  const access = useMemberAccess();
  if (access === 'granted') return <PrintersList />;
  // Do chwili odczytania stanu konta strona jest pusta (tak jak w gotowym HTML) – zalogowanej osobie nie miga zachęta.
  return (
    <Screen footer wide header={<ToolHeader active="printers" />}>
      {access === 'locked' ? <MembersGate feature="printers" /> : null}
    </Screen>
  );
}

function PrintersList() {
  const wide = useWide();
  const [q, setQ] = useState('');
  const [type, setType] = useState<string>(ALL);
  const [region, setRegion] = useState<string>(ALL);
  const [shown, setShown] = useState(PAGE);
  const params = useLocalSearchParams<{ q?: string }>();
  // Wyszukiwanie z ekranu głównego (…/drukarnie?q=Kraków) – ustawiamy po zamontowaniu (statyczny HTML bez parametru).
  useEffect(() => {
    if (typeof params.q === 'string' && params.q) setQ(params.q);
  }, [params.q]);
  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setShown(PAGE);
  };

  const found = useMemo(() => {
    // Każde wpisane słowo musi wystąpić we wpisie – „kraków offset” znajduje drukarnie offsetowe z Krakowa.
    const words = fold(q).split(/\s+/).filter(Boolean);
    return SORTED.filter((p) => (type === ALL || p.types.includes(type as Printer['types'][number])) && (region === ALL || p.voivodeship === region) && words.every((w) => HAYSTACK.get(p)!.includes(w)));
  }, [q, type, region]);
  const sections = useMemo(() => {
    const visible = found.slice(0, shown);
    return VOIVODESHIPS.map((v) => ({ key: v, total: found.filter((p) => p.voivodeship === v).length, items: visible.filter((p) => p.voivodeship === v) })).filter((s) => s.items.length);
  }, [found, shown]);
  const rest = found.length - Math.min(shown, found.length);
  const filtered = !!q.trim() || type !== ALL || region !== ALL;
  const theme = useTheme();

  const report = () => router.push({ pathname: '/zgloszenie', params: { rodzaj: 'drukarnia', strona: '/drukarnie' } });

  const clearMenu = [
    {
      label: 'Wyczyść filtry',
      icon: <RefreshIcon size={20} color={theme.ink} />,
      onPress: () => {
        setQ('');
        setType(ALL);
        setRegion(ALL);
        setShown(PAGE);
      },
    },
  ];

  return (
    <Screen footer wide header={<ToolHeader active="printers" extra={clearMenu} />}>
      <TextField value={q} onChangeText={change(setQ)} placeholder="Szukaj drukarni lub miasta" surface pill icon={<SearchIcon color={theme.muted} />} accessibilityLabel="Szukaj drukarni lub miasta" autoCorrect={false} />
      <View style={{ gap: spacing.sm }}>
        <SeriesFilter options={[{ key: ALL, label: 'Każdy druk' }, ...PRINT_TYPES.map((x) => ({ key: x.key, label: x.label }))]} value={type} onChange={change(setType)} />
        <SeriesFilter options={[{ key: ALL, label: 'Cała Polska' }, ...VOIVODESHIPS.map((v) => ({ key: v, label: cap(v) }))]} value={region} onChange={change(setRegion)} />
      </View>
      <Label accessibilityLiveRegion="polite">{found.length ? `${found.length} ${plural(found.length, 'drukarnia', 'drukarnie', 'drukarni')}${filtered ? ` ${plural(found.length, 'pasuje', 'pasują', 'pasuje')} do filtrów` : ' w bazie'}` : 'Żadna drukarnia nie pasuje do filtrów.'}</Label>
      {!found.length && filtered ? (
        <PillButton
          kind="secondary"
          title="Pokaż wszystkie"
          onPress={() => {
            setQ('');
            setType(ALL);
            setRegion(ALL);
          }}
        />
      ) : null}
      {sections.map((s) => (
        <View key={s.key} style={{ gap: spacing.sm }}>
          <SectionLabel>{`${s.key} · ${s.total}`}</SectionLabel>
          <View style={wide ? styles.grid : { gap: spacing.sm }}>
            {s.items.map((p) => (
              <View key={`${p.name}-${p.city}`} style={wide ? styles.gridItem : undefined}>
                <PrinterCard printer={p} />
              </View>
            ))}
          </View>
        </View>
      ))}
      {rest > 0 ? <PillButton kind="secondary" title={`Pokaż kolejne (${Math.min(PAGE, rest)} z ${rest})`} onPress={() => setShown((n) => n + PAGE)} /> : null}
      <Card style={{ gap: spacing.md }}>
        <Label>{`Lista ma charakter informacyjny – to nie jest reklama ani rekomendacja. Dane kontaktowe pochodzą z publicznych stron drukarni (stan: ${PRINTERS_UPDATED}) i mogły się zmienić; przed zleceniem potwierdź je u źródła.`}</Label>
        <Label>Prowadzisz drukarnię i chcesz dodać, poprawić albo usunąć wpis? Napisz do nas.</Label>
        <PillButton kind="secondary" title="Zgłoś drukarnię lub poprawkę" icon={<MailIcon color={theme.ink} />} onPress={report} />
      </Card>
    </Screen>
  );
}

function PrinterCard({ printer: p }: { printer: Printer }) {
  const theme = useTheme();
  return (
    <Card style={{ gap: spacing.sm, flexGrow: 1 }}>
      <View style={{ gap: 2 }}>
        <Text variant="item" accessibilityRole="header" aria-level={2}>
          {p.name}
        </Text>
        <Text variant="small" color="muted">
          {`${p.city} · ${typeNames(p)}`}
        </Text>
      </View>
      <Text variant="label">{p.description}</Text>
      {p.address ? (
        <Text variant="small" color="muted">
          {p.address}
        </Text>
      ) : null}
      <View style={styles.links}>
        {p.phone ? <ContactLink icon={<PhoneIcon color={theme.ink} />} label={p.phone} url={`tel:${p.phone.replace(/[^\d+]/g, '')}`} accessibilityLabel={`Zadzwoń: ${p.name}, ${p.phone}`} /> : null}
        {p.email ? <ContactLink icon={<MailIcon color={theme.ink} size={16} />} label={p.email} url={`mailto:${p.email}`} accessibilityLabel={`Napisz e-mail: ${p.name}, ${p.email}`} /> : null}
        <ContactLink icon={<GlobeIcon color={theme.ink} />} label={domain(p.website)} url={p.website} external accessibilityLabel={`Strona: ${p.name}, ${domain(p.website)} (otwiera się w nowej karcie)`} />
      </View>
    </Card>
  );
}

/** Odnośnik kontaktowy: w przeglądarce prawdziwy link (tel:, mailto:, strona w nowej karcie), w aplikacji – przez system. */
function ContactLink({ icon, label, url, external, accessibilityLabel }: { icon: ReactNode; label: string; url: string; external?: boolean; accessibilityLabel: string }) {
  const theme = useTheme();
  const web = Platform.OS === 'web';
  const anchor = web ? ({ href: url, hrefAttrs: external ? { target: '_blank', rel: 'noopener noreferrer' } : undefined } as object) : null;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel}
      onPress={web ? undefined : () => void Linking.openURL(url).catch(() => undefined)}
      {...anchor}
      style={({ pressed }) => [styles.link, { backgroundColor: theme.field, opacity: pressed ? 0.6 : 1 }]}>
      {icon}
      <Text variant="label" numberOfLines={1} style={{ flexShrink: 1 }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  gridItem: { width: 'calc(50% - 3px)' as unknown as number },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: 2 },
  link: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 40, maxWidth: '100%', paddingHorizontal: 12, borderRadius: radius.pill },
});
