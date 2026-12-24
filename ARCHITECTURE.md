# DrukStudio – architektura

Prosty, profesjonalny kalkulator dla drukarni: **ile użytków mieści się na arkuszu, ile arkuszy potrzeba na nakład, ile waży i kosztuje papier**. Jeden kod źródłowy → iOS, Android i web.

## 1. Stos technologiczny

| Warstwa | Technologia | Dlaczego |
|---|---|---|
| Silnik obliczeń | TypeScript, zero zależności (`packages/core`) | Czysta logika, w 100 % testowalna, możliwa do użycia w dowolnym froncie (także w backendzie czy wtyczce). |
| Aplikacja | Expo SDK 58 + React Native + Expo Router (`apps/app`) | Jeden kod dla iOS / Android / web. Routing plikowy, statyczny eksport web, builds przez EAS. |
| Stan | zustand + `persist` (AsyncStorage) | Minimalny, przewidywalny stan; dane wejściowe zapamiętywane lokalnie na urządzeniu i w przeglądarce. |
| Podgląd arkusza | react-native-svg | Wektorowy, skalowalny rysunek arkusza na każdej platformie. |
| Testy | Vitest | Szybkie testy jednostkowe silnika. |
| Monorepo | npm workspaces | Bez dodatkowych narzędzi; `@printcalc/core` importowany bezpośrednio przez aplikację. |
| Konta (opcjonalne) | Node.js ≥ 22.18 (TypeScript bez budowania), `node:sqlite`, `node:http`, scrypt (`apps/api`) | Własny, mały serwer na VPS: logowanie e-mail + hasło i synchronizacja danych. Jedna zależność (`nodemailer`), baza w plikach SQLite, Docker + Caddy. Szczegóły w § 11. |

## 2. Struktura katalogów

```
print-calc/
├── package.json                 # workspaces + skrypty zbiorcze
├── ARCHITECTURE.md
├── packages/core/               # @printcalc/core – silnik obliczeniowy (bez zależności)
│   ├── src/
│   │   ├── types.ts             # model domenowy (Size, ImpositionInput, Layout, …)
│   │   ├── formats.ts           # formaty ISO (A/B/C/RA/SRA/US) i handlowe
│   │   ├── imposition.ts        # układanie użytków: siatka + układ mieszany (gilotynowy)
│   │   ├── sheets.ts            # arkusze na nakład, papier (masa/koszt), broszury, grzbiet
│   │   ├── compare.ts           # porównanie formatów arkusza
│   │   └── units.ts, index.ts
│   └── tests/                   # 26 testów (Vitest)
├── apps/api/                    # @printcalc/api – serwer kont (opcjonalny; README.md = instrukcja uruchomienia na VPS)
│   ├── src/                     # app.ts (trasy), db.ts (SQLite), passwords.ts, rate-limit.ts, mail.ts, config.ts, server.ts, cli.ts
│   ├── test/                    # testy API (node:test)
│   ├── install.sh               # instalator na VPS jednym poleceniem (Docker, pliki, .env, start, kontrola HTTPS)
│   └── Dockerfile, docker-compose.yml, Caddyfile, .env.example
├── apps/hosting/                # @printcalc/hosting – hosting strony (OVH, FTP): serwer kont w PHP + SQLite i paczka ze stroną
│   ├── ftp/                     # szkielet tego, co leży na serwerze: www/.htaccess, www/api (kod), baza/, uzytkownicy/, kopia/
│   ├── scripts/                 # build-package.mjs (ftp/ + apps/app/dist → paczka i ZIP), deploy.sh (SFTP/FTP), check-live.mjs
│   └── test/                    # testy przez HTTP na wbudowanym serwerze PHP (node:test) + server.mjs dla testu dymnego
├── apps/old-address/            # przekierowanie ze starego adresu (GitHub Pages) na drukstudio.site + wyłącznik starego trybu offline
└── apps/app/                    # @printcalc/app – Expo (iOS / Android / web)
    ├── app.json, eas.json
    └── src/
        ├── app/                 # TRASY (Expo Router)
        │   ├── _layout.tsx      # Stack: zakładki + ekrany podrzędne i arkusze dolne (formSheet)
        │   ├── (tabs)/          # index (Kalkulator), library (Biblioteka), history (Historia)
        │   ├── pick-format.tsx  # arkusz dolny: wybór formatu
        │   ├── pick-sheet.tsx   # arkusz dolny: wybór arkusza (użytki · arkusze przy każdym)
        │   ├── card.tsx         # karta zlecenia (PDF / udostępnij)
        │   ├── new-format.tsx, new-sheet.tsx
        │   └── settings.tsx, help.tsx
        ├── features/            # ekrany pogrupowane funkcjonalnie (calculator, pickers, card, library, history, settings, help)
        ├── components/
        │   ├── ui.tsx           # Screen, TabHeader, StackHeader, Card, Chip, PillButton, Segmented, Row, KV, ListItem, Toggle
        │   ├── number-field.tsx, text-field.tsx
        │   ├── sheet-preview.tsx# rysunek arkusza w SVG (z numeracją na karcie)
        │   ├── tab-bar.tsx      # pływający pasek zakładek (pigułka)
        │   └── icons.tsx        # ikony liniowe z makiet
        ├── store/app-store.ts   # zustand+persist: wejścia, biblioteka, historia, ustawienia
        ├── hooks/use-calculation.ts, use-unit.ts
        ├── lib/library-data.ts  # wbudowane arkusze (B2, B1, A2+, B3, 640×900, SRA3, SRA3+, A3) i formaty
        ├── lib/export.ts        # PDF karty (expo-print), udostępnianie, CSV historii
        ├── lib/format.ts        # formatowanie liczb i dat (pl-PL)
        ├── theme/tokens.ts      # ★ paleta (jasna/ciemna), odstępy, promienie, typografia (Inter)
        └── i18n/pl.ts           # wszystkie teksty UI
```

