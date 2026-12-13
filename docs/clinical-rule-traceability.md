# Clinical rule traceability

**Release status:** v2.0.1 was published on 13 December 2026 (tag target `59be9e4150fdbe494b35f1c83dec75f19ccb068a`). The targeted audit below records the earlier code-bearing beta review and must be read as scoped historical engineering evidence, not as a full independent clinical audit. Current release and post-merge verification are in [validation](./validation.md).


**Application release baseline:** v2.0.0 (published 9 December 2026; tag `v2.0.0`)

**Document version:** 2.0.1  
**Document owner:** Project maintainer  
**Audit date:** 13 December 2026  
**Published release:** v2.0.0 (9 December 2026; tag `v2.0.0`)  
**Audit status:** Targeted clinical source-to-code-to-test review continued on 13 December 2026 and is recorded in Section 11 against exact beta head `a1d32bdeabfa339643601030d578aebf1f2aaa5c`. PR #266 corrected a confirmed ACE Supplement 1 Table 3 defect: fenofibrate co-administration now imposes the rosuvastatin 10 mg/day maximum, and the incorrect monitor-only regression assertions were replaced. PR #267 corrected service-worker upgrade-test drift by deriving current/retired cache namespaces from `sw.js`; the test now verifies the actual v132/v131 transition rather than stale v123/v122 expectations. Exact beta head `a1d32bdeabfa339643601030d578aebf1f2aaa5c` passed 385/385 Node tests (runs 49079089332 and 49079094256), Chromium browser workflows including the v121-to-v132 same-URL service-worker upgrade and axe scan (same runs), CodeQL Actions and JavaScript/TypeScript (run 49079091281), same-repository beta-source policy (run 49079094223), and Cloudflare Pages deployment (check 150969834160). These are software verification results, not clinical validation, penetration testing, WCAG conformance certification or release approval. The targeted review found no additional confirmed numerical threshold or pathway-precedence defect in the reviewed SG-FRS, pathway, FH/DLCN/GAC, LDL-target, TG, renal, dialysis-gating and selected interaction modules after PR #266. The review does not claim independent recalculation of every SG-FRS table cell, product-label review for every brand, or line-by-line revalidation of every changed file. Residual workflow and governance gaps remain documented; no independent clinician/pharmacist sign-off or clinical validation is claimed.

## 1. Evidence and status conventions

This matrix distinguishes four separate claims:

- **Source verified:** the current primary source and relevant section/table were inspected.
- **Implementation mapped:** the named function or branch was inspected in the audited repository revision.
- **Test mapped:** the named automated test and its assertions were inspected. A test is not an independent clinical gold standard unless its expected result has itself been independently verified.
- **Independent clinical review:** not performed unless an identified reviewer and review record are explicitly recorded.

