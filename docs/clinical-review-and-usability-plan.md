# Clinical review and usability plan

**Application release baseline:** v2.0.1 (published 13 December 2026; tag `v2.0.1`)

**Status:** independent clinical/pharmacist review remains outstanding; no sign-off is implied by publication or by the release documentation.

## Current governance status

SG-FRS-2023 is maintained as a personal development project and is used for informal testing with a small trusted group of clinicians. It is not represented as broadly deployed. There has been no independent clinician sign-off or independent pharmacist sign-off. Automated tests and maintainer source review are not substitutes for those reviews.

## Independent clinical review

Arrange review by clinicians who did not implement the relevant pathways. The minimum review should include a Singapore primary-care/family-medicine clinician. Seek additional lipid/cardiology, endocrinology and renal expertise for the relevant pathways.

Use synthetic cases with independently calculated expected outcomes. Include:

- SG-FRS age, sex, ethnicity, total cholesterol, HDL, smoking and systolic BP boundaries;
- high-risk-condition precedence and ASCVD target distinctions;
- DLCN domains, untreated LDL-C, confirmed/suspected FH and negative genetic-test limitations;
- MOH GAC eligibility versus clinical FH diagnosis;
- diabetes and non-dialysis CKD targets;
- statin intensity, intolerance, interactions and treated-regimen optimisation;
- Cockcroft–Gault CrCl, renal dose boundaries and dialysis-specific handling;
- clinician-confirmed FH/DLCN disclosure, DM-specific risk-factor ownership transitions, FH-risk synchronization and dialysis/CKD state synchronization;
- responsive workflow usability at mobile/tablet/desktop widths, 200%–300% zoom, short viewport heights (≤440 CSS px), semantic disclosure and Light/Dark/Auto themes;
- triglyceride thresholds, secondary causes, formulation-specific fenofibrate information and escalation.

For each case, record the source, expected result, observed result, discrepancy, reviewer and disposition. Resolve discrepancies before considering a clinical release.

## Independent medication review

A pharmacist or appropriately experienced prescriber should verify exact Singapore product information for every displayed formulation, strength, renal restriction, contraindication, interaction and monitoring prompt. Do not generalise dosing between fenofibrate formulations or products.

## Usability and accessibility

Complete the manual protocol in [accessibility review](./accessibility-audit.md). Include clinicians with different levels of familiarity with the pathways. Observe whether users can identify incomplete inputs, understand the SG-FRS endpoint, distinguish clinical FH from GAC subsidy eligibility, recognise CrCl versus eGFR, and interpret dialysis/TG warnings.

## Documentation of evidence

For every review, record:
- reviewer role and independence from implementation;
- date and exact application commit;
- device, operating system, browser and assistive technology versions where relevant;
- synthetic scenario and source version;
- expected and observed output;
- issue severity, corrective action, retest and sign-off decision.

Do not publish identifiable patient information or confidential institutional material in test evidence.

## Claims boundary

Until the work above is completed, describe the project as an informally tested clinical reference aid with automated regression coverage. Do not claim clinical validation, formal usability acceptance, regulatory approval, HSA classification or broad deployment.
