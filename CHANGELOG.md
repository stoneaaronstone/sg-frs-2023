# Changelog

All notable application changes are documented here. Dates use Singapore time. The latest published release is **v1.9.3**. The `Unreleased` section records changes deployed from `main` after that tag; it is not a formal release. Historical development entries are retained below their original version headings.

## [Unreleased] — FH disclosure and serum-creatinine conversion precision

### Clinical input consistency
- Re-evaluate automatic FH disclosure when a new qualifying LDL-C input is entered, so a previous manual collapse does not suppress a newly triggered FH assessment.
- Preserve full numeric precision when converting serum creatinine between µmol/L and mg/dL; avoid rounding the stored input before Cockcroft–Gault recalculation.

## [Unreleased] — shared CrCl state and copy-time consistency

### Clinical input consistency
- Use the canonical shared CrCl value and renal band for triglyceride / fenofibrate decisions rather than reparsing the displayed input independently.
- Reveal the treatment-options safety panel when a recorded statin dose exceeds the applicable safety ceiling, alongside the explicit safety-review message.
- Commit a focused age, weight or serum-creatinine field edit before generating the copied clinical summary, so stale CrCl is invalidated before the summary is refreshed.
- Remove unused severe-LDL intermediate variables from the render pathway.

## [Unreleased] — CrCl edit and dialysis-state safeguards

### Clinical input consistency
- Defer Cockcroft–Gault weight and serum-creatinine invalidation until the field edit is committed, avoiding loss of an applied CrCl during intermediate keystrokes.
- Clear invalid manually entered CrCl text when patient demographics change, so an obsolete invalid value cannot remain displayed.
- Revert the CKD checkbox when dialysis is unchecked only if dialysis selection itself had automatically added CKD; preserve a pre-existing clinician-selected CKD state.
- Correct the Cockcroft–Gault validation prompt to reference biological sex in Step 1.

### Status handling
- Cancel superseded service-worker cache-status fallback timers when a newer status request arrives, a valid response is received, or the app goes offline.

## [Unreleased] — FH history and age-band synchronisation

### Clinical input consistency
- Recalculate the DLCN assessment and dependent clinical outputs immediately when the historical LDL-C is marked as untreated.
- Synchronise the SG-FRS age band from exact age during age entry; retain CrCl invalidation on committed age changes and re-synchronise the age band when an FH-pending assessment is resolved as not diagnosed.
- Distinguish a pending FH clinical assessment from confirmed condition-specific SG-FRS exclusions in the risk summary.
- Include the ASCVD subtype and FH clinical assessment outcome in the copied clinical summary.

### Workflow and interface consistency
- Return the shared CrCl card to its default triglyceride host when no contextual CrCl prompt is required.
- Use consistent initial labels for network and cache status chips to prevent first-render text jumps.

## [Unreleased] — engineering hardening after FH workflow deployment

### Input validation and interaction safety
- Reject malformed LDL-C values using strict numeric parsing rather than accepting numeric prefixes.
- Defer shared-age CrCl invalidation until the age field is committed, avoiding repeated clearing while the user is typing; the committed change still invalidates the previous CrCl.
- Preserve focus and input selection when the shared CrCl card moves between clinical pathway hosts.
- Use the same formatted CrCl value in the copied triglyceride summary as in the primary CrCl record.
- Remove the hidden, unused Apply CrCl control and its unreachable handler; calculator-derived CrCl continues to apply automatically when inputs are valid.
- Clarify the DLCN zero-point state as an assessment started with zero points, rather than an incomplete score with no explanation.
- Rename the internal FH trigger variable to explicitly include possible FH.

## [Unreleased] — deployed to main, 3 December 2026

### FH clinical assessment workflow
- Replace the binary FH confirmation control with explicit clinical assessment outcomes: pending, FH diagnosed clinically, or FH not diagnosed after clinical assessment.
- Pause general-population SG-FRS when the minimum known DLCN score reaches the possible-FH range (≥3) and the clinician has not yet resolved the assessment outcome.
- Keep the automated DLCN signal distinct from a clinical diagnosis; unassessed DLCN domains remain unknown and are not treated as negative.
- Route clinician-diagnosed FH to the FH management pathway without requiring genetic confirmation; a clinician-recorded negative assessment permits SG-FRS only when no other exclusion applies.
- Do not treat declining or deferring treatment as evidence that FH is absent. Specialist input is considered where clinically necessary; no automatic SOC referral threshold is inferred from DLCN alone.
- Re-open assessment when relevant DLCN inputs change after a previous negative clinical assessment.

