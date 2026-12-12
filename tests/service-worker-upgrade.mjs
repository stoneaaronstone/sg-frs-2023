import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE = "http://127.0.0.1:4173";
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ serviceWorkers: "allow" });
const page = await context.newPage();
const pageErrors = [];
let pageLoads = 0;
page.on("pageerror", error => pageErrors.push(error.message));
page.on("load", () => { pageLoads += 1; });

try {
  // Install a real, root-scoped v116 fixture from a test-only route generated
  // by tests/test-http-server.py. The worker script is not a deployable file.
  await page.goto(`${BASE}/favicon.svg`, { waitUntil: "load" });
  await page.evaluate(async () => {
    await navigator.serviceWorker.register("./legacy-sw-v116.js", {
      scope: "./",
      updateViaCache: "none"
    });
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await page.evaluate(async () => {
    // Seed the currently deployed beta cache as well as the older legacy cache.
    await caches.open("sg-frs-2023-v121");
  });
  const seededCaches = await page.evaluate(() => caches.keys());
  assert.ok(seededCaches.includes("sg-frs-2023-v116"), "fixture must establish the prior v116 cache");
  assert.ok(seededCaches.includes("sg-frs-2023-v121"), "fixture must establish the currently deployed v121 cache");

  // Loading the real app registers ./sw.js at the same root scope. That
  // registration update replaces the v116 fixture with the production worker.
  const initialLoads = pageLoads;
  await page.goto(`${BASE}/index.html`, { waitUntil: "load" });
  await page.waitForFunction(async () => {
    const keys = await caches.keys();
    return Boolean(navigator.serviceWorker.controller) &&
      keys.includes("sg-frs-2023-v122") &&
      !keys.includes("sg-frs-2023-v116") &&
      !keys.includes("sg-frs-2023-v121");
  }, { timeout: 45000 });

  // controllerchange in the app reloads an already-controlled page.
  await page.waitForFunction(
    () => document.querySelector(".version-pill")?.textContent.trim() === "v2.0.1",
    { timeout: 30000 }
  );
  await page.waitForTimeout(500);
  assert.ok(pageLoads > initialLoads,
    "an existing client should automatically reload after the new worker takes control");
  assert.deepEqual(pageErrors, [], "the upgrade/reload must not produce uncaught page errors");
  console.log("PASS: existing v116-controlled client upgraded to v122; v116/v121 caches retired and page reloaded automatically.");
} finally {
  await context.close();
  await browser.close();
}
