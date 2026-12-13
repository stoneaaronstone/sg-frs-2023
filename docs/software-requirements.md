# Software requirements specification

**Document version:** 1.0  
**Document owner:** Project maintainer  
**Last reviewed:** 13 December 2026  

**Project:** SG-FRS-2023 Calculator & ACE Lipid Guide  
**Application release baseline:** v2.0.1 (published 13 December 2026; tag `v2.0.1`)  
**Main baseline before this documentation refresh:** `d932ecbf3695875cfa0648e9ac954737b30db08f`  
**Status:** Provisional requirements baseline derived from current implementation and project scope  
**Applies to:** static browser application in this repository

## 1. Purpose and scope

This specification describes the software's intended role, principal functions, constraints and quality requirements. It is a documentation baseline derived from the current source tree; it is not evidence of independent clinical approval or regulatory conformity.

The application combines an implementation of the Singapore-modified Framingham Risk Score 2023 (SG-FRS-2023) with selected Singapore lipid-management decision-support prompts. It is designed as a reference aid for healthcare-professional and educational use. It does not autonomously diagnose, prescribe, order tests or replace the clinician's assessment.

## 2. Intended users and operating context

**Primary intended users:** healthcare professionals familiar with cardiovascular risk assessment and lipid management, including clinicians reviewing the relevant Singapore guidance.

**Operating context:** modern browser on desktop or mobile. The application is a static Progressive Web App hosted on GitHub Pages. Selected app-shell resources are cached for offline use.

**Not intended for:** autonomous patient decision-making, unsupervised self-diagnosis, patient-record storage, emergency triage, comprehensive medication reconciliation, comprehensive drug-interaction screening or replacement of current guidelines and product information.

## 3. Functional requirements

The identifiers below are stable documentation identifiers. They are not yet formalised user-needs identifiers and do not imply independent approval.

| ID | Requirement | Current implementation evidence | Verification evidence |
|---|---|---|---|
| SFR-001 | The application shall calculate SG-FRS-2023 risk from supported sex, ethnicity, age-band, total cholesterol, HDL, smoking and systolic-BP/treatment inputs. | `src/sg-frs-calculator.js` and application orchestration | Regression suite: SG-FRS tables, age bands and encoded combinations |
| SFR-002 | The application shall represent incomplete or invalid risk inputs as incomplete rather than silently presenting a completed score. | Calculator readiness contract and input validation in `index.html` | Regression and Chromium smoke tests |
| SFR-003 | The application shall calculate DLCN points using the untreated LDL-C input and separately assessed domains. | `src/dlcn.js` | `tests/dlcn.test.mjs`, regression suite |
| SFR-004 | The application shall distinguish a calculated DLCN category from a clinician-recorded FH assessment. | FH state/disclosure and pathway modules | Regression and Chromium FH-routing scenarios |
| SFR-005 | The application shall apply condition-first lipid pathway routing and preserve precedence between established ASCVD, FH, diabetes, CKD, severe LDL-C and general SG-FRS assessment. | `src/lipid-pathway-resolver.js` plus application orchestration | Resolver regression and Chromium pathway-precedence scenarios |
| SFR-006 | The application shall distinguish ACS from other established ASCVD when determining the displayed target pathway. | Application state and rendering | Regression and Chromium ASCVD subtype scenario |
| SFR-007 | The application shall calculate Cockcroft–Gault CrCl from supported demographics, weight and serum-creatinine units, and preserve exact renal-band comparisons at defined boundaries. | `src/cockcroft-gault.js` | Regression suite and CrCl-specific tests |
| SFR-008 | The application shall distinguish unassessed CrCl from invalid CrCl and from a known renal band. | CrCl context, renal and dose-selection modules | CrCl context, renal-dose and browser smoke tests |
| SFR-009 | The application shall apply selected statin-intensity, renal-dose and interaction prompts without representing them as a comprehensive interaction checker. | `src/statin-intensity.js`, `src/statin-interactions.js`, renal modules | Focused module tests and regression suite |
| SFR-010 | The application shall classify triglyceride values and route selected high/severe-TG states through secondary-cause, fibrate-decision and renal-context steps. | `src/triglyceride-assessment.js`, `src/triglyceride-decision-router.js` | Regression suite and browser smoke coverage |
| SFR-011 | The application shall present a concise treatment summary from the selected regimen and current workflow state. | Summary and treatment-state modules | Regression suite |
| SFR-012 | The application shall provide a privacy notice and warn users not to enter identifiable patient information. | `privacy.html`, README and in-app notices | Source-contract and browser tests; data-flow review remains ongoing |
| SFR-013 | The application shall provide a locally generated QR code encoding only the public application URL. | Application share dialog | Chromium smoke test |
| SFR-014 | The service worker shall not activate an incomplete required application shell. | `sw.js` | `tests/service-worker-install.test.mjs` |
| SFR-015 | The application shall expose accessible labels, programmatic validation states and selected dynamic announcements. | HTML/CSS and application state updates | Static accessibility tests and scoped axe scan; manual acceptance outstanding |

