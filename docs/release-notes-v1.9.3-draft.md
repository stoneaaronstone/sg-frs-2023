# SG-FRS-2023 v1.9.3 — draft release notes

**ARCHIVED HISTORICAL WORKING DRAFT — SUPERSEDED; NOT THE RELEASE RECORD**

**Proposed version:** v1.9.3  
**Latest published version at the time this draft was prepared:** v1.8.0  
**Historical status:** This document records the draft state before publication on 3 December 2026. The stable v1.9.3 GitHub Release is now published. Use [the final published release notes](./release-notes-v1.9.3.md) and [GitHub Release page](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.3) as authoritative.

## Release highlights

### A more complete lipid-management workflow

- Reorganises the assessment around high-risk condition screening before general-population SG-FRS estimation.
- Adds a clearer treated/untreated LDL-C workflow and a more structured review of current therapy when LDL-C remains above target.
- Improves the distinction between confirmed FH, suspected FH and incomplete DLCN assessment.
- Adds stepwise treatment optimisation prompts while preserving clinician decision-making.

### Renal-dose and pathway safety refinements

- Keep CrCl optional and distinguish unassessed renal status from normal renal function.
- Apply the ACE rosuvastatin and pitavastatin CrCl rules, preserve the lovastatin caution-versus-cap distinction, and display the conditional simvastatin–ezetimibe eGFR caution without deriving eGFR from CrCl.
- Route dialysis-dependent patients consistently through CKD-related pathway logic.
- State the SG-FRS endpoint limitation: myocardial infarction and coronary death are estimated; ischaemic stroke is not included.

### Additional clinical reference support

- Adds selected statin interaction prompts based on ACE Supplement 1; this remains a focused reference, not a comprehensive interaction checker.
- Adds statin-specific renal guidance linked to Cockcroft–Gault CrCl.
- Adds a separate triglyceride/pancreatitis-risk pathway with formulation-specific fenofibrate renal cautions.
- Adds safeguards for stale renal values, untreated LDL-C scoring, incomplete inputs and pending recommendations.

### Usability and PWA improvements

- Adds System, Light and Dark appearance settings.
- Refines progressive disclosure, workflow navigation and incomplete-state messaging.
- Improves browser, PWA and social-preview image compatibility by generating PNG/ICO assets from the canonical vector artwork during deployment.
- Refreshes the service-worker application-shell cache generation.

## Verification summary

The application underwent extensive source-to-implementation analysis, calculation checks, synthetic patient-scenario testing and boundary testing. Results for the scenarios exercised were consistent with expected results derived from the applicable official guidance. The latest applicable ACE/MOH guideline materials were reviewed and re-verified during this review cycle. The application was tested on Android and iOS devices, with no blocking issues identified during that testing. The code candidate commit `f7620d0d7cc4e9e0ffed30e7275ae4fe48e69d3b` passed the regression workflow with 141 tests passed and 0 failed ([workflow run](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47099282733)); its GitHub Pages deployment also succeeded ([deployment run](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47099282753)). These activities reduce risk but do not guarantee the absence of undiscovered defects or device-specific issues. Independent clinician sign-off has not been obtained.

## Clinical impact statement

The v1.9 development series contains substantive workflow and clinical decision-support changes compared with v1.8.0. The v1.9.3 icon/deployment maintenance patch itself does not change clinical calculations, thresholds or recommendations. The full candidate must be reviewed as a whole; this draft does not assert that every clinical output has been independently validated.

## Important limitations

- Intended for healthcare professionals as an independent calculation/reference aid.
- Not for patient self-diagnosis or self-treatment.
- Not a substitute for clinical judgement, current ACE/MOH guidance, product information or local protocols.
- SG-FRS-2023 estimates 10-year coronary heart disease risk, not total ASCVD or stroke risk.
- The statin interaction reference is not comprehensive.
- Cockcroft–Gault estimates CrCl, not eGFR; clinicians must select the appropriate weight scalar.
- Fenofibrate formulation and dosing must be checked against the exact Singapore product information.
- No HSA classification determination, regulatory approval or independent clinical sign-off is claimed.

## Historical publication gate

The instructions in this section applied before publication and are retained only to explain the original draft workflow. They have been superseded. v1.9.3 is now published; do not use this draft as release notes or as the current publication checklist.
