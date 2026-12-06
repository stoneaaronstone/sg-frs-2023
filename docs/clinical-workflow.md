# Clinical workflow specification

**Applies to:** SG-FRS-2023 v1.9.4  
**Primary sources:** [SOURCES.md](../SOURCES.md)  
**Audience:** Singapore healthcare professionals

This document describes the application's encoded decision-support workflow. It is not a clinical guideline, prescription, diagnostic standard or substitute for clinician judgement. Use the current ACE guideline, MOH / Healthier SG protocol and exact Singapore-registered product information.

## 1. Intended use and boundaries

The application supports adult primary-care cardiovascular risk and lipid-management review. SG-FRS-2023 is supported for Chinese, Malay and Indian adults aged 20–79 and estimates 10-year coronary heart disease risk. It is not a total-ASCVD, stroke or lifetime-risk calculator.

The application does not:
- Diagnose ASCVD, diabetes, CKD or FH.
- Replace a clinician's review of the patient, laboratory results or complete medication list.
- Provide a comprehensive interaction database or a complete formulary.
- Determine paediatric FH eligibility or replace paediatric-specific assessment.
- Replace eGFR with Cockcroft–Gault CrCl, or vice versa.

## 2. Pathway precedence

The application uses a condition-first workflow. The first applicable established condition takes precedence over general-population SG-FRS:

1. **Established ASCVD** — use the relevant secondary-prevention LDL-C target.
2. **FH suggested by DLCN (possible / probable / definite), pending clinical assessment, or clinician-confirmed FH** — offer ACE-guided FH treatment and use the Singapore FH target framework; do not calculate general-population SG-FRS. The DLCN result is not an automated diagnosis.
3. **Diabetes** — use the diabetes-specific target and risk-factor pathway.
4. **CKD** — use the CKD pathway; dialysis-dependent disease is handled separately.
5. **Severe LDL-C** — current treated LDL-C >4.9 mmol/L or qualifying historical untreated LDL-C prompts severe-hypercholesterolaemia / FH assessment. It does not automatically diagnose FH.
7. **Primary prevention** — calculate SG-FRS only when no higher-priority exclusion applies and the required inputs are valid.

A severe LDL-C result remains clinically relevant when the patient is already receiving treatment. DLCN LDL-C points, however, require an untreated value.

## 3. SG-FRS-2023

- Uses the published sex- and ethnicity-specific point tables for Chinese, Malay and Indian adults.
- Estimates 10-year coronary heart disease risk.
- Risk bands: **low <5%**, **borderline 5–<10%**, **intermediate 10–20%**, **high >20%**.
- The application checks the supported age range and required inputs before showing a score.
- Missing, invalid or unsupported inputs must not be silently converted into a default score.

Do not use SG-FRS for established ASCVD, confirmed FH, diabetes or CKD. A pending FH assessment also pauses the score.

## 4. FH and DLCN assessment

### Trigger and diagnosis

A minimum known DLCN score ≥3 prompts clinical FH assessment. It is a screening trigger, not an automatic diagnosis. Missing domains remain unknown; they are not treated as negative.

The clinician records one of three outcomes:
- **Pending:** further clinical assessment is required. If DLCN is possible / probable / definite, offer ACE-guided FH treatment while assessment is pending; SG-FRS remains paused.
- **FH diagnosed clinically:** the FH pathway applies. Genetic confirmation is not required.
- **FH not diagnosed after clinical assessment:** SG-FRS may resume only if no other exclusion applies.

A previous negative assessment is invalidated when relevant source inputs change. A confirmed clinical diagnosis is not silently removed by changing a score input.

The High Risk **clinician-confirmed FH** checkbox records an established diagnosis and activates the FH treatment / LDL-C target pathway without requiring a DLCN score. It does not automatically expand the collapsible DLCN diagnostic assessment. The FH additional-cardiovascular-risk target panel is a separate interface section and remains available when the FH pathway is active. A clinician may still deliberately open DLCN when further documentation or reassessment is needed. When FH is not yet confirmed, severe LDL-C or a possible-or-higher DLCN result can continue to trigger the suspected-FH assessment workflow.

