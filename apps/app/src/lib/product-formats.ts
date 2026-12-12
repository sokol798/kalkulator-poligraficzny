/**
 * Baza formatów produktów (netto, mm, szerokość × wysokość) podzielona na foldery-kategorie.
 * Ten sam wymiar może występować w kilku folderach (np. A5 w ulotkach i zaproszeniach) – każdy wpis ma własne id.
 * Produkty składane: width/height = format ROZŁOŻONY (to on jest drukowany), `folded` = format po złożeniu.
 * Naklejki okrągłe: width = height = średnica, `round: true` (do impozycji liczone jako kwadrat opisany na kole).
 */

export type ProductCategory =
  | 'iso'
  | 'leaflets'
  | 'cards'
  | 'postcards'
  | 'invitations'
  | 'posters'
  | 'folded'
  | 'books'
  | 'calendars'
  | 'notepads'
  | 'envelopes'
  | 'labels'
  | 'bookmarks'
  | 'tickets'
  | 'folders'
  | 'stationery'
  | 'menus'
  | 'banners'
  | 'packaging';

export interface CategoryDef {
  key: ProductCategory;
  label: string;
  /** Krótki opis pod nazwą folderu / informacja w folderze. */
  hint?: string;
  /** Domyślny spad dla formatów z tej kategorii (mm), gdy różny od ustawień. */
  bleed?: number;
}

/** Kolejność folderów jak w proponowanym menu produktów. */
export const PRODUCT_CATEGORIES: CategoryDef[] = [
  {
    key: 'iso',
    label: 'Formaty A, B, C',
    hint: 'A – standardowe formaty papieru (ulotki, plakaty, dokumenty), także duże 2A0 i 4A0. B – formaty pośrednie, często w druku i plakatach. C – formaty kopert: C4 mieści A4 bez składania, C5 – A4 złożone na pół (albo arkusz A5), C6 – A4 złożone na cztery. Najważniejsze: A4 210 × 297, B4 250 × 353, C4 229 × 324 mm.',
  },
  { key: 'leaflets', label: 'Ulotki', hint: 'Ulotka DL ma 99 × 210 mm – nie myl jej z kopertą DL (110 × 220 mm).' },
  { key: 'cards', label: 'Wizytówki', bleed: 2 },
  { key: 'posters', label: 'Plakaty' },
  { key: 'books', label: 'Katalogi i książki' },
  { key: 'envelopes', label: 'Koperty', hint: 'C4 mieści A4 bez składania, C5 – A4 złożone na pół, C6 – A4 złożone na cztery. Koperta DL ma 110 × 220 mm, a wkładka lub ulotka DL – 99 × 210 mm.' },
  { key: 'tickets', label: 'Bilety i vouchery' },
  { key: 'labels', label: 'Etykiety i naklejki', bleed: 2, hint: 'Naklejki okrągłe liczone są jako kwadrat o boku równym średnicy.' },
  { key: 'calendars', label: 'Kalendarze' },
  { key: 'notepads', label: 'Notesy i bloczki' },
  { key: 'folded', label: 'Foldery', hint: 'Do układu na arkuszu liczony jest format rozłożony; w opisie podano format po złożeniu.' },
  { key: 'invitations', label: 'Zaproszenia' },
  { key: 'banners', label: 'Banery i roll-upy', hint: 'Druk wielkoformatowy: wybierz własny arkusz o szerokości roli, np. 1600 × 5000 mm.' },
  { key: 'packaging', label: 'Opakowania', hint: 'Wymiar opakowania zależy od wykrojnika. Wpisz format rozłożonego wykroju jako własny wymiar.' },
  { key: 'menus', label: 'Menu i cenniki' },
  { key: 'bookmarks', label: 'Zakładki', bleed: 2 },
  { key: 'stationery', label: 'Druki firmowe i dyplomy' },
  { key: 'folders', label: 'Teczki ofertowe', hint: 'Wymiary zależą od wykrojnika i sposobu wykonania skrzydeł – przy druku liczy się rozłożony wykrój.' },
  { key: 'postcards', label: 'Pocztówki i karty' },
];

export interface ProductFormat {
  id: string;
  name: string;
  width: number;
  height: number;
  category: ProductCategory;
  bleed: number | null;
  /** Format po złożeniu (dla folderów). */
  folded?: { width: number; height: number };
  /** Naklejka okrągła – width = height = średnica. */
  round?: boolean;
  note?: string;
}

type Row = [name: string, w: number, h: number, id?: string, extra?: Partial<ProductFormat>];

