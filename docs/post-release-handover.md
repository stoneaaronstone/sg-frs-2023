# SG-FRS-2023 v1.9.4 — Post-release readiness and handover

**Report date:** 6 December 2026  
**Repository:** [stoneaaronstone/sg-frs-2023](https://github.com/stoneaaronstone/sg-frs-2023)  
**Published application:** [SG-FRS-2023 v1.9.4](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.4)  
**Live application:** https://stoneaaronstone.github.io/sg-frs-2023/  
**Current main commit at report update:** `edfbf4be0a70699e74d01343b88c470b2b60490b`  
**Status:** Post-release engineering hardening and automated checks are documented. Independent clinical review, pharmacist review, structured manual accessibility/device acceptance and post-adoption monitoring remain outstanding.

## 1. Executive handover

Version 1.9.4 is published and remains the official application release. Subsequent work has hardened and modularised the code, improved selected accessibility behaviours, expanded automated regression coverage, and reconciled the supporting governance and validation documentation. PR #37 is the latest merged workflow-only update. PR #36 added offline-capable inline QR rendering; PR #37 fixed Pages artifact selection on reruns. Neither changes clinical logic.

The repository has repeatable automated checks and a deployment workflow that succeeded from the current main commit. This is a positive engineering baseline, **not evidence that the application is clinically validated, fully accessible, bug-free, suitable for unsupervised use, or formally accepted across devices**.

The project should now move from code-only housekeeping to independent review, structured acceptance and monitored use under an appropriate clinical governance process. Do not make stronger readiness claims until those activities have produced documented evidence.

## 2. Current repository and release state

| Item | Verified state |
|---|---|
| Official application release | v1.9.4; release tag unchanged |
| Current main | `edfbf4be0a70699e74d01343b88c470b2b60490b` |
| Latest merged PR | [#37 — unique Pages artifact names](https://github.com/stoneaaronstone/sg-frs-2023/pull/37) |
| PR #37 merge commit | `edfbf4be0a70699e74d01343b88c470b2b60490b` |
| Current-main regression workflow | [47645685557](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47645685557) — Node passed; Chromium/axe in progress at update time |
| Current-main Pages deployment | [47645685580](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47645685580) — successful; unique artifact confirmed |
| PR #37 CI | [PR #37 checks](https://github.com/stoneaaronstone/sg-frs-2023/pull/37) — passed before merge |
| Release | [v1.9.4 GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.4) |

Both post-merge workflow runs above report the exact current main SHA. The PR #34 change was README-only (one file; three additions and three deletions). The release tag and application version were not changed.

## 3. Engineering work completed

The post-release engineering sequence included the following merged workstreams:

- **Clinical and calculation modularisation:** extraction of SG-FRS calculation/scoring and age-band logic, DLCN scoring, pitavastatin renal rules, rosuvastatin renal guidance, Cockcroft–Gault calculation, statin interactions, statin intensity, ACE lipid targets, triglyceride numeric classification, FH disclosure-state resolution, theme appearance resolution and clinical number formatting.
- **Medication/interface refinements:** standard fenofibrate 100 mg capsule wording/formulation clarification; Cockcroft–Gault calculator collapsed by default and remains optional rather than a treatment gate.
- **Accessibility remediation:** validation errors associated with relevant controls, dynamic invalid-state descriptions and `aria-invalid`, shared age validation feedback, and selected dark-theme contrast/toast corrections.
- **Documentation and governance:** validation evidence, accessibility limitations, preliminary hazard analysis, post-release hardening record and independent clinical/usability review protocol were reconciled across documentation PRs.

The exact reviewed application baseline for the PR #30 accessibility remediation is `db5d8ee108b4cf36fb1d3385931be474de5384ee`. Later PRs #31–#34 were documentation-only and did not alter application code. The current main SHA is therefore newer than the reviewed application baseline, but the distinction between application-code evidence and later documentation commits should be preserved.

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

- Regression workflow [47643423184](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47643423184): completed successfully on `975ea79bb5c6455956236d6c3d3caede654a9219`.
- GitHub Pages deployment [47643423189](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47643423189): completed successfully on the same SHA.
- PR #34 workflow [47643167800](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47643167800): completed successfully on the PR head before merge.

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


## 9. PR #36–#37 post-release changes

- **PR #36 — offline Share QR:** replaced the remote QR-image request with an inline SVG QR code encoding only the public application URL. The QR was independently decoded during implementation and matched the exact URL. Regression/browser-smoke assertions check that the SVG is present and no third-party QR-provider request is made. The privacy notice was updated; no patient data is encoded and no clinical logic changed.
- **PR #37 — Pages deployment reliability:** gives each upload artifact a unique name based on workflow run ID and attempt, and configures the deploy action to select that exact artifact. This addresses the duplicate `github-pages` artifact ambiguity observed after retries.
- **Post-merge deployment:** [47645685580](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47645685580) succeeded from `edfbf4be0a70699e74d01343b88c470b2b60490b`; artifact `github-pages-47645685580-1` was confirmed.
- **Post-merge regression:** [47645685557](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47645685557) had Node tests passed; Chromium smoke and the nine-scenario axe scan were still running when this update was prepared. Refresh after completion.

The v1.9.4 release tag remains unchanged. These are post-release hardening changes, not a new clinical release. Independent clinician review, pharmacist review, structured desktop/mobile/manual accessibility acceptance, and post-adoption monitoring remain open.
