#!/usr/bin/env bash
# Polecenie „drukstudio” – wszystkie czynności przy DrukStudio na serwerze w jednym miejscu, bez pamiętania ścieżek.
# Aktualizacja (update.sh) zakłada skrót /usr/local/bin/drukstudio → ten plik. Użycie:  drukstudio  (pomoc)
#
#   drukstudio stan                     wersja, czy działa, miejsce na dysku, ostatnia kopia
#   drukstudio konta                    lista kont
#   drukstudio admin ADRES              uprawnienia administratora (panel /admin)
#   drukstudio admin-off ADRES          odebranie uprawnień
#   drukstudio link-hasla ADRES         jednorazowy link do ustawienia nowego hasła
#   drukstudio kopia                    kopia zapasowa od ręki
#   drukstudio przywroc [NAZWA|--zdalna [DZIEŃ]]   przywrócenie kont i danych z kopii (lokalnej albo spoza serwera)
#   drukstudio kopia-zdalna ustaw|wyslij|lista|stan|wylacz   kopie poza serwerem – kopia-zdalna.sh
#   drukstudio kopia-pobierz            najnowsze kopie obu aplikacji w jednym pliku do pobrania na komputer
#   drukstudio logi                     ostatnie wpisy dziennika serwera kont
#   drukstudio poczta [wylacz]          wysyłka e-maili (skrzynka) – poczta.sh
#   drukstudio aktualizuj               pobranie i wgranie najnowszej wersji od razu
#   drukstudio porzadek                 raport: co jest na serwerze, ile zajmuje, co można usunąć (niczego nie zmienia)
#   drukstudio sprzataj                 bezpieczne sprzątanie – każdy krok po wpisaniu TAK
#   drukstudio przeprowadzka spakuj|wznow|usun
#   drukstudio opiekun stan|kopia|kopie-auto|przenies   druga aplikacja na serwerze (Opiekun App) – opiekunapp.sh
set -euo pipefail

# Katalog DrukStudio = dwa poziomy nad tym plikiem (…/apps/api/drukstudio.sh), także gdy wywołany przez skrót.
DIR=${DRUKSTUDIO_DIR:-$(cd "$(dirname "$(readlink -f "$0")")/../.." && pwd)}
API="$DIR/apps/api"
DANE="$DIR/dane"

if [ "$(id -u)" -ne 0 ]; then
  exec sudo DRUKSTUDIO_DIR="$DIR" bash "$(readlink -f "$0")" "$@"
fi

