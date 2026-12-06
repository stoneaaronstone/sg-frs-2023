# Validation strategy and evidence

**Applies to:** SG-FRS-2023 v1.9.4  
**Automated runtime:** Node.js 24  
**Test command:** `node --test tests/*.test.mjs`

This document describes what the automated suite exercises and what remains outside its scope. Passing tests establish consistency for the encoded rules and tested cases; they do not prove clinical safety for every patient or guarantee defect-free operation.

## 1. Automated coverage

| Area | Coverage |
|---|---|
| SG-FRS-2023 | Published sex / ethnicity point tables, age strata, score totals, risk bands and 24,000 encoded input combinations |
| Input validation | Missing, malformed, non-finite and out-of-range values; no silent conversion to a valid clinical input |
| Pathway precedence | ASCVD, FH, diabetes, CKD, severe LDL-C, primary prevention and incomplete states |
| FH / DLCN | Group scoring, highest-item rules, untreated LDL-C, pathogenic variant points, VUS / negative genetic results, incomplete domains and clinician outcomes |
| FH state transitions | Negative assessment invalidation when source inputs change; possible / probable / definite DLCN results route to FH treatment while assessment is pending; targets appear only for active FH pathway; confirmed diagnosis is not silently cleared |
| FH disclosure workflow | High Risk confirmed-FH selection does not auto-expand DLCN; FH target-risk panel remains independently available; severe LDL-C still auto-expands DLCN when FH is not confirmed; explicit manual disclosure remains available |
| MOH GAC | Current and historical LDL-C thresholds, report verification, referral documentation and subsidy caveats |
| LDL-C treatment | Target precedence, treatment status, current versus historical LDL-C, statin intensity and ezetimibe prompts; prominent medication-plan placement before treatment options and clinical guidance; same-statin dose-floor enforcement; rosuvastatin 20-to-40 mg escalation where clinically appropriate; matched atorvastatin 40 mg / rosuvastatin 20 mg and atorvastatin 80 mg / rosuvastatin 40 mg alternatives; ezetimibe at the applicable statin ceiling; pathway-specific PCSK9 / inclisiran escalation |
| Renal / medication safety | Cockcroft–Gault arithmetic, CrCl-card relocation and auto-expansion when renal-sensitive current or proposed statins are selected, including rosuvastatin, exact decimal CrCl boundaries, pitavastatin limits, rosuvastatin limits, dialysis handling, fenofibrate limits and selected interactions |
| Triglycerides | >4.5 and ≥10 mmol/L boundaries, previous pancreatitis, secondary-cause review, fasting-status wording and Healthier SG referral prompts |
| UI / accessibility | Duplicate IDs, broken label / ARIA references, unnamed buttons, missing image alt text, conditional visibility and focus behaviour |
| Privacy / PWA | Share actions use the public app URL, no patient-input analytics events are configured, manifest / service-worker metadata and cache-version assertions |

The suite includes pure-function tests, source-to-markup assertions, state-transition tests and DOM stubs. It is not a real-browser clinical simulation. The CrCl-context DOM stub verifies that switching between renal-sensitive statins reopens an unassessed calculator, that the current-regimen CrCl summary remains below the existing dose when a proposed renal statin is also selected, that a manual collapse is preserved for an unchanged selection, and that pending possible-or-higher DLCN FH is reflected in the exclusion pill without diagnosing FH; manual browser verification remains required. The confirmed-FH disclosure regression tests exercise the state resolver and DOM structure; they do not replace a browser check of the exact checkbox interaction.

## 2. Renal boundary test strategy

CrCl thresholds are especially sensitive to floating-point rounding. The test suite checks exact decimal values immediately below, at and above the clinically relevant boundaries.

For pitavastatin, the tests cover:
- CrCl <15 mL/min, exactly 15 mL/min and values immediately above 15.
- Values immediately below 60 mL/min, exactly 60 mL/min and values immediately above 60.
- Dose selection, current-regimen safety and treatment optimisation using the same exact band.
- Missing and invalid CrCl: usual options and treatment-optimisation recommendations remain available at clinician discretion, with a visible renal-verification caveat; they are not treated as confirmed renal eligibility.
- Dialysis-dependent CKD: non-dialysis bands are not applied; the current Singapore Livalo haemodialysis limit is tested separately.

Rosuvastatin tests cover CrCl <30, 30–59 and ≥60 mL/min, known renal contraindication / dose-cap enforcement, unassessed CrCl remaining non-blocking with a caveat, 20-to-40 mg intensification when appropriate, Asian-patient caution, and matched high-intensity dose pairs.

## 3. Clinical source review

The source-to-rule mapping is maintained in [SOURCES.md](../SOURCES.md). The v1.9.4 review covers:

- SG-FRS-2023 reference tables and score endpoints.
- ACE lipid targets, treatment pathways and selected interaction prompts.
- DLCN scoring and MOH GAC referral / subsidy distinctions.
- Current versus historical LDL-C and untreated-only DLCN scoring.
- Pitavastatin, rosuvastatin, lovastatin, pravastatin, simvastatin / ezetimibe and fenofibrate renal safeguards.
- Dialysis-specific product information.
- ACE and Healthier SG triglyceride thresholds and referral language.

The review is a project-maintainer source-to-implementation exercise. It is not independent clinical sign-off.

## 4. Manual verification status

The latest mobile header layout has been checked by the maintainer on a phone. That check does not constitute a full device acceptance matrix.

The following require fresh, recorded verification against the exact release commit:
- Desktop and mobile browser workflows beyond the header.
- 200% browser zoom and narrow-screen overflow across all clinical cards.
- Keyboard-only navigation and screen-reader behaviour.
- PWA install, offline launch, reconnection and service-worker update on representative devices.
- Print, native share, QR display and clipboard behaviour across supported browsers.

Record device model, OS, browser, date and commit SHA when these checks are performed. Do not infer device coverage from a successful automated run.

## 5. Release evidence

The latest passing regression run for code commit `9c081262e7c0b58350b517543abd1f9943090d18` is [GitHub Actions run 47603205833](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47603205833): 212 passed, 0 failed, 0 skipped on Node.js 24. This is automated regression evidence only; browser/device testing and independent clinician sign-off remain separate release gates.

## 6. Explicit limitations

The project does not claim:
- Exhaustive testing of every conceivable patient combination or clinical context.
- Independent clinician sign-off or independent clinical validation.
- Formal HSA classification, regulatory approval or legal opinion.
- Penetration testing, external security certification or a formal threat-model review.
- WCAG accessibility-conformance certification.
- Complete drug-interaction coverage or a guarantee of defect-free operation.

Automated verification is necessary but insufficient for clinical deployment. Use current primary sources, exact product information and professional judgement for every patient.


The current candidate regression run on 6 December 2026 exercises 210 tests with 210 passing, 0 failing and 0 skipped. The suite includes explicit tests that unassessed CrCl does not gate rosuvastatin or pitavastatin options or pitavastatin optimisation, while known renal bands remain enforced. These remain automated DOM / source tests, not a substitute for manual browser verification.
