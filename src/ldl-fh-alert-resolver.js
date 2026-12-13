/* Pure LDL-C / FH / MOH GAC alert finding resolver. Presentation remains in index.html. */
(function (root) {
  "use strict";

  function resolve(input = {}) {
    const ldlTreatmentStatus = input.ldlTreatmentStatus || "";
    const ldl = input.ldl;
    const currentValue = input.currentValue;
    const historicalValue = input.historicalValue;
    // DLCN uses the highest documented untreated LDL-C. Include the current
    // result only when explicitly marked untreated; never score an on-treatment
    // result as an untreated value.
    const gacHistoricalVerified = input.gacHistoricalVerified === true;
    const currentUntreated = ldlTreatmentStatus === "untreated" && currentValue !== null && currentValue !== undefined
      ? currentValue : null;
    const historicalUntreated = (ldlTreatmentStatus === "treated" || ldlTreatmentStatus === "untreated") &&
      historicalValue !== null && historicalValue !== undefined ? historicalValue : null;
    const untreatedCandidates = [currentUntreated, historicalUntreated].filter(value =>
      value !== null && Number.isFinite(value) && value >= 0 && value <= 20
    );
    const untreated = untreatedCandidates.length ? Math.max(...untreatedCandidates) : null;
    const currentValid = ldl !== null && Number.isFinite(ldl) && ldl >= 0.2 && ldl <= 20;
    const untreatedValid = untreated !== null && Number.isFinite(untreated) && untreated >= 0 && untreated <= 20;
    // Any valid current LDL-C above 4.9 triggers screening, even before treatment status is clarified.
    // Treatment-specific flags remain separate so DLCN scoring never uses an unclassified value.
    const currentSevereForScreening = currentValid && ldl > 4.9;
    const currentSevere = currentValid && ldlTreatmentStatus === "untreated" && ldl > 4.9;
    const currentTreatedSevere = currentValid && ldlTreatmentStatus === "treated" && ldl > 4.9;
    // Flag a historical result only when it exceeds the current untreated result,
    // or when the current result is on treatment. Avoid duplicate alerts when
    // the current untreated result is already the highest documented value.
    const historicalIsHighest = historicalUntreated !== null &&
      (currentUntreated === null || historicalUntreated > currentUntreated);
    const untreatedSevere = untreatedValid && untreated > 4.9 &&
      (ldlTreatmentStatus === "treated" || historicalIsHighest);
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