const DATA: Record<ProductCategory, Row[]> = {
  // Pełne serie ISO 216 (A, B) i ISO 269 (C – koperty).
  iso: [
    ['4A0', 1682, 2378], ['2A0', 1189, 1682],
    ['A0', 841, 1189], ['A1', 594, 841], ['A2', 420, 594], ['A3', 297, 420], ['A4', 210, 297], ['A5', 148, 210], ['A6', 105, 148], ['A7', 74, 105], ['A8', 52, 74], ['A9', 37, 52], ['A10', 26, 37],
    ['B0', 1000, 1414], ['B1', 707, 1000], ['B2', 500, 707], ['B3', 353, 500], ['B4', 250, 353], ['B5', 176, 250], ['B6', 125, 176], ['B7', 88, 125], ['B8', 62, 88], ['B9', 44, 62], ['B10', 31, 44],
    ['C0', 917, 1297], ['C1', 648, 917], ['C2', 458, 648], ['C3', 324, 458], ['C4', 229, 324], ['C5', 162, 229], ['C6', 114, 162], ['C7', 81, 114], ['C8', 57, 81], ['C9', 40, 57], ['C10', 28, 40],
  ],
  leaflets: [
    ['A7', 74, 105, 'f-a7'], ['A6', 105, 148, 'f-a6'], ['A5', 148, 210, 'f-a5'], ['A4', 210, 297, 'f-a4'], ['A3', 297, 420, 'f-a3'],
    ['DL', 99, 210, 'f-dl'], ['1/3 A4', 99, 210],
    ['Kwadrat XS', 90, 90], ['Kwadrat S', 100, 100, 'f-kw100'], ['Kwadrat M', 120, 120, 'f-kw120'], ['Kwadrat L', 148, 148, 'f-kw148'], ['Kwadrat XL', 200, 200, 'f-kw200'],
    ['Prostokąt 100 × 200', 100, 200], ['Prostokąt 120 × 200', 120, 200], ['Prostokąt 150 × 210', 150, 210],
  ],
  cards: [
    ['Polska', 90, 50, 'f-wiz'], ['Europejska', 85, 55, 'f-wiz85'], ['Amerykańska', 89, 51], ['Mini', 85, 40], ['Wąska', 90, 45],
    ['Pionowa', 50, 90], ['Kwadratowa', 55, 55, 'f-wiz-sq'], ['Kwadratowa L', 65, 65], ['VIP', 90, 55, 'f-wiz9055'],
  ],
  postcards: [
    ['A7', 74, 105], ['A6', 105, 148], ['A5', 148, 210], ['A4', 210, 297],
    ['10 × 15', 100, 150, 'f-poczt'], ['13 × 18', 130, 180], ['15 × 15', 150, 150, 'f-kw150'], ['20 × 10', 200, 100], ['20 × 20', 200, 200],
  ],
  invitations: [
    ['A6', 105, 148], ['A5', 148, 210], ['DL', 99, 210],
    ['Kwadrat 100', 100, 100], ['Kwadrat 148', 148, 148], ['Kwadrat 150', 150, 150], ['Kwadrat 210', 210, 210, 'f-kw210'],
    ['Prostokąt 100 × 200', 100, 200], ['Prostokąt 120 × 180', 120, 180], ['Prostokąt 100 × 210', 100, 210],
  ],
  posters: [
    ['A4', 210, 297], ['A3', 297, 420, 'f-plakat-a3'], ['A2', 420, 594, 'f-a2'], ['A1', 594, 841, 'f-a1'], ['A0', 841, 1189, 'f-a0'],
    ['B3', 353, 500, 'f-b3'], ['B2', 500, 707, 'f-b2'], ['B1', 707, 1000, 'f-b1'], ['B0', 1000, 1414],
    ['30 × 40', 300, 400], ['40 × 50', 400, 500], ['50 × 70', 500, 700, 'f-plakat-b2'], ['60 × 80', 600, 800], ['70 × 100', 700, 1000, 'f-plakat-b1'], ['100 × 140', 1000, 1400],
  ],
  folded: [
    ['A4 · 1 big', 297, 210, 'f-a4x', { folded: { width: 148, height: 210 } }],
    ['A3 · 1 big', 420, 297, 'f-a4x2', { folded: { width: 210, height: 297 } }],
    ['A5 · 1 big', 210, 148, 'f-a5fold', { folded: { width: 105, height: 148 } }],
    ['A4 · 2 bigi', 297, 210, 'f-a4fold', { folded: { width: 99, height: 210 } }],
    ['A3 · 2 bigi', 420, 297, undefined, { folded: { width: 140, height: 297 } }],
    ['200 × 200', 200, 200, undefined, { folded: { width: 100, height: 200 } }],
    ['300 × 300', 300, 300, undefined, { folded: { width: 150, height: 300 } }],
  ],
  books: [
    ['Kieszonkowy', 110, 180], ['Powieściowy', 125, 195], ['Książkowy 130 × 200', 130, 200], ['Książkowy 135 × 205', 135, 205],
    ['A5 wydawniczy', 145, 205], ['A5', 148, 210], ['Książkowy 150 × 210', 150, 210], ['Książkowy 165 × 235', 165, 235],
    ['B5 wydawniczy', 170, 240], ['B5', 176, 250, 'f-b5'], ['A4', 210, 297],
    ['Kwadrat 148', 148, 148], ['Kwadrat 210', 210, 210], ['Kwadrat 240', 240, 240], ['Kwadrat 300', 300, 300], ['Album poziomy', 297, 210],
  ],
  calendars: [
    ['A5', 148, 210], ['A4', 210, 297], ['A3', 297, 420], ['A2', 420, 594],
    ['Kwadrat 210', 210, 210], ['Kwadrat 300', 300, 300], ['Plakatowy 300 × 450', 300, 450], ['Plakatowy 320 × 480', 320, 480],
    ['Jednodzielny', 315, 500], ['Dwudzielny', 310, 620], ['Trójdzielny', 310, 820, 'f-kalendarz'], ['Czterodzielny', 310, 950],
    ['Biurkowy 210 × 100', 210, 100], ['Biurkowy 210 × 150', 210, 150], ['Biurkowy 200 × 100', 200, 100],
  ],
  notepads: [
    ['A4', 210, 297], ['A5', 148, 210], ['A6', 105, 148], ['B5', 176, 250], ['DL', 99, 210],
    ['Kwadrat 148', 148, 148], ['Kwadrat 210', 210, 210], ['1/3 A4', 99, 210],
  ],
  envelopes: [
    ['C4', 229, 324, 'f-c4'], ['C5', 162, 229, 'f-c5'], ['C6', 114, 162, 'f-c6'], ['C7', 81, 114], ['C8', 57, 81], ['C9', 40, 57], ['C10', 28, 40],
    ['DL', 110, 220, 'f-dlk'], ['C6/C5', 114, 229, 'f-c65'], ['B4', 250, 353, 'f-b4'], ['B5', 176, 250], ['B6', 125, 176, 'f-b6'],
  ],
  labels: [
    ...([[20, 10], [30, 20], [40, 20], [40, 30], [50, 20], [50, 30], [50, 50], [60, 40], [70, 50], [80, 50], [80, 80], [100, 50], [100, 70], [100, 100], [100, 150], [102, 152]] as [number, number][]).map(
      ([w, h]): Row => [`${w} × ${h}`, w, h],
    ),
    ['A6', 105, 148], ['A5', 148, 210],
    ...[20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 120, 150].map((d): Row => [`Ø${d}`, d, d, undefined, { round: true }]),
  ],
  bookmarks: [
    ['Mała', 40, 150], ['Standard', 45, 180], ['Standard L', 50, 180], ['Duża', 50, 200, 'f-zakladka'], ['XL', 55, 210], ['XXL', 60, 210],
  ],
  tickets: [
    ['Bilet 50 × 148', 50, 148], ['Bilet 50 × 150', 50, 150], ['Bilet 60 × 150', 60, 150], ['Bilet 70 × 200', 70, 200], ['Bilet 100 × 200', 100, 200],
    ['Voucher 90 × 50', 90, 50], ['Voucher 100 × 200', 100, 200], ['Voucher DL', 99, 210], ['Voucher 100 × 210', 100, 210], ['Voucher 148 × 210', 148, 210], ['Voucher 150 × 70', 150, 70], ['Voucher 210 × 99', 210, 99],
  ],
  stationery: [
    ['Papier firmowy A4', 210, 297, 'f-papier-firmowy'], ['Dyplom A4', 210, 297, 'f-dyplom'], ['Certyfikat A4', 210, 297, 'f-certyfikat'],
  ],
  folders: [
    ['Teczka A4', 220, 307, 'f-teczka'], ['Teczka A5', 155, 220], ['Teczka DL', 110, 220],
  ],
  menus: [
    ['A4', 210, 297], ['A5', 148, 210], ['DL', 99, 210],
    ['Kwadrat 148', 148, 148], ['Kwadrat 210', 210, 210], ['Kwadrat 297', 297, 297, 'f-kw297'],
    ['Prostokąt 100 × 300', 100, 300], ['Prostokąt 150 × 300', 150, 300],
  ],
  banners: [
    ['Roll-up S', 600, 1600], ['Roll-up M', 800, 2000], ['Roll-up standard', 850, 2000], ['Roll-up L', 1000, 2000], ['Roll-up XL', 1200, 2000],
    ['X-banner S', 600, 1600], ['X-banner M', 800, 1800],
    ['Baner 1 × 1 m', 1000, 1000], ['Baner 2 × 1 m', 2000, 1000], ['Baner 2 × 2 m', 2000, 2000], ['Baner 3 × 1 m', 3000, 1000],
    ['Baner 3 × 2 m', 3000, 2000], ['Baner 4 × 2 m', 4000, 2000], ['Baner 5 × 2 m', 5000, 2000], ['Baner 6 × 3 m', 6000, 3000],
  ],
  packaging: [],
};

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ł/g, 'l')
    .replace(/ø/g, 'o')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const PRODUCT_FORMATS: ProductFormat[] = (() => {
  const out: ProductFormat[] = [];
  const used = new Set<string>();
  for (const cat of PRODUCT_CATEGORIES) {
    for (const [name, width, height, id, extra] of DATA[cat.key]) {
      let fid = id ?? `f-${cat.key}-${slug(name)}-${width}x${height}`;
      if (used.has(fid)) fid = `f-${cat.key}-${slug(name)}-${width}x${height}`;
      used.add(fid);
      out.push({ id: fid, name, width, height, category: cat.key, bleed: cat.bleed ?? null, ...extra });
    }
  }
  return out;
})();
