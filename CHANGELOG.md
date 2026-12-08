# Changelog

This record distinguishes published application releases from post-release maintenance. A merged maintenance change does not create a new release unless a release is explicitly versioned and published.

## Unreleased maintenance after v1.9.4

The following maintenance work is merged into `main` after publication of v1.9.4. The application release tag remains v1.9.4.

### Clinical workflow and calculation safeguards

- **Pitavastatin intensity:** classify 1–4 mg as moderate intensity, consistent with the referenced ACE ACG table.
- **Severe triglycerides with dialysis:** add dialysis-specific safety wording and specialist-assessment context.
- **High-intensity statin intolerance:** expose appropriate moderate-intensity alternatives and dose step-down options when the resolved pathway is moderate.
- **Lifestyle-led LDL pathways:** clear superseded proposed medication and dose outputs, including when LDL-C is unavailable, while preserving the recorded current regimen.
- **SG-FRS age input consistency:** make an entered exact age authoritative for the SG-FRS age band; manual age-band selection is available only when exact age is blank.
- **Clinical summary input integrity:** format blank, sentinel, invalid, out-of-range and valid historical lipid values distinctly.

### PWA and application integrity

- **PWA installation integrity:** require the stylesheet and all local JavaScript app-shell modules to cache successfully before installation/activation; nonessential artwork remains optional.
- **Service-worker audit:** document static findings, operational boundaries and the outstanding runtime/offline integration-test gap.

### Verification and documentation

- **Cross-pathway review:** document the inspected resolver hierarchy, selected regression coverage, findings and residual integration-test gap.
- **Clinical summary verification:** add regression coverage for validated copied-summary measurements.
- **Maintenance assurance:** run the regression suite, Chromium smoke test, automated axe-core scan and GitHub Pages deployment on the final maintenance baseline. See [verification and validation](./docs/validation.md) for exact commit and workflow evidence.
- **Documentation governance:** consolidate canonical engineering, clinical, privacy, risk, verification and release records. This documentation work does not itself constitute clinical or regulatory approval.

## v1.9.4 — 5 December 2026

Published 6 December 2026. See [v1.9.4 release notes](./docs/release-notes-v1.9.4.md) and the [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.4).

## v1.9.3 — 3 December 2026

Published 3 December 2026. See [v1.9.3 release notes](./docs/release-notes-v1.9.3.md).

## Historical versions

Earlier release history is retained in Git tags and GitHub Releases. This file intentionally avoids duplicating the full implementation history.
