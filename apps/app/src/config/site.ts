/**
 * Dane serwisu i właściciela używane w stopce, regulaminie i polityce prywatności.
 * Adres kontaktowy jest wymagany przez art. 5 ustawy o świadczeniu usług drogą elektroniczną.
 */
export const SITE = {
  name: 'DrukStudio',
  /** Krótki opis (bio) pod nazwą. */
  tagline: 'Poligrafia w jednym miejscu.',
  url: 'https://sokol798.github.io/kalkulator-poligraficzny/',
  owner: 'Jerzy Owczak',
  /** Adres e-mail do kontaktu i reklamacji. Pusty = w dokumentach pokazuje się formularz zgłoszeń na GitHubie. */
  contactEmail: 'kontakt.drukstudio@gmail.com',
  /** Publiczny kanał zgłoszeń (zawsze dostępny). */
  issuesUrl: 'https://github.com/sokol798/kalkulator-poligraficzny/issues',
  /** Firma, w której wynajmowany jest serwer kont (wymieniana w polityce prywatności, gdy konta są włączone). */
  accountsHost: 'OVHcloud',
  /** Data wejścia w życie dokumentów. Zmień ją także przy włączaniu kont – treść dokumentów jest wtedy inna. */
  legalDate: '10 grudnia 2026 r.',
  version: '1.26.0',
} as const;

/**
 * Adres serwera kont (bez ukośnika na końcu). Ustawiany przy budowaniu strony zmienną EXPO_PUBLIC_API_URL
 * (.github/workflows/pages.yml). Pusty = konta wyłączone – aplikacja działa wyłącznie na urządzeniu.
 */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');
export const ACCOUNTS_ENABLED = API_URL !== '';

export function contactLine(): string {
  return SITE.contactEmail ? `e-mail: ${SITE.contactEmail}` : `formularz zgłoszeń: ${SITE.issuesUrl}`;
}
