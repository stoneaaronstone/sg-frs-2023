# Deferred independent clinical review and future adoption / usability plan

**Status:** Deferred by project owner; this plan is retained for a future adoption/review phase. Current exploratory checks on Android, iPadOS and Windows are not exhaustive and do not rule out defects. Do not claim formal clinical review, validation or usability acceptance until a defined period of future adoption/use, structured feedback, independent review and governance approval have occurred.

## 1. What this plan is for

The project owner has chosen to defer independent clinical/pharmacist review and structured real-world desktop/mobile acceptance for now, and to complete engineering, accessibility and documentation work first. The owner's prior exploratory use across Android, iPadOS and Windows may be recorded as informal feedback only; device/browser versions, test scripts and tested commit were not captured. This is not a completed acceptance matrix.

The maintainer's source review and automated tests are not independent clinical validation. The next evidence should come from clinicians and pharmacists who were not responsible for implementing the relevant code, using synthetic scenarios and the deployed candidate build.

This plan does not ask users to enter real patient data. Do not use identifiable patient records, screenshots or clinical documents.

## 2. Suggested reviewers

Aim for:
- At least one independent primary-care/family-medicine clinician familiar with Singapore lipid-management workflows.
- A second clinician with lipid, cardiology, endocrinology or renal expertise for complex pathways.
- A pharmacist familiar with Singapore formulary and product-specific fenofibrate/statin dosing.
- A small group of intended end users for usability feedback.

Reviewers should disclose relevant conflicts and identify the guideline/product-information versions they use.

## 3. Clinical review protocol

For each synthetic case, ask the reviewer to independently determine the expected pathway and compare it with the application.

| Case group | Scenarios to review |
|---|---|
| SG-FRS | Each sex/ethnicity table, age endpoints, missing values, risk-band boundaries and treated/untreated BP |
| High-risk routing | Established ASCVD, ACS subtype, diabetes, CKD, dialysis, severe LDL-C and combinations of exclusions |
| FH | Suspected vs confirmed FH, incomplete DLCN, untreated vs treated LDL-C, historical LDL-C, VUS and negative genetic result |
| GAC | Current and historical LDL-C, objective report verification, referral criteria and subsidy caveats |
| LDL-C treatment | Primary/secondary prevention targets, current vs proposed regimen, statin ceiling, ezetimibe and specialist escalation |
| Renal safety | Missing, invalid and exact-boundary CrCl; CrCl vs eGFR; weight scalar; dialysis; product-specific limits |
| Fenofibrate | TG indication, exact formulation/strength, normal renal function, CrCl 30–59, CrCl <30, dialysis and statin combination |
| Triglycerides | >1.7, >4.5, exactly 10 and >10 mmol/L; fasting status; previous pancreatitis; referral thresholds |
| State transitions | Change patient pathway after selecting treatment; ensure stale proposals and copied summaries are cleared |

For each discrepancy record:
1. Synthetic case identifier (no patient identifier).
2. Source guideline/product insert and version/date.
3. Expected pathway and rationale.
4. Observed application result.
5. Whether discrepancy could change diagnosis, target, treatment, dose, monitoring or referral.
6. Severity and recommended correction.
7. Reviewer name/role and date, if they consent to being identified in the project record.

Do not ask reviewers to sign off on the whole application if they reviewed only selected pathways.

## 4. Desktop manual acceptance protocol

Record the exact build/commit, device model, operating system, browser and version, display resolution, date and tester.

- [ ] Open the live application and confirm the displayed application version.
- [ ] Reload and confirm no calculation-error banner or uncaught error.
- [ ] Complete one synthetic SG-FRS case and verify score/output against an independent calculation.
- [ ] Test incomplete and invalid inputs.
- [ ] Test one high-risk pathway and one FH/DLCN case.
- [ ] Test current/proposed statin treatment and a known renal boundary.
- [ ] Test TG 5.2 mmol/L, secondary-cause review and fibrate selection; confirm the CrCl panel appears only after the explicit selection.
- [ ] Test TG ≥10 mmol/L and confirm specialist warning is prominent.
- [ ] Test reset, copy, print, theme, share and QR failure fallback.
- [ ] Navigate using keyboard only; verify logical order, visible focus, no trap and focus restoration.
- [ ] Test 200% text zoom and narrow window/reflow.
- [ ] Confirm copied summary contains the current visible values and no stale proposal.
- [ ] If testing installed PWA: install, close, reopen offline, reconnect and confirm update behaviour.

## 5. Mobile and assistive-technology acceptance

Use actual devices, not only responsive emulation.

- [ ] iPhone/iPad Safari with VoiceOver.
- [ ] Android Chrome with TalkBack.
- [ ] Touch target and scrolling behaviour.
- [ ] Portrait/landscape and browser zoom/text enlargement.
- [ ] PWA install, offline launch, reconnection and service-worker update.
- [ ] Dynamic result announcements and dialog focus behaviour.

Desktop screen-reader coverage should include at least one supported browser with NVDA or equivalent. Record versions and any differences.

## 6. Feedback template

Use the repository's [Clinical feedback or bug report issue form](https://github.com/stoneaaronstone/sg-frs-2023/issues/new/choose). Include:
- Application version and commit (if available).
- Browser/device/OS.
- Synthetic scenario and steps to reproduce.
- Expected vs actual behaviour.
- Clinical source/product information where relevant.
- Whether the issue affects calculation, clinical pathway, dose, referral, accessibility or usability.

Never include patient names, NRIC/FIN, dates of birth, medical-record numbers, identifiable screenshots, records, credentials or confidential institutional information. Public GitHub issues are visible to everyone.

## 7. Future adoption and post-deployment monitoring

Before making claims that the application is properly reviewed or validated, establish an intended-use and governance framework, then collect structured feedback during an appropriate future period of adoption/use. Track software version, user role, context of use, feedback, errors, near misses, workarounds, accessibility barriers and clinical concerns. Do not collect patient-identifiable information in public channels. Review the accumulated evidence with independent clinical/pharmacy stakeholders and the responsible governance owner. Adoption is not proof of safety; it is one source of post-deployment evidence.

## 8. Review record

| Field | Record |
|---|---|
| Application version / commit | |
| Reviewer role | |
| Date | |
| Browser / device | |
| Pathways reviewed | |
| Synthetic cases reviewed | |
| Critical discrepancies | |
| Non-critical discrepancies | |
| Accessibility/usability observations | |
| Recommendation | |
| Follow-up owner / date | |

A review is complete only for the pathways and cases actually assessed. No independent sign-off is implied by the existence of this template.
