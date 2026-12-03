# Pre-release audit and readiness assessment

**Project:** SG-FRS-2023 Clinical Calculator  
**Candidate:** v1.9.3  
**Assessment date:** 3 December 2026 (Singapore time)  
**Latest published release:** v1.8.0  
**Candidate branch:** `main`; documentation review is isolated on `release/v1.9.3-documentation-and-audit`  
**Purpose:** provide a traceable engineering and clinical-source verification record. This is not an independent clinical endorsement, regulatory determination or guarantee of defect-free software.

## 1. Executive disposition

**Status: RELEASE PREPARATION — NOT APPROVED FOR FORMAL PUBLICATION**

The v1.9 development cycle has undergone extensive source-to-implementation analysis, calculation checks, rule-level comparison against Singapore clinical guidance, synthetic patient-scenario testing, boundary testing and iterative regression testing. Expected outputs for the scenarios exercised were consistent with the reference results derived from the applicable official guidance. The latest applicable ACE/MOH guideline materials were reviewed and re-verified during this review cycle; source versions and dates are recorded in the source register.

The application has also been tested on Android and iOS devices. No blocking issues were identified during the reported device testing. Device/browser combinations can behave differently, and testing cannot rule out undiscovered or device-specific defects.

No independent clinician sign-off is recorded. This limitation is explicit and does not erase the substantial engineering and source-comparison work already performed. It means the project must not describe the candidate as independently clinically validated.

The latest published GitHub Release/tag remains **v1.8.0**. The application source on `main` identifies itself as **v1.9.3**, an unreleased candidate. GitHub Pages deploys from `main`; live deployment and formal release status are distinct.

## 2. Evidence-backed verification summary

| Area | Recorded evidence | Assessment |
|---|---|---|
| Singapore clinical-source analysis | Dated source-to-code verification log in [SOURCES.md](./SOURCES.md), including ACE ACG v1.1, ACE Supplement 1, SG-FRS-2023 score sheets, MOH FH programme materials, DLCN criteria, Singapore product information and Cockcroft–Gault references | Substantial rule-level comparison is documented; recheck source currency at the final release SHA |
| Calculation and rule implementation | Source register identifies SG-FRS point tables, ethnicity/sex mappings, DLCN group scoring, LDL-C thresholds/targets, CrCl calculation and medicine-specific prompts | Reviewed rules are documented; this does not establish correctness for every conceivable input or clinical context |
| Synthetic-case and regression testing | Project-authored tests cover enumerated tables, pathways, boundary values, incomplete states and state transitions; latest recorded baseline is 131 passed, 0 failed | Strong automated evidence for tested cases; not an exhaustive Cartesian product of every patient characteristic |
| CI | [Candidate baseline run 47071462527](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47071462527); [latest documentation-branch run 47076891410](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47076891410); [latest PR run 47076900124](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47076900124) | 131 passed, 0 failed on the application candidate baseline `41dbe77`; latest documentation-branch commit `4759254` also passed the same 131-test suite. The latter changes documentation only, not application code. |
| Pages deployment | [Deployment run 47071462501](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47071462501) | Successful build/deployment for the icon-compatibility change; not proof of clinical correctness |
| Android and iOS | Application tested on Android and iOS devices | No blocking issues identified during the reported testing; testing does not exclude undiscovered or device-specific defects |
| Independent clinical review | No signed independent review record supplied | Not completed / not claimed |
| Formal release | No v1.9.3 tag or GitHub Release | Not released |

The 131-test result is tied to its exact tested commit. Any subsequent candidate changes require CI to be rerun against the final SHA. The successful Pages workflow verifies its build/deployment path, not every device, browser cache or social-preview crawler.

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

## 6. Outstanding release gates

### Clinical and source control
- [ ] Reconcile the complete final v1.9.3 diff against the source register and the exact source sections cited.
- [ ] Complete the final source-to-code reconciliation against the exact release candidate SHA and check for any guideline updates since this review.
- [ ] Resolve any discrepancies between guideline text, product information and implemented prompts.
- [ ] Obtain independent clinician review if the project intends to claim independent clinical review or sign-off. This is not represented as completed.

### Software and device control
- [ ] Run regression and deployment workflows on the exact final candidate SHA.
- [ ] Archive the full synthetic-case test output and map each case to its expected official-source result.
- [ ] Retain Android/iOS device, OS, browser and acceptance details in the project test record where available.
- [ ] Review the complete code/configuration diff from v1.8.0 to the final candidate.
- [ ] Inspect the deployment artifact and verify manifest, icons, offline shell and cache generation.
- [ ] Check for patient data, credentials, secrets, debug output and unintended files.

### Governance and publication
- [ ] Complete privacy, security, accessibility and third-party data provenance/licensing reviews appropriate to the intended distribution.
- [ ] Obtain a formal HSA classification view or qualified regulatory assessment if the intended commercial distribution requires it; do not imply HSA clearance.
- [ ] Reconcile README, changelog, source register, privacy notice and release notes.
- [ ] Obtain explicit maintainer approval.
- [ ] Only then create the annotated v1.9.3 tag and GitHub Release.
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

**Decision: HOLD FORMAL RELEASE; CONTINUE RELEASE PREPARATION.**

The candidate has undergone extensive documented clinical-source analysis, calculation checks, structured synthetic-case and boundary testing, and iterative automated regression testing. The latest applicable ACE/MOH guideline materials were reviewed and re-verified during this review cycle. The application was tested on Android and iOS devices, with no blocking issues identified during that testing. These are meaningful verification activities and should be described accurately and confidently.

The evidence does **not** justify claims of exhaustive testing of every possible patient combination, independent clinical sign-off, or a guarantee that the application is bug-free. The absence of independent clinician sign-off must be disclosed plainly.

The latest published release remains **v1.8.0**. No v1.9.3 tag or GitHub Release is created by this assessment.