#!/usr/bin/env bash
# Instalator serwera kont DrukStudio na VPS z Ubuntu lub Debianem. Całość jednym poleceniem (wpisz swoją subdomenę):
#
#   curl -fsSL https://raw.githubusercontent.com/sokol798/kalkulator-poligraficzny/main/apps/api/install.sh | sudo bash -s -- api.twojadomena.pl
#
# Instaluje Dockera i Gita (jeśli ich nie ma), pobiera pliki do /opt/drukstudio, zapisuje ustawienia (.env),
# uruchamia serwer z automatycznym certyfikatem HTTPS i sprawdza, czy odpowiada.
# Dane leżą w /opt/drukstudio/dane, w katalogach: uzytkownicy (konta), baza (zapisane dane), kopia (kopie zapasowe).
# Można uruchamiać wielokrotnie – aktualizuje serwer, a kont i ich danych nie rusza.
set -euo pipefail

REPO_URL=${DRUKSTUDIO_REPO:-https://github.com/sokol798/kalkulator-poligraficzny.git}
DIR=${DRUKSTUDIO_DIR:-/opt/drukstudio}
GUIDE=https://github.com/sokol798/kalkulator-poligraficzny/blob/main/apps/api/README.md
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
    printf '\nAdres serwera kont (subdomena Twojej domeny, np. api.twojadomena.pl): ' >/dev/tty
    read -r DOMAIN </dev/tty || true
  fi
  [ -n "$DOMAIN" ] || fail 'Nie podano adresu serwera kont.' 'Dopisz go na końcu polecenia, np.:  ... | sudo bash -s -- api.twojadomena.pl'
fi

# „https://Api.Domena.pl/” → „api.domena.pl”
DOMAIN=$(printf '%s' "$DOMAIN" | tr '[:upper:]' '[:lower:]' | sed -e 's#^[a-z]*://##' -e 's#[/:].*$##' -e 's#\.$##')
printf '%s' "$DOMAIN" | grep -Eq '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$' ||
  fail "„$DOMAIN” nie wygląda na adres w internecie." 'Podaj subdomenę swojej domeny, np. api.twojadomena.pl (bez „https://”).'
case "$DOMAIN" in
  *twojadomena.pl | *example.com | *przyklad.pl) fail "„$DOMAIN” to adres z przykładu." 'Wpisz subdomenę własnej domeny, np. api.mojafirma.pl.' ;;
  *github.io) fail "„$DOMAIN” to adres strony, a nie serwera kont." 'Serwer kont potrzebuje subdomeny Twojej własnej domeny, np. api.mojafirma.pl.' ;;
esac
SUB=${DOMAIN%%.*}

# ---------- 2. Czy subdomena wskazuje na ten serwer ----------
say "Sprawdzam, czy $DOMAIN wskazuje na ten serwer"
SERVER_IP=$(ip -4 route get 1.1.1.1 2>/dev/null | sed -n 's/.* src \([0-9.]*\).*/\1/p' | head -n 1 || true)
DNS_IPS=$(getent ahostsv4 "$DOMAIN" 2>/dev/null | awk '{print $1}' | sort -u | tr '\n' ' ' | sed 's/ $//' || true)
DNS_HELP=(
  'W panelu, w którym zarządzasz domeną (w OVH: Domeny → twoja domena → Strefa DNS → Dodaj wpis → A), dodaj:'
  "    subdomena:  $SUB"
  "    cel (IPv4): ${SERVER_IP:-adres IP tego serwera}"
  'Odczekaj kilka–kilkanaście minut i uruchom to polecenie jeszcze raz.'
)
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
V6=$(getent ahostsv6 "$DOMAIN" 2>/dev/null | awk '$1 !~ /^::ffff:/ {print $1}' | sort -u || true)
if [ -n "$V6" ]; then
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
if [ -z "$RUNNING" ] && command -v ss >/dev/null 2>&1; then
  BUSY=$(ss -ltnpH 2>/dev/null | awk '$4 ~ /:(80|443)$/ {print "    " $4 "  " $NF}' | sort -u || true)
  if [ -n "$BUSY" ]; then
    fail 'Porty 80/443 są zajęte – na tym serwerze działa już inna strona lub serwer WWW:' "$BUSY" \
      'Serwer kont da się uruchomić obok niej, ale wymaga to kilku ręcznych kroków:' "$GUIDE#serwer-z-działającą-już-stroną"
  fi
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
  git -C "$DIR" pull --ff-only --quiet ||
    fail "Nie udało się zaktualizować plików w $DIR (ktoś zmienił je ręcznie)." "Sprawdź: git -C $DIR status"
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
if grep -q '^API_DOMAIN=' .env; then
  sed -i "s|^API_DOMAIN=.*|API_DOMAIN=$DOMAIN|" .env
else
  printf '\nAPI_DOMAIN=%s\n' "$DOMAIN" >>.env
fi
chmod 600 .env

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
say 'Buduję i uruchamiam serwer kont (pierwszy raz trwa 1–3 minuty)'
docker compose up -d --build --quiet-pull ||
  fail 'Nie udało się uruchomić serwera kont (szczegóły powyżej).' 'Jeśli Docker nie działa, uruchom go: sudo systemctl start docker'

say "Czekam, aż serwer odpowie pod https://$DOMAIN (certyfikat HTTPS pojawia się zwykle w ciągu minuty)"
OK=''
for _ in $(seq 1 36); do
  BODY=$(curl -fsS --max-time 8 "https://$DOMAIN/v1/health" 2>/dev/null || true)
  case "$BODY" in
    *'"ok":true'*)
      OK=1
      break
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
    "Sprawdź za kilka minut:  curl https://$DOMAIN/v1/health   (poprawna odpowiedź zaczyna się od {\"ok\":true)"
fi

cat <<EOF

============================================================
 GOTOWE – serwer kont działa:

     https://$DOMAIN

 Ostatni krok: podaj ten adres osobie (lub asystentowi), która
 prowadzi stronę – po wpisaniu go do ustawień strony pojawi się
 na niej przycisk „Zaloguj się”.

 Pliki serwera:  $DIR/apps/api   (obsługa: README.md)

 Dane:           $DIR/dane
     uzytkownicy   konta
     baza          to, co konta zapisują (historia, formaty, ustawienia)
     kopia         kopie zapasowe – robią się same, raz na dobę
============================================================
EOF
