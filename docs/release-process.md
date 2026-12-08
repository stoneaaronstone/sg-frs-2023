# Release and change-control process

**Document ID:** REL-CTRL-001  
**Document version:** 1.1  
**Owner:** Project maintainer  
**Last reviewed:** 9 December 2026  
**Status:** current maintainer-authored process; independent quality-system approval not established

## 1. Versioning and configuration identity

The v2.0.0 release branch release/v2.0.0 was merged through PR #139 on 9 December 2026. The merge commit c1dea26d9e4e956a08fff7400bc7f8f96e176300 was successfully deployed to GitHub Pages. The formal v2.0.0 Git tag/GitHub Release remains unpublished pending maintainer approval. The previous published release history remains unchanged until that publication event.

The tested PR head was 7157fb7056ccaa19d252ad1d69233ceaffe2166d; it passed the recorded regression, responsive header, Chromium smoke and configured axe-core workflow. Post-merge Node regression and Pages deployment also passed. Exact evidence is recorded in [validation](./validation.md).

A release tag, a maintenance branch, a pull-request merge and a successful deployment are distinct configuration events. Records must identify which event occurred. The v2.0.0 merge and deployment are complete, but do not describe the formal GitHub Release as published until the tag and release entry exist.

## 2. Change classification

Every change should identify one or more scopes:

- clinical rule / calculation / recommendation;
- application state or workflow;
- user interface / accessibility;
- privacy / security / third-party integration;
- PWA / deployment / infrastructure;
- documentation / governance.

Clinical decision-rule changes require source verification, focused tests and documented clinical impact. Distinguish guideline recommendations, diagnostic criteria, subsidy eligibility and product-specific prescribing information. A documentation-only change must not alter application behaviour.

## 3. Pull-request controls

Every pull request should:

1. use a focused branch and bounded scope;
2. state the problem, rationale and affected files;
3. cite primary sources for clinical rules;
4. include regression tests for confirmed software defects;
5. use synthetic data only;
6. identify risks, assumptions, exclusions and manual actions;
7. pass all applicable CI/security checks;
8. update affected traceability, risk, validation and user-facing records;
9. receive explicit review and merge approval.

Do not weaken or remove tests to obtain a passing result. Review all applicable checks, not only the headline workflow. Preserve failed-check history and explain corrective action.

## 4. Clinical change control

For a clinical rule change, record the exact source, version/date, table or section, implemented rule, boundary cases and expected outputs. Identify whether the change affects diagnosis, risk estimation, pathway precedence, target selection, medicine choice, dose, contraindication, warning or monitoring.

Material clinical or medication changes should receive independent clinician/pharmacist review before stronger clinical-readiness claims are made. Maintainer source review and automated tests are not substitutes for independent review.

## 5. Release gate

Before publishing a new release:

- verify the intended commit, branch and PR state;
- pass the full Node regression suite and Chromium smoke workflow;
- review automated accessibility results and known manual limitations;
- review CodeQL, dependency and workflow-security findings;
- confirm Pages deployment from the exact release candidate;
- inspect deployed behaviour, including PWA update/offline handling;
- reconcile README, changelog, source register, traceability and release notes;
- record manual checks and outstanding limitations;
- review residual hazards and unresolved clinical governance items;
- obtain the required release approval;
- create the tag and GitHub Release only after approval.

Successful deployment does not establish clinical validation, accessibility conformance or regulatory acceptance.

## 6. Rollback and post-release monitoring

If a material defect is reported after deployment, assess potential clinical impact and user exposure promptly. Where appropriate, disable or revert the affected functionality, publish a clear user-facing notice, preserve evidence, open a tracked issue and verify the corrective deployment. Do not silently overwrite release history. Record the affected version/commit, incident timeline, scope, disposition and follow-up actions.

Review new issues, source changes, dependency alerts and hosting/PWA behaviour periodically. Escalate suspected patient-safety events through appropriate clinical/institutional channels; the GitHub issue tracker is not an emergency or patient-specific clinical advice channel.

## 7. Current baseline and limitations

The v2.0.0 build is merged and deployed; the formal GitHub Release remains pending tag creation and maintainer publication. The exact candidate baseline and automated evidence are documented in [validation](./validation.md). Independent clinical and pharmacist sign-off, formal risk acceptance, HSA classification determination and WCAG conformance certification are not established. This process document does not establish a certified quality-management system.
