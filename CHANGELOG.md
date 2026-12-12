# Changelog

## Unreleased — candidate v2.0.1 (not published)

Pre-release audit fixes were developed through PR #194 and integrated into `beta`; PRs #218 and #220–#230 are also integrated. PRs #226, #227 and #229 reconciled traceability, candidate/release and privacy records. PR #228 strengthened the same-URL existing-client service-worker upgrade test. PR #230 corrected treatment-aware LDL/FH alert baseline selection and added regression coverage. PR #239 conditionally reveals the DM-specific risk-factor assessment only when DM is selected, resets it on deselection, and advances the service-worker cache namespace to v123. PR #204 is the beta-to-main promotion PR. This section is not a release record; v2.0.1 remains unpublished until the remaining clinical, security and privacy review is complete, PR #204 is reviewed and explicitly approved, and the candidate is merged to main, tagged and published.

### Clinical workflow and documentation

- Show the DM-specific risk-factor assessment only while DM is selected. Deselecting DM resets the dependent assessment to Not assessed and hides the complete prompt; the ACE risk-factor criteria and target logic are unchanged.
- Clarify that the high-intensity intolerance control applies to intolerance only; a contraindication to a specific statin or dose requires separate review and selection of an appropriate alternative.

- Distinguish FH genetic testing not assessed, tested negative (0 DLCN points), and pathogenic / likely pathogenic variant (+8 points); an untested result is no longer represented as a negative test.
- Keep DLCN scoring and FH alert interpretation aligned with the visible LDL treatment state: use the historical untreated baseline only when the current LDL-C is marked treated, and use the current LDL-C when marked untreated. A retained historical value cannot override a current untreated result; historical GAC eligibility remains independently assessed.
- Preserve the shared age field's `aria-invalid` state when the Cockcroft–Gault subform is incomplete; age validation remains owned by the demographics field.
- Add the ACE Supplement 1 specialist-supervision and regular renal-function-monitoring caution for rosuvastatin 40 mg/day, while retaining the separate Asian-patient dose caution.
- Include FH additional-risk determinants and the selected statin / concomitant medicine / ACE Table 3 interaction review in the copied clinical summary.
- Add explicit ACE reminders for patients older than 75, hepatic contraindications, baseline transaminases and investigation of baseline CK >5× ULN. These are reminders only; the app does not capture or validate the required clinical context.
- Clarify fenofibrate renal guidance at CrCl 30–59 mL/min: distinguish the ACE 100 mg standard-capsule advice from the product-specific low-dose restrictions in the EP-Feno 145 mg and Lipanthyl Penta 145 mg inserts.

### Feedback endpoint and verification

- Enforce JSON content type and a streaming 32 KB request-body limit in the feedback endpoint; add no-store response headers.
- Retain the existing in-app feedback controller and add Chromium smoke coverage for the JSON POST and returned GitHub issue link.
- Bump the service-worker cache namespace to v123 and version the app shell as v2.0.1.
- PR #225 incremented the production service-worker cache namespace from v121 to v122 because it changed cache-first application JavaScript. PR #228 strengthened the browser test to serve the synthetic v121 worker and real v122 worker successively at the same `/sw.js` URL, verifying controller takeover, v116/v121 cache retirement and automatic reload. PR #239 advances the namespace from v122 to v123 for the conditional DM disclosure change; its browser upgrade test verifies retirement of v116, v121 and v122 caches when the real v123 worker takes over.
- Show age and LDL-C range errors immediately while typing, with their ARIA invalid/description state synchronized and cleared when corrected; defer manual CrCl range-error announcements until blur. Keep the shared-age ARIA state controlled by the shared age validator rather than the Cockcroft–Gault subcalculator. Browser smoke tests verify immediate age/LDL-C feedback and the accessibility audit checks the corresponding LDL-C state.
- The current beta head at the start of the 12 December review, `e7db1a116823ca6b49e6928b07e15d3cf9d6a734`, passed 362/362 Node.js tests and the Chromium workflow (run [48917828538](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48917828538)), including the real-browser v116-to-v121 existing-client upgrade test, responsive/mobile checks and WCAG 2.2 automated scan. CodeQL (run [48915863763](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48915863763)), PR-from-beta policy (run [48915868003](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48915868003)) and Cloudflare Pages preview deployment also passed. PR #208 moved the synthetic legacy-worker fixture out of production assets; the test server now serves it in memory. The general browser smoke test blocks service workers and is not evidence of automatic PWA upgrade behaviour. PR #225 was subsequently merged into beta as `fddaeb6bc75ae12c0e2c50515c7c3e2a3b3efc8c`; PR #226 then merged documentation-only traceability corrections as `bcd550c945b9936fb44249a9ea2c7091ecf3ea0c`.

