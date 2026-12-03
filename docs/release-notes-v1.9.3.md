# SG-FRS-2023 v1.9.3

**Release date:** 3 December 2026  
**Previous published release:** v1.8.0

## Highlights

### Clinical workflow and lipid-management support
- Reorganises assessment so established high-risk conditions and familial hypercholesterolaemia (FH) screening are considered before general-population SG-FRS estimation.
- Adds a clearer treated/untreated LDL-C workflow, historical untreated LDL-C handling and a structured review of current therapy when LDL-C remains above target.
- Improves distinction between confirmed FH, suspected FH and incomplete Dutch Lipid Clinic Network (DLCN) assessment; incomplete domains are not silently treated as negative.
- Adds stepwise treatment-optimisation prompts while keeping prescribing decisions with the clinician.
- Adds a separate triglyceride pathway with secondary-cause/lifestyle prompts, pancreatitis-risk thresholds and formulation-specific fenofibrate renal cautions.

### Renal and medication-safety refinements
- Keeps Cockcroft–Gault creatinine clearance (CrCl) optional and distinguishes unassessed renal status from normal renal function.
- Applies the ACE rosuvastatin CrCl contraindication and dose restriction, pitavastatin renal-dose band, and lovastatin caution without incorrectly converting that caution into a hard dose cap.
- Adds the conditional ACE simvastatin–ezetimibe caution when eGFR is below 60 mL/min/1.73 m²; eGFR is not inferred from Cockcroft–Gault CrCl.
- Treats dialysis-dependent status as CKD for pathway routing and improves handling of stale renal values and incomplete inputs.
- Adds a selected statin-interaction quick reference based on ACE Supplement 1. It is not a comprehensive interaction checker.

### Risk communication and usability
- Clarifies that SG-FRS-2023 estimates 10-year coronary heart disease risk (myocardial infarction and coronary death), not ischaemic stroke or total ASCVD risk.
- Adds System, Light and Dark appearance settings and refines progressive disclosure, workflow navigation and pending/incomplete-state messaging.
- Improves browser/PWA icon and social-preview compatibility by generating raster assets from the canonical vector artwork during deployment, and refreshes the service-worker application-shell cache.

## Verification

- The project performed extensive source-to-implementation analysis, calculation checks, synthetic patient-scenario testing, boundary testing and iterative regression testing against the applicable Singapore ACE/MOH source material reviewed for this release cycle.
- Automated regression workflow [47100451214](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47100451214) passed **141/141 tests** on commit `8afb6b84dd5532dadfa585db8affee71f458099e`.
- GitHub Pages deployment workflow [47100451039](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47100451039) succeeded on the same commit.
- The application was tested on Android and iOS devices by the project maintainer, with no blocking issues identified during that testing.

These checks support the tested implementation but do not guarantee the absence of undiscovered defects or device-specific issues. Independent clinician sign-off has not been obtained.

## Important limitations

- Intended for healthcare professionals as an independent calculation and reference aid; not for patient self-diagnosis or self-treatment.
- Not a substitute for clinical judgement, current ACE/MOH guidance, Singapore product information or local protocols.
- SG-FRS ethnicity tables in this application cover Chinese, Malay and Indian groups; do not apply a proxy table to other or mixed ethnicity groups.
- Cockcroft–Gault estimates CrCl, not eGFR. Clinicians must select and verify the appropriate weight scalar and interpret renal results in context.
- The statin interaction quick reference is limited to selected entries and must not replace a full interaction check or medication reconciliation.
- Fenofibrate formulation-specific dosing and contraindications must be checked against the exact Singapore product information.
- No HSA classification determination, regulatory approval or independent clinical sign-off is claimed.

## Change scope note

The v1.9 development series includes substantive clinical-workflow and decision-support changes compared with v1.8.0. The final v1.9.3 maintenance work also includes PWA asset and deployment improvements; that icon/deployment patch itself does not change clinical calculations, score tables, thresholds or treatment recommendations.
