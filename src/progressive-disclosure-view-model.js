/* Pure progressive-disclosure view model. DOM collection and updates remain in index.html. */
(function (root) {
  "use strict";

  function resolve({
    sgFrsNotApplicable = false,
    riskEnhancersNeeded = false,
    clinicianConfirmedFH = false,
    currentUntreatedSevere = false,
    currentTreatedSevere = false,
    historicalUntreatedSevere = false,
    possibleOrHigherFH = false,
    fhManualOverride = false,
    ascvdSelected = false,
    fhSelected = false,
    fhAssessmentStatus = "pending",
    exactCurrentAge = 0,
    additionalRiskFactorPresent = false,
    fhExpanded = false
  } = {}) {
    const fhScreenTriggered = Boolean(
      currentUntreatedSevere
      || currentTreatedSevere
      || historicalUntreatedSevere
      || possibleOrHigherFH
      || fhManualOverride
    );
    const fhPathwayActive = Boolean(
      !ascvdSelected
      && (fhSelected
        || fhAssessmentStatus === "diagnosed"
        || (possibleOrHigherFH && fhAssessmentStatus !== "not-diagnosed"))
    );
    const ageMakesAdditionalRiskAssessmentUnnecessary =
      Number.isInteger(exactCurrentAge) && exactCurrentAge > 40;

    return Object.freeze({
      sgFrsNotApplicable: Boolean(sgFrsNotApplicable),
      riskJumpHidden: Boolean(sgFrsNotApplicable),
      enhancersJumpHidden: Boolean(sgFrsNotApplicable || !riskEnhancersNeeded),
      partABannerHidden: Boolean(sgFrsNotApplicable),
      partAGridHidden: Boolean(sgFrsNotApplicable),
      enhancersCardHidden: Boolean(sgFrsNotApplicable || !riskEnhancersNeeded),
      enhancersBannerHidden: Boolean(sgFrsNotApplicable || !riskEnhancersNeeded),
      fhScreenTriggered,
      fhCardHidden: !fhScreenTriggered,
      fhBannerHidden: !fhScreenTriggered,
      fhJumpHidden: !fhScreenTriggered,
      fhPathwayActive,
      fhDiagnosticScoringHidden: Boolean(clinicianConfirmedFH),
      ageMakesAdditionalRiskAssessmentUnnecessary,
      fhRiskAssessmentHidden: !fhPathwayActive || ageMakesAdditionalRiskAssessmentUnnecessary || Boolean(additionalRiskFactorPresent),
      fhAssessmentStatusValue: fhSelected ? "diagnosed" : (fhAssessmentStatus || "pending"),
      fhExclusionChecked: Boolean(fhSelected),
      fhBodyHidden: !fhExpanded,
      fhToggleAriaExpanded: fhExpanded ? "true" : "false",
      fhToggleText: fhExpanded ? "Hide FH / DLCN" : "Show FH / DLCN"
    });
  }

  root.ProgressiveDisclosureViewModel = Object.freeze({ resolve });
})(typeof globalThis !== "undefined" ? globalThis : this);
