/*
 * Pure view-model for FH / SG-FRS progressive disclosure.
 * DOM reads, hidden/inert updates, focus and ARIA mutations remain in index.html.
 */
(function (root) {
  "use strict";

  function resolve(input = {}) {
    const currentLdl = input.currentLdlRaw === "" ? null : Number(input.currentLdlRaw);
    const untreatedLdl = input.untreatedLdlRaw === "" ? null : Number(input.untreatedLdlRaw);
    const currentLdlValid = Number.isFinite(currentLdl) && currentLdl >= 0.2 && currentLdl <= 20;
    const historicalLdlValid = Number.isFinite(untreatedLdl) && untreatedLdl >= 0 && untreatedLdl <= 20;
    const currentUntreatedSevere = input.ldlTreatmentStatus === "untreated" && currentLdlValid && currentLdl > 4.9;
    const currentTreatedSevere = input.ldlTreatmentStatus === "treated" && currentLdlValid && currentLdl > 4.9;
    const historicalUntreatedSevere = input.historicalWasUntreated === true && historicalLdlValid && untreatedLdl > 4.9;
    const fhOutcomeForTargets = input.fhAssessmentStatus || "pending";
    const clinicianConfirmedFH = Boolean(input.fhSelected || fhOutcomeForTargets === "diagnosed");
    const fhScreenTriggered = Boolean(
      clinicianConfirmedFH || currentUntreatedSevere || currentTreatedSevere ||
      historicalUntreatedSevere || input.possibleOrHigherFH || input.fhManualOverride === true
    );
    const fhPathwayActive = Boolean(
      !input.ascvdSelected &&
      (input.fhSelected || fhOutcomeForTargets === "diagnosed" ||
        (input.possibleOrHigherFH && fhOutcomeForTargets !== "not-diagnosed"))
    );
    const exactCurrentAge = Number(input.exactCurrentAgeRaw || "");
    const ageMakesAdditionalRiskAssessmentUnnecessary =
      Number.isInteger(exactCurrentAge) && exactCurrentAge > 40;
    const fhExpanded = Boolean(input.fhExpanded);
    const fhSelected = Boolean(input.fhSelected);

    return Object.freeze({
      currentUntreatedSevere,
      currentTreatedSevere,
      historicalUntreatedSevere,
      clinicianConfirmedFH,
      fhScreenTriggered,
      fhPathwayActive,
      ageMakesAdditionalRiskAssessmentUnnecessary,
      hideSgFrsNavigation: Boolean(input.sgFrsNotApplicable),
      hideFhScreen: !fhScreenTriggered,
      hideFhRiskAssessment: !fhPathwayActive || ageMakesAdditionalRiskAssessmentUnnecessary,
      hideSgFrsSections: Boolean(input.sgFrsNotApplicable),
      fhAssessmentStatusValue: fhSelected ? "diagnosed" : (fhOutcomeForTargets || "pending"),
      fhExclusionChecked: fhSelected,
      hideFhAssessmentBody: !fhExpanded,
      fhToggleExpanded: fhExpanded,
      fhToggleLabel: fhExpanded ? "Hide FH / DLCN" : "Show FH / DLCN"
    });
  }

  root.ProgressiveDisclosureResolver = Object.freeze({ resolve });
})(typeof globalThis !== "undefined" ? globalThis : this);
