# SG-FRS-2023 Clinical Calculator

[![Regression tests](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/test.yml)
[![GitHub Pages deployment](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/deploy.yml)

**Published application release:** v1.9.4  
**Maintenance baseline:** `fbfaea8712015c753ee1fd0d61d8fe51c38594f2` (8 December 2026)  
**Baseline regression / browser workflow:** [47982062046](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47982062046) — passed  
**Baseline Pages deployment:** [47982062072](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47982062072) — passed  
**Hosting:** static Progressive Web App on GitHub Pages  
**Intended context:** Singapore healthcare-professional reference and decision support

A browser-based tool combining the 2023 Singapore-modified Framingham Risk Score (SG-FRS-2023) with selected ACE / MOH lipid-management pathways, including familial hypercholesterolaemia assessment, renal-dose context and hypertriglyceridaemia prompts.

## Access

- **Live application:** https://stoneaaronstone.github.io/sg-frs-2023/
- **Published release snapshot:** https://stoneaaronstone.github.io/sg-frs-2023/preview/v1.9.4/ (historical snapshot, not the current maintenance build)
- **Repository:** https://github.com/stoneaaronstone/sg-frs-2023
- **Privacy notice:** https://stoneaaronstone.github.io/sg-frs-2023/privacy.html
- **Feedback:** https://github.com/stoneaaronstone/sg-frs-2023/issues/new/choose

The published release remains v1.9.4. Subsequent maintenance commits, including the fixes recorded in the changelog, do not silently alter the release tag or constitute a new published application release.

## Scope and capabilities

- SG-FRS-2023 10-year coronary heart disease risk estimation for supported adults.
- Condition-first routing for established ASCVD, familial hypercholesterolaemia (FH), diabetes, CKD and severe LDL-C.
- Dutch Lipid Clinic Network (DLCN) scoring and clinician-recorded FH assessment outcomes.
- Government Assistance for Cancer (GAC) referral prompts, with eligibility and documentation caveats.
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

**Governance and assurance status:** the 8 December 2026 maintenance baseline passed the recorded automated regression, Chromium smoke, automated axe-core scan and GitHub Pages deployment workflows. These are software-engineering checks, not clinical validation. Independent clinician sign-off, independent pharmacist sign-off, formal HSA classification determination, penetration testing, WCAG conformance certification and broad clinical deployment are not claimed. The project remains independently maintained and has been used for informal testing with a small trusted group. See [verification and validation](./docs/validation.md), [risk management](./docs/risk-management-file.md) and the [clinical review plan](./docs/clinical-review-and-usability-plan.md).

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

## Local development and tests

Use Node.js 24 and serve the repository root through a local static HTTP server. Run the Node suite with:

```bash
node --test tests/*.test.mjs
```

The application is static; ordinary local testing does not require a backend or build step. CI additionally runs the Chromium smoke workflow and automated accessibility scan. Consult the workflow definitions and exact run logs for the authoritative execution details.
