# Accessibility audit — preliminary WCAG 2.2 review

**Target:** WCAG 2.2 Level AA  
**Review date:** 6 December 2026  
**Exact application commit reviewed for PR #30:** `db5d8ee108b4cf36fb1d3385931be474de5384ee`  
**Application release:** v1.9.4; subsequent accessibility hardening is documented separately and does not change clinical decision logic  
**Status:** Preliminary source-level review; **not a conformance audit or certification**.

## Current repository context

Historical evidence note: after documentation-only PR #32, `main` was `27cbf8dd2bfe0f9cf3aeea73c1286c72d8d5f299`; its regression, Chromium and axe workflow [47642447394](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47642447394) passed. That historical scan and the PR #30 remediation evidence above remain scoped to their respective commits; the latest current-main verification is recorded in the post-release handover and validation documents.

## 1. Scope and method

This review examined the current `index.html` markup and CSS for semantic structure, labels, landmarks, dynamic status messages, keyboard-focus styling, responsive controls, motion preferences and representative colour tokens. It also checked the existing automated tests and Chromium smoke-test scope.

This is not a complete WCAG 2.2 audit. An axe-core Playwright scan has now been added on a merged PR #12; it covers the initial page, TG fibrate decision and Share dialog. No screen-reader session, full keyboard-only session, colour-vision simulation, browser zoom/reflow test or assistive-technology compatibility test has yet been recorded. Colour calculations below apply only to representative pairs, not every component, state or dark-theme combination.

## 2. Positive findings

- The document declares `lang="en"` and a responsive viewport.
- Merged PR #12 adds a skip-to-main link, global authored focus-visible styling and semantic level-two headings for the eight major workflow sections; these changes are present on main.
- The application has a main landmark and a labelled workflow navigation landmark.
- Most visible form controls use explicit labels or are nested in labels; checkbox collections use fieldset/legend grouping in several areas.
- The risk summary and several conditional result panels use live-region semantics.
- The TG result panel uses `aria-live="polite"`; the share dialog has an accessible title reference and the QR image has alternative text.
- Reduced-motion preference is considered for smooth scrolling.
- Main numeric inputs, selects and segmented buttons have a 44 px minimum height.
- Representative default-theme text/background contrast is promising: `#1e293b` on white ≈14.63:1, `#64748b` on white ≈4.76:1, `#2563eb` on white ≈5.17:1, and white on `#0f172a` ≈17.85:1. However, the initial axe scan found `#64748b` on the page background `#f1f5f9` at 4.34:1 for the endpoint note (below 4.5:1). Merged PR #12 darkens that specific text to `#5f6b7a` (≈4.95:1) and sets a dark-theme-specific colour. These are calculations for specified pairs only, not a full contrast pass.

## 3. Findings and required work

| ID | WCAG 2.2 criterion | Finding | Priority | Required action |
|---|---|---|---|---|
| A11Y-01 | 2.4.1 Bypass Blocks (A) | No skip-to-main-content link was present in the main baseline. Merged PR #12 adds one targeting the focusable main landmark. | High | Verify keyboard activation, focus destination and sticky-header behaviour manually. |
| A11Y-02 | 2.4.7 Focus Visible (AA), 2.4.11 Focus Not Obscured (AA) | The main baseline authored focus-visible styling only for selected links. Merged PR #12 adds a global focus-visible outline for common interactive controls. Sticky-header occlusion still needs real-browser verification. | High | Manually test every interactive control and conditional path; ensure focused controls are not hidden behind the sticky header. |
| A11Y-03 | 1.3.1 Info and Relationships (A), 2.4.6 Headings and Labels (AA) | The main baseline used generic containers for major workflow step labels. Merged PR #12 converts the eight main step labels to level-two headings. | High | Verify heading order and navigation with a screen reader, including nested card headings and the share dialog. |
| A11Y-04 | 3.3.1 Error Identification (A), 3.3.2 Labels or Instructions (A), 4.1.3 Status Messages (AA) | PR #30 adds dynamic `aria-describedby`, `aria-invalid` and polite status semantics for selected validation states. End-to-end announcement timing and non-duplicative screen-reader output remain unverified manually. | High | Manually verify screen-reader announcement timing, error recovery, dynamic updates and that messages are not duplicated or overly verbose. |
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

