# Preliminary clinical hazard analysis

**Application:** SG-FRS-2023 Clinical Calculator  
**Review date:** 6 December 2026  
**PR #30 reviewed application evidence baseline:** `db5d8ee108b4cf36fb1d3385931be474de5384ee`  
**Current main commit (after PR #39 in-app feedback footer):** `1a020197fe622016fd904f3c704ca177225014e2`  
**Status:** Initial engineering-led hazard register for independent clinical review; **not a completed ISO 14971 risk-management file**.

## Current repository context

PR #35 reconciled the post-release handover documentation; it did not alter application code or clinical pathways. The current `main` commit is `1a020197fe622016fd904f3c704ca177225014e2`. Its post-merge Node regression (266 tests), Chromium smoke, nine-scenario axe scan and Pages deployment all passed (regression [47647366257](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366257); deployment [47647366300](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366300)). PR #39 adds an in-app feedback route with synthetic-data-only guidance; this is a reporting control, not a substitute for private incident/security channels or clinical governance. These automated checks do not constitute clinical review or manual acceptance testing.

## 1. Purpose and boundaries

This document identifies foreseeable hazards associated with use of the calculator as clinician-facing decision support. It is intended to structure further clinical, usability and engineering review.

The application is not an autonomous diagnostic or prescribing system. It does not replace full medication reconciliation, review of the exact Singapore-registered product information, local formulary checks or clinical judgement.

No real-world incident-rate or probability dataset is available. Therefore this register does not assign numerical risk scores, claim a validated risk matrix, or declare residual risks acceptable. Severity labels describe potential harm if a hazardous situation occurs, not measured likelihood.

## 2. Preliminary hazard register

| ID | Hazard / hazardous situation | Potential harm | Existing controls / evidence | Further risk controls required | Potential severity |
|---|---|---|---|---|---|
| H-01 | Incorrect or incomplete patient inputs (age, sex, ethnicity, BP treatment, smoking, lipid values or units) produce a misleading risk estimate. | False reassurance, unnecessary treatment or missed prevention opportunity. | Required-input handling, numeric validation, age-range limits, separate demographics and regression tests for score tables / boundaries. | Independent source-derived case validation; usability testing of units and input interpretation; explicit review of input summary before copying results. | High |
| H-02 | A high-risk condition, pending FH assessment or severe LDL-C state is missed or routed in the wrong order. | Incorrect risk framework or LDL-C target; delayed specialist assessment or inappropriate treatment. | Condition-first routing, explicit pending/confirmed FH states, transition tests, pathway precedence assertions. | Independent clinician review of representative and edge-case scenarios; hazard-focused tests for conflicting conditions and incomplete information. | High |
| H-03 | CrCl is missing, stale, calculated using an unsuitable weight scalar, or mistaken for eGFR. | Incorrect renal-dose choice, avoidable adverse drug effects or inappropriate reassurance. | Cockcroft–Gault label and formula, stale-input clearing, manual verified CrCl option, exact decimal boundaries, explicit statement that CrCl is not eGFR, non-gating policy with caveat. | Manual validation of units and weight scalar; clinician review of obesity/oedema/unstable renal function cases; verify each drug against its exact product information. | High |
| H-04 | Fenofibrate is selected in severe renal impairment or dialysis, or a formulation/strength is treated as interchangeable with another. | Drug accumulation, toxicity, myopathy or other avoidable harm. | CrCl <30 contraindication prompt, dialysis-specific route, formulation caveats, ACE source mapping and renal-boundary regression assertions. | Verify every fenofibrate statement against the current exact Singapore product insert and local formulary; clarify the 100 mg standard-capsule statement and product-specific dosing frequency; independent pharmacist/clinician review. | High |
| H-05 | Severe hypertriglyceridaemia (especially TG ≥10 mmol/L) is managed only through the routine calculator pathway. | Delayed specialist assessment or urgent management of pancreatitis risk. | High-priority TG warning, separate severe-TG branch, specialist-assessment wording and Healthier SG referral prompt. | Clinician usability testing to ensure escalation is prominent and cannot be overlooked; verify fasting-status and referral thresholds against current protocol. | High |
| H-06 | A selected interaction checker is mistaken for a comprehensive interaction database. | Unrecognised interaction, including myopathy/rhabdomyolysis risk with lipid-lowering combinations. | Explicit limitation text; selected ACE-listed interaction prompts; fenofibrate/statin monitoring caveats. | Keep limitation adjacent to the output; independent pharmacist review of included interactions; test high-risk combinations and ensure omissions are not represented as “no interaction”. | High |
| H-07 | Stale current/proposed medication selections persist after a pathway or patient-state change. | Incorrect copied treatment plan or misleading medication recommendation. | Explicit clearing of superseded proposals and regression tests for pathway transitions and dialysis changes. | Manual end-to-end tests across all treatment-state transitions; verify copied summary matches visible current state. | High |
| H-08 | Clinical source, product information or local protocol changes without corresponding code/documentation updates. | Outdated targets, thresholds, contraindications or dose advice. | Source register, versioned release process, changelog, regression suite and explicit clinician verification disclaimer. | Scheduled source surveillance; record source owner/review date; require source-to-code review for every clinical change. | High |
| H-09 | Clinician over-reliance or automation bias causes a recommendation to be followed without independent assessment. | Inappropriate treatment, missed contraindication or delayed referral. | Repeated clinician-judgement disclaimers, non-prescriptive wording, visible caveats and no electronic prescribing. | Independent user testing; assess whether warnings are understood; improve presentation of uncertainty, missing data and override limitations. | High |
| H-10 | Patient-identifiable data is entered into the public issue tracker, screenshots or external sharing workflow. | Confidentiality breach and potential harm to patients or organisations. | Client-side processing, no patient account/database, synthetic-data-only issue guidance, public privacy notice, QR contains only public app URL. | User testing of privacy warnings; review third-party service data flows; provide private security reporting route and clear issue-template warnings. | Medium–High |
| H-11 | A stale or partially updated PWA shell is used after a clinical update. | Clinician may unknowingly use outdated rules or interface behaviour. | Network-first app-shell handling, cache versioning, cache provenance/status display and deployment workflow. | Real-device offline/update acceptance testing; verify old tabs, installed PWA update, offline launch and reconnection behaviour. | High |

## 3. Risk-control verification evidence

The PR #30 reviewed application baseline has automated regression evidence (266 Node tests passed, zero failed), a successful Chromium browser smoke test, and a nine-scenario axe-core scan with zero reported violations in those scenarios. These are bounded engineering checks, not clinical validation or evidence of acceptable residual risk. They do not establish clinical validity, real-world probability, usability effectiveness or acceptable residual risk.

The source-to-rule register is maintained in [SOURCES.md](../SOURCES.md). The validation record is maintained in [validation.md](./validation.md). The manual clinician and usability protocol is in [clinical-review-and-usability-plan.md](./clinical-review-and-usability-plan.md).

## 4. Required next steps

- Independent clinician review of the hazard register and clinical pathways.
- Independent pharmacist review of formulation-specific medication and renal guidance.
- Source-derived synthetic case testing, including contradictory, incomplete and boundary cases.
- Desktop/mobile usability testing to identify foreseeable use errors and automation-bias risks.
- Accessibility review and manual assistive-technology testing.
- Review of all risk controls after any clinical logic or UI change.
- Record reviewer, date, decision, evidence, unresolved hazards and rationale for any residual-risk acceptance.

## 5. Governance statement

This is a preliminary hazard-identification exercise. It is not an ISO 14971-compliant risk-management report, does not establish regulatory classification, and does not certify that the application is safe for independent clinical use. An appropriate clinical governance owner must review and approve the risk controls before any institutional deployment decision.


## 6. Post-merge engineering controls and remaining hazards

PR #30 (merged at main commit `db5d8ee108b4cf36fb1d3385931be474de5384ee`) improves programmatic validation-error associations, invalid-state announcements and selected dark-theme contrast states. Its automated evidence is recorded in [validation.md](./validation.md) and [accessibility-audit.md](./accessibility-audit.md).

These changes reduce selected interface risks but do not close the usability/accessibility hazards in this register. In particular, live-region usefulness, keyboard focus order, dialog focus management, zoom/reflow, actual assistive-technology behaviour and installed-PWA update behaviour still require manual testing. Independent clinician and pharmacist review, source-derived independent case review, formal structured desktop/mobile acceptance and post-adoption incident/near-miss monitoring remain outstanding. No residual risk is declared acceptable by this engineering update.


## 7. Post-release QR and deployment controls (PR #36–#37)

PR #36 removes the remote QR-image dependency by rendering a QR code inline as SVG; it encodes only the public app URL and automated assertions check that no third-party QR-provider request is made. This reduces reliance on an external image service for the Share feature but does not eliminate all third-party network activity elsewhere in the application. PR #37 gives each Pages artifact a unique run/attempt name and deploys that exact artifact; the successful post-merge deployment is recorded in workflow 47645685580. These are privacy/availability engineering controls, not evidence of clinical safety or acceptable residual risk. Manual Share-dialog accessibility and PWA/offline update testing remain outstanding.


## 8. Feedback-channel confidentiality control (PR #39)

The application footer links to a public structured feedback form and explicitly instructs users to submit synthetic examples only and never include patient-identifiable or confidential information. Residual hazard remains: a user may still submit sensitive information to a public issue. The feedback template repeats the warning, but this does not prevent disclosure; maintainers must promptly handle any inadvertent sensitive submission under the repository's incident/privacy process. Do not use the public issue tracker for patient-specific advice or sensitive security reports.
