# Application architecture

**Document version:** 2.0.1  
**Document owner:** Project maintainer  
**Last reviewed:** 13 December 2026  

**Application:** SG-FRS-2023 Calculator & ACE Lipid Guide  
**Published release:** v2.0.1 (13 December 2026; tag `v2.0.1`)  
**Main baseline before this documentation refresh:** `d932ecbf3695875cfa0648e9ac954737b30db08f` (PR #275 closeout; application code remains identified by release tag `59be9e4150fdbe494b35f1c83dec75f19ccb068a`)  
**Runtime model:** static browser application / Progressive Web App  
**Architecture status:** implementation-derived description; review against code whenever the module graph changes

## 1. System context

The application is a static client-side tool hosted on GitHub Pages. The browser loads the HTML document, stylesheet and ordered local JavaScript files. Clinical calculations, workflow decisions and rendering execute in the browser.

There is no application server, patient account, application API, server-side clinical calculation service or patient database. Hosting and analytics providers may process technical/aggregate site information under their own terms; see the [privacy notice](https://stoneaaronstone.github.io/sg-frs-2023/privacy.html) and [privacy/security record](./privacy-security.md).

## 2. Logical architecture

| Layer | Components | Responsibility |
|---|---|---|
| Document composition | `index.html` | Semantic DOM, static clinical guidance disclosures, document metadata, and ordered script loading |
| Styling | `styles.css` | Responsive layout, visual presentation, themes and interaction states |
| UI state and controllers | `src/app-state.js`, `src/ui-treatment-panel.js`, `src/ui-calculators.js`, `src/app-controller.js`, `src/ui-theme-and-pwa.js` | Application state, DOM-dependent presentation, event wiring, workflow orchestration and PWA interface |
| Clinical calculation | `src/sg-frs-calculator.js`, `src/dlcn.js`, `src/cockcroft-gault.js` | SG-FRS, DLCN and Cockcroft–Gault calculation helpers |
| Clinical decision helpers | `src/ace-lipid-targets.js`, `src/lipid-pathway-resolver.js`, `src/sg-frs-applicability-resolver.js`, `src/ldl-fh-alert-resolver.js`, `src/triglyceride-assessment.js`, `src/triglyceride-decision-router.js` | Pathway, target, alert, classification and triglyceride decisions |
| Medication safety helpers | `src/statin-intensity.js`, `src/statin-interactions.js`, `src/pitavastatin-renal.js`, `src/rosuvastatin-renal.js`, `src/statin-renal-dose-selector.js`, `src/current-statin-dose-options.js`, `src/proposed-statin-dose-options.js` | Statin intensity, interaction guidance, renal constraints and dose-option selection |
| Workflow state and view models | `src/*state*.js`, `src/*view-model*.js`, `src/crcl-context-resolver.js`, `src/exclusion-status-resolver.js` | Explicit state transitions, workflow context and presentation-ready decisions |
| Summary and formatting | `src/clinical-summary.js`, `src/selected-treatment-summary.js`, `src/clinical-message-text.js`, `src/clinical-number-formatting.js` | Text-safe message formatting and generated summaries |
| Presentation preference | `src/theme-appearance.js` | Pure theme preference resolution |
| Offline/runtime | `sw.js`, `manifest.json`, SVG artwork and generated raster icons | Installation, caching, offline navigation and PWA metadata |
| Verification | `tests/*.test.mjs`, `.github/workflows/*.yml` | Unit/regression/source-contract tests, Chromium smoke, accessibility automation and deployment |

The exact classic-script load order is declared in `index.html`; these scripts are ordered classic scripts, not ES-module imports. The five UI/state modules extracted in PR #141 are loaded after their calculation, decision, state and view-model dependencies. The app-shell script and stylesheet list must remain aligned with `sw.js`.

## 3. Runtime data flow

1. A user enters values through labelled controls composed in `index.html`.
2. Event handlers and UI-state helpers validate and normalise values; application state remains in page memory.
3. Calculation and domain modules calculate SG-FRS, DLCN, CrCl, classifications and selected decision outputs.
4. The application controller resolves workflow sequencing and coordinates relevant sections and controls.
5. UI modules and view-model/summary helpers update treatment panels, calculator displays, disclosures and other presentation.
6. The browser displays results, incomplete states, cautions and next-step prompts.
7. Copy, native-share and QR actions occur only through explicit user interaction.

The application does not intentionally send clinical inputs or calculated recommendations to the maintainer. This is a code/design statement, not a guarantee about the user's browser, operating system, extensions, network or device.

## 4. Module responsibility catalogue

The current `main` repository contains 36 active local JavaScript modules under `src/`. Five are the UI/state controller and presentation modules extracted in post-release PR #141; the remaining 31 provide calculation, clinical decision, workflow-state, view-model, summary, formatting and theme-resolution support. These groups have different responsibilities: the five UI modules are DOM-aware application/presentation code, while the domain and calculation helpers provide the underlying clinical and workflow logic.

### 4.1 Ordered UI/state modules

The following five classic scripts are loaded in this order in `index.html`:

| Load order | Module | Responsibility |
|---:|---|---|
| 1 | `src/app-state.js` | Application constants, default and live state, state initialisation/reset helpers, and FH disclosure state coordination. It also initialises the theme toggle control; pure theme resolution remains in `src/theme-appearance.js`. |
| 2 | `src/ui-treatment-panel.js` | LDL treatment decision presentation; statin shortlist and dose controls; renal and Asian-caution prompts; interaction panel updates; and treatment-related disclosure/context updates. |
| 3 | `src/ui-calculators.js` | DLCN, Cockcroft–Gault and triglyceride calculator UI updates, including validation/display helpers and contextual CrCl-related calculator presentation. |
| 4 | `src/app-controller.js` | Top-level `render()`, progressive-disclosure coordination, segmented-control bindings, DOM event wiring and end-to-end workflow orchestration. It also wires the share dialog, including its embedded QR presentation and copy/native-share actions. |
| 5 | `src/ui-theme-and-pwa.js` | Service-worker status and network/cache probe UI, PWA install prompt, toast feedback and guidance-popover dismissal behaviour. |

**Implementation boundary note:** responsibilities are assigned above from the current source, not inferred from filenames. In the current code, theme-toggle initialisation is in `app-state.js`, while share-dialog event handling is in `app-controller.js`; `ui-theme-and-pwa.js` owns service-worker/PWA status and guidance dismissal. The QR SVG and dialog's semantic markup remain in `index.html`. Keep this attribution aligned with the implementation if those functions are moved later.

### 4.2 Domain, clinical and supporting modules

The other 31 modules remain distinct from the five DOM-aware UI modules:

| Module group | Current files |
|---|---|
| Risk and scoring | `sg-frs-calculator.js`, `dlcn.js`, `cockcroft-gault.js` |
| Lipid pathways and targets | `ace-lipid-targets.js`, `lipid-pathway-resolver.js`, `sg-frs-applicability-resolver.js`, `ldl-fh-alert-resolver.js`, `exclusion-status-resolver.js` |
| Renal and medication rules | `pitavastatin-renal.js`, `rosuvastatin-renal.js`, `statin-renal-dose-selector.js`, `statin-intensity.js`, `statin-interactions.js`, `current-statin-dose-options.js`, `proposed-statin-dose-options.js` |
| Triglycerides and CrCl context | `triglyceride-assessment.js`, `triglyceride-decision-router.js`, `crcl-context-resolver.js`, `crcl-state-transitions.js` |
| FH, dialysis and treatment state | `fh-assessment-state.js`, `fh-disclosure-state.js`, `dialysis-ckd-state.js`, `dm-risk-factor-state.js`, `treatment-proposal-state.js` |
| View models and summaries | `progressive-disclosure-view-model.js`, `ldl-workflow-view-model.js`, `clinical-summary.js`, `selected-treatment-summary.js`, `clinical-message-text.js`, `clinical-number-formatting.js` |
| Presentation preference | `theme-appearance.js` |

The module groups are descriptive rather than a claim that every supporting module is mathematically pure. State-transition and view-model helpers may encode workflow policy; DOM access and live presentation responsibilities belong in the UI modules. The current source is authoritative.

## 5. Document composition and orchestration boundary

### 5.1 Responsibilities retained in `index.html`

At the current baseline, `index.html` is approximately 815 lines and serves as the HTML document-composition and ordered script-loading layer. It retains:

- semantic document structure and DOM markup, including labelled inputs, output regions, navigation, dialogs and footer content;
- static clinical guidance and reference/disclaimer disclosures;
- the 13-line early anti-flash theme bootstrap in `<head>`, which resolves the saved/system theme before the stylesheet is applied;
- three small inline accessibility helper functions retained for static-source compatibility: `syncAriaInvalid()`, `syncErrorDescription()` and `updateSharedAgeValidation()`;
- ordered script tags for the domain/support modules and the five UI/state modules.

It does **not** own the central live application state, main render implementation, segmented-control bindings, general DOM event wiring or workflow orchestration. Those responsibilities were extracted into the `src/` UI/state modules in PR #141. The three inline accessibility helpers are a narrow compatibility exception, not a second application controller.

### 5.2 Responsibilities moved out of `index.html`

The five UI/state modules in section 4.1 contain the DOM-dependent logic previously embedded in the HTML document. In particular, `app-controller.js` owns the top-level render and event orchestration; `ui-treatment-panel.js` and `ui-calculators.js` own their respective UI update functions; `app-state.js` owns application state and its initialisation/reset helpers; and `ui-theme-and-pwa.js` owns PWA/service-worker status and guidance dismissal UI.

Large DOM-dependent functions are retained in the module where their live-element and workflow responsibilities are cohesive. Further extraction should create a stable, testable boundary rather than merely reduce line count. See [modularisation boundary](./modularisation-plan.md).

## 6. Clinical-state invariants

The current design and regression suite explicitly protect selected invariants:

- incomplete inputs are not silently treated as completed assessments;
- DLCN assessment status distinguishes unassessed domains from assessed zero points;
- current treated LDL-C is distinct from historical untreated LDL-C;
- a clinician-recorded FH outcome is distinct from a calculated DLCN category;
- source-input changes can invalidate a previously recorded negative FH assessment;
- dialysis-dependent status is not mapped to ordinary non-dialysis CrCl bands;
- missing CrCl is distinct from invalid CrCl and known renal impairment;
- renal-sensitive options may remain visible with a caveat where the workflow is designed not to hard-block unassessed renal function;
- interaction guidance is a selected advisory subset, not a comprehensive medication checker.

These are selected software invariants, not a complete formal state-machine specification.

## 7. PWA and cache lifecycle

The v2.0.1 release was published with service-worker cache generation `sg-frs-2023-v132`. Subsequent post-release maintenance has advanced the current `main` and `beta` source snapshot to `sg-frs-2023-v136`; the immutable `v2.0.1` tag remains unchanged.

- Required local JavaScript and stylesheet assets must cache successfully before installation completes.
- Optional artwork does not block installation.
- Navigation and app-shell handling provide network/cache fallback according to the service-worker strategy.
- Only explicitly allowlisted static assets use cache-first handling.
- Non-allowlisted requests are not treated as app-shell cache assets.
- Old application caches with the `sg-frs-2023-` prefix are removed during activation.

The required asset list must be updated whenever local scripts or styles change. The service-worker installation tests enforce that all local scripts and styles referenced by the app shell are declared as required assets.

## 8. External services and trust boundaries

| Service / capability | Purpose | Boundary |
|---|---|---|
| GitHub Pages | Static hosting | Provider processes web requests and technical logs under its own policy |
| Cloudflare Web Analytics | Aggregate site measurement | Not configured as a clinical-input or recommendation event stream |
| Browser local storage | Theme / presentation preference | Not intended for clinical values or patient records |
| Service-worker cache | Static app-shell assets | Not a patient-record store |
| Inline SVG QR | Encode public app URL | Embedded in the document; no external QR-image service |
| Clipboard / native share | User-requested copying/sharing | Invoked after explicit user action; user controls the destination |

Treat user-entered values and dynamic content as untrusted. Use safe text rendering for dynamic clinical messages. Never treat client-side code as a security enforcement boundary.

## 9. Verification and change impact

The module graph, script load order, cache asset list and test coverage must be reviewed when modules are added, renamed or removed. Run:

```bash
node --test tests/*.test.mjs
```

The CI workflow also runs Chromium smoke and a scoped axe-core scan. Deployment and exact-commit evidence are recorded in [verification and validation](./validation.md). Automated checks do not establish clinical validity, security certification or accessibility conformance.