## 3. Model domenowy (słownik)

| Pojęcie | Pole | Opis |
|---|---|---|
| Użytek | `item` | Gotowy produkt netto (np. A4 210×297). |
| Spad | `bleed` | Naddatek grafiki na każdą krawędź; użytek brutto = netto + 2×spad. |
| Odstęp | `gutter` | Przerwa między użytkami brutto (np. na znaczniki cięcia). Ostatni użytek w rzędzie nie potrzebuje odstępu. |
| Arkusz | `sheet` | Arkusz drukowy (np. B1 707×1000, SRA3 320×450). |
| Margines górny | `margins.top` | Pas chwytu maszyny, nie do zadruku. W aplikacji przypisany do arkusza razem z marginesami bocznymi/dolnym. |
| Marginesy | `margins.*` | Pozostałe pasy nie do zadruku. Obszar zadruku = arkusz − marginesy. |
| Układ | `Layout` | Konkretne rozmieszczenie: strategia, kolumny × wiersze, lista pozycji, wykorzystanie, resztki. |
| Nakład | `quantity` | Liczba egzemplarzy do wydrukowania. |
| Wersje | `versions` | Liczba różnych projektów łączonych na jednym arkuszu (gang run). |
| Naddatek | `wastePercent`, `wasteMinSheets` | Naddatek technologiczny – większa z wartości: % lub minimalna liczba arkuszy. |
| Ark. zakupowy | `sheetsPerParentSheet` | Ile arkuszy drukowych wychodzi z arkusza kupowanego (B1 → 4×B3). |
| Gramatura | `grammage` | g/m²; masa arkusza = powierzchnia [m²] × gramatura. |

## 4. Algorytm impozycji (`imposition.ts`)

1. Oblicz obszar zadruku i wymiar użytku brutto.
2. **Siatka** w pionie i w poziomie: `floor((obszar + odstęp) / (brutto + odstęp))` w obu osiach.
3. **Układ mieszany (gilotynowy)**, jeśli dozwolony (w kalkulatorze: ułożenie „Mieszane”): (a) główna siatka w orientacji A z `k` kolumnami (lub wierszami) i pasek (prawy lub dolny) w orientacji B; (b) optymalny układ gilotynowy – programowanie dynamiczne po punktach rastra (sumy szerokości użytków w obu orientacjach): każdy kawałek arkusza albo jest siatką w jednej orientacji, albo dzieli się cięciem przez całą szerokość/wysokość. Daje maksymalną liczbę użytków możliwą do pocięcia gilotyną; przy remisie mniej bloków. Gdy przeszukanie byłoby zbyt duże (bardzo małe użytki), zostaje wariant (a). Test porównuje wynik z niezależnym pełnym przeszukaniem. Układ podaje też `blocks`, `rotated` (ile użytków obróconych) i `cuts` (linie cięcia liczone z bloków).
4. Kandydaci są deduplikowani i sortowani: **więcej użytków → prostszy układ (siatka przed mieszanym) → większe wykorzystanie**.
5. Zwracany jest `best` oraz lista `candidates` (w UI jako „Inne warianty ułożenia”).

Każdy `Layout` zawiera współrzędne wszystkich użytków → podgląd SVG i w przyszłości eksport (PDF/JDF) bez zmian w silniku. Testy sprawdzają m.in. brak nachodzenia użytków i mieszczenie się w obszarze zadruku.

## 5. Przepływ danych

```
UI (ekrany) ──set()──▶ zustand store (inputs) ──persist──▶ AsyncStorage / localStorage
                             │
                      useCalculation()  (useMemo)
                             │
                 @printcalc/core: calculateImposition → calculateSheets → calculatePaper
                             │
                     UI: StatTile / ResultRow / SheetPreview
```

Wyniki nie są przechowywane – zawsze wyliczane z wejścia, więc nie ma stanu niespójnego.

## 6. Ekrany i narzędzia (wersja 1.41)

Stopka: linki do dokumentów na każdym ekranie; uwaga „Wyniki są orientacyjne…” tylko w kalkulatorze poligraficznym (`<Screen footer="note">`).

Nawigacja w stylu aplikacji czatu: przycisk z dwiema kreskami w lewym górnym rogu otwiera menu boczne (`features/shell/app-drawer.tsx`, stan w `features/shell/shell-store.ts`) – ekran główny, 5 narzędzi, biblioteka, historia, ostatnie obliczenia, na dole „Nowe obliczenie” i ustawienia. Nagłówek narzędzia: menu · nazwa · „⋯” (funkcje narzędzia, historia, biblioteka, ustawienia, pomoc, kontakt) (`features/tools/tool-header.tsx`, `components/app-header.tsx`). Ustawienia: zaokrąglone grupy z ikonami, „✕” i „i” w nagłówku.

Komputer (`hooks/use-wide.ts`): od 1100 px szerokości okna menu boczne jest stale widoczne po lewej (`SideNav` w `app-drawer.tsx`, przycisk menu znika). Gdy obszar treści ma ≥ 900 px, narzędzia układają się w dwie kolumny (`components/columns.tsx`: dane po lewej, wynik po prawej), a `<Screen wide>` poszerza treść do 1160 px (`wide="medium"` – 860 px: karta zlecenia, wybór formatu i arkusza). Pierwszy render zawsze zakłada telefon (gotowy HTML jest budowany bez ekranu), więc nie ma błędów hydratacji.

