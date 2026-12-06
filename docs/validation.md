# Validation strategy and evidence

**Applies to:** SG-FRS-2023 v1.9.4  
**Published application release:** v1.9.4 (release tag remains unchanged)  
**Exact PR #30 reviewed application commit:** `db5d8ee108b4cf36fb1d3385931be474de5384ee`  
**Current main commit (after PR #39 in-app feedback footer):** `1a020197fe622016fd904f3c704ca177225014e2`  
**PR #30 application verification:** [47641573308](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47641573308) — successful; 266 Node tests passed and Chromium/axe passed  
**PR #30 application deployment:** [47641573327](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47641573327) — successful  
**Automated runtime:** Node.js 24  
**Test command:** `node --test tests/*.test.mjs`

Passing tests establish consistency for encoded rules and tested cases. They do not prove clinical safety for every patient, guarantee defect-free operation or replace clinician judgement.

## Historical current-main verification after PR #35

PR #35 is merged at `5629fb441e0627b64db7cf5b69cc562bd5f2e6fa`. The post-merge regression workflow [47646438950](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47646438950) passed (266 Node tests, Chromium smoke test and nine-scenario axe scan). GitHub Pages deployment [47646438887](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47646438887) also succeeded from the same commit. These checks validated the main tree and deployment at that historical point; the detailed PR #30 application review evidence below remains scoped to its exact reviewed application commit.

## 1. Automated coverage

| Area | Coverage |
|---|---|
| SG-FRS-2023 | Published sex / ethnicity point tables, age strata, score totals, risk bands and 24,000 encoded input combinations |
| Input validation | Missing, malformed, non-finite and out-of-range values; no silent conversion to a valid clinical input |
| Pathway precedence | ASCVD, FH, diabetes, CKD, severe LDL-C, primary prevention and incomplete states |
| FH / DLCN | Group scoring, highest-item rules, untreated LDL-C, pathogenic variant points, VUS / negative genetic results, incomplete domains and clinician outcomes |
| FH state transitions | Negative assessment invalidation when source inputs change; possible / probable / definite DLCN results route to FH treatment while assessment is pending; confirmed diagnosis is not silently cleared |
| MOH GAC | Current and historical LDL-C thresholds, report verification, referral documentation and subsidy caveats |
| LDL-C treatment | Target precedence, treatment status, current versus historical LDL-C, statin intensity and ezetimibe prompts; same-statin dose-floor enforcement; matched atorvastatin / rosuvastatin high-intensity alternatives; pathway-specific PCSK9 / inclisiran thresholds |
| Renal / medication safety | Cockcroft–Gault arithmetic, CrCl context relocation, exact decimal boundaries, pitavastatin and rosuvastatin limits, missing / invalid CrCl behaviour, dialysis handling, fenofibrate limits and selected interactions |
| Triglycerides | >4.5 and ≥10 mmol/L boundaries, previous pancreatitis, secondary-cause review, fasting-status wording and Healthier SG referral prompts |
| UI / accessibility | Duplicate IDs, broken label / ARIA references, unnamed buttons, missing image alt text, conditional visibility and focus behaviour |
| Privacy / PWA | Public-app share URL, no patient-input analytics events, manifest / service-worker metadata, cache-version assertions and preview-only cache isolation |
| Render regression | `renderUnsafe()` declares its own CKD/dialysis routing state; exclusion flags are returned to the copied clinical summary caller |
| Browser smoke | Headless Chromium loads the app, checks the initial render, enters the CKD pathway and verifies pitavastatin dose options remain enabled with CrCl blank and a visible renal caveat |

The suite includes pure-function tests, source-to-markup assertions, state-transition tests and DOM stubs, plus a focused Playwright / Chromium smoke test. It is **not** a comprehensive real-browser clinical simulation. CrCl-context relocation, FH disclosure and most pathway combinations are still tested with DOM stubs / source assertions; manual browser/device verification remains required.

## 2. Renal boundary and CrCl policy

CrCl thresholds are tested immediately below, at and above the clinically relevant boundaries, including exact decimal comparisons to avoid floating-point rounding errors.

- **CrCl is not a treatment gate.** Missing or invalid CrCl does not disable usual statin dose options or the clinician-selected optimisation pathway. The app must show that renal eligibility is unverified and advise checking renal function / product-specific restrictions when impairment is known or suspected.
- **Known numeric renal restrictions still apply.** Rosuvastatin is contraindicated at CrCl <30 mL/min and capped at 20 mg/day at CrCl 30–59 mL/min. Pitavastatin uses the ACE CrCl 15–60 mL/min band (initial 1 mg/day; maximum 2 mg/day); below 15 mL/min is outside that ACE band and requires product-specific review, not an automatic app contraindication.
- Lovastatin >20 mg/day at CrCl <30 mL/min is presented as a caution, not a hard cap. Pravastatin's renal starting-dose guidance remains distinct.
- Dialysis-dependent patients are not assigned non-dialysis CrCl bands. Singapore Livalo product information uses GFR categories and a separate haemodialysis dose; CrCl must not be substituted for GFR / eGFR.
- Fenofibrate formulation-specific limits and product contraindications remain separate from statin CrCl handling.

Rosuvastatin tests cover CrCl <30, 30–59 and ≥60 mL/min, known contraindication / dose-cap enforcement, unassessed CrCl remaining non-blocking with a caveat, 20-to-40 mg intensification when clinically appropriate, Asian-patient caution and matched high-intensity dose pairs. Pitavastatin tests cover <15, exactly 15, 15–60, exactly 60, >60, missing / invalid values, current-regimen review and optimisation.

## 3. Clinical source review

The source-to-rule mapping is maintained in [SOURCES.md](../SOURCES.md). The v1.9.4 review covers:

- SG-FRS-2023 reference tables and score endpoints.
- ACE lipid targets, treatment pathways and selected interaction prompts.
- DLCN scoring and MOH GAC referral / subsidy distinctions.
- Current versus historical LDL-C and untreated-only DLCN scoring.
- Pitavastatin, rosuvastatin, lovastatin, pravastatin, simvastatin / ezetimibe and fenofibrate renal safeguards.
- Dialysis-specific Singapore product information.
- ACE and Healthier SG triglyceride thresholds and referral language.

The primary lipid guideline is ACE Clinical Guidance v1.1 (amended 26 June 2025). The review is a project-maintainer source-to-implementation exercise, not independent clinician sign-off.

## 4. Current automated evidence

The exact audited application-code SHA `d908b215c6da273f3f22402b46fd6330f370cee0` passed [GitHub Actions run 47620127529](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47620127529):

| Metric | Result |
|---|---:|
| Runtime | Node.js 24 |
| Tests | 223 |
| Passed | 223 |
| Failed | 0 |
| Skipped | 0 |

The Chromium smoke test specifically exercised initial rendering and CKD / pitavastatin dose selection with CrCl left blank in both the release app and isolated preview; it passed without a calculation-error banner or uncaught page error. Its Playwright context uses `serviceWorkers: "block"`, so it does not test live browser service-worker lifecycle behaviour. The independent final audit separately reports a Node VM multi-cache service-worker test on this SHA: activation removed only older `sg-frs-preview-v1.9.4-*` caches, preserved production and other-preview caches, and offline / HTTP 503 preview root, index and query-string navigations returned only the v1.9.4 preview shell. This VM test is not a real-browser PWA acceptance test. This is focused automated engineering evidence, not a full browser/device acceptance matrix or independent clinical validation.

## 5. Historical pre-PR #30 repository follow-up verification

The v1.9.4 release evidence above remains historical and is not rewritten. After documentation and issue-form follow-up changes, the current `main` commit `8b59d52dba93b026d8d9d20bc2f3318e1eb8d8aa` was rechecked on 6 December 2026:

| Check | Result |
|---|---|
| Node.js regression suite | 224 passed, 0 failed, 0 skipped |
| Chromium browser smoke test | Passed |
| Combined regression workflow | [47627086683](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47627086683) — successful |
| GitHub Pages deployment | [47627086699](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47627086699) — successful |

This subsection records the earlier pre-PR #30 state for historical context only. It is superseded by section 10, which records the current main commit, 266-test result, expanded accessibility scan and successful deployment after PR #30. The historical 224-test result is not the current regression count.

## 6. Historical accessibility candidate verification (superseded by PR #30)

Merged PR #12 added three static accessibility assertions and a pinned axe-core Playwright scan. This subsection records the original candidate-run evidence; current post-merge evidence is in section 10. On candidate commit `80b1bebdea82fdb60fbf51b765a71c5ee32dc175`, workflow [47629148384](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47629148384) succeeded:

- Node.js regression suite: 227 passed, 0 failed, 0 skipped.
- Chromium browser smoke test: passed.
- axe-core WCAG 2.0/2.1/2.2 A/AA scan: zero violations in the initial application, TG fibrate decision and Share dialog scenarios.

The first scan exposed one serious 4.34:1 contrast issue in the endpoint note, which was corrected in the candidate. These scans are automated checks of three states only. They do not replace keyboard-only, screen-reader, zoom/reflow, dark-theme state-by-state or real-device testing. The candidate changes are not part of deployed `main` until reviewed and merged.

## 7. Post-deployment manual verification status

The post-merge automated Chromium smoke test passed and the Pages deployment workflow succeeded. A fresh, recorded manual acceptance matrix has **not** been completed for the deployed application. Verify and record:

- Desktop and mobile load, refresh, responsive layout and 200% zoom.
- Core SG-FRS calculation and incomplete-input handling.
- FH assessment, historical LDL-C and GAC prompt.
- LDL-C target / treatment pathway and current/proposed statin workflow.
- Missing CrCl, known renal boundaries, dialysis and fenofibrate prompts.
- Reset, theme, print, copy, native share and QR.
- Keyboard-only navigation and focus behaviour.
- PWA install, offline launch, reconnection and service-worker update.

Record device model, OS, browser, date and commit SHA. Do not infer device coverage from a passing automated workflow. v1.9.4 was formally published on 6 December 2026: [tag](https://github.com/stoneaaronstone/sg-frs-2023/tree/v1.9.4), [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.4). The full manual desktop/mobile/PWA acceptance matrix remains outstanding. A preliminary source-level WCAG 2.2 review and hazard register are now documented in [accessibility-audit.md](./accessibility-audit.md) and [clinical-hazard-analysis.md](./clinical-hazard-analysis.md); neither is a conformance certification or completed clinical risk-management file.

## 8. User-reported exploratory PWA checks

On 6 December 2026, the project owner reported manually opening and using the PWA on **Android, Windows and iPadOS**, with no issues noticed during that exploratory use. Exact device models, OS versions, browser versions, test cases and tested commit were not recorded, so this is qualitative user feedback rather than a reproducible acceptance test record.

This is useful early real-world feedback, but it is **not exhaustive testing** and does not establish that all workflows work on those platforms, that every browser behaves identically, or that the application is free of defects. It does not replace the structured manual acceptance matrix below, keyboard and screen-reader testing, independent clinician review, or testing after the candidate changes are merged and deployed.

## 9. Explicit limitations

The project does not claim:
- Exhaustive testing of every possible patient combination or clinical context.
- Independent clinician sign-off or independent clinical validation.
- Formal HSA classification, regulatory approval or legal opinion.
- Penetration testing, external security certification or a formal threat-model review.
- WCAG accessibility-conformance certification.
- Complete drug-interaction coverage or a guarantee of defect-free operation.

Automated verification is necessary but insufficient for clinical deployment. Use current primary sources, exact product information and professional judgement for every patient.


## 10. Current post-release verification — PR #30

This section is the authoritative current evidence for the merged accessibility remediation and supersedes the older candidate-only statements in section 6.

- **Exact reviewed application commit:** `db5d8ee108b4cf36fb1d3385931be474de5384ee`.
- **Merged PR:** [#30 — accessibility validation and contrast remediation](https://github.com/stoneaaronstone/sg-frs-2023/pull/30).
- **PR #30 regression workflow:** [47641573308](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47641573308), completed successfully on the PR #30 application commit. Node.js 24 reported **266 tests, 266 passed, 0 failed, 0 skipped**.
- **Chromium browser smoke:** passed.
- **axe-core WCAG 2.2 automated scan:** passed across nine scenarios (initial app, LDL-C validation error, dark-theme initial app, four dark-theme risk badges, TG/fibrate decision and Share dialog); zero violations were reported in each scanned scenario.
- **GitHub Pages deployment:** [47641573327](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47641573327), completed successfully for the PR #30 application baseline. The deployment workflow also reran the regression suite before publishing.

PR #30 changes accessibility semantics and presentation only. No clinical thresholds, score calculations, renal boundaries, treatment routing, dose selection or recommendation wording changed.

The nine axe scenarios are a finite automated sample, not a complete audit of every state. Keyboard-only, screen-reader, zoom/reflow, focus management and real-device acceptance remain manual work. The project does not claim WCAG conformance, independent clinical sign-off, formal desktop/mobile acceptance or defect-free operation.


## PR #36–#37 change-specific verification

PR #36 added inline SVG QR rendering and automated checks that the SVG is present and no third-party QR-provider request is made. PR #37 changed only `.github/workflows/deploy.yml` to assign a unique Pages artifact name per workflow run and attempt, then deploy that exact artifact. The PR #37 deployment [47645685580](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47645685580) used artifact `github-pages-47645685580-1`. The workflow completed successfully: 266 Node regression tests passed, Chromium smoke passed, and the nine-scenario axe scan passed. This is automated evidence only; it does not establish clinical validation or manual accessibility acceptance. Neither change modifies clinical calculations or treatment pathways.


## Historical post-merge verification after PR #35

The documentation-only PR #35 was merged at `5629fb441e0627b64db7cf5b69cc562bd5f2e6fa`. The current-main regression workflow [47646438950](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47646438950) completed successfully: 266 Node regression tests passed, Chromium browser smoke passed, and the nine-scenario axe-core scan passed with zero reported violations in those scenarios. GitHub Pages deployment [47646438887](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47646438887) also succeeded from the same commit. PR #35 changed documentation only; these checks do not constitute independent clinical review or manual accessibility/device acceptance.


## Latest current-main verification — PR #39

The current `main` commit is `1a020197fe622016fd904f3c704ca177225014e2` (PR #39, in-app feedback footer). The post-merge regression workflow [47647366257](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366257) completed successfully: 266 Node regression tests passed; Chromium browser smoke passed; and the nine-scenario axe-core scan passed with zero reported violations in those scenarios. GitHub Pages deployment [47647366300](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366300) succeeded from the same commit. The deployment workflow reran the Node regression suite before publishing. PR #39 changes the feedback footer and service-worker cache version only; it does not change clinical calculations, thresholds, medication guidance or treatment pathways. These checks are bounded automated evidence, not independent clinical review, manual accessibility acceptance or real-device PWA testing.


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
