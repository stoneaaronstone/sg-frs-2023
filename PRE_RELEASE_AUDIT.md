## 3 December 2026 — repository icon asset cleanup

- Removed the obsolete blue ECG-heart SVG files from production and archived preview directories, including icon.svg, icon-maskable.svg, and the redundant favicon.svg wrapper.
- Production favicon, Apple touch icon and manifest now reference only the current PNG artwork (icon-192.png, icon-512.png).
- Removed SVG icon references from production and preview HTML, manifests and service-worker precache/allowlists.
- Bumped the production service-worker cache to v35. Regression tests assert that legacy SVG files are absent and that only current PNG assets are referenced.
- This is an asset/deployment maintenance change only; no clinical logic, calculations, thresholds or recommendations changed. Physical browser-tab verification remains outstanding.

## 3 December 2026 — v1.9.3 PWA icon refresh

- Versioned all manifest icon URLs (icon-192.png, icon-512.png, icon.svg, icon-maskable.svg) and the favicon / Apple touch icon URLs with ?v=1.9.3 to invalidate stale icon metadata and browser caches.
- Updated service-worker precache URLs and bumped cache from v32 to v33. App version is v1.9.3.
- No clinical calculation, pathway, threshold, treatment recommendation or patient-data handling changed.
- Existing Android PWA icon refresh is browser / launcher dependent and may require confirmation. Existing iOS Home Screen icons may require removal and re-addition; users should be warned that reinstalling can reset locally stored preferences.
- This maintenance patch is not a substitute for testing fresh and existing installations on physical Android and iOS devices.

## 3 December 2026 — CI / Pages deployment maintenance

- Replaced the legacy Pages build/deployment pipeline with `.github/workflows/deploy.yml`, a static-site deployment triggered by pushes to `main` (plus manual dispatch).
- Deployment uses `actions/checkout@v5`, `actions/upload-pages-artifact@v5` and `actions/deploy-pages@v5`; regression CI uses Node.js 24.
- The deploy step sets `NODE_OPTIONS=--disable-warning=DEP0040` to suppress the specific Node.js `punycode` deprecation warning emitted by the current bundled dependency in `actions/deploy-pages`. This is a narrowly scoped warning suppression, not a fix to the upstream dependency. All other warning codes remain visible.
- Verified commit: `64d67cf0bc8b38a399ee994a2c4cd49b2421bcec`. GitHub Pages deployment run [47052918321](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47052918321) and regression run [47052918388](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47052918388) both completed successfully.
- Scope: repository automation and deployment only. No clinical logic, calculation, threshold, treatment recommendation, or application version was changed. This CI result is not evidence of independent clinical validation.

## v1.9.2 patch audit — 3 December 2026

- Moved the historical LDL-C panel into the treatment-status panel, directly after the treated / untreated selector. Existing input IDs, values, untreated confirmation and MOH GAC verification logic are retained.
- The renal guidance box now renders only when it contains actual renal guidance. Current-regimen interaction warnings remain in the interaction panel and are not suppressed.
- The simvastatin–amlodipine 20 mg/day ceiling and 40 mg dose-exceeded warning are unchanged. No medication safety override, SG-FRS calculation, target, DLCN rule or ACE treatment threshold was changed.
- Regression coverage added for DOM ordering and empty renal guidance suppression. Service-worker cache bumped to v31.
- Release status: source and regression CI must pass; live Pages deployment must be independently confirmed before describing v1.9.2 as live.

# Release audit report — v1.9.0

**Audit date:** 3 December 2026 (Singapore time)  
**Audited application source:** v1.9 code carried into `v1.9-rc` (root `index.html` commit `959d14d0089bc33a2f4f5f3e7e25b0ec699bd126`)  
**Branch:** `v1.9-rc` (created from current `main` to avoid the divergent `v1.9-dev` history)  
**Purpose:** Final release verification record; not a clinical endorsement.

## Overall disposition

**Integrated release automated software gate: PASS.** The exact merged `main` commit reports **126 tests passed, 0 failed** on post-merge run [47046066377](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47046066377). This combines the 119 v1.9 application/regression tests with 7 preview deployment checks. The SG-FRS calculation helper was exercised across all **24,000 encoded combinations** (8,000 combinations of sex, age band, TC, HDL, smoking, BP treatment and SBP, multiplied by the three supported ethnicity tables).

