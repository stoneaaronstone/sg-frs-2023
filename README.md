# SG-FRS-2023 Clinical Calculator

An independent, Singapore-focused clinical calculation and reference tool for healthcare professionals.

- **Website:** https://stoneaaronstone.github.io/sg-frs-2023/
- **Source repository:** https://github.com/stoneaaronstone/sg-frs-2023/
- **Latest released version:** v1.9.3
- **Preview:** https://stoneaaronstone.github.io/sg-frs-2023/preview/v1.9/index.html
- **Release history:** [CHANGELOG.md](./CHANGELOG.md)
- **Clinical source register:** [SOURCES.md](./SOURCES.md)
- **Latest pre-release audit:** [PRE_RELEASE_AUDIT.md](./PRE_RELEASE_AUDIT.md)
- **Privacy policy:** https://stoneaaronstone.github.io/sg-frs-2023/privacy.html

> **Independence and endorsement:** This is an independently developed project. It is not an official product of, affiliated with, or endorsed by Singapore's Ministry of Health (MOH), Agency for Care Effectiveness (ACE), National University of Singapore (NUS), National University Health System (NUHS), or any other source organisation.

## Overview

The application brings selected Singapore-relevant cardiovascular risk calculations and lipid-management reference logic into a lightweight, installable web application.

Depending on the current release, functionality includes:

- 10-year coronary heart disease risk estimation using the 2023 Singapore-modified Framingham Risk Score (SG-FRS-2023).
- Lipid-management reference pathways based on ACE's *Lipid management: focus on cardiovascular risk* Clinical Guideline.
- Pre-SG-FRS familial hypercholesterolaemia (FH) screening and Dutch Lipid Clinic Network (DLCN) scoring using untreated LDL-C where available.
- Cockcroft–Gault creatinine clearance (CrCl) estimation.
- Statin treatment-options shortlist linked to the ACE pathway recommendation, followed by structured statin and dose selection.
- Cockcroft–Gault CrCl calculator with statin-specific renal cautions; renal function is not a universal hard gate. Pitavastatin optimisation and supplied CrCl values trigger the relevant ACE renal-dose guidance.
- A focused statin–medicine interaction reference covering selected entries from ACE Supplement 1 Table 3. It is not a comprehensive interaction checker and cannot establish that an unlisted combination is safe.
- A separate ACE triglyceride / pancreatitis-risk pathway with fenofibrate formulation-specific renal prompts.

The v1.9.3 release retains the v1.9.2 clinical workflow. Repository icon maintenance now uses the current PNG artwork only; obsolete blue ECG-heart SVG assets have been removed from production and preview paths. It screens established ASCVD and FH / severe untreated LDL-C before SG-FRS, then shows the risk-based LDL-C target, current LDL-C and treatment status, treatment optimisation, and a separate triglyceride / fenofibrate renal-safety pathway. Clinician-confirmed FH bypasses diagnostic FH/DLCN screening and proceeds to FH management. CrCl remains optional/non-blocking for rosuvastatin and fenofibrate; when supplied, relevant renal cautions are displayed. The branch also adds a system-aware Light/Dark theme with a persistent manual override.
- Offline-capable application-shell caching through a versioned service worker (release cache v35).

Check the version displayed in the application and consult the [changelog](./CHANGELOG.md) for the functionality and changes in each release.

## Intended audience and clinical disclaimer

**This application is intended as a calculation and reference aid for healthcare professionals. It is not intended for patient self-diagnosis or self-treatment.**

The application:

- Provides estimates and prompts based on selected published tables, criteria, equations and guidance.
- Does not establish a diagnosis of FH, ASCVD, diabetes or chronic kidney disease.
- Does not prescribe treatment or replace a clinician's assessment, professional judgement or shared decision-making.
- Does not assess every contraindication, drug interaction, comorbidity, patient preference or circumstance that may affect an individual treatment decision.
- May not reflect a newly revised guideline, product insert, institutional protocol or local formulary immediately after publication.

Before applying an output in practice, the healthcare professional must:

1. Confirm that the correct patient inputs, units and clinical pathway have been selected.
2. Check the application version and the current authoritative guideline and product information.
3. Interpret estimates and targets in the context of the individual patient, including contraindications, interactions, comorbidities, tolerability and preferences.
4. Apply independent clinical judgement and local institutional protocols; seek specialist advice where appropriate.

