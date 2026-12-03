# Pre-release audit report — v1.9-dev

**Audit date:** 3 December 2026 (Singapore time)  
**Branch:** `v1.9-dev`  
**Purpose:** Pre-release verification; this is not a production release or clinical endorsement.

## Overall disposition

**Automated software gate: PASS.** The latest completed run on the audited application logic reports **117 tests passed, 0 failed**. The SG-FRS calculation helper was also exercised across all **24,000 encoded combinations** (8,000 combinations of sex, age band, TC, HDL, smoking, BP treatment and SBP, multiplied by the three supported ethnicity tables).

**Release disposition: NOT YET APPROVED FOR PUBLIC CLINICAL RELEASE.** No unresolved critical/high-severity defect was identified within the tested code paths after the fixes below. However, independent clinician sign-off, real-device/browser acceptance, HSA qualification review and data-provenance/licensing confirmation remain open release gates. Automated tests do not establish clinical validity or regulatory status.

## Authoritative references checked

1. **ACE Clinical Guideline:** [Lipid management: focus on cardiovascular risk ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/) — current webpage last updated 4 August 2026; includes risk stratification, LDL-C targets, statin intensity, ASCVD/FH, DM/CKD, primary prevention and TG guidance.
2. **ACE Supplement 1:** [Lipid-lowering medications in Singapore](https://www.ams.edu.sg/view-pdf.aspx?file=media%5C7526_fi_25.pdf&ofile=ACG+Lipids_25+March.pdf#page=15) — formulation-specific statin/fenofibrate dosing and renal cautions; Supplement 1 Table 3 interaction pairs.
3. **Official SG-FRS-2023 score sheets:** sex-specific and ethnicity-specific point allocations and risk lookup tables (Chinese, Malay and Indian).
4. **MOH Circular No. 36/2025 and Circular No. 53/2025 Annex F:** [MOH FAQ and referral criteria](https://isomer-user-content.by.gov.sg/7/89bcba50-139c-4741-88c3-abd6ed3ae8a5/MOH%20Cir%2057_2025%20Annexes%20Key%20Amendments%20to%20the%20Moratorium%20on%20Genetic%20Testing%20and%20Insurance.pdf#page=14) — separates clinical FH suspicion (>4.9 mmol/L) from GAC referral threshold (≥5.5 mmol/L), and permits historical results when clearly documented on an objective report.
5. **Current MOH subsidy list:** [Subsidies for Genetic Tests](https://www.moh.gov.sg/managing-expenses/schemes-and-subsidies/genetic-testing/subsidies-for-genetic-tests/) — last updated 25 November 2026; FH proband testing threshold ≥5.5 mmol/L.
6. **HSA GL-07 Revision 2 (July 2025):** [SaMD risk classification and CDSS qualification](https://www.hsa.gov.sg/docs/default-source/hprg-mdb/guidance-documents-for-medical-devices/gl-07-r2-guidelines-risk-classification-samd-cdss-%282025-jul%29-pub.pdf?sfvrsn=8c274e85_1) — regulatory context only; no formal classification determination has been obtained for this app.

## Simulation and verification coverage

### 1. SG-FRS-2023 calculation

- Exhaustively evaluated the pure calculator helper for every encoded combination: 2 sexes × 10 age bands × 5 TC bands × 4 HDL bands × 2 smoking states × 2 BP-treatment states × 5 SBP bands × 3 ethnicity tables = **24,000 assessments**.
- Compared calculated point totals and returned risk strings with the encoded official ACE point tables and ethnicity-specific risk lookup rows.
- Checked score clamping at table limits, risk-tier boundaries and the distinction between 10-year coronary risk and total ASCVD risk.
- The app does not proxy unsupported or mixed ethnicity to a supported table.

### 2. Clinical routing and LDL-C thresholds

Representative pathway simulations and source assertions cover:
- Established ASCVD, including the required ACS versus other-ASCVD subtype selection; target <1.4 mmol/L after ACS and <1.8 mmol/L for other established ASCVD.
- FH, DM, non-dialysis CKD, dialysis-dependent CKD, severe untreated LDL-C and SG-FRS primary-prevention risk groups.
- Precedence when multiple conditions coexist: ASCVD → FH → DM → CKD → severe LDL-C / primary prevention as applicable.
- Primary-prevention targets: >20% → <1.8; 10–20% → <2.6; 5–<10% and <5% → <3.4 mmol/L.
- DM target/intensity split (additional DM-specific risk factors or CKD versus uncomplicated DM); CKD moderate-intensity pathway; dialysis individualisation.
- Severe LDL-C screening strictly >4.9 mmol/L; exact equality to an LDL-C target is distinguished from both above-target and below-target values.
- LDL-C input validation (0.2–20 mmol/L) before FH/GAC threshold assessment.

### 3. FH and MOH GAC pathway

- DLCN LDL-C scoring boundaries and category thresholds, unassessed-domain handling, pathogenic/likely pathogenic variant scoring, and no scoring of VUS/benign variants.
- Minimum known DLCN score ≥3 routes to FH management consideration, while clearly not equating the score with a confirmed diagnosis.
- FH LDL-C target resolver tests age 40 versus 41, additional risk factors, missing age, incomplete risk assessment and invalid ages.
- Clinical FH suspicion threshold >4.9 mmol/L is separate from the MOH GAC threshold ≥5.5 mmol/L.
- Current treated/untreated and historical GAC-eligible results; historical eligibility requires objective report verification.
- Invalid/out-of-range LDL-C values cannot qualify for the GAC threshold.

### 4. Statin treatment and renal-dose logic

- Representative patient scenarios cover ASCVD, FH, DM, CKD, high/intermediate/borderline/low SG-FRS risk and severe LDL-C.
- Treatment optimisation tests distinguish high-intensity pathways from moderate-intensity pathways. Moderate-intensity pathways do not automatically escalate atorvastatin or rosuvastatin into high-intensity doses.
- Ezetimibe add-on and selected ASCVD/FH PCSK9/inclisiran consideration thresholds are tested.
- Rosuvastatin: CrCl is optional in the UI; known CrCl <30 mL/min stops routine titration and prompts contraindication review; CrCl 30–59 mL/min caps the routine dose at 20 mg/day; Asian-patient 5 mg starting / routine maintenance up to 20 mg / >20 mg caution is displayed.
- Pitavastatin: exact ACE renal band 15–60 mL/min is applied, including CrCl 15–29; only CrCl <15 is outside that dosing band.
- Lovastatin, pravastatin and other represented renal cautions; Cockcroft–Gault calculation, unit conversion, input invalidation and CrCl boundaries.
- All 31 represented ACE Supplement 1 Table 3 interaction pairs are checked for presence and selected high-risk/avoid behaviours. This is not a comprehensive medication-interaction checker.

### 5. Triglyceride / fenofibrate

- TG thresholds tested immediately below, at and above 1.7, 4.5 and 10 mmol/L.
- Explicit clinician decision after secondary-cause/lifestyle review before considering fenofibrate.
- CrCl is optional and non-blocking in the tool; blank CrCl produces an explicit renal-assessment caveat.
- Fenofibrate renal boundaries: <30 mL/min contraindicated; 30–59 mL/min 100 mg standard capsule if available (otherwise not recommended); ≥60 mL/min shows formulation-specific examples with local product-information caveats.
- TG ≥10 mmol/L routes to specialist assessment rather than automated dose selection.

### 6. Technical and PWA checks

- JavaScript and service-worker syntax; regression tests for reset, invalid input, stale dose selection, duplicate listener regressions, FH disclosure state, medication interactions and stale CrCl invalidation.
- Manifest references real icon files; PNG headers and dimensions verified as 192×192 and 512×512; SVG any/maskable assets retained.
- All declared icons are included in the service-worker shell cache; development cache version is v28.
- Service-worker code was statically reviewed for install precache, activation cleanup, network-first app-shell refresh and cached offline fallback.

## Defects found and corrected during this audit

1. **Moderate-intensity over-escalation:** treated atorvastatin 20 mg or rosuvastatin 10 mg could be automatically escalated into high-intensity doses even when the ACE pathway called for moderate intensity. The optimisation ceiling is now intensity-specific.
2. **Pitavastatin renal boundary:** CrCl 15–29 mL/min was incorrectly grouped with values below the ACE dosing band. The exact 15–60 mL/min band is now applied.
3. **Known rosuvastatin contraindication:** a current rosuvastatin regimen with CrCl <30 mL/min could still enter routine titration. Routine titration now stops and a contraindication / alternative-treatment review is shown.
4. **GAC invalid input:** historical LDL-C above the accepted input range could trigger the numerical GAC threshold. Current and historical LDL-C values are now range-validated first.
5. **Target equality wording:** exact equality is now labelled “at threshold”; the tool states that the target is strictly below that value.
6. **PWA manifest compatibility:** standard 192×192 and 512×512 PNG icons are now declared and precached alongside the SVG icons.
7. **Documentation drift:** README, source register and changelog were reconciled with the final FH routing, optional/non-blocking TG CrCl workflow, intensity-specific titration and PWA cache version.

## Remaining release gates

- [ ] Independent clinician review and sign-off of the actual displayed outputs using representative synthetic patient cases, especially FH/DLCN routing, DM/CKD intensity, dialysis, rosuvastatin/pitavastatin renal boundaries, fenofibrate formulation choice and interactions.
- [ ] Browser acceptance on current desktop Chrome/Edge/Firefox/Safari where available.
- [ ] Real iOS Safari and Android Chrome installed-PWA acceptance: first install, icon rendering, online/offline transition, offline launch after successful precache, service-worker update from the previous cache and recovery after reconnecting.
- [ ] Confirm HSA GL-07 R2 qualification for the app's exact intended use; do not assume non-medical-device status merely because ACE/MOH guidelines are referenced.
- [ ] Confirm provenance and permitted use of SG-FRS numerical data and all third-party assets/materials before distribution.
- [ ] Verify current Singapore product availability and exact product information for fenofibrate formulations and any statin products represented.
- [ ] Only after the above: bump the app from development-preview metadata to a release version, prepare release notes, update the production branch and create a version tag.

## Conclusion

The **v1.9 development candidate passes the automated software gate within the tested scope**. The discrete SG-FRS input space has been exhaustively exercised, and representative clinical pathway / threshold scenarios have regression coverage. This is not proof that every possible patient combination is safe or that the app is clinically validated.

**Do not publish v1.9 as a clinical release yet.** The remaining blockers are independent clinical sign-off, target-device acceptance, HSA qualification review and data-use/provenance confirmation. Production has not been changed by this audit.
