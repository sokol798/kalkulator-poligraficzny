/**
 * Treść regulaminu, polityki prywatności i polityki cookies. Teksty są proste i opisują faktyczne działanie aplikacji:
 * brak cookies i analityki, dane obliczeń w pamięci przeglądarki, a konto – tylko dla chętnych.
 *
 * Konta są włączane adresem serwera (EXPO_PUBLIC_API_URL → ACCOUNTS_ENABLED). Dokumenty mają dwa warianty:
 * bez kont (serwis niczego nie wysyła) i z kontami (dochodzą akapity o koncie, serwerze i synchronizacji).
 * Dzięki temu opublikowana treść zawsze zgadza się z tym, co strona naprawdę robi.
 *
 * W wariancie z kontami generator specyfikacji, baza drukarni i historia obliczeń są dostępne po zalogowaniu
 * (MEMBERS_ONLY w features/account/members.ts) – dokumenty mówią to wprost. Kalkulatory, przelicznik i poradniki
 * działają bez konta w obu wariantach.
 *
 * Przy zmianie funkcji (np. nowe połączenie z zewnętrzną usługą) trzeba zaktualizować te teksty i SITE.legalDate.
 * To nie jest porada prawna – przy działalności gospodarczej warto dać je do przejrzenia prawnikowi.
 */
import { ACCOUNTS_ENABLED, contactLine, SITE } from '@/config/site';
import { HISTORY_LIMIT } from '@/store/app-store';

/**
 * Fakty o serwerze kont podawane w dokumentach. Muszą zgadzać się z apps/api/src/app.ts (serwer VPS,
 * z którego korzysta strona) i z wersją na zwykły hosting (apps/hosting/ftp/www/api/src/app.php):
 * SESSION_TTL, MAX_SESSIONS, RESET_TTL_MINUTES, CODE_TTL_MINUTES, CODE_ATTEMPTS – przy zmianie trzeba poprawić wszystkie miejsca.
 * Opis dzienników w punkcie „Hosting” dotyczy serwera VPS (Caddy bez dziennika odwiedzin, logi Dockera
 * o stałym rozmiarze – apps/api/docker-compose.yml). Przeniesienie strony na hosting współdzielony
 * wymaga zmiany tego punktu (dostawca prowadzi tam własne dzienniki).
 */
const SESSION_DAYS = 60;
const MAX_SESSIONS = 20;
const RESET_LINK_MINUTES = 60;
const CODE_MINUTES = 15;
const CODE_ATTEMPTS = 5;
/** Po poprawnym kodzie adres jest „potwierdzony” przez tyle minut (bilet w apps/api/src/app.ts – TICKET_TTL_MINUTES). */
const TICKET_MINUTES = 30;
/** Załatwione zgłoszenia z formularza usuwamy po tylu dniach (apps/api/src/db.ts – REPORT_CLOSED_DAYS). */
const REPORT_DAYS = 90;

export interface LegalSection {
  title: string;
  paragraphs: string[];
}

interface Part {
  key: string;
  title: string;
  paragraphs: string[];
}

/** Akapity (albo dopiski) obecne tylko wtedy, gdy konta są włączone. */
const withAccounts = (...paragraphs: string[]): string[] => (ACCOUNTS_ENABLED ? paragraphs : []);
const accountNote = (text: string): string => (ACCOUNTS_ENABLED ? ` ${text}` : '');

/** Numeruje sekcje po kolei – numery w odsyłaczach liczy `no(key)`, więc dodanie sekcji niczego nie psuje. */
function numbered(parts: (no: (key: string) => number) => Part[], label: (n: number) => string): LegalSection[] {
  const order: string[] = [];
  const no = (key: string) => order.indexOf(key) + 1;
  // Pierwsze przejście ustala kolejność, drugie – wstawia właściwe numery do odsyłaczy.
  order.push(...parts(no).map((p) => p.key));
  return parts(no).map((p, i) => ({ title: `${label(i + 1)} ${p.title}`, paragraphs: p.paragraphs }));
}

