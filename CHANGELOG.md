# Changelog

All notable application changes are documented here. Dates use the release date in Singapore time.

## [Unreleased] — v1.8 development

### Clinical workflow
- Move the Cockcroft–Gault CrCl calculator below the clinical recommendations and clinician treatment-decision component, immediately above the statin medication safety quick-check.
- Add a clinician-entered treatment decision record for start, continue, modify, defer or no-treatment decisions, with medication, dose, instructions, rationale and monitoring fields.
- Include the documented decision in the copied clinical summary; refresh the summary at copy time, keep the decision entirely clinician-controlled and clear it on reset.
- Add a direct Treatment jump link to the workflow navigation.
- Wire the statin interaction quick-check controls to refresh results and reset selections with the form.
- No clinical risk calculations, thresholds, targets or automated treatment recommendations changed.

### UX
- Add compact clinical workflow jump navigation for screening, SG-FRS, LDL/FH assessment and clinical guidance.
- Hide the SG-FRS jump link whenever a condition-specific pathway makes Part A inapplicable.
- Preserve the existing clinical calculation and treatment logic; no clinical thresholds or recommendations changed.


### Medication safety reference
- Add a statin interaction quick-check based on selected interactions in ACE Supplement 1, Table 3.
- Require explicit statin selection and allow multiple concomitant medicines to be checked.
- Display only matching selected-table guidance and explicitly warn that unmatched pairs are not evidence of no interaction.
- Keep the checker separate from treatment recommendations; it does not select a statin, calculate a dose, or replace a comprehensive interaction resource.
- No clinical risk calculations, LDL-C targets or ACE treatment pathways changed.

## [1.7.27] - 2026-11-29

### Changed
- Hide the FH-specific additional cardiovascular risk assessment unless the FH pathway is active (clinician-selected FH or DLCN probable/definite FH); keep it hidden when established ASCVD takes precedence.
- Keep the FH risk-assessment controls mounted while hidden so entered values are preserved if the pathway is toggled.
- Bump the application version to v1.7.27 and service-worker cache to v22.

### Maintenance
- Add exact regression assertions for SG-FRS-2023 point allocations and ethnicity-specific risk tables against ACE score sheets A1–A4.
- Finalise the README clinical disclaimer and update the clinical source register for v1.7.27.
- Add a structured GitHub clinical-feedback template with explicit synthetic-data and no-patient-information safeguards.
- Retain the no-analytics/no-advertising approach; no third-party tracking SDK was added.

### Clinical scope
- No SG-FRS numerical tables, DLCN scoring thresholds, clinical targets or ACE treatment recommendations were changed.
- The additional risk assessment remains available whenever the FH LDL-C target pathway is active.

## [1.7.26] - 2026-11-29

### Added
- Automatically synchronise the SG-FRS age-band selector from the shared exact patient-age field whenever the SG-FRS primary-prevention pathway applies.
- Add dependency-free Node.js regression tests and a GitHub Actions workflow for core calculation and release invariants.
- Add repository security-reporting guidance, a custom 404 page, \`robots.txt\` and \`sitemap.xml\`.

### Changed
- Exact ages 20–34 map to the first SG-FRS age band; ages 35–79 map to their corresponding five-year band.
- Ages outside the SG-FRS 20–79 range do not receive an age band.
- Preserve a manually selected age band if the exact-age field is blank.
- Do not auto-select SG-FRS age bands while a condition-specific pathway makes SG-FRS inapplicable.
- Allow any display orientation for installed PWA use.
- Bump the application version to v1.7.26 and service-worker cache to v21.

### Clinical scope
- No SG-FRS numerical tables, clinical thresholds, DLCN scoring rules or ACE treatment recommendations were changed in this release.
- Automated tests are software regression checks, not independent clinical validation.

## [1.7.25] - 2026-11-29

- FH-specific risk assessment remains available independently of the SG-FRS Part A inputs.
- Correct FH risk-factor assessment and LDL-only DLCN interpretation.
- Update pravastatin dose wording to require verification against current Singapore product information.
