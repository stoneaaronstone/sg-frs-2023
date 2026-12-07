# Application modularisation plan

**Current baseline:** v1.9.4 static single-page application  
**Status:** PRs #17–#29, #66–#83, #86, #89, #91, #94 and #96 are merged. Documentation follow-ups #84, #85, #87, #92 and #93 are merged; #90 was superseded and closed. PR #88 is a stale duplicate of the work delivered by PR #89 and must not be merged.  Pure calculation helpers, lipid-pathway precedence, TG workflow routing, statin renal dose-selection gates, selected state transitions, clinical-summary text assembly, exclusion-status resolution, selected-treatment summary formatting, clinical-message text formatting, SG-FRS applicability resolution, LDL-C/FH/GAC alert finding resolution, CrCl calculator-context resolution, progressive-disclosure and LDL-workflow view-model decisions, current-statin and proposed-statin dose-option filtering and the main stylesheet are externalised. The application remains a static single-page app: DOM collection, most state orchestration, target-specific rendering, renal invalidation side effects and treatment wording remain in `index.html`.

## 1. Why modularise

The current `index.html` contains markup, clinical data, remaining calculation/orchestration code, rendering and event wiring. Main application styles now live in `styles.css`. The remaining work is to separate only well-defined responsibilities without creating thin wrappers or changing clinical behaviour.

The goal is to separate responsibilities while preserving:
- Identical clinical outputs for the same inputs.
- Existing pathway precedence and clinician-discretion behaviour.
- Exact decimal renal boundaries.
- Current privacy/data-flow properties.
- Static GitHub Pages deployment and offline PWA behaviour.
- The existing regression suite's clinical coverage.

This is a maintainability project, not a reason to change clinical rules.

## 2. Proposed target structure

```text
src/
  clinical/
    sg-frs-calculator.js
    dlcn.js
    renal/
      cockcroft-gault.js
      renal-bands.js
    lipid-pathways.js
    triglyceride-pathway.js
    medication-safety.js
  state/
    app-state.js
    transitions.js
  ui/
    render-risk.js
    render-pathways.js
    render-medication.js
    render-triglycerides.js
    accessibility.js
  app.js
tests/
  clinical/
  state/
  ui/
```

The exact split should follow real dependency boundaries found during extraction. Avoid creating tiny modules that merely move complexity elsewhere.

## 3. Safe extraction sequence

### Phase 0 — Freeze behaviour and baseline
- [x] Record the exact source SHA and current test results. Initial historical baseline SHA: `b795cab017f85ddb22be11759963228919834a0c`. The source and test baseline is recorded per PR/commit; see the corresponding PR checks and merge commits for the current state.
- [x] Preserve the exhaustive 8,000-combination SG-FRS scoring test and existing clinical regression coverage.
- Add missing characterization tests for important outputs and state transitions.
- Identify global state, DOM dependencies, side effects and public IDs.
- Keep the deployed application unchanged.

