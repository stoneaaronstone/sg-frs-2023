(function (root) {
  "use strict";

  // A DM risk-factor selection implies diabetes, but clearing it must only
  // undo the DM selection when this control was the source of that selection.
  function resolveDmRiskFactorTransition({ riskFactorsSelected, dmSelected, dmRiskAutoSetDm }) {
    if (riskFactorsSelected) {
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
