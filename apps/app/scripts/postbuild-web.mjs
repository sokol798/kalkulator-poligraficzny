// Uzupełnia statyczny eksport web: język pl, meta/SEO/Open Graph, lokalna czcionka Inter,
// manifest PWA, ikony, strona 404 i plik z licencjami.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const appDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dist = path.join(appDir, 'dist');
/**
 * Znacznik wersji ikon (skrót ich zawartości) w adresach. Przeglądarki bardzo długo pamiętają ikonę karty pod tym
 * samym adresem – np. ikonę strony parkingowej OVH sprzed uruchomienia drukstudio.site. Nowy adres wymusza pobranie.
 */
const ICON_V = (() => {
  const h = createHash('sha256');
  for (const f of ['public/favicon.svg', 'public/apple-touch-icon.png', 'assets/images/favicon.png', 'assets/images/icon.png']) {
    const full = path.join(path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), f);
    if (fs.existsSync(full)) h.update(fs.readFileSync(full));
  }
  return h.digest('hex').slice(0, 8);
})();
const app = JSON.parse(fs.readFileSync(path.join(appDir, 'app.json'), 'utf8')).expo;
const base = (app.experiments?.baseUrl ?? '').replace(/\/$/, '');
/** Adres strony – jedno źródło: SITE.url w src/config/site.ts. */
const siteUrl = /\burl: '(https:\/\/[^']+\/)'/.exec(fs.readFileSync(path.join(appDir, 'src/config/site.ts'), 'utf8'))?.[1];
if (!siteUrl || new URL(siteUrl).pathname !== `${base}/`) throw new Error(`SITE.url (${siteUrl}) nie zgadza się ze ścieżką bazową z app.json („${base}/”).`);
const siteHost = new URL(siteUrl).hostname;
/**
 * Jeden adres strony: wejście przez http:// albo z „www.” przenosimy na https://domena. Robi to skrypt, a nie
 * reguła serwera – na hostingu współdzielonym reguły wymuszające https potrafią się zapętlić. Dane w przeglądarce
 * są przypisane do adresu, więc bez tego ktoś mógłby mieć osobną historię pod „www”.
 */
const canonicalHostScript = `<script>(function(){var l=location,h=l.hostname;if(h==="www.${siteHost}"||(h==="${siteHost}"&&l.protocol==="http:"))l.replace("https://${siteHost}"+l.pathname+l.search+l.hash)})()</script>`;
/**
 * Motyw biały bez mignięcia czerni: gotowe strony są zbudowane w motywie czarnym, a wybór użytkownika aplikacja
 * poznaje dopiero po uruchomieniu. Ten skrypt czyta zapisany motyw od razu (klucz pamięci aplikacji: printcalc-v3),
 * ustawia jasne tło i kolor paska przeglądarki, a czarną jeszcze stronę chowa do czasu, aż aplikacja przemaluje ją
 * na biało (klasy zdejmuje src/app/_layout.tsx; na wszelki wypadek strona odsłania się sama po 4 s).
 */
const themeBootScript = `<style>html.ds-light,html.ds-light body{background:#eceff2}html.ds-boot #root{visibility:hidden}</style><script>(function(){try{var d=document.documentElement,s=JSON.parse(localStorage.getItem("printcalc-v3")||"null"),t=s&&s.state&&s.state.settings&&s.state.settings.theme;if(t==="light"||(t==="system"&&window.matchMedia&&matchMedia("(prefers-color-scheme: light)").matches)){d.className+=" ds-light ds-boot";var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content","#eceff2");setTimeout(function(){d.classList.remove("ds-boot")},4000)}}catch(e){}})()</script>`;
const title = 'DrukStudio – poligrafia w jednym miejscu: użytki, arkusze, przelicznik, specyfikacja, baza drukarni';
/** Konta włączone (ustawiony adres serwera) – opisy stron mówią wtedy o opcjonalnym koncie. */
const accountsOn = (process.env.EXPO_PUBLIC_API_URL ?? '').trim() !== '';
const description = `DrukStudio – poligrafia w jednym miejscu. Darmowe narzędzia online: ile użytków zmieści się na arkuszu, ile arkuszy na nakład, waga i koszt papieru, karta zlecenia PDF, kalkulator klasyczny, przelicznik mm/cale/punkty/DPI, generator specyfikacji pliku do druku i baza drukarni z całej Polski. ${accountsOn ? 'Kalkulatory i przelicznik bez logowania; specyfikacja i baza drukarni – z bezpłatnym kontem.' : 'Bez logowania.'}`;