The SG-FRS-2023 estimates 10-year coronary heart disease risk; it does not estimate total ASCVD risk or predict ischaemic stroke. Cockcroft–Gault provides an estimated creatinine clearance, not an eGFR. The appropriate body-weight scalar for Cockcroft–Gault must be selected clinically; the calculator uses the weight entered and does not automatically adjust it.

**No clinical decision should be made solely on the basis of this application.** The application is provided as an independent reference tool, without a guarantee that every output is complete, current or appropriate for every patient. Publication of the source code and automated regression tests does not constitute regulatory approval, certification, institutional endorsement or independent clinical validation.

## CI and deployment

- Regression tests run automatically on pushes and pull requests using Node.js 24 (`.github/workflows/test.yml`).
- The static site is deployed to GitHub Pages on pushes to `main` through GitHub Actions (`.github/workflows/deploy.yml`), using `actions/upload-pages-artifact@v5` and `actions/deploy-pages@v5`.
- The deployment workflow suppresses only Node.js warning code `DEP0040` for the deploy action because its current bundled dependency emits the deprecated-core-module warning. Other warnings and deployment failures remain visible. This is a narrow logging workaround, not an upstream dependency repair.
- A successful workflow run confirms that the site artifact was uploaded and GitHub Pages accepted the deployment; it does not constitute clinical validation.
## Development workflow

The proposed sequence is: existing high-risk conditions (including ASCVD) → FH / severe untreated LDL-C and DLCN screening → SG-FRS only when no higher-risk condition applies → LDL-C target recommendation → current LDL-C and treated/untreated status → target-attainment interpretation → treatment initiation or optimisation → separate triglyceride / pancreatitis-risk assessment. Treated patients above target are asked to enter their current statin, dose and ezetimibe use. The app distinguishes an inadequate or uncertain trial from a stable regimen and prompts adherence, tolerability and administration review before routine escalation.

The app uses an operational adequate-trial convention of at least 4 weeks on an unchanged regimen with reasonable adherence and an LDL-C measurement after the change. **ACE does not define a universal minimum treatment duration**; this convention is an app workflow rule, not a guideline requirement. The clinician must decide whether the interval and response assessment are appropriate for the individual patient.

The triglyceride module follows the ACE ACG last updated 4 August 2026: address lifestyle and secondary causes for TG >1.7 mmol/L; consider fibrates when TG >4.5 mmol/L to reduce pancreatitis risk; and seek specialist assessment for TG ≥10 mmol/L. It does not recommend fibrates solely for cardiovascular risk reduction in statin-optimised patients. Fenofibrate renal prompts are formulation-specific: CrCl 30–59 mL/min, 100 mg standard capsule if available (otherwise not recommended); CrCl <30 mL/min, contraindicated. The module requires secondary-cause and lifestyle review plus an explicit clinician decision before fenofibrate initiation is considered. CrCl is optional in the tool and does not block the pathway: when absent, formulation examples remain visible with an explicit renal-assessment caveat; when supplied, formulation-specific renal guidance is shown, including the CrCl 30–59 mL/min starting-formulation advice and the CrCl <30 mL/min contraindication.

## Clinical sources and verification

The source register identifies the principal references, their versions and the application areas to which they relate. The current ACE online guideline page and its supplementary materials should be checked for updates before clinical use.

