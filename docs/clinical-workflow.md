# Clinical workflow and decision logic

**Document:** Clinical product specification  
**Applies to:** published v1.9.3 release plus post-release `main` workflow deployed 3 December 2026 (`ce28b97`)  
**Clinical source register:** [SOURCES.md](../SOURCES.md)  
**Reviewed:** 3 December 2026

## 1. Intended use

The application is a clinician-facing calculation and reference aid for selected Singapore cardiovascular risk and lipid-management workflows. It is intended for healthcare professionals who can determine whether the assumptions apply and independently interpret the outputs.

It is not intended for patient self-diagnosis, self-treatment, autonomous prescribing or replacement of a complete clinical assessment.

## 2. Workflow overview

The candidate is organised around a condition-first sequence:

1. Establish patient context and screen for conditions that make general-population SG-FRS inappropriate.
2. Identify established ASCVD and relevant FH/severe untreated LDL-C pathways.
3. Use SG-FRS only when the patient is eligible for the represented primary-prevention pathway.
4. Resolve an LDL-C target or an explicit pending/incomplete state.
5. Enter current LDL-C and specify whether the result is treated or untreated.
6. For patients above target, review current therapy, treatment duration, adherence, tolerability and administration before considering optimisation.
7. Present selected statin/ezetimibe optimisation and medicine-safety prompts.
8. Assess triglycerides and pancreatitis risk in a separate pathway when relevant.

Progressive disclosure is intended to reduce irrelevant controls. Hidden or unassessed information must not be interpreted as a negative clinical finding.

## 3. SG-FRS-2023

The calculator implements the supported Chinese, Malay and Indian sex-specific SG-FRS-2023 tables and estimates 10-year coronary heart disease risk.

### Scope and limitations

- The score is not a total ASCVD-risk or stroke-risk estimate.
- Supported ethnicity tables are limited to Chinese, Malay and Indian groups. Another or mixed ethnicity must not be silently mapped to a proxy table.
- The score should not be applied to excluded higher-risk conditions specified by source guidance, including established CVD, FH, diabetes and CKD.
- Valid age range and five-year age-band mapping are encoded and tested at boundaries.
- The clinician must verify values, units and treatment status.

## 4. Condition precedence and FH

The workflow screens established high-risk conditions before general-population risk scoring. Established ASCVD takes precedence over lower-priority primary-prevention pathways. FH is a distinct high-risk pathway; clinician-confirmed FH should not be forced through diagnostic DLCN screening as though the diagnosis were unknown.

### DLCN handling

The DLCN framework scores family history, personal history, physical findings, untreated LDL-C and pathogenic/likely pathogenic genetic findings. The implementation uses the highest applicable score within each group and published category boundaries.

