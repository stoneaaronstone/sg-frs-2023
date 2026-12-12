const WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS = 5;

export class FeedbackRateLimiter {
  constructor(state) {
    this.state = state;
  }

  async fetch(request) {
    if (request.method !== "POST") {
      return new Response("Method not allowed.", {
        status: 405,
        headers: { Allow: "POST" }
      });
    }

    const now = Date.now();
    const decision = await this.state.storage.transaction(async transaction => {
      const stored = await transaction.get("submission-timestamps");
      const timestamps = Array.isArray(stored)
        ? stored.filter(timestamp => Number.isFinite(timestamp) && timestamp > now - WINDOW_MS)
        : [];

      if (timestamps.length >= MAX_SUBMISSIONS) {
        return {
          allowed: false,
          retryAfter: Math.max(1, Math.ceil((timestamps[0] + WINDOW_MS - now) / 1000))
        };
      }

      timestamps.push(now);
      await transaction.put("submission-timestamps", timestamps);
      return {
        allowed: true,
        remaining: MAX_SUBMISSIONS - timestamps.length,
        nextExpiry: timestamps[0] + WINDOW_MS
      };
    });

    if (!decision.allowed) {
      return new Response(null, {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(decision.retryAfter),
          "X-RateLimit-Limit": String(MAX_SUBMISSIONS),
          "X-RateLimit-Remaining": "0"
        }
      });
    }

    await this.state.storage.setAlarm(decision.nextExpiry);

    return new Response(null, {
      status: 204,
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Limit": String(MAX_SUBMISSIONS),
        "X-RateLimit-Remaining": String(decision.remaining)
      }
    });
  }

  async alarm() {
    const now = Date.now();
    const nextExpiry = await this.state.storage.transaction(async transaction => {
      const stored = await transaction.get("submission-timestamps");
      const timestamps = Array.isArray(stored)
        ? stored.filter(timestamp => Number.isFinite(timestamp) && timestamp > now - WINDOW_MS)
        : [];

      if (!timestamps.length) {
        await transaction.delete("submission-timestamps");
        return null;
      }

      await transaction.put("submission-timestamps", timestamps);
      return timestamps[0] + WINDOW_MS;
    });

    if (nextExpiry === null) {
      await this.state.storage.deleteAlarm();
    } else {
      await this.state.storage.setAlarm(nextExpiry);
    }
  }
}

// The namespace is intended to be called only through the Pages binding.
// Do not expose a public HTTP route for rate-limit operations.
export default {
  fetch() {
    return new Response("Not found.", { status: 404 });
  }
};
