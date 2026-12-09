# v2.0.0 release notes

**Release date:** 9 December 2026  
**Release status:** Published stable release (Git tag and GitHub Release confirmed)  
**Merged branch:** `release/v2.0.0` → `main` (PR #139)  
**Tested PR head:** `7157fb7056ccaa19d252ad1d69233ceaffe2166d`  
**PR #139 merge commit:** `c1dea26d9e4e956a08fff7400bc7f8f96e176300`  
**Published tag target:** `880354f99aa171fc5b37d13f3a0ba07173576306`  
**GitHub Release published:** 9 December 2026 (Singapore time; `2026-12-08T23:19:52Z`)  
**Application:** SG-FRS-2023 Calculator & ACE Lipid Guide

## 1. Release overview

v2.0.0 consolidates the extensive interface, application-architecture, clinical-workflow and engineering-governance work completed after v1.9.4. The release branch was merged through PR #139, documented and verified through PR #140, and published under the `v2.0.0` tag. The tag points to `880354f99aa171fc5b37d13f3a0ba07173576306`. The public [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v2.0.0) is published.

The v2.0.0 release preserves the existing SG-FRS-2023 calculation implementation and stable DOM integration contracts. No intentional change to clinical scoring formulas was part of the release scope. Verification claims are limited to the exact commits and workflow evidence recorded in [validation](./validation.md).

## 2. Responsive and visual architecture

The published release documents and carries forward the responsive interface architecture:

- Canonical two-column desktop/tablet header at viewport widths of at least 768 CSS pixels, with a single-row five-action toolbar.
- Left-aligned service-worker status chips and a visually isolated CAD-risk / LDL-C-target summary card.
- Compact mobile header treatment at widths up to 767 CSS pixels.
- Header sticky behaviour is disabled or relaxed on short/high-zoom viewports (including viewport heights at or below 440 CSS pixels) to reduce content obstruction.
- A centred reading column with a 920 CSS-pixel maximum width.
- Equal-height grid alignment across patient demographics and clinical cards where the grid layout applies.
- Global label reset and consistent form-control hierarchy.
- Light, Dark (including OLED/AMOLED-oriented dark surfaces) and Auto appearance modes.
- Responsive reflow, focus visibility and semantic `[hidden]` handling remain explicit design/verification concerns.

The actual supported behaviour is determined by `index.html` and `styles.css`. Automated viewport checks do not establish comprehensive device, zoom, keyboard or assistive-technology acceptance.

## 3. Modular clinical decision architecture

The application uses 31 active local JavaScript modules under `src/`. `index.html` remains the composition layer for DOM access, central UI state, event wiring, validation, rendering and workflow orchestration. The modules provide narrow calculation, resolver, state-transition, view-model, medication-safety, summary and presentation-preference responsibilities.

### Module inventory

| Responsibility | Modules |
|---|---|
| SG-FRS / scoring / renal calculation | `sg-frs-calculator.js`, `dlcn.js`, `cockcroft-gault.js` |
| Lipid targets and pathway resolution | `ace-lipid-targets.js`, `lipid-pathway-resolver.js`, `sg-frs-applicability-resolver.js`, `ldl-fh-alert-resolver.js`, `exclusion-status-resolver.js` |
| Statin intensity, interactions and renal dosing | `statin-intensity.js`, `statin-interactions.js`, `pitavastatin-renal.js`, `rosuvastatin-renal.js`, `statin-renal-dose-selector.js`, `current-statin-dose-options.js`, `proposed-statin-dose-options.js` |
| Triglycerides and CrCl context | `triglyceride-assessment.js`, `triglyceride-decision-router.js`, `crcl-context-resolver.js`, `crcl-state-transitions.js` |
| FH, dialysis and treatment state | `fh-assessment-state.js`, `fh-disclosure-state.js`, `dialysis-ckd-state.js`, `dm-risk-factor-state.js`, `treatment-proposal-state.js` |
| View models, summaries and formatting | `progressive-disclosure-view-model.js`, `ldl-workflow-view-model.js`, `clinical-summary.js`, `selected-treatment-summary.js`, `clinical-message-text.js`, `clinical-number-formatting.js` |
| Presentation preference | `theme-appearance.js` |

Module extraction does not mean that the whole application is fully modular: DOM orchestration remains in `index.html` by design. See [architecture](./architecture.md) and [modularisation status](./modularisation-plan.md).

## 4. Clinical workflow and safety-related software changes

The release includes the following implementation-level safeguards and workflow clarifications:

- **Clinician-confirmed FH:** the clinician-recorded FH state suppresses redundant DLCN diagnostic scoring while retaining applicable FH LDL-C target stratification. A clinician-confirmed diagnosis, a calculated DLCN category and a pending assessment remain distinct states.
- **DM-specific risk factors:** selecting `#dmAdditionalRisk` synchronizes DM exclusion `#exclDm` and the associated FH-risk DM status. Ownership tracking ensures clearing the modifier only removes DM when that modifier automatically selected it; a manually selected DM state is retained. Manually clearing DM also clears the dependent modifier.
- **Dialysis-dependent CKD:** `#ckdDialysis` synchronizes CKD state and invalidates non-dialysis CrCl bands. Dialysis-dependent status is not classified using ordinary non-dialysis CrCl bands.
- **Pitavastatin intensity:** pitavastatin 1–4 mg is classified as moderate intensity in accordance with the cited ACE ACG table.
- **Exact-age SG-FRS selection:** an entered exact age controls the corresponding score band; manual band selection is used only when exact age is not entered.
- **Treatment-state integrity:** selected workflow logic avoids proposing lower-intensity downgrades when a high-intensity regimen is already in place and clears superseded proposed-treatment outputs in the documented lifestyle-led pathways.
- **Disclosure integrity:** inapplicable SG-FRS content must remain hidden when higher-risk pathways supersede general-population scoring; semantic `[hidden]` state must not be defeated by author CSS.
- **Viewport obstruction:** short-height/high-zoom header behaviour is intended to reduce obstruction of clinical controls.

These are descriptions of software behaviour and intended controls. They do not independently establish that the clinical interpretation, source mapping or residual risk has been accepted by an independent clinician or pharmacist. Refer to [clinical workflow](./clinical-workflow.md), [clinical rule traceability](./clinical-rule-traceability.md), [clinical hazard analysis](./clinical-hazard-analysis.md) and [risk management](./risk-management-file.md).

## 5. PWA and release metadata

- Application display/version metadata is aligned to v2.0.0.
- The service-worker cache generation is `sg-frs-2023-v108`.
- The required app-shell asset list is reconciled against the 31 active `src/*.js` script imports and stylesheet.
- Optional artwork remains optional; a missing optional image must not be represented as a missing required clinical module.
- The manifest, application footer, issue feedback template and privacy/release metadata identify the published v2.0.0 application version.
- The `v2.0.0` Git tag and GitHub Release are published. Later commits on `main` are post-release maintenance and do not move the release tag.

## 6. Verification evidence

The published release tag target `880354f99aa171fc5b37d13f3a0ba07173576306` passed the Node regression suite (335/335, zero failures/skips), Chromium browser smoke, all 17 responsive viewport/zoom cases and the configured axe-core scan in [workflow run 48186672983](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48186672983). GitHub Pages deployment for the release baseline passed in [run 48185219141](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48185219141).

Post-release PR #141 subsequently merged to `main` at `8de297df7e5f595cc6672c4555866233310a2c62`. That maintenance baseline passed 345/345 Node tests, Chromium smoke, all 17 responsive viewport/zoom cases and configured axe-core checks in [run 48217645789](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48217645789), followed by successful GitHub Pages deployment in [run 48217645838](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48217645838). This later maintenance commit does not change the `v2.0.0` tag target or create a new application release.

The repository verification commands are:

```bash
node --test tests/*.test.mjs
node tests/header-layout.mjs
node tests/browser-smoke.mjs
node tests/accessibility-audit.mjs
```

Automated accessibility results apply only to the configured rendered states and do not establish WCAG conformance.

## 7. Governance limitations and release boundary

The repository documents its software architecture, selected clinical-rule traceability, hazard controls, risk register, privacy/security boundaries and automated verification approach. These records are maintainer-authored and implementation-derived.

This published release does **not** claim:

- independent clinical validation or clinician sign-off;
- independent pharmacist review of product-specific dosing, contraindications, interactions or monitoring;
- formal HSA classification determination, regulatory approval or medical-device/SaMD certification;
- conformity with IEC 62304, ISO 14971, IEC 62366-1, ISO 13485 or WCAG 2.2 AA;
- completed penetration testing or security certification;
- exhaustive testing of every pathway combination, device, browser, zoom level or assistive technology;
- a completed independent risk-acceptance process or formal medical-device safety case.

The application remains a bounded clinical reference/decision-support aid. Clinicians must verify current Singapore guidance, patient data, medicines and exact product information and retain responsibility for clinical decisions.

## 8. Publication record

The release publication is complete:

1. PR #139 merged the `release/v2.0.0` branch to `main`.
2. PR #140 finalized the release documentation and verification evidence.
3. The `v2.0.0` tag was created at `880354f99aa171fc5b37d13f3a0ba07173576306`.
4. The public [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v2.0.0) was published on 9 December 2026 (Singapore time).
5. GitHub Pages deployment for the release baseline succeeded; later PR #141 maintenance also deployed successfully.

The current `main` baseline includes post-release maintenance PR #141 and is not a replacement for the immutable release tag. The application version remains v2.0.0 until a subsequent release is explicitly versioned and published.