| Trasa | Ekran | Zawartość |
|---|---|---|
| `/` | Ekran główny | U góry menu boczne i przełącznik trybu ciemnego; na środku „Co dziś liczymy?”; na dole 5 narzędzi. Starsze linki `/?w=…` przekierowuje do kalkulatora. `features/welcome/welcome-screen.tsx`. |
| `/o-kalkulatorze` | O kalkulatorze | Opis serwisu i narzędzi, wersja, kontakt. `features/about/about-screen.tsx`. |
| `/poligraficzny` | Kalkulator poligraficzny – dane | Format (chipy + „Więcej” → foldery produktów), kafelki Nakład / Arkusz, papier, spady, marginesy, ułożenie na arkuszu (proste – jeden kierunek / mieszane – część obrócona; `CalcInputs.layout`, w linku `u=p`), a pod „Opcjonalnie” kafelki Cena za arkusz / Naddatek (wszystkie kafelki `ValueTile` tej samej wysokości) – jedna kolumna, wszystko pod sobą (także na komputerze). „Oblicz” (lub Enter na komputerze) otwiera stronę `/wynik`; błąd danych (np. użytek większy niż arkusz) pokazuje się tutaj. Link do obliczenia (`/poligraficzny?w=&h=&q=&s=…`, `lib/calc-link.ts`) wczytuje dane i od razu otwiera wynik. |
| `/wynik` | Wynik obliczenia | Osobna strona w jednej kolumnie (`features/calculator/result-screen.tsx`), liczona na bieżąco z zapisanych danych: arkusze z podglądem rozkładu, użytki, waga, koszt, „Mniej papieru”, dane obliczenia z „Zmień dane”, wycena (netto/brutto); kliknięcie wyniku lub „Karta zlecenia” otwiera `/card`; zapis (zakładka), kopiowanie wyniku, nowe obliczenie. |
| `/edit-quote` | Wycena zlecenia | Papier i druk za arkusz, przygotowanie, obróbka, narzut %, VAT 23/8/5/0 – na żywo netto, VAT, brutto i cena za sztukę. Logika: `packages/core/src/production.ts` (`calculateQuote`, `guillotineCuts`). |
| `/kalkulator` | Kalkulator klasyczny | + − × ÷ z kolejnością działań, %, ±, ⌫, C/AC, taśma wyników, klawiatura. Logika: `packages/core/src/basic-calculator.ts`. |
| `/przelicznik` | Przelicznik | Foldery z ikonami (`?k=` w adresie): jednostki długości, piksele i DPI, zdjęcie do druku, waga papieru (kg ↔ arkusze, ryza), grubość arkusza i stosu, grzbiet książki, powierzchnia m² (koszt, obwód, oczka), skalowanie. Logika: `packages/core/src/units.ts`, `production.ts`; ikony: `features/converter/converter-icons.tsx`. |
| `/specyfikacja` | Specyfikacja do druku | 1. Produkt (6 popularnych + „Więcej”, „Własny” z nazwą), 2. Format (spad, margines bezpieczeństwa), 3. Druk: technika, papier, kolory (kolor / czarno-biały / + Pantone z liczbą kolorów), jedno- lub dwustronnie → kolorystyka 4+4, 1+0, 6+6…, liczba stron (książki, z podpowiedzią do wielokrotności 4), folia (mat / błysk / soft touch), dodatki (lakier UV, złocenie, wykrojnik, zaokrąglone rogi, numeracja, biały poddruk, bigowanie) i program (InDesign, Illustrator, Photoshop, Affinity, Canva, CorelDRAW → instrukcja eksportu). Wynik: rysunek i trzy wymiary, krótkie kafelki „Plik do druku” (kolory, rozdzielczość, format pliku, profil ICC, czarny tekst, strony; przy wybranych opcjach także wymiar w px i kolory dodatkowe), instrukcja eksportu dla wybranego programu, zwijane „Więcej szczegółów” (limit farby, czerń, zdjęcia, pełne nazwy formatu i profilu, nazwa pliku) i uwagi; PDF, tekst i e-mail zawierają pełną listę; PDF / kopiuj / link (`?c=&n=&w=&h=&b=&s=&m=&p=&k=&d=&f=&pc=&fo=&x=&pg=&sw=`) / e-mail / „Policz arkusze”. Reguły: `features/spec/spec-data.ts`. |
| `/drukarnie` | Baza drukarni | Wbudowana lista kilkuset drukarni z Polski, po 30 na stronę („Pokaż kolejne”) (nazwa, miasto, rodzaj druku, telefon, e-mail, strona) z wyszukiwarką oraz filtrem rodzaju druku i województwa. Dane: `features/printers/printers-data.ts` (zebrane z oficjalnych stron firm, data w `PRINTERS_UPDATED`); ekran: `features/printers/printers-screen.tsx`. Odnośniki to zwykłe linki `tel:` / `mailto:` / strona w nowej karcie – serwis sam z niczym się nie łączy. |
| `/pick-format`, `/pick-sheet` | Wybór formatu / arkusza | Foldery produktów z ikonami (`lib/product-formats.ts`, ~240 formatów; pierwszy folder „Formaty A, B, C” – pełne serie 4A0, 2A0, A0–A10, B0–B10, C0–C10 z opisem serii, pomijany w generatorze specyfikacji; folder „Druki firmowe i dyplomy”); w folderze pasek filtrów i kafelki z rysunkiem produktu (`components/product-thumb.tsx`: bigi folderów, koło naklejek, klapka koperty, grzbiet książki…) w grupach; arkusze w seriach A, B, RA, SRA, handlowe, długie. |
| `/card` | Karta zlecenia | Dokument: nazwa i data, cztery najważniejsze liczby, rozkład użytków, sekcje Produkt / Arkusz i układ / Arkusze i papier / Koszt lub Wycena (`cardSections` w `lib/export.ts` – te same w PDF i tekście), dane firmy (z ustawień), PDF, udostępnianie, kopiowanie linku. |
| `/library`, `/history` | Biblioteka, Historia | Formaty (foldery jak w kalkulatorze) i arkusze – te same kafelki z rysunkiem arkusza, grupy serii i filtry co przy wyborze arkusza; dotknięcie ustawia arkusz domyślny, własny arkusz otwiera edycję (z usuwaniem). Historia: zapisane obliczenia. |
| `/settings`, `/settings/[item]` | Ustawienia | Kafelki Biblioteka/Historia, wartości domyślne, motyw (domyślnie czarny), jednostki, dane, dokumenty. |
| okno nad stroną; `/logowanie`, `/rejestracja` | Konto: „Zaloguj się | Zarejestruj się” | Jeden formularz z przełącznikiem (`features/account/auth-flow.tsx`): logowanie – e-mail i hasło w jednym kroku; rejestracja – najpierw sam e-mail (gdy konto z nim istnieje, okno przechodzi do logowania z wpisanym adresem), potem nowe konto (kod z e-maila, potem dowolne hasło – bez wymagań co do siły, opcjonalna nazwa, zgoda na regulamin; dokumenty otwierają się w nowej karcie). Zwykle jest oknem nad bieżącą stroną (`auth-dialog.tsx`, na `components/layer`): otwierają je przyciski „Zaloguj się” / „Zarejestruj się” u góry ekranu głównego (każdy na swojej zakładce), karta w menu bocznym i „Konto” w Ustawieniach; po zalogowaniu zostajemy na tej samej stronie, po rejestracji otwiera się profil. Te same kroki są na stronach `/logowanie` (zakładka logowania) i `/rejestracja` (zakładka rejestracji) (adres wpisany ręcznie, powrót z profilu, wygasła sesja). Gdy konta są wyłączone, strony pokazują „Konta nie są jeszcze dostępne”, a przycisków i okna nie ma. |
| `/reset-hasla`, `/nowe-haslo` | Konto: nowe hasło | „Nie pamiętasz hasła?” (link e-mailem, gdy serwer ma SMTP; inaczej link od administratora). `/nowe-haslo#kod=…` – kod jest od razu usuwany z adresu. `features/account/auth-screens.tsx`. |
| `/zgloszenie` | Kontakt i zgłoszenia | Formularz: rodzaj (błąd, drukarnia, pomysł, inne), treść, e-mail do odpowiedzi; zapis na serwerze kont albo – gdy serwer go nie obsługuje – gotowy e-mail. `features/reports/report-screen.tsx`. |
| `/admin` | Panel administratora | Tylko dla konta z uprawnieniami: przegląd (co wymaga uwagi, 4 kafelki, nowe konta – cienka linia z kropkami, dniami albo tygodniami, ostatnia aktywność, najwięcej kont, stan serwera), konta (szukanie, filtr kraju i aktywności, sortowanie; przy koncie: edycja nazwy, e-maila i uprawnień, link do hasła, wylogowanie, blokada z powodem / odblokowanie, usunięcie), mapa krajów (kliknięcie kraju → jego konta), zgłoszenia. `features/admin/admin-screen.tsx`. |
| `/profil` | Profil | Nazwa i e-mail, stan synchronizacji (ile obliczeń, formatów i arkuszy jest na koncie, „Synchronizuj teraz”), zmiana nazwy i hasła, wylogowanie, usunięcie konta (z hasłem). `features/account/profile-screen.tsx`. Wejście po zalogowaniu: awatar na ekranie głównym, wiersz w menu bocznym, „Konto” w Ustawieniach. |
| `/regulamin`, `/polityka-prywatnosci`, `/polityka-cookies`, `/licencje`, `/help` | Dokumenty i pomoc | Treść w `features/legal/legal-texts.ts` – dwa warianty (z kontami i bez), wybierane przez `ACCOUNTS_ENABLED`. |
| `/kalkulator-uzytkow`, `/kalkulator-arkuszy`, `/kalkulator-papieru`, `/kalkulator-grzbietu`, `/kalkulator-dpi`, `/specyfikacja-do-druku`, `/baza-drukarni` | Poradniki (SEO) | Jak liczyć, przykład policzony na żywo silnikiem `@printcalc/core`, pytania i odpowiedzi, przycisk do narzędzia. Treść: `features/guides/guides.json` (z niej również tytuły, opisy, mapa strony i dane FAQPage w `scripts/postbuild-web.mjs`); ekran: `features/guides/guide-screen.tsx`. |

