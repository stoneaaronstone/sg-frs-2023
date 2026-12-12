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
    const windowStart = Math.floor(now / WINDOW_MS) * WINDOW_MS;
    const windowEnd = windowStart + WINDOW_MS;

    const decision = await this.state.storage.transaction(async transaction => {
      const current = await transaction.get("submission-window");
      const active = current && current.windowStart === windowStart
        ? current
        : { windowStart, count: 0 };

      if (active.count >= MAX_SUBMISSIONS) {
        return {
          allowed: false,
          retryAfter: Math.max(1, Math.ceil((windowEnd - now) / 1000))
        };
      }

      const count = active.count + 1;
      await transaction.put("submission-window", { windowStart, count });
      return {
        allowed: true,
        remaining: MAX_SUBMISSIONS - count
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

    // Remove the per-IP counter after its window expires. The alarm is
    // refreshed on allowed requests and does not store the client's IP.
    await this.state.storage.setAlarm(windowEnd);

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
    await this.state.storage.deleteAll();
  }
}

// The namespace is intended to be called only through the Pages binding.
// Do not expose a public HTTP route for rate-limit operations.
export default {
  fetch() {
    return new Response("Not found.", { status: 404 });
  }
};
