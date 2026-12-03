# v1.9.3 release audit and verification record

**Project:** SG-FRS-2023 Clinical Calculator  
**Released version:** v1.9.3  
**Assessment date:** 3 December 2026 (Singapore time)  
**Latest published release:** v1.9.3  
**Release commit:** `366af659951cccec2370cf2ebb21f08adb92686a`; regression run [47100988669](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47100988669) passed and Pages deployment run [47100988583](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47100988583) succeeded on this exact commit. Published stable tag: `v1.9.3`.  
**Purpose:** provide a traceable engineering and clinical-source verification record. This is not an independent clinical endorsement, regulatory determination or guarantee of defect-free software.

## 1. Executive disposition

**Status: v1.9.3 PUBLISHED — verification evidence and limitations recorded**

The v1.9 development cycle has undergone extensive source-to-implementation analysis, calculation checks, rule-level comparison against Singapore clinical guidance, synthetic patient-scenario testing, boundary testing and iterative regression testing. Expected outputs for the scenarios exercised were consistent with the reference results derived from the applicable official guidance. The latest applicable ACE/MOH guideline materials were reviewed and re-verified during this review cycle; source versions and dates are recorded in the source register.

The application has also been tested on Android and iOS devices. No blocking issues were identified during the reported device testing. Device/browser combinations can behave differently, and testing cannot rule out undiscovered or device-specific defects.

No independent clinician sign-off is recorded. This limitation is explicit and does not erase the substantial engineering and source-comparison work already performed. It means the project must not describe the candidate as independently clinically validated.

The stable GitHub Release and tag **v1.9.3** are now published. The tag `v1.9.3` resolves to release commit `366af659951cccec2370cf2ebb21f08adb92686a`, which is also the `main` head recorded at publication. Regression workflow [47100988669](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47100988669) and Pages deployment workflow [47100988583](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47100988583) both completed successfully on that exact commit. The release is published; deployment and formal release remain distinct controls, and both are evidenced here.

## 2. Evidence-backed verification summary

| Area | Recorded evidence | Assessment |
|---|---|---|
| Singapore clinical-source analysis | Dated source-to-code verification log in [SOURCES.md](./SOURCES.md), including ACE ACG v1.1, ACE Supplement 1, SG-FRS-2023 score sheets, MOH FH programme materials, DLCN criteria, Singapore product information and Cockcroft–Gault references | Substantial rule-level comparison is documented; recheck source currency at the final release SHA |
| Calculation and rule implementation | Source register identifies SG-FRS point tables, ethnicity/sex mappings, DLCN group scoring, LDL-C thresholds/targets, CrCl calculation and medicine-specific prompts | Reviewed rules are documented; this does not establish correctness for every conceivable input or clinical context |
| Synthetic-case and regression testing | Project-authored tests cover enumerated SG-FRS tables, all 24,000 encoded patient-input combinations, pathways, boundary values, incomplete states and state transitions; latest merged-main baseline is 141 passed, 0 failed | Strong automated evidence for the encoded/tested domain; not exhaustive testing of every conceivable clinical context or unrepresented input |
| CI | [Latest merged-main regression run 47100451214](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47100451214) | 141 tests passed, 0 failed on documentation-updated `main` commit `8afb6b84`. |
| Pages deployment and artifact | [Merged-main deployment run 47100451039](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47100451039); artifact SHA-256 `8878b2fb5aec0ff600e250df8c225d015d08bbd35a44b409b2deec806ee2e702` | Build and deployment succeeded. The downloaded artifact was inspected: expected favicon/Apple/PWA/maskable/social PNGs were present at 48, 180, 192, 512, 512 and 1200×630 sizes; manifest points to revision `1.9.11`; service-worker cache is `v39`. This verifies the build artifact, not every browser/launcher cache. |
| Android and iOS | Application tested on Android and iOS devices | No blocking issues identified during the reported testing; testing does not exclude undiscovered or device-specific defects |
| Independent clinical review | No signed independent review record supplied | Not completed / not claimed |
| Formal release | Stable GitHub Release/tag `v1.9.3`, targeting `366af659951cccec2370cf2ebb21f08adb92686a` | Published; [release page](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.3) |

The clinical/application code candidate is commit `f7620d0d7cc4e9e0ffed30e7275ae4fe48e69d3b`. The documentation-updated main commit `8afb6b84dd5532dadfa585db8affee71f458099e` passed regression and Pages deployment; the public release-notes file is being added as a further documentation-only change and its own workflows must pass before tagging. The generated artifact inspection recorded above applies to the earlier inspected artifact; the latest deployment confirms the build/deployment path, but does not by itself repeat the artifact-level inspection or prove every device, browser cache or social-preview crawler will refresh identically.

## 3. Clinical-source verification basis

The source register records source-to-code comparisons and implementation checks across the following domains:

