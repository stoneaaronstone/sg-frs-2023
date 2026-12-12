# Documentation governance and document control

**Document ID:** GOV-DOC-001  
**Document version:** 1.2  
**Document owner:** Project maintainer  
**Last reviewed:** 12 December 2026  
**Published release:** v2.0.0 (9 December 2026; tag `v2.0.0`)  
**Release tag target:** `880354f99aa171fc5b37d13f3a0ba07173576306`  
**Current main head:** `f7c5dc56a1dc9c04149092faa42061af642135ba` (latest main commit)  
**Candidate release:** v2.0.1 is under promotion review in PR #204 (`beta` → `main`), with current beta head `bcd550c945b9936fb44249a9ea2c7091ecf3ea0c` recorded on 12 December 2026. PR #194 pre-release fixes and PRs #218, #220–#226 are integrated into beta. PR #225 introduced the v121→v122 cache migration and DLCN/age-validation corrections; PR #226 reconciled traceability metadata. The current beta head passed 364/364 Node tests and Chromium checks (run 48928815539) and the beta-source policy (run 48928815573). CodeQL passed on the preceding code-bearing beta head `fddaeb6bc75ae12c0e2c50515c7c3e2a3b3efc8c` (run 48926803048); PR #226 changed documentation only. v2.0.1 is not merged to main or published  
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

The current published application release is v2.0.0. The public GitHub Release is [SG-FRS-2023 v2.0.0](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v2.0.0), published on 9 December 2026 (Singapore time). The `v2.0.0` tag resolves to `880354f99aa171fc5b37d13f3a0ba07173576306`. PR #139's release-branch merge commit was `c1dea26d9e4e956a08fff7400bc7f8f96e176300`.

The current `main` baseline is `f7c5dc56a1dc9c04149092faa42061af642135ba`. The v2.0.1 candidate was on `beta` at `e7db1a116823ca6b49e6928b07e15d3cf9d6a734` when reviewed on 12 December 2026 and is under promotion review in PR #204. PR #194 contains the earlier implementation and pre-release fixes; PRs #218 and #220–#224 are integrated into beta. PR #225 contains the current audit follow-up and remains open. PR #207 reconciled promotion records and PR #208 moved the synthetic legacy service-worker fixture out of production assets. The candidate is not merged to `main`, tagged or published. The current published application release remains v2.0.0.

Release-tag verification and deployment evidence, plus post-release maintenance CI/deployment evidence, are recorded separately in [validation](./validation.md). The published release record must remain distinct from the latest `main` maintenance baseline. Independent clinical and pharmacist review, formal risk acceptance, HSA classification determination and WCAG conformance certification remain not established.