## 7. Warstwa wizualna – gdzie designer wprowadza zmiany

- **`src/theme/tokens.ts`** – paleta (jasna/ciemna), odstępy, promienie, typografia, max szerokość treści. Ekrany nie używają surowych kolorów.
- **`src/components/ui.tsx`** – wygląd prymitywów (karty, wiersze, kafelki, przyciski). Zmiana tutaj zmienia całą aplikację.
- **`src/global.css`** – fonty na web (np. podpięcie Inter / IBM Plex z Google Fonts).
- Ikony zakładek: `src/app/_layout.tsx` (SF Symbols na iOS, Material Symbols na Android/web).
- Ikona i splash: `app.json` + `assets/images/`.

## 8. Uruchamianie

```bash
npm install
npm run core:test          # testy silnika
npm test                   # wszystkie testy: silnik, łączenie danych (apps/app/tests), serwer kont (apps/api/test)
npm run typecheck          # TypeScript we wszystkich pakietach
npm run app:web            # web dev server
npm run app:ios            # iOS (Expo Go / symulator)
npm run app:android        # Android
npm run app:export:web     # statyczny build web → apps/app/dist
```

Buildy sklepowe: `cd apps/app && npx eas-cli build --profile production --platform all` (wymaga konta Expo; identyfikatory `pl.printcalc.app` w `app.json`).