The first baseline run identified one serious contrast violation: endpoint note text `#64748b` on `#f1f5f9` measured 4.34:1. Candidate PR #12 corrected the pair; the subsequent scan reported zero violations in the three tested states. The candidate also adds a skip link, global focus-visible styling and semantic workflow headings.

This is useful automated evidence, not proof of WCAG conformance. axe cannot determine whether every clinical instruction is understandable, whether focus order is clinically sensible, whether live-region announcements are helpful, or whether real screen-reader and zoom workflows work.

## 5. Acceptance plan

1. Merge and retain the skip link, focus-visible styling, semantic headings and endpoint-note contrast correction after review.
2. Review and resolve all critical/serious axe findings rather than suppressing them without justification.
3. Review heading hierarchy and validation announcements with a screen reader.
4. Manually test keyboard-only navigation, focus order, focus visibility, dialog focus management and conditional disclosures.
5. Test at 320 CSS px, 200% text resize and 400% browser zoom where applicable.
6. Test at least one desktop screen-reader/browser pairing and one mobile screen-reader/browser pairing (for example NVDA with Firefox/Chrome and VoiceOver with Safari), recording versions and results.
7. Re-run contrast checks for light and dark themes and all meaningful UI states.
8. Record unresolved issues and retest after fixes.

## 6. Conclusion

The current implementation contains useful accessibility foundations, and automated coverage has since been expanded by PR #30. The evidence remains insufficient to claim WCAG 2.2 AA conformance. A preliminary source review has identified concrete work items. Conformance should only be claimed after automated and manual testing has been completed and documented against the deployed candidate.


## 7. Post-merge accessibility remediation — PR #30

The following is the current post-merge evidence and supersedes the earlier candidate-only description of the validation-error and contrast work above.

**Exact reviewed PR #30 application commit:** `db5d8ee108b4cf36fb1d3385931be474de5384ee`  
**Merged change:** [PR #30](https://github.com/stoneaaronstone/sg-frs-2023/pull/30)  
**Regression workflow:** [47641573308](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47641573308) — successful.  
**Chromium / axe job:** successful; nine scenarios scanned with zero axe violations in each: initial application, LDL-C validation error, dark-theme initial application, four dark-theme risk badges, triglyceride/fibrate decision and Share dialog.

PR #30 associates LDL-C, historical LDL-C, manual CrCl and Cockcroft–Gault validation feedback with relevant controls; dynamically attaches error descriptions only while invalid; synchronises `aria-invalid`; adds visible shared-age validation; and applies the dark-theme contrast/toast fixes described in the pull request. The change does not alter clinical thresholds, scoring, renal boundaries, treatment routing or dose selection.

**Manual work remains outstanding:** keyboard-only navigation and focus management; screen-reader announcement quality and dialog behaviour; 320 CSS-pixel reflow, 200% text resize / 400% zoom; touch-target review; and testing with actual desktop/mobile assistive technologies. The automated axe scan is limited to the nine named scenarios and does not establish WCAG conformance.


## PR #36–#37 change impact

PR #36's inline SVG QR implementation changes the Share-dialog visual element and removes the third-party QR-image dependency. The Share dialog is included in the automated axe scenario set. The post-PR #35 current-main workflow [47646438950](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47646438950) completed successfully, including Chromium smoke and the nine-scenario axe scan with zero reported violations in those scenarios. No manual accessibility acceptance was performed. Keyboard, screen-reader, focus, zoom/reflow and real-device testing remain outstanding; no WCAG conformance claim is made.


## Latest automated evidence after PR #39

The in-app feedback footer was added in PR #39. The current-main Chromium smoke and nine-scenario axe-core scan passed in [workflow 47647366257](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366257), with zero reported violations in the scanned scenarios. GitHub Pages deployment [47647366300](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366300) succeeded from main commit `1a020197fe622016fd904f3c704ca177225014e2`. This does not close keyboard-only, screen-reader, focus-management, zoom/reflow or manual real-device acceptance. No WCAG conformance claim is made.
