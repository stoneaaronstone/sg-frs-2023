# Changelog

## v2.0.1 — release candidate (not published)

**Status:** Candidate on `beta`; PR [#204](https://github.com/stoneaaronstone/sg-frs-2023/pull/204) remains open for review. No v2.0.1 tag, merge to `main` or public release has been made.  
**Service-worker cache:** v123

### What's new

v2.0.1 focuses on making the existing clinical workflows clearer, more consistent and easier to use—particularly on mobile—while tightening selected clinical-input and medicine-safety prompts.

- **Clearer FH assessment:** genetic testing is represented as not assessed, negative or pathogenic/likely pathogenic. DLCN interpretation now follows the current LDL-C treatment state: a current untreated result takes precedence, while a historical untreated result is used when the current result is treated. GAC eligibility remains a separate assessment.
- **More deliberate diabetes workflow:** DM-specific risk factors have three explicit states—Not assessed, Present and Assessed — none identified. The assessment is displayed only when DM is selected and resets when DM is deselected. An unassessed modifier is not treated as absent.
- **Improved LDL-C and CrCl input feedback:** age and LDL-C range errors appear while typing and clear when corrected. CrCl range announcements are deferred until blur, and the shared age field retains ownership of its validation state.
- **More useful treatment-safety prompts:** selected ACE reminders cover older-adult individualisation, hepatic contraindication context, baseline CK investigation, rosuvastatin 40 mg specialist supervision and renal monitoring, and ezetimibe use with statins / hepatic impairment.
- **More precise renal and triglyceride guidance:** fenofibrate wording distinguishes standard and formulation-specific low-dose products at CrCl 30–59; selected pitavastatin and fenofibrate renal pathways, severe-TG assessment and dialysis routing have been reviewed.
- **Mobile and disclosure refinements:** the demographics guidance aligns consistently, mobile spacing in LDL-C and CrCl sections is tightened, and DM-specific guidance appears in context rather than at the end of the card.
- **More dependable PWA updates:** the service-worker namespace is v123. The existing-client upgrade test checks the same `/sw.js` URL, controller takeover, retirement of prior caches and automatic reload.
- **Feedback endpoint hardening:** JSON content type, a streaming 32 KB request-body limit, no-store response headers, origin checks and a honeypot are enforced. A Cloudflare Durable Object now limits each client IP to five accepted submissions in a rolling 10-minute window; the endpoint fails closed if the limiter is unavailable.

### Verification

The latest beta head `0fb7f39166dc024954eedf12ae91512d452a843f` passed its recorded regression workflows (runs [48978648090](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48978648090) and [48977767050](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48977767050)). The PR #240 merge checks also passed regression and Chromium smoke workflows (runs [48977604709](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48977604709) and [48977601015](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48977601015)).

These are software verification results, not independent clinical validation, clinician/pharmacist sign-off, penetration testing, security certification or WCAG conformance. See [verification and validation](./docs/validation.md).

### Outstanding release limitations

- No independent clinician or pharmacist sign-off has been obtained.
- The feedback endpoint remains unauthenticated and its rate limit is not comprehensive DDoS protection; shared public IPs share the same allowance and distributed requests can use multiple IPs.
- The selected interaction checker is not a comprehensive medication review.
- Several clinical contexts remain prompts rather than structured assessments; see the candidate notes and risk register.
- The candidate must not be merged, tagged or published until the clinical, security/privacy and release-governance gates are explicitly accepted.

## v2.0.0 — 9 December 2026 (published)

The published v2.0.0 release established the current responsive interface and modular clinical-decision architecture. It preserved the existing SG-FRS scoring formula.

- Reworked the responsive header, toolbar, summary card, reading column, card alignment and Light / Dark / Auto themes.
- Consolidated clinical calculations, pathway resolvers, state transitions, view models, medication-safety prompts and summaries into focused JavaScript modules under `src/`, while retaining DOM orchestration in `index.html`.
- Improved selected FH, diabetes, dialysis/CKD, statin-intensity, treatment-state and age-input workflows.
- Updated PWA metadata and app-shell caching.
- Expanded regression, browser, responsive and accessibility checks and formalised the project's clinical, privacy, risk and release documentation.

See the [published v2.0.0 release notes](./docs/release-notes-v2.0.0.md) and [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v2.0.0).

## Post-release maintenance included in v2.0.0

The following changes were merged after v2.0.0 publication but before the current v2.0.1 candidate. They are recorded here as maintenance history, not as a separate published release.

- Extracted additional application state, controller, calculator UI, treatment-panel UI and theme/PWA responsibilities into ordered modules under `src/`.
- Consolidated overlapping CSS and improved script-tag parsing tests.
- Continued clinical workflow, input-validation, PWA update, privacy, traceability and regression-test maintenance.

## Earlier releases

- **v1.9.4** — published 6 December 2026. See [release notes](./docs/release-notes-v1.9.4.md).
- **v1.9.3** — published 3 December 2026. See [release notes](./docs/release-notes-v1.9.3.md).

Earlier history is retained in Git tags and GitHub Releases.
