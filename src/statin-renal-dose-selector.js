(function (root) {
  "use strict";

  // Apply existing statin-specific renal dose-selection gates only.
  // Clinical wording and renal interpretation remain in the application layer.
  function selectStatinRenalDoseOptions(input = {}) {
    const drug = input.drug || "";
    const dialysisDependent = input.dialysisDependent === true;
    const crclValid = input.crclValid === true;
    let doseOptions = Array.isArray(input.baseDoseOptions)
      ? input.baseDoseOptions.slice()
      : [];

    if (drug === "pitavastatin") {
      doseOptions = Array.isArray(input.pitavastatinDoseOptions)
        ? input.pitavastatinDoseOptions.slice()
        : [];
      if (dialysisDependent) {
        doseOptions = doseOptions.filter((dose) => Number.parseFloat(dose) <= 2);
      }
    } else if (drug === "pravastatin") {
      doseOptions = [
        "10 mg once daily (low-intensity; renal starting dose only if moderate-to-severe impairment is clinically established)",
        "40 mg once daily (moderate-intensity)"
      ];
    } else if (drug === "rosuvastatin" && crclValid) {
      if (input.crclBand === "lt30") {
        doseOptions = [];
      } else if (input.crclBand === "30to59") {
        doseOptions = doseOptions.filter((dose) => Number.parseFloat(dose) <= 20);
      }
    }

    return Object.freeze({ doseOptions: Object.freeze(doseOptions) });
  }

  root.StatinRenalDoseSelector = Object.freeze({ selectStatinRenalDoseOptions });
})(typeof globalThis !== "undefined" ? globalThis : window);
