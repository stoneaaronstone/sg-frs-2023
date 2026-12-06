# Accessibility audit — preliminary WCAG 2.2 review

**Target:** WCAG 2.2 Level AA  
**Review date:** 6 December 2026  
**Reviewed repository commit:** `b795cab017f85ddb22be11759963228919834a0c`  
**Clinical calculation baseline:** v1.9.4 application code commit `251c8451de376c368d57f6896c9c8b5386d0a591`; **current UI/source revision:** `b795cab017f85ddb22be11759963228919834a0c` (includes PR #14 CrCl disclosure changes)  
**Status:** Updated source-level review and manual test protocol; **not a completed manual audit, conformance assessment or certification**.

## 1. Scope and method

This review examined the current `index.html` markup and CSS for semantic structure, labels, landmarks, dynamic status messages, keyboard-focus styling, responsive controls, motion preferences and representative colour tokens. It also checked the existing automated tests and Chromium smoke-test scope.

This is not a complete WCAG 2.2 audit. The merged axe-core Playwright scan (PR #12) covers the initial page, TG fibrate decision and Share dialog. No screen-reader session, full keyboard-only session, colour-vision simulation, browser zoom/reflow test or assistive-technology compatibility test has yet been recorded. Colour calculations below apply only to representative pairs, not every component, state or dark-theme combination.

## 2. Positive findings

- The document declares `lang="en"` and a responsive viewport.
- PR #12 is merged. The current `main` includes a skip-to-main link, global authored focus-visible styling and semantic level-two headings for the eight major workflow sections.
- The application has a main landmark and a labelled workflow navigation landmark.
- Most visible form controls use explicit labels or are nested in labels; checkbox collections use fieldset/legend grouping in several areas.
- The risk summary and several conditional result panels use live-region semantics.
- The TG result panel uses `aria-live="polite"`; the share dialog has an accessible title reference and the QR image has alternative text.
- Reduced-motion preference is considered for smooth scrolling.
- Main numeric inputs, selects and segmented buttons have a 44 px minimum height.
- Representative default-theme text/background contrast is promising: `#1e293b` on white ≈14.63:1, `#64748b` on white ≈4.76:1, `#2563eb` on white ≈5.17:1, and white on `#0f172a` ≈17.85:1. However, the initial axe scan found `#64748b` on the page background `#f1f5f9` at 4.34:1 for the endpoint note (below 4.5:1). The merged PR #12 darkens that specific text to `#5f6b7a` (≈4.95:1) and sets a dark-theme-specific colour. These are calculations for specified pairs only, not a full contrast pass.

## 3. Findings and required work

| ID | WCAG 2.2 criterion | Finding | Priority | Required action |
|---|---|---|---|---|
| A11Y-01 | 2.4.1 Bypass Blocks (A) | No skip-to-main-content link was present in the main baseline. Merged PR #12 adds one targeting the focusable main landmark. | High | Verify keyboard activation, focus destination and sticky-header behaviour manually. |
| A11Y-02 | 2.4.7 Focus Visible (AA), 2.4.11 Focus Not Obscured (AA) | The main baseline authored focus-visible styling only for selected links. PR #12 added a global focus-visible outline for common interactive controls. Sticky-header occlusion still needs real-browser verification. | High | Manually test every interactive control and conditional path; ensure focused controls are not hidden behind the sticky header. |
| A11Y-03 | 1.3.1 Info and Relationships (A), 2.4.6 Headings and Labels (AA) | The main baseline used generic containers for major workflow step labels. PR #12 converted the eight main step labels to level-two headings. | High | Verify heading order and navigation with a screen reader, including nested card headings and the share dialog. |
| A11Y-04 | 3.3.1 Error Identification (A), 3.3.2 Labels or Instructions (A), 4.1.3 Status Messages (AA) | Error text and dynamic status are not yet verified end-to-end for programmatic association, announcement timing and non-duplicative screen-reader output. | High | Add/verify `aria-describedby`, `aria-invalid`, and appropriate live/status semantics for validation errors and asynchronous updates. |
| A11Y-05 | 1.4.3 Contrast (Minimum) (AA), 1.4.11 Non-text Contrast (AA) | The initial axe scan detected a serious 4.34:1 contrast failure on `#sgFrsEndpointNote` against `#f1f5f9`. Merged PR #12 corrects this pair; full component/state contrast remains unmeasured. | High | Re-run automated contrast analysis on light/dark themes and all warning/error/selected/disabled states; manually review graphical controls. |
| A11Y-06 | 1.4.10 Reflow (AA), 1.4.4 Resize Text (AA) | No recorded 320 CSS-pixel reflow, 200% text resize or 400% zoom assessment exists. | High | Test narrow viewport, browser zoom and text enlargement without loss of content or two-dimensional scrolling except where essential. |
| A11Y-07 | 2.1.1 Keyboard (A), 2.1.2 No Keyboard Trap (A), 2.4.3 Focus Order (A), 2.4.6 Headings and Labels (AA) | The current Chromium smoke test is not a keyboard-only or screen-reader test. Dialog opening/closing, focus restoration and conditional-section focus order need manual verification. | High | Complete keyboard-only and screen-reader testing across the main workflow, conditional FH/TG panels, share dialog, print and reset actions. |
| A11Y-08 | 2.5.8 Target Size (Minimum) (AA) | Core inputs and segmented controls have 44 px minimum height; smaller header and inline controls need actual rendered-size/spacing checks. | Medium | Measure interactive target dimensions and spacing at mobile widths; correct targets that fail the 24×24 CSS-pixel minimum or applicable spacing exception. |

## 4. Automated scan results

Merged PR #12 adds a pinned axe-core Playwright scan using WCAG 2.0/2.1/2.2 A/AA tags. On candidate commit `80b1bebdea82fdb60fbf51b765a71c5ee32dc175`, workflow [47629148384](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47629148384) completed successfully:

| Scenario | axe-core violations |
|---|---:|
| Initial application | 0 |
| TG fibrate decision state | 0 |
| Share dialog | 0 |

The first baseline run identified one serious contrast violation: endpoint note text `#64748b` on `#f1f5f9` measured 4.34:1. Merged PR #12 corrected the pair; the subsequent scan reported zero violations in the three tested states. The merged change also adds a skip link, global focus-visible styling and semantic workflow headings.

This is useful automated evidence, not proof of WCAG conformance. axe cannot determine whether every clinical instruction is understandable, whether focus order is clinically sensible, whether live-region announcements are helpful, or whether real screen-reader and zoom workflows work.

## 5. Source-level findings added during follow-up review

The current `main` markup was re-inspected after PR #12 and PR #14 merged. This review is static source inspection, not a live assistive-technology session.

- The four visible validation-message containers (`ldlError`, `fhUntreatedLdlError`, `crclError`, `cgValidationMsg`) are ordinary `.error-text` elements. Their associated inputs do not currently expose `aria-describedby`, `aria-invalid` or `aria-errormessage` in the inspected markup. This creates a risk that a screen-reader user will not be told which field has an error or that it is invalid. Verify the actual error-show/hide logic and add programmatic associations in a separate, tested change.
- Several result areas use `aria-live="polite"`, including the whole risk summary and multiple pathway outputs. The number and timing of simultaneous announcements may be noisy or repetitive. The source alone cannot establish the experience; test with NVDA and VoiceOver and consolidate or tune live regions if needed.
- The Share interface uses a native `<dialog>` with `aria-labelledby`, and opens via `showModal()`. This is a sound semantic foundation, but initial focus, Escape dismissal, backdrop dismissal and focus restoration to the Share button still require keyboard and screen-reader testing.
- The Cockcroft–Gault and FH disclosure buttons expose `aria-expanded` and `aria-controls`; PR #14 keeps CrCl collapsed by default. Confirm state synchronisation and announcement behaviour after repeated open/close and pathway changes.
- A static markup check found labels for the inspected visible inputs and selects; the hidden interaction-statins select is intentionally not user-facing. This does not replace checking dynamically inserted controls or accessible names in a browser.

## 6. Acceptance plan

1. Retain the merged skip link, focus-visible styling, semantic headings and endpoint-note contrast correction; verify their behaviour manually.
2. Review and resolve all critical/serious axe findings rather than suppressing them without justification.
3. Review heading hierarchy and validation announcements with a screen reader.
4. Manually test keyboard-only navigation, focus order, focus visibility, dialog focus management and conditional disclosures.
5. Test at 320 CSS px, 200% text resize and 400% browser zoom where applicable.
6. Test at least one desktop screen-reader/browser pairing and one mobile screen-reader/browser pairing (for example NVDA with Firefox/Chrome and VoiceOver with Safari), recording versions and results.
7. Re-run contrast checks for light and dark themes and all meaningful UI states.
8. Record unresolved issues and retest after fixes.

## 7. Manual test record (not yet completed)

| Test | Required evidence | Status |
|---|---|---|
| Keyboard-only navigation | Every control reachable in logical order; visible focus; no trap; skip link works | Outstanding |
| Share dialog | Initial focus, Escape, close/backdrop, focus restoration | Outstanding |
| Screen reader | NVDA + browser and VoiceOver + Safari; labels, errors, headings and result announcements | Outstanding |
| Validation errors | Invalid LDL-C, historical LDL-C and CrCl fields are announced and associated with inputs | Outstanding |
| Reflow / resize | 320 CSS px, 200% text resize and 400% zoom | Outstanding |
| Contrast | Light/dark themes and selected, warning, error, disabled and focus states | Outstanding |
| Conditional pathways | FH, LDL, renal/CrCl and TG disclosures, including state changes | Outstanding |

## 8. Conclusion

The current implementation contains useful accessibility foundations, but the evidence is insufficient to claim WCAG 2.2 AA conformance. A source-level review has identified concrete work items. Conformance should only be claimed after automated and manual testing has been completed and documented against the deployed revision.


**Current source revision:** `b795cab017f85ddb22be11759963228919834a0c` (PR #14 merge). The automated axe result cited above is still the recorded PR #12 run, not a fresh scan of every state in the current revision.