- **SG-FRS-2023:** supported Chinese, Malay and Indian male/female score tables, point allocations, age mapping and risk-band calculations.
- **ACE lipid management:** risk-stratified LDL-C targets, condition precedence, intensive lipid-lowering pathways, statin/ezetimibe optimisation and selected statin interaction entries.
- **Familial hypercholesterolaemia:** DLCN scoring domains, group-based scoring, category boundaries, untreated LDL-C handling, incomplete-domain safeguards and clinician-confirmed FH routing.
- **MOH FH genetic-testing programme:** current and historical LDL-C threshold evidence, objective documentation and separation of programme eligibility from DLCN scoring.
- **Renal calculations and medicine prompts:** Cockcroft–Gault formula/unit conversion, CrCl bands and selected statin/fenofibrate product-specific cautions.
- **Triglycerides:** secondary-cause/lifestyle prompts, pancreatitis-risk thresholds and formulation-specific fenofibrate renal considerations.

The latest applicable ACE/MOH guideline materials were reviewed and re-verified during this review cycle. The official ACE repository lists the lipid-management ACG as version 1.1, amended 26 June 2025; its web page records a later page update on 4 August 2026. See the [ACE guideline page](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/) and [versioned PDF](https://www.ace-hta.gov.sg/healthcare-professionals/ace-repository-for-clinical-guidelines/lipid-management-focus-on-cardiovascular-risk/). The source register records the dated MOH and Singapore product-information references used in the implementation checks.

**Interpretation:** the project has performed extensive documented analysis and comparison of encoded calculations and clinical rules against the latest applicable official/local source material reviewed during this cycle. The synthetic scenarios exercised produced results consistent with the expected source-derived results. This is a project verification claim, not a claim of independent clinician sign-off, exhaustive testing of every conceivable patient combination, or a guarantee of defect-free operation.

## 4. Synthetic-case coverage and test strategy

The test strategy uses deterministic calculations, enumerated reference tables, representative synthetic patient profiles, boundary-value tests, invalid/missing-input tests, and workflow/state-transition assertions. Covered domains include:

| Domain | Representative coverage |
|---|---|
| SG-FRS | Supported ethnicity/sex tables, age mapping, point totals, risk bands and boundary inputs |
| Pathway precedence | Established ASCVD, FH/severe LDL-C, diabetes, CKD and primary-prevention routing |
| FH/DLCN | Scoring groups, category thresholds, untreated LDL-C, incomplete domains, clinician-confirmed FH and genetic-result distinctions |
| MOH GAC evidence | Current versus historical LDL-C, treatment status and objective-report verification |
| LDL-C treatment | Risk-based targets, treated/untreated status, target attainment, treatment optimisation and intolerance-related safeguards |
| Renal/medication safety | Cockcroft–Gault arithmetic, unit conversion, renal bands, selected interactions and formulation-specific prompts |
| Triglycerides | Threshold boundaries, secondary causes, referral prompts and fenofibrate renal/formulation logic |
| UI/workflow | Incomplete states, reset, navigation, pathway switching, stale values and conditional disclosure |
| PWA | Manifest/static-asset assertions, service-worker cache metadata and deployment build checks |

This is broad, structured coverage of the defined requirements and meaningful edge cases. It is not mathematically possible to infer exhaustive testing of every combination of age, sex, ethnicity, comorbidity, medication, laboratory value, missing field and user action from the current test record. The phrase **“all possible patient combinations tested”** must therefore not be used.

## 5. Device and browser testing record

The application was tested on Android and iOS devices, with no blocking issues identified during the reported testing. This is recorded as device testing completed by the project maintainer. It does not establish compatibility with every device/browser combination and does not exclude undiscovered or device-specific defects.

For a more reproducible qualification record, retain the following for each platform when available:
- Device model and hardware generation.
- OS version and browser version.
- Test date and candidate SHA/URL.
- Fresh install and existing-install update behaviour.
- Launcher icon, browser favicon/tab overview and share-preview checks.
- Online load, offline launch, reconnection and service-worker update.
- Theme, responsive layout, navigation and input behaviour.

The current audit does not independently observe the devices or contain those detailed logs. Browser, launcher and social-preview caches can behave differently across versions and providers.

## 6. Release-gate disposition

### Clinical and source control
- [x] Reconcile the final v1.9.3 clinical changes against the cited ACE/MOH source sections and update the source register.
- [x] Recheck the applicable ACE/MOH guideline pages, Supplement 1 renal-dose table and relevant Singapore product-information references during this review cycle.
- [x] Resolve the identified statin renal-dose, simvastatin–ezetimibe caution, dialysis-routing and SG-FRS endpoint discrepancies.
- [x] Disclose that independent clinician sign-off has not been obtained; no independent clinical validation claim is made.

### Software and device control
- [x] Run regression and deployment workflows on the merged candidate SHA; both completed successfully.
- [x] Confirm automated reference-table coverage, including 24,000 encoded SG-FRS patient-input combinations and the 141-test regression suite.
- [x] Record maintainer-reported Android/iOS testing with no blocking issues; detailed device/browser matrix remains unavailable.
- [x] Review the relevant clinical, PWA and deployment changes from v1.8.0 through the candidate; historical audit evidence is retained in this register.
- [x] Inspect the generated Pages artifact: expected raster assets, dimensions, manifest revision and service-worker cache v39 were verified.
- [x] Review the deployed source tree and build output for patient-identifiable data or debug/test artifacts; no patient records or test fixtures are shipped in the Pages artifact. This is not a formal secret-scanning or penetration-test certification.

### Governance and publication
- [x] Reconcile README, changelog, source register, privacy notice and release notes with the published v1.9.3 state and its limitations.
- [x] Maintainer has explicitly authorised proceeding to publication once the stated verification criteria pass.
- [ ] Independent clinician sign-off remains unavailable; do not claim it. It is not represented as completed or substituted by software tests.
- [ ] No formal HSA classification determination, legal opinion, penetration test, accessibility conformance audit or third-party licensing opinion is claimed. Obtain qualified review if required by the intended commercial/distribution model.
- [x] Create and verify the stable `v1.9.3` tag and GitHub Release against the final main-branch commit.
- [ ] Perform and record a post-release smoke test; retain rollback instructions.

## 7. Risk and limitation register

- Passing automated tests do not prove absence of defects or clinical harm.
- Source-to-code verification does not replace clinical judgement or independent clinician review.
- The selected statin interaction entries are not a comprehensive interaction database.
- Cockcroft–Gault weight selection and clinical interpretation remain clinician responsibilities.
- Product formulations are not interchangeable; check the exact Singapore product information.
- No formal HSA classification determination, legal opinion, third-party dataset licence, penetration test, accessibility conformance audit or external security assessment is recorded.
- GitHub Pages deployment is independent of formal GitHub Release publication.

## 8. Final decision

**Decision: v1.9.3 PUBLISHED. The verification evidence and limitations below remain applicable.**

The candidate has undergone extensive documented clinical-source analysis, calculation checks, structured synthetic-case and boundary testing, and iterative automated regression testing. The latest applicable ACE/MOH guideline materials were reviewed and re-verified during this review cycle. The application was tested on Android and iOS devices, with no blocking issues identified during that testing. These are meaningful verification activities and should be described accurately and confidently.

The evidence does **not** justify claims of exhaustive testing of every possible patient combination, independent clinical sign-off, or a guarantee that the application is bug-free. The absence of independent clinician sign-off must be disclosed plainly.

The latest published stable release is **v1.9.3**. The tag points to `366af659951cccec2370cf2ebb21f08adb92686a`; both regression and Pages deployment workflows passed on that exact commit. Independent clinician sign-off, regulatory determination, formal penetration testing and accessibility conformance review are not claimed. The candidate must not be described as bug-free or independently clinically validated.

---

## Post-release engineering addendum — 3 December 2026

**Scope:** FH assessment workflow and documentation synchronisation on deployed `main`; this addendum does not revise the historical v1.9.3 release evidence above.

### Implemented workflow controls

- The FH assessment UI now records an explicit clinical outcome: pending, FH diagnosed clinically, or FH not diagnosed after clinical assessment.
- A minimum known DLCN score ≥3 triggers an FH assessment prompt and pauses general-population SG-FRS while the clinician outcome remains pending.
- A clinician-recorded FH diagnosis activates the FH pathway without requiring genetic confirmation.
- A clinician-recorded negative assessment permits SG-FRS to resume only when no other exclusion applies.
- A change to relevant DLCN inputs invalidates a previous negative assessment and requires reassessment.
- Treatment refusal or deferral is not treated as evidence that FH is absent.
- Specialist input is framed as a clinical consideration where necessary; no mandatory SOC referral threshold is inferred from DLCN alone.

### Governing current primary-care protocol

The [Healthier SG Lipid Disorders care protocol](https://www.primarycarepages.sg/healthier-sg/care-protocols/chronic/lipid-disorders) states that patients with possible, probable or definite FH should be offered treatment in accordance with the 2023 ACE Lipids Clinical Guidelines and that general-population CAD risk-estimation tools should not be used in FH. It advises considering specialist input/referral where necessary, including complex FH. The application workflow is designed to preserve the distinction between a score-based suspicion prompt and a clinician's diagnosis.

### Current automated evidence

- FH workflow implementation commit: `ce28b97b6145446a3a9e47281a2e867b2cbe0329`.
- Regression workflow [47127966044](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47127966044): **144/144 passed**.
- Pages deployment workflow [47127966368](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47127966368): **succeeded** on the same commit.

These results confirm the automated regression suite and GitHub Pages deployment for this SHA. They do not establish independent clinical validation, external security review, regulatory approval or fresh device-by-device acceptance. No independent clinician sign-off is recorded.

### Release and configuration status

The latest published GitHub Release remains **v1.9.3**, tag target `366af659951cccec2370cf2ebb21f08adb92686a`. The post-release FH changes are deployed from `main` and have not been assigned a new release tag. The displayed app version remains v1.9.3 and therefore does not uniquely identify this post-release commit; use the commit SHA and workflow links when recording technical feedback.

