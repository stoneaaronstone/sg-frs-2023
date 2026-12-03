# SG-FRS-2023 Clinical Calculator

**Independent clinician-facing cardiovascular risk and lipid-management reference application for Singapore practice.**

[![Regression tests](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/test.yml)
[![GitHub Pages deployment](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/stoneaaronstone/sg-frs-2023/actions/workflows/deploy.yml)

| Resource | Location |
|---|---|
| Live application | https://stoneaaronstone.github.io/sg-frs-2023/ |
| Source repository | https://github.com/stoneaaronstone/sg-frs-2023 |
| Latest published release | **[v1.9.3](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.3)** |
| Main-branch application version | **v1.9.3 code line; latest post-release fixes are deployed from `main`** |
| Development preview snapshot | https://stoneaaronstone.github.io/sg-frs-2023/preview/v1.9/index.html |
| Changelog | [CHANGELOG.md](./CHANGELOG.md) |
| Clinical source register | [SOURCES.md](./SOURCES.md) |
| Release-readiness assessment | [PRE_RELEASE_AUDIT.md](./PRE_RELEASE_AUDIT.md) |
| Documentation index | [docs/README.md](./docs/README.md) |

> **Release status (3 December 2026):** v1.9.3 is the latest published stable GitHub Release and tag. The `v1.9.3` tag points to release commit `366af659951cccec2370cf2ebb21f08adb92686a` (the `main` head when the release was published). GitHub Pages deploys from `main`; deployment and formal release are separate events, and both have completed for this version. [View the published release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.3).

## 1. Product purpose and intended users

SG-FRS-2023 brings selected Singapore-relevant cardiovascular risk calculations and lipid-management prompts into a lightweight, installable browser application. It is intended for healthcare professionals who can independently assess the patient's context and interpret the outputs.

It is not a diagnostic service, prescribing system, electronic health record, autonomous clinical decision-maker or patient self-treatment tool.

### Functional scope

- 10-year coronary heart disease risk estimation using the 2023 Singapore-modified Framingham Risk Score (SG-FRS-2023) tables for supported Chinese, Malay and Indian groups.
- Condition-first routing for established ASCVD, FH/severe LDL-C, diabetes and CKD, with SG-FRS used only when appropriate.
- FH/DLCN assessment prompts, untreated LDL-C safeguards and separate historical LDL-C evidence handling for MOH GAC programme criteria.
- ACE-aligned LDL-C target prompts, current treated/untreated status and treatment-response review.
- Stepwise statin/ezetimibe optimisation support and a focused subset of ACE statin interaction entries.
- Cockcroft–Gault CrCl estimation and selected statin-specific renal prompts.
- Separate triglyceride/pancreatitis-risk prompts and formulation-specific fenofibrate renal cautions.
- System/Light/Dark appearance and installable PWA shell with offline caching.

See [Clinical workflow specification](./docs/clinical-workflow.md) for detailed scope, assumptions and safety invariants.

## 2. Clinical safety and limitations

**No clinical decision should be made solely on the basis of this application.**

The tool presents calculations and prompts derived from selected published sources. It does not establish diagnoses, prescribe medicines, evaluate every contraindication or interaction, or replace professional judgement, shared decision-making, institutional protocols or specialist advice.

Clinicians must verify all inputs, units, source currency, outputs, the full medication list and individual patient context. SG-FRS-2023 estimates 10-year coronary heart disease risk; it is not a total ASCVD or stroke-risk calculator. Cockcroft–Gault estimates CrCl; it is not eGFR.

The project is independently developed and is not affiliated with or endorsed by MOH, ACE, NUS, NUHS, HSA or any cited source organisation. Automated testing and source comparison do not constitute independent clinical validation, regulatory approval or certification.

## 3. Clinical source governance

Primary references include the SG-FRS-2023 technical report and ACE-hosted score sheets; ACE's *Lipid management: focus on cardiovascular risk* guideline and Supplement 1; published DLCN criteria; MOH FH programme material; the original Cockcroft–Gault equation; and relevant Singapore product information.

[SOURCES.md](./SOURCES.md) records source versions, intended application use, interpretation limits and historical source-to-code review evidence. Public access to a source is not permission to reproduce protected content and does not imply endorsement.

## 4. Architecture

The product is a static HTML/CSS/JavaScript site hosted on GitHub Pages. Calculations execute locally in the browser; there is no project-managed patient-data backend or account system.

| Path | Responsibility |
|---|---|
| `index.html` | Application UI, styles, client-side calculations and workflow |
| `manifest.json` | PWA metadata and icon declarations |
| `sw.js` | Versioned application-shell cache and offline behaviour |
| `*.svg` | Canonical project artwork |
| `.github/workflows/test.yml` | Node.js regression suite |
| `.github/workflows/deploy.yml` | Raster asset generation and Pages deployment |
| `tests/regression.test.mjs` | Software regression and clinical-rule boundary assertions |
| `preview/v1.8/`, `preview/v1.9/` | Historical/preview builds; not canonical current source |

The Pages workflow derives PNG/ICO assets from the canonical SVG artwork for browser favicon, PWA installation and social previews. See [System architecture](./docs/architecture.md).

## 5. Verification status

The project uses layered source review, deterministic calculations, synthetic-case comparison, boundary testing and automated regression checks. The FH workflow implementation commit on `main` is `ce28b97b6145446a3a9e47281a2e867b2cbe0329`. Its regression workflow [47127966044](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47127966044) passed **144/144 tests**, and its GitHub Pages deployment workflow [47127966368](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47127966368) completed successfully on the same SHA. The post-release FH workflow update adds an explicit clinician assessment outcome and prevents general-population SG-FRS use while a possible/probable/definite FH signal remains unresolved. These are deployed `main` changes, not a new tagged release: the latest published release remains `v1.9.3` at `366af659951cccec2370cf2ebb21f08adb92686a`. Android/iOS testing is maintainer-reported and is not a fresh independent device acceptance run for this exact SHA. Automated tests and source comparison do not constitute independent clinical validation, regulatory approval or proof that every clinical scenario is safe. Independent clinician sign-off has not been obtained. See [validation](./docs/validation.md), [clinical workflow](./docs/clinical-workflow.md) and [release audit](./PRE_RELEASE_AUDIT.md).

The [release-readiness assessment](./PRE_RELEASE_AUDIT.md) identifies completed evidence, limitations and outstanding release gates. A green CI result is necessary but not sufficient for release.

## 6. Privacy and security

The application processes calculator inputs locally in the browser and has no account system or patient-record backend. Cloudflare Web Analytics is enabled through a site beacon for aggregate page-view and performance measurement; the beacon is not configured to collect calculator fields or clinical inputs. Browser storage may retain local presentation preferences, and the service worker caches application resources. See the [privacy notice](https://stoneaaronstone.github.io/sg-frs-2023/privacy.html) and [privacy/security model](./docs/privacy-security.md).

GitHub Pages and GitHub Issues may process technical information under their own policies. Never enter patient names, NRIC/FIN numbers, contact details, medical records, credentials or confidential institutional information. Use synthetic examples only in public issue reports.

- [Privacy notice](https://stoneaaronstone.github.io/sg-frs-2023/privacy.html)
- [Security policy](./SECURITY.md)
- [Privacy and security model](./docs/privacy-security.md)

## 7. Development and testing

**Requirements:** Node.js 24 for parity with CI; a modern browser; Python 3 is optional for local static serving.

Run the tests:

```bash
git clone https://github.com/stoneaaronstone/sg-frs-2023.git
cd sg-frs-2023
node --test tests/*.test.mjs
```

Run locally:

```bash
python -m http.server 8000
```

Open http://localhost:8000/. Use an HTTP server rather than opening the HTML file directly because service workers require a secure context (localhost is generally treated as secure).

Clinical changes must identify their governing source, exact rule, affected code path, boundary cases and regression coverage. UI changes must be checked for unintended clinical-state or recommendation changes.

## 8. Release management

A push to `main` triggers GitHub Pages deployment. Candidate work intended to remain unpublished should stay on a non-`main` branch. Do not create a release tag or GitHub Release until the fixed candidate SHA has passed all required gates and the maintainer has explicitly approved publication.

See [Release management](./docs/release-process.md).

## 9. Feedback, vulnerabilities and intellectual property

- Clinical/functional feedback: [Open a clinical feedback or bug-report issue](https://github.com/stoneaaronstone/sg-frs-2023/issues/new?template=clinical_feedback.yml). The form asks for the exact application version shown in the app; use synthetic, non-identifiable examples only. [Browse existing issues](https://github.com/stoneaaronstone/sg-frs-2023/issues).
- Security reports: follow [SECURITY.md](./SECURITY.md) and use private vulnerability reporting where enabled.

Never submit patient-identifiable data or confidential information. Issues are public by default.

This is an independently developed project. Attribution is recorded in [SOURCES.md](./SOURCES.md). Citation is not a licence. Unless a separate licence file explicitly grants rights, no open-source licence is granted. Before commercial distribution or redistribution, document the permitted use of SG-FRS numerical data and third-party material and obtain appropriate legal advice. This README is not a legal opinion.

---

**Quality principle:** clinical claims must be traceable; software behaviour must be testable; limitations must be explicit; and release status must be accurate.
