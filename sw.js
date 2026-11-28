
/* SG-FRS-2023 PWA service worker v18
 * - Requires the core index.html app shell to precache successfully.
 * - Network-first for app-shell navigation and index.html only.
 * - Refreshes both ./ and ./index.html cache entries on successful network responses.
 * - Falls back to the cached shell on network errors, timeout, or non-OK HTTP responses.
 * - Persists the last shell outcome and answers GET_APP_SHELL_STATUS after page load.
 * - Supports an independent network connectivity probe.
 * - Other navigations are network-only; non-shell pages are never cached as the app.
 */

const CACHE_NAME = "sg-frs-2023-v18";
const APP_ROOT = new URL("./", self.registration.scope).toString();
const APP_INDEX = new URL("./index.html", self.registration.scope).toString();
const APP_META = new URL("./.app-shell-meta", self.registration.scope).toString();
const APP_SHELL = ["./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];
const NETWORK_TIMEOUT_MS = 4000;

async function fetchWithTimeout(request) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), NETWORK_TIMEOUT_MS);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

async function readMeta(cache) {
  try {
    const response = await cache.match(APP_META);
    return response ? await response.json() : null;
  } catch (_) {
    return null;
  }
}

async function writeMeta(cache, patch) {
  const previous = await readMeta(cache) || {};
  const next = { ...previous, ...patch };
  await cache.put(APP_META, new Response(JSON.stringify(next), {
    headers: { "Content-Type": "application/json; charset=utf-8" }
  }));
  return next;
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

async function getCachedShell(request, cache) {
  return await caches.match(request, { ignoreSearch: true })
    || await cache.match(APP_ROOT)
    || await cache.match(APP_INDEX);
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const core = await fetch("./index.html", { cache: "reload" });

    if (!core.ok) {
      throw new Error(`Core app-shell precache failed: ${core.status}`);
    }

    await cache.put(APP_INDEX, core.clone());
    await cache.put(APP_ROOT, core.clone());

    const installedAt = new Date().toISOString();

    await writeMeta(cache, {
      lastNetworkRefresh: installedAt,
      lastCheckedAt: installedAt,
      lastOutcome: "install"
    });

    await Promise.all(
      APP_SHELL.filter(asset => asset !== "./index.html").map(async (asset) => {
        try {
          const response = await fetch(asset, { cache: "reload" });
          if (response.ok) {
            await cache.put(asset, response);
          } else {
            console.warn(`[SW] Optional precache skipped (${response.status}): ${asset}`);
          }
        } catch (error) {
          console.warn(`[SW] Optional precache failed: ${asset}`, error);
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
        .filter(key => key.startsWith("sg-frs-2023-") && key !== CACHE_NAME)
        .map(key => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  const data = event.data || {};

  if (
    data.type !== "GET_APP_SHELL_STATUS" &&
    data.type !== "CHECK_NETWORK_STATUS"
  ) {
    return;
  }

  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const meta = await readMeta(cache) || {};

    // Return the last recorded app-shell result.
    if (data.type === "GET_APP_SHELL_STATUS") {
      const response = {
        type: "APP_SHELL_STATUS",
        requestId: data.requestId ?? null,
        lastNetworkRefresh: meta.lastNetworkRefresh || null,
        lastCheckedAt: meta.lastCheckedAt || null,
        lastOutcome: meta.lastOutcome || "unknown"
      };

      if (event.source && typeof event.source.postMessage === "function") {
        event.source.postMessage(response);
      }

      return;
    }

    // Independent network probe.
    // This fetch originates inside the service worker and does not pass
    // through this worker's own fetch handler.
    let online = false;
    let probeError = null;

    const probeUrl = new URL(APP_INDEX);
    probeUrl.searchParams.set(
      "__connectivity_probe",
      `${Date.now()}-${Math.random().toString(36).slice(2)}`
    );

    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      NETWORK_TIMEOUT_MS
    );

    try {
      const response = await fetch(probeUrl.toString(), {
        method: "GET",
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache"
        },
        signal: controller.signal
      });

      online = Boolean(
        response &&
        response.ok &&
        new URL(response.url).origin === self.location.origin
      );

      if (response && response.body) {
        await response.body.cancel();
      }
    } catch (error) {
      probeError = error && error.name
        ? error.name
        : "NetworkError";
    } finally {
      clearTimeout(timeout);
    }

    const response = {
      type: "NETWORK_STATUS",
      requestId: data.requestId ?? null,
      online,
      probeError,
      checkedAt: new Date().toISOString(),
      lastNetworkRefresh: meta.lastNetworkRefresh || null,
      lastOutcome: meta.lastOutcome || "unknown"
    };

    if (event.source && typeof event.source.postMessage === "function") {
      event.source.postMessage(response);
    }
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
    (url.pathname === rootPath || url.pathname === indexPath);

  const isIndex = url.pathname === indexPath;

  if (isShellNavigation || isIndex) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);

      try {
        const fresh = await fetchWithTimeout(request);

        if (fresh && fresh.ok) {
          await cache.put(APP_INDEX, fresh.clone());
          await cache.put(APP_ROOT, fresh.clone());

          const now = new Date().toISOString();

          const meta = await writeMeta(cache, {
            lastNetworkRefresh: now,
            lastCheckedAt: now,
            lastOutcome: "network"
          });

          await notifyClients({
            type: "APP_SHELL_NETWORK",
            updatedAt: meta.lastNetworkRefresh,
            lastNetworkRefresh: meta.lastNetworkRefresh,
            lastOutcome: "network"
          });

          return fresh;
        }

        const cached = await getCachedShell(request, cache);

        if (cached) {
          const now = new Date().toISOString();

          const meta = await writeMeta(cache, {
            lastCheckedAt: now,
            lastOutcome: "cache"
          });

          await notifyClients({
            type: "APP_SHELL_CACHE",
            updatedAt: meta.lastNetworkRefresh || null,
            lastNetworkRefresh: meta.lastNetworkRefresh || null,
            lastOutcome: "cache"
          });

          return cached;
        }

        return fresh;
      } catch (error) {
        const cached = await getCachedShell(request, cache);

        if (cached) {
          const now = new Date().toISOString();

          const meta = await writeMeta(cache, {
            lastCheckedAt: now,
            lastOutcome: "cache"
          });

          await notifyClients({
            type: "APP_SHELL_CACHE",
            updatedAt: meta.lastNetworkRefresh || null,
            lastNetworkRefresh: meta.lastNetworkRefresh || null,
            lastOutcome: "cache"
          });

          return cached;
        }

        throw error;
      }
    })());

    return;
  }

  // Other navigations remain network-only.
  if (request.mode === "navigate") return;

  // Cache-first for same-origin static resources.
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
