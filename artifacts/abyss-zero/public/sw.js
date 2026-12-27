// Offline support: pages are network-first, hashed assets are cache-first.
const CACHE = 'abyss-zero-v5';
const scope = self.registration.scope;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const page = await fetch(scope, { cache: 'reload' });
      const html = await page.clone().text();
      await cache.put(scope, page);
      const assets = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css|svg))"/g)].map((m) => m[1]);
      await cache.addAll(assets);
      // Artwork is referenced from the script rather than the page.
      await Promise.allSettled(
        'lyra marcus noah echo vance sara silas kael elena thorne mira aris mora envoy zero'
          .split(' ')
          .map((id) => cache.add(new URL('characters/' + id + '.png', scope).href)),
      );
      await cache.addAll(
        [
          'images/station-abyss.jpg',
          'images/station-lost.jpg',
          'images/intro-splash.png',
        ].map((p) => new URL(p, scope).href),
      );
      await cache.add(new URL('sounds/card-swipe.mp3', scope).href);
      await cache.add(new URL('sounds/game-over.mp3', scope).href);
      await cache.add(new URL('sounds/click.mp3', scope).href);
      // Fonts are referenced from the stylesheet rather than the page.
      for (const css of assets.filter((a) => a.endsWith('.css'))) {
        const text = await (await cache.match(css)).text();
        const fonts = [...text.matchAll(/url\(([^)]+\.woff2)\)/g)].map(
          (m) => new URL(m[1].replace(/["']/g, ''), new URL(css, scope)).href,
        );
        await cache.addAll(fonts);
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('abyss-zero-') && k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (request.mode === 'navigate') {
        try {
          const response = await fetch(request);
          if (response.ok) await cache.put(scope, response.clone());
          return response;
        } catch {
          return (await cache.match(scope)) ?? Response.error();
        }
      }
      const cached = await cache.match(request, { ignoreVary: true });
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    })(),
  );
});
