/**
 * Treść regulaminu, polityki prywatności i polityki cookies. Teksty opisują faktyczne działanie aplikacji:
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
import { ACCOUNTS_ENABLED, SITE } from '@/config/site';
import { TOMBSTONE_DAYS } from '@/features/account/sync-doc';
import { HISTORY_LIMIT } from '@/store/app-store';

/**
 * Fakty o serwerze kont podawane w dokumentach. Muszą zgadzać się z apps/api/src/app.ts (serwer VPS,
 * z którego korzysta strona) i z wersją na zwykły hosting (apps/hosting/ftp/www/api/src/app.php):
 * SESSION_TTL, MAX_SESSIONS, RESET_TTL_MINUTES, CODE_TTL_MINUTES, CODE_ATTEMPTS (w tekstach słownie: „pięć”) – przy zmianie trzeba poprawić wszystkie miejsca.
 * Paragraf „Dzienniki serwera” dotyczy serwera VPS (Caddy bez dziennika odwiedzin, logi Dockera
 * o stałym rozmiarze – apps/api/docker-compose.yml). Przeniesienie strony na hosting współdzielony
 * wymaga zmiany tego punktu (dostawca prowadzi tam własne dzienniki).
 */
const SESSION_DAYS = 60;
const MAX_SESSIONS = 20;
const RESET_LINK_MINUTES = 60;
const CODE_MINUTES = 15;
/** Po poprawnym kodzie adres jest „potwierdzony” przez tyle minut (bilet w apps/api/src/app.ts – TICKET_TTL_MINUTES). */
const TICKET_MINUTES = 30;
/** Załatwione zgłoszenia z formularza usuwamy po tylu dniach (apps/api/src/db.ts – REPORT_CLOSED_DAYS). */
const REPORT_DAYS = 90;

/** Ustęp: samo zdanie albo wprowadzenie z punktami 1), 2), 3)… */
export type LegalItem = string | { text: string; list: string[] };
/** Definicja: określenie i jego znaczenie. */
type Pair = [string, string];

/** Paragraf dokumentu: ustępy (`items`), definicje (`defs`) albo tabela (`table`; pierwsza kolumna = nagłówek wiersza). */
export interface LegalSection {
  title: string;
  lead?: string;
  /** Zwykłe akapity bez numerów (strona „Licencje”). */
  paragraphs?: string[];
  items?: LegalItem[];
  defs?: Pair[];
  table?: { head: string[]; rows: string[][] };
}

type Part = LegalSection & { key: string };

/** Pozycje obecne tylko wtedy, gdy konta są włączone. */
const withAccounts = <T = string>(...items: T[]): T[] => (ACCOUNTS_ENABLED ? items : []);
/** Tekst zależny od tego, czy konta są włączone. */
const pick = (on: string, off: string): string => (ACCOUNTS_ENABLED ? on : off);

