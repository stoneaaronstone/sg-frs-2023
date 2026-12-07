(function (root) {
  "use strict";

  // Track whether dialysis selection itself added the CKD exclusion.
  // Clearing dialysis removes CKD only when this workflow added it.
  function resolveDialysisCkdTransition({ dialysisSelected, ckdSelected, dialysisAutoSetCkd }) {
    if (dialysisSelected) {
      return {
        ckdSelected: true,
        fhRiskCkdValue: "yes",
        dialysisAutoSetCkd: !ckdSelected
      };
    }

    if (dialysisAutoSetCkd) {
      return {
        ckdSelected: false,
        fhRiskCkdValue: "",
        dialysisAutoSetCkd: false
      };
    }

    return {
      ckdSelected,
      fhRiskCkdValue: null,
      dialysisAutoSetCkd
    };
  }

  root.DialysisCkdState = Object.freeze({ resolveDialysisCkdTransition });
})(typeof globalThis !== "undefined" ? globalThis : window);
