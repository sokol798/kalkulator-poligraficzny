/**
 * Polecenia administratora (na serwerze):
 *   docker compose exec api node src/cli.ts users                 lista kont
 *   docker compose exec api node src/cli.ts stats                 liczba kont, sesji, zapisanych danych
 *   docker compose exec api node src/cli.ts reset-link <e-mail>   jednorazowy link do ustawienia hasła (gdy nie ma SMTP)
 *   docker compose exec api node src/cli.ts export-user <e-mail>  kopia danych jednego konta (JSON) – np. na prośbę właściciela konta
 *   docker compose exec api node src/cli.ts delete-user <e-mail>  usuwa konto z danymi
 *   docker compose exec api node src/cli.ts backup                kopia bazy do katalogu z danymi; usuwa kopie starsze niż 30 dni
 */
import { createHash, randomBytes } from 'node:crypto';
import { readdirSync, statSync, unlinkSync } from 'node:fs';
import path from 'node:path';

import { RESET_TTL_MINUTES, resetLink } from './app.ts';
import { loadConfig } from './config.ts';
import { Store } from './db.ts';

const [command, arg] = process.argv.slice(2);
const config = loadConfig();
const store = new Store(path.join(config.dataDir, 'drukstudio.db'));
const date = (ms: number | null) => (ms ? new Date(ms).toISOString().slice(0, 16).replace('T', ' ') : '—');
/** Tekst wpisany przez użytkownika (e-mail, nazwa) bez znaków sterujących – nie może mieszać w oknie terminala. */
const plain = (text: string) => text.replace(/[\u0000-\u001f\u007f-\u009f]/g, '?');
/** Kopie zapasowe starsze niż tyle dni są usuwane (tyle obiecuje polityka prywatności). */
const BACKUP_DAYS = 30;

function findUser(email: string | undefined) {
  if (!email) {
    console.error('Podaj adres e-mail konta.');
    process.exit(2);
  }
  const user = store.userByEmail(email.trim().toLowerCase());
  if (!user) {
    console.error(`Nie ma konta z adresem ${plain(email)}.`);
    process.exit(1);
  }
  return user;
}

switch (command) {
  case 'users': {
    const users = store.listUsers();
    if (!users.length) console.log('Brak kont.');
    for (const u of users) {
      console.log(`${plain(u.email)}\t${plain(u.name) || '—'}\tutworzone ${date(u.created_at)}\tostatnio ${date(u.last_used_at)}\tdane ${u.doc_bytes ? `${Math.ceil(u.doc_bytes / 1024)} kB` : '—'}`);
    }
    break;
  }
  case 'stats': {
    const s = store.stats();
    console.log(`Konta: ${s.users} · aktywne sesje: ${s.sessions} · konta z zapisanymi danymi: ${s.documents}`);
    break;
  }
  case 'reset-link': {
    const user = findUser(arg);
    const token = randomBytes(32).toString('base64url');
    const now = Date.now();
    store.createResetToken(createHash('sha256').update(token).digest('hex'), user.id, now, now + RESET_TTL_MINUTES * 60_000);
    console.log(`Link do ustawienia hasła dla ${plain(user.email)} (ważny ${RESET_TTL_MINUTES} min, jednorazowy):`);
    console.log(resetLink(config.appUrl, token));
    break;
  }
  case 'export-user': {
    const user = findUser(arg);
    const doc = store.getDocument(user.id);
    // Bez skrótu hasła i kluczy sesji – tylko to, co należy do właściciela konta.
    console.log(
      JSON.stringify(
        {
          konto: { email: user.email, nazwa: user.name, utworzone: new Date(user.created_at).toISOString(), zmienione: new Date(user.updated_at).toISOString() },
          dane: doc ? { wersja: doc.rev, zapisane: new Date(doc.updated_at).toISOString(), tresc: JSON.parse(doc.data) as unknown } : null,
        },
        null,
        2,
      ),
    );
    break;
  }
  case 'delete-user': {
    const user = findUser(arg);
    store.deleteUser(user.id);
    console.log(`Usunięto konto ${plain(user.email)} razem z danymi.`);
    break;
  }
  case 'backup': {
    const file = path.join(config.dataDir, `kopia-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.db`);
    store.backup(file);
    console.log(`Kopia bazy: ${file}`);
    const cutoff = Date.now() - BACKUP_DAYS * 24 * 60 * 60 * 1000;
    for (const name of readdirSync(config.dataDir)) {
      if (!/^kopia-[\d-]+\.db$/.test(name)) continue;
      const old = path.join(config.dataDir, name);
      if (statSync(old).mtimeMs < cutoff) {
        unlinkSync(old);
        console.log(`Usunięto starą kopię (ponad ${BACKUP_DAYS} dni): ${name}`);
      }
    }
    break;
  }
  default:
    console.log('Polecenia: users | stats | reset-link <e-mail> | export-user <e-mail> | delete-user <e-mail> | backup');
    process.exitCode = command ? 2 : 0;
}
store.close();