**Release disposition: v1.9.0 merged to `main` and deployed through GitHub Pages.** No unresolved critical/high-severity defect was identified within the tested code paths after the fixes below. This project does not make independent clinician sign-off or an HSA determination a software-release gate. The exact merged commit passed post-merge regression CI. The existing source register and attribution remain part of the release documentation. Maintainer-reported Android/iOS acceptance is recorded below. This audit does not make a legal or regulatory classification claim.

## v1.9.1 post-release polish audit

**Changes:** The initial LDL-C recommendation markup now starts in an explicit incomplete state rather than displaying a lifestyle-first <3.4 mmol/L target before assessment. Cockcroft–Gault helper labels now refer to Step 1. The single shared CrCl calculator is prioritised in the Step 6 plan/safety host when a selected or current statin has renal-dose considerations; it remains available in Step 7 for fibrate initiation when no statin CrCl context takes priority.

**Safety / scope:** This is presentation and workflow prioritisation only. It does not change target calculation, medication selection, renal thresholds or the optional/non-blocking status of CrCl. There remains exactly one CrCl calculator and one shared input/state set.

**Regression coverage added:** Initial pending recommendation state, corrected step references, shared calculator uniqueness, and Step 6 statin-context priority. The updated test suite and production deployment must pass before this patch is considered complete.

## Authoritative references checked

