# v2.0.1 — Release notes

**Status:** Published on 13 December 2026.  
**Application version:** v2.0.1  
**Release tag:** `v2.0.1` → `59be9e4150fdbe494b35f1c83dec75f19ccb068a` (PR #273 merge commit)  
**Original application-code merge:** PR [#204](https://github.com/stoneaaronstone/sg-frs-2023/pull/204) at `4123419250cf6076ac5d5a4463b356dc567f69c6`  
**PWA first-control fix:** PR [#272](https://github.com/stoneaaronstone/sg-frs-2023/pull/272), promoted through PR [#273](https://github.com/stoneaaronstone/sg-frs-2023/pull/273)  
**Service-worker cache:** v132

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
- Enforces the ACE Supplement 1 Table 3 maximum rosuvastatin dose of 10 mg/day when fenofibrate is co-administered, while retaining the separate gemfibrozil interaction rule.
- Adds an ezetimibe hepatic-safety reminder when ezetimibe is combined with a statin.

These prompts do not replace assessment of the patient's full clinical context, medication list or the current Singapore product information. They are not prescriptions or independent authorisation to use a medicine.

### A smoother mobile experience

- Aligns the Patient Demographics guidance control with the other cards.
- Tightens excess mobile spacing around LDL-C and CrCl inputs and treatment controls.
- Places DM-specific guidance beside the DM selection rather than at the end of the card.
- Shows age and LDL-C range errors while typing and clears them when corrected, while keeping shared validation state consistent.

### More dependable application updates

- Advances the service-worker cache namespace to v132.
- Strengthens the existing-client upgrade test using the same production `/sw.js` URL, checking controller takeover, retirement of earlier caches and automatic reload.
- Fixes first-control handling: `controllerchange` now triggers one guarded page reload whether the service worker takes control for the first time or replaces an existing controller. This keeps the loaded document aligned with the controlled asset cache.
- PR #273 promotes the first-control fix to `main`; it is included in the published v2.0.1 tag.
- Continues regression, Chromium, responsive-layout and automated accessibility checks.

## Feedback endpoint and security boundary

The no-login feedback endpoint validates JSON requests, limits request bodies to 32 KB, applies an origin allowlist and honeypot, and uses a server-side GitHub token to create a public issue. It does not receive calculator inputs or results automatically.

A Cloudflare Durable Object now enforces a limit of five accepted submissions per client IP in a rolling 10-minute window. The Pages Function fails closed with a service-unavailable response if the Durable Object binding, client IP or limiter service is unavailable. This reduces repeated submissions but is not comprehensive DDoS protection; users sharing a public IP share an allowance, and distributed requests can use multiple IPs.

## Verification status

PR #243's feedback rate-limiter changes passed the Node.js regression suite (381 tests) and Chromium browser smoke test. The merge to `beta` also passed the post-merge regression workflow. Cloudflare Pages subsequently deployed the `beta` production build at commit `979b760`.

**Code-bearing verification (13 December 2026):** beta code-bearing baseline `a1d32bdeabfa339643601030d578aebf1f2aaa5c` passed 385/385 Node.js tests, Chromium responsive/mobile/browser checks including the v121-to-v132 same-URL service-worker upgrade and axe WCAG 2.2 scan, CodeQL Actions and JavaScript/TypeScript analysis, same-repository beta-source policy and Cloudflare Pages deployment. Evidence: runs 49079089332, 49079094256, CodeQL run 49079091281, source-policy run 49079094223 and deployment check 150969834160. PR #266 corrected the fenofibrate–rosuvastatin 10 mg/day ceiling; PR #267 corrected service-worker test version drift. PR #272 added first-control reload regression coverage; PR #273 promoted that change to `main`. PR #273's required PR checks passed; post-merge regression and GitHub Pages deployment checks also passed on merge commit `59be9e4150fdbe494b35f1c83dec75f19ccb068a`. These checks are software verification only, not clinical validation or independent approval.

Automated verification demonstrates only the behaviours covered by those tests. It does not establish clinical validity, independent clinician or pharmacist sign-off, security certification, penetration-test completion or WCAG conformance.

## Known limitations

- No independent clinician or pharmacist sign-off has been obtained.
- The feedback endpoint remains unauthenticated; its per-IP rate limit is an abuse-control measure, not comprehensive DDoS protection.
- The interaction checker covers selected ACE Supplement 1 Table 3 pairs; it is not a comprehensive medication review.
- DM risk modifiers are assessed in aggregate rather than as separately captured clinical factors.
- Structured CK-symptom triage, hepatic assessment, pregnancy-status capture, frailty assessment and life-expectancy workflow are not implemented.
- The dialysis pathway suppresses routine new statin and fibrate selection; any pre-existing lipid-lowering regimen in a dialysis-dependent patient requires individualised renal/cardiovascular specialist review. Pitavastatin use with non-dialysis CrCl below 15 mL/min requires product-specific clinical review.
- This is a bounded primary-care reference and decision-support aid, not a comprehensive prescribing system.

## Publication gate

PR #204 was merged to `main` at `4123419250cf6076ac5d5a4463b356dc567f69c6`. On 13 December 2026, the project owner reported successful manual functional checks on laptop, iPad and mobile. Exact device, OS and browser versions and a scenario-by-scenario acceptance log were not captured; this is owner-reported acceptance, not independent usability validation. The `v2.0.1` tag and GitHub Release were published on 13 December 2026. The tag points to the final `main` merge commit `59be9e4150fdbe494b35f1c83dec75f19ccb068a`, which includes the original v2.0.1 application baseline and the subsequent service-worker first-control reload fix. The clinical, privacy/security and governance limitations above remain disclosed; this release does not claim independent clinical validation or formal clinical sign-off.
