import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE = "http://127.0.0.1:4173";
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ serviceWorkers: "allow" });
const page = await context.newPage();
const pageErrors = [];
page.on("pageerror", error => pageErrors.push(error.message));

try {
  // The test server initially serves a synthetic v121 worker at the exact
  // production URL (/sw.js). This keeps the script URL unchanged during update.
  await page.goto(`${BASE}/favicon.svg`, { waitUntil: "load" });
  await page.evaluate(async () => {
    await navigator.serviceWorker.register("./sw.js", {
      scope: "./",
      updateViaCache: "none"
    });
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));

  const legacyScriptUrl = await page.evaluate(
    () => navigator.serviceWorker.controller.scriptURL
  );
  assert.equal(legacyScriptUrl, `${BASE}/sw.js`,
    "the active v121 fixture must use the production service-worker URL");

  await page.evaluate(async () => {
    // Seed the older v116 namespace as well as the active v121 worker cache.
    await caches.open("sg-frs-2023-v116");
    // Seed the currently deployed production cache so v123 must retire it too.
    await caches.open("sg-frs-2023-v122");
  });
  const seededCaches = await page.evaluate(() => caches.keys());
  assert.ok(seededCaches.includes("sg-frs-2023-v116"),
    "fixture must establish the older v116 cache");
  assert.ok(seededCaches.includes("sg-frs-2023-v121"),
    "fixture must establish the active v121 worker cache");
  assert.ok(seededCaches.includes("sg-frs-2023-v122"),
    "fixture must establish the previous production v122 cache");

  // Switch the same /sw.js URL to the real v123 worker. The app's normal
  // registration on the next page load must discover and activate this update.
  const switchResponse = await page.evaluate(async () => {
    const response = await fetch("/__test__/switch-to-current-worker", {
      method: "POST"
    });
    return response.status;
  });
  assert.equal(switchResponse, 204, "test server must switch /sw.js to the current worker");

  await page.goto(`${BASE}/index.html`, { waitUntil: "domcontentloaded" });

  await page.waitForFunction(async () => {
    const keys = await caches.keys();
    const navigation = performance.getEntriesByType("navigation")[0];
    return Boolean(navigator.serviceWorker.controller) &&
      keys.includes("sg-frs-2023-v123") &&
      !keys.includes("sg-frs-2023-v116") &&
      !keys.includes("sg-frs-2023-v121") &&
      !keys.includes("sg-frs-2023-v122") &&
      navigation?.type === "reload" &&
      document.querySelector(".version-pill")?.textContent.trim() === "v2.0.1";
  }, { timeout: 60000 });

  const activeScriptUrl = await page.evaluate(
    () => navigator.serviceWorker.controller.scriptURL
  );
  assert.equal(activeScriptUrl, legacyScriptUrl,
    "the production update must retain the same /sw.js script URL");
  assert.deepEqual(pageErrors, [],
    "the same-URL worker update and automatic reload must not produce uncaught page errors");

  console.log("PASS: existing v121-controlled client updated at the same /sw.js URL to v123; v116/v121/v122 caches retired and the page reloaded automatically.");
} finally {
  await context.close();
  await browser.close();
}
