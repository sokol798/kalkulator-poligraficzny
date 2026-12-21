# DrukStudio na zwykłym hostingu (FTP)

Zapasowa wersja DrukStudio na zwykły hosting z PHP i dostępem przez FTP – bez VPS, bez Dockera, bez osobnej bazy danych. **Strona https://drukstudio.site/ działa na VPS – [apps/api](../api/README.md#strona-i-konta-pod-drukstudiosite)**; ta wersja przyda się przy przenosinach na hosting współdzielony (wtedy trzeba też zmienić punkt „Hosting” w polityce prywatności – dostawca prowadzi tam własne dzienniki). Serwer kont robi to samo co wersja z [apps/api](../api/README.md): konta (e-mail + hasło), profil i synchronizacja historii, formatów i ustawień między urządzeniami.

Na serwerze leży to:

```
www/                strona DrukStudio (pliki z apps/app/dist) + .htaccess
  api/              serwer kont (PHP) – adres: https://drukstudio.site/api
baza/               to, co konta zapisują: historia obliczeń, formaty, ustawienia
uzytkownicy/        konta: e-mail, nazwa, skrót hasła, sesje logowania
kopia/              kopie zapasowe – robią się same, raz na dobę, trzymane 30 dni
```

Katalogi `baza`, `uzytkownicy` i `kopia` leżą **obok** katalogu `www`, a nie w nim – dlatego nie da się ich otworzyć w przeglądarce.

Katalog [`ftp/`](./ftp) w repozytorium to szkielet tego układu (serwer kont, ustawienia, puste katalogi danych). Pliki strony dokłada skrypt paczki.

## Czego potrzebujesz

- hostingu z PHP 8.0 lub nowszym i SQLite (hosting OVH ma oba),
- domeny podpiętej do tego hostingu, z włączonym certyfikatem SSL (adres zaczyna się od `https://`),
- dostępu do plików przez FTP albo SFTP.

## Paczka

```bash
EXPO_PUBLIC_API_URL=https://drukstudio.site/api npm run app:export:web   # strona → apps/app/dist
npm run package -w @printcalc/hosting                                   # → apps/hosting/paczka/drukstudio-hosting(.zip)
```

Paczka powstaje też przy każdej publikacji (`.github/workflows/publish.yml`) i jest do pobrania z artefaktów przebiegu (`drukstudio-hosting`).

## Wgrywanie automatyczne (zalecane)

W ustawieniach repozytorium na GitHubie: **Settings → Secrets and variables → Actions → New repository secret** dodaj trzy sekrety (dane są w panelu OVH: **Hosting → FTP-SSH**):

| Nazwa | Wartość |
| --- | --- |
| `FTP_HOST` | adres serwera FTP, np. `ftp.cluster029.hosting.ovh.net` |
| `FTP_USER` | nazwa użytkownika FTP |
| `FTP_PASSWORD` | hasło FTP |

Od tej chwili każda zmiana na `main` po przejściu testów sama trafia na hosting: `scripts/deploy.sh` łączy się przez SFTP (a gdy hosting go nie ma – przez FTP), wgrywa pliki i niczego nie usuwa, a `scripts/check-live.mjs` sprawdza, czy strona i serwer kont odpowiadają. Haseł nie wpisuje się nigdzie indziej – nie ma ich w repozytorium ani w dziennikach.

## Wgrywanie ręczne

1. **Certyfikat SSL.** W panelu OVH: **Hosting → twój hosting → zakładka „SSL”** (lub „Multisite”). Jeśli przy domenie nie ma aktywnego certyfikatu, włącz darmowy **Let's Encrypt**. Bez tego strona i logowanie nie zadziałają.
2. **Pliki.** Połącz się z hostingiem przez FTP (np. programem FileZilla). Po połączeniu widzisz katalog `www`. Wgraj zawartość paczki tak, żeby katalogi `baza`, `uzytkownicy` i `kopia` znalazły się **obok** `www`, a zawartość `www` z paczki – w środku `www` na serwerze. Na pytanie o nadpisanie plików odpowiedz „tak”. Niczego nie usuwaj.
3. **Sprawdzenie.** `https://drukstudio.site/` otwiera DrukStudio, a `https://drukstudio.site/api/v1/health` odpowiada tekstem zaczynającym się od `{"ok":true`. Jeśli coś jest nie tak z serwerem kont, zobaczysz komunikat po polsku z informacją, co poprawić. To samo sprawdza `node apps/hosting/scripts/check-live.mjs`.

## Stary adres

