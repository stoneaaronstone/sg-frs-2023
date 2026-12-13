import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const BASE = "http://127.0.0.1:4173";
const swSource = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const currentCacheName = swSource.match(/const CACHE_NAME = "(sg-frs-2023-v\d+)"/)?.[1];
const previousCacheName = swSource.match(/Previous cache namespace retired by this update: (sg-frs-2023-v\d+)/)?.[1];
const cacheVersion = name => Number(name?.match(/-v(\d+)$/)?.[1]);
assert.ok(currentCacheName, "current sw.js must declare its cache namespace");
assert.ok(previousCacheName, "current sw.js must declare the cache namespace it retires");
assert.equal(cacheVersion(currentCacheName), cacheVersion(previousCacheName) + 1,
  "the current service-worker cache namespace must increment from the retired namespace");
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

  await page.evaluate(async (previousCacheName) => {
    // Seed the older v116 namespace as well as the active v121 worker cache.
    await caches.open("sg-frs-2023-v116");
    // Seed the previous production cache derived from current sw.js so this
    // test always verifies the actual cache namespace being retired.
    await caches.open(previousCacheName);
  }, previousCacheName);
  const seededCaches = await page.evaluate(() => caches.keys());
  assert.ok(seededCaches.includes("sg-frs-2023-v116"),
    "fixture must establish the older v116 cache");
  assert.ok(seededCaches.includes("sg-frs-2023-v121"),
    "fixture must establish the active v121 worker cache");
  assert.ok(seededCaches.includes(previousCacheName),
    "fixture must establish the previous production cache namespace");

  // Open the app while the legacy worker still controls it. This models an
  // installed PWA whose existing document remains alive in the background.
  await page.goto(`${BASE}/index.html`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() =>
    document.querySelector(".version-pill")?.textContent.trim() === "v2.0.1" &&
    Boolean(navigator.serviceWorker.controller)
  );
  assert.equal(await page.evaluate(() => navigator.serviceWorker.controller.scriptURL), legacyScriptUrl,
    "the already-open app must still be controlled by the legacy worker before resume");

  const switchResponse = await page.evaluate(async () => {
    const response = await fetch("/__test__/switch-to-current-worker", {
      method: "POST"
    });
    return response.status;
  });
  assert.equal(switchResponse, 204, "test server must switch /sw.js to the current worker");

  // Simulate Android restoring the existing app document. No navigation or
  // manual refresh occurs: pageshow must initiate a same-URL worker update.

  await page.evaluate(() => window.dispatchEvent(new Event("pageshow")));

  await page.waitForFunction(async ({ currentCacheName, previousCacheName }) => {
    const keys = await caches.keys();
    const navigation = performance.getEntriesByType("navigation")[0];
    return Boolean(navigator.serviceWorker.controller) &&
      keys.includes(currentCacheName) &&
      !keys.includes("sg-frs-2023-v116") &&
      !keys.includes("sg-frs-2023-v121") &&
      !keys.includes(previousCacheName) &&
      navigation?.type === "reload" &&
      document.querySelector(".version-pill")?.textContent.trim() === "v2.0.1";
  }, { currentCacheName, previousCacheName }, { timeout: 60000 });

  const activeScriptUrl = await page.evaluate(
    () => navigator.serviceWorker.controller.scriptURL
  );
  assert.equal(activeScriptUrl, legacyScriptUrl,
    "the production update must retain the same /sw.js script URL");
  assert.deepEqual(pageErrors, [],
    "the same-URL worker update and automatic reload must not produce uncaught page errors");

  console.log("PASS: already-open legacy-controlled client detected the worker update on pageshow, reloaded automatically, and retired v116/v121/" + previousCacheName + " caches.");
} finally {
  await context.close();
  await browser.close();
}
