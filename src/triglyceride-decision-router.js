(function (root) {
  "use strict";

  // Resolve TG workflow gates only. Clinical copy and DOM rendering remain in the app.
  function resolveTriglycerideDecision(input = {}) {
    const category = input.category;
    const secondaryReviewed = Boolean(input.secondaryReviewed);
    const dialysisDependent = Boolean(input.dialysisDependent);
    const fibrateSelected = Boolean(input.fibrateSelected);
    const crcl = input.crcl;
    const crclBand = input.crclBand;

    let stage;
    if (category === "empty") stage = "empty";
    else if (category === "invalid") stage = "invalid";
    else if (category === "normal") stage = "normal";
    else if (category === "elevated") stage = "elevated";
    else if (category === "severe") stage = "severe";
    else if (category !== "high") stage = "invalid";
    else if (dialysisDependent) stage = "dialysis";
    else if (!secondaryReviewed) stage = "secondary-review";
    else if (!fibrateSelected) stage = "fibrate-decision";
    else if (crcl === null) stage = "crcl-unassessed";
    else if (!Number.isFinite(crcl) || crcl < 1 || crcl > 250 || !crclBand) stage = "crcl-invalid";
    else if (crclBand === "lt30") stage = "crcl-lt30";
    else if (crclBand === "30to59") stage = "crcl-30to59";
    else stage = "crcl-ge60";

    return Object.freeze({
      stage,
      showFibrateChoice: category === "high" && secondaryReviewed && !dialysisDependent,
      clearFibrateSelection: category !== "high" || !secondaryReviewed || dialysisDependent
    });
  }

  root.TriglycerideDecisionRouter = Object.freeze({ resolveTriglycerideDecision });
})(typeof window !== "undefined" ? window : globalThis);