### DLCN scoring safeguards

- Use the highest applicable item within each scoring group; do not double-count items in the same group.
- LDL-C points require a documented **untreated** result.
- A historical LDL-C result contributes DLCN points only when the clinician confirms that it was measured untreated.
- A pathogenic / likely pathogenic variant in LDLR, APOB or PCSK9 contributes 8 points.
- Do not score a VUS, likely benign or benign variant.
- A negative genetic panel does not exclude clinical FH. A VUS does not confirm FH; clinical diagnosis may still be made from the phenotype and validated criteria.

DLCN categories: possible 3–5; probable 6–8; definite >8.

## 5. MOH Genomic Assessment Centre (GAC)

Keep **clinical suspicion**, **GAC referral criteria** and **subsidy eligibility** separate.

### Clinical referral prompt

The MOH GAC threshold is:
- Singapore citizen or permanent resident; and
- LDL-C ≥5.5 mmol/L currently or at a documented point in the past.

A qualifying historical result may remain relevant when current LDL-C is lower, regardless of the patient's current lipid-lowering treatment status. Historical and overseas results require objective documentation. This does not remove the separate untreated-LDL requirement for DLCN scoring.

### Referral documentation

The referral should include:
- The qualifying LDL-C value and test date.
- An objective laboratory report available on NEHR or attached to the referral.
- Relevant clinical history and FH assessment.

The application asks the clinician to confirm that the historical report is available. This is a workflow prompt, not an automated verification of NEHR.

### Subsidy and subthreshold results

GAC subsidy is subject to current MOH-approved clinical-pathway and site criteria; proband testing is subsidised once per lifetime and cascade testing once per variant. Confirm the current approved site and referral pathway before referral.

LDL-C >4.9 but <5.5 mmol/L does not meet the GAC threshold. If clinical suspicion remains, consider referral to a relevant specialist outside GAC. Do not describe a patient as GAC-eligible based on the >4.9 mmol/L severe-LDL pathway alone.

## 6. LDL-C targets and treatment review

The application encodes the following Singapore target prompts. FH targets are taken from the Singapore Lipid CPG / AMS-ACE ACG Figure 1; ACE Recommendation 4 supplies the intensive-treatment recommendation. Do not attribute the age-stratified FH target values to ACE Recommendation 4 alone:

| Clinical group | LDL-C target prompt |
|---|---:|
| ACS | <1.4 mmol/L |
| Other established ASCVD | <1.8 mmol/L |
| FH, age >40 or additional CV risk factors | <1.8 mmol/L (Singapore Lipid CPG / AMS-ACE ACG Figure 1) |
| FH, age ≤40 without additional risk factors | <2.6 mmol/L |
| Diabetes with diabetes-specific risk factors | <1.8 mmol/L |
| Diabetes without those risk factors | <2.6 mmol/L |
| Non-dialysis CKD | <2.6 mmol/L |
| SG-FRS >20% | <1.8 mmol/L |
| SG-FRS 10–20% | <2.6 mmol/L |
| SG-FRS 5–<10% | <3.4 mmol/L |
| SG-FRS <5% | Ideal <3.4 mmol/L; lifestyle first, statin generally not needed. If LDL-C remains >4.1 mmol/L despite intensive lifestyle changes, consider a risk-benefit discussion. |

Possible / probable / definite DLCN FH activates the FH-oriented treatment pathway while clinical assessment is pending; this is not an automated clinical diagnosis. The patient-specific recommended medication plan is placed immediately before clinical guidance and safety notes so the actionable next step appears before its supporting rationale.

The summary is generated from the active pathway and the treatment optimiser's current decision. For an untreated patient in an FH pathway, it presents atorvastatin 40 mg once daily as a practical high-intensity starting option, subject to contraindications, interactions and tolerability review. It advises considering ezetimibe 10 mg once daily if LDL-C remains above the individualised target despite a maximally tolerated statin. A clinician-selected statin and dose take precedence in the summary.

