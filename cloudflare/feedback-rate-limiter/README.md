# Cloudflare feedback rate limiter

This Worker provides a small, per-client-IP abuse control for the feedback-only Pages Function. It does not host the SG-FRS application and does not change clinical calculations.

## Policy

- Allow **5 valid feedback submissions per IP in any rolling 10-minute period**.
- Return HTTP 429 with a `Retry-After` header when the allowance is exceeded.
- Store only the recent submission timestamps in a Durable Object keyed by a SHA-256 digest of Cloudflare's `CF-Connecting-IP` value. The raw IP address is not stored.
- Expire old timestamps using a Durable Object alarm.
- Fail closed: if the Pages Function has no rate-limiter binding or Cloudflare does not provide the client-IP header, feedback submission returns HTTP 503 and does not create a GitHub issue.

This is a basic issue-spam control, not comprehensive DDoS protection or identity verification. Users behind the same public IP share one allowance.

## Deploy and bind

The Durable Object must be deployed as a separate Worker; it cannot be created inside the Pages project. Cloudflare's Pages Functions documentation describes this separate-worker requirement and the dashboard binding flow: https://developers.cloudflare.com/pages/functions/bindings/

1. From the repository root, deploy the Worker:

   ```bash
   npx wrangler deploy --config cloudflare/feedback-rate-limiter/wrangler.toml
   ```

   The Wrangler migration creates the SQLite-backed Durable Object class and namespace for the Worker named `sg-frs-feedback-rate-limiter`.

2. Open **Cloudflare Dashboard → Workers & Pages → your Pages project → Settings → Bindings**.

3. Add a **Durable Object** binding for the production environment:
   - Variable name: `FEEDBACK_RATE_LIMITER`
   - Durable Object namespace: the `FeedbackRateLimiter` namespace created by `sg-frs-feedback-rate-limiter`.

4. Save the binding and redeploy the Pages project so the binding is available to the Function.

5. Keep the existing `GITHUB_ISSUE_TOKEN` secret configured on the Pages project. This change does not replace, expose or require rotating that token.

6. Only after the Worker is deployed and the production binding is active, deploy the updated `functions/api/feedback.js` code. If you use Pages preview deployments, configure a separate preview namespace/binding before testing the Function in preview; do not unintentionally share production rate-limit counters with previews.

## Verification after deployment

- Submit one valid synthetic feedback report: expect HTTP 201 and a GitHub issue.
- Submit five valid reports from the same client IP within ten minutes: all should be accepted.
- Submit a sixth from that same IP before the oldest submission expires: expect HTTP 429 and a `Retry-After` response header.
- After the oldest request has aged out of the rolling ten-minute window, a new submission should be accepted.
- Temporarily verify in a non-production environment that a missing binding returns HTTP 503 rather than bypassing the limiter.
- Confirm the GitHub token remains a Cloudflare secret and is never placed in source control or client-side code.

Do not test by creating repeated public issues in the production repository. Use a preview environment or a dedicated test repository.
