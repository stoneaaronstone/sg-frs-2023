# Clinical software risk-management file

**Application release baseline:** v2.0.0 (published 9 December 2026; tag `v2.0.0`)

**Document version:** 1.0  
**Document owner:** Project maintainer  
**Last reviewed:** 13 December 2026  

**Status:** preliminary qualitative register; not a completed ISO 14971 risk-management file or safety case  
**Application release history:** v2.0.0 remains the published release. The v2.0.1 code-bearing beta baseline reviewed on 13 December 2026 is `a1d32bdeabfa339643601030d578aebf1f2aaa5c`; PR #266 restores the ACE fenofibrate–rosuvastatin 10 mg/day interaction ceiling; PR #267 makes the same-URL existing-client upgrade test track the actual v132/v131 cache transition. The code-bearing beta baseline passed 385/385 Node tests, Chromium checks, CodeQL, same-repository beta-source policy and Cloudflare Pages deployment. v2.0.1 is not released. The full clinical and security review and independent risk acceptance remain outstanding.
**Owner:** project maintainer; independent clinical safety reviewer not assigned

## 1. Purpose and scope

This record identifies selected foreseeable hazards associated with a browser-based cardiovascular risk and lipid-management reference tool. It is informed by the risk-management concepts in ISO 14971 but does not claim conformity.

The application is not an autonomous diagnostic or prescribing system. The clinician remains responsible for verifying inputs, interpreting outputs, reviewing the complete clinical context and consulting current guidance and product information.

## 2. Risk-analysis method and limitations

The current register is qualitative. Formal severity/probability scales, risk acceptability criteria, overall residual-risk evaluation and independent approval have not been established. No numerical risk score is assigned because a defensible, approved scoring method and independent review are not in place.

The entries below are hazard-analysis prompts, not declarations that residual risk is acceptable.

## 3. Preliminary hazard register

