# Sources and clinical reference register

**Project:** SG-FRS-2023 Calculator & ACE Lipid Guide  
**Repository:** https://github.com/stoneaaronstone/sg-frs-2023/  
**Live application:** https://stoneaaronstone.github.io/sg-frs-2023/  
**Register date:** 3 December 2026  
**Public source links rechecked:** 3 December 2026  
**Current published release:** `v1.9.3`; tag `v1.9.3` points to release commit `366af659951cccec2370cf2ebb21f08adb92686a` (the `main` head at publication) (3 December 2026). GitHub Actions regression and Pages deployment workflows passed on this exact commit.  
**Evidence boundary:** historical source-to-code entries below identify the specific commits and versions actually reviewed; they must not be read as a full independent re-audit of every current main-branch line.  
**Verification scope:** Source-to-code review of SG-FRS-2023 tables, ACE lipid-management pathways, confirmed and suspected FH routing/DLCN scoring, LDL-C target attainment and treatment-status workflow, statin optimisation and interaction prompts, Cockcroft–Gault calculation, statin-specific renal dosing, triglyceride / fenofibrate guidance, theme preference behaviour, and PWA shell assets.

This register identifies the principal public references relevant to the calculator. It is a source map and verification record, not a claim of endorsement, certification, regulatory approval or permission to reproduce protected material. The application maintainer should keep a version-specific record of which tables, thresholds, equations and product-information statements are implemented.

## 1. Singapore-modified Framingham Risk Score 2023 (SG-FRS-2023)

**Primary technical report**

Charlie Lim, Saima Hilal, Stefen Ma, Xueling Sim, Tai E Shyong, Teo Yik Ying, Rob van Dam. *Recalibrated Singapore-modified Framingham Risk Score 2023 (SG-FRS-2023).* Saw Swee Hock School of Public Health, National University of Singapore / National University Health System, with the Ministry of Health, Singapore.