- [ACE Clinical Guideline — Lipid management: focus on cardiovascular risk](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/)
- [ACE SG-FRS-2023 score sheets and practice reminders (PDF)](https://isomer-user-content.by.gov.sg/68/e6135535-74c7-43aa-b1a9-8a21aae5e675/additional-resource-for-CV-risk-assessment-using-SG-FRS-2023.pdf)
- [Full source and clinical reference register](./SOURCES.md)

The source register is a source map and verification record, not a claim of endorsement, certification or permission to reproduce protected material.

## Accuracy, validation and reporting issues

The project includes dependency-free Node.js regression tests for core software behaviour, reference-table invariants and representative synthetic patient scenarios. The release audit compares encoded values and displayed pathway logic with the cited ACE/MOH source documents. These checks are intended to make the tool independently auditable by clinicians; they do not guarantee correctness for every patient or replace clinician interpretation. Remaining technical checks include browser, mobile-device and installed-PWA acceptance, service-worker update/offline behaviour, and confirmation of the provenance and permitted use of SG-FRS numerical data and third-party materials before distribution.

If you identify a suspected calculation error, incorrect recommendation, missing warning or technical issue, please use the repository's [GitHub Issues page](https://github.com/stoneaaronstone/sg-frs-2023/issues) and select the clinical feedback/report template.

**Do not submit patient-identifiable information, NRIC/FIN numbers, medical records, screenshots containing identifiers, credentials or confidential institutional information.** Use synthetic, non-identifiable example inputs only. GitHub issues are public unless GitHub explicitly indicates otherwise; do not include information that should remain confidential.

## Privacy

The current web application is designed to perform calculations locally in the browser. It does not include an account system, cloud patient-record database, analytics SDK or advertising SDK. The application does not intentionally transmit the clinical values entered into the calculator to the project maintainer.

The website is hosted by GitHub Pages. GitHub may process technical request information under its own policies. Information that a user chooses to submit in a GitHub issue is handled by GitHub and may be publicly visible.

- **Privacy policy:** https://stoneaaronstone.github.io/sg-frs-2023/privacy.html

Do not enter patient names, NRIC/FIN numbers, contact details or other identifying information. If analytics, advertising, crash reporting, accounts, cloud synchronisation or other third-party integrations are introduced in a future release, the data practices and privacy documentation must be reviewed and updated before deployment.

## Independent project and attribution

This project is independently developed. Source attribution is provided in [SOURCES.md](./SOURCES.md). Attribution does not imply endorsement or grant permission to reproduce third-party copyrighted material.

## Copyright and licensing

Unless a separate licence is explicitly included in this repository, **no open-source licence is granted by this README**. All rights in the application's original code and original materials are reserved by their respective rights holders.

Clinical facts, mathematical methods and published numerical data may have a different legal status from the original expression, tables, figures, software or documents in which they appear. Before commercial distribution, the maintainer should document the provenance and permitted use of SG-FRS numerical data and any third-party datasets, text, tables, figures, logos or other materials. A public source link is a citation, not a licence.

## Development

### Automated regression tests

The repository includes dependency-free Node.js regression tests for:

- SG-FRS-2023 point allocations and ethnicity-specific risk tables, compared with the published ACE score sheets.
- Exact-age to SG-FRS age-band mapping.
- DLCN scoring thresholds and diagnostic category boundaries.
- Cockcroft–Gault renal-band classification and statin-specific renal guidance, including pitavastatin, pravastatin, lovastatin and rosuvastatin.
- Clinical pathway precedence, FH progressive disclosure, reset controls, v1.9.2 treatment workflow, selected interaction-reference boundaries and visible release metadata.

Use Node.js 20 or later:

```bash
node --test tests/*.test.mjs
```

GitHub Actions runs the regression suite on pushes, pull requests and manual workflow dispatch. A passing test suite is evidence that the tested software behaviours and encoded reference values match the test expectations. It does not prove that every clinical scenario is represented or remove the need for clinicians to compare outputs with current source guidance.

### Local testing

Clone the repository:

```bash
git clone https://github.com/stoneaaronstone/sg-frs-2023.git
cd sg-frs-2023
python -m http.server 8000
```

Open http://localhost:8000/ in a browser. Use a local HTTP server rather than opening `index.html` directly, because service workers require an appropriate secure context (localhost is generally suitable).

Before committing changes:

- Check the application version displayed in the UI.
- Keep the service-worker cache version in sync with the intended release.
- Run the regression tests and JavaScript syntax checks.
- Test calculation boundaries, pathway transitions and reset behaviour.
- Test online, offline and service-worker update flows.
- Test supported desktop and mobile browsers and installed PWAs.
- Update [SOURCES.md](./SOURCES.md) whenever a clinical source, version, encoded rule or product-information statement changes.

## Contributing and feedback

Bug reports and clinical suggestions are welcome through [GitHub Issues](https://github.com/stoneaaronstone/sg-frs-2023/issues). Clinical-rule changes should include the authoritative primary source, the relevant section or table, units, intended population and a reproducible example using synthetic inputs.

Do not change a clinical rule based solely on an AI-generated review or an isolated anecdote. Confirm the source, comparator, units, population, pathway and intended clinical interpretation before changing the application.
