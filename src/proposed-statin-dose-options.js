/* Pure filtering of proposed statin dose options for an existing treated regimen. */
(function (root) {
  "use strict";

  function resolveProposedStatinDoseOptions(input = {}) {
    let doses = Array.isArray(input.baseDoseOptions) ? [...input.baseDoseOptions] : [];
    const currentRegimenStatin = String(input.currentRegimenStatin ?? "");
    const proposedStatin = String(input.proposedStatin ?? "");
    const currentDoseMg = Number(input.currentDoseMg);

    // For an established treated regimen, same-statin options must be a true
    // dose increase. Switching must preserve the recorded intensity tier.
    if (input.treated === true &&
      currentRegimenStatin &&
      currentRegimenStatin !== "none" &&
      Number.isFinite(currentDoseMg)) {
      if (proposedStatin === currentRegimenStatin) {
        doses = doses.filter((dose) => Number.parseFloat(dose) > currentDoseMg);
      } else {
        doses = root.StatinIntensityRules.filterStatinSwitchOptions(
          currentRegimenStatin,
          currentDoseMg,
          proposedStatin,
          doses
        );

        // Preserve the existing equipotent high-intensity atorvastatin /
        // rosuvastatin switch floor, then allow any higher high-intensity dose.
        if (input.currentStatinIntensity === "high" &&
          ((currentRegimenStatin === "atorvastatin" && proposedStatin === "rosuvastatin") ||
           (currentRegimenStatin === "rosuvastatin" && proposedStatin === "atorvastatin"))) {
          const equivalentDose = currentRegimenStatin === "atorvastatin"
            ? (currentDoseMg >= 80 ? 40 : 20)
            : (currentDoseMg >= 40 ? 80 : 40);
          doses = doses.filter((dose) => Number.parseFloat(dose) >= equivalentDose);
        }
      }
    }

    const interactionRule = input.interactionRule || {};
    if (interactionRule.blocked) return [];
    if (interactionRule.maxDoseMg !== null && interactionRule.maxDoseMg !== undefined) {
      doses = doses.filter((dose) => {
        const match = dose.match(/^([0-9]+(?:\.[0-9]+)?)/);
        return match && Number(match[1]) <= interactionRule.maxDoseMg;
      });
    }
    return doses;
  }

  root.ProposedStatinDoseOptions = Object.freeze({ resolveProposedStatinDoseOptions });
})(typeof globalThis !== "undefined" ? globalThis : this);