For rosuvastatin doses above 20 mg, show the Asian-patient / renal caution when that dose is selected. If a valid CrCl is available, apply the renal restriction (CrCl 30–59 mL/min: maximum 20 mg/day; CrCl <30 mL/min: contraindicated). If CrCl is unassessed or invalid, retain the usual dose options at clinician discretion and display a prominent caveat that renal eligibility has not been confirmed. When LDL-C remains above target on rosuvastatin 20 mg, consider 40 mg where the known renal band and patient-specific safety considerations permit. For Asian patients, routine maintenance is generally up to 20 mg/day; doses above 20 mg require caution and specialist-led individualisation. Do not leave the >20 mg warning visible for a selected dose of 20 mg or less.

The shared Cockcroft–Gault CrCl calculator is displayed for renal-sensitive statins (rosuvastatin, pitavastatin, pravastatin and lovastatin), whether selected as the current regimen or as a proposed alternative. The Step 0 exclusion status reflects a pending possible-or-higher DLCN FH assessment as pending rather than falsely labelling the patient as primary-prevention eligible or as having a confirmed FH diagnosis. When CrCl is missing or invalid, selecting one of these agents opens the calculator automatically; switching between renal-sensitive statins reopens it even when the broad statin context is unchanged. A clinician's manual collapse is preserved when the selected statin and CrCl status have not changed. When both current and proposed statins are renal-relevant, the calculator appears before the proposed dose selector and a read-only current-regimen CrCl summary remains below the existing dose. Dialysis suppresses non-dialysis CrCl thresholds and prompts.

The tool distinguishes current treatment status, treatment duration and LDL-C target attainment. A stable-treatment interval is used as an operational prompt; it is not presented as a universal guideline-mandated waiting period. These are clinical decision-support suggestions, not prescriptions; the treating clinician confirms the regimen and dose. CKD requires drug-specific renal review and cautious titration.

## 7. Renal assessment and medicine safeguards

### CrCl versus eGFR

The renal calculator estimates Cockcroft–Gault creatinine clearance for drug-dose review. It is not eGFR and must not be used to diagnose or stage CKD. CKD selection is a clinician-entered condition supported by persistent eGFR <60 mL/min/1.73m², ACR ≥3 mg/mmol or other persistent markers of kidney damage for at least 3 months.

Weight selection in Cockcroft–Gault requires clinical judgement, particularly in obesity, oedema, amputation or unusual body composition. The National Kidney Foundation now advocates transitioning away from Cockcroft–Gault toward race-agnostic eGFR for adult medication-related decisions. This application retains CrCl only where the Singapore ACE table explicitly uses it; exact product information may instead specify GFR / eGFR. Use the renal metric specified by the current local guideline and exact product insert.

### Drug-specific prompts

| Medicine | Application rule |
|---|---|
| Pitavastatin | At CrCl 15–60 mL/min: start 1 mg/day; maximum 2 mg/day. CrCl <15 is outside the ACE Supplement 1 band. CrCl >60 has no ACE renal reduction. Exact decimal comparisons are used at 15 and 60. Missing or invalid CrCl does not gate options or optimisation; 4 mg remains available provisionally at clinician discretion with a renal-verification caveat. At CrCl 15–60 mL/min, the ACE maximum is 2 mg/day. CrCl below 15 mL/min is outside the ACE band, not a stated contraindication; verify product-specific GFR guidance and do not infer eGFR from CrCl. |
| Rosuvastatin | When known, CrCl 30–59: maximum 20 mg/day; CrCl <30: contraindicated. When CrCl is missing or invalid, retain dose options at clinician discretion with an explicit renal-verification caveat. For Asian patients, initial 5 mg/day and routine maintenance up to 20 mg/day; >20 mg requires caution and specialist-led individualisation. |
| Lovastatin | CrCl <30: use caution with doses >20 mg/day. This is not represented as an absolute contraindication. |
| Pravastatin | ACE Supplement 1 specifies an initial 10 mg/day in moderate-to-severe renal impairment. Verify the exact product and clinical context. |
| Simvastatin + ezetimibe | The ACE eGFR <60 caution for simvastatin >20 mg/day is not inferred from CrCl. |
| Fenofibrate | If available, ACE Supplement 1 specifies a 100 mg standard capsule at CrCl 30–59 mL/min; contraindicated at CrCl <30. Formulations are not interchangeable. Relevant Singapore product information identifies dialysis as a contraindication. |

