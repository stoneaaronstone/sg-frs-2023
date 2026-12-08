# Modularisation status and boundary

**Release candidate baseline:** v2.0.0 (9 December 2026; pending publication)

**Active module inventory:** 31 JavaScript modules under `src/`. The current composition boundary remains `index.html` for DOM access, event wiring and workflow orchestration.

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
- theme appearance and exclusion-status resolution.

The main stylesheet is maintained in `styles.css`.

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
