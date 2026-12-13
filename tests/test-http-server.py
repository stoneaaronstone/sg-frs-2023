#!/usr/bin/env python3
"""Local-only static test server with a same-URL legacy service-worker fixture.

The synthetic v121 worker is served in memory at /sw.js until the test switches
that route to the real repository sw.js. No legacy worker is deployed.
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import sys

ROOT = Path(__file__).resolve().parents[1]
LEGACY_WORKER = b"""// Test-only simulation of the previously published v121 worker.
const CACHE_NAME = "sg-frs-2023-v121";
self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const indexUrl = new URL("./index.html", self.registration.scope).toString();
    const response = await fetch(indexUrl, { cache: "reload" });
    if (!response.ok) throw new Error("Unable to cache the legacy app shell.");
    await cache.put(indexUrl, response);
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
"""

class Handler(SimpleHTTPRequestHandler):
    serve_legacy_worker = True

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def _send_legacy_worker(self):
        self.send_response(200)
        self.send_header("Content-Type", "application/javascript; charset=utf-8")
        self.send_header("Content-Length", str(len(LEGACY_WORKER)))
        self.send_header("Service-Worker-Allowed", "/")
        self.end_headers()
        self.wfile.write(LEGACY_WORKER)

    def do_GET(self):
        if urlsplit(self.path).path == "/sw.js" and self.__class__.serve_legacy_worker:
            self._send_legacy_worker()
            return
        super().do_GET()

    def do_POST(self):
        if urlsplit(self.path).path == "/__test__/switch-to-current-worker":
            self.__class__.serve_legacy_worker = False
            self.send_response(204)
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        self.send_error(404)

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4173
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
