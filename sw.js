
/*
 * SG-FRS-2023 PWA
 * Application version: v2.0.0
 * Service worker version: 117
 *
 * - Requires the core index.html app shell to precache successfully.
 * - Network-first for app-shell navigation and index.html only.
 * - Refreshes both ./ and ./index.html cache entries on successful network responses.
 * - Falls back to the cached shell on network errors, timeout, or non-OK HTTP responses.
 * - Persists app-shell provenance and supports an independent connectivity probe.
 * - Distinguishes an HTTP error from failure to reach the app origin.
 * - The SG-FRS scoring module is precached with the app shell and uses cache-first handling.
 * - Only explicitly allowlisted static assets use cache-first handling.
 * - Other navigations and non-allowlisted GET requests remain network-only.
 */

// Previous cache namespace retired by this update: sg-frs-2023-v116.
const CACHE_NAME = "sg-frs-2023-v117";
const APP_ROOT = new URL("./", self.registration.scope).toString();
const APP_INDEX = new URL("./index.html", self.registration.scope).toString();
const APP_META = new URL("./.app-shell-meta", self.registration.scope).toString();
const APP_SHELL = ["./index.html","./styles.css","./src/theme-appearance.js","./src/clinical-number-formatting.js","./src/clinical-summary.js","./src/exclusion-status-resolver.js","./src/selected-treatment-summary.js","./src/clinical-message-text.js","./src/sg-frs-applicability-resolver.js","./src/ldl-fh-alert-resolver.js","./src/crcl-context-resolver.js","./src/progressive-disclosure-view-model.js","./src/ldl-workflow-view-model.js","./src/current-statin-dose-options.js","./src/dm-risk-factor-state.js","./src/sg-frs-calculator.js","./src/dlcn.js","./src/pitavastatin-renal.js","./src/rosuvastatin-renal.js","./src/cockcroft-gault.js","./src/statin-interactions.js","./src/statin-intensity.js","./src/proposed-statin-dose-options.js","./src/ace-lipid-targets.js","./src/triglyceride-assessment.js","./src/triglyceride-decision-router.js","./src/statin-renal-dose-selector.js","./src/crcl-state-transitions.js","./src/treatment-proposal-state.js","./src/fh-assessment-state.js","./src/dialysis-ckd-state.js","./src/fh-disclosure-state.js","./src/lipid-pathway-resolver.js","./src/app-state.js","./src/ui-treatment-panel.js","./src/ui-calculators.js","./src/app-controller.js","./src/ui-theme-and-pwa.js","./manifest.json?v=2.0.0","./favicon.ico?v=2.0.0","./favicon-48.png?v=2.0.0","./apple-touch-icon.png?v=2.0.0","./icon-192.png?v=2.0.0","./icon-512.png?v=2.0.0","./icon-maskable-512.png?v=2.0.0","./social-preview.png?v=2.0.0","./favicon.svg?v=2.0.0","./icon.svg?v=2.0.0","./icon-maskable.svg?v=2.0.0"];
const STATIC_ASSET_URLS = new Set(
  ["./styles.css","./src/theme-appearance.js","./src/clinical-number-formatting.js","./src/clinical-summary.js","./src/exclusion-status-resolver.js","./src/selected-treatment-summary.js","./src/clinical-message-text.js","./src/sg-frs-applicability-resolver.js","./src/ldl-fh-alert-resolver.js","./src/crcl-context-resolver.js","./src/progressive-disclosure-view-model.js","./src/ldl-workflow-view-model.js","./src/current-statin-dose-options.js","./src/dm-risk-factor-state.js","./src/sg-frs-calculator.js","./src/dlcn.js","./src/pitavastatin-renal.js","./src/rosuvastatin-renal.js","./src/cockcroft-gault.js","./src/statin-interactions.js","./src/statin-intensity.js","./src/proposed-statin-dose-options.js","./src/ace-lipid-targets.js","./src/triglyceride-assessment.js","./src/triglyceride-decision-router.js","./src/statin-renal-dose-selector.js","./src/crcl-state-transitions.js","./src/treatment-proposal-state.js","./src/fh-assessment-state.js","./src/dialysis-ckd-state.js","./src/fh-disclosure-state.js","./src/lipid-pathway-resolver.js","./src/app-state.js","./src/ui-treatment-panel.js","./src/ui-calculators.js","./src/app-controller.js","./src/ui-theme-and-pwa.js","./manifest.json?v=2.0.0","./favicon.ico?v=2.0.0","./favicon-48.png?v=2.0.0","./apple-touch-icon.png?v=2.0.0","./icon-192.png?v=2.0.0","./icon-512.png?v=2.0.0","./icon-maskable-512.png?v=2.0.0","./social-preview.png?v=2.0.0","./favicon.svg?v=2.0.0","./icon.svg?v=2.0.0","./icon-maskable.svg?v=2.0.0"].map(path => new URL(path, self.registration.scope).toString())
);
const REQUIRED_APP_ASSETS = [
  "./styles.css",
  "./src/theme-appearance.js",
  "./src/clinical-number-formatting.js",
  "./src/clinical-summary.js",
  "./src/exclusion-status-resolver.js",
  "./src/selected-treatment-summary.js",
  "./src/clinical-message-text.js",
  "./src/sg-frs-applicability-resolver.js",
  "./src/ldl-fh-alert-resolver.js",
  "./src/crcl-context-resolver.js",
  "./src/progressive-disclosure-view-model.js",
  "./src/ldl-workflow-view-model.js",
  "./src/current-statin-dose-options.js",
  "./src/dm-risk-factor-state.js",
  "./src/sg-frs-calculator.js",
  "./src/dlcn.js",
  "./src/pitavastatin-renal.js",
  "./src/rosuvastatin-renal.js",
  "./src/cockcroft-gault.js",
  "./src/statin-interactions.js",
  "./src/statin-intensity.js",
  "./src/proposed-statin-dose-options.js",
  "./src/ace-lipid-targets.js",
  "./src/triglyceride-assessment.js",
  "./src/triglyceride-decision-router.js",
  "./src/statin-renal-dose-selector.js",
  "./src/crcl-state-transitions.js",
  "./src/treatment-proposal-state.js",
  "./src/fh-assessment-state.js",
  "./src/dialysis-ckd-state.js",
  "./src/fh-disclosure-state.js",
  "./src/lipid-pathway-resolver.js",
  "./src/app-state.js",
  "./src/ui-treatment-panel.js",
  "./src/ui-calculators.js",
  "./src/app-controller.js",
  "./src/ui-theme-and-pwa.js"
];
const OPTIONAL_APP_ASSETS = APP_SHELL.filter(
  asset => asset !== "./index.html" && !REQUIRED_APP_ASSETS.includes(asset)
);

