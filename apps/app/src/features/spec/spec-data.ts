/**
 * Reguły generatora specyfikacji pliku do druku. Wartości to typowe wymagania polskich drukarni;
 * zawsze warto je potwierdzić z wybraną drukarnią (profil ICC, limit farby, spady).
 */
import type { ProductCategory } from '@/lib/product-formats';

export type PrintMethod = 'offset' | 'digital' | 'large';
export type PaperKind = 'coated' | 'uncoated';

export const METHODS: { value: PrintMethod; label: string }[] = [
  { value: 'offset', label: 'Offset' },
  { value: 'digital', label: 'Cyfra' },
  { value: 'large', label: 'Wielki format' },
];
export const PAPERS: { value: PaperKind; label: string }[] = [
  { value: 'coated', label: 'Powlekany (kreda)' },
  { value: 'uncoated', label: 'Niepowlekany (offset)' },
];

export interface CategorySpec {
  bleed: number;
  safe: number;
  method: PrintMethod;
  /** Uwagi specyficzne dla produktu. */
  notes: string[];
  /** Dodatkowe punkty checklisty. */
  checks?: string[];
}

export const CATEGORY_SPEC: Record<ProductCategory, CategorySpec> = {
  leaflets: { bleed: 3, safe: 3, method: 'offset', notes: [] },
  cards: { bleed: 2, safe: 3, method: 'digital', notes: ['Na małym formacie trzymaj tekst co najmniej 3 mm od linii cięcia – wizytówki tnie się w stosie, możliwe przesunięcie ±1 mm.'], checks: ['Ramka przy krawędzi? Odsuń ją min. 4 mm od cięcia albo zrezygnuj z niej (przesunięcie przy cięciu będzie widoczne).'] },
  postcards: { bleed: 3, safe: 4, method: 'digital', notes: ['Strona adresowa: zostaw białe pole na adres i znaczek (prawa połowa).'] },
  invitations: { bleed: 3, safe: 4, method: 'digital', notes: ['Przy uszlachetnieniach (złocenie, lakier wybiórczy) przygotuj osobną warstwę/kolor dodatkowy.'] },
  posters: { bleed: 3, safe: 5, method: 'offset', notes: ['Na dużym formacie zdjęcia mogą mieć 150–200 dpi w skali 1:1, jeśli plakat ogląda się z odległości.'] },
  folded: { bleed: 3, safe: 4, method: 'offset', notes: ['Przygotuj plik w formacie ROZŁOŻONYM, strona zewnętrzna i wewnętrzna osobno.', 'Przy składzie zakładkowym (do środka) skrzydło wewnętrzne zrób węższe o 1–2 mm.'], checks: ['Zaznacz linie bigowania/składu poza formatem netto (lub w osobnym pliku) – nie w treści.', 'Tekst min. 4 mm od linii złamania.'] },
  books: { bleed: 3, safe: 5, method: 'offset', notes: ['Margines od strony grzbietu min. 10–15 mm (oprawa klejona zjada część strony).', 'Okładkę przygotuj jako rozkładówkę: tył + grzbiet + przód; grubość grzbietu ustal z drukarnią.'], checks: ['Liczba stron podzielna przez 4 (dla szycia zeszytowego).', 'Środek jako PDF wielostronicowy, strony pojedyncze w kolejności, bez rozkładówek.', 'Grubość grzbietu potwierdzona z drukarnią.'] },
  calendars: { bleed: 3, safe: 5, method: 'offset', notes: ['Zostaw ok. 10 mm wolnego miejsca u góry na spiralę lub listwę i otwór do zawieszenia.'], checks: ['Sprawdź daty, święta i dni tygodnia w kalendarium.'] },
  notepads: { bleed: 3, safe: 5, method: 'digital', notes: ['Przy klejeniu bloczka u góry zostaw 8–10 mm bez ważnych treści.'] },
  envelopes: { bleed: 0, safe: 10, method: 'digital', notes: ['Na gotowych kopertach zwykle nie ma druku do krawędzi – zachowaj ok. 10 mm marginesu.', 'Nie drukuj w obszarze okienka i klapy bez uzgodnienia z drukarnią.'] },
  labels: { bleed: 2, safe: 2, method: 'digital', notes: ['Linię wykrojnika (Ø lub kształt) przygotuj jako kolor dodatkowy, np. „CutContour”, w trybie nadruku (overprint).'], checks: ['Wykrojnik w osobnej warstwie / kolorze dodatkowym, linia 0,25 pt, bez wypełnienia.'] },
  bookmarks: { bleed: 2, safe: 3, method: 'digital', notes: ['Jeśli zakładka ma otwór na tasiemkę, zostaw wokół niego min. 5 mm wolnego pola.'] },
  tickets: { bleed: 3, safe: 4, method: 'digital', notes: ['Perforację i numerację uzgodnij z drukarnią; trzymaj tekst min. 5 mm od linii perforacji.'], checks: ['Pole na numerację zostawione puste (jeśli numerowane).'] },
  folders: { bleed: 5, safe: 5, method: 'offset', notes: ['Teczkę przygotuj na wykrojniku od drukarni (format rozłożony ze skrzydłami).', 'Linie wykrojnika i bigów jako osobna warstwa/kolor dodatkowy.'], checks: ['Projekt nałożony na wykrojnik drukarni, linie cięcia i bigów nieprzesunięte.'] },
  menus: { bleed: 3, safe: 5, method: 'digital', notes: ['Przy foliowaniu/laminowaniu ciemne aple mogą lekko pociemnieć – unikaj bardzo drobnego jasnego tekstu na ciemnym tle.'] },
  banners: { bleed: 0, safe: 30, method: 'large', notes: ['Na oczkowanie/zgrzew zostaw 30–50 mm od krawędzi bez ważnych treści.', 'Roll-up: dolne ok. 100–200 mm chowa się w kasecie, górne ok. 30 mm w listwie.', 'Plik można przygotować w skali 1:10 z rozdzielczością ×10 (np. 1000 dpi) – zapytaj drukarnię.'], checks: ['Uzgodniona obróbka (oczka, zgrzew, tunel) i miejsce na nią w projekcie.'] },
  packaging: { bleed: 3, safe: 3, method: 'offset', notes: ['Projekt opakowania zawsze na wykrojniku od drukarni (format rozłożony).', 'Linie cięcia i bigów jako kolor dodatkowy w trybie nadruku, w osobnej warstwie.'], checks: ['Projekt nałożony na wykrojnik, sprawdzone kierunki ścianek i klapek.'] },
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

export function colorRules(method: PrintMethod, paper: PaperKind): ColorRules {
  if (method === 'large') {
    return {
      colorMode: 'CMYK (część drukarni akceptuje RGB – zapytaj)',
      profile: 'wg drukarni (np. ISO Coated v2 / FOGRA39)',
      tac: 'do ok. 300 %',
      dpi: 150,
      dpiText: '100–150 dpi w skali 1:1 (baner oglądany z daleka: nawet 72–100 dpi)',
      blackText: 'tekst czarny: 100 % K',
      richBlack: 'duże czarne pola: C40 M30 Y30 K100',
      pdf: 'PDF/X-4 lub PDF/X-1a, ewentualnie TIFF bez warstw',
    };
  }
  const coated = paper === 'coated';
  return {
    colorMode: 'CMYK (bez RGB i kolorów dodatkowych, chyba że zamawiasz Pantone)',
    profile: coated ? 'ISO Coated v2 300% (FOGRA39) lub PSO Coated v3 (FOGRA51)' : 'PSO Uncoated ISO12647 (FOGRA47) lub PSO Uncoated v3 (FOGRA52)',
    tac: coated ? 'max 300 %' : 'max 260–280 %',
    dpi: 300,
    dpiText: 'zdjęcia 300 dpi w skali 1:1 (min. 250 dpi), grafika kreskowa 1200 dpi',
    blackText: 'tekst czarny: 100 % K z nadrukiem (overprint), bez składowych CMY',
    richBlack: coated ? 'duże czarne pola: C50 M40 Y40 K100' : 'duże czarne pola: C40 M30 Y30 K100',
    pdf: method === 'offset' ? 'PDF/X-1a:2001 lub PDF/X-4' : 'PDF/X-4 lub PDF/X-1a (wysoka jakość)',
  };
}

/** Wspólne punkty checklisty dla każdego pliku. */
export function baseChecklist(method: PrintMethod, bleed: number, safe: number): string[] {
  return [
    bleed > 0 ? `Spady ${bleed} mm z każdej strony – tło i zdjęcia wychodzą poza format netto.` : 'Bez spadów – zachowaj biały margines wokół treści.',
    `Ważne elementy (tekst, logo) min. ${safe} mm od linii cięcia.`,
    'Kolory w CMYK, profil zgodny ze specyfikacją; brak RGB i niezamówionych kolorów Pantone.',
    method === 'large' ? 'Zdjęcia min. 100–150 dpi w skali 1:1.' : 'Zdjęcia min. 300 dpi w skali 1:1 (sprawdź w podglądzie wyjściowym/preflight).',
    'Czcionki osadzone w PDF lub zamienione na krzywe.',
    'Tekst min. 6 pt (cienkie kroje i tekst wykręcany na ciemnym tle: min. 8 pt).',
    'Linie min. 0,25 pt (ok. 0,1 mm) – cieńsze mogą zniknąć.',
    'Czarny tekst 100 % K z nadrukiem; duże czarne pola jako głęboka czerń.',
    'Suma farb nie przekracza limitu (TAC) ze specyfikacji.',
    bleed > 0 ? `Znaczniki cięcia z odsunięciem równym spadom (min. ${bleed} mm) albo bez znaczników – zgodnie z wymaganiem drukarni.` : 'Bez znaczników cięcia w obszarze projektu.',
    'Jedna strona PDF = jedna strona produktu, w kolejności; bez rozkładówek (chyba że okładka).',
    'Przezroczystości spłaszczone (PDF/X-1a) lub zachowane (PDF/X-4) zgodnie z wymaganym formatem.',
    'Brak elementów w kolorze białym z nadrukiem (overprint) – znikną przy druku.',
    'Ostateczna korekta: literówki, numery telefonów, adresy, daty.',
  ];
}
