# Changelog

User-visible changes to SG-FRS-2023. Clinical source mapping is maintained in [SOURCES.md](./SOURCES.md); test evidence is in [docs/validation.md](./docs/validation.md).


## Post-release engineering follow-up — 6 December 2026 (PRs #50–#59)

The official application release remains **v1.9.4**. The following work was merged after publication; it is post-release maintenance and verification, not a new clinical release or version bump.

- **PR #50 — Fenofibrate monitoring guidance:** added formulation-aware ACE Supplement 1 monitoring prompts; statin-combination myopathy/LFT advice is kept in the combination-specific branch.
- **PR #51 — Fenofibrate follow-up prompts:** added lipid-response reassessment, renal-function review, symptom-triggered muscle assessment and product-specific renal discontinuation context, including the CrCl-null branch.
- **PR #52 — TG assessment UI:** placed secondary-cause options in a collapsed disclosure and shortened visible labels without changing checkbox values or clinical logic.
- **PR #53 — Box A enhancer regression coverage:** added regression assertions that enhancers influence the borderline-risk discussion but do not alter numerical SG-FRS.
- **PR #54 — DLCN family-history wording:** clarified the DLCN first-degree family-history criterion; the separate ACE Box A premature-ASCVD wording remains broader.
- **PR #55 — Box A live interaction test:** Chromium verifies selecting and clearing an enhancer changes the 5% borderline pathway discussion while the calculated SG-FRS remains 5%.
- **PR #56 — DLCN/FH live interaction test:** added browser coverage for incomplete DLCN assessment and the correct minimum-known-score display.
- **PR #57 — Rosuvastatin live CrCl revalidation test:** browser coverage verifies provisional options with unknown CrCl, Asian high-dose caution, removal of >20 mg at CrCl 45 and contraindication at CrCl 15.
- **PR #58 — ASCVD subtype shortlist gating test:** browser coverage verifies the statin shortlist remains hidden until the ASCVD subtype is classified.
- **PR #59 — Negative FH assessment invalidation test:** browser coverage verifies that changing untreated LDL-C after a negative FH assessment resets the outcome to pending and restores the possible-FH pause/review alert.

PRs #53 and #55–#59 add test coverage; PRs #50–#52 and #54 make the described monitoring/UI/wording changes. PR #56–#59 extend the live Chromium workflow. These changes do not create a new application version. Review each PR diff for its exact scope; do not infer clinical behaviour changes from test-only PRs.

### Exact latest repository and CI state

