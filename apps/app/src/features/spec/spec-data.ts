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

/** Oznaczenie kolorystyki jak w drukarni: 4+0, 4+4, 1+1, 5+5 (CMYK + 1 Pantone)… */
export function colorCode(colors: ColorKind, sides: Sides, pantones = 1): string {
  const n = colors === 'bw' ? 1 : colors === 'pantone' ? 4 + pantones : 4;
  return `${n}+${sides === 2 ? n : 0}`;
}

/* ——— Wykończenie i dodatki (krok 3) ——— */

export type Lamination = 'none' | 'matt' | 'gloss' | 'soft';
export const LAMINATIONS: { value: Lamination; label: string }[] = [
  { value: 'none', label: 'Bez folii' },
  { value: 'matt', label: 'Mat' },
  { value: 'gloss', label: 'Błysk' },
  { value: 'soft', label: 'Soft touch' },
];
export const LAMINATION_NOTES: Record<Lamination, string | null> = {
  none: null,
  matt: 'Folia matowa przyciemnia kolory i obniża kontrast – lekko rozjaśnij bardzo ciemne zdjęcia.',
  gloss: 'Folia błyszcząca podbija kolory, ale odbija światło i nie da się na niej pisać długopisem.',
  soft: 'Soft touch mocno przyciemnia – unikaj dużych ciemnych apli z drobnym jasnym tekstem.',
};

export type Extra = 'uv' | 'foil' | 'diecut' | 'corners' | 'numbering' | 'white' | 'crease';
export const EXTRAS: { value: Extra; label: string; note: string; spot?: string }[] = [
  { value: 'uv', label: 'Lakier UV wybiórczy', spot: 'UV', note: 'Lakier UV: osobna strona lub kolor dodatkowy „UV” w 100 %, tylko wektor, linie min. 0,3 mm, w trybie nadruku.' },
  { value: 'foil', label: 'Złocenie / srebrzenie', spot: 'Foil', note: 'Złocenie: kolor dodatkowy „Foil” w 100 %, tylko wektor, elementy min. 0,3 mm, odstępy min. 0,5 mm, bez spadu.' },
  { value: 'diecut', label: 'Wykrojnik (kształt)', spot: 'CutContour', note: 'Wykrojnik: linia cięcia jako kolor dodatkowy „CutContour” w nadruku, w osobnej warstwie; tło wyprowadź poza linię o spad.' },
  { value: 'corners', label: 'Zaokrąglone rogi', note: 'Zaokrąglone rogi: zwykle promień 3–5 mm (zapytaj drukarnię) – nie umieszczaj treści w samych rogach.' },
  { value: 'numbering', label: 'Numeracja / personalizacja', note: 'Numeracja / personalizacja: zostaw pole na dane i dołącz plik CSV lub XLSX (UTF-8); uzgodnij font i kolor numeru.' },
  { value: 'white', label: 'Biały poddruk', spot: 'White', note: 'Biały poddruk (folia przezroczysta, papier kraft): kolor dodatkowy „White” w 100 %, w nadruku, tylko tam, gdzie ma być krycie.' },
  { value: 'crease', label: 'Bigowanie / perforacja', spot: 'Big', note: 'Bigi i perforację zaznacz jako kolor dodatkowy w nadruku (np. „Big”, „Perforacja”) – papier od 170 g/m² przed złożeniem zawsze się biguje.' },
];

export type Software = 'any' | 'indesign' | 'illustrator' | 'photoshop' | 'affinity' | 'canva' | 'corel';
export const SOFTWARE: { value: Software; label: string }[] = [
  { value: 'any', label: 'Dowolny' },
  { value: 'indesign', label: 'InDesign' },
  { value: 'illustrator', label: 'Illustrator' },
  { value: 'photoshop', label: 'Photoshop' },
  { value: 'affinity', label: 'Affinity' },
  { value: 'canva', label: 'Canva' },
  { value: 'corel', label: 'CorelDRAW' },
];

