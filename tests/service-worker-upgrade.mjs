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

  // Add a test-only unsaved value to represent data in an active clinical
  // assessment. A worker update must not reload or discard this document.
  await page.evaluate(() => {
    const probe = document.createElement("input");
    probe.id = "pwa-update-preservation-probe";
    probe.value = "unsaved-clinical-input";
    document.body.append(probe);
  });

  // Trigger the normal online update check. The existing document is already
  // controlled, so activating the new worker must not force a page reload.
  await page.evaluate(() => window.dispatchEvent(new Event("online")));

  await page.waitForFunction(async ({ currentCacheName, previousCacheName }) => {
    const keys = await caches.keys();
    return Boolean(navigator.serviceWorker.controller) &&
      keys.includes(currentCacheName) &&
      !keys.includes("sg-frs-2023-v116") &&
      !keys.includes("sg-frs-2023-v121") &&
      !keys.includes(previousCacheName);
  }, { currentCacheName, previousCacheName }, { timeout: 60000 });

  const activeDocumentState = await page.evaluate(() => ({
    inputValue: document.getElementById("pwa-update-preservation-probe")?.value,
    navigationType: performance.getEntriesByType("navigation")[0]?.type,
    controllerUrl: navigator.serviceWorker.controller?.scriptURL
  }));
  assert.equal(activeDocumentState.inputValue, "unsaved-clinical-input",
    "worker updates must preserve unsaved input in an already-open document");
  assert.equal(activeDocumentState.navigationType, "navigate",
    "worker updates must not reload an already-open document");
  assert.equal(activeDocumentState.controllerUrl, legacyScriptUrl,
    "the updated worker must retain the same production script URL");

  // The update notice must appear without navigating or discarding input.
  await page.waitForFunction(() =>
    document.getElementById("appUpdateBanner")?.hidden === false
  );
  assert.equal(await page.locator("#pwa-update-preservation-probe").inputValue(),
    "unsaved-clinical-input",
    "showing the update notice must preserve the active clinical input");

  // The explicit refresh action is the only update-notice action that reloads.
  await Promise.all([
    page.waitForNavigation({ waitUntil: "domcontentloaded" }),
    page.locator("#refreshAppUpdateBtn").click()
  ]);
  const afterUserRefresh = await page.evaluate(() => ({
    navigationType: performance.getEntriesByType("navigation")[0]?.type,
    bannerHidden: document.getElementById("appUpdateBanner")?.hidden
  }));
  assert.equal(afterUserRefresh.navigationType, "reload",
    "Refresh now must explicitly reload the current app document");
  assert.equal(afterUserRefresh.bannerHidden, true,
    "the update notice must be hidden after the refreshed document loads");

  // Close the existing document, then launch a fresh one. The fresh document
  // must be controlled by the updated worker and use its current cache namespace.
  await page.close();
  const freshPage = await context.newPage();
  freshPage.on("pageerror", error => pageErrors.push(error.message));
  await freshPage.goto(`${BASE}/index.html`, { waitUntil: "domcontentloaded" });
  await freshPage.waitForFunction(async currentCacheName =>
    Boolean(navigator.serviceWorker.controller) &&
    (await caches.keys()).includes(currentCacheName),
    currentCacheName,
    { timeout: 30000 }
  );
  const freshLaunch = await freshPage.evaluate(() => ({
    navigationType: performance.getEntriesByType("navigation")[0]?.type,
    controllerUrl: navigator.serviceWorker.controller?.scriptURL,
    version: document.querySelector(".version-pill")?.textContent.trim()
  }));
  // A later controllerchange in an already-controlled document displays the
  // notice; dismissing it must not trigger navigation.
  await freshPage.evaluate(() => navigator.serviceWorker.dispatchEvent(new Event("controllerchange")));
  await freshPage.waitForFunction(() => document.getElementById("appUpdateBanner")?.hidden === false);
  await freshPage.locator("#dismissAppUpdateBtn").click();
  assert.equal(await freshPage.locator("#appUpdateBanner").evaluate(el => el.hidden), true,
    "the update notice must be dismissible");
  assert.equal(await freshPage.evaluate(() => performance.getEntriesByType("navigation")[0]?.type), "navigate",
    "dismissing the notice must not reload the fresh document");
  assert.equal(freshLaunch.navigationType, "navigate",
    "a fresh launch must load as a new document, not a forced reload");
  assert.equal(freshLaunch.controllerUrl, legacyScriptUrl,
    "fresh launch must use the updated worker at the production URL");
  assert.equal(freshLaunch.version, "v2.0.1",
    "fresh launch must render the current published application version");

  assert.equal(freshLaunch.controllerUrl, legacyScriptUrl,
    "the production update must retain the same /sw.js script URL");
  assert.deepEqual(pageErrors, [],
    "the worker update and fresh launch must not produce uncaught page errors");

  console.log("PASS: worker update preserved the already-open document and unsaved input; a fresh launch used the updated worker and retired v116/v121/" + previousCacheName + " caches.");
} finally {
  await context.close();
  await browser.close();
}
