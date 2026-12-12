const ALLOWED_ORIGINS = new Set([
  "https://stoneaaronstone.github.io",
  "https://sg-frs-2023.pages.dev"
]);
const MAX_REQUEST_BYTES = 32 * 1024;
const ALLOWED_CATEGORIES = ["bug", "clinical", "suggestion", "other"];

function originAllowed(origin) {
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const url = new URL(origin);
    return url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname);
  } catch {
    return false;
  }
}

function reply(data, status, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers
    }
  });
}

export async function onRequestOptions({ request }) {
  const origin = request.headers.get("Origin") || "";
  const headers = {
    Vary: "Origin",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Cache-Control": "no-store"
  };
  if (originAllowed(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return new Response(null, { status: 204, headers });
}

async function checkFeedbackRateLimit(request, env) {
  if (!env?.FEEDBACK_RATE_LIMITER) {
    return { ok: false, status: 503 };
  }

  // Cloudflare supplies this header at the edge. Do not fall back to
  // client-controlled X-Forwarded-For values.
  const clientIp = request.headers.get("CF-Connecting-IP")?.trim();
  if (!clientIp) return { ok: false, status: 503 };

  // Use a one-way digest as the Durable Object name; do not persist raw IPs.
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(clientIp)
  );
  const key = Array.from(new Uint8Array(digest), byte =>
    byte.toString(16).padStart(2, "0")
  ).join("");

  const id = env.FEEDBACK_RATE_LIMITER.idFromName(key);
  const stub = env.FEEDBACK_RATE_LIMITER.get(id);
  const response = await stub.fetch("https://feedback-rate-limit.internal/check", {
    method: "POST"
  });

  if (response.status === 429) {
    return {
      ok: false,
      status: 429,
      retryAfter: response.headers.get("Retry-After") || "600"
    };
  }
  if (!response.ok) return { ok: false, status: 503 };
  return { ok: true };
}

async function readBodyWithinLimit(request) {
  const declaredLength = Number(request.headers.get("Content-Length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_REQUEST_BYTES) {
    const error = new Error("Request body too large.");
    error.status = 413;
    throw error;
  }

  const reader = request.body?.getReader();
  if (!reader) return "";

  const chunks = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > MAX_REQUEST_BYTES) {
      try {
        await reader.cancel();
      } catch {
        // The request is already being rejected; cancellation is best-effort.
      }
      const error = new Error("Request body too large.");
      error.status = 413;
      throw error;
    }
    chunks.push(value);
  }

  const bodyBytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bodyBytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bodyBytes);
}

function metadataValue(value) {
  return value.trim().slice(0, 1000).replace(/[`\r\n]/g, " ");
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin") || "";
  const cors = { Vary: "Origin", "Cache-Control": "no-store" };
  if (originAllowed(origin)) cors["Access-Control-Allow-Origin"] = origin;
  if (origin && !originAllowed(origin)) {
    return reply({ ok: false, error: "Origin not allowed." }, 403, cors);
  }

  const contentType = request.headers.get("Content-Type") || "";
  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    return reply({ ok: false, error: "Content-Type must be application/json." }, 415, cors);
  }

  let bodyText;
  try {
    bodyText = await readBodyWithinLimit(request);
  } catch (error) {
    if (error?.status === 413) {
      return reply({ ok: false, error: "Request body exceeds the 32 KB limit." }, 413, cors);
    }
    return reply({ ok: false, error: "Request body could not be read." }, 400, cors);
  }

  let body;
  try {
    body = JSON.parse(bodyText);
  } catch {
    return reply({ ok: false, error: "Request body must be valid JSON." }, 400, cors);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return reply({ ok: false, error: "Invalid request body." }, 400, cors);
  }
  if (typeof body.website === "string" && body.website.trim()) {
    return reply({ ok: true }, 200, cors);
  }

  const category = typeof body.category === "string" ? body.category.trim() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const details = typeof body.details === "string" ? body.details.trim() : "";
  const fields = {};

  if (!ALLOWED_CATEGORIES.includes(category)) fields.category = "Choose a valid category.";
  if (!title) fields.title = "Title is required.";
  else if (title.length > 120) fields.title = "Title must be 120 characters or fewer.";
  if (!details) fields.details = "Details are required.";
  else if (details.length > 4000) fields.details = "Details must be 4000 characters or fewer.";

  if (Object.keys(fields).length) {
    return reply({ ok: false, error: "Please correct the highlighted fields.", fields }, 400, cors);
  }
  if (!env?.GITHUB_ISSUE_TOKEN) {
    return reply({ ok: false, error: "Direct feedback is unavailable. Please use Open on GitHub instead." }, 503, cors);
  }

  let rateLimit;
  try {
    rateLimit = await checkFeedbackRateLimit(request, env);
  } catch {
    rateLimit = { ok: false, status: 503 };
  }
  if (!rateLimit.ok) {
    if (rateLimit.status === 429) {
      return reply(
        { ok: false, error: "Too many feedback submissions. Please try again later." },
        429,
        { ...cors, "Retry-After": rateLimit.retryAfter }
      );
    }
    return reply(
      { ok: false, error: "Feedback is temporarily unavailable. Please use Open on GitHub instead." },
      503,
      cors
    );
  }

  const metadata = [
    ["Page URL", body.pageUrl],
    ["App version", body.appVersion],
    ["User agent", body.userAgent]
  ]
    .filter(([, value]) => typeof value === "string" && value.trim())
    .map(([label, value]) => "- **" + label + ":** `" + metadataValue(value) + "`")
    .join("\n");

  const labels = {
    bug: ["bug"],
    clinical: ["question"],
    suggestion: ["enhancement"],
    other: ["question"]
  };
  const issueBody = [
    "> Submitted via the in-app no-login feedback form.",
    "",
    "**Category:** " + category,
    "",
    "## Details",
    details,
    "",
    "## Submission metadata",
    metadata || "- Not provided"
  ].join("\n");

  let response;
  try {
    response = await fetch("https://api.github.com/repos/stoneaaronstone/sg-frs-2023/issues", {
      method: "POST",
      headers: {
        "User-Agent": "sg-frs-2023-feedback",
        "Accept": "application/vnd.github+json",
        "Authorization": "Bearer " + env.GITHUB_ISSUE_TOKEN,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        title: "[In-app feedback] " + title,
        body: issueBody,
        labels: labels[category]
      })
    });
  } catch {
    return reply({ ok: false, error: "Submission failed. Please use Open on GitHub." }, 502, cors);
  }

  if (!response.ok) {
    return reply({ ok: false, error: "GitHub could not accept feedback. Please use Open on GitHub." }, 502, cors);
  }

  const issue = await response.json();
  return reply({ ok: true, issueNumber: issue.number, issueUrl: issue.html_url }, 201, cors);
}

export async function onRequest({ request, env }) {
  if (request.method === "OPTIONS") return onRequestOptions({ request, env });
  if (request.method === "POST") return onRequestPost({ request, env });
  return reply({ ok: false, error: "Method not allowed." }, 405, { Allow: "POST, OPTIONS" });
}

export default { onRequest };
