/**
 * Treść regulaminu i polityki prywatności. Teksty są proste i opisują faktyczne działanie aplikacji:
 * brak kont, brak serwera aplikacji, brak cookies i analityki, dane obliczeń tylko w pamięci przeglądarki.
 * To nie jest porada prawna – przy działalności gospodarczej warto dać je do przejrzenia prawnikowi.
 */
import { contactLine, SITE } from '@/config/site';

export interface LegalSection {
  title: string;
  paragraphs: string[];
}

export function termsSections(): LegalSection[] {
  return [
    {
      title: '§ 1. Postanowienia ogólne',
      paragraphs: [
        `Regulamin określa zasady korzystania z serwisu „${SITE.name}” dostępnego pod adresem ${SITE.url} (dalej: Serwis). Regulamin jest regulaminem świadczenia usług drogą elektroniczną w rozumieniu art. 8 ustawy z dnia 18 lipca 2002 r. o świadczeniu usług drogą elektroniczną.`,
        `Usługodawcą jest ${SITE.owner} (dalej: Usługodawca). Kontakt z Usługodawcą: ${contactLine()}.`,
        'Regulamin jest dostępny bezpłatnie w Serwisie w każdym czasie, w sposób umożliwiający jego pobranie, utrwalenie i wydrukowanie.',
      ],
    },
    {
      title: '§ 2. Rodzaj i zakres usług',
      paragraphs: [
        'Serwis udostępnia bezpłatnie narzędzia do orientacyjnych obliczeń poligraficznych: kalkulator poligraficzny (liczba użytków na arkuszu, liczba arkuszy na nakład, naddatek, waga i koszt papieru, karta zlecenia z eksportem do PDF i CSV, link do obliczenia, orientacyjna wycena zlecenia z narzutem i VAT, porównanie nakładów, szacunkowa liczba cięć), kalkulator klasyczny, przelicznik (jednostki długości, DPI ↔ piksele, arkusze ↔ kilogramy papieru, grubość papieru i grzbietu, powierzchnia, skalowanie), generator specyfikacji pliku do druku oraz bazę drukarni.',
        'Specyfikacja do druku zawiera typowe wymagania drukarni (spady, profile ICC, limity farby, rozdzielczość). Konkretna drukarnia może mieć inne wymagania – należy je potwierdzić przed przygotowaniem pliku.',
        'Baza drukarni to informacyjna lista firm poligraficznych z danymi kontaktowymi zebranymi z ich publicznych stron internetowych. Nie jest reklamą, ofertą ani rekomendacją, a Usługodawca nie pośredniczy w zleceniach i nie odpowiada za usługi tych firm. Dane mogły się zmienić – należy je potwierdzić u źródła. Drukarnia może w każdej chwili zgłosić poprawkę albo usunięcie wpisu, pisząc na adres kontaktowy Serwisu.',
        'Korzystanie z Serwisu nie wymaga rejestracji, zakładania konta ani podawania danych osobowych.',
      ],
    },
    {
      title: '§ 3. Wymagania techniczne',
      paragraphs: [
        'Do korzystania z Serwisu potrzebne jest urządzenie z dostępem do internetu i aktualną przeglądarką internetową (np. Safari, Chrome, Firefox, Edge) z włączoną obsługą JavaScript.',
        'Aby zapamiętywać ustawienia, bibliotekę i historię obliczeń, przeglądarka musi zezwalać na zapis danych witryny (localStorage). Bez tego Serwis działa, ale nie zapamiętuje danych między wizytami.',
      ],
    },
    {
      title: '§ 4. Zawarcie i rozwiązanie umowy',
      paragraphs: [
        'Umowa o świadczenie usługi zostaje zawarta w chwili otwarcia Serwisu i rozwiązuje się z chwilą jego zamknięcia. Użytkownik może w każdej chwili zrezygnować z korzystania z Serwisu bez podawania przyczyny.',
        'Dane zapisane na urządzeniu Użytkownik usuwa samodzielnie: w Serwisie (Ustawienia › Usuń dane z tego urządzenia) lub usuwając dane witryny w ustawieniach przeglądarki.',
      ],
    },
    {
      title: '§ 5. Charakter wyników i odpowiedzialność',
      paragraphs: [
        'Wyniki mają charakter pomocniczy i orientacyjny. Zależą od wprowadzonych danych oraz przyjętych założeń (marginesy, spady, układ użytków, zaokrąglanie). Przed zamówieniem papieru lub przyjęciem zlecenia należy je zweryfikować z drukarnią, specyfikacją maszyny i dostawcą papieru.',
        'Wymiary arkuszy i wartości domyślne (np. marginesy) są typowymi wartościami rynkowymi i mogą różnić się od stosowanych w konkretnej drukarni.',
        'W granicach dopuszczalnych przez przepisy prawa Usługodawca nie odpowiada za decyzje podjęte wyłącznie na podstawie wyników Serwisu ani za przerwy w jego dostępności. Ograniczenie to nie dotyczy szkód wyrządzonych umyślnie ani uprawnień konsumentów, których nie można wyłączyć umową.',
      ],
    },
    {
      title: '§ 6. Treści i prawa autorskie',
      paragraphs: [
        `Serwis, jego kod, wygląd i teksty są utworem chronionym prawem autorskim. Prawa przysługują ${SITE.owner}, z wyjątkiem komponentów udostępnionych na licencjach otwartych wymienionych w zakładce „Licencje”.`,
        'Użytkownik nie dostarcza do Serwisu treści widocznych dla innych osób. Zakazane jest wykorzystywanie Serwisu w sposób sprzeczny z prawem lub zakłócający jego działanie.',
      ],
    },
    {
      title: '§ 7. Reklamacje',
      paragraphs: [
        `Reklamacje dotyczące działania Serwisu można zgłaszać: ${contactLine()}. Zgłoszenie powinno zawierać opis problemu oraz – jeśli to możliwe – dane, przy których wystąpił.`,
        'Usługodawca rozpatruje reklamację w terminie 14 dni od jej otrzymania i odpowiada tą samą drogą, którą ją złożono.',
        'Konsument może skorzystać z pozasądowych sposobów rozpatrywania sporów, m.in. z pomocy miejskiego lub powiatowego rzecznika konsumentów.',
      ],
    },
    {
      title: '§ 8. Postanowienia końcowe',
      paragraphs: [
        'Zasady przetwarzania danych opisuje Polityka prywatności dostępna w Serwisie.',
        'Usługodawca może zmienić Regulamin z ważnych przyczyn (np. zmiana przepisów, zmiana funkcji Serwisu). Zmieniony Regulamin obowiązuje od chwili opublikowania w Serwisie.',
        'W sprawach nieuregulowanych stosuje się przepisy prawa polskiego, w szczególności Kodeksu cywilnego i ustawy o świadczeniu usług drogą elektroniczną.',
        `Regulamin obowiązuje od ${SITE.legalDate}`,
      ],
    },
  ];
}

