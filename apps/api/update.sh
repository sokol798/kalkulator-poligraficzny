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
  local rebuild=''
  if [ "$FORCE" = --zawsze ] || { [ "$old" != "$sha" ] && ! git -C "$DIR" diff --quiet "$old" "$sha" -- apps/api 2>/dev/null; }; then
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
  cp "$tmp/ZRODLO" "$DIR/strona/ZRODLO"

  # 3. Serwer kont i Caddy.
  cd "$DIR/apps/api"
  if [ -n "$rebuild" ]; then
    docker compose up -d --build --quiet-pull --remove-orphans
    docker compose restart caddy >/dev/null
  else
    docker compose up -d --quiet-pull
  fi
  echo "DrukStudio: wersja ${sha:0:7} (strona i serwer kont)$([ -n "$rebuild" ] && echo ' – serwer przebudowany')."
}

main "$@"
