/* Pure LDL-C / FH / MOH GAC alert finding resolver. Presentation remains in index.html. */
(function (root) {
  "use strict";

  function resolve(input = {}) {
    const ldlTreatmentStatus = input.ldlTreatmentStatus || "";
    const ldl = input.ldl;
    const currentValue = input.currentValue;
    const historicalValue = input.historicalValue;
    // DLCN / untreated phenotype uses the historical baseline only when the
    // current LDL-C is marked treated. A retained hidden historical field must
    // never override a current result explicitly marked untreated.
    const gacHistoricalVerified = input.gacHistoricalVerified === true;
    const untreated = ldlTreatmentStatus === "treated"
      ? (historicalValue !== null && historicalValue !== undefined ? historicalValue : null)
      : ldlTreatmentStatus === "untreated" && currentValue !== null && currentValue !== undefined
        ? currentValue
        : null;
    const currentValid = ldl !== null && Number.isFinite(ldl) && ldl >= 0.2 && ldl <= 20;
    const untreatedValid = untreated !== null && Number.isFinite(untreated) && untreated >= 0 && untreated <= 20;
    // Any valid current LDL-C above 4.9 triggers screening, even before treatment status is clarified.
    // Treatment-specific flags remain separate so DLCN scoring never uses an unclassified value.
    const currentSevereForScreening = currentValid && ldl > 4.9;
    const currentSevere = currentValid && ldlTreatmentStatus === "untreated" && ldl > 4.9;
    const currentTreatedSevere = currentValid && ldlTreatmentStatus === "treated" && ldl > 4.9;
    // Current untreated LDL is already represented by currentSevere. This flag
    // is specifically for a separate historical pre-treatment result.
    const untreatedSevere = ldlTreatmentStatus === "treated" && untreatedValid && untreated > 4.9;
    const currentGac = currentValid && ldl >= 5.5;
    // GAC historical eligibility is intentionally independent of current treatment status.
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
