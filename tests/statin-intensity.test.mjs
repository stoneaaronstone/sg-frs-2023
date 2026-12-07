import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(path.join(root, "src/statin-intensity.js"), "utf8");
const context = { window: {} };
vm.runInNewContext(source, context);
const rules = context.window.StatinIntensityRules;

test("pathway recommendation preserves incomplete, dialysis and intensity wording", () => {
  assert.equal(rules.recommendedStatinIntensity("Incomplete", "Incomplete"), "none");
  assert.equal(rules.recommendedStatinIntensity("High-intensity statin", "Complete"), "high");
  assert.equal(rules.recommendedStatinIntensity("Maximally tolerated statin", "Complete"), "high");
  assert.equal(rules.recommendedStatinIntensity("At least moderate intensity", "Complete"), "moderate");
  assert.equal(rules.recommendedStatinIntensity("Risk-benefit discussion", "Complete"), "moderate");
  assert.equal(rules.recommendedStatinIntensity("Dialysis-dependent pathway", "Complete"), "none");
  assert.equal(rules.recommendedStatinIntensity("Lifestyle-first", "Complete"), "none");
});

test("recorded statin intensity preserves the existing dose thresholds and unique drug keys", () => {
  assert.equal((source.match(/pitavastatin:/g) || []).length, 1, "pitavastatin must have exactly one threshold entry");
  const cases = [
    ["atorvastatin","9.9","none"],["atorvastatin","10","moderate"],["atorvastatin","39.9","moderate"],["atorvastatin","40","high"],
    ["rosuvastatin","4.9","none"],["rosuvastatin","5","moderate"],["rosuvastatin","19.9","moderate"],["rosuvastatin","20","high"],
    ["pitavastatin","0.9","none"],["pitavastatin","1","moderate"],["pitavastatin","2","moderate"],["pravastatin","40","moderate"],
    ["simvastatin","20","moderate"],["lovastatin","40","moderate"],
    ["unknown","100","none"],["atorvastatin","","none"],["atorvastatin","0","none"],["","40","none"]
  ];
  for (const [statin,dose,expected] of cases) assert.equal(rules.getRecordedStatinIntensity(statin,dose), expected, statin+" "+dose);
});

test("switch shortlist never drops below recorded intensity", () => {
  assert.deepEqual(
    Array.from(rules.filterStatinSwitchOptions("atorvastatin","40","rosuvastatin",["5 mg","10 mg","20 mg","40 mg"])),
    ["20 mg","40 mg"]
  );
  assert.deepEqual(
    Array.from(rules.filterStatinSwitchOptions("atorvastatin","20","pravastatin",["20 mg","40 mg"])),
    ["40 mg"]
  );
  assert.deepEqual(
    Array.from(rules.filterStatinSwitchOptions("","", "pitavastatin",["1 mg","2 mg","4 mg"])),
    ["1 mg","2 mg","4 mg"]
  );
  assert.deepEqual(
    Array.from(rules.filterStatinSwitchOptions("pitavastatin","1","pravastatin",["10 mg","20 mg","40 mg"])),
    ["40 mg"]
  );
});

test("intensity resolution preserves documented high-intensity intolerance exception", () => {
  assert.equal(rules.resolveStatinIntensity("none","high",false),"none");
  assert.equal(rules.resolveStatinIntensity("high","high",false),"high");
  assert.equal(rules.resolveStatinIntensity("high","none",true),"moderate");
  assert.equal(rules.resolveStatinIntensity("moderate","high",false),"high");
  assert.equal(rules.resolveStatinIntensity("moderate","none",false),"moderate");
});
