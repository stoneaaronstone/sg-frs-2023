# Software verification and validation record

**Record ID:** VER-CANDIDATE-2026-12-09  
**Document version:** 1.1  
**Record owner:** Project maintainer  
**Verification date:** 9 December 2026  
**Merged release baseline:** `c1dea26d9e4e956a08fff7400bc7f8f96e176300` (`main`, merge commit)  
**Release status:** v2.0.0 merged and deployed; Git tag/GitHub Release publication pending  
**Record status:** engineering verification recorded for merged/deployed build; clinical validation not established

## 1. Purpose and scope

The v2.0.0 release branch release/v2.0.0 was merged by PR #139. The tested PR head was 7157fb7056ccaa19d252ad1d69233ceaffe2166d; the resulting main merge commit is c1dea26d9e4e956a08fff7400bc7f8f96e176300. The PR-head verification run completed successfully before merge; the post-merge Pages deployment also completed successfully.

| Verification activity | Result | Evidence |
|---|---|---|
| Node.js regression suite | **Passed** | [PR-head workflow run 48182728226](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48182728226) |
| Responsive header layout checks | **Passed** | [PR-head workflow run 48182728226](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48182728226) |
| Chromium browser smoke test | **Passed** | [PR-head workflow run 48182728226](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48182728226) |
| axe-core automated accessibility scan | **Passed for configured rendered states** | [PR-head workflow run 48182728226](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48182728226) |
| Markdown relative-link audit | **Passed: 0 broken relative links across 28 checked Markdown records** | Candidate-branch repository-tree/path audit |
| Post-merge Node.js regression suite | **Passed** | [Post-merge workflow run 48183277963](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48183277963) |
| GitHub Pages deployment | **Passed** | [Post-merge deployment run 48183278222](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48183278222) |

The PR-head workflow tested exact source commit 7157fb7056ccaa19d252ad1d69233ceaffe2166d, which is the parent of merge commit c1dea26d9e4e956a08fff7400bc7f8f96e176300. The PR-head workflow completed both Node and Chromium jobs successfully, including responsive layout checks, browser smoke tests and the configured axe-core scan. After merge, the Node regression job and GitHub Pages deployment completed successfully. The post-merge Chromium workflow was still running when this record was updated; the successful exact-head PR workflow is the recorded Chromium/axe evidence.

The GitHub Pages workflow completed regression execution, static-site preparation, artifact upload and deployment. This confirms workflow deployment success, not exhaustive live-site, CDN-edge or installed-PWA cache verification.

This record identifies the automated verification and deployment evidence associated with the named `main` commit. It supersedes earlier baseline summaries for current-maintenance status; historical failed and successful runs remain in GitHub Actions for auditability.

This is a software verification record. It is not an independent clinical validation report, formal safety-case approval, regulatory assessment, usability acceptance report or certification.

## 2. Historical 8 December maintenance baseline evidence (not v2.0.0 candidate evidence)

| Verification activity | Result | Evidence |
|---|---|---|
| Node.js regression suite | **Passed: 324 tests, 0 failures, 0 skipped** | [Run 47982062046](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47982062046) |
| Chromium browser smoke | **Passed** | [Run 47982062046](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47982062046) |
| Automated axe-core accessibility scan | **Passed for configured scan states** | [Run 47982062046](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47982062046) |
| GitHub Pages deployment | **Passed** | [Run 47982062072](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47982062072) |

The regression workflow completed both the Node.js regression job and Chromium browser smoke job. The Chromium job also completed the configured axe-core scan. The Node log records 324 tests, 324 passed, zero failed, zero skipped.

The deployment workflow on the same commit completed regression execution, static-site preparation, Pages artifact upload and GitHub Pages deployment. This establishes workflow success for the named commit; it does not by itself establish that every browser, CDN edge, installed PWA cache or user environment is serving the expected content.

One optional service-worker artwork asset returned HTTP 503 during the regression run. The test log records that optional artwork precaching was skipped; required app-shell assets remained successful and the relevant service-worker install tests passed. This is not evidence that all optional artwork is always available.

## 3. Maintenance corrections represented in the baseline

