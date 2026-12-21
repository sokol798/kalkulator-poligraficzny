#!/usr/bin/env bash
# Instalator DrukStudio na VPS z Ubuntu lub Debianem. Całość jednym poleceniem:
#
#   curl -fsSL https://raw.githubusercontent.com/sokol798/kalkulator-poligraficzny/main/apps/api/install.sh | sudo bash -s -- drukstudio.site
#
# Dwa tryby, zależnie od podanego adresu:
#   drukstudio.site      – cała strona DrukStudio i serwer kont pod tym adresem (https://drukstudio.site/api);
#                          strona aktualizuje się sama co 10 minut (update.sh, systemd). Jeśli na serwerze działa
#                          już Caddy z innymi stronami, DrukStudio zostaje do niego dopisane (Caddyfile.system),
#                          a pozostałe strony działają dalej bez zmian,
#   api.twojadomena.pl   – sam serwer kont pod własną subdomeną (strona działa gdzie indziej).
# Instaluje Dockera i Gita (jeśli ich nie ma), pobiera pliki do /opt/drukstudio, zapisuje ustawienia (.env),
# uruchamia serwer z automatycznym certyfikatem HTTPS i sprawdza, czy odpowiada.
# Dane leżą w /opt/drukstudio/dane, w katalogach: uzytkownicy (konta), baza (zapisane dane), kopia (kopie zapasowe).
# Można uruchamiać wielokrotnie – aktualizuje serwer, a kont i ich danych nie rusza.
set -euo pipefail

REPO_URL=${DRUKSTUDIO_REPO:-https://github.com/sokol798/kalkulator-poligraficzny.git}
DIR=${DRUKSTUDIO_DIR:-/opt/drukstudio}
GUIDE=https://github.com/sokol798/kalkulator-poligraficzny/blob/main/apps/api/README.md
# Adres strony DrukStudio – pod nim instalator uruchamia stronę razem z serwerem kont.
SITE_HOST=${DRUKSTUDIO_SITE_HOST:-drukstudio.site}
DOMAIN=${1:-}

say() { printf '\n==> %s\n' "$*"; }
note() { printf '    %s\n' "$*"; }
# Czy adres $1 jest na liście $2 (adresy oddzielone spacjami)?
in_list() {
  case " $2 " in *" $1 "*) return 0 ;; esac
  return 1
}
fail() {
  printf '\nBŁĄD: %s\n' "$1" >&2
  shift || true
  for line in "$@"; do printf '  %s\n' "$line" >&2; done
  printf '\nNic nie zostało zepsute – po poprawce uruchom to samo polecenie jeszcze raz.\n' >&2
  exit 1
}

trap 'printf "\nBŁĄD: instalator przerwał pracę (linia %s). Skopiuj powyższe komunikaty i pokaż je osobie, która prowadzi stronę.\n" "$LINENO" >&2' ERR

# ---------- 1. Warunki wstępne ----------
[ "$(id -u)" -eq 0 ] || fail 'Instalator potrzebuje uprawnień administratora.' 'Uruchom polecenie dokładnie tak, jak jest podane – ze słowem „sudo” przed „bash”.'
command -v apt-get >/dev/null 2>&1 || fail 'Ten instalator działa na Ubuntu i Debianie.' "Na innym systemie skorzystaj z instrukcji krok po kroku: $GUIDE"

if [ -z "$DOMAIN" ]; then
  # Polecenie przyszło potokiem (curl | bash), więc pytanie czytamy wprost z terminala.
  if (: </dev/tty >/dev/tty) 2>/dev/null; then
    printf '\nAdres (np. %s – strona i konta, albo api.twojadomena.pl – sam serwer kont): ' "$SITE_HOST" >/dev/tty
    read -r DOMAIN </dev/tty || true
  fi
  [ -n "$DOMAIN" ] || fail 'Nie podano adresu.' "Dopisz go na końcu polecenia, np.:  ... | sudo bash -s -- $SITE_HOST"
fi

