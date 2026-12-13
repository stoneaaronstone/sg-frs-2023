# Modularisation status and boundary

**Application release baseline:** v2.0.1 (published 13 December 2026; tag `v2.0.1`)  
**Main baseline before this documentation refresh:** `d932ecbf3695875cfa0648e9ac954737b30db08f`

**Active module inventory:** 36 JavaScript modules under `src/` on current `main`. PR #141 added `app-state.js`, `app-controller.js`, `ui-calculators.js`, `ui-treatment-panel.js` and `ui-theme-and-pwa.js` as ordered classic scripts. `index.html` remains the composition boundary for DOM access, central event wiring and workflow orchestration.

## Decision

The planned safe extraction work has reached its current practical boundary. Further splitting of `index.html` is not justified solely to reduce file length or function size.

## Extracted responsibilities

The `src/` layer now contains focused helpers for:

- SG-FRS-2023 calculation and applicability;
- DLCN/FH assessment and pathway resolution;
- ACE lipid targets and statin intensity;
- statin interaction and renal dose selection;
- Cockcroft–Gault and CrCl context;
- pitavastatin and rosuvastatin renal rules;
- triglyceride assessment and decision routing;
- treatment/FH/dialysis state transitions;
- progressive-disclosure and LDL-workflow view models;
- current/proposed statin dose-option selection;
- clinical summary, selected-treatment summary, message text and number formatting;
- theme appearance and exclusion-status resolution;\n- application state/controller helpers and focused calculator, treatment-panel and theme/PWA UI modules.

The main stylesheet is maintained in `styles.css`. PR #141 also completed a cascade-preserving consolidation pass; the current stylesheet retains 40 `!important` declarations where the existing cascade/behaviour contracts still require them. The temporary CSS consolidation workflow and its one-off helper are no longer present in the repository; the consolidated stylesheet is maintained directly. Do not rely on a `scripts/consolidate-css.mjs` utility.

## Responsibilities retained in index.html

`index.html` remains the application composition layer: it owns DOM access, input collection, central UI state, event wiring, rendering and workflow orchestration. Large functions that coordinate several live DOM elements and stateful UI branches remain there because their behaviour is not yet a clean, independently testable pure function.

Extracting these functions without first separating their DOM contracts would add indirection and coupling rather than improve architecture.

## Deferred work

A shared transition layer is deferred until a concrete, repeated state transition can be identified across workflows and extracted with clear input/output contracts. Do not create a generic state framework pre-emptively.

## Change requirements

Any future extraction should:
1. define a single responsibility and explicit input/output contract;
2. avoid hidden DOM access and duplicated state;
3. preserve clinical thresholds, pathway precedence and boundary behaviour;
4. add focused unit tests before changing callers;
5. retain end-to-end/browser coverage for visible workflow behaviour;
6. be reviewed as a behaviour-preserving refactor unless a clinical change is separately justified and sourced.

The current boundary is a deliberate maintainability decision, not a claim that the application is fully modular or that no further refactoring will ever be useful.
