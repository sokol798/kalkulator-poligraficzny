/**
 * Treść regulaminu i polityki prywatności. Teksty są proste i opisują faktyczne działanie aplikacji:
 * brak kont, brak serwera aplikacji, brak cookies i analityki, dane obliczeń tylko w pamięci przeglądarki.
 * Przy zmianie funkcji (np. nowe połączenie z zewnętrzną usługą) trzeba zaktualizować te teksty i SITE.legalDate.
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
        `Regulamin określa zasady korzystania z serwisu „${SITE.name}” dostępnego pod adresem ${SITE.url} (dalej: Serwis). Jest regulaminem świadczenia usług drogą elektroniczną, o którym mowa w art. 8 ustawy z dnia 18 lipca 2002 r. o świadczeniu usług drogą elektroniczną.`,
        `Usługodawcą jest ${SITE.owner} (dalej: Usługodawca). Kontakt z Usługodawcą: ${contactLine()}.`,
        'Użytkownikiem jest każda osoba korzystająca z Serwisu. Przed rozpoczęciem korzystania z Serwisu Użytkownik powinien zapoznać się z Regulaminem.',
        'Regulamin jest dostępny bezpłatnie w Serwisie w każdym czasie, w sposób umożliwiający jego pobranie, utrwalenie i wydrukowanie (np. funkcją drukowania przeglądarki).',
      ],
    },
    {
      title: '§ 2. Usługi',
      paragraphs: [
        'Wszystkie usługi Serwisu są bezpłatne i dostępne bez rejestracji, zakładania konta i podawania danych osobowych.',
        'Serwis udostępnia narzędzia do orientacyjnych obliczeń poligraficznych: (1) kalkulator poligraficzny – liczba użytków na arkuszu (z obrotem o 90°), liczba arkuszy na nakład z naddatkiem, waga i koszt papieru, orientacyjna wycena zlecenia (druk jedno- lub dwustronny, przygotowanie, obróbka, narzut, VAT), porównanie nakładów, szacunkowa liczba cięć oraz karta zlecenia z eksportem do PDF i CSV; (2) kalkulator klasyczny; (3) przelicznik – jednostki długości, DPI i piksele, przydatność zdjęcia do druku, waga papieru, grubość papieru i grzbietu, powierzchnia, skalowanie; (4) generator specyfikacji pliku do druku; (5) bazę drukarni; (6) poradniki opisujące sposób liczenia.',
        'Serwis umożliwia też zapisanie ustawień, własnych formatów i arkuszy oraz historii obliczeń na urządzeniu Użytkownika, skopiowanie wyniku lub specyfikacji do schowka oraz przygotowanie linku do obliczenia albo specyfikacji, który Użytkownik może przekazać innym osobom.',
        'Specyfikacja do druku zawiera typowe wymagania drukarni (spady, profile ICC, limity farby, rozdzielczość). Konkretna drukarnia może mieć inne wymagania – należy je potwierdzić przed przygotowaniem pliku.',
        'Baza drukarni to informacyjna lista firm poligraficznych z danymi kontaktowymi z ich publicznych stron internetowych. Nie jest reklamą, ofertą ani rekomendacją. Usługodawca nie pośredniczy w zleceniach i nie odpowiada za usługi wymienionych firm ani za treść ich stron. Dane mogły się zmienić – przed zleceniem należy je potwierdzić u źródła. Każda drukarnia może zgłosić poprawkę albo usunięcie swojego wpisu, pisząc na adres kontaktowy Serwisu; wpis poprawiamy lub usuwamy bez zbędnej zwłoki.',
        'Usługodawca może rozwijać, zmieniać lub wycofywać poszczególne funkcje Serwisu, a także zakończyć jego udostępnianie. Dane zapisane na urządzeniu Użytkownika pozostają wtedy pod jego kontrolą (§ 4).',
      ],
    },
    {
      title: '§ 3. Wymagania techniczne i zagrożenia',
      paragraphs: [
        'Do korzystania z Serwisu potrzebne jest urządzenie z dostępem do internetu i aktualną przeglądarką internetową (np. Safari, Chrome, Firefox, Edge) z włączoną obsługą JavaScript. Po pierwszym otwarciu podstawowe narzędzia działają także bez dostępu do internetu.',
        'Aby zapamiętywać ustawienia, bibliotekę i historię obliczeń, przeglądarka musi zezwalać na zapis danych witryny (localStorage). Bez tego Serwis działa, ale nie zapamiętuje danych między wizytami.',
        `Korzystanie z internetu wiąże się z typowymi zagrożeniami, takimi jak złośliwe oprogramowanie czy strony podszywające się pod znane serwisy. Zalecamy aktualizowanie przeglądarki i systemu oraz sprawdzanie, czy adres w pasku przeglądarki to ${SITE.url}.`,
        'Dane zapisane w Serwisie są przechowywane na urządzeniu Użytkownika – może je zobaczyć każda osoba mająca dostęp do tego urządzenia i profilu przeglądarki. Na urządzeniu współdzielonym warto po pracy usunąć dane (Ustawienia › Usuń dane z tego urządzenia).',
        'Link do obliczenia lub specyfikacji zawiera wprowadzone parametry w adresie strony. Każdy, kto otrzyma link, zobaczy te parametry.',
        'Odnośniki w bazie drukarni (strona internetowa, telefon, e-mail) otwierają zewnętrzne strony lub aplikacje (przeglądarkę, telefon, program pocztowy). Za ich treść i zasady prywatności odpowiadają ich właściciele.',
      ],
    },
    {
      title: '§ 4. Zawarcie i rozwiązanie umowy',
      paragraphs: [
        'Umowa o świadczenie usług drogą elektroniczną zostaje zawarta z chwilą otwarcia Serwisu, na czas korzystania z niego, i rozwiązuje się z chwilą jego zamknięcia. Użytkownik może w każdej chwili zrezygnować z korzystania z Serwisu bez podawania przyczyny i bez żadnych kosztów.',
        'Dane zapisane na urządzeniu Użytkownik usuwa samodzielnie: w Serwisie (Ustawienia › Usuń dane z tego urządzenia) lub usuwając dane witryny w ustawieniach przeglądarki.',
      ],
    },
    {
      title: '§ 5. Charakter wyników i odpowiedzialność',
      paragraphs: [
        'Wyniki mają charakter pomocniczy i orientacyjny i nie stanowią oferty ani wiążącej wyceny. Zależą od wprowadzonych danych oraz przyjętych założeń (marginesy, spady, układ użytków, naddatek, zaokrąglanie). Przed zamówieniem papieru, przygotowaniem pliku lub przyjęciem zlecenia należy je zweryfikować z drukarnią, specyfikacją maszyny i dostawcą papieru.',
        'Wymiary arkuszy, gramatury, wolumeny papieru i wartości domyślne (np. marginesy, spady) są typowymi wartościami rynkowymi i mogą różnić się od stosowanych w konkretnej drukarni. Sposób liczenia opisuje strona „Jak liczymy”.',
        'W granicach dopuszczalnych przez przepisy prawa Usługodawca nie odpowiada za decyzje podjęte wyłącznie na podstawie wyników Serwisu ani za przerwy w jego dostępności. Ograniczenie to nie dotyczy szkód wyrządzonych umyślnie ani uprawnień konsumentów, których nie można wyłączyć ani ograniczyć umową.',
      ],
    },
    {
      title: '§ 6. Zasady korzystania i prawa autorskie',
      paragraphs: [
        'Zakazane jest dostarczanie do Serwisu treści o charakterze bezprawnym oraz korzystanie z Serwisu w sposób sprzeczny z prawem, dobrymi obyczajami lub zakłócający jego działanie (np. próby obejścia zabezpieczeń, automatyczne masowe pobieranie bazy drukarni).',
        'Użytkownik nie publikuje w Serwisie treści widocznych dla innych osób. Dane wpisywane w Serwisie (np. dane firmy na wydrukach) pozostają na jego urządzeniu.',
        `Serwis, jego kod, wygląd, teksty i zestawienie bazy drukarni są chronione prawem autorskim. Prawa przysługują ${SITE.owner}, z wyjątkiem komponentów udostępnionych na licencjach otwartych wymienionych w zakładce „Licencje”. Wyniki obliczeń, karty zlecenia i specyfikacje Użytkownik może swobodnie wykorzystywać we własnej pracy.`,
      ],
    },
    {
      title: '§ 7. Reklamacje',
      paragraphs: [
        `Reklamacje dotyczące działania Serwisu można zgłaszać: ${contactLine()}. Można też skorzystać z publicznego formularza zgłoszeń: ${SITE.issuesUrl} – zgłoszenia są tam widoczne dla wszystkich, więc nie należy podawać w nich danych osobowych.`,
        'Reklamacja powinna zawierać opis problemu oraz – jeśli to możliwe – dane, przy których wystąpił, i nazwę przeglądarki.',
        'Usługodawca rozpatruje reklamację w terminie 14 dni od jej otrzymania i odpowiada tą samą drogą, którą ją złożono.',
        'Konsument może skorzystać z pozasądowych sposobów rozpatrywania sporów, m.in. z bezpłatnej pomocy miejskiego lub powiatowego rzecznika konsumentów. Informacje o tych sposobach są dostępne na stronie Urzędu Ochrony Konkurencji i Konsumentów (uokik.gov.pl).',
      ],
    },
    {
      title: '§ 8. Postanowienia końcowe',
      paragraphs: [
        'Zasady przetwarzania danych osobowych opisuje Polityka prywatności dostępna w Serwisie.',
        'Usługodawca może zmienić Regulamin z ważnych przyczyn, w szczególności zmiany przepisów lub funkcji Serwisu. Zmieniony Regulamin obowiązuje od chwili opublikowania w Serwisie i dotyczy korzystania z Serwisu po tej chwili.',
        'W sprawach nieuregulowanych stosuje się przepisy prawa polskiego, w szczególności Kodeksu cywilnego, ustawy o świadczeniu usług drogą elektroniczną i ustawy o prawach konsumenta. Wybór prawa polskiego nie pozbawia konsumenta ochrony przysługującej mu na podstawie przepisów, których nie można wyłączyć umową.',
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
        `Administratorem danych osobowych przetwarzanych w związku z Serwisem „${SITE.name}” (${SITE.url}) jest ${SITE.owner}. Kontakt we wszystkich sprawach dotyczących danych: ${contactLine()}.`,
        'Polityka opisuje, jakie dane, w jakim celu i na jakiej podstawie są przetwarzane – zgodnie z rozporządzeniem Parlamentu Europejskiego i Rady (UE) 2016/679 (RODO).',
      ],
    },
    {
      title: '2. Czego nie zbieramy',
      paragraphs: [
        'Serwis nie wymaga konta i nie prosi o dane osobowe. Nie ma własnego serwera, który zapisywałby dane użytkowników lub wyniki obliczeń.',
        'Serwis nie używa plików cookies, narzędzi analitycznych (np. Google Analytics), pikseli reklamowych, reklam ani profilowania. Nie podejmujemy wobec nikogo decyzji opartych wyłącznie na zautomatyzowanym przetwarzaniu.',
        'Serwis nie pobiera zasobów z serwerów firm trzecich – czcionki i ikony są dostarczane razem ze stroną, a zabezpieczenie strony (Content Security Policy) blokuje połączenia z innymi serwerami.',
      ],
    },
    {
      title: '3. Dane zapisywane na Twoim urządzeniu',
      paragraphs: [
        'Ustawienia (w tym dane firmy, jeśli wpiszesz je do wydruków), wprowadzone parametry, własne formaty i arkusze oraz historia obliczeń są zapisywane wyłącznie w pamięci Twojej przeglądarki (localStorage). Nie są przesyłane do Administratora ani do nikogo innego – Administrator nie ma do nich dostępu.',
        'Zapis historii obliczeń jest domyślnie wyłączony; możesz go włączyć w Ustawieniach (Historia › Zapisuj automatycznie). Obliczenie możesz też zapisać ręcznie.',
        'Aby Serwis działał bez internetu, przeglądarka przechowuje kopię plików strony (pamięć podręczna service workera). Są to wyłącznie pliki Serwisu – bez Twoich danych.',
        'Zapis danych na urządzeniu jest niezbędny do świadczenia usługi, o którą prosisz (zapamiętanie ustawień i historii, działanie bez internetu), dlatego nie wymaga odrębnej zgody – mieści się w wyjątku przewidzianym w ustawie z dnia 12 lipca 2024 r. – Prawo komunikacji elektronicznej dla informacji niezbędnych do świadczenia usługi żądanej przez użytkownika.',
        'Dane usuniesz w każdej chwili: Ustawienia › Usuń dane z tego urządzenia albo przez usunięcie danych witryny w ustawieniach przeglądarki (usuwa to także kopię plików strony).',
      ],
    },
    {
      title: '4. Kopiowanie, eksport i linki',
      paragraphs: [
        'Kopiowanie wyniku lub specyfikacji, eksport do PDF i CSV oraz drukowanie odbywają się na Twoim urządzeniu (schowek, okno drukowania, pobrany plik). Jeśli przekażesz te treści dalej, np. komunikatorem lub e-mailem, dzieje się to poza Serwisem.',
        'Link do obliczenia lub specyfikacji zawiera wpisane parametry (np. wymiary, nakład, arkusz) w adresie strony. Gdy ktoś otworzy taki link, adres razem z parametrami trafia do serwera hostingu (pkt 5).',
        'Odnośniki w bazie drukarni otwierają zewnętrzne strony lub aplikacje (przeglądarkę, telefon, program pocztowy). Od tej chwili obowiązują zasady prywatności tych stron i usług.',
      ],
    },
    {
      title: '5. Hosting',
      paragraphs: [
        'Serwis jest hostowany w usłudze GitHub Pages (GitHub, Inc., USA). Jak każdy serwer WWW, GitHub może technicznie rejestrować adres IP, adres otwieranej strony i informacje o przeglądarce w celu dostarczenia strony i zapewnienia bezpieczeństwa. Administrator nie ma dostępu do tych logów i z nich nie korzysta.',
        'GitHub przetwarza te dane jako odrębny administrator, zgodnie ze swoim oświadczeniem o prywatności (GitHub General Privacy Statement). Przekazywanie danych do USA odbywa się na podstawie decyzji Komisji Europejskiej w sprawie EU-US Data Privacy Framework.',
      ],
    },
    {
      title: '6. Korespondencja e-mail',
      paragraphs: [
        'Jeśli napiszesz do nas (pytanie, reklamacja, zgłoszenie do bazy drukarni), przetwarzamy Twój adres e-mail, imię i nazwisko lub nazwę – jeśli je podasz – oraz treść wiadomości.',
        'Cel i podstawa: udzielenie odpowiedzi i obsługa zgłoszenia, w tym reklamacji (art. 6 ust. 1 lit. b i f RODO – wykonanie umowy o świadczenie usług oraz nasz prawnie uzasadniony interes w prowadzeniu korespondencji). Podanie danych jest dobrowolne, ale bez adresu e-mail nie możemy odpowiedzieć.',
        'Skrzynkę obsługuje usługa Gmail (Google), której serwery mogą znajdować się poza Europejskim Obszarem Gospodarczym; przekazanie odbywa się na podstawie EU-US Data Privacy Framework.',
        'Korespondencję przechowujemy do czasu załatwienia sprawy, a następnie nie dłużej niż przez okres przedawnienia ewentualnych roszczeń. Możesz w każdej chwili poprosić o jej wcześniejsze usunięcie.',
        'Publiczny formularz zgłoszeń na GitHubie jest widoczny dla wszystkich i działa na zasadach GitHub – nie podawaj w nim danych osobowych.',
      ],
    },
    {
      title: '7. Dane w bazie drukarni',
      paragraphs: [
        'Baza drukarni zawiera nazwy firm, miejscowości, adresy, służbowe numery telefonów, adresy e-mail i strony internetowe drukarni. Jeśli drukarnię prowadzi osoba fizyczna (np. w ramach jednoosobowej działalności gospodarczej), część tych informacji może stanowić jej dane osobowe.',
        'Źródło danych: publicznie dostępne strony internetowe drukarni. Zbieramy wyłącznie dane kontaktowe, które firma sama opublikowała w celu kontaktu z klientami.',
        'Cel i podstawa: udostępnienie bezpłatnej, informacyjnej listy drukarni (art. 6 ust. 1 lit. f RODO – prawnie uzasadniony interes polegający na ułatwieniu kontaktu z firmami poligraficznymi). Lista nie jest reklamą ani rankingiem i nie służy do wysyłania ofert.',
        'Odbiorcy: użytkownicy Serwisu oraz dostawca hostingu (pkt 5). Dane przechowujemy do czasu zgłoszenia sprzeciwu lub prośby o usunięcie albo do chwili, gdy okażą się nieaktualne.',
        'Drukarnia może w każdej chwili zażądać sprostowania lub usunięcia wpisu albo wnieść sprzeciw wobec przetwarzania – wystarczy napisać na adres kontaktowy Serwisu. Wpis poprawiamy lub usuwamy bez zbędnej zwłoki, najpóźniej w ciągu miesiąca.',
      ],
    },
    {
      title: '8. Twoje prawa',
      paragraphs: [
        'W zakresie, w jakim przetwarzamy Twoje dane, masz prawo dostępu do nich, ich sprostowania, usunięcia, ograniczenia przetwarzania i przenoszenia oraz prawo wniesienia sprzeciwu wobec przetwarzania opartego na prawnie uzasadnionym interesie (art. 15–21 RODO).',
        `Aby skorzystać z tych praw, napisz: ${contactLine()}. Odpowiadamy bez zbędnej zwłoki, najpóźniej w ciągu miesiąca.`,
        'Masz prawo wnieść skargę do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa, uodo.gov.pl).',
      ],
    },
    {
      title: '9. Zmiany',
      paragraphs: [`Polityka obowiązuje od ${SITE.legalDate} Gdy zmienia się sposób działania Serwisu, aktualizujemy Politykę i publikujemy jej nową wersję w Serwisie z nową datą.`],
    },
  ];
}