# „https://Api.Domena.pl/” → „api.domena.pl”
DOMAIN=$(printf '%s' "$DOMAIN" | tr '[:upper:]' '[:lower:]' | sed -e 's#^[a-z]*://##' -e 's#[/:].*$##' -e 's#\.$##')
printf '%s' "$DOMAIN" | grep -Eq '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$' ||
  fail "„$DOMAIN” nie wygląda na adres w internecie." 'Podaj subdomenę swojej domeny, np. api.twojadomena.pl (bez „https://”).'
case "$DOMAIN" in
  *twojadomena.pl | *example.com | *przyklad.pl) fail "„$DOMAIN” to adres z przykładu." 'Wpisz subdomenę własnej domeny, np. api.mojafirma.pl.' ;;
  *github.io) fail "„$DOMAIN” to adres strony, a nie serwera kont." 'Serwer kont potrzebuje subdomeny Twojej własnej domeny, np. api.mojafirma.pl.' ;;
esac
[ "$DOMAIN" = "www.$SITE_HOST" ] && DOMAIN=$SITE_HOST
if [ "$DOMAIN" = "$SITE_HOST" ]; then MODE=strona; else MODE=api; fi
SUB=${DOMAIN%%.*}

# ---------- 2. Czy subdomena wskazuje na ten serwer ----------
say "Sprawdzam, czy $DOMAIN wskazuje na ten serwer"
SERVER_IP=$(ip -4 route get 1.1.1.1 2>/dev/null | sed -n 's/.* src \([0-9.]*\).*/\1/p' | head -n 1 || true)
DNS_IPS=$(getent ahostsv4 "$DOMAIN" 2>/dev/null | awk '{print $1}' | sort -u | tr '\n' ' ' | sed 's/ $//' || true)
if [ "$MODE" = strona ]; then
  DNS_HELP=(
    "W panelu OVH: Web Cloud → Nazwy domen → $DOMAIN → zakładka „Strefa DNS”."
    "Przy wpisach typu A dla „$DOMAIN” i „www.$DOMAIN” wybierz „…” → Modyfikuj wpis i wpisz cel:"
    "    ${SERVER_IP:-adres IP tego serwera}"
    'Wpisy typu AAAA dla tych nazw usuń („…” → Usuń wpis).'
    'Zmiana rozchodzi się do godziny – potem uruchom to polecenie jeszcze raz.'
  )
else
  DNS_HELP=(
    'W panelu, w którym zarządzasz domeną (w OVH: Domeny → twoja domena → Strefa DNS → Dodaj wpis → A), dodaj:'
    "    subdomena:  $SUB"
    "    cel (IPv4): ${SERVER_IP:-adres IP tego serwera}"
    'Odczekaj kilka–kilkanaście minut i uruchom to polecenie jeszcze raz.'
  )
fi
if [ "${DRUKSTUDIO_SKIP_DNS:-}" = 1 ]; then
  note 'Pomijam sprawdzanie (DRUKSTUDIO_SKIP_DNS=1).'
elif [ -z "$DNS_IPS" ]; then
  fail "Adres $DOMAIN nie istnieje jeszcze w internecie (brak wpisu DNS)." "${DNS_HELP[@]}"
elif [ -n "$SERVER_IP" ] && ! in_list "$SERVER_IP" "$DNS_IPS"; then
  case "$SERVER_IP" in
    10.* | 192.168.* | 172.1[6-9].* | 172.2[0-9].* | 172.3[01].*)
      note "Serwer ma adres wewnętrzny ($SERVER_IP), więc nie da się tego sprawdzić – $DOMAIN wskazuje na: $DNS_IPS."
      ;;
    *)
      fail "Adres $DOMAIN wskazuje na $DNS_IPS, a ten serwer ma adres $SERVER_IP." "${DNS_HELP[@]}" \
        '(Jeśli wpis jest poprawny, a domena działa przez pośrednika, np. Cloudflare – dodaj przed „bash”: DRUKSTUDIO_SKIP_DNS=1)'
      ;;
  esac
else
  note "Tak – $DOMAIN → $DNS_IPS."
