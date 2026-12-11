import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE = "http://127.0.0.1:4173";
const LEGACY_WORKER = `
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
`;

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ serviceWorkers: "allow" });
const page = await context.newPage();
const pageErrors = [];
let pageLoads = 0;
page.on("pageerror", error => pageErrors.push(error.message));
page.on("load", () => { pageLoads += 1; });

try {
  // Install a representative already-active v116 worker before opening the app.
  await context.route("**/sw.js", route => route.fulfill({
    status: 200,
    contentType: "application/javascript",
    body: LEGACY_WORKER
  }));
  await page.goto(`${BASE}/favicon.svg`, { waitUntil: "load" });
  await page.evaluate(async () => {
    await navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" });
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  assert.ok((await page.evaluate(() => caches.keys())).includes("sg-frs-2023-v116"),
    "fixture must establish the prior v116 cache");

  // Open the actual app while it is controlled by the prior worker. Keep the
  // legacy script response in place until the page has registered its worker,
  // so the update is triggered deterministically by the explicit update() call.
  await page.goto(`${BASE}/index.html`, { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelector(".version-pill")?.textContent.trim() === "v2.0.1");
  assert.ok(await page.evaluate(() => Boolean(navigator.serviceWorker.controller)),
    "app must begin under an existing service-worker controller");

  const initialLoads = pageLoads;
  await context.unroute("**/sw.js");
  const automaticReload = page.waitForEvent("load", { timeout: 30000 });
  await page.evaluate(() => {
    navigator.serviceWorker.getRegistration().then(registration => {
      if (!registration) throw new Error("Expected existing service-worker registration");
      return registration.update();
    }).catch(error => console.error("Service-worker update check failed:", error));
  });
  await automaticReload;

  // The new worker must precache, activate, take control, and cause the app's
  // existing controllerchange handler to reload the already-open page.
  await page.waitForFunction(async () => {
    const controller = navigator.serviceWorker.controller;
    const keys = await caches.keys();
    return Boolean(controller) &&
      keys.includes("sg-frs-2023-v121") &&
      !keys.includes("sg-frs-2023-v116");
  }, { timeout: 30000 });

  await page.waitForFunction(() => document.querySelector(".version-pill")?.textContent.trim() === "v2.0.1");
  await page.waitForTimeout(500);
  assert.ok(pageLoads > initialLoads,
    "an already-open client should automatically reload after the new worker takes control");
  assert.deepEqual(pageErrors, [], "the upgrade/reload must not produce uncaught page errors");
  console.log("PASS: existing v116-controlled client upgraded to v121 and reloaded automatically.");
} finally {
  await context.close();
  await browser.close();
}
