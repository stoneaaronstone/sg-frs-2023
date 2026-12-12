import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function load(name) {
  const context = vm.createContext({});
  vm.runInContext(readFileSync(path.join(root, "src", name), "utf8"), context);
  return context;
}

test("historical LDL disclosure opens automatically for treated results and by link for untreated results", () => {
  const resolve = load("ldl-workflow-view-model.js").LdlWorkflowViewModel.resolve;
  const treated = resolve({ rawLdl: "3.2", ldlTreatmentStatus: "treated" });
  assert.equal(treated.previousUntreatedLdlPanelHidden, false);
  assert.equal(treated.historicalLdlToggleButtonHidden, true);
  const untreated = resolve({ rawLdl: "3.2", ldlTreatmentStatus: "untreated" });
  assert.equal(untreated.previousUntreatedLdlPanelHidden, true);
  assert.equal(untreated.historicalLdlToggleButtonHidden, false);
  const expanded = resolve({ rawLdl: "3.2", ldlTreatmentStatus: "untreated", historicalLdlExpanded: true });
  assert.equal(expanded.previousUntreatedLdlPanelHidden, false);
  assert.equal(expanded.historicalLdlToggleButtonHidden, true);
});

test("unclassified current LDL-C above 4.9 triggers screening without becoming a DLCN untreated value", () => {
  const resolver = load("ldl-fh-alert-resolver.js").LdlFhAlertResolver.resolve;
  const result = resolver({ ldlTreatmentStatus: "", ldl: 5.0, currentValue: 5.0 });
  assert.equal(result.currentSevereForScreening, true);
  assert.equal(result.hasRelevantFinding, true);
  assert.equal(result.currentSevere, false);
  assert.equal(result.currentTreatedSevere, false);
  assert.equal(result.untreated, null);
  assert.equal(result.untreatedValid, false);

  const confirmedUntreated = resolver({ ldlTreatmentStatus: "untreated", ldl: 5.0, currentValue: 5.0 });
  assert.equal(confirmedUntreated.currentSevere, true);
  assert.equal(confirmedUntreated.untreated, 5.0);
  assert.equal(confirmedUntreated.untreatedValid, true);
});

test("severe LDL screening disclosure is independent of treatment-status selection", () => {
  const context = load("progressive-disclosure-view-model.js");
  const resolve = context.ProgressiveDisclosureViewModel.resolve;
  const disclosure = resolve({ currentSevereLdl: true, fhExpanded: true });
  assert.equal(disclosure.fhScreenTriggered, true);
  assert.equal(disclosure.fhCardHidden, false);
  assert.equal(disclosure.fhBannerHidden, false);
  assert.equal(disclosure.fhBodyHidden, false);

  const workflow = load("ldl-workflow-view-model.js").LdlWorkflowViewModel.resolve({ rawLdl: "5.0" });
  assert.equal(workflow.ldlValueValid, true);
  assert.equal(workflow.treatmentStatusCardHidden, false);
});

test("FH risk assessment remains visible for age 40 after any positive risk factor", () => {
  const resolve = load("progressive-disclosure-view-model.js").ProgressiveDisclosureViewModel.resolve;
  for (const factor of ["smoking", "hypertension", "atherosclerosis", "dm", "ckd"]) {
    const result = resolve({
      clinicianConfirmedFH: true,
      fhSelected: true,
      exactCurrentAge: 40,
      additionalRiskFactorPresent: true,
      positiveRiskFactor: factor
    });
    assert.equal(result.fhRiskAssessmentHidden, false, factor);
  }
  assert.equal(resolve({ clinicianConfirmedFH: true, fhSelected: true, exactCurrentAge: 41 }).fhRiskAssessmentHidden, true);
});

test("FH disclosure remains open through recalculation and confirmed-FH transition", () => {
  const context = load("fh-disclosure-state.js");
  const resolve = context.FhDisclosureState.resolveFhExpanded;
  assert.equal(resolve(true, false, null), true, "severe LDL automatically opens the FH assessment");
  assert.equal(resolve(false, true, null, true), true,
    "an already-open FH assessment remains open after FH is clinically confirmed");
  assert.equal(resolve(false, false, null, true), false,
    "an automatically opened panel may close after its parent trigger/pathway has ended");
  assert.equal(resolve(true, true, false, true), false,
    "an explicit clinician collapse takes precedence over automatic state");
  assert.equal(resolve(false, true, true, false), true,
    "an explicit clinician open remains authoritative");
});

test("FH risk assessment remains available through each positive risk-factor selection", () => {
  const resolve = load("progressive-disclosure-view-model.js").ProgressiveDisclosureViewModel.resolve;
  for (const positiveRiskFactor of ["smoking", "hypertension", "atherosclerosis", "diabetes", "CKD"]) {
    const result = resolve({
      clinicianConfirmedFH: true,
      fhSelected: true,
      exactCurrentAge: 40,
      positiveRiskFactor,
      additionalRiskFactorPresent: true
    });
    assert.equal(result.fhRiskAssessmentHidden, false, positiveRiskFactor);
  }
  const targetResolver = load("ace-lipid-targets.js").ACELipidTargets.resolveAceFhTarget;
  const positive = targetResolver("40", true, false);
  assert.equal(positive.target, 1.8,
    "one positive risk factor immediately resolves the FH target to <1.8 mmol/L");
});

