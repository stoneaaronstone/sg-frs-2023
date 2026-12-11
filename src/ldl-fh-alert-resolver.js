/* Pure LDL-C / FH / MOH GAC alert finding resolver. Presentation remains in index.html. */
(function (root) {
  "use strict";

  function resolve(input = {}) {
    const ldlTreatmentStatus = input.ldlTreatmentStatus || "";
    const ldl = input.ldl;
    const currentValue = input.currentValue;
    const historicalValue = input.historicalValue;
    // Historical LDL-C is entered only when it is a documented untreated / pre-treatment baseline.
    const gacHistoricalVerified = input.gacHistoricalVerified === true;
    const untreated = historicalValue !== null && historicalValue !== undefined
      ? historicalValue
      : (ldlTreatmentStatus === "untreated" && currentValue !== null ? currentValue : null);
    const currentValid = ldl !== null && Number.isFinite(ldl) && ldl >= 0.2 && ldl <= 20;
    const untreatedValid = untreated !== null && Number.isFinite(untreated) && untreated >= 0 && untreated <= 20;
    // Any valid current LDL-C above 4.9 triggers screening, even before treatment status is clarified.
    // Treatment-specific flags remain separate so DLCN scoring never uses an unclassified value.
    const currentSevereForScreening = currentValid && ldl > 4.9;
    const currentSevere = currentValid && ldlTreatmentStatus === "untreated" && ldl > 4.9;
    const currentTreatedSevere = currentValid && ldlTreatmentStatus === "treated" && ldl > 4.9;
    const untreatedSevere = untreatedValid && untreated > 4.9;
    const currentGac = currentValid && ldl >= 5.5;
    const historicalGacCandidate = historicalValue !== null && Number.isFinite(historicalValue) && historicalValue >= 5.5 && historicalValue <= 20;
    const historicalGac = historicalGacCandidate && gacHistoricalVerified;
    return Object.freeze({
      untreated,
      currentValid,
      untreatedValid,
      currentSevereForScreening,
      currentSevere,
      currentTreatedSevere,
      untreatedSevere,
      currentGac,
      historicalGacCandidate,
      historicalGac,
      clinicallyDiagnosedFH: input.clinicallyDiagnosedFH === true || input.fhAssessmentStatus === "diagnosed",
      hasRelevantFinding: currentSevereForScreening || untreatedSevere || currentGac || historicalGacCandidate
    });
  }

  root.LdlFhAlertResolver = Object.freeze({ resolve });
})(typeof globalThis !== "undefined" ? globalThis : this);
