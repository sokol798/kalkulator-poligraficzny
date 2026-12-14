#!/usr/bin/env bash
# Opiekun App (druga aplikacja na tym samym serwerze: Supabase w Dockerze + strona) – kopie bazy i porządek w katalogach.
# Wywołanie:  drukstudio opiekun stan | kopia | kopie-auto [wylacz] | przenies | spakuj | wznow | przygotuj | wczytaj
#
#   stan         gdzie leży Opiekun App, czy działa, ostatnia kopia
#   kopia        kopia bazy danych (pg_dumpall) i plików (ustawienia, funkcje, przesłane pliki) do /opt/opiekunapp/kopie
#   kopie-auto   codzienna kopia o 3:40 (systemd); „kopie-auto wylacz” – wyłączenie. Kopie trzymane 14 dni.
#   przenies     wszystko Opiekun App do jednego katalogu /opt/opiekunapp:
#                  /home/…/opiekun-supabase → /opt/opiekunapp/supabase,  /var/www/opiekunapp → /opt/opiekunapp/www
#                W starych miejscach zostają skróty (dowiązania), więc Caddy, wgrywanie plików i przyzwyczajenia działają
#                jak dotąd. Najpierw kopia; gdy po przeniesieniu strona lub API nie odpowiada – wszystko wraca na miejsce.
#
#   Przeprowadzka na inny serwer (razem z DrukStudio – patrz przeprowadzka.sh):
#   spakuj       STARY serwer: kopia, zatrzymanie Supabase i paczka ~/opiekunapp-paczka.tar.gz (pliki, surowe dane
#                bazy, wolumeny Dockera, strona, wpisy Caddy). Opiekun App jest od tej chwili niedostępny.
#   wznow        STARY serwer: rezygnacja – Supabase znów działa, paczka usunięta.
#   przygotuj    NOWY serwer: instaluje Dockera i Caddy (Caddyfile = same linie „import”, każda aplikacja w osobnym pliku).
#   wczytaj      NOWY serwer: z ~/opiekunapp-paczka.tar.gz → /opt/opiekunapp/{supabase,www}, Supabase uruchomiony,
#                /etc/caddy/opiekunapp.caddy. Na nowym serwerze bez DrukStudio:
#                  curl -fsSL https://raw.githubusercontent.com/sokol798/kalkulator-poligraficzny/main/apps/api/opiekunapp.sh | sudo bash -s -- wczytaj
#
# Niczego nie wysyła poza serwer. DrukStudio nie jest tu ruszane.
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
  if [ -f "$0" ]; then exec sudo bash "$(readlink -f "$0")" "$@"; fi
  echo 'Potrzebne są uprawnienia administratora – uruchom polecenie dokładnie tak, jak jest podane (ze słowem „sudo” przed „bash”).' >&2
  exit 1
fi

