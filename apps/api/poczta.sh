#!/usr/bin/env bash
# Włącza e-maile „Nie pamiętasz hasła?” w DrukStudio (wysyłka linku do ustawienia nowego hasła).
#
#   sudo bash /opt/drukstudio/apps/api/poczta.sh           ustawienie skrzynki (pyta o adres i hasło aplikacji)
#   sudo bash /opt/drukstudio/apps/api/poczta.sh wylacz    wyłączenie wysyłki e-maili
#
# Hasło wpisuje się tylko tutaj, na serwerze (nie widać go podczas pisania). Trafia do pliku .env, który może
# czytać wyłącznie administrator. Po zapisaniu skrypt wysyła wiadomość próbną; jeśli się nie uda, przywraca
# poprzednie ustawienia.
set -euo pipefail

DIR=${DRUKSTUDIO_DIR:-/opt/drukstudio}
API="$DIR/apps/api"
DOMYSLNY=kontakt.drukstudio@gmail.com
KLUCZE='SMTP_HOST|SMTP_PORT|SMTP_USER|SMTP_PASS|SMTP_SECURE|MAIL_FROM'

say() { printf '\n==> %s\n' "$*"; }
note() { printf '    %s\n' "$*"; }
fail() {
  printf '\nBŁĄD: %s\n' "$1" >&2
  shift || true
  for line in "$@"; do printf '  %s\n' "$line" >&2; done
  exit 1
}

[ "$(id -u)" -eq 0 ] || fail 'Potrzebne są uprawnienia administratora.' "Uruchom:  sudo bash $API/poczta.sh"
[ -f "$API/.env" ] || fail "Na tym serwerze nie ma DrukStudio (brak $API/.env) – najpierw uruchom instalator."
cd "$API"

# Zapisuje ustawienia skrzynki (bez użycia sed – hasło może zawierać dowolne znaki).
zapisz() {
  local tmp
  tmp=$(mktemp "$API/.env.XXXXXX")
  grep -Ev "^($KLUCZE)=" .env >"$tmp" || true
  cat >>"$tmp"
  chmod 600 "$tmp"
  mv -f "$tmp" .env
}
# Ponowne uruchomienie serwera kont z nowymi ustawieniami i czekanie, aż odpowie.
restart() {
  docker compose up -d --force-recreate --no-deps api >/dev/null 2>&1 || docker compose up -d --force-recreate --no-deps api >&2
  local body=''
  for _ in $(seq 1 30); do
    # Pytamy serwer kont bezpośrednio (wewnątrz kontenera) – niezależnie od DNS i Caddy.
    body=$(docker compose exec -T api node -e "fetch('http://127.0.0.1:8787/v1/health').then(r=>r.text()).then(t=>process.stdout.write(t)).catch(()=>{})" 2>/dev/null || true)
    case "$body" in *'"ok":true'*) printf '%s' "$body"; return 0 ;; esac
    sleep 2
  done
  return 1
}

if [ "${1:-}" = wylacz ]; then
  say 'Wyłączam wysyłkę e-maili'
  zapisz </dev/null
  restart >/dev/null || fail 'Serwer kont nie odpowiada po zmianie – sprawdź: sudo docker compose logs api'
  note 'Gotowe. „Nie pamiętasz hasła?” znika z ekranu logowania; link do nowego hasła da polecenie reset-link (README).'
  exit 0
fi

(: </dev/tty >/dev/tty) 2>/dev/null || fail 'Ten skrypt zadaje pytania – uruchom go w oknie terminala (SSH).'

printf '\nAdres skrzynki, z której serwer ma wysyłać e-maile [%s]: ' "$DOMYSLNY" >/dev/tty
read -r ADRES </dev/tty || true
ADRES=$(printf '%s' "${ADRES:-$DOMYSLNY}" | tr -d '[:space:]' | tr '[:upper:]' '[:lower:]')
printf '%s' "$ADRES" | grep -Eq '^[^@]+@[a-z0-9.-]+\.[a-z]{2,}$' || fail "„$ADRES” nie wygląda na adres e-mail."

