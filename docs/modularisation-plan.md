# Application modularisation plan

**Current baseline:** v1.9.4 static single-page application  
**Status:** Planned, staged refactor; no production code has been modularised by this document.

## 1. Why modularise

The current `index.html` contains markup, styles, clinical data, calculation helpers, pathway logic, rendering and event wiring in one large file. This keeps deployment simple but increases the cost and risk of future clinical changes.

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
    sg-frs-2023-data.js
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
- Record the exact source SHA and current test results.
- Add missing characterization tests for important outputs and state transitions.
- Identify global state, DOM dependencies, side effects and public IDs.
- Keep the deployed application unchanged.

### Phase 1 — Extract static clinical data and pure calculations
- Move SG-FRS point/risk tables into an importable data module.
- Extract deterministic calculations that do not access the DOM.
- Use named exports and immutable data where practical.
- Compare all outputs against the pre-refactor baseline.

### Phase 2 — Extract clinical decision logic
- Move DLCN, LDL pathway precedence, TG and renal rules into domain modules.
- Keep presentation strings and DOM mutation out of clinical decision functions.
- Return structured decision objects with explicit status, recommendation, rationale, caveat and source key.
- Preserve exact decimal comparison and missing-data behaviour.

### Phase 3 — Separate state transitions and UI rendering
- Centralise state transitions and stale-proposal invalidation.
- Make renderers consume state/decision objects rather than re-derive clinical rules.
- Add tests for transitions and accessible announcements.
- Avoid changing layout and clinical wording in the same extraction pull request.

### Phase 4 — Externalise styles and finalize static delivery
- Move CSS to a versioned stylesheet.
- Keep a simple static build/deploy pipeline; no framework is required.
- Update service-worker precache and allowlist for every external module/asset.
- Verify offline launch, updates, cache fallback and preview isolation on real browsers.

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

The first recommended extraction is the static SG-FRS data table and pure scoring functions. Do not attempt a wholesale rewrite.