const fontFaces = [400, 500, 600]
  .flatMap((w) => [
    ['latin-ext', 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'],
    ['latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'],
  ].map(([sub, range]) => `@font-face{font-family:Inter;font-style:normal;font-display:swap;font-weight:${w};src:url(${base}/fonts/inter-${sub}-${w}-normal.woff2) format('woff2');unicode-range:${range}}`))
  .join('');

/** Wspólna część <head>; tytuł, opis i adres są osobne dla każdej podstrony (SEO, podgląd linku). */
const headFor = (pageTitle, pageDescription, pageUrl) => [
  `<meta name="description" content="${pageDescription}"/>`,
  `<meta name="theme-color" content="#0b0c0e"/>`,
  `<meta name="color-scheme" content="dark light"/>`,
  `<meta name="referrer" content="strict-origin-when-cross-origin"/>`,
  `<meta name="format-detection" content="telephone=no"/>`,
  `<meta name="apple-mobile-web-app-capable" content="yes"/>`,
  `<meta name="mobile-web-app-capable" content="yes"/>`,
  `<meta name="apple-mobile-web-app-title" content="DrukStudio"/>`,
  `<meta name="author" content="Piotr Owczak"/>`,
  // Potwierdzenie własności strony w Google Search Console (kod jest publiczny – to nie hasło).
  `<meta name="google-site-verification" content="Vvngx6yZrcOsPfapJzes1nbcv1MaICV9Xa-HIp8rE0s"/>`,
  `<link rel="manifest" href="${base}/manifest.webmanifest"/>`,
  `<link rel="icon" type="image/svg+xml" href="${base}/favicon.svg?v=${ICON_V}"/>`,
  `<link rel="apple-touch-icon" href="${base}/apple-touch-icon.png?v=${ICON_V}"/>`,
  `<link rel="preload" href="${base}/fonts/inter-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin/>`,
  `<meta property="og:type" content="website"/>`,
  `<meta property="og:locale" content="pl_PL"/>`,
  `<meta property="og:site_name" content="DrukStudio"/>`,
  `<meta property="og:title" content="${pageTitle}"/>`,
  `<meta property="og:description" content="${pageDescription}"/>`,
  `<meta property="og:url" content="${pageUrl}"/>`,
  `<meta property="og:image" content="${siteUrl}og.png"/>`,
  `<meta property="og:image:width" content="1200"/>`,
  `<meta property="og:image:height" content="630"/>`,
  `<meta property="og:image:alt" content="DrukStudio – logo i opis"/>`,
  `<meta name="twitter:card" content="summary_large_image"/>`,
  `<meta name="twitter:title" content="${pageTitle}"/>`,
  `<meta name="twitter:description" content="${pageDescription}"/>`,
  `<meta name="twitter:image" content="${siteUrl}og.png"/>`,
  `<style id="inter-font">${fontFaces}</style>`,
  `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'DrukStudio',
    url: siteUrl,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    inLanguage: 'pl',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'PLN' },
    author: { '@type': 'Person', name: 'Piotr Owczak' },
  })}</script>`,
  `<noscript><style>body{overflow:auto}</style></noscript>`,
  themeBootScript,
].join('');

// Kontrola: eksport musi zawierać skrypty aplikacji (zabezpieczenie przed opublikowaniem pustej strony).
const indexHtml = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
if (!/<script\b[^>]*\bsrc="[^"]*\/_expo\/static\/js\/web\/[^"]+"/.test(indexHtml) || !indexHtml.includes('</head>')) {
  throw new Error('Eksport Expo nie zawiera skryptów potrzebnych do uruchomienia kalkulatora.');
}

const PAGE_TITLES = {
  '': title,
  '+not-found': 'Nie ma takiej strony – DrukStudio',
  regulamin: 'Regulamin – DrukStudio',
  'polityka-prywatnosci': 'Polityka prywatności – DrukStudio',
  'polityka-cookies': 'Polityka cookies – DrukStudio',
  licencje: 'Licencje – DrukStudio',
  'o-kalkulatorze': 'O DrukStudio – darmowe narzędzia dla drukarni i grafików',
  help: 'Jak liczymy użytki i arkusze – DrukStudio',
  poligraficzny: 'Kalkulator poligraficzny: użytki i arkusze drukarskie – DrukStudio',
  kalkulator: 'Kalkulator klasyczny online – DrukStudio',
  przelicznik: 'Przelicznik jednostek: mm, cm, cale, punkty, DPI ↔ piksele – DrukStudio',
  specyfikacja: 'Generator specyfikacji pliku do druku: spady, CMYK, DPI, profil ICC – DrukStudio',
  drukarnie: 'Baza drukarni w Polsce: telefon, e-mail, strona – DrukStudio',
  wynik: 'Wynik obliczenia – DrukStudio',
  card: 'Karta zlecenia – DrukStudio',
  library: 'Biblioteka formatów i arkuszy – DrukStudio',
  history: 'Historia obliczeń – DrukStudio',
  settings: 'Ustawienia – DrukStudio',
  'pick-sheet': 'Wybierz arkusz – DrukStudio',
  'pick-format': 'Wybierz format – DrukStudio',
  logowanie: 'Logowanie – DrukStudio',
  rejestracja: 'Nowe konto – DrukStudio',
  'reset-hasla': 'Nowe hasło – DrukStudio',
  'nowe-haslo': 'Ustaw nowe hasło – DrukStudio',
  profil: 'Profil – DrukStudio',
  zgloszenie: 'Kontakt i zgłoszenia – DrukStudio',
  admin: 'Panel administratora – DrukStudio',
};
/** Poradniki (te same dane co na stronach): tytuł, opis i pytania FAQ dla wyszukiwarek. */
const GUIDES = JSON.parse(fs.readFileSync(path.join(appDir, 'src/features/guides/guides.json'), 'utf8'));
for (const g of GUIDES) PAGE_TITLES[g.id] = g.title;
const PAGE_DESCRIPTIONS = {
  ...Object.fromEntries(GUIDES.map((g) => [g.id, g.description])),
  poligraficzny:
    'Darmowy kalkulator poligraficzny online: ile użytków zmieści się na arkuszu (z obrotem o 90°, spadami i marginesami), ile arkuszy na nakład z naddatkiem, waga i koszt papieru, podgląd arkusza i karta zlecenia PDF.',
  kalkulator: 'Prosty kalkulator klasyczny online: dodawanie, odejmowanie, mnożenie, dzielenie i procenty, z kolejnością działań i polskim zapisem liczb. Bez reklam i logowania.',
  przelicznik:
    'Przelicznik dla drukarni i grafików: mm, cm, cale i punkty, piksele i DPI, czy zdjęcie wystarczy do druku, waga papieru (kg ↔ arkusze), grubość stosu, grzbiet książki, m² i skalowanie.',
  specyfikacja:
    `Generator specyfikacji pliku do druku: format netto i brutto, spady, marginesy bezpieczeństwa, CMYK i profil ICC, rozdzielczość, fonty i PDF – gotowy tekst do skopiowania lub wysłania grafikowi.${accountsOn ? ' Dostępny po zalogowaniu na bezpłatne konto.' : ''}`,
  drukarnie: `Baza drukarni w Polsce: 800 drukarni ze wszystkich województw z telefonem, e-mailem i stroną. Filtry: województwo i rodzaj druku – offset, cyfrowy, wielki format, książki, opakowania, etykiety.${accountsOn ? ' Dostępna po zalogowaniu na bezpłatne konto.' : ''}`,
  'o-kalkulatorze': accountsOn
    ? 'O DrukStudio: darmowe narzędzia dla drukarni, grafików i przygotowalni DTP, bez reklam. Kalkulatory działają bez logowania; specyfikacja do druku, baza drukarni i historia obliczeń – po założeniu bezpłatnego konta.'
    : 'O DrukStudio: darmowe narzędzia dla drukarni, grafików i przygotowalni DTP. Dane zostają na Twoim urządzeniu, bez logowania i bez reklam.',
  help: 'Jak DrukStudio liczy użytki i arkusze: spady, obszar zadruku i chwyt maszyny, obrót użytków o 90°, zaokrąglanie arkuszy w górę, naddatek, koszt i waga papieru.',
  regulamin: 'Regulamin serwisu DrukStudio – zasady korzystania z bezpłatnych narzędzi poligraficznych.',
  'polityka-prywatnosci': accountsOn
    ? 'Polityka prywatności DrukStudio – bez konta dane obliczeń i ustawienia zostają w przeglądarce na Twoim urządzeniu; konto jest dobrowolne.'
    : 'Polityka prywatności DrukStudio – dane obliczeń i ustawienia zostają w przeglądarce na Twoim urządzeniu.',
  'polityka-cookies': 'Polityka cookies DrukStudio – serwis nie używa plików cookies; w przeglądarce zapisuje tylko ustawienia, historię i kopię plików do pracy bez internetu.',
  licencje: 'Licencje DrukStudio i bibliotek open source użytych w aplikacji.',
  zgloszenie: 'Kontakt z DrukStudio: zgłoś błąd, drukarnię do bazy albo poprawkę, podziel się pomysłem.',
};
/** Strony pomocnicze (edycja, wybór) nie powinny trafiać do wyszukiwarki jako osobne wyniki. */
const NOINDEX = /^(wynik|card|edit-|pick-|new-|settings|history|library|information|logowanie|rejestracja|reset-hasla|nowe-haslo|profil|admin|\+not-found|_sitemap)/;

/** Dane strukturalne FAQPage dla poradników (pytania i odpowiedzi widoczne na stronie). */
function faqJsonLd(route) {
  const g = GUIDES.find((x) => x.id === route);
  if (!g) return '';
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: g.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

/**
 * Adres serwera kont (EXPO_PUBLIC_API_URL – ta sama zmienna, którą widzi aplikacja). Pusty = konta wyłączone.
 * To jedyny zewnętrzny serwer, z którym strona może się łączyć.
 */
const apiUrl = (process.env.EXPO_PUBLIC_API_URL ?? '').trim();
let apiOrigin = '';
if (apiUrl) {
  const u = new URL(apiUrl);
  if (u.protocol !== 'https:' && u.hostname !== '127.0.0.1' && u.hostname !== 'localhost') throw new Error(`EXPO_PUBLIC_API_URL musi zaczynać się od https:// – jest: ${apiUrl}`);
  apiOrigin = u.origin;
}

/**
 * Content-Security-Policy (meta – działa na każdym hostingu, bez ustawiania nagłówków): skrypty tylko z tej domeny
 * oraz wbudowane skrypty strony po skrócie SHA-256; style inline potrzebne react-native-web; połączenia
 * tylko z tą domeną i – gdy konta są włączone – z serwerem kont.
 */
function csp(html) {
  const hashes = [...html.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)].map(
    (m) => `'sha256-${createHash('sha256').update(m[1], 'utf8').digest('base64')}'`,
  );
  const policy = [
    "default-src 'self'",
    `script-src 'self' ${[...new Set(hashes)].join(' ')}`.trim(),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${apiOrigin ? ` ${apiOrigin}` : ''}`,
    "manifest-src 'self'",
    "worker-src 'self'",
    "frame-src 'self' about:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  return `<meta http-equiv="Content-Security-Policy" content="${policy}"/>`;
}

let count = 0;
function patch(file) {
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes('id="inter-font"')) return;
  const route = path.relative(dist, file).replace(/\\/g, '/').replace(/(index)?\.html$/, '').replace(/\/$/, '');
  const pageTitle = PAGE_TITLES[route] ?? title;
  const pageDescription = PAGE_DESCRIPTIONS[route] ?? description;
  html = html.replace(/<title>[^<]*<\/title>/g, '');
  // Strona błędu („Nie ma takiej strony”) nie ma własnego adresu – bez linku kanonicznego.
  html = html.replace('</head>', `<title>${pageTitle}</title>${route === '+not-found' ? '' : `<link rel="canonical" href="${siteUrl}${route}"/>`}${NOINDEX.test(route) ? '<meta name="robots" content="noindex"/>' : ''}</head>`);
  html = html.replace(/<html lang="[^"]*"/, '<html lang="pl"');
  // Ikona .ico z Expo – też ze znacznikiem wersji (patrz ICON_V).
  html = html.replace(/(<link rel="icon" href="[^"?]*\/favicon\.ico)"/, `$1?v=${ICON_V}"`);
  html = html.replace(/<meta name="viewport" content="[^"]*"\/>/, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>');
  html = html.replace('</head>', `${headFor(pageTitle, pageDescription, siteUrl + route)}${faqJsonLd(route)}</head>`);
  html = html.replace(
    /<body>/,
    '<body><noscript><p style="font-family:sans-serif;padding:24px;color:#f2f2f0">DrukStudio wymaga włączonej obsługi JavaScript w przeglądarce.</p></noscript>',
  );
  html = html.replace(/<head>/, `<head>${canonicalHostScript}`);
  // CSP na początku <head>, żeby obejmowała wszystkie kolejne elementy strony.
  html = html.replace(/<head>/, `<head>${csp(html)}`);
  fs.writeFileSync(file, html);
  count++;
}
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (f.name.endsWith('.html')) patch(p);
  }
})(dist);