## 9. Pomysły na kolejne wersje

1. Eksport wyniku: PDF z podglądem arkusza + tabelą, udostępnianie (Share API).
2. Zapisywane kalkulacje / historia i nazwane presety firmowe (np. „B1 Heidelberg, łapka 11”).
3. Kierunek włókna (grain) jako ograniczenie orientacji i ostrzeżenie dla składek.
4. Druk dwustronny z odwracaniem (work-and-turn / work-and-tumble) – liczba form.
5. Rozbudowa wyceny o cenniki uszlachetnień (lakier, folia, big) per arkusz.

Tryb offline (od 1.6): `public/app-sw.js` – strony „najpierw sieć”, pliki statyczne „najpierw pamięć”, cache `printcalc-offline-v1`; rejestracja w `src/lib/offline.ts`. Serwer kont leży pod tym samym adresem (`/api`) – service worker pomija jego odpowiedzi.


## 10. Publikacja web i zgodność (od wersji 1.1.0)

- **Brak zewnętrznych połączeń.** Czcionka Inter jest serwowana z `public/fonts` (woff2, łacina + łacina rozszerzona), bez Google Fonts. Test dymny sprawdza, że strona nie łączy się z żadnym obcym serwerem. Jedyny wyjątek to własny serwer kont – tylko gdy konta są włączone (§ 11) i tylko na ekranach konta albo po zalogowaniu.
- **Dokumenty:** `/regulamin` (wymagany przez art. 8 ustawy o świadczeniu usług drogą elektroniczną), `/polityka-prywatnosci`, `/licencje` + `licencje.txt` generowany przy buildzie (`scripts/third-party-licenses.mjs`) i `fonts/OFL.txt`. Linki w stopce i w Ustawieniach.
- **Brak cookies i analityki.** Dane zapisywane tylko w localStorage (wyjątek „niezbędne do świadczenia usługi”), więc baner zgody nie jest potrzebny. Logowanie też nie używa cookies – klucz sesji leży w localStorage (`printcalc-auth`).
- **Build web:** `npm run export:web` = `expo export` + `scripts/postbuild-web.mjs` (lang="pl", osobny tytuł, meta description i Open Graph/Twitter dla każdej podstrony, `og.png`, manifest PWA i ikony, `robots.txt`, `sitemap.xml`, `404.html`). Adres strony pochodzi z `SITE.url`; każda strona ma krótki skrypt, który wejście przez `http://` albo z `www.` przenosi na `https://drukstudio.site` (zamiast reguły serwera – na hostingu współdzielonym takie reguły potrafią się zapętlić). Każda strona dostaje też meta Content-Security-Policy (skrypty tylko z tej domeny + skrót SHA-256 wbudowanego skryptu hydratacji; bez połączeń z zewnątrz) – nowy skrypt inline w HTML trzeba objąć tą samą funkcją `csp()`.
- **Odporność:** `ErrorBoundary` w `src/app/_layout.tsx` (ekran awaryjny z opcją wyczyszczenia danych), bezpieczna nawigacja `src/lib/nav.ts` przy wejściu z bezpośredniego linku.
- **Serwer (od 1.28.1):** strona leży w głównym katalogu domeny `https://drukstudio.site/` na VPS w OVH, razem z serwerem kont (`/api`, § 11): `apps/api/install.sh drukstudio.site` uruchamia Caddy z `Caddyfile.strona` (pliki z `/opt/drukstudio/strona/www`, `/api/*` → serwer kont; gdy na serwerze działa już Caddy z innymi stronami – zamiast kontenera Caddy dopisuje `/etc/caddy/drukstudio.caddy` z `Caddyfile.system` przez `import`, po `caddy validate`, z przywróceniem poprzedniej konfiguracji przy błędzie) i timer systemd z `update.sh`, który co 10 minut pobiera gałąź `strona` (zbudowana strona + `ZRODLO` = commit, na który przełącza się kod serwera; przebudowa tylko przy zmianie `apps/api`; stare pliki `_expo` usuwane po 30 dniach). Gałąź `strona` publikuje `publish.yml` po testach. Przeprowadzka na inny serwer: `apps/api/przeprowadzka.sh` (`spakuj` → `~/drukstudio-dane.tar.gz` z `uzytkownicy` i `baza`, wczytywany przez `install.sh` na serwerze bez kont; `usun` – sprzątanie starego serwera po przełączeniu DNS). E-maile resetu hasła: `apps/api/poczta.sh` (SMTP w `.env`, wiadomość próbna `cli.ts test-mail`, przy błędzie przywrócenie poprzednich ustawień).
- **Wersja na zwykły hosting (zapasowa, `apps/hosting`):** strona + serwer kont w PHP. `.github/workflows/publish.yml`: testy → kontrola typów → build → test dymny → gałąź `strona` (dla VPS) → paczka (`npm run package -w @printcalc/hosting`: `apps/hosting/ftp` + `apps/app/dist`) jako artefakt → gdy w repozytorium są sekrety `FTP_HOST`, `FTP_USER`, `FTP_PASSWORD` – wgranie (`deploy.sh`: SFTP, a gdy go nie ma – FTP; niczego nie usuwa, strony HTML na końcu) i kontrola opublikowanej strony (`check-live.mjs`). `www/.htaccess`: adresy bez `.html`, strona 404, nagłówki pamięci podręcznej i bezpieczeństwa.
- **Stary adres** `sokol798.github.io/kalkulator-poligraficzny`: `apps/old-address` (przekierowanie każdego adresu z zachowaniem ścieżki, parametrów i `#`, wyłącznik starego service workera) publikuje ręcznie uruchamiany workflow `old-address.yml`. Dane zapisane w przeglądarce pod starym adresem nie przenoszą się (inna domena).

