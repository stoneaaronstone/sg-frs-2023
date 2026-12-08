# Project documentation

**Navigation authority:** this index  
**Release candidate:** v2.0.0 (9 December 2026; publication pending)  
**Release candidate base:** `7ad0a3d8e546b487783297163a9feaafa605fae4` (`main`, 9 December 2026)  
**Document status:** maintained project index; individual records retain their own status and limitations

The repository separates published release history, current implementation behaviour, engineering verification evidence, clinical-source traceability and external governance work. A document being present or current does not imply independent approval or regulatory conformity.

## Start here

- [Project overview](../README.md) — purpose, intended context, limitations and local testing.
- [Document control](./document-control.md) — document lifecycle, ownership, review and change control.
- [Standards reference register](./standards-reference.md) — standards/regulatory context and explicit applicability boundaries.
- [Software requirements](./software-requirements.md) — intended use, system scope, constraints and requirements.
- [Clinical source register](../SOURCES.md) — primary-source hierarchy and source maintenance.
- [Clinical rule traceability](./clinical-rule-traceability.md) — selected requirement-to-source-to-code-to-test mappings.
- [Clinical workflow](./clinical-workflow.md) — pathway precedence and important clinical distinctions.

## Engineering assurance

- [Architecture](./architecture.md) — runtime components, module responsibilities, data flow and PWA design.
- [Software verification plan](./software-verification-plan.md) — test strategy, evidence requirements and release gates.
- [Verification test catalogue](./test-catalogue.md) — test-suite responsibilities and coverage boundaries.
- [Security threat model](./security-threat-model.md) — trust boundaries, threats, controls and security verification.
- [Verification and validation record](./validation.md) — exact maintenance commit, workflow evidence, test results and limitations.
- [Modularisation boundary](./modularisation-plan.md) — completed extraction boundary and deferred work.
- [Privacy and security](./privacy-security.md) — data flows and privacy/security boundaries.
- [Security policy](../SECURITY.md) — vulnerability reporting and response expectations.

## Clinical governance and safety

- [Clinical hazard analysis](./clinical-hazard-analysis.md) — identified clinical hazard scenarios and controls.
- [Risk-management file](./risk-management-file.md) — preliminary risk register, control status and outstanding risk work.
- [Clinical review and usability plan](./clinical-review-and-usability-plan.md) — independent clinician/pharmacist review and usability work.
- [Accessibility review](./accessibility-audit.md) — automated test scope and manual evaluation protocol.
- [Public privacy notice](https://stoneaaronstone.github.io/sg-frs-2023/privacy.html) — user-facing privacy information.

## Change and release records

- [Release process](./release-process.md) — change control, verification and publication gates.
- [Changelog](../CHANGELOG.md) — published releases and post-release maintenance.
- [v2.0.0 release notes](./release-notes-v2.0.0.md) — release candidate, pending maintainer publication
- [v1.9.4 release notes](./release-notes-v1.9.4.md)
- [v1.9.3 release notes](./release-notes-v1.9.3.md)
- [Superseded pre-release audit pointer](../PRE_RELEASE_AUDIT.md) — retained for compatibility; not current release evidence.

## Audit records

- [Cross-pathway combination and precedence audit](./audits/cross-pathway-precedence-review.md) — static review findings, selected test coverage and remaining integration matrix gap.
- [Offline/service-worker audit](./audits/offline-service-worker-review.md) — static review findings and unclosed runtime verification gap.

## Evidence interpretation and limitations

The source register identifies the references used by the project. The traceability matrix records selected mappings from requirements and sources to implementation and tests. The source code and tests describe implemented behaviour; neither independently proves clinical correctness.

The v2.0.0 candidate baseline is 9 December 2026. Candidate verification results and exact commit identity are recorded in [validation](./validation.md); checks not yet run or not yet completed must remain explicitly pending. They do not establish exhaustive testing, independent clinical validation, safe routine clinical use, WCAG conformance, penetration-test completion, regulatory classification or approval.

Independent clinician and pharmacist review, formal risk acceptance, regulatory assessment and broader structured usability/manual testing remain outstanding. Do not use these records as a substitute for current guidelines, product information or clinical judgement.
