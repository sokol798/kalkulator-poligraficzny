#!/usr/bin/env bash
# Kopie poza serwerem: co noc zaszyfrowana kopia DrukStudio (konta i dane) i Opiekun App (baza i pliki)
# trafia do magazynu w chmurze zgodnego z S3 (np. OVHcloud Object Storage, Backblaze B2, Cloudflare R2).
# Szyfrowanie robi serwer (rclone crypt) – dostawca magazynu widzi tylko zaszyfrowane pliki. Hasło szyfrowania zna
# tylko właściciel: bez niego kopii nie da się otworzyć.
#
#   drukstudio kopia-zdalna ustaw         ustawienie magazynu i hasła, próba zapisu, codzienna wysyłka o 4:20
#   drukstudio kopia-zdalna wyslij        wysyłka od ręki (to samo robi codziennie timer)
#   drukstudio kopia-zdalna lista         kopie w magazynie
#   drukstudio kopia-zdalna stan          ostatnia udana wysyłka i ewentualny błąd
#   drukstudio kopia-zdalna pobierz APP DZIEŃ KATALOG   pobranie i odszyfrowanie (używa tego „drukstudio przywroc”)
#   drukstudio kopia-zdalna wylacz        wyłączenie codziennej wysyłki (ustawienia zostają)
#
# W magazynie: drukstudio/RRRR-MM-DD/… i opiekunapp/RRRR-MM-DD/… – kopie starsze niż 30 dni są usuwane.
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
  if [ -f "$0" ]; then exec sudo bash "$(readlink -f "$0")" "$@"; fi
  echo 'Potrzebne są uprawnienia administratora – uruchom: sudo bash kopia-zdalna.sh …' >&2
  exit 1
fi

SKRYPT=$(readlink -f "$0")
API=$(dirname "$SKRYPT")
DIR=${DRUKSTUDIO_DIR:-$(cd "$API/../.." && pwd)}
DANE="$DIR/dane"
OPIEKUN=${OPIEKUN_DIR:-/opt/opiekunapp}
CONF=${KOPIA_ZDALNA_CONF:-/etc/drukstudio/kopia-zdalna.conf}
STAN=${KOPIA_ZDALNA_STAN:-/var/lib/drukstudio}
DNI=30
# Kopia starsza niż tyle godzin nie liczy się jako świeża – jej wysłanie to ostrzeżenie, a nie udana wysyłka.
STARA_H=26
TIMER=drukstudio-kopia-zdalna
# Magazyny opisują wyłącznie zmienne RCLONE_CONFIG_* z $CONF – bez pliku rclone.conf (i bez komunikatu o jego braku).
export RCLONE_CONFIG=/dev/null

b() { printf '\033[1m%s\033[0m\n' "$*"; }
ok() { printf '  \033[32m✓\033[0m %s\n' "$*"; }
uwaga() { printf '  \033[33m!\033[0m %s\n' "$*"; }
info() { printf '    %s\n' "$*"; }
blad() {
  printf '\n  \033[31m✗ BŁĄD:\033[0m %s\n' "$1" >&2
  shift
  local l
  for l in "$@"; do printf '    %s\n' "$l" >&2; done
  exit 1
}
pytaj() {
  local odp
  printf '%s' "$1" >/dev/tty
  read -r odp </dev/tty || odp=''
  printf '%s' "$odp"
}
pytaj_ukryte() {
  local odp
  printf '%s' "$1" >/dev/tty
  read -rs odp </dev/tty || odp=''
  printf '\n' >/dev/tty
  printf '%s' "$odp"
}

wczytaj_ustawienia() {
  [ -f "$CONF" ] || blad 'Kopie poza serwerem nie są jeszcze ustawione.' 'Ustaw je poleceniem: drukstudio kopia-zdalna ustaw'
  # shellcheck disable=SC1090
  set -a
  . "$CONF"
  set +a
}

wymagaj_rclone() {
  command -v rclone >/dev/null 2>&1 && return
  b 'Instaluję rclone (wysyłka kopii do chmury)' >&2
  DEBIAN_FRONTEND=noninteractive apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq rclone >/dev/null ||
    blad 'Nie udało się zainstalować rclone.' 'Spróbuj ręcznie: sudo apt-get install -y rclone'
}

