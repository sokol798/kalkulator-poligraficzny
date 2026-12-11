/* Service worker trybu offline (DrukStudio).
   Strony: najpierw sieć (zawsze najnowsza wersja), bez sieci – kopia z pamięci.
   Pliki statyczne z unikalnymi nazwami (_expo, fonts, assets, ikony): najpierw pamięć.
   Strony zapisujemy bez parametrów adresu – link do obliczenia (?w=…&q=…) nie zostaje w pamięci podręcznej. */
const CACHE = 'printcalc-offline-v1';
const SCOPE = self.registration.scope;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll([SCOPE, SCOPE + 'manifest.webmanifest'])).catch(() => undefined));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith('printcalc-offline-') && k !== CACHE).map((k) => caches.delete(k)));
      // Starsze wersje zapisywały strony razem z parametrami adresu – usuwamy takie wpisy.
      const cache = await caches.open(CACHE);
      const entries = await cache.keys();
      await Promise.all(entries.filter((r) => new URL(r.url).search).map((r) => cache.delete(r)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE)) return;
  const url = new URL(req.url);
  // Serwer kont leży pod tym samym adresem (/api) – jego odpowiedzi nigdy nie trafiają do pamięci podręcznej.
  if (req.url.startsWith(SCOPE + 'api/')) return;
  const isStatic = /\/(_expo|fonts|assets)\//.test(url.pathname) || /\.(png|woff2|webmanifest|ico|txt|xml)$/.test(url.pathname);

  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          if (res.ok) (await caches.open(CACHE)).put(url.origin + url.pathname, res.clone());
          return res;
        } catch {
          const cache = await caches.open(CACHE);
          return (await cache.match(req, { ignoreSearch: true })) || (await cache.match(SCOPE)) || Response.error();
        }
      })(),
    );
    return;
  }

  if (isStatic) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      })(),
    );
  }
});
