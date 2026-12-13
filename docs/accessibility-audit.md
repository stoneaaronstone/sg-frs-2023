# Accessibility review

**Application baseline:** v2.0.1 (published 13 December 2026; main baseline before this documentation refresh `d932ecbf3695875cfa0648e9ac954737b30db08f`)  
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

## Historical v2.0.0 responsive verification evidence

Recorded automated checks include mobile reflow, iPad portrait/landscape and Windows desktop layouts at 100%–300% zoom, including short viewport heights (≤440 CSS px) and the header's sticky/un-sticking behaviour. `tests/header-layout.mjs` and the Chromium smoke test provide automated coverage only for their encoded viewports and assertions. A passing scan does not replace manual keyboard, screen-reader, touch, zoom/reflow or assistive-technology evaluation.

## Current conclusion

Automated checks are useful regression controls, not a substitute for manual evaluation. No independent audit, WCAG conformance claim or comprehensive assistive-technology acceptance is claimed.


## Guidance disclosure dismissal

Each expanded `details.section-guide` guidance disclosure now includes a visible `×` close button at the start of its `.section-guide-panel`. The button has the accessible name **“Close guidance”**, a touch-sized target and theme-specific styling for light and dark appearance modes. Activating it collapses the containing disclosure and returns keyboard focus to its `summary`.

When focus is within an open `details.section-guide`, pressing `Escape` also collapses that disclosure and restores focus to its `summary`. The Escape handler is scoped to guidance disclosures and does not claim to provide a general dialog interaction.

The Chromium smoke test checks button insertion for all guidance panels, click dismissal, Escape dismissal and focus restoration. The automated accessibility audit checks the rendered close controls in its selected theme/state scans. These automated checks do not establish full WCAG conformance; manual keyboard, screen-reader and touch-device acceptance remains required.
