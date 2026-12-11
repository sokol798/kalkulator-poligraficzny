# DrukStudio

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo/drukstudio-logo-ciemne.png">
  <img src="docs/logo/drukstudio-logo.png" alt="DrukStudio – Poligrafia w jednym miejscu." width="380">
</picture>

**Poligrafia w jednym miejscu.**

DrukStudio (dawniej „Kalkulator poligraficzny”) to darmowe narzędzia dla drukarni i grafików: **kalkulator poligraficzny** (użytki na arkuszu, arkusze na nakład, naddatek, waga i koszt papieru, wycena z narzutem i VAT, karta zlecenia PDF), **kalkulator klasyczny**, **przelicznik** w folderach (jednostki, DPI ↔ piksele, waga i grubość papieru, grzbiet książki, m², skalowanie), **generator specyfikacji pliku do druku** i **baza drukarni** z kontaktem. Działa w przeglądarce, bez logowania, także offline; dane zostają na urządzeniu użytkownika. Dla chętnych jest **konto** (e-mail + hasło) z profilem i synchronizacją historii, własnych formatów, arkuszy i ustawień między urządzeniami – wymaga uruchomienia własnego serwera kont; gdy konta są włączone, specyfikacja do druku, baza drukarni i historia obliczeń są dostępne po zalogowaniu ([apps/api](./apps/api/README.md)).

**Strona:** https://drukstudio.site/

## Uruchomienie lokalne

```bash
npm install
npm test                   # testy: silnik obliczeń, łączenie danych, serwer kont
npm run typecheck          # TypeScript
npm run app:web            # serwer deweloperski
npm run app:export:web     # build produkcyjny → apps/app/dist (z meta, czcionkami, licencjami)
node apps/app/scripts/smoke-test.mjs   # test dymny gotowego buildu
```

Każdy push na `main` uruchamia testy, kontrolę typów, build i test dymny, publikuje gotową stronę na gałęzi `strona`, skąd serwer VPS pod `drukstudio.site` sam ją pobiera w ciągu 10 minut (`.github/workflows/publish.yml`, opis: [apps/api/README.md](./apps/api/README.md#strona-i-konta-pod-drukstudiosite)). Powstaje też paczka na zwykły hosting z FTP ([apps/hosting](./apps/hosting/README.md)).

## Publikacja

Gotowe teksty postów, odpowiedzi na pytania i lista kontrolna: [docs/PUBLIKACJA.md](./docs/PUBLIKACJA.md).

- Kontakt i dane właściciela: `apps/app/src/config/site.ts`.
- Regulamin i polityka prywatności: `apps/app/src/features/legal/legal-texts.ts`.
- Konta: adres serwera w `.github/workflows/publish.yml` (`EXPO_PUBLIC_API_URL`; pusty = konta wyłączone). Serwer kont działa na tym samym VPS co strona – [apps/api/README.md](./apps/api/README.md); wersja na zwykły hosting – [apps/hosting/README.md](./apps/hosting/README.md).
- Link do obliczenia: `poligraficzny?w=90&h=50&b=2&q=5000&s=sh-sra3&g=350&p=0.9` (starsze linki z adresu głównego nadal działają) (`apps/app/src/lib/calc-link.ts`).

## Struktura

```
packages/core           silnik obliczeń (TypeScript, testy Vitest)
apps/app                aplikacja Expo (web; kod gotowy też na iOS/Android)
apps/app/scripts        postbuild-web (meta, PWA, czcionki), licencje, test dymny
apps/api                serwer kont (Node.js + SQLite, Docker) – opcjonalny, na VPS
apps/hosting            serwer kont w wersji na zwykły hosting z FTP (PHP + SQLite)
docs/                   zrzuty ekranów i makiety
```

Opis architektury: [ARCHITECTURE.md](./ARCHITECTURE.md). Licencja: [LICENSE](./LICENSE) (wszelkie prawa zastrzeżone), komponenty zewnętrzne: [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

## Logo

Pliki logo są w [`docs/logo`](docs/logo): znak (SVG/PNG – biały, czarny i sam rysunek liniowy) oraz logo z nazwą (PNG, na jasne i ciemne tło). Znak to drukarka narysowana linią, w stylu ikon aplikacji.