test("DLCN uses the highest documented untreated LDL-C from current and historical results", () => {
  const source = readFileSync(path.join(root, "src/ui-calculators.js"), "utf8");
  function selectedUntreatedRaw(status, historical = "4.2", current = "5.8") {
    const values = {
      fhUntreatedLdl: historical,
      ldlInput: current,
      fhFamily: "0",
      fhClinical: "0",
      fhPhysical: "0",
      fhGenetic: ""
    };
    const context = vm.createContext({
      document: { getElementById: id => ({ value: values[id] ?? "" }) },
      DLCNScorer: { calculateDLCNScore: input => input },
      ldlTreatmentStatus: status
    });
    vm.runInContext(source, context);
    return context.calculateDLCN().untreatedRaw;
  }

  assert.equal(selectedUntreatedRaw("treated"), "4.2",
    "treated current LDL-C uses the documented historical untreated baseline");
  assert.equal(selectedUntreatedRaw("untreated"), "5.8",
    "the higher current untreated LDL-C is used when it exceeds the historical result");
  assert.equal(selectedUntreatedRaw("untreated", "6.1", "3.2"), "6.1",
    "the higher historical untreated LDL-C is used when it exceeds the current result");
  assert.equal(selectedUntreatedRaw(null), "",
    "an unclassified current result does not use a hidden historical value for DLCN");
});

test("historical untreated LDL-C can be the highest DLCN value when current result is untreated", () => {
  const resolve = load("ldl-fh-alert-resolver.js").LdlFhAlertResolver.resolve;
  const result = resolve({
    ldlTreatmentStatus: "untreated",
    ldl: 3.2,
    currentValue: 3.2,
    historicalValue: 6.1,
    gacHistoricalVerified: true
  });
  assert.equal(result.untreated, 6.1);
  assert.equal(result.untreatedSevere, true);
  assert.equal(result.historicalGacCandidate, true);
  assert.equal(result.historicalGac, true);
});

test("highest historical untreated LDL-C is used for DLCN and FH alerts when current result is untreated", () => {
  const resolve = load("ldl-fh-alert-resolver.js").LdlFhAlertResolver.resolve;
  const result = resolve({
    ldlTreatmentStatus: "untreated",
    ldl: 3.2,
    currentValue: 3.2,
    historicalValue: 6.1,
    gacHistoricalVerified: true
  });
  assert.equal(result.untreated, 6.1);
  assert.equal(result.untreatedSevere, true);
  assert.equal(result.currentSevere, false);
  assert.equal(result.historicalGacCandidate, true,
    "historical GAC eligibility remains independent of current treatment status");
  assert.equal(result.historicalGac, true);
});

test("historical GAC threshold is inclusive at 5.5 and requires objective verification", () => {
  const resolve = load("ldl-fh-alert-resolver.js").LdlFhAlertResolver.resolve;
  const exactUnverified = resolve({
    ldlTreatmentStatus: "untreated", ldl: 3.2, currentValue: 3.2,
    historicalValue: 5.5, gacHistoricalVerified: false
  });
  assert.equal(exactUnverified.historicalGacCandidate, true);
  assert.equal(exactUnverified.historicalGac, false);
  const exactVerified = resolve({
    ldlTreatmentStatus: "untreated", ldl: 3.2, currentValue: 3.2,
    historicalValue: 5.5, gacHistoricalVerified: true
  });
  assert.equal(exactVerified.historicalGac, true);
  const below = resolve({
    ldlTreatmentStatus: "untreated", ldl: 3.2, currentValue: 3.2,
    historicalValue: 5.49, gacHistoricalVerified: true
  });
  assert.equal(below.historicalGacCandidate, false);
  assert.equal(below.historicalGac, false);
});

test("treated current LDL-C uses historical untreated baseline for FH alerts", () => {
  const resolve = load("ldl-fh-alert-resolver.js").LdlFhAlertResolver.resolve;
  const result = resolve({
    ldlTreatmentStatus: "treated",
    ldl: 3.2,
    currentValue: 3.2,
    historicalValue: 6.1
  });
  assert.equal(result.untreated, 6.1);
  assert.equal(result.untreatedSevere, true);
  assert.equal(result.currentTreatedSevere, false);
});

test("current untreated severe LDL is not duplicated as a historical untreated finding", () => {
  const resolve = load("ldl-fh-alert-resolver.js").LdlFhAlertResolver.resolve;
  const result = resolve({ ldlTreatmentStatus: "untreated", ldl: 5.0, currentValue: 5.0 });
  assert.equal(result.currentSevere, true);
  assert.equal(result.untreatedSevere, false);
});
