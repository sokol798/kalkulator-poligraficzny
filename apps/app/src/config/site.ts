/**
 * Dane serwisu i właściciela używane w stopce, regulaminie i polityce prywatności.
 * Adres kontaktowy jest wymagany przez art. 5 ustawy o świadczeniu usług drogą elektroniczną.
 */
export const SITE = {
  name: 'DrukStudio',
  /** Krótki opis (bio) pod nazwą. */
  tagline: 'Poligrafia w jednym miejscu.',
  url: 'https://drukstudio.site/',
  owner: 'Piotr Owczak',
  /** Adres e-mail do kontaktu i reklamacji. Pusty = w dokumentach pokazuje się formularz zgłoszeń na GitHubie. */
  contactEmail: 'kontakt.drukstudio@gmail.com',
  /** Publiczny kanał zgłoszeń (zawsze dostępny). */
  issuesUrl: 'https://github.com/sokol798/kalkulator-poligraficzny/issues',
  /** Firma, w której wynajmowany jest hosting strony i serwera kont (wymieniana w polityce prywatności). */
  accountsHost: 'OVHcloud',
  /** Gdzie stoi serwer (cały ustęp Polityki prywatności). Po przeprowadzce do UE np. 'Serwer znajduje się w Polsce.'. */
  serverLocation:
    'Serwer znajduje się w Londynie, w Wielkiej Brytanii. Komisja Europejska stwierdziła, że państwo to zapewnia odpowiedni stopień ochrony danych osobowych (art. 45 RODO), dlatego przekazanie danych nie wymaga dodatkowych zabezpieczeń.',
  /**
   * Gdzie leży zaszyfrowana kopia zapasowa poza serwerem (drukstudio kopia-zdalna). Pusty = Polityka prywatności o niej
   * nie wspomina. Wpisz np. 'OVHcloud w Unii Europejskiej (Polska)' dopiero, gdy „drukstudio stan” pokazuje, że kopia
   * działa, i zmień wtedy też legalDate.
   */
  offsiteBackup: '' as string,
  /** Data wejścia w życie dokumentów. Zmień ją także przy włączaniu kont – treść dokumentów jest wtedy inna. */
  legalDate: '24 grudnia 2026 r.',
  version: '1.41.0',
} as const;

/**
 * Adres serwera kont (bez ukośnika na końcu). Ustawiany przy budowaniu strony zmienną EXPO_PUBLIC_API_URL
 * (.github/workflows/publish.yml). Pusty = konta wyłączone – aplikacja działa wyłącznie na urządzeniu.
 */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');
export const ACCOUNTS_ENABLED = API_URL !== '';
