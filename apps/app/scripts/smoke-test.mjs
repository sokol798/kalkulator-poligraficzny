// Test dymny gotowego buildu web: serwuje dist pod ścieżką bazową, przeklikuje główny scenariusz,
// sprawdza dokumenty prawne i to, że strona NIE łączy się z żadnym zewnętrznym serwerem.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const appDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dist = path.join(appDir, 'dist');
const base = (JSON.parse(fs.readFileSync(path.join(appDir, 'app.json'), 'utf8')).expo.experiments?.baseUrl ?? '').replace(/\/$/, '');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.ico': 'image/x-icon', '.xml': 'application/xml', '.ttf': 'font/ttf' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (!p.startsWith(base + '/') && p !== base) return void res.writeHead(404).end();
  p = p.slice(base.length) || '/';
  let file = path.join(dist, p);
  if (p.endsWith('/')) file = path.join(file, 'index.html');
  else if (!fs.existsSync(file) && fs.existsSync(file + '.html')) file += '.html';
  if (!fs.existsSync(file)) file = path.join(dist, '404.html');
  res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' }).end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, r));
const origin = `http://127.0.0.1:${server.address().port}`;
const url = `${origin}${base}/`;

const failures = [];
const check = (ok, msg) => {
  console.log(`${ok ? '✓' : '✗'} ${msg}`);
  if (!ok) failures.push(msg);
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
const external = new Set();
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('request', (r) => {
  const u = new URL(r.url());
  if (!['data:', 'blob:'].includes(u.protocol) && u.origin !== origin) external.add(u.origin);
});

await page.goto(url, { waitUntil: 'networkidle' });
const html = await page.content();
check(/<html lang="pl"/.test(html), 'język strony: pl');
check(/og:image/.test(html) && /name="description"/.test(html), 'meta description i Open Graph');
check(/Kalkulator poligraficzny/.test(await page.innerText('body')), 'kalkulator się wyświetla');
check(!/Potrzebujesz/.test(await page.innerText('body')), 'wynik ukryty przed „Oblicz”');
await page.getByRole('button', { name: 'Oblicz' }).click();
await page.waitForTimeout(300);
const body = await page.innerText('body');
check(/Potrzebujesz/.test(body) && /arkuszy B1/.test(body), 'wynik po „Oblicz”');
check(/Porównaj nakłady/.test(body) && /2\s?500/.test(body) && /5\s?000/.test(body), 'tabela porównania nakładów');
await page.getByRole('button', { name: '+ Dodaj wycenę: druk, narzut, VAT' }).click();
await page.waitForTimeout(500);
await page.getByLabel('Druk za arkusz').fill('2');
await page.getByLabel('Przygotowanie').fill('100');
await page.getByLabel('Narzut w procentach').fill('20');
await page.waitForTimeout(200);
const quote = await page.innerText('body');
check(/Cena netto/.test(quote) && /Cena brutto/.test(quote) && /VAT 23 %/.test(quote), 'wycena: netto, VAT i brutto');
await page.getByRole('button', { name: 'Gotowe' }).last().click();
await page.waitForTimeout(400);
const afterQuote = await page.innerText('body');
check(/Netto/.test(afterQuote) && /Brutto \(VAT 23 %\)/.test(afterQuote) && /Cena brutto z wyceny/.test(afterQuote), 'wycena na ekranie kalkulatora i w tabeli nakładów');
await page.getByRole('button', { name: 'Karta zlecenia' }).click();
await page.waitForTimeout(400);
const card = await page.innerText('body');
check(card.includes('Format netto') && card.includes('Cięcia gilotyną') && card.includes('Cena netto / brutto'), 'karta zlecenia z cięciami i wyceną');
await page.goto(url, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /^Nakład \(szt\.\)/ }).click();
await page.waitForTimeout(400);
await page.getByRole('button', { name: '2500' }).click();
await page.getByRole('button', { name: 'Gotowe' }).last().click();
await page.waitForTimeout(300);
check(/2500/.test(await page.innerText('body')), 'zmiana nakładu w arkuszu dolnym');
await page.getByLabel('szerokość mm').fill('2000');
await page.getByRole('button', { name: 'Oblicz' }).click();
await page.waitForTimeout(300);
check((await page.innerText('body')).includes('nie mieści się w obszarze zadruku'), 'komunikat dla użytku większego niż arkusz');
await page.getByLabel('szerokość mm').fill('90');
await page.goto(url, { waitUntil: 'networkidle' });
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
check(/Potrzebujesz/.test(await page.innerText('body')), 'Enter = Oblicz');
const fontOk = await page.evaluate(() => document.fonts.check('500 16px Inter'));
check(fontOk, 'czcionka Inter załadowana lokalnie');
for (const [route, text] of [['regulamin', '§ 1. Postanowienia ogólne'], ['polityka-prywatnosci', 'Administrator'], ['licencje', 'Inter']]) {
  await page.goto(`${url}${route}`, { waitUntil: 'networkidle' });
  check((await page.innerText('body')).includes(text), `strona /${route}`);
}
await page.goto(`${url}settings/theme`, { waitUntil: 'networkidle' });
check((await page.innerText('body')).includes('Czarny'), 'bezpośredni link do podstrony ustawień');
await page.goto(`${url}nie-ma-takiej-strony`, { waitUntil: 'networkidle' });
check((await page.innerText('body')).includes('Nie ma takiej strony'), 'polska strona 404');
await page.goto(`${url}?w=90&h=50&b=2&q=5000&s=sh-sra3&g=350&p=0.9`, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
const linked = await page.innerText('body');
check(/Potrzebujesz/.test(linked) && /SRA3/.test(linked) && /5000/.test(linked.replace(/\s/g, '')), 'link do obliczenia otwiera gotowy wynik');
check(!page.url().includes('?'), 'adres czyszczony po wczytaniu linku');
await page.goto(url, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Więcej opcji' }).click();
await page.waitForTimeout(300);
const moreMenu = await page.innerText('body');
check(['Historia', 'Biblioteka', 'Ustawienia', 'Jak liczymy', 'Kontakt'].every((x) => moreMenu.includes(x)), 'menu „⋯”: historia, biblioteka, ustawienia, pomoc, kontakt');
await page.getByRole('menuitem', { name: 'Ustawienia' }).click();
await page.waitForTimeout(400);
check(page.url().endsWith('/settings'), 'menu „⋯” otwiera ustawienia');
await page.goto(url, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /pokaż funkcje/i }).click();
await page.waitForTimeout(300);
const menu = await page.innerText('body');
check(['Kalkulator klasyczny', 'Przelicznik', 'Specyfikacja do druku'].every((x) => menu.includes(x)), 'menu pod strzałką: wszystkie narzędzia');
check(!menu.includes('Nowe obliczenie'), 'menu pod strzałką: bez kafelków „Karta zlecenia” i „Nowe obliczenie”');
await page.getByRole('menuitem', { name: /Kalkulator klasyczny/ }).click();
await page.waitForTimeout(500);
for (const k of ['2', 'Dodawanie', '3', 'Mnożenie', '4', 'Równa się']) await page.getByRole('button', { name: k, exact: true }).click();
check(page.url().endsWith('/kalkulator') && (await page.innerText('body')).includes('= 14'), 'kalkulator klasyczny: 2 + 3 × 4 = 14');
for (const k of ['Wyczyść wszystko', '2', 'Dodawanie', 'Cofnij', 'Dodawanie', '3']) await page.getByRole('button', { name: k, exact: true }).click();
await page.keyboard.press('Enter');
await page.waitForTimeout(200);
check((await page.innerText('body')).includes('2 + 3 =') && !/= 33\b/.test(await page.innerText('body')), 'kalkulator klasyczny: cofnięcie operatora i Enter po kliknięciu klawisza (2 + ⌫ + 3 = 5)');
await page.keyboard.type('0.1+0.2');
await page.keyboard.press('Enter');
await page.waitForTimeout(200);
check((await page.innerText('body')).includes('= 0,3'), 'kalkulator klasyczny z klawiatury: 0,1 + 0,2 = 0,3');
await page.getByRole('button', { name: /pokaż funkcje/i }).click();
await page.waitForTimeout(300);
await page.getByRole('menuitem', { name: /Przelicznik/ }).click();
await page.waitForTimeout(500);
const folders = await page.innerText('body');
check(page.url().endsWith('/przelicznik') && ['Jednostki', 'Piksele i DPI', 'Zdjęcie do druku', 'Waga papieru', 'Grubość', 'Grzbiet', 'Powierzchnia', 'Skalowanie'].every((x) => folders.includes(x)), 'przelicznik: 8 folderów');
const openFolder = async (name) => {
  await page.getByRole('button', { name: new RegExp(`^${name.replace(/[?²]/g, '.')}`) }).click();
  await page.waitForTimeout(400);
  return (await page.innerText('body')).replace(/\s/g, '');
};
const backToFolders = async () => {
  await page.getByRole('button', { name: 'Wszystkie przeliczniki' }).click();
  await page.waitForTimeout(400);
};
let conv = await openFolder('Piksele i DPI');
check(conv.includes('2481×3508px') && page.url().includes('k=pixels'), 'przelicznik › Piksele i DPI: A4 w 300 dpi = 2481 × 3508 px');
await backToFolders();
check(page.url().endsWith('/przelicznik') && (await page.innerText('body')).includes('Waga papieru'), 'przelicznik: powrót do folderów');
conv = await openFolder('Jednostki');
check(conv.includes('8,2677cal'), 'przelicznik › Jednostki: 210 mm = 8,2677 cala');
await page.goBack();
await page.waitForTimeout(400);
check(page.url().endsWith('/przelicznik'), 'przelicznik: „wstecz” w przeglądarce wraca do folderów');
conv = await openFolder('Waga papieru');
check(/Ryza\(500ark\.\)/.test(conv) && conv.includes('91,91g'), 'przelicznik › Papier: B1 130 g = 91,91 g/ark., ryza');
await backToFolders();
conv = await openFolder('Grzbiet');
check(conv.includes('Grubośćbloku') && conv.includes('ok.7,3mm'), 'przelicznik › Grzbiet: 120 stron 90 g offset ≈ 6,8 mm bloku + 0,5 mm');
await backToFolders();
conv = await openFolder('Powierzchnia');
check(conv.includes('1sztuka2m²') && conv.includes('ok.12szt.'), 'przelicznik › Powierzchnia: baner 2 × 1 m = 2 m², 12 oczek');
await page.goto(`${url}przelicznik?k=scale`, { waitUntil: 'networkidle' });
check((await page.innerText('body')).replace(/\s/g, '').includes('500×707,1mm'), 'przelicznik › Skalowanie (link bezpośredni): A4 → szer. 500 mm');
await page.getByRole('button', { name: /pokaż funkcje/i }).click();
await page.waitForTimeout(300);
await page.getByRole('menuitem', { name: /Specyfikacja do druku/ }).click();
await page.waitForTimeout(500);
await page.getByRole('radio', { name: 'Wizytówki' }).click();
await page.waitForTimeout(300);
const spec = await page.innerText('body');
check(spec.includes('94 × 54 mm') && spec.includes('FOGRA'), 'specyfikacja: wizytówka 90 × 50 + spady 2 mm = 94 × 54 mm, profil ICC');
check(!/checklist/i.test(spec) && /uwagi dla tego produktu/i.test(spec), 'specyfikacja: bez checklisty, uwagi do produktu zostają');
check(/Kopiuj link/.test(spec) && /Wyślij e-mailem/.test(spec), 'specyfikacja: link i e-mail');
await page.goto(`${url}specyfikacja?c=posters&w=500&h=700&b=5&s=10&m=large&p=uncoated`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
const specLinked = await page.innerText('body');
check(specLinked.includes('510 × 710 mm') && !page.url().includes('?'), 'link do specyfikacji: plakat 500 × 700 + spady 5 mm');
for (const f of ['manifest.webmanifest', 'og.png', 'licencje.txt', 'fonts/OFL.txt', 'robots.txt', 'sitemap.xml', 'build-files.txt', 'app-sw.js']) {
  const r = await page.request.get(`${url}${f}`);
  check(r.ok() && (await r.body()).length > 0, `plik ${f}`);
}
check(external.size === 0, `brak połączeń z zewnętrznymi serwerami${external.size ? `: ${[...external].join(', ')}` : ''}`);
check(errors.length === 0, `brak błędów w konsoli${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);

await browser.close();
server.close();
if (failures.length) {
  console.error(`\n${failures.length} błąd(y) w teście dymnym`);
  process.exit(1);
}
console.log('\nTest dymny: OK');