## 4. Quality and non-functional requirements

| ID | Quality attribute | Requirement / current boundary |
|---|---|---|
| NFR-001 | Determinism | Pure calculation and decision helpers should return deterministic outputs for the same valid inputs. |
| NFR-002 | Clinical transparency | Displayed clinical prompts should be traceable to the source register and should expose uncertainty, missing inputs and important exclusions. Traceability is being expanded. |
| NFR-003 | Data minimisation | The application should not request direct patient identifiers and should not intentionally transmit calculator inputs to the maintainer. Verify every external integration when changed. |
| NFR-004 | Resilience | A partial app-shell cache must not be treated as a successful offline installation. |
| NFR-005 | Accessibility | Design and test against WCAG 2.2 AA as a target; conformance is not established. |
| NFR-006 | Maintainability | Clinical calculations and reusable decision helpers should remain isolated from DOM rendering where a stable pure-function boundary exists. |
| NFR-007 | Compatibility | Test representative modern Chromium browser workflows; broader browser/device acceptance remains incomplete. |
| NFR-008 | Security | Treat all browser inputs and rendered dynamic content as untrusted. Client-side code is inspectable and modifiable and is not a server-side security boundary. |

## 5. Key constraints and assumptions

- SG-FRS-2023 estimates coronary heart disease outcomes; it is not a total ASCVD or stroke score.
- Clinical rules are limited to the pathways and selected interactions actually implemented.
- The app is client-side and has no application backend or patient database.
- Browser, operating-system, extension, hosting and network behaviour are outside the application's complete control.
- A missing value must not be silently interpreted as a clinically confirmed negative.
- CrCl and eGFR are not interchangeable.
- Dose options are prompts for clinician review, not prescriptions.

## 6. Responsive and state-routing requirements introduced in v2.0.0

| ID | Requirement | Implementation boundary | Verification |
|---|---|---|---|
| NFR-009 | The interface shall reflow between compact mobile and wider tablet/desktop layouts, retaining usable controls at supported zoom levels and short viewport heights. | `styles.css`, header layout logic in `index.html` | `tests/header-layout.mjs`, Chromium smoke; manual zoom/device acceptance remains separate |
| NFR-010 | Hidden or inapplicable workflow content shall not remain visibly exposed because of conflicting author CSS. | `[hidden]` handling in `styles.css` and state/rendering logic | Static accessibility/regression assertions and browser state checks |
| SFR-016 | Selecting DM-specific risk factors shall synchronize the DM exclusion and associated FH-risk status according to the explicit ownership transition; manual DM selections must not be silently cleared. | `src/dm-risk-factor-state.js` and `index.html` | Unit/regression and Chromium state-transition tests |
| SFR-017 | Dialysis-dependent CKD selection shall synchronize CKD state and prevent assignment to non-dialysis CrCl bands. | `src/dialysis-ckd-state.js`, CrCl context/resolver modules and `index.html` | Focused unit/regression and browser pathway tests |
| SFR-018 | A clinician-confirmed FH state shall suppress redundant DLCN diagnostic scoring while preserving applicable FH lipid-target stratification. | FH assessment/disclosure and lipid pathway modules | Regression and browser FH workflow tests |

## 7. Requirements traceability and acceptance

The [clinical rule traceability matrix](clinical-rule-traceability.md) links selected clinical requirements to sources, code and tests. The [software verification plan](software-verification-plan.md) defines verification methods.

A requirement is not considered independently clinically accepted merely because its corresponding automated test passes. Any future formal acceptance record must identify reviewer, role, date, exact commit, source version, scenario and disposition.

## 8. Change history

This is the initial documented requirements baseline. It must be reconciled against future source-code and workflow changes. Changes to clinical meaning require source review and clinical-impact assessment, not just a requirements-text edit.
