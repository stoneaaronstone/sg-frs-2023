(function (root) {
  "use strict";

  function buildSelectedTreatmentSummary({
    medicationSelected,
    doseSelected,
    medicationName = "",
    doseName = ""
  }) {
    const selected = Boolean(medicationSelected && doseSelected);
    return Object.freeze({
      hidden: !selected,
      text: selected
        ? `${medicationName} ${doseName}${/once daily|twice daily|at night/i.test(doseName) ? "" : " once daily"}`
        : ""
    });
  }

  root.SelectedTreatmentSummary = Object.freeze({ buildSelectedTreatmentSummary });
})(typeof window !== "undefined" ? window : globalThis);