- **Current main:** cbe1bcaa20c20c63cf5365f7725322330a0de9d1 (merge commit for PR #59).
- **PR #59:** [merged](https://github.com/stoneaaronstone/sg-frs-2023/pull/59); head a53f43b3f89767ecffdb53007593dac5005ca31e.
- **PR-head CI:** [workflow 47664097766](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47664097766) — Node regression suite passed (272/272); Chromium browser smoke passed; automated WCAG 2.2 scan passed.
- **Post-merge main CI:** [workflow 47664219412](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47664219412) — Node regression suite passed (272/272); Chromium browser smoke passed; automated WCAG 2.2 scan passed.
- **Post-merge Pages deployment:** [workflow 47664219451](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47664219451) — deploy job succeeded, including its regression-test step and Pages artifact deployment.
- **Live app:** https://stoneaaronstone.github.io/sg-frs-2023/
- **Official release/tag:** v1.9.4 remains unchanged. No release tag, version bump or release notes for a new version were created.

These are automated checks only. They do not establish independent clinical validation, pharmacist sign-off, WCAG 2.2 AA conformance, real-device acceptance, HSA classification or defect-free operation.

## v1.9.4 — 5 December 2026

**Officially published on 6 December 2026** as [Git tag `v1.9.4`](https://github.com/stoneaaronstone/sg-frs-2023/tree/v1.9.4) and [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.4); deployed to GitHub Pages. See [release notes](./docs/release-notes-v1.9.4.md) and [release audit](./PRE_RELEASE_AUDIT.md).

### Clinical safety and workflow
- Prevent treated-patient statin dose reduction from being presented as optimisation. For high-intensity atorvastatin / rosuvastatin switching, preserve the corresponding dose pair (atorvastatin 40 mg ↔ rosuvastatin 20 mg; atorvastatin 80 mg ↔ rosuvastatin 40 mg); same-statin choices cannot fall below the recorded dose.
- Show the rosuvastatin >20 mg / Asian-patient caution when a dose above 20 mg is selected. When CrCl is unassessed, keep dose options available at clinician discretion with a prominent renal-verification caveat; enforce known CrCl 30–59 mL/min maximum 20 mg/day and CrCl <30 mL/min contraindication.
- Route DLCN possible / probable / definite FH into ACE-guided FH treatment and Singapore FH target guidance while clinical assessment remains pending; do not auto-diagnose FH or calculate SG-FRS.
- Place the patient-specific recommended medication plan before clinical guidance and safety notes; for untreated FH, show a practical atorvastatin 40 mg once-daily starting option with ezetimibe 10 mg once daily when LDL-C remains above the individualised target.
- For treated patients above target, present optimisation of the current statin as the primary suggested step while also allowing an equivalent-intensity alternative statin as a valid clinician-selected option (or a higher-intensity option when the pathway requires); never offer a lower-intensity substitution as escalation. At the applicable statin ceiling, retain the equivalent-dose alternative selector while recommending ezetimibe if not already used as the preferred next oral step, followed by pathway-specific specialist review / PCSK9 or inclisiran consideration only where thresholds apply.
- Show and automatically expand the shared Cockcroft–Gault calculator when either the current regimen or proposed statin is rosuvastatin, pitavastatin, pravastatin or lovastatin and CrCl is missing; reopen on statin switches, preserve manual collapse for an unchanged selection, and suppress non-dialysis thresholds in dialysis.
- Apply exact decimal CrCl boundaries consistently to pitavastatin dose selection and current-regimen checks.
- Do not use missing or invalid CrCl as a treatment gate. Keep usual renal-sensitive statin dose options and optimisation recommendations available at clinician discretion with explicit caveats; enforce known agent-specific renal restrictions and keep dialysis-specific handling separate.
- Correct the v1.9.4 preview service-worker manifest URL and precache all preview icon assets, including the maskable icon, under a separate preview cache version.
- Keep the current-regimen CrCl context visible below the existing dose when the proposed statin also requires renal assessment, while sharing one patient CrCl input with the proposed pathway.
- Show pending possible-or-higher DLCN FH in the Step 0 exclusion status as an FH assessment pending, not as a clinician-confirmed diagnosis.
- Apply the shared field-title typography to the BP treatment-status label for consistency with the systolic BP field.
- Apply known rosuvastatin renal limits explicitly: CrCl 30–59 mL/min maximum 20 mg/day and CrCl <30 mL/min contraindication. When CrCl is unassessed, retain the usual dose options with an explicit caveat; consider 20-to-40 mg escalation where clinically appropriate, with Asian-patient caution and specialist-led individualisation for doses above 20 mg/day.
- Reconcile ACE's CrCl-based pitavastatin band with the current Singapore Livalo product information's separate GFR 30–59 / 15–29 and haemodialysis dose (1 mg/day initially; maximum 2 mg/day); do not infer GFR / eGFR from CrCl.
- Allow FH / DLCN assessment and documented historical LDL-C entry when a current LDL-C result is unavailable.
- Decouple clinician-confirmed FH management and LDL-target assessment from DLCN disclosure: checking FH in High Risk no longer automatically opens diagnostic scoring, while suspected FH triggers and explicit manual review remain available.
- Separate MOH GAC referral criteria from DLCN's untreated-LDL requirement, and clarify VUS / negative genetic-result interpretation.
- Clarify GAC referral documentation, historical-result handling, approved clinical pathway, proband once-per-lifetime and cascade once-per-variant subsidy caveats.
- Add fasting-status and Healthier SG specialist-referral prompts to the triglyceride workflow; preserve the distinct ACE ≥10 mmol/L assessment and MOH >10 mmol/L referral thresholds.
- Clarify CKD diagnosis as a clinical determination supported by persistent kidney abnormalities, not a single isolated result.
- Permit recording of current simvastatin 5 mg therapy.

### Usability and engineering
- Separate patient age and biological sex into a clearly labelled **Patient demographics** card before the existing high-risk conditions section; add a direct workflow navigation link. Clinical calculations and input IDs are unchanged.
- Keep the mobile header controls compact and balanced in one row.
- Retain full-width clinical input sections and responsive card layouts.
- Improve historical FH workflow access and focus handling.
- Invalidate stale negative FH assessments when relevant source inputs change.
- Keep patient calculations client-side; no patient data is added to analytics or QR requests.

### Verification
- Expanded regression coverage for CrCl boundary precision, dialysis-specific dosing, historical FH workflow, GAC interpretation, TG thresholds and clinical state transitions.
- See the release audit for the exact commit, workflow run, test count and remaining limitations.

## v1.9.3 — 3 December 2026

- Added clinician-recorded FH assessment outcomes and safer invalidation of stale negative assessments.
- Routed treated LDL-C >4.9 mmol/L into severe-hypercholesterolaemia review.
- Corrected pitavastatin CrCl boundary comparisons.
- Clarified ACE versus MOH triglyceride thresholds and TG source traceability.
- Improved focus management when conditional sections are hidden.
- See [v1.9.3 release notes](./docs/release-notes-v1.9.3.md).

## Earlier releases

Earlier v1.9.x and v1.8.x maintenance changes are preserved in the repository history and previous GitHub releases. This changelog intentionally keeps the current release history concise; it is not a substitute for the clinical source register or release audit.
