(function (root) {
  "use strict";

  // Called only when the active LDL pathway supersedes an earlier proposal.
  // Return the canonical cleared proposal state; DOM effects stay in the app.
  function resolveSupersededTreatmentProposal() {
    return Object.freeze({
      medication: "",
      dose: "",
      doseCardHidden: true,
      asianCautionHidden: true,
      asianCautionHtml: "",
      summaryHidden: true,
      summaryText: ""
    });
  }

  root.TreatmentProposalState = Object.freeze({ resolveSupersededTreatmentProposal });
})(typeof globalThis !== "undefined" ? globalThis : window);
