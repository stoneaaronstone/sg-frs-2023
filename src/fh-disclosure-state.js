(function (root) {
  "use strict";

  function resolveFhExpanded(autoTriggered, independentlyConfirmed, manualOverride) {
    // Explicit clinician interaction takes precedence over automatic disclosure.
    if (manualOverride !== null) return Boolean(manualOverride);
    return Boolean(autoTriggered && !independentlyConfirmed);
  }

  root.FhDisclosureState = Object.freeze({ resolveFhExpanded });
})(typeof window !== "undefined" ? window : globalThis);
