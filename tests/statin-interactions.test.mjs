import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(path.join(root, "src/statin-interactions.js"), "utf8");
const context = vm.createContext({});
vm.runInContext(source, context);
const api = context.StatinInteractionGuidance;

// Independently transcribed from ACE ACG v1.1, Supplement 1, Table 3,
// PDF page 17 (official ACE source; accessed 8 December 2026).
// "all" is one ACE table row applying to every statin, not six invented rows.
const expectedRows = [
  "all|colchicine|monitor",
  "all|gemfibrozil|avoid",
  "all|fenofibrate|monitor",
  "atorvastatin|clarithromycin|dose",
  "atorvastatin|erythromycin|monitor",
  "atorvastatin|fluconazole|monitor",
  "atorvastatin|itraconazole|dose",
  "atorvastatin|sacubitril-valsartan|monitor",
  "atorvastatin|verapamil|monitor",
  "lovastatin|amlodipine|dose",
  "lovastatin|amiodarone|dose",
  "lovastatin|clarithromycin|avoid",
  "lovastatin|diltiazem|dose",
  "lovastatin|erythromycin|avoid",
  "lovastatin|fluconazole|monitor",
  "lovastatin|itraconazole|avoid",
  "lovastatin|ticagrelor|dose",
  "lovastatin|verapamil|dose",
  "pitavastatin|erythromycin|dose",
  "pravastatin|clarithromycin|dose",
  "rosuvastatin|clopidogrel|dose",
  "simvastatin|amlodipine|dose",
  "simvastatin|amiodarone|dose",
  "simvastatin|clarithromycin|avoid",
  "simvastatin|diltiazem|dose",
  "simvastatin|erythromycin|avoid",
  "simvastatin|fluconazole|monitor",
  "simvastatin|itraconazole|avoid",
  "simvastatin|nirmatrelvir-ritonavir|avoid",
  "simvastatin|ticagrelor|dose",
  "simvastatin|verapamil|dose"
];

test("ACE Supplement 1 Table 3 is represented by the exact 31 statin–medicine rows", () => {
  const actualRows = Array.from(api.interactions)
    .flatMap((item) => Array.from(item.statins, (statin) => `${statin}|${item.medicine}|${item.level}`))
    .sort();
  assert.equal(api.interactions.length, 31, "one object per ACE table row");
  assert.deepEqual(actualRows, [...expectedRows].sort());
});

test("ACE all-statin rows apply to every supported statin without cross-statin leakage", () => {
  const statins = ["atorvastatin", "lovastatin", "pitavastatin", "pravastatin", "rosuvastatin", "simvastatin"];
  for (const statin of statins) {
    const rows = api.getApplicableInteractions(statin, ["colchicine", "gemfibrozil", "fenofibrate", "clarithromycin"]);
    assert.deepEqual(
      Array.from(rows, (item) => `${item.medicine}|${item.level}`),
      [
        "colchicine|monitor",
        "gemfibrozil|avoid",
        "fenofibrate|monitor",
        ...(statin === "atorvastatin" || statin === "lovastatin" || statin === "pravastatin" || statin === "simvastatin"
          ? ["clarithromycin|" + (statin === "lovastatin" || statin === "simvastatin" ? "avoid" : "dose")]
          : [])
      ]
    );
  }
  assert.equal(api.getApplicableInteractions("atorvastatin", ["nirmatrelvir-ritonavir"]).length, 0);
  assert.equal(api.getApplicableInteractions("rosuvastatin", ["itraconazole"]).length, 0);
});

test("all explicit ACE dose ceilings are applied and simultaneous limits use the lowest ceiling", () => {
  const ceilings = [
    ["simvastatin", "amlodipine", 20],
    ["simvastatin", "amiodarone", 20],
    ["simvastatin", "diltiazem", 10],
    ["simvastatin", "verapamil", 10],
    ["simvastatin", "ticagrelor", 40],
    ["lovastatin", "amiodarone", 40],
    ["lovastatin", "diltiazem", 20],
    ["lovastatin", "ticagrelor", 40],
    ["lovastatin", "verapamil", 20],
    ["atorvastatin", "clarithromycin", 20],
    ["atorvastatin", "itraconazole", 20],
    ["pitavastatin", "erythromycin", 1],
    ["pravastatin", "clarithromycin", 40],
    ["rosuvastatin", "clopidogrel", 20],
    ["rosuvastatin", "fenofibrate", 10],
    ["rosuvastatin", "gemfibrozil", 10]
  ];
  for (const [statin, medicine, maxDoseMg] of ceilings) {
    assert.equal(api.getStatinInteractionDoseRule(statin, [medicine]).maxDoseMg, maxDoseMg, statin + " + " + medicine);
  }
  assert.equal(api.getStatinInteractionDoseRule("simvastatin", ["amlodipine", "diltiazem"]).maxDoseMg, 10);
  assert.equal(api.getStatinInteractionDoseRule("rosuvastatin", ["fenofibrate"]).maxDoseMg, 10,
    "ACE Supplement 1 Table 3 caps rosuvastatin at 10 mg daily with fenofibrate");
  assert.equal(api.getStatinInteractionDoseRule("atorvastatin", ["fenofibrate"]).maxDoseMg, null,
    "the fenofibrate dose ceiling is rosuvastatin-specific");
  assert.equal(api.getStatinInteractionDoseRule("rosuvastatin", ["fenofibrate", "gemfibrozil"]).maxDoseMg, 10);
  assert.equal(api.getStatinInteractionDoseRule("lovastatin", ["amlodipine"]).maxDoseMg, null,
    "ACE says consider limiting lovastatin with amlodipine; it is not a mandatory numeric ceiling");
});

test("ACE avoid/stop pairs remain distinct from dose-limit and monitor-only pairs", () => {
  const avoidPairs = [
    ["simvastatin", "clarithromycin"],
    ["simvastatin", "erythromycin"],
    ["simvastatin", "itraconazole"],
    ["simvastatin", "nirmatrelvir-ritonavir"],
    ["lovastatin", "clarithromycin"],
    ["lovastatin", "erythromycin"],
    ["lovastatin", "itraconazole"]
  ];
  for (const [statin, medicine] of avoidPairs) {
    assert.equal(api.getStatinInteractionDoseRule(statin, [medicine]).blocked, true, statin + " + " + medicine);
  }
  assert.equal(api.getStatinInteractionDoseRule("atorvastatin", ["clarithromycin"]).blocked, false);
  assert.equal(api.getStatinInteractionDoseRule("simvastatin", ["fluconazole"]).blocked, false);
  assert.equal(api.getStatinInteractionDoseRule("atorvastatin", ["gemfibrozil"]).blocked, false,
    "gemfibrozil remains a high-risk avoid-where-possible advisory, not a silent hard block");
});
