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
