/** Foldery przelicznika – wspólne dla ekranu przelicznika i wyboru „+” na ekranie powitalnym. */
import type { ConverterKey } from '@/features/converter/converter-icons';

export const CONVERTER_FOLDERS: { key: ConverterKey; label: string; sub: string; hint: string }[] = [
  { key: 'length', label: 'Jednostki', sub: 'mm, cm, cale, punkty', hint: 'Wpisz wartość i wybierz jej jednostkę – reszta przelicza się od razu.' },
  { key: 'pixels', label: 'Piksele i DPI', sub: 'format → px', hint: 'Ile pikseli potrzeba na dany format w wybranej rozdzielczości.' },
  { key: 'photo', label: 'Zdjęcie do druku', sub: 'czy wystarczy?', hint: 'Wpisz rozmiar zdjęcia w pikselach i format, na którym ma być wydrukowane.' },
  { key: 'paper', label: 'Waga papieru', sub: 'kg ↔ arkusze, ryza', hint: 'Ile waży nakład arkuszy i ile arkuszy jest w kilogramach papieru.' },
  { key: 'stack', label: 'Grubość', sub: 'arkusz, stos', hint: 'Szacunkowa grubość arkusza z gramatury i rodzaju papieru.' },
  { key: 'spine', label: 'Grzbiet', sub: 'książki, katalogu', hint: 'Grubość grzbietu z liczby stron i papieru środka – do projektu okładki.' },
  { key: 'area', label: 'Powierzchnia', sub: 'm², banery, oczka', hint: 'Metry kwadratowe, koszt przy cenie za m² i oczka w banerze.' },
  { key: 'scale', label: 'Skalowanie', sub: 'proporcje, %', hint: 'Nowy rozmiar z zachowaniem proporcji i skala w procentach.' },
];
