# Documentation

Use this index to find the authoritative project, clinical and engineering documents. The current deployed application is **v1.9.4**. Post-release maintenance through PR #59 is merged; main regression, Chromium/automated accessibility checks and Pages deployment passed on 6 December 2026. See the [latest handover](./post-release-handover.md) and [validation evidence](./validation.md).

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
- [Post-release hardening evidence](./post-release-hardening.md) — PR #30 accessibility remediation and post-release maintenance through PR #59, exact CI/deployment evidence and remaining manual work.
- [Preliminary WCAG 2.2 audit](./accessibility-audit.md) — source-level findings, priorities and manual acceptance plan.
- [Clinical hazard analysis](./clinical-hazard-analysis.md) — initial hazard register and risk-control work.
- [Clinical review and usability plan](./clinical-review-and-usability-plan.md) — independent clinical review and real-device acceptance protocol.
- [Modularisation plan](./modularisation-plan.md) — staged refactor sequence and parity requirements.
- [Privacy and security](./privacy-security.md) — data flows, third-party services, storage and security boundaries.
- [Release process](./release-process.md) — versioning, branch controls, CI, deployment and publication.
- [Public privacy notice](../privacy.html) — user-facing privacy policy.
- [Security reporting](../SECURITY.md) — vulnerability reporting and handling.

## Source of truth

Clinical thresholds and product-specific dosing must be checked against the current primary sources in [SOURCES.md](../SOURCES.md). This documentation explains how the application implements selected rules; it does not replace the source guideline or product insert.
