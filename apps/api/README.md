# DrukStudio na VPS: strona i serwer kont

Mały serwer, dzięki któremu w DrukStudio można **założyć konto, zalogować się (e-mail + hasło) i mieć swoje dane na kilku urządzeniach** – historię obliczeń, własne formaty i arkusze oraz ustawienia. Na VPS działa razem z samą stroną DrukStudio.

**https://drukstudio.site/ działa na VPS w OVH** – strona i serwer kont (`https://drukstudio.site/api`) na jednym serwerze: [Strona i konta pod drukstudio.site](#strona-i-konta-pod-drukstudiosite). Dalsza część opisuje też drugi tryb: sam serwer kont pod osobną subdomeną, np. `api.twojadomena.pl`.

- Jeden kontener Dockera z serwerem + drugi z Caddy, który sam załatwia certyfikat HTTPS.
- Baza danych to pliki SQLite na dysku serwera – nie trzeba instalować osobnej bazy. Dane leżą w trzech katalogach: `uzytkownicy`, `baza` i `kopia` ([Gdzie leżą dane](#gdzie-leżą-dane)).
- Kopia zapasowa robi się sama, raz na dobę.
- Hasła są przechowywane wyłącznie jako skrót (scrypt). Serwer nie używa cookies.

> **Masz zwykły hosting z FTP zamiast VPS?** Użyj wersji na hosting: [apps/hosting](../hosting/README.md) – te same konta, bez Dockera.

## Strona i konta pod drukstudio.site

1. **Adres domeny → VPS.** W panelu OVH: **Web Cloud → Nazwy domen → drukstudio.site → zakładka „Strefa DNS”**. Przy wpisach typu **A** dla `drukstudio.site` i `www.drukstudio.site` wybierz **„…” → Modyfikuj wpis** i jako cel wpisz adres IPv4 VPS (panel OVH: **Bare Metal Cloud → VPS → twój serwer → IPv4**). Wpisy typu **AAAA** dla tych nazw usuń. Zmiana rozchodzi się do godziny.
2. **Instalator.** Zaloguj się na VPS przez SSH i wklej:

```bash
curl -fsSL https://raw.githubusercontent.com/sokol798/kalkulator-poligraficzny/main/apps/api/install.sh | sudo bash -s -- drukstudio.site
```

Instalator sprawdza wpisy DNS (gdy wskazują jeszcze gdzie indziej – zatrzymuje się i pisze, co zmienić), instaluje Dockera, pobiera pliki do `/opt/drukstudio`, pobiera gotową stronę, uruchamia serwer kont i Caddy z certyfikatem HTTPS ([Caddyfile.strona](./Caddyfile.strona)) i na końcu sprawdza, czy `https://drukstudio.site/` i `https://drukstudio.site/api/v1/health` odpowiadają.

**Aktualizacje same.** Każda zmiana na `main`, która przejdzie testy, trafia na gałąź `strona` (zbudowana strona + numer wersji kodu). Serwer co 10 minut sprawdza tę gałąź ([update.sh](./update.sh), `systemctl list-timers drukstudio-aktualizacja.timer`): podmienia pliki strony, a gdy zmienił się serwer kont – przebudowuje go. Ręcznie: `sudo bash /opt/drukstudio/apps/api/update.sh`. Dziennik: `journalctl -u drukstudio-aktualizacja`. Danych (`/opt/drukstudio/dane`) aktualizacja nie rusza.

| Gdzie | Co |
| --- | --- |
| `/opt/drukstudio/strona/www` | pliki strony |
| `/opt/drukstudio/apps/api/.env` | ustawienia serwera kont (np. e-maile – [Ustawienia](#ustawienia-env)) |
| `/opt/drukstudio/dane` | konta, dane i kopie zapasowe ([Gdzie leżą dane](#gdzie-leżą-dane)) |

Serwer WWW (Caddy) nie prowadzi dziennika odwiedzin; serwer kont zapisuje w dzienniku datę, rodzaj i wynik żądania, bez adresów IP i e-maili (tak opisuje to polityka prywatności). Bez ustawionej skrzynki SMTP nie ma e-maili „ustaw nowe hasło” – link generuje wtedy polecenie `reset-link` ([Ktoś zapomniał hasła](#ktoś-zapomniał-hasła)).

## Czego potrzebujesz

- VPS z Ubuntu lub Debianem i dostępem przez SSH (wystarczy najmniejszy plan),
- własnej domeny (subdomenę `api` dodasz w kroku 1),
- wolnych portów 80 i 443 na serwerze. Jeśli działa już tam inna strona (nginx, Apache), zobacz [Serwer z działającą już stroną](#serwer-z-działającą-już-stroną).

## Najszybciej: jedno polecenie

1. **Subdomena.** W panelu OVH: **Domeny → twoja domena → Strefa DNS → Dodaj wpis → A**. Subdomena: `api`, cel: adres IP Twojego VPS (IPv4). Wpisu AAAA nie dodawaj.
2. **Instalator.** Zaloguj się na VPS przez SSH i wklej jedno polecenie – na końcu wpisz swoją subdomenę zamiast `api.twojadomena.pl`:

```bash
curl -fsSL https://raw.githubusercontent.com/sokol798/kalkulator-poligraficzny/main/apps/api/install.sh | sudo bash -s -- api.twojadomena.pl
```

Instalator ([install.sh](./install.sh)) sam instaluje Dockera i Gita, pobiera pliki do `/opt/drukstudio`, zapisuje ustawienia, uruchamia serwer z certyfikatem HTTPS i sprawdza, czy odpowiada. Jeśli czegoś brakuje (np. wpis DNS jeszcze nie działa albo porty 80/443 zajmuje inna strona), zatrzymuje się i pisze, co poprawić – wtedy po poprawce wklej to samo polecenie jeszcze raz. Niczego nie psuje: ponowne uruchomienie tylko aktualizuje serwer, konta i dane zostają.

3. **Adres.** Na końcu instalator wypisze `GOTOWE` i adres serwera, np. `https://api.twojadomena.pl`. Ten adres wpisuje się w ustawieniach strony ([krok 6 poniżej](#6-włączenie-kont-na-stronie)) – wtedy pojawia się na niej przycisk **Zaloguj się**.

Jeśli pojawi się `curl: command not found`, wykonaj najpierw `sudo apt-get install -y curl`.

## Uruchomienie ręcznie, krok po kroku

To samo, co robi instalator – dla tych, którzy wolą wykonać kroki samodzielnie.

### 1. Subdomena

W panelu OVH: **Domeny → twoja domena → Strefa DNS → Dodaj wpis → A**.

- Subdomena: `api`
- Cel: adres IP Twojego VPS (IPv4)

Wystarczy sam wpis A. Wpisu AAAA (IPv6) nie dodawaj – Docker domyślnie nie przekazuje serwerowi adresów IPv6 odwiedzających, przez co ograniczanie liczby prób logowania liczyłoby ich wszystkich razem.

Po kilku–kilkunastu minutach sprawdź na swoim komputerze, czy nazwa wskazuje na serwer:

```bash
ping api.twojadomena.pl
```

### 2. Docker na serwerze

Zaloguj się na VPS przez SSH i zainstaluj Dockera oraz Gita:

```bash
curl -fsSL https://get.docker.com | sudo sh
```

```bash
sudo apt-get install -y git
```

### 3. Pobranie plików

```bash
git clone https://github.com/sokol798/kalkulator-poligraficzny.git
```

```bash
cd kalkulator-poligraficzny/apps/api
```

### 4. Ustawienia

```bash
cp .env.example .env
```

```bash
nano .env
```

Wystarczy zmienić jedną linię – wpisz swoją subdomenę:

```
API_DOMAIN=api.twojadomena.pl
```

Resztę możesz zostawić. Zapis w nano: `Ctrl+O`, `Enter`, wyjście: `Ctrl+X`.

Plik `.env` zostaje tylko na serwerze. Nie wysyłaj go nikomu i nie dodawaj do repozytorium (Git go pomija).

### 5. Start

```bash
sudo docker compose up -d --build
```

Sprawdzenie (z dowolnego komputera – certyfikat HTTPS pojawia się zwykle w ciągu minuty):

```bash
curl https://api.twojadomena.pl/v1/health
```

Poprawna odpowiedź zaczyna się od `{"ok":true`.

Jeśli nie działa:

```bash
sudo docker compose ps
```

```bash
sudo docker compose logs --tail 50
```

Najczęstsze przyczyny: rekord DNS jeszcze się nie rozszedł, porty 80/443 są zamknięte w zaporze (`sudo ufw allow 80,443/tcp`) albo zajęte przez inny serwer WWW.

### 6. Włączenie kont na stronie

W pliku `.github/workflows/publish.yml` (w repozytorium) wpisz adres serwera:

```yaml
env:
  EXPO_PUBLIC_API_URL: 'https://api.twojadomena.pl'
```

oraz zmień datę dokumentów w `apps/app/src/config/site.ts` (`legalDate`) – po włączeniu kont regulamin i polityki mają dodatkowe punkty o koncie.

Po wysłaniu zmiany na `main` strona zbuduje się z kontami: na ekranie głównym i w menu pojawi się **Zaloguj się**, a w Ustawieniach – **Konto**.

## Codzienna obsługa

### Polecenie `drukstudio` (najprościej)

Po instalatorze na serwerze jest polecenie `drukstudio` – działa z każdego katalogu, samo prosi o hasło administratora (sudo), gdy jest potrzebne:

| Co | Polecenie |
| --- | --- |
| Czy wszystko działa (wersja, wysyłka e-maili, kopie, dysk) | `drukstudio stan` |
| Lista kont | `drukstudio konta` |
| Uprawnienia administratora / odebranie | `drukstudio admin adres@przyklad.pl` / `drukstudio admin-off adres@przyklad.pl` |
| Link do ustawienia nowego hasła | `drukstudio link-hasla adres@przyklad.pl` |
| Kopia zapasowa od ręki | `drukstudio kopia` |
| Przywrócenie kopii (bez nazwy – lista kopii) | `drukstudio przywroc` / `drukstudio przywroc NAZWA` / `drukstudio przywroc --zdalna` |
| Kopie poza serwerem – ustawienie, lista, wysyłka od ręki | `drukstudio kopia-zdalna ustaw` / `lista` / `wyslij` / `stan` / `wylacz` |
| Najnowsze kopie obu aplikacji w jednym pliku do pobrania na komputer | `drukstudio kopia-pobierz` |
| Dziennik serwera kont | `drukstudio logi` |
| Wysyłka e-maili (skrzynka) | `drukstudio poczta` (wyłączenie: `drukstudio poczta wylacz`) |
| Najnowsza wersja od razu | `drukstudio aktualizuj` |
| Raport porządku na serwerze – co gdzie leży, ile zajmuje, co można usunąć (niczego nie zmienia) | `drukstudio porzadek` |
| Bezpieczne sprzątanie (stare obrazy Dockera, dziennik, pobrane paczki systemu, paczka z przeprowadzki) – każdy krok po wpisaniu TAK | `drukstudio sprzataj` |
| Przeprowadzka na inny serwer | `drukstudio przeprowadzka spakuj` / `wznow` / `usun` |

Polecenie pojawia się samo przy instalacji i przy najbliższej automatycznej aktualizacji (skrót `/usr/local/bin/drukstudio` → `/opt/drukstudio/apps/api/drukstudio.sh`). `sprzataj` nie rusza danych kont ani innych aplikacji na serwerze; usuwa tylko obrazy Dockera, z których nie korzysta żaden kontener. Po każdej przebudowie serwera kont aktualizacja sama usuwa poprzedni obraz DrukStudio.

### Układ na serwerze

Wszystko, co należy do DrukStudio, jest w jednym katalogu – drugą aplikację na tym samym serwerze łatwo od niego odróżnić:

```
/opt/drukstudio/                     DrukStudio (kopia repozytorium, aktualizowana automatycznie)
├── apps/api/                        serwer kont + skrypty: drukstudio.sh, update.sh, poczta.sh, przeprowadzka.sh, kopia-zdalna.sh
│   └── .env                         ustawienia serwera kont (hasło skrzynki – tylko dla administratora)
├── dane/                            DANE – jedyne, czego nie da się odtworzyć
│   ├── uzytkownicy/konta.db         konta i sesje
│   ├── baza/dane.db                 zapisane obliczenia, formaty, ustawienia
│   ├── kopia/RRRR-MM-DD_GG-MM-SS/   kopie zapasowe (30 dni)
│   ├── przed-przywroceniem-…/       pliki sprzed „drukstudio przywroc” (do usunięcia, gdy wszystko działa)
│   └── geo/                         baza „adres IP → kraj” (pobierana co miesiąc)
└── strona/www/                      zbudowana strona (podmieniana przy aktualizacji)

/etc/caddy/drukstudio.caddy          adres drukstudio.site w Caddy (dołączony do /etc/caddy/Caddyfile jedną linią „import”)
/etc/systemd/system/drukstudio-aktualizacja.{service,timer}   aktualizacja co 10 minut
/etc/systemd/system/drukstudio-kopia-zdalna.{service,timer}   kopie poza serwer (codziennie ok. 4:20)
/etc/drukstudio/kopia-zdalna.conf    klucze do magazynu kopii i hasło szyfrowania (tylko dla administratora)
/usr/local/bin/drukstudio            polecenie drukstudio
Docker: obraz drukstudio-api, kontener api-api-1 (projekt „api”)
```

Druga aplikacja na tym serwerze, Opiekun App (Supabase w Dockerze + strona), ma własne polecenia: `drukstudio opiekun stan`, `drukstudio opiekun kopia` (zrzut bazy `pg_dumpall`, same dane `dane.sql.gz` i pliki do `/opt/opiekunapp/kopie`, 14 dni; trzy najnowsze kopie zostają zawsze), `drukstudio opiekun kopie-auto` (codziennie o 3:40), `drukstudio opiekun przywroc` ([Przywracanie](#przywracanie)) i `drukstudio opiekun przenies` – przenosi Supabase i stronę do `/opt/opiekunapp/{supabase,www}`, w starych miejscach zostawia dowiązania (Caddy i wgrywanie plików bez zmian), najpierw robi kopię, a gdy po przeniesieniu strona lub API nie odpowiada – cofa wszystko. Skrypt: `apps/api/opiekunapp.sh`. Przeprowadzka Opiekun App na nowy serwer (razem z DrukStudio): na starym `drukstudio opiekun spakuj` (kopia, zatrzymanie Supabase, paczka `~/opiekunapp-paczka.tar.gz` z plikami, surowymi danymi bazy, wolumenami Dockera, stroną i wpisami Caddy; rezygnacja: `drukstudio opiekun wznow`), na nowym `curl -fsSL https://raw.githubusercontent.com/sokol798/kalkulator-poligraficzny/main/apps/api/opiekunapp.sh | sudo bash -s -- wczytaj` (instaluje Dockera i Caddy, rozpakowuje do `/opt/opiekunapp`, uruchamia Supabase, zapisuje `/etc/caddy/opiekunapp.caddy`).

Każda inna aplikacja na serwerze powinna mieć podobnie własny katalog (np. `/opt/nazwa-aplikacji`) i własny plik w `/etc/caddy/`. `drukstudio porzadek` pokazuje, co dziś leży na serwerze i gdzie.

### Polecenia szczegółowe

Polecenia uruchamiaj na serwerze, w katalogu z plikami serwera: po instalatorze jest to `/opt/drukstudio/apps/api` (`cd /opt/drukstudio/apps/api`), po instalacji ręcznej – `kalkulator-poligraficzny/apps/api`.

| Co | Polecenie |
| --- | --- |
| Lista kont | `sudo docker compose exec api node src/cli.ts users` |
| Liczba kont i sesji | `sudo docker compose exec api node src/cli.ts stats` |
| Link do ustawienia nowego hasła | `sudo docker compose exec api node src/cli.ts reset-link adres@przyklad.pl` |
| Kopia danych jednego konta (JSON) | `sudo docker compose exec api node src/cli.ts export-user adres@przyklad.pl` |
| Usunięcie konta z danymi | `sudo docker compose exec api node src/cli.ts delete-user adres@przyklad.pl` |
| Kopia zapasowa od ręki | `sudo docker compose exec api node src/cli.ts backup` |
| Lista kopii zapasowych | `sudo docker compose exec api node src/cli.ts backups` |
| Wiadomość próbna (sprawdzenie skrzynki) | `sudo docker compose exec api node src/cli.ts test-mail adres@przyklad.pl` |
| Uprawnienia administratora (panel `/admin` na stronie) | `sudo docker compose exec api node src/cli.ts admin adres@przyklad.pl` |
| Odebranie uprawnień administratora | `sudo docker compose exec api node src/cli.ts admin-off adres@przyklad.pl` |
| Dziennik serwera | `sudo docker compose logs --tail 100 api` |
| Zatrzymanie / start | `sudo docker compose stop` / `sudo docker compose start` |

### Panel administratora

Na stronie jest panel `https://drukstudio.site/admin`: przegląd (liczby kont, aktywność, stan serwera, ostatnia kopia), lista kont (wyszukiwanie, filtry; przy koncie: zmiana nazwy, adresu e-mail i uprawnień, link do nowego hasła, wylogowanie, blokada z powodem i odblokowanie, usunięcie), mapa krajów, z których łączą się użytkownicy, i zgłoszenia z formularza „Kontakt i zgłoszenia” (`/zgloszenie`).

1. Załóż konto na stronie (albo zaloguj się na swoje).
2. Na serwerze nadaj mu uprawnienia: `drukstudio admin twoj@adres.pl` (albo `sudo docker compose exec api node src/cli.ts admin twoj@adres.pl` w katalogu `apps/api`).
3. Odśwież stronę – w Profilu i w menu bocznym pojawi się „Panel administratora”.

Panel działa z serwerem kont z tego katalogu (serwer na hosting, `apps/hosting`, go nie ma).

Zablokowane konto nie może się zalogować (przy próbie logowania widzi informację o blokadzie i powód), a jego sesje kończą się od razu; dane zostają. W liście `drukstudio konta` ma dopisek ZABLOKOWANE.

### Ktoś zapomniał hasła

- **Bez wysyłki e-maili (ustawienie domyślne):** uruchom `reset-link` z adresem konta i przekaż tej osobie wyświetlony link. Link działa 60 minut i tylko raz. Upewnij się, że rozmawiasz z właścicielem konta – np. odpisując na adres e-mail, na który konto jest założone.
- **Z wysyłką e-maili:** uruchom `sudo bash /opt/drukstudio/apps/api/poczta.sh`. Skrypt pyta o adres skrzynki i hasło (hasła nie widać podczas pisania), zapisuje je w `.env`, uruchamia ponownie serwer kont i wysyła wiadomość próbną; jeśli wysyłka się nie uda, przywraca poprzednie ustawienia. Na ekranie logowania zacznie działać „Nie pamiętasz hasła?”. Wyłączenie: `sudo bash /opt/drukstudio/apps/api/poczta.sh wylacz`.
  - **Gmail** (np. kontakt.drukstudio@gmail.com): konto Google musi mieć włączoną weryfikację dwuetapową; zamiast zwykłego hasła wpisuje się *hasło aplikacji* (16 liter) utworzone na stronie myaccount.google.com/apppasswords. Serwer: `smtp.gmail.com`, port 465 – skrypt ustawia to sam. Polityka prywatności opisuje wysyłkę przez Gmail.
  - **Inna skrzynka** (np. w OVH: serwer `ssl0.ovh.net`, port 465, login = pełny adres skrzynki): skrypt zapyta też o serwer SMTP. Wtedy zaktualizuj w polityce prywatności opis dostawcy poczty.
  - Ręcznie: te same dane w `.env` (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`), potem `sudo docker compose up -d --force-recreate api`.

### Gdzie leżą dane

Dane leżą na dysku serwera, w katalogu `dane` obok pobranych plików: po instalatorze jest to `/opt/drukstudio/dane`, po instalacji ręcznej – `kalkulator-poligraficzny/dane`. Katalogi tworzą się same przy pierwszym starcie.

| Katalog | Co w nim jest |
| --- | --- |
| `uzytkownicy` | konta: adres e-mail, nazwa, skrót hasła, sesje logowania (plik `konta.db`) |
| `baza` | to, co konta zapisują: historia obliczeń, własne formaty i arkusze, ustawienia (plik `dane.db`) |
| `kopia` | kopie zapasowe obu plików – osobny katalog na każdą kopię, nazwany datą i godziną (UTC), np. `2026-12-11_03-30-00` |

Zajrzeć do nich może tylko administrator serwera:

```bash
sudo ls -R /opt/drukstudio/dane
```

Plików `konta.db` i `dane.db` (oraz plików `-wal` i `-shm` obok nich) nie zmieniaj ani nie kopiuj ręcznie przy działającym serwerze – do kopiowania służy katalog `kopia`.

### Kopie zapasowe

Serwer sam robi kopię raz na dobę (pierwszą zaraz po starcie) i usuwa kopie starsze niż 30 dni – tyle obiecuje polityka prywatności. Niczego nie trzeba ustawiać. `drukstudio kopia` robi dodatkową kopię od ręki, np. przed większą zmianą.

Kopie leżą na tym samym dysku co dane, więc nie ochronią przed awarią całego serwera – do tego służą [kopie poza serwerem](#kopie-poza-serwerem).

### Kopie poza serwerem

Co noc (ok. 4:20) serwer wysyła najnowszą kopię DrukStudio (konta i dane) i Opiekun App (baza i pliki) do magazynu w chmurze zgodnego z S3. Kopie są szyfrowane **na serwerze**, zanim wyjdą – dostawca magazynu widzi tylko zaszyfrowane pliki. Kopie starsze niż 30 dni skrypt usuwa z magazynu sam (trzy najnowsze dni każdej aplikacji zostają zawsze). Skrypt: `apps/api/kopia-zdalna.sh`.

Wysyłka liczy się jako udana tylko wtedy, gdy do magazynu trafiła **świeża** kopia. Jeśli nowej kopii nie dało się zrobić (np. serwer kont nie działa), skrypt wysyła ostatnią, ale zgłasza błąd – widać go w `drukstudio stan`. Na nowym serwerze bez kont (po awarii starego) wysyłka DrukStudio czeka, aż przywrócisz dane (`drukstudio przywroc --zdalna`), żeby pusta baza nie stała się najnowszą kopią w magazynie.

**Jednorazowe ustawienie (ok. 15 minut):**

1. Panel OVHcloud → **Public Cloud** (jeśli nie masz projektu – utwórz go; płatność za zużycie, przy kilku MB kopii to grosze miesięcznie).
2. **Object Storage** → **Użytkownicy S3** (*S3 users*) → **Utwórz użytkownika**. Zapisz **klucz dostępu** (*Access key*) i **klucz tajny** (*Secret key*) – klucz tajny pokazuje się tylko raz.
3. **Object Storage** → **Utwórz kontener** (*Create Object Storage container*): typ **Standard (S3 API)**, region **Warszawa (WAW)**, nazwa np. `drukstudio-kopie-2026` (małe litery, cyfry, myślniki – nazwa musi być unikalna w całym OVH). Jako właściciela/użytkownika z dostępem wybierz użytkownika z punktu 2 (uprawnienia odczyt i zapis).
4. Na serwerze:

```bash
drukstudio kopia-zdalna ustaw
```

Skrypt pyta o adres magazynu (Enter = OVH Warszawa), region (Enter = `waw`), nazwę kontenera, oba klucze i **hasło szyfrowania** (co najmniej 12 znaków, dwa razy). Hasło szyfrowania **zapisz poza serwerem** (menedżer haseł, kartka w sejfie): bez niego kopii nie da się otworzyć – a kopie poza serwerem są potrzebne właśnie wtedy, gdy serwera już nie ma. Skrypt sprawdza zapis, włącza codzienną wysyłkę i od razu wysyła pierwszą kopię.

Inny dostawca (Backblaze B2, Cloudflare R2, Scaleway…) też zadziała: podaj jego adres S3 (*endpoint*) i region. Wybierz region w UE – polityka prywatności musi podawać, gdzie leży kopia. **Gdy `drukstudio stan` pokaże, że kopia działa, wpisz dostawcę i miejsce w `SITE.offsiteBackup` (`apps/app/src/config/site.ts`) i zmień `legalDate`** – dopiero wtedy polityka wspomni o tej kopii.

| Co | Polecenie |
| --- | --- |
| Kopie w magazynie | `drukstudio kopia-zdalna lista` |
| Wysyłka od ręki | `drukstudio kopia-zdalna wyslij` |
| Ostatnia udana wysyłka, ostatni błąd (pokazuje to też `drukstudio stan`; ponad 36 godzin bez wysyłki = ostrzeżenie) | `drukstudio kopia-zdalna stan` |
| Wyłączenie codziennej wysyłki | `drukstudio kopia-zdalna wylacz` |
| Najnowsze kopie obu aplikacji w jednym pliku – do pobrania na własny komputer (polecenie `scp` wypisuje się na końcu) | `drukstudio kopia-pobierz` |

Po przeprowadzce na nowy serwer uruchom tam `drukstudio kopia-zdalna ustaw` z **tym samym** kontenerem, kluczami i hasłem szyfrowania – wtedy stare kopie w magazynie dalej da się odczytać. `drukstudio przeprowadzka usun` wyłącza wysyłkę na starym serwerze i usuwa z niego klucze.

### Przywracanie

**DrukStudio** (konta i zapisane dane):

```bash
drukstudio przywroc
```

pokazuje kopie na serwerze (godziny w UTC). Potem:

```bash
drukstudio przywroc 2026-12-18_03-30-00
```

albo – gdy kopii na serwerze nie ma (np. nowy serwer po awarii) – najnowsza kopia z magazynu (lub z podanego dnia):

```bash
drukstudio przywroc --zdalna
```

Skrypt sprawdza, czy pliki kopii są całe, pyta o potwierdzenie (TAK), zatrzymuje serwer kont, odkłada obecne pliki do `dane/przed-przywroceniem-…`, wstawia kopię i uruchamia serwer. Gdy serwer nie ruszy – sam wraca do stanu sprzed przywracania. Osoby zalogowane po zrobieniu kopii muszą zalogować się ponownie.

**Opiekun App** (użytkownicy, tabele aplikacji w schemacie `public`, opisy plików i same przesłane pliki):

```bash
drukstudio opiekun przywroc
```

```bash
drukstudio opiekun przywroc NAZWA
```

(albo `drukstudio opiekun przywroc --zdalna [RRRR-MM-DD]`). Najpierw powstaje kopia obecnego stanu (jej nazwa wypisuje się na końcu – tym samym poleceniem można przywracanie cofnąć). Dane wczytują się w jednej transakcji z wyłączonymi wyzwalaczami, a na końcu liczba wierszy w każdej tabeli jest porównywana z kopią – gdy cokolwiek się nie zgadza (np. od czasu kopii zmieniła się struktura tabel), baza zostaje bez zmian. Przywracanie działa na **działającej** instalacji Supabase; kopie sprzed wersji z `dane.sql.gz` (18 grudnia 2026) tym poleceniem się nie przywrócą. Pełny zrzut `baza.sql.gz` (`pg_dumpall`) i pliki `pliki.tar.gz` są w każdej kopii – odtworzenie całej instalacji Supabase na nowym serwerze z samych kopii wymaga ręcznej pracy; na przeprowadzkę służy `drukstudio opiekun spakuj` / `wczytaj`.

### Aktualizacja serwera

W trybie „strona i konta” (drukstudio.site) serwer aktualizuje się sam – [opis wyżej](#strona-i-konta-pod-drukstudiosite). Sam serwer kont: wystarczy wkleić to samo polecenie co przy instalacji. Ręcznie:

```bash
git pull
```

```bash
sudo docker compose up -d --build
```

Dane kont zostają – leżą w katalogu `dane` na dysku serwera, a nie w kontenerze. Nie usuwaj tego katalogu.

### Przeprowadzka na inny serwer

Konta (z hasłami – działają dalej bez zmian), sesje i zapisane dane przenosi skrypt [przeprowadzka.sh](./przeprowadzka.sh):

1. Na **starym** serwerze: `curl -fsSL https://raw.githubusercontent.com/sokol798/kalkulator-poligraficzny/main/apps/api/przeprowadzka.sh | sudo bash -s -- spakuj` – zatrzymuje serwer kont (strona dalej działa) i automatyczne aktualizacje, pakuje katalogi `uzytkownicy` i `baza` do `~/drukstudio-dane.tar.gz` i pokazuje liczbę kont.
2. Plik trzeba skopiować do katalogu domowego na **nowym** serwerze (np. `scp` przez własny komputer).
3. Wpisy DNS domeny → adres nowego serwera.
4. Na **nowym** serwerze: zwykły instalator. Gdy w katalogu domowym leży `drukstudio-dane.tar.gz`, a na serwerze nie ma jeszcze kont, wczytuje go przed pierwszym startem, pokazuje liczbę przeniesionych kont i usuwa plik. Paczka może zawierać tylko pliki z katalogów `uzytkownicy` i `baza`. Inną ścieżkę wskazuje zmienna `DRUKSTUDIO_DANE`.
5. Na **starym** serwerze, gdy nowy działa: `... | sudo bash -s -- usun` – usuwa DrukStudio (kontenery, pliki, dane, wpis w Caddy). Odmawia, dopóki domena wskazuje na stary serwer albo nowy nie odpowiada. Przed potwierdzeniem pokazuje, ile kont było na starym serwerze – porównaj to z wynikiem `drukstudio konta` na nowym. Ostatnią kopię kont zostawia w `~/drukstudio-ostatnia-kopia.tar.gz`.

Rezygnacja po kroku 1: `... | sudo bash -s -- wznow` (serwer kont i aktualizacje znów działają). Ustawień poczty (`SMTP_*`) paczka nie zawiera – na nowym serwerze ustawia się je ponownie skryptem `poczta.sh`.

### Zamknięcie rejestracji

Ustaw w `.env` `REGISTRATION=closed` i uruchom `sudo docker compose up -d`. Istniejące konta działają dalej, nowych nie da się założyć.

## Serwer z działającą już stroną

**Caddy zainstalowany na serwerze (np. z innymi stronami)** – instalator w trybie `drukstudio.site` robi wszystko sam: uruchamia serwer kont lokalnie (`127.0.0.1:8787`, `COMPOSE_FILE` w `.env`), zapisuje stronę DrukStudio jako `/etc/caddy/drukstudio.caddy` (wzór: [Caddyfile.system](./Caddyfile.system)) i dopisuje do `/etc/caddy/Caddyfile` jedną linię `import /etc/caddy/drukstudio.caddy`. Przed włączeniem sprawdza całą konfigurację (`caddy validate`); jeśli Caddy jej nie przyjmie, przywraca poprzednią – pozostałe strony działają bez przerwy. Kopia pliku sprzed zmiany: `/etc/caddy/Caddyfile.przed-drukstudio`. Aktualizacje (`update.sh`) odświeżają `/etc/caddy/drukstudio.caddy` tak samo.

Jeśli porty 80/443 zajmuje nginx albo Apache, uruchom sam serwer kont (bez Caddy), z dodatkowym plikiem, który wystawia go lokalnie:

```bash
sudo docker compose -f docker-compose.yml -f docker-compose.nginx.yml up -d --build api
```

Tych samych dwóch opcji `-f` używaj potem przy każdym poleceniu `docker compose` (aktualizacja, `exec`, `logs`).

Serwer słucha wtedy tylko lokalnie, na `127.0.0.1:8787`. W swoim serwerze WWW dodaj stronę dla subdomeny, która przekazuje ruch dalej. Przykład dla nginx (certyfikat np. z `certbot --nginx -d api.twojadomena.pl`):

```nginx
server {
    server_name api.twojadomena.pl;
    location / {
        proxy_pass http://127.0.0.1:8787;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $remote_addr;
        client_max_body_size 2m;
    }
}
```

Nagłówek `X-Forwarded-For` jest potrzebny, żeby ograniczanie liczby prób logowania liczyło próby osobno dla każdego adresu IP.

## Ustawienia (`.env`)

| Zmienna | Znaczenie | Domyślnie |
| --- | --- | --- |
| `API_DOMAIN` | subdomena serwera kont (dla Caddy) | – (wymagana) |
| `ALLOWED_ORIGINS` | strony, które mogą korzystać z kont (po przecinku, bez `/` na końcu) | `https://drukstudio.site` |
| `APP_URL` | adres aplikacji – do linków „ustaw nowe hasło” | `https://drukstudio.site/` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | skrzynka do wysyłki linków; puste `SMTP_HOST` = bez e-maili | puste |
| `REGISTRATION` | `open` – każdy może założyć konto, `closed` – tylko logowanie | `open` |
| `EMAIL_VERIFICATION` | potwierdzanie adresu e-mail 4-cyfrowym kodem przy zakładaniu konta; działa tylko z ustawioną skrzynką (`SMTP_HOST`); `off` – wyłączone | `on` |
| `GEOIP` | kraj użytkownika z adresu IP (do mapy w panelu); `off` – wyłączone. Serwer pobiera raz w miesiącu bezpłatną bazę „IP to Country Lite” z DB-IP.com (licencja CC BY 4.0) do `dane/geo` | `on` |
| `GEOIP_FILE` | własny plik bazy krajów (CSV `początek,koniec,kraj`, może być `.gz`) zamiast pobierania | puste |
| `MAX_DOC_KB` | największy rozmiar danych jednego konta | `1024` |

Gdy strona DrukStudio przeniesie się pod własną domenę, dopisz jej adres do `ALLOWED_ORIGINS` i zmień `APP_URL`.

## Co serwer przechowuje

- konto: adres e-mail, nazwa (opcjonalna), skrót hasła, daty utworzenia i zmiany,
- sesje: skrót klucza logowania, daty utworzenia i ostatniego użycia (sesja wygasa po 60 dniach bez używania; najwyżej 20 na konto),
- dane do synchronizacji: jeden dokument JSON na konto (ustawienia, własne formaty i arkusze, historia),
- jednorazowe kody do ustawienia hasła (tylko skrót, 60 minut),
- kraj, z którego konto ostatnio się łączyło (sam dwuliterowy kod, np. `PL` – bez adresu IP),
- zgłoszenia z formularza: rodzaj, treść, adres do odpowiedzi (opcjonalny), strona, data, powiązanie z kontem; załatwione znikają po 90 dniach.

Kod z e-maila przy zakładaniu konta (adres i 4-cyfrowy kod – najwyżej 15 minut i 5 prób wpisania), a po jego wpisaniu „bilet” na dokończenie rejestracji (30 minut) są tylko w pamięci serwera: nie trafiają do bazy ani do kopii, a po ponownym uruchomieniu serwera wystarczy poprosić o nowy kod.

Konta, sesje i kody są w katalogu `uzytkownicy`, dane do synchronizacji – w katalogu `baza`, a kopie obu – w katalogu `kopia`, najwyżej 30 dni ([Gdzie leżą dane](#gdzie-leżą-dane)).

Kraj ustala lokalna baza w `dane/geo` – adres IP nie jest nigdzie wysyłany ani zapisywany. Adresy IP – a przy logowaniu, wysyłce kodu i prośbie o nowe hasło także wpisany adres e-mail – służą do ograniczania liczby prób: liczniki istnieją tylko w pamięci, wygasają najpóźniej po godzinie, serwer usuwa je wtedy w ciągu minuty i nie trafiają do bazy. Dziennik serwera nie zawiera adresów e-mail ani IP i ma stały, mały rozmiar (3 pliki po 10 MB).

## Zabezpieczenia w skrócie

- Hasła: scrypt z solą. Hasło wybiera użytkownik – bez wymagań co do długości i złożoności (odrzucane jest tylko puste i dłuższe niż 200 znaków); przed zgadywaniem chronią limity prób logowania.
- Logowanie: najwyżej 10 prób na konto z jednego adresu IP na 15 minut i 50 prób na konto na godzinę łącznie; rejestracja – 10 kodów na godzinę z jednego adresu IP, 3 kody na godzinę na jeden adres e-mail, 5 prób wpisania jednego kodu; zgłoszenia – 5 na godzinę i 20 na dobę z jednego adresu; pytanie „czy konto z tym e-mailem istnieje” (pierwszy krok okna logowania) – 30 na 15 minut z jednego adresu.
- Zmiana hasła wylogowuje pozostałe urządzenia; ustawienie hasła z linku – wszystkie. Linki działają 60 minut i tylko raz.
- Z kont mogą korzystać tylko strony z `ALLOWED_ORIGINS`; serwer nie używa cookies.
- Kontener działa bez uprawnień administratora, a serwer kont nie jest wystawiony do internetu bezpośrednio – tylko przez HTTPS.

## Dla programistów

Serwer nie ma etapu budowania – Node.js (≥ 22.18) uruchamia pliki TypeScript bezpośrednio. Jedyna zależność to `nodemailer`.

```bash
npm test
```

```bash
npm run typecheck
```

Lokalnie, razem z aplikacją:

```bash
DATA_DIR=./data ALLOWED_ORIGINS=http://localhost:8081 APP_URL=http://localhost:8081/ npm start
```

```bash
EXPO_PUBLIC_API_URL=http://localhost:8787 npm run web -w @printcalc/app
```

### API

Wszystkie żądania i odpowiedzi to JSON. Po zalogowaniu klient wysyła nagłówek `Authorization: Bearer <token>`.

| Metoda i ścieżka | Opis |
| --- | --- |
| `GET /v1/health` | stan serwera, czy rejestracja, wysyłka e-maili, potwierdzanie adresu kodem i zgłoszenia (`reports`) są włączone |
| `POST /v1/auth/lookup` | `{ email }` → `{ exists }` – pierwszy krok okna logowania: czy pokazać hasło, czy zakładanie konta |
| `POST /v1/auth/register/start` | `{ email }` → z wysyłką e-maili: `202 { verification }` – na adres idzie 4-cyfrowy kod; bez wysyłki: `200 { verification: null }`; `409 email_taken` |
| `POST /v1/auth/register/verify` | `{ email, code }` → `{ ticket, expiresInMinutes: 30 }`; `400 wrong_code` (z `attemptsLeft`) albo `400 code_expired` |
| `POST /v1/auth/register` | `{ email, password, name?, ticket? }` → `201 { token, user }`; gdy serwer potwierdza adresy, bez ważnego biletu `400 verification_required` |
| `POST /v1/auth/login` | `{ email, password }` → `{ token, user }` |
| `POST /v1/auth/logout`, `POST /v1/auth/logout-all` | koniec sesji (tej / wszystkich) |
| `POST /v1/auth/forgot` | `{ email }` – wysyła link (gdy ustawiono SMTP) |
| `POST /v1/auth/reset` | `{ token, password }` – nowe hasło, kończy wszystkie sesje |
| `GET /v1/me`, `PATCH /v1/me` | profil; zmiana nazwy `{ name }` |
| `POST /v1/me/password` | `{ currentPassword, newPassword }` – kończy pozostałe sesje |
| `POST /v1/me/delete` | `{ password }` – usuwa konto z danymi |
| `GET /v1/sync?since=<rev>` | dokument konta `{ rev, data }` albo `{ rev, unchanged: true }` |
| `PUT /v1/sync` | `{ baseRev, data }` → `{ rev }`; `409 conflict` z aktualnym dokumentem, gdy ktoś zapisał wcześniej |
| `POST /v1/reports` | `{ kind: blad\|drukarnia\|pomysl\|inne, message, contact?, page? }` → `201` – zgłoszenie z formularza (z kontem albo bez) |
| `GET /v1/admin/summary` | panel: liczby, kraje, stan serwera (tylko konto z uprawnieniami – `cli.ts admin`) |
| `GET /v1/admin/users` | panel: lista kont (bez haseł i treści danych) |
| `POST /v1/admin/users/reset-link`, `…/logout`, `…/delete` | `{ id }` – link do hasła, wylogowanie wszędzie; usunięcie wymaga `confirm` = adres e-mail konta |
| `GET /v1/admin/reports?status=open\|closed`, `POST /v1/admin/reports/status`, `…/delete` | panel: zgłoszenia |

Serwer nie zagląda do dokumentu – łączeniem zmian z kilku urządzeń zajmuje się aplikacja (`apps/app/src/features/account/sync-doc.ts`). Dzięki temu zmiany w aplikacji rzadko wymagają aktualizacji serwera.
