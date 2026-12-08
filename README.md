# SG-FRS-2023 Clinical Calculator

[![Regression tests](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/test.yml)
[![GitHub Pages deployment](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/deploy.yml)
[![Release candidate](https://img.shields.io/badge/release-v2.0.0--candidate-blue)](./docs/release-notes-v2.0.0.md)

**Release build:** v2.0.0 (merged and deployed 9 December 2026; GitHub Release tag pending)  
**Tested PR head:** `7157fb7056ccaa19d252ad1d69233ceaffe2166d`  
**Merge commit:** `c1dea26d9e4e956a08fff7400bc7f8f96e176300`  
**Verification:** Node regression, responsive header, Chromium smoke and configured axe-core checks passed on the PR head; post-merge Node regression passed.  
**Deployment:** GitHub Pages deployment succeeded (run [48183278222](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48183278222)). Git tag/GitHub Release publication remains pending.
**Hosting:** static Progressive Web App on GitHub Pages  
**Intended context:** Singapore healthcare-professional reference and decision support

A browser-based tool combining the 2023 Singapore-modified Framingham Risk Score (SG-FRS-2023) with selected ACE / MOH lipid-management pathways, including familial hypercholesterolaemia assessment, renal-dose context and hypertriglyceridaemia prompts.

## Access

- **Live application:** https://stoneaaronstone.github.io/sg-frs-2023/
- **Repository:** https://github.com/stoneaaronstone/sg-frs-2023
- **Privacy notice:** https://stoneaaronstone.github.io/sg-frs-2023/privacy.html
- **Feedback:** https://github.com/stoneaaronstone/sg-frs-2023/issues/new/choose

The v2.0.0 build is merged and deployed. The formal Git tag/GitHub Release has not yet been published.

## Scope and capabilities

- SG-FRS-2023 10-year coronary heart disease risk estimation for supported adults.
- Condition-first routing for established ASCVD, familial hypercholesterolaemia (FH), diabetes, CKD and severe LDL-C.
- Dutch Lipid Clinic Network (DLCN) scoring and clinician-recorded FH assessment outcomes.
- GAC referral prompts, with eligibility and documentation caveats.
- Selected ACE-aligned LDL-C targets, statin-intensity review and medicine-interaction checks.
- Cockcroft–Gault creatinine-clearance (CrCl) context and selected statin / fenofibrate renal safeguards.
- A separate triglyceride and pancreatitis-risk workflow.

This is a bounded reference and decision-support aid. It is not a comprehensive prescribing system, diagnostic service, complete drug-interaction database, patient record, or substitute for clinical judgement.

## Clinical safety boundary

Use the application as a structured prompt, never as an autonomous decision-maker or sole basis for treatment. Independently verify patient history, examination, laboratory data, comorbidities, complete medication list, current local guidance and the exact Singapore product information before acting.

- SG-FRS estimates coronary heart disease outcomes; it is not a total ASCVD or stroke-risk score.
- Cockcroft–Gault estimates CrCl, not eGFR, and does not diagnose or stage CKD.
- DLCN scoring and genetic results do not replace clinician diagnosis of FH.
- Displayed dose options are prompts, not prescriptions.
- Confirm contraindications, interactions, formulation-specific restrictions and monitoring requirements independently.
- Do not enter names, NRIC/FIN numbers, dates of birth, contact details or other identifiable patient information.

**Governance and assurance status:** v2.0.0 engineering verification and Pages deployment evidence are recorded against the exact commits in the validation record. These are software-engineering checks, not clinical validation. Independent clinician sign-off, independent pharmacist sign-off, formal HSA classification determination, penetration testing, WCAG conformance certification and broad clinical deployment are not claimed. The project remains independently maintained and has been used for informal testing with a small trusted group. See [verification and validation](./docs/validation.md), [risk management](./docs/risk-management-file.md) and the [clinical review plan](./docs/clinical-review-and-usability-plan.md).

## Privacy and data handling

Clinical inputs and derived results are processed in browser memory and are not intentionally transmitted to the maintainer. The application has no patient account or application database. Theme preference is stored locally. Cloudflare Web Analytics provides aggregate site measurement. QR sharing is rendered locally as inline SVG and encodes only the public application URL. Review the [public privacy notice](https://stoneaaronstone.github.io/sg-frs-2023/privacy.html) and [privacy/security record](./docs/privacy-security.md) before use.

## Reporting feedback

Use the GitHub issue forms for reproducible technical, clinical-source or usability reports. Submit synthetic examples only. Never include patient information, identifiable screenshots, credentials or confidential institutional material. The issue tracker is not for urgent or patient-specific clinical advice.

## Controlled documentation

The [documentation index](./docs/README.md) is the navigation authority.

| Record | Purpose |
|---|---|
| [Document control](./docs/document-control.md) | Document lifecycle, status, ownership and change control |
| [Software requirements](./docs/software-requirements.md) | Intended use, scope, constraints and requirements |
| [Clinical source register](./SOURCES.md) | Source hierarchy and reference maintenance |
| [Clinical rule traceability](./docs/clinical-rule-traceability.md) | Selected source-to-requirement-to-code-to-test links |
| [Clinical workflow](./docs/clinical-workflow.md) | Pathway precedence and key clinical distinctions |
| [Architecture](./docs/architecture.md) | Runtime, modules, state and PWA design |
| [Software verification plan](./docs/software-verification-plan.md) | Verification methods, evidence and release gates |
| [Verification test catalogue](./docs/test-catalogue.md) | Test suite responsibilities and evidence boundaries |
| [Verification and validation record](./docs/validation.md) | Commit-specific evidence and limitations |
| [Risk-management file](./docs/risk-management-file.md) | Hazard/control register and residual work |
| [Clinical hazard analysis](./docs/clinical-hazard-analysis.md) | Clinical hazard scenarios and controls |
| [Security threat model](./docs/security-threat-model.md) | Trust boundaries, threats and mitigations |
| [Privacy and security](./docs/privacy-security.md) | Data flows and privacy/security boundaries |
| [Accessibility review](./docs/accessibility-audit.md) | Automated results and manual evaluation protocol |
| [Clinical review and usability plan](./docs/clinical-review-and-usability-plan.md) | Independent review and usability work |
| [Standards reference register](./docs/standards-reference.md) | Reference frameworks; no conformity claim |
| [Release process](./docs/release-process.md) | Change control and publication gates |
| [Changelog](./CHANGELOG.md) | Published releases and post-release maintenance |
| [Security policy](./SECURITY.md) | Vulnerability reporting |

## Architecture and responsive support

The browser application is composed from focused pure calculation, clinical decision, state-transition, view-model, formatting and theme modules under `src/`, with `index.html` retaining DOM composition and workflow orchestration. The responsive interface supports compact mobile presentation and a wider desktop/tablet layout; theme modes include Light, Dark and Auto. See [architecture](./docs/architecture.md) for the implementation-derived module inventory and boundaries.

## Local development and tests

Use Node.js 24 and serve the repository root through a local static HTTP server. Run the Node suite with:

```bash
node --test tests/*.test.mjs
```

The application is static; ordinary local testing does not require a backend or build step. Run the complete local verification set with Node.js 24 and the repository's installed Playwright/axe-core dependencies:

```bash
node --test tests/*.test.mjs
node tests/header-layout.mjs
node tests/browser-smoke.mjs
node tests/accessibility-audit.mjs
```

CI runs these checks in the configured workflow. Consult the workflow definitions and exact run logs for the authoritative execution details.
