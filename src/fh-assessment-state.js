(function (root) {
  "use strict";

  // A negative FH assessment applies only to the DLCN/source data that was reviewed.
  // Changes to those inputs reopen the assessment; diagnosed and pending states persist.
  function resolveNegativeAssessmentInvalidation(status) {
    return status === "not-diagnosed" ? "pending" : status;
  }

  root.FhAssessmentState = Object.freeze({ resolveNegativeAssessmentInvalidation });
})(typeof globalThis !== "undefined" ? globalThis : window);
