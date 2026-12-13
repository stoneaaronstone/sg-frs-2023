# Regression test-suite audit — issue #218

**Status:** historical code-bearing beta / release-candidate audit, not a current release-readiness decision. v2.0.1 was published on 13 December 2026 at tag target `59be9e4150fdbe494b35f1c83dec75f19ccb068a`. The audit's dated commit-specific findings remain historical; current release and post-merge evidence is maintained in [validation](./validation.md).


**Code-bearing release-candidate audit baseline:** `beta` at `a1d32bdeabfa339643601030d578aebf1f2aaa5c` (PR #267 merge commit); earlier PR #224 baseline retained as historical evidence  
**Audit date:** 13 December 2026  
**Scope:** test design, obsolete assertions, test-layer classification, high-risk browser coverage and CI evidence  
**Clinical scope:** no clinical thresholds, calculations or decision logic are changed by this audit.

## 1. Executive findings

The current suite is broad and the baseline CI is green, but the main regression file is heavily source-contract oriented. Source assertions are useful for guarding module loading, DOM wiring, service-worker declarations and deliberate CSS/accessibility contracts; they do not prove that the rendered application behaves correctly.

At the audit baseline:

- `tests/regression.test.mjs`: 5,679 lines and 297 named tests.
- That file contains 967 `assert.match` and 157 `assert.doesNotMatch` calls (1,124 regex/source-pattern assertions). These are not runtime interaction tests.
- Historical baseline: the complete Node workflow passed 362/362 tests on beta head `e7db1a116823ca6b49e6928b07e15d3cf9d6a734`; this is not the current beta-head test count or verification.
- PR #225 passed 364/364 Node tests and Chromium checks on its code-bearing feature head. PR #228's feature-branch checks also passed; the exact merged beta head now has a complete passing promotion run (see the post-audit section).
- The browser smoke suite covers representative initial, validation, FH/DLCN, DM, ASCVD/CKD/dialysis, Box A enhancer, TG/CrCl, rosuvastatin/CrCl and guidance-disclosure workflows.
- The audit found no remaining assertions for the two obsolete requirements called out in issue #218: deferred age validation expressed as `invalid && force`, or a reserved `min-height: 2.2em` validation row. The current validation contract correctly expects inactive errors to occupy zero layout height.

The main identified gap was the absence of a true browser-level reset-and-re-entry scenario spanning multiple independent disclosures and validation states. A new Playwright scenario has been added in this issue's implementation PR.

## 2. Test-layer inventory

| Layer | Files | What it establishes | What it does not establish |
|---|---|---|---|
| Broad regression and wiring | `tests/regression.test.mjs` | SG-FRS/DLCN boundaries, pathway routing, treatment/renal/TG rules, module load order, DOM references, source and CSS contracts | Browser rendering or interaction for every assertion |
| Pure clinical/software unit tests | `dlcn.test.mjs`, `fh-ldl-workflow.test.mjs`, `ldl-workflow-view-model.test.mjs`, `crcl-context-resolver.test.mjs`, `pitavastatin-renal.test.mjs`, `rosuvastatin-renal.test.mjs`, `statin-intensity.test.mjs`, `statin-interactions.test.mjs` | Isolated deterministic calculations, state resolution, boundaries and rule-table matching | Independent correctness of expected vectors unless separately sourced/reviewed |
| Service-worker and feedback contracts | `service-worker-install.test.mjs`, `feedback-function.test.mjs` | Required app-shell integrity, optional asset failure behaviour and feedback handler constraints | Full production network, platform or threat-model validation |
| Static accessibility | `accessibility-static.test.mjs` | Semantic landmarks/headings, focus-visible CSS, error associations and selected static contracts | Actual keyboard/screen-reader usability |
| Browser integration | `browser-smoke.mjs` | Actual Playwright interaction and visible state transitions in Chromium | Exhaustive pathway permutations or cross-browser compatibility |
| Responsive geometry | `header-layout.mjs`, `mobile-layout.mjs` | Measured geometry, overflow and control layout across viewports/zoom cases | Real device rendering and all browser engines |
| Automated accessibility | `accessibility-audit.mjs` | axe-core checks and explicit contrast checks on selected rendered states | WCAG conformance or manual assistive-technology acceptance |
| PWA upgrade | `service-worker-upgrade.mjs` | Existing-client cache/version upgrade behaviour in the test browser | All real-world offline/network failure conditions |
| Repository feedback form | `issue-template.test.mjs` | Required GitHub issue-template structure and content constraints | Actual GitHub form usability in every client |

The Node workflow runs `node --test tests/*.test.mjs`. Browser and layout scripts are separate steps in the same GitHub Actions workflow and must be checked independently in the run's job logs.

## 3. Source-assertion review

The large regression file contains deliberate implementation guards. Retain source assertions when they protect a stable contract that cannot be expressed more clearly through a public module API or observable browser behaviour, including:

- application module load order and static-asset precache membership;
- exact DOM IDs referenced by event handlers;
- absence of obsolete controls/selectors or duplicate keys;
- semantic HTML/ARIA wiring;
- global hidden/error CSS contracts and documented cascade exceptions;
- workflow source contracts where no exported pure function exists.

Do not use a source-pattern assertion as the sole evidence for a user-visible requirement. Where practical, pair it with a unit/state test or browser assertion of the resulting state. Avoid asserting incidental variable names, exact handler syntax or formatting unless that detail itself is the architectural contract.

The audit did not mechanically delete source assertions merely to reduce their count. Such mass deletion would weaken wiring and regression protection without demonstrating better behavioural coverage. At the PR #223 baseline, the test titled `workflow jump navigation accounts for the live sticky-header height` appeared twice with identical assertions. Both copies were removed in PR #224 after confirming that the asserted `syncStickyHeaderOffset`/`ResizeObserver` implementation was already absent from the application source; the current stylesheet retains the `scroll-padding-top: var(--sticky-header-offset, 220px)` fallback. The current suite therefore does not claim a dynamic sticky-header offset contract. This is a known responsive-navigation limitation if the header height changes beyond the fallback. The current beta regression file contains 297 tests and 1,124 regex/source-pattern assertions (967 `assert.match`, 157 `assert.doesNotMatch`). PR #225 candidate regression file contains 298 tests and 1,135 regex/source-pattern assertions (977 `assert.match`, 158 `assert.doesNotMatch`). A cross-file title scan found no remaining duplicate test titles across the 13 Node test files. The next refactoring opportunity is to move pure state and decision logic behind explicit module APIs, then replace source-pattern checks with direct API tests incrementally.

## 4. Obsolete and contradictory assertions

The two historical examples recorded in issue #218 were checked against the current beta baseline:

1. **Deferred age validation:** no current assertion of the obsolete `invalid && force` requirement remains. The browser smoke test enters an invalid age and verifies immediate visible error state, `aria-describedby`, `aria-invalid`, and corrected-input cleanup.
2. **Reserved validation height:** no current assertion of `min-height: 2.2em` remains. The current CSS regression asserts inactive `.error-text` uses `display:none` and active messages use `display:block`. Browser checks assert zero-height inactive validation rows.

The following current tests are intentionally distinct rather than contradictory:

- visible errors must appear while input is invalid;
- valid or inactive error elements must occupy zero layout height;
- showing a validation error must not move the associated input vertically;
- shared error styling must be used instead of component-specific spacing overrides.

The mobile LDL/CrCl browser scenario also checks that historical LDL is structurally a compact field group rather than a nested generic padded panel.

## 5. High-risk browser coverage

The current browser smoke suite exercises:

- initial render and absence of a default calculation-error banner;
- immediate age and LDL validation, ARIA state, correction and error-row cleanup;
- treated versus untreated LDL disclosure and historical untreated LDL entry;
- DLCN possible-FH routing, explicit not-diagnosed and diagnosed outcomes, invalidation after input changes, and return to pending assessment;
- DM risk modifier not-assessed/present/none states, automatic versus manual DM selection, deselection and reset of dependent state;
- ASCVD subtype and ASCVD > FH/DM/CKD pathway precedence, including dialysis;
- Box A enhancer add/remove without changing the SG-FRS numeric risk;
- TG secondary-cause review and conditional CrCl disclosure when fibrate initiation is selected/deselected;
- rosuvastatin dose revalidation as CrCl moves from unassessed to 30–59 and below 30;
- guidance disclosure close button, tap target, Escape handling and focus restoration;
- mobile LDL/CrCl spacing and zero-height hidden error rows;
- a reset-and-re-entry scenario covering age/LDL validation, historical LDL/GAC, DM modifier state, TG/fibrate and contextual CrCl state.

The reset-and-re-entry scenario was added because prior reset coverage was primarily source-level. It now verifies the actual browser state after reset, clears stale validation/ARIA state, and enters a fresh valid SG-FRS case to detect stale pathway leakage.

## 6. Remaining limitations and follow-up

These are known limitations, not reasons to misrepresent the passing automated suite:

- Browser interaction coverage is representative, not exhaustive. Every clinical decision-table permutation is not replayed through the UI.
- Node expected values and rule tables are maintainer-authored. They are not an independent clinical gold standard unless a separate reviewer has checked the source and calculations.
- There is no systematic branch/path coverage or mutation-testing report in the current workflow.
- Browser automation uses Chromium; it does not establish equivalent behaviour in Safari/WebKit, Firefox, Android WebView or iOS standalone PWA mode.
- axe-core and computed contrast checks do not replace manual keyboard, screen-reader, zoom/reflow or real-device acceptance.
- Service-worker tests cover important install/upgrade invariants but not every offline, interrupted-download or multi-tab lifecycle.
- No independent clinician/pharmacist sign-off is established by passing CI.

## 7. Baseline CI evidence

At the historical beta head `e7db1a116823ca6b49e6928b07e15d3cf9d6a734`:

- GitHub Actions run `48917828538`: Node.js regression suite **362/362 passed**.
- The Chromium browser job completed successfully, including header-layout, mobile-layout, browser smoke, v116-to-v121 service-worker upgrade and WCAG 2.2 axe-core steps.
- CodeQL and the beta-source policy also passed on this beta head.

PR #225 adds two Node regression tests (DLCN visible-current-LDL state and same-repository beta-promotion policy), two browser workflow scenarios (DLCN treated→untreated transition and shared-age invalid-state preservation), and explicit mobile demographics gap assertions. Its code-bearing head `8996884f9527d1e0bf4272c267fcb14a3cb0d70f` passed **364/364 Node tests** and Chromium smoke, including the v116/v121-to-v122 cache upgrade, uniform 10px demographics spacing, mobile/responsive and axe checks (run `48920799912`); Cloudflare preview deployment passed (check `150459304790`, preview `https://ab906acc.sg-frs-2023.pages.dev`). CodeQL was not present in PR #225's check-run set and must be confirmed on the final beta promotion head.

The later beta-to-main PR #204 must run against the final merged beta commit; neither this baseline run nor PR #225's feature-branch run substitutes for that promotion-PR run.


## Historical post-audit update — PR #225 and PR #228

The historical 362/362 and earlier 364/364 results above belong to their stated earlier commits. PR #228 merged into beta as `93f07448c7b06ca81cb48262d0c1f33ef3a2f695`. Exact merged beta head `93f07448c7b06ca81cb48262d0c1f33ef3a2f695` passed all promotion automation on 12 December 2026: Node.js regression suite **364/364** (run 48935682767); Chromium browser workflow (responsive header 17 viewport/zoom cases, mobile layout, browser smoke, same-URL existing-client v121→v122 service-worker upgrade and axe WCAG 2.2 scan; run 48935682767); CodeQL Actions and JavaScript/TypeScript (run 48935614589); same-repository beta-source policy (run 48935617430); and Cloudflare Pages deployment (check 150508239260). These are engineering test results and do not establish independent clinical validation.


## PR #228 — same-URL existing-client service-worker update

The previous upgrade test used a separate legacy worker URL and therefore did not exercise a real update to the existing production registration. PR #228 now serves the synthetic v121 worker at `/sw.js`, switches that same URL to the real v122 worker, and verifies same-URL controller takeover, retirement of the v116/v121 caches, automatic reload and the v2.0.1 version indicator. Exact merged beta head `93f07448c7b06ca81cb48262d0c1f33ef3a2f695` passed all promotion automation on 12 December 2026: Node.js regression suite **364/364** (run 48935682767); Chromium browser workflow (responsive header 17 viewport/zoom cases, mobile layout, browser smoke, same-URL existing-client v121→v122 service-worker upgrade and axe WCAG 2.2 scan; run 48935682767); CodeQL Actions and JavaScript/TypeScript (run 48935614589); same-repository beta-source policy (run 48935617430); and Cloudflare Pages deployment (check 150508239260).

## Post-audit update — PRs #229 and #230

PR #229 reconciled release, validation, privacy and risk records after PR #228. PR #230 corrected the FH alert resolver so a retained hidden historical LDL-C cannot override a current result marked untreated; it also prevents a current untreated severe LDL-C from being duplicated as a separate historical finding while preserving independent historical GAC eligibility. Focused tests were added for treated, untreated and unclassified states. At that historical point, beta head `5b9efc8020f82f6a7f966193a967d448877c88b1` passed the full Node suite 367/367 and Chromium, CodeQL, same-repository beta-source policy and Cloudflare Pages checks. Exact historical beta head `5b9efc8020f82f6a7f966193a967d448877c88b1` passed promotion checks on 12 December 2026: Node.js regression suite 367/367 (runs 48944509824 and 48944504845); Chromium browser workflow (responsive header, mobile layout, browser smoke, same-URL existing-client v121-to-v122 service-worker upgrade and axe WCAG 2.2 scan; runs 48944509824 and 48944504845); CodeQL Actions and JavaScript/TypeScript (run 48944505584); same-repository beta-source policy (run 48944509776); and Cloudflare Pages deployment (check 150537104262). These are software verification results, not clinical validation, penetration testing, WCAG conformance certification or release approval. The suite remains a mixture of source-contract assertions and behavioural tests; passing counts do not establish clinical validity.


## 7. Historical beta-head verification follow-up — 13 December 2026

The exact beta head `a1d32bdeabfa339643601030d578aebf1f2aaa5c` passed 385/385 Node.js tests and Chromium responsive/mobile/browser/service-worker/axe workflows (runs 49079089332 and 49079094256). CodeQL Actions and JavaScript/TypeScript analysis, same-repository beta-source policy and Cloudflare Pages deployment also passed. These are software checks, not clinical validation or WCAG conformance certification.

Two test-integrity defects were corrected during the release audit:

1. **Interaction test oracle — PR #266.** The fenofibrate + rosuvastatin test incorrectly asserted that the interaction was monitor-only and did not impose a 10 mg/day ceiling. The current ACE Supplement 1 Table 3 explicitly specifies a maximum rosuvastatin dose of 10 mg/day with fenofibrate. The rule and TG guidance now enforce/state the ceiling; direct interaction tests now assert 10 mg/day and confirm the ceiling is rosuvastatin-specific. The prior current-regimen optimiser test used an injected interaction-rule stub, so it did not independently validate the helper's real mapping; the direct helper tests now cover that mapping.
2. **Service-worker test drift — PR #267.** The test hard-coded v123/v122 while the actual worker was v132 and retired v131. It now derives both cache names from `sw.js`, verifies the version increment and confirms a synthetic v121-controlled client updates to the real current worker while v116/v121/v131 caches are retired. This removes the need to edit a second hard-coded version list on every cache bump.
3. **Release-metadata assertion drift — PR #268.** The metadata regression still expected the changelog to say v128 after the actual cache namespace had advanced to v132. The assertion now derives the current namespace from `sw.js` and checks that the changelog matches it, avoiding another independent hard-coded cache version.

The remaining test suite is still partly source-contract oriented. Automated tests cover encoded score-table combinations and representative browser workflows, but do not substitute for independent clinical review, full product-label review, comprehensive DDI testing or manual usability testing.
