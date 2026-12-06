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