### Privacy and documentation
- Document the active Cloudflare Web Analytics beacon and distinguish aggregate page/performance telemetry from calculator inputs processed locally.
- Align clinical workflow, source traceability, validation evidence, release status and privacy documentation with the deployed `main` commit.

### Verification and deployment
- Regression workflow [47127966044](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47127966044): **144/144 passed** on `ce28b97b6145446a3a9e47281a2e867b2cbe0329`.
- GitHub Pages deployment workflow [47127966368](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47127966368): **succeeded** on the same commit.
- This is a post-release `main` update, not a new GitHub Release or tag. `v1.9.3` remains the latest published release.

## [1.9.3] — 3 December 2026

### PWA compatibility and deployment
- Generate browser and PWA raster assets from the canonical project SVG artwork during the Pages build: ICO/PNG favicon, 180×180 Apple touch icon, 192×192 and 512×512 app icons, maskable 512×512 icon and 1200×630 social-preview image.
- Use raster assets for browser tab, Apple touch, PWA manifest and Open Graph preview compatibility; retain SVG as source artwork.
- Bump the production service-worker cache generation to v39 and version browser favicon, Apple touch, manifest, PWA icon and social-preview URLs with asset revision 1.9.11.
- Add regression assertions for declared raster assets, deployment rasterisation steps and cache generation.
- No clinical calculations, score tables, thresholds, pathway logic or treatment recommendations changed in this final icon/deployment maintenance patch.

### Clinical-safety and workflow corrections in the v1.9 development series
- Keep CrCl optional for statin selection; display renal status as unassessed when no value is supplied.
- Apply rosuvastatin contraindication at CrCl <30 mL/min and remove doses above 20 mg/day at CrCl 30–59 mL/min.
- Apply pitavastatin 1 mg initial / 2 mg maximum at CrCl 15–60 mL/min; preserve the lovastatin caution without converting it into a hard cap.
- Add the conditional ACE simvastatin–ezetimibe caution for eGFR <60 mL/min/1.73m²; do not infer eGFR from Cockcroft–Gault CrCl.
- Treat dialysis-dependent status as CKD for pathway routing and clarify that SG-FRS predicts myocardial infarction/coronary death rather than ischaemic stroke.
- Reorganise FH/DLCN, treated/untreated LDL-C, treatment optimisation and triglyceride/fenofibrate workflows as described in the [published release notes](./docs/release-notes-v1.9.3.md).

### Verification and publication
- Regression workflow [47100988669](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47100988669) passed on release commit `366af659951cccec2370cf2ebb21f08adb92686a`.
- GitHub Pages deployment workflow [47100988583](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47100988583) succeeded on the same commit.
- Published as stable GitHub Release/tag [v1.9.3](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.3), targeting `366af659951cccec2370cf2ebb21f08adb92686a`.
- Verification limitations, including the absence of independent clinician sign-off, remain explicit in the release notes and audit record.

## [1.9.2] — development history (3 December 2026)

### Clinical workflow polish
- Keep all SG-FRS component-point badges neutral (`—`) until the complete required risk-input set is valid; prevent default or partial points from appearing beside unselected inputs.
- Bump the service-worker cache to v32 so returning PWA users fetch the updated v1.9.2 app shell.
- Move the previous / historical LDL-C input directly below the treated / untreated selector so clinicians can enter a documented baseline without scrolling back to the LDL-C field.
- Hide the statin renal guidance box when the selected/current regimen has no renal guidance content, preventing an empty bordered strip when only a non-renal interaction warning applies.
- Preserve the simvastatin–amlodipine interaction ceiling (20 mg/day) and its dose-exceeded warning; this patch does not make the existing 40 mg regimen acceptable or change clinical thresholds.
- Bump the application version to v1.9.2 and service-worker cache to v31.

# Changelog

All notable application changes are documented here. Dates use the release date in Singapore time.

