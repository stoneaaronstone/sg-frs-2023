(function (root) {
  "use strict";

  function resolveExclusionStatus({
    ascvdSelected,
    fhSelected,
    fhAssessmentStatus = "pending",
    possibleOrHigherFH,
    diabetesSelected,
    ckdSelected,
    dialysisSelected
  }) {
    const dialysisDependent = Boolean(dialysisSelected);
    const ckdPathway = Boolean(ckdSelected || dialysisDependent);
    const clinicianConfirmedFH = Boolean(fhSelected || fhAssessmentStatus === "diagnosed");
    const fhAssessmentPending = !clinicianConfirmedFH
      && fhAssessmentStatus === "pending"
      && Boolean(possibleOrHigherFH);

    const activeExclusions = [];
    if (ascvdSelected) activeExclusions.push("ASCVD");
    if (clinicianConfirmedFH) activeExclusions.push("FH");
    else if (fhAssessmentPending) activeExclusions.push("FH assessment pending");
    if (diabetesSelected) activeExclusions.push("DM");
    if (ckdPathway) activeExclusions.push("CKD");

    return Object.freeze({
      activeExclusions,
      clinicianConfirmedFH,
      fhAssessmentPending,
      ckdPathway
    });
  }

  root.ExclusionStatusResolver = Object.freeze({ resolveExclusionStatus });
})(typeof window !== "undefined" ? window : globalThis);