const NETWORK_TIMEOUT_MS = 4000;

function createReloadRequest(url) {
  // Service workers have Request; the string fallback keeps lightweight VM tests compatible.
  return typeof Request === "function"
    ? new Request(url, { cache: "reload" })
    : url;
}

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

async function postToClient(client, message) {
  if (!client || typeof client.postMessage !== "function") return;
  try {
    client.postMessage(message);
  } catch (error) {
    console.warn("[SW] Client notification could not be delivered:", error);
  }
}

async function notifyClients(message) {
  const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  await Promise.all(clients.map(client => postToClient(client, message)));
}

async function getCachedShell(request, cache) {
  return await caches.match(request, { ignoreSearch: true })
    || await cache.match(APP_ROOT)
    || await cache.match(APP_INDEX);
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const core = await fetchWithTimeout(createReloadRequest("./index.html"));
    if (!core.ok) throw new Error(`Core app-shell precache failed: ${core.status}`);

    await cache.put(APP_INDEX, core.clone());
    await cache.put(APP_ROOT, core.clone());

    const installedAt = new Date().toISOString();
    await writeMeta(cache, {
      lastNetworkRefresh: installedAt,
      lastCheckedAt: installedAt,
      lastOutcome: "install"
    });

    // Styles and every application module are required for a usable offline shell.
    // If any required asset cannot be cached, fail installation so the existing
    // active worker/cache remains available rather than activating a partial app.
    await Promise.all(REQUIRED_APP_ASSETS.map(async (asset) => {
      const response = await fetchWithTimeout(createReloadRequest(asset));
      if (!response.ok) {
        throw new Error(`Required app-shell precache failed (${response.status}): ${asset}`);
      }
      await cache.put(new URL(asset, self.registration.scope).toString(), response);
    }));

    // Optional artwork must never delay activation of the usable app shell.
    Promise.all(OPTIONAL_APP_ASSETS.map(async (asset) => {
      const response = await fetchWithTimeout(new Request(asset, { cache: "reload" }));
      if (response.ok) {
        await cache.put(new URL(asset, self.registration.scope).toString(), response);
      }
    })).catch(() => {});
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
  if (data.type !== "GET_APP_SHELL_STATUS" && data.type !== "CHECK_NETWORK_STATUS") return;

  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const meta = await readMeta(cache) || {};

    if (data.type === "GET_APP_SHELL_STATUS") {
      await postToClient(event.source, {
        type: "APP_SHELL_STATUS",
        requestId: data.requestId ?? null,
        lastNetworkRefresh: meta.lastNetworkRefresh || null,
        lastCheckedAt: meta.lastCheckedAt || null,
        lastOutcome: meta.lastOutcome || "unknown"
      });
      return;
    }

    // This request originates inside the worker, bypassing its fetch handler.
    // A unique query and no-store request prevent an HTTP-cache false positive.
    let reachable = false;
    let serverOk = false;
    let httpStatus = null;
    let probeError = null;
    const probeUrl = new URL(APP_INDEX);
    probeUrl.searchParams.set(
      "__connectivity_probe",
      `${Date.now()}-${Math.random().toString(36).slice(2)}`
    );

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), NETWORK_TIMEOUT_MS);

    try {
      const response = await fetch(probeUrl.toString(), {
        method: "GET",
        cache: "no-store",
        headers: { "Cache-Control": "no-cache" },
        redirect: "follow",
        signal: controller.signal
      });

      httpStatus = response.status;
      const finalUrl = response.url ? new URL(response.url) : probeUrl;
      reachable = finalUrl.origin === self.location.origin;
      serverOk = reachable && response.ok;

      if (!reachable) probeError = "redirected-away-from-app-origin";

      // Do not let a body-cancellation issue rewrite a valid connectivity result.
      if (response.body) {
        try { await response.body.cancel(); } catch (_) {}
      }
    } catch (error) {
      probeError = error && error.name ? error.name : "NetworkError";
    } finally {
      clearTimeout(timeout);
    }

    await postToClient(event.source, {
      type: "NETWORK_STATUS",
      requestId: data.requestId ?? null,
      reachable,
      serverOk,
      httpStatus,
      probeError,
      checkedAt: new Date().toISOString(),
      lastNetworkRefresh: meta.lastNetworkRefresh || null,
      lastOutcome: meta.lastOutcome || "unknown"
    });
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const rootPath = new URL(APP_ROOT).pathname;
  const indexPath = new URL(APP_INDEX).pathname;
  const isShellNavigation = request.mode === "navigate" &&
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
          const meta = await writeMeta(cache, { lastCheckedAt: now, lastOutcome: "cache" });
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
          const meta = await writeMeta(cache, { lastCheckedAt: now, lastOutcome: "cache" });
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

  // Non-shell navigations are network-only.
  if (request.mode === "navigate") return;

  // Only explicitly listed static assets are cached. Do not cache arbitrary
  // same-origin GETs, which may later include dynamic/API responses.
  if (!STATIC_ASSET_URLS.has(url.href)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(url.href);
    if (cached) return cached;

    const response = await fetch(request);
    if (response && response.ok) await cache.put(url.href, response.clone());
    return response;
  })());
});
