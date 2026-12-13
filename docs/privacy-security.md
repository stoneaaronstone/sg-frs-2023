# Privacy and security

**Application:** SG-FRS-2023  
**Application release baseline:** v2.0.1 (published 13 December 2026; tag `v2.0.1`)  
**Main baseline before this documentation refresh:** `d932ecbf3695875cfa0648e9ac954737b30db08f`  
**Public notice:** [privacy notice](https://stoneaaronstone.github.io/sg-frs-2023/privacy.html)

## Data flows

The application runs in the user's browser and has no patient account, clinical-calculation API, server-side scoring service or patient database. It does have one feedback-only API endpoint: when the user explicitly submits the no-login feedback form, a Cloudflare Pages Function creates a public GitHub issue.

| Information or action | Processing location | Intended transmission |
|---|---|---|
| Clinical/demographic inputs | Browser memory | Not sent to maintainer |
| Calculated scores and prompts | Browser memory | Not sent to maintainer |
| Theme preference | Browser local storage | Not sent to maintainer |
| Aggregate site measurement | Cloudflare Web Analytics | Analytics data only; clinical inputs are not configured as events |
| QR share image | Generated locally as inline SVG | No QR image-provider request |
| Shared QR content | Public application URL only | Contains no patient inputs or results |
| Clipboard/native share | Browser or operating system | Only after explicit user action |
| No-login feedback form | Browser → Cloudflare Pages Function → GitHub Issues API | Category, title, free-text details, page URL, app version and user-agent; the calculator does not attach clinical inputs or calculated results automatically. The resulting issue is public. |

Do not enter patient names, NRIC/FIN numbers, dates of birth, contact details, medical-record numbers or other identifiable information. Browser-memory processing is not a patient-record system and does not guarantee that a device, browser extension, operating system or network is secure.

## Security boundaries

- **Client-side execution:** all clinical logic executes in the browser. Users can inspect and modify client-side code; it is not a trusted server-side enforcement boundary.
- **Input handling:** validate numeric ranges, enumerations and URLs before use. Never rely on substring matching to validate a URL host; parse the URL and compare the exact hostname against an explicit allowlist.
- **Service worker:** required app-shell assets must be cached before activation. Optional artwork must not determine whether the application shell is complete. Cache only explicitly allowlisted static assets.
- **Feedback endpoint:** the user-initiated feedback-only API accepts JSON, enforces field validation and a 32 KB request-body limit, applies an origin allowlist and honeypot, and uses a server-side GitHub token to create a public issue. A separate Cloudflare Durable Object applies a rolling-window limit of five valid submissions per client IP per ten minutes. The Pages Function uses Cloudflare's `CF-Connecting-IP` header, hashes the address with SHA-256 before using it as the Durable Object name, and does not store the raw address. CORS is not authentication; IP-based limits can be bypassed across multiple addresses and may affect users sharing one public IP.
- **Third-party services:** GitHub Pages hosts static files; Cloudflare Pages hosts the feedback function; GitHub Issues receives the submitted feedback; Cloudflare Web Analytics provides aggregate measurement. The QR code is generated locally and does not call QRServer or another QR image service.
- **Repository and CI:** protect secrets, review dependency alerts, use least-privilege workflow permissions and investigate CodeQL / dependency findings before release.

## Reporting

Use the repository's [security policy](../SECURITY.md) and private vulnerability reporting where available. Submit synthetic reproduction steps only. Never disclose patient information, credentials, access tokens, private keys or confidential institutional material in an issue.

## Limitations

Feedback submitted through the no-login form is intentionally public as a GitHub issue. Users must submit synthetic examples only and must not include patient identifiers, medical records, credentials or confidential institutional details. The rate limiter reduces repeated issue creation from one IP but is not comprehensive DDoS protection, CAPTCHA, identity verification or abuse monitoring. Users sharing a public IP may share the same allowance. The limiter is enforced only when the Durable Object binding is configured; if the binding or Cloudflare client-IP header is unavailable, the function fails closed with HTTP 503 rather than creating an unthrottled issue.
 
This document is a data-flow and security-boundary description, not a penetration-test report or formal security certification. No claim is made that the application, hosting platform, browser or user device is free of vulnerabilities. Security review does not establish clinical validity or regulatory approval.
