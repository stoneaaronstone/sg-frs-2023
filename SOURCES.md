# Sources and clinical reference register

**Project:** SG-FRS-2023 Calculator & ACE Lipid Guide\
**Repository:** https://github.com/stoneaaronstone/sg-frs-2023/\
**Live application:** https://stoneaaronstone.github.io/sg-frs-2023/\
**Register date:** 29 November 2026\
**Public source links rechecked:** 29 November 2026\
**Application source reviewed:** v1.7.26 (maintenance release)\
**Current code-level change:** exact-age synchronisation with SG-FRS age bands; no clinical thresholds or source tables changed in v1.7.26.

This register identifies the principal public references relevant to the
calculator. It is a source map, not a claim of endorsement,
certification, or permission to reproduce protected material. The
application maintainer should keep a version-specific record of which
tables, thresholds, equations and product-information statements are
actually implemented.

## 1. Singapore-modified Framingham Risk Score 2023 (SG-FRS-2023)

**Primary technical report**

Charlie Lim, Saima Hilal, Stefen Ma, Xueling Sim, Tai E Shyong, Teo Yik
Ying, Rob van Dam. *Recalibrated Singapore-modified Framingham Risk
Score 2023 (SG-FRS-2023).* Saw Swee Hock School of Public Health,
National University of Singapore / National University Health System,
with the Ministry of Health, Singapore.

