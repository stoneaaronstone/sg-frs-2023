# Project documentation

**Navigation authority:** this index  
**Previous published release:** v2.0.0 (9 December 2026; public GitHub Release)  
**Current published release:** v2.0.1 (13 December 2026; [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v2.0.1))  
**v2.0.1 tag target:** `59be9e4150fdbe494b35f1c83dec75f19ccb068a` (PR #273 merge commit)  
**Original application-code merge:** `4123419250cf6076ac5d5a4463b356dc567f69c6` (PR #204)  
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

## Repository workflow

- [Branching and production hotfix workflow](./branching-and-hotfix-workflow.md) — separation of production hotfixes from ongoing beta development, promotion and back-port steps.

## Engineering assurance

- [Architecture](./architecture.md) — runtime components, module responsibilities, data flow and PWA design.
- [Software verification plan](./software-verification-plan.md) — test strategy, evidence requirements and release gates.
- [Verification test catalogue](./test-catalogue.md) — test-suite responsibilities and coverage boundaries.
- [Security threat model](./security-threat-model.md) — trust boundaries, threats, controls and security verification.
- [Verification and validation record](./validation.md) — exact maintenance commit, workflow evidence, test results and limitations.
- [Modularisation boundary](./modularisation-plan.md) — completed extraction boundary and deferred work.
- [Privacy and security](./privacy-security.md) — data flows and privacy/security boundaries.
- [Cloudflare feedback rate limiter](../cloudflare/feedback-rate-limiter/README.md) — deployment and Pages binding setup for the feedback abuse control.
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
- [v2.0.1 release notes](./release-notes-v2.0.1.md) — merged application baseline, verification evidence and explicit release limitations
- [v2.0.0 release notes](./release-notes-v2.0.0.md) — published v2.0.0 release; post-release maintenance is tracked separately on `main`
- [v1.9.4 release notes](./release-notes-v1.9.4.md)
- [v1.9.3 release notes](./release-notes-v1.9.3.md)
- [Superseded pre-release audit pointer](../PRE_RELEASE_AUDIT.md) — retained for compatibility; not current release evidence.

## Audit records

- [v2.1 end-to-end UX audit](./v2.1-ux-audit.md) — initial source-level findings, prioritised manual test protocol and implementation sequence.
- [Cross-pathway combination and precedence audit](./audits/cross-pathway-precedence-review.md) — static review findings, selected test coverage and remaining integration matrix gap.
- [Offline/service-worker audit](./audits/offline-service-worker-review.md) — static review findings and unclosed runtime verification gap.

## Source URL verification

The authoritative source register is [`SOURCES.md`](../SOURCES.md). Before a release, verify every external link with [`scripts/check-source-links.mjs`](../scripts/check-source-links.mjs), review redirect destinations and record results in [validation](./validation.md). A URL's presence in the register does not establish that it is reachable or still points to the intended clinical source.

## Evidence interpretation and limitations

The source register identifies the references used by the project. The traceability matrix records selected mappings from requirements and sources to implementation and tests. The source code and tests describe implemented behaviour; neither independently proves clinical correctness.

The v2.0.0 tag points to `880354f99aa171fc5b37d13f3a0ba07173576306`. v2.0.1 was published on 13 December 2026; its tag points to `59be9e4150fdbe494b35f1c83dec75f19ccb068a`, including the PR #273 promotion of the first-control reload fix. The original application-code merge was PR #204 at `4123419250cf6076ac5d5a4463b356dc567f69c6`. Release and maintenance verification/deployment evidence are recorded in [validation](./validation.md). They do not establish exhaustive testing, independent clinical validation, safe routine clinical use, WCAG conformance, penetration-test completion, regulatory classification or approval.

Independent clinician and pharmacist review, formal risk acceptance, regulatory assessment and broader structured usability/manual testing remain outstanding. Do not use these records as a substitute for current guidelines, product information or clinical judgement.