/** Twarde spacje: bez pojedynczych liter na końcu wiersza i bez rozdzielania „§ 10”, „art. 8”, „14 dni”. */
const nb = (s: string): string =>
  s
    .replace(/§ (?=\d)/g, '§\u00a0')
    .replace(/(art\.|ust\.|pkt) (?=\d)/g, '$1\u00a0')
    .replace(/(\d) (?=(r\.|dni|minut|godzin))/g, '$1\u00a0')
    .replace(/(^|[\s(„])([aiouwzAIOUWZ]) (?=\S)/g, '$1$2\u00a0');

/** Numeruje paragrafy po kolei – numery w odsyłaczach liczy `no(key)`, więc dodanie paragrafu niczego nie psuje. */
function numbered(parts: (no: (key: string) => string) => Part[]): LegalSection[] {
  // Pierwsze przejście ustala kolejność, drugie – wstawia właściwe numery do odsyłaczy.
  const order = parts(() => '').map((p) => p.key);
  const no = (key: string) => {
    const i = order.indexOf(key);
    // Bez kont brakuje paragrafów o koncie, a ustępy, które do nich odsyłają, i tak są pomijane (withAccounts).
    if (i < 0 && ACCOUNTS_ENABLED) throw new Error(`Dokument nie ma paragrafu „${key}”.`);
    return `§ ${i + 1}`;
  };
  return parts(no).map((p, i) => ({
    title: `§ ${i + 1}. ${p.title}`,
    lead: p.lead,
    items: p.items?.map((it) => (typeof it === 'string' ? nb(it) : { text: nb(it.text), list: it.list.map(nb) })),
    defs: p.defs?.map(([a, b]): Pair => [a, nb(b)]),
    table: p.table && { head: p.table.head, rows: p.table.rows.map((r) => r.map(nb)) },
  }));
}

export function termsSections(): LegalSection[] {
  return numbered((no) => [
  {
    key: 'general',
    title: 'Postanowienia ogólne',
    items: [
      `Regulamin określa zasady korzystania z serwisu internetowego ${SITE.name}, dostępnego pod adresem ${SITE.url}, w tym prawa i obowiązki Użytkownika oraz Usługodawcy.`,
      'Regulamin jest regulaminem świadczenia usług drogą elektroniczną, o którym mowa w art. 8 ustawy z dnia 18 lipca 2002 r. o świadczeniu usług drogą elektroniczną.',
      `Usługodawcą jest ${SITE.owner}. Kontakt z Usługodawcą jest możliwy pod adresem e-mail: ${SITE.contactEmail}.`,
      'Regulamin jest dostępny w Serwisie bezpłatnie i przez cały czas. Użytkownik może go pobrać, zapisać i wydrukować, na przykład za pomocą funkcji drukowania w przeglądarce.',
      'Przed rozpoczęciem korzystania z Serwisu Użytkownik powinien zapoznać się z Regulaminem.',
    ],
  },
  {
    key: 'defs',
    title: 'Definicje',
    lead: 'Użyte w Regulaminie określenia oznaczają:',
    defs: [
      ['Serwis', `serwis internetowy ${SITE.name}, dostępny pod adresem ${SITE.url}.`],
      ['Usługodawca', `${SITE.owner}, który prowadzi Serwis.`],
      ['Użytkownik', 'każda osoba, która korzysta z Serwisu.'],
      ['Konsument', 'Użytkownik będący konsumentem w rozumieniu art. 22¹ Kodeksu cywilnego, czyli osoba fizyczna, która korzysta z Serwisu w celu niezwiązanym bezpośrednio z jej działalnością gospodarczą lub zawodową.'],
      ...withAccounts<Pair>(['Konto', 'bezpłatna usługa dostępna po rejestracji, która daje dostęp do dodatkowych funkcji Serwisu i przechowuje dane Użytkownika na serwerze Usługodawcy.']),
      ['Urządzenie', 'komputer, tablet lub telefon, na którym Użytkownik korzysta z Serwisu.'],
      ...withAccounts<Pair>(['Synchronizacja', 'przenoszenie danych zapisanych na Koncie między Urządzeniami Użytkownika.']),
      ['Specyfikacja', 'zestawienie wymagań dotyczących pliku do druku, przygotowane w Serwisie.'],
      ['Baza drukarni', 'dostępna w Serwisie lista firm poligraficznych wraz z ich danymi kontaktowymi.'],
    ],
  },
  {
    key: 'services',
    title: 'Zakres usług',
    items: [
      'Korzystanie z Serwisu jest bezpłatne.',
      { text: pick('Bez Konta i bez podawania danych osobowych Użytkownik może korzystać z:', 'Bez podawania danych osobowych Użytkownik może korzystać z:'), list: [
        'kalkulatora poligraficznego,',
        'kalkulatora klasycznego,',
        'przelicznika,',
        ...(ACCOUNTS_ENABLED ? [] : ['generatora Specyfikacji,', 'Bazy drukarni,', 'historii obliczeń,']),
        'poradników wyjaśniających sposób liczenia.',
      ] },
      ...withAccounts<LegalItem>({ text: 'Po zalogowaniu na Konto Użytkownik może dodatkowo korzystać z:', list: [
        'generatora Specyfikacji,',
        'Bazy drukarni,',
        'historii obliczeń, w tym z jej zapisywania, przeglądania i eksportu.',
      ] }),
      { text: 'Kalkulator poligraficzny umożliwia:', list: [
        'obliczenie liczby użytków na arkuszu, także z częścią użytków obróconą o 90°, oraz podgląd ich ułożenia,',
        'obliczenie liczby arkuszy potrzebnych do wykonania nakładu, z uwzględnieniem naddatku,',
        'obliczenie wagi i kosztu papieru oraz szacunkowej liczby cięć,',
        'wskazanie arkusza, który pozwala zużyć mniej papieru,',
        'przygotowanie orientacyjnej wyceny zlecenia, obejmującej druk jedno- lub dwustronny, przygotowanie, obróbkę, narzut i podatek VAT,',
        'przygotowanie karty zlecenia, którą można wydrukować, zapisać w formacie PDF lub udostępnić.',
      ] },
      'Przelicznik umożliwia przeliczanie jednostek długości, rozdzielczości (DPI) i pikseli, ocenę przydatności zdjęcia do druku, obliczanie wagi i grubości papieru, grubości grzbietu oraz powierzchni, a także skalowanie.',
      'Gotową Specyfikację Użytkownik może wydrukować, zapisać w formacie PDF, skopiować lub wysłać za pomocą własnego programu pocztowego.',
      `Historia mieści do ${HISTORY_LIMIT} obliczeń. Po przekroczeniu tej liczby Serwis usuwa najstarsze obliczenia, zaczynając od tych, których Użytkownik nie oznaczył jako zapisane. Użytkownik może w każdej chwili usunąć pojedyncze obliczenie oraz wyeksportować historię do pliku CSV.`,
      `Usługodawca może rozwijać, zmieniać i wycofywać funkcje Serwisu, a także zakończyć jego prowadzenie. Dane zapisane na Urządzeniu pozostają wówczas w dyspozycji Użytkownika.`,
    ],
  },
  {
    key: 'printers',
    title: 'Specyfikacja i Baza drukarni',
    items: [
      'Specyfikacja zawiera typowe wymagania drukarni, w szczególności dotyczące spadów, profili ICC, limitów farby i rozdzielczości. Wymagania konkretnej drukarni mogą być inne, dlatego przed przygotowaniem pliku Użytkownik powinien je z nią potwierdzić.',
      'Baza drukarni ma charakter wyłącznie informacyjny. Zawiera dane kontaktowe pochodzące z publicznie dostępnych stron internetowych drukarni. Nie stanowi reklamy, oferty ani rekomendacji.',
      'Usługodawca nie pośredniczy w zleceniach. Nie odpowiada za usługi drukarni wymienionych w Bazie drukarni ani za treść ich stron internetowych.',
      'Dane zawarte w Bazie drukarni mogą być nieaktualne. Przed złożeniem zlecenia Użytkownik powinien sprawdzić je bezpośrednio u drukarni.',
      `Każda drukarnia może zażądać poprawienia lub usunięcia swojego wpisu, a także informacji o tym, jakie dane on zawiera. Wystarczy wiadomość wysłana na adres e-mail Usługodawcy${pick('; Konto nie jest do tego potrzebne', '')}. Usługodawca poprawia lub usuwa wpis bez zbędnej zwłoki.`,
    ],
  },
  {
    key: 'tech',
    title: 'Wymagania techniczne i zagrożenia',
    items: [
      'Do korzystania z Serwisu potrzebne są: Urządzenie z dostępem do internetu oraz aktualna przeglądarka internetowa (na przykład Chrome, Safari, Firefox lub Edge) z włączoną obsługą JavaScript.',
      `Po pierwszym otwarciu Serwisu jego podstawowe narzędzia działają także bez połączenia z internetem.${pick(' Logowanie i Synchronizacja wymagają połączenia.', '')}`,
      'Serwis zapisuje dane w pamięci przeglądarki (localStorage). Jeżeli przeglądarka na to nie pozwala, Serwis działa, ale po zamknięciu strony nie zachowuje danych.',
      'Serwis nie używa plików cookies. Szczegółowe informacje zawiera Polityka cookies.',
      `Korzystanie z internetu wiąże się z zagrożeniami, takimi jak złośliwe oprogramowanie oraz strony podszywające się pod inne serwisy. Usługodawca zaleca regularne aktualizowanie przeglądarki i systemu oraz sprawdzanie, czy w pasku adresu widnieje ${SITE.url}.`,
    ],
  },
  {
    key: 'data',
    title: 'Dane zapisywane w Serwisie',
    items: [
      `Ustawienia, własne formaty i arkusze oraz historia obliczeń są zapisywane na Urządzeniu.${pick(' Po zalogowaniu na Konto ich kopia jest przechowywana także na serwerze Usługodawcy.', '')}`,
      'Dostęp do danych zapisanych na Urządzeniu ma każda osoba, która korzysta na nim z tego samego profilu przeglądarki. Po zakończeniu pracy na wspólnym Urządzeniu Użytkownik powinien usunąć swoje dane.',
      'Dane zapisane na Urządzeniu można usunąć w Serwisie (Ustawienia › Usuń dane z tego urządzenia) albo w ustawieniach przeglądarki, usuwając dane witryny.',
      'Obliczenie lub Specyfikację można przekazać innej osobie w postaci linku. Link zawiera wprowadzone parametry, które może odczytać każdy, kto go otrzyma.',
      `Link do obliczenia nie zawiera stawek druku, kosztów przygotowania ani narzutu. Zawiera cenę arkusza papieru, jeżeli Użytkownik ją podał.${pick(' Otwarcie Specyfikacji z linku wymaga zalogowania.', '')}`,
      'Funkcje „Udostępnij” i „Wyślij e-mailem” przekazują przygotowaną treść do odpowiedniego programu na Urządzeniu. Serwis nie wysyła jej samodzielnie. O tym, czy i komu ją przekazać, decyduje Użytkownik.',
      'Odnośniki w Bazie drukarni prowadzą do zewnętrznych stron i programów. Za ich treść oraz zasady ochrony prywatności odpowiadają ich właściciele.',
    ],
  },
  {
    key: 'contract',
    title: 'Zawarcie i rozwiązanie umowy',
    items: [
      'Umowa o świadczenie usług drogą elektroniczną zostaje zawarta z chwilą otwarcia Serwisu i rozwiązuje się z chwilą jego zamknięcia.',
      'Użytkownik może w każdej chwili zrezygnować z korzystania z Serwisu, bez podawania przyczyny i bez ponoszenia kosztów.',
      ...withAccounts(`Umowa o prowadzenie Konta zostaje zawarta z chwilą rejestracji, na czas nieoznaczony. Użytkownik może ją rozwiązać w każdej chwili, bez podawania przyczyny i bez ponoszenia kosztów, usuwając Konto w sposób opisany w ${no('leaving')}.`),
    ],
  },
  ...withAccounts<Part>(
  {
    key: 'account',
    title: 'Konto',
    items: [
      'Założenie Konta jest dobrowolne i bezpłatne.',
      { text: 'Aby założyć Konto, Użytkownik:', list: [
        'wybiera opcję „Zarejestruj się” i podaje własny adres e-mail,',
        'potwierdza adres czterocyfrowym kodem otrzymanym w wiadomości e-mail,',
        'ustala hasło i akceptuje Regulamin.',
      ] },
      'Jeżeli Konto z podanym adresem e-mail już istnieje, Serwis przechodzi do logowania.',
      `Kod jest ważny przez ${CODE_MINUTES} minut. Po pięciu błędnych próbach jego wpisania trzeba poprosić o nowy kod. Po wpisaniu poprawnego kodu Użytkownik ma ${TICKET_MINUTES} minut na dokończenie rejestracji.`,
      'Jeżeli wysyłka wiadomości e-mail jest niedostępna, Konto powstaje bez potwierdzenia adresu. Użytkownik powinien wówczas wpisać adres ze szczególną starannością, ponieważ na ten adres jest wysyłany link do ustawienia nowego hasła.',
      'Podanie nazwy Konta, na przykład imienia lub nazwy firmy, jest dobrowolne. Nazwę można zmienić na stronie „Profil”. Adresu e-mail nie można zmienić samodzielnie; Usługodawca może go poprawić na prośbę Użytkownika.',
      'Do logowania służą adres e-mail i hasło.',
      `Użytkownik może być zalogowany na Konto jednocześnie na nie więcej niż ${MAX_SESSIONS} Urządzeniach. Zalogowanie na kolejnym powoduje wylogowanie z Urządzenia, które było używane najdawniej. Po ${SESSION_DAYS} dniach nieużywania Konta na danym Urządzeniu trzeba zalogować się na nim ponownie.`,
      `Na Koncie można przechowywać do ${HISTORY_LIMIT} obliczeń. Łączny rozmiar danych zapisanych na Koncie jest ograniczony ze względów technicznych.`,
      'Usługodawca nie gwarantuje nieprzerwanego działania Konta. Synchronizacja nie zastępuje kopii zapasowej, dlatego ważne dane warto przechowywać również poza Serwisem, na przykład w pliku PDF lub CSV.',
    ],
  },
  {
    key: 'password',
    title: 'Hasło',
    items: [
      'Użytkownik samodzielnie wybiera hasło i odpowiada za jego wybór. Serwis nie narzuca długości ani złożoności hasła. Usługodawca zaleca hasło długie, na przykład złożone z kilku słów, ponieważ hasła krótkie i popularne łatwo odgadnąć.',
      'Użytkownik nie powinien ujawniać hasła innym osobom ani używać go w innych serwisach. Po zakończeniu pracy na wspólnym Urządzeniu powinien się wylogować.',
      'Hasło można zmienić na stronie „Profil”. Zmiana hasła powoduje wylogowanie z pozostałych Urządzeń.',
      `Użytkownik, który nie pamięta hasła, może ustawić nowe za pomocą jednorazowego linku wysłanego na adres e-mail Konta. Link jest ważny przez ${RESET_LINK_MINUTES} minut. Jeżeli wysyłka wiadomości e-mail jest niedostępna, Użytkownik powinien skontaktować się z Usługodawcą.`,
      'Ustawienie nowego hasła za pomocą linku powoduje wylogowanie ze wszystkich Urządzeń z wyjątkiem tego, na którym ustawiono hasło. Na tym Urządzeniu Użytkownik zostaje zalogowany automatycznie.',
    ],
  },
  {
    key: 'leaving',
    title: 'Usunięcie Konta i dane na Urządzeniu',
    items: [
      'Użytkownik może w każdej chwili usunąć Konto, wybierając w Serwisie Profil › Usuń konto.',
      'Usunięcie Konta powoduje usunięcie Konta i zapisanych na nim danych z serwera Usługodawcy. Dane zapisane na Urządzeniu pozostają na nim.',
      'Po wylogowaniu lub usunięciu Konta historia obliczeń pozostaje na Urządzeniu, ale Serwis nie wyświetla jej do czasu ponownego zalogowania. Po zalogowaniu na to samo Konto historia z Urządzenia zostaje połączona z historią zapisaną na Koncie.',
      'Jeżeli na Urządzeniu znajdują się dane innego Konta, Serwis przed zalogowaniem prosi o potwierdzenie. Po potwierdzeniu dane poprzedniego Konta są usuwane z Urządzenia i nie trafiają na nowe Konto. Na poprzednim Koncie pozostają dane, które zostały na nim wcześniej zapisane.',
      `Dane pozostawione na Urządzeniu po usunięciu Konta nie są przypisane do żadnego Konta. Zostaną dołączone do Konta, na które nastąpi najbliższe logowanie na tym Urządzeniu. Aby tego uniknąć, należy usunąć dane z Urządzenia w sposób opisany w ${no('data')}.`,
    ],
  },
  {
    key: 'block',
    title: 'Zablokowanie i usunięcie Konta przez Usługodawcę',
    items: [
      { text: 'Z zastrzeżeniem ust. 4 Usługodawca może zablokować lub usunąć Konto wyłącznie wtedy, gdy Użytkownik narusza przepisy prawa lub Regulamin, w szczególności gdy:', list: [
        'próbuje obejść zabezpieczenia Serwisu,',
        'założył Konto z użyciem cudzego adresu e-mail,',
        'przechowuje na Koncie treści bezprawne.',
      ] },
      'Zablokowanie Konta uniemożliwia logowanie i powoduje wylogowanie ze wszystkich Urządzeń. Dane pozostają na serwerze do czasu odblokowania lub usunięcia Konta.',
      `O zablokowaniu lub usunięciu Konta z powodu naruszenia oraz o przyczynie tej decyzji Usługodawca informuje Użytkownika w wiadomości wysłanej na adres e-mail Konta. Informacja o blokadzie jest wyświetlana także przy próbie logowania. Od decyzji Usługodawcy Użytkownik może się odwołać, składając reklamację na zasadach opisanych w ${no('complaints')}.`,
      'Usługodawca może zakończyć prowadzenie Kont i je usunąć. Informuje o tym w Serwisie z co najmniej 14-dniowym wyprzedzeniem, aby Użytkownik mógł zapisać swoje dane na Urządzeniu. W tym celu wystarczy się zalogować.',
    ],
  },
  ),
  {
    key: 'results',
    title: 'Charakter wyników i odpowiedzialność',
    items: [
      'Wyniki obliczeń mają charakter orientacyjny. Nie stanowią oferty ani wiążącej wyceny.',
      'Wyniki zależą od danych wprowadzonych przez Użytkownika oraz od przyjętych założeń, w szczególności dotyczących marginesów, spadów, układu użytków, naddatku i zaokrągleń. Sposób liczenia opisuje strona „Jak liczymy”.',
      'Wymiary arkuszy, gramatury i wolumeny papieru oraz wartości domyślne odpowiadają typowym wartościom rynkowym. W konkretnej drukarni mogą być inne.',
      'Przed zamówieniem papieru, przygotowaniem pliku lub przyjęciem zlecenia Użytkownik powinien potwierdzić wyniki w drukarni i u dostawcy papieru oraz porównać je z parametrami maszyny.',
      'W granicach dopuszczalnych przez prawo Usługodawca nie odpowiada za decyzje podjęte wyłącznie na podstawie wyników obliczeń ani za przerwy w działaniu Serwisu.',
      'Ograniczenie odpowiedzialności nie dotyczy szkód wyrządzonych umyślnie. Nie narusza też praw Konsumenta, których nie można wyłączyć ani ograniczyć umową.',
    ],
  },
  {
    key: 'rules',
    title: 'Zasady korzystania z Serwisu',
    items: [
      { text: 'Użytkownik korzysta z Serwisu zgodnie z prawem, Regulaminem i dobrymi obyczajami. Zabronione jest w szczególności:', list: [
        'wprowadzanie do Serwisu treści bezprawnych,',
        'zakłócanie działania Serwisu, w tym obchodzenie jego zabezpieczeń,',
        'automatyczne, masowe pobieranie Bazy drukarni.',
      ] },
      `Dane wprowadzane do Serwisu, na przykład dane firmy umieszczane na wydrukach, nie są widoczne dla innych Użytkowników. Są przechowywane na Urządzeniu${pick(', a po zalogowaniu także na Koncie', '')}.`,
    ],
  },
  {
    key: 'contact',
    title: 'Punkt kontaktowy i zgłaszanie treści bezprawnych',
    items: [
      `Punktem kontaktowym dla Użytkowników oraz organów, o którym mowa w art. 11 i 12 rozporządzenia Parlamentu Europejskiego i Rady (UE) 2022/2065 (akt o usługach cyfrowych), jest adres e-mail: ${SITE.contactEmail}. Kontakt jest możliwy w języku polskim i angielskim.`,
      ...withAccounts(
        'Na ten sam adres można zgłosić treść bezprawną przechowywaną w Serwisie.',
        'Usługodawca nie przegląda na bieżąco danych zapisanych na Kontach i nie stosuje wobec nich automatycznej moderacji.',
      ),
    ],
  },
  {
    key: 'rights',
    title: 'Prawa autorskie',
    items: [
      `Serwis, w tym jego kod, wygląd, teksty oraz zestawienie Bazy drukarni, jest chroniony prawem autorskim. Prawa autorskie przysługują Usługodawcy.`,
      'Nie dotyczy to elementów udostępnionych na licencjach otwartych, wymienionych w zakładce „Licencje”.',
      'Wyniki obliczeń, karty zleceń i Specyfikacje Użytkownik może swobodnie wykorzystywać we własnej pracy.',
    ],
  },
  {
    key: 'complaints',
    title: 'Reklamacje i rozwiązywanie sporów',
    items: [
      { text: 'Reklamację dotyczącą działania Serwisu można złożyć:', list: [
        `pocztą elektroniczną na adres ${SITE.contactEmail},`,
        ...withAccounts('za pomocą formularza „Kontakt i zgłoszenia” w Serwisie,'),
        `za pomocą publicznego formularza zgłoszeń pod adresem ${SITE.issuesUrl}.`,
      ] },
      'Zgłoszenia w formularzu publicznym są widoczne dla wszystkich, dlatego nie należy podawać w nich danych osobowych.',
      'Reklamacja powinna zawierać opis problemu oraz, w miarę możliwości, dane, przy których wystąpił, i nazwę przeglądarki.',
      'Usługodawca rozpatruje reklamację w ciągu 14 dni od jej otrzymania. Odpowiedzi udziela tą samą drogą, którą złożono reklamację.',
      'Konsument może skorzystać z pozasądowych sposobów rozwiązywania sporów, w tym z bezpłatnej pomocy miejskiego lub powiatowego rzecznika konsumentów. Informacje na ten temat są dostępne na stronie Urzędu Ochrony Konkurencji i Konsumentów: uokik.gov.pl.',
    ],
  },
  {
    key: 'changes',
    title: 'Zmiana Regulaminu',
    items: [
      'Usługodawca może zmienić Regulamin z ważnych przyczyn, w szczególności w razie zmiany przepisów prawa lub funkcji Serwisu.',
      'Zmieniony Regulamin obowiązuje od chwili opublikowania w Serwisie i dotyczy korzystania z Serwisu po tej chwili.',
      `Użytkownik, który nie akceptuje zmian, może w każdej chwili zrezygnować z korzystania z Serwisu${pick(' i usunąć Konto', '')}.`,
    ],
  },
  {
    key: 'final',
    title: 'Postanowienia końcowe',
    items: [
      'Zasady przetwarzania danych osobowych określa Polityka prywatności. Informacje o danych zapisywanych w przeglądarce zawiera Polityka cookies. Oba dokumenty są dostępne w Serwisie.',
      'Do Regulaminu stosuje się prawo polskie. W sprawach nieuregulowanych w Regulaminie stosuje się w szczególności przepisy Kodeksu cywilnego, ustawy o świadczeniu usług drogą elektroniczną oraz ustawy o prawach konsumenta.',
      'Wybór prawa polskiego nie pozbawia Konsumenta ochrony wynikającej z przepisów, których stosowania nie można wyłączyć umową.',
      `Regulamin obowiązuje od dnia ${SITE.legalDate}`,
    ],
  },
  ]);
}

export function privacySections(): LegalSection[] {
  return numbered((no) => [
  { key: 'admin', title: 'Postanowienia ogólne', items: [
    `Polityka prywatności opisuje, jakie dane osobowe są przetwarzane w związku z korzystaniem z serwisu ${SITE.name} (${SITE.url}), w jakim celu, na jakiej podstawie i jak długo.`,
    `Administratorem danych osobowych jest ${SITE.owner} (dalej: Administrator). We wszystkich sprawach dotyczących danych można pisać na adres e-mail: ${SITE.contactEmail}.`,
    'Dane są przetwarzane zgodnie z rozporządzeniem Parlamentu Europejskiego i Rady (UE) 2016/679 (dalej: RODO).',
    'Określenia pisane wielką literą, które nie zostały zdefiniowane w Polityce prywatności, mają znaczenie nadane im w Regulaminie.',
  ] },
  { key: 'summary', title: 'Najważniejsze informacje', items: [
    pick('Z kalkulatorów, przelicznika i poradników można korzystać bez Konta i bez podawania danych osobowych.', 'Z Serwisu można korzystać bez podawania danych osobowych.'),
    'Serwis nie używa plików cookies, narzędzi analitycznych, reklam ani pikseli śledzących.',
    'Administrator nie profiluje Użytkowników i nie podejmuje wobec nich decyzji opartych wyłącznie na zautomatyzowanym przetwarzaniu.',
    'Administrator nie sprzedaje danych i nie wykorzystuje ich do celów marketingowych.',
    'Czcionki, ikony i pozostałe pliki pochodzą z serwera Serwisu. Zabezpieczenia strony (Content Security Policy) blokują łączenie się z serwerami innych firm.',
  ] },
  { key: 'device', title: 'Dane zapisywane na Urządzeniu', items: [
    'Ustawienia, dane bieżącego obliczenia, własne formaty i arkusze oraz historia obliczeń są zapisywane w pamięci przeglądarki (localStorage). Ustawienia mogą zawierać dane firmy, jeżeli Użytkownik wpisze je, aby umieścić je na wydrukach.',
    `${pick('Dopóki Użytkownik nie zaloguje się na Konto, dane te', 'Dane te')} nie są wysyłane do Administratora ani do innych podmiotów. Administrator nie ma do nich dostępu.`,
    ...withAccounts('Bez logowania Serwis łączy się z serwerem Kont tylko wtedy, gdy Użytkownik otworzy okno lub stronę logowania, rejestracji albo ustawiania hasła bądź formularz „Kontakt i zgłoszenia”.'),
    'Automatyczne zapisywanie obliczeń w historii jest domyślnie wyłączone. Użytkownik może je włączyć w Ustawieniach. Zasady przechowywania historii określa Regulamin.',
    'Aby Serwis działał bez internetu, przeglądarka przechowuje kopię jego plików. Kopia nie zawiera danych Użytkownika ani parametrów otwieranych linków.',
    `Użytkownik może w każdej chwili usunąć dane z Urządzenia w Serwisie (Ustawienia › Usuń dane z tego urządzenia) albo w ustawieniach przeglądarki.${pick(' Jeżeli jest zalogowany, Serwis najpierw go wylogowuje. Dane zapisane na Koncie pozostają bez zmian.', '')}`,
    'Szczegółowy wykaz informacji zapisywanych w przeglądarce zawiera Polityka cookies.',
  ] },
  ...withAccounts<Part>(
  { key: 'account', title: 'Dane Konta', items: [
    { text: 'W związku z prowadzeniem Konta na serwerze są przetwarzane:', list: [
      'adres e-mail,',
      'nazwa Konta, jeżeli Użytkownik ją poda,',
      'hasło, wyłącznie w postaci nieodwracalnego skrótu kryptograficznego, dlatego Administrator go nie zna,',
      'daty utworzenia Konta, ostatniej zmiany jego danych i ostatniej aktywności,',
      'dwuliterowy kod kraju, z którego nastąpiło ostatnie połączenie z Kontem,',
      'dla każdego zalogowanego Urządzenia: skrót klucza logowania oraz daty zalogowania i ostatniego użycia,',
      'data i powód zablokowania Konta, jeżeli zostało zablokowane.',
    ] },
    { text: 'Po zalogowaniu na serwer trafiają również, wraz z datami zmian:', list: [
      'ustawienia, w tym dane firmy, jeżeli Użytkownik je wpisał,',
      'własne formaty i arkusze,',
      'historia obliczeń.',
    ] },
    'Bieżące obliczenie, które nie zostało zapisane w historii, nie jest wysyłane na serwer.',
    `Po usunięciu formatu, arkusza lub obliczenia serwer przechowuje jego identyfikator i datę usunięcia, aby pozycja zniknęła także z pozostałych Urządzeń. Informacja ta jest usuwana przy pierwszej Synchronizacji po upływie ${TOMBSTONE_DAYS} dni.`,
    'Podanie danych jest dobrowolne, ale adres e-mail i hasło są niezbędne do założenia Konta.',
    'Na Urządzeniu, na którym Użytkownik jest zalogowany, przeglądarka przechowuje klucz logowania oraz adres e-mail i nazwę Konta. Wylogowanie usuwa klucz i nazwę.',
    `Po wylogowaniu na Urządzeniu pozostają identyfikator i adres e-mail Konta, do którego należą zapisane tam dane. Dzięki temu dane jednej osoby nie trafią na Konto innej. Informacje te można usunąć w sposób opisany w ${no('device')}.`,
  ] },
  { key: 'register', title: 'Rejestracja i ustawienie nowego hasła', items: [
    'Po wpisaniu adresu e-mail przy rejestracji serwer sprawdza, czy istnieje już Konto z tym adresem. Jeżeli Konto nie zostanie założone, adres nie jest zapisywany w bazie danych.',
    `W celu potwierdzenia adresu serwer wysyła na niego czterocyfrowy kod. Adres i kod są przechowywane wyłącznie w pamięci operacyjnej, najwyżej przez ${CODE_MINUTES} minut. Są usuwane wcześniej, jeżeli Użytkownik wpisze poprawny kod albo pięć razy wpisze błędny.`,
    `Informacja o potwierdzeniu adresu jest przechowywana w pamięci operacyjnej najwyżej przez ${TICKET_MINUTES} minut. W tym czasie Użytkownik może dokończyć rejestrację.`,
    `Na prośbę o ustawienie nowego hasła serwer wysyła jednorazowy link i przechowuje skrót zawartego w nim kodu. Skrót jest usuwany po użyciu linku albo po upływie jego ważności, która wynosi ${RESET_LINK_MINUTES} minut.`,
    'Na adres e-mail Konta Administrator wysyła wyłącznie wiadomości dotyczące Konta.',
  ] },
  { key: 'security', title: 'Kraj połączenia i ochrona przed nadużyciami', items: [
    'Przy zakładaniu Konta, logowaniu i Synchronizacji serwer ustala na podstawie adresu IP kraj, z którego łączy się Użytkownik. Zapisuje wyłącznie kod kraju, na przykład PL. Nie zapisuje adresu IP, miasta ani dokładniejszej lokalizacji.',
    'Kraj jest ustalany za pomocą bazy zakresów adresów zapisanej na serwerze (dane DB-IP.com), dlatego adres IP nie jest nikomu przekazywany. Kod kraju jest zastępowany przy kolejnych połączeniach.',
    'Aby chronić Konta przed nieuprawnionym dostępem, serwer liczy próby logowania, rejestracji, wpisania kodu, ustawienia hasła i wysłania zgłoszenia oraz łączną liczbę zapytań. Po zalogowaniu liczy także potwierdzenia hasła i zapisy Synchronizacji.',
    'Liczniki są powiązane z adresem IP, adresem e-mail lub Kontem, ale serwer przechowuje te informacje wyłącznie w postaci skrótu kryptograficznego i w pamięci operacyjnej. Liczniki są usuwane najpóźniej po 24 godzinach.',
  ] },
  ),
  { key: 'mail', title: 'Korespondencja i zgłoszenia', items: [
    'Jeżeli Użytkownik lub inna osoba napisze do Administratora, przetwarzane są: adres e-mail, imię i nazwisko lub nazwa, o ile zostały podane, oraz treść wiadomości.',
    ...withAccounts('W przypadku formularza „Kontakt i zgłoszenia” na serwerze są zapisywane: rodzaj i treść zgłoszenia, adres e-mail do odpowiedzi, jeżeli został podany, adres strony Serwisu, z której wysłano zgłoszenie, oraz data. Zgłoszenie wysłane po zalogowaniu jest powiązane z Kontem. Adres IP nie jest zapisywany.'),
    'Podanie danych jest dobrowolne, ale bez adresu e-mail Administrator nie może udzielić odpowiedzi.',
    ...withAccounts('Po usunięciu Konta zgłoszenie przestaje być z nim powiązane.'),
    'Zgłoszenia w publicznym formularzu w serwisie GitHub są widoczne dla wszystkich i podlegają zasadom tego serwisu. Nie należy podawać w nich danych osobowych.',
  ] },
  { key: 'printers', title: 'Dane w Bazie drukarni', items: [
    'Baza drukarni zawiera nazwy firm, miejscowości, województwa, adresy, służbowe numery telefonów, adresy e-mail i adresy stron internetowych, a także rodzaje druku i krótkie opisy oferty. Jeżeli drukarnię prowadzi osoba fizyczna, część tych informacji może stanowić jej dane osobowe.',
    'Dane pochodzą z publicznie dostępnych stron internetowych drukarni. Obejmują wyłącznie informacje, które firmy same opublikowały dla klientów.',
    'Indywidualne zawiadomienie każdej firmy wymagałoby niewspółmiernie dużego wysiłku, dlatego informacje wymagane przez art. 14 RODO są podane w tym dokumencie (art. 14 ust. 5 lit. b RODO).',
    `Bazę drukarni widzą ${pick('zalogowani ', '')}Użytkownicy. Jej dane są częścią plików Serwisu przechowywanych na serwerze.`,
    `Drukarnia może w każdej chwili zażądać informacji o treści wpisu, jego poprawienia lub usunięcia albo wnieść sprzeciw wobec przetwarzania danych. Wystarczy wiadomość na adres e-mail Administratora${pick('; Konto nie jest do tego potrzebne', '')}. Administrator poprawia lub usuwa wpis bez zbędnej zwłoki, najpóźniej w ciągu miesiąca.`,
  ] },
  { key: 'purposes', title: 'Cele, podstawy prawne i okres przetwarzania', table: {
    head: ['Cel', 'Podstawa prawna', 'Okres'],
    rows: [
      ...withAccounts<string[]>(
      ['Prowadzenie Konta, udostępnianie funkcji dostępnych po zalogowaniu i Synchronizacja', 'art. 6 ust. 1 lit. b RODO (wykonanie umowy)', `do usunięcia Konta; logowanie na Urządzeniu wygasa po ${SESSION_DAYS} dniach nieużywania`],
      ['Ochrona Kont przed nieuprawnionym dostępem i nadużyciami', 'art. 6 ust. 1 lit. f RODO (prawnie uzasadniony interes: bezpieczeństwo Serwisu)', 'liczniki prób: do 24 godzin; informacja o blokadzie: do odblokowania lub usunięcia Konta'],
      ['Ustalenie, z jakich krajów korzystają Użytkownicy, i wykrywanie nietypowej aktywności', 'art. 6 ust. 1 lit. f RODO (prawnie uzasadniony interes: rozwój i bezpieczeństwo Serwisu)', 'do usunięcia Konta; przechowywany jest tylko ostatni kod kraju'],
      ),
      ['Odpowiadanie na wiadomości i zgłoszenia, w tym rozpatrywanie reklamacji', 'art. 6 ust. 1 lit. b i f RODO (wykonanie umowy oraz prawnie uzasadniony interes: prowadzenie korespondencji)', `${pick(`zgłoszenia z formularza: ${REPORT_DAYS} dni od zamknięcia; `, '')}e-maile: do załatwienia sprawy, a potem nie dłużej niż do przedawnienia roszczeń`],
      ['Prowadzenie Bazy drukarni', 'art. 6 ust. 1 lit. f RODO (prawnie uzasadniony interes: ułatwienie kontaktu z drukarniami)', 'do uwzględnienia sprzeciwu lub prośby o usunięcie albo do chwili, gdy dane okażą się nieaktualne'],
      ['Usuwanie usterek i zapewnienie działania serwera', 'art. 6 ust. 1 lit. f RODO (prawnie uzasadniony interes: bezpieczne działanie Serwisu)', 'do nadpisania najstarszych wpisów dziennika błędów'],
    ] } },
  { key: 'recipients', title: 'Odbiorcy danych i miejsce ich przechowywania', items: [
    `${pick('Strona i dane Kont znajdują się', 'Strona znajduje się')} na serwerze wynajmowanym od firmy ${SITE.accountsHost}, która przetwarza dane wyłącznie na zlecenie Administratora.`,
    SITE.serverLocation,
    `Poczta Serwisu działa w usłudze Gmail firmy Google. ${pick('Trafiają do niej korespondencja oraz wiadomości wysyłane do Użytkowników, w tym kody i linki do ustawienia hasła.', 'Trafia do niej korespondencja.')} Serwery Google mogą znajdować się poza Europejskim Obszarem Gospodarczym. Google deklaruje, że przekazuje dane do USA na podstawie programu EU-U.S. Data Privacy Framework oraz standardowych klauzul umownych.`,
    ...withAccounts(
    'Administrator nie udostępnia danych Kont innym podmiotom, chyba że wymagają tego przepisy prawa.',
    'Administrator ma dostęp do panelu, w którym widzi listę Kont: adres e-mail, nazwę, kraj, daty utworzenia i ostatniej aktywności, liczbę zalogowanych Urządzeń, rozmiar danych oraz informację o blokadzie. Widzi także zgłoszenia z formularza. Panel nie pokazuje haseł ani treści zapisanych danych.',
    'Na prośbę Użytkownika lub w przypadkach opisanych w Regulaminie Administrator może w panelu wylogować Konto, przygotować link do ustawienia hasła, poprawić nazwę lub adres e-mail, zablokować lub odblokować Konto albo je usunąć.',
    ),
  ] },
  { key: 'safety', title: pick('Bezpieczeństwo i kopie zapasowe', 'Bezpieczeństwo'), items: [
    'Połączenie z Serwisem jest szyfrowane (HTTPS).',
    ...withAccounts(
    'Usunięcie Konta powoduje natychmiastowe usunięcie Konta i zapisanych na nim danych z bazy na serwerze.',
    'Kopia zapasowa bazy danych jest wykonywana codziennie i przechowywana na serwerze do 30 dni. Dane usuniętego Konta znikają z kopii najpóźniej po tym czasie. Jeżeli wykonywanie nowych kopii chwilowo się nie udaje, trzy najnowsze kopie są przechowywane dłużej, aby można było odtworzyć dane po awarii.',
    // Tylko gdy kopia poza serwerem naprawdę działa (SITE.offsiteBackup).
    ...(SITE.offsiteBackup ? [`Zaszyfrowana kopia zapasowa trafia także codziennie do magazynu danych w firmie ${SITE.offsiteBackup} i jest tam przechowywana na tych samych zasadach. Dostawca magazynu nie ma dostępu do jej treści.`] : []),
    ),
  ] },
  { key: 'logs', title: 'Dzienniki serwera', items: [
    'Otwarcie strony wymaga przekazania serwerowi adresu IP Urządzenia. Serwer nie prowadzi dziennika odwiedzin: nie zapisuje adresów IP, otwieranych stron ani informacji o przeglądarce.',
    'W razie błędu do dziennika błędów mogą trafić dane żądania, przy którym wystąpił, na przykład adres IP i adres strony. Dziennik ma ograniczony rozmiar, a najstarsze wpisy są w nim zastępowane nowymi.',
    ...withAccounts('Dziennik serwera Kont zawiera najwyżej datę, rodzaj i wynik żądania oraz opis błędu. Nie zawiera adresów IP ani adresów e-mail.'),
    'Dzienniki nie są łączone z innymi danymi ani używane do analityki lub marketingu.',
  ] },
  { key: 'share', title: 'Udostępnianie i linki', items: [
    'Kopiowanie, drukowanie, zapisywanie w formacie PDF i eksport do pliku CSV odbywają się na Urządzeniu.',
    'Funkcje „Udostępnij” i „Wyślij e-mailem” otwierają odpowiedni program na Urządzeniu. Dalsze przekazanie treści odbywa się na zasadach tego programu.',
    `Link do obliczenia lub Specyfikacji zawiera wprowadzone parametry, na przykład wymiary, nakład i cenę arkusza papieru. Po otwarciu linku parametry te trafiają na serwer jako część adresu strony. Serwer zapisuje je tylko wtedy, gdy wystąpi błąd, o którym mowa w ${no('logs')}.`,
    'Odnośniki w Bazie drukarni prowadzą do zewnętrznych stron i programów, które mają własne zasady ochrony prywatności.',
  ] },
  { key: 'rights', title: 'Prawa osób, których dane dotyczą', items: [
    { text: 'Każdej osobie, której dane są przetwarzane, przysługuje na zasadach określonych w art. 15–18, 20 i 21 RODO prawo do:', list: [
      'dostępu do danych i otrzymania ich kopii,',
      'sprostowania danych,',
      'usunięcia danych,',
      'ograniczenia przetwarzania,',
      'przenoszenia danych,',
      'sprzeciwu wobec przetwarzania opartego na prawnie uzasadnionym interesie.',
    ] },
    `Aby skorzystać z tych praw, wystarczy napisać na adres ${SITE.contactEmail}. Administrator odpowiada bez zbędnej zwłoki, najpóźniej w ciągu miesiąca.`,
    ...withAccounts('Użytkownik może samodzielnie zmienić nazwę i hasło oraz usunąć Konto na stronie „Profil”. Adres e-mail może na jego prośbę poprawić Administrator.'),
    'Każda osoba, której dane są przetwarzane, może wnieść skargę do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stanisława Moniuszki 1A, 00-014 Warszawa, uodo.gov.pl).',
  ] },
  { key: 'changes', title: 'Zmiany Polityki prywatności', items: [
    'Administrator aktualizuje Politykę prywatności, gdy zmieniają się przepisy lub sposób działania Serwisu. Nowa wersja jest publikowana w Serwisie wraz z datą, od której obowiązuje.',
    `Polityka prywatności obowiązuje od dnia ${SITE.legalDate}`,
  ] },
  ]);
}

/** Polityka cookies: opisuje faktyczny zapis w przeglądarce (sprawdzony testem na działającej stronie). */
export function cookiesSections(): LegalSection[] {
  return numbered(() => [
  { key: 'what', title: 'Postanowienia ogólne', items: [
    `Polityka cookies opisuje, jakie informacje serwis ${SITE.name} (${SITE.url}) zapisuje w przeglądarce Użytkownika, w jakim celu i na jak długo.`,
    'Pliki cookies to niewielkie informacje, które strona internetowa zapisuje w przeglądarce. Podobnie działają pamięć lokalna (localStorage), pamięć sesji (sessionStorage) i pamięć podręczna plików (Cache Storage).',
    'Art. 399 ustawy z dnia 12 lipca 2024 r. – Prawo komunikacji elektronicznej dotyczy wszystkich tych sposobów zapisu, dlatego Polityka cookies obejmuje każdy z nich.',
    `Serwis prowadzi ${SITE.owner}. Pytania dotyczące Polityki cookies można kierować na adres e-mail: ${SITE.contactEmail}.`,
    'Określenia pisane wielką literą mają znaczenie nadane im w Regulaminie.',
  ] },
  { key: 'cookies', title: 'Pliki cookies', items: [
    `Serwis nie zapisuje ani nie odczytuje plików cookies: własnych ani pochodzących od innych podmiotów.${pick(' Dotyczy to także logowania na Konto.', '')}`,
    'Serwis nie korzysta z narzędzi analitycznych, reklam, wtyczek społecznościowych ani innych rozwiązań służących do śledzenia.',
    'Serwis nie łączy się z serwerami innych firm, dlatego żaden zewnętrzny podmiot nie zapisuje za jego pośrednictwem plików cookies.',
  ] },
  { key: 'storage', title: 'Informacje zapisywane w przeglądarce', lead: 'Serwis korzysta z następujących zapisów:', table: {
    head: ['Zapis', 'Zawartość', 'Cel', 'Okres'],
    rows: [
      ['printcalc-v3\n(localStorage)', 'ustawienia, w tym dane firmy, jeżeli Użytkownik je wpisze; dane bieżącego obliczenia; własne formaty i arkusze; historia obliczeń wraz z nazwami', 'zapamiętanie ustawień i pracy Użytkownika', 'do usunięcia danych przez Użytkownika'],
      ...withAccounts<string[]>(
      ['printcalc-auth\n(localStorage)', 'daty zmian ustawień, formatów, arkuszy i historii oraz lista pozycji usuniętych na Urządzeniu; identyfikator i adres e-mail Konta, do którego należą dane', 'prawidłowa Synchronizacja i ochrona przed przeniesieniem danych na Konto innej osoby', 'do usunięcia danych przez Użytkownika, także po wylogowaniu'],
      ['printcalc-auth\n(localStorage), tylko po zalogowaniu', 'klucz logowania; adres e-mail, nazwa i data założenia Konta; numer wersji danych i data ostatniej Synchronizacji', 'utrzymanie zalogowania i Synchronizacja', 'do wylogowania'],
      ),
      ['printcalc-stale-reload\n(sessionStorage)', 'godzina ostatniego automatycznego odświeżenia strony; bez danych Użytkownika', 'jednorazowe odświeżenie strony po aktualizacji Serwisu', 'do zamknięcia karty przeglądarki'],
      ['printcalc-offline-v1\n(Cache Storage) oraz service worker app-sw.js', 'kopia plików Serwisu: stron, skryptów, czcionek i ikon; bez danych Użytkownika i parametrów otwieranych linków', 'działanie bez internetu i szybsze otwieranie Serwisu', 'do usunięcia danych witryny lub zastąpienia plików nowszą wersją'],
    ] } },
  { key: 'use', title: 'Wykorzystanie zapisanych informacji', items: [
    'Zapisane informacje nie służą do śledzenia ani profilowania Użytkownika.',
    pick('Dopóki Użytkownik nie zaloguje się na Konto, zapisane informacje nie są wysyłane z Urządzenia.', 'Zapisane informacje nie są wysyłane z Urządzenia.'),
    ...withAccounts('Po zalogowaniu ustawienia, własne formaty i arkusze oraz historia obliczeń są przesyłane na serwer, aby były dostępne na pozostałych Urządzeniach Użytkownika. Szczegóły opisuje Polityka prywatności.'),
  ] },
  { key: 'consent', title: 'Podstawa prawna zapisu', items: [
    `Wszystkie zapisy są konieczne do świadczenia usługi, z której korzysta Użytkownik: ${pick('zapamiętania ustawień i historii, działania bez internetu oraz, po zalogowaniu, utrzymania zalogowania i Synchronizacji', 'zapamiętania ustawień i historii oraz działania bez internetu')}.`,
    'Zgodnie z art. 399 ust. 3 pkt 2 ustawy – Prawo komunikacji elektronicznej takie zapisy nie wymagają zgody. Z tego powodu Serwis nie wyświetla prośby o zgodę na pliki cookies.',
  ] },
  { key: 'remove', title: 'Usuwanie i blokowanie zapisu', items: [
    `W Serwisie dane można usunąć, wybierając Ustawienia › Usuń dane z tego urządzenia. Opcja ta usuwa ustawienia, własne formaty i arkusze${pick(', historię oraz informację o Koncie. Jeżeli Użytkownik jest zalogowany, Serwis najpierw go wylogowuje. Dane zapisane na Koncie pozostają bez zmian.', ' oraz historię.')}`,
    'W ustawieniach przeglądarki można usunąć wszystkie dane witryny, w tym kopię plików służącą do pracy bez internetu.',
    'Użytkownik może także zablokować zapisywanie danych w przeglądarce lub korzystać z trybu prywatnego. Serwis będzie wtedy działał, ale nie zapamięta ustawień ani historii i może nie działać bez internetu.',
  ] },
  { key: 'external', title: 'Strony zewnętrzne', items: [
    'Odnośniki w Bazie drukarni prowadzą do stron internetowych drukarni. Strony te mogą używać własnych plików cookies na zasadach określonych przez ich właścicieli.',
  ] },
  { key: 'changes', title: 'Zmiany Polityki cookies', items: [
    'Jeżeli Serwis zacznie używać plików cookies lub narzędzi wymagających zgody, Polityka cookies zostanie zaktualizowana. Zgoda będzie wówczas pobierana przed zapisaniem informacji.',
    `Polityka cookies obowiązuje od dnia ${SITE.legalDate}`,
  ] },
  ]);
}
