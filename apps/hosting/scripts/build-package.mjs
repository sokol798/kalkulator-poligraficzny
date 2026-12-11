// Składa paczkę do wgrania na hosting: szkielet z ftp/ (serwer kont, katalogi danych, .htaccess)
// + zbudowana strona z apps/app/dist w katalogu www. Wynik: paczka/drukstudio-hosting (katalog) i .zip.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const here = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dist = path.resolve(here, '../app/dist');
const skeleton = path.join(here, 'ftp');
const outDir = path.join(here, 'paczka');
const out = path.join(outDir, 'drukstudio-hosting');
const zip = path.join(outDir, 'drukstudio-hosting.zip');

const fail = (msg) => {
  console.error(`paczka: ${msg}`);
  process.exit(1);
};

const index = path.join(dist, 'index.html');
if (!fs.existsSync(index) || !fs.existsSync(path.join(dist, '404.html'))) fail('brak zbudowanej strony – najpierw „npm run app:export:web”.');
const html = fs.readFileSync(index, 'utf8');
const site = JSON.parse(fs.readFileSync(path.resolve(here, '../app/app.json'), 'utf8')).expo;
if ((site.experiments?.baseUrl ?? '') !== '') fail('strona jest zbudowana dla podkatalogu – na hostingu leży w głównym katalogu domeny.');
const config = fs.readFileSync(path.join(skeleton, 'www/api/config.php'), 'utf8');
const appUrl = /'app_url'\s*=>\s*'([^']+)'/.exec(config)?.[1];
if (!appUrl) fail('nie znaleziono app_url w ftp/www/api/config.php.');
// Strona musi być zbudowana z kontami na tym samym hostingu – inaczej logowanie nie zadziała.
const apiOrigin = new URL(appUrl).origin;
if (!new RegExp(`connect-src 'self' ${apiOrigin.replace(/[.]/g, '\\.')}[;"]`).test(html)) {
  fail(`strona nie jest zbudowana z kontami pod adresem ${apiOrigin}/api (EXPO_PUBLIC_API_URL).`);
}
// Pliki strony nie mogą przykryć serwera kont ani ustawień hostingu.
for (const name of fs.readdirSync(path.join(skeleton, 'www'))) {
  if (fs.existsSync(path.join(dist, name))) fail(`w zbudowanej stronie jest „${name}” – koliduje z plikami hostingu.`);
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.cpSync(skeleton, out, { recursive: true });
fs.cpSync(dist, path.join(out, 'www'), { recursive: true });
fs.copyFileSync(path.join(here, 'CZYTAJ.txt'), path.join(out, 'CZYTAJ.txt'));

let files = 0;
(function count(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) e.isDirectory() ? count(path.join(dir, e.name)) : files++;
})(out);
try {
  execFileSync('zip', ['-r', '-X', '-q', zip, '.'], { cwd: out, stdio: 'inherit' });
} catch {
  fail('nie udało się spakować paczki (potrzebny program „zip”).');
}
console.log(`paczka: ${files} plików, wersja strony ${site.version} → ${path.relative(process.cwd(), zip)} (${(fs.statSync(zip).size / 1024 / 1024).toFixed(1)} MB)`);