- Use untreated/pre-treatment LDL-C for the DLCN LDL-C component.
- Do not treat an on-treatment LDL-C as untreated.
- Do not treat unassessed DLCN domains as negative.
- A minimum known score ≥3 (possible-FH range) triggers an FH assessment prompt. It is a screening signal, not a confirmed diagnosis; unassessed domains remain unknown.
- While this signal is present and the clinical assessment outcome is pending, general-population SG-FRS is paused. The clinician must record whether FH is diagnosed clinically or not diagnosed after clinical assessment.
- If FH is diagnosed clinically, the FH pathway applies and genetic confirmation is not required. General-population SG-FRS remains inappropriate even if the patient declines or defers treatment.
- If FH is not diagnosed after clinical assessment, SG-FRS may resume only if no other exclusion applies. Changes to relevant DLCN inputs invalidate the previous negative assessment and require reassessment.
- The current [Healthier SG Lipid Disorders protocol](https://www.primarycarepages.sg/healthier-sg/care-protocols/chronic/lipid-disorders) advises offering treatment for possible, probable or definite FH and not using general-population CAD risk calculators in FH. It says to consider specialist input/referral where necessary, including complex FH; it does not define a mandatory SOC referral cut-off based solely on DLCN, so the application leaves referral to clinician judgement.
- A variant of uncertain significance is not equivalent to a pathogenic/likely pathogenic variant.

### MOH GAC programme threshold

The Singapore FH genetic-testing programme threshold is distinct from the clinical LDL-C threshold that prompts FH assessment. Historical LDL-C evidence, confirmation that a value was untreated for DLCN use, and objective-report verification for the MOH programme threshold are separate concepts. Verify current MOH eligibility and referral requirements before acting.

## 5. LDL-C target and treatment-status interpretation

The candidate encodes selected ACE condition-specific and SG-FRS risk-band target prompts. It must show an incomplete/pending state until required inputs are valid; it must not display a default target before the pathway is resolved.

For treated patients above target, the workflow prompts review of:
- current statin and dose;
- ezetimibe use;
- whether the regimen has been stable;
- adherence and administration;
- adverse effects and tolerability; and
- documented high-intensity statin intolerance or contraindication where relevant.

The application uses a four-week stable-regimen convention in part of its workflow. **This is an application-defined operational convention, not a universal minimum duration specified by ACE.** Clinical judgement determines whether the interval and response measurement are appropriate.

A numerical threshold and strict target attainment must remain distinct where the source target is expressed as a less-than value.

## 6. Statin optimisation and selected interactions

The candidate provides a statin shortlist and dose prompts based on represented ACE pathways. It includes selected statin-specific renal cautions and a focused subset of ACE Supplement 1 interaction entries.

The interaction feature:
- is not a complete interaction database;
- does not reconcile the full medication list;
- does not establish that an unlisted combination is safe; and
- requires confirmation against current Singapore product information, institutional formulary and patient-specific factors.

Hard stops and warnings apply only to pairs and rules explicitly encoded in the application.

## 7. Cockcroft–Gault CrCl

The calculator estimates CrCl using the Cockcroft–Gault equation and the body weight entered by the user.

- CrCl is not eGFR and is not indexed to 1.73 m².
- The application does not automatically select actual, ideal or adjusted body weight.
- The clinician must select the appropriate weight scalar, especially where body composition or fluid status complicates interpretation.
- Changes to age, sex, weight or serum creatinine must invalidate a previously applied value or trigger a stale-value warning.
- CrCl prompts are medicine-specific; CrCl is not a universal gate for every statin or fibrate pathway.

### Statin-specific renal interpretation

- Rosuvastatin: CrCl <30 mL/min is contraindicated; at CrCl 30–59 mL/min, do not use doses above 20 mg/day.
- Pitavastatin: at CrCl 15–60 mL/min, ACE lists 1 mg daily initially and 2 mg daily maximum. Below 15 mL/min is outside this dosing band; the application does not label it an ACE contraindication.
- Lovastatin: at CrCl <30 mL/min, use caution with doses above 20 mg/day. This is a caution, not a universal hard cap or contraindication.
- Simvastatin: routine renal dose adjustment is not required. Separately, if eGFR <60 mL/min/1.73m² and ezetimibe is co-prescribed, ACE advises caution with simvastatin doses above 20 mg/day. The app does not infer eGFR from Cockcroft–Gault CrCl.
- CrCl is optional for the statin shortlist; missing CrCl is not treated as normal renal function.

Dialysis-dependent status is routed as CKD for pathway precedence and relevant FH/DM risk assessment; lipid treatment remains individualised. SG-FRS estimates 10-year myocardial infarction and coronary death risk, not ischaemic stroke.

## 8. Triglyceride and fenofibrate pathway

The separate pathway represents selected ACE recommendations: address lifestyle and secondary causes when TG is elevated; consider fibrate therapy above the represented pancreatitis-risk threshold; seek specialist assessment at the represented severe-TG threshold; and apply formulation-specific renal cautions when fenofibrate is considered.

The interface requires an explicit clinician decision before presenting the selected fenofibrate pathway. CrCl may be optional/non-blocking, but missing CrCl does not mean renal function is safe or normal. Verify the exact formulation and current Singapore product information. Different fenofibrate formulations are not automatically dose-equivalent.

## 9. Clinical safety invariants

Future changes must preserve these principles:

1. No default or partial LDL-C target before the required pathway is complete.
2. No SG-FRS calculation for excluded high-risk conditions.
3. No unsupported ethnicity proxy.
4. Confirmed FH must not be forced through diagnostic screening.
5. On-treatment LDL-C must not be misrepresented as untreated for DLCN.
6. Unassessed DLCN domains remain unknown, not negative.
7. Historical GAC evidence and untreated DLCN evidence remain distinct.
8. No automatic high-intensity escalation where the source pathway calls for moderate intensity.
9. No rosuvastatin prompt that ignores a known contraindicated renal band.
10. No assumption that an unlisted drug pair is safe.
11. No fenofibrate formulation equivalence or universal dosing-frequency inference.
12. Missing CrCl is labelled unassessed, not normal.
13. Numerical threshold and strict target attainment remain distinct.
14. Every clinical change is traceable to a source and regression test.

## 10. Clinical change control

A clinical-rule change requires:
- source title, version/date and exact section/table/figure;
- current application behaviour;
- proposed behaviour and rationale;
- boundary and exception analysis;
- tests below, at and above thresholds;
- review of dependent UI copy and documentation; and
- a dated source-register entry.

The source document remains authoritative; this specification describes intended software behaviour.