/** Jak wyeksportować plik w wybranym programie (krótko, z nazwami opcji z polskich wersji/angielskich). */
export function exportHint(sw: Software, bleed: number, pdf: string, dpi = 300, colors: ColorKind = 'cmyk'): string | null {
  const preset = pdf.includes('X-1a') && !pdf.startsWith('PDF/X-4') ? 'PDF/X-1a:2001' : 'PDF/X-4:2008';
  const b = `${String(bleed).replace('.', ',')} mm`;
  switch (sw) {
    case 'indesign':
      return `Plik › Eksportuj › Adobe PDF (druk), ustawienie [${preset}]; Znaczniki i spady: spad ${b}, bez znaczników cięcia (chyba że drukarnia prosi).`;
    case 'illustrator':
      return `Zapisz jako › Adobe PDF, ustawienie [${preset}]; Znaczniki i spady: spad ${b}; fonty osadzone lub zamienione na krzywe.`;
    case 'photoshop':
      return `Dokument od początku w ${colors === 'bw' ? 'skali szarości' : 'CMYK'} i ${dpi} dpi, w wymiarze ze spadem; zapisz jako Photoshop PDF [${preset}] lub TIFF ze spłaszczonymi warstwami. Tekst trzymaj w polu bezpiecznym.`;
    case 'affinity':
      return `Plik › Eksportuj › PDF, ustawienie „PDF (do druku)” lub ${preset.replace(':2008', '').replace(':2001', '')}; zaznacz „Uwzględnij spad” (${b}).`;
    case 'canva':
      return `Udostępnij › Pobierz › PDF do druku: zaznacz „Znaczniki przycięcia i spad” i „Spłaszcz PDF”, profil kolorów CMYK (Canva Pro). Canva dodaje spad ok. 3 mm${bleed > 0 && Math.abs(bleed - 3) > 0.2 ? ` – drukarnia chce ${b}, potwierdź` : ''}.`;
    case 'corel':
      return `Plik › Publikuj do PDF, ustawienie ${preset.replace(':2008', '').replace(':2001', '')}; w Przygotowaniu do druku spad ${b}; teksty zamień na krzywe.`;
    default:
      return null;
  }
}

export interface CategorySpec {
  bleed: number;
  safe: number;
  method: PrintMethod;
  /** Typowy zadruk: plakat, roll-up, naklejka, koperta czy papier firmowy są jednostronne. */
  sides: Sides;
  /** Typowy papier: koperty, papier firmowy i notesy drukuje się na niepowlekanym. */
  paper: PaperKind;
  /** Uwagi specyficzne dla produktu. */
  notes: string[];
}

/** Produkt spoza listy – wartości ogólne. */
export const CUSTOM_SPEC: CategorySpec = { bleed: 3, safe: 3, method: 'digital', sides: 2, paper: 'coated', notes: ['Produkt nietypowy: potwierdź z drukarnią spad, margines i ewentualny wykrojnik.'] };

