#!/usr/bin/env bash
# Opiekun App (druga aplikacja na tym samym serwerze: Supabase w Dockerze + strona) – kopie bazy i porządek w katalogach.
# Wywołanie:  drukstudio opiekun stan | kopia | kopie-auto [wylacz] | przenies
#
#   stan         gdzie leży Opiekun App, czy działa, ostatnia kopia
#   kopia        kopia bazy danych (pg_dumpall) i plików (ustawienia, funkcje, przesłane pliki) do /opt/opiekunapp/kopie
#   kopie-auto   codzienna kopia o 3:40 (systemd); „kopie-auto wylacz” – wyłączenie. Kopie trzymane 14 dni.
#   przenies     wszystko Opiekun App do jednego katalogu /opt/opiekunapp:
#                  /home/…/opiekun-supabase → /opt/opiekunapp/supabase,  /var/www/opiekunapp → /opt/opiekunapp/www
#                W starych miejscach zostają skróty (dowiązania), więc Caddy, wgrywanie plików i przyzwyczajenia działają
#                jak dotąd. Najpierw kopia; gdy po przeniesieniu strona lub API nie odpowiada – wszystko wraca na miejsce.
#
# Niczego nie wysyła poza serwer. DrukStudio nie jest tu ruszane.
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
  exec sudo bash "$(readlink -f "$0")" "$@"
fi

