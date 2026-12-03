# Documentation index

This directory contains the maintained product and engineering documentation for SG-FRS-2023.

| Document | Audience | Purpose |
|---|---|---|
| [Clinical workflow and decision logic](./clinical-workflow.md) | Clinicians, clinical reviewers, developers | Intended use, pathway behaviour, assumptions and safety invariants |
| [System architecture](./architecture.md) | Developers and maintainers | Runtime components, data flow, PWA cache and deployment architecture |
| [Verification and validation plan](./validation.md) | QA, clinical reviewers, maintainers | Test evidence, residual limitations and release acceptance |
| [Release management](./release-process.md) | Maintainers | Versioning, release gates, publication and rollback |
| [Privacy and security model](./privacy-security.md) | Users, maintainers and reviewers | Data handling, trust boundaries and security limitations |
| [Draft v1.9.3 release notes](./release-notes-v1.9.3-draft.md) | Users and release reviewers | Proposed user-facing summary; not published release notes |

## Repository-level records

- [README](../README.md) — product overview, intended use and getting started.
- [CHANGELOG](../CHANGELOG.md) — chronological application and maintenance changes.
- [Clinical source register](../SOURCES.md) — authoritative references and historical source-to-code evidence.
- [Pre-release audit](../PRE_RELEASE_AUDIT.md) — current readiness disposition and open release gates.
- [Privacy notice](../privacy.html) — public-facing privacy statement.
- [Security policy](../SECURITY.md) — vulnerability reporting instructions.

## Document governance

Documents describe the current candidate only where explicitly stated. Historical audit rows retain their original version/commit scope. When a change affects clinical behaviour, privacy, data flow, deployment or release state, update the relevant specification and evidence record in the same change.

Do not interpret documentation presence as proof that a control has been independently assessed or that a release has been approved.
