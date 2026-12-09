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
  /** Data wejścia w życie dokumentów. */
  legalDate: '8 grudnia 2026 r.',
  version: '1.16.5',
} as const;

export function contactLine(): string {
  return SITE.contactEmail ? `e-mail: ${SITE.contactEmail}` : `formularz zgłoszeń: ${SITE.issuesUrl}`;
}
