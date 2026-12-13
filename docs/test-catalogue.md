# Verification test catalogue

**Document version:** 1.2  
**Document owner:** Project maintainer  
**Last reviewed:** 13 December 2026

**Status:** implementation-derived inventory; test inventory changes with the repository  
**Runner:** Node.js 24, pinned Playwright/Chromium and axe-core through GitHub Actions

## 1. Purpose

This catalogue identifies the responsibility of each test layer. It is not a substitute for reading the tests or reviewing the actual test vectors.

The detailed audit, including the source-assertion review, obsolete-assertion checks, browser coverage and known limitations, is in [Regression test-suite audit — issue #218](./test-suite-audit.md).

## 2. Node test suites

The CI command is `node --test tests/*.test.mjs`.

| Test file | Primary responsibility | Important coverage |
|---|---|---|
| `tests/source-register.test.mjs` | Source-register and release-documentation integrity | Canonical Healthier SG URL; obsolete-path rejection; source-link checker/workflow presence; current v2.0.1 risk and pre-release status |
| `tests/regression.test.mjs` | Broad application, clinical and source-contract regression | SG-FRS score tables; DLCN/FH routing; GAC thresholds; ASCVD/DM/CKD precedence; statin intensity/interactions; renal boundaries; TG workflow; treated-regimen optimisation; privacy/share contracts; PWA metadata; module loading and precache declarations |
| `tests/dlcn.test.mjs` | Isolated DLCN scoring | Untreated LDL-C points, category thresholds, incomplete domains, assessed zero and invalid LDL states |
| `tests/fh-ldl-workflow.test.mjs` | FH/LDL workflow transitions | Treated versus untreated LDL-C and historical untreated LDL-C state |
| `tests/ldl-workflow-view-model.test.mjs` | LDL progressive-disclosure view model | Validity, treatment status and historical LDL visibility |
| `tests/crcl-context-resolver.test.mjs` | Contextual CrCl placement and eligibility | Proposed/current statin priority, TG eligibility, dialysis suppression, unassessed versus assessed CrCl |
| `tests/pitavastatin-renal.test.mjs` | Pitavastatin renal rules | Inclusive CrCl boundaries, exact decimal handling, unassessed and invalid states |
| `tests/rosuvastatin-renal.test.mjs` | Rosuvastatin renal guidance | CrCl <30, 30–59 and ≥60 bands, Asian dosing caveats and rounded display behaviour |
| `tests/statin-intensity.test.mjs` | Statin intensity and switching | Recorded intensity, dose thresholds, switch floor and documented intolerance exception |
| `tests/statin-interactions.test.mjs` | ACE Supplement 1 Table 3 interaction rules | Exact 31-row source inventory, all-statin matching, dose ceilings, avoid/stop pairs and conditional advice |
| `tests/service-worker-install.test.mjs` | Required app-shell integrity | No partial-shell activation, optional artwork failure tolerance and complete local script/style declaration |
| `tests/feedback-function.test.mjs` | Feedback endpoint validation | Request validation, body/content constraints and response headers |
| `tests/accessibility-static.test.mjs` | Static accessibility contracts | Skip navigation, semantic headings, focus indicator, error associations, live regions and selected theme/layout contracts |
| `tests/issue-template.test.mjs` | Repository feedback-form contract | GitHub issue-form structure and content constraints |

At the audit baseline `5062635f3fa6e6e157b75d6f864639fbbae414a1`, the Node workflow reported **363 passed, 0 failed, 0 skipped**. This is baseline evidence only; inspect the workflow run for the exact commit being reviewed.

## 3. Browser, layout and accessibility scripts

These scripts run as separate steps in the Chromium job in `.github/workflows/test.yml`; they are not included in the `node --test tests/*.test.mjs` command.

| Script | Primary responsibility | Important coverage |
|---|---|---|
| `tests/browser-smoke.mjs` | Integrated user workflows | Initial render; age/LDL validation and ARIA; FH/DLCN; DM modifier states; ASCVD/CKD/dialysis precedence; Box A enhancers; TG/fibrate/CrCl; rosuvastatin/CrCl; reset/re-entry; mobile spacing; guidance keyboard/focus dismissal; feedback and share dialogs |
| `tests/header-layout.mjs` | Responsive header geometry | Mobile, iPad portrait/landscape and desktop/zoom viewport cases; overflow and overlap |
| `tests/mobile-layout.mjs` | Responsive form/control geometry | Mobile 390×844 and desktop 1280×900; demographic, screening and control layout |
| `tests/accessibility-audit.mjs` | Rendered accessibility automation | axe-core WCAG-tagged checks, selected contrast calculations, guidance and segmented-control states |
| `tests/service-worker-upgrade.mjs` | Existing-client PWA upgrade | Prior worker/cache state and activation of the updated app shell |
| `tests/test-http-server.py` | Test fixture | Local static server used by browser scripts |

The browser smoke suite covers representative workflows, not every clinical pathway permutation or browser engine. Header/layout scripts use measured browser geometry and are not substitutes for physical-device testing.

## 4. Coverage interpretation

- A test title is not proof that every possible input or clinical scenario is covered.
- Source-pattern assertions protect deliberate wiring and architectural contracts; they do not prove runtime behaviour.
- Pure-function expected vectors require independent source review before being treated as clinical gold standards.
- Browser smoke tests exercise representative Chromium workflows, not every browser, device, pathway or assistive technology.
- axe-core detects selected machine-identifiable accessibility issues; it does not establish WCAG conformance.
- A green workflow establishes only that the authored tests passed for the exact tested commit and environment.

## 5. Test naming and traceability

For new or materially changed clinical tests:

1. name the test after the clinical/software behaviour, not only the implementation detail;
2. reference the requirement ID from [software requirements](./software-requirements.md) or [clinical traceability](./clinical-rule-traceability.md);
3. identify the source and section used to derive expected clinical results;
4. include exact boundary and invalid-state cases;
5. include state transition, reset and stale-state cases where applicable;
6. record why any clinically relevant case is intentionally excluded.

Keep source-pattern assertions only where they protect a deliberate architectural contract. Pair them with unit/state or browser tests when the requirement is observable to a user.

## 6. Execution

Run all Node tests:

```bash
node --test tests/*.test.mjs
```

The GitHub Actions regression workflow also runs responsive header, mobile layout, Chromium smoke, existing-client service-worker upgrade and axe-core checks. Inspect each job and step for the exact commit. The deployment workflow separately runs the Node suite before packaging the static site.

## 7. Evidence gaps

The repository currently has broad automated regression coverage, but the following remain distinct work:

- independent clinical calculation of expected outputs;
- a complete bidirectional requirements-to-test matrix;
- systematic branch/pathway coverage measurement and mutation testing;
- formal test-environment qualification;
- structured manual desktop/mobile/PWA acceptance;
- independent medication review;
- manual keyboard, screen-reader and assistive-technology acceptance;
- cross-browser testing beyond Chromium.

Do not infer completion of these activities from passing CI.