fi
V6=$(getent ahostsv6 "$DOMAIN" 2>/dev/null | awk '$1 !~ /^::ffff:/ {print $1}' | sort -u | tr '\n' ' ' | sed 's/ $//' || true)
SERVER_V6=$(ip -6 addr show scope global 2>/dev/null | awk '/inet6/ {sub(/\/.*/, "", $2); print $2}' | tr '\n' ' ' || true)
if [ "$MODE" = strona ] && [ "${DRUKSTUDIO_SKIP_DNS:-}" != 1 ]; then
  # Wpis AAAA na inny serwer (np. domyślną stronę „w budowie” w OVH) psuje stronę dla części odwiedzających
  # i nie pozwala pobrać certyfikatu HTTPS – Let's Encrypt sprawdza najpierw adres IPv6.
  for v6 in $V6; do
    in_list "$v6" "$SERVER_V6" || fail "Adres $DOMAIN ma wpis AAAA (IPv6) wskazujący na inny serwer: $v6." "${DNS_HELP[@]}"
  done
  WWW_IPS=$(getent ahosts "www.$DOMAIN" 2>/dev/null | awk '$1 !~ /^::ffff:/ {print $1}' | sort -u | tr '\n' ' ' | sed 's/ $//' || true)
  WWW_OK=1
  for a in $WWW_IPS; do in_list "$a" "$SERVER_IP $SERVER_V6" || WWW_OK=''; done
  if [ -z "$WWW_IPS" ] || [ -z "$WWW_OK" ]; then
    note "Uwaga: www.$DOMAIN wskazuje na ${WWW_IPS:-nic}, a nie na ten serwer. Strona zadziała pod $DOMAIN,"
    note "a adres z „www” – dopiero po zmianie wpisów dla www (jak wyżej)."
  fi
elif [ -n "$V6" ]; then
  note 'Uwaga: subdomena ma też wpis AAAA (IPv6). Najlepiej go usunąć – inaczej serwer nie rozróżni'
  note 'adresów odwiedzających przy ograniczaniu liczby prób logowania.'
fi

# ---------- 3. Wolne porty 80 i 443 ----------
RUNNING=''
if command -v docker >/dev/null 2>&1 && [ -f "$DIR/apps/api/docker-compose.yml" ]; then
  RUNNING=$(cd "$DIR/apps/api" && docker compose ps -q caddy 2>/dev/null || true)
fi
if [ -z "$RUNNING" ] && command -v docker >/dev/null 2>&1; then
  # Serwer kont uruchomiony wcześniej ręcznie z innego katalogu – nowy start po prostu go zastąpi.
  RUNNING=$(docker ps -q --filter 'name=^api-caddy-1$' 2>/dev/null || true)
fi
# Caddy zainstalowany na serwerze (np. z innymi stronami): DrukStudio dopisujemy do niego, zamiast uruchamiać własny.
SYSTEM_CADDY=''
system_caddy_ok() {
  [ -f /etc/caddy/Caddyfile ] && command -v caddy >/dev/null 2>&1 && command -v systemctl >/dev/null 2>&1 &&
    systemctl is-active --quiet caddy 2>/dev/null
}
if [ "$MODE" = strona ] && system_caddy_ok; then
  # Działający Caddy z systemu i tak zajmuje porty 80/443 – kontener Caddy by nie wystartował.
  SYSTEM_CADDY=1
  RUNNING=system
  if [ ! -f "$DIR/.caddy-systemowy" ]; then
    note 'Na serwerze działa już Caddy (np. z innymi stronami) – dopiszę do niego DrukStudio.'
    note 'Pozostałe strony działają dalej bez zmian; zmiana jest sprawdzana przed włączeniem.'
  fi
fi
if [ -z "$RUNNING" ] && command -v ss >/dev/null 2>&1; then
  BUSY=$(ss -ltnpH 2>/dev/null | awk '$4 ~ /:(80|443)$/ {print "    " $4 "  " $NF}' | sort -u || true)
  if [ -n "$BUSY" ]; then
    fail 'Porty 80/443 są zajęte – na tym serwerze działa już inna strona lub serwer WWW:' "$BUSY" \
      'Serwer kont da się uruchomić obok niej, ale wymaga to kilku ręcznych kroków:' "$GUIDE#serwer-z-działającą-już-stroną"
  fi