export function privacySections(): LegalSection[] {
  return [
    {
      title: '1. Administrator',
      paragraphs: [
        `Administratorem w zakresie, w jakim Serwis „${SITE.name}” mógłby przetwarzać dane osobowe, jest ${SITE.owner}. Kontakt: ${contactLine()}.`,
      ],
    },
    {
      title: '2. Jakich danych nie zbieramy',
      paragraphs: [
        'Serwis nie wymaga konta i nie prosi o dane osobowe. Nie ma własnego serwera, który zapisywałby dane użytkowników. Nie używa cookies, narzędzi analitycznych (np. Google Analytics), pikseli reklamowych ani profilowania.',
        'Serwis nie pobiera zasobów z serwerów firm trzecich (czcionki i ikony są dostarczane razem ze stroną).',
      ],
    },
    {
      title: '3. Dane zapisywane na Twoim urządzeniu',
      paragraphs: [
        'Ustawienia (w tym dane firmy, jeśli je wpiszesz do wydruków), wprowadzone parametry, własne formaty i arkusze oraz historia obliczeń są zapisywane wyłącznie w pamięci Twojej przeglądarki (localStorage). Nie są przesyłane do Administratora ani do nikogo innego.',
        'Aby Serwis działał bez internetu, przeglądarka przechowuje kopię plików strony (pamięć podręczna service workera). Są to wyłącznie pliki Serwisu – bez Twoich danych. Kopię usuniesz, czyszcząc dane witryny w przeglądarce.',
        'Zapis ten jest niezbędny do świadczenia usługi, o którą prosisz (zapamiętanie ustawień i historii), dlatego nie wymaga odrębnej zgody – mieści się w wyjątku dla danych niezbędnych do świadczenia usługi przewidzianym w ustawie – Prawo komunikacji elektronicznej.',
        'Możesz te dane usunąć w każdej chwili: Ustawienia › Usuń dane z tego urządzenia albo przez usunięcie danych witryny w przeglądarce. Zapis historii jest domyślnie wyłączony.',
        'Eksport do PDF, udostępnianie i plik CSV tworzone są na Twoim urządzeniu. Jeśli przekażesz je dalej (np. przez komunikator), dzieje się to poza Serwisem.',
      ],
    },
    {
      title: '4. Hosting',
      paragraphs: [
        'Serwis jest hostowany w usłudze GitHub Pages (GitHub, Inc., USA). Jak każdy serwer WWW, GitHub może technicznie rejestrować adres IP i informacje o przeglądarce w celu dostarczenia strony i zapewnienia bezpieczeństwa. Administrator nie ma dostępu do tych logów i z nich nie korzysta.',
        'GitHub przetwarza te dane jako odrębny administrator, zgodnie ze swoim oświadczeniem o prywatności (GitHub General Privacy Statement). Przekazywanie danych do USA odbywa się na podstawie mechanizmu EU-US Data Privacy Framework.',
      ],
    },
    {
      title: '5. Twoje prawa',
      paragraphs: [
        'Jeśli napiszesz do nas e-mail, otrzymamy Twój adres i treść wiadomości. Skrzynkę obsługuje Gmail (Google). Te dane służą wyłącznie do odpowiedzi i rozpatrzenia zgłoszenia (art. 6 ust. 1 lit. f RODO).',
        'Jeśli w jakimkolwiek zakresie przetwarzamy Twoje dane, przysługuje Ci prawo dostępu do danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia oraz sprzeciwu. Dane z korespondencji przechowujemy tylko tak długo, jak to potrzebne do odpowiedzi i ewentualnego rozpatrzenia reklamacji.',
        'Masz prawo wnieść skargę do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa).',
      ],
    },
    {
      title: '6. Zmiany',
      paragraphs: [`Polityka obowiązuje od ${SITE.legalDate} O zmianach informujemy przez publikację nowej wersji w Serwisie.`],
    },
  ];
}
