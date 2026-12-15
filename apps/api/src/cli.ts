/**
 * Polecenia administratora (na serwerze):
 *   docker compose exec api node src/cli.ts users                 lista kont
 *   docker compose exec api node src/cli.ts stats                 liczba kont, sesji, zapisanych danych
 *   docker compose exec api node src/cli.ts reset-link <e-mail>   jednorazowy link do ustawienia hasła (gdy nie ma SMTP)
 *   docker compose exec api node src/cli.ts export-user <e-mail>  kopia danych jednego konta (JSON) – np. na prośbę właściciela konta
 *   docker compose exec api node src/cli.ts delete-user <e-mail>  usuwa konto z danymi
 *   docker compose exec api node src/cli.ts backup                kopia zapasowa od ręki (katalog „kopia”); usuwa kopie starsze niż 30 dni
 *   docker compose exec api node src/cli.ts backups               lista kopii zapasowych
 *   docker compose exec api node src/cli.ts test-mail <e-mail>    wiadomość próbna – sprawdza ustawienia skrzynki (SMTP)
 *   docker compose exec api node src/cli.ts admin <e-mail>        uprawnienia administratora (panel /admin na stronie)
 *   docker compose exec api node src/cli.ts admin-off <e-mail>    odebranie uprawnień administratora
 */
import { createHash, randomBytes } from 'node:crypto';

import { RESET_TTL_MINUTES, resetLink } from './app.ts';
import { loadConfig } from './config.ts';
import { BACKUP_DAYS, listBackups, pruneBackups, Store, storePaths } from './db.ts';
import { createMailer } from './mail.ts';

const [command, arg] = process.argv.slice(2);
const config = loadConfig();
const paths = storePaths(config.dataDir);
const store = new Store(paths);
const date = (ms: number | null) => (ms ? new Date(ms).toISOString().slice(0, 16).replace('T', ' ') : '—');
/** Tekst wpisany przez użytkownika (e-mail, nazwa) bez znaków sterujących – nie może mieszać w oknie terminala. */
const plain = (text: string) => text.replace(/[\u0000-\u001f\u007f-\u009f]/g, '?');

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
      console.log(`${plain(u.email)}\t${plain(u.name) || '—'}\t${u.country || '—'}${u.is_admin ? '\tADMIN' : ''}${u.blocked_at ? '\tZABLOKOWANE' : ''}\tutworzone ${date(u.created_at)}\tostatnio ${date(u.last_used_at)}\tdane ${u.doc_bytes ? `${Math.ceil(u.doc_bytes / 1024)} kB` : '—'}`);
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
    console.log(`Kopia zapasowa: ${store.backup(paths.backupDir)}`);
    for (const name of pruneBackups(paths.backupDir)) console.log(`Usunięto starą kopię (ponad ${BACKUP_DAYS} dni): ${name}`);
    break;
  }
  case 'backups': {
    const copies = listBackups(paths.backupDir);
    if (!copies.length) console.log('Brak kopii zapasowych.');
    for (const c of copies) console.log(c.name);
    break;
  }
  case 'admin':
  case 'admin-off': {
    const user = findUser(arg);
    store.setAdmin(user.email, command === 'admin');
    console.log(
      command === 'admin'
        ? `${plain(user.email)} jest administratorem. Zaloguj się na stronie i otwórz Profil → „Panel administratora” (adres: ${config.appUrl}admin).`
        : `${plain(user.email)} nie jest już administratorem.`,
    );
    break;
  }
  case 'test-mail': {
    const to = (arg ?? '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      console.error('Podaj adres e-mail, na który wysłać wiadomość próbną.');
      process.exitCode = 2;
      break;
    }
    const mailer = createMailer(config.smtp);
    if (!mailer.enabled) {
      console.error('Wysyłka e-maili nie jest ustawiona (puste SMTP_HOST w .env).');
      process.exitCode = 1;
      break;
    }
    try {
      await mailer.send({
        to,
        subject: 'DrukStudio – wiadomość próbna',
        text: 'Wysyłka e-maili z serwera DrukStudio działa. Na tę wiadomość nie trzeba odpowiadać.\n\nDrukStudio',
        html: '<p>Wysyłka e-maili z serwera DrukStudio działa. Na tę wiadomość nie trzeba odpowiadać.</p><p>DrukStudio</p>',
      });
      console.log(`Wysłano wiadomość próbną na ${plain(to)}.`);
    } catch (err) {
      console.error(`Nie udało się wysłać: ${plain(err instanceof Error ? err.message : String(err))}`);
      process.exitCode = 1;
    }
    break;
  }
  default:
    console.log('Polecenia: users | stats | reset-link <e-mail> | export-user <e-mail> | delete-user <e-mail> | backup | backups | test-mail <e-mail> | admin <e-mail> | admin-off <e-mail>');
    process.exitCode = command ? 2 : 0;
}
store.close();
