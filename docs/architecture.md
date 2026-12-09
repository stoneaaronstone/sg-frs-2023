# Application architecture

**Document version:** 2.0.0  
**Document owner:** Project maintainer  
**Last reviewed:** 9 December 2026  

**Application:** SG-FRS-2023 Calculator & ACE Lipid Guide  
**Published release:** v2.0.0 (9 December 2026; tag `v2.0.0`)  
**Current main baseline:** `8de297df7e5f595cc6672c4555866233310a2c62` (post-release PR #141)  
**Runtime model:** static browser application / Progressive Web App  
**Architecture status:** implementation-derived description; review against code whenever the module graph changes

## 1. System context

The application is a static client-side tool hosted on GitHub Pages. The browser loads the HTML, stylesheet and local JavaScript modules. Clinical calculations, workflow decisions and rendering execute in the browser.

There is no application server, patient account, application API, server-side clinical calculation service or patient database. Hosting and analytics providers may process technical/aggregate site information under their own terms; see the [privacy notice](https://stoneaaronstone.github.io/sg-frs-2023/privacy.html) and [privacy/security record](./privacy-security.md).

## 2. Logical architecture

| Layer | Components | Responsibility |
|---|---|---|
| Presentation | `index.html`, `styles.css` | Semantic markup, responsive presentation, theme styling, input controls and visible output |
| Application composition | `index.html` | Central UI state, DOM access, event wiring, validation, pathway orchestration, progressive disclosure and rendering |
| Clinical calculation | `src/sg-frs-calculator.js`, `src/dlcn.js`, `src/cockcroft-gault.js` | Pure score and calculation helpers |
| Clinical decision helpers | `src/ace-lipid-targets.js`, `src/lipid-pathway-resolver.js`, `src/sg-frs-applicability-resolver.js`, `src/ldl-fh-alert-resolver.js`, `src/triglyceride-assessment.js`, `src/triglyceride-decision-router.js` | Selected pathway, target, alert and classification decisions |
| Medication safety helpers | `src/statin-intensity.js`, `src/statin-interactions.js`, `src/pitavastatin-renal.js`, `src/rosuvastatin-renal.js`, `src/statin-renal-dose-selector.js` | Selected intensity, interaction and renal dose prompts |
| Workflow state and view models | `src/*state*.js`, `src/*view-model*.js`, `src/crcl-context-resolver.js`, `src/exclusion-status-resolver.js` | Explicit state transitions, workflow context and presentation-ready decisions |
| Summary and formatting | `src/clinical-summary.js`, `src/selected-treatment-summary.js`, `src/clinical-message-text.js`, `src/clinical-number-formatting.js` | Text-safe message formatting and generated summaries |
| Offline/runtime | `sw.js`, `manifest.json`, SVG artwork and generated raster icons | Installation, caching, offline navigation and PWA metadata |
| Verification | `tests/*.test.mjs`, `.github/workflows/*.yml` | Unit/regression/source-contract tests, Chromium smoke, accessibility automation and deployment |

The exact classic-script load order is declared in `index.html`; the ordered local script tags are not ES-module imports. The five UI/state modules added by post-release PR #141 are loaded in the required dependency order. Local scripts and the stylesheet must remain aligned with the required app-shell asset list in `sw.js`.

## 3. Runtime data flow

1. A user enters values through labelled browser controls.
2. Input handlers validate and normalise values; application state remains in page memory.
3. Pure helper modules calculate SG-FRS, DLCN, CrCl, classifications and selected decision outputs.
4. Application orchestration resolves condition precedence and determines which workflow sections and controls are relevant.
5. View-model and summary helpers format information for presentation.
6. The UI renders results, incomplete states, cautions and next-step prompts.
7. Copy, native-share and QR actions occur only through explicit user interaction.

The application does not intentionally send clinical inputs or calculated recommendations to the maintainer. This is a code/design statement, not a guarantee about the user's browser, operating system, extensions, network or device.

## 4. Module responsibility catalogue

The current `main` repository contains 36 active local JavaScript modules under `src/`: `ace-lipid-targets.js`, `app-controller.js`, `app-state.js`, `clinical-message-text.js`, `clinical-number-formatting.js`, `clinical-summary.js`, `cockcroft-gault.js`, `crcl-context-resolver.js`, `crcl-state-transitions.js`, `current-statin-dose-options.js`, `dialysis-ckd-state.js`, `dlcn.js`, `dm-risk-factor-state.js`, `exclusion-status-resolver.js`, `fh-assessment-state.js`, `fh-disclosure-state.js`, `ldl-fh-alert-resolver.js`, `ldl-workflow-view-model.js`, `lipid-pathway-resolver.js`, `pitavastatin-renal.js`, `progressive-disclosure-view-model.js`, `proposed-statin-dose-options.js`, `rosuvastatin-renal.js`, `selected-treatment-summary.js`, `sg-frs-applicability-resolver.js`, `sg-frs-calculator.js`, `statin-intensity.js`, `statin-interactions.js`, `statin-renal-dose-selector.js`, `theme-appearance.js`, `treatment-proposal-state.js`, `triglyceride-assessment.js`, `triglyceride-decision-router.js`, `ui-calculators.js`, `ui-theme-and-pwa.js` and `ui-treatment-panel.js`.

The extracted modules are deliberately narrow. Their current responsibilities are summarised below; implementation remains authoritative.

| Module group | Current files |
|---|---|
| Risk and scoring | `sg-frs-calculator.js`, `dlcn.js`, `cockcroft-gault.js` |
| Lipid pathways and targets | `ace-lipid-targets.js`, `lipid-pathway-resolver.js`, `sg-frs-applicability-resolver.js`, `ldl-fh-alert-resolver.js`, `exclusion-status-resolver.js` |
| Renal and medication rules | `pitavastatin-renal.js`, `rosuvastatin-renal.js`, `statin-renal-dose-selector.js`, `statin-intensity.js`, `statin-interactions.js`, `current-statin-dose-options.js`, `proposed-statin-dose-options.js` |
| Triglycerides and CrCl context | `triglyceride-assessment.js`, `triglyceride-decision-router.js`, `crcl-context-resolver.js`, `crcl-state-transitions.js` |
| FH, dialysis and treatment state | `fh-assessment-state.js`, `fh-disclosure-state.js`, `dialysis-ckd-state.js`, `treatment-proposal-state.js` |
| View models and summaries | `progressive-disclosure-view-model.js`, `ldl-workflow-view-model.js`, `clinical-summary.js`, `selected-treatment-summary.js`, `clinical-message-text.js`, `clinical-number-formatting.js` |
| Presentation preference | `theme-appearance.js` |\n| UI state and orchestration helpers | `app-state.js`, `app-controller.js`, `ui-calculators.js`, `ui-treatment-panel.js`, `ui-theme-and-pwa.js` |

## 5. State ownership and orchestration boundary

`index.html` remains the composition layer and owns live DOM access, event wiring, central UI state, rendering and orchestration. Extracted modules should expose explicit inputs and outputs and should not silently duplicate central state.

Large DOM-dependent functions are retained as orchestration adapters where their responsibilities remain coupled to multiple live elements and workflow states. Splitting them solely to reduce line count would add indirection without creating a stable testable boundary. See [modularisation boundary](./modularisation-plan.md).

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

The published v2.0.0 service-worker cache generation remains `sg-frs-2023-v108` on current `main`.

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
| Inline SVG QR | Encode public app URL | Generated locally; no external QR-image service |
| Clipboard / native share | User-requested copying/sharing | Invoked after explicit user action; user controls the destination |

Treat user-entered values and dynamic content as untrusted. Use safe text rendering for dynamic clinical messages. Never treat client-side code as a security enforcement boundary.

## 9. Verification and change impact

The module graph, script load order, cache asset list and test coverage must be reviewed when modules are added, renamed or removed. Run:

```bash
node --test tests/*.test.mjs
```

The CI workflow also runs Chromium smoke and a scoped axe-core scan. Deployment and exact-commit evidence are recorded in [verification and validation](./validation.md). Automated checks do not establish clinical validity, security certification or accessibility conformance.
