// Test kont w przeglądarce (część testu dymnego): okno z przełącznikiem „Zaloguj się | Zarejestruj się” (logowanie:
// e-mail i hasło; rejestracja: e-mail → nowe konto), przyciski na ekranie głównym i karta w menu, profil, synchronizacja między
// dwoma „urządzeniami”, zmiana i reset hasła, wylogowanie, usunięcie konta. Sprawdza też, że specyfikacja do druku,
// baza drukarni i historia są zamknięte dla osoby bez konta i otwierają się po zalogowaniu.
// Aplikacja łączy się z adresem z buildu (EXPO_PUBLIC_API_URL); test kieruje te żądania do serwera kont
// uruchomionego lokalnie z apps/api (baza w katalogu tymczasowym), więc prawdziwy serwer nie jest dotykany.
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const apiDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../api');
const node = (...args) => [process.execPath, ['--disable-warning=ExperimentalWarning', ...args]];

/**
 * Serwer kont w wersji na hosting (PHP, apps/hosting) – ten sam scenariusz co z serwerem z apps/api.
 * Wybór: zmienna ACCOUNTS_SERVER=php. Przy publikacji test idzie z serwerem z apps/api – tym, który działa na stronie.
 */
async function startLocalPhpApi(origin, appUrl) {
  const { startHostingApi } = await import('../../hosting/test/server.mjs');
  const { DatabaseSync } = await import('node:sqlite');
  const { createHash, randomBytes } = await import('node:crypto');
  // Bez wysyłki e-maili – jak serwer z apps/api w tym teście; link do hasła powstaje „ręcznie” (cli).
  const api = await startHostingApi({ origins: [origin], appUrl, mail: false });
  const db = (fn) => {
    const handle = new DatabaseSync(api.paths.users);
    handle.exec('PRAGMA busy_timeout = 5000');
    try {
      return fn(handle);
    } finally {
      handle.close();
    }
  };
  return {
    local: api.local,
    log: api.log,
    /** Odpowiedniki poleceń administratora: lista kont i jednorazowy link do ustawienia hasła. */
    cli: async (command, arg) => {
      if (command === 'users') {
        const users = db((h) => h.prepare('SELECT email, name, password_hash FROM users ORDER BY created_at').all());
        return users.length ? users.map((u) => `${u.email}\t${u.name || '—'}\t${u.password_hash}`).join('\n') : 'Brak kont.';
      }
      if (command === 'reset-link') {
        const token = randomBytes(32).toString('base64url');
        const now = Date.now();
        const added = db((h) => {
          const user = h.prepare('SELECT id FROM users WHERE email = ?').get(String(arg).trim().toLowerCase());
          if (user) h.prepare('INSERT INTO reset_tokens (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)').run(createHash('sha256').update(token).digest('hex'), user.id, now, now + 60 * 60_000);
          return Boolean(user);
        });
        return added ? `${appUrl}nowe-haslo#kod=${token}` : `Nie ma konta z adresem ${arg}.`;
      }
      throw new Error(`Nieznane polecenie: ${command}`);
    },
    stop: api.stop,
  };
}

/** Uruchamia lokalny serwer kont, który przyjmuje żądania ze strony testowej (`origin`). */
export async function startLocalApi(origin, appUrl) {
  if ((process.env.ACCOUNTS_SERVER ?? '').trim() === 'php') return startLocalPhpApi(origin, appUrl);
  return startNodeApi(origin, appUrl);
}