export function termsSections(): LegalSection[] {
  return numbered(
    (no) => [
      {
        key: 'general',
        title: 'Postanowienia ogólne',
        paragraphs: [
          `Regulamin określa zasady korzystania z serwisu „${SITE.name}” dostępnego pod adresem ${SITE.url} (dalej: Serwis). Jest regulaminem świadczenia usług drogą elektroniczną, o którym mowa w art. 8 ustawy z dnia 18 lipca 2002 r. o świadczeniu usług drogą elektroniczną.`,
          `Usługodawcą jest ${SITE.owner} (dalej: Usługodawca). Kontakt z Usługodawcą: ${contactLine()}.`,
          'Użytkownikiem jest każda osoba korzystająca z Serwisu. Przed rozpoczęciem korzystania z Serwisu Użytkownik powinien zapoznać się z Regulaminem.',
          'Regulamin jest dostępny bezpłatnie w Serwisie w każdym czasie, w sposób umożliwiający jego pobranie, utrwalenie i wydrukowanie (np. funkcją drukowania przeglądarki).',
        ],
      },
      {
        key: 'services',
        title: 'Usługi',
        paragraphs: [
          ACCOUNTS_ENABLED
            ? `Wszystkie usługi Serwisu są bezpłatne. Kalkulatory, przelicznik i poradniki są dostępne bez rejestracji, zakładania konta i podawania danych osobowych. Generator specyfikacji pliku do druku, baza drukarni i historia obliczeń są dostępne po zalogowaniu na konto. Konto jest dobrowolne i bezpłatne – jego zasady opisuje § ${no('account')}.`
            : 'Wszystkie usługi Serwisu są bezpłatne i dostępne bez rejestracji, zakładania konta i podawania danych osobowych.',
          `Serwis udostępnia narzędzia do orientacyjnych obliczeń poligraficznych: (1) kalkulator poligraficzny – liczba użytków na arkuszu (z obrotem o 90°) z podglądem układu, liczba arkuszy na nakład z naddatkiem, waga i koszt papieru, podpowiedź oszczędniejszego arkusza, orientacyjna wycena zlecenia (druk jedno- lub dwustronny, przygotowanie, obróbka, narzut, VAT), szacunkowa liczba cięć oraz karta zlecenia, którą można pobrać jako plik PDF lub udostępnić; (2) kalkulator klasyczny; (3) przelicznik – jednostki długości, DPI i piksele, przydatność zdjęcia do druku, waga papieru, grubość papieru i grzbietu, powierzchnia, skalowanie; (4) generator specyfikacji pliku do druku${ACCOUNTS_ENABLED ? ' (dostępny po zalogowaniu)' : ''} – gotową specyfikację można wydrukować lub zapisać jako PDF, skopiować albo wysłać e-mailem z własnego programu pocztowego; (5) bazę drukarni${ACCOUNTS_ENABLED ? ' – dostępną po zalogowaniu' : ''}; (6) poradniki opisujące sposób liczenia.`,
          `Serwis umożliwia też zapisanie ustawień, własnych formatów i arkuszy oraz historii obliczeń na urządzeniu Użytkownika (historia mieści do ${HISTORY_LIMIT} obliczeń – po przekroczeniu tej liczby usuwane są najstarsze, zaczynając od niezapisanych (bez znacznika zapisu)), eksport historii do pliku CSV, skopiowanie wyniku lub specyfikacji do schowka oraz przygotowanie linku do obliczenia albo specyfikacji, który Użytkownik może przekazać innym osobom.${accountNote('Zapisywanie obliczeń w historii, jej przeglądanie i eksport są dostępne po zalogowaniu na konto.')}`,
          'Specyfikacja do druku zawiera typowe wymagania drukarni (spady, profile ICC, limity farby, rozdzielczość). Konkretna drukarnia może mieć inne wymagania – należy je potwierdzić przed przygotowaniem pliku.',
          `Baza drukarni to informacyjna lista firm poligraficznych z danymi kontaktowymi z ich publicznych stron internetowych. Nie jest reklamą, ofertą ani rekomendacją. Usługodawca nie pośredniczy w zleceniach i nie odpowiada za usługi wymienionych firm ani za treść ich stron. Dane mogły się zmienić – przed zleceniem należy je potwierdzić u źródła. Każda drukarnia może zgłosić poprawkę albo usunięcie swojego wpisu, pisząc na adres kontaktowy Serwisu; wpis poprawiamy lub usuwamy bez zbędnej zwłoki.${accountNote('Drukarnia nie potrzebuje do tego konta – na prośbę przesłaną e-mailem informujemy też, jakie dane zawiera jej wpis.')}`,
          `Usługodawca może rozwijać, zmieniać lub wycofywać poszczególne funkcje Serwisu, a także zakończyć jego udostępnianie. Dane zapisane na urządzeniu Użytkownika pozostają wtedy pod jego kontrolą (§ ${no('contract')}).`,
        ],
      },
      {
        key: 'tech',
        title: 'Wymagania techniczne i zagrożenia',
        paragraphs: [
          `Do korzystania z Serwisu potrzebne jest urządzenie z dostępem do internetu i aktualną przeglądarką internetową (np. Safari, Chrome, Firefox, Edge) z włączoną obsługą JavaScript. Po pierwszym otwarciu podstawowe narzędzia działają także bez dostępu do internetu.${accountNote('Logowanie i synchronizacja wymagają połączenia z internetem.')}`,
          'Aby zapamiętywać ustawienia, bibliotekę i historię obliczeń, przeglądarka musi zezwalać na zapis danych witryny (localStorage). Bez tego Serwis działa, ale nie zapamiętuje danych między wizytami. Serwis nie używa plików cookies – szczegóły opisuje Polityka cookies.',
          `Korzystanie z internetu wiąże się z typowymi zagrożeniami, takimi jak złośliwe oprogramowanie czy strony podszywające się pod znane serwisy. Zalecamy aktualizowanie przeglądarki i systemu oraz sprawdzanie, czy adres w pasku przeglądarki to ${SITE.url}.`,
          `Dane zapisane w Serwisie są przechowywane na urządzeniu Użytkownika – może je zobaczyć każda osoba mająca dostęp do tego urządzenia i profilu przeglądarki. Na urządzeniu współdzielonym warto po pracy usunąć dane (Ustawienia › Usuń dane z tego urządzenia).${accountNote(`Po zalogowaniu na konto kopia tych danych jest też przechowywana na serwerze Usługodawcy (§ ${no('account')}).`)}`,
          `Link do obliczenia lub specyfikacji zawiera wprowadzone parametry w adresie strony. Każdy, kto otrzyma link, zobaczy te parametry. Link do obliczenia nie zawiera wyceny (stawek druku, kosztów przygotowania i narzutu); zawiera cenę arkusza papieru, jeśli została wpisana.${accountNote('Specyfikacja z linku otwiera się po zalogowaniu na konto.')}`,
          'Funkcje „Udostępnij” i „Wyślij e-mailem” przekazują przygotowaną treść do okna udostępniania albo programu pocztowego na urządzeniu Użytkownika. Serwis sam niczego nie wysyła – o tym, czy i do kogo treść trafi, decyduje Użytkownik.',
          'Odnośniki w bazie drukarni (strona internetowa, telefon, e-mail) otwierają zewnętrzne strony lub aplikacje (przeglądarkę, telefon, program pocztowy). Za ich treść i zasady prywatności odpowiadają ich właściciele.',
        ],
      },
      {
        key: 'contract',
        title: 'Zawarcie i rozwiązanie umowy',
        paragraphs: [
          'Umowa o świadczenie usług drogą elektroniczną zostaje zawarta z chwilą otwarcia Serwisu, na czas korzystania z niego, i rozwiązuje się z chwilą jego zamknięcia. Użytkownik może w każdej chwili zrezygnować z korzystania z Serwisu bez podawania przyczyny i bez żadnych kosztów.',
          'Dane zapisane na urządzeniu Użytkownik usuwa samodzielnie: w Serwisie (Ustawienia › Usuń dane z tego urządzenia) lub usuwając dane witryny w ustawieniach przeglądarki.',
          ...withAccounts(`Zawarcie i rozwiązanie umowy o prowadzenie konta opisuje § ${no('account')}.`),
        ],
      },
      ...(ACCOUNTS_ENABLED
        ? [
            {
              key: 'account',
              title: 'Konto',
              paragraphs: [
                'Konto jest dobrowolne i bezpłatne. Kalkulatory, przelicznik i poradniki działają także bez niego. Konto daje dostęp do generatora specyfikacji pliku do druku, bazy drukarni i historii obliczeń oraz służy do przechowywania na serwerze Usługodawcy kopii ustawień, własnych formatów i arkuszy oraz historii obliczeń i do ich synchronizacji między urządzeniami Użytkownika.',
                'Logowanie i zakładanie konta odbywają się w jednym oknie z wyborem „Zaloguj się” albo „Zarejestruj się”. Do logowania podaje się adres e-mail i hasło. Przy rejestracji Serwis po wpisaniu adresu e-mail sprawdza, czy istnieje już konto z tym adresem – jeśli tak, przechodzi do logowania; jeśli nie, prosi o potwierdzenie adresu kodem z wiadomości e-mail, a następnie o ustalenie hasła do nowego konta.',
                'Aby założyć konto, należy podać własny adres e-mail, ustalić hasło i zaakceptować Regulamin. Serwis nie narzuca wymagań co do długości ani złożoności hasła. Nazwa (np. imię lub nazwa firmy) jest opcjonalna. Adresu e-mail przypisanego do konta nie można zmienić w Profilu.',
                `Adres e-mail potwierdza się 4-cyfrowym kodem, który Serwis wysyła na podany adres zaraz po jego wpisaniu. Kod jest ważny ${CODE_MINUTES} minut i można go wpisać błędnie najwyżej ${CODE_ATTEMPTS} razy – potem trzeba poprosić o nowy. Po wpisaniu poprawnego kodu Użytkownik ma ${TICKET_MINUTES} minut na ustalenie hasła; konto powstaje po zatwierdzeniu formularza. Gdy wysyłka wiadomości nie jest dostępna, konto powstaje bez potwierdzenia adresu – należy wtedy wpisać go szczególnie starannie, bo na ten adres wysyłamy link do ustawienia nowego hasła.`,
                `Z jednego konta można korzystać na wielu urządzeniach – jednocześnie na najwyżej ${MAX_SESSIONS}; zalogowanie na kolejnym kończy sesję na urządzeniu używanym najdawniej. Sesja wygasa po ${SESSION_DAYS} dniach nieużywania – trzeba wtedy zalogować się ponownie. Konto przechowuje do ${HISTORY_LIMIT} obliczeń w historii; łączny rozmiar danych na koncie jest ograniczony ze względów technicznych.`,
                'Umowa o prowadzenie konta zostaje zawarta z chwilą rejestracji, na czas nieoznaczony. Użytkownik może ją rozwiązać w każdej chwili, bez podawania przyczyny i bez kosztów, usuwając konto (Profil › Usuń konto). Usunięcie konta usuwa z serwera konto i zapisane na nim dane; dane zapisane na urządzeniu pozostają.',
                'Po wylogowaniu albo usunięciu konta historia zapisana na urządzeniu nie jest z niego usuwana, ale Serwis jej nie pokazuje do następnego zalogowania. Po ponownym zalogowaniu na to samo konto jest łączona z jego historią. Gdy na tym urządzeniu loguje się inne konto, Serwis najpierw pyta o potwierdzenie, a po nim dane poprzedniego konta (historia, własne formaty i arkusze, ustawienia) są usuwane z urządzenia i nie trafiają na nowe konto – pozostają na koncie, do którego należały, w takim zakresie, w jakim zdążyły się na nim zapisać. Wyjątek: po usunięciu konta dane pozostawione na urządzeniu nie należą już do żadnego konta i dołączą do konta, które zaloguje się na tym urządzeniu jako następne. Aby usunąć ją z urządzenia – np. współdzielonego z innymi osobami – należy użyć opcji Ustawienia › Usuń dane z tego urządzenia.',
                'Hasło wybiera Użytkownik i odpowiada za ten wybór – krótkie lub popularne hasło łatwiej odgadnąć, dlatego zalecamy hasło długie (np. kilka słów). Użytkownik powinien zachować hasło w tajemnicy, nie używać go w innych serwisach i wylogować się po pracy na urządzeniu współdzielonym. W Profilu może zmienić nazwę i hasło oraz wylogować się. Zmiana hasła kończy sesje na pozostałych urządzeniach.',
                `Jeśli Użytkownik zapomni hasła, może ustawić nowe za pomocą jednorazowego linku wysyłanego na adres e-mail konta (link jest ważny ${RESET_LINK_MINUTES} minut), a gdy wysyłka wiadomości nie jest dostępna – kontaktując się z Usługodawcą. Ustawienie nowego hasła kończy wszystkie dotychczasowe sesje, a urządzenie, na którym je ustawiono, zostaje od razu zalogowane.`,
                `Usługodawca może zablokować konto (uniemożliwić logowanie) albo je usunąć z ważnych przyczyn: gdy Użytkownik narusza Regulamin lub przepisy prawa (np. próbuje obejść zabezpieczenia, założył konto na cudzy adres e-mail albo przechowuje na koncie treści bezprawne), a usunąć – także gdy Usługodawca kończy świadczenie tej usługi. Blokada kończy sesje na wszystkich urządzeniach; dane konta pozostają na serwerze do odblokowania albo usunięcia konta. O zablokowaniu lub usunięciu konta z powodu naruszenia i o jego przyczynie Usługodawca informuje na adres e-mail konta, a przy próbie logowania na zablokowane konto Serwis wyświetla informację o blokadzie; Użytkownik może złożyć reklamację (§ ${no('complaints')}). Na prośbę Użytkownika Usługodawca może poprawić nazwę lub adres e-mail konta. O zakończeniu prowadzenia kont Usługodawca poinformuje w Serwisie z co najmniej 14-dniowym wyprzedzeniem, tak aby Użytkownik mógł pobrać swoje dane na urządzenie – wystarczy się zalogować.`,
                'Konto jest usługą dodatkową, świadczoną bez gwarancji nieprzerwanej dostępności. Synchronizacja nie zastępuje kopii zapasowej – ważne dane warto przechowywać także poza Serwisem (np. jako plik PDF lub CSV).',
              ],
            },
          ]
        : []),
      {
        key: 'results',
        title: 'Charakter wyników i odpowiedzialność',
        paragraphs: [
          'Wyniki mają charakter pomocniczy i orientacyjny i nie stanowią oferty ani wiążącej wyceny. Zależą od wprowadzonych danych oraz przyjętych założeń (marginesy, spady, układ użytków, naddatek, zaokrąglanie). Przed zamówieniem papieru, przygotowaniem pliku lub przyjęciem zlecenia należy je zweryfikować z drukarnią, specyfikacją maszyny i dostawcą papieru.',
          'Wymiary arkuszy, gramatury, wolumeny papieru i wartości domyślne (np. marginesy, spady) są typowymi wartościami rynkowymi i mogą różnić się od stosowanych w konkretnej drukarni. Sposób liczenia opisuje strona „Jak liczymy”.',
          'W granicach dopuszczalnych przez przepisy prawa Usługodawca nie odpowiada za decyzje podjęte wyłącznie na podstawie wyników Serwisu ani za przerwy w jego dostępności. Ograniczenie to nie dotyczy szkód wyrządzonych umyślnie ani uprawnień konsumentów, których nie można wyłączyć ani ograniczyć umową.',
        ],
      },
      {
        key: 'rules',
        title: 'Zasady korzystania i prawa autorskie',
        paragraphs: [
          'Zakazane jest dostarczanie do Serwisu treści o charakterze bezprawnym oraz korzystanie z Serwisu w sposób sprzeczny z prawem, dobrymi obyczajami lub zakłócający jego działanie (np. próby obejścia zabezpieczeń, automatyczne masowe pobieranie bazy drukarni).',
          ACCOUNTS_ENABLED
            ? 'Użytkownik nie publikuje w Serwisie treści widocznych dla innych osób. Dane wpisywane w Serwisie (np. dane firmy na wydrukach) pozostają na jego urządzeniu, a po zalogowaniu także na jego koncie – inni użytkownicy ich nie widzą.'
            : 'Użytkownik nie publikuje w Serwisie treści widocznych dla innych osób. Dane wpisywane w Serwisie (np. dane firmy na wydrukach) pozostają na jego urządzeniu.',
          ...withAccounts(
            `Usługodawca nie przegląda na bieżąco danych zapisanych na kontach i nie stosuje wobec nich automatycznej moderacji. Punkt kontaktowy w rozumieniu art. 11 i 12 rozporządzenia (UE) 2022/2065 (akt o usługach cyfrowych): ${contactLine()} – można pisać po polsku lub po angielsku. Tą samą drogą można zgłosić treść bezprawną przechowywaną w Serwisie.`,
          ),
          `Serwis, jego kod, wygląd, teksty i zestawienie bazy drukarni są chronione prawem autorskim. Prawa przysługują ${SITE.owner}, z wyjątkiem komponentów udostępnionych na licencjach otwartych wymienionych w zakładce „Licencje”. Wyniki obliczeń, karty zlecenia i specyfikacje Użytkownik może swobodnie wykorzystywać we własnej pracy.`,
        ],
      },
      {
        key: 'complaints',
        title: 'Reklamacje',
        paragraphs: [
          `Reklamacje dotyczące działania Serwisu można zgłaszać: ${contactLine()}${ACCOUNTS_ENABLED ? ' albo przez formularz „Kontakt i zgłoszenia” w Serwisie' : ''}. Można też skorzystać z publicznego formularza zgłoszeń: ${SITE.issuesUrl} – zgłoszenia są tam widoczne dla wszystkich, więc nie należy podawać w nich danych osobowych.`,
          'Reklamacja powinna zawierać opis problemu oraz – jeśli to możliwe – dane, przy których wystąpił, i nazwę przeglądarki.',
          'Usługodawca rozpatruje reklamację w terminie 14 dni od jej otrzymania i odpowiada tą samą drogą, którą ją złożono.',
          'Konsument może skorzystać z pozasądowych sposobów rozpatrywania sporów, m.in. z bezpłatnej pomocy miejskiego lub powiatowego rzecznika konsumentów. Informacje o tych sposobach są dostępne na stronie Urzędu Ochrony Konkurencji i Konsumentów (uokik.gov.pl).',
        ],
      },
      {
        key: 'final',
        title: 'Postanowienia końcowe',
        paragraphs: [
          'Zasady przetwarzania danych osobowych opisuje Polityka prywatności, a informacje zapisywane w przeglądarce – Polityka cookies. Oba dokumenty są dostępne w Serwisie.',
          `Usługodawca może zmienić Regulamin z ważnych przyczyn, w szczególności zmiany przepisów lub funkcji Serwisu. Zmieniony Regulamin obowiązuje od chwili opublikowania w Serwisie i dotyczy korzystania z Serwisu po tej chwili.${accountNote('Użytkownik, który ma konto i nie akceptuje zmian, może w każdej chwili je usunąć.')}`,
          'W sprawach nieuregulowanych stosuje się przepisy prawa polskiego, w szczególności Kodeksu cywilnego, ustawy o świadczeniu usług drogą elektroniczną i ustawy o prawach konsumenta. Wybór prawa polskiego nie pozbawia konsumenta ochrony przysługującej mu na podstawie przepisów, których nie można wyłączyć umową.',
          `Regulamin obowiązuje od ${SITE.legalDate}`,
        ],
      },
    ],
    (n) => `§ ${n}.`,
  );
}

