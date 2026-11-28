
/* SG-FRS-2023 PWA service worker v16
 * - Requires the core index.html app shell to precache successfully.
 * - Network-first for app-shell navigation and index.html only.
 * - Refreshes both ./ and ./index.html cache entries on successful network responses.
 * - Falls back to the cached shell on network errors, timeout, or non-OK HTTP responses.
 * - Notifies open clients when the cached shell is used and reports its last successful refresh.
 * - Other navigations are network-only; non-shell pages are never cached as the app.
 */

const CACHE_NAME = "sg-frs-2023-v16";
const APP_ROOT = new URL("./", self.registration.scope).toString();
const APP_INDEX = new URL("./index.html", self.registration.scope).toString();
const APP_META = new URL("./.app-shell-meta", self.registration.scope).toString();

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

async function writeLastUpdated(cache) {
  const updatedAt = new Date().toISOString();

  await cache.put(
    APP_META,
    new Response(updatedAt, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8"
      }
    })
  );

  return updatedAt;
}

async function readLastUpdated(cache) {
  try {
    const response = await cache.match(APP_META);
    return response ? await response.text() : null;
  } catch (_) {
    return null;
  }
}

async function notifyClients(message) {
  const clients = await self.clients.matchAll({
    type: "window",
    includeUncontrolled: true
  });

  for (const client of clients) {
    client.postMessage(message);
  }
}

async function cachedShellResponse(request, cache) {
  const cached =
    await caches.match(request, { ignoreSearch: true }) ||
    await cache.match(APP_ROOT) ||
    await cache.match(APP_INDEX);

  if (!cached) return null;

  const updatedAt = await readLastUpdated(cache);

  await notifyClients({
    type: "APP_SHELL_CACHE",
    updatedAt
  });

  return cached;
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    const core = await fetch("./index.html", {
      cache: "reload"
    });

    if (!core.ok) {
      throw new Error(
        `Core app-shell precache failed: ${core.status}`
      );
    }

    await cache.put(APP_INDEX, core.clone());
    await cache.put(APP_ROOT, core.clone());

    await writeLastUpdated(cache);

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

  const rootPath = new URL(APP_ROOT).pathname;
  const indexPath = new URL(APP_INDEX).pathname;

  const isShellNavigation =
    request.mode === "navigate" &&
    (
      url.pathname === rootPath ||
      url.pathname === indexPath
    );

  const isIndex = url.pathname === indexPath;

  if (isShellNavigation || isIndex) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);

      try {
        const fresh = await fetchWithTimeout(request);

        if (fresh && fresh.ok) {
          await cache.put(APP_INDEX, fresh.clone());
          await cache.put(APP_ROOT, fresh.clone());

          const updatedAt = await writeLastUpdated(cache);

          await notifyClients({
            type: "APP_SHELL_NETWORK",
            updatedAt
          });

          return fresh;
        }

        // HTTP errors such as 503 must not replace a working cached shell.
        const fallback = await cachedShellResponse(
          request,
          cache
        );

        if (fallback) return fallback;

        return fresh;
      } catch (error) {
        const fallback = await cachedShellResponse(
          request,
          cache
        );

        if (fallback) return fallback;

        throw error;
      }
    })());

    return;
  }

  // Other navigations are network-only.
  // Never let an unrelated HTML page replace the app shell.
  if (request.mode === "navigate") return;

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