### DM risk-factor assessment

- Replace the binary DM-specific risk-factor checkbox with explicit **Not assessed**, **Present**, and **Assessed — none identified** states. Until assessed, the DM pathway retains at least moderate-intensity statin guidance but does not assign the less intensive LDL-C target. A present modifier or CKD selects the more intensive pathway.

This record distinguishes published application releases from post-release maintenance. A merged maintenance change does not create a new release unless a release is explicitly versioned and published.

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

## Unreleased maintenance after v2.0.0

The following post-release maintenance is merged into `main` through PR #141 but is not a new application release. The application version and published tag remain v2.0.0; the `v2.0.0` tag continues to point to `880354f99aa171fc5b37d13f3a0ba07173576306`, while current `main` is `8de297df7e5f595cc6672c4555866233310a2c62`.

- **Ordered UI script extraction:** moved application state, controller, calculator UI, treatment-panel UI and theme/PWA UI responsibilities into five additional ordered classic-script modules under `src/`, increasing the active module inventory from 31 to 36.
- **CSS consolidation:** consolidated duplicate/overlapping stylesheet rules while retaining the 40 `!important` declarations still required by the current cascade and behaviour contracts. The temporary consolidation workflow was removed; `scripts/consolidate-css.mjs` remains an on-demand CLI tool.
- **Script-tag parsing hardening:** replaced duplicated script-element matching with a shared linear scanner and regression coverage for case, whitespace, ordering, filtering and malformed input.
- **Verification:** 345/345 Node tests passed; Chromium smoke, all 17 responsive viewport/zoom cases and configured axe-core checks passed in [run 48217645789](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48217645789). GitHub Pages deployment passed in [run 48217645838](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48217645838).

## v1.9.4 — 5 December 2026

Published 6 December 2026. See [v1.9.4 release notes](./docs/release-notes-v1.9.4.md) and the [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.4).

## v1.9.3 — 3 December 2026

Published 3 December 2026. See [v1.9.3 release notes](./docs/release-notes-v1.9.3.md).

## Historical versions

Earlier release history is retained in Git tags and GitHub Releases. This file intentionally avoids duplicating the full implementation history.


**Current beta head (12 December 2026):** `5b9efc8020f82f6a7f966193a967d448877c88b1`, following PR #230's treatment-aware LDL/FH alert correction. PR #229 reconciled documentation/privacy records. PR #228's feature-branch checks passed, and the current merged beta head 5b9efc8020f82f6a7f966193a967d448877c88b1 subsequently passed 367/367 Node tests, Chromium (including same-URL worker upgrade and axe WCAG 2.2), CodeQL, same-repository beta-source policy and Cloudflare Pages checks on 12 December 2026 (runs 48944509824, 48944504845, 48944505584, 48944509776; deployment check 150537104262). These results are software verification, not clinical validation.


### PR #230 — LDL/FH alert baseline correction

The FH alert resolver now uses the historical pre-treatment LDL-C only when the current LDL-C is marked treated. A current untreated LDL-C takes precedence over a retained hidden historical value; an unclassified treatment state does not use the hidden historical value for DLCN phenotype. Historical GAC eligibility remains independent. Current untreated severe LDL-C is not duplicated as a separate historical finding. Regression coverage was added for treated, untreated and unclassified states.
