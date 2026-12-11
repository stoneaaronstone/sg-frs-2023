#!/usr/bin/env python3
"""Local-only static test server with a synthetic legacy service-worker route.

The root-scoped v116 worker exists only as an in-memory response from this
server. It is not a file in the deployed application tree.
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import sys

ROOT = Path(__file__).resolve().parents[1]
LEGACY_WORKER = b"""// Test-only simulation of the previously published v116 worker.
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
"""

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        if urlsplit(self.path).path == "/legacy-sw-v116.js":
            self.send_response(200)
            self.send_header("Content-Type", "application/javascript; charset=utf-8")
            self.send_header("Content-Length", str(len(LEGACY_WORKER)))
            self.send_header("Service-Worker-Allowed", "/")
            self.end_headers()
            self.wfile.write(LEGACY_WORKER)
            return
        super().do_GET()

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4173
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
