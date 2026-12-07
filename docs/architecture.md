# Application architecture

**Applies to:** SG-FRS-2023 v1.9.4  
**Deployment:** GitHub Pages from `main`  
**Runtime:** browser; no application server

## 1. System overview

The application is a static progressive web app (PWA). Its core is a single-page `index.html` containing the markup, application state, DOM orchestration and client-side rendering. The main stylesheet is maintained separately in `styles.css`. Pure calculation and decision helpers are loaded from `src/` as classic scripts and exposed through narrow global APIs. Supporting files provide the web-app manifest, service worker, icons, privacy notice and static documentation.

| Component | Responsibility |
|---|---|
| `index.html` | UI, clinical state, DOM input collection, validation, progressive disclosure, pathway-specific presentation and DOM snapshot collection for summary actions |
| `styles.css` | Main application styles, responsive layouts and light/dark theme presentation |
| `src/*.js` | Pure calculation and decision helpers; deterministic presentation helpers for clinical summaries, exclusion-status flags, selected-treatment summaries and clinical-message markup-to-text formatting and SG-FRS applicability / pending-FH exclusion resolution and LDL-C/FH/GAC alert finding resolution (presentation wording remains in the app) and CrCl calculator-context resolution (PR #86) and progressive-disclosure view-model decisions (PR #89, merged; DOM reads and updates remain in the app); SG-FRS, DLCN, renal calculations and dose rules, statin interactions / intensity, statin renal dose selection, CrCl, treatment-proposal, FH-assessment and dialysis/CKD state transitions, ACE targets, TG classification / routing, FH disclosure, theme resolution, number formatting and lipid pathway precedence |
| `manifest.json` | Installable PWA metadata and icon declarations |
| `sw.js` | App-shell refresh, offline fallback, static-asset caching and connectivity status |
| `icon*.svg`, generated PNGs and favicons | Browser, installed-app and share-preview artwork |
| `privacy.html` | User-facing data-handling notice |
| `tests/*.test.mjs` | Node.js regression and source-to-implementation assertions |
| `.github/workflows/*.yml` | Regression checks and GitHub Pages deployment |

There is no application API, patient database, account system or server-side calculation service.

## 2. Runtime data flow

1. The clinician enters demographic, clinical and laboratory inputs.
2. Input handlers validate values and update the in-memory application state.
3. Pure calculation helpers derive SG-FRS points, DLCN domains, CrCl fractions, risk bands and medication-specific boundaries.
4. Workflow functions apply pathway precedence and progressive disclosure.
5. The UI renders results, warnings, incomplete states and next-step prompts.
6. Copy / share actions run only after explicit user interaction.

Clinical values are not intentionally sent to the application maintainer. The theme preference is stored locally. The service worker caches the static application shell and allowlisted assets, not patient input records.

## 3. Clinical state and calculation design

The application uses a central state object for inputs and exclusions. Derived outputs are recalculated when source inputs change. Important design controls include:

- Invalid or missing numeric inputs are not silently converted into valid clinical values.
- A pending FH assessment pauses SG-FRS; a clinician-recorded outcome controls the transition.
- A negative FH assessment is invalidated when relevant source inputs change.
- Confirmed FH is a clinician-recorded outcome, not an automatic consequence of a score or genetic checkbox.
- Current treated LDL-C and historical untreated LDL-C are kept distinct. Historical LDL-C has separate GAC-report verification and DLCN untreated-status controls.
- Dialysis-dependent CKD is not treated as an ordinary non-dialysis CrCl band.

### Exact renal boundaries

JavaScript floating-point values can round decimal inputs around a clinical threshold. The CrCl workflow therefore retains an exact decimal-fraction representation alongside the display value and band. Pitavastatin's 15 and 60 mL/min boundaries use exact fraction comparisons in dose selection, current-regimen safety and treatment optimisation.

Missing or invalid CrCl does not block the usual dose shortlist or treatment-optimisation pathway. Renal-sensitive options are displayed provisionally with an explicit caveat; known CrCl-based restrictions are applied when a valid result is available. Dialysis handling uses the dialysis-specific product information where available and does not reuse non-dialysis bands.

CrCl is calculated with Cockcroft–Gault for the selected drug-dosing use case. It is not eGFR and is not used to diagnose or stage CKD.

## 4. Progressive disclosure and accessibility

The interface reveals condition-specific sections only when relevant, while preserving a manual FH / DLCN entry path for clinical suspicion or historical LDL-C when current LDL-C is unavailable.

Accessibility-related implementation includes labelled workflow navigation, form labels/fieldsets, selected live regions, reduced-motion handling and responsive input layouts. The preliminary source-level review identified missing skip navigation, incomplete semantic heading coverage, inconsistent authored focus styling and a contrast issue. Candidate PR #12 adds a skip link, global focus-visible styling, semantic workflow headings, a corrected endpoint-note colour and axe-core scans; real keyboard, screen-reader, zoom/reflow and device verification remain outstanding. See [accessibility audit](./accessibility-audit.md).

## 5. PWA and caching

The service worker uses cache **`sg-frs-2023-v69`**.

- Network-first handling is used for app-shell navigation and `index.html`.
- A successful network response refreshes both root and index cache entries.
- A cached app shell is used when the network is unavailable or the request fails.
- Only explicitly allowlisted static assets use cache-first handling.
- Other navigations and non-allowlisted GET requests remain network-only.
- Old application caches with the `sg-frs-2023-` prefix are removed during activation.

The `?v=1.9.11` query on icon and manifest assets is an asset-revision marker, separate from the application release version. Increment the service-worker cache version whenever a release changes the app shell or cached static resources.

## 6. External services and trust boundaries

The app uses:
- **GitHub Pages** for static hosting.
- **Cloudflare Web Analytics** for aggregate site measurement; no calculator values or generated recommendations are configured as analytics events.
- The Share dialog renders its QR code locally as inline SVG; it does not send patient inputs or summaries to a QR service.
- Browser / operating-system clipboard and native-share APIs after explicit user action.

Treat all user-entered values as untrusted input. Validation occurs before clinical calculations. Do not enter identifiable patient information. See [privacy and security](./privacy-security.md).

## 7. Testing and deployment

The regression suite runs with Node.js 24:

```bash
node --test tests/*.test.mjs
```

GitHub Actions runs regression tests on pushes and pull requests. The Pages deployment workflow runs the suite again, prepares the static site and deploys from `main`. A successful feature-branch preview is not a production deployment.

Release tags and the published GitHub Release must point to the same commit that passed regression checks and the Pages deployment. See [release process](./release-process.md).


## 8. Modularisation roadmap

The application remains a single-page static implementation. The SG-FRS, DLCN, renal calculation / dose-selection, statin, ACE-target, TG-classification / routing, FH-disclosure, theme, clinical-number-formatting and lipid-pathway-precedence helpers are external modules; selected CrCl, treatment-proposal, FH-assessment, dialysis/CKD and SG-FRS applicability state transitions are also extracted. Progressive-disclosure visibility and FH-panel presentation decisions are resolved by `src/progressive-disclosure-view-model.js` (PR #89); DOM reads, state synchronization and updates remain in `index.html`. Main application CSS now lives in `styles.css`. Clinical-summary text assembly lives in `src/clinical-summary.js`; exclusion-status flag resolution lives in `src/exclusion-status-resolver.js`; selected-treatment summary formatting lives in `src/selected-treatment-summary.js`; clinical-message markup-to-text formatting lives in `src/clinical-message-text.js`. The app still owns DOM collection, validation, value formatting, timestamp generation, summary snapshot construction and all exclusion-status DOM/accessibility updates. Most state orchestration, target-specific rendering, renal invalidation side effects, treatment wording and accessibility-related UI updates remain in the inline application script. Further extraction should follow stable dependency boundaries and preserve clinical behaviour, with characterization tests and output parity required at each step. See [modularisation plan](./modularisation-plan.md).
