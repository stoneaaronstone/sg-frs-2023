# Privacy and security

**Reviewed:** 5 December 2026  
**Application:** SG-FRS-2023 v1.9.4

This document describes the application's data flows and security boundaries. The public-facing policy is [privacy.html](../privacy.html).

## 1. Data processing

The calculator runs in the user's browser. It has no patient account, application API, server-side clinical calculation service or patient database.

| Data / action | Where it is processed | Sent to the maintainer? |
|---|---|---|
| Clinical and demographic inputs | Browser memory | No, not intentionally |
| Derived risk scores and prompts | Browser memory | No, not intentionally |
| Theme preference | Browser local storage | No |
| Copy Summary | Device clipboard, after user action | No |
| Native Share / Copy App Link | Browser / operating-system share mechanism; public app URL only | No clinical values are included |
| Share-dialog QR image | QRServer request containing the public app URL only | No clinical values or patient summary are included |
| Aggregate page-view measurement | Cloudflare Web Analytics | No calculator values or clinical recommendations are configured as events |

The QR image service is `api.qrserver.com`. It receives the public application URL and ordinary request metadata, such as the requesting IP address. The app does not encode patient inputs or generated clinical summaries in the QR request.

The service worker caches the static app shell and allowlisted public assets. It does not persist patient form values as application records. The app does not intentionally transmit calculator inputs through analytics.

## 2. User responsibilities

- Do not enter patient names, NRICs, addresses, contact details, exact dates of birth or other identifying information.
- Do not use the calculator as an electronic health record or as a secure patient-record store.
- Review the generated summary before copying or sharing it. A summary may contain clinical values entered by the user.
- Protect the device, browser profile and clipboard according to the organisation's information-security policy.
- Clear the clipboard and close the session when required by local policy.

The application cannot control browser extensions, device compromise, operating-system clipboard history, screenshots, screen recording, shared-device access or a user's decision to disclose a copied summary.

## 3. Hosting and third parties

- **GitHub Pages:** static website hosting. GitHub may process standard web request and infrastructure logs.
- **Cloudflare Web Analytics:** aggregate site usage measurement. The app does not configure clinical input or recommendation events.
- **QRServer:** provides the QR image requested by the Share dialog. Only the public app URL is supplied.
- **Browser / operating system:** provides local storage, clipboard and native-share capabilities.

The privacy notice identifies these services and should be reviewed whenever an integration or data flow changes.

## 4. Security controls

- No server-side patient database or application authentication surface.
- Client-side input validation and explicit handling of missing / invalid clinical values.
- No patient-input analytics events.
- Explicit user action for copy, native share and QR display.
- Static asset allowlisting in the service worker; non-allowlisted requests are not placed in the static cache.
- Versioned service-worker caches and network-first refresh of the application shell.
- Regression checks for DOM IDs, labels, ARIA references, workflow state transitions and privacy-sensitive share behaviour.

These controls reduce specific risks; they do not constitute a security certification.

## 5. Known limitations

The project does not claim:
- A penetration test or independent security assessment.
- A formal threat model reviewed by an external security team.
- WCAG accessibility-conformance certification.
- A formal HSA classification determination or legal opinion.
- A guarantee that every browser extension, device, network or third-party service behaves securely.

The app is a public static website. Do not use it to store, transmit or manage identifiable patient information.

## 6. Incident and vulnerability reporting

Follow the reporting instructions in [SECURITY.md](../SECURITY.md). Do not publish patient data, credentials or exploitable details in a public issue. Include the affected version, browser / device context and a reproducible description using synthetic data only.
