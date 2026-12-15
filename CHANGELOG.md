# Changelog

## v2.0.1 — 13 December 2026 (published)

**Status:** Published GitHub Release: [SG-FRS-2023 v2.0.1](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v2.0.1). The `v2.0.1` tag points to `59be9e4150fdbe494b35f1c83dec75f19ccb068a` (PR #273 merge commit), the final `main` snapshot at publication. Application code was originally merged through PR [#204](https://github.com/stoneaaronstone/sg-frs-2023/pull/204) at `4123419250cf6076ac5d5a4463b356dc567f69c6`; the release snapshot also includes the service-worker first-control reload fix from PR [#272](https://github.com/stoneaaronstone/sg-frs-2023/pull/272), promoted by PR [#273](https://github.com/stoneaaronstone/sg-frs-2023/pull/273).
**Service-worker cache namespace:** v132 (at v2.0.1 publication). Subsequent post-release maintenance has advanced the current `main` cache namespace to v136; this does not change the immutable v2.0.1 release tag.

### What's new

v2.0.1 refines the existing SG-FRS and ACE lipid workflows to make assessment clearer, more consistent and easier to use, particularly on mobile. It does not introduce a new risk score or intentionally change the SG-FRS scoring formula.

- **Clearer FH assessment:** genetic testing is represented as not assessed, negative or pathogenic/likely pathogenic. DLCN interpretation follows the current LDL-C treatment state; historical untreated LDL-C is used when the current result is treated. GAC eligibility remains separate.
- **More deliberate diabetes workflow:** DM-specific risk factors have three explicit states—Not assessed, Present and Assessed — none identified. The assessment appears only when DM is selected and resets when DM is deselected.
- **Consistent DM state reset:** clearing DM from the FH risk-factor control now resets the dependent DM-specific assessment and its auto-selection ownership state, matching direct DM deselection.
- **Pitavastatin renal review:** below CrCl 15 mL/min without dialysis, the only dose-selector action is to review eGFR and product information; no routine dose options are offered. The recommendation states that the Singapore product information provides no dosing recommendation for eGFR below 15 mL/min/1.73m² without haemodialysis. When dialysis-dependent status is selected, 1 mg (initial) and 2 mg (maximum) options are labelled as product-information recommendations for ESRD receiving haemodialysis only.
- **Improved input feedback:** age and LDL-C range errors appear while typing and clear when corrected. CrCl range announcements are deferred until blur, and the shared age field retains ownership of its validation state.
- **More useful treatment-safety prompts:** selected ACE reminders cover older-adult individualisation, hepatic contraindication context, baseline CK investigation, rosuvastatin 40 mg specialist supervision and renal monitoring, and ezetimibe use with statins / hepatic impairment.
- **ACE interaction correction:** PR #266 enforces the ACE Supplement 1 Table 3 maximum rosuvastatin dose of 10 mg/day when fenofibrate is co-administered and corrects the TG guidance and regression assertions.
- **More precise renal and triglyceride guidance:** fenofibrate wording distinguishes standard and formulation-specific low-dose products at CrCl 30–59; selected pitavastatin and fenofibrate renal pathways, severe-TG assessment and dialysis routing have been reviewed.
- **Mobile and disclosure refinements:** demographics guidance alignment, mobile spacing around LDL-C and CrCl, and contextual DM-specific guidance have been improved.
- **More dependable PWA updates:** advances the service-worker cache namespace to v132. PR #267 makes the existing-client upgrade test derive current and retired cache namespaces from `sw.js`, then verifies a synthetic v121-controlled client updates to v132 at the same `/sw.js` URL and retires v116/v121/v131 caches. PR #272 fixes first-control handling: a `controllerchange` now triggers one guarded reload for both first-time control and subsequent controller changes, keeping the document and controlled assets in sync. PR #273 promotes that fix to `main` and is included in the published v2.0.1 tag. Optional artwork and metadata are cached on demand rather than through detached install-time promises. Current SVG artwork also supplies PNG fallbacks for Apple home-screen icons, browser favicons and Android/PWA launchers.

- **Rendering cleanup:** removed redundant renal-panel writes and duplicate Cockcroft–Gault context refreshes; the treatment-control path now owns renal-panel and CrCl-context updates. No clinical calculation or treatment recommendation logic changed.

### Feedback endpoint and verification

- The feedback endpoint validates JSON content, enforces a streaming 32 KB request-body limit, no-store response headers, origin checks and a honeypot.
- A Cloudflare Durable Object limits each client IP to five accepted submissions in a rolling 10-minute window. The Pages Function fails closed if the limiter is unavailable.
- PR #243's rate-limiter changes passed the Node.js regression suite (381 tests) and Chromium browser smoke test. The merge to `beta` passed the post-merge regression workflow; Cloudflare Pages deployed the `beta` production build at commit `979b760`.

These are software verification results, not independent clinical validation, clinician/pharmacist sign-off, penetration testing, security certification or WCAG conformance.

### Outstanding release limitations

- No independent clinician or pharmacist sign-off has been obtained.
- The feedback endpoint remains unauthenticated. Its per-IP limit is an abuse-control measure, not comprehensive DDoS protection; users sharing a public IP share an allowance, and distributed requests can use multiple IPs.
- The selected interaction checker is not a comprehensive medication review.
- Several clinical contexts remain prompts rather than structured assessments; see the [v2.0.1 release notes](./docs/release-notes-v2.0.1.md) and risk register.
- The limitations above remain applicable; independent clinical validation, clinician/pharmacist sign-off, security certification and WCAG conformance are not claimed.

The v2.0.1 GitHub Release is published. The tag identifies the final `main` snapshot at `59be9e4150fdbe494b35f1c83dec75f19ccb068a`, including the PR #273 promotion of the service-worker first-control reload fix.

## v2.0.0 — 9 December 2026 (published)

Prepared on `release/v2.0.0` and merged through PR #139. The tested PR head was `7157fb7056ccaa19d252ad1d69233ceaffe2166d`; PR #139 merge commit was `c1dea26d9e4e956a08fff7400bc7f8f96e176300`. The published `v2.0.0` tag points to release commit `880354f99aa171fc5b37d13f3a0ba07173576306`; the public GitHub Release was published on 9 December 2026 (Singapore time).

See [v2.0.0 release notes](./docs/release-notes-v2.0.0.md). The [published GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v2.0.0) and tag are the canonical v2.0.0 release record.

### Responsive interface and visual architecture

- Reworked responsive header and toolbar hierarchy, compact mobile presentation, risk/LDL target summary separation, reading-column width, card alignment and theme parity.
- Added viewport-height-aware sticky-header behaviour and maintained responsive reflow/zoom safeguards; automated responsive checks passed for the recorded 17 viewport/zoom cases; manual device and assistive-technology review remains outstanding.

### Clinical workflow and software architecture

- Consolidated the modular clinical calculation, pathway, state-transition, view-model, medication-safety, summary and presentation-preference layer under `src/`, while retaining DOM composition and orchestration in `index.html`.
- Included clinician-confirmed FH and DLCN workflow separation, DM-specific risk-factor auto-activation and FH-risk synchronization, dialysis-dependent CKD synchronization, renal context safeguards and treatment-state protections represented by the current implementation.
- Preserved the existing clinical scoring formulas and stable DOM integration contracts; no intentional change to the SG-FRS scoring formula was included in the v2.0.0 release scope.

### PWA, verification and governance

- Updated application metadata and service-worker cache generation to v2.0.0 / cache v108, with required local app-shell modules represented in the precache manifest.
- Updated release, requirements, architecture, traceability, hazard, risk, security, privacy and verification documentation to the published v2.0.0 baseline.
- The PR-head Node regression, responsive header, Chromium smoke and configured axe-core workflows passed (run [48182728226](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48182728226)); post-merge Node regression and Pages deployment also passed (runs [48183277963](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48183277963) and [48183278222](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48183278222)). No independent clinical validation, pharmacist sign-off, regulatory approval, medical-device certification, penetration-test certification or WCAG conformance is claimed.

## Additional maintenance included in v2.0.0

The following maintenance was merged after publication of v1.9.4 and is included in the published v2.0.0 release. It is part of the v2.0.0 history, not unreleased work.

### Clinical workflow and calculation safeguards

- **Pitavastatin intensity:** classify 1–4 mg as moderate intensity, consistent with the referenced ACE ACG table.
- **Severe triglycerides with dialysis:** add dialysis-specific safety wording and specialist-assessment context.
- **High-intensity statin intolerance:** expose appropriate moderate-intensity alternatives and dose step-down options when the resolved pathway is moderate.
- **Lifestyle-led LDL pathways:** clear superseded proposed medication and dose outputs, including when LDL-C is unavailable, while preserving the recorded current regimen.
- **SG-FRS age input consistency:** make an entered exact age authoritative for the SG-FRS age band; manual age-band selection is available only when exact age is blank.
- **Clinical summary input integrity:** format blank, sentinel, invalid, out-of-range and valid historical lipid values distinctly.

### PWA and application integrity

- **PWA installation integrity:** require the stylesheet and all local JavaScript app-shell modules to cache successfully before installation/activation; nonessential artwork remains optional.
- **Service-worker audit:** document static findings, operational boundaries and the outstanding runtime/offline integration-test gap.

### Verification and documentation

- **Cross-pathway review:** document the inspected resolver hierarchy, selected regression coverage, findings and residual integration-test gap.
- **Clinical summary verification:** add regression coverage for validated copied-summary measurements.
- **Maintenance assurance:** run the regression suite, Chromium smoke test, automated axe-core scan and GitHub Pages deployment on the final maintenance baseline. See [verification and validation](./docs/validation.md) for exact commit and workflow evidence.
- **Documentation governance:** consolidate canonical engineering, clinical, privacy, risk, verification and release records. This documentation work does not itself constitute clinical or regulatory approval.

## Maintenance between v2.0.0 and v2.0.1

The following maintenance was merged into `main` after v2.0.0 through PR #141 and is included in the published v2.0.1 baseline. It was not a separate application release. The `v2.0.0` tag remains unchanged at `880354f99aa171fc5b37d13f3a0ba07173576306`.

- **Ordered UI script extraction:** moved application state, controller, calculator UI, treatment-panel UI and theme/PWA UI responsibilities into five additional ordered classic-script modules under `src/`, increasing the active module inventory from 31 to 36.
- **CSS consolidation:** consolidated duplicate/overlapping stylesheet rules while retaining the 40 `!important` declarations still required by the current cascade and behaviour contracts. The temporary CSS consolidation workflow and its one-off helper are no longer present in the repository; the consolidated stylesheet is maintained directly.
- **Script-tag parsing hardening:** replaced duplicated script-element matching with a shared linear scanner and regression coverage for case, whitespace, ordering, filtering and malformed input.
- **Verification:** 345/345 Node tests passed; Chromium smoke, all 17 responsive viewport/zoom cases and configured axe-core checks passed in [run 48217645789](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48217645789). GitHub Pages deployment passed in [run 48217645838](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48217645838).

## v1.9.4 — 5 December 2026

Published 6 December 2026. See [v1.9.4 release notes](./docs/release-notes-v1.9.4.md) and the [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.4).

## v1.9.3 — 3 December 2026

Published 3 December 2026. See [v1.9.3 release notes](./docs/release-notes-v1.9.3.md).

## Historical versions

Earlier release history is retained in Git tags and GitHub Releases. This file intentionally avoids duplicating the full implementation history.


**Code-bearing beta baseline (13 December 2026):** `a1d32bdeabfa339643601030d578aebf1f2aaa5c`. PR #266 restores the ACE fenofibrate–rosuvastatin 10 mg/day ceiling; PR #267 makes the existing-client service-worker upgrade test follow the actual current/retired cache namespaces. The current merged beta head passed 385/385 Node tests, Chromium (including same-URL v121-to-v132 worker upgrade and axe WCAG 2.2), CodeQL, same-repository beta-source policy and Cloudflare Pages checks on 13 December 2026 (runs 49079089332, 49079094256, 49079091281, 49079094223; deployment check 150969834160). These results are software verification, not clinical validation.


### PR #230 — LDL/FH alert baseline correction

The FH alert resolver now uses the historical pre-treatment LDL-C only when the current LDL-C is marked treated. A current untreated LDL-C takes precedence over a retained hidden historical value; an unclassified treatment state does not use the hidden historical value for DLCN phenotype. Historical GAC eligibility remains independent. Current untreated severe LDL-C is not duplicated as a separate historical finding. Regression coverage was added for treated, untreated and unclassified states.
