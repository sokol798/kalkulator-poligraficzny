/* Wyłącznik trybu offline pod starym adresem: usuwa kopię starej strony z pamięci przeglądarki,
   wyrejestrowuje się i przeładowuje otwarte karty – po przeładowaniu przenoszą się na drukstudio.site. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key.startsWith('printcalc-offline-') || /^kalkulator-v\d+$/.test(key)).map((key) => caches.delete(key)));
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      for (const c of clients) {
        if (c.url.startsWith(self.registration.scope)) c.navigate(c.url).catch(() => undefined);
      }
    })(),
  );
});