- [Full SG-FRS-2023 technical report (PDF, NUS)](https://bpb-us-w2.wpmucdn.com/blog.nus.edu.sg/dist/4/6173/files/2023/10/2023_Recalibrated_Singapore-Modified_Framingham_Risk_Score_SG-FRS-2023_report.pdf)
- [ACE-hosted SG-FRS-2023 score sheets and practice reminders (PDF)](https://isomer-user-content.by.gov.sg/68/e6135535-74c7-43aa-b1a9-8a21aae5e675/additional-resource-for-CV-risk-assessment-using-SG-FRS-2023.pdf)
- [ACE online SG-FRS-2023 calculator link](https://go.gov.sg/acg-sgfrs-2023)
- [ACE Clinical Guideline — Lipid management: focus on cardiovascular risk](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/)

**Relevant application use:** sex- and ethnicity-specific point allocations and 10-year coronary heart disease risk lookup values.

**Source-to-code comparison:** The male and female age points, total-cholesterol points by age stratum, smoking points, HDL points, treated/untreated systolic BP points, and Chinese/Malay/Indian risk lookup tables were compared against ACE score-sheet Tables A1–A4. The encoded values and age-stratum mapping match the published score sheets in the v1.8.0 release source; the underlying SG-FRS numerical tables were not changed in v1.8.0.

**Interpretation and limitations:**

- The SG-FRS-2023 estimates 10-year coronary heart disease risk; it does not predict ischaemic stroke or total ASCVD as an endpoint.
- The score is not intended for people with established cardiovascular disease, FH, diabetes mellitus or CKD as defined in the ACE companion resource.
- Risk estimates are population-derived and require clinical interpretation.

**Implementation checks to maintain:** retain exact table-level regression assertions against the published score sheets; record the exact table/cell mapping used in code; test all sex, ethnicity, age, lipid, smoking and BP combinations.

**Rights note:** Public accessibility is not a licence to reproduce the report, its tables, layout or figures. Keep the app's implementation independently expressed and clarify rights/terms for commercial reuse of encoded risk-table data if needed.

## 2. ACE Clinical Guideline — Lipid management: focus on cardiovascular risk

**Current official ACE web page:** last updated 4 August 2026. The page identifies the underlying ACE Clinical Guideline as version 1.1, published 15 December 2023 and amended 26 June 2025. The page's update date and the guideline PDF's version/amendment date are distinct and should not be conflated.

- [Current ACE guideline web page and version information](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/)
- [ACE Clinical Guideline v1.1 (PDF)](https://isomer-user-content.by.gov.sg/68/f441c966-179e-4e28-90eb-fdc3f5aa74ad/Lipid%20management%20focus%20on%20cardiovascular%20risk%20(Dec%202023)%20-%20v1.1%20%5BPDF%5D.pdf)
- [ACE Supplement 1 — Lipid-lowering medications in Singapore (PDF)](https://isomer-user-content.by.gov.sg/68/17f7697c-001c-455c-9d78-bfb6b417edcd/lipids%20supplementary.pdf)

**Statin renal-dose mapping (Supplement 1, Table 2):** Atorvastatin and simvastatin require no routine renal dose adjustment. Pitavastatin at CrCl 15–60 mL/min: initial 1 mg daily, maximum 2 mg daily; below 15 mL/min is outside that ACE dosing band and the app does not automatically offer a dose. Pravastatin in moderate-to-severe renal impairment: initial 10 mg daily (ACE does not specify a numeric CrCl threshold). Lovastatin at CrCl <30 mL/min: caution with doses >20 mg daily; this is not an absolute contraindication or hard dose cap. Rosuvastatin at CrCl <60 mL/min: do not use doses >20 mg daily; CrCl <30 mL/min: contraindicated. **Separate ezetimibe-table caution:** if eGFR <60 mL/min/1.73m² and simvastatin is used with ezetimibe, ACE advises caution with simvastatin doses >20 mg/day. The app displays this conditionally, does not impose a hard cap, and does not infer eGFR from Cockcroft–Gault CrCl. CrCl remains optional; absent CrCl is labelled unassessed rather than normal. The v1.9.3 application syncs age and biological sex into the Cockcroft–Gault tool and automatically applies a valid calculated CrCl when inputs are complete. A manual verified-CrCl override is retained; changing age, sex, weight or serum creatinine invalidates a previously applied value. An optional BMI prompt flags BMI ≥30 but does not automatically choose actual, ideal or adjusted body weight; the clinician must select the appropriate weight scalar using local guidance.
- [ACE guideline references (PDF)](https://isomer-user-content.by.gov.sg/68/38ea8dcc-ef4f-422d-a717-0d4b670d2f9f/Lipid%20management%20focus%20on%20cardiovascular%20risk%20references%20(Dec%202023).pdf)
- [ACE-hosted SG-FRS-2023 additional resource (PDF)](https://isomer-user-content.by.gov.sg/68/e6135535-74c7-43aa-b1a9-8a21aae5e675/additional-resource-for-CV-risk-assessment-using-SG-FRS-2023.pdf)

**Relevant application use:** risk stratification, LDL-C targets, treatment-intensity prompts, high-risk condition pathways, FH assessment, risk enhancers, CKD/diabetes/ASCVD management prompts, treated-versus-untreated LDL-C interpretation, statin optimisation, ezetimibe add-on and specialist escalation prompts.

**Source-to-code comparison:** The application pathways were compared with ACE Figure 1 and the accompanying recommendations:

- ASCVD takes precedence over FH, followed by DM and CKD when multiple conditions coexist.
- ASCVD: LDL-C target to aim for is <1.4 mmol/L after ACS and <1.8 mmol/L for other ASCVD; maximally tolerated statin with ezetimibe as needed.
- FH: consider LDL-C <1.8 mmol/L for age >40 years or additional CV risk factor(s); consider <2.6 mmol/L only for age ≤40 years with no additional risk factors.
- DM: at least moderate-intensity statin; consider <1.8 mmol/L with DM-specific risk factors and <2.6 mmol/L otherwise.
- Non-dialysis CKD: consider <2.6 mmol/L and moderate-intensity statin ± ezetimibe, with cautious titration. Dialysis-dependent CKD requires individualisation.
- Primary prevention by SG-FRS: >20% high risk, 10–20% intermediate, 5–<10% borderline and <5% low risk, with the corresponding targets and treatment prompts reflected in Figure 1.
- LDL-C >4.9 mmol/L prompts secondary-cause assessment and evaluation for FH; if FH is not established, use overall CV risk to guide the target and consider at least moderate-intensity statin.

The application encodes prompts and targets as a decision-support aid; ACE's use of “consider” and its statement that clinical judgement remains necessary must be preserved in interpretation.

**LDL-C response and treatment optimisation (v1.9 candidate):** ACE states that LDL-C targets can help monitor progress, but target attainment must be interpreted in context. When a target is not reached, clinicians should check adherence, adverse effects, misperceptions and medication administration before increasing statin dose or adding another class. If pre-treatment LDL-C is available, percentage reduction from baseline can be considered alongside the absolute target. The application therefore asks whether the patient is untreated or already treated, captures current statin / dose / ezetimibe use and documented high-intensity statin intolerance / contraindication for treated patients above target, and distinguishes an adequate trial from an inadequate or uncertain trial. The workflow also avoids considering PCSK9 / inclisiran before high-intensity statin optimisation where indicated, unless high-intensity treatment is not tolerated or contraindicated.

**Adequate treatment duration:** ACE does not specify a universal minimum treatment duration for defining an adequate trial. The v1.9 candidate interface uses at least 4 weeks on an unchanged regimen, reasonable adherence and a post-change LDL-C measurement as an explicitly labelled operational app convention. It must not be represented as an ACE-mandated interval. Clinical context may warrant a longer interval or earlier action.

**FH assessment and routing:** LDL-C >4.9 mmol/L prompts clinical evaluation for FH and secondary causes. The current [Healthier SG Lipid Disorders care protocol](https://www.primarycarepages.sg/healthier-sg/care-protocols/chronic/lipid-disorders) states to offer treatment to patients with possible, probable or definite FH in accordance with the 2023 ACE Lipids Clinical Guidelines; it also states that general-population CAD risk-estimation tools should not be used in patients with FH. The protocol advises considering specialist input/referral where necessary, including complex FH; it does not establish a mandatory SOC-referral cut-off based solely on a DLCN score. In the application, a minimum known DLCN score ≥3 (possible FH range) raises an assessment prompt and pauses SG-FRS while the clinician outcome remains pending. This automated signal is not a diagnosis: missing DLCN domains remain unknown, not negative. The clinician records one of three outcomes: pending, FH diagnosed clinically, or FH not diagnosed after clinical assessment. A clinical FH diagnosis does not require genetic confirmation; a documented negative clinical assessment allows SG-FRS to resume only if no other exclusion applies. Declining or deferring treatment is not a negative FH diagnosis. DLCN LDL scoring uses untreated/pre-treatment LDL-C, not an on-treatment result.

**Treatment escalation:** For ASCVD / FH, ACE advises titrating statin to high-intensity or maximally tolerated therapy and adding ezetimibe if LDL-C remains above goal. For selected ASCVD patients, consider PCSK9 monoclonal antibody or inclisiran when LDL-C remains ≥1.8 mmol/L despite adherence to maximally tolerated statin plus ezetimibe; for FH without ASCVD, the corresponding consideration threshold is persistent LDL-C ≥2.6 mmol/L. The application labels this as specialist suitability review, not automatic prescribing. ACE does not define these thresholds for all other risk groups.

**Rosuvastatin renal guidance:** ACE Supplement 1 provides Singapore-relevant product/dose information, including Asian initial dose 5 mg daily, maintenance up to 20 mg daily, caution with higher doses, no doses above 20 mg when CrCl <60 mL/min, and contraindication when CrCl <30 mL/min. Confirm the exact current local product insert before prescribing.

**Version-control note:** use the current ACE web page as the canonical location for checking updates. Recheck the linked supplementary material and product information before future releases.

**Rights note:** ACE's publication page states that reproduction of the guideline in whole or in part requires prior written permission. Cite the guideline and independently implement its recommendations; do not reproduce protected prose, figures, tables or page design without permission.

## 3. Familial hypercholesterolaemia — Dutch Lipid Clinic Network (DLCN) criteria

The DLCN score is a published diagnostic framework. The following references describe or reproduce the criteria:

- [2019 ESC/EAS Guidelines for the management of dyslipidaemias (European Heart Journal)](https://doi.org/10.1093/eurheartj/ehz455)
- [European Atherosclerosis Society consensus statement on familial hypercholesterolaemia (PubMed Central)](https://pmc.ncbi.nlm.nih.gov/articles/pmid/23956253/)
- [DLCN criteria table (Oxford Academic)](https://academic.oup.com/view-large/6487994)
- [Singapore/Asian-population diagnostic performance paper (PubMed Central)](https://pmc.ncbi.nlm.nih.gov/articles/PMC5644062/)

**Relevant application use:** points across family history, personal clinical history, physical findings, untreated LDL-C and pathogenic / likely pathogenic genetic findings, plus formal DLCN score classification.

**Source-to-code comparison:** The application uses the highest applicable score within each DLCN group; the LDL-C point bands; pathogenic-variant scoring; and category boundaries of unlikely (0–2), possible (3–5), probable (6–8) and definite (>8). The family-history, personal-history and physical-sign input choices were checked against the published criteria.

**Interpretation safeguards:**

- Use an untreated/pre-treatment LDL-C for the LDL scoring component.
- Do not add multiple scores within the same DLCN group; use the highest applicable score.
- A variant of uncertain significance is not equivalent to a pathogenic/likely pathogenic variant.
- An LDL-C-only score in the probable/definite range does not by itself establish FH; assess secondary causes and the remaining clinical criteria.
- A minimum known DLCN score ≥3 activates FH consideration (possible / probable / definite); unassessed domains are explicitly marked incomplete and are not represented as negative findings. A clinician may also select the FH pathway when clinically indicated.

### Singapore National Familial Hypercholesterolaemia Genetic Testing Programme

- [MOH announcement: Launch of National Familial Hypercholesterolaemia Genetic Testing Programme (19 June 2025)](https://www.moh.gov.sg/newsroom/launch-of-national-familial-hypercholesterolaemia-genetic-testing-programme-/)
- [MOH current subsidies for genetic tests (updated 25 Nov 2026)](https://www.moh.gov.sg/managing-expenses/schemes-and-subsidies/genetic-testing/subsidies-for-genetic-tests/)
- [MOH Circular 57/2025 Annex F — FH genetic-testing FAQ](https://isomer-user-content.by.gov.sg/7/89bcba50-139c-4741-88c3-abd6ed3ae8a5/MOH%20Cir%2057_2025%20Annexes%20Key%20Amendments%20to%20the%20Moratorium%20on%20Genetic%20Testing%20and%20Insurance.pdf)

The national programme's subsidised proband-testing criterion includes LDL-C ≥5.5 mmol/L and eligibility requirements for Singapore Citizens / Permanent Residents. MOH FAQ states that an objectively documented historical result ≥5.5 mmol/L remains relevant even if the patient's current LDL-C is lower, regardless of whether the patient is currently receiving lipid-lowering therapy. The NUH GAC programme information likewise describes qualifying LDL-C as ≥5.5 mmol/L currently or at any point in the past (e.g. before treatment). The app records one previous / historical LDL-C value. A separate confirmation identifies whether that value was measured untreated (only then is it used for DLCN LDL scoring), while objective-report verification determines whether it can support the MOH GAC historical LDL threshold. This preserves the MOH FAQ rule that a qualifying historical LDL-C may have been measured during treatment, without incorrectly scoring an on-treatment value in DLCN. This programme threshold is distinct from the clinical threshold for evaluating possible FH at LDL-C >4.9 mmol/L. Check current MOH programme criteria before referral.

## 4. Cockcroft–Gault creatinine clearance

Cockcroft DW, Gault MH. *Prediction of creatinine clearance from serum creatinine.* Nephron. 1976;16(1):31–41. DOI: 10.1159/000180580. PMID: 1244564.

- [PubMed record and DOI](https://pubmed.ncbi.nlm.nih.gov/1244564/)
- [Publisher DOI landing page](https://doi.org/10.1159/000180580)
- [National Kidney Foundation — Cockcroft–Gault equation and limitations](https://www.kidney.org/professionals/kdoqi/cockcroft-gault-equation-estimating-creatinine-clearance)

**Relevant application use:** estimated creatinine clearance using age, entered body weight, serum creatinine and the 0.85 female factor.

**Source-to-code comparison:** The formula, female adjustment and conversion of serum creatinine from µmol/L to mg/dL (divide by 88.4) were checked against the original equation and standard formula references. The exact renal-band classification boundaries are <30, 30–59 and ≥60 mL/min.

**Interpretation and limitations:**

- The calculator uses the body weight entered by the user; it does not automatically select actual, ideal or adjusted body weight.
- Confirm the appropriate weight scalar against local clinical guidance, particularly in obesity, oedema, ascites or fluid overload.
- Cockcroft–Gault estimates CrCl in mL/min; it is not eGFR and is not indexed to 1.73 m².
- The equation has recognised limitations, including its historical derivation cohort, serum-creatinine assay context and weight-selection variability. Follow current local dosing guidance and product information.

## 5. Rosuvastatin — Singapore product information

Use Singapore-authorised product information rather than relying solely on foreign prescribing labels.

- [Singapore National Drug Formulary — rosuvastatin overview](https://www.ndf.gov.sg/about-drugs/active-ingredient/m00946/)
- [Crestor 10 mg Singapore product-information page](https://www.ndf.gov.sg/about-drugs/product-information/sin12158p/)
- [HSA Infosearch — registered product package inserts and patient information leaflets](https://eservice.hsa.gov.sg/)
- [ACE Supplement 1 — Lipid-lowering medications in Singapore](https://isomer-user-content.by.gov.sg/68/17f7697c-001c-455c-9d78-bfb6b417edcd/lipids%20supplementary.pdf)

**Relevant application use:** renal impairment restrictions, Asian-patient dosing prompts and precautions.

The v1.9 treatment workflow surfaces selected concomitant-medicine interaction entries from ACE Supplement 1 Table 3 as a focused safety prompt alongside treatment selection. It is not a comprehensive medication reconciliation and is not a general prescribing gate. Selected ACE avoid/stop combinations trigger a hard stop; other encoded pairs show warnings or dose cautions. The dose-cap logic is a conservative software interpretation of selected table entries, including situations where the interacting medicine dose is not captured. Regression assertions verify the encoded behaviour; clinicians must check the full medication list and current Singapore product information. Absence of a listed pair does not establish that an unlisted combination is safe.

**Implementation checks to maintain:** record the exact product name, registration number, manufacturer, insert revision/date and section supporting each statement. Reconcile ACE guidance with the exact Singapore product information; where they differ, explain which source the app follows and why.

**Singapore product-information cross-check (NDF pages current as reviewed 3 December 2026):** [EP-FENO 145 mg nanonized tablet](https://www.ndf.gov.sg/about-drugs/product-information/sin16155p/) states that at CrCl 30–59 mL/min, if a low-dose formulation is available, use a 100 mg standard or 67 mg micronized capsule; if no low-dose option is available, fenofibrate is not recommended; CrCl <30 mL/min is contraindicated. [TROLATE 100 mg capsule](https://www.ndf.gov.sg/about-drugs/product-information/sin16947p/) has its own product-specific dosing instructions (100 mg three times daily or 300 mg/day as a single dose in its current page). These products are not dose-equivalent. The app intentionally does not turn a generic 100 mg formulation note into a universal frequency or substitute one formulation for another; check the exact selected product insert and institutional formulary.

## 6. HSA regulatory guidance — SaMD and CDSS

- [HSA guidance documents for medical devices](https://www.hsa.gov.sg/medical-devices/guidance-documents/)
- [GL-07 Revision 2, July 2025 — Guidelines on Risk Classification of Software as a Medical Device (SaMD) and Qualification of Clinical Decision Support Software (CDSS) (PDF)](https://isomer-user-content.by.gov.sg/409/ae814059-a3ff-4ce3-8192-4534a43ddc6f/gl-07-r2-guidelines-risk-classification-samd-cdss-%282025-jul%29-pub.pdf)
- [HSA announcement describing the GL-07 update (21 July 2025)](https://www.hsa.gov.sg/announcements/update-for-guidelines-on-risk-classification-of-samd-and-qualification-of-clinical-decision-support-software--cdss-/)

**Project use:** assess the app's actual intended purpose, functionality and outputs against current HSA criteria. This register is not an HSA classification decision. Obtain HSA's written view if the regulatory status is uncertain before commercial distribution.

## 7. Privacy and hosting references

- [GitHub Pages documentation](https://docs.github.com/en/pages)
- [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement)
- [Singapore Personal Data Protection Commission](https://www.pdpc.gov.sg/)
- [Singapore Personal Data Protection Act 2012](https://sso.agc.gov.sg/Act/PDPA2012)
- [Project privacy policy](https://stoneaaronstone.github.io/sg-frs-2023/privacy.html)

Cloudflare Web Analytics is active through the manually embedded site beacon in `index.html`. It is used for aggregate page-view and browser-performance measurement. The app does not configure custom events or intentionally transmit calculator inputs, clinical values, generated recommendations or patient identifiers. GitHub Pages hosting may separately process technical request information under GitHub's policies. GitHub issue reports are public by default; the feedback template instructs contributors to use synthetic examples only and not submit patient information.

Any material change to analytics, advertising, crash reporting, accounts, cloud sync, APIs or a native Android/iOS wrapper requires a privacy/security review and updated user-facing disclosures before deployment.

## 8. Copyright, permissions and source-use record

Useful starting points:

- [Singapore Copyright Act 2021](https://sso.agc.gov.sg/Act/CA2021)
- [Intellectual Property Office of Singapore (IPOS)](https://www.ipos.gov.sg/)
- [ACE official website](https://www.ace-hta.gov.sg/)
- [HSA official website](https://www.hsa.gov.sg/)

A link to a public source is a citation, not a licence. Keep a separate record of permission and licensing questions, particularly for SG-FRS numerical data, ACE documents and third-party product information. Do not reproduce protected figures, tables, text or logos without checking applicable terms.

## 9. Triglyceride / fenofibrate guidance (v1.9-dev)

- **ACE Clinical Guideline webpage:** [Lipid management: focus on cardiovascular risk ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/) (last updated 4 August 2026). Recommendation 8: assess and manage lifestyle-related and secondary causes; at TG >4.5 mmol/L, consider fibrates to lower pancreatitis risk. TG >1.7 mmol/L contributes to cardiovascular risk. The updated guidance notes that fibrates have not shown significant additional CV risk reduction in patients already optimised on statins. In its pancreatitis-risk discussion, ACE states that severe TG elevation at **10 mmol/L and above** generally warrants specialist assessment and management.
- **Singapore MOH / Healthier SG right-siting guidance:** [CDMP Handbook for Healthcare Professionals 2024 (updated June 2025), Lipid Disorders, p. 37](https://isomer-user-content.by.gov.sg/95/d17a6d5d-9ae0-478b-84a3-81f1e5358386/CDMP%20Handbook%202024%20%28last%20updated%20Jun%202025%29.pdf#page=39) and [Healthier SG Lipid Disorders care protocol](https://www.primarycarepages.sg/healthier-sg/care-protocols/chronic/lipid-disorders). These advise considering endocrinology referral for TG **>10.0 mmol/L**. This MOH/CDMP wording is strictly greater than 10; the app's inclusive **≥10 mmol/L** trigger is based on the more explicit ACE statement above, not on treating the MOH threshold as inclusive.
- **ACE Supplement 1:** [Supplement 1. Lipid-lowering medications in Singapore](https://isomer-user-content.by.gov.sg/68/17f7697c-001c-455c-9d78-bfb6b417edcd/lipids%20supplementary.pdf). Fenofibrate: CrCl 30–59 mL/min, if available, start with a 100 mg standard capsule; CrCl <30 mL/min, contraindicated. Multiple formulations exist and their dosing is product-specific. Monitor transaminases and renal function; monitor for myopathy with statin co-administration.
- **Decision-support implementation:** The app does not recommend fibrates solely for CV risk reduction in statin-optimised patients. For TG >4.5 mmol/L and <10 mmol/L, it requires confirmation that secondary causes / lifestyle have been assessed and an explicit clinician decision to proceed. CrCl is optional and does not block the pathway: if absent, formulation examples remain visible with an explicit warning that renal function has not been assessed and must be checked before prescribing; if supplied, the app shows the ACE formulation-specific renal guidance (CrCl 30–59 mL/min: 100 mg standard capsule if available; CrCl <30 mL/min: contraindicated; higher CrCl: exact formulation-specific local product information). TG ≥10 mmol/L routes to specialist assessment rather than automated dose selection.


## 10. Singapore regulatory context for clinical decision-support software

- **HSA GL-07 Revision 2 (July 2025):** [Guidelines on Risk Classification of Software as a Medical Device (SaMD) and Qualification of Clinical Decision Support Software (CDSS)](https://www.hsa.gov.sg/docs/default-source/hprg-mdb/guidance-documents-for-medical-devices/gl-07-r2-guidelines-risk-classification-samd-cdss-%282025-jul%29-pub.pdf?sfvrsn=8c274e85_1). The revised qualification framework states that CDSS output / recommendations solely based on established clinical guidelines may qualify as non-medical-device CDSS. Qualification depends on the exact intended use, presentation and whether the software generates recommendations beyond those established guidelines.
- **Project status:** No formal HSA classification determination has been obtained for this application. This source is retained as regulatory context only; the project does not claim that citation of established guidelines by itself determines the app's regulatory status. The documented intended use is an independent clinician-facing calculation/reference aid, with outputs to be checked against the cited ACE/MOH guidance. This note is not a legal or regulatory determination.

## 11. Source-to-code verification log

| Date | App version | Sources checked | Code areas / rules | Verification evidence and status |
|---|---|---|---|
| 3 Dec 2026 | v1.9.3 candidate (`fd5dd65`) | ACE ACG v1.1 / Supplement 1 Tables 1–3; MOH FH programme criteria and Circular 53/2025 Annex F; SG-FRS-2023 ACE score sheets; DLCN criteria; current Singapore product-information references | Statin renal rules (rosuvastatin, pitavastatin, lovastatin, simvastatin/ezetimibe), optional CrCl, dialysis-as-CKD routing, FH/DLCN/GAC boundaries, primary-prevention targets, TG/fenofibrate pathway, SG-FRS endpoint wording and PWA icon/cache deployment | Corrected the simvastatin–ezetimibe eGFR conditional caution without inferring eGFR from CrCl; preserved lovastatin caution rather than a hard cap; applied pitavastatin CrCl 15–60 dosing and retained optional CrCl; treated dialysis as CKD for routing; clarified MI/coronary-death endpoint limitation. Candidate regression run [47095132761](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47095132761): 141/141 passed. Merged `main` regression run [47095949361](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47095949361): 141/141 passed; Pages deployment [47095949340](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47095949340) succeeded. The generated Pages artifact was inspected for expected assets, dimensions, manifest references and service-worker cache v39. No independent clinician sign-off is claimed. |---|
| 3 Dec 2026 | v1.9-dev | ACE ACG Figure 1 (webpage last updated 4 Aug 2026); MOH Circular 53/2025 Annex F FAQ Q3 and referral documentation requirements | Primary-prevention LDL-C targets by SG-FRS band; severe LDL-C >4.9 pathway; historical GAC LDL-C eligibility independent of treatment status; shared historical LDL field with separate untreated-for-DLCN and objective-report qualifiers | Verified primary-prevention targets against the rendered ACE Figure 1 PDF: >20% → <1.8 mmol/L; 10–20% → <2.6 mmol/L; 5–<10% and <5% → <3.4 mmol/L. The original application mapping was retained; visual inspection resolved misleading text-extraction alignment. Historical LDL-C ≥5.5 mmol/L can qualify for GAC regardless of treatment status if objectively documented; DLCN uses it only when confirmed untreated. Regression suite: 79/79 passed at commit 560bd2c, including exact risk-band boundary tests and historical GAC eligibility with current treatment status both treated and untreated. Software tests verify the represented data and pathway behaviour against the recorded source-derived expectations; clinicians remain responsible for checking outputs against current source guidance and patient context. |
| 3 Dec 2026 | v1.9-dev | ACE ACG v1.1 (amended 26 Jun 2025); MOH FH genetic-testing FAQ and current subsidy criteria; Singapore Primary Care Pages lipid protocol; DLCN criteria references | DLCN unassessed-domain handling; minimum-score FH routing; likely pathogenic variant input; simvastatin 80 mg long-term exception; FH target assessment; FH/GAC source register | Regression tests cover incomplete DLCN scoring, ≥3 minimum-score routing, simvastatin 80 mg handling, FH target assessment, and GAC historical LDL-C as a separate verified data path. These checks are reproducible software comparisons against source-derived expectations; they do not guarantee every patient-specific clinical interpretation. |
| 3 Dec 2026 | v1.9-dev | ACE ACG webpage (last updated 4 Aug 2026), ACE Supplement 1 fenofibrate dosing, SG-FRS-2023 score sheets, DLCN references | FH-first workflow routing; current LDL-C treatment workflow; TG thresholds; optional CrCl and formulation-specific fenofibrate guidance; PWA shell | TG and renal boundaries are covered by regression tests. CrCl is optional and non-blocking; blank CrCl produces formulation examples plus a renal-assessment warning, while entered CrCl applies formulation-specific ACE renal guidance. Automated tests verify the represented rules and boundaries; clinicians must still compare outputs with current guidance and the individual patient's context. |
| 2 Dec 2026 | v1.8.0 | ACE Clinical Guideline v1.1 (amended 26 Jun 2025), ACE Supplement 1 Tables 2–3, ACE SG-FRS-2023 score sheets, DLCN references and Cockcroft–Gault references | Treatment-options workflow; statin-specific CrCl prompts; selected statin–medicine interaction entries; ACS subtype routing; release metadata | Source-to-code review and regression assertions cover the v1.8 workflow, selected renal-dose mappings and the represented ACE interaction-table entries. Automated tests verify software behaviour and table representation only; they do not establish comprehensive interaction safety, regulatory approval or device acceptance testing. SG-FRS score tables and core risk thresholds were unchanged from the prior release. |
| 29 Nov 2026 | v1.7.27 | ACE current guideline page (last updated 4 Aug 2026; ACG v1.1 amended 26 Jun 2025), ACE Supplement 1, ACE SG-FRS-2023 score sheets, DLCN references, Cockcroft–Gault original equation and NKF limitations | `SG_FRS_2023_DATA`, `renderUnsafe()`, `calculateDLCN()`, `calculateCockcroftGault()`, `evaluateRosuvastatinRenal()`, pathway precedence | SG-FRS points and ethnicity-specific risk tables compared with ACE Tables A1–A4; ACE Figure 1 targets and condition precedence checked; DLCN scoring bands and category cut-offs checked; Cockcroft–Gault formula, unit conversion and CrCl boundaries checked against references. Source-to-code review completed; device acceptance testing remains a separate technical step. |
| 29 Nov 2026 | v1.7.27 | Application maintenance changes | FH progressive disclosure and reset; exact-age SG-FRS mapping | Regression tests cover pathway disclosure, ASCVD precedence, reset controls, exact age mapping and release metadata. Automated tests are software checks, not clinical validation. |

**Important:** This register combines historical source-to-code checks recorded against the exact versions/commits in the log with the current v1.9.3 candidate description. Historical `v1.9-dev` entries are not claims that the final `main` SHA was independently re-reviewed line by line. The final candidate received an additional source-to-code review of the affected clinical pathways and deployment assets; see the 3 December 2026 v1.9.3 entry below. The exact-SHA evidence boundary remains explicit.


## 12. Application interface and local appearance preference

The v1.9.3 candidate interface supports System (default), Light and Dark appearance. System follows the browser/device `prefers-color-scheme` setting; an explicit Light or Dark choice is stored in browser `localStorage` under `sgfrs_theme_preference`. Selecting System clears that override. This is a local presentation preference only and is not a clinical input or patient record. At merged candidate commit `fd5dd65ba573d0bfd8f7579e7b86ffab29016753`, the production service worker declares cache `sg-frs-2023-v39`; icon asset revision is `1.9.11`. The generated Pages artifact was inspected and contained the expected 48×48 favicon, 180×180 Apple touch icon, 192×192 and 512×512 app icons, 512×512 maskable icon and 1200×630 social-preview PNG.

The theme feature has automated regression coverage. The application was also tested on Android and iOS devices, with no blocking issues identified during the reported testing. Exact device, OS and browser combinations were not recorded in this register; this does not establish compatibility with every device/browser or exclude undiscovered defects.


## 13. Current release status and maintenance boundary

The latest published stable GitHub Release remains `v1.9.3`, tagged at `366af659951cccec2370cf2ebb21f08adb92686a`. The post-release FH assessment workflow implementation commit on `main` is `ce28b97b6145446a3a9e47281a2e867b2cbe0329`. Regression workflow [47127966044](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47127966044) passed 144/144 tests and Pages deployment workflow [47127966368](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47127966368) succeeded on that same commit. The app's displayed version string remains v1.9.3 and does not uniquely identify this newer deployed main build.

The historical source-to-code log above records checks performed at the versions/commits named in each row. The published release tag `v1.9.3` points to release commit `366af659951cccec2370cf2ebb21f08adb92686a`; the documentation has since been reconciled on `main`. Regression and Pages deployment workflows passed on the tagged release commit. This does not constitute independent clinician sign-off or proof of correctness for every conceivable clinical context.

Source currency must be checked again at release time. A URL remaining available does not establish that the underlying recommendation or programme criteria are unchanged. No HSA classification determination, legal opinion, third-party data licence or independent clinical sign-off is claimed by this register.
