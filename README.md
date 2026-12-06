# SG-FRS-2023 Clinical Calculator

[![Regression tests](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/test.yml)
[![GitHub Pages deployment](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/deploy.yml)

**Release line:** v1.9.4  
**Application version:** v1.9.4  
**Platform:** static, installable web application  
**Intended setting:** Singapore primary care  
**Deployment status:** GitHub Pages deployment succeeded from current `main` on 6 December 2026.  
**Current main commit:** `edfbf4be0a70699e74d01343b88c470b2b60490b` (PR #37 unique Pages artifact deployment fix)  
**Application release:** v1.9.4 remains the published application version; subsequent post-release hardening commits are tracked separately from the release tag.  
**Latest regression workflow before PR #37:** [47643423184](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47643423184) — 266 Node tests passed; Chromium smoke and nine-scenario axe scan succeeded. Post-PR #37 regression workflow [47645685557](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47645685557) has Node passed; Chromium/axe completion is pending confirmation.  
**Latest Pages deployment:** [47645685580](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47645685580) — succeeded from current `main`; unique artifact `github-pages-47645685580-1` was uploaded and deployed successfully.  
**Official publication:** [v1.9.4 Git tag](https://github.com/stoneaaronstone/sg-frs-2023/tree/v1.9.4) and [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.4) published on 6 December 2026. The release audit documents the remaining manual desktop/mobile/PWA acceptance checks.

A browser-based clinical decision-support tool for Singapore cardiovascular risk assessment and lipid-management workflows. It combines the 2023 Singapore-modified Framingham Risk Score (SG-FRS-2023) with selected ACE / MOH pathways for LDL-C management, familial hypercholesterolaemia (FH), renal dose review and hypertriglyceridaemia.

## Open the application

- **Live application:** https://stoneaaronstone.github.io/sg-frs-2023/
- **v1.9.4 feature preview (test only):** https://raw.githack.com/stoneaaronstone/sg-frs-2023/d908b215c6da273f3f22402b46fd6330f370cee0/preview/v1.9.4/index.html
- **Source repository:** https://github.com/stoneaaronstone/sg-frs-2023
- **Privacy notice:** [privacy.html](./privacy.html)

The live site is deployed from `main`. A feature-branch preview is not the public release.

## What it supports

- SG-FRS-2023 10-year coronary heart disease risk estimation for supported Chinese, Malay and Indian adults aged 20–79.
- Separate patient-demographics section for exact age and biological sex, followed by existing high-risk-condition screening.
- Condition-first routing for established ASCVD, diabetes, CKD, severe LDL-C and FH assessment.
- Dutch Lipid Clinic Network (DLCN) scoring with explicit untreated-LDL handling and clinician-recorded FH outcomes.
- MOH Genomic Assessment Centre (GAC) referral prompts, including documented historical LDL-C, report verification and subsidy caveats.
- ACE-aligned LDL-C targets, statin-intensity review, ezetimibe prompts and selected statin interaction checks.
- Cockcroft–Gault CrCl calculation and selected statin / fenofibrate renal-dose safeguards.
- Separate triglyceride and pancreatitis-risk workflow.

The tool is not a comprehensive prescribing system, drug-interaction database, diagnostic service or substitute for clinical judgement.

## Clinical use and safety

Use the application as a structured prompt, not an autonomous decision-maker.

- Confirm the patient's history, examination, laboratory results, comorbidities and complete medication list.
- Check the current ACE guideline, MOH / Healthier SG protocol and exact Singapore-registered product information before acting.
- Interpret every recommendation in the patient's clinical context. Dose options are not prescriptions.
- CrCl is estimated with Cockcroft–Gault and is **not eGFR**. Do not use it to diagnose CKD or infer eGFR.
- A clinician must make the FH diagnosis. A DLCN score or genetic result does not replace clinical assessment.
- Do not enter patient names, NRICs, dates of birth, contact details or other identifying information.

**Clinical governance:** source-to-code review and extensive automated testing are documented. Independent clinician sign-off, a formal HSA classification determination, penetration testing and accessibility-conformance certification are not claimed. See [SOURCES.md](./SOURCES.md), [validation](./docs/validation.md) and the [release audit](./PRE_RELEASE_AUDIT.md).

## Privacy and data handling

The calculator runs in the browser and has no application database or patient account. Patient-entered clinical values are processed in page memory and are not intentionally transmitted to the maintainer. The app stores only a local theme preference. Aggregate site analytics are provided by Cloudflare Web Analytics. The Share dialog renders its QR code as inline SVG locally; it contains only the public application URL, includes no patient inputs or summaries, and does not request an image from a third-party QR service. See the [privacy notice](./privacy.html) for the complete data-flow description.

Do not use the calculator as a patient record or enter identifiable health information.

## Feedback, bug reports and feature requests

We welcome reports that help identify calculation problems, clinical-pathway issues, outdated sources, technical bugs and usability improvements.

- **Report a bug or clinical issue:** [Open a new issue](https://github.com/stoneaaronstone/sg-frs-2023/issues/new/choose) and select **Clinical feedback or bug report**.
- **Suggest an improvement or feature:** use the same issue form and select **Usability or accessibility suggestion** or **Other**. Start the report title with `[Feature request]` and describe the proposed use case.
- **Help us reproduce a problem:** include the application version, browser/device, steps to reproduce, expected result and actual result. Include a supporting guideline or product-information source for clinical reports where possible.

**Please protect patient confidentiality.** This is a public repository: submit synthetic, non-identifiable examples only. Never include patient names, NRIC/FIN numbers, dates of birth, contact details, medical-record numbers, identifiable screenshots, medical records, credentials or confidential institutional information.

The issue tracker is not for urgent patient-care questions, patient-specific treatment advice or emergency support. Follow your usual clinical escalation pathways for patient-care concerns. Do not post sensitive security vulnerability details in a public issue.

## Documentation

| Document | Purpose |
|---|---|
| [Documentation index](./docs/README.md) | Start here; links to all technical and clinical documents |
| [Clinical sources](./SOURCES.md) | Primary-source register and source-to-rule traceability |
| [Clinical workflow](./docs/clinical-workflow.md) | Pathway precedence, thresholds, renal rules and clinical limits |
| [Architecture](./docs/architecture.md) | Application structure, state, PWA and deployment |
| [Validation](./docs/validation.md) | Automated test coverage and manual-verification limits |
| [Post-release hardening evidence](./docs/post-release-hardening.md) | PR #30 accessibility remediation, PRs #36–#37 offline sharing/deployment hardening, exact CI/deployment evidence and remaining manual work |
| [Post-release handover](./docs/post-release-handover.md) | Consolidated release status, engineering evidence, governance limitations and outstanding review/acceptance work |
| [Preliminary WCAG 2.2 audit](./docs/accessibility-audit.md) | Source-level accessibility findings and outstanding manual checks |
| [Clinical hazard analysis](./docs/clinical-hazard-analysis.md) | Preliminary hazards, controls and open clinical-safety work |
| [Clinical review and usability plan](./docs/clinical-review-and-usability-plan.md) | Independent review and real-device user-testing protocol |
| [Modularisation plan](./docs/modularisation-plan.md) | Staged architecture refactor without clinical behaviour changes |
| [Privacy and security](./docs/privacy-security.md) | Data flows, third parties and security boundaries |
| [Release process](./docs/release-process.md) | Versioning, CI, deployment and release controls |
| [Release notes v1.9.4](./docs/release-notes-v1.9.4.md) | User-facing summary of this release |
| [Changelog](./CHANGELOG.md) | Concise version history |

## Development

The application is currently a static HTML/CSS/JavaScript project. The staged modularisation plan is documented separately; no wholesale rewrite is proposed.

Requirements: Node.js 24 for the regression suite.

```bash
node --test tests/*.test.mjs
```

The GitHub Actions regression workflow runs on pushes and pull requests. The GitHub Pages deployment workflow runs on pushes to `main`, and reruns the regression suite before publishing.

## Source rights

The repository does not declare a blanket licence for third-party clinical guidelines, score sheets or product information. Public accessibility does not grant permission to reproduce or redistribute protected material. Confirm applicable rights before commercial reuse.
