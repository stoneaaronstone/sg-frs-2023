# SG-FRS-2023 Clinical Calculator

[![Regression tests](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/test.yml)
[![GitHub Pages deployment](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/deploy.yml)

**Release line:** v1.9.4  
**Deployment status:** latest main-baseline deployment attempt failed; see [verification record](./docs/validation.md).  
**Current maintenance baseline:** `aa3ec239b27532919e28551d0ce4fc3d8ec2b5cc`  
**Latest regression and browser checks:** [47858510422](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47858510422) — Node regression and Chromium browser smoke passed.  
**Last recorded successful Pages deployment:** [47853234906](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47853234906) — from the earlier baseline `676665416c53691e8e874b511a472ad80497015a`.  
**Published application release:** v1.9.4  
**Deployment:** static Progressive Web App hosted on GitHub Pages  
**Intended context:** Singapore healthcare-professional reference and decision support

A browser-based tool combining the 2023 Singapore-modified Framingham Risk Score (SG-FRS-2023) with selected ACE / MOH lipid-management pathways, including FH assessment, renal-dose context and hypertriglyceridaemia prompts.

## Open the application

- **Live application:** https://stoneaaronstone.github.io/sg-frs-2023/
- **Archived v1.9.4 test snapshot:** https://stoneaaronstone.github.io/sg-frs-2023/preview/v1.9.4/ (historical preview; not the current main deployment)
- **Repository:** https://github.com/stoneaaronstone/sg-frs-2023
- **Privacy notice:** [Privacy notice](https://stoneaaronstone.github.io/sg-frs-2023/privacy.html)

The published release remains v1.9.4. Later maintenance commits do not silently change the release tag or constitute a new release.

## Main capabilities

- SG-FRS-2023 10-year coronary heart disease risk estimation for supported adults.
- Condition-first routing for established ASCVD, diabetes, CKD, severe LDL-C and FH assessment.
- DLCN scoring and clinician-recorded FH outcomes.
- GAC referral prompts with eligibility and documentation caveats.
- ACE-aligned LDL-C targets, statin-intensity review and selected interaction checks.
- Cockcroft–Gault CrCl context and selected statin / fenofibrate renal safeguards.
- A separate triglyceride and pancreatitis-risk workflow.

This is not a comprehensive prescribing system, diagnostic service, drug-interaction database or substitute for clinical judgement.

## Clinical safety boundary

Use the application as a structured prompt, not an autonomous decision-maker. Verify patient history, examination, laboratory data, comorbidities and the complete medication list. Check current ACE guidance, MOH / Healthier SG protocols and the exact Singapore product information before acting.

- SG-FRS estimates coronary heart disease outcomes; it is not a total ASCVD or stroke-risk score.
- Cockcroft–Gault estimates creatinine clearance (CrCl), not eGFR, and does not diagnose or stage CKD.
- DLCN scoring and genetic results do not replace clinician diagnosis of FH.
- Dose options are prompts, not prescriptions.
- Do not enter names, NRIC/FIN numbers, dates of birth, contact details or other identifiable patient information.

**Governance status:** independent clinician sign-off, independent pharmacist sign-off, formal HSA classification determination, penetration testing and accessibility-conformance certification are not claimed. The project is used for personal development and informal testing with a small trusted group; it is not represented as broadly deployed or independently clinically validated. See [validation](./docs/validation.md) and [clinical review plan](./docs/clinical-review-and-usability-plan.md).

## Privacy

Clinical inputs and derived results are processed in browser memory and are not intentionally transmitted to the maintainer. The app has no patient account or application database. Theme preference is stored locally. Cloudflare Web Analytics provides aggregate site measurement. QR sharing is rendered locally as inline SVG and encodes only the public application URL. See the [public privacy notice](https://stoneaaronstone.github.io/sg-frs-2023/privacy.html) and [privacy/security record](./docs/privacy-security.md).

## Feedback

Use the [GitHub issue forms](https://github.com/stoneaaronstone/sg-frs-2023/issues/new/choose) for reproducible technical, clinical-source or usability reports. Submit synthetic examples only. Do not include patient information, identifiable screenshots, credentials or confidential institutional material. The issue tracker is not for urgent or patient-specific clinical advice.

## Documentation

| Document | Purpose |
|---|---|
| [Documentation index](./docs/README.md) | Canonical project documentation |\n| [Document control](./docs/document-control.md) | Document status, ownership and change control |\n| [Software requirements](./docs/software-requirements.md) | Intended use, scope and software requirements |\n| [Clinical traceability](./docs/clinical-rule-traceability.md) | Selected source-to-code-to-test mappings |\n| [Software verification plan](./docs/software-verification-plan.md) | Test strategy and evidence requirements |\n| [Risk-management file](./docs/risk-management-file.md) | Preliminary hazards, controls and outstanding risk work |\n| [Standards reference](./docs/standards-reference.md) | Singapore and international medical-software engineering references |
| [Security threat model](./docs/security-threat-model.md) | Threats, trust boundaries and security verification |
| [Verification test catalogue](./docs/test-catalogue.md) | Test suite responsibilities and evidence boundaries |
| [Clinical sources](./SOURCES.md) | Primary-source register and hierarchy |
| [Clinical workflow](./docs/clinical-workflow.md) | Pathway precedence and key clinical distinctions |
| [Architecture](./docs/architecture.md) | Runtime, modules, state and PWA design |
| [Validation](./docs/validation.md) | Current automated evidence and limitations |
| [Accessibility review](./docs/accessibility-audit.md) | Automated scope and outstanding manual checks |
| [Hazard analysis](./docs/clinical-hazard-analysis.md) | Qualitative hazards and controls |
| [Clinical review plan](./docs/clinical-review-and-usability-plan.md) | Independent review and usability work |
| [Modularisation](./docs/modularisation-plan.md) | Completed extraction boundary and deferred work |
| [Privacy and security](./docs/privacy-security.md) | Data flows and security boundaries |
| [Release process](./docs/release-process.md) | Change control and release gates |
| [Changelog](./CHANGELOG.md) | Version and maintenance history |
| [Security policy](./SECURITY.md) | Vulnerability reporting |

## Local development

Serve the repository root using a local static HTTP server and open the application in a modern browser. Run the regression suite with Node.js 24:

```bash
node --test tests/*.test.mjs
```

The application is static; no backend or build step is required for ordinary local testing. Follow the workflow files for the exact CI and deployment process.
