# Clinical rule traceability matrix

**Document version:** 1.0  
**Document owner:** Project maintainer  
**Last reviewed:** 7 December 2026  

**Status:** initial implementation-derived matrix; source-level verification is not complete  
**Application release:** v1.9.4  
**Purpose:** connect selected clinical requirements to authoritative sources, implementation locations and automated verification.

## 1. How to read this matrix

The matrix records the current known relationship between the requirement, source family, code and tests. It is not a claim that every line of code has been independently clinically reviewed.

- **Source identified** means a relevant primary source is listed in `SOURCES.md`.
- **Implementation mapped** means a current source file has been inspected and identified.
- **Automated coverage mapped** means one or more test files cover relevant behaviour.
- **Independent review** remains outstanding unless a separate reviewer and evidence record are explicitly identified.

Exact source section/table and line-level implementation mappings must be completed during the detailed clinical source audit. Do not infer a precise citation from a broad guideline landing page.

## 2. Traceability matrix

| Requirement ID | Clinical rule / behaviour | Primary source to verify | Implementation location | Verification location | Status / gap |
|---|---|---|---|---|---|
| CLN-SGFRS-001 | SG-FRS point allocation and ethnicity-specific risk lookup | Official SG-FRS-2023 score sheet; see `SOURCES.md` | `src/sg-frs-calculator.js` | `tests/regression.test.mjs` | Code and broad tests mapped; independent source re-audit outstanding |
| CLN-SGFRS-002 | SG-FRS supported age range and age-band mapping | Official SG-FRS-2023 score sheet | `src/sg-frs-calculator.js` | Regression suite | Exact boundary tests present; source citation granularity to complete |
| CLN-SGFRS-003 | CHD endpoint and limitation versus total ASCVD/stroke | Official SG-FRS material | App messaging; `docs/clinical-workflow.md` | Regression suite | Limitation asserted in app/docs; source wording review required |
| CLN-FH-001 | DLCN untreated LDL-C points and category boundaries | ACE lipid guidance / accepted DLCN source as registered | `src/dlcn.js` | `tests/dlcn.test.mjs`, regression suite | Implementation and boundaries mapped; domain-level source citations to complete |
| CLN-FH-002 | Distinguish possible/suspected FH from clinician-confirmed diagnosis | ACE guidance and MOH GAC programme material | `src/fh-assessment-state.js`, `src/fh-disclosure-state.js`, `src/exclusion-status-resolver.js` | Regression suite; Chromium FH-routing scenario | State and regression coverage mapped; independent clinical review outstanding |
| CLN-GAC-001 | MOH GAC eligibility is separate from clinical FH diagnosis | MOH GAC source in `SOURCES.md` | Application GAC workflow in `index.html` | Regression suite | Threshold/eligibility tests present; exact current programme criteria recheck required |
| CLN-PATH-001 | Condition-first pathway precedence | ACE lipid guidance | `src/lipid-pathway-resolver.js`, `src/sg-frs-applicability-resolver.js` and application orchestration | Resolver tests, regression suite and Chromium pathway scenario | Precedence tests mapped; confirm complete branch ordering against current ACE |
| CLN-ASCVD-001 | ACS and other ASCVD use distinct target pathways | ACE ACG lipid guidance, target figure/table | Application orchestration and target rendering | Regression suite and Chromium ASCVD subtype scenario | Behaviour test mapped; exact source citation and full target audit outstanding |
| CLN-LDL-001 | Primary-prevention target bands and FH target conditions | ACE ACG lipid guidance | `src/ace-lipid-targets.js` and application workflow | Regression suite | Helper mapped; source-to-branch verification outstanding |
| CLN-STATIN-001 | Statin intensity classification and intolerance handling | ACE ACG statin-intensity table | `src/statin-intensity.js`, current/proposed dose modules | `tests/statin-intensity.test.mjs`, regression suite | Mapped; exact drug/dose table review remains required |
| CLN-STATIN-002 | Selected interaction prompts and dose limits | ACE Supplement 1 and exact local product information where applicable | `src/statin-interactions.js` | Regression suite | Explicitly selected subset only; not a comprehensive interaction checker |
| CLN-RENAL-001 | Cockcroft–Gault CrCl calculation and renal bands | ACE renal supplement and relevant local product information | `src/cockcroft-gault.js` | Regression suite | Exact arithmetic/boundary tests mapped; independent formula/source review outstanding |
| CLN-RENAL-002 | Rosuvastatin renal and Asian dosing prompts | ACE renal supplement and Singapore product information | `src/rosuvastatin-renal.js`, `src/statin-renal-dose-selector.js` | `tests/rosuvastatin-renal.test.mjs`, regression suite | Tests mapped; source/product-version audit outstanding |
| CLN-RENAL-003 | Pitavastatin renal handling | ACE renal supplement and exact Singapore product information | `src/pitavastatin-renal.js`, `src/statin-renal-dose-selector.js` | `tests/pitavastatin-renal.test.mjs`, regression suite | Tests mapped; reconcile ACE and product-specific restrictions explicitly |
| CLN-DIALYSIS-001 | Dialysis-specific routing must not apply ordinary non-dialysis CrCl bands | ACE guidance and exact Singapore product information | `src/dialysis-ckd-state.js`, renal selectors and application workflow | Regression suite and Chromium pathway scenario | State/routing tests mapped; independent renal/pharmacist review outstanding |
| CLN-TG-001 | TG classification boundaries | ACE lipid guidance | `src/triglyceride-assessment.js` | Regression suite | Classification tests mapped; source section mapping outstanding |
| CLN-TG-002 | High/severe TG decision sequence and renal context | ACE lipid guidance and exact NDF product information | `src/triglyceride-decision-router.js`, application workflow | Regression suite | Routing tests mapped; formulation-specific review outstanding |
| SYS-PWA-001 | Required app-shell assets must cache before worker activation | Project service-worker design requirement | `sw.js` | `tests/service-worker-install.test.mjs` | Automated installation contract mapped |
| SYS-PRIV-001 | QR share encodes public app URL only and is generated locally | Application implementation and privacy notice | Share implementation in `index.html` | Chromium browser smoke and regression suite | QR behaviour tested; broader data-flow verification remains a separate task |

## 3. Required completion fields

For each clinical row, the detailed audit must add:

1. exact source title, issuing body, version/date and access date;
2. precise section, table, figure or recommendation number;
3. verbatim threshold/qualifier transcription in a controlled working record where necessary;
4. exact implementation function(s), not merely the file name;
5. test name(s), input vector, expected result and boundary cases;
6. discrepancy assessment and resolution reference;
7. independent reviewer role, date and disposition when performed.

## 4. Change-impact rule

When a source or clinical rule changes, identify all affected requirement IDs, code locations, tests, hazards, user-facing wording and release records. If no impact is found, record why. Do not update only the source register while leaving the implementation traceability stale.

## 5. Current conclusion

This is an initial traceability skeleton based on repository inspection. It is useful for directing the audit, but it is not yet a complete bidirectional traceability matrix. Source-level and independent clinical verification remain outstanding.
