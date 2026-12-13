#!/usr/bin/env node
/**
 * Verify every external Markdown link in SOURCES.md.
 *
 * Run manually before a release from a network-enabled environment:
 *   node scripts/check-source-links.mjs
 *
 * HEAD is preferred to avoid downloading large PDFs. If a host rejects HEAD,
 * retry with a one-byte ranged GET. Redirects are followed and the final URL
 * is reported so reviewers can confirm the destination remains authoritative.
 */
import { readFile } from "node:fs/promises";

const sourceText = await readFile(new URL("../SOURCES.md", import.meta.url), "utf8");
const urls = [...new Set(
  [...sourceText.matchAll(/\[[^\]]+\]\((https?:\/\/[^)\s]+)\)/g)]
    .map((match) => match[1])
)];

if (urls.length === 0) {
  console.error("No external Markdown links found in SOURCES.md.");
  process.exit(1);
}

const timeoutMs = 20_000;
const concurrency = 3;

async function request(url, method) {
  const headers = method === "GET" ? { Range: "bytes=0-0" } : {};
  const response = await fetch(url, {
    method,
    headers,
    redirect: "follow",
    signal: AbortSignal.timeout(timeoutMs),
  });
  const result = {
    status: response.status,
    ok: response.status >= 200 && response.status < 300,
    finalUrl: response.url || url,
    method,
  };
  await response.body?.cancel();
  return result;
}

async function check(url) {
  try {
    let result = await request(url, "HEAD");
    if (!result.ok && [403, 405, 501].includes(result.status)) {
      result = await request(url, "GET");
    }
    return { url, ...result };
  } catch (headError) {
    try {
      const result = await request(url, "GET");
      return { url, ...result };
    } catch (getError) {
      return {
        url,
        ok: false,
        status: "ERROR",
        method: "GET",
        finalUrl: url,
        error: getError?.message || headError?.message || "Request failed",
      };
    }
  }
}

const results = [];
let next = 0;
async function worker() {
  while (next < urls.length) {
    const index = next++;
    results[index] = await check(urls[index]);
  }
}
await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, worker));

console.log(`Checked ${results.length} unique source-register URLs at ${new Date().toISOString()}\n`);
for (const result of results) {
  const status = result.status ?? "ERROR";
  const state = result.ok ? "PASS" : "FAIL";
  console.log(`[${state}] ${status} ${result.url}`);
  if (result.finalUrl && result.finalUrl !== result.url) {
    console.log(`       final: ${result.finalUrl}`);
  }
  if (result.error) console.log(`       error: ${result.error}`);
}

const failures = results.filter((result) => !result.ok);
console.log(`\nResult: ${results.length - failures.length}/${results.length} reachable; ${failures.length} failed or unverified.`);
if (failures.length > 0) process.exitCode = 1;