## 11. Konta i synchronizacja (od wersji 1.24.0)

Kalkulatory, przelicznik i poradniki działają bez konta, a dane zawsze są najpierw na urządzeniu. **Specyfikacja do druku, baza drukarni i historia obliczeń są tylko dla zalogowanych** – gdy konta są włączone (`MEMBERS_ONLY = ACCOUNTS_ENABLED` w `features/account/members.ts`; bez serwera kont nikt nie mógłby się zalogować, więc wtedy wszystko jest otwarte). Osoba niezalogowana widzi zamiast nich kartę `MembersGate` z przyciskiem logowania (link do specyfikacji zachowuje parametry w adresie i otwiera się po zalogowaniu), w menu – kłódki (`isMemberTool`), a „Zapisz w historii” i gwiazdka na karcie zlecenia otwierają okno logowania (`openMembersDialog` – po rejestracji zostaje na bieżącej stronie). Historię czyta się przez `useHistory()` / `useCurrentEntry()`, a zapis przechodzi przez `hasMemberAccess()` – wcześniejsze wpisy z urządzenia zostają w pamięci, są tylko ukryte do zalogowania. To blokada w interfejsie: dane drukarni są częścią plików strony, nie są chronione po stronie serwera.

**Profil (`/profil`) to jedno miejsce na wszystko, co „moje”** – cztery zakładki (`?tab=`): Profil (dane konta, synchronizacja, hasło, wylogowanie, usunięcie konta), Historia (`HistorySection`), Ustawienia (`SettingsBody embedded`) i Aktywność (podsumowanie i ostatnie obliczenia – liczone z danych, które już są na urządzeniu; serwer niczego nowego nie zbiera). Gdy konta są włączone, przycisk na dole menu bocznego otwiera profil (awatar z inicjałami albo ikona osoby) zamiast zębatki ustawień; strona `/settings` nadal działa (menu „⋯”). Osoba bez konta też wejdzie do profilu: Ustawienia działają bez logowania, pozostałe zakładki pokazują `MembersGate`. Wylogowanie, usunięcie konta i wygaśnięcie sesji na tej stronie przenoszą na `/logowanie`. Po zalogowaniu historia, własne formaty i arkusze oraz ustawienia są też na koncie i na pozostałych urządzeniach. Bieżące obliczenie (wpisane parametry) nie jest synchronizowane.

**Włączanie.** Adres serwera to zmienna `EXPO_PUBLIC_API_URL` ustawiana przy budowaniu (`.github/workflows/publish.yml`). Czyta ją aplikacja (`config/site.ts` → `API_URL`, `ACCOUNTS_ENABLED`), `postbuild-web.mjs` (dopisuje serwer do `connect-src` w CSP, zmienia opisy stron) i test dymny. Pusta = konta wyłączone: nie ma przycisków logowania, strona z niczym się nie łączy, dokumenty mają wariant „bez kont”. Przy włączaniu trzeba zmienić `SITE.legalDate`.

**Serwer (`apps/api`).** Celowo ogólny i stały: konta, sesje, profil oraz jeden nieprzezroczysty dokument JSON na konto z numerem wersji. Nie zna struktury danych aplikacji, więc zmiany w aplikacji rzadko wymagają jego aktualizacji.

