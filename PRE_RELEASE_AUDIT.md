# v1.9.4 pre-release audit

**Application:** SG-FRS-2023 Clinical Calculator  
**Candidate version:** v1.9.4  
**Assessment date:** 6 December 2026  
**Candidate branch:** `fix/clinical-routing-and-renal-boundaries`  
**Candidate code commit audited:** `d908b215c6da273f3f22402b46fd6330f370cee0`  
**Pull request:** [#5](https://github.com/stoneaaronstone/sg-frs-2023/pull/5)  
**Release status:** candidate only; not merged, tagged or deployed.

## 1. Executive disposition

The candidate has undergone a renewed project-maintainer source-to-implementation review and static code audit. Two render-scope defects were corrected in the current candidate: CKD/dialysis routing variables are now declared in `renderUnsafe()`, and the exclusion flags used in the copied clinical summary are returned from `renderExclusionStatus()` and captured by the caller.

The latest candidate branch head passed both the Node.js regression suite and the focused Chromium browser smoke test:

- **Workflow:** [47620127529](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47620127529)
- **Verification commit:** `d908b215c6da273f3f22402b46fd6330f370cee0` (includes the scoped preview-cache fallback fix and its regression assertions)
- **Node.js 24 regression job:** 223 passed, 0 failed, 0 skipped
- **Chromium browser job:** passed for both the release app and isolated preview on Ubuntu 24.04 using Playwright 1.56.1

The verification includes reference-table and calculation coverage for 24,000 encoded SG-FRS input combinations, clinical pathway and state-transition tests, renal boundary tests, UI/DOM assertions, PWA/privacy checks, and a focused Chromium smoke test of both the release app and isolated preview: initial rendering, CKD routing, and pitavastatin dose selection with CrCl unassessed.

**Disposition: not yet approved for public release.** Automated regression and focused Chromium smoke tests are green, but a full manual desktop/mobile/PWA acceptance pass has not been recorded. The project has no independent clinician sign-off recorded. Do not describe this as independent clinical validation, regulatory approval or a guarantee that the application is defect-free.

## 2. Clinical source and implementation review

The review used the source hierarchy in [SOURCES.md](./SOURCES.md): current Singapore ACE / MOH / Healthier SG guidance first, then current Singapore registered product information for agent- and formulation-specific details. The primary lipid guideline is ACE Clinical Guidance v1.1 (published 15 December 2023; amended 26 June 2025). The current ACE page and the MOH National FH Genetic Testing Programme criteria were rechecked on 6 December 2026.

| Domain | Current candidate disposition |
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

## 3. Defects corrected in the current candidate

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

## 5. Manual verification and remaining release gates

The exact candidate branch head passed an automated Chromium smoke test in CI. A full manual desktop/mobile/PWA acceptance pass has **not** been completed. Before public release, verify and record:

- Desktop and mobile load, refresh, narrow-screen layout and 200% zoom.
- Core SG-FRS calculation and incomplete-input handling.
- Confirmed FH, suspected/pending FH, DLCN and historical LDL-C / GAC workflow.
- Current and proposed statin selection, missing-CrCl behaviour, known renal boundaries and dialysis behaviour.
- TG fasting-status, secondary-cause and fenofibrate renal prompts.
- Reset, theme, keyboard/focus behaviour, print, copy, share and QR.
- PWA install, offline launch, reconnection and service-worker update.

Record device model, OS, browser, date and exact commit SHA. A candidate preview URL and automated DOM tests are not substitutes for this check.

## 6. Governance and limitations

- No independent clinician sign-off is recorded.
- No HSA classification determination, regulatory approval or legal opinion is claimed.
- No penetration test, external security certification or formal accessibility-conformance audit is claimed.
- Selected interaction prompts are not a comprehensive drug-interaction database.
- Cockcroft–Gault CrCl is not interchangeable with eGFR; product-specific renal metrics remain the prescriber's responsibility.
- The app is decision support, not a diagnostic service, prescribing system or patient record.
- Public availability of source material does not itself establish redistribution or commercial-use rights.

## 7. Release gate

- [x] Current ACE / MOH source register reviewed for the candidate scope.
- [x] Clinical code and user-facing CrCl policy reconciled: missing / invalid CrCl is not a treatment gate.
- [x] Render-scope defects fixed and regression coverage added.
- [x] Automated regression workflow passed: 223/223 on the candidate application code.
- [x] Focused Chromium smoke test passed on the exact audited candidate commit `d908b215c6da273f3f22402b46fd6330f370cee0`.
- [x] Changelog, release notes and source register present in the candidate branch.
- [ ] Full manual desktop/mobile/PWA acceptance test recorded for the release candidate.
- [ ] Pull request review / approval and merge controls satisfied.
- [ ] GitHub Pages deployment succeeds on the merged `main` SHA.
- [ ] `v1.9.4` tag and GitHub Release point to the deployed commit.
- [ ] Post-release smoke test recorded.

**Release decision:** keep v1.9.4 as a release candidate until the manual smoke test and repository merge controls are satisfied. Production `main`, the stable tag and the live Pages deployment remain unchanged.
