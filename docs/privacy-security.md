# Privacy and security model

**Document:** Product privacy/security overview  
**Applies to:** Current browser-based application  
**Reviewed:** 3 December 2026

## 1. Data-flow summary

The application is a static client-side calculator. In the current design, calculator inputs are processed in the browser; there is no project-managed application backend, user account or patient-record database.

The project does not intentionally transmit calculator values to a maintainer-controlled server. This does not mean that the browser, operating system, network, hosting provider or optional services process no technical metadata.

## 2. Data categories

| Category | Current handling | Limitation |
|---|---|---|
| Clinical values entered into calculator | Processed locally in browser | Do not enter patient identifiers; not a medical-record system |
| Appearance preference | May be stored in browser local storage | Clearing site data may reset preference |
| Application resources | May be cached by service worker | Cached files are not a patient-record backup |
| Hosting request metadata | GitHub Pages may process technical request data | Governed by GitHub's policies |
| Voluntary issue reports | Submitted to GitHub; public by default | Synthetic examples only; never include patient information |

The user-facing policy is `privacy.html`. Reconcile it with this engineering summary whenever data flows change.

## 3. Security boundaries

The current application has no user authentication, authorisation model or server-side patient-data store. Security controls focus on:
- limiting the deployed artifact to intended static files;
- preventing accidental inclusion of secrets or patient information;
- maintaining a reviewable Git history;
- running regression checks on pushes and pull requests;
- limiting GitHub Actions permissions to workflow requirements;
- keeping the dependency footprint small; and
- providing private vulnerability reporting where GitHub enables it.

A static client-side architecture reduces some backend risks but does not make the application or device inherently secure.

## 4. User responsibilities

- Do not enter names, NRIC/FIN numbers, contact details or other identifying information.
- Do not use the application to store or transmit patient records.
- Verify device and browser suitability under institutional policy.
- Use current authoritative clinical sources and local protocols.
- Do not submit patient-identifiable screenshots or examples in public issues.

## 5. Third-party services

The Share App dialog can request a QR image from the external QR Server service. The request contains only the public application URL; the provider may receive standard connection metadata such as the visitor's IP address. The QR image is loaded only when the user opens the dialog. Native sharing and copy-link actions share only the public app URL.

Cloudflare Web Analytics is planned but is not active in the current build. No analytics beacon is loaded until a site-specific token is configured and this privacy notice is updated to describe the final configuration.

GitHub Pages hosts the static website. GitHub Issues may be used for voluntary feedback. These services may process technical and account information under their own policies. The project currently does not include an analytics or advertising SDK; any future third-party integration requires privacy/security review and updated disclosure before use.

## 6. Vulnerability reporting

Follow [SECURITY.md](../SECURITY.md). Do not publish exploit details for an unpatched vulnerability in a public issue. Provide reproduction steps using synthetic data only.

## 7. Change triggers

Re-review this document and the public privacy notice before adding analytics, advertising, crash reporting, accounts, cloud sync, APIs, external AI/clinical services, payment providers, telemetry linked to individual users or a separately distributed native mobile application.

## 8. Limitations

This is a product-level description, not a penetration-test report, formal threat model, privacy impact assessment, legal opinion or guarantee of security. No independent assessment of those types is claimed.