fs.writeFileSync(
  path.join(dist, 'manifest.webmanifest'),
  JSON.stringify(
    {
      name: 'DrukStudio',
      short_name: 'DrukStudio',
      description,
      lang: 'pl',
      start_url: `${base}/`,
      scope: `${base}/`,
      display: 'standalone',
      background_color: '#0b0c0e',
      theme_color: '#0b0c0e',
      icons: [
        { src: `${base}/icon-192.png?v=${ICON_V}`, sizes: '192x192', type: 'image/png' },
        { src: `${base}/icon-512.png?v=${ICON_V}`, sizes: '512x512', type: 'image/png' },
        { src: `${base}/icon-512.png?v=${ICON_V}`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  ),
);
// Serwer pokazuje 404.html dla nieistniejących adresów (ErrorDocument w apps/hosting/ftp/www/.htaccess) –
// używamy polskiej strony „Nie ma takiej strony”.
const notFound = path.join(dist, '+not-found.html');
fs.copyFileSync(fs.existsSync(notFound) ? notFound : path.join(dist, 'index.html'), path.join(dist, '404.html'));
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}sitemap.xml\n`);
const pages = ['', 'poligraficzny', 'kalkulator', 'przelicznik', 'specyfikacja', 'drukarnie', ...GUIDES.map((g) => g.id), 'o-kalkulatorze', 'help', 'regulamin', 'polityka-prywatnosci', 'polityka-cookies', 'licencje'];
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${siteUrl}${p}</loc></url>`).join('\n')}\n</urlset>\n`,
);
execFileSync(process.execPath, [path.join(appDir, 'scripts/third-party-licenses.mjs'), path.join(dist, 'licencje.txt')], { stdio: 'inherit' });
// Lista plików tej wersji. Przy wgrywaniu nowej wersji na hosting starych plików z _expo się nie usuwa, żeby
// otwarte wcześniej karty (np. Safari na iPhonie) mogły nadal otwierać ekrany.
const own = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else own.push(path.relative(dist, full).split(path.sep).join('/'));
  }
};
walk(path.join(dist, '_expo'));
fs.writeFileSync(path.join(dist, 'build-files.txt'), own.sort().join('\n') + '\n');
console.log(`postbuild: ${count} plików HTML uzupełnionych, baza ${base || '/'}, konta: ${apiOrigin || 'wyłączone'}`);
