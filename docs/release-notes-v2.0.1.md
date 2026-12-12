# v2.0.1 — Release candidate

**Status:** Candidate — not published.

**Application version:** v2.0.1  
**Service-worker cache:** v122 (PR #225 merged into beta; 364/364 Node tests, Chromium DLCN/age/mobile/upgrade/axe checks and Cloudflare preview passed on code-bearing PR #225 head `ffc4d4b8c8bfdb1e3d96fdc3f0a1ea254a0e7ae5`; current beta-head regression/Chromium checks also passed on `bcd550c945b9936fb44249a9ea2c7091ecf3ea0c`)  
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
- **DM risk-factor assessment:** distinguish not assessed, present and assessed-none. Until modifiers are assessed, the DM pathway retains at least moderate-intensity statin guidance but does not assign the lower LDL-C target; a present modifier or CKD selects the more intensive pathway.
- **Feedback endpoint:** enforce JSON content type, a 32 KB streaming request-body limit and no-store response headers. The endpoint remains unauthenticated by design and has no application-level rate limit.
- **Numeric validation:** show age and LDL-C range errors immediately while typing and clear them when corrected; defer manual CrCl range-error announcements until blur. The Cockcroft–Gault subcalculator does not override the shared-age validation state.
- **PWA cache:** bump the app version to v2.0.1 and service-worker cache namespace to v122 so existing clients do not retain stale cache-first JavaScript modules.

## Clinical-source clarification

MOH Circular 53/2025 sets GAC index-referral eligibility for SC/PR patients at LDL-C ≥5.5 mmol/L and requires the test date and objective laboratory report. The published GAC referral wording does not specify an untreated-only result; documented historical/overseas results are accepted. The app therefore keeps GAC referral prompts distinct from DLCN scoring, which continues to use untreated/pre-treatment LDL-C only. Confirm any stricter local interpretation with MOH/GAC before changing this distinction.

## Verification

Earlier PR #194 code-head verification passed on `e74b1c3a9fdc8a70e1db6e80c94f55f2a5d4a0c2` (workflow run 48671432135; 360/360 Node.js tests, Chromium, responsive/mobile and WCAG 2.2 automated checks). The integrated beta candidate at `e7db1a116823ca6b49e6928b07e15d3cf9d6a734` subsequently passed 362/362 Node.js tests and Chromium smoke, including responsive/mobile, existing-client v116-to-v121 service-worker upgrade and WCAG 2.2 automated scan (run [48917828538](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48917828538)); CodeQL (run [48915863763](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48915863763)), beta-source policy (run [48915868003](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/48915868003)) and Cloudflare Pages preview deployment (check [150449239467](https://github.com/stoneaaronstone/sg-frs-2023/runs/150449239467)) also passed. PR #225 was merged into beta and increments the cache namespace to v122. PR #226 subsequently merged documentation-only traceability corrections. The current beta-head 364/364 Node and Chromium workflow passed on `bcd550c945b9936fb44249a9ea2c7091ecf3ea0c` (run 48928815539), and the beta-source policy passed (run 48928815573). CodeQL passed on the preceding code-bearing head `fddaeb6bc75ae12c0e2c50515c7c3e2a3b3efc8c` (run 48926803048); PR #226 changed documentation only. Automated verification establishes tested software behaviour, not clinical validity or WCAG conformance.

## Known limitations

- No independent clinician or pharmacist sign-off has been obtained.
- No structured CK-symptom triage or hepatic contraindication checklist is implemented.
- The older-adult prompt is not a structured frailty, functional-status, life-expectancy or initiation-versus-continuation workflow.
- The interaction checker covers selected ACE Table 3 pairs; it is not a comprehensive medication review.
- The public feedback endpoint has request-size and CORS controls but no rate limiting. Configure a Cloudflare rate-limiting rule before relying on it at public scale.
- This application is not a comprehensive prescribing system and does not replace current ACE guidance, local product information or clinician judgement.

## Publication gate

Do not merge this candidate to main, create the v2.0.1 tag or deploy the release until the release PR has been reviewed and explicitly approved.
