import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import test from "node:test";

const swSource = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

async function installWorker(failedPath = null) {
  const scope = "https://example.test/";
  const listeners = new Map();
  const cacheEntries = new Map();
  let skipWaitingCalled = false;
  const cache = {
    async put(key, response) { cacheEntries.set(String(key), response); },
    async match(key) { return cacheEntries.get(String(key)) || null; }
  };
  const caches = {
    async open() { return cache; },
    async keys() { return []; },
    async delete() { return true; },
    async match() { return null; }
  };
  const fetchMock = async (input) => {
    const url = new URL(String(input), scope);
    if (failedPath && url.pathname === failedPath) {
      return new Response("unavailable", { status: 503 });
    }
    return new Response("asset", { status: 200, headers: { "Content-Type": "text/plain" } });
  };
  const self = {
    registration: { scope },
    addEventListener(name, handler) { listeners.set(name, handler); },
    async skipWaiting() { skipWaitingCalled = true; },
    clients: { async matchAll() { return []; }, async claim() {} }
  };
  vm.runInNewContext(swSource, {
    self, caches, fetch: fetchMock, URL, Response, AbortController,
    Promise, Date, Math, setTimeout, clearTimeout, console
  });
  let installPromise;
  listeners.get("install")({ waitUntil(promise) { installPromise = promise; } });
  await installPromise;
  return { skipWaitingCalled, cacheEntries };
}

test("service worker does not activate a partial application shell", async () => {
  await assert.rejects(
    installWorker("/src/sg-frs-calculator.js"),
    /Required app-shell precache failed/
  );
});

test("service worker activates when required app assets are cached even if optional artwork fails", async () => {
  const result = await installWorker("/icon-maskable-512.png");
  assert.equal(result.skipWaitingCalled, true);
  assert.ok(result.cacheEntries.size > 1);
});

test("every local script and stylesheet referenced by the app shell is declared as a required asset", () => {
  const required = swSource.match(/const REQUIRED_APP_ASSETS = \[([\s\S]*?)\];/);
  assert.ok(required, "required app asset list must exist");
  const requiredPaths = new Set(Array.from(required[1].matchAll(/"([^"]+)"/g), match => match[1]));
  const appShell = swSource.match(/const APP_SHELL = \[([\s\S]*?)\];/);
  const staticAssets = swSource.match(/const STATIC_ASSET_URLS = new Set\(\s*\[([\s\S]*?)\]\.map/);
  assert.ok(appShell, "app-shell manifest must exist");
  assert.ok(staticAssets, "static-asset allowlist must exist");
  const localScripts = Array.from(html.matchAll(/<script src="(\.\/[^"]+)"><\/script>/g), match => match[1]);
  const localStyles = Array.from(html.matchAll(/<link rel="stylesheet" href="(\.\/[^"]+)"\s*\/>/g), match => match[1]);
  for (const asset of [...localScripts, ...localStyles]) {
    assert.ok(requiredPaths.has(asset), asset + " must be a required offline asset");
  }
  for (const asset of requiredPaths) {
    assert.ok(appShell[1].includes('"' + asset + '"'), asset + " must be in the app-shell manifest");
    assert.ok(staticAssets[1].includes('"' + asset + '"'), asset + " must be in the cache-first allowlist");
  }
  assert.match(swSource, /const CACHE_NAME = "sg-frs-2023-v\\d+"/);
});
