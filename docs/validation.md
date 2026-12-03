# Verification and validation

**Released version:** v1.9.3 (published 3 December 2026)  
**Updated:** 3 December 2026  
**Evidence owner:** project maintainer

## 1. Verification philosophy

The project uses layered verification:
1. **Source analysis:** identify the governing Singapore guideline, programme criterion, score sheet or product information.
2. **Rule mapping:** map each encoded calculation, threshold, branch and warning to the relevant source.
3. **Deterministic testing:** test formulas, tables, category boundaries, missing/invalid inputs and state transitions.
4. **Synthetic-case comparison:** exercise representative patient profiles and compare expected outputs with source-derived reference results.
5. **Regression and deployment checks:** ensure changes do not break previously tested behaviour or the PWA build.
6. **Human/device acceptance:** inspect real browser and installed-PWA behaviour on target platforms.

These activities provide meaningful evidence of implementation correctness within the tested scope. They do not make the application a substitute for clinician judgement or establish that every conceivable combination of patient characteristics has been tested.

## 2. Clinical-source analysis and traceability

The project source register, [SOURCES.md](../SOURCES.md), records the source-to-code analysis, relevant rule mappings, implementation areas, dated verification entries and test evidence.

The documented review domains include:
- SG-FRS-2023 Chinese, Malay and Indian male/female point tables and age/risk mapping.
- ACE risk-based LDL-C targets, condition precedence and lipid-lowering pathways.
- DLCN scoring domains, scoring-group rules, category boundaries and incomplete-domain handling.
- MOH FH genetic-testing programme criteria, historical LDL-C evidence and objective-report verification.
- Cockcroft–Gault calculation, unit conversion and CrCl bands.
- Selected ACE statin interaction entries and Singapore medicine-specific renal/product cautions.
- Triglyceride thresholds, secondary-cause prompts and fenofibrate formulation/renal considerations.

The latest applicable ACE/MOH guideline materials were reviewed and re-verified during this review cycle. The official ACE lipid-management ACG is version 1.1 (amended 26 June 2025); the ACE web page records an update on 4 August 2026. Source links, versions and the project’s dated source-to-code log are maintained in [SOURCES.md](../SOURCES.md). The release audit records the source-to-code reconciliation performed for the v1.9.3 release cycle and its evidence boundary. This remains a project verification record, not independent clinical sign-off.

## 3. Automated evidence

Recorded baseline:
- **Published release baseline:** 141 regression tests passed; 0 failed on release commit `366af659951cccec2370cf2ebb21f08adb92686a`.
- **Post-release `main` verification:** 142 regression tests passed; 0 failed on commit `72a3fff38a458eb0ccd6b8aa023ebd3a5dcfbc49` ([workflow 47106267700](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47106267700)).
- **Post-release Pages deployment:** succeeded for the same `main` commit ([workflow 47106267660](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47106267660)). The dialysis-pathway correction is deployed from `main`; it has not been assigned a new release tag.
- **Latest deployed main verification (3 December 2026):** commit `ce28b97b6145446a3a9e47281a2e867b2cbe0329`; [regression workflow 47127966044](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47127966044) passed **144/144**, and [Pages deployment 47127966368](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47127966368) succeeded. This includes the tri-state FH assessment workflow and its regression assertions.
- Final-main regression workflow: [47100988669](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47100988669), commit `366af659951cccec2370cf2ebb21f08adb92686a`.
- Final-main Pages deployment: [47100988583](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47100988583), same commit.
- The earlier generated artifact inspection recorded in [PRE_RELEASE_AUDIT.md](../PRE_RELEASE_AUDIT.md) is tied to its separately identified artifact run; it is not represented as a fresh independent inspection of every browser cache.

Run locally with Node.js 24:

```bash
node --test tests/*.test.mjs
```

SG-FRS regression tests exercise all 24,000 encoded patient-input combinations. This is exhaustive for the encoded input domain, not every conceivable clinical context or unrepresented input.

## 4. Synthetic-case and boundary coverage

The test suite uses deterministic reference values, enumerated score tables, representative synthetic profiles, threshold/boundary cases, invalid and incomplete inputs, and workflow state transitions.

