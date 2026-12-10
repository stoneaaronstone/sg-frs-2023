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
    historicalButtonHidden: true,
    previousUntreatedLdlPanelHidden: true,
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

test("LDL workflow view model preserves historical LDL disclosure conditions", () => {
  const untreated = resolve({ rawLdl: "5.4", ldlTreatmentStatus: "untreated" });
  assert.equal(untreated.historicalButtonHidden, false);
  assert.equal(untreated.previousUntreatedLdlPanelHidden, true);

  const atGacBoundary = resolve({ rawLdl: "5.5", ldlTreatmentStatus: "untreated" });
  assert.equal(atGacBoundary.historicalButtonHidden, true);

  const treated = resolve({ rawLdl: "3.2", ldlTreatmentStatus: "treated" });
  assert.equal(treated.historicalButtonHidden, true);
  assert.equal(treated.previousUntreatedLdlPanelHidden, false);

  const historicalExpanded = resolve({ rawLdl: "3.0", ldlTreatmentStatus: "untreated", historicalLdlExpanded: true });
  assert.equal(historicalExpanded.historicalButtonHidden, true);
  assert.equal(historicalExpanded.previousUntreatedLdlPanelHidden, false);
});

test("LDL workflow view model preserves FH expansion and treatment selection state", () => {
  const fhSelected = resolve({ rawLdl: "", fhSelected: true });
  assert.equal(fhSelected.openFhAssessmentButtonHidden, true);
  assert.equal(fhSelected.treatmentStatusCardHidden, true);

  const expanded = resolve({
    rawLdl: "",
    fhExpanded: true,
    historicalLdlExpanded: false,
    ldlTreatmentStatus: "untreated",
    currentTherapyDuration: "less-than-6-weeks"
  });
  assert.equal(expanded.treatmentStatusCardHidden, false);
  assert.equal(expanded.historicalButtonHidden, true);
  assert.equal(expanded.previousUntreatedLdlPanelHidden, false);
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


test("historical untreated LDL panel remains visible after LDL recalculation while its pathway applies", () => {
  const historical = resolve({
    rawLdl: "4.8",
    ldlTreatmentStatus: "untreated",
    historicalLdlExpanded: true
  });
  assert.equal(historical.previousUntreatedLdlPanelHidden, false);
  const recalculated = resolve({
    rawLdl: "4.2",
    ldlTreatmentStatus: "untreated",
    historicalLdlExpanded: true
  });
  assert.equal(recalculated.previousUntreatedLdlPanelHidden, false);
});
