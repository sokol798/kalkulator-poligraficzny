/** Wysyłka e-maili (SMTP). Bez konfiguracji SMTP serwer działa, ale nie wysyła linków do ustawienia hasła. */
import nodemailer from 'nodemailer';

import type { SmtpConfig } from './config.ts';

export interface Message {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export interface Mailer {
  readonly enabled: boolean;
  send(message: Message): Promise<void>;
}

export function createMailer(smtp: SmtpConfig | null): Mailer {
  if (!smtp) {
    return {
      enabled: false,
      send: async () => {
        throw new Error('Wysyłka e-maili nie jest skonfigurowana (SMTP_HOST).');
      },
    };
  }
  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    // Port 587 (STARTTLS): bez szyfrowania nie wysyłamy ani hasła do skrzynki, ani linków (wyjątek: poczta na tym samym komputerze).
    requireTLS: !smtp.secure && !['localhost', '127.0.0.1', '::1'].includes(smtp.host),
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
    // Krótkie limity: przy awarii poczty osoba zakładająca konto szybko widzi komunikat zamiast czekać minutami.
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return {
    enabled: true,
    send: async (message) => {
      // Adres jako obiekt – biblioteka nie dzieli go wtedy na kilku odbiorców (np. „a,b@x.pl”).
      await transport.sendMail({ from: smtp.from, to: { name: '', address: message.to }, subject: message.subject, text: message.text, html: message.html });
    },
  };
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

/** Wiadomość z kodem potwierdzającym adres e-mail przy zakładaniu konta (kod ważny `minutes` minut). */
export function verificationCodeMessage(to: string, code: string, minutes: number): Message {
  const text = [
    'Dzień dobry,',
    '',
    'kod potwierdzający adres e-mail do konta DrukStudio:',
    '',
    `    ${code}`,
    '',
    `Wpisz go na stronie, na której zakładasz konto. Kod działa przez ${minutes} minut.`,
    'Jeśli to nie Ty zakładasz konto, zignoruj tę wiadomość – konto nie powstanie.',
    '',
    'DrukStudio',
  ].join('\n');
  const html = `<!doctype html><html lang="pl"><body style="margin:0;padding:24px;background:#eceff2;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111">
<div style="max-width:480px;margin:0 auto;background:#fff;border-radius:16px;padding:28px">
<p style="margin:0 0 16px;font-size:18px;font-weight:600">Potwierdź adres e-mail</p>
<p style="margin:0 0 12px;font-size:15px;line-height:22px">Kod do konta DrukStudio:</p>
<p style="margin:0 0 20px;font-size:32px;font-weight:700;letter-spacing:8px">${escapeHtml(code)}</p>
<p style="margin:0 0 12px;font-size:13px;line-height:19px;color:#5c6670">Wpisz go na stronie, na której zakładasz konto. Kod działa przez ${minutes} minut.</p>
<p style="margin:0;font-size:13px;line-height:19px;color:#5c6670">Jeśli to nie Ty zakładasz konto, zignoruj tę wiadomość – konto nie powstanie.</p>
</div></body></html>`;
  return { to, subject: `DrukStudio – kod potwierdzający: ${code}`, text, html };
}

/** Wiadomość z linkiem do ustawienia nowego hasła (link ważny `minutes` minut, jednorazowy). */
export function resetPasswordMessage(to: string, link: string, minutes: number): Message {
  const text = [
    'Dzień dobry,',
    '',
    'ktoś (najpewniej Ty) poprosił o ustawienie nowego hasła do konta DrukStudio.',
    'Otwórz ten link, aby ustawić nowe hasło:',
    '',
    link,
    '',
    `Link działa przez ${minutes} minut i można go użyć tylko raz.`,
    'Jeśli to nie Ty, zignoruj tę wiadomość – hasło się nie zmieni.',
    '',
    'DrukStudio',
  ].join('\n');
  const safe = escapeHtml(link);
  const html = `<!doctype html><html lang="pl"><body style="margin:0;padding:24px;background:#eceff2;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111">
<div style="max-width:480px;margin:0 auto;background:#fff;border-radius:16px;padding:28px">
<p style="margin:0 0 16px;font-size:18px;font-weight:600">Nowe hasło do konta DrukStudio</p>
<p style="margin:0 0 20px;font-size:15px;line-height:22px">Ktoś (najpewniej Ty) poprosił o ustawienie nowego hasła. Kliknij przycisk, aby je ustawić.</p>
<p style="margin:0 0 20px"><a href="${safe}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;border-radius:999px;padding:13px 24px;font-size:15px;font-weight:600">Ustaw nowe hasło</a></p>
<p style="margin:0 0 12px;font-size:13px;line-height:19px;color:#5c6670">Link działa przez ${minutes} minut i można go użyć tylko raz. Jeśli przycisk nie działa, skopiuj ten adres do przeglądarki:<br><span style="word-break:break-all">${safe}</span></p>
<p style="margin:0;font-size:13px;line-height:19px;color:#5c6670">Jeśli to nie Ty, zignoruj tę wiadomość – hasło się nie zmieni.</p>
</div></body></html>`;
  return { to, subject: 'DrukStudio – ustaw nowe hasło', text, html };
}
