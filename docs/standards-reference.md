# Standards and regulatory-reference register

**Document version:** 1.0  
**Document owner:** Project maintainer  
**Last reviewed:** 9 December 2026  
**Application baseline:** v2.0.0 release candidate (9 December 2026; pending publication)  
**Status:** reference register only; no conformity assessment performed

## 1. Purpose

This register identifies external standards and regulatory material that can inform good engineering practice for software used in a healthcare context. It does not determine whether SG-FRS-2023 is a medical device or software as a medical device (SaMD), and it does not claim compliance, certification, registration or regulatory approval.

The standards themselves are copyrighted publications. This register relies on public catalogue descriptions and HSA's public recognised-standards page; it is not a substitute for obtaining and reviewing the applicable full standards.

## 2. Singapore regulatory context

The Health Sciences Authority (HSA) publishes a list of recognised standards for medical devices. Its public page states that Singapore Standards are nationally recognised consensus documents and that manufacturers may use the listed recognised standards to demonstrate conformity to the Essential Principles of Safety and Performance of Medical Devices, where applicable.

The current HSA page identifies **SS ISO 14971:2020** under Risk Management and **SS IEC 62366-1 (+A1):2018** under usability engineering. It also lists **SS ISO 13485:2016 (2021)** for quality management systems. The public list reviewed on 7 December 2026 does not list IEC 62304 in its table; do not describe IEC 62304 as HSA-recognised on the basis of this register.

HSA source: [Standards for Medical Devices](https://www.hsa.gov.sg/medical-devices/tools-and-resources/standards-for-medical-devices) (page states last updated 10 June 2026; accessed 7 December 2026).

## 3. Reference register

| Reference | Scope relevant to this project | Public status / local context | How this project uses it |
|---|---|---|---|
| IEC 62304:2006 + AMD1:2015 | Medical-device software lifecycle processes | IEC catalogue identifies the consolidated edition as valid; Singapore Standards eShop lists SS IEC 62304:2025 adoption | Lifecycle/process benchmark for requirements, architecture, verification, maintenance and configuration records; no conformity claim |
| ISO 14971:2019 | Medical-device risk-management process across the lifecycle | HSA lists SS ISO 14971:2020; Singapore Standards eShop lists SS ISO 14971:2020(2025), confirmed without changes | Risk-management concepts for hazard identification, risk evaluation, controls, verification and post-release monitoring; no completed risk-management process claimed |
| ISO/TR 24971:2020 | Guidance on applying ISO 14971 | Singapore Standards eShop lists TR ISO/TR 24971:2020(2025) as current | Supporting guidance for developing and maintaining a risk-management process; not a certification standard |
| IEC 62366-1:2015 + A1:2020 | Usability engineering for medical devices | HSA lists SS IEC 62366-1 (+A1):2018 | Reference for use-related risk and usability evaluation; no formal usability-engineering file or conformance claim |
| ISO 13485:2016 | Medical-device quality-management systems | HSA lists SS ISO 13485:2016 (2021) | Context for controlled processes and quality systems; no QMS implementation or certification claimed |

Public catalogue references:
- [IEC 62304 — IEC Webstore](https://webstore.iec.ch/en/publication/6792)
- [ISO 14971:2019 — ISO](https://www.iso.org/standard/14971)
- [SS ISO 14971:2020(2025) — Singapore Standards eShop](https://www.singaporestandardseshop.sg/Product/SSPdtDetail/1e9b9151-7c47-4b58-8f6c-43f9d9f012e8)
- [TR ISO/TR 24971:2020(2025) — Singapore Standards eShop](https://www.singaporestandardseshop.sg/Product/SSPdtDetail/4c5dfb83-118f-4fdb-ae36-58d9383eb349)

## 4. Applicability boundary

These standards are designed for medical-device manufacturers and regulated lifecycle contexts. Whether any particular standard or regulatory obligation applies to this project depends on intended purpose, claims, distribution, jurisdiction and formal regulatory classification. This register does not make that determination.

The project currently has no established quality-management system, formal software safety classification, approved risk-acceptability criteria, independent clinical safety officer, formal usability-engineering process, independent verification authority or regulatory submission. The current documentation is a proportionate engineering improvement effort, not a representation that these systems are in place.

## 5. Use in project documentation

- Use IEC 62304 concepts to improve lifecycle traceability and disciplined software maintenance.
- Use ISO 14971 concepts to structure hazard analysis, risk evaluation, risk controls and monitoring.
- Use IEC 62366-1 concepts to identify use-related hazards and plan usability evaluation.
- Keep software defects, clinical hazards, privacy/security threats and project-management risks distinguishable.
- Do not assign software safety classes, risk acceptability levels or regulatory status without a documented, competent assessment.

## 6. Review triggers

Recheck the HSA recognised-standards page and relevant standards catalogues when the project intended use or distribution changes, before making a regulatory claim, or when this register is used to support a formal regulatory or quality-system assessment.