export function privacySections(): LegalSection[] {
  return numbered(
    (no) => [
      {
        key: 'admin',
        title: 'Administrator',
        paragraphs: [
          `Administratorem danych osobowych przetwarzanych w związku z Serwisem „${SITE.name}” (${SITE.url}) jest ${SITE.owner}. Kontakt we wszystkich sprawach dotyczących danych: ${contactLine()}.`,
          'Polityka opisuje, jakie dane, w jakim celu i na jakiej podstawie są przetwarzane – zgodnie z rozporządzeniem Parlamentu Europejskiego i Rady (UE) 2016/679 (RODO).',
        ],
      },
      {
        key: 'none',
        title: 'Czego nie zbieramy',
        paragraphs: [
          ACCOUNTS_ENABLED
            ? `Z kalkulatorów, przelicznika i poradników korzystasz bez konta i bez podawania danych osobowych. Dopóki nie założysz konta, Serwis nie wysyła na żaden serwer ani tego, co wpisujesz, ani wyników obliczeń. Konto jest dobrowolne; daje dostęp do generatora specyfikacji, bazy drukarni i historii obliczeń – opisuje je pkt ${no('account')}.`
            : 'Serwis nie wymaga konta i nie prosi o dane osobowe. Nie ma własnego serwera, który zapisywałby dane użytkowników lub wyniki obliczeń.',
          'Serwis nie używa plików cookies, narzędzi analitycznych (np. Google Analytics), pikseli reklamowych, reklam ani profilowania. Nie podejmujemy wobec nikogo decyzji opartych wyłącznie na zautomatyzowanym przetwarzaniu.',
          ACCOUNTS_ENABLED
            ? `Serwis nie pobiera zasobów z serwerów firm trzecich – czcionki i ikony są dostarczane razem ze stroną. Zabezpieczenie strony (Content Security Policy) pozwala łączyć się tylko z serwerem kont (pkt ${no('account')}) i blokuje połączenia z innymi serwerami. Z serwerem kont Serwis łączy się dopiero wtedy, gdy otworzysz okno logowania (albo stronę logowania, rejestracji lub ustawiania nowego hasła) lub formularz „Kontakt i zgłoszenia” albo jesteś zalogowany.`
            : 'Serwis nie pobiera zasobów z serwerów firm trzecich – czcionki i ikony są dostarczane razem ze stroną, a zabezpieczenie strony (Content Security Policy) blokuje połączenia z innymi serwerami.',
        ],
      },
      {
        key: 'device',
        title: 'Dane zapisywane na Twoim urządzeniu',
        paragraphs: [
          ACCOUNTS_ENABLED
            ? `Ustawienia (w tym dane firmy, jeśli wpiszesz je do wydruków), wprowadzone parametry, własne formaty i arkusze oraz historia obliczeń są zapisywane w pamięci Twojej przeglądarki (localStorage). Dopóki nie zalogujesz się na konto, nie są przesyłane do Administratora ani do nikogo innego – Administrator nie ma do nich dostępu. Co zmienia zalogowanie, opisuje pkt ${no('account')}.`
            : 'Ustawienia (w tym dane firmy, jeśli wpiszesz je do wydruków), wprowadzone parametry, własne formaty i arkusze oraz historia obliczeń są zapisywane wyłącznie w pamięci Twojej przeglądarki (localStorage). Nie są przesyłane do Administratora ani do nikogo innego – Administrator nie ma do nich dostępu.',
          ACCOUNTS_ENABLED
            ? `Historia obliczeń jest dostępna po zalogowaniu na konto. Jej automatyczny zapis jest domyślnie wyłączony; możesz go włączyć w Ustawieniach (Historia › Zapisuj automatycznie). Obliczenie możesz też zapisać ręcznie. Lista pokazuje obliczenia z ostatnich 30 dni i zapisane; starsze odsłania przycisk „Pokaż starsze”. Pojedyncze obliczenie usuniesz ikoną kosza na liście historii albo przyciskiem na karcie zlecenia. Historia mieści do ${HISTORY_LIMIT} obliczeń – po przekroczeniu tej liczby usuwane są najstarsze, zaczynając od niezapisanych (bez znacznika zapisu). Po wylogowaniu obliczenia zapisane wcześniej na urządzeniu zostają w jego pamięci, ale Serwis ich nie pokazuje do następnego zalogowania.`
            : `Zapis historii obliczeń jest domyślnie wyłączony; możesz go włączyć w Ustawieniach (Historia › Zapisuj automatycznie). Obliczenie możesz też zapisać ręcznie. Lista pokazuje obliczenia z ostatnich 30 dni i zapisane; starsze odsłania przycisk „Pokaż starsze”. Pojedyncze obliczenie usuniesz ikoną kosza na liście historii albo przyciskiem na karcie zlecenia. Historia mieści do ${HISTORY_LIMIT} obliczeń – po przekroczeniu tej liczby usuwane są najstarsze, zaczynając od niezapisanych (bez znacznika zapisu).`,
          'Aby Serwis działał bez internetu, przeglądarka przechowuje kopię plików strony (pamięć podręczna service workera). Są to wyłącznie pliki Serwisu – bez Twoich danych i bez parametrów otwieranych linków.',
          'Zapis danych na urządzeniu jest konieczny do świadczenia usługi, o którą prosisz (zapamiętanie ustawień i historii, działanie bez internetu), dlatego nie wymaga odrębnej zgody – art. 399 ust. 3 ustawy z dnia 12 lipca 2024 r. – Prawo komunikacji elektronicznej. Dokładną listę zapisywanych informacji zawiera Polityka cookies.',
          `Dane usuniesz w każdej chwili: Ustawienia › Usuń dane z tego urządzenia albo przez usunięcie danych witryny w ustawieniach przeglądarki (usuwa to także kopię plików strony).${accountNote('Jeśli jesteś zalogowany, ta opcja najpierw Cię wylogowuje – dane na koncie pozostają, a samo konto usuniesz w Profilu.')}`,
        ],
      },
      ...(ACCOUNTS_ENABLED
        ? [
            {
              key: 'account',
              title: 'Konto i synchronizacja',
              paragraphs: [
                'Konto jest dobrowolne. Jeśli je założysz, na serwerze kont przetwarzamy: adres e-mail, nazwę (jeśli ją podasz), hasło – wyłącznie w postaci nieodwracalnego skrótu kryptograficznego, więc go nie znamy – daty utworzenia konta, ostatniej zmiany jego danych i ostatniej aktywności oraz kraj, z którego ostatnio łączyłeś się z kontem.',
                'Zakładanie konta zaczyna się od adresu e-mail: wysyłamy go do serwera kont, aby sprawdzić, czy konto z tym adresem już istnieje (wtedy okno przechodzi do logowania), czy można wysłać kod i założyć nowe. Jeśli nie założysz konta, adres nie trafia do bazy danych.',
                `Potwierdzenie adresu: gdy zakładasz konto, zaraz po wpisaniu adresu wysyłamy na niego wiadomość z 4-cyfrowym kodem. Do chwili wpisania kodu – najwyżej ${CODE_MINUTES} minut – serwer kont trzyma adres e-mail i kod wyłącznie w pamięci operacyjnej, poza bazą danych i kopiami zapasowymi; usuwa je po wpisaniu poprawnego kodu, po ${CODE_ATTEMPTS} błędnych próbach albo po upływie tego czasu. Po poprawnym kodzie serwer – także tylko w pamięci operacyjnej, najwyżej przez ${TICKET_MINUTES} minut – pamięta, że adres został potwierdzony; w tym czasie ustalasz hasło i powstaje konto. Wiadomość z kodem wysyłamy ze skrzynki Serwisu (pkt ${no('mail')}). Jeśli wysyłka wiadomości nie jest dostępna, konto powstaje bez tego kroku.`,
                'Kraj: przy zakładaniu konta, logowaniu i synchronizacji serwer kont ustala na podstawie adresu IP kraj, z którego się łączysz, i zapisuje przy koncie wyłącznie jego dwuliterowy kod (np. PL) – bez adresu IP, miasta czy dokładniejszej lokalizacji. Kraj ustalamy w bazie zakresów adresów zapisanej na naszym serwerze (dane DB-IP.com), więc adres IP nie jest nigdzie wysyłany. Celem jest wiedza, z jakich krajów korzystają użytkownicy (statystyka do rozwoju Serwisu), i zauważanie nietypowej aktywności na kontach (art. 6 ust. 1 lit. f RODO – prawnie uzasadniony interes). Kod kraju jest nadpisywany przy kolejnych połączeniach i usuwany razem z kontem.',
                `Sesje logowania: dla każdego urządzenia, na którym się zalogujesz, serwer przechowuje skrót klucza logowania oraz daty utworzenia i ostatniego użycia sesji. Sesja wygasa po ${SESSION_DAYS} dniach bez używania. Jednocześnie może działać najwyżej ${MAX_SESSIONS} sesji – kolejne logowanie kończy tę używaną najdawniej. Sesję na danym urządzeniu kończy wylogowanie. Sesje na pozostałych urządzeniach zakończysz, zmieniając hasło w Profilu; wszystkie sesje kończy też ustawienie nowego hasła z linku.`,
                `Nowe hasło: gdy poprosisz o link do ustawienia hasła, serwer przechowuje skrót jednorazowego kodu z tego linku. Kod jest ważny ${RESET_LINK_MINUTES} minut; po użyciu albo wygaśnięciu jest usuwany.`,
                'Dane synchronizowane: ustawienia (w tym dane firmy, jeśli wpiszesz je do wydruków), własne formaty i arkusze oraz zapisana historia obliczeń, razem z datami ich zmian. Po usunięciu pozycji serwer przechowuje sam jej identyfikator i datę usunięcia, aby usunięcie dotarło na pozostałe urządzenia – przez 180 dni, a potem do najbliższej synchronizacji konta, przy której ten ślad jest usuwany. Bieżące, niezapisane obliczenie nie jest wysyłane.',
                'Cel i podstawa: prowadzenie konta, udostępnienie funkcji dostępnych po zalogowaniu (generator specyfikacji, baza drukarni, historia obliczeń) i synchronizacja danych między Twoimi urządzeniami (art. 6 ust. 1 lit. b RODO – wykonanie umowy o prowadzenie konta) oraz ochrona kont przed nieuprawnionym dostępem, w tym ograniczanie liczby prób logowania (art. 6 ust. 1 lit. f RODO – prawnie uzasadniony interes). Podanie danych jest dobrowolne, ale konieczne do założenia konta.',
                `Ochrona przed nadużyciami: serwer kont liczy próby sprawdzenia adresu, logowania, rejestracji, wpisania kodu, ustawiania nowego hasła i wysyłania zgłoszeń, a także łączną liczbę zapytań z jednego adresu IP. Liczniki są powiązane z adresem IP, a przy logowaniu, wysyłce kodu i prośbie o nowe hasło także z wpisanym adresem e-mail, ale serwer przechowuje je wyłącznie w postaci skrótu kryptograficznego – bez samego adresu IP i adresu e-mail. Po zalogowaniu serwer liczy też – dla konta – potwierdzenia hasła (przy zmianie hasła i usuwaniu konta) oraz zapisy synchronizacji. Liczniki wygasają najpóźniej po 24 godzinach (większość po 15 minutach albo godzinie) i są wtedy usuwane. Do swojego dziennika serwer kont zapisuje najwyżej datę, rodzaj i wynik żądania, a przy błędzie – jego opis; nie zapisuje adresów IP ani adresów e-mail. Adresy żądań do serwera kont nie zawierają adresu e-mail, hasła ani zapisanych danych. Dzienniki serwera WWW opisuje pkt ${no('hosting')}.`,
                `Miejsce i odbiorcy: dane konta są przechowywane na serwerze, który Administrator wynajmuje w firmie ${SITE.accountsHost}; dostawca serwera przetwarza je wyłącznie na nasze zlecenie. Połączenie z serwerem jest szyfrowane (HTTPS). Administrator ma w Serwisie panel dostępny wyłącznie dla kont z uprawnieniami nadanymi przez Administratora: widzi w nim listę kont (adres e-mail, nazwę, kraj, daty utworzenia i ostatniej aktywności, liczbę zalogowanych urządzeń i rozmiar zsynchronizowanych danych – bez ich treści i bez haseł) oraz zgłoszenia z formularza, a na prośbę właściciela konta lub w przypadkach opisanych w Regulaminie może wylogować konto, przygotować link do ustawienia nowego hasła, poprawić nazwę lub adres e-mail, zablokować albo odblokować konto lub je usunąć. Przy zablokowanym koncie serwer przechowuje datę blokady i jej powód (jeśli został podany) – do odblokowania albo usunięcia konta. Danych konta nie udostępniamy innym podmiotom i nie używamy ich do marketingu. Na adres e-mail konta wysyłamy tylko wiadomości dotyczące konta – kod potwierdzający adres przy zakładaniu konta i link do ustawienia nowego hasła, o który poprosisz – ze skrzynki Serwisu w usłudze Gmail (Google); informację o przekazywaniu danych przez Google zawiera pkt ${no('mail')}.`,
                `Czas: dane konta przechowujemy do chwili jego usunięcia. Konto usuniesz samodzielnie (Profil › Usuń konto) – serwer od razu usuwa konto, sesje i zsynchronizowane dane. Serwer codziennie wykonuje kopię zapasową bazy i przechowuje ją do 30 dni (trzy najnowsze kopie zostają także wtedy, gdy nowe chwilowo się nie udają) – dane usuniętego konta znikają z kopii najpóźniej po tym czasie.${SITE.offsiteBackup ? ` Na wypadek awarii serwera zaszyfrowana kopia trafia też codziennie poza serwer – do magazynu danych w firmie ${SITE.offsiteBackup} – i jest tam usuwana po 30 dniach (trzy najnowsze kopie zostają także wtedy, gdy nowe chwilowo nie docierają); dostawca magazynu przechowuje ją wyłącznie na nasze zlecenie i nie ma dostępu do jej treści (klucz do jej odczytania ma tylko Administrator).` : ''} Dane zapisane na Twoim urządzeniu pozostają, dopóki sam ich nie usuniesz.`,
                'Na urządzeniu, na którym się zalogujesz, przeglądarka przechowuje klucz logowania oraz adres e-mail i nazwę konta (pamięć lokalna, bez plików cookies) – szczegóły zawiera Polityka cookies. Wylogowanie usuwa je z urządzenia.',
              ],
            },
          ]
        : []),
      {
        key: 'share',
        title: 'Kopiowanie, eksport i linki',
        paragraphs: [
          'Kopiowanie wyniku lub specyfikacji, pobranie karty zlecenia jako PDF, eksport historii do pliku CSV oraz drukowanie odbywają się na Twoim urządzeniu (schowek, okno drukowania, pobrany plik).',
          '„Udostępnij” otwiera okno udostępniania Twojego urządzenia, a „Wyślij e-mailem” – Twój program pocztowy z gotową treścią. Serwis sam niczego nie wysyła. Jeśli przekażesz te treści dalej, np. komunikatorem lub e-mailem, dzieje się to poza Serwisem – na zasadach aplikacji lub usługi, której użyjesz.',
          `Link do obliczenia lub specyfikacji zawiera wpisane parametry (np. wymiary, nakład, arkusz, cenę arkusza papieru – bez wyceny druku i narzutu) w adresie strony. Gdy ktoś otworzy taki link, adres razem z parametrami trafia do serwera, na którym działa Serwis (pkt ${no('hosting')}).`,
          'Odnośniki w bazie drukarni otwierają zewnętrzne strony lub aplikacje (przeglądarkę, telefon, program pocztowy). Od tej chwili obowiązują zasady prywatności tych stron i usług.',
        ],
      },
      {
        key: 'hosting',
        title: 'Hosting',
        paragraphs: [
          `Serwis – strona${ACCOUNTS_ENABLED ? ' i serwer kont' : ''} – działa na serwerze, który Administrator wynajmuje w firmie ${SITE.accountsHost}; serwer znajduje się ${SITE.serverLocation}. Dostawca serwera przetwarza zapisane na nim dane wyłącznie na zlecenie Administratora.`,
          'Serwer WWW nie prowadzi dziennika odwiedzin – nie zapisuje adresów IP, otwieranych stron ani informacji o przeglądarce. Gdy przy obsłudze żądania wystąpi błąd, do dziennika błędów mogą trafić dane tego żądania (np. adres IP i adres strony) – w celu usunięcia usterki i ochrony przed nadużyciami (art. 6 ust. 1 lit. f RODO – prawnie uzasadniony interes polegający na bezpiecznym działaniu Serwisu). Dziennik ma stały, niewielki rozmiar, a najstarsze wpisy są w nim na bieżąco nadpisywane. Nie łączymy go z innymi danymi i nie używamy do analityki ani marketingu.',
        ],
      },
      {
        key: 'mail',
        title: ACCOUNTS_ENABLED ? 'Korespondencja i zgłoszenia' : 'Korespondencja e-mail',
        paragraphs: [
          `Jeśli napiszesz do nas (pytanie, reklamacja, zgłoszenie do bazy drukarni)${ACCOUNTS_ENABLED ? ' – e-mailem albo przez formularz „Kontakt i zgłoszenia”' : ''}, przetwarzamy Twój adres e-mail, imię i nazwisko lub nazwę – jeśli je podasz – oraz treść wiadomości.`,
          'Cel i podstawa: udzielenie odpowiedzi i obsługa zgłoszenia, w tym reklamacji (art. 6 ust. 1 lit. b i f RODO – wykonanie umowy o świadczenie usług oraz nasz prawnie uzasadniony interes w prowadzeniu korespondencji). Podanie danych jest dobrowolne, ale bez adresu e-mail nie możemy odpowiedzieć.',
          'Skrzynkę obsługuje usługa Gmail (Google), której serwery mogą znajdować się poza Europejskim Obszarem Gospodarczym. Google deklaruje, że dane przekazuje do USA w ramach programu EU-US Data Privacy Framework oraz na podstawie standardowych klauzul umownych.',
          ...withAccounts(
            `Z tej samej skrzynki wysyłamy wiadomości dotyczące konta: kod potwierdzający adres e-mail i link do ustawienia nowego hasła (pkt ${no('account')}) – trafiają do niej wtedy adres e-mail odbiorcy i treść wiadomości.`,
            `Formularz „Kontakt i zgłoszenia”: zapisujemy na serwerze kont (pkt ${no('hosting')}) rodzaj zgłoszenia, jego treść, adres e-mail do odpowiedzi (jeśli go podasz), adres strony Serwisu, z której piszesz, datę, a gdy jesteś zalogowany – powiązanie z Twoim kontem. Adresu IP nie zapisujemy. Zgłoszenia widzi wyłącznie Administrator w panelu administratora; odpowiadamy na nie ze skrzynki Serwisu. Załatwione zgłoszenie usuwamy automatycznie ${REPORT_DAYS} dni po jego zamknięciu, a wcześniej – na Twoją prośbę. Po usunięciu konta zgłoszenie przestaje być z nim powiązane. Podstawa: jak przy korespondencji e-mail (powyżej).`,
          ),
          'Korespondencję przechowujemy do czasu załatwienia sprawy, a następnie nie dłużej niż przez okres przedawnienia ewentualnych roszczeń. Możesz w każdej chwili poprosić o jej wcześniejsze usunięcie.',
          'Publiczny formularz zgłoszeń na GitHubie jest widoczny dla wszystkich i działa na zasadach GitHub – nie podawaj w nim danych osobowych.',
        ],
      },
      {
        key: 'printers',
        title: 'Dane w bazie drukarni',
        paragraphs: [
          'Baza drukarni zawiera nazwy firm, miejscowości i województwa, adresy, służbowe numery telefonów, adresy e-mail i strony internetowe drukarni oraz rodzaje druku i krótki opis oferty. Jeśli drukarnię prowadzi osoba fizyczna (np. w ramach jednoosobowej działalności gospodarczej), część tych informacji może stanowić jej dane osobowe.',
          'Źródło danych: publicznie dostępne strony internetowe drukarni. Zbieramy wyłącznie dane kontaktowe i informacje o ofercie, które firma sama opublikowała dla klientów. Ponieważ indywidualne powiadomienie każdej firmy wymagałoby niewspółmiernie dużego wysiłku, informacje wymagane przez art. 14 RODO udostępniamy publicznie w tym punkcie (art. 14 ust. 5 lit. b RODO).',
          'Cel i podstawa: udostępnienie bezpłatnej, informacyjnej listy drukarni (art. 6 ust. 1 lit. f RODO – prawnie uzasadniony interes polegający na ułatwieniu kontaktu z firmami poligraficznymi). Lista nie jest reklamą ani rankingiem i nie służy do wysyłania ofert.',
          `${ACCOUNTS_ENABLED ? `Odbiorcy: Serwis pokazuje bazę zalogowanym użytkownikom; dane bazy są częścią plików strony przechowywanych na serwerze Serwisu (pkt ${no('hosting')}).` : `Odbiorcy: użytkownicy Serwisu oraz dostawca serwera (pkt ${no('hosting')}).`} Dane przechowujemy do czasu zgłoszenia sprzeciwu lub prośby o usunięcie albo do chwili, gdy okażą się nieaktualne.`,
          `Drukarnia może w każdej chwili zażądać sprostowania lub usunięcia wpisu albo wnieść sprzeciw wobec przetwarzania – wystarczy napisać na adres kontaktowy Serwisu. Wpis poprawiamy lub usuwamy bez zbędnej zwłoki, najpóźniej w ciągu miesiąca.${accountNote('Konto nie jest do tego potrzebne – na prośbę przesyłamy też treść wpisu.')}`,
        ],
      },
      {
        key: 'rights',
        title: 'Twoje prawa',
        paragraphs: [
          'W zakresie, w jakim przetwarzamy Twoje dane, masz prawo dostępu do nich, ich sprostowania, usunięcia, ograniczenia przetwarzania i przenoszenia oraz prawo wniesienia sprzeciwu wobec przetwarzania opartego na prawnie uzasadnionym interesie (art. 15–21 RODO).',
          ...withAccounts('Dane konta widzisz w Serwisie po zalogowaniu. Nazwę i hasło zmienisz w Profilu, tam też usuniesz konto razem z danymi. Adresu e-mail nie zmienisz w Profilu – jeśli wymaga poprawienia, napisz do nas. Kopię danych konta prześlemy na Twoją prośbę.'),
          `Aby skorzystać z tych praw, napisz: ${contactLine()}. Odpowiadamy bez zbędnej zwłoki, najpóźniej w ciągu miesiąca.`,
          'Masz prawo wnieść skargę do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa, uodo.gov.pl).',
        ],
      },
      {
        key: 'changes',
        title: 'Zmiany',
        paragraphs: [`Polityka obowiązuje od ${SITE.legalDate} Gdy zmienia się sposób działania Serwisu, aktualizujemy Politykę i publikujemy jej nową wersję w Serwisie z nową datą.`],
      },
    ],
    (n) => `${n}.`,
  );
}

