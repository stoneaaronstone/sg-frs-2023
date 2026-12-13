import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const root = new URL("..", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const html = read("index.html");
const sw = read("sw.js");
const moduleSource = read("src/crcl-context-resolver.js");

function loadResolver() {
  const context = vm.createContext({});
  vm.runInContext(moduleSource, context);
  return context.CrclContextResolver.resolve;
}

test("CrCl context resolver loads before the app and is cached for offline use", () => {
  assert.ok(html.indexOf('src="./src/crcl-context-resolver.js"') < html.indexOf("function updateCrclContext("));
  assert.match(moduleSource, /root\.CrclContextResolver = Object\.freeze/);
  assert.match(sw, /const CACHE_NAME = "sg-frs-2023-v\d+"/);
  assert.equal((sw.match(/\.\/src\/crcl-context-resolver\.js/g) || []).length, 3);
});

test("proposed statin context takes priority over current statin and triglyceride contexts", () => {
  const result = loadResolver()({
    triglycerideValue: "6.2", tgStartFibrate: true, tgSecondaryReviewed: true,
    proposedStatin: "rosuvastatin", proposedDose: "10 mg",
    currentStatin: "pitavastatin", currentDose: "2 mg"
  });
  assert.equal(result.context, "proposed-statin");
  assert.equal(result.hostId, "crclHostProposedStatin");
  assert.equal(result.showCurrentCrclSummary, true);
});

test("current statin context takes priority over eligible triglyceride context", () => {
  const result = loadResolver()({
    triglycerideValue: "5", tgStartFibrate: true, tgSecondaryReviewed: true,
    currentStatin: "pravastatin", currentDose: "40 mg"
  });
  assert.equal(result.context, "current-statin");
  assert.equal(result.hostId, "crclHostStatin");
  assert.equal(result.showCurrentCrclSummary, false);
});

test("triglyceride context requires a valid non-negative value, fibrate selection and completed secondary-cause review", () => {
  const resolve = loadResolver();
  const eligible = resolve({ triglycerideValue: "4.6", tgStartFibrate: true, tgSecondaryReviewed: true });
  assert.equal(eligible.context, "tg");
  assert.equal(eligible.hostId, "crclHostTg");
  for (const input of [
    { triglycerideValue: "", tgStartFibrate: true, tgSecondaryReviewed: true },
    { triglycerideValue: "-1", tgStartFibrate: true, tgSecondaryReviewed: true },
    { triglycerideValue: "4.6", tgStartFibrate: false, tgSecondaryReviewed: true },
    { triglycerideValue: "4.6", tgStartFibrate: true, tgSecondaryReviewed: false }
  ]) {
    assert.equal(resolve(input).context, "");
  }
});

test("dialysis suppresses all CrCl calculator contexts and current-regimen summary", () => {
  const result = loadResolver()({
    triglycerideValue: "6", tgStartFibrate: true, tgSecondaryReviewed: true,
    proposedStatin: "rosuvastatin", currentStatin: "pitavastatin",
    currentDose: "2 mg", dialysisDependent: true
  });
  assert.equal(result.context, "");
  assert.equal(result.hostId, "");
  assert.equal(result.showCurrentCrclSummary, false);
});

test("CrCl validity changes the status only; it never gates context or dose workflow visibility", () => {
  const resolve = loadResolver();
  const unassessed = resolve({ proposedStatin: "rosuvastatin", crcl: null, crclBand: null });
  const assessed = resolve({ proposedStatin: "rosuvastatin", crcl: 45.5, crclBand: "30-59" });
  assert.equal(unassessed.context, "proposed-statin");
  assert.equal(assessed.context, "proposed-statin");
  assert.equal(unassessed.valid, false);
  assert.equal(assessed.valid, true);
  assert.equal(unassessed.crclAlreadyValid, false);
  assert.equal(assessed.crclAlreadyValid, true);
});

test("CrCl context key changes with proposed or current regimen inputs", () => {
  const resolve = loadResolver();
  const base = resolve({ proposedStatin: "rosuvastatin", proposedDose: "10 mg" });
  const changedProposed = resolve({ proposedStatin: "rosuvastatin", proposedDose: "20 mg" });
  const changedCurrent = resolve({ proposedStatin: "rosuvastatin", proposedDose: "10 mg", currentStatin: "atorvastatin", currentDose: "40 mg" });
  assert.notEqual(base.contextKey, changedProposed.contextKey);
  assert.notEqual(base.contextKey, changedCurrent.contextKey);
  assert.equal(Object.isFrozen(base), true);
});


test("CrCl panel disclosure stays open across calculator and context updates", () => {
  const source = read("src/crcl-state-transitions.js");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  const resolve = context.CrclStateTransitions.resolveCrclPanelExpanded;

  assert.equal(resolve({ currentlyExpanded: true, contextActive: true }), true,
    "an open calculator remains open when its active context or calculated value changes");
  assert.equal(resolve({ currentlyExpanded: false, contextActive: true }), false,
    "a closed calculator stays closed during recalculation");
  assert.equal(resolve({ currentlyExpanded: true, contextActive: true, manualToggle: false }), false,
    "an explicit clinician collapse takes effect");
  assert.equal(resolve({ currentlyExpanded: false, contextActive: true, manualToggle: true }), true,
    "an explicit clinician open takes effect");
  assert.equal(resolve({ currentlyExpanded: true, contextActive: false }), false,
    "the panel closes when its parent clinical context no longer applies");
  assert.equal(resolve({ currentlyExpanded: true, contextActive: true, reset: true }), false,
    "form reset closes the panel");
  assert.equal(resolve({ currentlyExpanded: true, contextActive: true, contextChanged: true, crclValid: true }), false,
    "a valid CrCl remains collapsed when the shared card moves to a different host");
  assert.equal(resolve({ currentlyExpanded: true, contextActive: true, contextChanged: true, crclValid: false }), true,
    "a missing or stale CrCl does not forcibly close an already-open calculator");
  assert.equal(resolve({ currentlyExpanded: false, contextActive: true, contextChanged: true, crclValid: true }), false,
    "a valid CrCl stays collapsed in the new host");
  assert.equal(resolve({ currentlyExpanded: false, contextActive: true, contextChanged: true, crclValid: true, manualToggle: true }), true,
    "an explicit open in the new host overrides the automatic collapse");
});

test("CrCl recalculation integration preserves open state and does not scroll or move focus", () => {
  const treatmentPanel = read("src/ui-treatment-panel.js");
  const controller = read("src/app-controller.js");
  assert.match(treatmentPanel, /resolveCrclPanelExpanded\([\s\S]*?contextChanged: hostChanged[\s\S]*?crclValid: valid/);
  assert.match(treatmentPanel, /resolveCrclPanelExpanded\([\s\S]*?contextActive: false/);
  assert.doesNotMatch(treatmentPanel, /crclPanel["']?\)\.classList\.remove\(["']open["']\)/);
  const calculatorChange = controller.match(/function invalidateAppliedCrclForCalculatorChange\(\) \{([\s\S]*?)\n  \}/)?.[1] || "";
  assert.ok(calculatorChange);
  assert.doesNotMatch(calculatorChange, /scrollBy|scrollIntoView|\.focus\(/);
  assert.match(controller, /resolveCrclPanelExpanded\([\s\S]*?manualToggle: !panel\.classList\.contains\("open"\)/);
});
