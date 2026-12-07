# Application architecture

**Application:** SG-FRS-2023  
**Published release:** v1.9.4  
**Runtime:** static browser application; no application server

## System structure

The application is a static Progressive Web App. `index.html` owns the page markup, central application state, DOM input collection, workflow orchestration and rendering. `styles.css` owns the main presentation layer. Calculation, decision and view-model helpers are extracted into `src/*.js`.

| Area | Responsibility |
|---|---|
| `index.html` | UI, state orchestration, validation, DOM updates, progressive disclosure and workflow coordination |
| `styles.css` | Responsive layout, component styling and themes |
| `src/*.js` | Deterministic calculations, clinical decision helpers, state-transition helpers, view models and summary formatting |
| `sw.js` | Navigation handling, app-shell precache, offline fallback and cache lifecycle |
| `manifest.json`, icons | Installable PWA metadata and artwork |
| `tests/*.test.mjs` | Node regression, source-contract and browser-supporting assertions |
| `.github/workflows/*.yml` | Regression checks and GitHub Pages deployment |

There is no patient account, application API, server-side clinical calculation service or patient database.

## Runtime flow

1. User-entered values are validated and held in page memory.
2. Deterministic helpers calculate SG-FRS, DLCN, CrCl and medication-specific boundaries.
3. Workflow orchestration applies pathway precedence and determines which sections are relevant.
4. The UI presents results, warnings, incomplete states and next-step prompts.
5. Copy/share operations occur only after explicit user interaction.

Clinical inputs and derived results are not intentionally transmitted to the maintainer. The theme preference is stored locally. The service worker caches application assets, not patient records.

## Clinical-state safeguards

- Missing or invalid numeric values are not silently treated as valid clinical measurements.
- Pending FH assessment is distinct from a negative or confirmed clinician-recorded outcome.
- Relevant source-input changes invalidate stale FH assessment state.
- Current treated LDL-C and historical untreated LDL-C remain distinct.
- Dialysis-dependent CKD is not mapped to ordinary non-dialysis CrCl bands.
- CrCl is calculated using Cockcroft–Gault for selected drug-dosing contexts; it is not eGFR and must not be used to diagnose or stage CKD.

Renal-sensitive dose options remain provisional when CrCl is unavailable. Known CrCl restrictions are applied when a valid result is entered. Exact decimal-fraction comparisons are used where floating-point rounding could affect clinical boundaries.

## Progressive disclosure

The interface reveals condition-specific content as relevant. The remaining large functions in `index.html` are DOM/state orchestration adapters. They are intentionally not split into artificial modules while their responsibilities remain tightly coupled to live DOM and workflow state. See [modularisation](./modularisation-plan.md).

## PWA caching

The current service-worker cache generation is **`sg-frs-2023-v73`**.

- Navigation and app-shell requests use network-first handling with cached fallback.
- Core application assets are required during installation; installation fails if a required stylesheet or local JavaScript module cannot be cached.
- Optional artwork and metadata assets do not block installation.
- Only explicitly allowlisted static assets use cache-first handling.
- Non-allowlisted requests remain network-only.
- Old application caches with the `sg-frs-2023-` prefix are removed during activation.

The required asset list must remain aligned with local scripts and styles referenced by the app shell. Increment the cache generation when app-shell assets change.

## External services

- **GitHub Pages:** static hosting.
- **Cloudflare Web Analytics:** aggregate site measurement; clinical input values and recommendations are not configured as analytics events.
- **QR sharing:** inline SVG generated locally; only the public application URL is encoded.
- **Clipboard/native share:** browser or operating-system capability invoked after user action.

Treat all user-entered values as untrusted input. See [privacy and security](./privacy-security.md).

## Verification

Run the Node suite with:

```bash
node --test tests/*.test.mjs
```

GitHub Actions also runs Chromium browser smoke checks and deploys the static site from `main`. See [validation](./validation.md) for the current evidence and its limits.
