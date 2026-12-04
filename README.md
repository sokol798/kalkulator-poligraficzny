# Kalkulator poligraficzny

Darmowy kalkulator dla drukarni i grafików: ile użytków zmieści się na arkuszu, ile arkuszy potrzeba na nakład, naddatek, waga i koszt papieru, karta zlecenia (PDF). Działa w przeglądarce, bez logowania; dane zostają na urządzeniu użytkownika.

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

## Przed publikacją

- Uzupełnij adres e-mail w `apps/app/src/config/site.ts` (`contactEmail`). Bez niego dokumenty wskazują formularz zgłoszeń na GitHubie.
- Regulamin i polityka prywatności: `apps/app/src/features/legal/legal-texts.ts`.

## Struktura

```
packages/core           silnik obliczeń (TypeScript, testy Vitest)
apps/app                aplikacja Expo (web; kod gotowy też na iOS/Android)
apps/app/scripts        postbuild-web (meta, PWA, czcionki), licencje, test dymny
docs/                   zrzuty ekranów i makiety
```

Opis architektury: [ARCHITECTURE.md](./ARCHITECTURE.md). Licencja: [LICENSE](./LICENSE) (wszelkie prawa zastrzeżone), komponenty zewnętrzne: [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
