(function (root) {
  "use strict";

  function formatValidatedMeasurement(value, minimum, maximum) {
    const raw = value === null || value === undefined ? "" : String(value).trim();
    if (raw === "" || raw === "Not entered") return "Not entered";
    const numeric = Number(raw);
    if (!Number.isFinite(numeric) || numeric < minimum || numeric > maximum) {
      return "Invalid — correct input";
    }
    return raw + " mmol/L";
  }

  function buildClinicalSummary(snapshot) {
    const patient = snapshot.patient;
    const assessment = snapshot.assessment;
    return [
      `SG-FRS-2023 + ACE Lipid Rx — ${snapshot.appVersion}`,
      `Generated: ${snapshot.generatedAt}`,
      "--- Patient inputs ---",
      `Biological sex: ${patient.biologicalSex}`,
      `Ethnicity: ${patient.ethnicity}`,
      `Current age (shared): ${patient.currentAge}`,
      `Age band: ${patient.ageBand}`,
      `Total cholesterol band: ${patient.totalCholesterolBand}`,
      `HDL-C band: ${patient.hdlBand}`,
      `Smoking status: ${patient.smokingStatus}`,
      `BP treatment: ${patient.bpTreatment}`,
      `Systolic BP band: ${patient.systolicBpBand}`,
      `Measured LDL-C: ${patient.measuredLdl}`,
      `Current lipid-lowering status: ${patient.lipidLoweringStatus}`,
      `Current statin: ${patient.currentStatin}; dose: ${patient.currentStatinDose}`,
      `Current ezetimibe: ${patient.currentEzetimibe}`,
      `High-intensity statin not tolerated / contraindicated: ${patient.highIntensityNotTolerated}`,
      `Adequate treatment trial confirmed: ${patient.adequateTreatmentTrial}`,
      `LDL-C response: ${patient.ldlResponse}`,
      `Untreated LDL-C for DLCN: ${patient.untreatedLdlForDlcn}`,
      `Historical untreated / pre-treatment LDL-C (shared DLCN / GAC input): ${formatValidatedMeasurement(patient.historicalLdl, 0, 20)} | Treated as untreated baseline for DLCN: ${patient.historicalLdlIsUntreatedBaseline} | Objective report verified for GAC: ${patient.historicalGacVerified}`,
      `Current age for FH target: ${patient.fhTargetAge}`,
      `FH family history domain: ${patient.fhFamilyHistory}`,
      `FH clinical history domain: ${patient.fhClinicalHistory}`,
      `FH physical examination domain: ${patient.fhPhysicalExamination}`,
      `FH genetic testing status: ${patient.pathogenicVariant}`,
      `FH target additional-risk assessment: ${patient.fhTargetRiskFactors}`,
      `Statin(s) checked for ACE interactions: ${patient.interactionStatins}`,
      `Concomitant medicines selected for ACE interaction review: ${patient.concomitantMedicines}`,
      `ASCVD: ${patient.ascvd} | Subtype: ${patient.ascvdSubtype} | FH: ${patient.fh} | FH clinical assessment: ${patient.fhAssessment} | DM: ${patient.diabetes} | CKD: ${patient.ckd} | Dialysis: ${patient.dialysis}`,
      `DM-specific additional risk: ${patient.diabetesAdditionalRisk}`,
      `Box A risk enhancers: ${patient.riskEnhancers}`,
      `Secondary causes reviewed: ${patient.secondaryCausesReviewed}`,
      `CrCl: ${patient.crcl}`,
      `Cockcroft–Gault inputs: ${patient.cockcroftGaultInputs}`,
      "--- Calculated assessment ---",
      `10-Year CAD Risk: ${assessment.cadRisk}`,
      `Pathway flags: ${assessment.pathwayFlags}`,
      `ACE pathway: ${assessment.acePathway}`,
      `Guidance: ${assessment.guidance}`,
      `Clinician-entered FH flag: ${assessment.clinicianFhFlag} | DLCN-derived FH flag: ${assessment.dlcnDerivedFhFlag}`,
      `DLCN: ${assessment.dlcn}`,
      `Selected statin: ${assessment.selectedStatin}`,
      `Selected dose: ${assessment.selectedDose}`,
      `Renal safety: ${assessment.renalSafety}`,
      `ACE Table 3 interaction review: ${assessment.interactionGuidance}`,
      `FH / GAC alert:
${assessment.fhGacAlert}`,
      `Triglycerides: ${formatValidatedMeasurement(assessment.triglycerides, 0, 100)} | Sample: ${assessment.triglycerideSample} | CrCl: ${assessment.triglycerideCrcl}`,
      `TG secondary factors reviewed: ${assessment.tgSecondaryFactors}`,
      `TG / fenofibrate assessment: ${assessment.tgAssessment}`,
      "--- Clinical pathway notes and safety warnings ---",
      assessment.clinicalNotes.map(line => `- ${line}`).join("\n") || "- None"
    ].join("\n");
  }

  root.ClinicalSummary = Object.freeze({ buildClinicalSummary });
})(typeof globalThis !== "undefined" ? globalThis : this);
