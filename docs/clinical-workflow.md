# Clinical workflow reference

**Application release baseline:** v2.0.1 (published 13 December 2026; tag `v2.0.1`)

This document summarises selected application routing and important clinical distinctions. The current primary-source register is [SOURCES.md](../SOURCES.md). Always consult the live ACE guideline and exact Singapore product information before clinical use.

## Pathway precedence

The application uses condition-first routing. In broad terms, established ASCVD takes precedence, followed by FH assessment / possible or higher DLCN pathways, diabetes, CKD and severe LDL-C pathways; SG-FRS is used for eligible general-population assessment when higher-risk pathways do not supersede it. The exact branch is determined by the current app logic and entered data.

A clinician-recorded FH diagnosis is distinct from a calculated DLCN category or genetic test result. A pending FH assessment is not a negative assessment.

## SG-FRS-2023

SG-FRS estimates 10-year coronary heart disease risk (non-fatal myocardial infarction and coronary death). It is not a total ASCVD score and does not estimate stroke risk. The official score sheet uses an inclusive total-cholesterol upper band of **≥7.3 mmol/L** for both sexes. See the official score sheet in [SOURCES.md](../SOURCES.md).

## FH and GAC

DLCN categories are conventionally: possible 3–5 points, probable 6–8 and definite >8. Only untreated LDL-C contributes to the LDL-C scoring domain. A variant of uncertain significance is not a pathogenic/likely pathogenic result. A negative genetic test does not exclude clinical FH.

Keep two thresholds conceptually separate:
- Clinical suspicion/assessment uses the clinical phenotype and DLCN framework; LDL-C >4.9 mmol/L may prompt FH assessment in the relevant context.
- MOH subsidised GAC programme criteria include documented LDL-C **≥5.5 mmol/L** and other eligibility/referral requirements. Subsidy eligibility is not the same as a clinical FH diagnosis.

## LDL-C targets

Use the current ACE pathway and distinguish:
- ACS: LDL-C target <1.4 mmol/L.
- Other established ASCVD: <1.8 mmol/L.
- Other risk groups: targets depend on the ACE category and relevant comorbidities.

Do not collapse ACS and non-ACS ASCVD into a single target. Check current ACE figures/tables for the complete category-specific target and treatment sequence.

## Statin intensity and intolerance

Statin intensity must follow ACE ACG Table 1. In particular, pitavastatin 1–4 mg is moderate intensity. When high-intensity therapy is not tolerated, the application should expose appropriate maximally tolerated moderate-intensity options rather than filtering all options against the prior high-intensity regimen. Medication selection remains a clinician decision.

## Renal context

CrCl is estimated using Cockcroft–Gault and is not eGFR. A blank CrCl does not mean normal renal function and should not block ordinary statin options; renal-sensitive options remain provisional until renal status is assessed. Apply drug-specific CrCl restrictions only where supported by the relevant ACE supplement or exact product information. Dialysis-dependent patients must not be assigned ordinary non-dialysis CrCl bands.

## Triglycerides and fenofibrate

ACE uses TG >4.5 mmol/L as a threshold to consider fibrate therapy after assessment of secondary causes. TG ≥10 mmol/L is severe and generally warrants specialist assessment. Do not treat these thresholds as interchangeable.

Fenofibrate information is formulation- and product-specific. The cited NDF product information lists severe chronic kidney disease as a contraindication for the relevant products; it should not be paraphrased as though every insert explicitly names dialysis as a contraindication. Dialysis-dependent patients require individual renal/lipid specialist assessment. Check the exact product insert.

## v2.0.0 state-routing clarifications

- **Clinician-confirmed FH:** `#exclFh` represents a clinician-recorded FH exclusion/pathway state. When FH is confirmed, the application suppresses redundant DLCN diagnostic scoring while retaining FH-related LDL-C target stratification where applicable. A calculated DLCN category, pending assessment and clinician-confirmed diagnosis remain distinct concepts.
- **DM-specific risk factors:** selecting `#dmAdditionalRisk` synchronizes the DM exclusion `#exclDm` and the associated FH-risk DM field. The state transition tracks whether DM was automatically selected by this control so clearing it does not erase a separately/manual-selected DM state. The relevant pure transition is in `src/dm-risk-factor-state.js`.
- **Dialysis-dependent CKD:** selecting `#ckdDialysis` synchronizes CKD state and invalidates non-dialysis CrCl bands. Dialysis-dependent status is not treated as an ordinary non-dialysis CrCl category; see `src/dialysis-ckd-state.js` and the CrCl context modules.
- **Disclosure:** inapplicable or collapsed content must remain hidden in the rendered UI; CSS must not override the semantic `[hidden]` state. Automated assertions cover selected states only.

These are implementation descriptions, not independent clinical approval of the pathways. See [clinical rule traceability](./clinical-rule-traceability.md) and [validation](./validation.md).

## Clinical responsibility

The calculator is a structured reference aid, not an autonomous decision-maker or comprehensive interaction checker. Confirm clinical data, current medicines, contraindications, patient preferences and current Singapore guidance before acting.


## Guidance panel interaction

Guidance content is presented in native `details.section-guide` disclosures. When a disclosure is expanded, its `.section-guide-panel` receives a `×` close button with the accessible name **“Close guidance”**. Selecting it closes the containing disclosure and returns focus to its `summary`. Pressing `Escape` while focus is within an open guidance disclosure performs the same close-and-focus-restoration behaviour.

This is a presentation and keyboard/touch usability enhancement only. It does not change clinical calculations, pathway precedence, entered patient data or the content of the guidance. The behaviour is covered by the Chromium browser smoke test; manual testing on supported mobile and assistive-technology combinations remains necessary.
