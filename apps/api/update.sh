#!/usr/bin/env bash
# Aktualizacja DrukStudio na VPS (tryb „strona + serwer kont”, patrz install.sh).
# Pobiera najnowszą wersję, która przeszła testy przy publikacji (gałąź „strona” w repozytorium: zbudowana strona
# + numer wersji kodu), podmienia pliki strony i – jeśli zmienił się serwer kont – przebudowuje go.
# Uruchamia go co 10 minut systemd (drukstudio-aktualizacja.timer); ręcznie:  sudo bash update.sh
# Danych kont (katalog dane) nie rusza. Opcja --zawsze: wgraj i uruchom ponownie, nawet gdy wersja się nie zmieniła.
set -euo pipefail

# Całość w funkcji: bash wczytuje ją przed startem, więc podmiana tego pliku w trakcie aktualizacji jest bezpieczna.
main() {
  local DIR=${DRUKSTUDIO_DIR:-/opt/drukstudio}
  local SRC=${DRUKSTUDIO_SITE_URL:-https://codeload.github.com/sokol798/kalkulator-poligraficzny/tar.gz/refs/heads/strona}
  local FORCE=${1:-}
  [ -d "$DIR/.git" ] || { echo "Brak plików DrukStudio w $DIR – najpierw uruchom install.sh." >&2; return 1; }

  # Polecenie „drukstudio” (stan, admin, kopia, porządek…) – skrót w /usr/local/bin do pliku z repozytorium.
  # Przy każdym uruchomieniu (także bez nowej wersji), żeby pojawił się zaraz po pierwszej aktualizacji, która go wnosi.
  if [ -f "$DIR/apps/api/drukstudio.sh" ] && [ -d /usr/local/bin ] && [ -w /usr/local/bin ]; then
    chmod a+x "$DIR/apps/api/drukstudio.sh" 2>/dev/null || true
    ln -sfn "$DIR/apps/api/drukstudio.sh" /usr/local/bin/drukstudio 2>/dev/null || true
  fi

  exec 9>"$DIR/.aktualizacja.lock"
  flock -n 9 || { echo 'Aktualizacja już trwa.'; return 0; }

  # Zmienna globalna: sprzątanie (trap EXIT) działa już po wyjściu z funkcji.
  TMP_DIR=$(mktemp -d)
  trap 'rm -rf "$TMP_DIR"' EXIT
  local tmp=$TMP_DIR
  curl -fsSL --retry 3 --max-time 300 "$SRC" | tar -xz -C "$tmp" --strip-components=1 ||
    { echo "Nie udało się pobrać nowej wersji ($SRC)." >&2; return 1; }
  [ -f "$tmp/www/index.html" ] && [ -f "$tmp/www/404.html" ] && [ -f "$tmp/ZRODLO" ] ||
    { echo 'Pobrana paczka nie zawiera strony – przerywam, nic nie zmieniam.' >&2; return 1; }
  local sha current old
  sha=$(tr -dc '0-9a-f' <"$tmp/ZRODLO")
  [ ${#sha} -eq 40 ] || { echo 'Nieprawidłowy numer wersji w paczce.' >&2; return 1; }
  current=$(cat "$DIR/strona/ZRODLO" 2>/dev/null || true)
  if [ "$sha" = "$current" ] && [ "$FORCE" != --zawsze ]; then return 0; fi

  # 1. Kod serwera w wersji zgodnej ze stroną.
  old=$(git -C "$DIR" rev-parse HEAD)
  if [ "$old" != "$sha" ]; then
    git -C "$DIR" fetch -q --depth 1 origin "$sha"
    git -C "$DIR" reset -q --hard FETCH_HEAD
  fi
  # Porównujemy z ostatnią wersją wgraną z powodzeniem (strona/ZRODLO), a nie z kodem na dysku: po nieudanym
  # budowaniu kod jest już nowy, a serwer kont nadal stary – następne uruchomienie musi zbudować go jeszcze raz.
  local rebuild=''
  if [ "$FORCE" = --zawsze ] || [ ${#current} -ne 40 ] || ! git -C "$DIR" diff --quiet "$current" "$sha" -- apps/api 2>/dev/null; then
    rebuild=1
  fi

  # 2. Pliki strony: najpierw skrypty i reszta, strony HTML na końcu (w trakcie działa poprzednia wersja).
  local www="$DIR/strona/www"
  mkdir -p "$www"
  (cd "$tmp/www" && find . -type f ! -name '*.html' -print0 | xargs -0 -r cp --parents -t "$www")
  (cd "$tmp/www" && find . -type f -name '*.html' -print0 | xargs -0 -r cp --parents -t "$www")
  # Pliki, których nie ma w nowej wersji: strony i reszta znikają od razu, a skrypty aplikacji (_expo) po 30 dniach –
  # do tego czasu działają w kartach otwartych przed aktualizacją.
  (cd "$www" && find . -type f ! -path './_expo/*' -print0) | while IFS= read -r -d '' f; do
    [ -e "$tmp/www/$f" ] || rm -f "$www/$f"
  done
  if [ -d "$www/_expo" ]; then
    (cd "$www" && find ./_expo -type f -mtime +30 -print0) | while IFS= read -r -d '' f; do
      grep -qxF "${f#./}" "$tmp/www/build-files.txt" 2>/dev/null || rm -f "$www/$f"
    done
  fi
  # Caddy zainstalowany na serwerze działa jako osobny użytkownik – pliki strony muszą być dla niego czytelne.
  chmod a+x "$DIR"
  chmod -R a+rX "$DIR/strona"

  # 3. Serwer kont i Caddy.
  cd "$DIR/apps/api"
  if [ -f "$DIR/.caddy-systemowy" ]; then
    # Caddy na serwerze (obok innych stron): kontener tylko z serwerem kont (COMPOSE_FILE w .env).
    if [ -n "$rebuild" ]; then
      docker compose up -d --build --quiet-pull
    else
      docker compose up -d --quiet-pull
    fi
    system_caddy "$DIR"
  elif [ -n "$rebuild" ]; then
    docker compose up -d --build --quiet-pull --remove-orphans
    docker compose restart caddy >/dev/null
  else
    docker compose up -d --quiet-pull
  fi
  # Numer wersji zapisujemy dopiero teraz, po udanym uruchomieniu serwera kont. Gdy budowanie się nie uda
  # (brak miejsca, chwilowy brak sieci), następne uruchomienie za 10 minut spróbuje jeszcze raz.
  cp "$tmp/ZRODLO" "$DIR/strona/ZRODLO"
  chmod a+r "$DIR/strona/ZRODLO"

  # Po przebudowie poprzedni obraz serwera kont zostaje bez nazwy – usuwamy tylko nasze (etykieta z Dockerfile).
  if [ -n "$rebuild" ]; then
    docker image prune -f --filter label=pl.drukstudio.app=drukstudio-api >/dev/null 2>&1 || true
  fi
  echo "DrukStudio: wersja ${sha:0:7} (strona i serwer kont)$([ -n "$rebuild" ] && echo ' – serwer przebudowany')."
}

# Dopisuje DrukStudio do Caddy zainstalowanego na serwerze: /etc/caddy/drukstudio.caddy (z wzoru Caddyfile.system)
# i linia „import” w /etc/caddy/Caddyfile. Nową konfigurację najpierw sprawdza (caddy validate); jeśli coś jest nie tak,
# przywraca poprzednią – inne strony na tym Caddy działają bez przerwy.
system_caddy() {
  local DIR=$1 conf=/etc/caddy/Caddyfile site=/etc/caddy/drukstudio.caddy domain new bak_conf bak_site='' changed=''
  domain=$(sed -n 's/^API_DOMAIN=//p' "$DIR/apps/api/.env" | tail -n 1)
  [ -n "$domain" ] || { echo 'Brak API_DOMAIN w .env.' >&2; return 1; }
  new="$TMP_DIR/drukstudio.caddy"
  sed -e "s|__DOMENA__|$domain|g" -e "s|__STRONA__|$DIR/strona/www|g" "$DIR/apps/api/Caddyfile.system" >"$new"
  bak_conf="$TMP_DIR/Caddyfile.bak"
  cp -p "$conf" "$bak_conf"
  if [ -f "$site" ]; then
    bak_site="$TMP_DIR/drukstudio.caddy.bak"
    cp -p "$site" "$bak_site"
  fi
  if ! cmp -s "$new" "$site"; then
    install -m 644 "$new" "$site"
    changed=1
  fi
  if ! grep -qxF "import $site" "$conf"; then
    [ -f /etc/caddy/Caddyfile.przed-drukstudio ] || cp -p "$conf" /etc/caddy/Caddyfile.przed-drukstudio
    printf '\n# DrukStudio (apps/api/install.sh)\nimport %s\n' "$site" >>"$conf"
    changed=1
  fi
  [ -n "$changed" ] || return 0
  if caddy validate --config "$conf" --adapter caddyfile >"$TMP_DIR/caddy-validate.log" 2>&1 && systemctl reload caddy; then
    echo 'Caddy: konfiguracja DrukStudio włączona (pozostałe strony bez zmian).'
    return 0
  fi
  echo 'Caddy nie przyjął konfiguracji DrukStudio – przywracam poprzednią (inne strony działają dalej):' >&2
  tail -n 15 "$TMP_DIR/caddy-validate.log" >&2 || true
  cp -p "$bak_conf" "$conf"
  if [ -n "$bak_site" ]; then cp -p "$bak_site" "$site"; else rm -f "$site"; fi
  systemctl reload caddy >/dev/null 2>&1 || true
  return 1
}

main "$@"
