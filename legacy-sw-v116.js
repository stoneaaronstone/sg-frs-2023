// Test fixture: simulates the previously published v116 service worker.
// Registered only by tests/service-worker-upgrade.mjs; not referenced by the app.
const CACHE_NAME = "sg-frs-2023-v116";
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(new URL("./index.html", self.registration.scope).toString(),
      new Response("<!doctype html><title>legacy worker fixture</title>", {
        headers: { "Content-Type": "text/html; charset=utf-8" }
      }));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
