# Accessibility review

**Application baseline:** v2.0.0 release candidate (9 December 2026; pending publication)  
**Status:** preliminary engineering review; not a conformance audit  
**Reference target:** WCAG 2.2 AA as a design and testing reference

## Implemented measures

The application includes semantic form labels and groupings, selected live regions, validation messages associated with relevant controls, dynamic invalid-state descriptions, responsive layouts and reduced-motion handling. Chromium automation and axe-core scan representative states in CI.

The current CI accessibility scan is a limited automated check. It does not establish WCAG 2.2 AA conformance and cannot assess the quality of all announcements, keyboard interaction or task completion.

## Informal owner-reported checks

The project owner has reported exploratory Android TalkBack checks for selected dynamic updates, including LDL results, treatment recommendations and dose changes, FH/DLCN disclosure, CrCl validation/stale warnings and triglyceride changes. PWA offline launch/update behaviour was also manually explored.

These reports are not an independent accessibility audit or structured device acceptance record. Device, OS, browser, app commit and reproducible test evidence were not consistently captured.

## Required manual acceptance

| Area | Required checks |
|---|---|
| Keyboard | Complete workflow without a pointer; logical focus order; visible focus; no traps; correct focus restoration after dialogs and conditional content |
| Screen readers | Labels, instructions, errors, status changes, live-region timing, expanded/collapsed state and dynamic recommendation updates |
| Reflow and zoom | 320 CSS-pixel viewport, 200% text resize and 400% zoom without loss of content or functionality |
| Visual | Text/non-text contrast, focus indicators, error identification, dark/light themes and non-colour cues |
| Touch/mobile | Target size, orientation, virtual keyboard, scrolling and responsive disclosure |
| PWA | Install, offline launch, reconnect, update prompt and recovery from failed/incomplete cache installation |

Record the tested commit, device, OS, browser and assistive technology versions, date, scenario, expected result, observed result and reviewer. Fix and retest defects before describing the corresponding area as accepted.

## v2.0.0 responsive verification scope

Candidate checks include mobile reflow, iPad portrait/landscape and Windows desktop layouts at 100%–300% zoom, including short viewport heights (≤440 CSS px) and the header's sticky/un-sticking behaviour. `tests/header-layout.mjs` and the Chromium smoke test provide automated coverage only for their encoded viewports and assertions. A passing scan does not replace manual keyboard, screen-reader, touch, zoom/reflow or assistive-technology evaluation.

## Current conclusion

Automated checks are useful regression controls, not a substitute for manual evaluation. No independent audit, WCAG conformance claim or comprehensive assistive-technology acceptance is claimed.
