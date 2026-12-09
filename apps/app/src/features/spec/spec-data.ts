/**
 * Reguły generatora specyfikacji pliku do druku. Wartości to typowe wymagania polskich drukarni;
 * zawsze warto je potwierdzić z wybraną drukarnią (profil ICC, limit farby, spady).
 */
import type { ProductCategory } from '@/lib/product-formats';

export type PrintMethod = 'offset' | 'digital' | 'large';
export type PaperKind = 'coated' | 'uncoated';

export type ColorKind = 'cmyk' | 'bw' | 'pantone';
export type Sides = 1 | 2;

export const METHODS: { value: PrintMethod; label: string; hint: string }[] = [
  { value: 'digital', label: 'Cyfra', hint: 'małe nakłady' },
  { value: 'offset', label: 'Offset', hint: 'duże nakłady' },
  { value: 'large', label: 'Wielki format', hint: 'banery, roll-upy' },
];
export const PAPERS: { value: PaperKind; label: string; hint: string }[] = [
  { value: 'coated', label: 'Kreda', hint: 'papier powlekany (błysk lub mat) – żywe kolory' },
  { value: 'uncoated', label: 'Offsetowy', hint: 'papier niepowlekany – do pisania, kolory spokojniejsze' },
];
export const COLORS: { value: ColorKind; label: string }[] = [
  { value: 'cmyk', label: 'Kolor' },
  { value: 'bw', label: 'Czarno-biały' },
  { value: 'pantone', label: '+ Pantone' },
];
export const SIDES: { value: '1' | '2'; label: string }[] = [
  { value: '1', label: 'Jednostronnie' },
  { value: '2', label: 'Dwustronnie' },
];

/** Oznaczenie kolorystyki jak w drukarni: 4+0, 4+4, 1+1… */
export function colorCode(colors: ColorKind, sides: Sides): string {
  const n = colors === 'bw' ? 1 : colors === 'pantone' ? 5 : 4;
  return `${n}+${sides === 2 ? n : 0}`;
}

export interface CategorySpec {
  bleed: number;
  safe: number;
  method: PrintMethod;
  /** Uwagi specyficzne dla produktu. */
  notes: string[];
}

/** Produkt spoza listy – wartości ogólne. */
export const CUSTOM_SPEC: CategorySpec = { bleed: 3, safe: 3, method: 'digital', notes: ['Produkt nietypowy: potwierdź z drukarnią spad, margines i ewentualny wykrojnik.'] };

