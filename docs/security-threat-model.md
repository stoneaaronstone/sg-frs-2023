# Application security threat model

**Application release baseline:** v2.0.1 (published 13 December 2026; tag `v2.0.1`)  
**Main baseline before this documentation refresh:** `d932ecbf3695875cfa0648e9ac954737b30db08f`

**Document version:** 1.0  
**Document owner:** Project maintainer  
**Last reviewed:** 13 December 2026  

**Status:** preliminary design-level threat model; not a penetration-test report  
**Application:** static browser-based SG-FRS-2023 PWA  
**Scope:** repository code, browser execution, static hosting, service worker, analytics, user-initiated sharing and the feedback-only Cloudflare Pages Function

## 1. Security objectives

The application should:

- avoid collecting direct patient identifiers;
- avoid intentionally transmitting clinical inputs or calculated recommendations to the maintainer;
- render user-controlled and dynamic content safely;
- limit third-party integrations and document their purpose;
- prevent incomplete app-shell caches from being treated as a successful offline installation;
- protect repository changes and deployment workflows through least privilege and review;
- make security limitations visible to users and maintainers.

## 2. System assets and trust boundaries

| Asset | Security interest | Trust boundary |
|---|---|---|
| Clinical inputs and derived results | Confidentiality and integrity on the user's device | Browser, OS, extensions, clipboard, screenshots and device management |
| Static application code | Integrity and availability | GitHub repository, Actions workflow, Pages deployment and browser cache |
| Service-worker cache | Integrity and consistency of offline app shell | Browser storage and service-worker lifecycle |
| Public privacy/security information | Accuracy and transparency | Repository source and deployed HTML |
| Analytics measurements | Data minimisation and purpose limitation | Cloudflare beacon and analytics service |
| Public share URL | Prevent accidental inclusion of clinical content | QR, native share and clipboard actions |
| Repository credentials/workflow permissions | Prevent unauthorised code or deployment changes | GitHub account, repository rules, Actions tokens and dependencies |
| Feedback endpoint and GitHub issue token | Availability, abuse resistance and secret confidentiality | Cloudflare Pages Function, environment secret, CORS boundary and GitHub Issues API |

The browser is not a trusted execution environment for confidential patient records. Users may inspect or modify client-side code. The app has no clinical-calculation backend or patient database; a separate feedback-only endpoint sends user-entered feedback to public GitHub Issues.

## 3. Threat register

| ID | Threat scenario | Potential impact | Current controls / evidence | Residual work |
|---|---|---|---|---|
| T-01 | User enters identifiable patient information into a browser tool not designed as a patient-record system | Unintended disclosure through device, clipboard, screenshots, extensions or support reports | In-app/README/privacy warnings; no patient account or application database | User comprehension review; assess institutional device policies |
| T-02 | Dynamic clinical text is inserted as executable HTML | DOM injection / cross-site scripting in the browser | Dynamic message formatter and text-safe rendering; regression assertion that dynamic clinical messages are rendered as text | Full sink/source review and adversarial input testing |
| T-03 | A URL validator accepts a malicious URL because an allowed hostname appears as a substring | Open redirect, phishing or unsafe navigation | URL validation is expected to parse URLs and compare exact hostnames; source-level review required | Enumerate all URL sinks and test hostile userinfo, suffix, port, scheme and encoding cases |
| T-04 | Service worker installs or activates with only part of the required app shell cached | Mixed-version or broken offline application | Required asset precache contract and install tests | Device-level interrupted-network/update testing |
| T-05 | Third-party analytics is changed to capture clinical fields or custom events | Unintended clinical-data disclosure | Beacon configured for aggregate site measurement; privacy notice documents scope | Re-review network requests and configuration whenever integration changes |
| T-06 | QR/share flow includes inputs or results rather than the public URL | Disclosure through a shared image or message | Inline SVG QR and browser test asserting no QRServer request | Recheck native share and clipboard payloads after UI changes |
| T-07 | Compromised dependency or GitHub Action modifies the published app | Code compromise / supply-chain risk | Dependency automation, CodeQL, pinned Playwright/axe versions and restricted workflow permissions | Review all third-party Actions pinning, permissions, dependency alerts and provenance |
| T-08 | Public issue/report includes patient identifiers or credentials | Public disclosure | Issue-form warning and SECURITY policy | Review report workflow and moderation process |
| T-09 | Browser cache or local device is accessed by another person or malicious extension | Local exposure of user activity or copied content | Clinical values are not intentionally persisted by the app; browser/device boundary disclosed | Verify all storage writes and clipboard flows; user-facing guidance |
| T-10 | Documentation or deployed privacy notice becomes stale after data-flow change | Users rely on inaccurate privacy representation | Privacy/security docs and public privacy policy | Add change checklist and link/data-flow tests |
| T-11 | Unauthenticated feedback endpoint is abused or its GitHub token is exposed | Public issue spam, function/API resource exhaustion or repository abuse | Origin allowlist, JSON/content validation, field limits, honeypot, 32 KB streaming body cap, no-store responses, server-side token secret and a per-IP Durable Object limit of five valid submissions per rolling ten-minute window; missing limiter binding fails closed | Review token scope/rotation, monitor public issues and Cloudflare usage, and assess shared-IP usability; this is not comprehensive DDoS protection |