/** Serwer kont z apps/api na wolnym porcie; `extraEnv` – dodatkowe ustawienia (np. skrzynka do wysyłki e-maili). */
export async function startNodeApi(origin, appUrl, extraEnv = {}) {
  const port = await new Promise((resolve) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => {
      const p = s.address().port;
      s.close(() => resolve(p));
    });
  });
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'drukstudio-api-'));
  const env = { ...process.env, PORT: String(port), HOST: '127.0.0.1', DATA_DIR: dataDir, ALLOWED_ORIGINS: origin, APP_URL: appUrl, SMTP_HOST: '', GEOIP: 'off', ...extraEnv };
  const [cmd, args] = node(path.join(apiDir, 'src/server.ts'));
  const proc = spawn(cmd, args, { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  proc.stdout.on('data', (d) => (log += d));
  proc.stderr.on('data', (d) => (log += d));
  const local = `http://127.0.0.1:${port}`;
  let up = false;
  for (let i = 0; i < 100 && !up; i++) {
    try {
      up = (await fetch(`${local}/v1/health`)).ok;
    } catch {
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  if (!up) {
    proc.kill();
    throw new Error(`Lokalny serwer kont nie wystartował:\n${log}`);
  }
  return {
    local,
    log: () => log,
    /** Polecenie administratora (apps/api/src/cli.ts) na tej samej bazie. */
    cli: (...cliArgs) =>
      new Promise((resolve) => {
        const [c, a] = node(path.join(apiDir, 'src/cli.ts'), ...cliArgs);
        const p = spawn(c, a, { env });
        let out = '';
        p.stdout.on('data', (d) => (out += d));
        p.stderr.on('data', (d) => (out += d));
        p.on('close', () => resolve(out));
      }),
    stop: () => {
      proc.kill();
      fs.rmSync(dataDir, { recursive: true, force: true });
    },
  };
}

export async function testAccounts({ browser, url, origin, apiUrl, check, errors, testPrinters, testSpec, dist }) {
  const api = await startLocalApi(origin, url);
  const contexts = [];
  /** Nowe „urządzenie”: osobna pamięć przeglądarki, żądania do serwera kont kierowane lokalnie. */
  const device = async (viewport) => {
    const context = await browser.newContext({ viewport });
    contexts.push(context);
    await context.route(`${apiUrl}/**`, async (route) => {
      const req = route.request();
      try {
        const headers = Object.fromEntries(Object.entries(req.headers()).filter(([k]) => !['host', 'content-length', 'connection'].includes(k)));
        const res = await fetch(api.local + req.url().slice(apiUrl.length), { method: req.method(), headers, body: req.postDataBuffer() ?? undefined });
        const out = Object.fromEntries(res.headers);
        delete out['content-length'];
        await route.fulfill({ status: res.status, headers: out, body: Buffer.from(await res.arrayBuffer()) });
      } catch {
        await route.abort('connectionrefused');
      }
    });
    return openPage(context);
  };
  /** Nowa karta na tym samym urządzeniu (ta sama pamięć przeglądarki). */
  const openPage = async (context) => {
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    // Odmowa serwera (np. złe hasło – 401) to oczekiwany wynik testu, a przeglądarka zgłasza ją w konsoli.
    page.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
    page.on('dialog', (d) => void d.accept());
    return page;
  };
  const body = (page) => page.innerText('body');
  const store = (page) =>
    page.evaluate(() => {
      const app = JSON.parse(localStorage.getItem('printcalc-v3') ?? 'null')?.state ?? {};
      const auth = JSON.parse(localStorage.getItem('printcalc-auth') ?? 'null')?.state ?? {};
      return {
        history: (app.history ?? []).map((h) => h.id),
        formats: (app.formats ?? []).map((f) => f.id),
        sheets: (app.sheets ?? []).map((s) => s.id),
        settings: app.settings ?? {},
        signedIn: !!auth.token,
        token: auth.token ?? null,
        dirty: !!auth.dirty,
      };
    });
  /** Czeka, aż aplikacja skończy synchronizację (brak zmian do wysłania i brak komunikatu „Synchronizuję…”). */
  const synced = async (page) => {
    for (let i = 0; i < 60; i++) {
      await page.waitForTimeout(250);
      const s = await store(page);
      if (!s.signedIn || (!s.dirty && !/Synchronizuję…|Łączę dane/.test(await body(page)))) return;
    }
  };
  const field = (page, name) => page.getByRole('textbox', { name, exact: true }).last();
  /** Okno logowania i rejestracji nad stroną. */
  const dialog = (page) => page.getByRole('dialog', { name: 'Logowanie i rejestracja' });
  /** Formularz logowania: okno nad stroną, a gdy go nie ma – strona /logowanie (ten sam formularz w karcie). */
  const form = async (page) => ((await dialog(page).count()) ? dialog(page) : page);
  /** Zakładka „Zaloguj się” albo „Zarejestruj się” w oknie (przełącznik nad formularzem). */
  const tab = async (page, name) => {
    const f = await form(page);
    const change = f.getByRole('button', { name: 'Zmień adres e-mail' });
    if (await change.count()) {
      await change.last().click();
      await page.waitForTimeout(200);
    }
    const radio = f.getByRole('radio', { name, exact: true }).last();
    if ((await radio.getAttribute('aria-checked')) !== 'true') {
      await radio.click();
      await page.waitForTimeout(200);
    }
    return f;
  };
  /**
   * Rejestracja, pierwszy krok: e-mail i „Kontynuuj”. Zwraca, co pokazało okno: „Utwórz konto”, „Sprawdź skrzynkę”
   * albo „Zaloguj się” (konto z tym adresem już istnieje – okno przełączyło się na logowanie).
   */
  const enterEmail = async (page, email) => {
    const f = await tab(page, 'Zarejestruj się');
    await f.getByRole('textbox', { name: 'E-mail', exact: true }).last().fill(email);
    await f.getByRole('button', { name: 'Kontynuuj', exact: true }).last().click();
    for (let i = 0; i < 40; i++) {
      const next = f.getByRole('heading', { name: /^(Utwórz konto|Sprawdź skrzynkę)$/ }).last();
      if (await next.count()) return (await next.innerText()).trim();
      if (/Konto z tym adresem już istnieje/.test(await (f === page ? page.innerText('body') : f.innerText()))) return 'Zaloguj się';
      await page.waitForTimeout(250);
    }
    return '';
  };
  /** Logowanie: zakładka „Zaloguj się”, e-mail i hasło w jednym kroku. */
  const signIn = async (page, email, password) => {
    const f = await tab(page, 'Zaloguj się');
    await f.getByRole('textbox', { name: 'E-mail', exact: true }).last().fill(email);
    await f.getByRole('textbox', { name: 'Hasło', exact: true }).last().fill(password);
    await f.getByRole('button', { name: 'Zaloguj się', exact: true }).last().click();
    await page.waitForTimeout(900);
  };

  const EMAIL = 'anna.nowak@example.com';
  const PASS1 = 'pierwsze-dobre-haslo';
  const PASS2 = 'drugie-lepsze-haslo';
  const PASS3 = 'trzecie-z-linku-haslo';

  try {
    /* ——— Gość (bez konta): specyfikacja, baza drukarni i historia są dla zalogowanych ——— */
    check(!/href="tel:/.test(fs.readFileSync(path.join(dist, 'drukarnie.html'), 'utf8')), 'baza drukarni: gotowy plik strony nie zawiera listy drukarni');
    const g = await device({ width: 390, height: 844 });
    await g.goto(url, { waitUntil: 'networkidle' });
    await g.getByRole('button', { name: 'Tryb ciemny: włączony' }).click();
    await g.waitForTimeout(300);
    await g.getByRole('button', { name: 'Tryb ciemny: wyłączony' }).click();
    await g.waitForTimeout(300);
    // Historia zapisana na tym urządzeniu, zanim pojawiły się konta, i włączony automatyczny zapis.
    await g.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem('printcalc-v3'));
      const s = raw.state;
      const entry = (id, createdAt) => ({ id, createdAt, name: 'Ulotka gościa', starred: false, inputs: { ...s.inputs }, summary: { sheets: 63, ups: 16, sheetName: 'B1', weightKg: 5.7, formatName: 'A5', cost: null } });
      s.history = [entry('h-guest-2', Date.now() - 60_000), entry('h-guest-1', Date.now() - 3_600_000)];
      s.settings = { ...s.settings, autoSave: true };
      localStorage.setItem('printcalc-v3', JSON.stringify(raw));
    });
    await g.reload({ waitUntil: 'networkidle' });
    await g.waitForTimeout(400);
    const specLink = g.getByRole('link', { name: /^Specyfikacja do druku: po zalogowaniu/ });
    check((await specLink.count()) === 1, 'gość: na ekranie głównym specyfikacja do druku jest oznaczona „po zalogowaniu”');
    await specLink.click();
    await g.waitForTimeout(700);
    const gateSpec = await body(g);
    check(
      g.url().endsWith('/specyfikacja') && /Specyfikacja do druku jest dla zalogowanych/.test(gateSpec) && !/Kopiuj link|Wyślij e-mailem|FOGRA|z tego linku/.test(gateSpec) && (await g.getByRole('radio').count()) === 0,
      'gość: zamiast specyfikacji jest karta z zachętą do zalogowania',
    );
    await g.goto(`${url}specyfikacja?c=posters&w=500&h=700&b=5&s=10&m=large&p=uncoated`, { waitUntil: 'networkidle' });
    await g.waitForTimeout(500);
    check(/Specyfikacja do druku jest dla zalogowanych/.test(await body(g)) && /Po zalogowaniu zobaczysz specyfikację z tego linku\./.test(await body(g)) && !/510 × 710 mm/.test(await body(g)), 'gość: link do specyfikacji też prowadzi do zachęty (parametry czekają w adresie)');
    await g.goto(url, { waitUntil: 'networkidle' });
    await g.waitForTimeout(400);
    const printersLink = g.getByRole('link', { name: /^Baza drukarni: po zalogowaniu/ });
    check((await printersLink.count()) === 1, 'gość: na ekranie głównym baza drukarni jest oznaczona „po zalogowaniu”');
    await printersLink.click();
    await g.waitForTimeout(700);
    const gate = await body(g);
    check(
      g.url().endsWith('/drukarnie') && /Baza drukarni jest dla zalogowanych/.test(gate) && !/drukar\S+ w bazie/.test(gate) && (await g.locator('a[href^="tel:"]').count()) === 0 && (await g.getByLabel('Szukaj drukarni lub miasta').count()) === 0,
      'gość: zamiast bazy drukarni jest karta z zachętą do zalogowania (bez żadnego wpisu)',
    );
    await g.getByRole('button', { name: 'Zaloguj się lub załóż konto' }).click();
    await g.waitForTimeout(500);
    check((await dialog(g).count()) === 1 && g.url().endsWith('/drukarnie') && /Miej wszystko w jednym miejscu/.test(await dialog(g).innerText()), 'gość: przycisk na karcie otwiera okno logowania nad tą samą stroną');
    await g.keyboard.press('Escape');
    await g.waitForTimeout(300);
    await g.goto(`${url}history`, { waitUntil: 'networkidle' });
    await g.waitForTimeout(500);
    const gateHistory = await body(g);
    check(
      /Historia jest dla zalogowanych/.test(gateHistory) && /Na tym urządzeniu: 2 zapisane obliczenia – zobaczysz je po zalogowaniu\./.test(gateHistory) && !/Ulotka gościa|ostatnie 30 dni/i.test(gateHistory),
      'gość: historia jest ukryta; karta mówi, ile obliczeń czeka na urządzeniu',
    );
    await g.goto(url, { waitUntil: 'networkidle' });
    await g.getByRole('button', { name: 'Otwórz menu' }).click();
    await g.waitForTimeout(400);
    const guestDrawer = g.getByRole('dialog', { name: 'Menu' });
    const guestDrawerText = await guestDrawer.innerText();
    check(
      (await guestDrawer.getByRole('link', { name: 'Specyfikacja do druku – po zalogowaniu' }).count()) === 1 && (await guestDrawer.getByRole('link', { name: 'Baza drukarni – po zalogowaniu' }).count()) === 1 && (await guestDrawer.getByRole('link', { name: 'Historia – po zalogowaniu' }).count()) === 1 && /Zobaczysz je po zalogowaniu\./.test(guestDrawerText) && /Miej wszystko w jednym miejscu/.test(guestDrawerText) && !/Ulotka gościa/.test(guestDrawerText),
      'gość: w menu kłódki przy specyfikacji, bazie drukarni i historii, bez ostatnich obliczeń',
    );
    check((await guestDrawer.getByRole('button', { name: 'Profil', exact: true }).count()) === 1 && (await guestDrawer.getByRole('button', { name: 'Ustawienia', exact: true }).count()) === 0, 'gość: na dole menu jest przycisk profilu zamiast zębatki ustawień');
    await guestDrawer.getByRole('button', { name: 'Profil', exact: true }).click();
    await g.waitForTimeout(700);
    const tabs = g.getByRole('radio');
    check(g.url().endsWith('/profil') && (await tabs.allInnerTexts()).join('|') === 'Profil|Historia|Ustawienia|Aktywność' && /Miej wszystko w jednym miejscu/.test(await body(g)) && (await g.getByRole('button', { name: 'Zaloguj się lub załóż konto' }).count()) === 1, 'gość: profil ma zakładki Profil, Historia, Ustawienia, Aktywność i zachętę do zalogowania');
    await g.getByRole('radio', { name: 'Historia', exact: true }).click();
    await g.waitForTimeout(400);
    check(/tab=historia$/.test(g.url()) && /Historia jest dla zalogowanych/.test(await body(g)) && /Na tym urządzeniu: 2 zapisane obliczenia/.test(await body(g)), 'gość › profil › Historia: zachęta do zalogowania (zakładka w adresie strony)');
    await g.getByRole('radio', { name: 'Aktywność', exact: true }).click();
    await g.waitForTimeout(400);
    check(/Aktywność jest dla zalogowanych/.test(await body(g)) && !/Podsumowanie|Konto od/.test(await body(g)), 'gość › profil › Aktywność: zachęta do zalogowania');
    await g.getByRole('radio', { name: 'Ustawienia', exact: true }).click();
    await g.waitForTimeout(400);
    const profileSettings = await body(g);
    check(['Biblioteka', 'Dane firmy na wydrukach', 'Spady', 'Motyw', 'Regulamin', 'Usuń dane z tego urządzenia'].every((x) => profileSettings.includes(x)), 'gość › profil › Ustawienia: ustawienia działają bez konta');
    await g.getByRole('button', { name: /^Motyw/ }).click();
    await g.waitForTimeout(500);
    check(g.url().endsWith('/settings/theme') && /Czarny/.test(await body(g)), 'profil › Ustawienia › Motyw otwiera podstronę ustawień');
    await g.goBack();
    await g.waitForTimeout(500);
    check(/\/profil\?tab=ustawienia$/.test(g.url()) && (await g.getByRole('radio', { name: 'Ustawienia', exact: true }).getAttribute('aria-checked')) === 'true', '„wstecz” wraca do zakładki Ustawienia w profilu');
    await g.goto(`${url}settings`, { waitUntil: 'networkidle' });
    await g.waitForTimeout(400);
    const guestSettings = await body(g);
    check(/Historia jest dla zalogowanych/.test(guestSettings) && !/Zapisuj automatycznie|Eksport historii/.test(guestSettings) && /Usuń dane z tego urządzenia/.test(guestSettings), 'gość: w ustawieniach zamiast opcji historii jest zachęta do zalogowania');
    await g.goto(`${url}poligraficzny`, { waitUntil: 'networkidle' });
    await g.getByRole('button', { name: 'Oblicz' }).click();
    await g.waitForTimeout(600);
    check(g.url().endsWith('/wynik') && /Potrzebujesz/.test(await body(g)) && (await store(g)).history.join() === 'h-guest-2,h-guest-1', 'gość: kalkulator liczy bez konta, a automatyczny zapis niczego nie dopisuje do historii');
    await g.getByRole('button', { name: 'Zapisz w historii' }).click();
    await g.waitForTimeout(500);
    check((await dialog(g).count()) === 1 && g.url().endsWith('/wynik') && (await store(g)).history.length === 2, 'gość: „Zapisz w historii” otwiera okno logowania i niczego nie zapisuje');
    await g.keyboard.press('Escape');
    await g.waitForTimeout(300);
    await g.getByRole('button', { name: 'Karta zlecenia' }).click();
    await g.waitForTimeout(500);
    await g.getByRole('button', { name: 'Zapisz w historii' }).click();
    await g.waitForTimeout(500);
    check(g.url().endsWith('/card') && (await dialog(g).count()) === 1 && (await store(g)).history.length === 2, 'gość: gwiazdka na karcie zlecenia też prowadzi do logowania');
    await g.keyboard.press('Escape');
    await g.waitForTimeout(300);

    /* ——— Urządzenie A (telefon): dane lokalne sprzed konta ——— */
    const a = await device({ width: 390, height: 844 });
    await a.goto(url, { waitUntil: 'networkidle' });
    await a.getByRole('button', { name: 'Tryb ciemny: włączony' }).click();
    await a.waitForTimeout(300);
    await a.getByRole('button', { name: 'Tryb ciemny: wyłączony' }).click();
    await a.waitForTimeout(300);
    await a.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem('printcalc-v3'));
      const s = raw.state;
      const entry = (id, createdAt, starred) => ({ id, createdAt, name: '', starred, inputs: { ...s.inputs }, summary: { sheets: 63, ups: 16, sheetName: 'B1', weightKg: 5.7, formatName: 'A5', cost: null } });
      s.history = [entry('h-test-2', Date.now() - 60_000, false), entry('h-test-1', Date.now() - 3_600_000, true)];
      s.formats = [{ id: 'f-test-1', name: 'Zaproszenie testowe', width: 130, height: 130, bleed: 2 }];
      s.sheets = [{ id: 's-test-1', name: 'Arkusz testowy', width: 480, height: 330, marginTop: 8, marginSides: 4, group: 'digital' }];
      s.settings = { ...s.settings, companyName: 'Drukarnia A', bleed: 5 };
      localStorage.setItem('printcalc-v3', JSON.stringify(raw));
    });
    await a.reload({ waitUntil: 'networkidle' });
    check((await a.getByRole('button', { name: 'Zaloguj się', exact: true }).count()) === 1 && (await a.getByRole('button', { name: 'Zarejestruj się', exact: true }).count()) === 0, 'telefon: u góry ekranu głównego jeden przycisk „Zaloguj się”');
    await a.getByRole('button', { name: 'Zaloguj się', exact: true }).click();
    await a.waitForTimeout(500);
    const da = dialog(a);
    check((await da.getByRole('heading', { name: 'Konto DrukStudio' }).count()) === 1 && a.url() === url, 'okno logowania otwiera się nad ekranem głównym (bez zmiany strony)');
    check(
      (await da.getByRole('radio', { name: 'Zaloguj się', exact: true }).getAttribute('aria-checked')) === 'true' && (await da.getByRole('radio', { name: 'Zarejestruj się', exact: true }).count()) === 1,
      'okno logowania: przełącznik „Zaloguj się | Zarejestruj się”, otwarte na logowaniu',
    );
    check((await da.getByRole('textbox', { name: 'E-mail', exact: true }).count()) === 1 && (await da.getByRole('textbox', { name: 'Hasło', exact: true }).count()) === 1, 'logowanie: e-mail i hasło w jednym kroku');
    await da.getByRole('button', { name: 'Zaloguj się', exact: true }).click();
    await a.waitForTimeout(300);
    check(/Podaj poprawny adres e-mail/.test(await da.innerText()), 'okno logowania: wymaga poprawnego e-maila');
    await da.getByRole('radio', { name: 'Zarejestruj się', exact: true }).click();
    await a.waitForTimeout(300);
    check((await da.getByRole('textbox', { name: 'Hasło', exact: true }).count()) === 0 && (await da.getByRole('button', { name: 'Kontynuuj', exact: true }).count()) === 1, 'rejestracja: najpierw sam e-mail (bez hasła)');

    /* ——— Rejestracja: nieznany adres → formularz nowego konta ——— */
    check((await enterEmail(a, EMAIL)) === 'Utwórz konto' && /Nie ma jeszcze konta z tym adresem/.test(await da.innerText()), 'nieznany adres → okno proponuje utworzenie konta');
    await da.getByRole('button', { name: 'Zmień adres e-mail' }).click();
    await a.waitForTimeout(300);
    check(
      (await da.getByRole('radio', { name: 'Zarejestruj się', exact: true }).getAttribute('aria-checked')) === 'true' && (await da.getByRole('textbox', { name: 'E-mail', exact: true }).inputValue()) === EMAIL,
      '„Zmień” wraca do pierwszego kroku rejestracji z wpisanym adresem',
    );
    await enterEmail(a, EMAIL);
    const submit = async () => {
      await da.getByRole('button', { name: 'Utwórz konto', exact: true }).click();
      await a.waitForTimeout(300);
    };
    await submit();
    check(/Wpisz hasło\./.test(await da.innerText()) && /Dowolne hasło/.test(await da.innerText()), 'rejestracja: hasło nie może być puste; dowolne hasło bez wymagań co do siły');
    await da.getByRole('textbox', { name: 'Hasło', exact: true }).fill(PASS1);
    await submit();
    check(/akceptujesz regulamin i znasz politykę prywatności/.test(await da.innerText()), 'rejestracja: wymaga akceptacji regulaminu i potwierdzenia znajomości polityki prywatności');
    await da.getByRole('textbox', { name: 'Imię lub nazwa firmy', exact: true }).fill('Anna Nowak');
    await da.getByRole('checkbox', { name: /Akceptuję regulamin/ }).click();
    await submit();
    await a.waitForURL(/\/profil$/, { timeout: 10_000 }).catch(() => undefined);
    await synced(a);
    // Ekran profilu doczytuje się osobno, a okno zamyka się z animacją – czekamy, aż jedno i drugie się skończy.
    await dialog(a).waitFor({ state: 'detached', timeout: 10_000 }).catch(() => undefined);
    await a.getByText('Wszystko zapisane na koncie').first().waitFor({ timeout: 10_000 }).catch(() => undefined);
    const profileA = await body(a);
    check(a.url().endsWith('/profil') && (await dialog(a).count()) === 0 && profileA.includes(EMAIL) && /Anna Nowak/.test(profileA) && /Konto od/.test(profileA), 'rejestracja: konto utworzone, okno się zamyka i otwiera się profil');
    check(/Wszystko zapisane na koncie/.test(profileA) && /2\s+obliczenia/.test(profileA) && /1\s+własny format/.test(profileA) && /1\s+własny arkusz/.test(profileA), 'profil: stan synchronizacji i liczba zapisanych danych');
    const tokenA = (await store(a)).token;
    const remote1 = await (await fetch(`${api.local}/v1/sync`, { headers: { Authorization: `Bearer ${tokenA}` } })).json();
    const alive = (list) => list.filter((e) => !e.del).map((e) => e.id).sort();
    check(
      remote1.rev >= 1 && alive(remote1.data.history).join() === 'h-test-1,h-test-2' && alive(remote1.data.formats).join() === 'f-test-1' && alive(remote1.data.sheets).join() === 's-test-1' && remote1.data.settings.companyName?.v === 'Drukarnia A' && remote1.data.settings.bleed?.v === 5,
      'synchronizacja: dane z urządzenia trafiły na konto (historia, format, arkusz, ustawienia)',
    );
    check(/^ds_/.test(tokenA) && !(await api.cli('users')).includes(PASS1), 'konto: hasło nie jest zapisane jawnie (lista kont na serwerze)');

    /* ——— Urządzenie B (komputer): logowanie pobiera dane ——— */
    const b = await device({ width: 1440, height: 900 });
    await b.goto(url, { waitUntil: 'networkidle' });
    await b.waitForTimeout(400);
    const banner = b.getByRole('banner');
    check((await banner.getByRole('button', { name: 'Zaloguj się', exact: true }).count()) === 1 && (await banner.getByRole('button', { name: 'Zarejestruj się', exact: true }).count()) === 1, 'komputer: u góry ekranu głównego „Zaloguj się” i „Zarejestruj się”');
    const sideNav = b.getByRole('navigation', { name: 'Menu' });
    check(/Miej wszystko w jednym miejscu/.test(await sideNav.innerText()) && (await sideNav.getByRole('button', { name: 'Zaloguj się', exact: true }).count()) === 1, 'komputer: w menu bocznym karta z zachętą do zalogowania');
    check((await sideNav.getByRole('link', { name: /– po zalogowaniu$/ }).count()) === 3, 'komputer: przed zalogowaniem kłódki przy specyfikacji, bazie drukarni i historii');
    await banner.getByRole('button', { name: 'Zarejestruj się', exact: true }).click();
    await b.waitForTimeout(400);
    check(
      (await dialog(b).count()) === 1 && (await dialog(b).getByRole('radio', { name: 'Zarejestruj się', exact: true }).getAttribute('aria-checked')) === 'true' && (await b.evaluate(() => document.activeElement?.getAttribute('aria-label'))) === 'E-mail',
      '„Zarejestruj się” otwiera okno na zakładce rejestracji, kursor jest w polu e-mail',
    );
    await b.keyboard.press('Escape');
    await b.waitForTimeout(300);
    check((await dialog(b).count()) === 0, 'okno logowania: Escape zamyka (także z pola tekstowego)');
    await sideNav.getByRole('button', { name: 'Zaloguj się', exact: true }).click();
    await b.waitForTimeout(400);
    check((await enterEmail(b, EMAIL)) === 'Zaloguj się' && (await dialog(b).getByRole('radio', { name: 'Zaloguj się', exact: true }).getAttribute('aria-checked')) === 'true' && (await dialog(b).getByRole('textbox', { name: 'E-mail', exact: true }).inputValue()) === EMAIL, 'rejestracja na istniejący adres → okno przełącza się na logowanie z wpisanym adresem');
    await signIn(b, EMAIL, 'zle-haslo-zle');
    check(/Nieprawidłowy e-mail lub hasło/.test(await dialog(b).innerText()), 'logowanie: złe hasło → błąd');
    await signIn(b, EMAIL.toUpperCase(), PASS1);
    await synced(b);
    const sb = await store(b);
    check(b.url() === url && (await dialog(b).count()) === 0, 'po zalogowaniu okno się zamyka, a strona zostaje ta sama');
    check(sb.signedIn && sb.history.join() === 'h-test-2,h-test-1' && sb.formats.join() === 'f-test-1' && sb.sheets.join() === 's-test-1', 'drugie urządzenie: po zalogowaniu są historia, format i arkusz z konta');
    check(sb.settings.companyName === 'Drukarnia A' && sb.settings.bleed === 5, 'drugie urządzenie: ustawienia z konta');
    check((await banner.getByRole('button', { name: /^Konto: Anna Nowak/ }).count()) === 1 && (await banner.getByRole('button', { name: 'Zaloguj się', exact: true }).count()) === 0, 'komputer: zamiast przycisków logowania jest awatar konta');
    check((await sideNav.getByRole('button', { name: 'Profil: Anna Nowak', exact: true }).count()) === 1 && !/Miej wszystko w jednym miejscu/.test(await sideNav.innerText()), 'komputer: menu boczne pokazuje przycisk profilu z awatarem zamiast zachęty');
    check((await sideNav.getByRole('link', { name: /– po zalogowaniu$/ }).count()) === 0 && (await sideNav.getByRole('link', { name: 'Specyfikacja do druku', exact: true }).count()) === 1 && (await sideNav.getByRole('link', { name: 'Baza drukarni', exact: true }).count()) === 1 && (await sideNav.getByRole('link', { name: 'Historia', exact: true }).count()) === 1, 'komputer: po zalogowaniu kłódki znikają');

    // Zmiany na B: usunięcie własnego formatu i zmiana motywu.
    await b.goto(`${url}library`, { waitUntil: 'networkidle' });
    await b.waitForTimeout(400);
    await b.getByRole('button', { name: 'Usuń Zaproszenie testowe' }).click();
    await b.waitForTimeout(300);
    await b.goto(url, { waitUntil: 'networkidle' });
    await b.getByRole('button', { name: 'Tryb ciemny: włączony' }).click();
    await b.waitForTimeout(2600);
    await synced(b);
    check((await store(b)).formats.length === 0 && !(await store(b)).dirty, 'drugie urządzenie: zmiany wysłane na konto same, po chwili');

    // A pobiera zmiany: format znika, motyw się zmienia, a dane firmy zostają (ustawienia łączone pozycja po pozycji).
    await a.getByRole('button', { name: /Synchronizuj teraz/ }).click();
    await synced(a);
    const sa = await store(a);
    check(sa.formats.length === 0 && sa.history.length === 2 && sa.sheets.length === 1, 'pierwsze urządzenie: usunięty format znika, reszta zostaje');
    check(sa.settings.theme === 'light' && sa.settings.companyName === 'Drukarnia A', 'pierwsze urządzenie: zmiana motywu z drugiego urządzenia, dane firmy bez zmian');
    check(/0\s+własnych formatów/.test(await body(a)), 'profil: liczniki po synchronizacji');

    /* ——— Profil: nazwa i hasło ——— */
    await a.getByRole('button', { name: /^Nazwa/ }).click();
    await field(a, 'Imię lub nazwa firmy').fill('Drukarnia Nowak');
    await a.getByRole('button', { name: 'Zapisz', exact: true }).click();
    await a.waitForTimeout(700);
    check(/Zapisano\./.test(await body(a)) && (await a.getByRole('heading', { name: 'Drukarnia Nowak' }).count()) === 1, 'profil: zmiana nazwy');
    await a.getByRole('button', { name: /^Hasło/ }).click();
    await field(a, 'Obecne hasło').fill('nie-to-haslo');
    await field(a, 'Nowe hasło').fill(PASS2);
    await a.getByRole('button', { name: 'Zmień hasło' }).click();
    await a.waitForTimeout(700);
    check(/Nieprawidłowe obecne hasło/.test(await body(a)), 'profil: zmiana hasła wymaga obecnego hasła');
    await field(a, 'Obecne hasło').fill(PASS1);
    await a.getByRole('button', { name: 'Zmień hasło' }).click();
    await a.waitForTimeout(900);
    check(/Hasło zmienione/.test(await body(a)) && (await store(a)).signedIn, 'profil: hasło zmienione, to urządzenie zostaje zalogowane');

    // B zostało wylogowane (sesja unieważniona), ale dane ma nadal.
    await b.goto(`${url}profil`, { waitUntil: 'networkidle' });
    await b.waitForTimeout(1500);
    const expired = await store(b);
    check(b.url().endsWith('/logowanie') && /Sesja wygasła/.test(await body(b)) && !expired.signedIn && expired.history.length === 2, 'po zmianie hasła inne urządzenia są wylogowane; dane zostają na urządzeniu');
    await signIn(b, EMAIL, PASS1);
    check(/Nieprawidłowy e-mail lub hasło/.test(await body(b)), 'logowanie: stare hasło już nie działa');
    await signIn(b, EMAIL, PASS2);
    await synced(b);
    check(b.url().endsWith('/profil') && /Drukarnia Nowak/.test(await body(b)), 'logowanie nowym hasłem; profil pokazuje nową nazwę');

    /* ——— Nie pamiętam hasła ——— */
    const c = await device({ width: 390, height: 844 });
    await c.goto(url, { waitUntil: 'networkidle' });
    await c.getByRole('button', { name: 'Otwórz menu' }).click();
    await c.waitForTimeout(400);
    const drawer = c.getByRole('dialog', { name: 'Menu' });
    check(/Miej wszystko w jednym miejscu/.test(await drawer.innerText()), 'telefon: w menu karta ze sloganem i zachętą do zalogowania');
    await drawer.getByRole('button', { name: 'Zaloguj się', exact: true }).click();
    await c.waitForTimeout(500);
    check((await dialog(c).count()) === 1 && (await drawer.count()) === 0, 'telefon: przycisk w menu zamyka menu i otwiera okno logowania');
    await enterEmail(c, EMAIL);
    await dialog(c).getByRole('link', { name: 'Nie pamiętasz hasła?' }).click();
    await c.waitForTimeout(700);
    check(c.url().endsWith('/reset-hasla') && (await dialog(c).count()) === 0, 'okno logowania: „Nie pamiętasz hasła?” prowadzi do strony z prośbą o link');
    check(/Wysyłanie e-maili nie jest jeszcze włączone/.test(await body(c)), 'reset hasła: bez wysyłki e-maili strona mówi, jak uzyskać pomoc');
    await c.goto(`${url}nowe-haslo`, { waitUntil: 'networkidle' });
    await c.waitForTimeout(400);
    check(/Ten link jest niepełny/.test(await body(c)), 'nowe hasło: adres bez kodu → informacja i prośba o nowy link');
    const link = /https?:\/\/\S+nowe-haslo#kod=[\w-]+/.exec(await api.cli('reset-link', EMAIL))?.[0] ?? '';
    check(link.startsWith(`${url}nowe-haslo#kod=`), 'reset hasła: polecenie administratora daje link do aplikacji');
    // Ta sama strona z innym fragmentem (#…) nie wczytuje się ponownie – otwieramy link jak z e-maila, w nowej karcie.
    const mail = await openPage(c.context());
    await mail.goto(link, { waitUntil: 'networkidle' });
    await mail.waitForTimeout(900);
    check(!mail.url().includes('kod=') && /Ustaw nowe hasło/.test(await body(mail)), 'nowe hasło: kod znika z adresu strony');
    await field(mail, 'Nowe hasło').fill(PASS3);
    await mail.getByRole('button', { name: 'Zapisz hasło' }).click();
    await mail.waitForTimeout(900);
    check(/Hasło zostało zmienione/.test(await body(mail)), 'nowe hasło: zapisane');
    if (/Jesteś już zalogowany/.test(await body(mail))) {
      // Serwer z apps/api od razu loguje po ustawieniu hasła – właściciel skrzynki odzyskuje konto bez okna logowania.
      await mail.getByRole('button', { name: 'Przejdź do profilu', exact: true }).click();
      await mail.waitForTimeout(600);
    } else {
      await mail.getByRole('button', { name: 'Zaloguj się', exact: true }).click();
      await mail.waitForTimeout(600);
      await signIn(mail, EMAIL, PASS3);
    }
    await synced(mail);
    check(mail.url().endsWith('/profil') && (await store(mail)).history.length === 2, 'logowanie hasłem z linku; dane z konta są na nowym urządzeniu');

    /* ——— Zalogowany: profil z zakładkami ——— */
    check((await mail.getByRole('radio').allInnerTexts()).join('|') === 'Profil|Historia|Ustawienia|Aktywność' && (await mail.getByRole('radio', { name: 'Profil', exact: true }).getAttribute('aria-checked')) === 'true', 'profil: zakładki Profil, Historia, Ustawienia, Aktywność');
    await mail.getByRole('radio', { name: 'Historia', exact: true }).click();
    await mail.waitForTimeout(400);
    check((await mail.getByRole('button', { name: /^Zapis(z|ano) w historii: / }).count()) === 2 && (await mail.getByRole('button', { name: 'Powtórz' }).count()) === 2, 'profil › Historia: obliczenia z konta');
    await mail.getByRole('radio', { name: 'Aktywność', exact: true }).click();
    await mail.waitForTimeout(400);
    const activity = await body(mail);
    check(/Podsumowanie/.test(activity) && /2\s+obliczenia w historii/.test(activity) && /z ostatnich 30 dni/.test(activity) && /Konto od/.test(activity) && /Synchronizacja/.test(activity) && /Ostatnie obliczenia/i.test(activity) && (await mail.getByRole('button', { name: /^Obliczenie A5/ }).count()) === 2, 'profil › Aktywność: podsumowanie, konto i ostatnie obliczenia');
    await mail.getByRole('button', { name: /^Obliczenie A5/ }).first().click();
    await mail.waitForTimeout(600);
    check(mail.url().endsWith('/card') && /Razem do zakupu/.test(await body(mail)), 'profil › Aktywność: obliczenie otwiera kartę zlecenia');
    await mail.goto(`${url}profil?tab=ustawienia`, { waitUntil: 'networkidle' });
    await mail.waitForTimeout(500);
    check((await mail.getByRole('radio', { name: 'Ustawienia', exact: true }).getAttribute('aria-checked')) === 'true' && /Zapisuj automatycznie/.test(await body(mail)) && !/dane zapisują się na koncie/.test(await body(mail)), 'profil › Ustawienia (link bezpośredni): opcje historii, bez osobnej pozycji konta');
    await mail.goto(url, { waitUntil: 'networkidle' });
    await mail.getByRole('button', { name: 'Otwórz menu' }).click();
    await mail.waitForTimeout(400);
    check((await mail.getByRole('dialog', { name: 'Menu' }).getByRole('button', { name: 'Profil: Drukarnia Nowak', exact: true }).innerText()).trim() === 'DN', 'zalogowany: przycisk profilu w menu pokazuje awatar (inicjały)');
    await mail.keyboard.press('Escape');
    await mail.waitForTimeout(300);

    /* ——— Zalogowany: specyfikacja, baza drukarni i historia są otwarte ——— */
    await testSpec(mail);
    await testPrinters(mail);
    await mail.goto(`${url}history`, { waitUntil: 'networkidle' });
    await mail.waitForTimeout(500);
    check(!/Historia jest dla zalogowanych/.test(await body(mail)) && /ostatnie 30 dni/i.test(await body(mail)) && (await mail.getByRole('button', { name: /^Zapis(z|ano) w historii: / }).count()) === 2, 'zalogowany: historia pokazuje obliczenia z konta');
    await mail.goto(`${url}profil`, { waitUntil: 'networkidle' });
    await mail.waitForTimeout(400);

    /* ——— Wylogowanie i „usuń dane z urządzenia” ——— */
    await mail.getByRole('button', { name: /^Wyloguj\b(?! na)/ }).click();
    await mail.waitForTimeout(900);
    const out = await store(mail);
    check(mail.url().endsWith('/logowanie') && !out.signedIn && out.history.length === 2, 'wylogowanie: dane zostają na urządzeniu');
    // Logowanie z zablokowanego linku do specyfikacji: po zalogowaniu otwiera się specyfikacja z tego linku.
    await mail.goto(`${url}specyfikacja?c=posters&w=500&h=700&b=5&s=10&m=large&p=uncoated`, { waitUntil: 'networkidle' });
    await mail.waitForTimeout(500);
    await mail.getByRole('button', { name: 'Zaloguj się lub załóż konto' }).click();
    await mail.waitForTimeout(500);
    await signIn(mail, EMAIL, PASS3);
    await synced(mail);
    check((await dialog(mail).count()) === 0 && /\/specyfikacja$/.test(mail.url()) && (await body(mail)).includes('510 × 710 mm'), 'logowanie z linku do specyfikacji: okno się zamyka i otwiera się specyfikacja z linku (plakat 500 × 700 + spady 5 mm)');
    await mail.goto(`${url}settings`, { waitUntil: 'networkidle' });
    await mail.waitForTimeout(400);
    check(/dane zapisują się na koncie/.test(await body(mail)), 'ustawienia: pozycja konta u góry');
    await mail.getByRole('button', { name: /Usuń dane z tego urządzenia/ }).click();
    await mail.waitForTimeout(1200);
    const wiped = await store(mail);
    check(!wiped.signedIn && wiped.history.length === 0 && wiped.sheets.length === 0, 'ustawienia: „usuń dane z tego urządzenia” wylogowuje i czyści urządzenie');
    await mail.getByRole('button', { name: /^Konto/ }).click();
    await mail.waitForTimeout(400);
    check((await dialog(mail).count()) === 1 && mail.url().endsWith('/settings'), 'ustawienia: pozycja „Konto” otwiera okno logowania');
    await signIn(mail, EMAIL, PASS3);
    await synced(mail);
    const back = await store(mail);
    check(back.history.length === 2 && back.sheets.length === 1 && back.settings.companyName === 'Drukarnia A', '…a dane na koncie zostały: po zalogowaniu wracają');
    await mail.goto(`${url}poligraficzny`, { waitUntil: 'networkidle' });
    await mail.getByRole('button', { name: 'Oblicz' }).click();
    await mail.waitForTimeout(600);
    await mail.getByRole('button', { name: 'Zapisz w historii', exact: true }).click();
    await mail.waitForTimeout(500);
    await synced(mail);
    check((await dialog(mail).count()) === 0 && (await mail.getByRole('button', { name: 'Zapisano w historii' }).count()) === 1 && (await store(mail)).history.length === 3, 'zalogowany: „Zapisz w historii” zapisuje obliczenie');

    /* ——— Usunięcie konta ——— */
    await mail.goto(`${url}profil`, { waitUntil: 'networkidle' });
    await mail.waitForTimeout(400);
    await mail.getByRole('button', { name: /^Usuń konto/ }).click();
    await field(mail, 'Hasło – dla potwierdzenia').fill('zle-haslo-zle');
    await mail.getByRole('button', { name: 'Usuń konto na zawsze' }).click();
    await mail.waitForTimeout(700);
    check(/Nieprawidłowe obecne hasło/.test(await body(mail)) && mail.url().endsWith('/profil'), 'usunięcie konta wymaga hasła');
    await field(mail, 'Hasło – dla potwierdzenia').fill(PASS3);
    await mail.getByRole('button', { name: 'Usuń konto na zawsze' }).click();
    await mail.waitForTimeout(900);
    check(mail.url().endsWith('/logowanie') && !(await store(mail)).signedIn && /Brak kont/.test(await api.cli('users')), 'konto usunięte z serwera razem z danymi');
    check((await enterEmail(mail, EMAIL)) === 'Utwórz konto', 'po usunięciu konta adres jest znów wolny – formularz proponuje nowe konto');
    const gone = await fetch(`${api.local}/v1/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: EMAIL, password: PASS3 }) });
    check(gone.status === 401, 'po usunięciu konta nie da się zalogować starym hasłem');

    /* ——— Rejestracja z zablokowanej strony: zostajesz na niej ——— */
    await mail.goto(`${url}history`, { waitUntil: 'networkidle' });
    await mail.waitForTimeout(500);
    check(/Historia jest dla zalogowanych/.test(await body(mail)) && /Na tym urządzeniu: 3 zapisane obliczenia/.test(await body(mail)), 'po usunięciu konta historia na urządzeniu jest ukryta, nie usunięta');
    await mail.getByRole('button', { name: 'Zaloguj się lub załóż konto' }).click();
    await mail.waitForTimeout(500);
    await enterEmail(mail, EMAIL);
    const dm = dialog(mail);
    await dm.getByRole('textbox', { name: 'Hasło', exact: true }).fill(PASS1);
    await dm.getByRole('checkbox', { name: /Akceptuję regulamin/ }).click();
    await dm.getByRole('button', { name: 'Utwórz konto', exact: true }).click();
    await mail.waitForTimeout(1200);
    await synced(mail);
    check(
      mail.url().endsWith('/history') && (await dialog(mail).count()) === 0 && (await store(mail)).signedIn && /ostatnie 30 dni/i.test(await body(mail)) && (await mail.getByRole('button', { name: /^Zapis(z|ano) w historii: / }).count()) === 3,
      'rejestracja z zablokowanej strony: okno się zamyka, zostajesz na tej stronie i od razu widzisz historię',
    );
    check(!/BŁĄD/.test(api.log()), `serwer kont: brak błędów w logu${/BŁĄD/.test(api.log()) ? `: ${api.log().split('\n').filter((l) => l.includes('BŁĄD')).slice(0, 2).join(' | ')}` : ''}`);
  } finally {
    for (const context of contexts) await context.close();
    api.stop();
  }
}
