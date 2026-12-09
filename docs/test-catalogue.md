# Verification test catalogue

**Document version:** 1.1  
**Document owner:** Project maintainer  
**Last reviewed:** 9 December 2026  

**Status:** implementation-derived catalogue; test inventory changes with the repository  
**Runner:** Node.js 24, Playwright/Chromium and axe-core through GitHub Actions

## 1. Purpose

This catalogue explains the responsibility of each test suite and how it contributes to the requirements and clinical traceability records. It is not a substitute for reading the tests or reviewing the actual test vectors.

## 2. Test suites

| Test file | Primary responsibility | Important coverage |
|---|---|---|
| `tests/regression.test.mjs` | Broad application, clinical and source-contract regression | SG-FRS score tables; DLCN/FH routing; GAC thresholds; ASCVD/DM/CKD precedence; statin intensity and interactions; renal boundaries; TG workflow; treated-regimen optimisation; privacy/share contracts; PWA metadata; module loading and precache declarations |
| `tests/dlcn.test.mjs` | Isolated DLCN scoring behaviour | Untreated LDL-C points, category thresholds, incomplete domains, assessed zero and invalid LDL states |
| `tests/crcl-context-resolver.test.mjs` | Contextual CrCl placement and workflow eligibility | Proposed/current statin priority, TG eligibility, dialysis suppression, unassessed versus assessed CrCl |
| `tests/statin-intensity.test.mjs` | Statin intensity and switching rules | Recorded intensity, dose thresholds, switch floor and documented high-intensity intolerance exception |
| `tests/statin-interactions.test.mjs` | ACE Supplement 1 Table 3 interaction coverage | Exact 31-row source inventory, all-statin matching, dose ceilings, avoid/stop pairs and conditional advice |
| `tests/pitavastatin-renal.test.mjs` | Pitavastatin renal bands and options | Inclusive CrCl boundaries, exact decimal handling, unassessed and invalid states |
| `tests/rosuvastatin-renal.test.mjs` | Rosuvastatin renal guidance | CrCl <30, 30–59 and ≥60 bands, Asian dosing caveats and rounded display behaviour |
| `tests/service-worker-install.test.mjs` | Required app-shell integrity | No partial-shell activation, optional artwork failure tolerance and complete local script/style asset declaration |
| `tests/accessibility-static.test.mjs` | Static accessibility contracts | Skip navigation, semantic headings, focus indicator, error associations, live regions and selected theme contrast |
| `tests/browser-smoke.mjs` | Integrated browser workflow | Initial state, validation, selected CKD medication workflow, unassessed CrCl caveat, QR dialog, pathway precedence and runtime errors |
| `tests/accessibility-audit.mjs` | Automated accessibility scan | axe-core evaluation of selected rendered application states |
| `tests/issue-template.test.mjs` | Repository feedback-form contract | GitHub issue form description constraints |

| `tests/header-layout.mjs` | Responsive header/layout regression | Desktop/tablet/mobile viewport layout and header geometry; CI evidence must be checked for the exact commit |

## 3. Coverage interpretation

- A test name is not proof that every possible input or clinical scenario is covered.
- Regression tests may assert source text, markup or selected outputs; inspect the assertion to understand the strength of evidence.
- Browser smoke tests exercise representative Chromium workflows, not every browser, device, pathway or assistive technology.
- axe-core detects selected machine-identifiable accessibility issues; it does not establish WCAG conformance.
- A test fixture is not an independent clinical gold standard unless its expected result has been independently sourced and reviewed.

## 4. Test naming and traceability

For new or materially changed clinical tests:

1. name the test after the clinical/software behaviour, not the implementation detail alone;
2. reference the requirement ID from [software requirements](./software-requirements.md) or [clinical traceability](./clinical-rule-traceability.md);
3. identify the source and section used to derive expected results;
4. include exact boundary and invalid-state cases;
5. record why any clinically relevant case is intentionally excluded.

## 5. Execution

Run all Node tests:

```bash
node --test tests/*.test.mjs
```

The GitHub Actions regression workflow also runs Chromium smoke and the axe-core scan. Inspect workflow logs for the exact commit. The deployment workflow separately runs the Node suite before packaging the static site.

## 6. v2.0.0 release verification scope

The v2.0.0 release verification set included `node --test tests/*.test.mjs`, `node tests/header-layout.mjs`, `node tests/browser-smoke.mjs` and `node tests/accessibility-audit.mjs`. The GitHub Actions workflow may run some of these as sequential steps within the Chromium job. The published-release results and later PR #141 maintenance results are recorded separately in [validation](./validation.md); do not infer a pass from a prior run or from a pending job.

## 7. Evidence gaps

The repository currently has broad automated regression coverage, but the following remain distinct work:

- independent clinical calculation of expected outputs;
- a complete bidirectional requirements-to-test matrix;
- systematic branch/pathway coverage measurement;
- formal test-environment qualification;
- structured manual desktop/mobile/PWA acceptance;
- independent medication review;
- manual keyboard and assistive-technology acceptance.


### Guidance disclosure dismissal coverage

`tests/browser-smoke.mjs` verifies that each `.section-guide-panel` receives one `.section-guide-close` control, that activating the control closes its containing guidance disclosure, and that focus returns to the disclosure's `summary`. It also verifies that pressing `Escape` while focus is inside an open `details.section-guide` closes the disclosure and restores focus to the summary.

`tests/accessibility-audit.mjs` includes the rendered guidance close controls in its selected accessibility checks. These are targeted automated assertions; they do not replace manual keyboard, screen-reader, mobile/iPad touch-target and zoom/reflow testing.