export const CATEGORY_SPEC: Record<ProductCategory, CategorySpec> = {
  // Folder z samymi formatami (nie produkt) – w generatorze specyfikacji go nie pokazujemy.
  iso: { bleed: 3, safe: 3, method: 'digital', sides: 2, paper: 'coated', notes: [] },
  leaflets: { bleed: 3, safe: 3, method: 'offset', sides: 2, paper: 'coated', notes: [] },
  cards: { bleed: 2, safe: 3, method: 'digital', sides: 2, paper: 'coated', notes: ['Na małym formacie trzymaj tekst co najmniej 3 mm od linii cięcia – wizytówki tnie się w stosie, możliwe przesunięcie ±1 mm.'] },
  postcards: { bleed: 3, safe: 4, method: 'digital', sides: 2, paper: 'coated', notes: ['Strona adresowa: zostaw białe pole na adres i znaczek (prawa połowa).'] },
  invitations: { bleed: 3, safe: 4, method: 'digital', sides: 2, paper: 'coated', notes: ['Przy uszlachetnieniach (złocenie, lakier wybiórczy) przygotuj osobną warstwę/kolor dodatkowy.'] },
  posters: { bleed: 3, safe: 5, method: 'offset', sides: 1, paper: 'coated', notes: ['Na dużym formacie zdjęcia mogą mieć 150–200 dpi w skali 1:1, jeśli plakat ogląda się z odległości.'] },
  folded: { bleed: 3, safe: 4, method: 'offset', sides: 2, paper: 'coated', notes: ['Przygotuj plik w formacie ROZŁOŻONYM, strona zewnętrzna i wewnętrzna osobno.', 'Przy składzie zakładkowym (do środka) skrzydło wewnętrzne zrób węższe o 1–2 mm.'] },
  books: { bleed: 3, safe: 5, method: 'offset', sides: 2, paper: 'coated', notes: ['Margines od strony grzbietu min. 10–15 mm (oprawa klejona zjada część strony).', 'Okładkę przygotuj jako rozkładówkę: tył + grzbiet + przód; grubość grzbietu ustal z drukarnią.'] },
  calendars: { bleed: 3, safe: 5, method: 'offset', sides: 2, paper: 'coated', notes: ['Zostaw ok. 10 mm wolnego miejsca u góry na spiralę lub listwę i otwór do zawieszenia.'] },
  notepads: { bleed: 3, safe: 5, method: 'digital', sides: 1, paper: 'uncoated', notes: ['Przy klejeniu bloczka u góry zostaw 8–10 mm bez ważnych treści.'] },
  envelopes: { bleed: 0, safe: 10, method: 'digital', sides: 1, paper: 'uncoated', notes: ['Na gotowych kopertach zwykle nie ma druku do krawędzi – zachowaj ok. 10 mm marginesu.', 'Nie drukuj w obszarze okienka i klapy bez uzgodnienia z drukarnią.'] },
  labels: { bleed: 2, safe: 2, method: 'digital', sides: 1, paper: 'coated', notes: ['Linię wykrojnika (Ø lub kształt) przygotuj jako kolor dodatkowy, np. „CutContour”, w trybie nadruku (overprint).'] },
  bookmarks: { bleed: 2, safe: 3, method: 'digital', sides: 2, paper: 'coated', notes: ['Jeśli zakładka ma otwór na tasiemkę, zostaw wokół niego min. 5 mm wolnego pola.'] },
  tickets: { bleed: 3, safe: 4, method: 'digital', sides: 2, paper: 'coated', notes: ['Perforację i numerację uzgodnij z drukarnią; trzymaj tekst min. 5 mm od linii perforacji.'] },
  stationery: { bleed: 3, safe: 5, method: 'offset', sides: 1, paper: 'uncoated', notes: ['Papier firmowy zadrukowuje się potem w drukarce biurowej – zostaw wolne pole na treść pisma i nie foliuj go ani nie lakieruj.', 'Dyplom i certyfikat: zostaw miejsce na imię, datę i podpis, jeśli będą wpisywane ręcznie lub dodrukowywane.'] },
  folders: { bleed: 5, safe: 5, method: 'offset', sides: 2, paper: 'coated', notes: ['Teczkę przygotuj na wykrojniku od drukarni (format rozłożony ze skrzydłami).', 'Linie wykrojnika i bigów jako osobna warstwa/kolor dodatkowy.'] },
  menus: { bleed: 3, safe: 5, method: 'digital', sides: 2, paper: 'coated', notes: ['Przy foliowaniu/laminowaniu ciemne aple mogą lekko pociemnieć – unikaj bardzo drobnego jasnego tekstu na ciemnym tle.'] },
  banners: { bleed: 0, safe: 30, method: 'large', sides: 1, paper: 'coated', notes: ['Na oczkowanie/zgrzew zostaw 30–50 mm od krawędzi bez ważnych treści.', 'Roll-up: dolne ok. 100–200 mm chowa się w kasecie, górne ok. 30 mm w listwie.', 'Plik można przygotować w skali 1:10 z rozdzielczością ×10 (np. 1000 dpi) – zapytaj drukarnię.'] },
  packaging: { bleed: 3, safe: 3, method: 'offset', sides: 1, paper: 'coated', notes: ['Projekt opakowania zawsze na wykrojniku od drukarni (format rozłożony).', 'Linie cięcia i bigów jako kolor dodatkowy w trybie nadruku, w osobnej warstwie.'] },
};