/** Polityka cookies: opisuje faktyczny zapis w przeglądarce (sprawdzony testem na działającej stronie). */
export function cookiesSections(): LegalSection[] {
  return numbered(
    () => [
      {
        key: 'what',
        title: 'Czym są cookies i podobne technologie',
        paragraphs: [
          'Pliki cookies (ciasteczka) to niewielkie informacje, które strona internetowa zapisuje w przeglądarce. Podobnie działają inne sposoby zapisu na urządzeniu: pamięć lokalna (localStorage), pamięć sesji (sessionStorage) i pamięć podręczna plików strony.',
          'Przepisy – art. 399 ustawy z dnia 12 lipca 2024 r. – Prawo komunikacji elektronicznej – traktują wszystkie te technologie tak samo, dlatego opisujemy tu każdy zapis na Twoim urządzeniu, a nie tylko pliki cookies.',
        ],
      },
      {
        key: 'cookies',
        title: 'Pliki cookies',
        paragraphs: [
          `Serwis „${SITE.name}” nie zapisuje i nie odczytuje żadnych plików cookies – ani własnych, ani podmiotów trzecich. Nie ma cookies analitycznych, reklamowych, społecznościowych ani służących do śledzenia.`,
          ACCOUNTS_ENABLED
            ? 'Serwis nie łączy się z serwerami firm trzecich (np. Google Analytics, Facebook, serwery czcionek), więc żaden zewnętrzny podmiot nie zapisuje cookies za jego pośrednictwem. Serwer kont, z którym Serwis łączy się, gdy korzystasz z konta, też nie ustawia cookies – logowanie działa bez nich. Serwer, na którym działa Serwis, również nie ustawia plików cookies.'
            : 'Serwis nie łączy się z zewnętrznymi serwerami (np. Google Analytics, Facebook, serwery czcionek), więc żaden zewnętrzny podmiot nie zapisuje cookies za jego pośrednictwem. Serwer, na którym działa Serwis, również nie ustawia plików cookies.',
        ],
      },
      {
        key: 'storage',
        title: 'Co zapisujemy w przeglądarce',
        paragraphs: [
          'Pamięć lokalna (localStorage), wpis „printcalc-v3” – ustawienia (motyw, jednostka, domyślny spad, marginesy, gramatura i arkusz, naddatek i zaokrąglanie, cena arkusza, narzut i VAT, automatyczny zapis historii, dane firmy do wydruków, jeśli je wpiszesz), dane bieżącego obliczenia, własne formaty i arkusze oraz historia obliczeń razem z nazwami, które im nadasz. Cel: zapamiętanie Twojej pracy między wizytami. Czas: do chwili, gdy usuniesz dane.',
          ...withAccounts(
            'Pamięć lokalna (localStorage), wpis „printcalc-auth” – daty ostatnich zmian ustawień, formatów, arkuszy i historii (potrzebne, żeby po zalogowaniu poprawnie połączyć dane z kilku urządzeń), a gdy jesteś zalogowany także: klucz logowania, dane konta (adres e-mail, nazwa, data założenia), stan synchronizacji (numer wersji danych na koncie, data ostatniej synchronizacji) oraz lista pozycji usuniętych na tym urządzeniu. Zapisujemy tu też identyfikator konta, do którego należą dane na urządzeniu – zostaje po wylogowaniu, żeby dane jednej osoby nie trafiły na konto innej. Cel: utrzymanie zalogowania i synchronizacja. Czas: klucz, dane konta i stan synchronizacji – do wylogowania; daty zmian – do chwili, gdy usuniesz dane.',
          ),
          'Pamięć sesji (sessionStorage), wpis „printcalc-stale-reload” – techniczny znacznik, dzięki któremu strona po aktualizacji Serwisu odświeża się tylko raz. Nie zawiera Twoich danych. Czas: do zamknięcia karty przeglądarki.',
          'Pamięć podręczna plików (Cache Storage „printcalc-offline-v1” i service worker „app-sw.js”) – kopia plików Serwisu (strony, skrypty, czcionki, ikony). Cel: działanie bez internetu i szybsze otwieranie. Nie zawiera Twoich danych ani parametrów otwieranych linków. Czas: do usunięcia danych witryny albo zastąpienia plików nowszą wersją Serwisu.',
          ACCOUNTS_ENABLED
            ? 'Żadna z tych informacji nie służy do śledzenia. Dopóki nie zalogujesz się na konto, nie są też nigdzie wysyłane. Po zalogowaniu ustawienia, własne formaty i arkusze oraz historia trafiają na serwer kont, żeby były dostępne na Twoich pozostałych urządzeniach – opisuje to Polityka prywatności.'
            : 'Żadna z tych informacji nie jest wysyłana do nas ani do innych podmiotów i nie służy do rozpoznawania Cię ani śledzenia.',
        ],
      },
      {
        key: 'consent',
        title: 'Dlaczego nie pytamy o zgodę',
        paragraphs: [
          'Baner z prośbą o zgodę jest potrzebny tylko wtedy, gdy strona zapisuje informacje, które nie są konieczne do jej działania (np. analityka lub reklamy). W Serwisie takich zapisów nie ma.',
          ACCOUNTS_ENABLED
            ? 'Wszystko, co zapisujemy, jest konieczne do dostarczenia usługi, z której korzystasz: zapamiętania ustawień i historii, działania bez internetu, a po zalogowaniu – utrzymania sesji i synchronizacji. W takim przypadku przepisy nie wymagają zgody (art. 399 ust. 3 ustawy – Prawo komunikacji elektronicznej).'
            : 'Wszystko, co zapisujemy, jest konieczne do dostarczenia usługi, z której korzystasz: zapamiętania ustawień i historii oraz działania bez internetu. W takim przypadku przepisy nie wymagają zgody (art. 399 ust. 3 ustawy – Prawo komunikacji elektronicznej).',
        ],
      },
      {
        key: 'remove',
        title: 'Jak usunąć lub zablokować zapis',
        paragraphs: [
          `W Serwisie: Ustawienia › Usuń dane z tego urządzenia – usuwa ustawienia, własne formaty i arkusze oraz historię z pamięci lokalnej.${accountNote('Jeśli jesteś zalogowany, najpierw Cię wylogowuje; dane na koncie pozostają.')}`,
          'W przeglądarce: usuń dane witryny (zwykle Ustawienia › Prywatność › Dane witryn lub „Wyczyść dane przeglądania”). Usuwa to wszystko, co Serwis zapisał, łącznie z kopią plików do pracy bez internetu.',
          'Możesz też zablokować zapis danych witryn w ustawieniach przeglądarki albo korzystać z trybu prywatnego (incognito). Serwis będzie działał, ale nie zapamięta ustawień ani historii i może nie działać bez internetu.',
        ],
      },
      {
        key: 'external',
        title: 'Strony zewnętrzne',
        paragraphs: [
          'Odnośniki w bazie drukarni prowadzą do stron internetowych drukarni. Strony te mogą używać własnych plików cookies – na zasadach opisanych w ich politykach. Serwis nie ma na to wpływu.',
        ],
      },
      {
        key: 'contact',
        title: 'Zmiany i kontakt',
        paragraphs: [
          'Jeśli Serwis zacznie korzystać z plików cookies lub narzędzi wymagających zgody, zaktualizujemy tę politykę i poprosimy o zgodę, zanim cokolwiek zapiszemy.',
          `Pytania: ${contactLine()}. Polityka obowiązuje od ${SITE.legalDate}`,
        ],
      },
    ],
    (n) => `${n}.`,
  );
}