### Dialysis-dependent CKD

ACE Supplement 1 excludes dialysis from its renal dose-adjustment table. Do not apply non-dialysis CrCl bands automatically. Individualise statin initiation, continuation and dose with renal / cardiovascular specialist input and exact product information.

When CrCl is missing or invalid, renal-sensitive statin dose selection and the usual treatment-optimisation pathway remain available at clinician discretion, including when CKD is recorded. The app displays an explicit caveat and does not silently apply a renal band. When a valid CrCl is entered, known restrictions are enforced. The app does not infer eGFR from CrCl. Atorvastatin and simvastatin do not share these CrCl dose bands, but still require product-specific review.

The current Singapore Livalo product information separately specifies pitavastatin 1 mg/day initially and a maximum 2 mg/day at GFR 30–59 or 15–29 mL/min/1.73m², and in ESRD receiving haemodialysis. The application withholds the 4 mg option in dialysis. CrCl and eGFR are not interchangeable; this product-specific instruction must not be inferred from CrCl or generalised to every pitavastatin product.

## 8. Triglycerides and pancreatitis risk

The TG workflow is separate from LDL-C target selection.

- **Persistently >1.7 mmol/L:** consider as a cardiovascular risk enhancer.
- **>4.5 mmol/L:** address lifestyle and secondary causes; ACE supports considering a fibrate to reduce pancreatitis risk. Do not add a fibrate solely for cardiovascular risk reduction in a patient already optimised on statin therapy.
- **≥10 mmol/L:** ACE guidance generally warrants specialist assessment.
- **>10 mmol/L:** the Healthier SG Lipid Disorders protocol recommends considering endocrinology referral.
- **Persistent >4.5 mmol/L despite dietary changes and maximum tolerated drug therapy:** consider endocrinology referral under the Healthier SG protocol.
- **Previous pancreatitis:** recurrence risk may remain important at more modest TG levels; individualise and consider specialist input.

The [Healthier SG Lipid Disorders Care Protocol](https://www.primarycarepages.sg/healthier-sg/care-protocols/chronic/lipid-disorders) refers to fasting TG for severe levels. Confirm fasting status and consider a fasting repeat when a result's validity is uncertain. The application distinguishes ACE's inclusive ≥10 mmol/L specialist-assessment threshold from the strictly >10 mmol/L MOH / Healthier SG referral threshold.

## 9. Selected interactions

The application implements selected interaction prompts from ACE Supplement 1. It is not a complete interaction checker. It does not replace:
- A complete medication reconciliation.
- Review of OTC products, supplements and temporary medicines.
- Current Singapore product information and interaction resources.
- Pharmacy or specialist review for complex polypharmacy.

## 10. Clinical governance and limitations

- The application is a decision-support aid, not a diagnosis, prescription or autonomous treatment recommendation.
- Source-to-code review and automated testing are documented in [SOURCES.md](../SOURCES.md) and [docs/validation.md](./validation.md).
- No independent clinician sign-off, formal HSA classification determination, penetration-test certification or accessibility-conformance certification is claimed.
- Automated tests cover encoded rules and selected synthetic cases; they cannot prove safety for every patient or eliminate all defects.
- Recheck the primary source and exact product information whenever guidance or product registrations change.


For an above-target treated patient with room for statin optimisation, the app presents dose escalation of the current statin and an equivalent- or higher-intensity alternative statin as valid clinician-selected options. It does not offer a lower-intensity substitution as escalation. Once the current statin is at the applicable dose ceiling, the pathway moves to ezetimibe if not already used, then specialist review / PCSK9 or inclisiran consideration only where the relevant ACE pathway thresholds apply.