## [1.9.1] — 3 December 2026

### Interface polish
- Replace the pre-render default LDL-C recommendation with an explicit incomplete/pending state; the <3.4 mmol/L lifestyle-first target is only populated after a valid pathway is resolved.
- Correct Cockcroft–Gault age and sex helper text to refer to Step 1.
- Prioritise the shared Cockcroft–Gault calculator in Step 6 whenever a selected/current statin has renal-dose considerations; otherwise it appears in Step 7 when fibrate initiation requires it. No duplicate calculator or CrCl hard gate is introduced.
- Bump the application version to v1.9.1 and service-worker cache to v30.

### Clinical scope
- No SG-FRS calculations, clinical thresholds, DLCN scoring rules or ACE treatment recommendations changed.

## [1.9.0] — 3 December 2026

### Interface and release preparation
- Add a system-aware appearance setting: System is the default, with manual Light and Dark overrides; manual choice is stored locally and System follows live device appearance changes.
- Add a compact icon-only theme control on narrow mobile screens and update the browser theme colour with the selected appearance.
- Reconcile the README, source register, privacy notice and pre-release audit with the current v1.9-dev implementation and verification status.

### Clinical workflow (development branch only)
- Reorder the workflow so established ASCVD and FH / severe untreated LDL-C screening appear before SG-FRS; confirmed FH bypasses SG-FRS. Keep the current LDL-C and treated / untreated selection after the target recommendation.
- Add an explicit treated / untreated LDL-C status selection after entering the current LDL-C.
- Move the FH/DLCN screen to immediately after established high-risk condition screening and before SG-FRS. Keep current measured LDL-C and treated / untreated selection after the LDL-C target recommendation; use documented untreated LDL-C for DLCN scoring.
- Route a minimum known DLCN score ≥3 (possible / probable / definite FH) to the FH management-consideration pathway and prompt clinician review. Clearly distinguish this automated pathway flag from a confirmed FH diagnosis; unassessed DLCN domains are not treated as negative.
- Prevent an on-treatment LDL-C result from being copied into the untreated DLCN LDL-C field; when the user explicitly confirms an untreated result, scroll back to the pre-SG-FRS FH assessment.
- For treated patients above target, collect current statin, dose, ezetimibe use and whether the current regimen has had an adequate trial. Reset the trial confirmation whenever the regimen changes.
- Add stepwise suggestions for statin optimisation, ezetimibe add-on and specialist review for selected patients who remain above target despite maximally tolerated oral therapy.
- Require high-intensity statin optimisation before PCSK9 / inclisiran consideration in pathways where high-intensity treatment is recommended, unless high-intensity statin intolerance / contraindication is documented; apply renal-dose and local app dose-ceiling checks before suggesting escalation.
- Apply ACE-specific PCSK9 / inclisiran consideration thresholds only to ASCVD (LDL-C ≥1.8 mmol/L) and FH without ASCVD (LDL-C ≥2.6 mmol/L); do not extrapolate these thresholds to other risk groups.
- Add a separate triglyceride module: lifestyle / secondary-cause review above 1.7 mmol/L, fibrate consideration above 4.5 mmol/L for pancreatitis-risk reduction, specialist assessment at ≥10 mmol/L, and formulation-specific fenofibrate renal prompts.
- Require an explicit radio choice between prior ACS and other established ASCVD before assigning an ASCVD LDL-C target; neither subtype is preselected, and the target / statin shortlist remains pending until classified.
- Hide the primary-prevention LDL-C recommendation until the required SG-FRS inputs are complete; condition-specific pathways remain available, while an incomplete ASCVD subtype displays a pending state rather than defaulting to the other-ASCVD target.
- Move biological sex into Step 0 so it remains available when SG-FRS is not applicable. Auto-sync exact age and sex into Cockcroft–Gault, remove the silent male default, require sex selection, and invalidate a previously applied calculated CrCl when its demographic inputs change.
- Rename the CrCl action to “Calculate & apply”; add an optional height/BMI prompt that flags BMI ≥30 without silently substituting actual, ideal or adjusted body weight.
- Show the focused statin interaction review alongside dose selection as an advisory, not a medication-reconciliation attestation or prescribing gate. Check current and proposed statins together; apply hard stops to ACE avoid / stop combinations and prominent warnings or dose caps for other interaction entries.
- Retain a manual verified-CrCl override while making the Cockcroft–Gault button a single “Calculate & apply” action.
- Add a high-priority pancreatitis-risk visual alert for TG >4.5 mmol/L. Keep the Box A “persistent TG” enhancer manual because one isolated TG result does not establish persistence.
- Add an explicit warning that SG-FRS tables in this app cover only Chinese, Malay and Indian groups; do not silently map other or mixed ethnicity to a proxy table.
- Hide stale clinical recommendation panels if the main render throws a calculation error; bump the development service-worker cache to v28 so the updated preview shell and icon assets are refreshed.
- Add full-bleed SVG and maskable PWA icons plus standard 192×192 and 512×512 PNG manifest icons; precache all declared icons for offline use.
- Keep LDL-C target attainment distinct from pharmacotherapy indication. In low-risk patients, an LDL-C of 3.4–4.1 mmol/L is not an automatic statin indication; persistent LDL-C >4.1 mmol/L despite intensive lifestyle changes prompts a risk-benefit discussion.
- Prevent moderate-intensity ACE pathways (e.g. non-dialysis CKD, uncomplicated DM and intermediate risk) from automatically escalating atorvastatin or rosuvastatin into high-intensity doses; retain high-intensity optimisation for pathways that call for it.
- Apply the pitavastatin renal dose band at the exact ACE CrCl range of 15–60 mL/min (including 15–29); only CrCl <15 mL/min is outside that dose band.
- Keep fenofibrate CrCl assessment optional and non-blocking in the tool, while explicitly warning that renal function remains unassessed when blank and applying formulation-specific ACE guidance when supplied.
- Validate current and historical LDL-C against the accepted input range before evaluating the >4.9 mmol/L FH-assessment trigger or ≥5.5 mmol/L MOH GAC threshold.

