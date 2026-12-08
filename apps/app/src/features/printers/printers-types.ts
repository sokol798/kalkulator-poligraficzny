/** Rodzaje druku, po których można filtrować bazę drukarni. */
export const PRINT_TYPES = [
  { key: 'offset', label: 'Offset', short: 'offset' },
  { key: 'digital', label: 'Cyfrowy', short: 'cyfrowy' },
  { key: 'large', label: 'Wielki format', short: 'wielki format' },
  { key: 'books', label: 'Książki', short: 'książki' },
  { key: 'packaging', label: 'Opakowania', short: 'opakowania' },
  { key: 'labels', label: 'Etykiety', short: 'etykiety' },
  { key: 'online', label: 'Online', short: 'zamówienia online' },
] as const;
export type PrintType = (typeof PRINT_TYPES)[number]['key'];

export interface Printer {
  name: string;
  city: string;
  /** Województwo małymi literami, np. „mazowieckie”. */
  voivodeship: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string;
  types: PrintType[];
  description: string;
}
