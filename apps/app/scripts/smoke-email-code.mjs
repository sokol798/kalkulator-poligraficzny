// Test w przeglądarce: zakładanie konta z potwierdzeniem adresu e-mail 4-cyfrowym kodem (e-mail → kod → hasło).
// Serwer kont (apps/api) działa lokalnie i „wysyła” e-maile do udawanej skrzynki w tym pliku – stąd test zna kod.
import net from 'node:net';
import path from 'node:path';

import { startNodeApi } from './smoke-accounts.mjs';

/** Zrzut ekranu kroku z kodem (opcjonalnie): SMOKE_SHOTS=/ścieżka/katalogu. */
const SHOTS = (process.env.SMOKE_SHOTS ?? '').trim();

/** Udawany serwer poczty (SMTP bez szyfrowania, tylko na 127.0.0.1): zapamiętuje treść przyjętych wiadomości. */
function startMailbox() {
  const messages = [];
  const server = net.createServer((socket) => {
    let buffer = '';
    let inData = false;
    let message = '';
    socket.write('220 test ESMTP\r\n');
    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      let end;
      while ((end = buffer.indexOf('\r\n')) >= 0) {
        const line = buffer.slice(0, end);
        buffer = buffer.slice(end + 2);
        if (inData) {
          if (line === '.') {
            inData = false;
            messages.push(message);
            message = '';
            socket.write('250 OK\r\n');
          } else {
            message += `${line}\n`;
          }
        } else if (/^(EHLO|HELO)/i.test(line)) socket.write('250 test\r\n');
        else if (/^DATA$/i.test(line)) {
          inData = true;
          socket.write('354 go\r\n');
        } else if (/^QUIT$/i.test(line)) socket.end('221 bye\r\n');
        else socket.write('250 OK\r\n');
      }
    });
    socket.on('error', () => undefined);
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ port: server.address().port, messages, stop: () => server.close() }));
  });
}

/** Kod z wiadomości: w treści stoi w osobnej linii, w temacie – na końcu. */
const codeFrom = (message) => /^ {4}(\d{4})\s*$/m.exec(message)?.[1] ?? /kod potwierdzaj[^\n]*?(\d{4})\s*$/m.exec(message)?.[1] ?? '';

export async function testEmailCode({ browser, url, origin, apiUrl, check, errors }) {
  const mailbox = await startMailbox();
  const api = await startNodeApi(origin, url, { SMTP_HOST: '127.0.0.1', SMTP_PORT: String(mailbox.port), SMTP_SECURE: '0', SMTP_USER: '', MAIL_FROM: 'DrukStudio <konta@example.com>' });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  try {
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
    // Udawany zegar strony: odliczanie do ponownego wysłania kodu (30 s) przewijamy zamiast czekać.
    await page.clock.install();
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
    const signedIn = () => page.evaluate(() => !!JSON.parse(localStorage.getItem('printcalc-auth') ?? 'null')?.state?.token);
    const waitMail = async (count) => {
      for (let i = 0; i < 50 && mailbox.messages.length < count; i++) await page.waitForTimeout(100);
      return mailbox.messages.length >= count;
    };
    const EMAIL = 'kod.test@example.com';
    const codeField = () => page.getByRole('textbox', { name: /^Kod z e-maila/ }).last();
    const boxes = () => page.evaluate(() => [...document.querySelectorAll('[aria-hidden="true"]')].map((el) => el.textContent).filter((t) => /^\d$/.test(t ?? '')).join(''));

    await page.goto(`${url}rejestracja`, { waitUntil: 'networkidle' });
    await page.getByRole('textbox', { name: 'E-mail', exact: true }).last().fill(EMAIL);
    await page.getByRole('button', { name: 'Kontynuuj', exact: true }).last().click();
    await page.getByRole('heading', { name: 'Sprawdź skrzynkę' }).last().waitFor({ timeout: 10_000 }).catch(() => undefined);
    const text1 = await page.innerText('body');
    check(/Sprawdź skrzynkę/.test(text1) && /Wysłaliśmy 4-cyfrowy kod na adres/.test(text1) && text1.includes(EMAIL) && !(await page.getByRole('textbox', { name: 'Hasło', exact: true }).count()), 'kod e-mail: zaraz po adresie (przed hasłem) strona prosi o 4-cyfrowy kod');
    check((await waitMail(1)) && /^To: kod\.test@example\.com/m.test(mailbox.messages[0]) && codeFrom(mailbox.messages[0]).length === 4, 'kod e-mail: na adres przyszła wiadomość z 4-cyfrowym kodem');
    check(/Nowy kod możesz wysłać za \d+ s/.test(text1) && !(await page.getByRole('link', { name: 'Wyślij kod jeszcze raz' }).count()), 'kod e-mail: ponowne wysłanie kodu dopiero po odliczaniu');
    check(!(await signedIn()) && /Brak kont/.test(await api.cli('users')), 'kod e-mail: przed wpisaniem kodu konto nie istnieje');

    const first = codeFrom(mailbox.messages[0]);
    await codeField().pressSequentially(first.slice(0, 2), { delay: 30 });
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'kod-email.png') });
    check((await boxes()) === first.slice(0, 2), 'kod e-mail: cyfry pojawiają się w osobnych okienkach');
    await codeField().fill(first === '0000' ? '0001' : '0000');
    await page.getByText(/Nieprawidłowy kod/).last().waitFor({ timeout: 10_000 }).catch(() => undefined);
    check(/Nieprawidłowy kod\. Pozostało prób: 4\./.test(await page.innerText('body')) && (await codeField().inputValue()) === '' && !(await signedIn()), 'kod e-mail: błędny kod → komunikat z liczbą pozostałych prób, pole wyczyszczone');

    await page.clock.fastForward(31_000);
    await page.getByRole('link', { name: 'Wyślij kod jeszcze raz' }).last().click();
    await page.getByText(/Wysłaliśmy nowy kod/).last().waitFor({ timeout: 10_000 }).catch(() => undefined);
    check((await waitMail(2)) && /Wysłaliśmy nowy kod/.test(await page.innerText('body')), 'kod e-mail: „Wyślij kod jeszcze raz” wysyła nową wiadomość');

    // Litery i spacje są pomijane, a komplet 4 cyfr wysyła się sam – bez klikania przycisku.
    const second = codeFrom(mailbox.messages[1]);
    await codeField().pressSequentially(`${second.slice(0, 2)} x${second.slice(2)}`, { delay: 30 });
    await page.getByText(/Adres potwierdzony/).last().waitFor({ timeout: 10_000 }).catch(() => undefined);
    check(/Adres potwierdzony/.test(await page.innerText('body')) && !(await signedIn()) && /Brak kont/.test(await api.cli('users')), 'kod e-mail: poprawny kod → „Adres potwierdzony” i formularz hasła (konta jeszcze nie ma)');

    await page.getByRole('textbox', { name: 'Hasło', exact: true }).last().fill('haslo-do-testu-kodu');
    await page.getByRole('checkbox', { name: /Akceptuję regulamin/ }).click();
    await page.getByRole('button', { name: 'Utwórz konto', exact: true }).click();
    for (let i = 0; i < 40 && !(await signedIn()); i++) await page.waitForTimeout(250);
    const users = await api.cli('users');
    check((await signedIn()) && users.includes(EMAIL), 'kod e-mail: po haśle konto powstaje i od razu jesteś zalogowany');
    check(!api.log().includes(second) && !api.log().includes(EMAIL), 'kod e-mail: w dzienniku serwera nie ma kodu ani adresu');
  } finally {
    await context.close();
    api.stop();
    mailbox.stop();
  }
}
