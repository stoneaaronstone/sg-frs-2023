import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const moduleSource = readFileSync(path.join(root, "src/ldl-workflow-view-model.js"), "utf8");
const html = readFileSync(path.join(root, "index.html"), "utf8");
const sw = readFileSync(path.join(root, "sw.js"), "utf8");

function resolve(input) {
  const context = vm.createContext({});
  vm.runInContext(moduleSource, context);
  return context.LdlWorkflowViewModel.resolve(input);
}

test("LDL workflow view model preserves empty, valid and invalid LDL visibility", () => {
  assert.deepEqual({ ...resolve({ rawLdl: "" }) }, {
    ldlValueValid: false,
    treatmentStatusCardHidden: true,
    previousUntreatedLdlPanelHidden: true,
    historicalLdlToggleButtonHidden: true,
    openFhAssessmentButtonHidden: false,
    ldlTreatmentStatusActiveValue: null,
    currentTherapyDurationActiveValue: null
  });
  assert.equal(resolve({ rawLdl: "0.2" }).ldlValueValid, true);
  assert.equal(resolve({ rawLdl: "20" }).ldlValueValid, true);
  for (const rawLdl of ["0.19", "20.01", "abc", "Infinity", "-1"]) {
    assert.equal(resolve({ rawLdl }).ldlValueValid, false, rawLdl);
  }
});

test("historical untreated LDL panel is disclosed only for valid current LDL-C marked treated", () => {
  const untreated = resolve({ rawLdl: "5.4", ldlTreatmentStatus: "untreated" });
  assert.equal(untreated.previousUntreatedLdlPanelHidden, true);
  assert.equal(untreated.historicalLdlToggleButtonHidden, false);

  const noStatus = resolve({ rawLdl: "3.2" });
  assert.equal(noStatus.previousUntreatedLdlPanelHidden, true);

  const treated = resolve({ rawLdl: "3.2", ldlTreatmentStatus: "treated" });
  assert.equal(treated.previousUntreatedLdlPanelHidden, false);

  const invalidTreated = resolve({ rawLdl: "20.1", ldlTreatmentStatus: "treated" });
  assert.equal(invalidTreated.previousUntreatedLdlPanelHidden, true);

  const expandedUntreated = resolve({ rawLdl: "3.0", ldlTreatmentStatus: "untreated", fhExpanded: true });
  assert.equal(expandedUntreated.previousUntreatedLdlPanelHidden, true);
  const manuallyExpanded = resolve({ rawLdl: "3.0", ldlTreatmentStatus: "untreated", historicalLdlExpanded: true });
  assert.equal(manuallyExpanded.previousUntreatedLdlPanelHidden, false);
  assert.equal(manuallyExpanded.historicalLdlToggleButtonHidden, true);
});

test("LDL workflow view model preserves FH expansion and treatment selection state", () => {
  const fhSelected = resolve({ rawLdl: "", fhSelected: true });
  assert.equal(fhSelected.openFhAssessmentButtonHidden, true);
  assert.equal(fhSelected.treatmentStatusCardHidden, true);

  const expanded = resolve({
    rawLdl: "",
    fhExpanded: true,
    ldlTreatmentStatus: "untreated",
    currentTherapyDuration: "less-than-6-weeks"
  });
  assert.equal(expanded.treatmentStatusCardHidden, false);
  assert.equal(expanded.previousUntreatedLdlPanelHidden, true);
  assert.equal(expanded.openFhAssessmentButtonHidden, true);
  assert.equal(expanded.ldlTreatmentStatusActiveValue, "untreated");
  assert.equal(expanded.currentTherapyDurationActiveValue, "less-than-6-weeks");
});

test("LDL workflow view model is loaded before app code and precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/ldl-workflow-view-model.js"') < html.indexOf("function renderUnsafe"));
  assert.equal(sw.split('"./src/ldl-workflow-view-model.js"').length - 1, 3);
  assert.match(sw, /const CACHE_NAME = "sg-frs-2023-v\d+"/);
  assert.match(moduleSource, /root\.LdlWorkflowViewModel = Object\.freeze/);
});


test("historical untreated LDL panel stays hidden until the untreated-result disclosure is opened", () => {
  const historical = resolve({
    rawLdl: "4.8",
    ldlTreatmentStatus: "untreated",
  });
  assert.equal(historical.previousUntreatedLdlPanelHidden, true);
  const recalculated = resolve({
    rawLdl: "4.2",
    ldlTreatmentStatus: "untreated",
    historicalLdlExpanded: true
  });
  assert.equal(recalculated.previousUntreatedLdlPanelHidden, false);
});
