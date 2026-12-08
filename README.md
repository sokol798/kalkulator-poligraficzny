# DrukStudio

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo/drukstudio-logo-ciemne.png">
  <img src="docs/logo/drukstudio-logo.png" alt="DrukStudio – Poligrafia w jednym miejscu." width="380">
</picture>

**Poligrafia w jednym miejscu.**

DrukStudio (dawniej „Kalkulator poligraficzny”) to darmowe narzędzia dla drukarni i grafików: **kalkulator poligraficzny** (użytki na arkuszu, arkusze na nakład, naddatek, waga i koszt papieru, wycena z narzutem i VAT, porównanie nakładów, karta zlecenia PDF), **kalkulator klasyczny**, **przelicznik** w folderach (jednostki, DPI ↔ piksele, waga i grubość papieru, grzbiet książki, m², skalowanie), **generator specyfikacji pliku do druku** i **baza drukarni** z kontaktem. Działa w przeglądarce, bez logowania, także offline; dane zostają na urządzeniu użytkownika.

**Strona:** https://sokol798.github.io/kalkulator-poligraficzny/

## Uruchomienie lokalne

```bash
npm install
npm run core:test          # testy silnika obliczeń
npm run typecheck          # TypeScript
npm run app:web            # serwer deweloperski
npm run app:export:web     # build produkcyjny → apps/app/dist (z meta, czcionkami, licencjami)
node apps/app/scripts/smoke-test.mjs   # test dymny gotowego buildu
```

Każdy push na `main` uruchamia testy, kontrolę typów, build i test dymny, a następnie publikuje stronę na GitHub Pages (`.github/workflows/pages.yml`).

## Publikacja

Gotowe teksty postów, odpowiedzi na pytania i lista kontrolna: [docs/PUBLIKACJA.md](./docs/PUBLIKACJA.md).

- Kontakt i dane właściciela: `apps/app/src/config/site.ts`.
- Regulamin i polityka prywatności: `apps/app/src/features/legal/legal-texts.ts`.
- Link do obliczenia: `poligraficzny?w=90&h=50&b=2&q=5000&s=sh-sra3&g=350&p=0.9` (starsze linki z adresu głównego nadal działają) (`apps/app/src/lib/calc-link.ts`).

## Struktura

```
packages/core           silnik obliczeń (TypeScript, testy Vitest)
apps/app                aplikacja Expo (web; kod gotowy też na iOS/Android)
apps/app/scripts        postbuild-web (meta, PWA, czcionki), licencje, test dymny
docs/                   zrzuty ekranów i makiety
```

Opis architektury: [ARCHITECTURE.md](./ARCHITECTURE.md). Licencja: [LICENSE](./LICENSE) (wszelkie prawa zastrzeżone), komponenty zewnętrzne: [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

## Logo

Pliki logo są w [`docs/logo`](docs/logo): znak (SVG/PNG, wersja jasna, ciemna i jednobarwna) oraz logo z nazwą (PNG, jasne i ciemne). Znak to arkusz z zagiętym rogiem, litera „D” i pasek kontrolny CMYK.