- Hasła: scrypt (N = 2¹⁵, r = 8, p = 3) z solą, zapis `scrypt$N$r$p$sól$skrót`.
- Sesje: losowy klucz `ds_…` w nagłówku `Authorization: Bearer`, w bazie tylko SHA-256; ważność 60 dni od ostatniego użycia, najwyżej 20 na konto. Bez cookies – strona i serwer są w różnych domenach, a CORS wpuszcza tylko adresy z `ALLOWED_ORIGINS`.
- Zmiana hasła kończy pozostałe sesje, ustawienie hasła z linku – wszystkie. Link `…/nowe-haslo#kod=…` działa 60 minut i raz (w bazie tylko skrót kodu).
- Ograniczanie liczby prób (w pamięci): logowanie, rejestracja, kody e-mail, pytanie „czy konto istnieje”, przypomnienie hasła, zapis danych. Dziennik bez adresów e-mail i IP.
- Potwierdzanie adresu e-mail (od 1.30, serwer 1.3.0): kolejność e-mail → kod → hasło. Gdy serwer ma skrzynkę (`SMTP_HOST`) i `EMAIL_VERIFICATION` nie jest `off`, `POST /v1/auth/register/start { email }` wysyła 4-cyfrowy kod (15 minut, 5 prób, 3 kody na godzinę na adres), `POST /v1/auth/register/verify { email, code }` zwraca bilet (30 minut), a `POST /v1/auth/register` tworzy konto tylko z biletem (`400 verification_required` bez niego). Kody i bilety są wyłącznie w pamięci procesu. Bez skrzynki `start` odpowiada `{ verification: null }` i konto powstaje od razu. W aplikacji: krok `code` w `auth-flow.tsx` z polem `CodeBoxes` (`features/account/code-boxes.tsx` – 4 okienka nad jednym ukrytym polem: wklejanie, podpowiedź kodu, Backspace), odliczanie 30 s do ponownego wysłania. Serwer na hosting (`apps/hosting`) nie ma `start` (404) – aplikacja przechodzi wtedy od razu do hasła.
- Kraj z adresu IP (serwer 1.3.0, `apps/api/src/geo.ts`): baza „IP to Country Lite” (DB-IP.com, CC BY 4.0) pobierana raz w miesiącu do `dane/geo/kraje.csv.gz`, w pamięci jako posortowane tablice (IPv4 + górne 64 bity IPv6). Przy rejestracji, logowaniu i co godzinę przy używaniu sesji zapisuje się `users.country` (sam kod). `GEOIP=off` wyłącza, `GEOIP_FILE` – własny plik (testy).
- Zgłoszenia (`/zgloszenie`, `features/reports`): `POST /v1/reports` zapisuje w tabeli `reports` w `konta.db` (5/h i 20/dobę z adresu IP, najwyżej 5000 otwartych); załatwione usuwa `cleanup()` po 90 dniach. Gdy serwer nie ma zgłoszeń (`health.reports` ≠ true, np. PHP) albo konta są wyłączone, formularz otwiera program pocztowy. Tam prowadzą „Kontakt i zgłoszenia” w menu „⋯”, „Napisz do nas” i „Zgłoś drukarnię” w bazie drukarni (`?rodzaj=drukarnia`).
- Panel administratora (`/admin`, `features/admin`): konto z `users.is_admin = 1` (`cli.ts admin <e-mail>`; `publicUser` zwraca wtedy `admin: true`, a Profil i menu boczne pokazują link). Statystyki liczone w przeglądarce z listy kont (`admin-stats.ts`, testy `tests/admin-stats.test.mjs`): aktywność = ostatnie użycie sesji, „wracają” = konto użyte co najmniej dobę po założeniu. Zakładki: Przegląd (lista „wymaga uwagi”: zgłoszenia, poczta, kopia starsza niż 2 dni, baza krajów; kafelki Konta / Nowe w 7 dni / Aktywne w 7 dni / Wracają; nowe konta – linia z kropką na każdy dzień albo tydzień, 30 dni albo 12 tygodni; ostatnia aktywność kont; 5 krajów z największą liczbą kont; stan serwera z kropkami statusu), Konta (szukanie po e-mailu i nazwie, filtr kraju, Wszystkie/Aktywne/Nowe/Uśpione, sortowanie), Mapa (kartogram z `public/dane/mapa-swiata.json` – kontury Natural Earth 1:110m w odwzorowaniu Equal Earth, rysowane jako SVG w przeglądarce; niebieska skala w 5 progach + tabela krajów) i Zgłoszenia. Trasy `/v1/admin/*` sprawdzają uprawnienia na serwerze; strona ma `noindex`. Plik mapy leży w `dane/`, nie w `admin/`, bo katalog o nazwie strony psułby `try_files` w Caddy.
- `POST /v1/auth/lookup { email }` → `{ exists }` – pierwszy krok okna logowania. To, czy konto istnieje, zdradza już rejestracja („adres zajęty”), więc osobne pytanie nie ujawnia nic nowego; ma własny limit (30 na 15 minut z jednego adresu IP). Adres bez konta nie jest nigdzie zapisywany.
- Zapis danych z kontrolą wersji: `GET /v1/sync?since=rev` i `PUT /v1/sync { baseRev, data }`; gdy ktoś zapisał wcześniej, serwer odpowiada `409` z aktualnym dokumentem.
- Dane na dysku serwera (`DATA_DIR`, po instalatorze `/opt/drukstudio/dane`) w trzech katalogach: `uzytkownicy/konta.db` (konta, sesje, kody), `baza/dane.db` (dokumenty kont; plik dołączony przez `ATTACH`, więc dane konta usuwa `deleteUser`, a nie klucz obcy) i `kopia/` (kopia obu plików raz na dobę, robiona przez serwer i trzymana 30 dni).
- Lista tras i obsługa serwera: `apps/api/README.md`.
- **Wersja na zwykły hosting (`apps/hosting`, PHP + SQLite)** – te same trasy i odpowiedzi, więc aplikacja nie rozróżnia serwerów. Wariant zapasowy: strona drukstudio.site korzysta z serwera z `apps/api` na VPS. Katalog `ftp/` to szkielet układu na serwerze: `www/api` (kod), a obok `www` katalogi `uzytkownicy`, `baza`, `kopia`; pliki strony dokłada do `www` skrypt paczki. Różnice: hasła bcrypt, liczniki prób w pliku `uzytkownicy/limity.db` (skróty HMAC), e-maile funkcją `mail()`, porządki i kopia przy żądaniach (raz na godzinę / dobę). Test dymny przechodzi scenariusz kont z tym serwerem, gdy `ACCOUNTS_SERVER=php` (przy publikacji – `publish.yml` – idzie z serwerem z `apps/api`).