### Safety, consistency and maintainability fixes
- Invalidate both manually entered and Cockcroft–Gault-derived CrCl when age, sex, weight or serum creatinine changes; display a stale-value warning until a verified value is re-entered or recalculated.
- Distinguish ezetimibe monotherapy from no lipid-lowering therapy. Keep monotherapy as an ACE-supported option only after systematic assessment of complete statin intolerance; prompt review of alternative / non-daily statin strategies and specialist input where indicated.
- Reconcile rosuvastatin with ACE Table 1: retain 20–40 mg as the ACE high-intensity range, keep the 40 mg option visible for clinician review rather than using CrCl as a UI gate, and do not automatically titrate above 20 mg/day. CrCl remains optional in the tool; when entered, show the ≤20 mg/day cap at CrCl 30–59 and the contraindication below 30. When CrCl <30 is known for a current rosuvastatin regimen, stop routine titration and prompt urgent prescriber / specialist review.
- Use one shared FH expansion-state resolver for render and progressive disclosure; preserve clinician manual open / close choices.
- Renumber workflow navigation and body banners as one conditional but linear sequence; hide navigation links when their destination section is inapplicable.
- Remove the unused ASCVD placeholder node and desktop grid gap; extract SG-FRS score calculation into a pure helper separate from DOM rendering.

### Clinical scope and limitations
- The 4-week stable-regimen definition is an operational app convention only. ACE emphasises adherence, tolerability, medication administration and response assessment but does not specify a universal minimum duration.
- A probable / definite DLCN score is a prompt for clinical confirmation, not an automatic FH diagnosis.
- Treatment suggestions are decision-support prompts, not prescribing instructions. Consider patient preference, contraindications, intolerance, renal/hepatic function, interactions and local product information.
- The updated ACE ACG webpage was last updated 4 August 2026. TG recommendations are based on its Recommendation 8; fenofibrate renal prompts use ACE Supplement 1 and require formulation-specific product information.
- Automated tests provide reproducible software and scenario checks; final browser/device acceptance and source/provenance checks remain separate release-preparation tasks.
- This development branch is not a released clinical build.

## [1.8.0] - 2026-12-02

