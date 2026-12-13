# Software verification and validation plan

**Document ID:** VER-PLAN-001  
**Document version:** 1.1  
**Document owner:** Project maintainer  
**Last reviewed:** 13 December 2026  
**Published release tag:** `v2.0.1` → `59be9e4150fdbe494b35f1c83dec75f19ccb068a`  
**Main baseline before this documentation refresh:** `d932ecbf3695875cfa0648e9ac954737b30db08f`  
**Status:** current maintainer-authored plan; independent approval not established  
**Test environment:** GitHub Actions, Node.js 24, pinned Playwright/Chromium and axe-core dependencies

## 1. Purpose and assurance model

This plan defines how software requirements and selected clinical behaviours are verified, how evidence is recorded, and what automated tests cannot establish.

Software verification asks whether the implementation satisfies specified requirements and behaves as expected under tested conditions. Clinical validation asks whether the software meets the clinical needs of intended users in the intended environment. Passing automated tests is not clinical validation.

The plan is informed by lifecycle and risk-based engineering concepts. It is not a declaration of conformity with IEC 62304, ISO 14971, IEC 62366-1, ISO 13485 or any regulatory framework.

## 2. Verification layers

| Layer | Method | Repository evidence | Principal limitation |
|---|---|---|---|
| Static/source contracts | Node assertions over HTML, source, manifest, service-worker and documentation contracts | `tests/regression.test.mjs`, `tests/accessibility-static.test.mjs` | Structural assertions do not prove clinical correctness |
| Pure-function unit tests | Node test runner against isolated helper modules | DLCN, CrCl context, statin intensity, renal dosing and related suites | Expected vectors require independent source review |
| Integrated regression | `node --test tests/*.test.mjs` | GitHub Actions regression workflow | Coverage is limited to authored cases |
| Browser workflow | Playwright against a local static server | `tests/browser-smoke.mjs` | Representative Chromium scenarios only |
| Automated accessibility | axe-core scan on selected rendered states | `tests/accessibility-audit.mjs` in CI | Does not establish WCAG conformance or task usability |
| PWA/offline | Service-worker installation/cache contract tests | `tests/service-worker-install.test.mjs` | Does not execute the full fetch/offline lifecycle |
| Deployment | GitHub Pages deployment workflow | `.github/workflows/deploy.yml` | Workflow success is not clinical acceptance |

## 3. Baseline evidence

The [validation record](./validation.md) distinguishes the published v2.0.1 application tag target (`59be9e4150fdbe494b35f1c83dec75f19ccb068a`) from the later documentation-only `main` closeout commit (`d932ecbf3695875cfa0648e9ac954737b30db08f`). Each entry identifies the exact commit, test counts, workflow URLs, failures/skips, deployment status and outstanding limitations. Do not carry results from one baseline forward to another.

Do not copy a result from an earlier commit into a later validation record. Every evidence statement must identify the exact commit and workflow run. If the workflow is rerun, record the run actually inspected.

### Source URL verification

Before a release, run `node scripts/check-source-links.mjs` from a network-enabled environment. The script checks every external Markdown link in `SOURCES.md`, follows redirects and reports the HTTP status and final URL. Record the date, checked URLs, status codes and final destinations in `docs/validation.md`. A timeout, access-denied response, or anti-bot block is **unverified**, not a pass; manually open the source and record the limitation. Confirm that redirects remain on the intended authoritative publisher and do not silently replace a broken clinical source with a generic homepage.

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

For numeric thresholds, test equality and adjacent values. Where floating-point rounding could alter a clinical boundary, test the exact input representation and displayed rounded value separately. Test expected results should be traceable to the source and should not be described as independent gold standards unless independently reviewed.

## 5. Clinical test-case record

Use synthetic cases only. Each independently reviewed case should record:

| Field | Required content |
|---|---|
| Case ID | Stable identifier |
| Requirement ID | Link to software requirement / clinical traceability |
| Source | Exact guideline or product source, version and section |
| Input vector | Complete synthetic inputs and relevant state |
| Expected result | Independently calculated result and rationale |
| Observed result | Exact application output |
| Commit | Full Git SHA |
| Test method | Unit, integration, browser or manual |
| Reviewer | Role and independence from implementation |
| Disposition | Pass, fail, deferred or not applicable, with rationale |
| Defect link | Issue/PR and retest evidence |

Do not use identifiable patient records, clinical screenshots or confidential institutional material.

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

Owner exploratory testing must be labelled as such. It must not be described as independent acceptance or exhaustive compatibility testing.

## 7. Release verification gate

A release candidate should have:

1. exact commit and change scope recorded;
2. all applicable Node regression tests passing;
3. Chromium smoke tests passing;
4. accessibility automation reviewed and failures triaged;
5. CodeQL, dependency and workflow-security findings reviewed;
6. deployment from the exact candidate commit verified;
7. source and documentation changes reconciled;
8. manual testing and its limitations recorded;
9. unresolved clinical hazards and independent-review gaps disclosed;
10. release publication explicitly approved.

A failed, skipped or unavailable check must be reported as such, not treated as a pass.

## 8. Validation boundary

Automated evidence demonstrates only that the authored tests passed for the tested commit, inputs and environments. It does not establish independent clinical validity, safe routine clinical use, comprehensive medication safety, WCAG 2.2 AA conformance, penetration-test completion, HSA classification or regulatory approval. See the [validation record](./validation.md) for the current disposition.
