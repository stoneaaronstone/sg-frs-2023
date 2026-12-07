# Software verification and validation plan

**Document version:** 1.0  
**Document owner:** Project maintainer  
**Last reviewed:** 7 December 2026  

**Status:** current working plan; acceptance evidence is recorded separately  
**Application release:** v1.9.4  
**Test environment:** GitHub Actions, Node.js 24, pinned Playwright/Chromium and axe-core dependencies

## 1. Purpose

Define how software requirements and selected clinical behaviours are verified, how evidence is recorded, and what automated tests cannot establish.

This plan separates software verification ("was the software built according to its specified behaviour?") from clinical validation ("does the software meet the intended clinical need in the intended context?"). Passing automated tests is not clinical validation.

## 2. Verification layers

| Layer | Method | Current repository evidence | Limitations |
|---|---|---|---|
| Static/source contracts | Node assertions against HTML, source, manifest, service-worker and documentation contracts | `tests/regression.test.mjs`, `tests/accessibility-static.test.mjs` | Assertions may verify structure without proving clinical correctness |
| Pure-function unit tests | Node test runner against isolated helper modules | Dedicated tests for DLCN, CrCl context, statin intensity, renal dosing and others | Test vectors must be independently sourced and reviewed |
| Integrated regression | `node --test tests/*.test.mjs` | GitHub Actions regression workflow | Coverage is limited to authored cases |
| Browser workflow | Playwright against local static server | `tests/browser-smoke.mjs` | Representative Chromium scenarios only |
| Automated accessibility | axe-core scan on selected states | `tests/accessibility-audit.mjs` in CI | Cannot establish WCAG conformance or meaningful assistive-technology usability |
| PWA/offline | Service-worker install/cache contract tests and browser checks | `tests/service-worker-install.test.mjs`, browser smoke | Device-specific lifecycle and network conditions need manual testing |
| Deployment | GitHub Pages deployment workflow | `.github/workflows/deploy.yml` | Deployment success is not product acceptance |

## 3. Current automated execution

The regression workflow runs:

```bash
node --test tests/*.test.mjs
```

The browser workflow installs the pinned Playwright and axe-core versions, installs Chromium, starts a local static HTTP server, runs `tests/browser-smoke.mjs` and runs the automated accessibility scan.

The deployment workflow runs the Node regression suite before preparing and deploying the static site to GitHub Pages.

Use the workflow run and exact tested commit as the evidence reference. Do not copy a result from an earlier commit into a later validation record.

## 4. Test design requirements

For every clinically meaningful rule, tests should include as applicable:

- nominal valid case;
- lower and upper boundaries;
- immediately below and above strict thresholds;
- missing, invalid, non-numeric and out-of-range inputs;
- state transition from valid to invalid and back;
- interactions with higher-priority pathways;
- reset and stale-state behaviour;
- relevant renal/dialysis and treated/untreated distinctions;
- regression against previously corrected defects.

For numeric thresholds, test exact equality and adjacent representable values. Where floating-point rounding could alter a clinical boundary, test the exact input representation and the displayed rounded value separately.

## 5. Clinical test-case record

Use synthetic cases only. Each independently reviewed clinical case should record:

| Field | Required content |
|---|---|
| Case ID | Stable identifier |
| Requirement ID | Link to `clinical-rule-traceability.md` |
| Source | Exact guideline/product source, version and section |
| Input vector | Complete synthetic inputs and relevant state |
| Expected result | Independently calculated result and rationale |
| Observed result | Exact application output |
| Commit | Full Git SHA |
| Test method | Unit, integration, browser or manual |
| Reviewer | Role and independence from implementation |
| Disposition | Pass, fail, deferred or not applicable; rationale |
| Defect link | Issue/PR and retest evidence |

Do not use identifiable patient records or clinical screenshots.

## 6. Manual acceptance protocol

Manual checks must capture exact commit, device model, OS version, browser version, date, test scenario, expected and observed results, tester role and defects. At minimum, cover:

- Android and iOS/iPadOS browser use;
- desktop browser use;
- keyboard-only workflow;
- screen-reader navigation and dynamic announcements;
- zoom/reflow and narrow viewport;
- offline first launch, reconnect and service-worker update;
- clipboard and native-share behaviour;
- reset, incomplete input, validation and overlapping clinical pathways.

Owner exploratory testing must be labelled as such. It must not be described as independent acceptance.

## 7. Release verification gate

A release candidate must have:

1. exact commit and change scope recorded;
2. all applicable Node regression tests passing;
3. Chromium smoke tests passing;
4. accessibility automation reviewed, with failures triaged;
5. CodeQL/dependency/security checks reviewed;
6. deployment from the exact candidate commit verified;
7. source and documentation changes reconciled;
8. manual acceptance limitations recorded;
9. unresolved clinical hazards and independent-review gaps disclosed.

A failed or skipped check must be explicitly reported; it must not be treated as a pass.

## 8. Validation boundary

Current automated evidence demonstrates only that the implemented tests passed for the tested commit and environments. It does not establish independent clinical validity, safe routine clinical use, comprehensive medication safety, WCAG 2.2 AA conformance, penetration-test completion, HSA classification or regulatory approval.
