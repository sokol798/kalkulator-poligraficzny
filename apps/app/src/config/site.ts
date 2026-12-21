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
  /**
   * Gdzie stoi serwer (zdanie w polityce prywatności: „serwer znajduje się …”). Po przeprowadzce do UE zmień na
   * np. 'w Unii Europejskiej (Polska)'.
   */
  serverLocation:
    'w Wielkiej Brytanii (Londyn); Wielka Brytania jest objęta decyzją Komisji Europejskiej stwierdzającą odpowiedni stopień ochrony danych osobowych (art. 45 RODO), więc przekazanie danych nie wymaga dodatkowych zabezpieczeń',
  /**
   * Gdzie leży zaszyfrowana kopia zapasowa poza serwerem (drukstudio kopia-zdalna; zdanie w polityce prywatności:
   * „do magazynu danych w firmie …”). Pusty = zdania nie ma. Przy zmianie dostawcy lub regionu zmień też legalDate.
   */
  offsiteBackup: 'OVHcloud w Unii Europejskiej (Polska)' as string,
  /** Data wejścia w życie dokumentów. Zmień ją także przy włączaniu kont – treść dokumentów jest wtedy inna. */
  legalDate: '21 grudnia 2026 r.',
  version: '1.40.0',
} as const;

/**
 * Adres serwera kont (bez ukośnika na końcu). Ustawiany przy budowaniu strony zmienną EXPO_PUBLIC_API_URL
 * (.github/workflows/publish.yml). Pusty = konta wyłączone – aplikacja działa wyłącznie na urządzeniu.
 */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');
export const ACCOUNTS_ENABLED = API_URL !== '';

export function contactLine(): string {
  return SITE.contactEmail ? `e-mail: ${SITE.contactEmail}` : `formularz zgłoszeń: ${SITE.issuesUrl}`;
}
