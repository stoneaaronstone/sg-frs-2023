# Sources and clinical reference register

This document records the principal publications, equations and
regulatory references used or considered by the SG-FRS Clinical
Calculator.

**Project:** SG-FRS Clinical Calculator\
**Repository:** https://github.com/stoneaaronstone/sg-frs-2023/\
**Live application:** https://stoneaaronstone.github.io/sg-frs-2023/

> This register is a documentation aid, not a claim that every source
> has granted permission to reproduce its content. Record the exact
> edition, URL, access date and application mapping for every source
> actually encoded in a release.

## 1. SG-FRS 2023 cardiovascular risk model

**Source:** Recalibrated Singapore-modified Framingham Risk Score
(SG-FRS), 2023 report/publication.

**Use in application:** - Numerical 10-year coronary heart disease risk
estimates. - Sex-specific risk lookup data and relevant input
categories. - Interpretation of calculated risk categories, where
supported by the cited source.

**Required release documentation:** - Full publication title and author
list. - Journal/report details, publication date and DOI or official
URL. - Exact table/appendix identifiers used. - Whether the app uses
transcribed numerical values, an equation, or another implementation. -
Independent verification record for all encoded cells. - Written
clarification from the relevant rights holder on commercial
implementation of the numerical risk data, if required.

**Rights note:** Individual facts and numerical values are not the same
as the original publication's expression or compilation. Do not assume
that the complete selection or arrangement of a published risk table is
unrestricted. Do not reproduce the original table image, layout or
report text without checking the applicable rights.

**Official source URL:** \[Insert the exact official publication/report
URL\]\
**Accessed:** \[YYYY-MM-DD\]\
**Application version verified against source:** \[Version\]

## 2. ACE lipid management guidance

**Source:** Agency for Care Effectiveness (ACE), Singapore. Lipid
management guidance, including the relevant version of the ACE clinical
guidance used by the application (previously identified in project
documentation as version 1.1).

**Use in application:** - Risk-category-based LDL-C targets and
treatment considerations. - Management pathways for relevant clinical
subgroups. - Relevant treatment-intensity and follow-up reference logic.

**Required release documentation:** - Exact title, version, publication
date and official URL. - Figure, table and recommendation identifiers
encoded. - A source-to-code mapping for each treatment threshold and
pathway. - Date on which the current source was checked. - Confirmation
of the terms/licence applicable to any ACE dataset or material used.

**Rights note:** Independently implementing clinical facts and
recommendations is different from copying ACE's original paragraphs,
figures, table images or document layout. Check ACE's terms and any
dataset-specific licence. A dataset licence should not be assumed to
cover all content on the ACE website or in its PDFs.

**Official source URL:** \[Insert the exact ACE guideline URL\]\
**Accessed:** \[YYYY-MM-DD\]\
**Application version verified against source:** \[Version\]

## 3. Familial hypercholesterolaemia and DLCN criteria

**Source:** Dutch Lipid Clinic Network (DLCN) diagnostic criteria and
any Singapore-specific guidance used by the application.

**Use in application:** - Scoring of relevant family history, clinical
history, physical findings, LDL-C and genetic findings. - Interpretation
of the resulting score category. - Any application routing or prompts
associated with suspected familial hypercholesterolaemia.

**Required release documentation:** - Exact source publication and
official or publisher URL. - Criteria and point allocations
implemented. - Clarification of how untreated versus treated LDL-C is
handled. - Clarification of how genetic variants of uncertain
significance are handled. - Independent test cases for each score band
and pathway.

**Source URL:** \[Insert exact source URL(s)\]\
**Accessed:** \[YYYY-MM-DD\]\
**Application version verified against source:** \[Version\]

## 4. Cockcroft--Gault creatinine clearance

**Source:** Cockcroft DW, Gault MH. Prediction of creatinine clearance
from serum creatinine. Nephron. 1976;16(1):31--41.

**Use in application:** - Creatinine clearance estimation using age,
sex, body weight and serum creatinine. - Unit conversion where serum
creatinine is entered in µmol/L. - Renal-function thresholds used by
downstream reference logic.

**Implementation notes to document:** - Formula and sex factor. - Weight
input and any assumptions about actual, ideal or adjusted body weight. -
Serum creatinine units and conversion factor. - Precision retained
internally versus precision displayed. - Boundary tests immediately
below, at and above each decision threshold.

**DOI / source URL:** \[Insert verified DOI or authoritative source
URL\]\
**Accessed:** \[YYYY-MM-DD\]\
**Application version verified against source:** \[Version\]