Unless a section explicitly says it was rechecked against the current beta head, its source line numbers refer to historical audit baseline `047810cbbdfe178ff594cfb3f232b7b9e966b09d` (PR #107 merge commit) and must not be treated as current line references. The SG-FRS score data and age mapping were separately rechecked in earlier passes; selected pathways and the PR #225 post-merge delta were rechecked as described above. All remaining rows still require source-to-current-code-to-test revalidation before the traceability matrix can be treated as complete.

## 2. Audited traceability

### CLN-SGFRS-001 — SG-FRS-2023 point allocation and ethnicity-specific risk lookup

**Primary source:** ACE / MOH, *Additional resource for CV risk assessment using SG-FRS-2023*, accompanying the ACE lipid and hypertension guidelines published 15 December 2023. [Official PDF](https://isomer-user-content.by.gov.sg/68/3066782b-f70e-42ef-b950-7e53404631c2/additional-resource-for-CV-risk-assessment-using-SG-FRS-2023.pdf), accessed 8 December 2026.

**Source requirements**
- Men: Table A1, PDF page 2 — age points, TC points by age stratum, smoking points, HDL-C points and treated/untreated SBP points.
- Men: Table A2, PDF page 3 — ethnicity-specific 10-year CAD risk for total scores −5 to 20.
- Women: Table A3, PDF page 4 — corresponding point allocation.
- Women: Table A4, PDF page 5 — ethnicity-specific 10-year CAD risk for total scores 0 to 27.
- The total-cholesterol top band is printed as **≥7.3 mmol/L (≥280 mg/dL)** in both sex-specific score sheets. This was checked against the rendered PDF page images, not OCR text alone.
- The source states the score applies to asymptomatic people without high-risk conditions and does not predict ischaemic stroke or total ASCVD (PDF page 1).

**Implementation**
- `src/sg-frs-calculator.js:4-100`: encoded male/female age, TC, smoking, HDL-C, SBP point arrays and ethnicity-specific risk tables.
- `src/sg-frs-calculator.js:102-107`: `getSgFrsAgeBandIndex(age)`; accepts integer ages 20–79 and maps them to the ten score bands.
- `src/sg-frs-calculator.js:109-145`: `calculateSgFrsAssessment(inputState, scoreData)`; selects the sex-specific model and age stratum, sums points, applies risk-table floor/cap handling and derives the displayed risk tier.
- `index.html:335-338`: UI TC options and helper text; top band is inclusive at ≥7.3 mmol/L for both sexes.

**Verification**
- `tests/regression.test.mjs:567` confirms the age-band helper is exposed by the calculator module.
- `tests/regression.test.mjs:928-992` covers exact-age band boundaries, exact age as authoritative, stale/manual selection resistance, out-of-range ages and manual selection when exact age is blank.
- `tests/regression.test.mjs:995-1125` covers encoded score combinations, expected risks, point allocations, ethnicity-specific risk tables and monotonicity.
- The expected score fixture is a regression oracle, not an independently maintained source file.

**Assessment (rechecked on beta head `6af20c0`):** The current male and female point arrays and ethnicity-specific risk tables in `src/sg-frs-calculator.js` match the official score sheets. The female Table A3 page image was inspected directly: its upper TC band is inclusive **≥7.3 mmol/L**; machine-extracted PDF text can misread the glyph as `>`, so OCR text alone is not an adequate basis for changing this boundary. The app's shared TC selector explicitly labels the band `≥7.3 mmol/L` for both sexes, and the female top-row point values are `[13, 10, 7, 4, 2]`, matching the rendered source. Current regression tests at `tests/regression.test.mjs:995-1125` cover the encoded combinations, expected risk outputs and source-sheet table fixtures. No independent external recalculation or clinician sign-off is recorded.

### CLN-SGFRS-002 — Supported age range and exact age-band mapping

**Primary source:** SG-FRS-2023 Tables A1 and A3, PDF pages 2 and 4. Age bands run from 20–34 through 75–79.

**Implementation (rechecked on beta `6af20c0`):** `src/sg-frs-calculator.js:102-107` (`getSgFrsAgeBandIndex`); `src/ui-treatment-panel.js:614-632` (`syncSgFrsAgeBandFromCurrentAge`); `src/app-controller.js:722-730` and `:846-853` (exact-age and manual-selector event handling). The exact age is authoritative, the selector is disabled while exact age is present, invalid/out-of-range SG-FRS ages clear the score band, and clearing exact age restores manual selection.

**Copied-summary path:** `src/app-controller.js:391-393` records `currentAge` from `sharedCurrentAge` and `ageBand` from the synchronised `ageSelect`; `src/clinical-summary.js:24` prints that `ageBand`. The summary therefore reflects the same selected band used by the score state. The sync behaviour and summary builder have separate regression coverage, but no dedicated end-to-end test currently asserts that an exact-age edit is reflected in the copied summary.

**Verification (rechecked on beta):** `tests/regression.test.mjs:928-992`. The helper rejects ages below 20, above 79 and non-integer ages; exact-age transitions and manual-selection restoration are tested.

**Assessment:** The exact-age mapping and synchronisation path are consistent with the official 20–34 to 75–79 bands. The copied-summary data path is consistent by source inspection; an end-to-end copied-summary integration test remains a useful non-blocking test improvement. Manual review of every UI entry/keyboard path remains outside this automated evidence.

### CLN-SGFRS-003 — Endpoint and population applicability limitation

**Primary source:** SG-FRS-2023 PDF page 1, Background and Practice reminders. It estimates non-fatal myocardial infarction or coronary death in asymptomatic individuals without high-risk conditions; it is not a total ASCVD or ischaemic-stroke score. The PDF also lists CVD, FH, DM and CKD as non-applicable groups.

**Implementation:** Application limitation text in `index.html`; condition exclusion and applicability logic in `src/sg-frs-applicability-resolver.js`, `src/exclusion-status-resolver.js` and `src/lipid-pathway-resolver.js`.

**Verification:** `tests/regression.test.mjs:1239-1243` (“SG-FRS endpoint limitation is explicit: myocardial infarction and coronary death, not ischaemic stroke”); `:1252-1285` (“lipid pathway resolver preserves condition precedence and SG-FRS risk boundaries” and condition-specific precedence checks).

**Assessment:** Endpoint disclaimer and condition-first exclusion behaviour have named test coverage. The complete exclusion logic still requires review against all current ACE Figure 1 pathways.

### CLN-PATH-001 — Condition-first pathway precedence

**Primary source:** ACE ACG, *Lipid management: focus on cardiovascular risk*, updated 4 August 2026. Recommendation 1, Assessment (page section headed “Assessment”): assess medical conditions conferring high/very-high risk before calculating a 10-year score (web page lines 49–64). Recommendation 2 states risk is assigned according to the highest category fulfilled (lines 68–71). The SG-FRS-2023 score sheet independently lists CVD, FH, DM and CKD as non-applicable groups (PDF page 1).

**Implementation:** `src/lipid-pathway-resolver.js:6-39` (`resolveLipidPathway`); application target rendering and exclusion orchestration in `index.html).

**Verification:** `tests/regression.test.mjs:1252-1285` covers pathway boundaries and precedence; `:1299-1302` checks ASCVD target branch priority over FH; `:1313-1353` covers dialysis/CKD routing and suppression of non-dialysis CrCl logic.

**Assessment:** The resolver precedence is explicit and tested. This is a mapping of the implemented order, not proof that every clinical pathway or combination has been exhaustively validated.

### CLN-STATIN-001 — Statin intensity classification

**Primary source:** ACE ACG, *Lipid management: focus on cardiovascular risk*, Table 1 (web page lines 121–133), updated 4 August 2026. Relevant moderate-intensity doses include atorvastatin 10–20 mg, lovastatin 40–80 mg, pitavastatin 1–4 mg, pravastatin 40–80 mg, rosuvastatin 5–10 mg and simvastatin 20–40 mg. High-intensity doses include atorvastatin 40–80 mg and rosuvastatin 20–40 mg. Simvastatin 80 mg is specifically not recommended for routine initiation/use.

**Implementation:** `src/statin-intensity.js:6-12` (`recommendedStatinIntensity`); `:14-23` (`getRecordedStatinIntensity`); `:25-30` (`filterStatinSwitchOptions`); `:32-37` (`resolveStatinIntensity`).

**Verification:** `tests/statin-intensity.test.mjs`:
- “pathway recommendation preserves incomplete, dialysis and intensity wording”;
- “recorded statin intensity preserves the existing dose thresholds”;
- “switch shortlist never drops below recorded intensity”;
- “intensity resolution preserves documented high-intensity intolerance exception”.

The broader regression suite also checks the ACE statin-intensity and treatment workflow contracts.

**Resolved maintainability check STATIN-CODE-001:** the current `moderateThresholds` object in `src/statin-intensity.js` contains exactly one `pitavastatin` threshold entry (1 mg). `tests/statin-intensity.test.mjs` now asserts that the key occurs exactly once and exercises the 1 mg boundary. The previously recorded duplicate-key concern is not present in the current beta source.

**Assessment:** The effective dose thresholds align with ACE Table 1 for the statins represented in this helper. This mapping does not establish that the app offers every dose/formulation in Singapore, nor does it cover product-specific renal restrictions or interactions; those require separate traceability rows.

### CLN-FH-001 — DLCN scoring and clinical interpretation

**Singapore primary-source context:** ACE ACG, *Lipid management: focus on cardiovascular risk*, Recommendation 4 / clinical approach for ASCVD and/or FH (updated 4 August 2026), states that LDL-C >4.9 mmol/L suggests possible FH and that clinical diagnostic criteria such as DLCN or Simon Broome may be used (web page lines 148–156). MOH Circular No. 53/2025, paragraphs 13–14, states that FH diagnosis in a pathogenic-variant carrier is made in conjunction with suggestive clinical history, examination and/or abnormal non-genetic laboratory tests; DLCN may aid diagnosis, while clinical management and assessment remain the referring physician's responsibility.

**Scoring reference:** the Academy of Medicine Singapore (AMS) *Clinical Practice Guidelines: Management of Lipids* (December 2023), Table 22, reproduces the adult DLCN score and is the preferred local source for the point thresholds. It specifies LDL-C **≥8.5 mmol/L** for 8 points. The EAS guideline handbook, Box 14.2, also uses ≥8.5 mmol/L. An older Oxford Academic reproduction of the original criteria renders this boundary as >8.5 mmol/L; this is recorded as a source-version discrepancy, not an unresolved local threshold, because the Singapore AMS guideline is explicit:
- [AMS CPG Management of Lipids 2023, Table 22 (PDF page 47)](https://www.ams.edu.sg/view-pdf.aspx?file=media%5C7093_fi_79.pdf&ofile=AMS+CPG+Management+of+Lipids_+FINAL.pdf#page=47) — Singapore specialist guideline; LDL-C ≥8.5 mmol/L = 8 points.
- [EAS guideline handbook, Box 14.2](https://eas-society.org/wp-content/uploads/2023/01/GUIDELINES-HANDBOOK_ing_Blank.pdf) — adult DLCN point values and categories; ≥8.5 mmol/L = 8 points.
- [Oxford Academic, original adult DLCN criteria reproduction](https://academic.oup.com/view-large/6487994) — renders the top LDL-C band as >8.5 mmol/L; retained as a historical source variant.

**Implementation**
- `src/dlcn.js:6-36`: `calculateDLCNScore(input)`; untreated LDL-C points, sum of the five domains, category, input validity and assessment completeness.
- `index.html:235-269`: UI instructions and highest-applicable single-choice controls for family, clinical and physical domains; pathogenic/likely pathogenic genetic result handling; explicit VUS and negative-panel caveats.
- `index.html:2177-2192`: `calculateDLCN()`; only documented pre-treatment LDL-C or a current result explicitly marked untreated is passed to the scorer.
- `index.html:2217-2231`: minimum-known-score/incomplete-state display and warning that LDL-only points do not establish FH.
- `index.html:2487-2495`: possible/probable/definite score prompts clinical assessment and pauses SG-FRS while the assessment is pending.

**Verification**
- `tests/dlcn.test.mjs`: “DLCN scorer preserves untreated LDL-C thresholds”, “DLCN scorer preserves category thresholds and genetic points”, and “DLCN scorer preserves incomplete, zero-point and invalid LDL states”.
- `tests/regression.test.mjs:993-1025`: “DLCN family-history wording matches premature coronary or vascular disease criteria” and “DLCN LDL-C point thresholds and category boundaries are correct”.
- `tests/regression.test.mjs:464-508`: FH referral/genetic-result caveats and FH target boundary tests.
- `tests/regression.test.mjs:1093-1153`: FH pathway disclosure and SG-FRS pause/return behaviour.

**Resolved boundary FH-DLCN-001 — 8.5 mmol/L LDL-C:** AMS CPG Management of Lipids 2023 Table 22 explicitly specifies LDL-C ≥8.5 mmol/L for 8 points. The implementation uses `untreated >= 8.5`, and `tests/dlcn.test.mjs` includes the exact 8.50 mmol/L boundary vector; this is consistent with the Singapore specialist guideline. The older Oxford reproduction's `>8.5` wording is retained as a historical source variant and does not override the local AMS threshold.

**Assessment:** the scoring arithmetic, one-highest-score-per-domain UI and clinical interpretation caveats are mapped. The exact 8.5 mmol/L boundary is resolved against the Singapore AMS CPG; this does not constitute independent clinician sign-off or a diagnosis. A DLCN category remains an assessment aid, not a clinician diagnosis.

### CLN-GAC-001 — MOH GAC referral threshold versus clinical FH diagnosis and subsidy eligibility

**Primary sources**
- MOH, *Subsidies for Genetic Tests*, last updated 25 November 2026; criteria shown as current 1 December 2026. FH proband testing requires LDL-C ≥5.5 mmol/L; the page lists approved GAC sites and states the proband subsidy is once per lifetime, while cascade testing has separate criteria (web page lines 21–44).
- MOH Circular No. 53/2025, 27 August 2025, paragraphs 9–10: only Singapore Citizens / Permanent Residents meeting LDL-C ≥5.5 mmol/L meet the index referral criterion; referral letter must state LDL-C and test date, with objective medical/laboratory report available on NEHR or attached (PDF lines 44–50).
- The same circular, Annex A-1 footnote: historical or overseas LDL-C results ≥5.5 mmol/L may be used if well documented and included with the referral (PDF lines 225–262).
- MOH Circular No. 53/2025, paragraphs 17–19 and the current MOH web page: subsidy eligibility is distinct from the clinical LDL referral threshold and depends on an approved referral source / applicable pathway. Do not equate a threshold alert with guaranteed subsidy.

**Clinical distinction:** ACE ACG Recommendation 4 / clinical approach for ASCVD and/or FH (web page lines 148–156) says LDL-C >4.9 mmol/L suggests possible FH and supports clinical assessment with DLCN or Simon Broome. MOH Circular No. 53/2025 paragraphs 13–14 state that genetic results do not replace clinical assessment and that diagnosis/management remain the referring physician's responsibility. Thus, GAC LDL-C ≥5.5 is a programme referral threshold, not the diagnostic threshold for clinical FH and not an FH diagnosis.

**Implementation**
- `src/ldl-fh-alert-resolver.js:6-33`: `resolve(input)`; separately computes clinical severe-LDL triggers (>4.9), current GAC threshold (≥5.5), and historical threshold candidate requiring explicit verification.
- `index.html:1415-1426`: `updateLdlFhAlert()` input capture and resolver call.
- `index.html:1437-1456`: clinician-confirmed FH bypasses screening prompts; historical results require verification; GAC alert states LDL-C value/date and objective report requirement, distinguishes DLCN untreated LDL from GAC evidence, and warns that SC/PR and current programme eligibility must be met.
- `index.html:2602-2603`: severe-LDL pathway distinguishes specialist referral outside GAC from the GAC ≥5.5 threshold.

**Verification**
- `tests/regression.test.mjs:464-476`: FH specialist referral, GAC and cascade-testing wording; genetic-result limitations.
- `tests/regression.test.mjs:509-554`: “MOH GAC LDL-C threshold is inclusive at 5.5 mmol/L and historical results require verification”; tests 5.499 vs 5.5, invalid high input, current treated result, unverified historical result, verified historical result and clinical FH status messaging.
- `tests/regression.test.mjs:993-1025`: DLCN score and category boundaries, separately from the GAC workflow.

**Assessment:** the app correctly separates the ≥5.5 mmol/L GAC threshold from >4.9 mmol/L clinical FH suspicion and from the untreated LDL-C input used for DLCN scoring. It does not establish complete referral/subsidy eligibility; citizenship/residency, referral source, approved-site and current programme requirements remain clinician verification steps. The threshold alert is not a diagnosis or guarantee of subsidised testing.

### CLN-ASCVD-001 — ASCVD subtype-specific LDL-C targets and escalation

**Primary source:** ACE ACG, *Lipid management: focus on cardiovascular risk*, Figure 1 (enlarged PDF, “lipids page 3”, accessed 8 December 2026), linked from the current ACG page. Figure 1 specifies:
- History of ACS (MI or unstable angina): aim for LDL-C <1.4 mmol/L (<55 mg/dL).
- Other established ASCVD (stable IHD, ischaemic stroke, TIA, PAD, AAA, post-CABG or post-PCI): aim for LDL-C <1.8 mmol/L (<70 mg/dL), with lower targets considered according to need/tolerability.
- Consider PCSK9 monoclonal antibody or inclisiran if LDL-C remains ≥1.8 mmol/L despite maximally tolerated statin and ezetimibe, especially post-ACS, recurrent ASCVD, polyvascular disease or FH.
The same figure orders ASCVD above FH, DM, CKD and primary-prevention risk categories and instructs clinicians to use the highest risk-stratifying condition.

**Implementation**
- `index.html:2518-2535`: ASCVD rendering branch; requires explicit ACS or other-ASCVD subtype selection, sets <1.4 after ACS versus <1.8 for other ASCVD, and displays the ≥1.8 escalation prompt.
- `src/lipid-pathway-resolver.js:6-39`: ASCVD is the first pathway precedence condition.
- `index.html:2435-2517`: orchestration and resolved pathway selection before target rendering.

**Verification**
- `tests/regression.test.mjs:1275-1312`: “condition-specific pathway precedence remains ASCVD > FH > DM > CKD”; checks ASCVD precedence and the 1.4/1.8 target branch.
- `tests/regression.test.mjs:1209-1216`: copied summary records ASCVD subtype.
- Chromium browser smoke includes a representative ASCVD subtype scenario (see workflow browser-smoke job; not exhaustive pathway coverage).

**Assessment:** the ACS/other-ASCVD split and target values match ACE Figure 1. The subtype is a clinician-entered classification; the app does not independently verify medical history or establish ASCVD.

### CLN-LDL-001 — Primary-prevention risk bands, FH target modifiers and risk enhancers

**Primary source:** ACE ACG Figure 1 (same enlarged PDF), with supporting recommendations:
- High risk, SG-FRS >20%: consider LDL-C <1.8 mmol/L and maximally tolerated statin ± ezetimibe.
- Intermediate risk, SG-FRS 10–20%: consider LDL-C <2.6 mmol/L and moderate-intensity statin.
- Borderline risk, SG-FRS 5–<10%: consider LDL-C <3.4 mmol/L; discuss statin when risk enhancers are present.
- Low risk, SG-FRS <5%: ideal LDL-C <3.4 mmol/L; lifestyle focus, with risk-benefit discussion if LDL-C persistently >4.1 mmol/L.
- FH: consider LDL-C <1.8 mmol/L if age >40 or additional CV risk factors; consider <2.6 mmol/L if age ≤40 and no additional risk factors.
- DM: consider <1.8 mmol/L with additional DM-specific risk factors; otherwise aim <2.6 mmol/L.
- CKD: aim <2.6 mmol/L, consider lower based on need/tolerability; use moderate-intensity statin ± ezetimibe in non-dialysis patients and titrate cautiously.
- Severe LDL-C >4.9 mmol/L without FH: consider at least moderate-intensity statin and use overall CV risk to guide LDL-C target.
The figure defines risk enhancers as factors that inform the treatment discussion; they are not additional SG-FRS score inputs.

**Implementation**
- `src/ace-lipid-targets.js:4-11`: `getAcePrimaryPreventionTarget(risk)`; maps >20 to 1.8, ≥10 to 2.6 and lower risk bands to 3.4 mmol/L.
- `src/ace-lipid-targets.js:13-55`: `resolveAceFhTarget(...)`; age >40 or a known additional risk factor selects <1.8; age ≤40 with all relevant risk factors assessed absent selects <2.6; unknown age/risk remains pending.
- `index.html:2536-2561`: FH target inputs and resolver use.
- `index.html:2562-2584`: DM and CKD target branches.
- `index.html:2585-2603`: severe-LDL-without-established-FH branch and primary-prevention target assignment.
- `index.html:2435-2517`: condition-first resolver ensures a higher-risk clinical condition takes precedence over SG-FRS risk bands.

**Verification**
- `tests/regression.test.mjs:750-763`: “ACE primary-prevention LDL-C targets follow SG-FRS risk bands at exact boundaries”; checks 4.99, 5, 9.99, 10, 20, 20.01, null and invalid risk.
- `tests/regression.test.mjs:764-782`: “ACE Box A enhancers affect borderline treatment discussion but never alter the SG-FRS score”; verifies the enhancer inputs do not enter the numerical score and affect only the borderline treatment discussion.
- `tests/regression.test.mjs:478-508`: “ACE FH target resolver covers exact age and additional-risk boundaries without assuming unassessed risk is absent”.
- `tests/regression.test.mjs:1275-1312`: verifies ASCVD, DM and CKD precedence and selected DM/CKD target branches.
- Browser smoke exercises representative selected pathways; it is not exhaustive clinical pathway validation.

**Assessment:** encoded primary-prevention and FH target boundaries match the current ACE Figure 1 values inspected. Risk enhancers are kept outside the numerical SG-FRS calculation. DM/CKD branch tests establish selected target values and precedence, but do not independently verify every DM complication or CKD phenotype. Dialysis remains a separate individualisation pathway and is not represented as routine non-dialysis statin initiation.

### CLN-TG-001 — Triglyceride classification and clinical action thresholds

**Primary source:** ACE ACG, *Lipid management: focus on cardiovascular risk*, Recommendation 8 and “Managing pancreatitis risk” (current page last updated 4 August 2026):
- Elevated TG is >1.7 mmol/L.
- Consider fibrates at TG levels **exceeding 4.5 mmol/L** after assessing and managing lifestyle and secondary causes.
- Severe TG elevation at **10 mmol/L and above** generally warrants specialist assessment and management.
- Prior pancreatitis is a recurrence-risk factor even when TG is more modest.
- When combining a fibrate with a statin, fenofibrate is preferred over gemfibrozil; monitor liver function. Fibrates have not demonstrated significant additional CV risk reduction in patients already optimised on statins.

**Implementation**
- `src/triglyceride-assessment.js:6-16`: `classifyTriglycerideValue(value)`; ≤1.7 normal, >1.7 to 4.5 elevated, >4.5 to <10 high, and ≥10 severe.
- `src/triglyceride-decision-router.js:6-32`: `resolveTriglycerideDecision(input)`; high-TG secondary-cause review and fibrate decision gates; severe category routes to specialist-assessment wording rather than the routine high-TG fibrate-choice stage.
- `index.html:654-659`: prior pancreatitis/statin inputs, secondary-cause reminder, ≥10 specialist warning and formulation non-interchangeability warning.
- `index.html` `updateTriglycerideDecision()`: clinical copy, secondary-cause review, fibrate selection and renal safety messaging.

**Verification**
- `tests/regression.test.mjs:359-390`: TG module loading and decision-router stage/renal gate assertions.
- `tests/regression.test.mjs:392-410`: “Triglyceride classification preserves exact input and clinical threshold boundaries”; includes 1.7, 4.5, just above 4.5, just below 10 and exactly 10.
- `tests/regression.test.mjs:615-635`: “ACE triglyceride decision boundaries are correct immediately below, at and above thresholds”; confirms no fibrate solely for CV risk at 4.5, higher pancreatitis-priority pathway above 4.5, and specialist assessment at 10.
- `tests/crcl-context-resolver.test.mjs`: verifies CrCl context only appears for a valid TG/fibrate/secondary-review workflow and is suppressed for dialysis.

**Assessment:** numerical categories and the two action thresholds match ACE Recommendation 8 and the pancreatitis-risk section. The 4.5 mmol/L threshold is strictly exceeded (4.5 itself remains in the elevated category); 10 mmol/L is inclusive for severe TG. The app is a prompt for clinician review, not a standalone pancreatitis risk calculator.

### CLN-TG-002 — Fenofibrate selection, formulation-specific dosing and renal safeguards

**Primary sources**
- ACE ACG Supplement 1, *Lipid-lowering medications in Singapore*, Table 2, PDF page 15 (current ACG supplementary PDF accessed 8 December 2026): fenofibrate formulations are multiple; capsule dosing varies by product; at CrCl 30–59 mL/min, start with a 100 mg standard capsule if available; CrCl <30 mL/min is contraindicated. The supplement explicitly excludes dialysis dose adjustment from its renal table and directs clinicians to product inserts for full information. It does not itself state a blanket rule that all fenofibrate products are not recommended whenever a low-dose formulation is unavailable.
- ACE ACG Recommendation 8, lines 241–267: secondary causes should be addressed; fenofibrate is preferred over gemfibrozil with statins; liver monitoring is required; product-specific dosing must be checked.
- Singapore NDF product information, accessed 8 December 2026:
  - [Trolate 100 mg capsule](https://www.ndf.gov.sg/about-drugs/product-information/sin16947p/) — last updated 9 October 2026; initial dose 100 mg three times daily with meals or 300 mg/day as a single dose; severe CKD and other listed contraindications.
  - [Trolate 300 mg capsule](https://www.ndf.gov.sg/about-drugs/product-information/sin16946p/) — last updated 16 September 2026; same general dosing text; severe CKD and other listed contraindications.
  - [EP-Feno 145 mg nanoparticle tablet](https://www.ndf.gov.sg/about-drugs/product-information/sin16155p/) — last updated 9 October 2026; one 145 mg tablet daily; CrCl 30–59 requires low-dose 100 mg standard or 67 mg micronised capsule if available, otherwise not recommended; CrCl <30 contraindicated.
  - [Lipanthyl Penta 145 mg tablet](https://www.ndf.gov.sg/about-drugs/product-information/sin13615p/) — last updated 20 November 2026; corresponding 145 mg once-daily and renal wording; also lists peanut/arachis-oil or soybean-lecithin allergy as a product-specific contraindication.
  
**Implementation**
- `src/triglyceride-decision-router.js:6-32`: routes high TG through secondary review, fibrate decision, optional CrCl assessment and renal band.
- `index.html:659`: formulation non-interchangeability and summary renal caveat.
- `src/ui-treatment-panel.js`: `updateTriglycerideDecision()` renders product-specific contraindication checks, Trolate dosing, CrCl <30 contraindication, CrCl 30–59 low-dose formulation advice and CrCl ≥60 formulation options.
- `src/crcl-context-resolver.js`: TG CrCl context is shown only when the TG value is valid, fibrate is selected and secondary-cause review is complete; dialysis suppresses the ordinary CrCl context.
- `src/ui-treatment-panel.js`: the TG co-administration warning is triggered by the explicit TG statin checkbox or a statin already recorded as current/proposed in the LDL treatment workflow; the duplicate checkbox is a fallback, not the sole source of statin status. When fenofibrate is combined with rosuvastatin, the guidance states the ACE 10 mg/day maximum and the shared interaction rule filters proposed doses and flags an over-ceiling current regimen.
- `src/cockcroft-gault.js`: CrCl arithmetic; separate renal audit row remains open.

**Verification**
- `tests/regression.test.mjs:636-694`: “fenofibrate renal guidance respects CrCl 30 and 60 boundaries without a CrCl hard gate”; checks no-CrCl state, <30 contraindication, 30 and 59.999 low-dose guidance, ≥60 product information, statin co-administration monitoring, and that application state—not a stale edited DOM field—controls the renal result.
- `tests/crcl-context-resolver.test.mjs`: TG CrCl context eligibility, priority and dialysis suppression.
- `tests/regression.test.mjs`: fenofibrate renal guidance regression verifies myopathy/LFT warnings when a current or proposed statin is recorded without ticking the duplicate TG checkbox, and retains checkbox fallback coverage.
- `tests/regression.test.mjs:615-635`: threshold/action boundary tests.

**Assessment and limitations**
- The app's renal gates align with ACE's CrCl <30 and 30–59 bands, and it does not hard-block the overall TG pathway merely because CrCl is unassessed.
- **Pre-release workflow finding identified 11 December 2026:** the TG statin co-administration warnings previously depended solely on a separate checkbox, even when a current/proposed statin was already recorded elsewhere in the app. The current fix derives this warning state from both regimen selectors as well as the checkbox, preventing a missed duplicate-entry step.
- Trolate 100 mg and Trolate 300 mg are separate standard-capsule strengths; EP-Feno and Lipanthyl Penta 145 mg are nanoparticle tablets. Their dosing instructions must not be treated as interchangeable.
- The ACE supplement explicitly excludes dialysis adjustment from its table. The app suppresses non-dialysis CrCl bands for dialysis; it must not be read as establishing a safe dialysis fenofibrate dose.
- NDF product information identifies severe CKD as a contraindication, not dialysis as a separately worded blanket contraindication. The clinical implication for dialysis therefore remains individual specialist assessment; do not claim that the cited inserts expressly name dialysis.
- Product information and the ACE supplement do not create a single universal fenofibrate dosing regimen. The exact stocked formulation and local formulary must be checked before prescribing.

### CLN-RENAL-001 — Cockcroft–Gault CrCl calculation and contextual use

**Primary method reference:** Cockcroft DW, Gault MH. *Prediction of creatinine clearance from serum creatinine*. Nephron. 1976;16(1):31–41. The conventional equation is `[(140 − age) × weight (kg)] / [72 × SCr (mg/dL)]`, multiplied by 0.85 for female sex. The SI conversion is mathematically equivalent to using SCr in µmol/L (factor 88.4/72, approximately 1.23 for males and 1.05 for females).

**Implementation**
- `src/cockcroft-gault.js:4-75`: exact decimal-to-rational conversion, integer boundary comparison, CrCl band selection and `calculateCockcroftGault(input)`; supports SCr in µmol/L or mg/dL and returns the exact fraction plus numeric value/band.
- `index.html:624-648`: entered body weight, serum creatinine units, optional height/BMI prompt and explicit warning that actual/ideal/adjusted body weight is not automatically selected.
- `src/crcl-context-resolver.js:5-43`: context priority (proposed statin, current statin, then TG/fibrate); dialysis suppresses non-dialysis CrCl context.
- `index.html:2700-2704`: dialysis-specific display explicitly avoids applying non-dialysis CrCl thresholds.

**Verification**
- `tests/regression.test.mjs:224-247`: module load, exact rational calculation, SI conversion and boundary tests.
- `tests/regression.test.mjs:1026-1082`: “Cockcroft-Gault calculation matches the published equation and SI conversion” and “Cockcroft-Gault renal bands classify exact 30 and 60 boundaries correctly”.
- `tests/crcl-context-resolver.test.mjs`: proposed/current/TG context priority, dialysis suppression, missing CrCl and exact context-key behaviour.
- `tests/regression.test.mjs:1330-1353`: dialysis suppression of non-dialysis CrCl prompts and rosuvastatin logic.

**Limitations:** the calculator uses the entered body weight without automatically choosing actual, ideal or adjusted weight. The UI states this explicitly. Cockcroft–Gault is an estimate and the app does not independently validate the laboratory result or determine the correct weight scalar in obesity, oedema, ascites or fluid overload.

### CLN-RENAL-002 — Rosuvastatin renal and Asian dosing

**Primary sources**
- ACE ACG Supplement 1, Table 2, PDF page 15: Asian initial dose 5 mg/day; maintenance up to 20 mg/day; CrCl <60 mL/min, doses above 20 mg/day should not be used; CrCl <30 mL/min, contraindicated.
- Singapore NDF, [Rosuvor 20 mg product information](https://www.ndf.gov.sg/about-drugs/product-information/sin16836p/), last updated 9 October 2026: Asian initial dose 5 mg/day; doses above 20 mg are not generally recommended and require close specialist supervision if used; severe renal impairment is contraindicated, with the contraindication section specifying CrCl <30 mL/min.

**Implementation**
- `src/rosuvastatin-renal.js:4-66`: `evaluateRosuvastatinRenal(crcl, exactBand)`; pending, invalid, <30 contraindication, 30–59 maximum 20 mg and ≥60 Asian dosing guidance.
- `src/statin-renal-dose-selector.js:6-31`: suppresses rosuvastatin dose options when a valid non-dialysis CrCl band is <30 and filters doses >20 mg in the 30–59 band.
- `index.html:1212-1216`, `:1366`, `:2700-2704`: dialysis and high-dose caution messages.

**Verification**
- `tests/rosuvastatin-renal.test.mjs`: “rosuvastatin renal guidance preserves unassessed and invalid CrCl states”, “preserves <30 contraindication and 30–59 maximum 20 mg/day”, “preserves ≥60 and Asian dosing information”, and exact-band display tests.
- `tests/regression.test.mjs:1084-1092`: exact CrCl boundary behaviour.
- `tests/regression.test.mjs:1930-1962`: dose shortlist and treatment warning behaviour at renal boundaries.
- `tests/regression.test.mjs:2100-2163`: selected-dose Asian and renal warnings.

**Open clinical-source issue RENAL-DIALYSIS-ROSU-001:** ACE Supplement 1 footnotes exclude dialysis dose adjustment from its renal table, and the app therefore suppresses non-dialysis Cockcroft–Gault bands when dialysis is selected. However, the cited NDF Rosuvor product information separately contraindicates severe renal impairment at CrCl <30 mL/min and does not provide a dialysis-specific exception in the extracted text. The current app's dialysis messaging says not to infer a contraindication from calculated CrCl and leaves dose selection to specialist review. This is not sufficient evidence to claim rosuvastatin is suitable in dialysis. The exact product-label interpretation and whether rosuvastatin dose options should be hidden in dialysis require explicit renal/pharmacy/clinical adjudication before release. Do not resolve this conflict by treating the ACE table footnote as overriding the product contraindication.

### CLN-RENAL-003 — Pitavastatin renal dosing

**Primary sources**
- ACE ACG Supplement 1, Table 2, PDF page 15: CrCl 15–60 mL/min, initial 1 mg daily, up to 2 mg daily.
- Singapore NDF, [Livalo 4 mg product information](https://www.ndf.gov.sg/about-drugs/product-information/sin15860p/), last updated 20 November 2026: for moderate/severe renal impairment by GFR 30–59 and 15–29 mL/min/1.73 m², and ESRD receiving haemodialysis, starting dose 1 mg daily and maximum 2 mg daily. The product uses GFR categories, not the CrCl categories in the ACE supplement.

**Implementation**
- `src/pitavastatin-renal.js:4-41`: exact CrCl decimal banding at <15, 15–60 inclusive and >60; dose option sets.
- `src/statin-renal-dose-selector.js:11-18`: dialysis dose options are limited to ≤2 mg.
- `index.html:1158-1162`, `:1234-1241`, `:1269-1270`, `:1307-1319`, `:1383-1392`: distinguishes CrCl 15–60 from CrCl <15 and explicitly warns not to infer eGFR from CrCl; dialysis messages use Livalo product information.

**Verification**
- `tests/pitavastatin-renal.test.mjs`: exact decimal boundary, dose-option and invalid/unassessed tests.
- `tests/regression.test.mjs:2213-2220`: “pitavastatin guidance distinguishes ACE CrCl bands from Livalo GFR dosing” and “pitavastatin haemodialysis options follow the current Singapore Livalo product information”.
- `tests/regression.test.mjs:306-316`: statin renal selector and dialysis dose gates.

**Open clinical-source issue RENAL-PITAVA-001:** CrCl <15 mL/min is outside the ACE CrCl dosing band, while the Singapore Livalo insert uses GFR 15–29 and haemodialysis categories. The app deliberately does not convert CrCl into eGFR and currently leaves ordinary pitavastatin dose options available with a product-specific review warning. This is transparent but does not establish a safe dose for a patient with CrCl <15 mL/min who is not on haemodialysis. Independent renal/pharmacy review is required before treating the available options as a clinical recommendation.

### CLN-RENAL-004 — Dialysis-specific suppression of non-dialysis renal prompts

**Primary source:** ACE ACG Recommendation 5, clinical approach for DM/CKD (current page last updated 4 August 2026): benefits of initiating statins have not been demonstrated in dialysis-dependent patients; non-dialysis CKD recommendations should not be mechanically transferred to dialysis. ACE Supplement 1 footnote states dialysis renal-dose adjustment is excluded from its table.

**Implementation:** `src/crcl-context-resolver.js:5-43`; `src/statin-renal-dose-selector.js:6-31`; dialysis-dependent UI and treatment logic in `index.html:1212-1216`, `:1269-1270`, `:2700-2704`.

**Verification:** `tests/crcl-context-resolver.test.mjs` (“dialysis suppresses all CrCl calculator contexts and current-regimen summary”); `tests/regression.test.mjs:1330-1353` (“dialysis suppresses non-dialysis CrCl prompts and rosuvastatin contraindication logic”) and `:2166-2208` (“dialysis-dependent statin dose review does not apply non-dialysis CrCl bands”).

**Assessment:** suppressing the non-dialysis calculator context and hiding routine new statin/fibrate selection in the dialysis-dependent pathway is consistent with the app's intended safety gate and ACE's exclusion of dialysis from the table. Dialysis-specific dose-helper options are not exposed as routine prescribing choices through this gate. Existing regimens still require individualised review; this does not establish that any specific statin is safe or appropriate in dialysis, and product-specific contraindications and specialist judgement remain controlling.

### CLN-STATIN-002 — Selected statin–medicine interactions and dose constraints

**Primary source:** ACE, *Lipid management: focus on cardiovascular risk*, version 1.1 (amended June 2025), Supplement 1, Table 3, PDF page 17. [Official ACE guideline page](https://www.ace-hta.gov.sg/healthcare-professionals/ace-repository-for-clinical-guidelines/lipid-management-focus-on-cardiovascular-risk/), [direct v1.1 PDF](https://isomer-user-content.by.gov.sg/68/f441c966-179e-4e28-90eb-fdc3f5aa74ad/Lipid%20management%20focus%20on%20cardiovascular%20risk%20(Dec%202023)%20-%20v1.1%20%5BPDF%5D.pdf), accessed 8 December 2026.

**Source requirements and interpretation**
- Table 3 contains 31 selected rows across all statins and statin-specific combinations: colchicine, gemfibrozil and fenofibrate for all statins; six atorvastatin rows; nine lovastatin rows; one pitavastatin row; one pravastatin row; one rosuvastatin row; and ten simvastatin rows. The fenofibrate row requires myopathy monitoring and specifies a maximum rosuvastatin dose of 10 mg/day; this ceiling is rosuvastatin-specific, not a blanket cap for every statin used with fenofibrate. PR #266 restored this rule after the earlier beta implementation and tests incorrectly treated fenofibrate as monitor-only.
- Recommendations comprise monitoring for myopathy, dose limits, and avoid/temporary-stop advice. These categories must not be conflated: for example, lovastatin with amlodipine says *consider limiting* to 20 mg/day, whereas lovastatin with itraconazole is contraindicated during treatment and for two weeks after.
- The simvastatin–diltiazem recommendation is conditional on diltiazem dose (>240 mg/day) and simvastatin dose (>10 mg/day). The app does not capture diltiazem dose, so its dose-rule helper applies a conservative 10 mg simvastatin ceiling and explicitly discloses this assumption.
- ACE's all-statin gemfibrozil row says avoid the combination; if gemfibrozil must be used, rosuvastatin 10 mg daily may be considered. The app presents a high-risk warning for non-rosuvastatin combinations and a 10 mg rosuvastatin ceiling. This remains an advisory and does not independently establish that the combination is appropriate for a patient.
- ACE states Table 3 is selected guidance and directs clinicians to a drug-interaction checker for full details and other medicines. The app correctly labels its quick-check as limited and explicitly says that no displayed entry does not confirm absence of an interaction.

**Implementation**
- `src/statin-interactions.js:4-34`: 31 source-mapped interaction rows, including three `all`-statin entries.
- `src/statin-interactions.js:38-60`: 16 explicit numeric dose-rule entries, including `rosuvastatin|fenofibrate` at 10 mg/day, and seven avoid/stop pairs; conditional lovastatin–amlodipine advice remains a caution, not an unconditional hard ceiling.
- `src/statin-interactions.js:62-82`: `getStatinInteractionDoseRule()`; intersects applicable dose ceilings, resolves explicit avoid/stop pairs and emits the gemfibrozil caution.
- `src/statin-interactions.js:84-89`: `getApplicableInteractions()`; matches selected medicines only to all-statin or exact-statin rows.
- `index.html:901-903`: app adapter; `index.html:905-960`: quick-check rendering for current/proposed statin, selected medicines and limited-checker disclaimer.
- `index.html:2001-2046`: treatment strategy applies explicit avoid/stop state, dose limits and advisory warnings; the interaction review is not a medication-reconciliation attestation.

**Verification**
- `tests/statin-interactions.test.mjs`: independent expected-row list transcribed from ACE Table 3; exact 31-row comparison; all-statin applicability across all six supported statins; no cross-statin leakage; all 16 explicit dose ceilings (including fenofibrate–rosuvastatin 10 mg/day); lowest-ceiling intersection; conditional amlodipine advice; and all seven avoid/stop pairs.
- `tests/regression.test.mjs:213-221`: module load and selected matching semantics.
- `tests/regression.test.mjs:1541-1556`: limited-checker disclosure and source-entry count.
- `tests/regression.test.mjs:2567-2594`: selected dose caps, avoid/stop behaviour, advisory status and absence of an interaction-attestation gate.
- Browser smoke covers representative workflows only; it does not exhaustively exercise every statin–medicine combination in the rendered UI.

**Assessment and limitations**
- The 31-row source inventory and the 16 numeric dose ceilings are now covered by exact data-driven assertions rather than an entry count and a few spot checks.
- The seven explicit avoid/stop pairs are tested separately from dose-limited and monitor-only rows.
- ACE's conditional lovastatin–amlodipine advice is intentionally not encoded as a mandatory maximum dose.
- This is not a comprehensive interaction checker, does not perform medication reconciliation, and cannot establish absence of an interaction. Verify current local product information and a full interaction resource before prescribing, particularly for medicines not listed in ACE Table 3.

### CLN-FH-002 — Suspected, assessed and clinician-confirmed FH state transitions

**Primary sources**
- ACE ACG v1.1, Figure 1 / clinical approach to LDL-C >4.9 mmol/L (PDF page 3): exclude secondary causes, evaluate for FH, apply clinical diagnostic criteria and consider genetic testing/cascade screening. The current ACE web version states that LDL-C >4.9 mmol/L suggests possible FH and that history-taking may use DLCN or Simon Broome criteria.
- MOH Circular No. 53/2025, paragraphs 13–14: a pathogenic FH variant is interpreted together with suggestive clinical history, physical examination and/or abnormal non-genetic laboratory findings; DLCN may aid diagnosis. Clinical assessment and management remain the referring physician's responsibility regardless of genetic-test status or result. [Official MOH circular PDF](https://isomer-user-content.by.gov.sg/7/89bcba50-139c-4741-88c3-abd6ed3ae8a5/MOH%20Cir%2057_2025%20Annexes%20Key%20Amendments%20to%20the%20Moratorium%20on%20Genetic%20Testing%20and%20Insurance.pdf), accessed 8 December 2026.
- MOH Circular No. 53/2025, Annex F, FAQ 1–3: clinical suspicion threshold (>4.9 mmol/L in adults after secondary causes) differs from GAC referral threshold (≥5.5 mmol/L); patients below the GAC threshold should not be referred to GAC for subsidy but may be considered for specialist assessment outside the programme. Historical LDL-C ≥5.5 can be considered when clearly documented in an objective report. This is separately mapped in CLN-GAC-001.

**Clinical/software state contract**
- A DLCN category is an assessment aid and must not silently become a clinician diagnosis.
- `pending` means clinical assessment has not yet concluded; possible/probable/definite DLCN findings activate FH assessment and pause general-population SG-FRS until the clinician records an outcome.
- `diagnosed` means the clinician has recorded FH; the app activates the FH pathway and does not automatically reopen the diagnostic DLCN panel. The clinician can manually open it.
- `not-diagnosed` means the clinician has assessed FH and not diagnosed it. If the underlying assessment inputs change, that negative conclusion is invalidated back to `pending`; a prior diagnosed state is not automatically erased by changing screening inputs.
- Manual disclosure override is respected while automatic triggers change; it does not itself diagnose FH.

**Implementation**
- `src/fh-disclosure-state.js:4-9`: manual override takes precedence over automatic disclosure; automatic disclosure is suppressed when FH is independently confirmed.
- `src/fh-assessment-state.js:4-9`: only a previous `not-diagnosed` outcome is invalidated to `pending`.
- `src/exclusion-status-resolver.js:4-31`: distinguishes clinician-confirmed FH from an unresolved FH assessment and preserves the separate active-exclusion state.
- `src/ldl-fh-alert-resolver.js:6-39`: separates current untreated, current treated and historical untreated LDL findings, GAC candidate/verified states and clinician-confirmed FH.
- `index.html:839-884`: FH state, manual disclosure and negative-assessment invalidation helpers.
- `index.html:2945-2955`, `:3043-3085`, `:3128-3134`, `:3325-3326`: automatic trigger refresh, clinician outcome selection, manual override and source-input invalidation wiring.

**Verification**
- `tests/regression.test.mjs:2773-2794`: confirmed-FH bypass and manual disclosure override behaviour.
- `tests/regression.test.mjs:4401-4409`: negative assessment invalidation resolver preserves diagnosed and pending states.
- `tests/regression.test.mjs:4448-4465`: negative assessment DOM state is invalidated when assessment data changes and is wired to DLCN source inputs.
- `tests/regression.test.mjs:4528-4551`, `:4570-4588`: confirmed, pending and not-diagnosed exclusion-status behaviour.
- `tests/regression.test.mjs:4870-4927`: progressive-disclosure state model for possible, rejected and confirmed FH, ASCVD precedence, age-dependent target assessment and manual override.

**Assessment:** the state model preserves the distinction between suspicion, clinical assessment and clinician-recorded diagnosis. The app does not diagnose FH from LDL-C or DLCN alone. Clinical confirmation and the decision to order genetic testing remain clinician responsibilities.

## 3. Additional clinical requirements — residual workflow and verification gaps

The domains below were included in the targeted 13 December current-head review. The findings describe capabilities that are not implemented as structured workflows, source/product distinctions that require clinical adjudication, and test coverage that remains incomplete. Historical line mappings are not all freshly revalidated against the current beta code-bearing baseline. This is a scoped review, not proof that every clinical rule in the application has been independently validated or that every changed file has received line-by-line review.

| Requirement ID | Topic | Known implementation / tests | Outstanding audit work |
|---|---|---|---|
| CLN-STATIN-004 | Baseline statin safety assessment and contraindications | Partial: shared pre-statin reminder now includes hepatic contraindications and baseline CK >5× ULN investigation; selected interaction checker, renal prompts and reproductive-safety reminder remain | Explicit warning gap addressed in PR #194; no structured pre-treatment review, CK-symptom triage or hepatic state capture. See finding below. Independent clinical disposition remains open |
| CLN-THERAPY-001 | Non-statin escalation and treatment sequence | Ezetimibe, PCSK9 monoclonal antibodies and inclisiran guidance in `index.html`; regression coverage for sequencing and selected thresholds | ACE treatment sequence and threshold logic are broadly aligned. Local subsidy criteria, inclisiran outcome-evidence caveat, and HoFH-specific routing are not represented as distinct app states; see finding below. No drug selection or prescribing automation is provided |
| CLN-STATIN-005 | High-dose and agent-specific statin exceptions | `src/statin-intensity.js`, `src/current-statin-dose-options.js`, treatment dose routing and regression suite | Rosuvastatin 40 mg general specialist/renal-monitoring prompt is implemented for proposed/current regimens, including dialysis; simvastatin 80 mg duration and ACE Table 1 vs Supplement 1 pravastatin range remain product/source clarifications |


### CLN-THERAPY-001 — Non-statin escalation, treatment sequence and Singapore access

**Primary clinical source:** ACE ACG, *Lipid management: focus on cardiovascular risk*, current web version last updated 4 August 2026, Recommendation 4 and the non-statin medication section (accessed 11 December 2026). ACE recommends maximally tolerated statin therapy for ASCVD or FH, adding ezetimibe as needed. For selected ASCVD patients, consider a PCSK9 monoclonal antibody (alirocumab/evolocumab) or inclisiran when LDL-C remains ≥1.8 mmol/L despite adherence to maximally tolerated statin plus ezetimibe, especially after ACS, recurrent ASCVD, FH or polyvascular disease. For FH without ASCVD, consider these agents when LDL-C remains persistently ≥2.6 mmol/L. The ACG's evidence summary described the inclisiran cardiovascular-outcome trial as ongoing at the time of its last update. **Post-ACG evidence update:** on 23 November 2026, Novartis announced that ORION-4 met its primary cardiovascular-outcome endpoint in established ASCVD; full results are planned for H1 2027 and the topline announcement did not provide a hazard ratio, confidence interval or absolute risk reduction. This is a post-guideline manufacturer announcement, not yet a revised Singapore ACE/MOH recommendation. ACE describes ezetimibe 10 mg once daily as an oral option, generally lowering LDL-C by 15–20%; it notes relevant hepatic and fibrate-combination cautions.

**Singapore access source:** MOH/ACE Technology Guidance, *PCSK9 inhibitors for treating hypercholesterolaemia*, updated 2 January 2024, together with the National Drug Formulary active-ingredient entries for evolocumab, alirocumab and inclisiran (accessed 8 December 2026). MOH MAF funding is specifically for evolocumab under narrower criteria than the ACE clinical-consideration pathway. The criteria include a minimum 12-week maximally tolerated lipid-lowering treatment period; defined ASCVD/additional-risk or FH subgroups; and additional HeFH/HoFH confirmation requirements. For non-FH/mixed dyslipidaemia with ASCVD and HeFH, the subsidised evolocumab regimen is 140 mg every 2 weeks. The current NDF states that MAF assistance does not apply to alirocumab or inclisiran for hypercholesterolaemia. Registration, institution formulary availability, MAF subsidy and individual clinical suitability are separate questions.

**Implementation reviewed**
- `index.html:1764`: after a pathway-appropriate statin regimen, the app describes ezetimibe 10 mg once daily as an add-on if LDL-C remains above target.
- `index.html:1922-1926`: the app operationally defines an adequate treatment trial as a stable regimen for at least 4 weeks with reasonable adherence and a lipid profile after the change. The UI explicitly says this is an app convention, not an ACE-mandated interval.
- `index.html:1974-1980`: ezetimibe monotherapy is distinguished from no treatment; the app directs review of complete statin intolerance and does not automatically apply PCSK9 thresholds to ezetimibe monotherapy.
- `index.html:2138-2148`: after maximised oral treatment, the app displays specialist/shared-care consideration only for ASCVD at LDL-C ≥1.8 mmol/L or FH at ≥2.6 mmol/L. It does not present a PCSK9 drug as an automatic prescription.
- `index.html:2533-2561`: ASCVD and FH pathway text explains statin/ezetimibe sequence and specialist consideration.
- The app does not select between alirocumab, evolocumab and inclisiran, does not calculate MAF eligibility, and does not capture the MOH-specific 12-week, additional-risk or genetic/DLCN funding criteria.

**Verification reviewed**
- `tests/regression.test.mjs`: “v1.9 treatment workflow suggests statin optimisation and reserves PCSK9 review for ACE ASCVD/FH thresholds” checks escalation after statin plus ezetimibe, the ≥1.8/≥2.6 pathway behaviour, and exclusion of unconfirmed suspected FH from the FH-specific threshold.
- `tests/regression.test.mjs`: “v1.9 requires high-intensity statin optimisation before PCSK9 escalation in ASCVD” checks that the app does not jump to injectable escalation before high-intensity statin optimisation when appropriate.
- Existing tests verify selected routing and sequencing, not MAF eligibility, exact product registration, inclisiran outcome evidence, or HoFH-specific treatment/access decisions.

**Findings and disposition**
1. **ACE pathway:** the implemented ASCVD/FH thresholds and oral-treatment sequence are broadly consistent with ACE Recommendation 4. The code uses inclusive thresholds (≥1.8 and ≥2.6 mmol/L), matching the detailed ACE ACG text.
2. **Trial duration versus subsidy:** the app's ≥4-week adequate-trial convention is not the MOH MAF ≥12-week funding criterion. The current app does not claim that 4 weeks confers subsidy eligibility, but its escalation message does not explain this distinction. Clinicians must not infer MAF eligibility from the app's adequate-trial state.
3. **Product/evidence distinction:** the app groups PCSK9 monoclonal antibodies and inclisiran in one specialist-consideration prompt. The ACG last updated 4 August 2026, before the 23 November 2026 ORION-4 topline announcement. ORION-4 met its primary endpoint, but full results and quantitative effect estimates are pending publication in H1 2027. The app does not surface this post-ACG evidence update; the prompt remains a specialist-consideration flag, not a claim of equivalent evidence or a quantified benefit. Product selection, interpretation of the full results and access require specialist review. No threshold change is justified from the topline announcement alone.
4. **HoFH limitation:** the app has a general clinician-confirmed FH state and a non-ASCVD FH threshold of ≥2.6 mmol/L; it does not identify HoFH or separately represent the MOH evolocumab HoFH criterion (>1.8 mmol/L after at least 12 weeks of maximally tolerated statin-lowering therapy, with genetic confirmation). This rare specialist-managed subgroup is therefore not reliably represented by the generic FH escalation state.
5. **Statin intolerance:** the app appropriately treats ezetimibe monotherapy as a distinct state and routes persistent ASCVD/FH concerns to specialist review rather than treating the standard statin-plus-ezetimibe threshold as automatically met. The specialist pathway for complete statin intolerance and injectable therapy still needs independent clinician adjudication; no automated threshold is added.

**Assessment:** partial alignment; no confirmed defect in the existing standard ASCVD/HeFH escalation sequence was established in this focused review. The missing access/evidence/subtype distinctions are documentation and clinical-review gaps, not grounds to invent a new threshold or prescribing rule. Do not change code until a lipid specialist/pharmacist confirms whether a user-facing MAF/HoFH/evidence note is required and supplies the exact approved wording. This audit is not a determination of subsidy eligibility or product-label compliance.
 
### CLN-STATIN-005 — High-dose and agent-specific statin exceptions

**Primary clinical source:** ACE ACG, *Lipid management: focus on cardiovascular risk*, current web version last updated 4 August 2026, Table 1 and Supplement 1 (accessed 8 December 2026). Table 1 classifies atorvastatin 40–80 mg and rosuvastatin 20–40 mg as high-intensity; lovastatin 40–80 mg, pitavastatin 1–4 mg, pravastatin 40–80 mg and simvastatin 20–40 mg as moderate-intensity. Simvastatin 80 mg is not recommended because of myopathy risk and is restricted to people already taking it long-term without myopathy. Supplement 1 adds agent-specific renal guidance: rosuvastatin 40 mg requires regular renal-function monitoring and specialist supervision; in Asian patients the usual starting dose is 5 mg and routine maintenance is up to 20 mg, with higher doses requiring caution; rosuvastatin is contraindicated at CrCl <30 mL/min and doses above 20 mg should not be used at CrCl <60 mL/min. Lovastatin 20–80 mg is listed, with caution for doses >20 mg/day at CrCl <30 mL/min. Supplement 1 lists pravastatin 10–40 mg, including an initial 10 mg dose in moderate-to-severe renal impairment.

**Singapore product information reviewed:**
- NDF, *Kardak 40 Film-Coated Tablets 40 mg* (simvastatin), updated 9 October 2026: 80 mg/day is restricted to patients taking it chronically (example given: 12 months or more) without muscle toxicity; patients not reaching goal on 40 mg should not be titrated to 80 mg. The insert also gives product-specific renal and interaction cautions.
- NDF, *Lovastin Tablet 20 mg*, updated 20 November 2026: maximum 80 mg/day; at CrCl <30 mL/min, increases above 20 mg/day should be carefully considered and used cautiously.
- NDF, *Rosuccord 10 mg* and *Rosuvastatin Sandoz 10 mg*: 40 mg is reserved for severe hypercholesterolaemia/high CV risk when 20 mg is inadequate and should be initiated under close specialist supervision. These are product examples; verify the exact selected registered product insert.
- ACE Table 1 and Supplement 1 have a pravastatin range discrepancy: Table 1 labels 40–80 mg moderate-intensity, while Supplement 1 Table 2 lists 10–40 mg and its renal starting-dose note. The app does not routinely propose pravastatin 80 mg and flags a recorded 80 mg as outside its routine dose ceiling; this conservative display is retained pending source-owner clarification.

**Implementation reviewed**
- `src/statin-intensity.js`: atorvastatin ≥40 mg and rosuvastatin ≥20 mg are high-intensity; lovastatin ≥40 mg, pravastatin ≥40 mg, pitavastatin ≥1 mg and simvastatin ≥20 mg are moderate-intensity. Simvastatin 80 mg is therefore not misclassified as high-intensity.
- `src/current-statin-dose-options.js`: current-regimen selector marks simvastatin 80 mg “long-term use only; not recommended for initiation” and pravastatin 80 mg as outside the ACE Supplement 1 listed range; lovastatin 20/40/80 mg and rosuvastatin 5/10/20/40 mg are recordable.
- `index.html:975-981`: proposed high-intensity options are atorvastatin 40/80 mg and rosuvastatin 20/40 mg; lovastatin 40/80 mg remains moderate-intensity.
- `index.html:1214-1225`, `1248-1260`, `1298-1302`, `1360-1374`: rosuvastatin renal/Asian prompts, lovastatin CrCl <30 caution and simvastatin/eGFR/ezetimibe caution are implemented.
- `index.html:2051-2074`: existing simvastatin 80 mg is handled as a restricted established-regimen exception; the tool says verify duration, myopathy history and interacting medicines, and explicitly says not to initiate or titrate to 80 mg.
- `index.html:1248-1254`, `2013-2017`: lovastatin >20 mg/day at CrCl <30 is treated as a caution, not an absolute contraindication or automatic hard cap.
- PR #194 now displays ACE Supplement 1's general specialist-supervision and regular renal-function-monitoring reminder for proposed and current 40 mg/day regimens regardless of ethnicity. The dialysis branch retains this caution while explicitly excluding non-dialysis CrCl bands.

**Verification reviewed**
- `tests/regression.test.mjs`: intensity-tier boundary tests and treated-regimen switch tests verify dose-tier preservation.
- Named tests cover the simvastatin 80 mg restricted exception, lovastatin CrCl <30 caution, lovastatin 80 mg availability, pravastatin 80 mg warning, rosuvastatin renal boundaries and Asian-patient >20 mg caution.
- Interaction checks are compared against ACE Supplement 1 Table 3; prior traceability records coverage of all listed interaction rows.
- PR #194 adds regression cases for proposed/current 40 mg regimens in Asian and non-Asian patients, CrCl unassessed, CrCl ≥60, and dialysis. Full CI passed 360/360 Node.js tests plus Chromium, responsive and WCAG jobs on code head e74b1c3a9fdc8a70e1db6e80c94f55f2a5d4a0c2.
- The simvastatin 80 mg UI asks the clinician to verify duration but does not capture a specific duration. ACE says “long-term”; the reviewed Kardak PI gives 12 months or more as an example. The app should not impose a universal 12-month rule across all products without verifying the exact selected insert.

**Findings and disposition**
1. **Intensity classification:** no discrepancy found for the reviewed ACE Table 1 intensity bands. Lovastatin 80 mg is moderate-intensity, not high-intensity; simvastatin 80 mg remains outside the routine intensity table.
2. **Rosuvastatin 40 mg:** the prior warning gap is corrected in PR #194 for proposed and current regimens, regardless of ethnicity, including dialysis. The reminder does not authorise a dose or replace patient-specific renal assessment.
3. **Simvastatin 80 mg:** the app correctly prevents routine initiation/titration and requests verification of duration, myopathy history and interactions. The selected NDF product insert specifies chronic use (e.g. 12 months or more); exact duration should be checked against the actual registered product rather than assuming a universal label across all simvastatin products.
4. **Lovastatin 80 mg:** ACE lists 40–80 mg as moderate-intensity. The app's evening-meal dosing and CrCl <30 caution above 20 mg/day are consistent with the reviewed ACE and NDF source. No hard renal cap is inferred.
5. **Pravastatin 80 mg:** ACE Table 1 and Supplement 1 differ. The app's routine proposal ceiling of 40 mg and explicit warning on a recorded 80 mg avoid silently presenting it as a routine Singapore-supported dose. Clarification is needed before changing this behaviour.

**Assessment:** the rosuvastatin 40 mg warning gap is corrected in PR #194. Two source/product-specific clarification items remain (simvastatin 80 mg duration and pravastatin range). The review does not constitute product-label review for every brand, nor independent clinical/pharmacist sign-off.
 

### CLN-DM-001 — Diabetes-specific risk modifiers and CKD definition

**Primary Singapore sources (accessed 8 December 2026):**
- ACE ACG, *Lipid management: focus on cardiovascular risk*, current web version last updated 4 August 2026, Recommendation 5 and Figure 1. ACE defines the DM-specific risk modifiers as CKD, multiple microvascular complications, DM duration ≥10 years, or glycaemic level persistently above target despite optimal treatment. For DM without these modifiers, use at least a moderate-intensity statin and aim for LDL-C <2.6 mmol/L; consider lower based on clinical need/tolerability. With DM-specific modifiers, consider maximally tolerated statin ± ezetimibe and LDL-C <1.8 mmol/L. For non-dialysis CKD, ACE recommends moderate-intensity statin ± ezetimibe and cautious titration; benefit of initiating statins has not been demonstrated in dialysis-dependent patients. [ACE Lipid ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/).
- ACE ACG, *Chronic kidney disease — early detection*, last updated 7 July 2026. CKD is diagnosed when any of the following persists for at least 3 months: GFR <60 mL/min/1.73m², UACR ≥3 mg/mmol (≥30 mg/g), or another marker of kidney damage. The ACG advises repeating eGFR and UACR after 3 months to confirm CKD, with earlier repeat where clinically indicated; it also identifies kidney transplant as a marker qualifying as CKD irrespective of GFR/UACR. [ACE CKD early-detection ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/chronic-kidney-disease-early-detection/).
- ACE ACG, *Chronic kidney disease — delaying progression and reducing cardiovascular complications*, last updated 7 July 2026. For most CKD patients with hyperlipidaemia, LDL-C <2.6 mmol/L can guide management; <1.8 mmol/L can be considered with ASCVD, comorbid DM or additional risk factors if tolerated. [ACE CKD management ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/chronic-kidney-disease-delaying-progression/).

**Implementation inspected**
- `index.html:172-180`: clinician-selected DM and CKD states; CKD wording includes eGFR <60 mL/min/1.73m² and/or ACR ≥3 mg/mmol sustained for ≥3 months, with other persistent kidney-damage markers acknowledged. The helper explicitly warns against diagnosing CKD from one isolated result. DM modifier prompt enumerates all four ACE modifiers. Dialysis is a separate checkbox.
- `index.html:1515-1525`: DM and CKD both make the general-population SG-FRS inapplicable.
- `index.html:2562-2572`: DM without additional modifiers resolves to LDL-C target 2.6 mmol/L and at least moderate-intensity statin; DM with the additional-risk checkbox or CKD resolves to target 1.8 mmol/L and maximally tolerated statin ± ezetimibe wording.
- `index.html:2573-2584`: CKD-only, non-dialysis pathway uses LDL-C target 2.6 mmol/L and moderate-intensity statin ± ezetimibe with cautious titration.
- `index.html:2707-2725`: selecting DM-specific modifiers without DM produces an input-consistency warning. Dialysis-dependent CKD removes the routine CKD-only LDL-C target and uses individualised lipid-therapy wording. When ASCVD, FH or DM has higher pathway priority, that pathway is retained but the dialysis-specific warning states not to interpret it as an automatic initiation/intensification instruction.
- `src/exclusion-status-resolver.js`, `src/dialysis-ckd-state.js`, and `src/sg-frs-applicability-resolver.js`: dialysis is treated as CKD for routing; selecting dialysis auto-selects CKD while preserving independently selected CKD state; dialysis transitions invalidate previously entered CrCl so non-dialysis Cockcroft–Gault dose bands are not carried forward.

**Verification reviewed**
- `tests/regression.test.mjs:1287-1323`: verifies pathway precedence ASCVD > FH > DM > CKD and statically asserts the DM target/intensity branches and CKD-only target/intensity.
- `tests/regression.test.mjs:1325-1333`, `4540-4563`: verifies dialysis is treated as CKD for routing/exclusion status and tests CKD state transitions.
- `tests/regression.test.mjs:4626-4667`: verifies dialysis transitions clear stale proposed therapy for ASCVD, FH and DM, for treated and untreated states.
- The review did not identify a dedicated behavioral test matrix exercising DM modifier false/true, each modifier individually, CKD diagnostic boundaries (<60 vs 60; ACR <3 vs ≥3; persistence), DM+CKD, and the resulting LDL target/intensity outputs. Existing DM pathway assertions are largely source-structure assertions rather than end-to-end behavioural vectors.

**Findings and disposition**
1. **DM modifiers:** all four ACE modifiers are represented in the UI. CKD is automatically treated as a DM-specific modifier when both conditions are selected. The remaining checkbox is an aggregate clinician attestation; it does not capture which of the other modifiers is present or verify DM duration, microvascular complications or glycaemic history from patient data. This is a workflow/traceability limitation, not a confirmed incorrect threshold.
2. **CKD definition:** the app's eGFR, ACR and ≥3-month wording aligns with the ACE diagnostic criteria. It appropriately notes other persistent markers and warns against using one isolated result. The app does not calculate or independently diagnose CKD from laboratory values; the clinician must establish the diagnosis and persistence. A kidney-transplant history is not a dedicated selector in this screen, so that ACE diagnostic route relies on the clinician selecting CKD.
3. **Targets and intensity:** the reviewed DM branches match the ACE Figure 1 distinction (<2.6 mmol/L / at least moderate without additional DM modifiers; consider <1.8 mmol/L / maximally tolerated therapy with modifiers). CKD-only non-dialysis routing uses <2.6 mmol/L and moderate intensity. The DM+CKD branch uses the higher-priority DM pathway and recognises CKD as an additional DM modifier. The updated CKD ACG also permits considering <1.8 mmol/L in CKD with comorbid DM, if tolerated.
4. **Dialysis:** dialysis is distinct from non-dialysis CKD; the CKD-only dialysis route has no routine initiation target and individualises therapy. Higher-priority ASCVD/FH/DM pathway information is retained with an explicit dialysis caution. The app does not automatically start or stop statins solely because dialysis is selected.

**Assessment:** no confirmed clinical-rule mismatch was established in the reviewed DM/CKD routing, thresholds or target/intensity text. The aggregate DM modifier checkbox, absence of a kidney-transplant-specific selector, and lack of a full behavioral boundary test matrix remain workflow/verification gaps. No code, clinical threshold, target or recommendation was changed. Independent diabetes, renal and lipid clinician review remains outstanding; this audit is not clinical validation or sign-off.


### CLN-STATIN-003 — Statin-associated muscle symptoms, CK interpretation and intolerance

**Primary Singapore sources (accessed 8 December 2026):**
- ACE ACG, *Lipid management: focus on cardiovascular risk*, current web version last updated 4 August 2026, Recommendation 9 and Figure 6 (ACE guidance version 1.1, amended June 2025). ACE advises assessing new muscle symptoms (ache, tenderness or weakness), their pattern/temporality and functional impact, measuring CK, and establishing the clinical need for statin therapy. Figure 6 distinguishes CK ≤3× ULN, >3 to ≤10× ULN, and >10× ULN. At ≤3× ULN, tolerable symptoms can continue with reassurance/education; intolerable symptoms prompt assessment for other causes and temporary withdrawal (e.g. 2–4 weeks), followed by reassessment and possible lower-dose/different statin/alternate-day atorvastatin or rosuvastatin if symptoms resolve. At >3 to ≤10× ULN, rule out other causes, temporarily stop (e.g. 6 weeks), monitor symptoms and repeat CK; if symptoms resolve and CK normalises, consider a lower dose, different statin or alternate-day atorvastatin/rosuvastatin, and non-statin therapy; if not improving, consider autoimmune myositis or non-statin causes and seek specialist advice. At >10× ULN, rule out other causes, stop statin and check eGFR; refer immediately if rhabdomyolysis is suspected. ACE notes that cut-offs vary internationally and uses 3× ULN as its conservative boundary; age- and sex-specific laboratory reference ranges should be used where available. [ACE ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/); [ACE ACG PDF v1.1](https://isomer-user-content.by.gov.sg/68/b568a2f3-25a5-4658-84a3-fef705567c18/Lipid%20management-%20focus%20on%20cardiovascular%20risk%20ACG%20%28Dec%202023%29%20v1.1.pdf).
- ACE definition of statin intolerance: significant symptoms or abnormal laboratory markers in response to at least two different statins, resolving on withdrawal and recurring on rechallenge; exclude drug interactions and secondary causes. Complete intolerance is uncommon. A minority unable to tolerate even the lowest statin dose, including non-daily atorvastatin/rosuvastatin, may use ezetimibe monotherapy after systematic assessment.
- ACE Supplement 1 Table 2: baseline CK >5× ULN should prompt investigation of the cause before considering statin initiation.
- Healthier SG, *Lipid Disorders — Care Protocol*, current web page accessed 8 December 2026: recommends CK before statin initiation and as indicated (e.g. muscle symptoms), and describes stopping medication if CK exceeds 3× ULN or approximately 800 IU/L, whichever is lower. [Healthier SG Care Protocol](https://www.primarycarepages.sg/healthier-sg/care-protocols/chronic/lipid-disorders).

**Implementation inspected**
- `index.html:454`: a single clinician-attested checkbox records “High-intensity statin not tolerated / contraindicated (clinically assessed)”. It is not a muscle-symptom assessment and does not capture CK, symptom severity, functional impact, timing, withdrawal/rechallenge response or which statin(s) were tried.
- `index.html:1942-1946`, `2092-2109`: this checkbox modifies high-intensity optimisation by preserving the current dose and avoiding a high-intensity switch/escalation suggestion when the pathway requires maximally tolerated therapy. It does not itself establish complete statin intolerance.
- `index.html:1974-1980`: the “no statin” branch distinguishes ezetimibe monotherapy from no lipid-lowering therapy and reminds clinicians that ACE defines intolerance using at least two different statins after excluding interactions and secondary causes; it also mentions lower-dose/different-statin/non-daily atorvastatin or rosuvastatin strategies.
- `index.html:2736`: general follow-up text reminds clinicians to assess myopathy risks and interactions, but there is no structured symptom/CK pathway.
- No dedicated Figure 6 CK result input, ULN multiplier, CK trend/repeat field, symptom tolerance state, temporary-withdrawal state, eGFR escalation prompt tied to CK >10× ULN, rhabdomyolysis referral branch, or structured rechallenge record was identified.

**Verification reviewed**
- `tests/regression.test.mjs:2435-2465`: tests preserve moderate-intensity optimisation when high-intensity statin is not tolerated and avoid recommending high-intensity switching in a documented intolerance state.
- `tests/regression.test.mjs:3296-3306`: source-structure assertions verify the ezetimibe monotherapy branch mentions the two-statin definition and non-daily atorvastatin/rosuvastatin.
- Other tests cover selected drug-interaction/myopathy warnings, including statin-fenofibrate monitoring. These do not test the Figure 6 CK categories or symptom-state transitions.
- No behavioral boundary tests were identified for CK at 3×, just above 3×, 10×, and above 10× ULN; no tests for repeat CK, withdrawal/rechallenge outcomes, persistent symptoms, suspected autoimmune myositis, eGFR check or urgent rhabdomyolysis referral.

**Findings and disposition**
1. **Confirmed workflow gap:** the app does not implement ACE Figure 6 as a structured decision pathway. Existing high-intensity intolerance and complete-intolerance reminders are useful partial safeguards, but do not replace symptom/CK-based triage.
2. **Intolerance classification limitation:** the app reminds clinicians of the two-statin definition in the ezetimibe monotherapy branch, but does not capture the individual statin trials, withdrawal/rechallenge response, or whether interactions and secondary causes were excluded. The high-intensity intolerance checkbox must not be interpreted as complete statin intolerance.
3. **Source reconciliation required:** ACE Figure 6 uses >3 to ≤10× ULN and >10× ULN categories, while the Healthier SG protocol describes stopping medication at CK >3× ULN or approximately 800 IU/L, whichever is lower. ACE Supplement 1 also gives a baseline CK >5× ULN investigation note. These statements address related but not identical clinical contexts; an independent Singapore lipid specialist/pharmacist should reconcile their intended application before any software threshold or stop/restart rule is encoded.
4. **Rhabdomyolysis:** ACE directs statin discontinuation for serious suspected adverse effects and immediate referral if rhabdomyolysis is suspected in the >10× ULN branch. The app currently has no explicit symptom/CK-triggered referral pathway.
5. **No confirmed automated treatment error:** the audit did not identify a CK-based rule currently producing a wrong action, because the app does not collect CK or symptom states. This is a missing workflow and verification domain, not evidence of an observed harmful recommendation.

**Assessment:** confirmed clinical workflow and verification gap. No code, threshold, treatment recommendation or test was changed. Before implementation, obtain independent lipid-specialist/pharmacist adjudication of ACE Figure 6 versus Healthier SG CK monitoring language, including baseline CK, exact ULN handling, repeat testing, withdrawal duration, rechallenge and referral wording. Any future implementation should distinguish symptom tolerance, CK category, cause assessment, treatment interruption and follow-up outcomes; it should not label a patient as completely statin intolerant solely from the high-intensity intolerance checkbox. This review is not clinical validation or sign-off.

## 4. Change-impact and completion rules

For each remaining row, record the exact source title, issuing body, version/date, access date, section/table/figure, exact threshold and qualifier, implementation function/branch, named test and boundary vectors, discrepancy disposition, and independent reviewer disposition where applicable.

When a source or clinical rule changes, identify all affected requirements, code, tests, hazards, UI wording and release records. If no impact is found, record the rationale. Refresh source line numbers whenever implementation files change.

## 5. Overall conclusion

The current audit contains source-to-code-to-test mappings for SG-FRS scoring and endpoint limitations, pathway precedence, statin intensity, FH/DLCN and GAC handling, ASCVD and primary-prevention LDL targets, TG/fenofibrate rules, selected renal/dialysis pathways, and all ACE Supplement 1 Table 3 statin-interaction rows. CLN-STATIN-004 has been source-audited at a high level and a workflow gap documented, but its clinical implementation remains open. Other additional domains in Section 3 remain unaudited. No independent clinician or pharmacist sign-off, formal clinical validation, regulatory conformity or clinical deployment approval is claimed.


### Audit remediation — CLN-TG-001 dialysis fibrate-choice visibility

**Requirement:** A dialysis-dependent patient in the high-TG pathway must be routed to the dialysis-specific specialist-assessment message. The routine fenofibrate initiation checkbox must not be displayed or remain selected, regardless of whether secondary-cause review is complete.

**Implementation:** `src/triglyceride-decision-router.js` now sets `showFibrateChoice: false` and `clearFibrateSelection: true` whenever `dialysisDependent` is true. The existing `index.html` renderer already clears the checkbox and hides the choice when `clearFibrateSelection` is true; no presentation-code change was required.

**Regression evidence:** `tests/regression.test.mjs` tests dialysis with secondary-cause review both incomplete and complete, and confirms `stage === "dialysis"`, `showFibrateChoice === false`, and `clearFibrateSelection === true`. The service-worker cache was advanced to v74 to invalidate the previously cached router module.

**Clinical limitation:** This correction prevents a contradictory routine initiation control. It does not establish that fenofibrate is categorically contraindicated in every dialysis patient; the existing specialist-assessment wording and product-specific review requirement remain in force.


### CLN-STATIN-004 — Baseline statin safety assessment and contraindications

**Primary Singapore source:** ACE, *Lipid management: focus on cardiovascular risk*, updated 4 August 2026, Recommendation 9 ("Before starting a statin") and the pre-treatment notepad in the statin section. ACE advises clinicians to identify predisposition to myopathy (including older age, thyroid disorders, excessive alcohol use, family history of statin-related myopathy, and renal or hepatic impairment); investigate muscle-related issues or unexplained elevated liver transaminases at baseline; and review concomitant medicines for interactions and dose adjustments. ACE also flags pregnancy, preconception planning, breastfeeding, hepatic impairment and renal function before treatment. It states statins are contraindicated in decompensated cirrhosis and acute liver failure. [ACE ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/), accessed 8 December 2026.

**Additional Singapore care-protocol source:** Healthier SG, *Lipid Disorders — Care Protocol*, "Recommended Care Components", specifies serum transaminases (ALT/AST) and serum creatine kinase (CK) before starting statins and as clinically indicated. It also describes follow-up/stop criteria for laboratory abnormalities. [Healthier SG Care Protocol](https://www.primarycarepages.sg/healthier-sg/care-protocols/chronic-care-protocols/lipid-disorders), accessed 8 December 2026. The protocol's CK monitoring wording and thresholds must be reconciled with the current ACE adverse-effect pathway and current local practice before being encoded as software rules; they should not be silently conflated.

**Current implementation inspected:** the shared treatment recommendation now includes an explicit pre-statin reminder for baseline liver transaminases, renal function, pregnancy/preconception/breastfeeding status, myopathy risks and interacting medicines. It explicitly names decompensated cirrhosis and acute liver failure as statin contraindications and baseline CK >5× ULN as requiring investigation before initiation. The medication-safety panel remains a selected ACE Table 3 checker, not a comprehensive medication review.

**Gap identified:** No structured baseline statin safety checklist or state is captured for pre-existing muscle symptoms, unexplained raised transaminases, myopathy predisposition factors, hepatic impairment/decompensated cirrhosis or acute liver failure. The explicit ACE hepatic contraindication warning and baseline CK >5× ULN investigation reminder are now present, but they do not confirm that checks have been performed or block treatment selection. The app does not capture baseline CK; Healthier SG's protocol calls for baseline CK, while ACE Recommendation 9 specifically emphasises baseline muscle symptoms and unexplained transaminases. The distinction is retained pending clinical adjudication.

**Verification:** PR #194 adds regression assertions for the shared pre-statin hepatic contraindication and baseline CK wording. These are wording/contract tests, not validation of structured safety states; no structured baseline assessment exists. The tests do not establish complete baseline statin safety coverage.

**Disposition:** The explicit hepatic contraindication and baseline CK reminder gap is partially addressed in PR #194. Structured pre-treatment assessment, a not-assessed/reviewed state, and clinical action pathways remain open. Do not add a hard prescribing gate or new laboratory thresholds without independent clinician/pharmacist review.


### CLN-OTHER-001 — Secondary causes of dyslipidaemia and their effect on clinical pathways

**Primary Singapore sources**
- ACE ACG, *Lipid management: focus on cardiovascular risk*, current web version last updated 4 August 2026, Recommendation 8 and the clinical approach to LDL-C >4.9 mmol/L. For elevated TG, ACE specifies assessment and management of lifestyle-related and secondary causes; its examples are a diet high in saturated fat, simple sugars and calories, overweight/obesity, poor glycaemic control, alcohol intake, TG-raising medicines (e.g. thiazides and beta-blockers), and hypothyroidism. ACE also says LDL-C >4.9 mmol/L suggests possible FH and identifies hypothyroidism, nephrotic syndrome and primary biliary cholangitis as secondary causes to assess. [ACE current ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/), accessed 8 December 2026.
- Healthier SG, *Lipid Disorders — Care Protocol*, page last updated 14 August 2026, also emphasises lifestyle management, alcohol reduction, weight reduction, diet, and assessment of secondary dyslipidaemia in selected patients. [Healthier SG Care Protocol](https://www.primarycarepages.sg/healthier-sg/care-protocols/chronic-care-protocols/lipid-disorders), accessed 8 December 2026.
- MOH, *Lipids Clinical Practice Guidelines*, 2/2016, section 4 / Table 2 (PDF page 23), states that secondary dyslipidaemia should be excluded in patients presenting with dyslipidaemia. Its examples include diabetes, CKD, nephrotic syndrome, hypothyroidism, alcohol, cholestasis, pregnancy and medicines including diuretics, beta-blockers, oral contraceptives, corticosteroids, retinoids, anabolic steroids and progestins. This is an older national CPG and is recorded as contextual evidence, not silently treated as a new 2026 ACE rule. [MOH Lipids CPG 2/2016](https://www.moh.gov.sg/docs/librariesprovider4/guidelines/moh-lipids-cpg---booklet.pdf), accessed 8 December 2026.

**Implementation inspected**
- `index.html:233-284`: the FH assessment explains that LDL-C >4.9 mmol/L should prompt secondary-cause exclusion and clinical FH evaluation. The checklist names hypothyroidism (TSH), nephrotic-range proteinuria/nephrotic syndrome (urine protein/ACR, albumin), cholestatic liver disease/PBC (ALP, bilirubin), medication-associated dyslipidaemia, diet, and other hepatic/systemic causes. It explicitly says that checked items mean reviewed/considered, not that a cause is present or excluded.
- `index.html:1410-1456`: current treated or untreated severe LDL-C triggers an FH/secondary-cause alert unless FH is already clinically confirmed; an assessed negative FH state retains secondary-cause review. The alert does not diagnose FH.
- `index.html:2585-2604`: the severe-LDL pathway reiterates thyroid, nephrotic/proteinuria, cholestatic/PBC, medication, dietary and other systemic causes. It still presents risk-based statin consideration; the app does not claim that the secondary-cause checklist establishes a diagnosis or that all lipid treatment must be withheld pending a checklist.
- `index.html:558-586`: the TG pathway has a separate review attestation and optional factor checklist. The six documented factors correspond to ACE Recommendation 8: diet (saturated fat/simple sugars/excess calories), overweight/obesity, poor glycaemic control, alcohol, TG-raising medicines (thiazides/beta-blockers), and hypothyroidism.
- `src/triglyceride-decision-router.js:6-32`: for high TG (>4.5 to <10 mmol/L), the fibrate decision stage is not exposed until the clinician marks secondary causes/lifestyle as assessed and addressed. The optional checklist records which factors were assessed; it is not itself a diagnostic test. Severe TG (≥10 mmol/L) routes directly to specialist-assessment wording rather than waiting at the routine fibrate-choice gate.
- `index.html:2801-2820`: selected LDL and TG secondary-cause items are included in the copied clinical summary. The TG attestation checkbox itself is separate from the optional factor list.

**Risk-assessment and treatment interpretation**
- The SG-FRS calculation remains based on its defined demographic, lipid, smoking and systolic-BP inputs; no separate secondary-cause adjustment is encoded. The app does not infer hypothyroidism, nephrotic syndrome, cholestasis or a medication cause from the lipid result.
- The LDL-C >4.9 pathway uses the secondary-cause review as part of FH evaluation while retaining the separate ACE risk-based treatment consideration for severe hypercholesterolaemia. This audit did not identify evidence that the app treats a secondary cause as an automatic SG-FRS high-risk exclusion or as an automatic statin contraindication.
- The TG pathway's secondary-cause gate applies to routine fibrate consideration in the high-TG category. The severe-TG pathway remains a prompt for specialist assessment; it does not authorise routine fibrate initiation.

**Verification reviewed**
- `tests/regression.test.mjs:520-545`: tests the >4.9 mmol/L FH/secondary-cause trigger and the separate GAC threshold.
- `tests/regression.test.mjs:359-410` and `615-635`: exercise TG routing and numerical thresholds.
- `tests/regression.test.mjs:3110-3134`: asserts that all six ACE Recommendation 8 factors are present in the TG checklist, selected values are retained in the clinical summary, and the checklist resets.
- No dedicated behavioral test was identified for the LDL secondary-cause checklist contents, its selected-item summary, or its reset behavior. The TG tests establish presence/reset of documentation fields, but do not prove that clinicians actually investigate or correct each cause.

**Findings and disposition**
1. **Broad alignment in the audited focused pathways:** the severe-LDL checklist covers the three secondary causes explicitly named by ACE (hypothyroidism, nephrotic syndrome and PBC/cholestasis), plus medication, diet and other hepatic/systemic causes. The TG checklist contains all six factors enumerated by ACE Recommendation 8.
2. **Workflow limitation:** the LDL checklist is a review aid, not a required attestation or a verified exclusion; the TG factor checklist is optional documentation and is distinct from the required secondary-review attestation. Neither captures laboratory values, causal diagnosis, treatment of the cause or resolution. This is intentional clinician-led support, but the copied summary may not fully evidence the TG attestation if no individual factors are ticked.
3. **Coverage limitation:** the app does not provide one universal secondary-dyslipidaemia checklist for every lipid presentation. The older MOH 2016 CPG described excluding secondary causes in any patient presenting with dyslipidaemia and lists a wider set of examples, including pregnancy and additional medication classes. The current ACE ACG is more focused in its explicit LDL/FH and TG sections. Whether to broaden the checklist across all lipid presentations requires current local clinician review; the 2016 list should not be mechanically imported as a 2026 hard gate.
4. **No confirmed treatment or risk-score defect:** no incorrect secondary-cause adjustment to SG-FRS, automatic diagnosis, or treatment rule attributable to a secondary cause was demonstrated in the reviewed code. Do not alter risk-score inputs, statin thresholds or fibrate thresholds on the basis of this audit.
5. **Verification gap:** add focused tests for the LDL checklist's content, summary capture and reset, and for the TG attestation's representation in the copied summary. Broader clinical validation should include representative secondary causes and mixed dyslipidaemia scenarios.

**Assessment:** no confirmed clinical-rule mismatch. The existing LDL/FH and TG prompts broadly represent the current ACE secondary-cause content, with a workflow/documentation and test-coverage limitation for general dyslipidaemia and LDL checklist behavior. No application code, clinical threshold, treatment recommendation or test was changed. Independent lipid-specialist/primary-care clinician review remains outstanding; this audit is not clinical validation or sign-off.


### CLN-PREG-001 — Lipid-lowering therapy in pregnancy, preconception and breastfeeding

**Primary Singapore guidance**
- ACE ACG, *Lipid management: focus on cardiovascular risk*, current web version last updated 4 August 2026. The pregnancy notepad says that lipid-lowering choices are limited by safety concerns, that benefits and risks should be individualised, and that statins should generally be avoided in most pregnant patients. The pre-statin checklist specifically says to check pregnancy, preconception planning and breastfeeding status where applicable. ACE does not present pregnancy as an automatic universal contraindication in its current summary wording. [ACE ACG, pregnancy notepad and pre-statin checklist](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/), accessed 8 December 2026.
- MOH, *Lipids Clinical Practice Guidelines* 2/2016, section 8.2 (full CPG pp. 55–56), is older and more categorical: it says statins are contraindicated in women who are pregnant, likely to be pregnant or breastfeeding; during pregnancy, treatment is indicated only for severe hypertriglyceridaemia (example TG >10 mmol/L), with omega-3 fish oils after dietary therapy. This is recorded as historical national guidance and not silently substituted for the current ACE individualised wording. [MOH Lipids CPG 2/2016](https://www.moh.gov.sg/docs/librariesprovider4/guidelines/moh-lipids-cpg---booklet.pdf), accessed 8 December 2026.
- FDA 2021 safety communication is supplementary non-Singapore context: most pregnant patients should discontinue statins; a small group at very high cardiovascular risk may need an individualised decision; patients who require statins should not breastfeed. It also notes that statins can be prescribed to people who may become pregnant but are not pregnant. This does not establish Singapore regulatory/product-label policy. [FDA Drug Safety Communication, 20 July 2021](https://www.fda.gov/drugs/drug-safety-and-availability/fda-requests-removal-strongest-warning-against-using-cholesterol-lowering-statins-during-pregnancy), accessed 8 December 2026.

**Implementation inspected**
- `index.html:2736`: the general follow-up/safety note tells clinicians to check pregnancy, preconception and breastfeeding status before treatment; it says to avoid statins during pregnancy, breastfeeding and when planning to conceive, and to stop and seek clinician review if pregnancy is planned or occurs. It adds that exceptional very-high-risk situations require specialist-led individualisation.
- No pregnancy, preconception or breastfeeding input/state was identified in the application. The app does not record whether the patient is pregnant, trying to conceive, breastfeeding or of childbearing potential, and it does not condition its statin, ezetimibe or specialist injectable pathways on those states.
- `index.html:1701`: the TG/fenofibrate pathway includes a product-specific contraindication warning for Trolate 100 mg that names pregnancy and lactation. It explicitly cautions that the list and dosing must not be assumed to apply unchanged to other fenofibrate formulations.
- `index.html:1670-1685` (severe-TG routing) and `index.html:1680-1701`: severe TG is routed to specialist assessment; the pregnancy-related Trolate warning appears in the routine fenofibrate choice branch, not as a pregnancy-specific severe-TG treatment pathway.
- No pregnancy-specific warning or recommendation was identified for ezetimibe, PCSK9 monoclonal antibodies, inclisiran or other non-statin LDL-lowering options in the app's routine treatment output. The app does not itself recommend omega-3 treatment as a pregnancy-specific severe-TG option; severe TG directs to specialist assessment.
- `tests/regression.test.mjs:660-685`: an existing TG test asserts the Trolate 100 mg pregnancy/lactation contraindication wording. No dedicated test was identified for the general statin pregnancy/preconception/breastfeeding safety note, any pregnancy-state handling (none exists), or pregnancy/lactation warnings for other lipid-lowering drug classes.

**Findings and clinical interpretation**
1. **Statin wording broadly reflects current ACE direction but remains a generic reminder:** the app says to avoid statins in pregnancy and breastfeeding and includes specialist-led individualisation for exceptional very-high-risk situations. This is directionally consistent with ACE's current statement that statins should generally be avoided in most pregnant patients and benefits/risks individualised. The wording "stop and seek clinician review" could be interpreted as an automatic instruction before specialist risk assessment; whether to refine it to "promptly contact the treating clinician for an individualised decision; most patients will temporarily discontinue" requires local clinical review. Do not remove the high-risk exception or encode a universal hard stop without adjudication.
2. **Preconception planning is mentioned, but timing is unspecified:** ACE requires checking preconception planning; the app says avoid statins when planning to conceive. No specific statin washout interval is specified in the current ACE page. Do not import a foreign-guideline interval as a Singapore rule without local review.
3. **Breastfeeding is covered for statins in the generic reminder, and for Trolate 100 mg specifically in the fenofibrate branch.** The fenofibrate warning is correctly product-specific and should not be generalized to every formulation without checking its current Singapore package insert.
4. **Important workflow gap:** pregnancy/preconception/breastfeeding status is not captured as structured input, and the reminder is not a medication-selection gate. The user can still generate routine statin/ezetimibe and specialist escalation outputs without recording reproductive status. This is a workflow/safeguard limitation; the audit did not demonstrate that the app prescribed a drug to a pregnant or breastfeeding patient.
5. **Non-statin and severe-TG gap:** the app has no explicit pregnancy/lactation safety notes for ezetimibe, PCSK9 mAbs or inclisiran, and no dedicated severe-TG-in-pregnancy pathway. Current ACE summary gives only general individualisation for pregnancy, while the older MOH 2016 CPG provides the more specific TG >10 mmol/L / omega-3 recommendation. Specialist assessment is already the severe-TG disposition, so do not add a drug choice or dose based solely on the older CPG.
6. **Guideline-era reconciliation:** MOH 2016 uses categorical statin contraindication wording, whereas current ACE (2026) says generally avoid statins in most pregnant patients and individualise benefit-risk. The app's general "avoid" wording plus high-risk specialist exception is closer to current ACE. The historical MOH recommendation should remain clearly dated.

**Verification reviewed**
- Existing source-structure test at `tests/regression.test.mjs:676` confirms Trolate-specific pregnancy/lactation wording in the fenofibrate pathway.
- No test asserts the full pregnancy/preconception/breastfeeding reminder at `index.html:2736`, ensures it appears with medication recommendations, or checks the absence/presence of a structured reproductive-status state.
- No behavioral test exists for reproductive status affecting statin, ezetimibe, PCSK9/inclisiran or severe-TG outputs.

**Disposition**
Confirmed workflow and verification gap, not a demonstrated drug-selection error. No application code, clinical recommendation, treatment threshold or test was changed. Before implementation, obtain independent Singapore lipid/obstetric/pharmacy review to agree (a) whether a structured reproductive-status attestation is appropriate, (b) exact wording for planned/recognised pregnancy and breastfeeding, (c) product-specific local warnings for non-statin therapies, and (d) management of severe TG during pregnancy. This audit is not clinical validation or sign-off.


### CLN-ELDERLY-001 — Lipid management in older adults (>75 years)

**Primary Singapore source**
- ACE ACG, *Lipid management: focus on cardiovascular risk*, current web version last updated 4 August 2026, Recommendation 2 and the high-10-year-risk discussion. ACE states that age >75 alone is not a contraindication to statin use; assess potential benefit, adverse effects, renal/hepatic impairment, drug interactions, patient preference and functional status. Poor functional status or short life expectancy may make pill burden and competing goals relevant. For primary prevention without ASCVD, direct evidence for intensive lipid lowering after age 75 is limited; frailty, polypharmacy and life expectancy should inform the decision. [ACE ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/), accessed 8 December 2026.
- MOH, *Lipids Clinical Practice Guidelines*, 2/2016, Recommendations 56–58 (pp.55–56), provides older national context on individualising initiation after age 75, lower-dose initiation/titration when treatment is used, and not reducing a well-tolerated statin solely because a patient turns >75. It is historical guidance, not silently substituted for current ACE. [MOH Lipids CPG 2/2016](https://www.moh.gov.sg/docs/librariesprovider4/guidelines/moh-lipids-cpg---booklet.pdf), accessed 8 December 2026.

**Implementation inspected**
- `index.html:132–135`: exact age is accepted from 18–120; SG-FRS age bands apply only to ages 20–79.
- `src/sg-frs-calculator.js:102–105`: age-band resolver correctly returns null outside 20–79. The 75–79 band is retained; age 80 is not scored.
- `index.html:302–322`: the SG-FRS card retains its primary-prevention caution for ages >75.
- `src/app-controller.js`: PR #194 adds a shared older-adult prompt to the generated treatment recommendation, so the warning no longer depends on the SG-FRS card being visible in ASCVD/FH/DM/CKD pathways.
- `index.html:2611–2617`: SG-FRS >20% recommends consideration of high-intensity or maximally tolerated statin ± ezetimibe; for ages 76–79 this output is not separately conditioned on age, although the separate score-card note is visible.
- `src/app-controller.js`: the shared prompt now names frailty, functional status, life expectancy, renal/hepatic impairment, interactions and patient preference. These remain text reminders; there is no structured older-adult assessment.
- No dedicated older-adult initiation-versus-continuation prompt or input was identified.

**Findings**
1. **Age boundaries:** SG-FRS age range is correctly enforced at 20–79. Age 75–79 receives the final band; age ≥80 does not receive an SG-FRS estimate. The demographics and renal calculator may still accept older ages; this does not extend SG-FRS validity.
2. **Primary prevention >75:** PR #194 adds the limited-evidence caution to the generated treatment recommendation for patients without ASCVD, including high-risk SG-FRS recommendations.
3. **Condition-specific pathways:** The shared prompt is no longer dependent on SG-FRS visibility and appears in condition-specific pathways. A full browser pathway matrix is still required to verify every state.
4. **Older-adult factors:** No structured capture or dedicated prompt was found for frailty, functional status, life expectancy, multimorbidity, polypharmacy or patient priorities. Generic renal, myopathy and interaction reminders provide only partial coverage.
5. **Initiation vs continuation:** The shared prompt says age alone is not a contraindication, but does not provide a separate structured initiation-versus-continuation workflow. Do not add an automatic stop or dose reduction based on age alone.
6. **Targets and intensity:** No age-specific LDL-C target or intensity threshold is encoded. The general >20% pathway can suggest intensive therapy for ages 76–79; the existing note cautions that evidence is limited without ASCVD. This needs an explicit contextual prompt, not an unreviewed change to numerical thresholds.
7. **Historical guidance:** MOH 2016 Recommendations 56–58 are broadly consistent with individualisation but are older; retain date/source distinctions pending local review.

**Verification reviewed**
- Existing tests cover SG-FRS age-band boundaries (75, 79 and 80) and exact-age synchronization.
- Regression coverage asserts the shared age >75 prompt and core wording, but does not execute a full browser pathway matrix for ASCVD/FH/DM/CKD/SG-FRS or test structured older-adult factors.

**Disposition**
The prior visibility gap is addressed by the shared prompt in PR #194. Residual structured-workflow and behavioral-verification gaps remain. Obtain independent Singapore lipid/geriatric/primary-care/pharmacy review before adding structured initiation/continuation controls. This audit is not clinical validation or sign-off.


### CLN-HEPATIC-001 — Hepatic safety in lipid-lowering therapy

**Primary Singapore sources**
- ACE ACG, *Lipid management: focus on cardiovascular risk*, web version last updated 4 August 2026:
  - Pre-statin check: investigate unexplained elevated liver transaminases; statin use is contraindicated in decompensated cirrhosis and acute liver failure.
  - Asymptomatic transaminases >3× ULN: reduce statin dose temporarily or withhold until normalisation, consider other causes, then consider restart at reduced dose/different intensity or non-daily atorvastatin/rosuvastatin.
  - Concomitant bilirubin elevation or clinical hepatotoxicity symptoms: stop statin and evaluate underlying causes.
  - Ezetimibe: liver-function testing when added to a statin; manufacturer does not advise use in moderate-to-severe hepatic impairment (Child-Pugh B/C).
  [ACE ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/), accessed 8 December 2026.
- Healthier SG, *Lipid Disorders — Care Protocol*, last updated 14 August 2026: baseline ALT/AST before statins and repeat when clinically indicated (symptoms, dose increase, combination therapy); stop statin/fibrate if symptomatic or transaminases >3× ULN. For chronic liver disease with ALT and/or AST <3× ULN, it allows low-starting-dose statin or fibrate with careful transaminase and CK monitoring. [Healthier SG protocol](https://www.primarycarepages.sg/healthier-sg/care-protocols/chronic-care-protocols/lipid-disorders), accessed 8 December 2026.
- MOH *Lipids Clinical Practice Guidelines* 2/2016, section 8.5 (p.57; Recommendations 61–64): chronic liver disease assessment includes liver function on two occasions; statins may be used at low starting dose for ALT/AST <1.5× ULN and cautiously at 1.5–3× ULN with monitoring; fibrates may be used below 3× ULN at lower starting dose with monitoring. Historical guidance only; not silently substituted for current ACE/Healthier SG. [MOH Lipids CPG 2/2016](https://www.moh.gov.sg/docs/librariesprovider4/guidelines/moh-lipids-cpg---booklet.pdf), accessed 8 December 2026.

**Important source distinction**
ACE's current ACG separates asymptomatic transaminases >3× ULN (temporarily reduce/withhold and consider causes) from bilirubin elevation or symptomatic hepatotoxicity (stop and evaluate). Healthier SG's protocol says stop statin/fibrate if symptomatic or transaminases exceed 3× ULN. The chronic-liver-disease low-dose recommendations are broadly compatible but the monitoring/stop language is not identical. This requires clinical adjudication; do not collapse the statements into an unqualified universal stop rule.

**Implementation inspected**
- `src/app-controller.js`: the generated recommendation includes an explicit pre-statin hepatic contraindication and baseline CK >5× ULN investigation reminder, but no values or abnormal-result response.
- `index.html:277–280`: secondary-cause checklist includes cholestatic liver disease/PBC (ALP, bilirubin) and other hepatic/systemic causes. It does not assess statin safety or establish a hepatic diagnosis.
- `index.html:659`, `1701–1708`, `1726–1728`: fenofibrate pathway has periodic transaminase monitoring, Trolate 100 mg-specific hepatic-insufficiency contraindications, and a chronic-liver-disease <3× ULN note. The app explicitly warns not to generalise the Trolate insert to other formulations.
- Ezetimibe escalation does not surface ACE's Child-Pugh B/C manufacturer warning or the liver-function test instruction when adding it to a statin.
- No structured hepatic status, ALT/AST, bilirubin, Child-Pugh class, decompensated cirrhosis, acute liver failure or hepatotoxicity symptom capture is present. No statin/ezetimibe selection pathway is conditioned on those states.

**Findings**
1. **Baseline assessment:** A generic baseline transaminase reminder exists, but the app does not record whether the test was done or whether unexplained elevation was investigated.
2. **Statin contraindications:** the explicit reminder for decompensated cirrhosis and acute liver failure is now present in the shared recommendation, but it is not a structured state or selection gate.
3. **Abnormal transaminases:** No ACE-aligned pathway exists for asymptomatic >3× ULN, including temporary dose reduction/withholding, other-cause evaluation and possible rechallenge after normalisation.
4. **Clinical liver injury:** No separate bilirubin-rise or symptomatic hepatotoxicity action prompt exists.
5. **Chronic liver disease:** The app includes a limited chronic-liver-disease statement in the fenofibrate branch, but no equivalent statin pathway; avoid treating all chronic liver disease or mild enzyme elevation as a blanket statin contraindication.
6. **Ezetimibe:** The app does not reproduce the ACE Child-Pugh B/C manufacturer caution or liver-function test instruction when added to statin therapy.
7. **Fenofibrate:** Monitoring and the product-specific Trolate 100 mg hepatic contraindication are represented; formulation-specific wording is appropriately not generalized.
8. **Guideline reconciliation:** Current ACE, Healthier SG and older MOH 2016 differ in their exact action wording. Retain source/date distinctions pending local clinical review.

**Verification reviewed**
- Existing regression tests cover fenofibrate transaminase monitoring and Trolate-specific hepatic contraindication text.
- No dedicated tests cover statin hepatic contraindications, baseline unexplained enzyme elevation, >3× ULN asymptomatic response, bilirubin/symptomatic hepatotoxicity, ezetimibe Child-Pugh B/C, or hepatic status transitions.

**Disposition**
Confirmed hepatic safety workflow and verification gaps; no demonstrated prescribing error. No code, dose, threshold, treatment recommendation or test changed. Independent Singapore lipid/hepatology/pharmacy review is required before implementing a structured hepatic assessment or action algorithm.


## CLN-MONITOR-001 — treatment monitoring and follow-up intervals

**Primary source:** ACE ACG, *Lipid management: focus on cardiovascular risk*, current web version last updated 4 August 2026, Support and review; Recommendations 4, 8 and 9. ACE's follow-up review domains include lipid control (LDL-C and TG), lifestyle, medication tolerability/adverse effects, adherence, modifiable risk factors and changes in CV risk factors/comorbidities. ACE advises checking adherence, adverse effects, misconceptions and medication administration before intensification. ACE does not define a universal numeric lipid retesting interval for all statin starts or dose changes in the inspected current ACG. It requires liver-function testing when ezetimibe is added to a statin, and liver-function monitoring for statin-fibrate combination; CK testing/management is driven by muscle symptoms and the ACE adverse-effect pathway. [ACE ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/), accessed 8 December 2026.

**Additional Singapore care-protocol source:** Healthier SG *Lipid Disorders — Care Protocol* (last updated 14 August 2026) lists annual lipid profile as the minimum routine care frequency; ALT/AST before statins and as clinically indicated (including hepatotoxicity symptoms, statin dose increase or combination therapy); and CK before statins and as indicated (e.g. muscle symptoms). It also gives local stop criteria. [Healthier SG protocol](https://www.primarycarepages.sg/healthier-sg/care-protocols/chronic-care-protocols/lipid-disorders), accessed 8 December 2026.

**Historical source:** MOH *Lipids Clinical Practice Guidelines* 2/2016, Table 14 (p.61), recommends lipid measurement at least every 12 months for stable lipid-modifying therapy with target achieved; for untreated patients with targets achieved, every 12 months for very-high/high risk and every 3 years for intermediate/low risk. This is dated 2016 guidance, not a current ACE-mandated schedule. [MOH Lipids CPG 2/2016](https://isomer-user-content.by.gov.sg/3/12d0c89d-ae38-49b5-90ba-cf1c2d5fc28e/moh-lipids-cpg---booklet.pdf), accessed 8 December 2026.

**Source reconciliation note:** A separate Diabetes Singapore CDMP handbook search result lists ALT/AST and CK before statin, 8–12 weeks after and annually, with more frequent testing when indicated. This is a separate reporting/indicator source and differs from the current Healthier SG Lipid Disorders protocol's baseline/clinically indicated wording. Do not encode either as a universal schedule without local clinical governance review. [CDMP Handbook](https://www.diabetes.org.sg/wp-content/uploads/2025/06/Chronic-Disease-Management-Programme.pdf), accessed 8 December 2026.

**Implementation inspected:**
- `index.html:462`: ≥4-week stable regimen + reasonable adherence + post-change lipid profile is explicitly an app convention, not an ACE-mandated interval.
- `index.html:1924`: above-target LDL-C without confirmed adequate trial prompts review of regimen, adherence, administration, tolerability and recent dose changes before routine escalation.
- `index.html:1702`, `1707–1708`, `1726`, `1728`: fenofibrate branch provides periodic transaminase monitoring, renal review during treatment, illustrative lipid reassessment after several months (around 3 months), symptom-triggered CK, and liver monitoring with statin-fibrate combination.
- `index.html:2583`: CKD branch advises renal function and CK monitoring when clinically indicated.
- `index.html:2736`: general follow-up reminder requests lipid profile, adherence, tolerability and modifiable-risk-factor review, plus baseline liver transaminases and renal function, but gives no explicit statin/ezetimibe reassessment interval or stable-treatment annual schedule.
- `tests/regression.test.mjs:648–705`: tests fenofibrate monitoring text and renal boundaries; `2543–2550` asserts absence of the old treatment-monitoring UI. No dedicated tests cover general statin/ezetimibe follow-up interval, annual stable review or baseline-versus-symptom-triggered ALT/AST/CK distinctions across pathways.

**Assessment:** Partial alignment and a confirmed monitoring-workflow/verification gap, not a demonstrated treatment-rule error. Preserve the distinction between the app's operational ≥4-week convention, Healthier SG's annual minimum lipid profile, historical MOH intervals, and clinically indicated early reassessment. Do not imply routine serial CK testing for every asymptomatic patient. No code, dose, threshold, recommendation or test changed. Independent Singapore lipid-specialist/pharmacist review is required before adding a universal monitoring schedule. This audit is not clinical validation or sign-off.


## CLN-INTERACTION-001 — statin drug interactions and polypharmacy safety

**Primary source:** ACE ACG, *Lipid management: focus on cardiovascular risk*, current web version last updated 4 August 2026; Version 1.1 amended June 2025, Recommendation 9 and Supplement 1 Table 3. ACE says to review other medications before statin initiation, adjust dose according to manufacturer advice or choose a statin less susceptible to interactions. Table 3 lists 31 selected statin–medicine pairs and explicitly directs clinicians to a comprehensive drug-interactions checker for full details and other medicines. [ACE ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/), accessed 8 December 2026.

**Current implementation inspected:**
- `index.html:493–526`: manual concomitant-medicine checkbox panel, automatically linked to the selected statin; explicitly labelled selected ACE interactions and not a comprehensive checker.
- `index.html:691–692`: app disclaimer requires full medication reconciliation, current Singapore product information and comprehensive interaction screening.
- `src/statin-interactions.js:4–35`: 31 ACE Table 3 pairs; `38–60` dose rules and avoid/stop pairs; `62–89` matching logic.
- `index.html:905–963`, `1095–1202`, `1377–1401`: current/proposed statin and selected medicine interactions drive warnings, dose filtering and avoid/stop disablement.
- `src/app-controller.js` assembles the current summary snapshot with the selected statin(s), concomitant medicines, and matched ACE Table 3 interaction guidance; `src/clinical-summary.js` renders these as separate summary fields (`FH target additional-risk assessment`, `Statin(s) checked for ACE interactions`, `Concomitant medicines selected for ACE interaction review`, and `ACE Table 3 interaction review`).

**Verification inspected:**
- `tests/regression.test.mjs:206–222`: module load, offline precache, 31-pair count, pair matching and simvastatin-specific nirmatrelvir/ritonavir.
- `tests/regression.test.mjs:1553–1568`: confirms 31 ACE pairs and explicit selected-only/non-comprehensive labelling.
- `tests/regression.test.mjs:2579–2595`: selected dose caps, avoid/stop pairs and dose selector behavior.
- `tests/regression.test.mjs:3436–3459`: gemfibrozil high-risk advisory and avoid/stop behavior.
- `tests/regression.test.mjs:3834–3954`: selected current-regimen scenarios.

**Assessment and gaps:**
1. The 31 ACE Table 3 pairs are represented and the count is tested. This does not establish comprehensive interaction coverage beyond that selected table.
2. UI and disclaimer appropriately state the checker is not comprehensive. It is a manual checklist, not medication reconciliation or an imported full medication list.
3. Dose-limit, avoid/stop and monitor-only categories are represented separately. Gemfibrozil is advisory/avoid-where-possible rather than universally hard-blocked, consistent with ACE's conditional rosuvastatin 10 mg option if essential.
4. ACE's simvastatin–diltiazem advice is conditional on diltiazem >240 mg/day and simvastatin >10 mg/day. The app does not collect diltiazem dose and applies a conservative 10 mg/day simvastatin ceiling whenever diltiazem is selected. This may over-restrict lower diltiazem doses; do not relax without product-specific and pharmacist review.
5. **Resolved summary gap:** PR #194 added the selected interaction statins, concomitant medicines and interaction result to the copied summary. Current regression tests at `tests/regression.test.mjs:1398–1419` assert that these fields are supplied and rendered. This is a code/test mapping, not proof that the clinician's medication list is complete.
6. No exhaustive test matrix was identified to assert all 31 pair/action combinations against the ACE table. Existing tests cover selected dose caps, avoid/stop pairs and representative current-regimen scenarios.
7. The checker does not purport to cover all interactions involving non-statin lipid drugs or all other patient medicines.

**Disposition:** The copied-summary traceability gap is resolved in the current candidate. Remaining gaps are the non-comprehensive checker scope, lack of an exhaustive 31-pair test matrix, and conservative simvastatin–diltiazem ceiling because diltiazem dose is not captured. No demonstrated prescribing error was established in this focused review. No dose or threshold change is justified without pharmacist review. Independent Singapore pharmacist/lipid-specialist review is required before altering dose rules or adding hard stops. Preserve the explicit “not comprehensive” scope warning. This audit is not clinical validation or sign-off.


## CLN-NONSTATIN-001 — non-statin LDL-lowering therapy safety and workflow boundaries

**Sources:** ACE ACG, *Lipid management: focus on cardiovascular risk*, updated 4 August 2026, Recommendation 4 and Tables 3–4; Singapore NDF product information for ezetimibe (Ezzicad SIN16429P / Ezetimibe Sandoz SIN15179P), Repatha (evolocumab SIN15223P, updated 20 November 2026), Leqvio (inclisiran SIN16295P, updated 20 November 2026), and PMS-cholestyramine (SIN07426P, updated 9 October 2026). ACE describes ezetimibe 10 mg once daily, LFT testing when added to statin and no manufacturer advice for use in Child-Pugh B/C. ACE distinguishes PCSK9 mAb outcome evidence from the ongoing inclisiran outcome trial, and lists injectable adverse effects and administration considerations. NDF product information provides product-specific hepatic, hypersensitivity, administration, renal and drug-spacing details.

**Current implementation inspected:**
- `index.html:453`: binary current ezetimibe 10 mg once-daily checkbox.
- `index.html:1764`, `2116–2134`: preferred ezetimibe add-on after statin optimisation; LDL-C/adherence reassessment language.
- `index.html:1974–1977`: monotherapy distinguished from no therapy; systematic intolerance assessment and two-statin definition reminder.
- `index.html:1260`, `1299–1301`, `2052–2078`: conditional simvastatin/ezetimibe eGFR caution; app explicitly does not infer eGFR from Cockcroft–Gault CrCl.
- `index.html:2140–2148`, `2533–2534`, `2560`: PCSK9 mAb/inclisiran appears only as specialist/shared-care consideration for ACE ASCVD/FH thresholds; no agent or dose is selected.
- No BAS option or recommendation exists.
- Prior CLN-HEPATIC-001 already records the missing ezetimibe Child-Pugh B/C and add-on LFT prompts. Prior CLN-PREG-001 already records the lack of non-statin-specific pregnancy/lactation workflow. These are cross-referenced and not double-counted as new findings.

**Tests inspected:**
- `tests/regression.test.mjs:1870–1907`: PCSK9/inclisiran specialist thresholds and exclusion of unconfirmed FH.
- `tests/regression.test.mjs:1924–1955`: high-intensity statin optimisation before injectable escalation.
- `tests/regression.test.mjs:2657–2704`, `3834–3915`: conditional simvastatin/ezetimibe eGFR caution and selected regimen behavior.
- `tests/regression.test.mjs:3296–3306`: ezetimibe monotherapy and intolerance safeguards.
- No dedicated test covers Singapore ezetimibe hepatic warnings/LFT workflow, injectable adverse-effect/administration counselling or BAS safety. The first gap is already documented in CLN-HEPATIC-001.

**Assessment and disposition:** The ezetimibe treatment sequence and restricted monotherapy language broadly align with ACE; the missing ezetimibe hepatic safety prompts remain an open previously documented workflow gap. PCSK9 mAb/inclisiran outputs remain specialist referrals rather than prescribing instructions, which is an appropriate boundary. Preserve ACE's distinction in outcome evidence and current NDF product-specific special-population instructions if future details are added. BAS are outside current app scope; any future implementation would need TG and medication-absorption/timing safeguards. No new prescribing-rule mismatch or harmful outcome was demonstrated. No code, dose, threshold, recommendation or test changed. Independent Singapore lipid-specialist/pharmacist review is required before expanding non-statin prescribing logic. This audit is not clinical validation or sign-off.


## CLN-TRANSITION-001 — cross-pathway transitions and stale clinical state

**Current implementation rechecked on beta `e7db1a116823ca6b49e6928b07e15d3cf9d6a734`:**
- `src/dialysis-ckd-state.js`: dialysis selection adds CKD only when CKD was not independently selected; clearing dialysis removes only the CKD state that dialysis itself added.
- `src/fh-assessment-state.js` and `src/app-controller.js`: changes to DLCN-contributing inputs reopen a prior negative FH assessment.
- `src/crcl-state-transitions.js` and `src/crcl-context-resolver.js`: demographic/calculator changes and dialysis transitions invalidate stale CrCl where required; dialysis suppresses non-dialysis CrCl contexts.
- `src/triglyceride-decision-router.js`: the fibrate choice clears when TG is no longer high, secondary-cause review is not attested, or dialysis is selected.
- `src/ui-treatment-panel.js:951–974`: `clearSupersededTreatmentProposal()` clears the proposed drug/dose, dose panel, rosuvastatin caution and selected-treatment summary while retaining the recorded current regimen.
- `src/ui-treatment-panel.js:987–993`: lifestyle-led SG-FRS pathways call the proposal-clear helper before returning.
- `src/app-controller.js` rebuilds the copied clinical summary from the current input and pathway state.

**Historical finding — resolved in current beta:** An earlier implementation allowed a proposed statin/dose selected in a higher-risk pathway to remain visible after the pathway changed to a lifestyle-led low-risk pathway. The current implementation clears only the superseded proposal and its derived summary/safety display; it preserves the recorded current statin, dose and ezetimibe regimen.

**Verification:**
- `tests/regression.test.mjs:5048–5090`: behavioural regression verifies that SG-FRS <5% clears the stale proposed statin, dose, rosuvastatin caution and selected-treatment summary while preserving the current regimen. It also verifies cleanup when LDL-C is unavailable.
- `tests/regression.test.mjs` includes dialysis/CKD ownership, FH negative-assessment invalidation, CrCl invalidation and TG fibrate-choice transition coverage.

**Assessment and disposition:** The previously documented lifestyle-led stale-proposal defect is resolved in current beta with behavioural regression coverage. Other transition safeguards have corresponding pure-state and/or integration tests. These tests establish encoded software behaviour, not independent clinical validation or sign-off.

## CLN-SGFRS-001 — SG-FRS-2023 scoring and age-input traceability

**Source:** Singapore ACE/MOH SG-FRS-2023 supplementary score sheets, Tables A1–A4, published December 2023: https://isomer-user-content.by.gov.sg/68/3066782b-f70e-42ef-b950-7e53404631c2/additional-resource-for-CV-risk-assessment-using-SG-FRS-2023.pdf (accessed 8 December 2026). The score is for 10-year CAD risk (non-fatal MI or coronary death), ages 20–79, and is not a total ASCVD or stroke score. The source excludes patients with established CVD, FH, DM or CKD from SG-FRS use.

**Rule implementation:** `src/sg-frs-calculator.js` encodes the published sex-specific age, total cholesterol, HDL, smoking and treated/untreated systolic-BP points and ethnicity-specific risk tables. `src/ui-treatment-panel.js:618–632` makes an entered exact age authoritative by deriving and locking the age-band selector; manual selection is available only when exact age is blank. `src/app-controller.js` synchronises the band on exact-age input/change and guards the manual selector change handler against stale or programmatic overrides.

**Verification:** `tests/regression.test.mjs:930–992` checks all age-band boundaries, invalid/out-of-range ages, exact-age changes, stale manual-selection override, out-of-range lockout and manual fallback when exact age is cleared. `tests/regression.test.mjs` also exercises 8,000 encoded score-table combinations, 24,000 assessment combinations, official point allocations and ethnicity-specific risk rows, and monotonic risk values. Enhancers are separately tested as not modifying the numerical score.

**Historical finding — resolved in current beta:** An earlier implementation allowed the manual age-band selector to differ from a populated exact age, potentially producing a risk estimate inconsistent with the stated age. The current exact-age synchronisation and regression test prevent that override. The manual age band remains available only as a fallback when exact age is blank.

**Assessment and disposition:** The published score-table implementation and exact-age input handling are concordant with the official score sheets and have substantial regression coverage. The exhaustive helper test is combinatorial regression coverage, not independent model calibration or clinical validation. This is not clinical validation or sign-off.

## CLN-INPUT-001 — lipid numeric input validation and summary traceability

**Source:** ACE Clinical Guideline, *Lipid management: focus on cardiovascular risk*, current web version last updated 4 August 2026: https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/ (accessed 8 December 2026). Recommendation 8 uses mmol/L thresholds: elevated TG >1.7; consider fibrate at >4.5 after addressing secondary causes; severe TG ≥10 generally warrants specialist assessment. ACE does not define universal software input min/max values for LDL-C or TG.

**Rule implementation:** Current LDL-C is parsed strictly with `Number(raw)` and accepted from 0.2 to 20 mmol/L; invalid values set a NaN sentinel, are excluded from treatment logic and are labelled invalid in the copied summary (`index.html:3185–3210, 2464–2468, 2661, 2775`). Historical untreated LDL-C uses a distinct 0–20 mmol/L validation range (`index.html:2185–2205`, `src/dlcn.js`). TG is classified as empty, invalid (<0, non-finite, >100), normal (≤1.7), elevated (>1.7–4.5), high (>4.5–<10), or severe (≥10) in `src/triglyceride-assessment.js`; its input is explicitly labelled mmol/L.

**Verification:** Strict LDL parsing and trailing-character rejection are covered at `tests/regression.test.mjs:1166–1175`; invalid LDL summary handling at `3205–3212`; TG classifier boundaries including 1.7, 4.5, 10, 100 and >100 at `405–421`; clinical output boundary behavior at `629–647`.

**Historical finding — resolved in current beta:** The current snapshot passes raw TG input to ClinicalSummary, but src/clinical-summary.js now validates the value with formatValidatedMeasurement before adding mmol/L. The regression test at tests/regression.test.mjs:1340–1369 covers empty, invalid and valid TG values. The earlier raw-value presentation finding is no longer present in the audited beta. The separate software input-range specification gap remains open.

**Input-range verification gap:** The current LDL-C floor of 0.2 mmol/L and TG ceiling of 100 mmol/L are software limits, not ACE treatment thresholds. The reviewed ACE guidance does not establish these as universal laboratory reportable limits. Historical LDL-C accepts down to 0 mmol/L, unlike current LDL-C. Obtain local laboratory and clinical-owner confirmation of supported reporting ranges before altering these limits. No wrong treatment recommendation has been demonstrated from these range choices.

**Assessment and disposition:** TG clinical thresholds align with ACE Recommendation 8. Numeric parsing and summary validation are present in current beta. The historical copied-summary defect is resolved; the software input-range specification still requires local laboratory / clinical-owner confirmation. This is not laboratory validation, clinical validation or sign-off.


### CLN-SUMMARY-001 — historical LDL-C copied-summary validity

**Historical finding — resolved in current beta:** src/clinical-summary.js validates the historical LDL-C field through formatValidatedMeasurement, distinguishing empty, invalid and valid values and appending mmol/L only to valid numeric values. tests/regression.test.mjs:1340–1369 covers all three states. The untreated-for-DLCN and objective-report-verification flags remain separate. No DLCN/GAC threshold or resolver change was required.


### CLN-SUMMARY-002 — integrated copied-summary mapping review

**Scope/result:** The earlier summary review did not include every determinant of the live FH target or the ACE Table 3 interaction checker. The 11 December 2026 pre-release audit identified two omissions: FH-specific additional-risk selections were not exported, and the selected concomitant medicines / interaction result were not exported. PR #194 adds these fields to the summary snapshot and builder, with regression coverage. The historical TG and LDL-C formatting findings above are resolved in current beta.

**Residual verification gap:** End-to-end mapping is still not exhaustive for every pathway combination and state transition. A future integration matrix should cover representative ASCVD, FH/DLCN, DM/CKD/dialysis, statin/ezetimibe, renal and TG pathways and transitions. Automated summary tests verify selected mappings; they do not establish clinical completeness or independent sign-off.


## v2.0.0 release: workflow and UI state-transition traceability

| Rule / requirement | Source-to-code mapping | Verification mapping | Evidence boundary |
|---|---|---|---|
| Clinician-confirmed FH suppresses redundant DLCN scoring while preserving FH LDL-C target stratification | `#exclFh`; `src/fh-assessment-state.js`, `src/fh-disclosure-state.js`, `src/lipid-pathway-resolver.js`, `src/ace-lipid-targets.js` and orchestration in `index.html` | `tests/regression.test.mjs` FH/DLCN/exclusion assertions and `tests/browser-smoke.mjs` FH-routing scenarios | Test assertions verify selected software states, not independent diagnosis validity |
| DM-specific risk-factor assessment distinguishes not assessed, present and assessed-none; a present modifier can auto-select DM, while manual DM ownership is preserved | `#dmRiskAssessment`, `#exclDm`, `#fhRiskDm`; `src/dm-risk-factor-state.js` and orchestration in `src/app-controller.js` | `tests/regression.test.mjs` pure transition/DOM contracts and `tests/browser-smoke.mjs` not-assessed, present, assessed-none, auto-set, manual-retain and manual-clear scenarios | The app still records an aggregate status rather than each modifier separately; clinician must assess CKD, microvascular complications, duration and glycaemic control |
| Dialysis-dependent CKD synchronizes CKD and suppresses non-dialysis CrCl classification | `#ckdDialysis`, `#exclCkd`; `src/dialysis-ckd-state.js`, `src/crcl-context-resolver.js`, `src/crcl-state-transitions.js` and orchestration in `index.html` | `tests/regression.test.mjs` dialysis/CrCl state tests and `tests/browser-smoke.mjs` CKD/dialysis workflow scenarios | Requires independent renal/pharmacist review of product-specific prescribing implications |
| Progressive disclosure respects semantic hidden state | `[hidden]` attributes, `src/progressive-disclosure-view-model.js`, `styles.css` and rendering orchestration in `index.html` | `tests/accessibility-static.test.mjs`, `tests/regression.test.mjs` and `tests/browser-smoke.mjs` | Automated checks cover encoded cases; manual accessibility acceptance remains outstanding |

For each rule, the exact clinical source, version, section and reviewer disposition must be confirmed before independent clinical acceptance. The presence of a code-to-test mapping is not evidence that the source interpretation has been independently validated.


## 9. Pre-release re-audit — 11 December 2026

**Audit target:** `beta` at `4df6ef4e2211d993ebe8866f5f2dfa18d4f2f2c3`  
**Fix branch:** `fix/pre-release-v2.0.1-audit`  
**Status:** code findings addressed on PR #194. Full CI passed on code head e74b1c3a9fdc8a70e1db6e80c94f55f2a5d4a0c2 (360/360 Node.js tests; Chromium, responsive, mobile and WCAG jobs; workflow run 48671432135). Subsequent edits to release records and documentation are documentation-only; final branch-head CI passed on code head e74b1c3a9fdc8a70e1db6e80c94f55f2a5d4a0c2 (workflow run 48671432135); beta-to-main PR review remains pending.

### Source checks completed

- The official SG-FRS-2023 resource was checked against `src/sg-frs-calculator.js`: male and female age points, age strata, TC/HDL-C/smoking/SBP points, treated versus untreated SBP, Chinese/Malay/Indian risk lookup tables, and point-table bounds. The female and male TC upper band is inclusive at ≥7.3 mmol/L in the rendered score sheet.
- ACE ACG v1.1 and Supplement 1 were checked for condition hierarchy, ASCVD subtype targets, FH age/risk-factor target, DM/CKD targets, severe LDL-C, Box A risk enhancers, statin intensity, selected interaction pairs, TG/fenofibrate renal restrictions, and rosuvastatin renal/Asian cautions.
- DLCN scoring was checked for untreated LDL-C only, domain scoring, score categories, and the distinction between unassessed domains and assessed zero-point domains.
- MOH Circular 53/2025, paragraphs 9–10 and Annex A-1, was checked for GAC referral eligibility: SC/PR and LDL-C ≥5.5 mmol/L, with the test date and objective laboratory report required for verification; documented historical/overseas results are accepted. The published GAC referral criterion does not state that LDL-C must be untreated. The implementation therefore keeps GAC eligibility separate from DLCN scoring: untreated/pre-treatment LDL-C only for DLCN points, but current qualifying or documented historical LDL-C for GAC referral prompts. A stricter untreated-only GAC gate would be a local interpretation requiring confirmation with MOH/GAC.
- Cockcroft–Gault formula, sex factor, SCr unit conversion, exact CrCl band comparisons and state invalidation transitions were inspected.

### Findings corrected in the fix branch

1. **FH genetic-result provenance:** the prior unchecked `fhGenetic` checkbox contributed zero points and was exported as “No”, conflating no genetic report with a documented negative panel. The control was changed to three states: not assessed, tested negative (0 points), and pathogenic/likely pathogenic variant (+8 points). The score remains zero when unassessed, but the status is no longer misrepresented.
2. **Rosuvastatin 40 mg monitoring:** the proposed/current 40 mg pathway did not consistently display ACE Supplement 1's specialist-supervision and regular renal-function-monitoring requirement for all patients. The fix adds this general 40 mg warning for proposed/current regimens, including dialysis; the separate Asian-patient caution remains.
3. **Clinical summary traceability:** the copied summary omitted the FH-specific additional-risk assessment that determines the FH target and omitted the selected concomitant medicines / ACE Table 3 interaction review. These fields and the interaction result (including an explicit “not assessed” / “no matching Table 3 pair” state) were added.
4. **Older-adult and pre-statin safety reminders:** the common recommendation text did not consistently carry the ACE >75-year individualisation nuance, the decompensated-cirrhosis / acute-liver-failure contraindication, or the baseline CK >5× ULN investigation note. These are present as explicit reminders, not hard-stop rules, because the app does not collect the required clinical history/laboratory context.
5. **Feedback API request handling:** the endpoint parsed unbounded JSON bodies before applying field-length validation and did not enforce JSON content type. A 32 KB streaming body limit, content-type validation, and no-store response headers were added and covered by endpoint tests.
6. **Feedback UI integration checked:** the existing src/ui-theme-and-pwa.js handler opens/closes the dialog, expands the direct form and submits JSON to the Cloudflare Pages API. The browser smoke test now verifies modal open/close/toggle behavior, the JSON POST payload, and the returned issue link. The form also uses method=dialog as a no-GET fallback if the handler is unavailable.
7. **Numeric validation and accessibility state:** the current beta browser smoke test verifies that invalid shared-age and LDL-C values show range errors immediately while typing, set the corresponding `aria-invalid` / `aria-describedby` state, and clear those states when corrected. The LDL-C accessibility audit checks the immediate error state while the field is focused. Manual CrCl range-error announcements remain deferred until blur; the Cockcroft–Gault subcalculator does not take ownership of the shared-age validation state.

### Residual limitations to retain in release notes

- No independent clinician/pharmacist sign-off has been obtained. Automated tests establish software behaviour, not clinical validity.
- There is no structured CK-symptom triage workflow equivalent to ACE Figure 6, no structured hepatic contraindication checklist, and no pregnancy-status capture. The new common safety note is a reminder only; it does not verify these conditions.
- Simvastatin 80 mg is labelled as long-term use only, but the app does not collect the duration of prior 80 mg tolerance as a structured confirmation.
- The public feedback endpoint remains unauthenticated by design. The request-size and CORS controls do not provide rate limiting; configure a Cloudflare rate-limiting rule for `/api/feedback` before relying on the endpoint at public scale.
- The pre-release audit does not replace independent review of the full prescribing context, local product inserts, or individual patient factors.

**Release gate:** do not promote to `main` or publish v2.0.1 until the fix branch passes the full automated suite, the final diff is re-audited, and the remaining limitations are accurately represented in the release documentation.

## 10. Historical targeted re-audit — 12 December 2026

**Audit target:** beta at SHA e7db1a116823ca6b49e6928b07e15d3cf9d6a734 (PR #204 head at the start of this review).
**Scope:** targeted clinical source-to-code-to-test review of the clinical decision modules changed or relied upon in the v2.0.1 candidate. This is not a complete audit of all 46 changed files.

### Current sources consulted

- ACE ACG, *Lipid management: focus on cardiovascular risk*, current webpage last updated 4 August 2026, including Recommendations 1–9, Figure 1, Table 1 and Supplement 1. The current ACG page was used for recommendation wording; the linked Supplement 1 PDF was used for local drug, renal and interaction details.
- ACE Supplement 1, *Lipid-lowering medications in Singapore*, Tables 2 and 3.
- MOH, *Subsidies for Genetic Tests*, updated 25 November 2026 (criteria effective 1 December 2026), plus MOH Circular 53/2025 for SC/PR index referral and documented historical-result requirements.
- AMS CPG *Management of Lipids* 2023, Table 22, for adult DLCN LDL-C points.
- ACE/MOH SG-FRS-2023 supplementary score resource; current src/sg-frs-calculator.js blob SHA matches main.
- Healthier SG *Lipid Disorders* protocol for local monitoring/referral context and relevant NDF product information where referenced by the application.

### Current implementation and test mappings rechecked

- src/lipid-pathway-resolver.js: pathway precedence is ASCVD, FH, DM, CKD, severe LDL-C, then SG-FRS/incomplete. This matches ACE Figure 1's highest-risk-first approach.
- src/ace-lipid-targets.js and src/app-controller.js: ASCVD targets distinguish ACS (<1.4 mmol/L) from other ASCVD (<1.8); FH target uses age >40 or any additional risk factor for <1.8, otherwise <2.6 only when age ≤40 and required risk factors are assessed absent; DM retains a pending target while modifiers are unassessed, uses <1.8 when a modifier/CKD is present, and <2.6 when assessed-none; non-dialysis CKD uses <2.6 and moderate-intensity statin ± ezetimibe; SG-FRS thresholds and primary-prevention targets are mapped to the ACE risk bands.
- src/dlcn.js, src/ldl-fh-alert-resolver.js, and the FH workflow in src/app-controller.js: DLCN uses untreated/pre-treatment LDL-C only; the local AMS ≥8.5 mmol/L boundary is implemented; an unclassified or treated current LDL-C >4.9 can trigger FH/secondary-cause screening without being substituted into DLCN; GAC ≥5.5 mmol/L is kept separate from clinical diagnosis and DLCN scoring.
- src/dm-risk-factor-state.js: the DM modifier control distinguishes not assessed, present and assessed-none; present can auto-select DM without overriding a separately clinician-owned DM selection. The app still captures the modifiers as an aggregate state, not four separate responses.
- src/triglyceride-assessment.js, src/triglyceride-decision-router.js, and TG rendering in src/app-controller.js: TG >1.7 is elevated, >4.5 enters the high-TG/fibrate-consideration pathway after secondary-cause review, and ≥10 is routed to specialist-assessment wording. Dialysis suppresses the routine fibrate choice. Fenofibrate formulation/dose text remains explicitly product-specific.
- src/cockcroft-gault.js, src/crcl-context-resolver.js, src/crcl-state-transitions.js, src/rosuvastatin-renal.js, src/pitavastatin-renal.js, and src/statin-renal-dose-selector.js: exact CrCl boundaries, contextual display, dialysis suppression, rosuvastatin <30 contraindication / 30–59 maximum 20 mg, pitavastatin 15–60 initial 1 mg / maximum 2 mg, pravastatin renal starting-dose wording, and lovastatin <30 caution are represented. The app does not infer eGFR from CrCl.
- src/statin-intensity.js, src/statin-interactions.js, src/proposed-statin-dose-options.js, and src/ui-treatment-panel.js: intensity tiers and selected ACE Table 3 interaction dose/avoid rules were rechecked. The checker remains explicitly non-comprehensive and selected-pair only.
- src/clinical-summary.js and src/app-controller.js: the current copied summary includes FH target determinants, selected interaction statins, concomitant medicines and matched ACE Table 3 interaction guidance. Regression tests at tests/regression.test.mjs:1398–1419 assert the summary fields and output.

### Findings from this pass

1. **DLCN hidden-input precedence defect found and corrected in PR #225:** `calculateDLCN()` previously preferred a populated historical untreated LDL-C field regardless of the current treatment-status selection. Because that field is hidden unless the current LDL-C is marked treated, changing the status to untreated could leave a hidden historical value overriding the visible current untreated result. The resolver now uses the historical baseline only for a valid current result marked treated, uses the current LDL-C when marked untreated, and does not use a hidden historical value when treatment status is unclassified. The historical value remains independently available to the GAC alert because MOH accepts documented historical LDL-C irrespective of current treatment status. Regression coverage was added for treated, untreated and unclassified states.
2. **Invalid-age FH target boundary reviewed and retained:** the FH target resolver accepts adult ages 18–120 only. Ages 17 and 121 are invalid inputs, so the adult FH target remains pending even if an additional risk factor is selected; assigning an adult target to an out-of-range age would bypass the input-validity guard. A genuinely missing age is different: when a positive additional risk factor is confirmed, the resolver already assigns the <1.8 mmol/L target because that criterion is independent of age. Existing regression cases preserve both behaviours.
3. The copied-summary interaction gap recorded in the older CLN-INTERACTION-001 section was stale: current beta includes these fields and regression coverage. That section has been corrected.
4. The current traceability document had stale beta SHA references and overstated the recency of some implementation mappings. Its top-level status and the transition-state section have been reconciled to the current beta SHA; historical audit records remain historical.
5. **Shared age validation accessibility edge case found and corrected in PR #225:** when the age field was invalid but the Cockcroft–Gault subform was incomplete, the CrCl calculator's incomplete-input branch could clear the shared age field's `aria-invalid` state after the age validator had set it. The incomplete CrCl branch now leaves the shared age validation state to its owning validator; a regression assertion checks that it does not clear it.
6. No other confirmed numerical threshold or pathway-precedence mismatch was identified in the targeted modules listed above against the cited current ACE/MOH sources.
4. The current app's DM modifier capture remains aggregate; no structured CK-symptom triage, hepatic contraindication/result workflow, reproductive-status attestation, frailty/life-expectancy assessment, or complete medication reconciliation exists. These remain documented residual hazards rather than silently assumed controls.
5. The selected ACE Table 3 interaction checker has representative tests but no exhaustive assertion for all 31 pairs and actions. Simvastatin–diltiazem applies a conservative 10 mg ceiling because the diltiazem dose is not collected; this is a known potential over-restriction, not a reason to relax it without pharmacy review.
6. This pass did not independently recalculate every SG-FRS lookup cell from the rendered source, inspect every brand-specific product insert, or complete manual browser/clinical scenario review. The SG-FRS module is unchanged from main; its prior source-sheet audit remains the evidence for the score table.
7. Independent clinician/pharmacist sign-off, formal clinical risk acceptance, broader manual usability testing and regulatory assessment remain outstanding.

**Disposition:** Targeted audit follow-up with two corrected workflow defects: hidden historical LDL-C could override the current untreated DLCN input, and incomplete CrCl validation could clear the shared age field's accessibility state. No clinical scoring threshold, drug dose or treatment recommendation was changed. PR #225 passed 364/364 Node tests and Chromium browser checks on its code-bearing head; it was merged as `fddaeb6bc75ae12c0e2c50515c7c3e2a3b3efc8c`. PR #226 and #227 reconciled documentation. PR #228 added same-URL v121→v122 existing-client upgrade coverage and merged as `93f07448c7b06ca81cb48262d0c1f33ef3a2f695`. Exact merged beta head `93f07448c7b06ca81cb48262d0c1f33ef3a2f695` passed all promotion automation on 12 December 2026: Node.js regression suite **364/364** (run 48935682767); Chromium browser workflow (responsive header 17 viewport/zoom cases, mobile layout, browser smoke, same-URL existing-client v121→v122 service-worker upgrade and axe WCAG 2.2 scan; run 48935682767); CodeQL Actions and JavaScript/TypeScript (run 48935614589); same-repository beta-source policy (run 48935617430); and Cloudflare Pages deployment (check 150508239260). PR #204 remains a release candidate and is not cleared for merge or publication until the remaining source-to-code-to-test review is complete, documented residual risks are accepted by the appropriate clinical owner, and the release decision is explicitly approved. This is not independent clinical validation or sign-off.


### Historical promotion-head evidence — 12 December 2026

At that historical point, beta / PR #204 head was `5b9efc8020f82f6a7f966193a967d448877c88b1`. Exact beta head passed Node.js regression tests 367/367 (runs 48944509824 and 48944504845), Chromium browser workflows including the same-URL v121→v122 service-worker upgrade and axe WCAG 2.2 scan (runs 48944509824 and 48944504845), CodeQL (run 48944505584), same-repository beta-source policy (run 48944509776) and Cloudflare Pages deployment (check 150537104262). This establishes software verification only; it does not expand the scope of the targeted clinical audit or complete the remaining source-to-code-to-test review.



## Historical post-audit update — PR #228

PR #228 (merge commit `93f07448c7b06ca81cb48262d0c1f33ef3a2f695`) strengthens the service-worker upgrade test to preserve the production script URL `/sw.js` while replacing a synthetic v121 worker with the real v122 worker. The test verifies the active controller still references the same script URL, the v116 and v121 caches are retired, the application reloads automatically and the v2.0.1 version pill is present. The test passed on the merged beta head as part of the Chromium workflow. This test-harness change does not modify production service-worker code or clinical logic. Exact merged beta head `93f07448c7b06ca81cb48262d0c1f33ef3a2f695` passed all promotion automation on 12 December 2026: Node.js regression suite **364/364** (run 48935682767); Chromium browser workflow (responsive header 17 viewport/zoom cases, mobile layout, browser smoke, same-URL existing-client v121→v122 service-worker upgrade and axe WCAG 2.2 scan; run 48935682767); CodeQL Actions and JavaScript/TypeScript (run 48935614589); same-repository beta-source policy (run 48935617430); and Cloudflare Pages deployment (check 150508239260). The outstanding clinical, privacy/security and governance gates remain open.

## 11. Current beta-head audit — 13 December 2026

**Historical audit target:** beta at exact SHA `a1d32bdeabfa339643601030d578aebf1f2aaa5c`, after merged PRs #266 and #267. At the time of that audit, PR #204 had not yet been promoted; it was subsequently merged and v2.0.1 was published. See the release record above.

**Current software verification:** 385/385 Node.js tests passed (runs 49079089332 and 49079094256). Chromium responsive/mobile/browser checks, the existing-client same-`/sw.js` service-worker update and axe scan passed in both runs. The service-worker test uses a synthetic v121 client and reads the current and retired cache namespaces from `sw.js`; at this head it verifies v132 activation and retirement of v116, v121 and v131. CodeQL Actions and JavaScript/TypeScript analysis passed (run 49079091281); the same-repository beta-source policy passed (run 49079094223); Cloudflare Pages deployment passed (check 150969834160). These results verify the exact software revision only.

### Confirmed defects corrected

1. **Fenofibrate + rosuvastatin dose ceiling — PR #266.** ACE Supplement 1 Table 3 requires myopathy monitoring and a maximum rosuvastatin dose of 10 mg/day when fenofibrate is co-administered. The prior beta interaction helper applied the monitoring note but omitted the numeric ceiling; TG guidance incorrectly said no rosuvastatin ceiling applied, and tests asserted that incorrect interpretation. PR #266 added the `rosuvastatin|fenofibrate` 10 mg/day rule, preserved the separate gemfibrozil rule, corrected the TG guidance and replaced the false assertions. The shared rule is used by proposed-dose filtering and current-regimen interaction assessment. Source: ACE Supplement 1, Table 3, PDF page 17.
2. **Service-worker upgrade-test drift — PR #267.** The production worker was v132 (retiring v131), while the upgrade test still expected v123 and seeded v122. The test now derives both namespaces from `sw.js`, checks the version increment and verifies the actual current worker transition. The synthetic v121 installed-client fixture remains intentional. The test passed on the exact candidate branch and merged beta head.
3. **Release-metadata assertion drift — PR #268.** A separate regression assertion still pinned the changelog cache version to v128. It now derives the active cache version from `sw.js` and checks that the changelog uses the same version.

### Clinical pathways rechecked

- SG-FRS age range, point allocation and ethnicity lookup; pathway applicability and precedence; ASCVD/FH/DM/CKD target/intensity resolution; DLCN and historical untreated LDL handling; GAC referral separation; DM modifier transitions; TG classification and fibrate routing; Cockcroft–Gault calculation and renal context; rosuvastatin/pitavastatin renal selectors; dialysis suppression; and the selected ACE Table 3 interaction rules.
- The dialysis gate suppresses routine new statin and fibrate selection. Dialysis-specific dose-helper branches are not exposed as routine prescribing options through that gate. Existing regimens remain a specialist-review question; the app does not automatically start or stop therapy.
- No additional confirmed numerical calculation or pathway-precedence defect was identified in these reviewed modules. This does not establish independent clinical validation or that every product-specific dose is suitable for an individual patient.

### Residual clinical workflow and verification gaps

1. No structured ACE Figure 6 muscle-symptom/CK triage, CK threshold state, repeat CK, withdrawal/rechallenge or rhabdomyolysis escalation pathway. The high-intensity intolerance checkbox is not a complete statin-intolerance assessment.
2. No structured hepatic laboratory/result pathway for transaminases, bilirubin or Child-Pugh status; no structured reproductive-status capture for pregnancy, preconception or breastfeeding. Existing reminders do not block medication selection.
3. DM modifiers are captured in aggregate; CKD remains clinician-attested rather than diagnosed from persistent eGFR/ACR data; kidney-transplant history is not a dedicated selector.
4. PCSK9/inclisiran workflow does not represent MOH MAF eligibility, HoFH-specific access criteria or the post-ACG ORION-4 topline evidence as separate states. The app does not select injectable agents or doses.
5. Simvastatin 80 mg duration is not structured; the ACE Table 1/Supplement 1 pravastatin range discrepancy is handled conservatively. The selected interaction checker is not a comprehensive medication-interaction service; simvastatin–diltiazem uses a conservative ceiling because diltiazem dose is not captured.
6. LDL-C/TG software input-range limits still require local laboratory/clinical-owner confirmation. Manual usability review across supported mobile/tablet browsers, formal penetration testing and WCAG conformance certification have not been completed.

### Release disposition

**Historical pre-release disposition (13 December 2026, before publication):** this review did not itself provide independent Singapore lipid-specialist, pharmacist or relevant renal/diabetes review, explicit clinical residual-risk acceptance, or regulatory approval. PR #204 was subsequently promoted and v2.0.1 published; publication does not close those independent-review limitations. This audit is a maintainer code/source review; it is not independent clinical validation, a formal safety case or regulatory assessment.
