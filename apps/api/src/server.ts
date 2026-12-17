/** Start serwera kont. Uruchomienie: `node src/server.ts` (Node.js 22.18+ wykonuje TypeScript bez budowania). */
import { createServer } from 'node:http';

import { API_VERSION, createApp } from './app.ts';
import { loadConfig } from './config.ts';
import { BACKUP_DAYS, dailyBackup, Store, storePaths } from './db.ts';
import { GeoIp, refreshGeo } from './geo.ts';
import { createMailer } from './mail.ts';
import { RateLimiter } from './rate-limit.ts';

const config = loadConfig();
const paths = storePaths(config.dataDir);
const store = new Store(paths);
const mailer = createMailer(config.smtp);
const limiter = new RateLimiter();
const geo = new GeoIp();
const server = createServer(createApp({ config, store, mailer, limiter, geo, backupDir: paths.backupDir }));

// Baza krajów (adres IP → kraj): pobierana raz na miesiąc do katalogu danych; sprawdzanie raz na dobę.
const geoOff = /^(0|off|false|no)$/i.test((process.env.GEOIP ?? '').trim());
const geoFile = (process.env.GEOIP_FILE ?? '').trim() || undefined;
const updateGeo = () => void refreshGeo(geo, { dataDir: config.dataDir, file: geoFile, log: (line) => console.log(line) });
const geoTimer = setInterval(updateGeo, 24 * 60 * 60 * 1000);
geoTimer.unref();
if (!geoOff) updateGeo();
else clearInterval(geoTimer);

// Ochrona przed powolnymi połączeniami, które blokowałyby serwer.
server.headersTimeout = 15_000;
server.requestTimeout = 30_000;
server.keepAliveTimeout = 65_000;

// Porządki co godzinę i kopia zapasowa raz na dobę. Błąd (np. pełny dysk) nie może zatrzymać serwera.
function tidy(): void {
  try {
    const orphans = store.cleanup(Date.now());
    if (orphans) {
      console.error(
        `UWAGA: ${orphans} zapisów danych nie ma swojego konta – wygląda to na brakujący albo podmieniony plik kont (uzytkownicy/konta.db). ` +
          'Niczego nie usuwam. Sprawdź dane i kopie zapasowe (drukstudio stan).',
      );
    }
  } catch (err) {
    console.error(`BŁĄD porządków w bazie: ${err instanceof Error ? err.message : String(err)}`);
  }
  try {
    const copy = dailyBackup(store, paths.backupDir);
    if (copy) console.log(`Kopia zapasowa: ${copy}`);
  } catch (err) {
    console.error(`BŁĄD kopii zapasowej: ${err instanceof Error ? err.message : String(err)}`);
  }
}
const cleanup = setInterval(tidy, 60 * 60 * 1000);
cleanup.unref();
tidy();

// Liczniki prób mają w kluczu adres IP albo e-mail – wygasłe znikają z pamięci najpóźniej po minucie.
const purge = setInterval(() => limiter.purge(), 60 * 1000);
purge.unref();

server.listen(config.port, config.host, () => {
  console.log(`DrukStudio API ${API_VERSION} – nasłuch na ${config.host}:${config.port}`);
  console.log(`  użytkownicy:      ${paths.users}`);
  console.log(`  baza:             ${paths.data}`);
  console.log(`  kopie zapasowe:   ${paths.backupDir} (raz na dobę, trzymane ${BACKUP_DAYS} dni)`);
  console.log(`  dozwolone strony: ${config.allowedOrigins.join(', ')}`);
  console.log(`  e-maile (SMTP):   ${config.smtp ? `${config.smtp.host}:${config.smtp.port}` : 'wyłączone – reset hasła tylko poleceniem „reset-link”'}`);
  console.log(`  rejestracja:      ${config.registrationOpen ? 'otwarta' : 'zamknięta'}${config.smtp && config.emailVerification ? ' (adres potwierdzany kodem z e-maila)' : ''}`);
  console.log(`  kraj z adresu IP: ${geoOff ? 'wyłączony (GEOIP=off)' : geoFile ? `z pliku ${geoFile}` : 'baza DB-IP pobierana raz na miesiąc'}`);
});

function shutdown(signal: string): void {
  console.log(`${signal} – zamykam serwer`);
  clearInterval(cleanup);
  clearInterval(purge);
  clearInterval(geoTimer);
  server.close(() => {
    store.close();
    process.exit(0);
  });
  // Gdyby jakieś połączenie nie chciało się zamknąć.
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
