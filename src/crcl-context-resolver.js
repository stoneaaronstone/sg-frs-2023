(function (root) {
  "use strict";

  const RENAL_RELEVANT_STATINS = new Set(["rosuvastatin", "pitavastatin", "pravastatin", "lovastatin"]);

  function resolve({
    triglycerideValue = "",
    tgStartFibrate = false,
    tgSecondaryReviewed = false,
    proposedStatin = "",
    proposedDose = "",
    currentStatin = "",
    currentDose = "",
    dialysisDependent = false,
    crcl = null,
    crclBand = null
  } = {}) {
    const rawTg = String(triglycerideValue ?? "").trim();
    const tg = rawTg === "" ? null : Number(rawTg);
    const tgNeedsCrcl = Number.isFinite(tg) && tg >= 0 && tgStartFibrate === true && tgSecondaryReviewed === true;
    const currentNeedsCrcl = RENAL_RELEVANT_STATINS.has(currentStatin) && Boolean(currentDose);
    const proposedNeedsCrcl = RENAL_RELEVANT_STATINS.has(proposedStatin);
    const valid = Number.isFinite(crcl) && crcl > 0 && crclBand !== null;
    const showCurrentCrclSummary = currentNeedsCrcl && proposedNeedsCrcl && !dialysisDependent;
    // Proposed statin assessment takes priority; TG is the fallback when no statin assessment is active.
    const context = dialysisDependent ? "" : proposedNeedsCrcl ? "proposed-statin"
      : currentNeedsCrcl ? "current-statin"
      : tgNeedsCrcl ? "tg" : "";
    const hostId = context === "proposed-statin" ? "crclHostProposedStatin"
      : context === "current-statin" ? "crclHostStatin"
      : context === "tg" ? "crclHostTg" : "";
    const contextKey = [context, proposedStatin, proposedDose, currentStatin, currentDose].join("|");

    return Object.freeze({
      currentNeedsCrcl,
      proposedNeedsCrcl,
      tgNeedsCrcl,
      crclAlreadyValid: valid,
      valid,
      showCurrentCrclSummary,
      context,
      hostId,
      contextKey
    });
  }

  root.CrclContextResolver = Object.freeze({ resolve });
})(typeof window !== "undefined" ? window : globalThis);