The preceding maintenance history included, among other changes, the following focused corrections:

- PR #132: validate measurement values in copied clinical summaries, distinguishing blank/sentinel, invalid/out-of-range and valid values.
- PR #133: clear superseded proposed medication and dose outputs on lifestyle-led LDL pathways, including LDL-C-unavailable handling, while preserving the current recorded regimen.
- PR #134: make exact age authoritative for SG-FRS age-band selection; manual band selection is available only when exact age is blank.

These changes were merged before the named baseline. The previous published release tag remains unchanged; this maintenance baseline is not a new release tag. See the [changelog](../CHANGELOG.md) and individual pull requests for change history.

## 4. Verification architecture and interpretation

The repository's automated evidence includes:

- Node.js unit, regression and source-contract tests;
- isolated tests for selected clinical calculation and resolver modules;
- Playwright/Chromium representative browser workflows;
- axe-core automated accessibility evaluation of configured rendered states;
- service-worker installation contract tests;
- GitHub Actions deployment workflow.

A passing test proves only the assertion exercised for the tested input, state and environment. The service-worker installation tests do not amount to full runtime verification of offline navigation, fetch timeout/error fallback, cache metadata, connectivity-probe classification, activation cleanup or multi-version update behaviour. The Chromium smoke test blocks service workers; it therefore does not verify the live worker lifecycle.

## 5. Manual testing reported by the project owner

The project owner has previously reported exploratory testing on Android, iPadOS and Windows. This is useful informal feedback, but it is not a structured acceptance record: exact device/OS/browser versions, commit, test scenarios, expected/observed results and reproducible evidence were not consistently captured. It is not independent testing and must not be represented as exhaustive cross-platform verification.

## 6. Not established / outstanding assurance

The historical maintenance evidence does not establish:

- independent clinical validation or clinician sign-off;
- independent pharmacist review of formulation-specific prescribing information;
- formal HSA classification, regulatory approval or SaMD conformity;
- a completed and independently accepted medical-device risk-management process;
- penetration-test completion or formal security certification;
- WCAG 2.2 AA conformance or complete assistive-technology usability;
- complete keyboard, screen-reader, zoom/reflow or cross-device acceptance;
- full runtime service-worker/offline lifecycle reliability;
- exhaustive condition-combination testing through the live renderer and copied-summary pathways;
- safe adoption in routine clinical practice, absence of latent defects or broad clinical deployment.

## 7. Required follow-up assurance activities

1. Complete independent clinical review using synthetic cases with independently calculated expected outcomes.
2. Complete independent pharmacist/prescriber review of exact Singapore product information, formulations, renal restrictions, contraindications, interactions and monitoring.
3. Complete the service-worker runtime test matrix described in [the offline audit](./audits/offline-service-worker-review.md).
4. Complete cross-pathway integration tests described in [the pathway audit](./audits/cross-pathway-precedence-review.md).
5. Complete structured manual accessibility and device/PWA acceptance, recording exact environment, commit, scenario, expected/observed result and tester.
6. Obtain competent regulatory advice/assessment if the intended purpose, claims or distribution require it.
7. Reconcile risk controls and residual risks with independent reviewers before making stronger safety or release-readiness claims.

## 8. Reproduction and evidence rules

Use Node.js 24:

```bash
node --test tests/*.test.mjs
```

Use the repository's GitHub Actions workflows for Chromium smoke, axe-core and deployment. For every future validation update, record the full commit SHA, run URL, workflow/job result, environment, failures and exclusions. Never copy a result from an earlier commit to a later baseline.

## 9. Overall disposition

**Engineering disposition:** the v2.0.0 PR-head commit passed the recorded Node regression, responsive header, Chromium smoke and configured axe-core workflows. The merged main commit was successfully deployed to GitHub Pages. Formal Git tag/GitHub Release publication remains pending.

**Clinical/regulatory disposition:** not established. Independent clinical and pharmacist review, formal risk acceptance and regulatory assessment remain outstanding.

The engineering pass must not be interpreted as clinical validation, certification, regulatory approval or proof that the application is safe for autonomous or routine treatment decisions.