fi
if [ -n "$SYSTEM_CADDY" ] && command -v ss >/dev/null 2>&1; then
  # Serwer kont słucha wtedy lokalnie na porcie 8787 – nie może go zajmować inny program.
  PORT_8787=$(ss -ltnpH 2>/dev/null | awk '$4 ~ /:8787$/ {print "    " $4 "  " $NF}' | grep -v 'docker-proxy' || true)
  [ -z "$PORT_8787" ] || fail 'Port 8787 (lokalny port serwera kont) zajmuje inny program:' "$PORT_8787"
fi

# ---------- 4. Git i Docker ----------
export DEBIAN_FRONTEND=noninteractive
if ! command -v git >/dev/null 2>&1 || ! command -v curl >/dev/null 2>&1; then
  say 'Instaluję Gita i curl'
  apt-get update -qq || true
  apt-get install -y -qq git curl ca-certificates >/dev/null || fail 'Nie udało się zainstalować Gita i curl.' 'Spróbuj ręcznie: sudo apt-get install -y git curl'
fi
if ! command -v docker >/dev/null 2>&1 || ! docker compose version >/dev/null 2>&1; then
  say 'Instaluję Dockera (oficjalny instalator, trwa 1–2 minuty)'
  GET_DOCKER=$(mktemp)
  curl -fsSL https://get.docker.com -o "$GET_DOCKER" || fail 'Nie udało się pobrać instalatora Dockera (brak połączenia z get.docker.com).'
  sh "$GET_DOCKER" >/dev/null || fail 'Instalator Dockera zakończył się błędem (szczegóły powyżej).' "Zainstaluj Dockera ręcznie według instrukcji: $GUIDE"
  rm -f "$GET_DOCKER"
fi
docker compose version >/dev/null 2>&1 || fail 'Docker jest zainstalowany, ale bez dodatku „compose”.' 'Zainstaluj go: sudo apt-get install -y docker-compose-plugin'
if command -v systemctl >/dev/null 2>&1; then systemctl enable --now docker >/dev/null 2>&1 || true; fi

# ---------- 5. Pliki serwera ----------
if [ -d "$DIR/.git" ]; then
  say "Aktualizuję pliki w $DIR"
  [ -z "$(git -C "$DIR" status --porcelain --untracked-files=no 2>/dev/null)" ] ||
    fail "Pliki w $DIR zostały zmienione ręcznie – nie nadpisuję ich." "Sprawdź: git -C $DIR status" 'Własne ustawienia trzymaj w pliku .env (apps/api/.env), a nie w plikach serwera.'
  # Pobranie najnowszej wersji bez historii (płytka kopia) – działa niezależnie od tego, co było wcześniej.
  git -C "$DIR" fetch --quiet --depth 1 origin main && git -C "$DIR" reset --quiet --hard FETCH_HEAD ||
    fail "Nie udało się pobrać nowej wersji plików do $DIR." 'Sprawdź połączenie serwera z internetem i spróbuj ponownie.'
elif [ -e "$DIR" ] && [ -n "$(ls -A "$DIR" 2>/dev/null)" ]; then
  fail "Katalog $DIR już istnieje i zawiera inne pliki." 'Usuń go albo wskaż inny: dodaj przed „bash” DRUKSTUDIO_DIR=/inna/sciezka'
else
  say "Pobieram pliki do $DIR"
  git clone --quiet --depth 1 "$REPO_URL" "$DIR" || fail 'Nie udało się pobrać plików z GitHuba.' 'Sprawdź połączenie serwera z internetem i spróbuj ponownie.'
fi
cd "$DIR/apps/api"

# ---------- 6. Ustawienia (.env) ----------
if [ -f .env ]; then
  say 'Zostawiam istniejące ustawienia (.env), zmieniam tylko adres serwera'
else
  say 'Tworzę ustawienia (.env)'
  cp .env.example .env
