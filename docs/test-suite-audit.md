# Regression test-suite audit — issue #218

**Audit baseline:** `beta` at `5062635f3fa6e6e157b75d6f864639fbbae414a1` (PR #223 merge commit)  
**Audit date:** 12 December 2026  
**Scope:** test design, obsolete assertions, test-layer classification, high-risk browser coverage and CI evidence  
**Clinical scope:** no clinical thresholds, calculations or decision logic are changed by this audit.

## 1. Executive findings

The current suite is broad and the baseline CI is green, but the main regression file is heavily source-contract oriented. Source assertions are useful for guarding module loading, DOM wiring, service-worker declarations and deliberate CSS/accessibility contracts; they do not prove that the rendered application behaves correctly.

At the audit baseline:

- `tests/regression.test.mjs`: 5,684 lines and 298 named tests.
- That file contains 971 `assert.match` and 157 `assert.doesNotMatch` calls (1,128 regex/source-pattern assertions). These are not runtime interaction tests.
- The complete Node workflow passed **363/363 tests**, with zero failures, skips or todos.
- The Chromium workflow passed the responsive header suite, mobile layout suite, browser smoke suite, existing-client service-worker upgrade test and axe-core accessibility scan.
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

The audit did not mechanically delete source assertions merely to reduce their count. Such mass deletion would weaken wiring and regression protection without demonstrating better behavioural coverage. It did identify one exact duplicate test in `tests/regression.test.mjs`: the test titled `workflow jump navigation accounts for the live sticky-header height` appeared twice with identical assertions. The duplicate copy was removed; the remaining test still protects the same contract. After this removal, the regression file contains 297 tests and 1,124 regex/source-pattern assertions (967 `assert.match`, 157 `assert.doesNotMatch`). A cross-file title scan found no remaining duplicate test titles across the 13 Node test files. The next refactoring opportunity is to move pure state and decision logic behind explicit module APIs, then replace source-pattern checks with direct API tests incrementally.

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

At audit baseline `5062635f3fa6e6e157b75d6f864639fbbae414a1`:

- GitHub Actions run `48912904959`: Node.js regression suite **363/363 passed**.
- The Chromium browser job completed successfully, including header-layout, mobile-layout, browser smoke, service-worker upgrade and WCAG 2.2 axe-core steps.

The implementation PR must run the complete workflow again on its final head. The later beta-to-main PR #204 must then run against the newly merged beta commit; this audit's baseline run is not a substitute for that promotion-PR run.
