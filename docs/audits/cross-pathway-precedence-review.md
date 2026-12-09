# Cross-pathway combination and precedence audit

**v2.0.0 release reconciliation:** 9 December 2026. This audit's original static inspection date and findings remain historical; the release addendum below records implementation and verification evidence but does not convert the review into independent clinical validation.

**Audit ID:** CLN-PATHWAY-001  
**Date:** 8 December 2026  
**Scope:** Static review of condition combinations, precedence resolution, SG-FRS applicability, dialysis handling, pathway-specific target selection, and existing regression coverage. This is not independent clinical validation or live end-to-end testing.

## Reference standard

ACE ACG, *Lipid management: focus on cardiovascular risk*, Figure 1, places established ASCVD above FH, DM and CKD, followed by primary-prevention risk categories. The SG-FRS-2023 supplementary score sheets state that SG-FRS is not applicable in established CVD, FH, DM or CKD. The source references and detailed target mapping are recorded in [clinical rule traceability](../clinical-rule-traceability.md), particularly CLN-ASCVD-001 and CLN-LDL-001.

## Implementation inspected

- `src/lipid-pathway-resolver.js`: pathway resolution order is ASCVD → FH / possible-suspected FH → DM → CKD → severe LDL-C (>4.9 mmol/L) → incomplete or SG-FRS risk bands.
- `src/exclusion-status-resolver.js`: active exclusion flags are listed in ASCVD, FH / FH assessment pending, DM, CKD order; dialysis is treated as CKD; a clinician-recorded FH assessment outcome of “diagnosed” is recognised as confirmed FH.
- `src/sg-frs-applicability-resolver.js`: SG-FRS is paused for ASCVD, confirmed FH, pending possible-or-higher DLCN FH, DM, CKD or dialysis. A possible-or-higher DLCN category is not itself represented as a confirmed diagnosis; it pauses SG-FRS while clinical assessment is pending.
- `index.html`: `renderUnsafe()` computes the active exclusions, FH status and dialysis/CKD state before resolving the pathway. It then renders the selected condition-specific branch and records SG-FRS as not applicable in the copied summary when the applicability resolver says so.
- The DM branch treats CKD as an additional DM risk factor for its target/intensity decision. The FH branch also considers DM and CKD as additional cardiovascular risk factors.
- Dialysis-specific handling retains an ASCVD/FH/DM pathway where one takes precedence over CKD, while adding a specialist-review caution and suppressing routine dialysis-only CKD initiation advice. CKD-only dialysis receives individualised lipid-therapy wording and no routine initiation target.

## Verification inspected

- `tests/regression.test.mjs:1270–1312`: resolver boundary vectors cover ASCVD over FH/DM/CKD, possible/suspected FH over DM/CKD, FH over DM/CKD, DM over CKD, CKD over severe LDL-C, and severe LDL-C over primary-prevention scoring. The same test checks condition-branch ordering, selected ASCVD subtype targets, DM-with-CKD target/intensity handling, and dialysis wording.
- `tests/regression.test.mjs:4511–4529`: exclusion-status tests cover simultaneous ASCVD, pending FH, DM and dialysis-as-CKD flags, diagnosed FH, and dialysis-only CKD.
- `tests/regression.test.mjs:4529 onward`: selected checks cover pending possible-or-higher DLCN FH pausing SG-FRS and a clinician outcome of “not diagnosed” restoring primary-prevention eligibility.
- `tests/regression.test.mjs`: separate tests cover SG-FRS age/scoring boundaries, dialysis/CKD state transitions and copied-summary pathway flags.
- These are selected unit and source-structure assertions. They do not constitute an exhaustive set of all condition combinations executed through the live renderer, progressive-disclosure behavior and copied-summary output.

## Findings

1. **No additional confirmed pathway-precedence defect identified.** The resolver and renderer implement the ACE hierarchy in the same order. The selected target branch follows the resolved pathway rather than independently choosing among competing condition flags.
2. **SG-FRS exclusion handling is present for the specified high-risk conditions.** Established ASCVD, clinician-confirmed FH, DM and CKD/dialysis suppress the SG-FRS estimate. A possible/probable/definite DLCN result pauses SG-FRS while FH assessment remains pending; recording “not diagnosed” permits the general-population assessment to resume. This is consistent with keeping a screening score distinct from a clinical diagnosis.
3. **Combined DM/CKD handling is represented.** CKD upgrades the DM pathway's additional-risk state; when ASCVD or FH coexists, the higher-priority pathway is selected. CKD is not discarded from the active-exclusion list merely because another condition wins the displayed pathway.
4. **Severe LDL-C remains below established condition pathways.** LDL-C >4.9 mmol/L is considered after ASCVD/FH/DM/CKD. In the absence of those conditions, it triggers severe-hypercholesterolaemia evaluation; SG-FRS may still be used to guide the target where the score is applicable and complete. This is distinct from diagnosing FH from LDL-C alone.
5. **Residual integration-test gap.** Existing tests verify representative precedence vectors and selected output fragments, but not a complete combination matrix spanning all condition flags, pending/diagnosed/not-diagnosed FH states, dialysis, score completeness, age applicability, subtype selection, progressive disclosure and copied-summary concordance.

## Disposition

No confirmed new clinical-rule mismatch or software defect was established in this static review. No application code, test, clinical threshold, dose or treatment recommendation was changed.

Recommend a future integration matrix covering at least: each single condition; all relevant pairwise and multi-condition combinations; ASCVD with FH/DM/CKD; FH with DM/CKD; DM with CKD; dialysis with and without higher-priority conditions; possible-or-higher DLCN FH while pending and after both clinician outcomes; severe LDL-C with and without other exclusions; incomplete SG-FRS inputs; and confirmation that the visible pathway, SG-FRS status and copied summary agree after transitions.

This review does not establish independent clinical validation, exhaustive workflow verification, acceptable residual risk or clinical sign-off. Independent clinician review and broader real-world desktop/mobile testing remain outstanding.


## v2.0.0 release delta review

The published release includes ownership-aware DM modifier state transitions, clinician-confirmed FH disclosure separation and dialysis-dependent CKD synchronization. The relevant implementation modules are `src/dm-risk-factor-state.js`, `src/fh-assessment-state.js`, `src/fh-disclosure-state.js`, `src/dialysis-ckd-state.js`, `src/crcl-context-resolver.js` and `src/crcl-state-transitions.js`, with application orchestration in `index.html`. Regression and browser evidence for the release and later maintenance must be taken from the exact commits recorded in [validation](../validation.md). The static review and automated tests do not independently validate the clinical source interpretation or all live-renderer condition combinations.
