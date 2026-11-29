# SG-FRS Clinical Calculator

An independent, Singapore-focused clinical calculation and reference
tool for healthcare professionals.

**Website:** https://stoneaaronstone.github.io/sg-frs-2023/\
**Source repository:** https://github.com/stoneaaronstone/sg-frs-2023/\\
**Release history:** [CHANGELOG.md](./CHANGELOG.md)

> **Important:** This is an independently developed tool. It is not an
> official product of, or endorsed by, Singapore's Ministry of Health
> (MOH), Agency for Care Effectiveness (ACE), National University of
> Singapore (NUS), or National University Health System (NUHS).

## Overview

The application brings selected cardiovascular risk calculations and
Singapore-relevant lipid-management reference logic into a lightweight
web application.

Depending on the published release, functionality may include:

-   10-year coronary heart disease risk calculation using the 2023
    Singapore-modified Framingham Risk Score (SG-FRS).
-   Lipid-management reference guidance based on published ACE guidance.
-   Familial hypercholesterolaemia assessment and Dutch Lipid Clinic
    Network (DLCN) scoring.
-   Cockcroft--Gault creatinine clearance calculation.
-   Rosuvastatin renal-dose reference information.
-   Offline-capable application-shell caching through a service worker.

Check the live application and its in-app version information for the
functionality included in the current release.

## Intended audience and use

The application is intended primarily as a **clinical calculation and
reference aid for healthcare professionals**. It is designed to help
users perform selected calculations and consult encoded reference
pathways.

It does not replace: - Clinical assessment or professional judgement. -
Review of the original guideline, research publication or current
product information. - Local institutional protocols or specialist
advice. - Verification of patient-specific contraindications,
interactions, comorbidities and treatment preferences.

Users remain responsible for checking inputs, interpreting outputs and
making clinical decisions.

## Clinical sources

The app's calculations and reference logic are based on published
research, established equations and clinical guidance. The exact source,
version, date and relevant application use should be documented in
[`SOURCES.md`](SOURCES.md).

Clinical guidance and prescribing information can change. Always consult
the current authoritative source before applying a recommendation in
practice.

## Accuracy, validation and reporting issues

This is an independently maintained project. Publication of the code
does not itself constitute clinical validation, regulatory approval or
endorsement by any healthcare institution.

Before relying on a result: 1. Confirm that the correct patient inputs
have been entered. 2. Check that the app version and reference version
are current. 3. Review the original source and any relevant caveats. 4.
Apply independent professional judgement.

If you identify a suspected calculation error, incorrect recommendation,
missing warning or technical issue, please open a GitHub issue with: -
App version and device/browser. - Steps to reproduce the issue. -
Example inputs using **synthetic, non-identifiable data**. - Expected
result and the source supporting it. - Actual result and, where useful,
a screenshot with all identifying information removed.

**Do not submit patient-identifiable information, medical records or
confidential clinical material.**

## Privacy

The project aims to minimise data collection and avoid unnecessary
patient-data transmission. Do not enter patient names, NRIC numbers,
contact details or other identifying information.

The actual data practices of each release must be checked against the
deployed code and any third-party services. If analytics, advertising,
crash-reporting or other SDKs are added, the privacy documentation must
be updated before release.

The public web-app privacy policy is published at:

- **Privacy policy:** https://stoneaaronstone.github.io/sg-frs-2023/privacy.html
- **Source register:** [SOURCES.md](./SOURCES.md)

After a release, allow the service worker to update, confirm the displayed application version and test offline behaviour on the target device.

A cached application may not contain the latest clinical references. If
the app reports that it is using a cached shell or cannot verify
connectivity, check the version before clinical use.

## Independent project and attribution

This project is independently developed and is not affiliated with or
endorsed by MOH, ACE, NUS, NUHS or any other source organisation.

Source attribution is provided in [`SOURCES.md`](SOURCES.md).
Attribution does not imply endorsement or grant permission to reproduce
third-party copyrighted material.

## Copyright and licensing

Unless a separate licence is explicitly included in this repository,
**no open-source licence is granted by this README**. All rights in the
application's original code and original materials are reserved by their
respective rights holders.

Clinical facts, mathematical methods and published numerical data may
have different legal status from the original expression, tables,
figures, software or documents in which they appear. Do not assume that
this repository grants permission to reproduce third-party source
materials.

Before commercial distribution, the project maintainer should
document: - The provenance and permitted use of the SG-FRS numerical
data. - The terms applicable to any ACE or other datasets used. - Any
permissions required for third-party tables, figures, text, logos or
other materials. - Ownership of contributions and code.

## Development

### Automated regression tests

The repository includes dependency-free Node.js regression tests for the SG-FRS lookup tables, age-band mapping, DLCN scoring boundaries, Cockcroft–Gault renal-band classification, rosuvastatin renal guidance, pathway precedence, reset controls and service-worker release metadata.

Use Node.js 20 or later and run:

```bash
node --test tests/*.test.mjs
```

GitHub Actions runs this suite on pushes, pull requests and manual workflow dispatch. These tests are software regression checks; they do not replace source verification, browser/device acceptance testing or independent clinician validation.


The application is primarily a static web application. The repository is
hosted using GitHub Pages.

### Local testing

You can clone the repository:

``` bash
git clone https://github.com/stoneaaronstone/sg-frs-2023.git
cd sg-frs-2023
```

Run it through a local HTTP server rather than opening `index.html`
directly, because service workers require an appropriate secure context
(localhost is generally suitable).

For example, if Python is installed:

``` bash
python -m http.server 8000
```

Then open:

``` text
http://localhost:8000/
```

Before committing changes: - Check the application version displayed in
the UI. - Keep the service-worker cache version in sync with the
intended release. - Run JavaScript syntax checks. - Test calculation
boundaries and reset behaviour. - Test online, offline and update
flows. - Test on supported mobile browsers and installed PWAs. - Update
`SOURCES.md` if a clinical source, version or encoded rule changes.

## Contributing

Bug reports and suggestions are welcome. Clinical changes should include
a primary source and a reproducible example using synthetic inputs.

Do not submit a clinical rule change based solely on an AI-generated
audit. Confirm the source, comparator, units, population and intended
clinical pathway before changing code.

## Contact

Project maintainer: \[Add maintainer contact details before public
release\]

For issues, use the repository's GitHub Issues page:
https://github.com/stoneaaronstone/sg-frs-2023/issues