fi
set_env() {
  if grep -q "^$1=" .env; then
    sed -i "s|^$1=.*|$1=$2|" .env
  else
    printf '\n%s=%s\n' "$1" "$2" >>.env
  fi
}
set_env API_DOMAIN "$DOMAIN"
if [ "$MODE" = strona ]; then
  set_env CADDYFILE Caddyfile.strona
  set_env ALLOWED_ORIGINS "https://$DOMAIN"
  set_env APP_URL "https://$DOMAIN/"
else
  set_env CADDYFILE Caddyfile
fi
if [ -n "$SYSTEM_CADDY" ]; then
  # Serwer kont tylko lokalnie (127.0.0.1:8787), bez kontenera Caddy – także przy ręcznym „docker compose …”.
  set_env COMPOSE_FILE docker-compose.yml:docker-compose.nginx.yml
  touch "$DIR/.caddy-systemowy"
else
  sed -i '/^COMPOSE_FILE=/d' .env
  rm -f "$DIR/.caddy-systemowy"
fi
chmod 600 .env

# ---------- 6b. Konta z poprzedniego serwera (przeprowadzka) ----------
# Plik drukstudio-dane.tar.gz (z „przeprowadzka.sh spakuj” na starym serwerze) w katalogu domowym – albo wskazany
# w DRUKSTUDIO_DANE. Wczytywany tylko na serwer bez kont, więc ponowne uruchomienie instalatora niczego nie nadpisze.
PACZKA=${DRUKSTUDIO_DANE:-}
IMPORTED=''
if [ -z "$PACZKA" ]; then
  for h in "$(getent passwd "${SUDO_USER:-root}" | cut -d: -f6)" /root; do
    if [ -n "$h" ] && [ -f "$h/drukstudio-dane.tar.gz" ]; then
      PACZKA="$h/drukstudio-dane.tar.gz"
      break
    fi
  done
fi
if [ -n "$PACZKA" ]; then
  [ -f "$PACZKA" ] || fail "Nie ma pliku $PACZKA."
  # Plik bazy powstaje (pusty) już przy pierwszym starcie serwera kont – sam plik nie znaczy, że są w nim konta.
  ILE_KONT=''
  if [ -e "$DIR/dane/uzytkownicy/konta.db" ]; then
    ILE_KONT=$(docker compose exec -T api node src/cli.ts stats 2>/dev/null | sed -n 's/^Konta: \([0-9]*\).*/\1/p' || true)
    if [ -z "$ILE_KONT" ] && command -v sqlite3 >/dev/null 2>&1; then
      ILE_KONT=$(sqlite3 -readonly "$DIR/dane/uzytkownicy/konta.db" 'SELECT COUNT(*) FROM users;' 2>/dev/null || true)
    fi
    ILE_KONT=${ILE_KONT:-nieznana}
  fi
  if [ -n "$ILE_KONT" ] && [ "$ILE_KONT" != 0 ]; then
    if [ "$ILE_KONT" = nieznana ]; then
      note "Pomijam $PACZKA – na tym serwerze jest już baza kont, a nie udało się sprawdzić, ile ich jest (serwer kont nie działa)."
      note 'Paczki NIE usuwaj. Gdy serwer kont ruszy, uruchom instalator jeszcze raz – wczyta ją, jeśli kont nie ma.'
    else
      note "Pomijam $PACZKA – na tym serwerze są już konta ($ILE_KONT), nie nadpisuję ich."
    fi
  else
    say "Przenoszę konta i dane z $PACZKA"
    LISTA=$(tar -tzvf "$PACZKA" 2>/dev/null) || fail "Plik $PACZKA jest uszkodzony albo niepełny." 'Skopiuj go jeszcze raz ze starego serwera.'
    # Tylko zwykłe pliki i katalogi „uzytkownicy” i „baza” – nic poza katalogiem danych.
    if printf '%s\n' "$LISTA" | cut -c1 | grep -qv '^[-d]$' ||
      tar -tzf "$PACZKA" | grep -Evq '^(uzytkownicy|baza)(/[A-Za-z0-9._-]+)?/?$'; then
      fail "Plik $PACZKA nie wygląda na paczkę z danymi DrukStudio – nie wczytuję go."
    fi
    tar -tzf "$PACZKA" | grep -x 'uzytkownicy/konta.db' >/dev/null || fail "W pliku $PACZKA nie ma kont (uzytkownicy/konta.db)."
    if [ "$ILE_KONT" = 0 ]; then
      # Serwer ruszył wcześniej bez paczki: pustą bazę odkładamy na bok (dopiero po sprawdzeniu paczki)
      # i wczytujemy konta z paczki. Serwer kont uruchomi ponownie krok 8.
      PUSTA="$DIR/dane/pusta-baza-$(date -u +%Y-%m-%d_%H-%M-%S)"
      note 'Na tym serwerze jest pusta baza (0 kont) – odkładam ją i wczytuję konta z paczki.'
      docker compose stop api >/dev/null 2>&1 || true
      mkdir -p "$PUSTA/uzytkownicy" "$PUSTA/baza"
      for f in "$DIR"/dane/uzytkownicy/konta.db* "$DIR"/dane/baza/dane.db*; do
        if [ -e "$f" ]; then mv "$f" "$PUSTA/$(basename "$(dirname "$f")")/"; fi
      done
    fi
    mkdir -p "$DIR/dane"
    tar -xzf "$PACZKA" -C "$DIR/dane" --numeric-owner
    # Serwer kont działa w kontenerze jako użytkownik „node” (uid 1000).
    chown -R 1000:1000 "$DIR/dane/uzytkownicy" "$DIR/dane/baza"
    chmod 700 "$DIR/dane/uzytkownicy" "$DIR/dane/baza"
    IMPORTED=1
  fi
