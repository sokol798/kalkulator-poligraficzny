/**
 * /zgloszenie – formularz kontaktu i zgłoszeń (błąd, drukarnia do bazy lub poprawka, pomysł, inne).
 * Zgłoszenie trafia na serwer kont i do panelu administratora; bez konta też można. Gdy serwer nie przyjmuje
 * zgłoszeń (np. serwer kont na zwykłym hostingu), formularz otwiera program pocztowy z gotową wiadomością.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking } from 'react-native';

import { PillButton, Screen, Segmented, StackHeader, Text } from '@/components/ui';
import { TextField } from '@/components/text-field';
import { SITE } from '@/config/site';
import { EmailField, Field, FormCard, FormMessage, isEmail, TextLink } from '@/features/account/account-ui';
import { errorText, useServerInfo } from '@/features/account/auth-flow';
import { useAuthStore } from '@/features/account/auth-store';

import { isReportKind, REPORT_KINDS, REPORT_MAX, REPORT_MIN, reportMailto, REPORTS_POSSIBLE, sendReport, type ReportKind } from './report-actions';

const PLACEHOLDER: Record<ReportKind, string> = {
  blad: 'Co się stało? Na jakiej stronie i co wpisałeś? Czego się spodziewałeś?',
  drukarnia: 'Nazwa drukarni, miasto, strona internetowa – albo co poprawić we wpisie.',
  pomysl: 'Czego brakuje? Jak to ma działać?',
  inne: 'Twoja wiadomość',
};

export function ReportScreen() {
  const params = useLocalSearchParams<{ rodzaj?: string; strona?: string }>();
  const user = useAuthStore((s) => s.user);
  const info = useServerInfo();
  const [kind, setKind] = useState<ReportKind>('blad');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  // Rodzaj z adresu (np. ?rodzaj=drukarnia z bazy drukarni) i e-mail konta ustawiamy po starcie – gotowy HTML jest jeden.
  useEffect(() => {
    if (isReportKind(params.rodzaj)) setKind(params.rodzaj);
  }, [params.rodzaj]);
  useEffect(() => {
    if (user?.email) setContact((c) => c || user.email);
  }, [user?.email]);

  // Formularz działa z serwerem kont, który przyjmuje zgłoszenia; inaczej – e-mail.
  const viaMail = !REPORTS_POSSIBLE || (info !== null && info.reports !== true);
  const page = typeof params.strona === 'string' && /^\/[\w\-/.%]*$/.test(params.strona) ? params.strona : '';
  const length = [...message.trim()].length;

  const openMail = () => {
    void Linking.openURL(reportMailto(kind, message.trim())).catch(() => setError(`Nie udało się otworzyć programu pocztowego. Napisz na ${SITE.contactEmail}.`));
  };

  const submit = async () => {
    if (busy) return;
    if (length < REPORT_MIN) return setError(`Opisz sprawę w kilku słowach (co najmniej ${REPORT_MIN} znaków).`);
    if (length > REPORT_MAX) return setError(`Zgłoszenie może mieć najwyżej ${REPORT_MAX} znaków.`);
    const address = contact.trim();
    if (address && !isEmail(address)) return setError('Popraw adres e-mail do odpowiedzi albo zostaw to pole puste.');
    if (viaMail) return openMail();
    setBusy(true);
    setError(null);
    try {
      await sendReport({ kind, message: message.trim(), contact: address, page });
      setSent(true);
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  };

  const again = () => {
    setSent(false);
    setMessage('');
    setError(null);
  };

  return (
    <Screen footer header={<StackHeader title="Kontakt i zgłoszenia" />}>
      {sent ? (
        <FormCard title="Dziękujemy!" lead="Zgłoszenie dotarło. Przeczytamy je i – jeśli podałeś e-mail – odpiszemy.">
          <FormMessage kind="ok">Zgłoszenie zostało wysłane.</FormMessage>
          <PillButton title="Wyślij kolejne" kind="secondary" onPress={again} />
          <TextLink center label="Wróć na stronę główną" onPress={() => router.replace('/')} />
        </FormCard>
      ) : (
        <FormCard title="Napisz do nas" lead="Zgłoś błąd, drukarnię do bazy albo poprawkę, podziel się pomysłem. Odpowiadamy na podany e-mail.">
          <Field label="Czego dotyczy?">
            <Segmented<ReportKind> value={kind} onChange={setKind} options={REPORT_KINDS.map((k) => ({ value: k.value, label: k.label }))} />
          </Field>
          <Field label="Treść" hint={`${length} / ${REPORT_MAX} znaków`}>
            <TextField
              value={message}
              onChangeText={(t) => {
                setMessage(t);
                if (error) setError(null);
              }}
              accessibilityLabel="Treść zgłoszenia"
              placeholder={PLACEHOLDER[kind]}
              multiline
              numberOfLines={6}
              maxLength={REPORT_MAX + 100}
              style={{ minHeight: 140, paddingTop: 12, paddingBottom: 12, textAlignVertical: 'top' }}
            />
          </Field>
          <EmailField label="E-mail do odpowiedzi" optional value={contact} onChangeText={setContact} onSubmit={submit} />
          {error ? <FormMessage>{error}</FormMessage> : null}
          <PillButton title={busy ? 'Wysyłam…' : viaMail ? 'Napisz e-mail' : 'Wyślij zgłoszenie'} onPress={submit} disabled={busy} />
          <Text variant="small" color="muted">
            {viaMail
              ? `Otworzy się program pocztowy z gotową wiadomością na adres ${SITE.contactEmail}.`
              : `Zgłoszenie zapisujemy na serwerze kont razem z e-mailem do odpowiedzi (jeśli go podasz) i nazwą strony, z której piszesz${user ? '; jesteś zalogowany, więc będzie też powiązane z Twoim kontem' : ''}. Usuwamy je 90 dni po załatwieniu. Szczegóły – polityka prywatności. Wolisz e-mail? Napisz na ${SITE.contactEmail}.`}
          </Text>
        </FormCard>
      )}
    </Screen>
  );
}