-   [Full SG-FRS-2023 technical report (PDF,
    NUS)](https://bpb-us-w2.wpmucdn.com/blog.nus.edu.sg/dist/4/6173/files/2023/10/2023_Recalibrated_Singapore-Modified_Framingham_Risk_Score_SG-FRS-2023_report.pdf)
-   [ACE-hosted additional resource: SG-FRS-2023 score sheets and
    practice reminders
    (PDF)](https://isomer-user-content.by.gov.sg/68/e6135535-74c7-43aa-b1a9-8a21aae5e675/additional-resource-for-CV-risk-assessment-using-SG-FRS-2023.pdf)
-   [ACE lipid-management guideline
    page](https://www.ace-hta.gov.sg/healthcare-professionals/ace-repository-for-clinical-guidelines/lipid-management-focus-on-cardiovascular-risk/)
-   [MOH Circular No. 88/2023 --- search on MOH
    site](https://www.moh.gov.sg/)

**Relevant application use:** sex- and ethnicity-specific point
allocations and 10-year coronary heart disease risk lookup values. The
ACE companion PDF identifies the score sheets for men and women and
explains the 2023 recalibration.

**Implementation checks to maintain:** document the exact appendix/table
and cell mapping used in code; record whether values are manually
transcribed or algorithmically calculated; retain an independently
checked test set covering every sex/ethnicity/risk-table combination.

**Rights note:** The report and its tables are publicly accessible, but
public accessibility is not itself a licence to reproduce the report,
its table presentation, or a substantial compilation. Keep the app's
implementation independently expressed and obtain clarification from the
relevant rights holder about commercial use of the encoded risk-table
data if needed. Do not use the original report's images, layout or prose
without permission.

## 2. ACE Clinical Guideline --- Lipid management: focus on cardiovascular risk

**Current version identified on ACE's official page:** Version 1.1,
published 15 December 2023 and amended 26 June 2025.

-   [Official ACE guideline landing page and version
    history](https://www.ace-hta.gov.sg/healthcare-professionals/ace-repository-for-clinical-guidelines/lipid-management-focus-on-cardiovascular-risk/)
-   [Full ACE Clinical Guideline v1.1
    (PDF)](https://isomer-user-content.by.gov.sg/68/f441c966-179e-4e28-90eb-fdc3f5aa74ad/Lipid%20management%20focus%20on%20cardiovascular%20risk%20(Dec%202023)%20-%20v1.1%20%5BPDF%5D.pdf)
-   [ACE guideline references
    (PDF)](https://isomer-user-content.by.gov.sg/68/38ea8dcc-ef4f-422d-a717-0d4b670d2f9f/Lipid%20management%20focus%20on%20cardiovascular%20risk%20references%20(Dec%202023).pdf)
-   [ACE-hosted SG-FRS-2023 additional resource
    (PDF)](https://isomer-user-content.by.gov.sg/68/e6135535-74c7-43aa-b1a9-8a21aae5e675/additional-resource-for-CV-risk-assessment-using-SG-FRS-2023.pdf)

**Relevant application use:** risk stratification, LDL-C targets,
treatment-intensity considerations, high-risk condition pathways,
FH/CKD/diabetes/ASCVD management prompts, and statin-related cautions.

**Version-control note:** use the ACE landing page as the canonical
version-check location. The page records v1.1 amendments dated 26 June
2025, including updated advice on fenofibrate and statin
co-administration. Do not rely on an older saved PDF if ACE has since
published a newer version.

**Rights note:** Cite the guideline and independently implement its
clinical recommendations. Do not assume the public PDF grants permission
to reproduce its prose, figures, page design or tables. Check ACE's
applicable website/document terms before reproducing material.

## 3. Familial hypercholesterolaemia --- Dutch Lipid Clinic Network (DLCN) criteria

The DLCN score is a published diagnostic framework. The following
accessible clinical references reproduce or describe the criteria:

-   [2019 ESC/EAS Guidelines for the management of dyslipidaemias
    (European Heart Journal)](https://doi.org/10.1093/eurheartj/ehz455)
-   [European Atherosclerosis Society consensus statement on familial
    hypercholesterolaemia (full text, PubMed
    Central)](https://pmc.ncbi.nlm.nih.gov/articles/pmid/23956253/)
-   [Singapore/Asian-population diagnostic performance paper (PubMed
    Central)](https://pmc.ncbi.nlm.nih.gov/articles/PMC5644062/)

**Relevant application use:** point allocation across family history,
personal clinical history, physical findings, untreated LDL-C and
pathogenic genetic findings, and interpretation of the total score.

**Implementation checks to maintain:** award only the highest applicable
score within each DLCN group; distinguish pathogenic/likely pathogenic
findings from variants of uncertain significance; document whether LDL-C
is untreated; verify the exact category boundaries and any app-specific
routing separately from the formal score classification.

### Singapore National Familial Hypercholesterolaemia Genetic Testing Programme

-   [MOH announcement: Launch of National Familial Hypercholesterolaemia Genetic Testing Programme (19 June 2025)](https://www.moh.gov.sg/newsroom/launch-of-national-familial-hypercholesterolaemia-genetic-testing-programme-/)
-   [MOH Circular No. 36/2025 and Annex C: GAC clinical workflow (PDF)](https://isomer-user-content.by.gov.sg/7/d2fd0e28-132d-47f3-8c48-6c0edbfacf96/MOH%20Cir%2036_2025%20Key%20Amendments%20to%20the%20Moratorium%20on%20Genetic%20Testing%20and%20Insurance.pdf)

**Relevant application use:** the national programme's subsidised proband referral criterion is for Singapore Citizens / Permanent Residents with LDL-C ≥5.5 mmol/L. This is distinct from the lower clinical threshold for suspecting FH (>4.9 mmol/L after excluding secondary causes). Historical untreated LDL-C should be supported by an objective laboratory report and clearly documented as pre-treatment.
## 4. Cockcroft--Gault creatinine clearance

Cockcroft DW, Gault MH. *Prediction of creatinine clearance from serum
creatinine.* Nephron. 1976;16(1):31--41. DOI: 10.1159/000180580. PMID:
1244564.

-   [PubMed record and DOI](https://pubmed.ncbi.nlm.nih.gov/1244564/)
-   [Publisher DOI landing page](https://doi.org/10.1159/000180580)

**Relevant application use:** estimated creatinine clearance using age,
body weight, serum creatinine and the sex adjustment described in the
original equation.

**Implementation checks to maintain:** document the weight convention
used; document serum-creatinine unit conversion; preserve adequate
internal precision; test values immediately below, at and above every
downstream renal-dose threshold. The equation estimates creatinine
clearance and should not be labelled as eGFR.

## 5. Rosuvastatin --- Singapore product information

Use Singapore-authorised product information rather than relying solely
on foreign prescribing labels.

-   [Singapore National Drug Formulary --- rosuvastatin
    overview](https://www.ndf.gov.sg/about-drugs/active-ingredient/m00946/)
-   [Crestor 10 mg Singapore product-information
    page](https://www.ndf.gov.sg/about-drugs/product-information/sin12158p/)
-   [HSA Infosearch --- official source for registered product package
    inserts and patient information
    leaflets](https://eservice.hsa.gov.sg/)

The National Drug Formulary states that its clinical/product information
is drawn from the relevant package insert or patient information leaflet
available through HSA Infosearch. Select the exact product/strength used
by the app and verify the current Singapore insert.

**Relevant application use:** renal impairment restrictions,
starting-dose considerations, Asian-patient dosing statements,
contraindications and precautions.

**Implementation checks to maintain:** record the exact product name,
registration number, manufacturer, insert revision/date, and section
supporting each statement. Reconcile product-specific instructions with
ACE recommendations; where they differ, explain which source the app
follows and why.

## 6. HSA regulatory guidance --- SaMD and CDSS

-   [HSA guidance documents for medical devices --- official
    index](https://www.hsa.gov.sg/medical-devices/guidance-documents/)
-   [GL-07 Revision 2, July 2025 --- Guidelines on Risk Classification
    of Software as a Medical Device (SaMD) and Qualification of Clinical
    Decision Support Software (CDSS)
    (PDF)](https://isomer-user-content.by.gov.sg/409/ae814059-a3ff-4ce3-8192-4534a43ddc6f/gl-07-r2-guidelines-risk-classification-samd-cdss-%282025-jul%29-pub.pdf)
-   [HSA announcement dated 21 July 2025 describing the GL-07
    update](https://www.hsa.gov.sg/announcements/update-for-guidelines-on-risk-classification-of-samd-and-qualification-of-clinical-decision-support-software--cdss-/)

**Project use:** assess the app's actual intended purpose, functionality
and outputs against current HSA criteria. The HSA guideline includes an
additional criterion concerning CDSS outputs/recommendations being
solely based on established clinical guidelines.

**Status:** This reference is not a classification decision for this
app. Obtain HSA's written view if the regulatory status is uncertain
before commercial distribution.

## 7. Privacy and hosting references

-   [GitHub Pages documentation](https://docs.github.com/en/pages)
-   [GitHub Privacy
    Statement](https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement)
-   [Singapore Personal Data Protection
    Commission](https://www.pdpc.gov.sg/)
-   [Singapore PDPA --- Personal Data Protection Act 2012 (Singapore
    Statutes Online)](https://sso.agc.gov.sg/Act/PDPA2012)

The web app's privacy notice is published separately at:

**https://stoneaaronstone.github.io/sg-frs-2023/privacy.html**

The policy file is present in the repository. Confirm the deployed
page after each GitHub Pages publication. Update it if the hosting path
or repository name changes. If analytics, advertising, crash reporting, accounts,
cloud sync or an Android wrapper are added, revise the policy and the
relevant store disclosures before release.

## 8. Copyright, permissions and source-use record

Useful starting points:

-   [Singapore Copyright Act 2021](https://sso.agc.gov.sg/Act/CA2021)
-   [Intellectual Property Office of Singapore
    (IPOS)](https://www.ipos.gov.sg/)
-   [ACE official website](https://www.ace-hta.gov.sg/)
-   [HSA official website](https://www.hsa.gov.sg/)

Keep a separate record of permission/licence questions. A link to a
public source is a citation, not a licence.

  -----------------------------------------------------------------------
  Material                Public source           Rights / permission
                          identified              status
  ----------------------- ----------------------- -----------------------
  SG-FRS-2023 report and  NUS technical report    Publicly accessible;
  risk-table data         and ACE companion PDF   confirm rights/terms
                          above                   for commercial reuse of
                                                  encoded table data

  ACE guideline text,     ACE official guideline  Publicly accessible; do
  figures and tables      page and PDF above      not reproduce protected
                                                  expression or figures
                                                  without checking terms

  DLCN criteria           ESC/EAS and EAS         Cite source; maintain
                          clinical references     independent
                          above                   implementation; check
                                                  reuse terms for copied
                                                  tables

  Cockcroft--Gault        PubMed / DOI above      Cite original
  equation                                        publication; do not
                                                  reproduce article text

  Rosuvastatin product    NDF and HSA Infosearch  Use exact current
  information             above                   Singapore product
                                                  insert; check
                                                  applicable
                                                  product-information
                                                  terms

  HSA GL-07               HSA official index and  Regulatory reference;
                          PDF above               do not imply HSA
                                                  endorsement or
                                                  classification
  -----------------------------------------------------------------------

## 9. Source-to-code verification log

Update this table whenever a source or encoded rule changes. Add exact
file/function names and test evidence; do not mark a source as
clinically validated merely because its URL has been added here.

  ------------------------------------------------------------------------------------
  Date        App version Source/version     Code area /  Reviewer    Verification
                                             rule                     evidence
  ----------- ----------- ------------------ ------------ ----------- ----------------
  29 Nov 2026 v1.7.25 ACE v1.1;       FH risk      Pending     Static source
              maintenance MOH FH GAC       assessment,   named       review only;
              release    programme        DLCN routing, clinician   no browser or
                         and Singapore    statin dose   review      clinical
                         product info     reference                 validation
  ------------------------------------------------------------------------------------

**Important:** the live GitHub `main` branch should be checked before
treating any version number in this register as the currently deployed
release. The register date is the requested project snapshot date; the
public links were rechecked on 29 November 2026.
