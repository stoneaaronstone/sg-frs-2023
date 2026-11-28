
/* SG-FRS-2023 PWA service worker v12
 * - Non-atomic precache: one missing optional asset cannot abort installation.
 * - Network-first for navigations / index.html so deployed updates are observed.
 * - Cache fallback ignores query strings for offline app-shell navigation.
 * - Static assets remain cache-first with network fallback.
 */

const CACHE_NAME = "sg-frs-2023-v12";

const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    await Promise.all(APP_SHELL.map(async (asset) => {
      try {
        const response = await fetch(asset, {
          cache: "reload"
        });

        if (response.ok) {
          await cache.put(asset, response);
        } else {
          console.warn(
            `[SW] Precache skipped (${response.status}): ${asset}`
          );
        }
      } catch (error) {
        console.warn(`[SW] Precache failed: ${asset}`, error);
      }
    }));

    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter(
          (key) =>
            key.startsWith("sg-frs-2023-") &&
            key !== CACHE_NAME
        )
        .map((key) => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  const isNavigation = request.mode === "navigate";
  const isIndex = url.pathname.endsWith("/index.html");

  // Network-first for app navigation and index.html.
  if (isNavigation || isIndex) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);

      try {
        const fresh = await fetch(request);

        if (fresh && fresh.ok) {
          const canonical = new Request(
            new URL(
              "./index.html",
              self.registration.scope
            ).toString()
          );

          await cache.put(canonical, fresh.clone());
        }

        return fresh;
      } catch (error) {
        const cached =
          await caches.match(request, { ignoreSearch: true }) ||
          await caches.match(
            new URL(
              "./index.html",
              self.registration.scope
            ).toString()
          );

        if (cached) return cached;

        throw error;
      }
    })());

    return;
  }

  // Cache-first for static resources.
  event.respondWith((async () => {
    const cached = await caches.match(request);

    if (cached) return cached;

    const response = await fetch(request);

    if (response && response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }

    return response;
  })());
});
