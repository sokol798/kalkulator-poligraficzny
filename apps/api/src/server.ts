/** Start serwera kont. Uruchomienie: `node src/server.ts` (Node.js 22.18+ wykonuje TypeScript bez budowania). */
import { mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';

import { API_VERSION, createApp } from './app.ts';
import { loadConfig } from './config.ts';
import { Store } from './db.ts';
import { createMailer } from './mail.ts';
import { RateLimiter } from './rate-limit.ts';

const config = loadConfig();
mkdirSync(config.dataDir, { recursive: true });
const store = new Store(path.join(config.dataDir, 'drukstudio.db'));
const mailer = createMailer(config.smtp);
const limiter = new RateLimiter();
const server = createServer(createApp({ config, store, mailer, limiter }));

// Ochrona przed powolnymi połączeniami, które blokowałyby serwer.
server.headersTimeout = 15_000;
server.requestTimeout = 30_000;
server.keepAliveTimeout = 65_000;

// Porządki co godzinę. Błąd (np. pełny dysk) nie może zatrzymać serwera.
function tidy(): void {
  try {
    store.cleanup(Date.now());
  } catch (err) {
    console.error(`BŁĄD porządków w bazie: ${err instanceof Error ? err.message : String(err)}`);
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
  console.log(`  baza danych:      ${path.join(config.dataDir, 'drukstudio.db')}`);
  console.log(`  dozwolone strony: ${config.allowedOrigins.join(', ')}`);
  console.log(`  e-maile (SMTP):   ${config.smtp ? `${config.smtp.host}:${config.smtp.port}` : 'wyłączone – reset hasła tylko poleceniem „reset-link”'}`);
  console.log(`  rejestracja:      ${config.registrationOpen ? 'otwarta' : 'zamknięta'}`);
});

function shutdown(signal: string): void {
  console.log(`${signal} – zamykam serwer`);
  clearInterval(cleanup);
  clearInterval(purge);
  server.close(() => {
    store.close();
    process.exit(0);
  });
  // Gdyby jakieś połączenie nie chciało się zamknąć.
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