b() { printf '\033[1m%s\033[0m\n' "$*"; }
ok() { printf '  \033[32m✓\033[0m %s\n' "$*"; }
uwaga() { printf '  \033[33m!\033[0m %s\n' "$*"; }
info() { printf '    %s\n' "$*"; }
rozmiar() { du -sh "$1" 2>/dev/null | cut -f1; }
ma_docker() { command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; }
compose() { (cd "$API" && docker compose "$@"); }
cli() { compose exec -T api node src/cli.ts "$@"; }
# Liczba kont na działającym serwerze (pusto, gdy serwer kont nie odpowiada).
ile_kont() { cli stats 2>/dev/null | sed -n 's/^Konta: \([0-9]*\).*/\1/p' || true; }
# Czy na serwerze jest co najmniej jedno konto? Sam plik bazy nie wystarcza – pusty powstaje przy pierwszym starcie.
konta_sa() {
  local n
  n=$(ile_kont)
  [ -n "$n" ] && [ "$n" -gt 0 ]
}
# Liczba kont w pliku kopii: przez sqlite3, a gdy go nie ma – przez serwer kont (plik idzie na wejście).
ile_kont_w_pliku() {
  local n=''
  if command -v sqlite3 >/dev/null 2>&1; then n=$(sqlite3 -readonly "$1" 'SELECT COUNT(*) FROM users;' 2>/dev/null || true); fi
  if [ -z "$n" ]; then
    n=$(compose exec -T api node -e '
      const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
      const { DatabaseSync } = require("node:sqlite");
      const plik = path.join(os.tmpdir(), "licz-" + process.pid + ".db");
      const czesci = [];
      process.stdin.on("data", (c) => czesci.push(c)).on("end", () => {
        try {
          fs.writeFileSync(plik, Buffer.concat(czesci));
          const db = new DatabaseSync(plik, { readOnly: true });
          console.log(db.prepare("SELECT COUNT(*) AS n FROM users").get().n);
          db.close();
        } finally { fs.rmSync(plik, { force: true }); }
      });' <"$1" 2>/dev/null | tr -dc '0-9' || true)
  fi
  printf '%s' "$n"
}
tak() {
  local odp
  printf '  %s Wpisz TAK, aby potwierdzić (Enter = pomiń): ' "$1"
  read -r odp </dev/tty || odp=''
  [ "$odp" = TAK ]
}

wymagaj_adresu() {
  [ -n "${1:-}" ] || { echo "Podaj adres e-mail konta, np.: drukstudio $2 jan@przyklad.pl" >&2; exit 2; }
}

pomoc() {
  cat <<'TXT'
DrukStudio – polecenia na serwerze

  drukstudio stan                  czy wszystko działa (wersja, dysk, kopie)
  drukstudio konta                 lista kont
  drukstudio admin ADRES           nadaj uprawnienia administratora (panel drukstudio.site/admin)
  drukstudio admin-off ADRES       odbierz uprawnienia administratora
  drukstudio link-hasla ADRES      link do ustawienia nowego hasła (działa 60 minut)
  drukstudio kopia                 kopia zapasowa od ręki
  drukstudio przywroc              lista kopii; drukstudio przywroc NAZWA – przywrócenie kont i danych z kopii
  drukstudio przywroc --zdalna     przywrócenie z kopii poza serwerem (najnowszej; albo podaj dzień RRRR-MM-DD)
  drukstudio kopia-zdalna ustaw    kopie poza serwerem: magazyn w chmurze, hasło szyfrowania, wysyłka co noc
  drukstudio kopia-zdalna lista    kopie w magazynie (także: wyslij – od ręki, stan, wylacz)
  drukstudio kopia-pobierz         najnowsze kopie obu aplikacji w jednym pliku – do pobrania na swój komputer
  drukstudio logi                  dziennik serwera kont
  drukstudio poczta                ustaw skrzynkę do wysyłki e-maili (drukstudio poczta wylacz – wyłącz)
  drukstudio aktualizuj            wgraj najnowszą wersję od razu (normalnie dzieje się to samo co 10 minut)
  drukstudio porzadek              raport porządku na serwerze (niczego nie zmienia)
  drukstudio sprzataj              sprzątanie – każdy krok trzeba potwierdzić słowem TAK
  drukstudio przeprowadzka ...     przenosiny na inny serwer: spakuj | wznow | usun

Opiekun App (druga aplikacja na tym serwerze)

  drukstudio opiekun stan          gdzie leży, czy działa, ostatnia kopia bazy
  drukstudio opiekun kopia         kopia bazy danych i plików od ręki
  drukstudio opiekun kopie-auto    codzienna kopia bazy o 3:40 (drukstudio opiekun kopie-auto wylacz – wyłącz)
  drukstudio opiekun przywroc      lista kopii; drukstudio opiekun przywroc NAZWA (albo --zdalna) – przywrócenie danych
  drukstudio opiekun przenies      wszystko Opiekun App do jednego katalogu /opt/opiekunapp (najpierw kopia)
  drukstudio opiekun spakuj        przeprowadzka na nowy serwer: paczka ~/opiekunapp-paczka.tar.gz (wznow – rezygnacja)
TXT
}

stan() {
  b 'DrukStudio – stan'
  [ -d "$DIR/.git" ] || { uwaga "Brak plików DrukStudio w $DIR."; return 1; }
  local sha
  sha=$(cat "$DIR/strona/ZRODLO" 2>/dev/null || true)
  ok "Pliki: $DIR (wersja ${sha:0:7})"
  if ma_docker; then
    if compose ps --status running --services 2>/dev/null | grep -qx api; then
      local health
      health=$(compose exec -T api node -e "fetch('http://127.0.0.1:8787/v1/health').then(r=>r.text()).then(t=>console.log(t)).catch(()=>console.log('{}'))" 2>/dev/null || true)
      ok "Serwer kont działa: $(printf '%s' "$health" | grep -o '"version":"[^"]*"' | cut -d'"' -f4)"
      printf '%s' "$health" | grep -q '"passwordReset":true' && ok 'Wysyłka e-maili: włączona' || uwaga 'Wysyłka e-maili: wyłączona (drukstudio poczta)'
    else
      uwaga 'Serwer kont nie działa – uruchom: drukstudio aktualizuj'
    fi
  else
    uwaga 'Docker nie działa – uruchom: sudo systemctl start docker'
  fi
  if command -v systemctl >/dev/null 2>&1 && systemctl is-active --quiet drukstudio-aktualizacja.timer 2>/dev/null; then
    ok 'Automatyczne aktualizacje: włączone (co 10 minut)'
  else
    uwaga 'Automatyczne aktualizacje: wyłączone'
  fi
  local ostatnia
  ostatnia=$(najnowsza_kopia)
  if [ -z "$ostatnia" ]; then
    uwaga 'Brak kopii zapasowych'
  elif [ "$(wiek_h "$DANE/kopia/$ostatnia")" -gt 36 ]; then
    uwaga "Ostatnia kopia zapasowa: $ostatnia (UTC) – ponad 36 godzin temu! Zrób ją od ręki: drukstudio kopia"
  else
    ok "Ostatnia kopia zapasowa: $ostatnia (UTC), wszystkie: $(ls -1 "$DANE/kopia" | wc -l), razem $(rozmiar "$DANE/kopia")"
  fi
  bash "$API/kopia-zdalna.sh" stan || true
  ok "Dane DrukStudio: $(rozmiar "$DANE") · strona: $(rozmiar "$DIR/strona")"
  local wolne proc
  wolne=$(df -h / | awk 'NR==2 {print $4 " wolne z " $2 " (zajęte " $5 ")"}')
  proc=$(df -P / | awk 'NR==2 {gsub("%","",$5); print 100-$5}')
  if [ "${proc:-100}" -lt 15 ]; then
    uwaga "Dysk serwera: $wolne – mało miejsca! Raport: drukstudio porzadek"
  else
    ok "Dysk serwera: $wolne"
  fi
}

# ---------- Kopie: przywracanie i pobieranie ----------

najnowsza_kopia() { ls -1 "$DANE/kopia" 2>/dev/null | grep -E '^[0-9]{4}-[0-9]{2}-[0-9]{2}_[0-9]{2}-[0-9]{2}-[0-9]{2}$' | sort | tail -1 || true; }
wiek_h() { echo $((($(date +%s) - $(stat -c %Y "$1")) / 3600)); }
blad() {
  printf '\n  \033[31m✗ BŁĄD:\033[0m %s\n' "$1" >&2
  shift
  local l
  for l in "$@"; do printf '    %s\n' "$l" >&2; done
  exit 1
}
# Czy serwer kont odpowiada (do 60 sekund).
api_odpowiada() {
  local n
  for n in $(seq 1 30); do
    if compose exec -T api node -e "fetch('http://127.0.0.1:8787/v1/health').then(r=>r.json()).then(j=>process.exit(j.ok?0:1)).catch(()=>process.exit(1))" >/dev/null 2>&1; then
      return 0
    fi
    sleep 2
  done
  return 1
}
# Plik bazy SQLite? (nagłówek „SQLite format 3” i – jeśli jest sqlite3 – test spójności).
dobra_baza() {
  [ -s "$1" ] && [ "$(head -c 15 "$1")" = 'SQLite format 3' ] || return 1
  if command -v sqlite3 >/dev/null 2>&1; then [ "$(sqlite3 -readonly "$1" 'PRAGMA quick_check;' 2>/dev/null)" = ok ] || return 1; fi
  return 0
}

przywroc() {
  local arg=${1:-} zrodlo nazwa tmp=''
  if [ -z "$arg" ]; then
    b 'Kopie zapasowe DrukStudio na tym serwerze (od najnowszej):'
    local k
    k=$(ls -1 "$DANE/kopia" 2>/dev/null | grep -E '^[0-9]{4}-[0-9]{2}-[0-9]{2}_[0-9]{2}-[0-9]{2}-[0-9]{2}$' | sort -r || true)
    if [ -z "$k" ]; then uwaga 'Brak kopii na serwerze.'; else printf '%s\n' "$k" | head -n 40 | while read -r n; do info "$n  ($(rozmiar "$DANE/kopia/$n"))"; done; fi
    echo
    info 'Przywrócenie wybranej kopii (godziny w UTC – w Polsce zimą +1, latem +2):'
    info "  drukstudio przywroc ${k%%$'\n'*}"
    info 'Przywrócenie z kopii poza serwerem (najnowszej albo z podanego dnia):'
    info '  drukstudio przywroc --zdalna      drukstudio przywroc --zdalna RRRR-MM-DD'
    return 0
  fi
  if [ "$arg" = --zdalna ]; then
    tmp=$(mktemp -d)
    chmod 700 "$tmp"
    b 'Pobieram kopię z magazynu poza serwerem'
    zrodlo=$(bash "$API/kopia-zdalna.sh" pobierz drukstudio "${2:-}" "$tmp") || { rm -rf "$tmp"; exit 1; }
    nazwa="$(basename "$zrodlo") (spoza serwera)"
  else
    printf '%s' "$arg" | grep -Eq '^[0-9]{4}-[0-9]{2}-[0-9]{2}_[0-9]{2}-[0-9]{2}-[0-9]{2}$' ||
      blad "„$arg” to nie jest nazwa kopii." 'Lista kopii: drukstudio przywroc'
    zrodlo="$DANE/kopia/$arg"
    nazwa=$arg
    [ -d "$zrodlo" ] || blad "Nie ma kopii $arg." 'Lista kopii: drukstudio przywroc'
  fi
  sprzatnij() { [ -z "$tmp" ] || rm -rf "$tmp"; }
  if ! dobra_baza "$zrodlo/konta.db" || ! dobra_baza "$zrodlo/dane.db"; then
    sprzatnij
    blad "Kopia $nazwa jest niepełna albo uszkodzona – nic nie zmieniłem." 'Wybierz inną: drukstudio przywroc'
  fi
  ma_docker || { sprzatnij; blad 'Docker nie działa.' 'Uruchom go: sudo systemctl start docker'; }

  echo
  b "Przywracanie kopii DrukStudio: $nazwa"
  local w_kopii
  w_kopii=$(ile_kont_w_pliku "$zrodlo/konta.db")
  if [ -n "$w_kopii" ]; then info "W kopii: kont $w_kopii."; fi
  if [ "$w_kopii" = 0 ]; then
    uwaga 'Ta kopia jest PUSTA (0 kont) – po przywróceniu na serwerze nie będzie żadnego konta.'
    info 'Jeśli szukasz kopii z kontami, wybierz starszą: drukstudio przywroc  ·  drukstudio kopia-zdalna lista'
  fi
  info 'Konta i zapisane dane wrócą do stanu z tej kopii. To, co zmieniono później (nowe konta, nowe zapisy), zniknie.'
  info 'Obecne pliki odkładam do katalogu dane/przed-przywroceniem-… – w razie potrzeby da się do nich wrócić.'
  info 'Serwer kont będzie niedostępny przez kilkanaście sekund.'
  tak 'Przywrócić?' || { sprzatnij; echo '  Nic nie zmieniłem.'; return 0; }

  # Automatyczna aktualizacja (co 10 minut) nie może uruchomić serwera w trakcie podmiany plików.
  exec 9>"$DIR/.aktualizacja.lock"
  flock -w 900 9 || { sprzatnij; blad 'Trwa aktualizacja – spróbuj ponownie za kilka minut.'; }

  local ts odlozone wlasc f
  ts=$(date -u +%Y-%m-%d_%H-%M-%S)
  odlozone="$DANE/przed-przywroceniem-$ts"
  # Dwa przywracania w tej samej sekundzie nie mogą trafić do jednego katalogu (nadpisałyby odłożone pliki).
  [ ! -e "$odlozone" ] || odlozone="$odlozone-$$"
  wlasc=$(stat -c %u:%g "$DANE/uzytkownicy" 2>/dev/null || echo 1000:1000)
  # Katalog na obecne pliki powstaje, zanim serwer się zatrzyma – gdy się nie da (pełny dysk), nic nie jest ruszone.
  if ! mkdir -p "$odlozone/uzytkownicy" "$odlozone/baza" || ! chmod 700 "$odlozone"; then
    sprzatnij
    blad 'Nie udało się przygotować katalogu na obecne pliki (pełny dysk?) – nic nie zmieniłem.' 'Sprawdź miejsce: drukstudio stan'
  fi
  b 'Zatrzymuję serwer kont'
  compose stop api >/dev/null 2>&1 || true
  wroc() {
    compose stop api >/dev/null 2>&1 || true
    # Pliki z kopii znikają tylko wtedy, gdy obecne są bezpiecznie odłożone (wracają na miejsce niżej).
    if [ -e "$odlozone/uzytkownicy/konta.db" ]; then rm -f "$DANE"/uzytkownicy/konta.db*; fi
    if [ -e "$odlozone/baza/dane.db" ]; then rm -f "$DANE"/baza/dane.db*; fi
    for f in "$odlozone"/uzytkownicy/*; do if [ -e "$f" ]; then mv "$f" "$DANE/uzytkownicy/" || true; fi; done
    for f in "$odlozone"/baza/*; do if [ -e "$f" ]; then mv "$f" "$DANE/baza/" || true; fi; done
    rmdir "$odlozone/uzytkownicy" "$odlozone/baza" "$odlozone" 2>/dev/null || true
    compose up -d api >/dev/null 2>&1 || true
  }
  local przeniesione=1
  for f in "$DANE"/uzytkownicy/konta.db*; do if [ -e "$f" ]; then mv "$f" "$odlozone/uzytkownicy/" || przeniesione=''; fi; done
  for f in "$DANE"/baza/dane.db*; do if [ -e "$f" ]; then mv "$f" "$odlozone/baza/" || przeniesione=''; fi; done
  if [ -z "$przeniesione" ]; then
    wroc
    sprzatnij
    blad 'Nie udało się odłożyć obecnych plików – wróciłem do stanu sprzed przywracania.'
  fi
  if ! install -o "${wlasc%:*}" -g "${wlasc#*:}" -m 600 "$zrodlo/konta.db" "$DANE/uzytkownicy/konta.db" ||
    ! install -o "${wlasc%:*}" -g "${wlasc#*:}" -m 600 "$zrodlo/dane.db" "$DANE/baza/dane.db"; then
    wroc
    sprzatnij
    blad 'Nie udało się skopiować plików kopii (pełny dysk?) – wróciłem do stanu sprzed przywracania.'
  fi
  sprzatnij
  b 'Uruchamiam serwer kont'
  compose up -d api >/dev/null 2>&1 || true
  if ! api_odpowiada; then
    wroc
    blad 'Serwer kont nie ruszył z przywróconą kopią – wróciłem do stanu sprzed przywracania.' 'Szczegóły: drukstudio logi'
  fi
  ok "Przywrócone: $nazwa. Serwer kont działa."
  info "Poprzednie pliki leżą w $odlozone – gdy wszystko jest w porządku, można je usunąć:"
  info "  sudo rm -r $odlozone"
  info 'Osoby zalogowane po zrobieniu tej kopii muszą zalogować się ponownie.'
}

# Najnowsze kopie obu aplikacji w jednym pliku w katalogu domowym – do pobrania na komputer (scp).
kopia_pobierz() {
  local wl dom plik tmp n ile=0 adres
  wl=${SUDO_USER:-root}
  dom=$(getent passwd "$wl" | cut -d: -f6)
  plik="${dom:-/root}/kopie-$(date -u +%Y-%m-%d).tar.gz"
  tmp=$(mktemp -d)
  n=$(najnowsza_kopia)
  if [ -n "$n" ]; then mkdir -p "$tmp/drukstudio" && cp -a "$DANE/kopia/$n" "$tmp/drukstudio/" && ile=$((ile + 1)) && ok "DrukStudio: kopia $n"; fi
  local op=${OPIEKUN_DIR:-/opt/opiekunapp}/kopie
  n=$(ls -1 "$op" 2>/dev/null | grep -E '^[0-9]{4}-[0-9]{2}-[0-9]{2}_[0-9]{2}-[0-9]{2}-[0-9]{2}$' | sort | tail -1 || true)
  if [ -n "$n" ]; then mkdir -p "$tmp/opiekunapp" && cp -a "$op/$n" "$tmp/opiekunapp/" && ile=$((ile + 1)) && ok "Opiekun App: kopia $n"; fi
  [ "$ile" -gt 0 ] || { rm -rf "$tmp"; blad 'Nie ma żadnej kopii – zrób ją: drukstudio kopia'; }
  (umask 077 && tar -czf "$plik" -C "$tmp" .) || { rm -rf "$tmp" "$plik"; blad 'Nie udało się spakować kopii (pełny dysk?).'; }
  rm -rf "$tmp"
  chown "$wl" "$plik" 2>/dev/null || true
  chmod 600 "$plik"
  adres=$(grep -E '^API_DOMAIN=' "$API/.env" 2>/dev/null | tail -1 | cut -d= -f2- | tr -d "\"'" || true)
  [ -n "$adres" ] || adres=$(hostname -I 2>/dev/null | awk '{print $1}')
  echo
  ok "Gotowe: $plik ($(rozmiar "$plik"))"
  info 'Plik zawiera konta (e-maile, skróty haseł) i ustawienia z hasłami – trzymaj go w bezpiecznym miejscu.'
  info 'Na SWOIM komputerze (Terminal / PowerShell) wpisz, aby go pobrać do bieżącego katalogu:'
  echo
  echo "    scp $wl@$adres:$plik ."
  echo
  info 'Po pobraniu usuń go z serwera:'
  info "  rm $plik"
}

# ---------- Raport porządku (tylko odczyt) ----------

porzadek() {
  # Raport tylko czyta: brak jakiejś informacji (np. programu bez otwartego portu) nie może go przerwać.
  set +e +o pipefail
  b '1. Dysk'
  df -h / | awk 'NR==2 {print "    Cały dysk: " $2 ", zajęte " $3 " (" $5 "), wolne " $4}'
  local d
  for d in /opt /srv /var/www /home /root /var/lib/docker /var/log; do
    [ -d "$d" ] && info "$(printf '%-7s %s' "$(rozmiar "$d")" "$d")"
  done

  b '2. Aplikacje na serwerze'
  if ma_docker; then
    info 'Kontenery Dockera (nazwa – obraz – stan – katalog):'
    docker ps -a --format '{{.Names}}|{{.Image}}|{{.Status}}|{{.Label "com.docker.compose.project.working_dir"}}' |
      while IFS='|' read -r n i s w; do info "  $n – $i – $s – ${w:-?}"; done
  else
    info 'Docker nie działa albo go nie ma.'
  fi
  if [ -d /etc/caddy ]; then
    # Tylko adresy stron, katalogi (root), przekierowania do aplikacji (reverse_proxy) i dołączone pliki (import) –
    # bez reszty konfiguracji (mogą w niej być np. skróty haseł).
    info 'Caddy – strony, katalogi i aplikacje:'
    local plik
    for plik in /etc/caddy/Caddyfile /etc/caddy/*.caddy /etc/caddy/*/*; do
      [ -f "$plik" ] || continue
      info "  plik $plik"
      grep -E '^[^#[:space:]{(][^{]*\{[[:space:]]*$|^[[:space:]]*(root|reverse_proxy|import|php_fastcgi)[[:space:]]' "$plik" 2>/dev/null |
        sed -E 's/[[:space:]]+/ /g; s/^ //; s/ ?\{ ?$//' | while read -r linia; do info "      $linia"; done
    done
  fi
  info 'Programy, które czekają na połączenia (port – program – katalog, z którego działa):'
  if command -v ss >/dev/null 2>&1; then
    ss -tlnpH 2>/dev/null | awk '{print $4 "|" $6}' | sort -u | while IFS='|' read -r adres proc; do
      local pid nazwa kat
      pid=$(printf '%s' "$proc" | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2)
      nazwa=$(printf '%s' "$proc" | grep -o '(("[^"]*"' | head -1 | cut -d'"' -f2)
      kat=$([ -n "$pid" ] && readlink "/proc/$pid/cwd" 2>/dev/null || true)
      info "  ${adres##*:} – ${nazwa:-?} – ${kat:-?}"
    done
  fi
  info 'Działające programy aplikacji (node, python, php, java) i ich katalogi:'
  ps -eo pid=,user=,comm= 2>/dev/null | awk '$3 ~ /^(node|nodejs|python[0-9.]*|php|php-fpm[0-9.]*|java|gunicorn|uvicorn|bun|deno|pm2|PM2)/' |
    while read -r pid user comm; do info "  $comm (użytkownik $user) – $(readlink "/proc/$pid/cwd" 2>/dev/null || echo '?')"; done | sort -u
  info 'Własne usługi systemd (katalog roboczy, program):'
  local u
  for u in /etc/systemd/system/*.service /etc/systemd/system/*.timer; do
    [ -f "$u" ] || continue
    info "  $(basename "$u")"
    grep -E '^(WorkingDirectory|ExecStart)=' "$u" 2>/dev/null | sed -E 's/^ExecStart=[-@+!]*([^ ]*).*/ExecStart=\1 …/' | while read -r linia; do info "      $linia"; done
  done
  if command -v pm2 >/dev/null 2>&1; then info 'PM2 jest zainstalowany (aplikacje node uruchamiane przez PM2).'; fi
  info 'Zaplanowane zadania (cron) – tylko liczba wpisów:'
  for u in /var/spool/cron/crontabs/*; do [ -f "$u" ] && info "  użytkownik $(basename "$u"): $(grep -cvE '^[[:space:]]*(#|$)' "$u") wpisów"; done
  ls /etc/cron.d 2>/dev/null | grep -v '^\.placeholder$' | while read -r c; do info "  /etc/cron.d/$c"; done
  info 'Katalogi aplikacji (/opt, /srv, /var/www):'
  for d in /opt/* /srv/* /var/www/*; do
    [ -d "$d" ] && info "$(printf '  %-7s %s' "$(rozmiar "$d")" "$d")"
  done
  info 'Katalogi domowe (pierwszy poziom, bez plików ukrytych):'
  for d in /root /home/*; do
    [ -d "$d" ] || continue
    info "  $d"
    find "$d" -mindepth 1 -maxdepth 1 -not -name '.*' 2>/dev/null | sort | while read -r e; do info "$(printf '    %-7s %s' "$(rozmiar "$e")" "$(basename "$e")$([ -d "$e" ] && echo /)")"; done
  done

  b '3. DrukStudio'
  if [ -d "$DIR/.git" ]; then
    info "$DIR – kod i skrypty (serwer kont: apps/api)"
    info "$(printf '  %-7s %s' "$(rozmiar "$DANE/uzytkownicy")" 'dane/uzytkownicy (konta)')"
    info "$(printf '  %-7s %s' "$(rozmiar "$DANE/baza")" 'dane/baza (zapisane dane)')"
    info "$(printf '  %-7s %s' "$(rozmiar "$DANE/kopia")" 'dane/kopia (kopie zapasowe)')"
    info "$(printf '  %-7s %s' "$(rozmiar "$DANE/geo")" 'dane/geo (baza krajów)')"
    info "$(printf '  %-7s %s' "$(rozmiar "$DIR/strona/www")" 'strona/www (pliki strony)')"
    [ -f "$API/.env" ] && info '  ustawienia: apps/api/.env (treści nie pokazuję – są w niej hasła)'
  else
    uwaga "Brak $DIR"
  fi

  b '4. Do posprzątania (usuniesz to poleceniem: drukstudio sprzataj)'
  local cos=''
  while IFS= read -r f; do
    cos=1
    if konta_sa; then uwaga "Paczka z przeprowadzki (konta są już wczytane): $f ($(rozmiar "$f"))"; else uwaga "Paczka z przeprowadzki (na serwerze nie ma kont albo nie da się tego sprawdzić – zostaw): $f"; fi
  done < <(find /root /home -maxdepth 2 -name 'drukstudio-dane*.tar.gz' 2>/dev/null)
  while IFS= read -r g; do
    local repo=${g%/.git}
    [ "$(readlink -f "$repo")" = "$(readlink -f "$DIR")" ] && continue
    grep -q '@printcalc/api' "$repo/apps/api/package.json" 2>/dev/null || continue
    cos=1
    uwaga "Stara kopia plików DrukStudio: $repo ($(rozmiar "$repo"))$(find "$repo" -name konta.db -print -quit 2>/dev/null | grep -q . && echo ' – ZAWIERA konta.db, nie usuwam automatycznie')"
  done < <(find /root /home /opt /srv /var/www -maxdepth 3 -type d -name .git 2>/dev/null)
  if ma_docker; then
    local wiszace
    wiszace=$(docker images -f dangling=true -q | wc -l)
    [ "$wiszace" -gt 0 ] && { cos=1; uwaga "Nieużywane obrazy Dockera (pozostałości po aktualizacjach): $wiszace"; }
    docker system df 2>/dev/null | awk 'NR>1 && $1=="Build" {print "    Pamięć budowania Dockera: " $(NF-1) " do odzyskania"}'
  fi
  if command -v journalctl >/dev/null 2>&1; then
    info "Dziennik systemowy: $(journalctl --disk-usage 2>/dev/null | grep -o '[0-9.]*[KMGT]' | head -1 || echo '?')"
  fi
  [ -d /var/cache/apt/archives ] && info "Pobrane paczki systemu (apt): $(rozmiar /var/cache/apt/archives)"
  find "$DANE/geo" -name '*.tmp' 2>/dev/null | grep -q . && { cos=1; uwaga 'Niedokończone pobieranie bazy krajów (dane/geo/*.tmp)'; }
  [ -n "$cos" ] || ok 'Nic oczywistego do usunięcia.'
  echo
  info 'Raport niczego nie zmienił. Możesz go skopiować i wysłać – nie ma w nim haseł.'
}

# ---------- Sprzątanie (każdy krok po wpisaniu TAK) ----------

sprzataj() {
  b 'Sprzątanie – każdy krok trzeba potwierdzić. Dane kont i inne aplikacje zostają nietknięte.'
  if ma_docker; then
    echo
    b 'Docker: nieużywane obrazy i pamięć budowania'
    info 'Usuwa tylko obrazy, z których nie korzysta żaden kontener (także innych aplikacji), i pamięć podręczną budowania.'
    info 'Działające kontenery i ich dane zostają.'
    if tak 'Usunąć?'; then
      docker image prune -f >/dev/null && docker builder prune -f >/dev/null && ok 'Usunięte.'
    fi
  fi
  while IFS= read -r f; do
    echo
    b "Paczka z przeprowadzki: $f"
    if ! konta_sa; then
      uwaga 'Na serwerze nie ma kont (albo serwer kont nie działa i nie da się tego sprawdzić) – paczkę zostawiam.'
      info 'Żeby wczytać konta z paczki, uruchom instalator jeszcze raz.'
      continue
    fi
    info 'Konta są już wczytane do DrukStudio, a paczka zawiera ich kopię (e-maile, skróty haseł).'
    if tak 'Usunąć paczkę?'; then rm -f -- "$f" && ok 'Usunięta.'; fi
  done < <(find /root /home -maxdepth 2 -name 'drukstudio-dane*.tar.gz' 2>/dev/null)
  while IFS= read -r g; do
    local repo=${g%/.git}
    [ "$(readlink -f "$repo")" = "$(readlink -f "$DIR")" ] && continue
    grep -q '@printcalc/api' "$repo/apps/api/package.json" 2>/dev/null || continue
    echo
    b "Stara kopia plików DrukStudio: $repo ($(rozmiar "$repo"))"
    if find "$repo" -name konta.db -print -quit 2>/dev/null | grep -q .; then
      uwaga 'Zawiera plik konta.db (konta!) – nie usuwam. Napisz, sprawdzimy, czy te konta są już w nowym DrukStudio.'
      continue
    fi
    if (cd "$repo/apps/api" 2>/dev/null && docker compose ps -q 2>/dev/null | grep -q .); then
      uwaga 'Z tego katalogu działają kontenery – nie usuwam.'
      continue
    fi
    info "DrukStudio działa z $DIR, ten katalog nie jest używany."
    if tak 'Usunąć cały katalog?'; then rm -rf -- "$repo" && ok 'Usunięty.'; fi
  done < <(find /root /home /opt /srv /var/www -maxdepth 3 -type d -name .git 2>/dev/null)
  if command -v journalctl >/dev/null 2>&1; then
    echo
    b 'Dziennik systemowy: zostawić najnowsze 200 MB'
    if tak 'Skrócić?'; then journalctl --vacuum-size=200M >/dev/null 2>&1 && ok 'Skrócony.'; fi
  fi
  if command -v apt-get >/dev/null 2>&1; then
    echo
    b "Pobrane paczki systemu (apt, $(rozmiar /var/cache/apt/archives)) – zainstalowane programy zostają"
    if tak 'Usunąć?'; then apt-get clean && ok 'Usunięte.'; fi
  fi
  rm -f "$DANE"/geo/*.tmp 2>/dev/null || true
  echo
  ok 'Gotowe. Stan: drukstudio stan'
}

polecenie=${1:-pomoc}
shift || true
case "$polecenie" in
  stan) stan ;;
  konta) cli users ;;
  admin) wymagaj_adresu "${1:-}" admin; cli admin "$1" ;;
  admin-off) wymagaj_adresu "${1:-}" admin-off; cli admin-off "$1" ;;
  link-hasla | reset-link) wymagaj_adresu "${1:-}" link-hasla; cli reset-link "$1" ;;
  kopia) cli backup ;;
  przywroc | przywróć) przywroc "$@" ;;
  kopia-zdalna) bash "$API/kopia-zdalna.sh" "$@" ;;
  kopia-pobierz) kopia_pobierz ;;
  logi) compose logs --tail 100 api ;;
  poczta) bash "$API/poczta.sh" "$@" ;;
  aktualizuj) bash "$API/update.sh" --zawsze ;;
  porzadek | porządek) porzadek ;;
  sprzataj | sprzątaj) sprzataj ;;
  przeprowadzka) bash "$API/przeprowadzka.sh" "$@" ;;
  opiekun | opiekunapp) bash "$API/opiekunapp.sh" "$@" ;;
  pomoc | -h | --help | help) pomoc ;;
  *) echo "Nieznane polecenie: $polecenie" >&2; pomoc; exit 2 ;;
esac