ustaw() {
  wymagaj_rclone
  b 'Kopie poza serwerem – ustawienie'
  info 'Potrzebny jest magazyn w chmurze zgodny z S3 (np. OVHcloud Object Storage, Backblaze B2, Cloudflare R2)'
  info 'z utworzonym pojemnikiem (bucket) i kluczem dostępu. Instrukcja: apps/api/README.md, „Kopie poza serwerem”.'
  echo
  local endpoint region bucket key secret haslo haslo2
  endpoint=$(pytaj 'Adres magazynu (endpoint) [https://s3.waw.io.cloud.ovh.net]: ')
  endpoint=${endpoint:-https://s3.waw.io.cloud.ovh.net}
  case "$endpoint" in https://*) ;; *) blad 'Adres magazynu musi zaczynać się od https://' ;; esac
  region=$(pytaj 'Region [waw]: ')
  region=${region:-waw}
  bucket=$(pytaj 'Nazwa pojemnika (bucket): ')
  printf '%s' "$bucket" | grep -Eq '^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$' || blad "„$bucket” nie wygląda na nazwę pojemnika (małe litery, cyfry, kropki i myślniki)."
  key=$(pytaj 'Klucz dostępu (Access key): ')
  [ -n "$key" ] || blad 'Podaj klucz dostępu.'
  secret=$(pytaj_ukryte 'Klucz tajny (Secret key) – podczas pisania nic nie widać: ')
  [ -n "$secret" ] || blad 'Podaj klucz tajny.'
  echo
  info 'Teraz hasło szyfrowania kopii. ZAPISZ JE w bezpiecznym miejscu (np. menedżer haseł, kartka w sejfie):'
  info 'bez niego kopii nie da się otworzyć – także wtedy, gdy ten serwer przestanie istnieć.'
  haslo=$(pytaj_ukryte 'Hasło szyfrowania (co najmniej 12 znaków): ')
  [ "${#haslo}" -ge 12 ] || blad 'Hasło szyfrowania musi mieć co najmniej 12 znaków – chroni kopie z kontami użytkowników.'
  haslo2=$(pytaj_ukryte 'Powtórz hasło szyfrowania: ')
  [ "$haslo" = "$haslo2" ] || blad 'Hasła się różnią – nic nie zapisałem.'

  # Hasło idzie do rclone przez wejście, a nie jako argument – nie widać go na liście procesów,
  # a hasło zaczynające się od myślnika nie jest brane za opcję.
  local tmp haslo_ukryte
  haslo_ukryte=$(printf '%s' "$haslo" | rclone obscure - 2>/dev/null || true)
  [ -n "$haslo_ukryte" ] || blad 'Nie udało się przygotować hasła szyfrowania – nic nie zapisałem.' 'Spróbuj jeszcze raz; jeśli błąd wraca, wklej mi ten komunikat.'
  tmp=$(mktemp)
  chmod 600 "$tmp"
  {
    echo '# Kopie poza serwerem (drukstudio kopia-zdalna). Plik tylko dla administratora – zawiera klucze.'
    printf 'RCLONE_CONFIG_ZDALNA_TYPE=s3\nRCLONE_CONFIG_ZDALNA_PROVIDER=Other\n'
    printf 'RCLONE_CONFIG_ZDALNA_ENDPOINT=%q\nRCLONE_CONFIG_ZDALNA_REGION=%q\n' "$endpoint" "$region"
    printf 'RCLONE_CONFIG_ZDALNA_ACCESS_KEY_ID=%q\nRCLONE_CONFIG_ZDALNA_SECRET_ACCESS_KEY=%q\n' "$key" "$secret"
    printf 'RCLONE_CONFIG_ZDALNA_NO_CHECK_BUCKET=true\n'
    printf 'RCLONE_CONFIG_SZYFR_TYPE=crypt\nRCLONE_CONFIG_SZYFR_REMOTE=%q\n' "zdalna:$bucket/drukstudio-kopie"
    printf 'RCLONE_CONFIG_SZYFR_FILENAME_ENCRYPTION=off\nRCLONE_CONFIG_SZYFR_DIRECTORY_NAME_ENCRYPTION=false\n'
    printf 'RCLONE_CONFIG_SZYFR_PASSWORD=%q\n' "$haslo_ukryte"
  } >"$tmp"

  b 'Sprawdzam zapis do magazynu'
  (
    set -a
    # shellcheck disable=SC1090
    . "$tmp"
    set +a
    proba=$(mktemp -d)
    echo "próba $(date -u +%FT%TZ)" >"$proba/proba.txt"
    # Szybka próba: przy złym adresie albo kluczu błąd ma się pokazać po kilkunastu sekundach, a nie po kilku minutach.
    szybko=(--quiet --retries 1 --low-level-retries 2 --contimeout 15s --timeout 60s)
    rclone copy "$proba/proba.txt" szyfr:proba "${szybko[@]}" &&
      rclone cat szyfr:proba/proba.txt "${szybko[@]}" | grep -q '^próba' &&
      rclone purge szyfr:proba "${szybko[@]}"
    rc=$?
    rm -rf "$proba"
    exit $rc
  ) || {
    rm -f "$tmp"
    blad 'Nie udało się zapisać próbnego pliku w magazynie – nic nie zapisałem.' 'Sprawdź adres, region, nazwę pojemnika i klucze (czy klucz ma prawo zapisu do tego pojemnika).'
  }
  ok 'Zapis i odczyt z magazynu działają (dane są szyfrowane przed wysyłką).'
  mkdir -p "$(dirname "$CONF")"
  chmod 700 "$(dirname "$CONF")"
  mv "$tmp" "$CONF"
  chmod 600 "$CONF"

  if command -v systemctl >/dev/null 2>&1 && [ -d /run/systemd/system ]; then
    cat >"/etc/systemd/system/$TIMER.service" <<UNIT
[Unit]
Description=DrukStudio – kopia poza serwerem
After=docker.service network-online.target
Wants=network-online.target

[Service]
Type=oneshot
Environment=DRUKSTUDIO_DIR=$DIR
ExecStart=/bin/bash $SKRYPT wyslij
UNIT
    cat >"/etc/systemd/system/$TIMER.timer" <<'UNIT'
[Unit]
Description=DrukStudio – kopia poza serwerem (codziennie ok. 4:20)

[Timer]
OnCalendar=*-*-* 04:20:00
RandomizedDelaySec=900
Persistent=true

[Install]
WantedBy=timers.target
UNIT
    systemctl daemon-reload
    systemctl enable --now "$TIMER.timer" >/dev/null
    ok 'Codzienna wysyłka włączona (ok. 4:20).'
  else
    uwaga 'Brak systemd – wysyłaj ręcznie: drukstudio kopia-zdalna wyslij'
  fi
  echo
  if pusty_serwer_a_w_magazynie_kopie; then
    uwaga 'W magazynie są już kopie, a na tym serwerze nie ma jeszcze kont – wysyłkę DrukStudio wstrzymuję.'
    info 'Przywróć dane: drukstudio przywroc --zdalna  (lista kopii: drukstudio kopia-zdalna lista)'
    info 'Wysyłka ruszy sama, gdy na serwerze będą konta.'
    return 0
  fi
  b 'Pierwsza wysyłka'
  wyslij ''
}

# Nowy serwer po awarii: w magazynie są kopie z poprzedniego serwera, a tu nie ma jeszcze ani jednego konta
# i ten serwer nigdy niczego nie wysłał. Pusta baza nie może wtedy stać się „najnowszą kopią” w magazynie.
pusty_serwer_a_w_magazynie_kopie() {
  [ ! -f "$STAN/kopia-zdalna-ok" ] || return 1
  local konta
  konta=$(cd "$API" && docker compose exec -T api node src/cli.ts stats 2>/dev/null | sed -n 's/^Konta: \([0-9]*\).*/\1/p' || true)
  [ "$konta" = 0 ] || return 1
  [ -n "$(rclone lsf szyfr:drukstudio --dirs-only 2>/dev/null || true)" ]
}

# Porządki w magazynie jednej aplikacji: dni starsze niż DNI znikają, ale 3 najnowsze zostają zawsze
# (także wtedy, gdy aplikacja od dawna nie dostarczyła nowej kopii). Katalogi nazywają się datą wysyłki.
sprzataj_magazyn() {
  local d granica
  granica=$(date -u -d "-$DNI days" +%F)
  { rclone lsf "szyfr:$1" --dirs-only 2>/dev/null || true; } | sed 's#/$##' | { grep -E '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' || true; } | sort | head -n -3 |
    while IFS= read -r d; do
      if [[ "$d" < "$granica" ]]; then rclone purge "szyfr:$1/$d" --quiet 2>/dev/null || true; fi
    done
}

# Najnowszy katalog kopii (nazwa RRRR-MM-DD_GG-MM-SS) w podanym katalogu albo nic.
najnowsza() { ls -1 "$1" 2>/dev/null | grep -E '^[0-9]{4}-[0-9]{2}-[0-9]{2}_[0-9]{2}-[0-9]{2}-[0-9]{2}$' | sort | tail -1 || true; }
wiek_h() { echo $((($(date +%s) - $(stat -c %Y "$1")) / 3600)); }

wyslij() {
  wczytaj_ustawienia
  wymagaj_rclone
  mkdir -p "$STAN"
  local dzien tmp n log wyslane=0 app pusta=''
  local -a stare=() wyslane_app=()
  [ "${1:-}" = --pusta ] && pusta=1
  dzien=$(date -u +%F)
  tmp=$(mktemp -d)
  log="$STAN/kopia-zdalna-blad.txt"
  : >"$log"
  # Nieudana wysyłka zostawia ślad, który pokazuje „drukstudio stan” i „drukstudio kopia-zdalna stan”.
  porazka() {
    date -u +%FT%TZ >"$STAN/kopia-zdalna-ostatni-blad"
    echo "$1" >>"$log"
    rm -rf "$tmp"
    local -a szczegoly=()
    mapfile -t szczegoly < <(grep -v "^$1\$" "$log" 2>/dev/null | tail -n 2)
    blad "$1" "${szczegoly[@]}" 'Sprawdź połączenie i klucze: drukstudio kopia-zdalna stan'
  }
  # DrukStudio: świeża kopia, jeśli ostatnia ma ponad 20 godzin.
  if [ -z "$pusta" ] && pusty_serwer_a_w_magazynie_kopie; then
    uwaga 'DrukStudio: na tym serwerze nie ma kont, a w magazynie są kopie z poprzedniego serwera – nie wysyłam pustej bazy.'
    info 'Przywróć dane: drukstudio przywroc --zdalna   (albo wyślij mimo to: drukstudio kopia-zdalna wyslij --pusta)'
    stare+=('DrukStudio: serwer bez kont, w magazynie są starsze kopie – wysyłka wstrzymana do przywrócenia danych (drukstudio przywroc --zdalna).')
  elif [ -d "$DANE/kopia" ]; then
    n=$(najnowsza "$DANE/kopia")
    if [ -z "$n" ] || [ "$(wiek_h "$DANE/kopia/$n")" -ge 20 ]; then
      (cd "$API" && docker compose exec -T api node src/cli.ts backup >/dev/null 2>>"$log") || true
      n=$(najnowsza "$DANE/kopia")
    fi
    if [ -n "$n" ]; then
      tar -C "$DANE/kopia" -cf "$tmp/drukstudio-$n.tar" "$n" 2>>"$log" || porazka 'Nie udało się spakować kopii DrukStudio.'
      rclone copy "$tmp/drukstudio-$n.tar" "szyfr:drukstudio/$dzien" --quiet 2>>"$log" || porazka 'Nie udało się wysłać kopii DrukStudio do magazynu.'
      wyslane=$((wyslane + 1))
      wyslane_app+=(drukstudio)
      if [ "$(wiek_h "$DANE/kopia/$n")" -ge "$STARA_H" ]; then
        uwaga "DrukStudio: nie udało się zrobić nowej kopii – wysłałem ostatnią, z $n."
        stare+=("DrukStudio: nie udało się zrobić nowej kopii – wysłana została stara, z $n.")
      else
        ok "DrukStudio: kopia $n wysłana"
      fi
    fi
  fi
  # Opiekun App: najnowsza kopia z /opt/opiekunapp/kopie (robi ją codziennie „drukstudio opiekun kopie-auto”).
  if [ -d "$OPIEKUN/kopie" ]; then
    n=$(najnowsza "$OPIEKUN/kopie")
    if { [ -z "$n" ] || [ "$(wiek_h "$OPIEKUN/kopie/$n")" -ge 20 ]; } && docker inspect -f '{{.State.Running}}' supabase-db 2>/dev/null | grep -q true; then
      bash "$API/opiekunapp.sh" kopia >/dev/null 2>>"$log" || true
      n=$(najnowsza "$OPIEKUN/kopie")
    fi
    if [ -n "$n" ]; then
      tar -C "$OPIEKUN/kopie" -cf "$tmp/opiekunapp-$n.tar" "$n" 2>>"$log" || porazka 'Nie udało się spakować kopii Opiekun App.'
      rclone copy "$tmp/opiekunapp-$n.tar" "szyfr:opiekunapp/$dzien" --quiet 2>>"$log" || porazka 'Nie udało się wysłać kopii Opiekun App do magazynu.'
      wyslane=$((wyslane + 1))
      wyslane_app+=(opiekunapp)
      if [ "$(wiek_h "$OPIEKUN/kopie/$n")" -ge "$STARA_H" ]; then
        uwaga "Opiekun App: nie udało się zrobić nowej kopii – wysłałem ostatnią, z $n."
        stare+=("Opiekun App: nie udało się zrobić nowej kopii – wysłana została stara, z $n.")
      else
        ok "Opiekun App: kopia $n wysłana"
      fi
    fi
  fi
  rm -rf "$tmp"
  if [ "${#stare[@]}" -gt 0 ]; then
    # Coś poszło do magazynu, ale nie jest to świeża kopia – to nie jest udana wysyłka. Przyczyna zostaje w dzienniku.
    date -u +%FT%TZ >"$STAN/kopia-zdalna-ostatni-blad"
    printf '%s\n' "${stare[@]}" >>"$log"
    blad 'Kopie poza serwerem nie są aktualne.' "${stare[@]}" 'Sprawdź: drukstudio stan'
  fi
  [ "$wyslane" -gt 0 ] || porazka 'Nie ma żadnej kopii do wysłania.'
  # Porządki w magazynie – tylko tej aplikacji, której świeża kopia właśnie doszła.
  for app in "${wyslane_app[@]}"; do sprzataj_magazyn "$app"; done
  date -u +%FT%TZ >"$STAN/kopia-zdalna-ok"
  rm -f "$STAN/kopia-zdalna-ostatni-blad" "$log"
  ok "Gotowe. Kopie w magazynie są przechowywane $DNI dni (3 najnowsze zostają zawsze)."
}

lista() {
  wczytaj_ustawienia
  wymagaj_rclone
  local out app pliki
  if ! out=$(rclone lsf -R --files-only "szyfr:" 2>&1); then
    case "$out" in
      *'directory not found'*) out='' ;;
      *) blad 'Nie udało się odczytać magazynu.' "$(printf '%s' "$out" | tail -n 2)" 'Sprawdź połączenie i klucze (drukstudio kopia-zdalna ustaw).' ;;
    esac
  fi
  for app in drukstudio opiekunapp; do
    if [ "$app" = drukstudio ]; then b 'DrukStudio'; else b 'Opiekun App'; fi
    pliki=$(printf '%s\n' "$out" | grep "^$app/[0-9-]*/.*\.tar$" | sort || true)
    if [ -z "$pliki" ]; then uwaga 'brak kopii w magazynie'; continue; fi
    printf '%s\n' "$pliki" | sed "s#^$app/##; s#/#   #" | while read -r l; do info "$l"; done
  done
  echo
  info 'Przywracanie: drukstudio przywroc --zdalna RRRR-MM-DD   ·   drukstudio opiekun przywroc --zdalna RRRR-MM-DD'
}