## 5. Rosuvastatin prescribing and renal-dose information

**Sources:** Applicable Singapore-authorised rosuvastatin product
information and the ACE guidance relevant to the application's dosing
reference.

**Use in application:** - Renal impairment precautions and dose
limits. - Relevant starting-dose considerations, including Asian-patient
dosing where specified by the applicable source. - Contraindications and
warnings encoded in the application.

**Required release documentation:** - Exact product name, manufacturer
and Singapore product information version/date. - HSA or
manufacturer-approved product information URL. - Exact section/table
supporting each dose statement. - Reconciliation of any differences
between ACE guidance and product-specific prescribing information. -
Independent verification of CrCl boundary behaviour.

**Important:** Do not treat a dose statement from a foreign product
label as automatically equivalent to the Singapore-authorised product
information. Confirm the applicable local product information before
release.

**Official source URL:** \[Insert exact Singapore product-information
URL\]\
**Accessed:** \[YYYY-MM-DD\]\
**Application version verified against source:** \[Version\]

## 6. HSA regulatory guidance

**Source:** Health Sciences Authority (HSA), Singapore. GL-07, *Guidance
on Software Medical Devices*, Revision 2, July 2025.

**Use in project:** - Regulatory assessment of the application's
intended purpose and functionality. - Assessment of whether the software
may qualify as non-medical-device clinical decision-support software or
may be regulated as Software as a Medical Device.

**Official source URL:** \[Insert current HSA GL-07 URL\]\
**Accessed:** \[YYYY-MM-DD\]\
**Regulatory position for this application:** \[Pending / written HSA
response and date\]

**Note:** A general description of the app as a calculator, a disclaimer
or the use of publicly available guidelines does not by itself determine
its regulatory classification. Assess the actual intended purpose,
functionality and outputs against the current HSA guidance.

## 7. Singapore data and copyright references

Record the exact terms applicable to each source used.

-   Singapore Copyright Act 2021.
-   Intellectual Property Office of Singapore (IPOS) copyright guidance.
-   ACE website terms of use.
-   Any applicable Singapore Open Data Licence attached to a specific
    dataset.
-   HSA website terms of use, where HSA materials are used.

**Official URLs:**\
- Singapore Statutes Online: https://sso.agc.gov.sg/\
- IPOS: https://www.ipos.gov.sg/\
- ACE: https://www.ace-hta.gov.sg/\
- HSA: https://www.hsa.gov.sg/

**Rights and permissions log:**

  ---------------------------------------------------------------------------------------
  Source/material    Rights holder  Licence/terms         Permission      Evidence/date
                     or publisher                         status          
  ------------------ -------------- --------------------- --------------- ---------------
  SG-FRS numerical   To confirm     To confirm            Pending         \[Add\]
  risk data                                               clarification   

  ACE guideline      ACE / relevant Check current terms   Do not          \[Add\]
  text/figures       rights holder                        reproduce       
                                                          without         
                                                          checking        

  ACE dataset, if    As identified  Check                 To confirm      \[Add\]
  used               in dataset     dataset-specific                      
                     metadata       licence                               

  DLCN criteria      Verify         To confirm            To confirm      \[Add\]
                     original                                             
                     source and                                           
                     applicable                                           
                     rights                                               

  Cockcroft--Gault   Original       Verify intended use   To document     \[Add\]
  equation           publication                                          

  Rosuvastatin       Relevant       Product-information   To document     \[Add\]
  product            manufacturer / terms                                 
  information        regulator                                            
  ---------------------------------------------------------------------------------------

## 8. Source-to-code change log

Update this section whenever a clinical source or encoded rule changes.

  -------------------------------------------------------------------------------------------------------
  Date             App version   Source/version       Code area           Reviewer        Verification
                                 changed                                                  evidence
  ---------------- ------------- -------------------- ------------------- --------------- ---------------
  \[YYYY-MM-DD\]   \[Version\]   \[Source/version\]   \[File/function\]   \[Name/role\]   \[Test/report
                                                                                          link\]

  -------------------------------------------------------------------------------------------------------

## 9. General source-use principles

1.  Prefer primary publications, official guidelines and current local
    product information.
2.  Record exact versions and access dates.
3.  Cite the source next to the relevant in-app reference or in an
    accessible references section.
4.  Independently implement calculations and write original explanatory
    text.
5.  Do not copy source figures, screenshots, substantial passages or
    distinctive layouts without permission.
6.  Do not imply endorsement by the source organisation.
7.  Recheck sources before each clinical release.
8.  Keep a record of clinical review, test cases and any unresolved
    discrepancies.
