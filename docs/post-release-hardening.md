# Post-release hardening evidence

**Application release:** v1.9.4 (published 6 December 2026; release tag unchanged)  
**Exact PR #30 reviewed application commit:** `db5d8ee108b4cf36fb1d3385931be474de5384ee`  
**Current main commit (after PR #39 in-app feedback footer):** `1a020197fe622016fd904f3c704ca177225014e2`  
**Merged PR:** [#30 — accessibility validation and contrast remediation](https://github.com/stoneaaronstone/sg-frs-2023/pull/30)

## What changed

PR #30 is a post-release engineering hardening change. It does not create a new application release and does not change clinical thresholds, scoring, renal boundaries, treatment routing, dose selection or recommendation wording.

- Associates LDL-C, historical LDL-C, manual CrCl and Cockcroft–Gault validation messages with the relevant controls.
- Attaches error descriptions only while the relevant input is invalid and synchronises `aria-invalid` as values change, reset or are invalidated by a dialysis transition.
- Adds a visible and programmatically associated shared-age validation message.
- Improves selected dark-theme contrast states and removes a toast opacity transition that caused a transient contrast failure.
- Extends Chromium assertions for invalid-to-valid state transitions and expands axe-core scanning to nine representative scenarios.

## Exact verification evidence

| Check | Result |
|---|---|
| Exact PR #30 application commit | `db5d8ee108b4cf36fb1d3385931be474de5384ee` |
| Node regression | [Workflow 47641573308](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47641573308): 266 passed, 0 failed, 0 skipped |
| Chromium browser smoke | Passed in workflow 47641573308 |
| axe-core scan | Passed; zero reported violations in each of nine scenarios |
| GitHub Pages deployment | [Workflow 47641573327](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47641573327): succeeded |

The nine axe scenarios are: initial application; LDL-C validation error; dark-theme initial application; dark-theme low, borderline, intermediate and high risk badges; triglyceride/fibrate decision; and Share dialog.

The deployment workflow reran regression tests before publishing. This is evidence that the workflow completed successfully for the exact main commit; it is not a guarantee that every browser/device has loaded the deployment or that all runtime conditions are defect-free.

## Subsequent post-release changes and current-main verification

The exact PR #30 accessibility remediation evidence above remains tied to application commit `db5d8ee108b4cf36fb1d3385931be474de5384ee`. PRs #31–#35 updated documentation only. PR #36 changed the Share dialog QR implementation to inline SVG without changing clinical logic; PR #37 changed only the Pages deployment workflow. Current `main` is `1a020197fe622016fd904f3c704ca177225014e2`. PR #39 added an accessible in-app footer linking to the structured feedback form and source repository, with synthetic-data-only privacy guidance; it bumped the service-worker cache to v53 and added regression/browser-smoke coverage. No clinical calculations, thresholds, treatment pathways or recommendations changed. The post-merge Node regression, Chromium smoke test and nine-scenario axe scan passed in [workflow 47647366257](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366257). GitHub Pages deployment succeeded from the same commit in [workflow 47647366300](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366300).

## Remaining work — not completed

The following must remain visibly open until evidence is collected:

- Independent clinician review of clinical pathways and source-derived synthetic cases.
- Independent pharmacist review of formulation-specific and renal medication guidance.
- Manual keyboard-only testing, including focus order, visible focus, focus restoration and dialog behaviour.
- Screen-reader testing of labels, validation feedback, live-region announcement quality and dynamic state changes.
- 320 CSS-pixel reflow, 200% text resize and 400% zoom checks.
- Real-device desktop/mobile acceptance with recorded device, OS, browser, versions, test cases, date and commit.
- Installed-PWA offline launch, reconnection and service-worker update acceptance.
- Post-adoption monitoring of feedback, defects, workarounds, near misses and incidents, with appropriate review and escalation.

The project owner previously reported exploratory use on Android, iPadOS and Windows. Device models, OS/browser versions, exact scenarios and tested commit were not recorded. This is informal user-reported feedback only, not formal structured acceptance or proof of compatibility.

## Claims and limitations

The nine-scenario axe scan and automated tests do **not** establish WCAG 2.2 AA conformance. This document does not claim independent clinical validation, pharmacist sign-off, regulatory approval, formal HSA classification, completed risk management, formal desktop/mobile acceptance or defect-free operation. The application remains decision support; clinicians must verify current Singapore guidance and exact product information.

See [validation](./validation.md), [accessibility audit](./accessibility-audit.md), [clinical hazard analysis](./clinical-hazard-analysis.md) and [clinical review/usability plan](./clinical-review-and-usability-plan.md) for the underlying evidence and outstanding protocols.


## PR #36–#37 post-release evidence update

PR #36 replaced the remote QR-image request with a locally rendered inline SVG encoding only the public application URL. Regression and Chromium smoke coverage checks that the QR SVG is present and that no third-party QR-provider request is made. The privacy notice now reflects this implementation. PR #37 resolved duplicate Pages artifact selection by using a unique `github-pages-${run_id}-${run_attempt}` artifact name and configuring deployment to consume that exact artifact. Post-merge Pages deployment [47645685580](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47645685580) succeeded on main commit `edfbf4be0a70699e74d01343b88c470b2b60490b`; artifact `github-pages-47645685580-1` was confirmed. Regression workflow [47645685557](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47645685557) completed successfully: 266 Node tests, Chromium smoke and the nine-scenario axe scan passed. No clinical logic changed. This remains automated evidence only.


## PR #39 — in-app feedback footer and final deployment evidence

PR #39 adds a visible footer with the structured clinical feedback form and repository links. The notice directs users to submit synthetic examples only and not to include patient-identifiable or confidential information. Footer links remain available in the static app shell; submitting feedback requires network access. The service-worker cache is v53. Node regression (266 tests), Chromium smoke and the nine-scenario axe scan passed in [workflow 47647366257](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366257). GitHub Pages deployment [47647366300](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366300) succeeded from exact main commit `1a020197fe622016fd904f3c704ca177225014e2`. This is automated engineering evidence, not manual accessibility, clinical or device acceptance.


## Post-release engineering follow-up — 6 December 2026 (PRs #50–#59)

The official application release remains **v1.9.4**. The following work was merged after publication; it is post-release maintenance and verification, not a new clinical release or version bump.

- **PR #50 — Fenofibrate monitoring guidance:** added formulation-aware ACE Supplement 1 monitoring prompts; statin-combination myopathy/LFT advice is kept in the combination-specific branch.
- **PR #51 — Fenofibrate follow-up prompts:** added lipid-response reassessment, renal-function review, symptom-triggered muscle assessment and product-specific renal discontinuation context, including the CrCl-null branch.
- **PR #52 — TG assessment UI:** placed secondary-cause options in a collapsed disclosure and shortened visible labels without changing checkbox values or clinical logic.
- **PR #53 — Box A enhancer regression coverage:** added regression assertions that enhancers influence the borderline-risk discussion but do not alter numerical SG-FRS.
- **PR #54 — DLCN family-history wording:** clarified the DLCN first-degree family-history criterion; the separate ACE Box A premature-ASCVD wording remains broader.
- **PR #55 — Box A live interaction test:** Chromium verifies selecting and clearing an enhancer changes the 5% borderline pathway discussion while the calculated SG-FRS remains 5%.
- **PR #56 — DLCN/FH live interaction test:** added browser coverage for incomplete DLCN assessment and the correct minimum-known-score display.
- **PR #57 — Rosuvastatin live CrCl revalidation test:** browser coverage verifies provisional options with unknown CrCl, Asian high-dose caution, removal of >20 mg at CrCl 45 and contraindication at CrCl 15.
- **PR #58 — ASCVD subtype shortlist gating test:** browser coverage verifies the statin shortlist remains hidden until the ASCVD subtype is classified.
- **PR #59 — Negative FH assessment invalidation test:** browser coverage verifies that changing untreated LDL-C after a negative FH assessment resets the outcome to pending and restores the possible-FH pause/review alert.

PRs #53 and #55–#59 add test coverage; PRs #50–#52 and #54 make the described monitoring/UI/wording changes. PR #56–#59 extend the live Chromium workflow. These changes do not create a new application version. Review each PR diff for its exact scope; do not infer clinical behaviour changes from test-only PRs.

### Exact latest repository and CI state

- **Current main:** cbe1bcaa20c20c63cf5365f7725322330a0de9d1 (merge commit for PR #59).
- **PR #59:** [merged](https://github.com/stoneaaronstone/sg-frs-2023/pull/59); head a53f43b3f89767ecffdb53007593dac5005ca31e.
- **PR-head CI:** [workflow 47664097766](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47664097766) — Node regression suite passed (272/272); Chromium browser smoke passed; automated WCAG 2.2 scan passed.
- **Post-merge main CI:** [workflow 47664219412](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47664219412) — Node regression suite passed (272/272); Chromium browser smoke passed; automated WCAG 2.2 scan passed.
- **Post-merge Pages deployment:** [workflow 47664219451](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47664219451) — deploy job succeeded, including its regression-test step and Pages artifact deployment.
- **Live app:** https://stoneaaronstone.github.io/sg-frs-2023/
- **Official release/tag:** v1.9.4 remains unchanged. No release tag, version bump or release notes for a new version were created.

These are automated checks only. They do not establish independent clinical validation, pharmacist sign-off, WCAG 2.2 AA conformance, real-device acceptance, HSA classification or defect-free operation.
