# Documentation governance and document control

**Document version:** 1.0  
**Document owner:** Project maintainer  
**Last reviewed:** 7 December 2026  

**Project:** SG-FRS-2023 Calculator & ACE Lipid Guide  
**Published application release:** v1.9.4  
**Documentation baseline:** post-release maintenance; not a new application release  
**Document status:** initial controlled-document framework

## 1. Purpose

This document defines how project documentation is structured, maintained, reviewed and linked to implementation evidence. It is intended to prevent contradictory clinical rules, stale source links, unsupported readiness claims and undocumented changes.

The documentation approach is informed by established medical-software lifecycle and risk-management practices, including IEC 62304 and ISO 14971. This is an engineering reference, not a claim of conformity, certification or regulatory classification.

## 2. Document hierarchy

| Layer | Primary audience | Controlled records |
|---|---|---|
| Project entry point | Users and contributors | `README.md`, public privacy notice, `SECURITY.md`, changelog |
| Engineering | Software maintainers and reviewers | Architecture, software requirements, verification plan, validation record, security/threat model, release process |
| Clinical and safety | Clinical reviewers, pharmacists and safety reviewers | Source register, clinical workflow, rule traceability, hazard/risk register, clinical review plan, accessibility evaluation |\n| Standards context | Engineering and governance reviewers | Standards reference register; applicability and conformity claims remain unassessed |

The [documentation index](README.md) is the navigation authority. `SOURCES.md` is the source-register authority. The implementation and tests remain the authority for what the current software actually does.

## 3. Document status vocabulary

Use one of these labels consistently:

- **Draft:** under active authoring; not approved for operational reliance.
- **Current:** checked against the named repository baseline.
- **Provisional:** useful working record with identified gaps or unverified assumptions.
- **Superseded:** retained only for historical traceability; do not use as current guidance.
- **Not established:** evidence or review has not been completed.

A document must not be labelled approved, validated, compliant or signed off without a named reviewer, date, scope and retained evidence.

## 4. Required document metadata

Each controlled engineering or clinical-governance document should identify, as applicable:

- document title and stable path;
- status and document version;
- owner / maintainer role;
- last reviewed date;
- repository commit or release to which it applies;
- scope and exclusions;
- references and linked evidence;
- unresolved issues and next review trigger.

Where a named independent reviewer has not been appointed, record the role as unassigned rather than inventing a person.

## 5. Change control

A change to a clinical rule must update, as applicable:

1. the source register with exact source title, version/date, section/table and access date;
2. the clinical rule traceability record;
3. the relevant implementation/design description;
4. focused unit or regression tests and expected boundary behaviour;
5. the hazard/risk record where the change affects a known hazard or control;
6. the changelog and release evidence when the change is published.

A behaviour-preserving refactor must be identified separately from a clinical-rule change. A code change is not clinically neutral merely because its stated intent is refactoring; reviewers must consider changed outputs, state transitions and boundary behaviour.

## 6. Evidence integrity

Evidence records must identify the exact commit tested. Distinguish:

- automated test execution from manual testing;
- maintainer review from independent review;
- an automated accessibility scan from a conformance audit;
- a successful static-site deployment from clinical acceptance;
- documented controls from verified effective controls.

Never backdate a review or infer a reviewer from a GitHub account. Preserve failed checks and their resolution history where relevant.

## 7. Review triggers

Review affected documentation when:

- an authoritative guideline or local product insert changes;
- a clinical rule, threshold, pathway precedence or warning changes;
- a module or application workflow is added, removed or materially refactored;
- a third-party service, data flow, hosting arrangement or analytics configuration changes;
- a security, accessibility or clinical hazard is reported;
- a new release is published.

## 8. Current governance limitations

This is an independently maintained personal development project used for informal testing with a small trusted clinician group. No independent clinician sign-off, pharmacist sign-off, formal safety-case approval, HSA classification determination, penetration-test certification or WCAG conformance certification is claimed. The documentation must preserve these limitations until appropriate evidence exists.