OPIEKUN=${OPIEKUN_DIR:-/opt/opiekunapp}
WWW_STARE=${OPIEKUN_WWW:-/var/www/opiekunapp}
STRONA=${OPIEKUN_STRONA:-https://opiekunapp.pl}
API_URL=${OPIEKUN_API:-https://api.opiekunapp.pl}
BAZA=${OPIEKUN_BAZA:-supabase-db}
KOPIE_DNI=14
ZNACZNIK='# dopisane przez: drukstudio opiekun przenies'
WLASCICIEL=${SUDO_USER:-root}
DOM=$(getent passwd "$WLASCICIEL" | cut -d: -f6)
PACZKA="${DOM:-/root}/opiekunapp-paczka.tar.gz"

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

# ---------- Przeprowadzka na inny serwer ----------

# Pliki Docker Compose, z których uruchomiono Supabase – ścieżki względne wobec katalogu Supabase.
pliki_compose() {
  local supa=$1 pliki f
  pliki=$(etykieta "$BAZA" com.docker.compose.project.config_files)
  IFS=',' read -r -a pliki_arr <<<"$pliki"
  for f in "${pliki_arr[@]}"; do
    case "$f" in
      "$supa"/*) printf '%s\n' "${f#"$supa"/}" ;;
      '') ;;
      *) blad "Opiekun App jest uruchamiany z pliku spoza swojego katalogu ($f) – nic nie zmieniam." ;;
    esac
  done
}

# Bloki stron Opiekun App z konfiguracji Caddy (i wszystkie fragmenty „(nazwa) { … }”, z których mogą korzystać).
# Licznik nawiasów klamrowych – blok kończy się, gdy wracamy na poziom 0.
bloki_caddy() {
  awk '
    {
      linia = $0; bez = linia; sub(/#.*/, "", bez)
      if (glebokosc == 0) {
        if (bez ~ /^[[:space:]]*$/) next
        bierz = (bez ~ /opiekunapp/ || bez ~ /^[[:space:]]*\(/) && bez ~ /\{[[:space:]]*$/
      }
      if (bierz) print linia
      o = gsub(/\{/, "{", bez); z = gsub(/\}/, "}", bez)
      glebokosc += o - z
      if (glebokosc <= 0) { glebokosc = 0; if (bierz) print ""; bierz = 0 }
    }' "$@"
}

spakuj() {
  wymagaj_dockera
  local supa proj www stg rc img n wlasc_www
  supa=$(readlink -f "$(supa_dir)")
  proj=$(projekt)
  [ -n "$supa" ] && [ -d "$supa" ] || blad "Nie znalazłem katalogu Opiekun App (kontener $BAZA)."
  [ -n "$proj" ] || blad 'Nie umiem odczytać nazwy projektu Docker Compose Opiekun App.'
  dziala "$BAZA" || blad "Baza Opiekun App ($BAZA) nie działa – najpierw ją uruchom (drukstudio opiekun wznow)."
  local -a rel=() dzialajace=() wolumeny=()
  mapfile -t rel < <(pliki_compose "$supa")
  [ "${#rel[@]}" -gt 0 ] || rel=(docker-compose.yml)
  mapfile -t dzialajace < <(docker ps --filter "label=com.docker.compose.project=$proj" --format '{{.Names}}' | sort)
  mapfile -t wolumeny < <(docker volume ls -q --filter "label=com.docker.compose.project=$proj")
  www=''
  if [ -e "$WWW_STARE" ]; then www=$(readlink -f "$WWW_STARE"); elif [ -d "$OPIEKUN/www" ]; then www=$(readlink -f "$OPIEKUN/www"); fi
  local -a caddy_pliki=()
  for n in /etc/caddy/Caddyfile /etc/caddy/*.caddy; do
    [ -f "$n" ] && [ "$(basename "$n")" != drukstudio.caddy ] && caddy_pliki+=("$n")
  done

  b 'Przeprowadzka Opiekun App – pakowanie na STARYM serwerze'
  info "baza i serwer: $supa (projekt $proj, kontenerów: ${#dzialajace[@]}, wolumenów Dockera: ${#wolumeny[@]})"
  [ -n "$www" ] && info "strona:        $www ($(rozmiar "$www"))"
  info "paczka:        $PACZKA"
  info 'Od tej chwili Opiekun App będzie niedostępny – aż ruszy na nowym serwerze i zmienisz DNS.'
  info "Rezygnacja w każdej chwili: drukstudio opiekun wznow"
  tak 'Pakujemy?' || blad 'Przerwano – nic nie zostało zmienione.'

  echo
  b '1/4 Kopia bazy (zapas na wszelki wypadek)'
  kopia

  echo
  b '2/4 Zatrzymuję Supabase'
  local -a args=(-p "$proj")
  for n in "${rel[@]}"; do args+=(-f "$n"); done
  (cd "$supa" && docker compose "${args[@]}" stop) || blad 'Nie udało się zatrzymać Supabase.' 'Uruchom ponownie: drukstudio opiekun wznow'

  echo
  b '3/4 Pakuję'
  stg=$(mktemp -d /var/tmp/opiekunapp-paczka.XXXXXX)
  mkdir -p "$stg/meta/wolumeny" "$stg/meta/caddy"
  img=$(docker inspect -f '{{.Config.Image}}' "$BAZA")
  for n in "${wolumeny[@]}"; do
    docker run --rm --user 0 --entrypoint tar -v "$n:/v:ro" "$img" -czf - -C /v . >"$stg/meta/wolumeny/$n.tar.gz" ||
      { rm -rf "$stg"; blad "Nie udało się spakować wolumenu $n." 'Uruchom ponownie Supabase: drukstudio opiekun wznow'; }
    printf '%s\t%s\n' "$n" "$(docker volume inspect -f '{{index .Labels "com.docker.compose.volume"}}' "$n")" >>"$stg/meta/wolumeny.txt"
  done
  if [ "${#caddy_pliki[@]}" -gt 0 ]; then
    bloki_caddy "${caddy_pliki[@]}" >"$stg/meta/caddy/opiekunapp.caddy"
    cp "${caddy_pliki[@]}" "$stg/meta/caddy/" 2>/dev/null || true
  fi
  {
    printf 'P_PROJ=%q\n' "$proj"
    printf 'P_SUPA=%q\n' "$supa"
    printf 'P_SUPA_NAZWA=%q\n' "$(basename "$supa")"
    printf 'P_WWW=%q\n' "$www"
    printf 'P_WWW_STARE=%q\n' "$WWW_STARE"
    printf 'P_WWW_NAZWA=%q\n' "$([ -n "$www" ] && basename "$www")"
    printf 'P_PLIKI=%q\n' "${rel[*]}"
    printf 'P_KONTENERY=%q\n' "${dzialajace[*]}"
  } >"$stg/meta/info.sh"
  local -a czesci=(-C "$stg" meta -C "$(dirname "$supa")" "$(basename "$supa")")
  [ -n "$www" ] && czesci+=(-C "$(dirname "$www")" "$(basename "$www")")
  rc=0
  tar --numeric-owner -czf "$PACZKA.tmp" "${czesci[@]}" || rc=$?
  rm -rf "$stg"
  [ "$rc" -eq 0 ] || { rm -f "$PACZKA.tmp"; blad 'Nie udało się zapisać paczki (za mało miejsca na dysku?).' 'Uruchom ponownie Supabase: drukstudio opiekun wznow'; }
  mv -f "$PACZKA.tmp" "$PACZKA"
  chown "$WLASCICIEL": "$PACZKA" 2>/dev/null || true
  chmod 600 "$PACZKA"

  echo
  b '4/4 Sprawdzam paczkę'
  tar -tzf "$PACZKA" | grep -qx 'meta/info.sh' || blad 'Paczka wyszła niepełna – uruchom to polecenie jeszcze raz.'
  ok "Gotowe: $PACZKA ($(rozmiar "$PACZKA"))"
  info 'Paczka zawiera hasła z ustawień Opiekun App – nie wysyłaj jej nikomu, tylko na swój nowy serwer.'
  info 'Dalej: skopiuj ją na nowy serwer i tam uruchom „wczytaj” (instrukcja w czacie / README).'
}

wznow() {
  wymagaj_dockera
  local supa proj n
  supa=$(readlink -f "$(supa_dir)")
  proj=$(projekt)
  [ -n "$supa" ] && [ -d "$supa" ] || blad "Nie znalazłem katalogu Opiekun App (kontener $BAZA)."
  local -a rel=() args=()
  mapfile -t rel < <(pliki_compose "$supa")
  [ "${#rel[@]}" -gt 0 ] || rel=(docker-compose.yml)
  args=(-p "$proj")
  for n in "${rel[@]}"; do args+=(-f "$n"); done
  b 'Uruchamiam Supabase Opiekun App'
  (cd "$supa" && docker compose "${args[@]}" start) || blad 'Nie udało się uruchomić Supabase.'
  rm -f "$PACZKA"
  ok 'Opiekun App działa na tym serwerze jak przed „spakuj”.'
}

# Docker i Caddy na NOWYM serwerze. Caddyfile zawiera tylko linie „import” – każda aplikacja ma własny plik w /etc/caddy.
przygotuj() {
  command -v apt-get >/dev/null 2>&1 || blad 'To polecenie działa na Ubuntu i Debianie.'
  export DEBIAN_FRONTEND=noninteractive
  if ! command -v docker >/dev/null 2>&1; then
    b 'Instaluję Dockera'
    apt-get update -qq
    apt-get install -y -qq curl ca-certificates >/dev/null
    curl -fsSL https://get.docker.com | sh >/dev/null || blad 'Nie udało się zainstalować Dockera.'
    systemctl enable --now docker >/dev/null 2>&1 || true
  fi
  docker compose version >/dev/null 2>&1 || blad 'Docker jest, ale bez dodatku „compose”.' 'Zainstaluj go: sudo apt-get install -y docker-compose-plugin'
  ok 'Docker gotowy'
  if ! command -v caddy >/dev/null 2>&1; then
    b 'Instaluję Caddy (serwer stron z automatycznym HTTPS)'
    apt-get update -qq
    apt-get install -y -qq debian-keyring debian-archive-keyring apt-transport-https curl gnupg >/dev/null
    curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --batch --yes --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
    curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt >/etc/apt/sources.list.d/caddy-stable.list
    chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list
    apt-get update -qq
    apt-get install -y -qq caddy >/dev/null || blad 'Nie udało się zainstalować Caddy.'
  fi
  # Domyślny Caddyfile z pakietu (strona powitalna na porcie 80) zastępujemy samymi importami.
  if [ ! -f /etc/caddy/Caddyfile ] || grep -q '/usr/share/caddy' /etc/caddy/Caddyfile; then
    [ -f /etc/caddy/Caddyfile ] && cp /etc/caddy/Caddyfile /etc/caddy/Caddyfile.domyslny
    printf '%s\n' '# Każda aplikacja ma własny plik w /etc/caddy (np. opiekunapp.caddy, drukstudio.caddy) – dołączany niżej.' >/etc/caddy/Caddyfile
  fi
  systemctl enable --now caddy >/dev/null 2>&1 || true
  systemctl reload caddy >/dev/null 2>&1 || systemctl restart caddy >/dev/null 2>&1 || true
  ok 'Caddy gotowy'
}

wczytaj() {
  [ -f "$PACZKA" ] || blad "Nie ma paczki $PACZKA." 'Skopiuj ją ze starego serwera do katalogu domowego (instrukcja w czacie).'
  [ ! -e "$OPIEKUN/supabase" ] || blad "$OPIEKUN/supabase już istnieje – Opiekun App jest już wczytany. Nic nie zmieniam."
  przygotuj
  local tmp n klucz plik wynik
  echo
  b '1/4 Rozpakowuję'
  mkdir -p "$OPIEKUN"
  tmp="$OPIEKUN/.wczytywanie"
  rm -rf "$tmp"
  mkdir -p "$tmp"
  tar --numeric-owner -xzf "$PACZKA" -C "$tmp" || { rm -rf "$tmp"; blad 'Paczka jest uszkodzona – skopiuj ją jeszcze raz.'; }
  [ -f "$tmp/meta/info.sh" ] || { rm -rf "$tmp"; blad 'To nie jest paczka Opiekun App.'; }
  # shellcheck disable=SC1091
  . "$tmp/meta/info.sh"
  mv "$tmp/$P_SUPA_NAZWA" "$OPIEKUN/supabase"
  if [ -n "$P_WWW_NAZWA" ] && [ -d "$tmp/$P_WWW_NAZWA" ]; then
    mv "$tmp/$P_WWW_NAZWA" "$OPIEKUN/www"
    chown -R "$WLASCICIEL": "$OPIEKUN/www" 2>/dev/null || true
  fi
  chown "$WLASCICIEL": "$OPIEKUN" "$OPIEKUN/supabase" 2>/dev/null || true
  chmod 755 "$OPIEKUN"
  local nowy="$OPIEKUN/supabase"
  # Pełne ścieżki do starego katalogu → nowy katalog (w ustawieniach i plikach Compose).
  for plik in "$nowy/.env" $P_PLIKI; do
    [ -f "$plik" ] || plik="$nowy/$plik"
    [ -f "$plik" ] && sed -i "s#$P_SUPA#$nowy#g" "$plik"
  done
  if ! grep -qE '^COMPOSE_PROJECT_NAME=' "$nowy/.env" 2>/dev/null; then
    printf '\n%s\nCOMPOSE_PROJECT_NAME=%s\n' "$ZNACZNIK" "$P_PROJ" >>"$nowy/.env"
  fi
  ok "Pliki w $OPIEKUN"

  echo
  b '2/4 Wolumeny Dockera'
  if [ -f "$tmp/meta/wolumeny.txt" ]; then
    while IFS=$'\t' read -r n klucz; do
      docker volume create --label "com.docker.compose.project=$P_PROJ" --label "com.docker.compose.volume=$klucz" "$n" >/dev/null
      docker run --rm -i --user 0 -v "$n:/v" alpine:3 tar -xzf - -C /v <"$tmp/meta/wolumeny/$n.tar.gz" || blad "Nie udało się odtworzyć wolumenu $n."
      ok "$n"
    done <"$tmp/meta/wolumeny.txt"
  else
    info '(brak)'
  fi

  echo
  b '3/4 Uruchamiam Supabase (pierwsze pobranie obrazów trwa kilka minut)'
  local -a args=(-p "$P_PROJ")
  for n in $P_PLIKI; do args+=(-f "$n"); done
  (cd "$nowy" && docker compose "${args[@]}" up -d) || blad 'Supabase nie wystartował (szczegóły powyżej).' 'Wklej mi komunikaty z ekranu.'
  # shellcheck disable=SC2086
  czekaj_na_kontenery $P_KONTENERY || blad 'Nie wszystkie usługi Supabase wstały w ciągu 5 minut.' 'Sprawdź: cd /opt/opiekunapp/supabase && sudo docker compose ps – i wklej mi wynik.'
  ok 'Supabase działa'

  echo
  b '4/4 Caddy (adresy opiekunapp.pl)'
  if [ -s "$tmp/meta/caddy/opiekunapp.caddy" ]; then
    wynik=/etc/caddy/opiekunapp.caddy
    cp /etc/caddy/Caddyfile /etc/caddy/Caddyfile.przed-opiekunapp
    sed -e "s#$P_SUPA#$nowy#g" -e "s#${P_WWW:-/nic/}#$OPIEKUN/www#g" -e "s#$P_WWW_STARE#$OPIEKUN/www#g" "$tmp/meta/caddy/opiekunapp.caddy" >"$wynik"
    grep -qxF "import $wynik" /etc/caddy/Caddyfile || printf 'import %s\n' "$wynik" >>/etc/caddy/Caddyfile
    if caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >"$tmp/caddy.log" 2>&1 && systemctl reload caddy; then
      ok "Wpisy Caddy: $wynik"
    else
      cp /etc/caddy/Caddyfile.przed-opiekunapp /etc/caddy/Caddyfile
      mv "$wynik" "$wynik.do-sprawdzenia"
      tail -n 5 "$tmp/caddy.log" >&2
      uwaga "Konfiguracja Caddy wymaga poprawki – zapisana w $wynik.do-sprawdzenia. Wklej mi komunikat powyżej."
    fi
  else
    uwaga 'W paczce nie ma wpisów Caddy dla opiekunapp.pl – wklej mi to, dodamy je ręcznie.'
  fi
  mkdir -p "$OPIEKUN/kopie"
  cp -a "$tmp/meta/caddy" "$OPIEKUN/kopie/caddy-ze-starego-serwera" 2>/dev/null || true
  chmod -R go-rwx "$OPIEKUN/kopie"
  rm -rf "$tmp"
  echo
  b "Gotowe. Opiekun App jest w $OPIEKUN i działa na tym serwerze."
  info 'Teraz zmień w DNS adresy opiekunapp.pl, www.opiekunapp.pl i api.opiekunapp.pl na adres TEGO serwera.'
  info 'Po zainstalowaniu DrukStudio włącz codzienne kopie: drukstudio opiekun kopie-auto'
  info "Paczkę $PACZKA usuń po kilku dniach, gdy wszystko działa."
}

polecenie=${1:-stan}
shift || true
case "$polecenie" in
  stan) stan ;;
  kopia) kopia ;;
  kopie-auto) kopie_auto "${1:-}" ;;
  przenies | przenieś) przenies ;;
  spakuj) spakuj ;;
  wznow | wznów) wznow ;;
  przygotuj) przygotuj ;;
  wczytaj) wczytaj ;;
  *) echo "Nieznane polecenie: $polecenie (stan | kopia | kopie-auto [wylacz] | przenies | spakuj | wznow | przygotuj | wczytaj)" >&2; exit 2 ;;
esac
