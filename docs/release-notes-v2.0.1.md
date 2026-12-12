# v2.0.1 — Release candidate

**Status:** Candidate — not published.

**Application version:** v2.0.1  
**Service-worker cache:** v123 (candidate branch). PR #225 introduced the production namespace migration from v121 to v122; PR #239 advances it from v122 to v123 for cache-first application changes. The existing-client upgrade test verifies the same /sw.js URL from a synthetic v121 worker to the real v123 worker and retirement of v116/v121/v122 caches. PR #229 reconciled documentation/privacy records. PR #230 corrected treatment-aware LDL/FH alert baseline selection and added regression coverage. Merged beta head: 5b9efc8020f82f6a7f966193a967d448877c88b1. Exact beta head 5b9efc8020f82f6a7f966193a967d448877c88b1 passed promotion checks on 12 December 2026: Node.js regression suite 367/367 (runs 48944509824 and 48944504845); Chromium browser workflow (responsive header, mobile layout, browser smoke, same-URL existing-client v121-to-v122 service-worker upgrade and axe WCAG 2.2 scan; runs 48944509824 and 48944504845); CodeQL Actions and JavaScript/TypeScript (run 48944505584); same-repository beta-source policy (run 48944509776); and Cloudflare Pages deployment (check 150537104262). These are software verification results, not clinical validation, penetration testing, WCAG conformance certification or release approval.
**Release status:** PR review candidate only. No tag, merge to main, production deployment or public release has occurred.

## Summary

This candidate consolidates the pre-release clinical disclosure, medication-safety, feedback-endpoint and input-validation fixes documented in PR #194.

## Changes

- **FH genetic-result provenance:** distinguish not assessed, tested negative and pathogenic/likely pathogenic variant. An unassessed result is no longer represented as a negative genetic test.
- **DLCN LDL input state:** use the historical untreated baseline only when the current LDL-C is marked treated; when marked untreated, use the current LDL-C rather than a hidden historical value. GAC historical-result eligibility remains separate.
- **Age validation accessibility:** an incomplete Cockcroft–Gault form no longer clears the demographics age field's independently managed `aria-invalid` state.
- **Rosuvastatin 40 mg:** show ACE Supplement 1's specialist-supervision and regular renal-function-monitoring reminder for proposed and current 40 mg/day regimens, including the dialysis pathway. This is a caution, not dose authorisation.
- **Clinical summary:** include the FH additional-risk assessment relevant to the FH LDL-C target, selected concomitant medicines and the status/result of the selected ACE Table 3 interaction review.
- **Older-adult and pre-statin safety reminders:** surface age >75 individualisation, hepatic contraindication context and baseline CK >5× ULN investigation reminder in the shared treatment recommendation. These are reminders, not hard-stop rules or structured assessments.
- **DM risk-factor assessment:** distinguish not assessed, present and assessed-none. The complete DM-specific risk-factor prompt is now hidden unless DM is selected; deselecting DM resets the dependent assessment and hides the prompt. Until modifiers are assessed, the DM pathway retains at least moderate-intensity statin guidance but does not assign the lower LDL-C target; a present modifier or CKD selects the more intensive pathway.
- **Feedback endpoint:** enforce JSON content type, a 32 KB streaming request-body limit and no-store response headers. The endpoint remains unauthenticated by design and has no application-level rate limit.
- **Numeric validation:** show age and LDL-C range errors immediately while typing and clear them when corrected; defer manual CrCl range-error announcements until blur. The Cockcroft–Gault subcalculator does not override the shared-age validation state.
- **PWA cache:** bump the app version to v2.0.1 and service-worker cache namespace to v123 so existing clients do not retain stale cache-first JavaScript modules.

## Clinical-source clarification

MOH Circular 53/2025 sets GAC index-referral eligibility for SC/PR patients at LDL-C ≥5.5 mmol/L and requires the test date and objective laboratory report. The published GAC referral wording does not specify an untreated-only result; documented historical/overseas results are accepted. The app therefore keeps GAC referral prompts distinct from DLCN scoring, which continues to use untreated/pre-treatment LDL-C only. Confirm any stricter local interpretation with MOH/GAC before changing this distinction.

## Verification

Earlier PR #194 and beta baseline results are historical and apply only to their stated commits. PR #225 merged the production v121→v122 cache namespace migration. PR #226 and PR #227 reconciled clinical traceability and candidate/release records. PR #228 corrected the service-worker upgrade test to use the same production /sw.js URL for the synthetic v121 and real v122 workers; it merged into beta at 93f07448c7b06ca81cb48262d0c1f33ef3a2f695. PR #229 reconciled documentation/privacy records. PR #230 corrected treatment-aware LDL/FH alert baseline selection. The current merged beta head is 5b9efc8020f82f6a7f966193a967d448877c88b1. Exact beta head 5b9efc8020f82f6a7f966193a967d448877c88b1 passed promotion checks on 12 December 2026: Node.js regression suite 367/367 (runs 48944509824 and 48944504845); Chromium browser workflow (responsive header, mobile layout, browser smoke, same-URL existing-client v121-to-v122 service-worker upgrade and axe WCAG 2.2 scan; runs 48944509824 and 48944504845); CodeQL Actions and JavaScript/TypeScript (run 48944505584); same-repository beta-source policy (run 48944509776); and Cloudflare Pages deployment (check 150537104262). These are software verification results, not clinical validation, penetration testing, WCAG conformance certification or release approval. Automated verification establishes tested software behaviour, not clinical validity or WCAG conformance.

## Known limitations

- No independent clinician or pharmacist sign-off has been obtained.
- No structured CK-symptom triage or hepatic contraindication checklist is implemented.
- The older-adult prompt is not a structured frailty, functional-status, life-expectancy or initiation-versus-continuation workflow.
- The interaction checker covers selected ACE Table 3 pairs; it is not a comprehensive medication review.
- The public feedback endpoint has request-size and CORS controls but no rate limiting. Configure a Cloudflare rate-limiting rule before relying on it at public scale.
- This application is not a comprehensive prescribing system and does not replace current ACE guidance, local product information or clinician judgement.

## Publication gate

Do not merge this candidate to main, create the v2.0.1 tag or deploy the release until the release PR has been reviewed and explicitly approved.


The v2.0.1 candidate remains unpublished. PR #204 is open for review only; do not merge, tag or deploy until the complete clinical traceability, privacy/security and release-governance gates are satisfied and explicitly approved.