stan() {
  if [ ! -f "$CONF" ]; then
    uwaga 'Kopie poza serwerem: nie ustawione (drukstudio kopia-zdalna ustaw)'
    return 0
  fi
  local ostatnia
  ostatnia=$(cat "$STAN/kopia-zdalna-ok" 2>/dev/null || true)
  if [ -z "$ostatnia" ]; then
    uwaga 'Kopie poza serwerem: ustawione, ale jeszcze żadna nie została wysłana'
  elif [ $(($(date +%s) - $(date -d "$ostatnia" +%s))) -gt $((36 * 3600)) ]; then
    uwaga "Kopie poza serwerem: ostatnia udana wysyłka $ostatnia – ponad 36 godzin temu!"
  else
    ok "Kopie poza serwerem: ostatnia udana wysyłka $ostatnia (UTC)"
  fi
  if [ -f "$STAN/kopia-zdalna-ostatni-blad" ]; then
    uwaga "Ostatni błąd wysyłki: $(cat "$STAN/kopia-zdalna-ostatni-blad") – $(tail -n 2 "$STAN/kopia-zdalna-blad.txt" 2>/dev/null | tr '\n' ' ')"
  fi
}

# Pobranie i odszyfrowanie: APP (drukstudio|opiekunapp), DZIEŃ (RRRR-MM-DD lub pusty = najnowszy), KATALOG docelowy.
# Wypisuje ścieżkę rozpakowanego katalogu kopii.
pobierz() {
  local app=${1:-} dzien=${2:-} cel=${3:-}
  case "$app" in drukstudio | opiekunapp) ;; *) blad 'Podaj aplikację: drukstudio albo opiekunapp.' ;; esac
  [ -n "$cel" ] || blad 'Podaj katalog docelowy.'
  wczytaj_ustawienia
  wymagaj_rclone
  if [ -z "$dzien" ]; then dzien=$(rclone lsf "szyfr:$app" --dirs-only 2>/dev/null | sed 's#/$##' | sort | tail -1 || true); fi
  [ -n "$dzien" ] || blad 'W magazynie nie ma kopii tej aplikacji.'
  local plik
  plik=$(rclone lsf "szyfr:$app/$dzien" 2>/dev/null | grep '\.tar$' | sort | tail -1 || true)
  [ -n "$plik" ] || blad "W magazynie nie ma kopii z dnia $dzien."
  mkdir -p "$cel"
  rclone copy "szyfr:$app/$dzien/$plik" "$cel" --quiet || blad 'Nie udało się pobrać kopii (złe hasło szyfrowania albo brak połączenia).'
  tar -C "$cel" -xf "$cel/$plik" || blad 'Pobrana kopia jest uszkodzona.'
  rm -f "$cel/$plik"
  printf '%s/%s\n' "$cel" "${plik#"$app"-}" | sed 's/\.tar$//'
}

wylacz() {
  if command -v systemctl >/dev/null 2>&1; then
    systemctl disable --now "$TIMER.timer" >/dev/null 2>&1 || true
    rm -f "/etc/systemd/system/$TIMER.timer" "/etc/systemd/system/$TIMER.service"
    systemctl daemon-reload 2>/dev/null || true
  fi
  ok "Codzienna wysyłka kopii poza serwer wyłączona. Ustawienia zostały w $CONF (usuń go, jeśli nie są potrzebne)."
}

polecenie=${1:-stan}
shift || true
case "$polecenie" in
  ustaw) ustaw ;;
  wyslij | wyślij) wyslij "${1:-}" ;;
  lista) lista ;;
  stan) stan ;;
  pobierz) pobierz "$@" ;;
  wylacz | wyłącz) wylacz ;;
  *) echo "Nieznane polecenie: $polecenie (ustaw | wyslij | lista | stan | pobierz | wylacz)" >&2; exit 2 ;;
esac