Wcześniej strona działała pod `sokol798.github.io/kalkulator-poligraficzny`. Po uruchomieniu nowej domeny stary adres wyłącza ręcznie uruchamiany workflow **„Wyłącz stary adres”** (`.github/workflows/old-address.yml`): publikuje pliki z [apps/old-address](../old-address), które każdy stary link przenoszą na `drukstudio.site`.

## Ustawienia

Plik `www/api/config.php`:

| Pozycja | Znaczenie |
| --- | --- |
| `allowed_origins` | strony, które mogą korzystać z kont (bez ukośnika na końcu) |
| `app_url` | adres aplikacji – trafia do linków w e-mailach |
| `mail_from` | nadawca e-maili z linkiem do nowego hasła; adres musi być w domenie podpiętej do hostingu. Pusty tekst wyłącza „Nie pamiętasz hasła?” |
| `mail_reply_to` | adres, na który trafi odpowiedź na taki e-mail |
| `registration` | `true` – każdy może założyć konto, `false` – tylko logowanie na istniejące konta |

Plik zmienia się w repozytorium; trafia na serwer z kolejną paczką.

## Dane i kopie zapasowe

| Katalog | Co w nim jest |
| --- | --- |
| `uzytkownicy` | `konta.db` – konta, sesje (tylko skrót klucza), jednorazowe kody do ustawienia hasła; `limity.db` – liczniki prób logowania (same skróty, bez adresów IP i e-maili) |
| `baza` | `dane.db` – dane zapisane przez konta |
| `kopia` | kopie obu plików, osobny katalog na każdą kopię, nazwany datą i godziną (UTC), np. `2026-12-11_03-30-00` |

Kopia robi się sama, najwyżej raz na dobę – przy pierwszym żądaniu do serwera po upływie doby. Kopie starsze niż 30 dni są usuwane (tyle obiecuje polityka prywatności). Kopie leżą na tym samym hostingu co dane; jeśli pobierasz je też na swój komputer, usuwaj je tam po 30 dniach.

**Przywrócenie kopii:** przez FTP usuń `uzytkownicy/konta.db` i `baza/dane.db`, a w ich miejsce wgraj `konta.db` i `dane.db` z wybranego katalogu kopii.

Plików `.db` nie zmieniaj ręcznie i nie pobieraj „na żywo” jako kopii – do tego służy katalog `kopia`.

## Aktualizacja

Nową paczkę wgrywa się tak samo, na stare pliki (przy wgrywaniu automatycznym dzieje się to samo). Niczego nie usuwaj: w katalogach `baza`, `uzytkownicy` i `kopia` są dane, a stare pliki w `www/_expo` pozwalają działać kartom otwartym przed aktualizacją. Ustawienia serwera kont zmienia się w repozytorium (`ftp/www/api/config.php`), nie na serwerze – kolejna paczka nadpisuje ten plik.

## Różnice względem serwera z apps/api

- Hasła: bcrypt (koszt 11) na skrócie SHA-256 hasła, zamiast scrypt. Baz z jednego serwera nie przenosi się na drugi.
- Liczniki prób są w pliku `uzytkownicy/limity.db` (PHP nie ma pamięci między żądaniami). Kluczem jest skrót HMAC z losowym sekretem serwera; wygasłe liczniki usuwa każde kolejne liczenie.
- E-maile wysyła funkcja `mail()` hostingu – bez ustawień SMTP.
- Porządki (wygasłe sesje i kody) i kopia zapasowa uruchamiają się przy żądaniach, najwyżej raz na godzinę.
- Nie ma poleceń administratora (`users`, `reset-link` itd.) – hosting nie ma konsoli.

## Dla programistów

Testy uruchamiają serwer na wbudowanym serwerze PHP, w kopii katalogu `ftp/` (potrzebne PHP 8 z `pdo_sqlite`; bez PHP testy są pomijane, a przy publikacji – wymagane):

```bash
npm test -w @printcalc/hosting
```

Test dymny aplikacji przechodzi cały scenariusz kont z tym serwerem, gdy ustawisz `ACCOUNTS_SERVER=php` (przy publikacji test idzie z serwerem z `apps/api`, bo to on działa na drukstudio.site):

```bash
ACCOUNTS_SERVER=php EXPO_PUBLIC_API_URL=https://twojadomena/api node apps/app/scripts/smoke-test.mjs
```

Adresy i odpowiedzi są takie same jak w [apps/api](../api/README.md) – lista tras jest na początku pliku [`ftp/www/api/src/app.php`](./ftp/www/api/src/app.php).