| Area | Verification approach |
|---|---|
| SG-FRS | Enumerated score-table values, ethnicity/sex mappings, age bands, point totals and risk boundaries |
| Clinical routing | ASCVD, FH/severe LDL-C, diabetes, CKD and primary-prevention precedence |
| FH/DLCN | Group scoring, category boundaries, untreated LDL-C, incomplete domains, clinician-confirmed FH and genetic-result distinctions |
| MOH programme criteria | Current/historical LDL-C, treated/untreated distinction and objective evidence |
| LDL-C treatment | Risk-based targets, target equality, treatment status, optimisation and selected intolerance safeguards |
| Renal calculations | Cockcroft–Gault arithmetic, unit conversion, CrCl boundaries and stale/missing values |
| Medication safety | Selected ACE interaction pairs, statin renal prompts and formulation-specific fenofibrate cautions |
| Triglycerides | Threshold boundaries, secondary causes, referral prompts and renal/formulation pathways |
| Workflow integrity | Reset, back-navigation, pathway changes, conditional disclosure, incomplete states and stale-value invalidation |
| PWA | Manifest/static asset assertions, service-worker cache metadata and deployment workflow |

The scenario set is designed to cover the application's defined pathways and clinically meaningful boundaries. It must not be described as every mathematically possible patient combination unless an exhaustive combinatorial test plan and corresponding execution evidence are produced.

## 5. Device acceptance

The application was tested on **Android and iOS devices**, with no blocking issues identified during the reported testing. This is project-maintainer device testing, not a guarantee of compatibility with every device or browser. Testing does not exclude undiscovered bugs or device-specific issues.

For a more reproducible record, retain device model, OS version, browser version, test date, candidate SHA and step-by-step outcomes when available, especially for:
- fresh install and update of an existing PWA;
- launcher icon and browser favicon/tab overview;
- online first load, offline launch, reconnection and service-worker refresh;
- System/Light/Dark appearance and responsive layout;
- form input, navigation, focus and zoom;
- share-preview behaviour on target platforms.

## 6. v1.9.3 release record and remaining assurance items

### Source and clinical rules
- [x] Review and re-verify the latest applicable ACE/MOH guideline materials during this review cycle; versions and dates are recorded in SOURCES.md.
- [ ] Complete final source-to-code reconciliation against the exact release candidate SHA and check for any subsequent updates.
- [ ] Recheck applicable Singapore product information for medicine-specific statements changed in this candidate.
- [ ] Map changed thresholds, exceptions, warnings and calculations to exact source sections.
- [ ] Compare synthetic-case expected results with the official/source-derived reference results.
- [ ] Record unresolved discrepancies and their disposition.
- [ ] Independent clinician review is not claimed unless a reviewer and signed record are documented.

### Software and deployment
- [ ] Review full diff from v1.8.0 to final candidate.
- [ ] Run tests and deployment on exact final SHA.
- [ ] Inspect generated deployment artifact and verify assets/manifest/cache version.
- [ ] Check for secrets, patient data, debug output and unintended files.
- [ ] Record Android/iOS device acceptance details.
- [ ] Confirm version strings, changelog and service-worker cache are aligned.

### Governance
- [ ] Review privacy/security and accessibility claims against actual implementation.
- [ ] Resolve third-party data provenance and licensing questions.
- [ ] Do not claim HSA clearance or a definitive regulatory classification without formal basis.
- [ ] Obtain explicit maintainer approval before tagging or publishing.
- [ ] Complete post-release smoke test and rollback readiness.

## 7. Limitations

- Automated tests are project-authored and do not constitute independent clinical validation.
- Representative synthetic-case coverage is not exhaustive proof across all patient combinations.
- The interaction list is deliberately limited and is not a comprehensive interaction checker.
- Formula output does not remove the need to assess patient context, units, weight scalar, contraindications and current product information.
- Device testing is maintainer-reported; reproducible device/browser details are not fully captured in this record.
- No formal HSA classification determination, penetration test, accessibility conformance audit, external security review or legal opinion is claimed.

## 8. Acceptance status

**v1.9.3 remains the latest published release.** The FH workflow implementation commit on `main` is `ce28b97b6145446a3a9e47281a2e867b2cbe0329`; regression workflow [47127966044](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47127966044) passed **144/144 tests**, and Pages deployment workflow [47127966368](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47127966368) succeeded on the same SHA. The post-release FH assessment workflow changes are deployed from `main` but are not represented by a new release tag. These results establish automated regression and deployment success for that commit; they do not constitute independent clinical validation, clinician sign-off or a fresh device acceptance test. The limitations below remain.

The project has performed extensive source analysis, rule mapping, calculation checks, synthetic patient-scenario testing and automated regression coverage. Results from the scenarios exercised were consistent with expected results derived from the reviewed official guidance. The latest applicable ACE/MOH guideline materials were reviewed and re-verified during this review cycle. The application was tested on Android and iOS devices, with no blocking issues identified during that testing. Independent clinician sign-off is not recorded. Testing cannot exclude undiscovered defects or guarantee correct behaviour in every possible clinical scenario. The stable v1.9.3 GitHub Release is published at [the official release page](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.3). Post-release smoke testing should be recorded separately. Publication does not close the outstanding independent-review, regulatory, security, accessibility or licensing assurance items.
