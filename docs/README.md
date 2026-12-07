# Project documentation

This index is the navigation authority for the SG-FRS-2023 project records. The published application release remains **v1.9.4**; post-release maintenance commits do not silently change that release.

## Start here

- [Project overview](../README.md) — purpose, intended context, safety boundary and local testing.
- [Document control](./document-control.md) — document status, ownership, review and change-control rules.
- [Standards reference register](./standards-reference.md) — Singapore and international engineering standards used as non-conformity benchmarks.
- [Software requirements](./software-requirements.md) — intended use, system scope and requirement baseline.
- [Clinical source register](../SOURCES.md) — primary-source hierarchy and source maintenance.
- [Clinical rule traceability](./clinical-rule-traceability.md) — selected requirement-to-source-to-code-to-test mappings.
- [Clinical workflow](./clinical-workflow.md) — pathway precedence and key clinical distinctions.

## Engineering assurance

- [Architecture](./architecture.md) — runtime components, module responsibilities, data flow and PWA design.
- [Software verification plan](./software-verification-plan.md) — test strategy, evidence requirements and release gates.
- [Verification test catalogue](./test-catalogue.md) — test-suite responsibilities and coverage boundaries.
- [Security threat model](./security-threat-model.md) — trust boundaries, threats, controls and security verification.
- [Verification and validation record](./validation.md) — commit-specific automated evidence and limitations.
- [Modularisation boundary](./modularisation-plan.md) — completed extraction boundary and deferred work.
- [Privacy and security](./privacy-security.md) — data flows and security boundaries.
- [Security policy](../SECURITY.md) — vulnerability reporting.

## Clinical governance and safety

- [Clinical hazard analysis](./clinical-hazard-analysis.md) — concise hazard overview.
- [Risk-management file](./risk-management-file.md) — preliminary hazard/control register and outstanding risk work.
- [Clinical review and usability plan](./clinical-review-and-usability-plan.md) — independent review and usability activities.
- [Accessibility review](./accessibility-audit.md) — automated scope and outstanding manual checks.
- [Public privacy notice](https://stoneaaronstone.github.io/sg-frs-2023/privacy.html) — rendered privacy policy.

## Change and release records

- [Release process](./release-process.md) — change control and release gates.
- [Changelog](../CHANGELOG.md) — published versions and maintenance history.
- [v1.9.4 release notes](./release-notes-v1.9.4.md)
- [v1.9.3 release notes](./release-notes-v1.9.3.md)

## Authority and limitations

The source register identifies the primary references. The clinical traceability matrix records how selected requirements map to implementation and tests. The code and tests show current software behaviour; neither alone proves clinical correctness. Independent clinical/pharmacist review and formal risk acceptance remain outstanding. Do not use these documents as a substitute for current guidelines, product information or clinical judgement.
