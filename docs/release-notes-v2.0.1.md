# v2.0.1 — Release candidate notes

**Status:** Candidate — not published.  
**Application version:** v2.0.1  
**Candidate branch:** `beta`  
**Candidate commit:** `0fb7f39166dc024954eedf12ae91512d452a843f`  
**Service-worker cache:** v123  
**Promotion PR:** [#204 — beta to main](https://github.com/stoneaaronstone/sg-frs-2023/pull/204)

## At a glance

v2.0.1 is a refinement release focused on the existing SG-FRS and ACE lipid workflows. It improves the way the app reveals relevant questions, interprets LDL-C treatment history, communicates selected medicine-safety cautions and behaves on mobile. It does not introduce a new risk score or intentionally change the SG-FRS scoring formula.

## What's new for clinicians

### A clearer assessment flow

- The DM-specific risk-factor assessment appears only when diabetes is selected. Its three states are **Not assessed**, **Present** and **Assessed — none identified**. Deselecting DM resets the dependent assessment.
- FH genetic testing is distinguished as not assessed, tested negative or pathogenic/likely pathogenic. An unassessed test is not represented as a negative result.
- DLCN interpretation follows the current LDL-C treatment state. A current untreated LDL-C is used when the result is untreated; historical untreated LDL-C is used when the current result is treated. Historical GAC eligibility remains separate.
- LDL-C and CrCl sections use more contextual guidance and clearer input feedback.

### More useful treatment-safety prompts

- Clarifies fenofibrate renal guidance at CrCl 30–59 mL/min, distinguishing ACE advice for a 100 mg standard capsule from product-specific restrictions for 145 mg products.
- Reviews selected pitavastatin renal-dose pathways and distinguishes Cockcroft–Gault CrCl from product-information GFR criteria.
- Routes severe triglyceride and dialysis scenarios to the appropriate assessment or specialist-review context rather than treating ordinary non-dialysis dosing bands as universally applicable.
- Adds selected ACE reminders for older-adult individualisation, hepatic contraindication context, baseline CK investigation and rosuvastatin 40 mg specialist supervision / renal monitoring.
- Adds an ezetimibe hepatic-safety reminder when ezetimibe is combined with a statin.

These prompts do not replace assessment of the patient's full clinical context, medication list or the current Singapore product information. They are not prescriptions or independent authorisation to use a medicine.

### A smoother mobile experience

- Aligns the Patient Demographics guidance control with the other cards.
- Tightens excess mobile spacing around LDL-C and CrCl inputs and treatment controls.
- Places DM-specific guidance beside the DM selection rather than at the end of the card.
- Shows age and LDL-C range errors while typing and clears them when corrected, while keeping shared validation state consistent.

### More dependable application updates

- Advances the service-worker cache namespace to v123.
- Strengthens the existing-client upgrade test using the same production `/sw.js` URL, checking controller takeover, retirement of earlier caches and automatic reload.
- Continues regression, Chromium, responsive-layout and automated accessibility checks.

## Feedback endpoint and security boundary

The no-login feedback endpoint validates JSON requests, limits request bodies to 32 KB, applies an origin allowlist and honeypot, and uses a server-side GitHub token to create a public issue. It does not receive calculator inputs or results automatically.

**Rate limiting is not yet implemented.** CORS and request-size validation do not prevent automated submissions. A deployment-level rate limit or equivalent abuse control remains outstanding and must be addressed before describing the endpoint as protected against repeated submissions.

## Verification status

The latest beta head `0fb7f39166dc024954eedf12ae91512d452a843f` passed its recorded regression workflows (runs [48978648090](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48978648090) and [48977767050](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48977767050)). PR #240's regression and Chromium smoke checks also passed (runs [48977604709](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48977604709) and [48977601015](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48977601015)).

Automated verification demonstrates only the behaviours covered by those tests. It does not establish clinical validity, independent clinician or pharmacist sign-off, security certification, penetration-test completion or WCAG conformance.

## Known limitations

- No independent clinician or pharmacist sign-off has been obtained.
- The feedback endpoint remains unauthenticated and has no rate limit.
- The interaction checker covers selected ACE Supplement 1 Table 3 pairs; it is not a comprehensive medication review.
- DM risk modifiers are assessed in aggregate rather than as separately captured clinical factors.
- Structured CK-symptom triage, hepatic assessment, pregnancy-status capture, frailty assessment and life-expectancy workflow are not implemented.
- Rosuvastatin dosing in dialysis and pitavastatin use with non-dialysis CrCl below 15 mL/min require product-specific clinical review; the interface cautions do not establish dose safety.
- This is a bounded primary-care reference and decision-support aid, not a comprehensive prescribing system.

## Publication gate

PR #204 remains open for review. Do not merge it, create the v2.0.1 tag, publish the release or deploy it as a new production release until the remaining clinical, security/privacy and release-governance limitations have been reviewed and explicitly accepted by the appropriate owner.
