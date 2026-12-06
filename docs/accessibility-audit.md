# Accessibility audit — preliminary WCAG 2.2 review

**Target:** WCAG 2.2 Level AA  
**Review date:** 6 December 2026  
**Reviewed repository commit:** `8b59d52dba93b026d8d9d20bc2f3318e1eb8d8aa`  
**Application source:** unchanged from deployed v1.9.4 application code commit `251c8451de376c368d57f6896c9c8b5386d0a591`  
**Status:** Preliminary source-level review; **not a conformance audit or certification**.

## 1. Scope and method

This review examined the current `index.html` markup and CSS for semantic structure, labels, landmarks, dynamic status messages, keyboard-focus styling, responsive controls, motion preferences and representative colour tokens. It also checked the existing automated tests and Chromium smoke-test scope.

This is not a complete WCAG 2.2 audit. No axe-core/Accessibility Insights scan, screen-reader session, keyboard-only session, colour-vision simulation, browser zoom/reflow test or assistive-technology compatibility test has yet been recorded. Colour calculations below apply only to representative default-theme token pairs, not every component, state or dark-theme combination.

## 2. Positive findings

- The document declares `lang="en"` and a responsive viewport.
- The application has a main landmark and a labelled workflow navigation landmark.
- Most visible form controls use explicit labels or are nested in labels; checkbox collections use fieldset/legend grouping in several areas.
- The risk summary and several conditional result panels use live-region semantics.
- The TG result panel uses `aria-live="polite"`; the share dialog has an accessible title reference and the QR image has alternative text.
- Reduced-motion preference is considered for smooth scrolling.
- Main numeric inputs, selects and segmented buttons have a 44 px minimum height.
- Representative default-theme text/background contrast is promising: `#1e293b` on white ≈14.63:1, `#64748b` on white ≈4.76:1, `#2563eb` on white ≈5.17:1, and white on `#0f172a` ≈17.85:1. These are calculations for the specified colour pairs only, not a full contrast pass.

## 3. Findings and required work

| ID | WCAG 2.2 criterion | Finding | Priority | Required action |
|---|---|---|---|---|
| A11Y-01 | 2.4.1 Bypass Blocks (A) | No skip-to-main-content link was identified before the sticky header/navigation. | High | Add a visible-on-focus skip link targeting the main landmark; verify keyboard activation and focus destination. |
| A11Y-02 | 2.4.7 Focus Visible (AA), 2.4.11 Focus Not Obscured (AA) | Authored focus-visible styling is present for selected navigation/text links, but a consistent global focus treatment for buttons, inputs, selects, checkboxes, summary controls and dialog controls was not identified. Sticky header occlusion also needs real-browser verification. | High | Define a consistent high-contrast focus indicator for all interactive controls; test every conditional path and ensure focused controls are not hidden behind the sticky header. |
| A11Y-03 | 1.3.1 Info and Relationships (A), 2.4.6 Headings and Labels (AA) | The source contains one primary page heading and relatively few semantic section headings; several visually prominent clinical section labels are generic containers rather than heading elements. | High | Convert major workflow section titles to a logical heading hierarchy without changing visible styling; verify heading navigation with a screen reader. |
| A11Y-04 | 3.3.1 Error Identification (A), 3.3.2 Labels or Instructions (A), 4.1.3 Status Messages (AA) | Error text and dynamic status are not yet verified end-to-end for programmatic association, announcement timing and non-duplicative screen-reader output. | High | Add/verify `aria-describedby`, `aria-invalid`, and appropriate live/status semantics for validation errors and asynchronous updates. |
| A11Y-05 | 1.4.3 Contrast (Minimum) (AA), 1.4.11 Non-text Contrast (AA) | Representative default-theme token pairs meet text contrast thresholds, but all component states, badges, borders, disabled states, focus indicators and dark-theme combinations have not been measured. | Medium | Run automated contrast analysis on default and dark themes, including warning/error/selected/disabled states; manually review graphical controls. |
| A11Y-06 | 1.4.10 Reflow (AA), 1.4.4 Resize Text (AA) | No recorded 320 CSS-pixel reflow, 200% text resize or 400% zoom assessment exists. | High | Test narrow viewport, browser zoom and text enlargement without loss of content or two-dimensional scrolling except where essential. |
| A11Y-07 | 2.1.1 Keyboard (A), 2.1.2 No Keyboard Trap (A), 2.4.3 Focus Order (A), 2.4.6 Headings and Labels (AA) | The current Chromium smoke test is not a keyboard-only or screen-reader test. Dialog opening/closing, focus restoration and conditional-section focus order need manual verification. | High | Complete keyboard-only and screen-reader testing across the main workflow, conditional FH/TG panels, share dialog, print and reset actions. |
| A11Y-08 | 2.5.8 Target Size (Minimum) (AA) | Core inputs and segmented controls have 44 px minimum height; smaller header and inline controls need actual rendered-size/spacing checks. | Medium | Measure interactive target dimensions and spacing at mobile widths; correct targets that fail the 24×24 CSS-pixel minimum or applicable spacing exception. |

## 4. Acceptance plan

1. Add a skip link and consistent focus-visible styling.
2. Add a pinned automated axe-core Playwright scan for initial, TG/fibrate, and dialog states; review and resolve all critical/serious findings rather than suppressing them without justification.
3. Review heading hierarchy and validation announcements; add regression assertions for key semantics.
4. Manually test keyboard-only navigation, focus order, focus visibility, dialog focus management and conditional disclosures.
5. Test at 320 CSS px, 200% text resize and 400% browser zoom where applicable.
6. Test at least one desktop screen reader/browser pairing and one mobile screen reader/browser pairing (for example NVDA with Firefox/Chrome and VoiceOver with Safari), recording versions and results.
7. Re-run contrast checks for light and dark themes and all meaningful UI states.
8. Record unresolved issues and retest after fixes.

## 5. Conclusion

The current implementation contains useful accessibility foundations, but the evidence is insufficient to claim WCAG 2.2 AA conformance. A preliminary source review has identified concrete work items. Conformance should only be claimed after automated and manual testing has been completed and documented against the deployed candidate.
