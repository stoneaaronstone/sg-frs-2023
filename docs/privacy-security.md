# Privacy and security

**Application:** SG-FRS-2023  
**Application release baseline:** v2.0.0 (published 9 December 2026; tag `v2.0.0`)  
**Current main maintenance baseline:** `8de297df7e5f595cc6672c4555866233310a2c62`  
**Public notice:** [privacy notice](https://stoneaaronstone.github.io/sg-frs-2023/privacy.html)

## Data flows

The application runs in the user's browser. It has no patient account, application API, server-side calculation service or patient database.

| Information or action | Processing location | Intended transmission |
|---|---|---|
| Clinical/demographic inputs | Browser memory | Not sent to maintainer |
| Calculated scores and prompts | Browser memory | Not sent to maintainer |
| Theme preference | Browser local storage | Not sent to maintainer |
| Aggregate site measurement | Cloudflare Web Analytics | Analytics data only; clinical inputs are not configured as events |
| QR share image | Generated locally as inline SVG | No QR image-provider request |
| Shared QR content | Public application URL only | Contains no patient inputs or results |
| Clipboard/native share | Browser or operating system | Only after explicit user action |

Do not enter patient names, NRIC/FIN numbers, dates of birth, contact details, medical-record numbers or other identifiable information. Browser-memory processing is not a patient-record system and does not guarantee that a device, browser extension, operating system or network is secure.

## Security boundaries

- **Client-side execution:** all clinical logic executes in the browser. Users can inspect and modify client-side code; it is not a trusted server-side enforcement boundary.
- **Input handling:** validate numeric ranges, enumerations and URLs before use. Never rely on substring matching to validate a URL host; parse the URL and compare the exact hostname against an explicit allowlist.
- **Service worker:** required app-shell assets must be cached before activation. Optional artwork must not determine whether the application shell is complete. Cache only explicitly allowlisted static assets.
- **Third-party services:** GitHub Pages hosts static files; Cloudflare Web Analytics provides aggregate measurement. The QR code is generated locally and does not call QRServer or another QR image service.
- **Repository and CI:** protect secrets, review dependency alerts, use least-privilege workflow permissions and investigate CodeQL / dependency findings before release.

## Reporting

Use the repository's [security policy](../SECURITY.md) and private vulnerability reporting where available. Submit synthetic reproduction steps only. Never disclose patient information, credentials, access tokens, private keys or confidential institutional material in an issue.

## Limitations

This document is a data-flow and security-boundary description, not a penetration-test report or formal security certification. No claim is made that the application, hosting platform, browser or user device is free of vulnerabilities. Security review does not establish clinical validity or regulatory approval.
