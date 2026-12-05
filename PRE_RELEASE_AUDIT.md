# v1.9.4 release audit

**Application:** SG-FRS-2023 Clinical Calculator  
**Candidate version:** v1.9.4  
**Assessment date:** 5 December 2026  
**Candidate branch:** `fix/clinical-routing-and-renal-boundaries`  
**Candidate commit:** `4bc629d70fbe2e6d24635e47fc51ef60d2becb59`  
**Pull request:** [#5](https://github.com/stoneaaronstone/sg-frs-2023/pull/5)  
**Release status:** candidate; not yet merged, tagged or published.

## 1. Executive disposition

The v1.9.4 candidate has completed a project-maintainer source-to-implementation review across the clinical pathways listed below. Identified implementation and documentation gaps were corrected, and the complete automated regression suite passed **202/202 tests** on code commit `9e702a3e5a9244ac7cd8ba0228f67b9b7599bd70`, including same-statin dose-floor enforcement, matched atorvastatin / rosuvastatin high-intensity dose pairs, conditional rosuvastatin 40 mg Asian / renal review, and the existing clinical workflow coverage.

- **Regression workflow:** [run 47535300968](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47535300968) — Node.js 24, 202 passed, 0 failed on code commit `9e702a3e5a9244ac7cd8ba0228f67b9b7599bd70`.
- **Source register:** [SOURCES.md](./SOURCES.md), reviewed 5 December 2026.
- **Clinical specification:** [docs/clinical-workflow.md](./docs/clinical-workflow.md).
- **Validation scope:** [docs/validation.md](./docs/validation.md).

This is engineering verification and source-to-code review by the project maintainer. It is **not independent clinician sign-off**, exhaustive validation of every clinical scenario, regulatory approval or a guarantee that the application is defect-free.

The candidate has not been deployed to `main`. GitHub Pages deployment, the official Git tag and the GitHub Release remain pending.

## 2. Clinical verification scope

The review used the method retained for the main application: identify the current primary source, record its version/date, map each implemented rule to the source, compare code and user-facing wording, then test exact thresholds, missing values and pathway transitions.

| Domain | Verification performed | Candidate disposition |
|---|---|---|
| SG-FRS-2023 | Compared encoded Chinese, Malay and Indian male/female point tables, age strata, point totals and risk bands with the NUS technical report and ACE score sheets. The suite exercises 24,000 encoded input combinations. | Automated reference-table and calculation tests pass. |
| Pathway precedence | Reviewed ASCVD, DLCN possible / probable / definite FH pending clinical assessment, clinician-confirmed / excluded FH, diabetes, CKD, severe LDL-C and primary-prevention routing. | Possible / probable / definite DLCN results now activate ACE-guided FH treatment and the Singapore FH target framework while clinical assessment remains pending; SG-FRS remains paused and diagnosis remains clinician-recorded. |
| LDL-C treatment | Checked ACS / ASCVD, FH, diabetes, CKD and primary-prevention target boundaries; treated LDL-C >4.9 mmol/L; statin intensity and ezetimibe prompts. | Treated severe LDL-C routes to review; targets remain clinician prompts, not automatic prescriptions. |
| Medication action visibility | Checked that the current next step is promoted from the detailed treatment logic into the main recommendation card, including statin optimisation, ezetimibe and PCSK9 / specialist escalation. | Prominent action callout is placed after treatment options and detailed interaction / renal checks, immediately before clinical guidance and safety notes. For above-target treated patients, current-statin titration is the primary suggested step while an equivalent-intensity alternative remains a valid clinician-selected option, including at the recorded statin dose ceiling; ezetimibe remains the preferred next oral step when not already used (or higher intensity when required by the pathway); lower-intensity substitutions are excluded. At the applicable statin ceiling, ezetimibe and then pathway-specific specialist escalation are retained. |
| FH / DLCN | Checked group scoring, untreated LDL-C, highest-item rules, pathogenic variants, VUS, negative genetic panels, incomplete domains and clinician outcomes. Added pending-FH treatment routing and age / additional-risk target prompts with separate ACE and Singapore CPG attribution. | A minimum known score ≥3 prompts assessment; diagnosis remains clinician-recorded. Negative genetic testing does not exclude clinical FH; VUS does not confirm it. |
| MOH GAC | Checked SC / PR criteria, LDL-C ≥5.5 mmol/L current or documented historically, report availability, referral value/date, current-treatment-status wording and subsidy caveats. | GAC eligibility is separate from DLCN's untreated-LDL scoring. Proband once-per-lifetime and cascade once-per-variant subsidy rules are distinguished. |
| Pitavastatin | Checked CrCl immediately below, at and above 15 and 60 mL/min across dose selection, current-regimen safety and treatment optimisation. | Exact decimal comparisons; missing / invalid CrCl blocks automatic titration. |
| Rosuvastatin | Checked CrCl <30, 30–59 and ≥60 mL/min, Asian dose caution, current high-dose review and missing renal data. | <30 contraindication; 30–59 maximum 20 mg/day; 40 mg requires confirmed CrCl ≥60 and triggers the Asian-patient / specialist caution only when selected. No persistent >20 mg warning for a selected dose ≤20 mg. |
| Other statins / CKD | Checked lovastatin caution >20 mg/day at CrCl <30, pravastatin initial 10 mg/day in moderate-to-severe renal impairment, and the simvastatin / ezetimibe eGFR caveat. | Known CKD with missing / invalid CrCl holds renal-dependent dose selection and optimisation. CrCl is not treated as eGFR. |
| Dialysis | Compared ACE Supplement 1's dialysis exclusion with current Singapore product information. | Non-dialysis CrCl bands are not applied. Livalo haemodialysis dose is shown separately (1 mg/day initially; maximum 2 mg/day); fenofibrate dialysis contraindication is retained. |
| Fenofibrate | Checked CrCl 30 and 60 boundaries, formulation distinction, <30 contraindication and dialysis handling. | Product-specific prompts retained; formulations are not treated as interchangeable. |
| Triglycerides | Checked >4.5, ≥10 and >10 mmol/L, prior pancreatitis, secondary-cause review, fasting-status wording and Healthier SG referral conditions. | ACE ≥10 specialist assessment is distinguished from MOH / Healthier SG >10 referral; persistent >4.5 despite diet and maximum tolerated therapy prompts endocrinology referral consideration. |
| Privacy / PWA | Reviewed local-only clinical processing, QR URL payload, Cloudflare analytics disclosure, app-shell caching and service-worker version. | Privacy notice updated; app version v1.9.4 and cache v40 aligned. |

## 3. Key corrections in this release

- Historical LDL-C can be entered for FH / GAC assessment even when current LDL-C is unavailable. The manual FH / DLCN entry path is visible from the LDL workflow.
- Confirmed-FH workflow: the High Risk FH checkbox activates FH management without automatically expanding DLCN. The FH additional-risk / target panel now sits outside the collapsible diagnostic body; severe LDL-C still triggers DLCN when FH is not confirmed, and explicit manual opening remains available.
- Medication workflow: patient-specific medication plan precedes clinical guidance / safety notes; treated-patient optimisation never offers a lower dose of the same statin. Atorvastatin 40 mg ↔ rosuvastatin 20 mg and atorvastatin 80 mg ↔ rosuvastatin 40 mg are the matched high-intensity alternatives; the same statin cannot be selected below its recorded dose. Ezetimibe remains the preferred next oral step at the ceiling while the equivalent-dose alternative remains available for clinician choice.
- CrCl interface: switching between renal-sensitive statins reopens the shared calculator when no valid CrCl is available; a manual collapse is retained for an unchanged statin selection. Automated DOM-stub coverage is not a substitute for manual browser verification.
- Historical LDL-C is not automatically treated as untreated for DLCN. The GAC report-verification and DLCN untreated-status controls remain separate.
- MOH GAC wording no longer conflates the patient's current treatment status with the treatment status at the time of a historical blood test.
- Proband genetic-testing subsidy (once per lifetime) is distinguished from cascade-testing subsidy (once per variant).
- Pitavastatin CrCl boundaries use exact decimal fractions consistently; no automatic titration occurs when CrCl is missing or invalid.
- Rosuvastatin 40 mg is selectable only with confirmed CrCl ≥60 mL/min; the Asian-patient / renal caution is shown only when 40 mg is selected. The CrCl <30 mL/min contraindication remains applicable at any rosuvastatin dose. An unverified current dose above 20 mg/day pauses automatic optimisation.
- Known CKD with missing / invalid CrCl holds dose selection for pitavastatin, rosuvastatin, lovastatin and pravastatin; automatic optimisation is also held for rosuvastatin, lovastatin and pravastatin.
- Pitavastatin review reconciles ACE's CrCl 15–60 mL/min table with the current Singapore Livalo product information's separate GFR 30–59 / 15–29 and haemodialysis dose (1 mg/day initially; maximum 2 mg/day). The documentation and UI explicitly state that CrCl must not be substituted for GFR / eGFR.
- TG guidance now records fasting-status context and the distinct ACE and Healthier SG referral thresholds.
- CKD wording clarifies that CKD is a clinical diagnosis based on persistent kidney abnormalities or other markers, not one isolated result.

## 4. Automated test evidence

**Exact code SHA tested:** `9e702a3e5a9244ac7cd8ba0228f67b9b7599bd70`

**Workflow:** [47535300968](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47535300968)

| Metric | Result |
|---|---:|
| Runtime | Node.js 24 |
| Tests | 202 |
| Passed | 202 |
| Failed | 0 |
| Cancelled | 0 |

The suite includes 24,000 encoded SG-FRS input combinations, source-derived score-table assertions, clinical pathway and state-transition tests, exact CrCl boundary tests, GAC / FH workflow tests, TG boundary tests, DOM / ARIA checks and PWA / privacy assertions.

A passing suite verifies only the encoded and tested domain. It does not establish that every possible patient combination or clinical context has been tested.

## 5. Manual verification status

The maintainer previously checked the compact mobile header on a phone. The complete desktop / mobile / PWA acceptance matrix has **not** been freshly recorded for this exact candidate SHA.

Before public release, perform and record a smoke test on the exact candidate:
- Desktop and phone: load, refresh, narrow-screen layout and 200% zoom.
- Manual FH assessment button when current LDL-C is blank; historical LDL-C entry and report verification.
- TG fasting-status helper and conditional referral note.
- Core SG-FRS, FH, LDL treatment, CrCl and fenofibrate pathways.
- Keyboard navigation, focus behaviour, reset, theme, print, copy, native share and QR.
- PWA install, offline launch, reconnection and service-worker update.

Record device model, OS, browser, test date and candidate SHA. A preview link is not proof of a production deployment.

## 6. Governance and residual limitations

- No independent clinician sign-off is recorded. The review must not be described as independent clinical validation.
- No formal HSA classification determination, regulatory approval or legal opinion is claimed.
- No penetration test, external security certification or formal accessibility-conformance audit is claimed.
- The selected statin interaction prompts are not a comprehensive interaction database.
- Cockcroft–Gault CrCl has limitations and is not interchangeable with eGFR. Weight selection and the renal metric required by a specific product remain clinical responsibilities.
- The app is not a diagnostic service, prescribing system, patient record or substitute for clinical judgement.
- Public availability of source material does not establish redistribution or commercial-use rights.

## 7. Release gate

- [x] Source register reviewed and updated.
- [x] Clinical code and user-facing thresholds reconciled for the reviewed scope.
- [x] Boundary, missing-input and workflow regression tests added / updated.
- [x] Automated regression suite passed: 186/186 on the exact candidate SHA.
- [x] README, changelog, clinical specification, privacy notice and release notes updated.
- [ ] Manual candidate smoke test recorded for the latest FH / TG UI changes.
- [ ] Pull request approved and merged to `main` under repository protection rules.
- [ ] GitHub Pages deployment succeeds on the merged `main` SHA.
- [ ] Official `v1.9.4` tag and GitHub Release point to the deployed commit.
- [ ] Post-release smoke test recorded.

**Release decision:** engineering and project-maintainer source-to-code verification are complete for the reviewed scope. Keep the candidate on its feature branch until the manual smoke test and repository merge controls are satisfied. Do not claim independent clinical sign-off or regulatory approval.