export const CATEGORY_SPEC: Record<ProductCategory, CategorySpec> = {
  leaflets: { bleed: 3, safe: 3, method: 'offset', notes: [] },
  cards: { bleed: 2, safe: 3, method: 'digital', notes: ['Na małym formacie trzymaj tekst co najmniej 3 mm od linii cięcia – wizytówki tnie się w stosie, możliwe przesunięcie ±1 mm.'] },
  postcards: { bleed: 3, safe: 4, method: 'digital', notes: ['Strona adresowa: zostaw białe pole na adres i znaczek (prawa połowa).'] },
  invitations: { bleed: 3, safe: 4, method: 'digital', notes: ['Przy uszlachetnieniach (złocenie, lakier wybiórczy) przygotuj osobną warstwę/kolor dodatkowy.'] },
  posters: { bleed: 3, safe: 5, method: 'offset', notes: ['Na dużym formacie zdjęcia mogą mieć 150–200 dpi w skali 1:1, jeśli plakat ogląda się z odległości.'] },
  folded: { bleed: 3, safe: 4, method: 'offset', notes: ['Przygotuj plik w formacie ROZŁOŻONYM, strona zewnętrzna i wewnętrzna osobno.', 'Przy składzie zakładkowym (do środka) skrzydło wewnętrzne zrób węższe o 1–2 mm.'] },
  books: { bleed: 3, safe: 5, method: 'offset', notes: ['Margines od strony grzbietu min. 10–15 mm (oprawa klejona zjada część strony).', 'Okładkę przygotuj jako rozkładówkę: tył + grzbiet + przód; grubość grzbietu ustal z drukarnią.'] },
  calendars: { bleed: 3, safe: 5, method: 'offset', notes: ['Zostaw ok. 10 mm wolnego miejsca u góry na spiralę lub listwę i otwór do zawieszenia.'] },
  notepads: { bleed: 3, safe: 5, method: 'digital', notes: ['Przy klejeniu bloczka u góry zostaw 8–10 mm bez ważnych treści.'] },
  envelopes: { bleed: 0, safe: 10, method: 'digital', notes: ['Na gotowych kopertach zwykle nie ma druku do krawędzi – zachowaj ok. 10 mm marginesu.', 'Nie drukuj w obszarze okienka i klapy bez uzgodnienia z drukarnią.'] },
  labels: { bleed: 2, safe: 2, method: 'digital', notes: ['Linię wykrojnika (Ø lub kształt) przygotuj jako kolor dodatkowy, np. „CutContour”, w trybie nadruku (overprint).'] },
  bookmarks: { bleed: 2, safe: 3, method: 'digital', notes: ['Jeśli zakładka ma otwór na tasiemkę, zostaw wokół niego min. 5 mm wolnego pola.'] },
  tickets: { bleed: 3, safe: 4, method: 'digital', notes: ['Perforację i numerację uzgodnij z drukarnią; trzymaj tekst min. 5 mm od linii perforacji.'] },
  folders: { bleed: 5, safe: 5, method: 'offset', notes: ['Teczkę przygotuj na wykrojniku od drukarni (format rozłożony ze skrzydłami).', 'Linie wykrojnika i bigów jako osobna warstwa/kolor dodatkowy.'] },
  menus: { bleed: 3, safe: 5, method: 'digital', notes: ['Przy foliowaniu/laminowaniu ciemne aple mogą lekko pociemnieć – unikaj bardzo drobnego jasnego tekstu na ciemnym tle.'] },
  banners: { bleed: 0, safe: 30, method: 'large', notes: ['Na oczkowanie/zgrzew zostaw 30–50 mm od krawędzi bez ważnych treści.', 'Roll-up: dolne ok. 100–200 mm chowa się w kasecie, górne ok. 30 mm w listwie.', 'Plik można przygotować w skali 1:10 z rozdzielczością ×10 (np. 1000 dpi) – zapytaj drukarnię.'] },
  packaging: { bleed: 3, safe: 3, method: 'offset', notes: ['Projekt opakowania zawsze na wykrojniku od drukarni (format rozłożony).', 'Linie cięcia i bigów jako kolor dodatkowy w trybie nadruku, w osobnej warstwie.'] },
};

export interface ColorRules {
  colorMode: string;
  profile: string;
  tac: string;
  dpi: number;
  dpiText: string;
  blackText: string;
  richBlack: string;
  pdf: string;
}

export function colorRules(method: PrintMethod, paper: PaperKind, colors: ColorKind = 'cmyk'): ColorRules {
  const base = baseRules(method, paper);
  if (colors === 'bw') return { ...base, colorMode: 'skala szarości lub sam kolor czarny (K)', tac: 'max 100 % K (bez CMY)', richBlack: 'aple: 100 % K' };
  if (colors === 'pantone') return { ...base, colorMode: 'CMYK + kolory Pantone jako kolory dodatkowe (spot) o nazwach z wzornika' };
  return base;
}

function baseRules(method: PrintMethod, paper: PaperKind): ColorRules {
  if (method === 'large') {
    return {
      colorMode: 'CMYK (część drukarni przyjmie RGB – zapytaj)',
      profile: 'wg drukarni (np. ISO Coated v2 / FOGRA39)',
      tac: 'do ok. 300 %',
      dpi: 150,
      dpiText: '100–150 dpi w skali 1:1 (z daleka wystarczy 72–100)',
      blackText: 'tekst: 100 % K',
      richBlack: 'aple: C40 M30 Y30 K100',
      pdf: 'PDF/X-4 lub PDF/X-1a, ewentualnie TIFF bez warstw',
    };
  }
  const coated = paper === 'coated';
  return {
    colorMode: 'CMYK – bez RGB i kolorów dodatkowych',
    profile: coated ? 'ISO Coated v2 300% (FOGRA39) lub PSO Coated v3 (FOGRA51)' : 'PSO Uncoated ISO12647 (FOGRA47) lub PSO Uncoated v3 (FOGRA52)',
    tac: coated ? 'max 300 %' : 'max 260–280 %',
    dpi: 300,
    dpiText: 'zdjęcia 300 dpi w skali 1:1 (min. 250), grafika kreskowa 1200 dpi',
    blackText: 'tekst: 100 % K z nadrukiem (overprint)',
    richBlack: coated ? 'aple: C50 M40 Y40 K100' : 'aple: C40 M30 Y30 K100',
    pdf: method === 'offset' ? 'PDF/X-1a:2001 lub PDF/X-4' : 'PDF/X-4 lub PDF/X-1a (wysoka jakość)',
  };
}
