<?php
// Ustawienia serwera kont DrukStudio. Plik trafia na serwer z każdą paczką (apps/hosting/README.md).
return [
    // Strony, które mogą korzystać z kont (bez ukośnika na końcu).
    'allowed_origins' => [
        'https://drukstudio.site',
        'https://www.drukstudio.site',
    ],

    // Adres aplikacji – trafia do linków w e-mailach („ustaw nowe hasło”).
    'app_url' => 'https://drukstudio.site/',

    // Nadawca e-maili z linkiem do ustawienia nowego hasła. Pusty tekst = bez e-maili
    // (na stronie nie działa wtedy „Nie pamiętasz hasła?”).
    'mail_from' => 'DrukStudio <no-reply@drukstudio.site>',

    // Adres, na który trafi odpowiedź, gdy ktoś odpisze na taki e-mail.
    'mail_reply_to' => 'kontakt.drukstudio@gmail.com',

    // true = każdy może założyć konto, false = tylko logowanie na istniejące konta.
    'registration' => true,
];