### Phase 1 — Extract static clinical data and pure calculations
- [x] Move SG-FRS point/risk tables into `src/sg-frs-calculator.js`.
- [x] Extract `calculateSgFrsAssessment` into the same focused module; it depends only on supplied state and score data.
- [x] Move the pure SG-FRS age-to-band index helper into the existing calculator module; preserve the 20–79 range and five-year band mapping (PR #27, merged).
- [x] Expose a single `SGFRSCalculator` API to the existing classic application script without changing the UI or decision pathways.
- [x] Add the module to the service-worker app-shell precache and static-asset cache allowlist; bump cache version to v41.
- [x] Update the regression harness to load the extracted module and retain the exhaustive scoring-combination tests.
- [x] Node.js regression suite, Chromium smoke test and automated accessibility scan passed on PR #17 head before merge.
- [x] Real-device offline/PWA verification completed by the project owner on 7 Dec 2026: offline launch, update handling, cache fallback and preview isolation were manually checked. This records owner-reported device verification; it is not an automated browser test or independent audit.

**Merged extraction:** PR #17 (`refactor/extract-sg-frs-calculator`), merge commit `d378b35d77efe1def75642e1acbeac92fdd5df11`.

### Phase 2 — Extract clinical decision logic
- [x] Extract the pure DLCN point calculation into `src/dlcn.js`; keep DOM input collection and FH clinical interpretation in the application layer (PR #18, merged).
- [x] Extract pure pitavastatin CrCl band and dose-option helpers into `src/pitavastatin-renal.js`; preserve exact decimal comparisons and leave CrCl non-gating (PR #19, merged; cache v43).
- [x] Extract rosuvastatin renal guidance into `src/rosuvastatin-renal.js`; preserve `<30` contraindication, 30–59 maximum 20 mg/day, ≥60 guidance, Asian dosing text and unassessed-CrCl behaviour (PR #20, merged; cache v44).
- [x] Extract exact-decimal Cockcroft–Gault arithmetic and renal-band calculation into `src/cockcroft-gault.js`; keep DOM validation, messaging, state updates and manual override in the app layer (PR #21, merged).
- [x] Extract the 31-entry ACE statin interaction table and pure statin–medicine interaction matching / dose-limit helper into `src/statin-interactions.js` (PR #22, merged).
- [x] Extract pathway-to-intensity classification, recorded statin dose-intensity thresholds and equivalent-intensity switch filtering into `src/statin-intensity.js` (PR #23, merged).
- [x] Extract pure ACE primary-prevention and FH LDL-C target resolvers into `src/ace-lipid-targets.js`; keep pathway selection, DOM inputs and rendering in the app layer (PR #24, merged).
- [x] Extract pure LDL pathway precedence into `src/lipid-pathway-resolver.js`; keep pathway-specific target resolution, recommendation wording and DOM rendering in the application layer (PR #66, merged).
- [x] Extract TG workflow routing gates (severity, secondary-cause review, dialysis, fibrate selection and CrCl state) into `src/triglyceride-decision-router.js`; retain clinical copy and DOM rendering in the application layer (PR #67, merged).
- [x] Extract only pure TG numeric classification (empty, invalid, normal, elevated, high and severe); keep treatment routing, secondary-cause checks, pancreatitis history, dialysis handling, CrCl decisions and recommendation wording in the application layer (PR #25, merged).
- [x] Extract pure FH disclosure expansion-state resolver into `src/fh-disclosure-state.js`; preserve manual clinician override precedence and automatic expansion behaviour (PR #26, merged).
- [x] Extract pure system/light/dark appearance resolution into `src/theme-appearance.js`; retain theme DOM updates, local-storage handling and media-query listeners in the app (PR #28, merged).
- [x] Extract the pure finite-number display formatter into `src/clinical-number-formatting.js`; retain input validation, clinical thresholds and surrounding recommendation wording in the app (PR #29, merged).
- Keep presentation strings and DOM mutation out of clinical decision functions.
- Return structured decision objects with explicit status, recommendation, rationale, caveat and source key.
- Preserve exact decimal comparison and missing-data behaviour.

### Phase 3 — Separate state transitions and UI rendering
- [x] Extract the pure CrCl invalidation transition for dialysis changes and committed calculator-demographic / renal-input edits into `src/crcl-state-transitions.js`; retain DOM cleanup, stale notices, recalculation and rendering in the application layer (this PR).
- [x] Extract the canonical cleared-treatment-proposal state into `src/treatment-proposal-state.js`; retain DOM control updates and current-regimen safety-panel refresh in the application layer (PR #70, merged).
- [x] Extract the pure negative-FH-assessment invalidation transition into `src/fh-assessment-state.js`; retain DOM access and assessment-input event wiring in the application layer (PR #71, merged).
- [x] Extract the dialysis/CKD auto-selection ownership transition into `src/dialysis-ckd-state.js`; retain checkbox and FH-risk field updates in the application layer (this PR).
- [x] Extract the pure SG-FRS applicability / high-risk exclusion resolver into `src/sg-frs-applicability-resolver.js`; retain DLCN calculation, state reads and DOM rendering in the application layer (PR #81, merged).
- [ ] Continue centralising only demonstrably shared state transitions and stale-proposal invalidation; the extracted modules cover selected transitions, not all application state.
- [x] Extract deterministic clinical-summary text assembly into `src/clinical-summary.js`; keep DOM collection, validation, value formatting and current timestamp generation in `index.html` (PR #75, merged).
- [x] Extract exclusion-status flag resolution into `src/exclusion-status-resolver.js`; retain all DOM rendering and accessibility updates in the app layer (PR #76, merged).
- [x] Extract pure clinical-message markup-to-text formatting into `src/clinical-message-text.js`; retain target selection and DOM text/whitespace updates in the application layer (PR #79, merged).
- [x] Extract the pure LDL-C/FH/GAC alert finding resolver into `src/ldl-fh-alert-resolver.js`; retain DOM collection and all existing clinician-facing alert wording in `index.html` (PR #83).
- [x] Extract pure CrCl calculator-context selection into `src/crcl-context-resolver.js`; retain DOM relocation, focus restoration and accessibility updates in `index.html` (PR #86).
- [x] Extract progressive-disclosure visibility and FH-panel presentation decisions into `src/progressive-disclosure-view-model.js`; retain DOM reads, state synchronization and DOM updates in `index.html` (PR #89).
- [x] Extract deterministic LDL workflow disclosure visibility and segmented-control selection state into `src/ldl-workflow-view-model.js`; retain DOM reads, hidden-state updates, class changes and ARIA updates in `index.html` (PR #91).
- [x] Extract treated-regimen dose-option filtering, intensity-preserving statin switching and interaction dose caps into `src/proposed-statin-dose-options.js`; retain renal selection, DOM population and reset behaviour in `index.html` (PR #96, merged).
- [x] Review the remaining state-orchestration and rendering boundaries (7 Dec 2026); retain DOM-heavy workflows in `index.html` where extraction would only relocate tightly coupled rendering and side effects. See the boundary-review record below.
- [x] Add focused module-level tests for the extracted CrCl, FH, dialysis/CKD and treatment-proposal transitions; assert accessible live-region, status and disclosure-state contracts in the regression suite.
- [x] Keep layout and clinical wording unchanged during the completed state-transition extractions.


#### State-orchestration and rendering boundary review — 7 December 2026

The remaining large workflows were reviewed against the extraction rules above. The review used the current `main` source at `944e0fc9ba693f30a0a3302ed50163a3de02f84d`.

| Workflow | Approximate size | Boundary assessment |
|---|---:|---|
| `updateTreatmentControls()` | 334 lines | Retain as the DOM adapter/orchestrator. It coordinates control population, current/proposed regimen state, renal eligibility, interaction caps, CrCl context, status messaging and summary refresh. The pure dose-option and interaction rules are already extracted. |
| `updateLdlTreatmentDecision()` | 340 lines | Retain pathway-specific treatment orchestration and rendering. It coordinates current therapy, proposal invalidation, target comparison, dose/intensity constraints and clinical recommendation output. Extracting a fragment without a stable independent contract would create another layer of indirection. |
| `renderUnsafe()` | 391 lines | Retain as the application render coordinator. It collects and validates DOM inputs, invokes the extracted clinical/state helpers, applies pathway precedence, updates multiple result regions and triggers dependent workflows. It is not a pure rendering function and is not a safe single-module extraction target. |
| `updateTriglycerideDecision()` | 108 lines | Retain the DOM workflow adapter. Numeric classification and decision routing are already separate; the remaining function collects inputs, handles secondary-cause and formulation context, and renders the resulting clinical guidance. |

The smaller primary-medication highlight and workflow-panel visibility functions are DOM presentation adapters; moving them alone would not establish a meaningful module boundary.

**Decision:** no further extraction was justified by this review. This is an intentional stopping point for the reviewed functions, not a declaration that all modularisation work or all completion criteria are finished. Revisit only when a demonstrably shared transition, independently testable decision, or stable UI adapter contract emerges. Do not split functions solely to reduce line count.

The separate checklist item to centralise additional shared transitions remains open until a concrete duplicated transition or stale-proposal invalidation boundary is identified and tested.

### Phase 4 — Externalise styles and finalize static delivery
- [x] Move the main application CSS from the inline `<style>` block to root `styles.css` (PR #73).
- [x] Keep the static GitHub Pages build/deploy pipeline; no framework or bundler introduced.
- [x] Add `styles.css` to the service-worker app-shell precache and static-asset cache-first allowlist; increment cache v60 to v61 (PR #73).
- [x] Add the clinical-summary builder to the app-shell precache and static-asset cache-first allowlist; increment cache v61 to v62 (PR #75).
- [x] Add the exclusion-status resolver to the app-shell precache and static-asset cache-first allowlist; increment cache v62 to v63 (PR #76, merged).
- [x] Add the selected-treatment summary helper to the app-shell precache and static-asset cache-first allowlist; increment cache v63 to v64 (PR #78, merged).
- [x] Add the clinical-message text helper to the app-shell precache and static-asset cache-first allowlist; increment cache v64 to v65 (PR #79, merged).
- [x] Add the SG-FRS applicability helper to the app-shell precache and static-asset cache-first allowlist; increment cache v65 to v66 (PR #81, merged).
- [x] Add the LDL-C/FH/GAC alert resolver to the app-shell precache and static-asset cache-first allowlist; increment cache v66 to v67 (PR #83, merged).
- [x] Add the CrCl context resolver to the app-shell precache and static-asset cache-first allowlist; increment cache v67 to v68 (PR #86, merged).
- [x] Add the progressive-disclosure view model to the app-shell precache and static-asset cache-first allowlist; increment cache v68 to v69 (PR #89).
- [x] Add the LDL workflow view model to the app-shell precache and static-asset cache-first allowlist; increment cache v69 to v70 (PR #91, merged).
- [x] Add the current-statin dose-option lookup to the app-shell precache and static-asset cache-first allowlist; increment cache v70 to v71 (PR #94, merged).
- [x] Add the proposed-statin dose-option resolver to the app-shell precache and static-asset cache-first allowlist; increment cache v71 to v72 (PR #96, merged).
- [x] Verify offline launch, updates, cache fallback and preview isolation on a real Android device; user confirmed all checks passed. Automated Chromium smoke coverage remains supplementary.

## 4. Refactor rules

1. One concern per pull request; small diffs.
2. No simultaneous clinical-rule changes during extraction.
3. Run the complete regression suite before and after each extraction.
4. Add characterization tests before moving any high-risk logic.
5. Keep the same synthetic test vectors and compare outputs.
6. Run Chromium smoke tests and accessibility scans after UI changes.
7. Update architecture, source traceability and release evidence.
8. Do not delete the old implementation until parity is demonstrated.
9. Keep the v1.9.4 release tag immutable; publish a new version only after a complete release review.

## 5. Completion criteria

- All clinical outputs match the baseline for the complete encoded regression vectors.
- No new test failures; new module-specific tests cover extracted responsibilities.
- No new browser console/page errors.
- PWA offline and update behaviour remains verified.
- No regression in accessibility, privacy or performance.
- The architecture document and source register accurately describe the new structure.
- Independent review of high-risk clinical modules is complete before claiming improved clinical assurance.

The initial SG-FRS scoring extraction is complete. Continue with small, independently testable helpers; do not attempt a wholesale rewrite.
