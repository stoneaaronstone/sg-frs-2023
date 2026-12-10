(function (root) {
  "use strict";

  function resolveFhExpanded(autoTriggered, independentlyConfirmed, manualOverride, currentlyExpanded = false) {
    // Explicit clinician interaction takes precedence over automatic disclosure.
    if (manualOverride !== null) return Boolean(manualOverride);
    // Once the FH assessment is open, retain it through confirmation and
    // subsequent recalculations while the FH pathway remains applicable.
    if (currentlyExpanded && independentlyConfirmed) return true;
    return Boolean(autoTriggered && !independentlyConfirmed);
  }

  root.FhDisclosureState = Object.freeze({ resolveFhExpanded });
})(typeof window !== "undefined" ? window : globalThis);
