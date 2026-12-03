# System architecture

**Document:** Software architecture overview  
**Applies to:** published v1.9.3 release and deployed post-release `main` build (`ce28b97`, 3 December 2026)  
**Reviewed:** 3 December 2026

## 1. System context

SG-FRS-2023 is a static, client-side web application delivered through GitHub Pages. The browser downloads the application shell and executes the calculator locally. There is no project-managed application server, account system, authentication layer or patient-record backend.

```mermaid
flowchart TD
  Clinician[Healthcare professional] --> Browser[Browser / installed PWA]
  Browser -->|HTTPS requests| Pages[GitHub Pages static hosting]
  Pages -->|HTML, manifest, service worker, assets| Browser
  Browser --> Logic[Client-side calculation and workflow logic]
  Logic --> UI[Clinical prompts and calculated outputs]
  Browser <--> Cache[Service-worker application-shell cache]
  Browser -->|Page/performance beacon| Analytics[Cloudflare Web Analytics]
  Browser -->|Voluntary issue report| Issues[GitHub Issues]
```

This is a logical architecture view, not a network trace. Browser, operating-system and hosting-provider telemetry is outside the calculator's own clinical logic.

## 2. Runtime components

| Component | Responsibility |
|---|---|
| `index.html` | Application UI, styling, client-side calculations, validation and workflow state |
| `manifest.json` | PWA metadata, launch behaviour, theme and icon declarations |
| `sw.js` | Install precache, cache lifecycle, fetch strategy and offline fallback |
| `icon.svg`, `icon-maskable.svg`, `favicon.svg`, `social-preview.svg` | Canonical project artwork |
| `.github/workflows/test.yml` | Node.js regression suite |
| `.github/workflows/deploy.yml` | Static asset preparation and GitHub Pages deployment |
| `tests/regression.test.mjs` | Deterministic software and clinical-rule regression assertions |

### Runtime boundaries

- Clinical values are entered and processed in the browser.
- The application does not intentionally transmit calculator inputs to a maintainer-controlled server.
- The service worker caches application resources, not a server-side patient chart.
- The Cloudflare Web Analytics beacon measures aggregate page views and browser-performance metrics; it is not configured to read or transmit calculator fields.
- Voluntary GitHub issue submissions are handled by GitHub and may be public.
- Appearance preference is a local presentation setting, not a clinical record.

## 3. Clinical calculation boundary

The product combines deterministic calculations and source-derived rules with a user-facing workflow. Principal domains include SG-FRS-2023 point assignment and risk lookup; pathway eligibility and precedence; DLCN scoring; LDL-C target and treatment-status interpretation; selected statin dose/renal and interaction prompts; Cockcroft–Gault CrCl; and triglyceride/fenofibrate prompts.

The application is not a general-purpose clinical rules engine. A rule not represented in the current implementation must not be assumed to have been evaluated. See [Clinical workflow](./clinical-workflow.md) and [Sources](../SOURCES.md).

## 4. State and persistence

The product is designed for browser-local use. Explicit appearance preference may be persisted locally; calculator state must not be treated as durable patient-record storage. Browser refresh, storage clearing, service-worker updates or reinstall behaviour may affect local settings.

Do not use browser storage as a substitute for an approved clinical record. Do not enter identifiable patient information.

## 5. PWA and cache lifecycle

The PWA uses:
- `manifest.json` for install metadata;
- a service worker for application-shell precaching and offline fallback;
- a versioned cache name in `sw.js`; and
- versioned icon URLs to encourage browser and launcher refresh.

The service-worker cache identifier is an implementation detail, not the clinical application version. When a cached asset changes, update the cache generation and precache list in the same change. Every manifest asset must exist in the deployed artifact.

### Generated raster assets

The Pages workflow uses `librsvg2-bin` and ImageMagick to derive:
- `favicon-48.png` and `favicon.ico`;
- `apple-touch-icon.png`;
- `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`; and
- `social-preview.png`.

SVG remains the canonical artwork. Raster files are generated during site preparation and uploaded in the Pages artifact. A green deployment verifies that the build/deploy job completed; it does not prove how every browser, launcher or social platform renders or caches the assets.

## 6. Build and deployment

### Regression workflow

`.github/workflows/test.yml` runs on pushes, pull requests and manual dispatch. It configures Node.js 24 and runs:

```bash
node --test tests/*.test.mjs
```

### Pages workflow

`.github/workflows/deploy.yml` runs on pushes to `main` and manual dispatch. It prepares a static `_site` directory, rasterises artwork, uploads the Pages artifact and deploys it.

**Operational consequence:** pushing to `main` deploys the candidate. Release preparation that must not change the live site belongs on a non-`main` branch until approved.

### Deployment sequence

```mermaid
flowchart TD
  A[Commit to main] --> B[Prepare static site]
  B --> C[Generate raster assets]
  C --> D[Upload Pages artifact]
  D --> E[Deploy to GitHub Pages]
  F[Push / pull request] --> G[Node.js regression suite]
```

The deployment and test workflows are separate. Verify both against the exact commit under review.

## 7. Operational failure modes

| Failure mode | Observable impact | Required response |
|---|---|---|
| Stale service-worker cache | Older shell or assets remain visible | Verify cache generation, activation cleanup and update path |
| Missing generated image | Broken favicon, PWA icon or share preview | Inspect build output and deployed artifact |
| Manifest URL mismatch | Install UI may use fallback or stale artwork | Validate every URL, MIME type and image dimensions |
| Offline navigation failure | App shell unavailable without network | Test first-load online, repeat-load offline and update lifecycle |
| Wrong deployed ref | Live site differs from reviewed candidate | Verify deployment commit SHA and Pages URL |
| Clinical-source drift | Prompts may become outdated | Re-review source register and affected code before next release |

## 8. Architecture constraints

- Static hosting avoids a project-managed clinical-data backend.
- Calculations execute locally in the browser.
- Clinical logic remains in the application source and is covered by dependency-free regression tests.
- SVG is canonical artwork; raster variants are generated for compatibility.
- GitHub Pages deploys from `main`; release-candidate work must remain off `main` until approval.
