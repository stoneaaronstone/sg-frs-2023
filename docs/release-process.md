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

The v2.0.0 release is published. Current `main` is at `f7c5dc56a1dc9c04149092faa42061af642135ba`; its latest Chromium smoke run (run [48672269608](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48672269608)) fails because the old browser expectation says an incomplete age must not announce a range error while focused, whereas the page exposes `sharedAgeError`. The v2.0.1 candidate intentionally tests immediate age/LDL-C range-error feedback and the corresponding ARIA state. The v2.0.1 implementation and pre-release fixes were integrated through PR #194; PRs #218 and #220–#224 were also integrated into beta. The current beta-to-main promotion PR is #204; beta head `e7db1a116823ca6b49e6928b07e15d3cf9d6a734` passed 362/362 Node.js tests, Chromium smoke, the existing-client v116-to-v121 upgrade test, responsive/mobile and WCAG 2.2 automated checks (run [48917828538](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48917828538)), CodeQL (run [48915863763](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48915863763)), beta-source policy (run [48915868003](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48915868003)) and Cloudflare Pages preview deployment (check [150449239467](https://github.com/stoneaaronstone/sg-frs-2023/runs/150449239467)). PR #225 is an open audit follow-up that changes cache-first application JavaScript and therefore bumps the service-worker namespace from v121 to v122. Its code-bearing head `8996884f9527d1e0bf4272c267fcb14a3cb0d70f` passed 364/364 Node tests and Chromium smoke, including DLCN treated→untreated and age-invalid accessibility browser scenarios, uniform 10px mobile demographics spacing, the v116/v121-to-v122 upgrade test and axe scan (run 48920799912); Cloudflare preview deployment passed (check 150459304790, preview `https://ab906acc.sg-frs-2023.pages.dev`). CodeQL was not present in this PR's check-run set and must be confirmed on the final beta promotion head. PR #225 has not been merged into beta. For promotion integrity, a PR into `main` must use the repository's own `beta` branch as head; the policy workflow now rejects a fork branch merely named `beta`, and the Node regression suite checks this same-repository condition. The v2.0.1 candidate remains unpublished pending review and explicit release approval. The exact v2.0.0 tag target and historical verification evidence remain in [validation](./validation.md). Independent clinical and pharmacist sign-off, formal risk acceptance, HSA classification determination and WCAG conformance certification are not established. This process document does not establish a certified quality-management system.
