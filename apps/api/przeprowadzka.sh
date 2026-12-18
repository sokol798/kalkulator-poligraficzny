#!/usr/bin/env bash
# Przeprowadzka DrukStudio na inny serwer – razem z kontami (hasła działają dalej) i zapisanymi danymi.
#
#   Na STARYM serwerze:
#     curl -fsSL https://raw.githubusercontent.com/sokol798/kalkulator-poligraficzny/main/apps/api/przeprowadzka.sh | sudo bash -s -- spakuj
#       zatrzymuje serwer kont (strona dalej działa) i pakuje konta i dane do pliku ~/drukstudio-dane.tar.gz.
#       Plik kopiuje się na nowy serwer (do katalogu domowego), a tam instalator (install.sh) sam go wczytuje.
#
#     ... | sudo bash -s -- wznow
#       rezygnacja z przeprowadzki: ponownie uruchamia serwer kont i automatyczne aktualizacje.
#
#     ... | sudo bash -s -- usun
#       po udanej przeprowadzce: usuwa DrukStudio z tego serwera (kontenery, pliki, dane, wpis w Caddy).
#       Odmawia, dopóki domena wskazuje na ten serwer albo nowy serwer nie odpowiada.
set -euo pipefail

DIR=${DRUKSTUDIO_DIR:-/opt/drukstudio}
API="$DIR/apps/api"
DANE="$DIR/dane"
PLIK_NAZWA=drukstudio-dane.tar.gz
CMD=${1:-}

say() { printf '\n==> %s\n' "$*"; }
note() { printf '    %s\n' "$*"; }
fail() {
  printf '\nBŁĄD: %s\n' "$1" >&2
  shift || true
  for line in "$@"; do printf '  %s\n' "$line" >&2; done
  exit 1
}
in_list() {
  case " $2 " in *" $1 "*) return 0 ;; esac
  return 1
}

[ "$(id -u)" -eq 0 ] || fail 'Potrzebne są uprawnienia administratora.' 'Uruchom polecenie dokładnie tak, jak jest podane – ze słowem „sudo” przed „bash”.'
[ -f "$API/docker-compose.yml" ] || fail "Na tym serwerze nie ma DrukStudio (brak $API)."

OWNER=${SUDO_USER:-root}
HOME_DIR=$(getent passwd "$OWNER" | cut -d: -f6)
[ -n "$HOME_DIR" ] || HOME_DIR=/root
PLIK="$HOME_DIR/$PLIK_NAZWA"
DOMAIN=$(sed -n 's/^API_DOMAIN=//p' "$API/.env" 2>/dev/null | tail -n 1)
TIMER=drukstudio-aktualizacja.timer
has_systemd() { command -v systemctl >/dev/null 2>&1 && [ -d /run/systemd/system ]; }

case "$CMD" in
  spakuj)
    [ -f "$DANE/uzytkownicy/konta.db" ] || fail "Brak pliku z kontami ($DANE/uzytkownicy/konta.db) – nie ma czego przenosić."
    cd "$API"
    say 'Konta na tym serwerze (do porównania po przeprowadzce)'
    docker compose exec -T api node src/cli.ts stats 2>/dev/null || note '(serwer kont jest już zatrzymany)'

    say 'Wstrzymuję automatyczne aktualizacje'
    if has_systemd; then systemctl disable --now "$TIMER" >/dev/null 2>&1 || true; fi
    # Gdyby aktualizacja właśnie trwała – poczekaj, aż się skończy (inaczej mogłaby z powrotem uruchomić serwer kont).
    exec 9>"$DIR/.aktualizacja.lock"
    flock -w 900 9 || fail 'Aktualizacja trwa zbyt długo – spróbuj ponownie za kilka minut.'

    say 'Zatrzymuję serwer kont (strona dalej działa; logowanie wróci już na nowym serwerze)'
    docker compose stop api

    say "Pakuję konta i dane do $PLIK"
    tar -czf "$PLIK.tmp" -C "$DANE" uzytkownicy baza
    mv -f "$PLIK.tmp" "$PLIK"
    chown "$OWNER": "$PLIK" 2>/dev/null || true
    chmod 600 "$PLIK"
    tar -tzf "$PLIK" | grep -qx 'uzytkownicy/konta.db' || fail 'Paczka wyszła niepełna – uruchom to polecenie jeszcze raz.'
    cat <<EOF