| ID | Hazard / foreseeable sequence | Potential harm | Existing controls evidenced in software/docs | Verification evidence | Outstanding work |
|---|---|---|---|---|---|
| H-01 | Incorrect, incomplete or misunderstood patient inputs produce a misleading risk estimate or treatment prompt | Misclassification, delayed assessment or inappropriate treatment consideration | Input validation, incomplete states, range checks and explicit limitations | Regression and Chromium input-validation scenarios | Independent usability review of input comprehension and error recovery |
| H-02 | SG-FRS CHD output is interpreted as total ASCVD or stroke risk | Under-recognition of non-coronary vascular risk | Explicit CHD endpoint limitation in app and documentation | Regression source/message contracts | Confirm users understand the limitation in observed-use testing |
| H-03 | DLCN score or genetic result is mistaken for a definitive FH diagnosis, or an untested result is represented as a negative result | Missed FH assessment, inappropriate reassurance or referral | Separate clinician-recorded assessment, pending state, untreated LDL handling, VUS distinction and explicit not-assessed / negative / pathogenic genetic-result states (PR #194) | DLCN unit tests and FH-routing regression/browser scenarios; PR-head CI passed on e74b1c3a9fdc8a70e1db6e80c94f55f2a5d4a0c2 (360/360 Node.js; Chromium, responsive, mobile and WCAG jobs) | Independent lipid/genetics review and usability assessment |
| H-04 | Incorrect pathway precedence or ASCVD subtype changes target selection | Inappropriate intensity or LDL-C target | Dedicated pathway resolver and explicit ACS subtype workflow | Resolver tests, regression and Chromium pathway scenario | Independent line-by-line ACE target audit |
| H-05 | CrCl is confused with eGFR, incorrectly calculated or rounded across a dose boundary | Inappropriate drug/dose selection | Cockcroft–Gault helper, exact rational comparison, explicit CrCl terminology and boundary tests | Regression suite and renal-specific tests | Independent renal/pharmacist calculation review |
| H-06 | Dialysis is processed using ordinary non-dialysis renal bands or routine lipid targets | Inappropriate dosing or treatment advice | Dialysis-specific state and pathway handling; non-dialysis CrCl prompts suppressed | Regression and Chromium pathway tests | Independent renal/lipid specialist review |
| H-07 | Statin intensity, intolerance or switch logic produces a lower-than-intended regimen or inappropriate escalation | Suboptimal or excessive lipid-lowering therapy | Intensity helper, dose-option selectors, high-intensity intolerance exception, selected interaction dose limits including the ACE fenofibrate–rosuvastatin 10 mg/day ceiling (PR #266), and ACE specialist / renal-monitoring warning for rosuvastatin 40 mg/day | 385/385 Node tests and Chromium checks on beta code-bearing baseline `a1d32bdeabfa339643601030d578aebf1f2aaa5c`; direct interaction tests cover the 16 numeric ceilings | Independent pharmacist/prescriber review of all drug/dose combinations; CK/intolerance workflow and simvastatin 80 mg duration remain unstructured |
| H-08 | Selected interaction checker is mistaken for a comprehensive medication-interaction review, or its selected medicines/result are omitted from the copied summary | Important interaction is missed or handover is incomplete | Scope limitation is stated; selected ACE Table 3 entries only; summary records selected statins, concomitant medicines and interaction output (PR #194); PR #266 restores the fenofibrate–rosuvastatin 10 mg/day ceiling | Current 31-row interaction inventory, 16 numeric dose-rule tests, avoid/stop tests and beta 385/385 Node suite | Independent medication review and full pathway-to-summary integration matrix; selected table is not a comprehensive DDI service |
| H-09 | TG/fibrate branch omits secondary causes, renal/formulation restrictions or statin-combination limits | Inappropriate fibrate use or missed interaction-related dose restriction | TG classification/router, secondary-cause step, CrCl context, product-specific formulation wording and the ACE fenofibrate–rosuvastatin 10 mg/day maximum | TG boundary/regression tests, direct interaction rule tests and beta 385/385 Node suite | Independent lipid/renal/pharmacist review of formulations, interaction wording and referral pathway |
| H-10 | Stale or partial service-worker cache loads inconsistent app assets | Incorrect or broken workflow after update/offline launch | Required core assets must cache before install/activation; PR #267 makes the existing-client upgrade test derive the actual current/retired cache namespaces from `sw.js` | Service-worker install tests and Chromium same-URL v121-to-v132 upgrade test; v116/v121/v131 cache retirement verified on beta | Manual device-level update and interrupted-network testing |
| H-11 | Dynamic content is inaccessible or a warning is not announced/perceivable | User misses important validation or safety information | Semantic controls, live regions, invalid-state associations and axe scan | Static accessibility tests and scoped axe workflow | Manual keyboard, screen-reader, zoom/reflow and touch evaluation |
| H-12 | User enters identifiable clinical information or assumes browser memory means guaranteed confidentiality | Privacy breach or inappropriate disclosure | No account/backend patient database, privacy notice, synthetic-data warnings and local QR sharing | Source review and selected browser tests | Formal data-flow review across all integrations and browser/device limitations |
| H-13 | Copied clinical summary omits FH target modifiers or the selected interaction review | Incomplete handover or misleading record of the assessment performed | Summary now includes FH additional-risk determinants, selected statins / concomitant medicines and ACE Table 3 result (PR #194) | Summary regression coverage; PR-head CI passed on e74b1c3a9fdc8a70e1db6e80c94f55f2a5d4a0c2 (360/360 Node.js; Chromium, responsive, mobile and WCAG jobs) | End-to-end pathway/state matrix and clinician review of summary completeness |
| H-14 | Public feedback endpoint receives automated abuse or creates excessive GitHub issues | Repository noise, resource exhaustion or unexpected token/API use | Origin allowlist, honeypot, field validation, JSON content-type check and 32 KB streaming request cap (PR #194) | Feedback endpoint unit tests; PR-head CI passed on e74b1c3a9fdc8a70e1db6e80c94f55f2a5d4a0c2 (360/360 Node.js; Chromium, responsive, mobile and WCAG jobs) | Cloudflare rate limiting, abuse monitoring and token-scope/rotation review |
| H-15 | Hidden historical untreated LDL-C overrides the visible current untreated LDL-C after treatment status changes | DLCN point score may be based on a stale or non-visible value, potentially changing FH assessment and pathway | PR #225 uses the historical baseline only when the current LDL-C is marked treated; current untreated LDL-C is used when marked untreated; historical GAC eligibility remains separate | PR #225 Node and Chromium regression checks passed; merged beta includes the correction | Residual verification: manually exercise treated → untreated → treated transitions and obtain clinical-owner confirmation of the intended untreated-result selection rule |
| H-16 | Incomplete Cockcroft–Gault inputs clear the shared demographics age field's `aria-invalid` state while the age value remains invalid | Screen-reader users may not receive the correct invalid-state cue for the age input | PR #225 keeps shared age validation owned by the demographics validator; incomplete CrCl state no longer clears it | PR #225 regression and Chromium checks passed; merged beta includes the correction | Residual verification: manual keyboard and screen-reader testing remains required |
| H-17 | Statin-associated muscle symptoms or CK abnormalities are not triaged through the ACE Figure 6 pathway | Missed myopathy/rhabdomyolysis escalation, inappropriate continuation or unsafe rechallenge | General pre-statin CK >5× ULN investigation reminder, selected myopathy interaction warnings and clinician responsibility disclaimer; no structured CK pathway | Wording and interaction tests only; no CK threshold/state-transition tests | Independent lipid-specialist/pharmacist adjudication of ACE Figure 6 versus Healthier SG CK language, then approved symptom/CK/repeat/withdrawal/rechallenge/referral workflow and tests |
| H-18 | Hepatic or reproductive safety states are not captured before lipid-lowering treatment | Inappropriate treatment consideration in severe hepatic disease, pregnancy, preconception or breastfeeding; missed hepatotoxicity | General safety reminders, explicit decompensated-cirrhosis/acute-liver-failure warning and product-specific Trolate cautions | Source/message and selected product-warning tests; no structured state or result-pathway tests | Independent lipid/hepatology/obstetric/pharmacy review of exact local wording and whether structured attestations/gates are required |
| H-19 | Aggregate DM modifier attestation or clinician-entered CKD state is mistaken for verified individual clinical criteria | Incorrect DM/CKD target or intensity classification | Four ACE DM modifiers described; CKD persistence wording and clinician-attestation boundary; dialysis separated from non-dialysis CKD | Pathway/state regression tests; no complete behavioral matrix for every modifier, CKD persistence boundary or transplant history | Independent diabetes/renal/lipid review and focused boundary tests; app does not diagnose CKD from laboratory values |


## 4. Risk-control verification

A control is not considered verified merely because it is described in documentation. Verification should identify:

- the hazard and hazardous situation addressed;
- the exact control in code, interface, workflow or user information;
- the test method and expected result;
- the exact commit and evidence link;
- any failure, deviation or limitation;
- the reviewer and review independence.

Where a control depends on user understanding, a unit test is insufficient; observed-use evaluation is needed.

## 5. Residual risk and benefit-risk conclusion

No overall residual-risk acceptability decision or benefit-risk conclusion has been made. This requires a defined risk-acceptability policy, complete hazard analysis, verified controls and independent clinical safety review.

Until then, describe this file as preliminary and do not claim the application is clinically safe for routine deployment.

## 6. Post-release monitoring

Record reported clinical-source discrepancies, calculation defects, security/privacy issues, accessibility barriers and unexpected user interpretations. Each report should be triaged, linked to affected requirement and hazard IDs, investigated using synthetic data, corrected through change control and retested on an identified commit.


## v2.0.0 release risk-control updates

The published v2.0.0 release includes additional software controls relevant to the preliminary hazard analysis: semantic `[hidden]` enforcement for inapplicable content; responsive header un-sticking for short viewports/high zoom; ownership-aware DM risk-factor auto-routing; dialysis-dependent CKD synchronization and non-dialysis CrCl invalidation; and clinician-confirmed FH/DLCN disclosure separation. These are recorded as implemented software controls, not independently verified risk reductions.

| Risk area | Implemented control reference | Status / residual action |
|---|---|---|
| Inapplicable score or pathway leakage | `index.html`, `styles.css`, `src/progressive-disclosure-view-model.js` | Automated regression/browser evidence recorded in [validation](./validation.md); manual clinical scenario review outstanding |
| Viewport obstruction | `styles.css`, header layout logic in `index.html` | 17 automated viewport/zoom cases passed on the recorded release and current-main baselines; device/assistive-technology acceptance outstanding |
| DM pathway state ownership | `src/dm-risk-factor-state.js`, `#dmAdditionalRisk`, `#exclDm` | Unit/browser evidence passed in the recorded CI baseline; independent clinician review outstanding |
| Dialysis and renal context | `src/dialysis-ckd-state.js`, CrCl resolver modules | Unit/browser evidence passed in the recorded CI baseline; independent renal pharmacist review outstanding |
| Confirmed FH / DLCN disclosure | FH assessment/disclosure and pathway modules | Regression/browser evidence passed in the recorded CI baseline; independent FH review outstanding |

No risk-acceptability decision, independent safety sign-off, completed ISO 14971 process or formal medical-device safety case is claimed.
