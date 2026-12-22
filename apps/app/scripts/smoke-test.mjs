// Test dymny gotowego buildu web: serwuje dist pod ścieżką bazową, przeklikuje główny scenariusz,
// sprawdza dokumenty prawne i to, że strona NIE łączy się z żadnym zewnętrznym serwerem.
// Gdy build ma włączone konta (EXPO_PUBLIC_API_URL), dodatkowo przechodzi cały scenariusz konta
// na lokalnie uruchomionym serwerze (smoke-accounts.mjs).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';

import { testAccounts } from './smoke-accounts.mjs';
import { testAdmin } from './smoke-admin.mjs';
import { testEmailCode } from './smoke-email-code.mjs';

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
  else if (fs.existsSync(file + '.html')) file += '.html';
  else if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) file = path.join(dist, '404.html');
  res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' }).end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, r));
const origin = `http://127.0.0.1:${server.address().port}`;
const url = `${origin}${base}/`;
const calc = `${url}poligraficzny`;
/** Adres serwera kont wpisany w build (pusty = konta wyłączone). */
const apiUrl = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');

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
const welcome = await page.innerText('body');
check(/Co dziś liczymy\?/.test(welcome) && ['Kalkulator poligraficzny', 'Kalkulator klasyczny', 'Przelicznik', 'Specyfikacja do druku', 'Baza drukarni'].every((x) => welcome.includes(x)), 'ekran powitalny: pytanie i 5 narzędzi');
check(!/Szybki start|Dotknij \+|Wyniki są orientacyjne/.test(welcome) && /Regulamin/.test(welcome), 'ekran powitalny: bez podpowiedzi i bez uwagi o wynikach, linki do dokumentów zostają');
// Ekran główny w stylu czatu: lista narzędzi, przełącznik motywu, menu boczne.
await page.getByRole('link', { name: /^Przelicznik:/ }).click();
await page.waitForTimeout(600);
check(page.url().endsWith('/przelicznik') && (await page.innerText('body')).includes('Waga papieru'), 'ekran główny › Przelicznik pokazuje foldery');
check(!/Wyniki są orientacyjne/.test(await page.innerText('body')), 'przelicznik: bez uwagi o wynikach w stopce');
await page.goBack();
await page.waitForTimeout(500);
check(/Co dziś liczymy\?/.test(await page.innerText('body')), '„wstecz” wraca na ekran główny');
check((await page.getByLabel('Szukaj narzędzia, przelicznika lub drukarni').count()) === 0 && !(await page.innerText('body')).includes('Poligrafia w jednym miejscu'), 'ekran główny: bez pola wyszukiwania i bez pigułki z nazwą');
check((await page.getByRole('button', { name: 'Tryb ciemny: włączony' }).count()) === 1, 'domyślnie motyw czarny');
check((await page.evaluate(() => getComputedStyle(document.body).backgroundColor)) === 'rgb(11, 12, 14)', 'domyślnie ciemne tło strony');
await page.getByRole('button', { name: 'Tryb ciemny: włączony' }).click();
await page.waitForTimeout(400);
check((await page.getByRole('button', { name: 'Tryb ciemny: wyłączony' }).count()) === 1 && (await page.evaluate(() => JSON.parse(localStorage.getItem('printcalc-v3')).state.settings.theme)) === 'light', 'ekran główny: przycisk w prawym rogu przełącza na biały');
await page.getByRole('button', { name: 'Tryb ciemny: wyłączony' }).click();
await page.waitForTimeout(300);
await page.getByRole('button', { name: 'Otwórz menu' }).click();
await page.waitForTimeout(400);
// Z kontami przycisk na dole menu otwiera profil (ustawienia są jego zakładką); bez kont – same ustawienia.
if (apiUrl) {
  await page.getByRole('dialog', { name: 'Menu' }).getByRole('button', { name: 'Profil', exact: true }).click();
  await page.waitForTimeout(600);
  await page.getByRole('radio', { name: 'Ustawienia', exact: true }).click();
} else {
  await page.getByRole('dialog', { name: 'Menu' }).getByRole('button', { name: 'Ustawienia' }).click();
}
await page.waitForTimeout(500);
await page.getByRole('button', { name: 'O DrukStudio' }).first().click();
await page.waitForTimeout(600);
const about = await page.innerText('body');
check(page.url().endsWith('/o-kalkulatorze') && /Co to jest/.test(about) && /bez logowania/i.test(about) && about.includes('Wersja'), 'ustawienia › „i” otwiera stronę z opisem');
await page.goto(url, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Otwórz menu' }).click();
await page.waitForTimeout(400);
let drawer = page.getByRole('dialog', { name: 'Menu' });
const drawerText = await drawer.innerText();
check(
  ['Ekran główny', 'Kalkulator poligraficzny', 'Kalkulator klasyczny', 'Przelicznik', 'Specyfikacja do druku', 'Baza drukarni', 'Biblioteka', 'Historia', 'Ostatnie obliczenia', 'Nowe obliczenie'].every((x) => drawerText.includes(x)) &&
    (await drawer.getByRole('link', { name: 'Ekran główny', exact: true }).getAttribute('aria-current')) === 'page',
  'menu boczne: narzędzia, biblioteka, historia, ostatnie obliczenia i „Nowe obliczenie”',
);
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
check((await page.getByRole('dialog', { name: 'Menu' }).count()) === 0, 'Esc zamyka menu boczne');
await page.getByRole('button', { name: 'Otwórz menu' }).click();
await page.waitForTimeout(400);
await page.getByRole('dialog', { name: 'Menu' }).getByRole('button', { name: 'Nowe obliczenie' }).click();
await page.waitForTimeout(300);
const chooserMenu = page.getByRole('menu', { name: 'Wybierz narzędzie' });
check((await chooserMenu.getByRole('menuitem').count()) === 5, 'menu boczne › Nowe obliczenie pokazuje wybór 5 narzędzi');
await chooserMenu.getByRole('menuitem', { name: 'Kalkulator poligraficzny' }).click();
await page.waitForTimeout(600);
check(page.url().endsWith('/poligraficzny') && /Format użytku/.test(await page.innerText('body')) && /Wyniki są orientacyjne/.test(await page.innerText('body')), 'Nowe obliczenie › Kalkulator poligraficzny otwiera kalkulator; uwaga o wynikach tylko tutaj');
await page.goto(url, { waitUntil: 'networkidle' });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: 'networkidle' });
await page.getByRole('link', { name: /^Kalkulator poligraficzny:/ }).click();
await page.waitForTimeout(600);
check(page.url().endsWith('/poligraficzny') && /Format użytku/.test(await page.innerText('body')), 'ekran powitalny: wybór narzędzia otwiera kalkulator');
check(!/Potrzebujesz/.test(await page.innerText('body')), 'wynik ukryty przed „Oblicz”');
await page.getByRole('button', { name: 'Oblicz' }).click();
await page.waitForTimeout(500);
const body = await page.innerText('body');
check(page.url().endsWith('/wynik') && /Potrzebujesz/.test(body) && /arkusz\S* B1/.test(body) && /Dane obliczenia/.test(body) && !/Format użytku/.test(body), 'wynik po „Oblicz” na osobnej stronie');
check(!/Porównaj nakłady/.test(body), 'wynik bez tabeli porównania nakładów');
await page.getByRole('button', { name: '+ Dodaj wycenę: druk, narzut, VAT' }).click();
await page.waitForTimeout(500);
await page.getByLabel('Druk za stronę arkusza').fill('2');
await page.getByLabel('Przygotowanie').fill('100');
await page.getByLabel('Narzut w procentach').fill('20');
await page.waitForTimeout(200);
const quote = await page.innerText('body');
check(/Cena netto/.test(quote) && /Cena brutto/.test(quote) && /VAT 23 %/.test(quote), 'wycena: netto, VAT i brutto');
const printCost = (txt) => {
  const m = txt.match(/Druk \(([\d\s]+) ark\.(?: × 2 str\.)? × 2,00 zł\)\s*([\d\s]+,\d\d) zł/);
  return m ? { sheets: Number(m[1].replace(/\s/g, '')), cost: Number(m[2].replace(/\s/g, '').replace(',', '.')) } : null;
};
const simplex = printCost(quote);
await page.getByRole('button', { name: 'Druk dwustronny (awers i rewers)' }).click();
await page.waitForTimeout(200);
const duplex = printCost(await page.innerText('body'));
check(!!simplex && !!duplex && simplex.cost === simplex.sheets * 2 && duplex.cost === simplex.cost * 2, `wycena: druk dwustronny liczy obie strony (${simplex?.cost} → ${duplex?.cost} zł)`);
await page.getByRole('button', { name: 'Druk jednostronny' }).click();
await page.waitForTimeout(200);
await page.getByRole('button', { name: 'Gotowe' }).last().click();
await page.waitForTimeout(400);
const afterQuote = await page.innerText('body');
check(page.url().endsWith('/wynik') && /Netto/.test(afterQuote) && /Brutto \(VAT 23 %\)/.test(afterQuote), 'wycena na stronie wyniku');
await page.getByRole('button', { name: 'Karta zlecenia' }).click();
await page.waitForTimeout(400);
const card = await page.innerText('body');
check(card.includes('Format netto') && card.includes('Cięcia gilotyną') && card.includes('Cena netto') && card.includes('Cena brutto') && card.includes('Razem do zakupu'), 'karta zlecenia: sekcje, cięcia i wycena');
await page.getByRole('button', { name: 'Zmień dane' }).click();
await page.waitForTimeout(500);
check(page.url().endsWith('/poligraficzny') && /Format użytku/.test(await page.innerText('body')), 'karta zlecenia › „Zmień dane” wraca do kalkulatora');
await page.getByRole('button', { name: 'Oblicz' }).click();
await page.waitForTimeout(500);
await page.getByRole('button', { name: 'Wróć do danych' }).click();
await page.waitForTimeout(500);
check(page.url().endsWith('/poligraficzny') && /Format użytku/.test(await page.innerText('body')) && !/Potrzebujesz/.test(await page.innerText('body')), 'strona wyniku › strzałka wraca do danych');
await page.goto(calc, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /^Nakład \(szt\.\)/ }).click();
await page.waitForTimeout(400);
await page.getByRole('button', { name: '2500' }).click();
await page.getByRole('button', { name: 'Gotowe' }).last().click();
await page.waitForTimeout(300);
check(/2500/.test(await page.innerText('body')), 'zmiana nakładu w arkuszu dolnym');
await page.getByLabel('szerokość mm').fill('2000');
await page.getByRole('button', { name: 'Oblicz' }).click();
await page.waitForTimeout(300);
check(page.url().endsWith('/poligraficzny') && (await page.innerText('body')).includes('nie mieści się w obszarze zadruku'), 'komunikat dla użytku większego niż arkusz (bez przejścia do wyniku)');
await page.getByLabel('szerokość mm').fill('90');
await page.goto(calc, { waitUntil: 'networkidle' });
await page.keyboard.press('Enter');
await page.waitForTimeout(300);
check(page.url().endsWith('/wynik') && /Potrzebujesz/.test(await page.innerText('body')), 'Enter = Oblicz');
const fontOk = await page.evaluate(() => document.fonts.check('500 16px Inter'));
check(fontOk, 'czcionka Inter załadowana lokalnie');
for (const [route, text] of [['regulamin', '§ 1. Postanowienia ogólne'], ['polityka-prywatnosci', 'Administrator'], ['polityka-cookies', 'nie zapisuje i nie odczytuje żadnych plików cookies'], ['licencje', 'Inter']]) {
  await page.goto(`${url}${route}`, { waitUntil: 'networkidle' });
  check((await page.innerText('body')).includes(text), `strona /${route}`);
}
await page.goto(`${url}settings/theme`, { waitUntil: 'networkidle' });
check((await page.innerText('body')).includes('Czarny'), 'bezpośredni link do podstrony ustawień');
await page.goto(`${url}nie-ma-takiej-strony`, { waitUntil: 'networkidle' });
check((await page.innerText('body')).includes('Nie ma takiej strony'), 'polska strona 404');
await page.goto(`${calc}?w=148&h=210&q=3000&s=sh-b2`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
const direct = await page.innerText('body');
check(page.url().endsWith('/wynik') && /Potrzebujesz/.test(direct) && /arkusz\S* B2/.test(direct), 'link do obliczenia otwiera gotowy wynik');
await page.goBack();
await page.waitForTimeout(500);
check(page.url().endsWith('/poligraficzny') && !page.url().includes('?') && /Format użytku/.test(await page.innerText('body')), 'link do obliczenia: „wstecz” wraca do danych bez parametrów');
// Ułożenie proste / mieszane: wizytówki 90 × 50 ze spadem 3 mm na SRA3 – 21 szt. prosto, 24 szt. w układzie mieszanym.
await page.goto(`${calc}?w=90&h=50&b=3&q=1000&s=sh-sra3&u=p`, { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
const simpleResult = await page.innerText('body');
check(page.url().endsWith('/wynik') && /21 na arkuszu/.test(simpleResult) && /Ułożenie\s*proste/.test(simpleResult), 'ułożenie proste z linku: 21 wizytówek na SRA3');
await page.goBack();
await page.waitForTimeout(500);
check(
  /Ułożenie na arkuszu/.test(await page.innerText('body')) && (await page.getByRole('radio', { name: 'Proste', exact: true }).getAttribute('aria-checked')) === 'true' && (await page.getByRole('radio', { name: 'Mieszane', exact: true }).count()) === 1,
  'kalkulator: wybór ułożenia proste / mieszane',
);
await page.getByRole('radio', { name: 'Mieszane', exact: true }).click();
await page.getByRole('button', { name: 'Oblicz' }).click();
await page.waitForTimeout(600);
const mixedResult = await page.innerText('body');
check(/24 na arkuszu/.test(mixedResult) && /Ułożenie\s*mieszane/.test(mixedResult) && /obrócon/.test(mixedResult), 'ułożenie mieszane: 24 wizytówki na SRA3, widać ile obróconych');
await page.goto(`${url}?w=90&h=50&b=2&q=5000&s=sh-sra3&g=350&p=0.9`, { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
const linked = await page.innerText('body');
check(page.url().endsWith('/wynik') && /Potrzebujesz/.test(linked) && /SRA3/.test(linked) && /5000/.test(linked.replace(/\s/g, '')), 'stary link do obliczenia (adres główny) przekierowuje do kalkulatora z wynikiem');
check(!page.url().includes('?'), 'adres czyszczony po wczytaniu linku');
await page.goto(calc, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Więcej opcji' }).click();
await page.waitForTimeout(300);
const moreMenu = await page.getByRole('menu', { name: 'Więcej opcji' }).innerText();
check(['Historia', 'Biblioteka', 'Ustawienia', 'Jak liczymy', 'Kontakt'].every((x) => moreMenu.includes(x)), 'menu „⋯”: historia, biblioteka, ustawienia, pomoc, kontakt');
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
check((await page.getByRole('menu', { name: 'Więcej opcji' }).count()) === 0, 'menu „⋯” zamyka się klawiszem Escape');
await page.getByRole('button', { name: 'Więcej opcji' }).click();
await page.waitForTimeout(300);
await page.getByRole('menuitem', { name: 'Ustawienia' }).click();
await page.waitForTimeout(400);
check(page.url().endsWith('/settings'), 'menu „⋯” otwiera ustawienia');
const settingsText = await page.innerText('body');
check(['Biblioteka', 'Historia', 'Dane firmy na wydrukach', 'Spady', 'Motyw', 'Regulamin', 'Usuń dane z tego urządzenia'].every((x) => settingsText.includes(x)) && (await page.getByRole('button', { name: 'Zamknij ustawienia' }).count()) === 1, 'ustawienia: zaokrąglone grupy i przycisk zamknięcia');
await page.goto(calc, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Otwórz menu' }).click();
await page.waitForTimeout(400);
drawer = page.getByRole('dialog', { name: 'Menu' });
check((await drawer.getByRole('link', { name: 'Kalkulator poligraficzny', exact: true }).getAttribute('aria-current')) === 'page', 'menu boczne: bieżące narzędzie zaznaczone');
await drawer.getByRole('link', { name: 'Ekran główny', exact: true }).click();
await page.waitForTimeout(500);
check(/Co dziś liczymy\?/.test(await page.innerText('body')), 'menu boczne › Ekran główny');
await page.goto(calc, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Otwórz menu' }).click();
await page.waitForTimeout(400);
await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'Kalkulator klasyczny', exact: true }).click();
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
await page.getByRole('button', { name: 'Otwórz menu' }).click();
await page.waitForTimeout(400);
await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'Przelicznik', exact: true }).click();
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
check(conv.includes('2480×3508px') && page.url().includes('k=pixels'), 'przelicznik › Piksele i DPI: A4 w 300 dpi = 2480 × 3508 px');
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
/** Specyfikacja do druku: wejście z menu, wynik, link, produkt własny, dodatki. Gdy konta są włączone, narzędzie jest dla
 *  zalogowanych – wtedy ten sam zestaw sprawdza scenariusz konta, już po zalogowaniu. */
const testSpec = async (p) => {
  await p.goto(url, { waitUntil: 'networkidle' });
  await p.getByRole('button', { name: 'Otwórz menu' }).click();
  await p.waitForTimeout(400);
  await p.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'Specyfikacja do druku', exact: true }).click();
  await p.waitForTimeout(500);
  await p.getByRole('radio', { name: 'Wizytówki' }).click();
  await p.waitForTimeout(300);
  const spec = await p.innerText('body');
  check(spec.includes('94 × 54 mm') && spec.includes('FOGRA'), 'specyfikacja: wizytówka 90 × 50 + spady 2 mm = 94 × 54 mm, profil ICC');
  check(!/checklist/i.test(spec) && /uwagi/i.test(spec) && /plik do druku/i.test(spec) && /Rozdzielczość\s*300 dpi/.test(spec) && /CMYK · 4\+4/.test(spec) && !/Limit farby/.test(spec), 'specyfikacja: krótkie kafelki „Plik do druku”, szczegóły zwinięte, uwagi');
  check(/Kopiuj link/.test(spec) && /Wyślij e-mailem/.test(spec), 'specyfikacja: link i e-mail');
  await p.goto(`${url}specyfikacja?c=posters&w=500&h=700&b=5&s=10&m=large&p=uncoated`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  const specLinked = await p.innerText('body');
  check(specLinked.includes('510 × 710 mm') && !p.url().includes('?'), 'link do specyfikacji: plakat 500 × 700 + spady 5 mm');
  await p.goto(`${url}specyfikacja`, { waitUntil: 'networkidle' });
  await p.getByRole('radio', { name: 'Własny', exact: true }).click();
  await p.getByLabel('Nazwa własnego produktu').fill('Zawieszka');
  await p.getByRole('radio', { name: 'Czarno-biały' }).click();
  await p.getByRole('radio', { name: 'Jednostronnie' }).click();
  await p.waitForTimeout(300);
  await p.getByRole('button', { name: /Więcej szczegółów/ }).click();
  await p.waitForTimeout(200);
  const specCustom = await p.innerText('body');
  check(/Zawieszka/.test(specCustom) && /Czerń \(K\) · 1\+0/.test(specCustom) && /Limit farby/.test(specCustom) && /zawieszka_148x210mm_spad3_K\.pdf/.test(specCustom), 'specyfikacja: produkt własny, kolorystyka 1+0, szczegóły z nazwą pliku');
  await p.getByRole('button', { name: 'Złocenie / srebrzenie: niewybrane' }).click();
  await p.getByRole('radio', { name: 'Mat', exact: true }).click();
  await p.getByRole('button', { name: 'Canva', exact: true }).click();
  await p.waitForTimeout(300);
  const specExtra = await p.innerText('body');
  check(/Kolory dodatkowe/i.test(specExtra) && /Foil/.test(specExtra) && /folia mat/.test(specExtra) && /Eksport z programu Canva/i.test(specExtra) && /Piksele \(300 dpi\)/.test(specExtra), 'specyfikacja krok 3: folia, złocenie i eksport z programu w wyniku');
  await p.goto(`${url}specyfikacja?c=books&w=148&h=210&pg=50`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(400);
  check(/dodaj 2 puste/.test(await p.innerText('body')), 'specyfikacja: książka – liczba stron do wielokrotności 4');
};
if (!apiUrl) await testSpec(page);
await page.goto(`${url}pick-sheet`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
const sheetB1 = page.getByRole('button', { name: 'B1, 707 × 1000 mm', exact: true });
check((await sheetB1.count()) === 1 && (await sheetB1.locator('svg').count()) > 0 && !/użytk|ark\./.test(await sheetB1.innerText()), 'wybór arkusza: kafelek to ikona, nazwa i wymiar');
/** Baza drukarni: lista, „Pokaż kolejne”, filtry i wyszukiwarka. Gdy konta są włączone, baza jest dla zalogowanych –
 *  wtedy ten sam zestaw sprawdza scenariusz konta, już po zalogowaniu. */
const testPrinters = async (p) => {
  await p.goto(`${url}drukarnie`, { waitUntil: 'networkidle' });
  await p.waitForTimeout(500);
  const printersBody = await p.innerText('body');
  const printersTotal = Number((printersBody.match(/(\d+) drukar\S+ w bazie/) ?? [])[1] ?? 0);
  const printersShown = await p.locator('a[href^="http"][target="_blank"]').count();
  check(printersTotal >= 150 && printersShown === 30 && (await p.locator('a[href^="tel:+48"]').count()) >= 20 && (await p.locator('a[href^="mailto:"]').count()) >= 15, `baza drukarni: ${printersTotal} wpisów, pierwsze ${printersShown} z telefonem, e-mailem i stroną`);
  await p.getByRole('button', { name: /^Pokaż kolejne/ }).click();
  await p.waitForTimeout(200);
  check((await p.locator('a[href^="http"][target="_blank"]').count()) === 60, 'baza drukarni: „Pokaż kolejne” dokłada 30 wpisów');
  await p.getByRole('button', { name: 'Mazowieckie', exact: true }).click();
  await p.getByRole('button', { name: 'Offset', exact: true }).click();
  await p.waitForTimeout(200);
  const printersFiltered = Number(((await p.innerText('body')).match(/(\d+) drukar\S+ pasuj/) ?? [])[1] ?? 0);
  check(printersFiltered > 0 && printersFiltered < printersTotal, `baza drukarni: filtr województwa i rodzaju druku (${printersFiltered})`);
  await p.getByLabel('Szukaj drukarni lub miasta').fill('zzzqqq');
  await p.waitForTimeout(200);
  check(/Żadna drukarnia nie pasuje/.test(await p.innerText('body')), 'baza drukarni: wyszukiwarka bez wyników');
};
if (!apiUrl) await testPrinters(page);
for (const f of ['manifest.webmanifest', 'og.png', 'licencje.txt', 'fonts/OFL.txt', 'robots.txt', 'sitemap.xml', 'build-files.txt', 'app-sw.js']) {
  const r = await page.request.get(`${url}${f}`);
  check(r.ok() && (await r.body()).length > 0, `plik ${f}`);
}
const metaDescriptions = ['index', 'poligraficzny', 'kalkulator', 'przelicznik', 'specyfikacja', 'drukarnie', 'help'].map((f) => (fs.readFileSync(path.join(dist, `${f}.html`), 'utf8').match(/<meta name="description" content="([^"]*)"/) ?? [])[1]);
check(metaDescriptions.every(Boolean) && new Set(metaDescriptions).size === metaDescriptions.length, 'każde narzędzie ma własny opis dla wyszukiwarek');
check(/Regulamin · Prywatność · Cookies · Licencje/.test(fs.readFileSync(path.join(dist, 'index.html'), 'utf8').replace(/<[^>]+>/g, '')), 'stopka: odstępy wokół kropek także w tekście strony');
for (const g of ['kalkulator-uzytkow', 'kalkulator-arkuszy', 'kalkulator-papieru', 'kalkulator-grzbietu', 'kalkulator-dpi', 'specyfikacja-do-druku', 'baza-drukarni']) {
  const html = fs.readFileSync(path.join(dist, `${g}.html`), 'utf8');
  check(/FAQPage/.test(html) && /Najczęstsze pytania/.test(html) && fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8').includes(`/${g}<`), `poradnik /${g}: treść w HTML, FAQ i mapa strony`);
}
check(/<head><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'sha256-/.test(fs.readFileSync(path.join(dist, 'index.html'), 'utf8')), 'polityka CSP na stronie');
await page.goto(`${url}kalkulator-uzytkow`, { waitUntil: 'networkidle' });
await page.getByRole('link', { name: 'Otwórz kalkulator poligraficzny' }).click();
await page.waitForTimeout(500);
check(page.url().endsWith('/poligraficzny'), 'poradnik prowadzi do kalkulatora');
await page.goto(`${url}kalkulator-papieru`, { waitUntil: 'networkidle' });
await page.getByRole('link', { name: 'Otwórz przelicznik wagi papieru' }).click();
await page.waitForTimeout(600);
check(/Waga papieru/.test(await page.innerText('body')) && /Masa teoretyczna samego papieru/.test(await page.innerText('body')), 'poradnik otwiera właściwy przelicznik');
await page.getByRole('button', { name: 'Więcej opcji' }).click();
await page.getByRole('menuitem', { name: 'Wyczyść dane' }).click();
await page.waitForTimeout(300);
check((await page.getByLabel('Liczba arkuszy').inputValue()).replace(/\s/g, '') === '1000', 'przelicznik: „Wyczyść dane” przywraca wartości startowe');
// Wynik w kalkulatorze otwiera kartę zlecenia; foldery formatów z filtrami i rysunkami; specyfikacja z produktem własnym.
await page.goto(`${url}poligraficzny?w=90&h=50&b=2&q=5000&s=sh-sra3&g=350&p=0.9`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.waitForURL(/\/wynik$/);
await page.getByRole('button', { name: /Otwórz kartę zlecenia/ }).click();
await page.waitForTimeout(500);
const card2 = await page.innerText('body');
check(page.url().endsWith('/card') && /Arkusz i układ/i.test(card2) && /Arkusze i papier/i.test(card2) && /Razem do zakupu/.test(card2), 'kliknięcie wyniku otwiera kartę zlecenia z sekcjami');
await page.goto(`${url}pick-format`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /^Etykiety i naklejki,/ }).click();
await page.waitForTimeout(400);
const labels = await page.innerText('body');
check(/PROSTOKĄTNE/i.test(labels) && /OKRĄGŁE/i.test(labels) && (await page.getByRole('button', { name: 'Foldery', exact: true }).count()) === 1, 'folder formatów: grupy i pasek filtrów jak przy arkuszach');
await page.goto(`${url}library?tab=sheets`, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
const lib = await page.innerText('body');
check(/SERIA B/i.test(lib) && (await page.getByRole('button', { name: /^Domyślny B1,/ }).count()) === 1 && (await page.locator('svg').count()) > 10, 'biblioteka: arkusze jak w kalkulatorze (kafelki z rysunkiem, grupy, filtry)');
// Komputer: stałe menu boczne i dwie kolumny w kalkulatorze.
const desk = await browser.newPage({ viewport: { width: 1440, height: 900 } });
desk.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await desk.goto(`${url}poligraficzny`, { waitUntil: 'networkidle' });
await desk.waitForTimeout(600);
check((await desk.getByRole('navigation', { name: 'Menu' }).count()) === 1 && (await desk.getByRole('button', { name: 'Otwórz menu' }).count()) === 0 && !/Wynik otworzy się na osobnej stronie|pas chwytu maszyny|w jednym kierunku/.test(await desk.innerText('body')), 'komputer: stałe menu boczne, dane w jednej kolumnie, bez zbędnych podpowiedzi');
await desk.keyboard.press('Enter');
await desk.waitForTimeout(600);
check(desk.url().endsWith('/wynik') && /Dane obliczenia/.test(await desk.innerText('body')), 'komputer: wynik na osobnej stronie');
await desk.close();
// Konta: bez adresu serwera nie ma po nich śladu; z adresem – pełny scenariusz na lokalnym serwerze.
const cspMeta = /http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(html)?.[1] ?? '';
if (apiUrl) {
  check(cspMeta.includes(`connect-src 'self' ${new URL(apiUrl).origin};`), 'zabezpieczenie strony (CSP) dopuszcza połączenia tylko z serwerem kont');
  await testAccounts({ browser, url, origin, apiUrl, check, errors, testPrinters, testSpec, dist });
  await testEmailCode({ browser, url, origin, apiUrl, check, errors });
  await testAdmin({ browser, url, origin, apiUrl, check, errors });
} else {
  check(cspMeta.includes("connect-src 'self';"), 'zabezpieczenie strony (CSP) nie dopuszcza żadnych zewnętrznych połączeń');
  await page.goto(url, { waitUntil: 'networkidle' });
  check((await page.getByRole('button', { name: /Zaloguj się|Zarejestruj się/ }).count()) === 0, 'konta wyłączone: brak przycisków logowania');
  await page.goto(`${url}logowanie`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  check(/Konta nie są jeszcze dostępne/.test(await page.innerText('body')), 'konta wyłączone: adres logowania pokazuje informację');
}
check(external.size === 0, `bez zalogowania brak połączeń z zewnętrznymi serwerami${external.size ? `: ${[...external].join(', ')}` : ''}`);
check(errors.length === 0, `brak błędów w konsoli${errors.length ? `: ${errors.slice(0, 3).join(' | ')}` : ''}`);

await browser.close();
server.close();
if (failures.length) {
  console.error(`\n${failures.length} błąd(y) w teście dymnym`);
  process.exit(1);
}
console.log('\nTest dymny: OK');
