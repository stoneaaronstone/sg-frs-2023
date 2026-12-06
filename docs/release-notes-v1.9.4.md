# SG-FRS-2023 v1.9.4 release notes

**Date:** 6 December 2026  
**Application status:** merged into `main` and deployed to GitHub Pages.  
**Formal publication:** [Git tag `v1.9.4`](https://github.com/stoneaaronstone/sg-frs-2023/tree/v1.9.4) and [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.4) published on 6 December 2026. The full manual desktop/mobile/PWA acceptance matrix remains outstanding; see the [release audit](../PRE_RELEASE_AUDIT.md).

## Summary

v1.9.4 is a clinical-safety and workflow-maintenance release. It tightens renal-dose boundaries, improves FH assessment when only historical LDL-C is available, clarifies MOH GAC eligibility and subsidy limits, and aligns the triglyceride workflow with current Healthier SG referral guidance.

## Clinical changes

### FH and MOH GAC
- A DLCN possible / probable / definite result activates the ACE-guided FH treatment pathway while clinical assessment is pending; the score does not automatically diagnose FH. The app pauses SG-FRS and exposes the applicable Singapore FH target assessment.
- FH LDL-C target prompts are attributed to the Singapore Lipid CPG / AMS-ACE ACG Figure 1: consider <1.8 mmol/L for age >40 or additional CV risk factors, and <2.6 mmol/L for age ≤40 without additional risk factors. ACE Recommendation 4 supplies the intensive-treatment recommendation.
- The recommendation card now promotes the immediate medication action (statin optimisation, ezetimibe add-on, or PCSK9 / specialist consideration) in a prominent callout.
- The patient-specific medication plan appears before clinical guidance and safety notes. For treated patients, the app never offers a lower dose of the current statin as optimisation. Where clinically appropriate, it considers increasing rosuvastatin from 20 mg to 40 mg and atorvastatin from 40 mg to 80 mg before treating the statin as maximised. High-intensity alternative statins use matched dose pairs (atorvastatin 40 mg ↔ rosuvastatin 20 mg; atorvastatin 80 mg ↔ rosuvastatin 40 mg). Ezetimibe remains the preferred next oral step at the applicable statin ceiling, while the matched-dose alternative remains available for clinician selection.
- FH / DLCN assessment can be opened when current LDL-C is missing, allowing a clinician to record historical LDL-C and other DLCN domains.
- Historical LDL-C is separated into two uses: MOH GAC documentation and DLCN scoring. DLCN LDL points require confirmation that the result was measured untreated.
- A VUS does not confirm FH. A negative genetic panel does not exclude a clinical FH diagnosis.
- The GAC prompt now distinguishes the clinical referral threshold (Singapore citizen / permanent resident and LDL-C ≥5.5 mmol/L currently or at a documented point in the past) from subsidy requirements.
- Referral documentation prompts include the LDL-C value, test date and objective report. Subsidy remains subject to current approved clinical-pathway and site criteria; proband testing is subsidised once per lifetime and cascade testing once per variant.
- LDL-C >4.9 but <5.5 mmol/L does not meet the GAC threshold; consider a relevant specialist outside GAC if suspicion remains.

### Renal and lipid-lowering therapy
- Pitavastatin CrCl comparisons use exact decimal fractions at 15 and 60 mL/min across dose selection, current-regimen review and treatment optimisation.
- Missing or invalid CrCl does not block the usual pitavastatin dose shortlist or treatment-optimisation pathway; a renal caveat remains visible. The 4 mg option remains available provisionally at clinician discretion when CrCl is unassessed or below the ACE band, with an explicit caveat. Known CrCl 15–60 mL/min applies the ACE maximum of 2 mg/day; CrCl below 15 mL/min is outside the ACE band and requires product-specific GFR review, not an automatic app contraindication.
- When CrCl is known, apply the rosuvastatin renal restriction: CrCl 30–59 mL/min has a 20 mg/day maximum; CrCl <30 mL/min is contraindicated at any dose. When CrCl is unassessed or invalid, retain usual dose options at clinician discretion with an explicit caveat. For Asian patients, show the high-dose caution when >20 mg is selected; routine maintenance is generally up to 20 mg/day and higher doses require individualised review.
- Switching between renal-sensitive statins reopens the shared Cockcroft–Gault calculator when CrCl has not been assessed; a manual collapse is preserved when the selected agent is unchanged.
- Missing or invalid CrCl does not block renal-sensitive statin dose selection or the usual optimisation pathway, including in recorded CKD. The app shows an explicit caveat; known numeric CrCl restrictions are enforced when a valid value is supplied.
- Dialysis-dependent patients are not assigned non-dialysis CrCl bands. The current Singapore Livalo product information is shown separately for GFR 30–59, GFR 15–29 and haemodialysis (1 mg/day initially; maximum 2 mg/day); CrCl is not treated as GFR / eGFR.
- Current-regimen capture includes simvastatin 5 mg.

### Triglycerides and CKD
- The TG workflow asks clinicians to confirm fasting status when interpreting severe-TG / pancreatitis thresholds.
- It distinguishes ACE's TG ≥10 mmol/L specialist-assessment threshold from the Healthier SG / MOH >10 mmol/L referral threshold.
- Persistent TG >4.5 mmol/L despite dietary changes and maximum tolerated drug therapy prompts consideration of endocrinology referral.
- CKD wording clarifies that diagnosis depends on persistent kidney abnormalities or other markers of kidney damage, not one isolated result. Low-dose statin initiation and cautious titration are reinforced.

## Usability and technical changes

- Mobile header actions remain compact and evenly distributed in a single row.
- The historical FH workflow is available even when no current LDL-C result is entered.
- Responsive clinical sections and existing full-width TG / LDL-C layouts are retained.
- PWA cache version is incremented to v40 to ensure clients can receive the updated application.
- Preview service-worker cache version is incremented independently; its offline shell now precaches the manifest and all linked icon assets using matching request URLs, including the maskable icon.
- When both current and proposed statins are renal-relevant, a read-only current-regimen CrCl summary remains below the existing dose while the single patient CrCl calculator appears before the proposed dose selector.
- Pending possible-or-higher DLCN FH is now reflected in the exclusion status pill as an assessment pending; it is not labelled as a confirmed FH diagnosis.
- BP treatment-status text now uses the same field-title typography as the systolic BP label.
- The privacy notice now explains that the QR service receives only the public application URL, not calculator values or patient summaries.

## Verification

The full automated regression suite and exact GitHub Actions run are recorded in [docs/validation.md](./validation.md) and [PRE_RELEASE_AUDIT.md](../PRE_RELEASE_AUDIT.md). Tests cover SG-FRS reference tables, FH/DLCN transitions, GAC prompts, lipid treatment pathways, exact renal boundaries, dialysis handling, TG thresholds, responsive markup and privacy-sensitive sharing behaviour.

## Important limitations

- This is clinical decision support, not a diagnosis, prescription or substitute for clinician judgement.
- No independent clinician sign-off or formal HSA classification determination is claimed.
- Automated tests do not prove that every patient scenario is safe or that the software is defect-free.
- A complete browser / device / offline-PWA acceptance matrix has not yet been documented for the deployed v1.9.4 application.
- The application does not provide a comprehensive drug-interaction database, penetration-test certification or accessibility-conformance certification.

Always verify the current ACE guideline, MOH / Healthier SG protocol and exact Singapore-registered product information before clinical use.
