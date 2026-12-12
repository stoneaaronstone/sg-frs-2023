import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const workerSource = readFileSync(path.join(root, "cloudflare/feedback-rate-limiter/src/index.js"), "utf8");
const { FeedbackRateLimiter } = await import("data:text/javascript;base64," + Buffer.from(workerSource).toString("base64"));

function createStorage() {
  const values = new Map();
  let transactionQueue = Promise.resolve();
  return {
    values,
    alarmAt: null,
    async transaction(callback) {
      const run = transactionQueue.then(() => callback({
        get: async key => values.get(key),
        put: async (key, value) => values.set(key, value),
        delete: async key => values.delete(key)
      }));
      transactionQueue = run.catch(() => {});
      return run;
    },
    async setAlarm(timestamp) { this.alarmAt = timestamp; },
    async deleteAll() { values.clear(); },
    async deleteAlarm() { this.alarmAt = null; }
  };
}

test("allows five submissions in a rolling ten-minute window and rejects the sixth", async () => {
  const originalNow = Date.now;
  let now = 1_800_000_000_000;
  Date.now = () => now;
  const storage = createStorage();
  const limiter = new FeedbackRateLimiter({ storage });

  try {
    for (let index = 0; index < 5; index += 1) {
      const response = await limiter.fetch(new Request("https://internal/check", { method: "POST" }));
      assert.equal(response.status, 204);
      assert.equal(response.headers.get("X-RateLimit-Remaining"), String(4 - index));
    }

    const blocked = await limiter.fetch(new Request("https://internal/check", { method: "POST" }));
    assert.equal(blocked.status, 429);
    assert.equal(blocked.headers.get("X-RateLimit-Remaining"), "0");
    assert.ok(Number(blocked.headers.get("Retry-After")) > 0);
    assert.equal(storage.alarmAt, Math.floor(now / (10 * 60 * 1000)) * (10 * 60 * 1000) + 10 * 60 * 1000);
  } finally {
    Date.now = originalNow;
  }
});

test("starts a fresh window after ten minutes", async () => {
  const originalNow = Date.now;
  let now = 1_800_000_000_000;
  Date.now = () => now;
  const storage = createStorage();
  const limiter = new FeedbackRateLimiter({ storage });

  try {
    for (let index = 0; index < 5; index += 1) {
      await limiter.fetch(new Request("https://internal/check", { method: "POST" }));
    }
    assert.equal((await limiter.fetch(new Request("https://internal/check", { method: "POST" }))).status, 429);

    now += 10 * 60 * 1000;
    const fresh = await limiter.fetch(new Request("https://internal/check", { method: "POST" }));
    assert.equal(fresh.status, 204);
    assert.equal(fresh.headers.get("X-RateLimit-Remaining"), "4");
  } finally {
    Date.now = originalNow;
  }
});

test("rejects methods other than POST", async () => {
  const limiter = new FeedbackRateLimiter({ storage: createStorage() });
  const response = await limiter.fetch(new Request("https://internal/check", { method: "GET" }));
  assert.equal(response.status, 405);
});

test("alarm removes the expired per-IP counter", async () => {
  const storage = createStorage();
  storage.values.set("submission-timestamps", [Date.now() - 11 * 60 * 1000]);
  const limiter = new FeedbackRateLimiter({ storage });
  await limiter.alarm();
  assert.equal(storage.values.size, 0);
});
