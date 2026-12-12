# Release and change-control process

**Document ID:** REL-CTRL-001  
**Document version:** 1.1  
**Owner:** Project maintainer  
**Last reviewed:** 12 December 2026  
**Status:** current maintainer-authored process; independent quality-system approval not established

## 1. Versioning and configuration identity

The v2.0.0 release branch `release/v2.0.0` was merged through PR #139 on 9 December 2026. PR #139 merge commit `c1dea26d9e4e956a08fff7400bc7f8f96e176300` was followed by release-documentation/verification PR #140. The published `v2.0.0` tag points to `880354f99aa171fc5b37d13f3a0ba07173576306`; the public [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v2.0.0) was published on 9 December 2026 (Singapore time).

The tested PR head was `7157fb7056ccaa19d252ad1d69233ceaffe2166d`; it passed the recorded regression, responsive header, Chromium smoke and configured axe-core workflow. The release tag target passed 335/335 Node tests, Chromium smoke, 17 responsive viewport/zoom cases and configured axe-core checks (run [48186672983](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48186672983)); release deployment passed (run [48185219141](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48185219141)). Post-release PR #141 is merged at `8de297df7e5f595cc6672c4555866233310a2c62`; its CI and deployment evidence is recorded separately.

A release tag, a maintenance branch, a pull-request merge and a successful deployment are distinct configuration events. Records must identify which event occurred. The v2.0.0 tag and GitHub Release are published. Later maintenance commits on `main` do not move the tag or create a new application release unless separately versioned and published.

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

The v2.0.0 release is published. Current `main` is at `f7c5dc56a1dc9c04149092faa42061af642135ba`. The v2.0.1 candidate is under beta-to-main review in PR #204; beta is currently `5b9efc8020f82f6a7f966193a967d448877c88b1`. PR #225 introduced the v121-to-v122 production cache migration; PR #228 corrected upgrade-test fidelity; PR #229 reconciled documentation/privacy records; PR #230 corrected treatment-aware LDL/FH alert baseline selection. Exact beta head 5b9efc8020f82f6a7f966193a967d448877c88b1 passed promotion checks on 12 December 2026: Node.js regression suite 367/367 (runs 48944509824 and 48944504845); Chromium browser workflow (responsive header, mobile layout, browser smoke, same-URL existing-client v121-to-v122 service-worker upgrade and axe WCAG 2.2 scan; runs 48944509824 and 48944504845); CodeQL Actions and JavaScript/TypeScript (run 48944505584); same-repository beta-source policy (run 48944509776); and Cloudflare Pages deployment (check 150537104262). These are software verification results, not clinical validation, penetration testing, WCAG conformance certification or release approval. The v2.0.1 candidate remains unpublished pending full clinical, privacy/security and release-governance review and explicit approval. Independent clinical and pharmacist sign-off, formal risk acceptance, HSA classification determination and WCAG conformance certification are not established. This process document does not establish a certified quality-management system.
