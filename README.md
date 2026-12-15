# SG-FRS-2023 Calculator & ACE Lipid Guide

[![Regression tests](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/test.yml)
[![GitHub Pages deployment](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/deploy.yml)
[![Latest release](https://img.shields.io/github/v/release/stoneaaronstone/sg-frs-2023?label=latest%20release)](https://github.com/stoneaaronstone/sg-frs-2023/releases/latest)

**Current published release:** v2.0.1 (13 December 2026; [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v2.0.1))  
**Release tag target:** `59be9e4150fdbe494b35f1c83dec75f19ccb068a` (PR #273 merge commit).  
**Application-code merge:** PR #204 at `4123419250cf6076ac5d5a4463b356dc567f69c6`.  
**PWA update fix included:** PR #272, promoted to `main` through PR #273.  
**Current service-worker cache:** v136 (post-release PWA maintenance; the v2.0.1 release was published with cache v132).

A focused clinical reference and decision-support tool combining the 2023 Singapore-modified Framingham Risk Score (SG-FRS-2023) with selected ACE / MOH lipid-management pathways.

- **Live application:** https://stoneaaronstone.github.io/sg-frs-2023/
- **Project overview and clinical scope:** https://stoneaaronstone.github.io/sg-frs-2023/about.html
- **Repository:** https://github.com/stoneaaronstone/sg-frs-2023
- **Privacy notice:** https://stoneaaronstone.github.io/sg-frs-2023/privacy.html
- **Feedback:** https://github.com/stoneaaronstone/sg-frs-2023/issues/new/choose

## v2.0.1 — a clearer SG-FRS & ACE Lipid Guide experience

A more guided, more consistent and more mobile-friendly experience for primary-care lipid assessment. v2.0.1 refines how the existing SG-FRS and ACE-aligned workflows reveal relevant questions, interpret LDL-C history and communicate selected treatment-safety considerations—without changing the SG-FRS scoring formula.

- **A more guided assessment:** FH, LDL-C, diabetes, CKD and triglyceride pathways have clearer prompts and more deliberate progressive disclosure, so relevant questions appear when they are needed.
- **More reliable FH assessment inputs:** genetic testing status is distinguished as not assessed, negative or pathogenic/likely pathogenic. DLCN scoring now follows the current LDL-C treatment state, using historical untreated LDL-C only when the current result is treated.
- **Clearer diabetes risk assessment:** the DM-specific risk-factor assessment appears only when diabetes is selected. It distinguishes not assessed, risk factor present and assessed with none identified.
- **More focused medicine-safety guidance:** selected statin and fenofibrate renal-dose cautions, severe triglyceride and dialysis routing, rosuvastatin 40 mg specialist-supervision reminders, and an ezetimibe hepatic-safety reminder are surfaced in the relevant pathways.
- **More responsive, less cluttered layout:** refined mobile spacing, improved alignment in Patient Demographics and LDL-C / renal-function sections, and cleaner disclosure of contextual guidance.
- **More immediate input feedback:** age and LDL-C range errors are shown while typing and clear when corrected, with accessibility state kept in sync.
- **More dependable app updates:** the service-worker update flow and existing-client upgrade tests have been strengthened to reduce the chance of users remaining on stale application code.

These are workflow, interface and software-safety improvements. They do not change the SG-FRS scoring formula, and they do not constitute independent clinical validation. See the [release notes](./docs/release-notes-v2.0.1.md) for implementation detail and verification boundaries.

**Release status:** v2.0.1 was published on 13 December 2026. The tag identifies the final `main` snapshot including PR #273's service-worker first-control reload fix. The project owner reported successful manual functional checks on laptop, iPad and mobile. Independent clinical validation and formal clinician/pharmacist sign-off are not claimed.

## What the tool covers

- SG-FRS-2023 10-year coronary heart disease risk estimation for supported adults.
- Condition-first routing for established ASCVD, familial hypercholesterolaemia (FH), diabetes, CKD and severe LDL-C.
- Dutch Lipid Clinic Network (DLCN) scoring and clinician-recorded FH assessment outcomes.
- MOH Genomic Assessment Centre (GAC) referral prompts, with eligibility and documentation caveats.
- Selected ACE-aligned LDL-C targets, statin-intensity review and medicine-interaction checks.
- Cockcroft–Gault creatinine-clearance (CrCl) context and selected statin / fenofibrate renal safeguards.
- A separate triglyceride and pancreatitis-risk workflow.

## Clinical safety boundary

This is a bounded reference and decision-support aid—not a comprehensive prescribing system, diagnostic service, complete drug-interaction database or patient record. It must not be used as an autonomous decision-maker or sole basis for treatment.

Independently verify patient history, examination, laboratory data, comorbidities, the complete medication list, current local guidance and the exact Singapore product information before acting.

- SG-FRS estimates coronary heart disease outcomes; it is not a total ASCVD or stroke-risk score.
- Cockcroft–Gault estimates CrCl, not eGFR, and does not diagnose or stage CKD.
- DLCN scoring and genetic results do not replace clinician diagnosis of FH.
- Displayed dose options are prompts, not prescriptions.
- Confirm contraindications, interactions, formulation-specific restrictions and monitoring requirements independently.
- Do not enter names, NRIC/FIN numbers, dates of birth, contact details or other identifiable patient information.

## Privacy and feedback

Clinical inputs and derived results are processed in browser memory and are not intentionally transmitted to the maintainer. The application has no patient account or application database. The optional feedback form sends the category, title, free-text details and limited technical metadata to a public GitHub issue; it does not automatically attach calculator inputs or results.

Submit synthetic examples only. Never include patient information, identifiable screenshots, credentials or confidential institutional material. The public feedback endpoint has request validation, origin checks, a honeypot and a 32 KB body limit. It also enforces a per-IP limit of five accepted submissions in a rolling 10-minute window through a Cloudflare Durable Object. Requests are rejected if the limiter is unavailable. This is an abuse-control measure, not comprehensive DDoS protection. See [privacy and security](./docs/privacy-security.md).

## Verification and governance

The merged v2.0.1 application baseline has passed its recorded automated regression workflows. Automated software checks do not establish clinical validity, independent clinician/pharmacist sign-off, security certification or WCAG conformance.

The project remains independently maintained and is intended for informal testing by a small trusted group of healthcare professionals. Broad clinical deployment is not claimed. See [verification and validation](./docs/validation.md), [risk management](./docs/risk-management-file.md) and the [clinical review plan](./docs/clinical-review-and-usability-plan.md).

## Documentation

The [documentation index](./docs/README.md) is the navigation authority.

| Record | Purpose |
|---|---|
| [Changelog](./CHANGELOG.md) | User-facing summary and version history |
| [v2.0.1 release notes](./docs/release-notes-v2.0.1.md) | Release changes, verification evidence and known limitations |
| [Clinical source register](./SOURCES.md) | Source hierarchy and reference maintenance |
| [Clinical workflow](./docs/clinical-workflow.md) | Pathway precedence and key clinical distinctions |
| [Clinical rule traceability](./docs/clinical-rule-traceability.md) | Selected source-to-requirement-to-code-to-test links |
| [Architecture](./docs/architecture.md) | Runtime, modules, state and PWA design |
| [Verification and validation](./docs/validation.md) | Commit-specific evidence and limitations |
| [Risk-management file](./docs/risk-management-file.md) | Hazard/control register and residual work |
| [Privacy and security](./docs/privacy-security.md) | Data flows and privacy/security boundaries |
| [Release process](./docs/release-process.md) | Change control and publication gates |
| [Security policy](./SECURITY.md) | Vulnerability reporting |

## Local development and tests

Use Node.js 24 and serve the repository root through a local static HTTP server. The application is static; ordinary local testing does not require a backend or build step.

Run the Node regression suite:

```bash
node --test tests/*.test.mjs
```

Run the complete local verification set with the repository's installed Playwright and axe-core dependencies:

```bash
node --test tests/*.test.mjs
node tests/header-layout.mjs
node tests/browser-smoke.mjs
node tests/accessibility-audit.mjs
```

CI workflows provide the authoritative record of checks executed against each commit.