## 4. Security design controls

### Input and output handling

Treat all user-controlled values as untrusted. Validate types, enumerations, numeric ranges and URLs at their point of use. Render dynamic clinical messages as text unless a narrowly defined, reviewed formatting contract is used. Never construct HTML from untrusted clinical input.

### URL handling

Do not validate URLs using substring matching. Parse with the platform URL parser, enforce the expected scheme and compare the parsed hostname exactly against an explicit allowlist. Test user-info segments, deceptive suffixes, unexpected ports, encoded characters and alternate schemes.

### Service worker

Only explicitly allowlisted static app assets should be cached. Required assets must all cache before installation completes. Optional artwork must not block the app shell. Review cache-version changes together with script/style references and offline tests.

### Feedback endpoint

The feedback function accepts JSON submissions, validates category/title/details, limits request bodies to 32 KB, uses an origin allowlist and honeypot, and creates a public GitHub issue with a server-side token. Before issue creation, it calls a separate Cloudflare Durable Object that permits five valid submissions per client IP in each rolling ten-minute window. The Pages Function trusts only Cloudflare's `CF-Connecting-IP` header, hashes the address with SHA-256 for the object name, and does not persist the raw address. The endpoint remains unauthenticated: the limit is not comprehensive DDoS protection and multiple source IPs can bypass it. Users sharing one public IP share the same allowance. Missing binding or client-IP metadata causes a 503 fail-closed response. Keep the GitHub token in the platform secret store, scope it to the minimum required issue-creation permission and rotate it if exposure is suspected.

### Third-party services

Document every external request, provider, purpose, payload and data category. Analytics must not be configured to receive clinical values, recommendations or patient identifiers. Feedback text is public and may contain user-supplied data; the UI warns users to submit synthetic examples only. Re-test the network behaviour after any integration change.

### Repository and CI

Use least-privilege workflow permissions, review third-party Actions and dependency updates, protect repository secrets, require regression checks and inspect CodeQL findings. Do not treat a successful static analysis run as proof of security.

## 5. Verification plan

Security verification should include:

- source-to-sink review of all dynamic HTML, URL, clipboard, share and network operations;
- adversarial tests for URL parsing and allowlist enforcement;
- inspection of analytics beacon requests and payloads;
- checks that QR/native share payloads contain only the public app URL;
- service-worker partial-cache and update-failure tests;
- review of Actions permissions, dependency pinning and secret exposure;
- private vulnerability-reporting process review.

Record the exact commit, test method, inputs, observed result, reviewer and unresolved issue. Do not claim penetration testing or security certification without a separate completed engagement and report.

## 6. Incident and vulnerability handling

Follow [SECURITY.md](../SECURITY.md). Use synthetic reproduction values. Never put patient information, access tokens, credentials, private keys or confidential institutional material into public issues or logs.

## 7. Limitations

This threat model is preliminary and implementation-derived. It is not a complete security risk assessment, penetration-test report, privacy impact assessment, formal certification or guarantee of security. The client-side architecture cannot protect information from compromise of the user's device, browser, operating system, extensions or network.
