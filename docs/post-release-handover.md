# SG-FRS-2023 v1.9.4 — Post-release readiness and handover

**Report date:** 6 December 2026  
**Repository:** [stoneaaronstone/sg-frs-2023](https://github.com/stoneaaronstone/sg-frs-2023)  
**Published application:** [SG-FRS-2023 v1.9.4](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.4)  
**Live application:** https://stoneaaronstone.github.io/sg-frs-2023/  
**Current main commit at report update:** `1a020197fe622016fd904f3c704ca177225014e2`  
**Status:** Post-release engineering hardening and automated checks are documented. Independent clinical review, pharmacist review, structured manual accessibility/device acceptance and post-adoption monitoring remain outstanding.

## 1. Executive handover

Version 1.9.4 is published and remains the official application release. Subsequent work has hardened and modularised the code, improved selected accessibility behaviours, expanded automated regression coverage, and reconciled the supporting governance and validation documentation. PR #36 added offline-capable inline QR rendering; PR #37 fixed Pages artifact selection on reruns; PR #39 added the in-app feedback footer and synthetic-data-only privacy guidance. These changes did not alter clinical logic.

The repository has repeatable automated checks and a deployment workflow that succeeded from the current main commit. This is a positive engineering baseline, **not evidence that the application is clinically validated, fully accessible, bug-free, suitable for unsupervised use, or formally accepted across devices**.

The project should now move from code-only housekeeping to independent review, structured acceptance and monitored use under an appropriate clinical governance process. Do not make stronger readiness claims until those activities have produced documented evidence.

## 2. Current repository and release state

| Item | Verified state |
|---|---|
| Official application release | v1.9.4; release tag unchanged |
| Current main | `1a020197fe622016fd904f3c704ca177225014e2` |
| Latest merged PR | [#39 — accessible in-app feedback footer](https://github.com/stoneaaronstone/sg-frs-2023/pull/39) |
| Current-main regression workflow | [47647366257](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366257) — Node regression, Chromium smoke and nine-scenario axe scan passed |
| Current-main Pages deployment | [47647366300](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366300) — successful from the same commit |
| PR #39 merge commit | `1a020197fe622016fd904f3c704ca177225014e2` |
| Release | [v1.9.4 GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.4) |

Both post-merge workflow runs above report the exact current main SHA. PR #39 added a feedback footer and service-worker cache update; it did not alter clinical calculations or treatment pathways. The release tag and application version were not changed.

## 3. Engineering work completed

The post-release engineering sequence included the following merged workstreams:

- **Clinical and calculation modularisation:** extraction of SG-FRS calculation/scoring and age-band logic, DLCN scoring, pitavastatin renal rules, rosuvastatin renal guidance, Cockcroft–Gault calculation, statin interactions, statin intensity, ACE lipid targets, triglyceride numeric classification, FH disclosure-state resolution, theme appearance resolution and clinical number formatting.
- **Medication/interface refinements:** standard fenofibrate 100 mg capsule wording/formulation clarification; Cockcroft–Gault calculator collapsed by default and remains optional rather than a treatment gate.
- **Accessibility remediation:** validation errors associated with relevant controls, dynamic invalid-state descriptions and `aria-invalid`, shared age validation feedback, and selected dark-theme contrast/toast corrections.
- **Documentation and governance:** validation evidence, accessibility limitations, preliminary hazard analysis, post-release hardening record and independent clinical/usability review protocol were reconciled across documentation PRs.

The exact reviewed application baseline for the PR #30 accessibility remediation is `db5d8ee108b4cf36fb1d3385931be474de5384ee`. PRs #31–#35 were documentation-only and did not alter application code. PR #36 subsequently changed the Share-dialog QR implementation to inline SVG, without changing clinical logic; PR #37 changed the deployment workflow only. PR #39 subsequently added a feedback footer and service-worker cache update, without changing clinical calculations or treatment pathways. The current main SHA is therefore newer than the PR #30 reviewed application baseline, and the distinct scope of application-code versus documentation/workflow evidence must be preserved.

### Clinical logic preservation notes

The modularisation work was intended to preserve existing calculations, thresholds, routing and boundary behaviour rather than redesign clinical pathways. Specific regression-sensitive behaviours documented during the work include:

- CrCl is optional and non-gating; absence of CrCl must not suppress treatment recommendations. A caveat to check renal function remains appropriate.
- CrCl must not be silently substituted for eGFR.
- Rosuvastatin renal boundaries and dose cap, pitavastatin inclusive renal band, and dialysis-specific handling must remain distinct.
- Fenofibrate guidance is formulation/product-specific; strengths and dosing from one product insert must not be generalised to another.
- TG numeric classification extraction does not itself change treatment routing, secondary-cause review, fibrate selection or escalation wording.

These are implementation-preservation notes, not an independent clinical endorsement of the pathways. Reviewers must compare the live candidate against current authoritative Singapore guidance and exact registered product information.

## 4. Automated verification evidence

### Current main

- Regression workflow [47647366257](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366257): completed successfully on `1a020197fe622016fd904f3c704ca177225014e2`.
- GitHub Pages deployment [47647366300](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366300): completed successfully on the same SHA.

### Recorded test scope

The existing validation record reports 266 Node.js regression tests passing, a successful Chromium browser smoke test, and a nine-scenario axe-core accessibility scan with zero reported violations in those scenarios. The scenarios cover the initial app, LDL-C validation error, dark-theme initial state, each of the four dark-theme risk badges, triglyceride/fibrate decision and Share dialog.

The post-merge workflows on current main completed successfully. Consult the linked workflow run details and the repository validation record for the job-level logs and exact test output. Do not describe this bounded test set as exhaustive.

### What these checks do not establish

Automated tests and axe scans do not establish:
- clinical accuracy or independent clinical validation;
- pharmacist approval of formulation-specific prescribing information;
- WCAG 2.2 AA conformance;
- screen-reader usability, keyboard usability or effective focus management;
- correct behaviour on every browser, operating system, device or installed-PWA state;
- absence of defects, safe real-world adoption or acceptable residual clinical risk.

## 5. Outstanding work — required before stronger readiness claims

### A. Independent clinical review

**Status: Not completed.**

Obtain review from clinicians who were not responsible for implementing the relevant pathways. At minimum, include a Singapore primary-care/family-medicine clinician; consider a second reviewer with lipid, cardiology, endocrinology or renal expertise for complex pathways.

Use synthetic cases and independently calculate expected outcomes. Include SG-FRS table/age/risk boundaries; high-risk exclusions and combinations; FH/DLCN states; LDL-C targets and treatment sequencing; renal boundary, dialysis and missing-CrCl cases; severe hypertriglyceridaemia; and pathway/state transitions.

Record the exact app version and commit, sources and versions reviewed, synthetic case identifiers, expected versus observed results, discrepancies, potential clinical consequence, reviewer role/date and disposition. Sign-off must be limited to the pathways and cases actually reviewed.

### B. Independent pharmacist review

**Status: Not completed.**

Obtain review of exact Singapore product information and local formulary context, especially:
- fenofibrate formulations, strengths, dosing frequency and renal restrictions;
- statin dose limits and renal guidance;
- clinically relevant statin/fibrate combinations, monitoring and interaction caveats;
- distinctions between product-specific instructions and class-level statements.

Record the exact product insert/version/date and the reviewer's findings. Do not treat a general drug reference or one product's insert as proof for another formulation.

### C. Structured desktop/mobile and accessibility acceptance

**Status: Not completed.**

The project owner previously reported exploratory use on Android, iPadOS and Windows. The device models, OS/browser versions, exact scenarios and tested commit were not recorded. This is informal user-reported feedback only; it is not formal structured acceptance and does not prove compatibility or absence of defects.

Run and document a controlled acceptance protocol against the deployed candidate. Record tester, date, exact commit, device model, OS, browser/version, viewport and results. Include:
- keyboard-only navigation, logical order, visible focus, no keyboard trap, dialog Escape/dismissal and focus restoration;
- screen-reader labels, validation messages, live-region announcement quality, dynamic states and dialogs (desktop and mobile pairings);
- 320 CSS-pixel reflow, 200% text resize and 400% zoom;
- touch targets, portrait/landscape, scrolling and responsive layout;
- print, copy, reset, share and error/fallback states;
- installed-PWA offline launch, reconnection, stale-tab behaviour and service-worker update.

Resolve and retest material findings. The nine-scenario axe scan is useful automated evidence but is not a substitute for this work and does not justify a WCAG conformance claim.

### D. Adoption and post-release monitoring

**Status: Framework documented; real-world evidence not yet established.**

Before broader adoption, define an accountable clinical governance owner and an operating process for:
- collecting user feedback and reproducible bug reports;
- triaging clinical, medication, calculation, privacy, accessibility and usability issues;
- recording workarounds, near misses, incidents and potential patient impact;
- urgent escalation, temporary warning/withdrawal or rollback decisions where warranted;
- source surveillance and scheduled review of guideline/product-information changes;
- versioned change control, regression testing and communication of material changes.

Use synthetic data in public issue trackers. Never submit patient names, NRIC/FIN, dates of birth, medical-record numbers, identifiable screenshots or confidential institutional information. Provide an appropriate private route for security or sensitive reports.

No real-world incident-rate dataset is currently available. The preliminary hazard register is an engineering-led hazard-identification aid, not a completed ISO 14971 risk-management file; no numerical likelihood or acceptable residual-risk determination has been established.

## 6. Release and governance position

The appropriate current description is:

> **SG-FRS-2023 v1.9.4 is published, with post-release engineering hardening and automated regression/accessibility checks completed for the documented scenarios. Independent clinical and pharmacist review, structured manual accessibility and device acceptance, and post-adoption monitoring remain outstanding. The application is clinician-facing decision support and does not replace clinical judgement, medication reconciliation, current local guidance or verification of exact product information.**

Do not state that the application is clinically validated, independently reviewed, WCAG-conformant, fully device-tested, bug-free, or approved for autonomous or unsupervised clinical use.

No new application release is proposed by this handover. Keep v1.9.4 as the published release unless a separately reviewed application change warrants a new version.

## 7. Handover checklist

- [x] Official v1.9.4 release published and retained.
- [x] Post-release modularisation and selected UI/accessibility engineering changes merged.
- [x] Regression, Chromium smoke and bounded axe automation present in CI.
- [x] Documentation records the preliminary hazard analysis and independent review protocol.
- [x] Current main regression workflow succeeded.
- [x] Current main GitHub Pages deployment succeeded.
- [ ] Independent clinician review completed and findings dispositioned.
- [ ] Independent pharmacist review completed and findings dispositioned.
- [ ] Structured desktop/mobile acceptance completed and recorded.
- [ ] Manual keyboard, screen-reader, zoom/reflow and installed-PWA testing completed.
- [ ] Clinical governance owner and incident/near-miss escalation process agreed.
- [ ] Adoption feedback and post-release monitoring evidence reviewed.

## 8. Related project records

- [README and current build evidence](../README.md)
- [Validation record](./validation.md)
- [Accessibility audit](./accessibility-audit.md)
- [Preliminary clinical hazard analysis](./clinical-hazard-analysis.md)
- [Independent clinical review and real-world usability plan](./clinical-review-and-usability-plan.md)
- [Post-release hardening evidence](./post-release-hardening.md)
- [Clinical source register](../SOURCES.md)

---

**Handover conclusion:** Engineering hardening has reached a sensible pause point. The next meaningful gate is independent clinical/pharmacist review and structured real-world acceptance—not further refactoring solely to increase the number of modules or tests.


## 9. PR #36–#37 post-release changes and PR #35 documentation close-out

- **PR #36 — offline Share QR:** replaced the remote QR-image request with an inline SVG QR code encoding only the public application URL. The QR was independently decoded during implementation and matched the exact URL. Regression/browser-smoke assertions check that the SVG is present and no third-party QR-provider request is made. The privacy notice was updated; no patient data is encoded and no clinical logic changed.
- **PR #37 — Pages deployment reliability:** gives each upload artifact a unique name based on workflow run ID and attempt, and configures the deploy action to select that exact artifact. This addresses the duplicate `github-pages` artifact ambiguity observed after retries.
- **Post-merge deployment:** [47645685580](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47645685580) succeeded from `edfbf4be0a70699e74d01343b88c470b2b60490b`; artifact `github-pages-47645685580-1` was confirmed.
- **Post-merge regression:** [47645685557](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47645685557) completed successfully: 266 Node tests passed, Chromium smoke passed, and the nine-scenario axe scan passed.

The v1.9.4 release tag remains unchanged. These are post-release hardening/documentation changes, not a new clinical release. PR #35 reconciled this handover and supporting evidence documents after PR #36–#37; its post-merge current-main regression and deployment evidence is recorded in section 2. Independent clinician review, pharmacist review, structured desktop/mobile/manual accessibility acceptance, and post-adoption monitoring remain open.


## 10. Final handover audit — PR #39

- **Current main:** `1a020197fe622016fd904f3c704ca177225014e2`.
- **Latest regression:** [47647366257](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366257) — 266 Node tests passed; Chromium smoke and nine-scenario axe scan passed.
- **Latest deployment:** [47647366300](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47647366300) — successful from the same main commit.
- **Service worker:** cache version v53; app-shell module and static-asset allowlists were checked against the current extracted modules.
- **Feedback route:** public structured issue form linked in-app; synthetic-data-only warning appears in the footer and issue template. Public issue tracker is not a private clinical incident or security channel.
- **Open repository issues:** none at the time of this audit (6 December 2026).
- **Release:** v1.9.4 remains the official published release; no new application release is created by these post-release changes.

### Outstanding external/manual work

Independent clinician review, independent pharmacist review, structured source-derived case review, keyboard-only testing, screen-reader testing, zoom/reflow testing, manual Share-dialog focus/accessibility review, installed-PWA offline/update acceptance on recorded devices, and post-adoption feedback/defect/near-miss monitoring remain open. Exploratory Android, iPadOS and Windows use previously reported by the project owner is informal feedback only. Do not describe the app as clinically validated, WCAG-conformant, formally accepted across devices, defect-free or regulator-approved.


## Latest handover — 6 December 2026, after PR #59

**Repository:** https://github.com/stoneaaronstone/sg-frs-2023  
**Live app:** https://stoneaaronstone.github.io/sg-frs-2023/  
**Current main:** cbe1bcaa20c20c63cf5365f7725322330a0de9d1  
**Official app version:** v1.9.4 (unchanged; no new release created)

### Last completed work

PRs #50–#59 were merged in the latest post-release hardening sequence. The exact change inventory and verification links are in validation.md and post-release-hardening.md. Most recent work:

- #55 live Box A enhancer selection/clearing test: selection changes the borderline 5% pathway discussion; SG-FRS remains 5%.
- #56 DLCN/FH live browser test: incomplete assessment and minimum-known score behaviour.
- #57 rosuvastatin live CrCl test: unknown CrCl remains non-gating; Asian >20 mg caution; CrCl 45 caps at 20 mg; CrCl 15 contraindicates.
- #58 ASCVD subtype gating test: no statin shortlist before subtype classification.
- #59 FH negative-assessment invalidation test: changing untreated LDL-C after a negative assessment resets it to pending and restores the possible-FH pause/review alert.

PR #59 merged at cbe1bcaa20c20c63cf5365f7725322330a0de9d1. PR-head workflow [47664097766](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47664097766) passed: 272 Node tests, Chromium browser smoke and automated WCAG 2.2 scan. Post-merge main workflow [47664219412](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47664219412) also passed all three. Pages deployment [47664219451](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47664219451) succeeded.

### Working rules for the next AI / maintainer

1. Start by fetching current main and checking open PRs and latest Actions runs. Do not assume this handover SHA is still current if new work has happened.
2. Inspect existing implementation and tests before proposing a change. Avoid duplicating coverage already present.
3. Make narrow, auditable changes. Prefer a focused PR over direct commits to main; do not merge unless the owner explicitly asks.
4. Never claim tests pass without checking the exact PR head SHA. After merge, verify the merge commit's regression workflow and Pages deployment separately.
5. Clearly distinguish source-level assertions, Node regression tests, live Chromium interaction tests, axe scans and manual real-device acceptance. A green CI run is not independent clinical validation.
6. Preserve clinical scope and source hierarchy: current Singapore ACE / MOH / Healthier SG guidance first, then exact Singapore product information for formulation-specific dosing. Cite the source and flag ambiguity rather than silently guessing.
7. Preserve the explicit CrCl policy: missing/invalid CrCl is not a gate to usual statin options; show renal eligibility unverified. Enforce known agent-specific restrictions. Do not conflate Cockcroft–Gault CrCl with eGFR/GFR. Keep dialysis separate from non-dialysis CrCl bands.
8. Preserve FH distinctions: DLCN score is not a diagnosis; incomplete domains are unknown, not negative; untreated LDL is required for DLCN LDL points; verified historical LDL can independently support MOH GAC criteria; a negative assessment must be invalidated when relevant inputs change.
9. Preserve SG-FRS distinctions: it estimates 10-year coronary heart disease risk, not total ASCVD/stroke; female and male TC boundary is **≥7.3 mmol/L**; Box A enhancers may influence borderline discussion but must not change the numerical score.
10. Do not bump version, tag, publish a release or claim clinical readiness unless explicitly requested and the relevant gates are actually met.

### Clinical and technical work already reviewed (do not casually reopen)

- SG-FRS score tables / 24,000 encoded combinations and risk boundaries; exact 5%, 10%, 20% bands are already covered.
- Pathway precedence ASCVD > FH/pending possible-or-higher DLCN > DM > CKD > severe LDL > general-population SG-FRS, with dialysis handled separately.
- FH/DLCN scoring groups, incomplete-input handling, clinician diagnosis vs pending vs not-diagnosed, genetic VUS/negative interpretation and GAC ≥5.5 mmol/L distinction from clinical suspicion >4.9 mmol/L.
- Rosuvastatin and pitavastatin renal handling, exact CrCl boundaries, Asian >20 mg rosuvastatin caution and non-gating missing CrCl.
- Fenofibrate formulations are not interchangeable; Singapore ACE / product-specific dose distinctions and monitoring/follow-up prompts are in place.
- TG thresholds and referral language distinguish ACE ≥10 mmol/L assessment from Healthier SG/MOH >10 mmol/L referral.

### Outstanding work / sensible next session

No new defect has been established by the work completed tonight. Do not invent a bug just to keep changing code. Sensible next steps, in order:

- Review whether existing browser tests adequately exercise **FH outcome state transitions** beyond the newly added negative-assessment invalidation case (pending → diagnosed, diagnosed checkbox interactions, negative outcome clearing, and interactions with historical/current LDL changes). Inspect first; avoid duplicates.
- Inspect coverage of **overall pathway precedence and reset/re-entry transitions**; existing precedence tests already cover important combinations, so identify only a demonstrated gap.
- Continue manual acceptance planning: real desktop/mobile layout, keyboard-only and screen-reader flows, zoom/reflow, installed PWA offline/update behaviour, and Share/focus behaviour. Record device/OS/browser and exact SHA.
- Independent clinician/pharmacist review, source-derived case review, security assessment and HSA classification review remain outstanding.

### Scope and assurance

The app is primarily for the owner's personal use and informal testing by a small circle of trusted clinicians, not broad clinical deployment. Do not call it clinically validated, independently reviewed, pharmacist-approved, HSA-approved, WCAG-conformant or defect-free. Maintain visible clinical disclaimers and require independent review before broader clinical reliance.
