# Release and change-control process

**Document ID:** REL-CTRL-001  
**Document version:** 1.3  
**Owner:** Project maintainer  
**Last reviewed:** 13 December 2026  
**Status:** current maintainer-authored process; independent quality-system approval not established

## 1. Versioning and configuration identity

Historical v2.0.0 release record: the `release/v2.0.0` branch was merged through PR #139 on 9 December 2026. PR #139 merge commit `c1dea26d9e4e956a08fff7400bc7f8f96e176300` was followed by release-documentation/verification PR #140. The published `v2.0.0` tag points to `880354f99aa171fc5b37d13f3a0ba07173576306`; the public [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v2.0.0) was published on 9 December 2026 (Singapore time).

The tested PR head was `7157fb7056ccaa19d252ad1d69233ceaffe2166d`; it passed the recorded regression, responsive header, Chromium smoke and configured axe-core workflow. The release tag target passed 335/335 Node tests, Chromium smoke, 17 responsive viewport/zoom cases and configured axe-core checks (run [48186672983](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48186672983)); release deployment passed (run [48185219141](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48185219141)). Post-release PR #141 is merged at `8de297df7e5f595cc6672c4555866233310a2c62`; its CI and deployment evidence is recorded separately.

A release tag, a maintenance branch, a pull-request merge and a successful deployment are distinct configuration events. Records must identify which event occurred.

**Source URL verification is a release gate.** Before approving a release candidate, run `node scripts/check-source-links.mjs` from a network-enabled environment. It checks every external Markdown link in `SOURCES.md`, follows redirects and reports HTTP status plus final destination. Record the date, per-link status and final URL in `docs/validation.md`. A timeout, 403/anti-bot response or other inconclusive result is unverified, not a pass; manually open the authoritative source and record the limitation. Confirm that redirects resolve to the intended publisher and relevant clinical document, not merely a generic landing page. Re-run after changing a source URL. v2.0.1 was published on 13 December 2026. Its tag points to final `main` commit `59be9e4150fdbe494b35f1c83dec75f19ccb068a`, which includes the application code merged through PR #204 at `4123419250cf6076ac5d5a4463b356dc567f69c6` and the subsequent service-worker first-control reload fix from PR #272, promoted by PR #273. For future releases, record the exact tag target and ensure release notes describe the tagged snapshot, not merely the original feature merge.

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
- confirm Pages deployment from the exact merged application-code commit;
- record owner-reported manual checks and their scope;
- inspect deployed behaviour, including PWA update/offline handling;
- reconcile README, changelog, source register, traceability and release notes;
- record manual checks and outstanding limitations;
- review residual hazards and unresolved clinical governance items;
- record the maintainer's release decision and explicitly disclose outstanding clinical/governance limitations;
- create the tag and GitHub Release only after approval.

Successful deployment does not establish clinical validation, accessibility conformance or regulatory acceptance.

## 6. Rollback and post-release monitoring

If a material defect is reported after deployment, assess potential clinical impact and user exposure promptly. Where appropriate, disable or revert the affected functionality, publish a clear user-facing notice, preserve evidence, open a tracked issue and verify the corrective deployment. Do not silently overwrite release history. Record the affected version/commit, incident timeline, scope, disposition and follow-up actions.

Review new issues, source changes, dependency alerts and hosting/PWA behaviour periodically. Escalate suspected patient-safety events through appropriate clinical/institutional channels; the GitHub issue tracker is not an emergency or patient-specific clinical advice channel.

## 7. Current baseline and limitations

v2.0.0 is the previous published release. v2.0.1 was published on 13 December 2026; tag `v2.0.1` points to `59be9e4150fdbe494b35f1c83dec75f19ccb068a`. The original application-code merge was PR #204 at `4123419250cf6076ac5d5a4463b356dc567f69c6`; PR #272's first-control reload fix was promoted by PR #273 and is included in the tagged snapshot. The code-bearing beta baseline reviewed on 13 December 2026 is `a1d32bdeabfa339643601030d578aebf1f2aaa5c`. PR #266 restores the ACE Supplement 1 Table 3 fenofibrate–rosuvastatin 10 mg/day ceiling; PR #267 makes the same-URL existing-client service-worker upgrade test derive current and retired cache namespaces from `sw.js`. Exact beta head `a1d32bdeabfa339643601030d578aebf1f2aaa5c` passed promotion checks on 13 December 2026: Node.js regression suite 385/385 (runs 49079089332 and 49079094256); Chromium responsive/mobile/browser workflows, same-URL existing-client v121-to-v132 service-worker upgrade and axe WCAG 2.2 scan (same runs); CodeQL Actions and JavaScript/TypeScript (run 49079091281); same-repository beta-source policy (run 49079094223); and Cloudflare Pages deployment (check 150969834160). These are software verification results, not clinical validation, penetration testing, WCAG conformance certification or release approval. The v2.0.1 GitHub Release is published and the tag points to final `main` commit `59be9e4150fdbe494b35f1c83dec75f19ccb068a`. The project owner reports successful manual laptop, iPad and mobile functional checks; exact device/browser versions and structured test logs were not recorded. Independent clinical/pharmacist sign-off, formal residual-risk acceptance, HSA classification determination and WCAG conformance certification are not established; these limitations remain explicit and are not represented as completed approvals. This process document does not establish a certified quality-management system.
