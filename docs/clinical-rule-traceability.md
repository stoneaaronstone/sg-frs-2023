# Clinical rule traceability matrix

**Document version:** 1.1  
**Document owner:** Project maintainer  
**Audit date:** 8 December 2026  
**Application release:** v1.9.4  
**Audit status:** Phase 1 source-to-code-to-test mapping completed for SG-FRS-2023 scoring, endpoint limitations, condition precedence and statin-intensity classification. Remaining clinical domains are not yet source-audited.

## 1. Evidence and status conventions

This matrix distinguishes four separate claims:

- **Source verified:** the current primary source and relevant section/table were inspected.
- **Implementation mapped:** the named function or branch was inspected in the audited repository revision.
- **Test mapped:** the named automated test and its assertions were inspected. A test is not an independent clinical gold standard unless its expected result has itself been independently verified.
- **Independent clinical review:** not performed unless an identified reviewer and review record are explicitly recorded.

Line numbers below refer to the repository state at audit baseline `047810cbbdfe178ff594cfb3f232b7b9e966b09d` (PR #107 merge commit). Line numbers must be refreshed when the relevant source changes.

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
- `tests/regression.test.mjs:429-451`: “SG-FRS age-band helper is exposed by the existing calculator module”; includes lower/upper age and non-integer rejection checks.
- `tests/regression.test.mjs:783-846`: “exact patient age maps to the correct SG-FRS age band” and “exact-age changes sync SG-FRS band, but unrelated renders preserve manual band selection”.
- `tests/regression.test.mjs:847-976`: “SG-FRS score tables cover every encoded input combination and ethnicity”, “SG-FRS assessment helper returns the correct risk for every encoded patient-input combination”, “SG-FRS-2023 point allocations and ethnicity-specific risk tables match the official ACE score sheets”, and monotonic risk-table check.
- `tests/regression.test.mjs:916-975` compares all encoded point arrays and risk rows against a separately written expected fixture. The fixture is a regression oracle, not an independently maintained source file.

**Assessment:** Source tables, implementation arrays and regression assertions are mapped. The inclusive ≥7.3 mmol/L UI band is consistent with the rendered official score-sheet tables. The full encoded tables are compared by regression tests; no separate independent recalculation or clinician sign-off is recorded.

### CLN-SGFRS-002 — Supported age range and exact age-band mapping

**Primary source:** SG-FRS-2023 Tables A1 and A3, PDF pages 2 and 4. Age bands run from 20–34 through 75–79.

**Implementation:** `src/sg-frs-calculator.js:102-107` (`getSgFrsAgeBandIndex`); `index.html` age input and age-band synchronisation orchestration.

**Verification:** `tests/regression.test.mjs:429-451` and `:783-846`. The helper rejects ages below 20, above 79 and non-integer ages; exact-age transitions are checked against band selection.

**Assessment:** Mapping and boundary tests are identified. A manual review of every UI entry/keyboard path is outside this automated evidence.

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

**Audit finding STATIN-CODE-001 (non-clinical maintainability):** the `moderateThresholds` object in `src/statin-intensity.js:18-20` declares the `pitavastatin` key twice (first 2, then 1). JavaScript retains the latter value, so the effective threshold is 1 mg and is consistent with ACE Table 1. This is not currently an output defect, but the duplicate property should be removed in a separate code-maintenance change and covered by the existing 1 mg boundary assertion. No runtime change is made by this documentation audit.

**Assessment:** The effective dose thresholds align with ACE Table 1 for the statins represented in this helper. This mapping does not establish that the app offers every dose/formulation in Singapore, nor does it cover product-specific renal restrictions or interactions; those require separate traceability rows.

## 3. Remaining clinical requirements — not yet source-audited

The following entries remain inventory-level mappings only. They must not be represented as fully verified until each has an exact current source section, implementation branch/function, named test and boundary vector reviewed:

| Requirement ID | Topic | Known implementation / tests | Outstanding audit work |
|---|---|---|---|
| CLN-FH-001 | DLCN untreated LDL-C points and categories | `src/dlcn.js`; `tests/dlcn.test.mjs`; regression lines 993–1025 | Verify the accepted DLCN source and exact scoring domains/thresholds; inspect UI interpretation |
| CLN-FH-002 | Possible/suspected versus clinician-confirmed FH | FH state/disclosure/exclusion modules; regression lines 464–508, 1093–1153 | ACE/MOH wording, referral rules, and all override states |
| CLN-GAC-001 | MOH GAC subsidy eligibility | GAC workflow in `index.html`; regression lines 509–554 | Current MOH criteria, report requirements, historic LDL verification and subsidy wording |
| CLN-ASCVD-001 | ACS versus other ASCVD targets | ASCVD rendering branch in `index.html`; regression lines 1299–1302 | Exact Figure 1/target source image and all target qualifiers |
| CLN-LDL-001 | Primary-prevention and FH LDL-C targets | `src/ace-lipid-targets.js`; regression lines 478–508, 750–782 | Map each risk band and FH risk modifier to the exact current ACE figure/table |
| CLN-STATIN-002 | Selected interaction prompts | `src/statin-interactions.js`; regression suite | Match each prompt to ACE Supplement 1 and local product information; preserve limited-checker disclaimer |
| CLN-RENAL-001 | Cockcroft–Gault CrCl | `src/cockcroft-gault.js`; regression lines 1026–1083 | Verify equation, unit conversion, sex coefficient, weight convention and boundary vectors against source |
| CLN-RENAL-002 | Rosuvastatin renal/Asian dosing | `src/rosuvastatin-renal.js`; `tests/rosuvastatin-renal.test.mjs`; regression lines 1084–1092 | ACE supplement and current Singapore product information, including all dose limits |
| CLN-RENAL-003 | Pitavastatin renal dosing | `src/pitavastatin-renal.js`; `tests/pitavastatin-renal.test.mjs` | Reconcile ACE renal supplement and local product information at every CrCl boundary |
| CLN-DIALYSIS-001 | Dialysis-specific pathway | `src/dialysis-ckd-state.js`, renal selectors and regression lines 1313–1353 | Separate ACE dialysis evidence from product-specific contraindications; independent renal/pharmacist review |
| CLN-TG-001 | TG classification and referral thresholds | `src/triglyceride-assessment.js`; regression lines 392–410, 615–635 | Map ACE Recommendation 8 and distinguish >4.5 from ≥10 mmol/L wording and local referral threshold |
| CLN-TG-002 | Fibrate selection and renal safeguards | `src/triglyceride-decision-router.js`; regression lines 366–390, 636–694 | Product-specific NDF formulation, dose, contraindication and renal adjustment review |

## 4. Change-impact and completion rules

For each remaining row, record the exact source title, issuing body, version/date, access date, section/table/figure, exact threshold and qualifier, implementation function/branch, named test and boundary vectors, discrepancy disposition, and independent reviewer disposition where applicable.

When a source or clinical rule changes, identify all affected requirements, code, tests, hazards, UI wording and release records. If no impact is found, record the rationale. Refresh source line numbers whenever implementation files change.

## 5. Overall conclusion

Phase 1 provides detailed source-to-code-to-test traceability for the SG-FRS scoring tables and endpoint, pathway precedence, and statin-intensity classification. Other rows remain explicitly incomplete. No independent clinician or pharmacist sign-off, formal clinical validation, regulatory conformity or clinical deployment approval is claimed.