**Dokument konta (`features/account/sync-doc.ts`, czysta logika z testami w `apps/app/tests`).**

```
{ v: 1,
  settings: { <nazwa ustawienia>: { t, v } },      // każde ustawienie osobno
  formats | sheets | history: [ { id, t, v } | { id, t, del: 1 } ] }
```

- `t` = czas ostatniej zmiany. Przy łączeniu wygrywa nowszy wpis; przy równym czasie – usunięcie, a potem stałe, symetryczne rozstrzygnięcie, żeby wszystkie urządzenia doszły do tego samego wyniku.
- Usunięcie to wpis `del` („nagrobek”), dzięki czemu usunięta pozycja nie wraca z innego urządzenia; nagrobki znikają po 180 dniach.
- Ustawienia łączone są **pojedynczo** – zmiana motywu na nowym urządzeniu przed zalogowaniem nie nadpisuje danych firmy zapisanych na koncie.
- Historia ma limit 200 pozycji (najpierw oznaczone gwiazdką, potem najnowsze).

**Aplikacja (`features/account/`).**

- `auth-store.ts` – zustand + persist `printcalc-auth`: klucz sesji, dane konta, numer wersji dokumentu, czasy zmian (`stamps`), lista usunięć, znacznik „są niewysłane zmiany”.
- `sync.ts` – subskrybuje magazyn aplikacji i notuje czasy zmian (zawsze późniejsze od poprzednich, więc źle ustawiony zegar nie psuje kolejności); usunięcia zapisuje tylko przy zalogowanym koncie. Synchronizacja: po starcie, po zalogowaniu, 2 s po zmianie, po powrocie do karty lub sieci, co 5 minut i ręcznie. Przebieg: pobierz → połącz → zastosuj lokalnie → wyślij; przy `409` połącz jeszcze raz (do 5 prób). `401` = sesja wygasła: wylogowanie z komunikatem, dane na urządzeniu zostają.
- `auth-flow.tsx` – formularz z przełącznikiem „Zaloguj się | Zarejestruj się” (`initialMode`; okno: `openAuthDialog('register')`): logowanie – e-mail i hasło; rejestracja – e-mail → (gdy serwer potwierdza adresy) 4-cyfrowy kod z e-maila → hasło i zgody; komplet cyfr wysyła się sam, „Wyślij kod jeszcze raz” ponawia rejestrację. Adres z kontem (`/v1/auth/lookup` albo `email_taken`) przełącza na logowanie z podpowiedzią; gdy serwer nie zna `/v1/auth/lookup` (starsza wersja), istniejące konto wykrywa dopiero próba rejestracji.
- `auth-dialog.tsx` – to samo jako okno nad stroną: `openAuthDialog()`, zamknięcie przez ✕, zmianę ekranu i Escape (tylko gdy formularz jest pusty); kliknięcie obok okna go nie zamyka, żeby nie gubić wpisanych danych; fokus zostaje w oknie i wraca na przycisk, który je otworzył. Kursor od razu w polu e-mail tylko na urządzeniach z klawiaturą.
- Przyciski logowania i awatar pojawiają się dopiero po odczytaniu stanu konta z pamięci (`useAuthReady`), więc gotowy HTML ich nie zawiera i zalogowana osoba nie widzi przez chwilę „Zaloguj się”.
- `account-actions.ts` – sprawdzenie adresu, rejestracja, logowanie, wylogowanie, profil, hasło, usunięcie konta. Gdy na urządzeniu są dane innego konta (`dataOwner`, `dataOwnerEmail`), logowanie najpierw pyta o zgodę na ich usunięcie z urządzenia (`lib/confirm.ts`); odmowa cofa logowanie. Ten sam adres e-mail (konto założone od nowa) dołącza dane bez pytania. Wylogowanie z niewysłanymi zmianami pyta o potwierdzenie (`logout()` zwraca `'unsynced'`). „Usuń dane z tego urządzenia” przy zalogowanym koncie najpierw wylogowuje – inaczej usunięcie przeszłoby na konto.
- `api.ts` – `fetch` z limitem czasu i polskimi komunikatami błędów (`ApiError`); odpowiedź `401 unauthorized` na dowolne żądanie z kluczem bieżącej sesji wylogowuje urządzenie (`setSessionExpiredHandler`).
- Dwie karty przeglądarki: `watchOtherTabs()` w `sync.ts` słucha zdarzenia `storage` – bibliotekę, historię i ustawienia zapisane w innej karcie przejmuje od razu (bieżące obliczenie zostaje osobne w każdej karcie), a po zalogowaniu, wylogowaniu lub zmianie konta w innej karcie wczytuje stronę od nowa.

**Testy.** `apps/api/test` (konto, hasła, reset, synchronizacja, CORS, limity), `apps/app/tests/sync-doc.test.mjs` (łączenie danych) oraz scenariusz w przeglądarce `scripts/smoke-accounts.mjs`: test dymny uruchamia prawdziwy serwer kont na czas testu i przechodzi cały cykl na trzech „urządzeniach” (okno logowania z ekranu głównego, menu i ustawień, rejestracja, synchronizacja w obie strony, zmiana i reset hasła, wygasła sesja, usunięcie konta). Osobno `scripts/smoke-email-code.mjs`: rejestracja z 4-cyfrowym kodem na serwerze z udawaną skrzynką (błędny kod, ponowne wysłanie, poprawny kod). Uruchamia się, gdy ustawiono `EXPO_PUBLIC_API_URL`; bez niej test sprawdza, że kont nie widać.