1. **ACE Clinical Guideline:** [Lipid management: focus on cardiovascular risk ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/) — current webpage last updated 4 August 2026; risk stratification, LDL-C targets, statin intensity, ASCVD/FH, DM/CKD, primary prevention and TG guidance.
2. **ACE Supplement 1:** [Lipid-lowering medications in Singapore](https://www.ams.edu.sg/view-pdf.aspx?file=media%5C7526_fi_25.pdf&ofile=ACG+Lipids_25+March.pdf#page=15) — formulation-specific statin/fenofibrate dosing and renal cautions; Supplement 1 Table 3 interaction pairs.
3. **Official SG-FRS-2023 score sheets:** sex-specific and ethnicity-specific point allocations and risk lookup tables (Chinese, Malay and Indian).
4. **MOH Circular No. 36/2025 and Circular No. 53/2025 Annex F:** [MOH FAQ and referral criteria](https://isomer-user-content.by.gov.sg/7/89bcba50-139c-4741-88c3-abd6ed3ae8a5/MOH%20Cir%2057_2025%20Annexes%20Key%20Amendments%20to%20the%20Moratorium%20on%20Genetic%20Testing%20and%20Insurance.pdf#page=14) — separates clinical FH suspicion (>4.9 mmol/L) from GAC referral threshold (≥5.5 mmol/L), and permits historical results when clearly documented on an objective report.
5. **Current MOH subsidy list:** [Subsidies for Genetic Tests](https://www.moh.gov.sg/managing-expenses/schemes-and-subsidies/genetic-testing/subsidies-for-genetic-tests/) — last updated 25 November 2026; FH proband testing threshold ≥5.5 mmol/L.
6. **HSA GL-07 Revision 2 (July 2025):** [SaMD risk classification and CDSS qualification](https://www.hsa.gov.sg/docs/default-source/hprg-mdb/guidance-documents-for-medical-devices/gl-07-r2-guidelines-risk-classification-samd-cdss-%282025-jul%29-pub.pdf?sfvrsn=8c274e85_1) — regulatory context only; no formal classification determination has been obtained for this app.

## Simulation and verification coverage

### SG-FRS-2023 calculation
- Exercised the pure calculator helper for every encoded combination: 2 sexes × 10 age bands × 5 TC bands × 4 HDL bands × 2 smoking states × 2 BP-treatment states × 5 SBP bands × 3 ethnicity tables = **24,000 assessments**.
- Compared calculated point totals and risk strings with the encoded official ACE point tables and ethnicity-specific risk lookup rows.
- Checked score clamping, risk-tier boundaries and the distinction between 10-year coronary risk and total ASCVD risk.
- Unsupported or mixed ethnicity is not silently mapped to a proxy table.

### Clinical routing and LDL-C thresholds
Representative pathway simulations and source assertions cover:
- Established ASCVD, including required ACS versus other-ASCVD subtype selection; target <1.4 mmol/L after ACS and <1.8 mmol/L for other established ASCVD.
- FH, DM, non-dialysis CKD, dialysis-dependent CKD, severe untreated LDL-C and SG-FRS primary-prevention groups.
- Precedence when conditions coexist: ASCVD → FH → DM → CKD → severe LDL-C / primary prevention as applicable.
- Primary-prevention targets: >20% → <1.8; 10–20% → <2.6; 5–<10% and <5% → <3.4 mmol/L.
- DM target/intensity split (additional DM-specific risk factors or CKD versus uncomplicated DM); CKD moderate-intensity pathway; dialysis individualisation.
- Severe LDL-C screening strictly >4.9 mmol/L; exact equality to an LDL-C target is distinguished from above-target and below-target values.
- LDL-C input validation (0.2–20 mmol/L) before FH/GAC threshold assessment.

### FH and MOH GAC pathway
- DLCN LDL-C scoring boundaries and category thresholds, unassessed-domain handling, pathogenic/likely pathogenic variant scoring, and no scoring of VUS/benign variants.
- Minimum known DLCN score ≥3 routes to FH management consideration, without equating that pathway flag with a confirmed FH diagnosis.
- FH LDL-C target resolver tests age 40 versus 41, additional risk factors, missing age, incomplete risk assessment and invalid ages.
- Clinical FH suspicion threshold >4.9 mmol/L is separate from MOH GAC threshold ≥5.5 mmol/L.
- Current treated/untreated and historical GAC-eligible results; historical eligibility requires objective report verification.
- Invalid/out-of-range LDL-C values cannot qualify for the GAC threshold.

### Statin treatment and renal-dose logic
- Representative patient scenarios cover ASCVD, FH, DM, CKD, high/intermediate/borderline/low SG-FRS risk and severe LDL-C.
- Moderate-intensity ACE pathways do not automatically escalate atorvastatin or rosuvastatin into high-intensity doses.
- Ezetimibe add-on and selected ASCVD/FH PCSK9/inclisiran consideration thresholds are tested.
- Rosuvastatin: CrCl is optional in the UI; known CrCl <30 mL/min stops routine titration and prompts contraindication review; CrCl 30–59 mL/min caps the routine dose at 20 mg/day; Asian-patient 5 mg starting / routine maintenance up to 20 mg / >20 mg caution is displayed.
- Pitavastatin: exact ACE renal band 15–60 mL/min is applied, including CrCl 15–29; only CrCl <15 is outside that dosing band.
- Lovastatin, pravastatin and other represented renal cautions; Cockcroft–Gault calculation, unit conversion, input invalidation and CrCl boundaries.
- All 31 represented ACE Supplement 1 Table 3 interaction pairs are checked for presence and selected high-risk/avoid behaviours. This is not a comprehensive medication-interaction checker.

### Triglyceride / fenofibrate
- TG thresholds tested immediately below, at and above 1.7, 4.5 and 10 mmol/L.
- Explicit clinician decision after secondary-cause/lifestyle review before considering fenofibrate.
- CrCl is optional and non-blocking in the tool; blank CrCl produces an explicit renal-assessment caveat.
- Fenofibrate renal boundaries: <30 mL/min contraindicated; 30–59 mL/min 100 mg standard capsule if available (otherwise not recommended); ≥60 mL/min shows formulation-specific examples with local product-information caveats.
- TG ≥10 mmol/L routes to specialist assessment rather than automated dose selection.

### Technical and PWA checks
- The pre-merge production-branch regression suite passed **34/34** (run [47041647544](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47041647544)).
- JavaScript and service-worker syntax; regression tests for reset, invalid input, stale dose selection, duplicate listener regressions, FH disclosure state, medication interactions and stale CrCl invalidation.
- Manifest references real icon files; PNG headers and dimensions verified as 192×192 and 512×512; SVG any/maskable assets retained.
- All declared icons are included in the service-worker shell cache; release cache version is v29.
- Service-worker code was statically reviewed for install precache, activation cleanup, network-first app-shell refresh and cached offline fallback.
- Theme regression coverage verifies System as the default, explicit Light/Dark overrides, local preference persistence and system appearance changes; mobile theme control is compact at narrow viewport widths.
- Preview deployment completed successfully (Pages run [47041645604](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47041645604)).
- **Maintainer-reported device acceptance:** on 3 December 2026, the maintainer confirmed that the installed app works on both Android and iOS. Device models, OS/browser versions and individual offline test steps were not recorded; this is recorded as user-performed acceptance, not an independently observed test.

## Defects found and corrected during this audit

1. **Moderate-intensity over-escalation:** atorvastatin 20 mg or rosuvastatin 10 mg could be automatically escalated into high-intensity doses even when ACE called for moderate intensity. The optimisation ceiling is now intensity-specific.
2. **Pitavastatin renal boundary:** CrCl 15–29 mL/min was incorrectly grouped with values below the ACE dosing band. The exact 15–60 mL/min band is now applied.
3. **Known rosuvastatin contraindication:** a current rosuvastatin regimen with CrCl <30 mL/min could still enter routine titration. Routine titration now stops and a contraindication / alternative-treatment review is shown.
4. **GAC invalid input:** historical LDL-C above the accepted input range could trigger the numerical GAC threshold. Current and historical LDL-C values are now range-validated first.
5. **Target equality wording:** exact equality is now labelled “at threshold”; the tool states that the target is strictly below that value.
6. **PWA manifest compatibility:** standard 192×192 and 512×512 PNG icons are declared and precached alongside the SVG icons.
7. **Documentation drift:** README, source register and changelog were reconciled with the FH routing, optional/non-blocking TG CrCl workflow, intensity-specific titration and PWA cache version.
8. **Appearance preference:** Added System/Light/Dark appearance selection, local persistence for explicit overrides, live system-theme tracking and compact mobile control; 119-test suite passes.

## Remaining release-preparation checks

- [x] Source-to-code comparison completed for the encoded SG-FRS tables (ACE score-sheet Tables A1–A4), ACE lipid targets and pathway thresholds, FH/DLCN and MOH GAC criteria, statin intensity/renal boundaries (ACE Supplement 1 Table 2), all 31 represented ACE Supplement 1 Table 3 interaction pairs, and TG/fenofibrate guidance (ACE Recommendation 8 and Supplement 1). Boundary and pathway evidence is recorded above and in `tests/regression.test.mjs`.
- [x] Maintainer reports successful installed-app checks on Android and iOS on 3 December 2026. Exact device/OS/browser versions and individual offline acceptance steps were not recorded. The maintainer should re-run the offline/service-worker update sequence after the final merge if the production service-worker scope/cache changes.
- [x] Release PR [#2](https://github.com/stoneaaronstone/sg-frs-2023/pull/2) is based on current `main`, has no merge conflicts (`mergeable_state: clean`), and its exact head passed **126/126** tests in the pull-request CI run [47044255382](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47044255382).
- [x] Source provenance documented: SG-FRS numerical values are referenced to the official ACE-hosted score sheets; lipid and renal rules to ACE ACG/Supplement 1; FH/GAC criteria to current MOH material; fenofibrate formulation caveats to current Singapore NDF product information. The app encodes numeric facts in its own logic/UI and does not reproduce source PDF artwork, logos or diagrams; icons are project-created SVG/PNG assets. Source attribution is retained. This is a provenance record, not a legal opinion or licence grant.
- [x] Fenofibrate formulation cautions cross-checked against the current ACE Supplement 1 PDF and MOH National Drug Formulary product pages for EP-FENO 145 mg and TROLATE 100 mg (reviewed 3 December 2026). The app deliberately does not present a universal 100 mg dosing frequency; product-specific inserts and institutional formularies remain controlling. Rosuvastatin and other statin-specific prompts are cross-referenced to ACE Supplement 1; confirm the exact dispensed product insert in individual care.
- [x] Rebuilt `v1.9-rc` from current `main` (rather than force-merging the divergent development history), preserving the 119 application regression tests and 7 current preview deployment checks. Integrated suite: **126/126 passed** [run 47044255382](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47044255382).

**Not project release gates:** independent clinician sign-off and a formal HSA classification determination are not prerequisites defined by this project for preparing its independent clinician-facing reference-tool release. The tool must continue to state its intended audience, limitations, source citations and requirement for clinicians to verify outputs against current authoritative guidance and individual patient context. This statement is not a legal determination of regulatory status.

## Conclusion

The **v1.9 development candidate passes its automated software gate within the tested scope (119/119)**. The discrete SG-FRS input space has been exhaustively exercised across all 24,000 encoded combinations, and the test suite includes representative synthetic patient-pathway simulations covering condition precedence, target/intensity selection, renal boundaries, FH/GAC distinctions, interaction prompts and TG/fenofibrate logic. The preview deployment completed successfully. These results support release-candidate preparation but do not prove that every possible patient combination is represented or guarantee an appropriate outcome in every individual case.

**Disposition: v1.9 release candidate integration checks PASS.** The clean integration branch is based on current `main`; source-to-code comparisons, current fenofibrate product-information checks and maintainer-reported Android/iOS acceptance are recorded. The integrated 126-test suite is green. Production application code remains unchanged until the release PR is merged.