OPIEKUN=${OPIEKUN_DIR:-/opt/opiekunapp}
WWW_STARE=${OPIEKUN_WWW:-/var/www/opiekunapp}
STRONA=${OPIEKUN_STRONA:-https://opiekunapp.pl}
API_URL=${OPIEKUN_API:-https://api.opiekunapp.pl}
BAZA=${OPIEKUN_BAZA:-supabase-db}
KOPIE_DNI=14
ZNACZNIK='# dopisane przez: drukstudio opiekun przenies'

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
rozmiar() { du -sh "$1" 2>/dev/null | cut -f1; }
etykieta() { docker inspect -f "{{index .Config.Labels \"$2\"}}" "$1" 2>/dev/null || true; }
dziala() { [ "$(docker inspect -f '{{.State.Running}}' "$1" 2>/dev/null || true)" = true ]; }
zdrowy() {
  local h
  h=$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}brak{{end}}' "$1" 2>/dev/null || true)
  [ "$h" = healthy ] || [ "$h" = brak ]
}
wymagaj_dockera() { docker info >/dev/null 2>&1 || blad 'Docker nie działa.' 'Uruchom go: sudo systemctl start docker'; }
# Katalog Supabase odczytany z kontenera bazy (działa przed przeniesieniem i po nim).
supa_dir() { etykieta "$BAZA" com.docker.compose.project.working_dir; }
projekt() { etykieta "$BAZA" com.docker.compose.project; }
kod_http() { curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$1" 2>/dev/null || echo 000; }

stan() {
  b 'Opiekun App – stan'
  wymagaj_dockera
  local supa proj w
  supa=$(supa_dir)
  proj=$(projekt)
  if [ -n "$supa" ]; then ok "Baza i serwer (Supabase): $supa"; else uwaga "Nie znalazłem kontenera $BAZA."; fi
  for w in "$OPIEKUN/www" "$WWW_STARE"; do
    if [ -L "$w" ]; then info "$w → $(readlink "$w") (skrót)"; elif [ -d "$w" ]; then info "$w – strona ($(rozmiar "$w"))"; fi
  done
  if [ -n "$proj" ]; then
    local wszystkie dzialajace
    wszystkie=$(docker ps -aq --filter "label=com.docker.compose.project=$proj" | wc -l)
    dzialajace=$(docker ps -q --filter "label=com.docker.compose.project=$proj" | wc -l)
    ok "Kontenery Supabase: działa $dzialajace z $wszystkie"
  fi
  local s a
  s=$(kod_http "$STRONA")
  a=$(kod_http "$API_URL")
  info "Strona $STRONA: kod $s · API $API_URL: kod $a"
  local ostatnia
  ostatnia=$(ls -1 "$OPIEKUN/kopie" 2>/dev/null | sort | tail -1)
  if [ -n "$ostatnia" ]; then
    ok "Ostatnia kopia: $ostatnia (UTC), wszystkie: $(ls -1 "$OPIEKUN/kopie" | wc -l), razem $(rozmiar "$OPIEKUN/kopie")"
  else
    uwaga 'Brak kopii bazy Opiekun App – zrób ją: drukstudio opiekun kopia'
  fi
  if systemctl is-enabled --quiet opiekunapp-kopia.timer 2>/dev/null; then ok 'Codzienne kopie: włączone (3:40)'; else uwaga 'Codzienne kopie: wyłączone (drukstudio opiekun kopie-auto)'; fi
}

# Zrzut całej bazy (wszystkie bazy i role) poleceniem pg_dumpall z wnętrza kontenera – ta sama wersja co serwer bazy.
# Hasło (POSTGRES_PASSWORD z .env Supabase) trafia do pliku tymczasowego dostępnego tylko dla administratora,
# nie do wiersza poleceń.
zrzut_bazy() {
  local supa=$1 plik=$2 tmp haslo u
  tmp=$(mktemp)
  chmod 600 "$tmp"
  haslo=$(grep -E '^POSTGRES_PASSWORD=' "$supa/.env" 2>/dev/null | tail -1 | cut -d= -f2- | sed -E "s/^['\"]//; s/['\"]\$//" || true)
  if [ -n "$haslo" ]; then printf 'PGPASSWORD=%s\n' "$haslo" >"$tmp"; fi
  for u in supabase_admin postgres; do
    if docker exec --env-file "$tmp" "$BAZA" pg_dumpall -h 127.0.0.1 -U "$u" 2>"$tmp.err" | gzip >"$plik"; then
      if gzip -dc "$plik" | tail -n 20 | grep -q 'dump complete'; then
        rm -f "$tmp" "$tmp.err"
        return 0
      fi
    fi
  done
  printf '    %s\n' "$(tail -n 3 "$tmp.err" 2>/dev/null)" >&2
  rm -f "$tmp" "$tmp.err" "$plik"
  return 1
}

kopia() {
  wymagaj_dockera
  local supa cel rc
  supa=$(supa_dir)
  [ -n "$supa" ] && [ -d "$supa" ] || blad "Nie znalazłem katalogu Opiekun App (kontener $BAZA)."
  dziala "$BAZA" || blad "Baza Opiekun App ($BAZA) nie działa – kopii nie da się teraz zrobić."
  mkdir -p "$OPIEKUN/kopie"
  chmod 700 "$OPIEKUN/kopie"
  cel="$OPIEKUN/kopie/$(date -u +%Y-%m-%d_%H-%M-%S)"
  mkdir -p "$cel"
  b "Kopia Opiekun App → $cel"
  zrzut_bazy "$supa" "$cel/baza.sql.gz" || { rm -rf "$cel"; blad 'Nie udało się zrobić kopii bazy danych (szczegóły powyżej).'; }
  ok "Baza danych: baza.sql.gz ($(rozmiar "$cel/baza.sql.gz"))"
  # Ustawienia (.env), funkcje i przesłane pliki. Surowe pliki bazy pomijamy – bazę zapisuje zrzut powyżej.
  rc=0
  tar --exclude=./volumes/db/data -czf "$cel/pliki.tar.gz" -C "$supa" . 2>"$cel/tar.log" || rc=$?
  # Kod 1 = któryś plik zmienił się w trakcie czytania (np. dziennik) – kopia jest używalna.
  [ "$rc" -le 1 ] || { rm -rf "$cel"; blad 'Nie udało się spakować plików Opiekun App.'; }
  rm -f "$cel/tar.log"
  ok "Pliki i ustawienia: pliki.tar.gz ($(rozmiar "$cel/pliki.tar.gz"))"
  chmod 600 "$cel"/*
  find "$OPIEKUN/kopie" -mindepth 1 -maxdepth 1 -type d -mtime +"$KOPIE_DNI" -exec rm -rf {} + 2>/dev/null || true
  info "Kopie starsze niż $KOPIE_DNI dni są usuwane. Kopia zawiera hasła z ustawień – katalog widzi tylko administrator."
  info 'Kopia leży na tym samym serwerze – co jakiś czas pobierz ją także na swój komputer.'
}

kopie_auto() {
  command -v systemctl >/dev/null 2>&1 || blad 'Brak systemd na tym serwerze.'
  if [ "${1:-}" = wylacz ]; then
    systemctl disable --now opiekunapp-kopia.timer >/dev/null 2>&1 || true
    rm -f /etc/systemd/system/opiekunapp-kopia.timer /etc/systemd/system/opiekunapp-kopia.service
    systemctl daemon-reload
    ok 'Codzienne kopie Opiekun App wyłączone.'
    return
  fi
  cat >/etc/systemd/system/opiekunapp-kopia.service <<UNIT
[Unit]
Description=Opiekun App – codzienna kopia bazy danych
After=docker.service
Requires=docker.service

[Service]
Type=oneshot
Environment=OPIEKUN_DIR=$OPIEKUN
ExecStart=/bin/bash $(readlink -f "$0") kopia
UNIT
  cat >/etc/systemd/system/opiekunapp-kopia.timer <<'UNIT'
[Unit]
Description=Opiekun App – codzienna kopia bazy danych (3:40)

[Timer]
OnCalendar=*-*-* 03:40:00
RandomizedDelaySec=600
Persistent=true

[Install]
WantedBy=timers.target
UNIT
  systemctl daemon-reload
  systemctl enable --now opiekunapp-kopia.timer >/dev/null
  ok "Codzienne kopie Opiekun App włączone: co noc ok. 3:40, w $OPIEKUN/kopie, trzymane $KOPIE_DNI dni."
}

tak() {
  local odp
  printf '\n%s Wpisz TAK, aby zacząć: ' "$1"
  read -r odp </dev/tty || odp=''
  [ "$odp" = TAK ]
}

# Czekamy, aż wszystkie kontenery, które działały przed przeniesieniem, znów działają, a te z testem zdrowia są „healthy”.
czekaj_na_kontenery() {
  local n c wszystko
  for n in $(seq 1 60); do
    wszystko=1
    for c in "$@"; do
      if ! dziala "$c" || ! zdrowy "$c"; then wszystko=''; fi
    done
    [ -n "$wszystko" ] && return 0
    sleep 5
  done
  return 1
}

strona_dziala() {
  local s a n
  for n in $(seq 1 12); do
    s=$(kod_http "$STRONA")
    a=$(kod_http "$API_URL")
    case "$s" in 2* | 3*) case "$a" in 000 | 502 | 503 | 504) ;; *) return 0 ;; esac ;; esac
    sleep 5
  done
  printf '    strona: kod %s, API: kod %s\n' "$s" "$a" >&2
  return 1
}

przenies() {
  wymagaj_dockera
  local supa proj nowy wlasc pliki f
  supa=$(supa_dir)
  proj=$(projekt)
  nowy="$OPIEKUN/supabase"
  [ -n "$supa" ] && [ -d "$supa" ] || blad "Nie znalazłem katalogu Opiekun App (kontener $BAZA)."

  # Co trzeba przenieść.
  local supa_przenies='' www_przenies=''
  if [ "$(readlink -f "$supa")" != "$(readlink -f "$nowy" 2>/dev/null || true)" ]; then supa_przenies=1; fi
  if [ -d "$WWW_STARE" ] && [ ! -L "$WWW_STARE" ]; then www_przenies=1; fi
  if [ -z "$supa_przenies" ] && [ -z "$www_przenies" ]; then
    ok "Opiekun App jest już w $OPIEKUN."
    return
  fi

  # Sprawdzenia – przed jakąkolwiek zmianą.
  local -a rel=()
  if [ -n "$supa_przenies" ]; then
    [ ! -e "$nowy" ] || blad "$nowy już istnieje – nic nie zmieniam." 'Napisz, co w nim jest, zanim spróbujesz ponownie.'
    [ "$(stat -c %d "$supa")" = "$(stat -c %d "$(dirname "$OPIEKUN")")" ] ||
      blad "$supa leży na innym dysku niż $(dirname "$OPIEKUN") – przeniesienie oznaczałoby kopiowanie całej bazy. Nic nie zmieniam."
    [ -n "$proj" ] || blad 'Nie umiem odczytać nazwy projektu Docker Compose Opiekun App.'
    pliki=$(etykieta "$BAZA" com.docker.compose.project.config_files)
    IFS=',' read -r -a pliki_arr <<<"$pliki"
    for f in "${pliki_arr[@]}"; do
      case "$f" in
        "$supa"/*) rel+=("${f#"$supa"/}") ;;
        *) blad "Opiekun App jest uruchamiany z pliku spoza swojego katalogu ($f) – nic nie zmieniam." ;;
      esac
    done
    [ "${#rel[@]}" -gt 0 ] || rel=(docker-compose.yml)
    # Pełne ścieżki do starego katalogu w ustawieniach przestałyby działać po przeniesieniu.
    local odwolania
    odwolania=$(grep -lF "$supa" "$supa"/.env "${rel[@]/#/$supa/}" 2>/dev/null || true)
    [ -z "$odwolania" ] || blad "Ustawienia Opiekun App zawierają pełną ścieżkę $supa – nic nie zmieniam." "Pliki: $odwolania" 'Wklej mi ten komunikat, dopasuję przeniesienie.'
  fi
  if [ -n "$www_przenies" ]; then
    [ ! -e "$OPIEKUN/www" ] || blad "$OPIEKUN/www już istnieje – nic nie zmieniam."
    [ "$(stat -c %d "$WWW_STARE")" = "$(stat -c %d "$(dirname "$OPIEKUN")")" ] || blad "$WWW_STARE leży na innym dysku – nic nie zmieniam."
  fi
  # Jeśli Opiekun App nie odpowiada już teraz, test po przeniesieniu niczego by nie dowiódł.
  strona_dziala || blad 'Opiekun App nie odpowiada już teraz (przed jakąkolwiek zmianą) – nic nie zmieniam.' 'Sprawdź stronę i API, a potem spróbuj ponownie.'
  wlasc=$(stat -c '%U:%G' "$supa")
  local -a dzialajace=()
  if [ -n "$supa_przenies" ]; then
    mapfile -t dzialajace < <(docker ps --filter "label=com.docker.compose.project=$proj" --format '{{.Names}}' | sort)
  fi

  b 'Przeniesienie Opiekun App do jednego katalogu'
  if [ -n "$supa_przenies" ]; then info "baza i serwer: $supa → $nowy (zostaje skrót w starym miejscu)"; fi
  if [ -n "$www_przenies" ]; then info "strona:        $WWW_STARE → $OPIEKUN/www (zostaje skrót w starym miejscu)"; fi
  info 'Najpierw kopia bazy. Opiekun App będzie niedostępny przez ok. 1–2 minuty.'
  info 'Jeśli po przeniesieniu strona albo API nie odpowie, wszystko wróci na stare miejsce.'
  tak 'Przenosimy?' || blad 'Przerwano – nic nie zostało zmienione.'

  echo
  b '1/4 Kopia bazy danych'
  kopia

  local -a args=(-p "$proj")
  for f in "${rel[@]}"; do args+=(-f "$f"); done
  local zrobione_supa='' zrobione_www='' dopisane=''

  cofnij() {
    echo
    uwaga 'Coś nie działa – przywracam poprzedni układ.'
    if [ -n "$zrobione_www" ]; then
      rm -f "$WWW_STARE" && mv "$OPIEKUN/www" "$WWW_STARE" && ok "Strona wróciła do $WWW_STARE."
    fi
    if [ -n "$zrobione_supa" ]; then
      (cd "$nowy" && docker compose "${args[@]}" down) || true
      if [ -n "$dopisane" ]; then sed -i "/^$ZNACZNIK\$/,\$d" "$nowy/.env"; fi
      rm -f "$supa" && mv "$nowy" "$supa"
      (cd "$supa" && docker compose "${args[@]}" up -d) && ok "Baza i serwer wróciły do $supa i działają."
    fi
    blad 'Przeniesienie cofnięte – Opiekun App działa jak wcześniej.' "Kopia bazy jest w $OPIEKUN/kopie. Wklej mi komunikaty z ekranu."
  }

  mkdir -p "$OPIEKUN"
  chown "$wlasc" "$OPIEKUN"
  chmod 755 "$OPIEKUN"

  if [ -n "$supa_przenies" ]; then
    echo
    b '2/4 Baza i serwer (Supabase)'
    (cd "$supa" && docker compose "${args[@]}" down) || {
      (cd "$supa" && docker compose "${args[@]}" up -d) || true
      blad 'Nie udało się zatrzymać Supabase – przywróciłem uruchomienie, nic nie przeniesiono.'
    }
    mv "$supa" "$nowy"
    ln -s "$nowy" "$supa"
    chown -h "$wlasc" "$supa"
    zrobione_supa=1
    # Ta sama nazwa projektu i te same pliki także przy ręcznym „docker compose up” w nowym katalogu.
    if ! grep -qE '^COMPOSE_PROJECT_NAME=' "$nowy/.env" 2>/dev/null; then
      {
        printf '\n%s\n' "$ZNACZNIK"
        printf 'COMPOSE_PROJECT_NAME=%s\n' "$proj"
        if [ "${rel[*]}" != docker-compose.yml ]; then printf 'COMPOSE_FILE=%s\n' "$(
          IFS=:
          echo "${rel[*]}"
        )"; fi
      } >>"$nowy/.env"
      dopisane=1
    fi
    (cd "$nowy" && docker compose "${args[@]}" up -d) || cofnij
    info 'Czekam, aż wszystkie usługi wstaną (do 5 minut)…'
    czekaj_na_kontenery "${dzialajace[@]}" || cofnij
    ok "Supabase działa z $nowy"
  fi

  if [ -n "$www_przenies" ]; then
    echo
    b '3/4 Strona'
    mv "$WWW_STARE" "$OPIEKUN/www"
    ln -s "$OPIEKUN/www" "$WWW_STARE"
    zrobione_www=1
    ok "Strona leży w $OPIEKUN/www"
  fi

  echo
  b '4/4 Sprawdzam, czy Opiekun App odpowiada'
  strona_dziala || cofnij
  ok "$STRONA i $API_URL odpowiadają."
  echo
  b "Gotowe. Opiekun App: $OPIEKUN"
  [ -n "$supa_przenies" ] && info "supabase/  – baza i serwer (stare miejsce $supa to teraz skrót)"
  [ -n "$www_przenies" ] && info "www/       – strona (stare miejsce $WWW_STARE to teraz skrót – wgrywaj pliki jak dotąd)"
  info 'kopie/     – kopie bazy (codzienne: drukstudio opiekun kopie-auto)'
}

polecenie=${1:-stan}
shift || true
case "$polecenie" in
  stan) stan ;;
  kopia) kopia ;;
  kopie-auto) kopie_auto "${1:-}" ;;
  przenies | przenieś) przenies ;;
  *) echo "Nieznane polecenie: $polecenie (stan | kopia | kopie-auto [wylacz] | przenies)" >&2; exit 2 ;;
esac