============================================================
 SPAKOWANE: $PLIK  ($(du -h "$PLIK" | cut -f1))

 Serwer kont na tym serwerze jest zatrzymany – nowe konta
 i zmiany nie powstaną tu, więc nic nie zginie po drodze.

 Dalej: skopiuj ten plik na nowy serwer (do katalogu
 domowego) i uruchom tam instalator – sam go wczyta.

 Rezygnacja z przeprowadzki (wszystko wraca jak było):
   curl -fsSL https://raw.githubusercontent.com/sokol798/kalkulator-poligraficzny/main/apps/api/przeprowadzka.sh | sudo bash -s -- wznow
============================================================
EOF
    ;;

  wznow)
    cd "$API"
    say 'Uruchamiam serwer kont'
    docker compose start api
    if has_systemd && [ -f "/etc/systemd/system/$TIMER" ]; then
      systemctl enable --now "$TIMER" >/dev/null 2>&1 || true
    fi
    rm -f "$PLIK"
    say 'Gotowe – DrukStudio działa na tym serwerze tak jak przed „spakuj”.'
    ;;

  usun)
    [ -n "$DOMAIN" ] || fail "Brak API_DOMAIN w $API/.env."
    say "Sprawdzam, czy $DOMAIN działa już na nowym serwerze"
    SERVER_IP=$(ip -4 route get 1.1.1.1 2>/dev/null | sed -n 's/.* src \([0-9.]*\).*/\1/p' | head -n 1 || true)
    DNS_IPS=$(getent ahostsv4 "$DOMAIN" 2>/dev/null | awk '{print $1}' | sort -u | tr '\n' ' ' | sed 's/ $//' || true)
    [ -n "$DNS_IPS" ] || fail "Nie mogę sprawdzić, dokąd prowadzi $DOMAIN (brak odpowiedzi DNS). Spróbuj za chwilę."
    if [ -n "$SERVER_IP" ] && in_list "$SERVER_IP" "$DNS_IPS"; then
      fail "$DOMAIN nadal wskazuje na TEN serwer ($SERVER_IP) – nic nie usuwam." \
        'Najpierw zmień wpisy DNS na adres nowego serwera i uruchom tam instalator.'
    fi
    BODY=$(curl -fsS --max-time 10 "https://$DOMAIN/api/v1/health" 2>/dev/null || true)
    case "$BODY" in
      *'"ok":true'*) note "Tak – $DOMAIN → $DNS_IPS, serwer kont odpowiada." ;;
      *) fail "Nowy serwer ($DNS_IPS) nie odpowiada jeszcze pod https://$DOMAIN/api – nic nie usuwam." 'Dokończ instalację na nowym serwerze i spróbuj ponownie.' ;;
    esac

    printf '\nZostaną usunięte z TEGO serwera: DrukStudio, jego kontenery, pliki (%s) i dane kont.\n' "$DIR"
    printf 'Inne strony na tym serwerze zostają bez zmian.\n'
    ANSWER=''
    if (: </dev/tty >/dev/tty) 2>/dev/null; then
      printf 'Wpisz TAK, aby usunąć: ' >/dev/tty
      read -r ANSWER </dev/tty || true
    fi
    [ "$ANSWER" = TAK ] || fail 'Przerwano – nic nie zostało usunięte.'

    say 'Wyłączam automatyczne aktualizacje i kopie'
    if has_systemd; then
      systemctl disable --now "$TIMER" >/dev/null 2>&1 || true
      rm -f "/etc/systemd/system/$TIMER" /etc/systemd/system/drukstudio-aktualizacja.service
      # Wysyłka kopii poza serwer – od teraz robi ją nowy serwer (tam: drukstudio kopia-zdalna ustaw).
      systemctl disable --now drukstudio-kopia-zdalna.timer >/dev/null 2>&1 || true
      rm -f /etc/systemd/system/drukstudio-kopia-zdalna.timer /etc/systemd/system/drukstudio-kopia-zdalna.service
      # Codzienna kopia Opiekun App uruchamia skrypt z katalogu DrukStudio, który za chwilę zniknie.
      if grep -qF "$DIR/" /etc/systemd/system/opiekunapp-kopia.service 2>/dev/null; then
        systemctl disable --now opiekunapp-kopia.timer >/dev/null 2>&1 || true
        rm -f /etc/systemd/system/opiekunapp-kopia.timer /etc/systemd/system/opiekunapp-kopia.service
        note 'Codzienne kopie Opiekun App na tym serwerze wyłączone – na nowym: drukstudio opiekun kopie-auto'
      fi
      systemctl daemon-reload || true
    fi
    # Klucze do magazynu kopii nie zostają na starym serwerze.
    rm -f /etc/drukstudio/kopia-zdalna.conf
    if [ "$(readlink /usr/local/bin/drukstudio 2>/dev/null)" = "$DIR/apps/api/drukstudio.sh" ]; then rm -f /usr/local/bin/drukstudio; fi
    exec 9>"$DIR/.aktualizacja.lock"
    flock -w 900 9 || fail 'Aktualizacja trwa zbyt długo – spróbuj ponownie za kilka minut.'

    CONF=/etc/caddy/Caddyfile
    SITE=/etc/caddy/drukstudio.caddy
    if [ -f "$CONF" ] && grep -qxF "import $SITE" "$CONF"; then
      say 'Usuwam DrukStudio z Caddy (pozostałe strony działają dalej)'
      TMP=$(mktemp -d)
      cp -p "$CONF" "$TMP/Caddyfile"
      [ -f "$SITE" ] && cp -p "$SITE" "$TMP/drukstudio.caddy"
      grep -vxF -e '# DrukStudio (apps/api/install.sh)' -e "import $SITE" "$TMP/Caddyfile" >"$TMP/nowy" || true
      # Pusta linia, którą instalator dodał przed wpisem, też znika.
      sed -e :a -e '/^\n*$/{$d;N;ba' -e '}' "$TMP/nowy" >"$TMP/nowy2"
      cat "$TMP/nowy2" >"$CONF"
      rm -f "$SITE"
      if caddy validate --config "$CONF" --adapter caddyfile >"$TMP/validate.log" 2>&1 && systemctl reload caddy; then
        note 'Caddy: wpis DrukStudio usunięty.'
        if [ -f /etc/caddy/Caddyfile.przed-drukstudio ] && cmp -s "$CONF" /etc/caddy/Caddyfile.przed-drukstudio; then
          rm -f /etc/caddy/Caddyfile.przed-drukstudio
        fi
      else
        cp -p "$TMP/Caddyfile" "$CONF"
        [ -f "$TMP/drukstudio.caddy" ] && cp -p "$TMP/drukstudio.caddy" "$SITE"
        systemctl reload caddy >/dev/null 2>&1 || true
        tail -n 15 "$TMP/validate.log" >&2 || true
        fail 'Caddy nie przyjął zmiany – przywróciłem poprzednią konfigurację, nic nie zostało usunięte.'
      fi
      rm -rf "$TMP"
    fi

    say 'Zatrzymuję i usuwam kontenery DrukStudio'
    (cd "$API" && docker compose down --rmi all --volumes --remove-orphans) || note 'Część kontenerów była już usunięta.'

    say "Usuwam pliki i dane ($DIR)"
    cd /
    rm -rf "$DIR"
    rm -f "$PLIK"
    cat <<EOF

============================================================
 GOTOWE – DrukStudio usunięte z tego serwera.
 Działa teraz tylko na nowym: https://$DOMAIN
============================================================
EOF
    ;;

  *)
    fail 'Podaj, co zrobić: spakuj, wznow albo usun.' \
      'np.:  curl -fsSL https://raw.githubusercontent.com/sokol798/kalkulator-poligraficzny/main/apps/api/przeprowadzka.sh | sudo bash -s -- spakuj'
    ;;
esac
