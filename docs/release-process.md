# Release and change-control process

## Versioning

The published application release is **v1.9.4**. Post-release maintenance commits do not change the release tag. Do not create or imply a new release version unless publication is explicitly approved.

Clinical decision-rule changes require source verification, focused tests and documented clinical impact. A patch release may be appropriate for a clinically meaningful correction, but versioning and publication remain an explicit decision.

## Pull-request requirements

Every change should identify its scope (clinical logic, presentation, security, accessibility, documentation or deployment), cite primary sources for clinical rules, include focused regression tests, use synthetic data only, pass applicable CI/security checks, and document residual limitations. Review the complete check suite; do not merge solely because one job passes.

## Clinical change control

Record the exact source, version/date, table or section, implemented rule, boundary cases and expected outputs. Distinguish guideline recommendations, subsidy eligibility and product-specific prescribing information. Material clinical or medication changes should receive independent clinician/pharmacist review before stronger readiness claims are made.

## Release gate

Before publishing:
- verify the intended commit and PR state;
- pass the full Node regression suite and Chromium smoke workflow;
- review CodeQL, dependency and workflow-security findings;
- confirm Pages deployment from the exact release candidate;
- inspect deployed behaviour, including PWA update/offline handling;
- update README, changelog, source register and release notes;
- record manual checks and outstanding limitations;
- create the tag and GitHub Release only after approval.

Successful deployment does not establish clinical validation or accessibility conformance.

## Current baseline

The published release remains v1.9.4. The 7 December 2026 maintenance baseline `676665416c53691e8e874b511a472ad80497015a` includes merged audit fixes #101–#104. Node regression, Chromium smoke and Pages deployment passed on that commit. See [validation](./validation.md).
