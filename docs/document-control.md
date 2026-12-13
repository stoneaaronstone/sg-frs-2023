# Documentation governance and document control

**Document ID:** GOV-DOC-001  
**Document version:** 1.4  
**Document owner:** Project maintainer  
**Last reviewed:** 13 December 2026  
**Previous published release:** v2.0.0 (9 December 2026; tag `v2.0.0`)  
**Current published release:** v2.0.1 (13 December 2026; tag `v2.0.1`)  
**Release tag target:** `59be9e4150fdbe494b35f1c83dec75f19ccb068a` (PR #273 merge commit)  
**Main baseline before this documentation refresh:** `d932ecbf3695875cfa0648e9ac954737b30db08f` (PR #275 documentation closeout; does not move the v2.0.1 tag).  
**Original application-code merge:** PR #204 at `4123419250cf6076ac5d5a4463b356dc567f69c6`; release tag also includes the PR #272 first-control reload fix promoted by PR #273. The code-bearing beta baseline `a1d32bdeabfa339643601030d578aebf1f2aaa5c` passed 385/385 Node.js tests, Chromium responsive/mobile/browser and same-URL v121-to-v132 service-worker upgrade checks plus axe WCAG 2.2 scan, CodeQL Actions and JavaScript/TypeScript analysis, same-repository beta-source policy and Cloudflare Pages deployment. These are software verification results, not clinical validation, penetration testing, WCAG conformance certification or regulatory approval. The project owner reports manual laptop, iPad and mobile functional checks passed; exact device/browser versions and structured test logs were not recorded.
**Status:** current maintainer-controlled framework; not independently approved

## 1. Purpose and governing principles

This document defines how project documentation is structured, authored, reviewed, approved, versioned and linked to implementation evidence. Its purpose is to reduce contradictory clinical rules, stale source links, unsupported assurance claims and undocumented changes.

The framework is informed by concepts in IEC 62304, ISO 14971, IEC 62366-1 and ISO 13485. These are reference frameworks only. This project has not completed a conformity assessment, established a certified quality-management system or determined regulatory classification.

The governing principles are:

1. **Accuracy:** statements must be supported by current source, code or evidence.
2. **Traceability:** material requirements and clinical rules should link to source, implementation and verification.
3. **Configuration identity:** verification claims must identify the exact commit and environment.
4. **Independence transparency:** maintainer review must not be represented as independent review.
5. **Risk transparency:** unresolved hazards, assumptions and limitations remain visible.
6. **Change accountability:** material changes are reviewed, tested and reflected in affected records.
7. **No implied approval:** polished documentation is not evidence of regulatory or clinical acceptance.

## 2. Document hierarchy and authority

| Layer | Primary audience | Controlled records |
|---|---|---|
| Public project information | Users and contributors | `README.md`, public privacy notice, `SECURITY.md`, changelog |
| Requirements and design | Maintainers and technical reviewers | Software requirements, architecture, workflow, modularisation plan |
| Verification | Testers and technical reviewers | Verification plan, test catalogue, validation record, CI workflow definitions |
| Clinical and safety | Clinicians, pharmacists and safety reviewers | Source register, clinical workflow, traceability, hazard analysis, risk file, clinical review plan |
| Security and privacy | Maintainers and security/privacy reviewers | Threat model, privacy/security record, security policy |
| Governance and release | Maintainers and reviewers | This document, standards register, release process and release notes |

The [documentation index](README.md) is the navigation authority. `SOURCES.md` is the source-register authority. The current source code and executable tests are the authority for implemented behaviour. The validation record is the authority for the specific verification evidence claimed.

Where records conflict, do not silently choose the more favourable statement. Open a discrepancy, establish the applicable commit/source, correct affected records and preserve the rationale.

## 3. Document status vocabulary

Use these terms consistently:

- **Draft:** under active authoring; not approved for operational reliance.
- **Current:** checked against the named repository baseline and not known to be superseded.
- **Provisional:** useful working record with identified gaps or unverified assumptions.
- **Superseded:** retained for historical traceability; not current guidance.
- **Not established:** the required evidence, assessment or approval has not been completed.
- **Not applicable:** excluded with a documented rationale; do not use merely because evidence is absent.

“Approved”, “validated”, “compliant”, “certified” and “signed off” require a named authorised reviewer, date, scope, decision and retained evidence. Maintainer-authored documents should identify their maintainer status.

## 4. Minimum document metadata

Controlled engineering, clinical and governance records should include, as applicable:

- stable document ID and title;
- version and status;
- accountable owner role;
- author/reviewer role and independence;
- issue/review date;
- applicable application release and/or full repository commit;
- scope, intended audience and exclusions;
- source references and evidence links;
- unresolved assumptions, risks and actions;
- revision history and next review trigger.

Do not invent reviewer names, dates, signatures, approvals or evidence. If an independent reviewer has not been appointed, record the role as unassigned or pending.

## 5. Clinical-source and rule change control

A material clinical-rule change must update, as applicable:

1. the source register with exact source title, issuing body, version/date, section/table and access date;
2. the requirement and clinical-rule traceability record;
3. the workflow/architecture description where behaviour or routing changes;
4. focused tests, including threshold, invalid-input and state-transition cases;
5. hazard/risk records where a hazard, control or residual risk changes;
6. changelog, release notes and validation evidence when the change is included in a release.

Guideline recommendations, subsidy eligibility, diagnostic criteria and product-specific prescribing information must remain distinguishable. A behaviour-preserving refactor must be identified separately from a clinical-rule change. A change is not clinically neutral solely because its stated intent is refactoring.

## 6. Software and documentation change control

Changes should be made on focused branches and submitted through pull requests. Each pull request should state purpose, scope, files affected, evidence, risks, limitations and any manual action required.

For code changes, require focused regression coverage for confirmed defects and review all applicable CI checks. Do not weaken tests or remove assertions to obtain a pass. For documentation-only changes, verify internal links, paths, commit identifiers, dates, workflow references and consistency with the implementation. Documentation must not claim a check passed unless the exact evidence is available.

## 7. Evidence integrity and terminology

Always distinguish:

- software verification from clinical validation;
- automated test execution from manual testing;
- maintainer review from independent review;
- static/source inspection from runtime testing;
- automated accessibility scanning from WCAG conformance assessment;
- deployment workflow success from live clinical acceptance;
- documented risk controls from independently verified effective controls;
- a published release tag from later maintenance commits.

Evidence records must identify the exact commit tested. Preserve failed checks and their resolution history where material. A passing test establishes only the behaviour asserted in that test, for the inputs and environment exercised.

## 8. Review and maintenance triggers

Review affected records when:

- an authoritative guideline, source document or local product insert changes;
- a clinical rule, threshold, pathway precedence, warning or dose option changes;
- a module, workflow, data flow or application capability is added, removed or materially refactored;
- a third-party service, hosting arrangement, analytics configuration or privacy practice changes;
- a security, accessibility, clinical or usability hazard is reported;
- a release is prepared or published;
- a discrepancy is found between documentation, implementation and tests.

At minimum, perform a baseline reconciliation before each release and after a material maintenance programme.

## 9. Published release and current maintenance baseline

The previous published application release is v2.0.0. Its public GitHub Release is [SG-FRS-2023 v2.0.0](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v2.0.0), published on 9 December 2026 (Singapore time). The `v2.0.0` tag resolves to `880354f99aa171fc5b37d13f3a0ba07173576306`.

v2.0.1 was published on 13 December 2026. Its tag points to `59be9e4150fdbe494b35f1c83dec75f19ccb068a`, including the PR #273 promotion of the service-worker first-control reload fix. The original application code was merged through PR #204 at `4123419250cf6076ac5d5a4463b356dc567f69c6`. The tested code-bearing beta baseline `a1d32bdeabfa339643601030d578aebf1f2aaa5c` passed the recorded 385/385 Node regression suite, Chromium responsive/mobile/browser/service-worker/axe workflows, CodeQL, same-repository source policy and Cloudflare Pages deployment. The project owner reports manual laptop, iPad and mobile functional checks passed on 13 December 2026. These checks do not establish independent clinical validation, penetration testing, WCAG conformance certification or regulatory approval.

Release-tag verification and deployment evidence, plus post-release maintenance CI/deployment evidence, are recorded separately in [validation](./validation.md). The published release record must remain distinct from the latest `main` maintenance baseline. Independent clinical and pharmacist review, formal risk acceptance, HSA classification determination and WCAG conformance certification remain not established.
