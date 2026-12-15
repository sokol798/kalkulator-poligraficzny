// Test w przeglądarce: formularz zgłoszeń (/zgloszenie) i panel administratora (/admin) – dostęp, przegląd,
// użytkownicy, mapa krajów i zgłoszenia. Serwer kont (apps/api) działa lokalnie z małą bazą krajów z tego pliku.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { startNodeApi } from './smoke-accounts.mjs';

/** Zrzuty ekranu do obejrzenia (opcjonalnie): SMOKE_SHOTS=/ścieżka/katalogu. */
const SHOTS = (process.env.SMOKE_SHOTS ?? '').trim();

export async function testAdmin({ browser, url, origin, apiUrl, check, errors }) {
  const geoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'drukstudio-geo-'));
  const geoFile = path.join(geoDir, 'kraje.csv');
  // 127.x (przeglądarka testu) = Polska; pozostałe adresy podajemy w nagłówku X-Forwarded-For.
  // Zakresy posortowane jak w prawdziwej bazie.
  fs.writeFileSync(geoFile, ['5.0.0.0,5.255.255.255,DE', '7.0.0.0,7.255.255.255,FR', '8.0.0.0,8.255.255.255,US', '127.0.0.0,127.255.255.255,PL'].join('\n'));
  const api = await startNodeApi(origin, url, { GEOIP: 'on', GEOIP_FILE: geoFile, TRUST_PROXY: '1' });
  const register = async (email, ip) => {
    const res = await fetch(`${api.local}/v1/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: origin, ...(ip ? { 'X-Forwarded-For': ip } : {}) },
      body: JSON.stringify({ email, password: 'haslo-administratora', name: email.split('@')[0] }),
    });
    return res.status;
  };
  const statuses = [await register('szef@example.com'), await register('hans@example.com', '5.1.2.3'), await register('marie@example.com', '7.7.7.7'), await register('anne@example.com', '7.1.1.1'), await register('joe@example.com', '8.8.8.8')];
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const shot = async (page, name) => SHOTS && (await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true }));
  try {
    check(statuses.every((s) => s === 201), 'panel: konta testowe założone');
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
    const page = await context.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
    const body = () => page.innerText('body');

    // Zgłoszenie bez konta, z bazy drukarni (rodzaj ustawiony z adresu).
    await page.goto(`${url}zgloszenie?rodzaj=drukarnia&strona=/drukarnie`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Wyślij zgłoszenie' }).waitFor({ timeout: 10_000 }).catch(() => undefined);
    check((await page.getByRole('button', { name: 'Wyślij zgłoszenie' }).count()) === 1 && (await page.getByRole('radio', { checked: true }).innerText()).includes('Drukarnia'), 'zgłoszenie: formularz z rodzajem „Drukarnia” z adresu');
    await page.getByRole('textbox', { name: 'Treść zgłoszenia' }).fill('krótko');
    await page.getByRole('button', { name: 'Wyślij zgłoszenie' }).click();
    check(/co najmniej 10 znaków/.test(await body()), 'zgłoszenie: za krótka treść → komunikat');
    await page.getByRole('textbox', { name: 'Treść zgłoszenia' }).fill('Drukarnia Testowa z Poznania – nowy telefon 600 100 200.');
    await page.getByRole('textbox', { name: 'E-mail do odpowiedzi' }).fill('gosc@example.com');
    await shot(page, 'zgloszenie');
    await page.getByRole('button', { name: 'Wyślij zgłoszenie' }).click();
    await page.getByText('Dziękujemy!').waitFor({ timeout: 10_000 }).catch(() => undefined);
    check(/Zgłoszenie zostało wysłane/.test(await body()), 'zgłoszenie: wysłane bez konta');

    // Panel bez logowania i bez uprawnień.
    await page.goto(`${url}admin`, { waitUntil: 'networkidle' });
    await page.getByText('Panel administratora otwiera się po zalogowaniu').waitFor({ timeout: 10_000 }).catch(() => undefined);
    check(/otwiera się po zalogowaniu/.test(await body()), 'panel: bez logowania – prośba o zalogowanie');
    const html = fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '../dist/admin.html'), 'utf8');
    check(/<meta name="robots" content="noindex/.test(html), 'panel: strona wyłączona z wyszukiwarek (noindex)');
    await page.getByRole('button', { name: 'Zaloguj się' }).last().click();
    await page.getByRole('textbox', { name: 'E-mail', exact: true }).last().fill('szef@example.com');
    await page.getByRole('textbox', { name: 'Hasło', exact: true }).last().fill('haslo-administratora');
    await page.getByRole('button', { name: 'Zaloguj się', exact: true }).last().click();
    await page.getByText('Brak dostępu').waitFor({ timeout: 10_000 }).catch(() => undefined);
    check(/Brak dostępu/.test(await body()), 'panel: konto bez uprawnień – „Brak dostępu”');

    const granted = await api.cli('admin', 'szef@example.com');
    check(/szef@example\.com/.test(granted), 'panel: polecenie „admin” nadaje uprawnienia');
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByText('Wersja serwera kont').waitFor({ timeout: 10_000 }).catch(() => undefined);
    const overview = await body();
    check(/Konta\s*5/.test(overview) && /1 zgłoszenie czeka na odpowiedź/.test(overview) && /Nowe konta/.test(overview), 'panel: przegląd – liczba kont, zgłoszenie do załatwienia, nowe konta');
    check(/Aktywne w 7 dni/.test(overview) && /Wracają/.test(overview) && /Kiedy konta były ostatnio używane/.test(overview) && /Najwięcej kont/.test(overview) && /Francja/.test(overview), 'panel: przegląd – aktywność, powroty i kraje');
    await page.getByRole('radio', { name: '12 tygodni' }).click();
    check(/ostatnie 12 tygodni/.test(await body()), 'panel: nowe konta tygodniami');
    check(/Zgłoszenia \(1\)/.test(overview), 'panel: zakładka zgłoszeń pokazuje liczbę otwartych');
    await shot(page, 'admin-przeglad');

    await page.getByRole('radio', { name: 'Mapa' }).click();
    await page.locator('svg path').nth(150).waitFor({ timeout: 10_000 }).catch(() => undefined);
    const map = await page.evaluate(() => {
      const paths = [...document.querySelectorAll('svg[role="img"] path')];
      const fills = new Set(paths.map((p) => p.getAttribute('fill')));
      return { count: paths.length, fills: fills.size };
    });
    const mapText = await body();
    check(map.count > 150 && map.fills >= 3, 'panel: mapa świata z krajami pokolorowanymi wg liczby kont');
    check(/Francja\s*2/.test(mapText) && /Polska\s*1/.test(mapText) && /Niemcy\s*1/.test(mapText) && /Stany Zjednoczone\s*1/.test(mapText), 'panel: tabela krajów (kraj z adresu IP)');
    await page.locator('svg[role="img"] path').first().hover().catch(() => undefined);
    await shot(page, 'admin-mapa');

    await page.getByRole('button', { name: /Niemcy/ }).first().click();
    await page.getByText('hans@example.com').waitFor({ timeout: 10_000 }).catch(() => undefined);
    check(/Znaleziono: 1 z 5/.test(await body()) && (await page.getByRole('radio', { name: 'Konta' }).getAttribute('aria-checked')) === 'true', 'panel: kliknięcie kraju pokazuje jego konta');
    await page.getByText('hans@example.com').click();
    await page.getByRole('button', { name: 'Link do nowego hasła' }).click();
    await page.getByRole('textbox', { name: 'Link do nowego hasła' }).waitFor({ timeout: 10_000 }).catch(() => undefined);
    const link = await page.getByRole('textbox', { name: 'Link do nowego hasła' }).inputValue().catch(() => '');
    check(/\/nowe-haslo#kod=[\w-]{20,}$/.test(link), 'panel: link do nowego hasła dla wybranego konta');
    await page.getByRole('button', { name: 'Zablokuj konto…' }).click();
    await page.getByRole('textbox', { name: 'Powód blokady' }).fill('Test blokady');
    await page.getByRole('button', { name: 'Zablokuj konto', exact: true }).click();
    await page.getByText(/Konto zablokowane – wylogowane wszędzie/).waitFor({ timeout: 10_000 }).catch(() => undefined);
    check(/ZABLOKOWANE/.test(await api.cli('users')) && (await page.getByText('zablokowane', { exact: true }).count()) >= 1, 'panel: blokada konta (z powodem)');
    await shot(page, 'admin-uzytkownicy');
    await page.getByRole('button', { name: 'Odblokuj konto' }).click();
    await page.getByText(/Konto odblokowane/).waitFor({ timeout: 10_000 }).catch(() => undefined);
    check(!/ZABLOKOWANE/.test(await api.cli('users')), 'panel: odblokowanie konta');
    await page.getByRole('textbox', { name: 'Nazwa konta' }).fill('Hans Müller');
    await page.getByRole('button', { name: 'Zapisz zmiany' }).click();
    await page.getByText('Zapisane.', { exact: true }).waitFor({ timeout: 10_000 }).catch(() => undefined);
    check(/Hans Müller/.test(await api.cli('users')), 'panel: zmiana nazwy konta');
    await page.getByRole('button', { name: 'Usuń konto…' }).click();
    const del = page.getByRole('button', { name: 'Usuń konto na zawsze' });
    const disabledBefore = (await del.getAttribute('aria-disabled')) === 'true';
    await page.getByRole('textbox', { name: 'Adres e-mail usuwanego konta' }).fill('hans@example.com');
    await del.click();
    await page.getByText(/Znaleziono: 0 z 4/).waitFor({ timeout: 10_000 }).catch(() => undefined);
    await page.getByRole('button', { name: 'Wyczyść filtry' }).click();
    check(disabledBefore && /Wszystkie konta: 4/.test(await body()) && !(await api.cli('users')).includes('hans@example.com'), 'panel: usunięcie konta po wpisaniu jego adresu');
    await page.getByRole('textbox', { name: 'Szukaj użytkownika' }).fill('szef');
    check(/Znaleziono: 1 z 4/.test(await body()), 'panel: wyszukiwanie po adresie');
    await page.getByRole('button', { name: 'Wyczyść filtry' }).click();
    await page.getByRole('radio', { name: 'Uśpione' }).click();
    check(/nieużywane od ponad 30 dni/.test(await body()), 'panel: filtr aktywności kont');
    await page.getByRole('radio', { name: 'Wszystkie' }).click();

    await page.getByRole('radio', { name: /^Zgłoszenia/ }).click();
    await page.getByText(/Drukarnia Testowa z Poznania/).waitFor({ timeout: 10_000 }).catch(() => undefined);
    const reports = await body();
    check(/Drukarnia Testowa z Poznania/.test(reports) && /odpowiedź na: gosc@example\.com/.test(reports) && /\/drukarnie/.test(reports), 'panel: zgłoszenie z formularza w panelu');
    await shot(page, 'admin-zgloszenia');
    await page.getByRole('button', { name: 'Załatwione', exact: true }).click();
    await page.getByText('Nie ma nowych zgłoszeń.').waitFor({ timeout: 10_000 }).catch(() => undefined);
    await page.getByRole('radio', { name: /^Załatwione/ }).click();
    await page.getByText(/Drukarnia Testowa z Poznania/).waitFor({ timeout: 10_000 }).catch(() => undefined);
    check(/Załatwione \(1\)/.test(await body()) && /Otwórz ponownie/.test(await body()), 'panel: zgłoszenie przeniesione do załatwionych');

    await page.goto(`${url}profil`, { waitUntil: 'networkidle' });
    await page.getByText('Panel administratora').first().waitFor({ timeout: 10_000 }).catch(() => undefined);
    check(/Administracja/i.test(await body()) && (await page.getByText('Panel administratora').count()) >= 1, 'panel: link w profilu administratora');
    check(!api.log().includes('szef@example.com') && !api.log().includes('Poznania'), 'panel: w dzienniku serwera nie ma adresów ani treści zgłoszeń');
  } finally {
    await context.close();
    api.stop();
    fs.rmSync(geoDir, { recursive: true, force: true });
  }
}
