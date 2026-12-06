# Documentation

Use this index to find the authoritative project, clinical and engineering documents. The current deployed application is **v1.9.4**. GitHub Pages deployment and formal v1.9.4 publication succeeded on 6 December 2026; see the [release audit](../PRE_RELEASE_AUDIT.md) for remaining manual desktop/mobile/PWA acceptance.

## Start here

- [Project README](../README.md) — application purpose, intended use, privacy summary and development setup.
- [Clinical source register](../SOURCES.md) — primary Singapore sources and source-to-rule traceability.
- [Release audit](../PRE_RELEASE_AUDIT.md) — exact release evidence, CI result and unresolved limitations.

## Clinical and product documentation

- [Clinical workflow](./clinical-workflow.md) — pathway precedence, FH/DLCN, GAC, LDL-C, renal and triglyceride decision rules.
- [Release notes v1.9.4](./release-notes-v1.9.4.md) — user-facing summary of the deployed v1.9.4 application.
- [Release notes v1.9.3](./release-notes-v1.9.3.md) — previous stable release.

## Engineering and governance

- [Architecture](./architecture.md) — static application structure, state flow, PWA caching and deployment.
- [Validation](./validation.md) — automated coverage, test execution and manual-verification limits.
- [WCAG 2.2 accessibility review](./accessibility-audit.md) — source-level findings, automated scan evidence and outstanding manual test protocol.
- [Clinical hazard analysis](./clinical-hazard-analysis.md) — preliminary hazard register, risk controls and future adoption / monitoring requirements.
- [Deferred clinical review and usability plan](./clinical-review-and-usability-plan.md) — future independent review, adoption feedback and structured usability protocol.
- [Modularisation plan](./modularisation-plan.md) — staged refactor sequence and parity requirements.
- [Privacy and security](./privacy-security.md) — data flows, third-party services, storage and security boundaries.
- [Release process](./release-process.md) — versioning, branch controls, CI, deployment and publication.
- [Public privacy notice](../privacy.html) — user-facing privacy policy.
- [Security reporting](../SECURITY.md) — vulnerability reporting and handling.

## Source of truth

Clinical thresholds and product-specific dosing must be checked against the current primary sources in [SOURCES.md](../SOURCES.md). This documentation explains how the application implements selected rules; it does not replace the source guideline or product insert.
