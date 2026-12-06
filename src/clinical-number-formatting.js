(function (root) {
  "use strict";

  function formatClinicalNumber(value) {
    if (!Number.isFinite(value)) return "Invalid";
    return String(Number(value));
  }

  root.ClinicalNumberFormatting = Object.freeze({ formatClinicalNumber });
})(typeof window !== "undefined" ? window : globalThis);
