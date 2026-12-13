# Preliminary clinical hazard analysis

**Last reviewed:** 13 December 2026  

**Current published application release:** v2.0.1 (published 13 December 2026; tag target `59be9e4150fdbe494b35f1c83dec75f19ccb068a`). The original application-code merge was PR #204; the release snapshot also includes PR #272's first-controller reload fix, promoted by PR #273. See [validation](./validation.md) for exact evidence and limitations.

**Governance status:** maintainer-authored preliminary hazard analysis; no independent clinical safety sign-off or formal risk acceptance is claimed.

**Purpose:** identify foreseeable hazards in a limited clinical decision-support application.  
**Status:** qualitative working analysis; not a formal safety case or completed risk-management file.

## Scope and assumptions

The application provides selected SG-FRS-2023 and lipid-management calculations/prompts. A clinician remains responsible for verifying inputs, interpreting results and consulting current Singapore guidance and product information. The app is not a prescribing system or patient record.

## Hazard register

| Hazard | Potential consequence | Existing controls | Residual work |
|---|---|---|---|
| Incorrect or incomplete input | Misclassification or inappropriate prompt | Range checks, missing-state handling, input validation | Independent synthetic-case review and usability testing |
| SG-FRS endpoint misunderstood | CHD estimate mistaken for total ASCVD/stroke risk | Explicit endpoint limitation in app/docs | Confirm comprehension during clinician review |
| FH status or DLCN score misinterpreted | Missed FH assessment or inappropriate reassurance | Separate clinician-recorded FH outcome, untreated LDL handling, pending-state controls and explicit genetic result states (not assessed / tested negative / pathogenic variant) | Independent FH pathway review; verify user understanding of untested versus negative result |
| Renal function misapplied | Inappropriate statin/fenofibrate option | Cockcroft–Gault distinction, CrCl-specific boundaries, dialysis-specific routing | Pharmacist/renal review of exact product information |
| Statin intensity or dose option incorrect | Under- or over-treatment | Intensity/dose helper tests, ACE source review, simvastatin 80 mg restriction, agent-specific renal prompts and ACE specialist / renal-monitoring warning for rosuvastatin 40 mg/day (PR #194) | Clarify pravastatin range and product-specific simvastatin 80 mg duration; independent pharmacist review |
| DM modifier or CKD status misclassified | Inappropriate risk pathway, LDL-C target or statin-intensity prompt | Three-state DM modifier assessment (not assessed / present / assessed-none), explicit modifier list, CKD eGFR/ACR and persistence wording, clinician-entered CKD state, dialysis-specific routing | Add structured capture of each DM modifier and CKD thresholds/persistence, combined-condition boundary tests, and independent clinical review; current DM control still relies on an aggregate clinician assessment |
| Incomplete baseline statin safety review or missed contraindication | Statin may be considered without identifying relevant hepatic disease, muscle symptoms, myopathy predisposition or interacting medicines | General safety reminder, explicit decompensated-cirrhosis / acute-liver-failure contraindication and CK >5× ULN investigation reminders (PR #194), selected interaction checker and agent-specific renal prompts | Structured pre-treatment review, Figure 6 symptom triage, source reconciliation and independent clinician/pharmacist review |
| Statin-associated muscle symptoms or CK elevation not triaged | Inappropriate continuation, withdrawal, rechallenge or delayed rhabdomyolysis assessment | General safety reminder, high-intensity intolerance attestation, selected interaction warnings and two-statin intolerance definition reminder | Clinician-adjudicated Figure 6 pathway, reconcile ACE and Healthier SG CK guidance, then add symptom/CK boundary and follow-up tests |
| Secondary dyslipidaemia not adequately assessed or documented | Reversible cause may be missed, FH work-up misinterpreted, or routine TG treatment considered before cause review | LDL-C >4.9 secondary-cause checklist; ACE-aligned TG factor checklist and secondary-review gate for routine fibrate consideration | Test LDL checklist/summary/reset; review whether a broader all-dyslipidaemia checklist is warranted with local clinicians; do not add unreviewed hard gates |
| Reproductive status not identified before lipid-lowering therapy | Statin or other lipid-lowering drug may be considered without accounting for pregnancy, planned conception or breastfeeding; severe-TG pregnancy management may be unclear | General statin pregnancy/preconception/breastfeeding reminder; high-risk specialist caveat; Trolate-specific pregnancy/lactation contraindication | Consider structured status attestation and drug-class/product-specific warnings after Singapore lipid/obstetric/pharmacy review; add pregnancy/lactation scenario tests |
| Non-statin escalation or access criteria misunderstood | Injectable therapy considered too early, MAF eligibility incorrectly assumed, or rare HoFH pathway not recognised | Statin/ezetimibe sequence, specialist-only PCSK9/inclisiran prompt, explicit non-automatic wording | Clarify ACE vs MAF criteria, inclisiran outcome-evidence distinction and HoFH exception after lipid-specialist/pharmacist review |
| Severe TG pathway incomplete | Pancreatitis risk or inappropriate fibrate prompt | Separate TG workflow; severe-TG and dialysis-specific wording | Specialist review of escalation and local practice |
| Stale or incomplete offline app shell | Missing clinical code or stylesheet after update | Required core assets must precache before service-worker activation | Continue offline/update acceptance testing |
| Accessibility barrier | User misses warning or cannot complete workflow | Labels, validation associations, live regions and automated scans | Manual keyboard, screen-reader and reflow testing |
| Incomplete copied clinical summary | FH target modifiers or selected interaction review may be omitted from handover text | Summary now includes FH additional-risk determinants, selected statins / concomitant medicines and ACE Table 3 review output (PR #194) | End-to-end pathway/state matrix and clinician review of summary completeness |
| Abuse of public feedback endpoint | Automated submissions may create issue spam or consume function / GitHub API resources | Origin allowlist, honeypot, field validation, 32 KB streaming request cap and server-side GitHub token | Configure Cloudflare rate limiting; review abuse monitoring and secret rotation process |
| Hidden historical untreated LDL-C overrides the visible current untreated result after treatment status changes | DLCN scoring may use a stale/non-visible value and alter FH assessment | PR #225 restricts historical DLCN input to a valid current result marked treated; current untreated result is used when status is untreated; GAC historical eligibility remains separate | Automated PR #225 regression/browser checks passed and correction is integrated in beta; manual transition verification and clinical-owner confirmation remain required |
| Incomplete CrCl inputs clear the shared demographics age field's invalid state | A screen-reader user may miss that the age value remains invalid | PR #225 preserves the shared age validator's `aria-invalid` state when CrCl inputs are incomplete | Automated PR #225 regression/browser checks passed and correction is integrated in beta; manual keyboard and screen-reader verification remains required |

## Recent corrective controls

- **Pitavastatin intensity:** pitavastatin 1–4 mg is classified as moderate intensity in line with ACE ACG Table 1.
- **Severe TG with dialysis:** the severe-TG branch now includes dialysis-specific safety wording. NDF product information lists severe chronic kidney disease as a contraindication for the cited fenofibrate products; do not claim that the cited inserts uniformly name dialysis itself as a contraindication. Dialysis-dependent patients require individual renal/lipid specialist assessment.
- **High-intensity statin intolerance:** moderate-intensity alternatives and appropriate dose-step-down options remain available when the resolved pathway is moderate.
- **PWA installation:** required CSS and local JavaScript app-shell assets must cache successfully before installation can complete and the new worker can activate.
- **DLCN genetic provenance:** the FH genetic field distinguishes an unassessed result from a documented negative panel and a pathogenic / likely pathogenic result; unassessed and negative both contribute zero points but are not described as equivalent.
- **Rosuvastatin 40 mg:** ACE Supplement 1 specialist-supervision and regular renal-function-monitoring wording is displayed for current and proposed 40 mg/day regimens.
- **Copied summary traceability:** FH target modifiers and the selected ACE Table 3 interaction review are included in the copied clinical summary.
- **Baseline statin safety reminder:** explicit hepatic contraindication and baseline CK >5× ULN investigation reminders are displayed; this is not a structured safety checklist.
- **Feedback endpoint:** JSON content type and a streaming 32 KB request cap are enforced; rate limiting remains an operational control.

These controls address identified software and content failure modes; they do not demonstrate that all clinical hazards have been identified or that residual risk is acceptable.

## Governance and limitations

No formal severity/probability scoring, independent risk acceptability decision, clinical safety officer sign-off or comprehensive hazard-management process is claimed. Independent clinician and pharmacist review remains outstanding. Use [clinical review plan](./clinical-review-and-usability-plan.md) and [validation](./validation.md) to track the required work.


## Audit remediation — dialysis-dependent severe hypertriglyceridaemia

**Finding:** CLN-TG-001 (moderate). The TG decision router previously exposed the routine fenofibrate initiation choice whenever TG was high and secondary causes had been reviewed, including dialysis-dependent patients. The application’s dialysis pathway instead requires individual renal/lipid specialist assessment and must not offer the routine initiation control.

**Control implemented:** `src/triglyceride-decision-router.js` now suppresses `showFibrateChoice` and sets `clearFibrateSelection` for dialysis-dependent patients. `updateTriglycerideDecision()` uses `clearFibrateSelection` to uncheck and hide the control. The service-worker cache version was incremented to v74.

**Verification:** `tests/regression.test.mjs` covers dialysis with secondary-cause review both incomplete and complete, asserting the dialysis stage, hidden choice and cleared selection. This is a targeted regression control, not independent clinical validation of fenofibrate use in dialysis.


## Audit finding — CLN-STATIN-004 baseline statin safety assessment

**Finding:** The application displays a general reminder to review baseline liver transaminases, renal function, pregnancy/preconception/breastfeeding, myopathy risks and interactions. It also provides selected interaction checks and agent-specific renal prompts. However, it does not capture a structured baseline review of pre-existing muscle symptoms, unexplained raised transaminases or myopathy predisposition factors, and no explicit prompt was found for the ACE contraindications of decompensated cirrhosis and acute liver failure.

**Potential hazard:** A clinician may overlook an important pre-treatment risk or contraindication while using the tool's treatment options. The general reminder and disclaimer mitigate but do not eliminate this risk.

**Control status:** Open. No software treatment gate or new clinical threshold has been introduced. A clinician-reviewed checklist and explicit hepatic contraindication wording should be considered after independent clinician/pharmacist adjudication. The Healthier SG protocol's baseline CK recommendation should be reconciled with ACE Recommendation 9 before encoding a CK requirement.

**Verification gap:** Existing automated tests cover selected statin interactions and renal guidance, but no dedicated baseline-safety checklist, hepatic contraindication or state-transition test set was identified.

This is a preliminary qualitative hazard record, not a formal risk score or a determination that the residual risk is acceptable.


## Audit finding — CLN-THERAPY-001 non-statin escalation and local access

**Finding:** The standard app pathway broadly follows ACE Recommendation 4: optimise maximally tolerated statin, add ezetimibe as needed, then consider PCSK9 monoclonal antibody or inclisiran specialist review at the ASCVD (≥1.8 mmol/L) or FH (≥2.6 mmol/L) thresholds. The app does not automatically prescribe or select an injectable agent. The focused review identified limitations in how the app distinguishes the ACE clinical pathway from MOH subsidy criteria and individual product/evidence differences.

**Potential hazard:** A clinician or patient could mistake the app's ≥4-week operational adequate-trial state or general specialist-escalation prompt as proof of MOH MAF eligibility. The generic FH branch also does not distinguish HoFH, for which MOH's evolocumab funding criteria have a separate LDL-C threshold and genetic-confirmation requirement. Grouping inclisiran with PCSK9 monoclonal antibodies may obscure ACE's note that inclisiran's cardiovascular-outcome trial was ongoing in the ACG.

**Control status:** Open for independent lipid-specialist/pharmacist review. No code or threshold change made. The app's ≥4-week stable-regimen convention is explicitly described as an app convention, not an ACE-mandated interval; it must not be interpreted as the MOH MAF minimum of 12 weeks. MOH MAF funding is specific to evolocumab and has additional subgroup/confirmation criteria; alirocumab and inclisiran are not covered by that MAF guidance. Product registration, local formulary availability, subsidy and clinical suitability must remain distinct.

**Verification gap:** Existing regression tests cover statin optimisation before injectable escalation, ASCVD/FH routing and selected thresholds. They do not verify MAF eligibility, product-specific registration, HoFH handling or communication of the inclisiran outcome-evidence distinction.

This is a preliminary qualitative hazard record, not a determination of subsidy eligibility, product-label compliance or acceptable residual risk.


## Audit finding — CLN-STATIN-005 high-dose and agent-specific statin exceptions

**Finding:** The app correctly classifies the reviewed ACE statin-intensity bands, treats lovastatin 80 mg as moderate-intensity, restricts simvastatin 80 mg to an existing long-term regimen rather than routine initiation/titration, and applies selected agent-specific renal cautions. The prior gap in ACE Supplement 1's rosuvastatin 40 mg specialist-supervision / renal-monitoring reminder has been corrected in PR #194: the warning is shown for proposed and current 40 mg/day regimens, regardless of ethnicity. The dialysis branch also now retains this 40 mg caution while explicitly stating that non-dialysis CrCl bands do not apply.

**Additional source clarification:** The ACE main Table 1 lists pravastatin 40–80 mg as moderate-intensity, while ACE Supplement 1 Table 2 lists 10–40 mg. The app conservatively limits routine proposed pravastatin to 40 mg and labels a recorded 80 mg as outside the routine dose ceiling. For simvastatin 80 mg, ACE says long-term use without myopathy; one current Singapore product insert (Kardak) gives chronic use, e.g. 12 months or more. The app asks the clinician to verify duration but does not record a specific duration. Product-specific confirmation is required before turning the example into a universal rule.

**Residual potential hazard:** Conflicting pravastatin dose ranges or a vague “long-term” simvastatin exception could lead to inconsistent interpretation if not checked against the selected product insert. The 40 mg rosuvastatin warning is a reminder, not a dose authorisation or a substitute for renal / adverse-effect assessment.

**Control status:** The rosuvastatin 40 mg visibility gap is corrected in PR #194. Independent lipid-specialist/pharmacist review remains outstanding. The app's conservative pravastatin ceiling and product-specific simvastatin 80 mg duration limitation remain documented; no broader dose ceiling or intensity classification has been changed.

**Verification gap:** PR #194 adds regression coverage for proposed and current rosuvastatin 40 mg regimens, Asian and non-Asian patients, unassessed CrCl, CrCl ≥60 mL/min, and dialysis. The full PR-head CI passed (360/360 Node.js regression tests and Chromium / responsive / WCAG checks) on e74b1c3a9fdc8a70e1db6e80c94f55f2a5d4a0c2. The tests do not capture a product-specific simvastatin 80 mg duration or resolve the pravastatin source discrepancy.

This is a preliminary qualitative hazard record, not a formal risk score or a determination that residual risk is acceptable.

## Audit finding — CLN-DM-001 diabetes-specific modifiers and CKD definition

**Finding:** The app enumerates all four ACE DM-specific risk modifiers (CKD, multiple microvascular complications, DM duration ≥10 years, and persistently above-target glycaemia despite optimal treatment). CKD is represented using eGFR <60 mL/min/1.73m² and/or ACR ≥3 mg/mmol sustained for at least 3 months, with other persistent kidney-damage markers acknowledged. DM without additional modifiers routes to the <2.6 mmol/L target and at least moderate-intensity statin pathway; DM with modifiers routes to the <1.8 mmol/L target and maximally tolerated therapy consideration. CKD-only non-dialysis routing uses <2.6 mmol/L and moderate-intensity therapy. Dialysis-dependent CKD has separate individualised treatment wording and no routine CKD-only initiation target.

**Potential hazard / limitation:** The DM-specific modifier control is one aggregate checkbox. It does not record which modifier is present or independently verify duration, microvascular complications or glycaemic history. CKD diagnosis is clinician-entered rather than derived from laboratory values, and kidney-transplant history has no dedicated selector in this screen. A clinician could therefore select or omit a modifier incorrectly. Existing tests do not provide a complete behavioral matrix for each modifier, CKD diagnostic boundary and persistence, combined DM/CKD states, and dialysis target/intensity outputs.

**Control status:** No confirmed mismatch in the reviewed ACE thresholds, pathway hierarchy, target/intensity text or dialysis distinction was identified. No code or clinical threshold changed. A more granular modifier checklist or transplant-specific control should be considered only after independent diabetes/renal/lipid clinician review.

**Verification gap:** Existing regression tests assert pathway precedence and source structure for DM/CKD targets, test dialysis-as-CKD routing and verify stale therapy cleanup on dialysis transitions. They do not fully execute the modifier and CKD boundary matrix. Add behavioral vectors for DM modifiers absent/present, CKD as a DM modifier, eGFR just below/at 60, ACR just below/at 3 mg/mmol, ≥3-month persistence, DM+CKD, higher-priority ASCVD/FH combinations, and dialysis-specific handling after clinical review.

This is a preliminary qualitative hazard record, not a formal risk score or a determination that residual risk is acceptable.


## Audit finding — CLN-STATIN-003 statin-associated muscle symptoms and CK interpretation

**Finding:** The app has a high-intensity statin intolerance checkbox and a separate reminder in the ezetimibe monotherapy branch that ACE's definition of statin intolerance involves at least two different statins after excluding interactions and secondary causes. However, there is no structured assessment of new muscle symptoms, functional impact, CK result relative to ULN, symptom tolerance, temporary withdrawal, repeat CK, rechallenge or rhabdomyolysis escalation. The current checkbox must not be interpreted as proof of complete statin intolerance.

**Potential hazard:** Without symptom/CK triage, a clinician using the tool may not be prompted to follow ACE Figure 6 for a patient with new muscle symptoms. This could contribute to inappropriate continuation or interruption, missed reassessment, or delayed escalation when rhabdomyolysis is suspected. No CK-based incorrect action was demonstrated because the app does not currently collect CK or symptom states.

**Source reconciliation:** ACE Figure 6 differentiates CK ≤3× ULN, >3 to ≤10× ULN, and >10× ULN, with different management and follow-up. Healthier SG's care protocol separately describes CK measurement before statin initiation and as indicated, and stopping medication at CK >3× ULN or approximately 800 IU/L, whichever is lower. ACE Supplement 1 also advises investigating baseline CK >5× ULN before considering statin initiation. These statements require independent Singapore lipid-specialist/pharmacist reconciliation before encoding thresholds or stop/restart rules.

**Control status:** Open for independent clinician/pharmacist review. No code, threshold, treatment recommendation or test changed. Do not add a hard stop or infer complete intolerance from the existing high-intensity checkbox.

**Verification gap:** Existing tests cover selected high-intensity intolerance behaviour, the two-statin definition reminder, non-daily statin options and selected interaction/myopathy warnings. They do not test CK boundaries, repeat CK, withdrawal/rechallenge states, persistent symptoms, suspected autoimmune myositis, eGFR assessment or urgent rhabdomyolysis referral.

This is a preliminary qualitative hazard record, not a formal risk score or a determination that residual risk is acceptable.


## Audit finding — CLN-OTHER-001 secondary causes of dyslipidaemia

**Finding:** The current ACE ACG's focused secondary-cause content is substantially represented in the app. For LDL-C >4.9 mmol/L, the app prompts review of hypothyroidism, nephrotic syndrome/proteinuria, cholestatic liver disease/PBC, medicines, diet and other hepatic/systemic causes. For elevated TG, the optional checklist contains all six ACE Recommendation 8 examples: diet high in saturated fat/simple sugars/calories, overweight/obesity, poor glycaemic control, alcohol, TG-raising medicines (including thiazides/beta-blockers), and hypothyroidism. The routine high-TG fibrate-choice control is gated by a separate clinician attestation that secondary causes and lifestyle factors have been assessed and addressed. Severe TG routes to specialist-assessment wording.

**Potential hazard / limitation:** These are clinician prompts, not verified diagnoses or investigations. The LDL checklist does not require a completion attestation, and the TG factor checklist is optional and distinct from the required review attestation. Neither records laboratory results, causal diagnosis, treatment of the cause or resolution. The app does not provide a universal secondary-dyslipidaemia checklist for every lipid presentation. The older MOH 2016 Lipids CPG stated that secondary causes should be excluded in any patient presenting with dyslipidaemia and listed additional conditions and medicines; the current ACE ACG's explicit lists are narrower and focused on LDL-C >4.9/FH evaluation and elevated TG. The older list should not be imported wholesale as a current hard gate without local clinical review.

**Risk-assessment / treatment interpretation:** The audit did not identify a secondary-cause adjustment to SG-FRS or an automatic diagnosis of hypothyroidism, nephrotic syndrome, cholestasis or drug-induced dyslipidaemia. The severe-LDL pathway continues to distinguish FH assessment from risk-based statin consideration. The high-TG secondary-review attestation gates routine fibrate consideration; the severe-TG branch remains a specialist-assessment prompt. No confirmed incorrect treatment action or numerical threshold mismatch was demonstrated.

**Verification gap:** Regression tests verify the >4.9 mmol/L secondary-cause/FH trigger, the TG numerical thresholds, and the presence/reset of all six ACE TG checklist factors. No dedicated test was identified for the LDL checklist's contents, copied-summary capture or reset. The TG tests do not prove that the attestation or optional checklist reflects actual clinical investigation; the copied summary could more explicitly record the attestation when no individual factors are ticked.

**Control status:** No application code, clinical threshold, treatment recommendation or test changed. Record as a workflow/documentation and verification limitation, not a confirmed clinical-rule defect. Consider adding targeted documentation tests and obtaining independent Singapore lipid-specialist/primary-care review before broadening the checklist or making it a hard gate. This audit is not clinical validation or sign-off.

This is a preliminary qualitative hazard record, not a formal risk score or a determination that residual risk is acceptable.


## Audit finding — CLN-PREG-001 lipid-lowering therapy in pregnancy, preconception and breastfeeding

**Finding:** The app includes a general reminder to check pregnancy, preconception and breastfeeding status, advises avoiding statins during pregnancy/breastfeeding and when planning conception, and notes that exceptional very-high-risk situations require specialist-led individualisation. The TG/fenofibrate branch separately identifies pregnancy and lactation as contraindications for Trolate 100 mg specifically, while warning not to generalise the insert to other formulations. Severe TG is routed to specialist assessment.

**Potential hazard / limitation:** No structured reproductive-status input exists. The generic reminder does not condition statin, ezetimibe or specialist injectable outputs on pregnancy, planned conception or breastfeeding. No pregnancy-specific safety guidance was identified for ezetimibe, PCSK9 monoclonal antibodies or inclisiran, and there is no dedicated severe-TG-in-pregnancy pathway. A clinician may therefore see routine treatment suggestions without the tool recording whether reproductive status has been assessed. This is a workflow/safeguard limitation; no actual prescribing error was demonstrated.

**Source reconciliation:** Current ACE ACG (updated 4 August 2026) says lipid-lowering choices in pregnancy are limited, benefit-risk should be individualised, and statins should generally be avoided in most pregnant patients; its pre-statin checklist asks clinicians to check pregnancy, preconception planning and breastfeeding. Older MOH Lipids CPG 2/2016 uses categorical statin contraindication wording for pregnancy/likely pregnancy/breastfeeding and recommends omega-3 fish oils after dietary therapy only for severe hypertriglyceridaemia (example TG >10 mmol/L) during pregnancy. These statements are not identical and must remain clearly dated. The app's avoid-statins wording with a very-high-risk specialist exception is closer to current ACE. The phrase "stop and seek clinician review" may be read as an automatic stop before individualised specialist assessment; wording review is recommended, not an unreviewed hard-stop change.

**Preconception / lactation:** The app mentions planning conception but provides no washout interval; current ACE page does not specify one. Do not import an interval from a foreign guideline as a Singapore rule without local review. Statin breastfeeding advice appears in the general reminder. The fenofibrate pregnancy/lactation warning is product-specific to Trolate 100 mg and should remain so unless other Singapore product inserts are checked.

**Control status:** No application code, clinical recommendation, treatment threshold or test changed. Independent Singapore lipid, obstetric and pharmacy review is required before adding a reproductive-status gate, changing stop wording, or adding drug-specific pregnancy/lactation advice.

**Verification gap:** Existing regression coverage asserts the Trolate 100 mg pregnancy/lactation wording. No dedicated test was identified for the general statin reproductive-safety reminder, a reproductive-status state, other non-statin therapies or severe-TG pregnancy handling.

This is a preliminary qualitative hazard record, not a formal risk score or a determination that residual risk is acceptable.


## Audit finding — CLN-ELDERLY-001 lipid management in older adults (>75 years)

**Finding:** The application accepts exact ages 18–120 for demographics and Cockcroft–Gault, while SG-FRS is correctly limited to ages 20–79. The earlier older-adult note was confined to the SG-FRS card and could be hidden for ASCVD/FH/DM/CKD pathways. PR #194 adds an older-adult consideration to the shared treatment recommendation: it appears when exact age is >75, or when exact age is unavailable but the selected SG-FRS band is 75–79. It states that age alone is not a contraindication and prompts individualisation across functional status, frailty, life expectancy, renal/hepatic impairment, drug interactions and patient preference. For patients without ASCVD it notes limited direct evidence for intensive primary-prevention lipid lowering after age 75; with ASCVD it emphasises balancing the established indication against tolerability, competing risks and patient preference.

**Residual potential hazard / limitation:** The prompt is a common text reminder, not a structured older-adult review. The app does not capture frailty, functional status, life expectancy, multimorbidity, polypharmacy or patient preferences as structured inputs, and it does not distinguish initiation from continuation in a dedicated workflow. The age-band fallback is explicitly conditional because ages 75–79 include patients who are exactly 75.

**Source reconciliation:** Current ACE ACG, *Lipid management: focus on cardiovascular risk*, Recommendation 2 (web version last updated 4 August 2026), says poor functional status or short life expectancy can make pill burden and competing goals relevant to starting pharmacotherapy. It states that age >75 alone is not a contraindication for statin use, but potential benefit, adverse effects (including renal/hepatic impairment and drug interactions), patient preference and functional status should be considered. In its high-10-year-risk discussion, ACE separately notes that direct evidence of intensive lipid lowering is lacking in patients >75 without ASCVD and highlights frailty, polypharmacy and life expectancy. [ACE ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/), accessed 8 December 2026.

**Older national guidance:** MOH *Lipids Clinical Practice Guidelines* 2/2016, Recommendations 56–58 (pp.55–56), also advises individualising treatment initiation after age 75, considering lower starting doses/titration and avoiding automatic reduction of a well-tolerated statin solely because a patient crosses age 75. This is historical guidance and should not be substituted for the current ACE ACG without source-owner review. [MOH Lipids CPG 2/2016](https://www.moh.gov.sg/docs/librariesprovider4/guidelines/moh-lipids-cpg---booklet.pdf), accessed 8 December 2026.

**Implementation inspected:** The shared treatment recommendation now contains the older-adult prompt instead of relying only on the SG-FRS disclosure. The exact-age >75 condition is separate from SG-FRS age-band scoring; a 75–79 age band is used only as a qualified fallback when exact age is unavailable. The generated text distinguishes primary prevention without ASCVD from established ASCVD, but does not collect functional status, frailty, life expectancy or preferences.

**Verification reviewed:** Regression coverage asserts the age >75 condition and core wording, including the primary-prevention evidence limitation and age-not-a-contraindication statement. This is a source/contract assertion; it does not execute a full browser pathway matrix proving visibility in ASCVD, FH, DM, CKD and SG-FRS pathways, or verify exact-age / missing-age-band transitions. No dedicated age >75 functional-status/frailty/life-expectancy/polypharmacy workflow or summary test was identified.

**Disposition:** The previous visibility gap is addressed in PR #194's shared recommendation output. Residual workflow and verification gaps remain because the reminder is not structured and has not been behaviorally verified across every pathway. Independent Singapore lipid/geriatric/primary-care/pharmacy review remains outstanding. This audit is not clinical validation or sign-off.

## Audit finding — CLN-HEPATIC-001 hepatic safety in lipid-lowering therapy

**Finding:** PR #194 adds an explicit shared pre-statin safety reminder that ACE Supplement 1 lists decompensated cirrhosis and acute liver failure as contraindications, advises review of active liver disease or unexplained persistent transaminase elevations against current product information, and states that baseline CK >5× ULN should be investigated before considering statin initiation. The recommendation also reminds clinicians to check baseline liver transaminases. This is a contextual reminder only: the app still captures no structured hepatic history, ALT/AST, bilirubin, symptoms or hepatic-function state, and it does not implement ACE's full transaminase / hepatotoxicity action algorithm.

**Potential hazard / limitation:** A clinician may generate a routine statin recommendation without the app recording whether unexplained baseline transaminase elevation has been investigated or whether hepatic impairment, decompensated cirrhosis or acute liver failure is present. The app does not implement ACE's response to asymptomatic transaminases >3× ULN, or its separate stop-and-evaluate instruction when bilirubin rises or symptoms suggest clinical hepatotoxicity. It also does not surface the ACE manufacturer warning against ezetimibe use in moderate-to-severe hepatic impairment (Child-Pugh B/C) when the add-on is proposed. This remains a workflow/safeguard and verification gap; no actual inappropriate prescription was demonstrated.

**Source reconciliation**
- Current ACE ACG, *Lipid management: focus on cardiovascular risk*, updated 4 August 2026:
  - Before statin initiation, investigate unexplained elevated liver transaminases. ACE's pre-statin notepad states that statin use is contraindicated in decompensated cirrhosis and acute liver failure.
  - If transaminases are >3× ULN without symptoms, reduce statin dose temporarily or withhold until levels normalise, consider other causes, then consider restarting at a reduced dose, different intensity or non-daily atorvastatin/rosuvastatin.
  - If bilirubin is concomitantly increased or clinical symptoms of hepatotoxicity are present, stop the statin and evaluate underlying causes.
  - When adding ezetimibe to a statin, liver-function testing should be performed; its manufacturer does not advise use in moderate-to-severe hepatic impairment (Child-Pugh B/C).
  [ACE ACG, pre-statin notepad, ezetimibe Table 3 and liver transaminase elevations](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/), accessed 8 December 2026.
- Healthier SG, *Lipid Disorders — Care Protocol* (page last updated 14 August 2026): baseline serum transaminases before statins and repeat as clinically indicated (e.g. hepatotoxicity symptoms, statin dose increase, combination therapy); stop statin/fibrate if symptomatic or if transaminases exceed 3× ULN. It also states that in chronic liver disease with ALT and/or AST <3× ULN, statins may be used at a low starting dose with careful transaminase/CK monitoring; fibrates may be used below 3× ULN at a lower starting dose with careful monitoring. The protocol's monitoring/stop wording is not identical to the ACE ACG's separate asymptomatic >3× ULN dose-reduction/withhold and symptomatic/bilirubin stop-and-evaluate advice. Retain this distinction for clinical adjudication rather than merging into a single threshold rule. [Healthier SG Lipid Disorders Care Protocol](https://www.primarycarepages.sg/healthier-sg/care-protocols/chronic/lipid-disorders), accessed 8 December 2026.
- MOH *Lipids Clinical Practice Guidelines* 2/2016, section 8.5 (p.57; Recommendations 61–64): in chronic liver disease, screen liver function on two consecutive occasions; statins may be used at low starting dose when ALT and AST are <1.5× ULN, and with caution/low starting dose when 1.5–3× ULN, with careful transaminase and CK monitoring. Fibrates may be used below 3× ULN at lower starting dose with monitoring. This is historical national guidance and should not supersede current ACE/Healthier SG without source review. [MOH Lipids CPG 2/2016](https://www.moh.gov.sg/docs/librariesprovider4/guidelines/moh-lipids-cpg---booklet.pdf), accessed 8 December 2026.

**Implementation inspected:** The shared treatment recommendation now contains the pre-statin reminder, including the decompensated-cirrhosis / acute-liver-failure contraindication and baseline CK >5× ULN investigation note. It does not capture ALT/AST, bilirubin, Child-Pugh class, decompensated cirrhosis, acute liver failure or hepatotoxicity symptoms, and it does not block statin selection. The LDL-C >4.9 secondary-cause checklist includes cholestatic liver disease/PBC (ALP, bilirubin) and other hepatic/systemic causes. The fenofibrate pathway includes transaminase monitoring, Trolate 100 mg-specific hepatic-insufficiency contraindications and a chronic-liver-disease note; it correctly avoids generalising Trolate's insert to other formulations. The routine ezetimibe escalation output still does not clearly surface ACE's Child-Pugh B/C caution or the instruction to check liver function when adding ezetimibe to a statin.

**Verification reviewed:** PR #194 adds a regression contract assertion for the hepatic contraindication and baseline CK wording. This does not prove behavior against a structured hepatic state because none is collected. Existing tests cover fenofibrate monitoring and Trolate-specific contraindication wording. No dedicated test covers asymptomatic transaminases >3× ULN, bilirubin/symptomatic hepatotoxicity, ezetimibe Child-Pugh B/C caution, or hepatic state transitions.

**Disposition:** The explicit statin contraindication / baseline CK reminder gap is partially addressed in PR #194. Structured hepatic assessment, the ACE transaminase / hepatotoxicity response algorithm, and ezetimibe-specific hepatic cautions remain open. Do not add a blanket statin prohibition for all chronic liver disease or treat every isolated enzyme elevation identically. Independent Singapore lipid/hepatology/pharmacy review is required. This audit is not clinical validation or sign-off.

## CLN-MONITOR-001 — treatment monitoring and follow-up intervals

**Scope:** lipid response review after treatment initiation or change; stable-treatment review; adherence and tolerability; hepatic, renal and CK monitoring; fibrate-specific follow-up. This is a workflow and verification audit, not clinical validation.

**Current Singapore guidance reviewed (8 December 2026):**
- ACE ACG, *Lipid management: focus on cardiovascular risk*, web version last updated 4 August 2026, Support and review and Recommendations 4, 8 and 9. ACE describes what to review (LDL-C/TG control, lifestyle, medication tolerability/adverse effects, adherence, modifiable risk factors and changes in comorbidities), but does not prescribe a universal numeric interval for routine lipid reassessment after every statin initiation or dose change. It advises checking barriers such as poor adherence, adverse effects, misconceptions and administration before intensifying therapy. For ezetimibe added to a statin, liver-function testing should be performed. For statin-fibrate combination, liver-function monitoring is required due to hepatotoxicity risk. ACE's muscle-symptom pathway uses symptom/CK-guided decisions, not a blanket routine serial CK schedule. [ACE ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/), accessed 8 December 2026.
- Healthier SG, *Lipid Disorders — Care Protocol*, last updated 14 August 2026: lipid profile annually as the minimum routine care frequency; ALT/AST before statins and as clinically indicated (e.g. hepatotoxicity symptoms, statin dose increase, combination therapy); CK before statins and as indicated (e.g. muscle symptoms). It gives local stop/escalation wording for abnormal tests. Its minimum annual care-component frequency is not a substitute for earlier response assessment after a treatment change. [Healthier SG Lipid Disorders Care Protocol](https://www.primarycarepages.sg/healthier-sg/care-protocols/chronic-care-protocols/lipid-disorders), accessed 8 December 2026.
- MOH *Lipids Clinical Practice Guidelines* 2/2016, Table 14 (p.61): stable lipid-modifying drug therapy with LDL-C target achieved — lipid measurement at least every 12 months; patients not on therapy with target achieved — every 12 months for very-high/high risk and every 3 years for intermediate/low risk. This is historical guidance and should be dated, not silently treated as a current ACE requirement. [MOH Lipids CPG 2/2016, Table 14](https://isomer-user-content.by.gov.sg/3/12d0c89d-ae38-49b5-90ba-cf1c2d5fc28e/moh-lipids-cpg---booklet.pdf), accessed 8 December 2026.
- The Healthier SG diabetes handbook/CDMP indicator table surfaced in search describes ALT/AST and CK before statins and at 8–12 weeks and annually, with more frequent tests if clinically indicated. This is a separate reporting/indicator document and its frequency wording differs from the current Healthier SG Lipid Disorders Care Protocol. Do not merge these into a single universal mandatory interval without local governance review. [Diabetes Singapore CDMP Handbook](https://www.diabetes.org.sg/wp-content/uploads/2025/06/Chronic-Disease-Management-Programme.pdf), accessed 8 December 2026.

**Current implementation inspected:**
- `index.html:462`: the app's adequate-trial convention requires a stable regimen for at least 4 weeks, reasonable adherence and a lipid profile measured after the change. The UI explicitly states this is an app convention, not an ACE-mandated interval, and allows a longer interval where clinically appropriate.
- `index.html:1924`: if LDL-C remains above target but an adequate trial is not confirmed, the app directs the clinician to verify regimen, adherence, administration, tolerability and recent dose changes, address barriers and repeat the lipid profile after a stable trial before routine escalation, unless clinical circumstances warrant earlier specialist-led action.
- `index.html:1702`, `1707–1708`, `1726`, `1728`: fenofibrate pathway states periodic transaminase monitoring, renal-function review during treatment (especially CKD/at-risk patients), lipid reassessment after several months (example around 3 months), symptom-triggered CK, and liver monitoring for statin-fibrate combination. It explicitly avoids implying routine serial CK for every patient and says the cited guidance does not specify a universal testing interval.
- `index.html:2583`: non-dialysis CKD branch advises renal function and CK monitoring when clinically indicated.
- `index.html:2736`: generated generic follow-up reminder says reassess lipid profile, adherence, tolerability and modifiable risk factors; check baseline liver transaminases and renal function, plus myopathy risks and interactions. It does not provide a scheduled follow-up date, a statin-specific post-initiation lipid interval, a stable-treatment annual review interval, or a complete monitoring schedule for statin/ezetimibe.
- Existing generated summary and clinical pathway notes can carry safety text, but there is no dedicated monitoring schedule input or reminder object that records a due date, test completion, result or action taken.

**Tests inspected:**
- `tests/regression.test.mjs:648–705` checks fenofibrate renal boundaries and verifies periodic transaminase monitoring, renal-function review, post-initiation follow-up and statin-fibrate liver monitoring text.
- `tests/regression.test.mjs:2543–2550` asserts that a previously removed treatment-monitoring UI element is absent; no structured treatment monitoring module is currently present.
- No dedicated tests were found for the statin/ezetimibe follow-up reminder, lipid reassessment after treatment change, annual stable-treatment review, baseline-versus-symptom-triggered ALT/AST and CK distinctions across pathways, or monitoring state transitions.

**Findings:**
1. The app appropriately labels its ≥4-week stable-regimen trial as an app convention, not an ACE requirement. This must not be represented as a universal guideline interval.
2. The fenofibrate pathway has useful monitoring content, including an illustrative lipid reassessment around 3 months and renal/liver monitoring, while acknowledging that product information and clinical context govern exact intervals.
3. The general statin/ezetimibe output remains comparatively generic: it asks for lipid reassessment and baseline safety checks but does not state a follow-up interval or clearly separate early response assessment from stable long-term monitoring.
4. Healthier SG's annual lipid profile is a minimum routine care component; it does not negate the need for earlier reassessment when clinically appropriate after starting/changing treatment.
5. The local source set has differences in liver/CK monitoring frequency: current Healthier SG Lipid Disorders protocol says baseline and clinically indicated; a separate CDMP indicator document describes baseline, 8–12 weeks and annually. This is a source/governance discrepancy requiring local clinical adjudication, not a basis for inventing a single rule.
6. CK is not a routine serial test for every asymptomatic statin-treated patient under the ACE symptom-driven pathway; Healthier SG's baseline CK recommendation and the separate CDMP reporting indicator should remain explicitly attributed to their sources.
7. ACE specifically calls for liver-function testing when ezetimibe is added to a statin and for liver-function monitoring with statin-fibrate combination. The app includes the latter but does not clearly surface the former in the routine ezetimibe escalation output (also recorded in CLN-HEPATIC-001).
8. There is no monitoring record that captures due dates, test completion, results, adherence or actions; this is a CDS workflow limitation, not proof of an incorrect clinical recommendation.
9. No demonstrated treatment-rule error was identified in this monitoring review.

**Disposition:** Confirmed monitoring-workflow and verification gaps, with partial fenofibrate coverage. No code, clinical threshold, dose, treatment recommendation or test changed in this audit. Do not add a universal 4–12-week or 8–12-week interval, routine serial CK schedule, or universal ALT/AST schedule without an approved Singapore clinical source and independent lipid-specialist/pharmacist review. Any future enhancement should distinguish early response review, stable annual review, symptom-triggered testing, agent-specific/product-information monitoring and local reporting indicators. This audit is not clinical validation or sign-off.


## CLN-INTERACTION-001 — statin drug interactions and polypharmacy safety

**Scope:** ACE-listed statin–medicine pairs, interaction severity/action categories, dose-specific conditions, current versus proposed statin checks, medication-list completeness, summary persistence and regression coverage. This is a focused interaction audit, not a comprehensive medication review.

**Primary Singapore source:** ACE ACG, *Lipid management: focus on cardiovascular risk*, current web version last updated 4 August 2026; Version 1.1 amended June 2025, Supplement 1 Table 3 and Recommendation 9. Table 3 contains 31 statin–medicine pairs across colchicine, gemfibrozil, fenofibrate, macrolides, azole antifungals, selected cardiovascular medicines, antiplatelets and nirmatrelvir/ritonavir. ACE explicitly says the table is selected and directs clinicians to a drug-interactions checker for full details on management and other medicines. Recommendation 9 says review other medicines before statin initiation, adjust doses according to manufacturer advice or choose a less interaction-prone statin. [ACE ACG, Supplement 1 Table 3](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/), accessed 8 December 2026.

**Current implementation inspected:**
- `index.html:493–526`: interaction panel is explicitly labelled “ACE selected interactions”; the selected statin is linked automatically, clinicians manually select concomitant medicines, and the UI states repeatedly that this is not comprehensive and does not replace full medication reconciliation.
- `index.html:691–692`: app disclaimer explicitly says full interaction screening and current Singapore product information remain necessary; medicines not listed may still interact.
- `index.html:734`: loads `src/statin-interactions.js`.
- `src/statin-interactions.js:4–35`: represents 31 ACE Table 3 pairs, with separate monitoring, dose-limit and avoid/stop notes.
- `src/statin-interactions.js:38–60`: applies interaction dose rules and avoid/stop pairs; `62–89` resolves selected pairs.
- `index.html:905–963`, `1095–1202`, `1377–1401`: selected medicines are checked against current/proposed statin; avoid/stop combinations trigger a do-not-proceed warning and disable dose selection; dose ceilings filter options; monitoring-only and caution entries remain advisory.
- `index.html:901–903`, `1936–1940`: current/proposed statin dose decision also consults selected interaction state.
- `src/clinical-summary.js`: copied clinical summary includes current statin and dose, but no concomitant medicine selections, matched interaction results, or interaction acknowledgement. The checker state is therefore not retained in the copied handover summary.
- The medicine selector is a finite manual checklist of the ACE table medicines; it does not import or reconcile the patient's complete medication list and does not capture every interacting medicine's dose, route, duration or start/stop dates.

**Tests inspected:**
- `tests/regression.test.mjs:206–222`: verifies module load/offline precache, 31 entries, pair matching and the simvastatin-specific nirmatrelvir/ritonavir pair.
- `tests/regression.test.mjs:1553–1568`: verifies the 31 ACE pairs are represented and the interface declares the checker is selected-only/not comprehensive.
- `tests/regression.test.mjs:2579–2595`: verifies selected dose caps, avoid/stop cases and some special handling.
- `tests/regression.test.mjs:3436–3459`: verifies gemfibrozil raises a high-risk advisory without blanket-blocking every non-rosuvastatin statin.
- `tests/regression.test.mjs:3834–3954`: selected current-regimen interaction scenarios are tested.
- The tests establish selected rule examples and pair count, but not an exhaustive source-to-code assertion for every one of the 31 pairs and all actions, nor interaction selection persistence in the copied summary.

**Findings:**
1. **ACE table coverage:** All 31 Table 3 pairs are represented and the count is explicitly tested. This is good traceability for the selected ACE table, not proof of a complete interaction database.
2. **Scope limitation is appropriately disclosed:** The interface and disclaimer explicitly say the checker is not comprehensive and requires full medication reconciliation and an external comprehensive interaction resource. No claim of complete polypharmacy checking should be made.
3. **Severity/action distinctions are mostly preserved:** Dose caps, avoid/stop pairs and monitor-only advice are represented separately. Gemfibrozil is flagged as high risk and “avoid where possible” rather than being blanket-blocked for all statins; the ACE table says rosuvastatin 10 mg daily may be considered if gemfibrozil is essential. This remains a clinician-review situation, not an endorsement of co-prescribing.
4. **Conditional diltiazem rule:** ACE Table 3 conditions the simvastatin restriction on diltiazem doses above 240 mg/day and simvastatin doses above 10 mg/day. The app does not collect diltiazem dose and applies a conservative simvastatin maximum of 10 mg/day whenever diltiazem is selected (`src/statin-interactions.js:41`). This is intentionally conservative but may be more restrictive than the exact ACE condition when diltiazem is ≤240 mg/day. The product-specific interaction must be adjudicated before relaxing or changing this rule.
5. **Current medication list remains clinician-entered:** The checkbox list cannot establish that every concomitant medicine has been identified, nor does it capture all dose/route/timing details needed to resolve dose-dependent interactions. The app correctly tells clinicians to reconcile the complete list externally.
6. **Summary omission:** Selected concomitant medicines and matched interaction warnings are not included in the copied clinical summary. This creates a handover/traceability limitation if the summary is used without the live app context; it is not evidence that an interaction warning was suppressed in the on-screen workflow.
7. **Coverage of non-statin interactions:** The checker is a statin-focused ACE Table 3 reference. It is not a full interaction screen for ezetimibe, fibrates, PCSK9 therapies, inclisiran, bile-acid sequestrants or other medicines in a patient's regimen.
8. **Verification:** Existing tests cover the pair count and selected examples, but do not assert every pair's exact action wording and resulting dose/avoid behavior against the ACE source. No test confirms that selected interaction state is represented in the copied summary.
9. **No confirmed source-to-code mismatch was established in this review**, apart from the documented conservative handling of the conditional diltiazem rule and the summary-persistence gap. Neither is treated as a prescribing error.

**Disposition:** Confirmed scope, workflow and verification limitations; no demonstrated harmful prescribing outcome. No code, dose, threshold, recommendation or test changed. Do not expand the tool's claim to comprehensive interaction screening. Before modifying conditional dose rules or adding new interaction hard stops, obtain independent Singapore pharmacist/lipid-specialist review and verify current product information. Any future summary enhancement should clearly distinguish clinician-selected medicines, matched ACE warnings, unassessed medicines and external reconciliation still required. This audit is not clinical validation or sign-off.


## CLN-NONSTATIN-001 — non-statin LDL-lowering therapy safety and workflow boundaries

**Scope:** Focused review of ezetimibe, specialist-only PCSK9 monoclonal antibody / inclisiran escalation wording, and whether bile-acid sequestrants are represented. This is not a full non-statin formulary review and does not add prescribing rules.

**Primary Singapore sources:** ACE ACG, *Lipid management: focus on cardiovascular risk*, current web version last updated 4 August 2026, Recommendation 4 and Tables 3–4. ACE describes ezetimibe 10 mg once daily, advises liver-function testing when adding it to a statin, and says the manufacturer does not advise use in moderate/severe hepatic impairment (Child-Pugh B/C). It cautions against combining ezetimibe with fibrates other than fenofibrate because of cholelithiasis risk. ACE describes PCSK9 mAbs (alirocumab/evolocumab) and inclisiran as specialist-considered options for selected ASCVD/FH patients; it distinguishes outcome evidence for PCSK9 mAbs from the still-ongoing inclisiran outcome trial. ACE lists injection-site reactions, URTI, back pain and arthralgia for the injectable class, notes uncertainty about long-term safety, and says inclisiran is administered by a healthcare professional at 3 months after the first dose and then every 6 months. [ACE ACG](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/), accessed 8 December 2026.

Singapore NDF product information reviewed: ezetimibe products (e.g. Ezzicad, SIN16429P; Ezetimibe Sandoz, SIN15179P) state no adjustment for mild hepatic impairment, do not recommend use in moderate/severe hepatic dysfunction, and contraindicate ezetimibe–statin combination in active liver disease or unexplained persistent transaminase elevation. They also require ezetimibe to be taken at least 2 hours before or 4 hours after a bile-acid sequestrant. Repatha (evolocumab, SIN15223P; updated 20 November 2026) includes a hypersensitivity contraindication and product-specific administration/dosing information. Leqvio (inclisiran, SIN16295P; updated 20 November 2026) includes a hypersensitivity contraindication, HCP administration, initial/3-month/6-monthly schedule, caution in severe renal impairment, and a 72-hour haemodialysis separation after dosing. Singapore PMS-cholestyramine (SIN07426P; updated 9 October 2026) can increase TG and should not be used alone in hyperlipidaemia associated with hypertriglyceridaemia; it can impair absorption of concomitant medicines. [NDF ezetimibe](https://www.ndf.gov.sg/about-drugs/product-information/sin16429p/); [NDF Repatha](https://www.ndf.gov.sg/about-drugs/product-information/sin15223p/); [NDF Leqvio](https://www.ndf.gov.sg/about-drugs/product-information/sin16295p/); [NDF cholestyramine](https://www.ndf.gov.sg/about-drugs/product-information/sin07426p/), accessed 8 December 2026.

**Current implementation inspected:**
- `index.html:453`: current regimen records a binary attestation for ezetimibe 10 mg once daily; there is no separate ezetimibe dose, start date, adherence, adverse-effect or intolerance capture.
- `index.html:1764`, `2116–2134`: ezetimibe 10 mg once daily is presented as the preferred oral add-on after statin optimisation; the app advises reassessment of LDL-C response and adherence.
- `index.html:1974–1977`: ezetimibe monotherapy is distinguished from no lipid-lowering therapy and described as an ACE-supported option only for a minority unable to tolerate even the lowest statin dose after systematic assessment; the app reminds clinicians of the two-statin intolerance definition and alternative statin strategies.
- `index.html:1260`, `1299–1301`, `2052–2078`: the conditional simvastatin/ezetimibe caution when eGFR <60 mL/min/1.73m² and simvastatin >20 mg/day is displayed without inferring eGFR from Cockcroft–Gault CrCl.
- `index.html:2140–2148`, `2533–2534`, `2560`: PCSK9 mAb or inclisiran is presented only as a shared-care/lipid-specialist consideration at the ACE ASCVD/FH thresholds; no injectable agent, dose, administration schedule or prescription is selected by the app. The text includes clinical need, adherence, tolerability, cost and patient preference.
- No bile-acid sequestrant selection, dose or recommendation was found. The app does not offer BAS as a treatment option.
- The general pregnancy reminder is not a structured reproductive-status assessment. The prior CLN-PREG-001 review already recorded the lack of non-statin-specific pregnancy/lactation guidance; this is cross-referenced rather than reclassified as a new finding here.
- The prior CLN-HEPATIC-001 review already recorded the absence of ezetimibe-specific Child-Pugh B/C and add-on LFT prompts. This remains an open documented safety-workflow gap; it is not a newly discovered defect in this review.

**Tests inspected:**
- `tests/regression.test.mjs:1870–1907`: checks statin optimisation and reserves PCSK9/inclisiran specialist escalation for ACE ASCVD/FH thresholds; excludes possible/suspected FH alone.
- `tests/regression.test.mjs:1924–1955`: checks high-intensity statin optimisation before PCSK9 escalation.
- `tests/regression.test.mjs:2657–2704`, `3834–3915`: checks the conditional simvastatin/ezetimibe eGFR caution and selected current-regimen behavior.
- `tests/regression.test.mjs:3296–3306`: checks ezetimibe monotherapy wording and the ACE intolerance safeguards.
- No dedicated test was identified for the Singapore ezetimibe hepatic impairment / LFT requirements, PCSK9/inclisiran adverse-effect and administration counselling, or any BAS safety workflow. The first gap is already recorded under CLN-HEPATIC-001.

**Findings:**
1. **Ezetimibe treatment sequence:** The app's 10 mg daily add-on and restricted monotherapy wording broadly reflect ACE. It captures current use as a binary checkbox and applies the app's general adequate-trial/adherence prompt, but does not record agent-specific adherence, adverse effects or start date.
2. **Ezetimibe hepatic safety:** The ACE/NDF Child-Pugh B/C and combination LFT requirements are not surfaced in the ezetimibe workflow. This is a confirmed workflow/verification gap already documented in CLN-HEPATIC-001; retain that prior finding rather than double-counting it. NDF product information also states that the ezetimibe–statin combination is contraindicated in active liver disease or unexplained persistent transaminase elevation. Verify the exact locally supplied product insert.
3. **PCSK9 mAb / inclisiran boundary:** The app does not issue an injectable prescription or dose and routes to specialist/shared care. That is an appropriate scope boundary. ACE's distinction between established CV outcome benefit for PCSK9 mAbs added to statin-based regimens and the ongoing inclisiran outcome trial should remain explicit in any future patient-facing or clinician-facing comparative claim; the current app does not explicitly claim equivalent outcome evidence.
4. **Injectable safety detail:** ACE and Singapore product information include injection-site/adverse-effect counselling and agent-specific administration, schedule and special-population details. These are not represented in the app, but the app only asks for specialist review and does not purport to be an injectable prescribing guide. Treat this as a boundary/verification requirement for any future expansion, not a current prescribing-rule error.
5. **Inclisiran and haemodialysis:** Singapore NDF product information states that haemodialysis should not be performed for at least 72 hours after inclisiran dosing and advises caution in severe renal impairment. The app's dialysis pathway does not offer inclisiran; any specialist referral must not be interpreted as an app authorisation to administer it without product-specific review.
6. **Bile-acid sequestrants:** BAS are not implemented or recommended. This is not a defect in the current stated scope. If added later, the design must address TG elevation (including cholestyramine's warning in hypertriglyceridaemia), medication-absorption interactions and timing, and the lower preference due to pill burden/interactions and lack of proven CV benefit in the ACE ACG.
7. **Verification:** Existing tests exercise the decision sequence and selected eGFR caution, but do not establish a complete safety check for ezetimibe or specialist injectable therapies. No new treatment-rule mismatch or harmful prescribing outcome was demonstrated.

**Disposition:** Confirmed open ezetimibe hepatic-safety workflow gap (already recorded under CLN-HEPATIC-001), plus specialist-only injectable information boundaries and future BAS design considerations. The PCSK9/inclisiran pathway remains a referral prompt, not a prescribing workflow. No application code, dose, threshold, treatment recommendation or test changed. Do not add non-statin hard stops or product-specific prescribing logic without independent Singapore lipid-specialist/pharmacist review and current local product information. This audit is not clinical validation or sign-off.


## CLN-TRANSITION-001 — cross-pathway transitions and stale clinical state

**Scope:** Review of pathway changes, stale treatment proposals, renal-context invalidation, dialysis/CKD ownership, FH assessment invalidation, triglyceride fibrate-choice transitions, reset behavior and copied-summary consistency. Static source and regression-test inspection only; no live-browser interaction or clinical simulation was performed.

**Current implementation inspected:**
- `index.html:1505–1527`: SG-FRS applicability and high-risk pathway state are resolved from current ASCVD/FH/DM/CKD/dialysis inputs; FH assessment status and possible DLCN-derived FH are considered.
- `index.html:1580–1600`: progressive disclosure synchronises FH state and pathway-dependent visibility.
- `index.html:160–181` and associated event handlers around `index.html:3020–3070`: ASCVD subtype selection promotes the parent ASCVD flag; clearing parent ASCVD clears both subtype selections. DM/CKD high-risk flags are synchronised with the FH risk-assessment fields. Dialysis selection delegates CKD ownership to `src/dialysis-ckd-state.js`.
- `src/dialysis-ckd-state.js:5–27`: dialysis automatically selects CKD only when CKD was not already independently selected; clearing dialysis removes CKD only if dialysis had auto-set it.
- `index.html:3190–3225`: changes to relevant DLCN inputs invalidate a prior negative FH assessment; changes to LDL-C and historical untreated LDL-C refresh FH disclosure and assessment.
- `index.html:3290–3318` and `src/crcl-state-transitions.js`: changes to age/sex/weight/SCr and dialysis transitions invalidate applied CrCl so a value calculated for a previous demographic/renal context is not silently reused.
- `src/triglyceride-decision-router.js:5–34`: fibrate selection is cleared if TG is no longer in the high category, secondary-cause review is no longer attested, or dialysis-dependent status is selected.
- `index.html:1775–1805`: `clearSupersededTreatmentProposal()` clears proposed statin/dose, dose card, rosuvastatin caution and selected-treatment summary, then rebuilds safety controls against the current regimen.
- `index.html:2850–2868`: a render exception hides clinical workflow and medication outputs, replaces prominent outputs with unavailable/error wording and replaces the copied summary with a calculation-error warning.
- `index.html:3310–3385`: Reset clears pathway flags, FH inputs, LDL/TG inputs and TG review/fibrate controls, current/proposed statin and dose, ezetimibe/intolerance selections, interaction medicines, CrCl and calculator inputs, then recalculates and renders.
- `index.html:2736–2810`: copied summary is rebuilt during render and includes current pathway, selected proposed statin/dose, current therapy, renal safety, FH/GAC alert and TG assessment.

**Confirmed transition gap:**
- In `updateLdlTreatmentDecision()` (`index.html:1808–1895`), the lifestyle-led branch for `SG-FRS <5%` or non-discussion `SG-FRS 5–<10%` sets a generic “do not automatically increase medication” strategy and returns. Unlike the below-target, unassessed-trial, dialysis and maximised-oral branches, this branch does not call `clearSupersededTreatmentProposal()`.
- If a clinician first selects a proposed statin/dose in a higher-risk pathway and then changes the risk inputs so the patient enters a lifestyle-led pathway, the previous proposed statin/dose and selected-treatment summary can remain visible. The copied clinical summary reads the still-selected controls and can retain that proposal alongside the new lifestyle-led guidance.
- This is a stale-state and handover/traceability defect. It does not establish that the dose itself is clinically incorrect or that a prescription was generated. A clinician may still independently choose treatment for another reason; the concern is that an old pathway-generated proposal is not clearly distinguished from a newly supported recommendation.

**Regression tests inspected:**
- `tests/regression.test.mjs:3110–3133`: TG secondary-cause selection and reset assertions.
- `tests/regression.test.mjs:3184–3200`: ASCVD subtype parent/child reset behavior.
- `tests/regression.test.mjs:4050–4064`, `4511–4529`: dialysis/CKD ownership and CrCl invalidation.
- `tests/regression.test.mjs:4626–4677`: stale proposal cleanup on ASCVD/FH/DM dialysis pathways and proposal-state reset.
- `tests/regression.test.mjs:4708–4740`: stale proposal clearing helper and selected non-escalation branches (below-target, unassessed trial and maximised oral therapy).
- No behavioral test was identified for transition from a previously selected high-risk statin proposal into the lifestyle-led low-risk branch, including copied-summary consistency. Existing tests verify adjacent branches but do not cover this transition.

**Positive controls / limitations:** The reset handler is broad and resets the main clinical inputs and derived controls. Dialysis transitions invalidate CrCl; dialysis does not erase independently selected CKD; FH negative assessments are invalidated when contributing inputs change; TG fibrate choice is cleared when its eligibility gate is no longer met; and several LDL branches already clear superseded statin proposals. Static inspection cannot prove all runtime transition sequences, browser behavior or all combinations of flags.

**Disposition:** One confirmed stale treatment-proposal transition gap and a corresponding regression-test gap. Other reviewed state-transition safeguards are present in source and have selected regression coverage. No application code, clinical thresholds, doses or treatment recommendations changed in this audit PR. Recommend a focused remediation that clears only superseded proposed statin/dose state when entering a lifestyle-led pathway, while preserving the recorded current regimen and not erasing clinician-entered patient history. Add a behavioral regression test covering the high-risk-to-lifestyle-led transition and copied summary. Verify in the actual app after remediation. This audit is not clinical validation or sign-off.


## CLN-SGFRS-001 — SG-FRS-2023 scoring integrity and age-input consistency

**Scope:** Static review of the SG-FRS-2023 point tables, age-stratum mapping, risk lookup tables, score calculation, user input controls and regression coverage. This review does not independently recalibrate or clinically validate the underlying prediction model.

**Reference standard:** The Singapore ACE/MOH SG-FRS-2023 supplementary score sheets (published with the ACE lipid and hypertension guidance, December 2023), Tables A1–A4, specify sex-specific age, total-cholesterol, HDL, smoking and systolic-BP point allocations, followed by ethnicity-specific 10-year CAD risk lookup tables. The document states that SG-FRS-2023 applies to ages 20–79 and is not applicable in established CVD, FH, DM or CKD; it estimates non-fatal MI or coronary death and does not predict ischaemic stroke or total ASCVD. Source: https://isomer-user-content.by.gov.sg/68/3066782b-f70e-42ef-b950-7e53404631c2/additional-resource-for-CV-risk-assessment-using-SG-FRS-2023.pdf (accessed 8 December 2026).

**Implementation inspected:**
- `src/sg-frs-calculator.js`: sex-specific point arrays, age-stratum map, ethnicity-specific risk tables, score summation, lower/upper table bounds and risk-tier mapping.
- `index.html:300–405`: visible SG-FRS age, total cholesterol, HDL, smoking, BP and BP-treatment inputs. Total cholesterol and HDL are entered as discrete source-defined bands; BP treatment and smoking are separate selections.
- `index.html:132–135`: exact current age is described as the single age input used for the SG-FRS age band; helper text says the matching band is selected automatically and ages outside 20–79 are not assigned a band.
- `index.html:1479–1489`: `syncSgFrsAgeBandFromCurrentAge()` maps exact age to the appropriate band when exact age changes.
- `index.html:3180–3183`: the age-band select's change handler directly updates `state.ageIdx` and renders, without checking consistency against a populated exact age.
- `index.html:3087–3098`: exact-age input/change handlers synchronise the age band when exact age is edited.
- `index.html:2764–2775`: copied summary records both exact current age and selected SG-FRS age band, so a mismatch can be carried into handover text.

**Positive scoring-integrity findings:**
1. The encoded male and female point allocations and ethnic risk lookup values inspected match the published ACE score sheets, including the male 70–79 smoker point of 1 and the female BP-treatment point allocations.
2. The age-stratum map groups ages 20–39, 40–49, 50–59, 60–69 and 70–79 for cholesterol and smoking point allocation, while the age points use the ten published age bands.
3. The score helper sums age, cholesterol, HDL, smoking and treated/untreated systolic-BP points; risk is then looked up by sex-specific total points and ethnicity. Scores below/above the published table range are bounded to the table endpoints, with an explicit ≥ prefix for totals above the top row.
4. Risk tiers are derived from the returned risk string using the app's stated cut-offs (<5%, 5–<10%, 10–20%, >20%). Risk enhancers are not added to the numerical score; existing regression coverage asserts this separation.
5. The score module is loaded before the app and included in the service-worker precache list.

**Regression coverage inspected:**
- `tests/regression.test.mjs:795–809`: exact-age-to-band boundaries from 20 through 79 and invalid/out-of-range ages.
- `tests/regression.test.mjs:811–850`: exact-age synchronisation and deliberate manual age-band override behavior.
- `tests/regression.test.mjs:855–889`: all 8,000 encoded combinations produce valid table rows.
- `tests/regression.test.mjs:891–926`: all 24,000 sex/age/cholesterol/HDL/smoking/BP/ethnicity combinations are exercised through the assessment helper.
- `tests/regression.test.mjs:928–987`: hard-coded reference arrays compare the implementation's point allocations and risk rows with the official ACE score sheets.
- `tests/regression.test.mjs:989–1001`: risk lookup values are checked for monotonic non-decrease as points rise.
- These tests provide strong table-conformance and combinatorial regression coverage, but the 24,000-case helper test derives its expected result from the same encoded score data. It is not an independent recalibration study, validation against patient-level outcomes or proof of predictive performance.

**Confirmed age-input integrity defect:**
- When an exact current age is entered, the app synchronises the SG-FRS age band correctly. However, the age-band select remains manually editable; its change handler can set a different band even while a valid exact age remains populated.
- The existing test at `tests/regression.test.mjs:811–850` explicitly preserves a deliberately different manually selected band after exact age is populated. This behavior conflicts with the input label/helper text stating that the exact patient age is used and the matching band is selected automatically.
- The calculator then uses the manually overridden `state.ageIdx` to calculate age points and cholesterol/smoking strata, while the copied summary records both the exact age and the mismatched selected band. This can produce a different 10-year CAD risk estimate from the one corresponding to the stated patient age.
- If exact age is intentionally unavailable, manual selection of a validated age band may be a reasonable fallback. The defect is the absence of a consistency guard when exact age is present and valid, not the existence of a manual band control in all circumstances.
- This is an input-integrity/traceability defect; no claim is made that the underlying score tables or point allocations are wrong.

**Disposition:** The published score tables and core calculation structure are concordant with the official ACE sheets, with substantial existing regression coverage. One confirmed age-band consistency defect and associated test-design gap are recorded. Recommended focused remediation: when a valid exact age is present and SG-FRS applies, prevent or reject a manually selected band that differs from the age-derived band; preserve manual band selection only when exact age is genuinely absent, if that fallback is retained. Update regression tests to assert that a mismatched band cannot be used or copied alongside an exact age. No application code, score table, risk threshold or treatment recommendation changed in this audit PR. Static inspection is not live end-to-end verification, independent model validation or clinical sign-off.


## CLN-INPUT-001 — lipid numeric input validation, units and copied-summary integrity

**Scope:** Static review of current LDL-C, historical untreated LDL-C and triglyceride inputs; numeric parsing, accepted ranges, clinical threshold classification, error-state handling, copied-summary representation and regression coverage. This audit does not independently define laboratory reportable ranges.

**Reference standard:** The current ACE Clinical Guideline, *Lipid management: focus on cardiovascular risk* (web version last updated 4 August 2026), expresses relevant lipid thresholds in mmol/L. Recommendation 8 identifies TG >1.7 mmol/L as elevated, advises considering fibrates at levels exceeding 4.5 mmol/L after addressing secondary causes, and notes that severe TG ≥10 mmol/L generally warrants specialist assessment. The guideline does not prescribe a software input floor/ceiling for LDL-C or TG. Source: https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/ (accessed 8 December 2026).

**Implementation inspected:**
- `index.html:185–205`: current LDL-C input is explicitly labelled mmol/L, HTML min 0.2/max 20, step any; helper says current measured LDL-C. Error text repeats 0.2–20 mmol/L.
- `index.html:3185–3210`: LDL parser uses `Number(raw)` (not permissive `parseFloat`); blank clears the value; non-finite, <0.2 or >20 sets `state.ldlMmol = NaN`, displays an error and marks the field invalid; valid values populate the clinical state.
- `index.html:2165–2205` and `src/dlcn.js`: historical untreated LDL-C has a separate validation path accepting finite values from 0 to 20 mmol/L. This differs from the current LDL-C lower bound of 0.2 mmol/L.
- `index.html:562–563`: TG input is labelled mmol/L and declares HTML min 0/max 100, step any.
- `index.html:1623–1640` and `src/triglyceride-assessment.js:5–16`: TG is converted using `Number(raw)`; classifier returns empty for null/undefined, invalid for non-finite, negative or >100, normal through 1.7, elevated >1.7 through 4.5, high >4.5 and <10, and severe ≥10 mmol/L.
- `index.html:2464–2468` and `index.html:2661`: invalid LDL is normalised to no usable LDL value for pathway logic and an explicit invalid-input message is rendered; copied LDL summary has a separate “Invalid — correct input” value.
- `index.html:2817` and `src/clinical-summary.js:52–54`: copied summary passes the raw TG input string and the summary template unconditionally appends “mmol/L”. The separate TG assessment text reports an invalid value, but the headline measurement field itself does not distinguish invalid from valid input and renders an empty value as “Not entered mmol/L”.

**Positive controls / verification:**
1. Current LDL-C uses strict numeric parsing and rejects trailing non-numeric characters; regression test `tests/regression.test.mjs:1166–1175` explicitly distinguishes `Number` from `parseFloat`.
2. LDL invalid-state handling is tested at `tests/regression.test.mjs:3205–3212`, including invalid wording in the copied summary.
3. TG classifier tests at `tests/regression.test.mjs:405–421` cover empty, NaN, negative, zero, exactly 1.7, just above 1.7, exactly 4.5, just above 4.5, just below 10, exactly 10, 100, just above 100 and string input.
4. Clinical output boundary tests at `tests/regression.test.mjs:629–647` confirm the 1.7, 4.5 and 10 mmol/L decision boundaries.
5. Input labels explicitly identify mmol/L; there is no automatic mg/dL conversion. An mg/dL value entered as though it were mmol/L is likely to fail the app's numeric range checks rather than silently being converted or accepted as a plausible mmol/L result.

**Findings and disposition:**
- No mismatch was identified between the implemented TG clinical decision thresholds and current ACE Recommendation 8.
- The LDL-C 0.2–20 and TG 0–100 software acceptance ranges are implementation limits, not ACE treatment thresholds. The inspected guideline does not establish these as universal laboratory reportable limits. In particular, the rationale for rejecting current LDL-C values below 0.2 mmol/L is not traceable in the inspected source. Historical untreated LDL-C accepts 0–20 mmol/L, so current and historical LDL validation ranges are not consistent. This is an unresolved laboratory/input-specification verification gap; available evidence does not establish that the lower bound has caused a wrong treatment recommendation.
- The TG copied-summary headline is not validation-aware: a numeric out-of-range entry is copied as though it were a measurement with mmol/L appended, while the assessment paragraph separately says it is invalid; an empty entry becomes “Not entered mmol/L”. This is a confirmed summary traceability/presentation defect, not a confirmed TG threshold or treatment-rule defect.
- Recommend focused summary remediation: use a validation-aware TG display (“Not entered”, “Invalid — correct input”, or the validated numeric value with mmol/L); do not append a unit to empty/invalid values. Add tests for empty, >100 and valid TG summary output.
- Separately obtain local laboratory / clinical owner confirmation for supported LDL-C and TG reportable ranges, including very low LDL-C reporting, before changing the 0.2 or 100 limits. Do not widen clinical ranges based on assumption alone.
- No application code, threshold, dose, recommendation or test changed in this documentation PR. Static inspection is not laboratory validation, clinical validation or sign-off.


## Audit finding — CLN-SUMMARY-001 historical LDL-C summary validity

**Finding:** The copied clinical summary records the raw value from the “Previous / historical LDL-C” field and the summary template unconditionally appends “mmol/L”. The field permits an empty value and accepts a numeric range of 0–20 mmol/L, while the DLCN assessment separately validates whether the value is usable. Consequently, an empty historical LDL-C is copied as “Not entered mmol/L”; an out-of-range or otherwise invalid value can be copied as though it were a measured LDL-C, even though the separate DLCN field reports “Invalid — correct input”. The summary also records the DLCN untreated confirmation and objective-report verification flags, but those flags do not correct the misleading measurement line.

**Potential hazard:** A recipient reading or forwarding the copied summary could mistake an invalid or absent historical LDL-C for a documented laboratory measurement, or overlook the separate invalid-state line. This is a summary traceability/presentation defect; no evidence was found that the invalid historical value is accepted for DLCN scoring or GAC referral by the underlying resolver.

**Control status:** Open for focused remediation. Display “Not entered” for an empty value, “Invalid — correct input” for a non-valid value, and append mmol/L only to a validated numeric result. Preserve the separate untreated-for-DLCN and objective-report-verification attestations. Add builder/integration regression tests for empty, valid and out-of-range historical LDL-C values.

**Verification:** Static inspection of the historical LDL-C input and summary snapshot construction in index.html, the template in src/clinical-summary.js, and tests/regression.test.mjs. Existing summary tests explicitly assert the empty-value output “Not entered mmol/L”; they do not test invalid and valid historical LDL-C display variants. No application code, test, threshold or clinical rule changed in this audit.

This is not a finding that DLCN or MOH GAC eligibility thresholds are incorrect, and it is not clinical validation or sign-off.


## Integrated copied-summary review — CLN-SUMMARY-002

**Scope:** Static end-to-end review of the clinical summary snapshot assembled in `index.html` and the output template in `src/clinical-summary.js`, including patient inputs, calculated risk/pathway state, FH/DLCN, selected therapy, renal context, triglyceride context and safety notes.

**Result:** No additional confirmed clinical-output defect was established in this pass beyond the validation-state presentation issues already recorded under CLN-INPUT-001 (TG) and CLN-SUMMARY-001 (historical LDL-C). The summary carries distinct patient-input and calculated-assessment sections, records the source of CrCl when available, and includes pathway notes/safety warnings. This is a static code review, not proof that every possible live UI state maps correctly to the copied output.

**Verification gap:** The current regression coverage tests the summary builder's line formatting and selected individual output behaviors, but does not constitute exhaustive end-to-end state-to-summary coverage across every pathway transition and combination. Recommend a future integration test matrix covering representative ASCVD, FH/DLCN, DM/CKD/dialysis, statin/ezetimibe, renal and TG states, including transitions between them. Existing documented defects should be addressed with focused regression tests. No app code or tests changed in this review.

**Disposition:** No new hazard classification or clinical rule change. Retain the previously logged summary defects as open remediation items. Independent clinical review and real-world workflow testing remain outstanding.


## v2.0.0 release control reconciliation (9 December 2026)

| Hazard scenario | Implemented v2.0.0 software control | Recorded verification evidence | Residual / independent action |
|---|---|---|---|
| Inapplicable SG-FRS output remains visible after a higher-risk exclusion is selected | Semantic `[hidden]` enforcement and pathway-driven disclosure state | Static regression and Chromium pathway checks | Confirm all overlapping conditions and copied summaries with independent clinical review |
| Sticky header obscures controls at short viewport height or high zoom | Responsive CSS and height-aware sticky-header behaviour, including un-sticking at viewport heights ≤440 CSS px | `tests/header-layout.mjs` viewport matrix and Chromium checks | Manual keyboard/touch/zoom acceptance across actual devices remains required |
| DM-specific risk factor state fails to activate or incorrectly clears DM exclusion | Explicit ownership-aware transition in `src/dm-risk-factor-state.js`; FH-risk DM synchronization | Pure transition tests and Chromium interaction checks | Independent clinician review of ACE DM modifier interpretation remains outstanding |
| Dialysis-dependent CKD is treated as ordinary non-dialysis CrCl | Dialysis/CKD state transition and CrCl context suppression | Unit/regression tests and browser pathway checks | Independent renal pharmacist/clinician review of exact product information remains outstanding |
| Confirmed FH is double-counted through redundant DLCN scoring or FH target is lost | FH assessment/disclosure state and pathway separation | Regression and browser FH scenarios | Independent FH pathway and target review remains outstanding |

The above are software control descriptions. Control effectiveness, clinical acceptability and residual-risk acceptance have not been independently established. The release and post-release CI evidence is recorded against exact commits in [validation](./validation.md).


## Historical disposition update — 12 December 2026

The earlier TG and historical LDL-C copied-summary findings under CLN-INPUT-001 and CLN-SUMMARY-001 are historical findings. Current `src/clinical-summary.js` validates these measurements before adding units; regression tests cover empty, invalid and valid values. The separate TG input-range specification gap remains open for local laboratory/clinical-owner confirmation. PR #225's DLCN hidden historical LDL precedence and shared-age `aria-invalid` defects are corrected in beta with regression/browser coverage; manual accessibility and clinical-owner checks remain. PR #228 strengthens the same-URL service-worker upgrade test only and does not change clinical code. These dispositions do not constitute independent clinical validation or risk acceptance.

## Current disposition update — 13 December 2026

**Code-bearing beta baseline reviewed:** `a1d32bdeabfa339643601030d578aebf1f2aaa5c` (before the documentation-only audit record PR #268).

- **Statin–fenofibrate interaction hazard:** ACE Supplement 1 Table 3 requires myopathy monitoring and a maximum rosuvastatin dose of 10 mg/day with fenofibrate. The earlier beta helper omitted the numeric ceiling and regression assertions incorrectly stated that fenofibrate was monitor-only. PR #266 restored the rosuvastatin-specific 10 mg/day dose rule, corrected TG guidance and replaced the false assertions. The direct interaction tests and current-regimen/proposed-dose pathways are covered by the shared rule.
- **PWA upgrade verification hazard:** the service-worker upgrade test expected v123/v122 while the production worker was v132/retiring v131. PR #267 made the test derive current and retired cache namespaces from `sw.js`; the Chromium test now verifies the actual v121-to-v132 same-URL upgrade and retirement of v116/v121/v131 caches.
- **Dialysis pathway:** the dialysis-dependent state suppresses routine new statin and fibrate selection. Dialysis-specific helper dose options are not exposed as routine prescribing choices through this gate. Existing regimens remain subject to specialist review; this does not establish a dialysis dose recommendation.
- **Residual clinical hazards:** no structured ACE Figure 6 muscle-symptom/CK pathway or full statin-intolerance assessment; no structured hepatic laboratory or pregnancy/preconception/breastfeeding state; DM modifiers remain aggregate; CKD diagnosis remains clinician-attested rather than derived from persistent eGFR/ACR; and the interaction checker is selected ACE Table 3 guidance rather than a comprehensive DDI service.

The code-bearing beta baseline passed 385/385 Node tests and Chromium responsive/mobile/browser/service-worker/axe workflows; CodeQL, same-repository source policy and Cloudflare Pages checks also passed. The project owner reports successful manual laptop, iPad and mobile functional checks. These are software verification and owner-reported usability checks only. The preliminary hazard analysis remains open; independent clinical/pharmacist review, formal residual-risk acceptance, regulatory assessment and security assessment are not complete. These limitations remain explicit and no independent clinical validation is claimed.
