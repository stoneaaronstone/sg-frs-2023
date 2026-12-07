(function (root) {
  "use strict";

  function resolve({
    ascvdSelected,
    fhSelected,
    fhAssessmentStatus = "pending",
    possibleOrHigherFH,
    diabetesSelected,
    ckdSelected,
    dialysisSelected
  } = {}) {
    // Preserve the app's canonical FH flag and existing pending-assessment semantics.
    const confirmedFH = Boolean(fhSelected);
    const fhAssessmentPending = !confirmedFH
      && fhAssessmentStatus === "pending"
      && Boolean(possibleOrHigherFH);

    return Object.freeze({
      fhAssessmentPending,
      sgFrsNotApplicable: Boolean(
        ascvdSelected
        || confirmedFH
        || fhAssessmentPending
        || diabetesSelected
        || ckdSelected
        || dialysisSelected
      )
    });
  }

  root.SgFrsApplicabilityResolver = Object.freeze({ resolve });
})(typeof window !== "undefined" ? window : globalThis);
