(function (root) {
  "use strict";

  const TIER_RANK = Object.freeze({ none: 0, moderate: 1, high: 2 });

  function recommendedStatinIntensity(treatmentPill, pathway) {
    const pill = String(treatmentPill ?? "");
    if (pathway === "Incomplete" || /dialysis/i.test(pill)) return "none";
    if (/maximally tolerated|high-intensity/i.test(pill)) return "high";
    if (/moderate|at least moderate|risk-benefit discussion/i.test(pill)) return "moderate";
    return "none";
  }

  function getRecordedStatinIntensity(statin, doseText) {
    const dose = Number.parseFloat(doseText);
    if (!statin || !Number.isFinite(dose) || dose <= 0) return "none";
    if ((statin === "atorvastatin" && dose >= 40) || (statin === "rosuvastatin" && dose >= 20)) return "high";
    const moderateThresholds = {
      atorvastatin: 10, rosuvastatin: 5, pitavastatin: 2,
      pravastatin: 40, pitavastatin: 1, simvastatin: 20, lovastatin: 40
    };
    return dose >= (moderateThresholds[statin] || Infinity) ? "moderate" : "none";
  }

  function filterStatinSwitchOptions(currentStatin, currentDose, proposedStatin, doses) {
    const currentTier = getRecordedStatinIntensity(currentStatin, currentDose);
    return doses.filter((dose) =>
      TIER_RANK[getRecordedStatinIntensity(proposedStatin, dose)] >= TIER_RANK[currentTier]
    );
  }

  function resolveStatinIntensity(pathwayIntensity, recordedIntensity, highIntensityNotTolerated) {
    if (pathwayIntensity === "none") return "none";
    if (highIntensityNotTolerated && pathwayIntensity === "high") return "moderate";
    if (recordedIntensity === "high") return "high";
    return pathwayIntensity;
  }

  root.StatinIntensityRules = Object.freeze({
    recommendedStatinIntensity,
    getRecordedStatinIntensity,
    filterStatinSwitchOptions,
    resolveStatinIntensity
  });
})(typeof window !== "undefined" ? window : globalThis);