fi

# ---------- 7. Zapora ----------
UFW=''
if command -v ufw >/dev/null 2>&1; then UFW=$(ufw status 2>/dev/null || true); fi
case "$UFW" in
  'Status: active'*)
    say 'Otwieram w zaporze porty 80 i 443'
    ufw allow 80/tcp >/dev/null
    ufw allow 443/tcp >/dev/null
    ;;
esac

# ---------- 8. Start ----------
if [ "$MODE" = strona ]; then
  say 'Pobieram stronę, buduję i uruchamiam serwer kont (pierwszy raz trwa 1–3 minuty)'
  bash "$DIR/apps/api/update.sh" --zawsze ||
    fail 'Nie udało się dokończyć instalacji – przyczyna jest opisana powyżej.' 'Jeśli Docker nie działa, uruchom go: sudo systemctl start docker'
  chmod a+x "$DIR/apps/api/drukstudio.sh" 2>/dev/null || true
  [ -d /usr/local/bin ] && ln -sfn "$DIR/apps/api/drukstudio.sh" /usr/local/bin/drukstudio 2>/dev/null || true
  if command -v systemctl >/dev/null 2>&1 && [ -d /run/systemd/system ]; then
    say 'Włączam automatyczne aktualizacje (co 10 minut sprawdzanie nowej wersji)'
    cat >/etc/systemd/system/drukstudio-aktualizacja.service <<UNIT
[Unit]
Description=Aktualizacja DrukStudio (strona i serwer kont)
After=network-online.target docker.service
Wants=network-online.target

[Service]
Type=oneshot
Environment=DRUKSTUDIO_DIR=$DIR
ExecStart=/bin/bash $DIR/apps/api/update.sh
UNIT
    cat >/etc/systemd/system/drukstudio-aktualizacja.timer <<'UNIT'
[Unit]
Description=Aktualizacja DrukStudio co 10 minut

[Timer]
OnBootSec=3min
OnUnitActiveSec=10min
RandomizedDelaySec=60

[Install]
WantedBy=timers.target
UNIT
    systemctl daemon-reload
    systemctl enable --now drukstudio-aktualizacja.timer >/dev/null 2>&1 ||
      note "Nie udało się włączyć automatycznych aktualizacji – aktualizuj ręcznie: sudo bash $DIR/apps/api/update.sh"
  else
    note "Brak systemd – aktualizuj ręcznie: sudo bash $DIR/apps/api/update.sh"
  fi
  HEALTH="https://$DOMAIN/api/v1/health"
