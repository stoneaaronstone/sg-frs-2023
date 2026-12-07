(function (root) {
  "use strict";

  // Resolve only pathway precedence. Target selection, clinical wording and
  // presentation remain with the application renderer.
  function resolveLipidPathway(input = {}) {
    const ascvd = Boolean(input.ascvd);
    const fh = Boolean(input.fh);
    const dm = Boolean(input.dm);
    const ckd = Boolean(input.ckd);
    const severeLdl = Boolean(input.severeLdl);
    const scoreReady = Boolean(input.scoreReady);
    const numericRisk = input.numericRisk;

    let pathway = "SG-FRS";
    if (ascvd) {
      pathway = "ASCVD";
    } else if (fh) {
      pathway = input.fhAssessmentPending ? "Possible / suspected FH" : "FH";
    } else if (dm) {
      pathway = "DM";
    } else if (ckd) {
      pathway = "CKD";
    } else if (severeLdl) {
      pathway = "LDL-C >4.9";
    } else if (!scoreReady) {
      pathway = "Incomplete";
    } else if (numericRisk > 20) {
      pathway = "SG-FRS >20%";
    } else if (numericRisk >= 10) {
      pathway = "SG-FRS 10–20%";
    } else if (numericRisk >= 5) {
      pathway = "SG-FRS 5–<10%";
    } else {
      pathway = "SG-FRS <5%";
    }

    return Object.freeze({
      pathway,
      recommendationReady: Boolean(ascvd || fh || dm || ckd || severeLdl || scoreReady)
    });
  }

  root.LipidPathwayResolver = Object.freeze({ resolveLipidPathway });
})(typeof window !== "undefined" ? window : globalThis);
