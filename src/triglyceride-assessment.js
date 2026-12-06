(function (root) {
  "use strict";

  // Classification only: treatment wording, secondary-cause review,
  // pancreatitis history, dialysis and renal guidance remain in the app.
  function classifyTriglycerideValue(value) {
    if (value === null || value === undefined) return "empty";
    if (!Number.isFinite(value) || value < 0 || value > 100) return "invalid";
    if (value <= 1.7) return "normal";
    if (value <= 4.5) return "elevated";
    if (value < 10) return "high";
    return "severe";
  }

  root.TriglycerideAssessment = Object.freeze({
    classifyTriglycerideValue
  });
})(typeof window !== "undefined" ? window : globalThis);
