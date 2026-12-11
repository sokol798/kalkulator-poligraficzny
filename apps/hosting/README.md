# Serwer kont DrukStudio na zwykłym hostingu (FTP)

Wersja serwera kont dla hostingu z PHP i dostępem przez FTP (np. hosting OVH) – bez VPS, bez Dockera, bez osobnej bazy danych. Robi to samo co serwer z [apps/api](../api/README.md): konta (e-mail + hasło), profil i synchronizacja historii, formatów i ustawień między urządzeniami.

Katalog [`ftp/`](./ftp) to dokładnie to, co wgrywa się na serwer:

```
www/
  index.html        przekierowanie z adresu domeny do aplikacji
  api/              serwer kont (PHP) – adres: https://twojadomena/api
baza/               to, co konta zapisują: historia obliczeń, formaty, ustawienia
uzytkownicy/        konta: e-mail, nazwa, skrót hasła, sesje logowania
kopia/              kopie zapasowe – robią się same, raz na dobę, trzymane 30 dni
```

Katalogi `baza`, `uzytkownicy` i `kopia` leżą **obok** katalogu `www`, a nie w nim – dlatego nie da się ich otworzyć w przeglądarce.

## Czego potrzebujesz

- hostingu z PHP 8.0 lub nowszym i SQLite (hosting OVH ma oba),
- domeny podpiętej do tego hostingu, z włączonym certyfikatem SSL (adres zaczyna się od `https://`),
- dostępu do plików przez FTP.

## Wgranie – krok po kroku

1. **Certyfikat SSL.** W panelu OVH: **Hosting → twój hosting → zakładka „SSL”**. Jeśli przy Twojej domenie nie ma aktywnego certyfikatu, kliknij **Dodaj certyfikat** i wybierz darmowy **Let's Encrypt**. Aktywacja trwa od kilku minut do kilku godzin. Bez tego logowanie nie zadziała.
2. **Pliki.** Połącz się z hostingiem przez FTP (np. programem FileZilla; dane logowania są w panelu OVH: **Hosting → FTP-SSH**). Po połączeniu widzisz katalog `www`. Wgraj zawartość paczki tak, żeby katalogi `baza`, `uzytkownicy` i `kopia` znalazły się **obok** `www`, a zawartość `www` z paczki – w środku `www` na serwerze. Na pytanie o nadpisanie plików odpowiedz „tak”.
3. **Sprawdzenie.** Otwórz w przeglądarce `https://twojadomena/api/v1/health`. Poprawna odpowiedź zaczyna się od `{"ok":true`. Jeśli coś jest nie tak, zobaczysz komunikat po polsku z informacją, co poprawić.
4. **Włączenie kont na stronie.** Adres serwera (`https://twojadomena/api`) wpisuje się w ustawieniach publikacji strony – tak samo jak przy serwerze na VPS ([krok 6 w apps/api/README.md](../api/README.md#6-włączenie-kont-na-stronie)). Wtedy na stronie pojawia się **Zaloguj się**.

## Ustawienia

Plik `www/api/config.php`:

| Pozycja | Znaczenie |
| --- | --- |
| `allowed_origins` | strony, które mogą korzystać z kont (bez ukośnika na końcu) |
| `app_url` | adres aplikacji – trafia do linków w e-mailach |
| `mail_from` | nadawca e-maili z linkiem do nowego hasła; adres musi być w domenie podpiętej do hostingu. Pusty tekst wyłącza „Nie pamiętasz hasła?” |
| `mail_reply_to` | adres, na który trafi odpowiedź na taki e-mail |
| `registration` | `true` – każdy może założyć konto, `false` – tylko logowanie na istniejące konta |

Po zmianie wgraj plik ponownie przez FTP.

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

Wgraj ponownie katalog `www/api` z nowej paczki (bez `config.php`, jeśli zmieniałeś ustawienia). Katalogów `baza`, `uzytkownicy` i `kopia` nie ruszaj – dane zostają.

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

Test dymny aplikacji przechodzi cały scenariusz kont z tym serwerem, gdy ustawisz `ACCOUNTS_SERVER=php` (tak jest przy publikacji):

```bash
ACCOUNTS_SERVER=php EXPO_PUBLIC_API_URL=https://twojadomena/api node apps/app/scripts/smoke-test.mjs
```

Adresy i odpowiedzi są takie same jak w [apps/api](../api/README.md) – lista tras jest na początku pliku [`ftp/www/api/src/app.php`](./ftp/www/api/src/app.php).