### Clinical workflow
- Replace the clinician treatment-decision form with a recommendation-driven treatment-options panel; clinicians are not asked to record a treat/defer decision.
- Automatically show a high-intensity or moderate-intensity statin shortlist based on the generated ACE pathway recommendation; risk-benefit discussion pathways are explicitly labelled as discussion support, not an automatic treatment instruction.
- Keep the statin selector, dose selector and interaction checker structured; no free-text clinical rationale, monitoring notes or patient identifiers are collected.
- Show the Cockcroft–Gault CrCl calculator for rosuvastatin, pitavastatin, pravastatin and lovastatin when selected; require valid CrCl before rosuvastatin and pitavastatin dose selection, block rosuvastatin below 30 mL/min, and apply pitavastatin 1 mg initial / 2 mg maximum for CrCl 15–60 mL/min (including 60).
- Display pravastatin 10 mg as the renal-impairment starting-dose option without inventing a numeric CrCl threshold; display the ACE lovastatin caution for doses >20 mg/day when CrCl is <30 mL/min.
- Reveal the focused interaction reference only after a statin and dose are selected, with the statin linked automatically to the treatment selection. It covers selected ACE Supplement 1 Table 3 entries and is not a comprehensive interaction checker.
- Keep the ACS subtype reminder directly below Established ASCVD; selecting prior ACS activates the ACS-specific pathway, while other ASCVD remains on the separate target pathway.
- Bump the application version to v1.8.0 and the service-worker cache to v25.

### Clinical scope and limitations
- No SG-FRS numerical tables, risk thresholds, LDL-C targets or ACE treatment recommendations were changed in this release.
- Statin renal prompts implement the selected ACE Supplement 1 Table 2 guidance; verify current Singapore product information and individual clinical factors before prescribing.
- Automated regression tests and source-to-code checks verify the represented rules and software behaviour; they do not establish comprehensive interaction safety or guarantee suitability for every patient.

## [1.7.27] - 2026-11-29

### Changed
- Hide the FH-specific additional cardiovascular risk assessment unless the FH pathway is active (clinician-selected FH or DLCN probable/definite FH); keep it hidden when established ASCVD takes precedence.
- Keep the FH risk-assessment controls mounted while hidden so entered values are preserved if the pathway is toggled.
- Bump the application version to v1.7.27 and service-worker cache to v22.

### Maintenance
- Add exact regression assertions for SG-FRS-2023 point allocations and ethnicity-specific risk tables against ACE score sheets A1–A4.
- Finalise the README clinical disclaimer and update the clinical source register for v1.7.27.
- Add a structured GitHub clinical-feedback template with explicit synthetic-data and no-patient-information safeguards.
- Retain the no-analytics/no-advertising approach; no third-party tracking SDK was added.

### Clinical scope
- No SG-FRS numerical tables, DLCN scoring thresholds, clinical targets or ACE treatment recommendations were changed.
- The additional risk assessment remains available whenever the FH LDL-C target pathway is active.

## [1.7.26] - 2026-11-29

### Added
- Automatically synchronise the SG-FRS age-band selector from the shared exact patient-age field whenever the SG-FRS primary-prevention pathway applies.
- Add dependency-free Node.js regression tests and a GitHub Actions workflow for core calculation and release invariants.
- Add repository security-reporting guidance, a custom 404 page, \`robots.txt\` and \`sitemap.xml\`.

### Changed
- Exact ages 20–34 map to the first SG-FRS age band; ages 35–79 map to their corresponding five-year band.
- Ages outside the SG-FRS 20–79 range do not receive an age band.
- Preserve a manually selected age band if the exact-age field is blank.
- Do not auto-select SG-FRS age bands while a condition-specific pathway makes SG-FRS inapplicable.
- Allow any display orientation for installed PWA use.
- Bump the application version to v1.7.26 and service-worker cache to v21.

### Clinical scope
- No SG-FRS numerical tables, clinical thresholds, DLCN scoring rules or ACE treatment recommendations were changed in this release.
- Automated tests are software regression checks, not independent clinical validation.

## [1.7.25] - 2026-11-29

- FH-specific risk assessment remains available independently of the SG-FRS Part A inputs.
- Correct FH risk-factor assessment and LDL-only DLCN interpretation.
- Update pravastatin dose wording to require verification against current Singapore product information.
