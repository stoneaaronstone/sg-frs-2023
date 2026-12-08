# Changelog

This record distinguishes published application releases from post-release maintenance. A merged maintenance change does not create a new release unless a release is explicitly versioned and published.

## v2.0.0 — 9 December 2026 (release candidate; pending publication)

Prepared on `release/v2.0.0` from `main` after PR #138 was merged. This section records the proposed release scope; the application is not published under the v2.0.0 tag until the maintainer approves and publishes the GitHub Release.

See [v2.0.0 release notes](./docs/release-notes-v2.0.0.md). The intended GitHub Release tag is [`v2.0.0`](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v2.0.0) (not yet created).

### Responsive interface and visual architecture

- Reworked responsive header and toolbar hierarchy, compact mobile presentation, risk/LDL target summary separation, reading-column width, card alignment and theme parity.
- Added viewport-height-aware sticky-header behaviour and maintained responsive reflow/zoom safeguards; exact browser/viewport acceptance remains dependent on candidate CI and manual review.

### Clinical workflow and software architecture

- Consolidated the modular clinical calculation, pathway, state-transition, view-model, medication-safety, summary and presentation-preference layer under `src/`, while retaining DOM composition and orchestration in `index.html`.
- Included clinician-confirmed FH and DLCN workflow separation, DM-specific risk-factor auto-activation and FH-risk synchronization, dialysis-dependent CKD synchronization, renal context safeguards and treatment-state protections represented by the current implementation.
- Preserved the existing clinical scoring formulas and stable DOM integration contracts in this release preparation; this statement is subject to final diff review and automated regression evidence.

### PWA, verification and governance

- Updated application metadata and service-worker cache generation to v2.0.0 / cache v102, with required local app-shell modules represented in the precache manifest.
- Updated release, requirements, architecture, traceability, hazard, risk, security, privacy and verification documentation to the v2.0.0 candidate baseline.
- Automated verification results are recorded only after candidate workflows complete. No independent clinical validation, pharmacist sign-off, regulatory approval, medical-device certification, penetration-test certification or WCAG conformance is claimed.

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
