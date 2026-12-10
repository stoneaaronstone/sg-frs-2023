(function (root) {
  "use strict";

  function resolveCrclInvalidation(input = {}) {
    const current = input.crclState || {};
    const reason = input.reason;
    const shouldInvalidate = reason === "dialysis-transition" ||
      (reason === "calculator-input-change" && (
        current.crclSource === "calculator" ||
        current.crclSource === "manual" ||
        input.hasUnappliedInvalidManualInput === true
      ));

    const nextState = shouldInvalidate
      ? { crcl: null, crclBand: null, crclSource: null, crclExact: null }
      : {
          crcl: current.crcl,
          crclBand: current.crclBand,
          crclSource: current.crclSource,
          crclExact: current.crclExact
        };

    return Object.freeze({
      invalidated: shouldInvalidate,
      nextState: Object.freeze(nextState)
    });
  }

  function resolveCrclPanelExpanded({
    currentlyExpanded = false,
    contextActive = true,
    manualToggle = null,
    contextChanged = false,
    crclValid = false,
    reset = false
  } = {}) {
    if (reset || !contextActive) return false;
    if (manualToggle !== null) return Boolean(manualToggle);
    if (contextChanged && crclValid) return false;
    return Boolean(currentlyExpanded);
  }

  root.CrclStateTransitions = Object.freeze({
    resolveCrclInvalidation,
    resolveCrclPanelExpanded
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