export interface ColorRules {
  colorMode: string;
  profile: string;
  /** Krótka nazwa profilu do kafelka, np. „ISO Coated v2 (FOGRA39)”. */
  profileShort: string;
  tac: string;
  dpi: number;
  dpiText: string;
  /** Krótko: „300 dpi”. */
  dpiShort: string;
  blackText: string;
  /** Krótko: „100 % K”. */
  blackShort: string;
  richBlack: string;
  pdf: string;
  /** Krótko: zalecany standard, np. „PDF/X-4”. */
  pdfShort: string;
}

export function colorRules(method: PrintMethod, paper: PaperKind, colors: ColorKind = 'cmyk'): ColorRules {
  const base = baseRules(method, paper);
  if (colors === 'bw') return { ...base, colorMode: 'skala szarości lub sam kolor czarny (K)', tac: 'max 100 % K (bez CMY)', richBlack: 'aple 100 % K' };
  if (colors === 'pantone') return { ...base, colorMode: 'CMYK + kolory Pantone jako kolory dodatkowe (spot) o nazwach z wzornika' };
  return base;
}

function baseRules(method: PrintMethod, paper: PaperKind): ColorRules {
  if (method === 'large') {
    return {
      colorMode: 'CMYK (część drukarni przyjmie RGB – zapytaj)',
      profile: 'wg drukarni (np. ISO Coated v2 / FOGRA39)',
      tac: 'do ok. 300 %',
      profileShort: 'wg drukarni',
      dpi: 150,
      dpiText: '100–150 dpi w skali 1:1 (z daleka wystarczy 72–100)',
      dpiShort: '100–150 dpi',
      blackText: 'tekst 100 % K',
      blackShort: '100 % K',
      richBlack: 'aple C40 M30 Y30 K100',
      pdf: 'PDF/X-4 lub PDF/X-1a, ewentualnie TIFF bez warstw',
      pdfShort: 'PDF/X-4',
    };
  }
  const coated = paper === 'coated';
  return {
    colorMode: 'CMYK – bez RGB i kolorów dodatkowych',
    profile: coated ? 'ISO Coated v2 300% (FOGRA39) lub PSO Coated v3 (FOGRA51)' : 'PSO Uncoated ISO12647 (FOGRA47) lub PSO Uncoated v3 (FOGRA52)',
    tac: coated ? 'max 300 %' : 'max 260–280 %',
    profileShort: coated ? 'ISO Coated v2 (FOGRA39)' : 'PSO Uncoated (FOGRA47)',
    dpi: 300,
    dpiText: '300 dpi w skali 1:1 (min. 250); grafika kreskowa 1200 dpi',
    dpiShort: '300 dpi',
    blackText: 'tekst 100 % K z nadrukiem (overprint)',
    blackShort: '100 % K',
    richBlack: coated ? 'aple C50 M40 Y40 K100' : 'aple C40 M30 Y30 K100',
    pdf: method === 'offset' ? 'PDF/X-1a:2001 lub PDF/X-4' : 'PDF/X-4 lub PDF/X-1a (wysoka jakość)',
    pdfShort: method === 'offset' ? 'PDF/X-1a' : 'PDF/X-4',
  };
}
