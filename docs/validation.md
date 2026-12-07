# Verification and validation record

**Current main commit:** `676665416c53691e8e874b511a472ad80497015a`  
**Published application release:** v1.9.4  
**Verification date:** 7 December 2026

## Current-main automated evidence

| Check | Result | Evidence |
|---|---|---|
| Node.js regression suite | Passed; 318 tests | [Workflow run 47853234681](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47853234681) |
| Chromium browser smoke | Passed | Same regression workflow |
| GitHub Pages deployment | Passed | [Workflow run 47853234906](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47853234906) |
| Pull-request CI for audit fixes #101–#104 | Passed before merge | Individual PR checks; merged to the current main commit |

The regression workflow completed successfully on the exact main SHA above. The deployment workflow also completed successfully from that SHA. Automated evidence is bounded by the tests and scenarios actually executed; it is not proof of defect-free operation.

## Scope of automated tests

The Node suite covers deterministic calculation and decision helpers, clinical boundary conditions, state transitions, source contracts, service-worker installation requirements and regression cases. Chromium smoke testing exercises representative browser workflows. The accessibility automation runs axe-core against a defined set of representative application states; it is a targeted scan, not a full accessibility audit.

## Manual testing status

The project owner has reported exploratory checks on Android, iPadOS and Windows, including selected TalkBack announcements and PWA/offline behaviours. These checks were informal and were not recorded as a structured test protocol with device/OS/browser versions, exact commit and reproducible results. They must not be represented as independent acceptance testing.

## Not established

The current evidence does not establish:

- independent clinical validation or clinician sign-off;
- independent pharmacist review of formulation-specific prescribing information;
- HSA classification, regulatory approval or SaMD conformity;
- penetration-test completion or formal security certification;
- WCAG 2.2 AA conformance;
- complete keyboard, screen-reader, zoom/reflow or cross-device usability;
- safe adoption in routine clinical practice or absence of latent defects.

## Remaining verification

Before making stronger readiness claims, complete the independent clinical and pharmacist reviews in [clinical review plan](./clinical-review-and-usability-plan.md), the manual accessibility protocol in [accessibility review](./accessibility-audit.md), and documented desktop/mobile/PWA acceptance on a named commit. Record date, exact build, device, OS, browser, scenario, expected result, observed result and reviewer.

## Reproduction

Use Node.js 24:

```bash
node --test tests/*.test.mjs
```

For browser checks, use the repository's GitHub Actions workflow and inspect the run logs. Do not substitute a feature-branch preview for evidence from the exact main commit being assessed.