case "$ADRES" in
  *@gmail.com | *@googlemail.com)
    HOST=smtp.gmail.com
    printf '\nGmail: wpisz HASŁO APLIKACJI (16 liter z myaccount.google.com/apppasswords),\nnie zwykłe hasło do Gmaila. Podczas pisania nic nie widać – to normalne.\n' >/dev/tty
    ;;
  *)
    printf 'Serwer poczty wychodzącej (SMTP) [ssl0.ovh.net]: ' >/dev/tty
    read -r HOST </dev/tty || true
    HOST=$(printf '%s' "${HOST:-ssl0.ovh.net}" | tr -d '[:space:]')
    printf '%s' "$HOST" | grep -Eq '^[A-Za-z0-9.-]+$' || fail "„$HOST” nie wygląda na adres serwera."
    printf '\nPodczas pisania hasła nic nie widać – to normalne.\n' >/dev/tty
    ;;
esac
printf 'Hasło do skrzynki %s: ' "$ADRES" >/dev/tty
read -rs HASLO </dev/tty || true
printf '\n' >/dev/tty
# Google pokazuje hasło aplikacji w grupach po 4 litery – spacje nie są jego częścią.
[ "$HOST" = smtp.gmail.com ] && HASLO=$(printf '%s' "$HASLO" | tr -d '[:space:]')
[ -n "$HASLO" ] || fail 'Nie wpisano hasła – nic nie zmieniłem.'
case "$HASLO" in *"'"* | *$'\n'*) fail 'Hasło zawiera apostrof – tego skrypt nie obsługuje. Ustaw w skrzynce inne hasło.' ;; esac

POPRZEDNIE=$(mktemp)
trap 'rm -f "$POPRZEDNIE"' EXIT
cp -p .env "$POPRZEDNIE"

say 'Zapisuję ustawienia i uruchamiam ponownie serwer kont'
printf "SMTP_HOST=%s\nSMTP_PORT=465\nSMTP_USER=%s\nSMTP_PASS='%s'\nMAIL_FROM='DrukStudio <%s>'\n" "$HOST" "$ADRES" "$HASLO" "$ADRES" | zapisz
unset HASLO
BODY=$(restart) || true
if [ -z "$BODY" ]; then
  printf '\nSerwer kont nie wystartował z nowymi ustawieniami:\n' >&2
  docker compose logs --tail 5 api >&2 || true
fi

say "Wysyłam wiadomość próbną na $ADRES"
if [ -n "$BODY" ] && docker compose exec -T api node src/cli.ts test-mail "$ADRES"; then
  cat <<EOF

============================================================
 GOTOWE – e-maile działają.

 Sprawdź skrzynkę $ADRES: powinna tam być wiadomość
 „DrukStudio – wiadomość próbna” (zajrzyj też do spamu).

 Na stronie, w oknie logowania, działa teraz
 „Nie pamiętasz hasła?” – link przychodzi z adresu $ADRES.
============================================================
EOF
  exit 0
fi

say 'Nie udało się wysłać – przywracam poprzednie ustawienia'
cp -p "$POPRZEDNIE" .env
restart >/dev/null || true
if [ "$HOST" = smtp.gmail.com ]; then
  fail 'Gmail nie przyjął logowania (komunikat powyżej). Nic nie zostało zmienione.' \
    'Najczęstsza przyczyna: wpisane zwykłe hasło zamiast hasła aplikacji albo wyłączona weryfikacja dwuetapowa.' \
    'Utwórz nowe hasło aplikacji (myaccount.google.com/apppasswords) i uruchom skrypt jeszcze raz.'
fi
fail 'Skrzynka nie przyjęła logowania albo serwer SMTP jest nieosiągalny (komunikat powyżej). Nic nie zostało zmienione.' \
  'Sprawdź adres, hasło i serwer SMTP u dostawcy poczty i uruchom skrypt jeszcze raz.'
