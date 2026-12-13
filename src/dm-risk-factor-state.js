(function (root) {
  "use strict";

  // Selecting a present DM-specific risk factor implies diabetes, but the
  // assessment must distinguish present, assessed-absent and not-assessed.
  // Clearing an auto-selected risk state only reverses the DM flag this
  // control itself introduced; a manually selected DM flag remains owned by
  // the clinician.
  function resolveDmRiskFactorTransition({ riskFactorStatus, dmSelected, dmRiskAutoSetDm }) {
    if (riskFactorStatus === "clear") {
      return { dmSelected: false, dmRiskAutoSetDm: false };
    }

    if (riskFactorStatus === "present") {
      return {
        dmSelected: true,
        dmRiskAutoSetDm: !dmSelected
      };
    }

    if (dmRiskAutoSetDm) {
      return {
        dmSelected: false,
        dmRiskAutoSetDm: false
      };
    }

    return { dmSelected, dmRiskAutoSetDm };
  }

  root.DmRiskFactorState = Object.freeze({ resolveDmRiskFactorTransition });
})(typeof globalThis !== "undefined" ? globalThis : window);
