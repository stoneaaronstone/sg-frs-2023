# Software verification and validation record

**Record ID:** VER-RELEASE-2026-12-13  
**Document version:** 1.4  
**Record owner:** Project maintainer  
**Verification date:** 13 December 2026  
**Previous published release tag:** `v2.0.0` → `880354f99aa171fc5b37d13f3a0ba07173576306`  
**Published release:** v2.0.1 (13 December 2026)  
**Release tag target:** `59be9e4150fdbe494b35f1c83dec75f19ccb068a` (PR #273 merge commit)  
**Original application-code merge:** PR #204 at `4123419250cf6076ac5d5a4463b356dc567f69c6`  
**PWA first-control fix:** PR #272, promoted by PR #273 and included in the published tag  
**Verified code-bearing beta-baseline CI evidence:** Exact beta head `a1d32bdeabfa339643601030d578aebf1f2aaa5c` passed 385/385 Node.js tests (runs [49079089332](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/49079089332) and [49079094256](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/49079094256)); Chromium responsive/mobile/browser checks, existing-client same-URL service-worker upgrade and axe WCAG 2.2 scan (same runs); CodeQL Actions and JavaScript/TypeScript (run [49079091281](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/49079091281)); same-repository beta-source policy (run [49079094223](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/49079094223)); and Cloudflare Pages deployment (check [150969834160](https://github.com/stoneaaronstone/sg-frs-2023/runs/150969834160)). These are software verification results, not clinical validation, penetration testing, WCAG conformance certification or release approval. PR #266 restored the ACE fenofibrate–rosuvastatin 10 mg/day ceiling; PR #267 made the service-worker upgrade test derive current/retired cache namespaces from `sw.js`. v2.0.1 is published at tag `v2.0.1` → `59be9e4150fdbe494b35f1c83dec75f19ccb068a`.
**PWA upgrade verification:** PR #267 makes `tests/service-worker-upgrade.mjs` read the current and retired cache namespaces from `sw.js`. On exact beta head `a1d32bdeabfa339643601030d578aebf1f2aaa5c`, Chromium starts with a synthetic v121 worker at the production `/sw.js` URL, then verifies activation of the actual v132 worker, retirement of v116/v121/v131 caches, preservation of the same script URL and automatic reload. Both exact-head Chromium runs (49079089332 and 49079094256) passed. PR #272 adds a separate browser test for a document that initially has no controller: after simulated first control, the page reloads once and renders a clean initial calculator state without the calculation-error banner. The PR #272 required checks passed before merge; PR #273's promotion checks passed, and post-merge regression plus GitHub Pages deployment passed on `59be9e4150fdbe494b35f1c83dec75f19ccb068a`. These are targeted lifecycle tests, not verification of every offline, network-failure or browser lifecycle condition. The previously observed red calculation-error banner disappeared after manual refresh; its originating exception was not captured, so its cause is undetermined.
**Release status:** v2.0.1 published on 13 December 2026 at tag target `59be9e4150fdbe494b35f1c83dec75f19ccb068a`

## 12. Post-release documentation closeout — PR #275

The documentation closeout was promoted to `main` by PR #275 (merge commit `d932ecbf3695875cfa0648e9ac954737b30db08f`). On that exact commit, the Node.js regression workflow passed (run [49087630867](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/49087630867)) and GitHub Pages deployment passed (run [49087630868](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/49087630868)). The regression workflow includes the configured Chromium/browser and accessibility checks described in its job output. This commit updates documentation only; it does not alter the v2.0.1 release tag or clinical application code.

## 13. Source-register URL verification

PR #276 corrects the Healthier SG Lipid Disorders URL in `SOURCES.md` to `https://www.primarycarepages.sg/healthier-sg/care-protocols/chronic/lipid-disorders`. The obsolete `/chronic-care-protocols/` path is not to be reused. A network-aware checker, `scripts/check-source-links.mjs`, has been added to test every external Markdown link in the source register, follow redirects and report final URLs. **The checker has not yet been run for this documentation change**, and this record does not claim that all external source URLs have been HTTP-verified. Run it from a network-enabled environment and append the dated per-link results here before treating the source-link audit as complete. If a publisher blocks automated requests, verify manually and record that limitation rather than marking it as passed.  
**Record status:** release and post-release engineering verification recorded; clinical validation not established

## 1. Purpose and scope

The v2.0.0 release branch `release/v2.0.0` was merged by PR #139. The tested PR head was `7157fb7056ccaa19d252ad1d69233ceaffe2166d`; PR #139's merge commit is `c1dea26d9e4e956a08fff7400bc7f8f96e176300`. PR #140 finalized the release documentation and verification record. The published `v2.0.0` tag points to `880354f99aa171fc5b37d13f3a0ba07173576306`; the public GitHub Release was published on 9 December 2026 (Singapore time).

| Verification activity | Result | Evidence |
|---|---|---|
| Node.js regression suite | **Passed** | [PR-head workflow run 48182728226](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48182728226) |
| Responsive header layout checks | **Passed** | [PR-head workflow run 48182728226](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48182728226) |
| Chromium browser smoke test | **Passed** | [PR-head workflow run 48182728226](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48182728226) |
| axe-core automated accessibility scan | **Passed for configured rendered states** | [PR-head workflow run 48182728226](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48182728226) |
| Markdown relative-link audit | **Passed: 0 broken relative links across 28 checked Markdown records** | Prepublication repository-tree/path audit |
| Published tag-target Node.js regression suite | **Passed: 335 tests, 0 failures, 0 skipped** | [Run 48186672983](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48186672983) |
| Published tag-target Chromium smoke, responsive header and configured axe-core scan | **Passed; responsive header passed all 17 viewport/zoom cases** | [Run 48186672983](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48186672983) |
| Published tag-target GitHub Pages deployment | **Passed** | [Run 48185219141](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48185219141) |
| Post-merge Node.js regression suite | **Passed** | [Post-merge workflow run 48183277963](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48183277963) |
| GitHub Pages deployment | **Passed** | [Post-merge deployment run 48183278222](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48183278222) |

The PR-head workflow tested exact source commit 7157fb7056ccaa19d252ad1d69233ceaffe2166d, which is the parent of merge commit c1dea26d9e4e956a08fff7400bc7f8f96e176300. The PR-head workflow completed both Node and Chromium jobs successfully, including responsive layout checks, browser smoke tests and the configured axe-core scan. After merge, the Node regression job and GitHub Pages deployment completed successfully. The post-merge Chromium workflow was still running when this record was updated; the successful exact-head PR workflow is the recorded Chromium/axe evidence.

The GitHub Pages workflow completed regression execution, static-site preparation, artifact upload and deployment. This confirms workflow deployment success, not exhaustive live-site, CDN-edge or installed-PWA cache verification.

This record identifies the automated verification and deployment evidence associated with the named `main` commit. It supersedes earlier baseline summaries for current-maintenance status; historical failed and successful runs remain in GitHub Actions for auditability.

This is a software verification record. It is not an independent clinical validation report, formal safety-case approval, regulatory assessment, usability acceptance report or certification.

## 2. Historical 8 December maintenance baseline evidence (pre-v2.0.0)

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

A passing test proves only the assertion exercised for the tested input, state and environment. Service-worker installation tests do not amount to full runtime verification of offline navigation, fetch timeout/error fallback, cache metadata, connectivity-probe classification or all browser lifecycle conditions. PR #228's dedicated Chromium test verifies the specific same-URL existing-client v121→v122 update path, including controller takeover, old-cache retirement and automatic reload; it passed on merged beta head `93f07448c7b06ca81cb48262d0c1f33ef3a2f695` (run 48935682767). The general Chromium smoke test blocks service workers and does not verify that lifecycle.

## 5. Manual testing reported by the project owner

The project owner reports successful manual functional and responsive checks on laptop, iPad and mobile on 13 December 2026, after PR #204 was merged. Exact device/OS/browser versions and a scenario-by-scenario acceptance log were not captured. This is owner-reported acceptance, not independent usability testing, exhaustive cross-platform verification or clinical validation.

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

**Historical engineering disposition — v2.0.0:** the release was published at tag target `880354f99aa171fc5b37d13f3a0ba07173576306`. Its tag-target verification passed 335/335 Node tests, Chromium smoke, 17 responsive viewport/zoom cases and configured axe-core checks; GitHub Pages deployment passed. Post-release PR #141 is merged at `8de297df7e5f595cc6672c4555866233310a2c62` and passed 345/345 Node tests, Chromium smoke, the same 17 responsive cases, configured axe-core checks and Pages deployment. These are separate configurations and evidence records.

**Clinical/regulatory disposition:** not established. Independent clinical and pharmacist review, formal risk acceptance and regulatory assessment remain outstanding.

The engineering pass must not be interpreted as clinical validation, certification, regulatory approval or proof that the application is safe for autonomous or routine treatment decisions.

## 10. v2.0.1 release publication and post-release PWA fix

The public [v2.0.1 GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v2.0.1) was published on 13 December 2026. The lightweight `v2.0.1` tag resolves to `59be9e4150fdbe494b35f1c83dec75f19ccb068a`, the merge commit for PR #273. This snapshot contains the original application-code merge from PR #204 (`4123419250cf6076ac5d5a4463b356dc567f69c6`) and the service-worker first-control reload fix from PR #272, promoted through PR #273.

PR #272's required Node, Chromium first-control, mobile-layout, service-worker upgrade, accessibility and CodeQL checks passed before merge. PR #273's Node regression, Chromium browser smoke, CodeQL Actions and JavaScript/TypeScript analysis, beta-source policy and Cloudflare Pages checks passed before promotion. Post-merge regression workflows and GitHub Pages deployment passed on `59be9e4150fdbe494b35f1c83dec75f19ccb068a`. The automatic reload fix is covered by a browser simulation; owner testing across installed physical devices was observational and did not capture a deterministic first-control transition. The disappearance of a previously observed red calculation-error banner does not establish its original cause, which was not captured.

The tag/release and final main commit were verified against the GitHub release and Git reference APIs. This is release-record reconciliation, not new clinical validation.

## 11. Historical post-v2.0.0 maintenance verification (PR #141)

Historical record: PR #141 merged on 9 December 2026 at `8de297df7e5f595cc6672c4555866233310a2c62`. It was post-release maintenance after v2.0.0, not a new application release. The published `v2.0.0` tag remains at `880354f99aa171fc5b37d13f3a0ba07173576306`.

| Verification activity | Result | Evidence |
|---|---|---|
| Node.js regression suite | **Passed: 345 tests, 0 failures, 0 skipped** | [Run 48217645789](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48217645789) |
| Responsive header layout | **Passed: all 17 viewport/zoom cases** | [Run 48217645789](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48217645789) |
| Chromium browser smoke | **Passed** | [Run 48217645789](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48217645789) |
| axe-core automated accessibility scan | **Passed for configured rendered states** | [Run 48217645789](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48217645789) |
| GitHub Pages deployment | **Passed** | [Run 48217645838](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48217645838) |

The maintenance scope includes extraction of five additional UI/state modules into ordered classic-script files, CSS consolidation, shared script-tag scanner hardening and removal of the temporary CSS consolidation workflow while retaining the on-demand `scripts/consolidate-css.mjs` tool. The application version remains v2.0.0. This verification is engineering evidence only; it does not establish clinical validation, regulatory approval, WCAG conformance or complete runtime service-worker/offline reliability.