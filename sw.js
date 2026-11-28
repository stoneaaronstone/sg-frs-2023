/* SG-FRS-2023 PWA service worker v15
 * - Requires the core index.html app shell to precache successfully.
 * - Network-first only for the app-shell navigation and index.html.
 * - Fresh app-shell responses update both ./ and ./index.html cache entries.
 * - HTTP error responses trigger cached app-shell fallback.
 * - Offline navigation ignores query strings; non-shell pages are never cached as the app.
 * - Bounded network wait prevents indefinite hangs on very slow connections.
 */

const CACHE_NAME = "sg-frs-2023-v15";
const APP_ROOT = new URL("./", self.registration.scope).toString();
const APP_INDEX = new URL("./index.html", self.registration.scope).toString();

const APP_SHELL = [
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

const NETWORK_TIMEOUT_MS = 4000;

async function fetchWithTimeout(request) {
  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    NETWORK_TIMEOUT_MS
  );

  try {
    return await fetch(request, {
      signal: controller.signal
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function getCachedAppShell(cache, request) {
  return (
    await caches.match(request, {
      ignoreSearch: true
    }) ||
    await cache.match(APP_ROOT) ||
    await cache.match(APP_INDEX)
  );
}

/* INSTALL */
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Core app shell is mandatory.
    const core = await fetch("./index.html", {
      cache: "reload"
    });

    if (!core.ok) {
      throw new Error(
        `Core app-shell precache failed: ${core.status}`
      );
    }

    // Keep both root and index.html copies synchronised.
    await cache.put(APP_INDEX, core.clone());
    await cache.put(APP_ROOT, core.clone());

    // Optional assets must not prevent installation.
    await Promise.all(
      APP_SHELL
        .filter((asset) => asset !== "./index.html")
        .map(async (asset) => {
          try {
            const response = await fetch(asset, {
              cache: "reload"
            });

            if (response.ok) {
              await cache.put(asset, response);
            } else {
              console.warn(
                `[SW] Optional precache skipped (${response.status}): ${asset}`
              );
            }
          } catch (error) {
            console.warn(
              `[SW] Optional precache failed: ${asset}`,
              error
            );
          }
        })
    );

    await self.skipWaiting();
  })());
});

/* ACTIVATE */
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

/* FETCH */
self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  const rootPath = new URL(APP_ROOT).pathname;
  const indexPath = new URL(APP_INDEX).pathname;

  const isShellNavigation =
    request.mode === "navigate" &&
    (
      url.pathname === rootPath ||
      url.pathname === indexPath
    );

  const isIndex = url.pathname === indexPath;

  /* APP SHELL: NETWORK FIRST */
  if (isShellNavigation || isIndex) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);

      try {
        const fresh = await fetchWithTimeout(request);

        if (fresh && fresh.ok) {
          // Update both entries so root and index.html cannot diverge.
          await cache.put(APP_INDEX, fresh.clone());
          await cache.put(APP_ROOT, fresh.clone());

          return fresh;
        }

        // HTTP errors (e.g. 503) should use the cached app shell.
        const cached = await getCachedAppShell(cache, request);

        if (cached) {
          console.warn(
            `[SW] Network returned ${fresh.status}; serving cached app shell.`
          );
          return cached;
        }

        // No cached shell exists: return the original HTTP error response.
        return fresh;

      } catch (error) {
        const cached = await getCachedAppShell(cache, request);

        if (cached) {
          console.warn(
            "[SW] Network unavailable; serving cached app shell.",
            error
          );
          return cached;
        }

        throw error;
      }
    })());

    return;
  }

  // Other navigations are network-only.
  // They must never overwrite the cached app shell.
  if (request.mode === "navigate") return;

  /* STATIC ASSETS: CACHE FIRST */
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
