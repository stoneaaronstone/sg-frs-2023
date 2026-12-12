/* Pure LDL workflow visibility and segmented-control view model. DOM updates remain in index.html. */
(function (root) {
  "use strict";

  function resolve({
    rawLdl = "",
    ldlTreatmentStatus = null,
    fhExpanded = false,
    fhSelected = false,
    currentTherapyDuration = null,
    historicalLdlExpanded = false
  } = {}) {
    const raw = String(rawLdl ?? "").trim();
    const value = raw === "" ? null : Number(raw);
    const valid = value !== null && Number.isFinite(value) && value >= 0.2 && value <= 20;

    return Object.freeze({
      ldlValueValid: valid,
      treatmentStatusCardHidden: !(valid || fhExpanded),
      previousUntreatedLdlPanelHidden: !(valid && (ldlTreatmentStatus === "treated" || historicalLdlExpanded)),
      historicalLdlToggleButtonHidden: !(valid && ldlTreatmentStatus === "untreated" && !historicalLdlExpanded),
      openFhAssessmentButtonHidden: Boolean(fhSelected || fhExpanded),
      ldlTreatmentStatusActiveValue: ldlTreatmentStatus,
      currentTherapyDurationActiveValue: currentTherapyDuration
    });
  }

  root.LdlWorkflowViewModel = Object.freeze({ resolve });
})(typeof globalThis !== "undefined" ? globalThis : this);