else
  say 'Buduję i uruchamiam serwer kont (pierwszy raz trwa 1–3 minuty)'
  docker compose up -d --build --quiet-pull ||
    fail 'Nie udało się uruchomić serwera kont (szczegóły powyżej).' 'Jeśli Docker nie działa, uruchom go: sudo systemctl start docker'
  HEALTH="https://$DOMAIN/v1/health"
fi

say "Czekam, aż serwer odpowie pod https://$DOMAIN (certyfikat HTTPS pojawia się zwykle w ciągu minuty)"
OK=''
for _ in $(seq 1 36); do
  BODY=$(curl -fsS --max-time 8 "$HEALTH" 2>/dev/null || true)
  case "$BODY" in
    *'"ok":true'*)
      if [ "$MODE" = api ] || curl -fsS --max-time 8 "https://$DOMAIN/" 2>/dev/null | grep -q '/_expo/static/'; then
        OK=1
        break
      fi
      ;;
  esac
  sleep 5
done

if [ -z "$OK" ]; then
  printf '\n' >&2
  docker compose ps >&2 || true
  docker compose logs --tail 25 >&2 || true
  fail "Serwer jest uruchomiony, ale nie odpowiada jeszcze pod https://$DOMAIN." \
    'Najczęstsze przyczyny: wpis DNS jeszcze się nie rozszedł albo porty 80 i 443 są zamknięte' \
    'w zaporze dostawcy (w OVH: panel → Network → Firewall).' \
    "Sprawdź za kilka minut:  curl $HEALTH   (poprawna odpowiedź zaczyna się od {\"ok\":true)"
fi

PRZENIESIONE=''
if [ -n "$IMPORTED" ]; then
  KONTA=$(docker compose exec -T api node src/cli.ts stats 2>/dev/null || true)
  # Dane są już na serwerze – kopia w katalogu domowym nie jest potrzebna.
  rm -f "$PACZKA"
  PRZENIESIONE=$(printf '\n Przeniesione z poprzedniego serwera:\n   %s\n' "${KONTA:-konta i dane}")
fi
POCZTA=''
grep -q '^SMTP_HOST=..*' .env || POCZTA=$(printf '\n E-maile „Nie pamiętasz hasła?” (opcjonalnie):\n   sudo bash %s/apps/api/poczta.sh\n' "$DIR")

if [ "$MODE" = strona ]; then
  cat <<EOF

============================================================
 GOTOWE – DrukStudio działa:

     https://$DOMAIN
     (serwer kont: https://$DOMAIN/api)
$([ -n "$SYSTEM_CADDY" ] && printf '\n Dopisane do Caddy na tym serwerze: /etc/caddy/drukstudio.caddy\n Pozostałe strony działają bez zmian. Poprzednia konfiguracja:\n /etc/caddy/Caddyfile.przed-drukstudio\n')
$PRZENIESIONE$POCZTA

 Nowe wersje instalują się same (co 10 minut sprawdzanie).
 Ręczna aktualizacja:  sudo bash $DIR/apps/api/update.sh

 Pliki:  $DIR/strona/www   strona
         $DIR/apps/api     serwer kont (obsługa: README.md)

 Dane:   $DIR/dane
     uzytkownicy   konta
     baza          to, co konta zapisują (historia, formaty, ustawienia)
     kopia         kopie zapasowe – robią się same, raz na dobę
============================================================
EOF
  exit 0
fi

cat <<EOF

============================================================
 GOTOWE – serwer kont działa:

     https://$DOMAIN

 Ostatni krok: podaj ten adres osobie (lub asystentowi), która
 prowadzi stronę – po wpisaniu go do ustawień strony pojawi się
 na niej przycisk „Zaloguj się”.
$PRZENIESIONE$POCZTA

 Pliki serwera:  $DIR/apps/api   (obsługa: README.md)

 Dane:           $DIR/dane
     uzytkownicy   konta
     baza          to, co konta zapisują (historia, formaty, ustawienia)
     kopia         kopie zapasowe – robią się same, raz na dobę
============================================================
EOF
