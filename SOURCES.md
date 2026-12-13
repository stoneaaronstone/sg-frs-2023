# Clinical source register

**Previous published release baseline:** v2.0.0 (published 9 December 2026; tag `v2.0.0`)  
**Current published release:** v2.0.1 (13 December 2026; [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v2.0.1)); tag target `59be9e4150fdbe494b35f1c83dec75f19ccb068a` (PR #273 merge commit). Original application-code merge: PR #204 at `4123419250cf6076ac5d5a4463b356dc567f69c6`; the release snapshot also includes PR #272's service-worker first-control reload fix, promoted through PR #273.
**Source review date:** 13 December 2026  
**Code-bearing implementation audit baseline:** beta `a1d32bdeabfa339643601030d578aebf1f2aaa5c`; PR #266 restores the ACE fenofibrate–rosuvastatin 10 mg/day ceiling and PR #267 corrects service-worker upgrade-test drift. Exact beta head `a1d32bdeabfa339643601030d578aebf1f2aaa5c` passed promotion checks on 13 December 2026: Node.js regression suite 385/385 (runs 49079089332 and 49079094256); Chromium browser workflow including the same-URL existing-client v121-to-v132 service-worker upgrade and axe WCAG 2.2 scan (same runs); CodeQL Actions and JavaScript/TypeScript (run 49079091281); same-repository beta-source policy (run 49079094223); and Cloudflare Pages deployment (check 150969834160). These are software verification results, not clinical validation, penetration testing, WCAG conformance certification or release approval.  

**Purpose:** identify primary sources for selected SG-FRS-2023 and lipid-management rules. Verify the current published version before clinical use.

**Link verification:** before each release, run `node scripts/check-source-links.mjs` from a network-enabled environment. Check every external link in this register, record the check date, HTTP result and final redirect URL in `docs/validation.md`, and manually review any blocked or ambiguous destination. A URL that merely appears in this file is not verified.  

## Source hierarchy

1. **ACE Clinical Guidance / ACE Clinical Practice Guidelines:** Singapore lipid-management recommendations, targets, risk categories, statin intensity, treatment sequence and renal supplements.
2. **Official SG-FRS-2023 score sheet and derivation/recalibration material:** point assignment, endpoint and population calibration.
3. **MOH and Healthier SG:** national programme eligibility, referral and primary-care protocol context.
4. **NDF Singapore product information:** exact local formulation, strength, contraindication and dosing restrictions.
5. Other professional/peer-reviewed references only where a Singapore primary source does not address the detail; identify them as supporting sources.

Do not silently blend conflicting thresholds. Preserve the distinction between guideline recommendations, subsidy eligibility and product-specific prescribing information.

## Primary Singapore sources

| Topic | Source |
|---|---|
| ACE lipid guidance | [ACE ACG: Lipids](https://www.ace-hta.gov.sg/healthcare-professionals/acg/lipids-title-test/) |
| ACE supplementary materials (Supplement 1: registered lipid-lowering medicines, renal dosing and selected interactions) | [Lipid-lowering medications in Singapore (PDF)](https://isomer-user-content.by.gov.sg/68/17f7697c-001c-455c-9d78-bfb6b417edcd/lipids%20supplementary.pdf) |
| Singapore specialist lipid guideline / DLCN scoring | [AMS CPG Management of Lipids 2023 (PDF, Table 22)](https://www.ams.edu.sg/view-pdf.aspx?file=media%5C7093_fi_79.pdf&ofile=AMS+CPG+Management+of+Lipids_+FINAL.pdf#page=47) |
| SG-FRS-2023 score sheet | [Additional resource for CV risk assessment using SG-FRS-2023 (PDF)](https://isomer-user-content.by.gov.sg/68/3066782b-f70e-42ef-b950-7e53404631c2/additional-resource-for-CV-risk-assessment-using-SG-FRS-2023.pdf) |
| MOH GAC referral criteria | [MOH Circular 53/2025: FH Genetic Testing Service and referral criteria (PDF)](https://isomer-user-content.by.gov.sg/7/89bcba50-139c-4741-88c3-abd6ed3ae8a5/MOH%20Cir%2057_2025%20Annexes%20Key%20Amendments%20to%20the%20Moratorium%20on%20Genetic%20Testing%20and%20Insurance.pdf#page=2) |
| MOH genetic-test subsidy criteria | [MOH: Subsidies for genetic tests](https://www.moh.gov.sg/managing-expenses/schemes-and-subsidies/genetic-testing/subsidies-for-genetic-tests/) |
| Healthier SG lipid protocol | [Primary Care Pages: Lipid disorders](https://www.primarycarepages.sg/healthier-sg/care-protocols/chronic/lipid-disorders) |
| Trolate 100 mg | [NDF product information](https://www.ndf.gov.sg/about-drugs/product-information/sin16947p/) |
| Trolate 300 mg | [NDF product information](https://www.ndf.gov.sg/about-drugs/product-information/sin16946p/) |
| EP-Feno 145 mg | [NDF product information](https://www.ndf.gov.sg/about-drugs/product-information/sin16155p/) |
| Lipanthyl Penta 145 mg | [NDF product information](https://www.ndf.gov.sg/about-drugs/product-information/sin13615p/) |

A minimum known DLCN score ≥3 triggers clinical assessment, not an automatic diagnosis.

## Additional evidence updates (not Singapore guidelines)

- **Inclisiran / ORION-4:** [Novartis topline results announcement, 23 November 2026](https://www.novartis.com/us-en/news/media-releases/twice-yearly-leqvio-inclisiran-reduced-cardiovascular-event-risk-first-outcomes-study-sirna-therapy-ascvd) reports that ORION-4 met its primary endpoint in established ASCVD. Full results are planned for H1 2027; the announcement does not provide the hazard ratio, confidence interval or absolute risk reduction. [National Lipid Association commentary, 23 November 2026](https://www.lipid.org/resource/topline-results-from-orion-4/) also notes the positive topline result and pending full data. These sources update the evidence context after the ACE ACG's 4 August 2026 update; they do not themselves revise Singapore treatment thresholds, product registration or MOH funding criteria.

## Interpretation notes

- ACE Recommendation 2 advises individualising statin treatment in older adults; age >75 alone is not a contraindication, and evidence for intensive primary-prevention lipid lowering after 75 is limited.
- ACE Supplement 1 Table 2 recommends specialist supervision and regular renal-function monitoring with rosuvastatin 40 mg/day; it also lists decompensated cirrhosis / acute liver failure as statin contraindications and advises investigating baseline CK >5× ULN before considering statin initiation.
- Dialysis: ACE ACG states that benefits of initiating statins have not been demonstrated in dialysis-dependent patients. AMS CPG Management of Lipids 2023 Table 20 states that commencement of statin therapy is not recommended in dialysis patients without ASCVD, while statins already being taken at dialysis commencement in patients with ASCVD should be continued. The app suppresses proposed statin options in dialysis and individualises continuation / initiation review.
- SG-FRS estimates 10-year coronary heart disease outcomes (non-fatal MI and coronary death), not total ASCVD or stroke.
- The official SG-FRS total-cholesterol upper band is inclusive at **≥7.3 mmol/L** for both sexes.
- The Singapore AMS CPG Management of Lipids 2023, Table 22, specifies the DLCN untreated LDL-C band **≥8.5 mmol/L = 8 points**; the app's exact 8.50 boundary is aligned with this local source.
- ACE ACG Table 1 classifies pitavastatin 1–4 mg as moderate intensity.
- Inclisiran evidence update: ORION-4 met its primary endpoint according to a 23 November 2026 topline announcement; full results are planned for H1 2027 and quantitative effect estimates are not yet public. Do not repeat the ACE ACG's pre-results 'ongoing trial' status as current, but do not infer a hazard ratio or change Singapore thresholds from topline data alone.
- ACE TG thresholds: >4.5 mmol/L may prompt fibrate consideration after secondary-cause assessment; ≥10 mmol/L is severe and generally warrants specialist assessment.
- MOH Circular 53/2025, paragraphs 9–10, sets GAC index-referral eligibility for SC/PR patients at LDL-C ≥5.5 mmol/L and requires the LDL-C value, test date and objective laboratory report for verification. Annex A-1 footnote 4 accepts documented historical or overseas results. The published referral wording does not specify that the qualifying result must be untreated. The app therefore treats GAC eligibility separately from DLCN scoring: DLCN points require untreated/pre-treatment LDL-C, while GAC referral may use a current qualifying result or a documented historical result. This distinction is not a clinical FH diagnosis and should be confirmed with MOH/GAC if a stricter untreated-only referral policy is intended.
- The cited NDF fenofibrate product information lists severe chronic kidney disease as a contraindication. Do not state that every cited insert explicitly names dialysis itself as a contraindication; dialysis-dependent patients require individual specialist assessment.

## Source maintenance

For each clinical rule change, record source URL, title, version/last-updated date, relevant table/section, date checked, implemented rule and regression cases. Recheck links before release. If an official source is unavailable, document the limitation rather than silently substituting an outdated indexed copy.


**13 December 2026 interaction correction:** ACE Supplement 1, *Lipid-lowering medications in Singapore*, Supplement 1 Table 3 (PDF page 17) specifies myopathy monitoring with fenofibrate and a maximum rosuvastatin dose of 10 mg/day. This is implemented in `src/statin-interactions.js` and verified by `tests/statin-interactions.test.mjs` after PR #266. The rule is rosuvastatin-specific; it is not a blanket 10 mg ceiling for every statin used with fenofibrate.
