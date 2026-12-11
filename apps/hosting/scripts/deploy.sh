#!/usr/bin/env bash
# Wgrywa paczkę na hosting: najpierw próbuje SFTP, a gdy hosting go nie ma – FTP.
# Użycie: FTP_HOST=… FTP_USER=… LFTP_PASSWORD=… deploy.sh apps/hosting/paczka/drukstudio-hosting
# Hasło jest czytane wyłącznie ze zmiennej LFTP_PASSWORD (nie trafia do poleceń ani do dziennika).
# Niczego nie usuwa: dane w „baza”, „uzytkownicy” i „kopia” oraz pliki poprzednich wersji zostają.
set -euo pipefail

SRC=${1:?Podaj katalog paczki}
: "${FTP_HOST:?Brak adresu serwera FTP (FTP_HOST)}"
: "${FTP_USER:?Brak nazwy użytkownika FTP (FTP_USER)}"
: "${LFTP_PASSWORD:?Brak hasła FTP (LFTP_PASSWORD)}"
[ -f "$SRC/www/index.html" ] && [ -f "$SRC/www/api/index.php" ] && [ -f "$SRC/baza/.htaccess" ] || {
  echo "W katalogu „$SRC” nie ma paczki – najpierw „npm run package -w @printcalc/hosting”." >&2
  exit 1
}
cd "$SRC"

SETTINGS='set cmd:fail-exit yes; set net:max-retries 3; set net:timeout 25; set net:reconnect-interval-base 5; set sftp:auto-confirm yes; set ftp:ssl-allow yes; set ftp:passive-mode yes'

probe() {
  lftp --env-password -u "$FTP_USER" -e "$SETTINGS; set net:max-retries 1; cls -1 >/dev/null; bye" "$1://$FTP_HOST" >/dev/null 2>&1
}

if probe sftp; then
  PROTO=sftp
elif probe ftp; then
  PROTO=ftp
else
  echo 'Nie udało się połączyć z hostingiem ani przez SFTP, ani przez FTP. Sprawdź adres serwera, nazwę użytkownika i hasło.' >&2
  exit 1
fi
echo "Połączenie: $PROTO"

# Najpierw pliki aplikacji, strony na końcu – w trakcie wgrywania stara wersja działa dalej.
lftp --env-password -u "$FTP_USER" "$PROTO://$FTP_HOST" <<LFTP
$SETTINGS
mkdir -p -f www baza uzytkownicy kopia
put -O baza baza/.htaccess
put -O uzytkownicy uzytkownicy/.htaccess
put -O kopia kopia/.htaccess
mirror -R --no-perms --parallel=4 -x '\.html$' -x '(^|/)app-sw\.js$' www www
mirror -R --no-perms --parallel=4 www www
bye
LFTP
echo 'Wgrano.'
