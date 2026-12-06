# v1.9.4 release audit and post-deployment verification

**Application:** SG-FRS-2023 Clinical Calculator  
**Deployed application version:** v1.9.4  
**Assessment date:** 6 December 2026  
**Development branch (pre-merge):** `fix/clinical-routing-and-renal-boundaries`  
**Candidate code commit audited:** `d908b215c6da273f3f22402b46fd6330f370cee0`  
**Pull request:** [#5](https://github.com/stoneaaronstone/sg-frs-2023/pull/5)  
**Release status:** officially published as Git tag `v1.9.4` and GitHub Release on 6 December 2026; the tagged commit is `59244517f418e946e45fdee37d0b2529b4ff569d`. The application deployment remains on `main` commit `251c8451de376c368d57f6896c9c8b5386d0a591`.

## 1. Executive disposition

The v1.9.4 application code underwent a renewed project-maintainer source-to-implementation review and static code audit before merge. The exact audited code commit is recorded below; subsequent changes before merge were documentation-only. Two render-scope defects were corrected in the v1.9.4 application code: CKD/dialysis routing variables are now declared in `renderUnsafe()`, and the exclusion flags used in the copied clinical summary are returned from `renderExclusionStatus()` and captured by the caller.

The exact audited application-code commit passed both the Node.js regression suite and the focused Chromium browser smoke test:

- **Workflow:** [47620127529](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47620127529)
- **Verification commit:** `d908b215c6da273f3f22402b46fd6330f370cee0` (includes the scoped preview-cache fallback fix and its regression assertions)
- **Node.js 24 regression job:** 223 passed, 0 failed, 0 skipped
- **Chromium browser job:** passed for both the release app and isolated preview on Ubuntu 24.04 using Playwright 1.56.1

The verification includes reference-table and calculation coverage for 24,000 encoded SG-FRS input combinations, clinical pathway and state-transition tests, renal boundary tests, UI/DOM assertions, PWA/privacy checks, and a focused Chromium smoke test of both the release app and isolated preview: initial rendering, CKD routing, and pitavastatin dose selection with CrCl unassessed.

**Disposition:** the application code is merged and deployed. Automated checks passed, but a full manual desktop/mobile/PWA acceptance pass has not been recorded and no independent clinician sign-off is recorded. Deployment does not replace those checks. Do not describe this as independent clinical validation, regulatory approval or a guarantee that the application is defect-free.

## 2. Clinical source and implementation review

The review used the source hierarchy in [SOURCES.md](./SOURCES.md): current Singapore ACE / MOH / Healthier SG guidance first, then current Singapore registered product information for agent- and formulation-specific details. The primary lipid guideline is ACE Clinical Guidance v1.1 (published 15 December 2023; amended 26 June 2025). The current ACE page and the MOH National FH Genetic Testing Programme criteria were rechecked on 6 December 2026.

| Domain | v1.9.4 application disposition |
|---|---|
| SG-FRS-2023 | Encoded Chinese, Malay and Indian male/female score tables, age strata, point totals and risk bands are checked against the NUS technical report and ACE score sheets. The suite exercises 24,000 encoded input combinations. The endpoint is myocardial infarction and coronary death, not total ASCVD or ischaemic stroke. |
| Risk-pathway precedence | ASCVD, FH, DM and CKD take precedence over general-population SG-FRS. Multiple conditions follow the highest-risk pathway. Dialysis is routed as CKD but handled separately for treatment decisions. |
| FH / DLCN | Possible, probable or definite DLCN results can activate FH-oriented treatment routing while clinical assessment remains pending; a score does not itself diagnose FH. Confirmed FH and suspected FH disclosure are separate. Incomplete DLCN domains are not scored as negative; VUS does not establish FH and a negative panel does not exclude clinical FH. |
| MOH GAC | GAC eligibility is distinct from DLCN untreated-LDL scoring. The current MOH threshold is LDL-C ≥5.5 mmol/L for eligible Singapore Citizens / PRs, with documented historical results accepted when supported by an objective report. Proband and cascade subsidy conditions are described separately. |
| LDL-C and treatment | ASCVD, FH, DM, CKD and SG-FRS target / intensity pathways are separated from LDL-C target attainment. Risk-based treatment is not erased merely because LDL-C is at or below a displayed target. Treated-patient optimisation does not present a same-statin dose reduction as intensification. |
| Statin switching and add-on therapy | Same-statin dose floors and matched high-intensity atorvastatin / rosuvastatin alternatives are enforced. Ezetimibe remains the preferred next oral step when indicated and not already used; PCSK9 / inclisiran consideration is limited to applicable pathway thresholds. |
| CrCl policy | **CrCl is a safety prompt, not a treatment gate.** Missing or invalid CrCl does not disable the usual statin dose options or the clinician-selected optimisation pathway. The UI states that renal eligibility is unverified and advises checking CrCl / product-specific restrictions if impairment is known or suspected. This applies even when CKD is recorded. |
| Known renal restrictions | Valid known renal values still trigger agent-specific rules: rosuvastatin CrCl <30 mL/min is contraindicated; CrCl 30–59 mL/min caps the dose at 20 mg/day. Pitavastatin CrCl 15–60 mL/min has an ACE initial dose of 1 mg/day and maximum 2 mg/day; CrCl <15 is outside that ACE band, not an automatic ACE contraindication. Lovastatin >20 mg/day at CrCl <30 is a caution, not a hard cap. Pravastatin renal starting-dose guidance is shown separately. |
| Pitavastatin product distinction | ACE uses CrCl 15–60 mL/min; Singapore Livalo product information uses GFR categories and a separate haemodialysis limit. The app must not infer GFR / eGFR from CrCl. Product-specific confirmation remains necessary. |
| Rosuvastatin Asian-patient caution | The >20 mg/day caution is retained for Asian patients when a dose above 20 mg is selected or recorded. Missing CrCl does not hide the caution or remove the dose option; renal eligibility remains explicitly unverified. |
| Dialysis | Non-dialysis CrCl bands are not applied to dialysis patients. Product-specific dialysis dosing and individualised specialist review are kept separate. |
| Fenofibrate / triglycerides | Formulations are not treated as interchangeable. ACE CrCl 30–59 and <30 boundaries, dialysis/product contraindications, fasting context, secondary causes and distinct ACE versus Healthier SG referral thresholds are represented. |
| Interactions | The quick-check covers selected ACE Supplement 1 interactions only; it is not a comprehensive interaction checker. Dose caps / avoid rules are distinguished from advisory cautions. |
| Privacy / PWA | Clinical calculations remain client-side. Analytics are not configured to receive patient inputs. Production and preview service-worker caches are separate; production cache is v40 and preview cache is independently versioned. |

## 3. Defects corrected in v1.9.4

- Fixed the `ckdPathway` / `dialysisDependent` scope error in `renderUnsafe()`.
- Fixed the `activeExcls` scope error by returning the derived flags from `renderExclusionStatus()` and capturing them in `renderUnsafe()`.
- Added regression assertions for both render-scope defects.
- Harmonised BP treatment-status typography with the systolic BP field.
- Preserved the non-gatekeeper CrCl policy in dose selection and optimisation logic, with known numeric renal restrictions still enforced.
- Updated the preview snapshot and isolated preview PWA cache from production.
- Scoped preview shell fallback to its own cache; preview activation removes only older v1.9.4 preview caches and preserves production / other-preview caches.
- Added regression assertions for preview cache isolation.

## 4. Automated verification evidence

**Exact code SHA:** `d908b215c6da273f3f22402b46fd6330f370cee0`  
**GitHub Actions run:** [47620127529](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47620127529)

| Metric | Result |
|---|---:|
| Runtime | Node.js 24 |
| Tests | 223 |
| Passed | 223 |
| Failed | 0 |
| Skipped | 0 |

The workflow runs `node --test tests/*.test.mjs` and a focused Playwright / Chromium smoke test. Most clinical coverage remains pure-function, source-assertion and DOM-stub testing; the browser smoke test exercises only initial render and one CKD / missing-CrCl treatment-selection path. The CI browser context blocks service workers, so that job does not verify live browser service-worker lifecycle behaviour. The independent final audit separately reports a Node VM multi-cache service-worker test on this exact SHA covering activation cleanup and offline / HTTP 503 shell fallback across preview root, index and query-string navigations. This VM test is not a full real-browser PWA acceptance test. A green run does not establish correctness for every possible patient or clinical context.

## 5. Merge and deployment evidence

- **Merged `main` commit:** `251c8451de376c368d57f6896c9c8b5386d0a591`
- **Pull request:** [#5 — merged](https://github.com/stoneaaronstone/sg-frs-2023/pull/5)
- **Post-merge regression and Chromium workflow:** [47623208561](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47623208561) — successful.
- **GitHub Pages deployment:** [47623208859](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47623208859) — deployment job successful.
- **Live application:** https://stoneaaronstone.github.io/sg-frs-2023/
- **Formal publication:** [Git tag `v1.9.4`](https://github.com/stoneaaronstone/sg-frs-2023/tree/v1.9.4) and [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.4) published 6 December 2026. The tag resolves to `59244517f418e946e45fdee37d0b2529b4ff569d`, the squash-merge commit for PR #6; the deployed application code remains the audited code merged in PR #5.

The merge commit is the deployed `main` revision. The earlier audited application-code SHA remains `d908b215c6da273f3f22402b46fd6330f370cee0`; documentation-only commits followed that audit before merge.

## 6. Manual verification and remaining release gates

The post-merge automated Chromium smoke test passed. A full manual desktop/mobile/PWA acceptance pass has **not** been completed. After deployment, verify and record:

- Desktop and mobile load, refresh, narrow-screen layout and 200% zoom.
- Core SG-FRS calculation and incomplete-input handling.
- Confirmed FH, suspected/pending FH, DLCN and historical LDL-C / GAC workflow.
- Current and proposed statin selection, missing-CrCl behaviour, known renal boundaries and dialysis behaviour.
- TG fasting-status, secondary-cause and fenofibrate renal prompts.
- Reset, theme, keyboard/focus behaviour, print, copy, share and QR.
- PWA install, offline launch, reconnection and service-worker update.

Record device model, OS, browser, date and exact commit SHA. The feature preview and automated DOM tests are not substitutes for this check.

## 7. Governance and limitations

- No independent clinician sign-off is recorded.
- No HSA classification determination, regulatory approval or legal opinion is claimed.
- No penetration test, external security certification or formal accessibility-conformance audit is claimed.
- Selected interaction prompts are not a comprehensive drug-interaction database.
- Cockcroft–Gault CrCl is not interchangeable with eGFR; product-specific renal metrics remain the prescriber's responsibility.
- The app is decision support, not a diagnostic service, prescribing system or patient record.
- Public availability of source material does not itself establish redistribution or commercial-use rights.

## 8. Release gate

- [x] Current ACE / MOH source register reviewed for the v1.9.4 scope.
- [x] Clinical code and user-facing CrCl policy reconciled: missing / invalid CrCl is not a treatment gate.
- [x] Render-scope defects fixed and regression coverage added.
- [x] Automated regression workflow passed: 223/223 on the audited application code.
- [x] Focused Chromium smoke test passed on the exact audited application-code commit `d908b215c6da273f3f22402b46fd6330f370cee0`.
- [x] Changelog, release notes and source register present in `main`.
- [ ] Full manual desktop/mobile/PWA acceptance test recorded for deployed v1.9.4.
- [x] Pull request #5 merged into `main`.
- [x] GitHub Pages deployment succeeded on merged `main` SHA `251c8451de376c368d57f6896c9c8b5386d0a591` (workflow [47623208859](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47623208859)).
- [x] Create and verify the `v1.9.4` Git tag and GitHub Release (published 6 December 2026).
- [ ] Post-deployment desktop/mobile/PWA smoke test recorded.

**Release decision:** v1.9.4 is officially published, merged into `main` and deployed to GitHub Pages. The tag and GitHub Release have been verified. Remaining work is the full manual desktop/mobile/PWA acceptance pass and recording the post-deployment smoke test; these are not implied by publication or passing automated tests.


## Post-publication repository verification — 6 December 2026

The formal v1.9.4 release/tag evidence above remains unchanged. Subsequent documentation and issue-template maintenance was merged into `main`. The current main commit at this follow-up check is `8b59d52dba93b026d8d9d20bc2f3318e1eb8d8aa`.

- Current main regression workflow: [47627086683](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47627086683) — Node.js suite 224 passed, 0 failed, 0 skipped; Chromium browser smoke test passed.
- Current main Pages deployment: [47627086699](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47627086699) — successful.
- Application calculation source remains the v1.9.4 application-code commit `251c8451de376c368d57f6896c9c8b5386d0a591`; later main commits in this follow-up were documentation/issue-form maintenance.
- PR #9 fixed the quoted YAML issue-form description and added the README feedback/reporting guidance.

A preliminary source-level WCAG 2.2 review and initial clinical hazard register are now recorded in [docs/accessibility-audit.md](./docs/accessibility-audit.md) and [docs/clinical-hazard-analysis.md](./docs/clinical-hazard-analysis.md). These are work products for further verification, not WCAG conformance, independent clinical validation or ISO 14971 certification.

**Still outstanding:** independent clinician/pharmacist review, desktop and mobile user acceptance on real devices, screen-reader/keyboard testing, complete WCAG 2.2 AA assessment, real-device PWA/offline testing, independent security testing and formal HSA classification review.


## Candidate accessibility verification — not yet deployed

Candidate PR #12 (`test/wcag-axe-playwright`) adds a skip link, global focus-visible styling, semantic level-two workflow headings, an endpoint-note contrast correction and automated axe-core scans. Candidate commit `80b1bebdea82fdb60fbf51b765a71c5ee32dc175` passed [workflow 47629148384](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47629148384):

- Node.js regression suite: 227 passed, 0 failed, 0 skipped.
- Chromium browser smoke test: passed.
- axe-core WCAG 2.0/2.1/2.2 A/AA tags: zero violations in the initial application, TG fibrate decision and Share dialog scenarios.

The initial axe run identified a serious endpoint-note contrast ratio of 4.34:1; the candidate correction raised the tested light-theme pair to approximately 4.95:1. The candidate is not part of deployed `main` until reviewed and merged. This is automated evidence for three tested states, not WCAG conformance. Keyboard-only, screen-reader, zoom/reflow, full dark-theme and real-device checks remain outstanding.


## 12. Post-release follow-up audit — 6 December 2026

This section supplements the historical v1.9.4 release record above; it does not rewrite the release tag, original audited commit or historical deployment evidence.

- **Official release:** v1.9.4 remains published and unchanged.
- **Current `main`:** `1a020197fe622016fd904f3c704ca177225014e2` (PR #39 in-app feedback footer).
- **Regression and accessibility automation:** [47647366257](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366257) — 266 Node tests passed; Chromium smoke and nine-scenario axe scan passed.
- **GitHub Pages deployment:** [47647366300](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366300) — succeeded from the same commit.
- **Service worker:** current production cache is v53; core app shell remains required for installation, with the extracted clinical modules and allowlisted assets included in the shell/static cache configuration.
- **Feedback:** the in-app footer links to the structured public feedback form and repository. Both footer and form warn against patient-identifiable or confidential submissions; public issue reporting is not a private incident channel.
- **Open GitHub issues:** none observed during this audit.

The PR #39 footer and cache update do not change clinical scoring, treatment pathways, medication recommendations or renal boundaries. These automated checks do not close independent clinician/pharmacist review, manual accessibility/assistive-technology checks, structured desktop/mobile/PWA acceptance, or post-adoption monitoring. The project owner's exploratory Android, iPadOS and Windows use remains informal and is not formal acceptance evidence. No claim of clinical validation, WCAG conformance, regulatory approval or defect-free operation is made.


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
