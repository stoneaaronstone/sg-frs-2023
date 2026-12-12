import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(path.join(root, "src/dlcn.js"), "utf8");
const context = vm.createContext({});
vm.runInContext(source, context);
const score = context.DLCNScorer.calculateDLCNScore;

test("DLCN scorer preserves untreated LDL-C thresholds", () => {
  const cases = [[3.99,0],[4.0,1],[4.99,1],[5.0,3],[6.49,3],[6.5,5],[8.49,5],[8.5,8]];
  for (const [ldl, points] of cases) {
    const result = score({ untreatedRaw:String(ldl), familyRaw:"0", clinicalRaw:"0", physicalRaw:"0", genetic:false });
    assert.equal(result.ldlPoints, points, "LDL-C "+ldl);
  }
});

test("DLCN scorer preserves category thresholds and genetic points", () => {
  const cases = [[2,"Unlikely"],[3,"Possible"],[6,"Probable"],[9,"Definite"]];
  for (const [points, category] of cases) {
    const result = score({ untreatedRaw:"", familyRaw:String(points), clinicalRaw:"0", physicalRaw:"0", genetic:false });
    assert.equal(result.category, category);
  }
  assert.equal(score({ untreatedRaw:"", familyRaw:"0", clinicalRaw:"0", physicalRaw:"0", genetic:true }).total, 8);
});

test("DLCN scorer preserves incomplete, zero-point and invalid LDL states", () => {
  const zero = score({ untreatedRaw:"", familyRaw:"0", clinicalRaw:"0", physicalRaw:"0", genetic:false });
  assert.equal(zero.total, 0);
  assert.equal(zero.category, "Unlikely");
  assert.equal(zero.assessed, true);
  assert.equal(zero.complete, false);
  assert.equal(zero.validUntreated, true);
  const untouched = score({ untreatedRaw:"", familyRaw:"", clinicalRaw:"", physicalRaw:"", genetic:false });
  assert.equal(untouched.assessed,false);
  assert.equal(untouched.complete,false);
  const invalid = score({ untreatedRaw:"20.01", familyRaw:"0", clinicalRaw:"0", physicalRaw:"0", genetic:false });
  assert.equal(invalid.validUntreated,false);
  assert.equal(invalid.untreated,20.01);
});

test("DLCN distinguishes an unassessed genetic test from a documented negative result", () => {
  const base = { untreatedRaw: "", familyRaw: "", clinicalRaw: "", physicalRaw: "" };
  const notAssessed = score({ ...base, genetic: "" });
  const testedNegative = score({ ...base, genetic: "0" });
  const pathogenic = score({ ...base, genetic: "8" });

  assert.equal(notAssessed.genetic, 0);
  assert.equal(notAssessed.geneticAssessed, false);
  assert.equal(notAssessed.assessed, false);
  assert.match(notAssessed.geneticStatus, /not assessed/i);

  assert.equal(testedNegative.genetic, 0);
  assert.equal(testedNegative.geneticAssessed, true);
  assert.equal(testedNegative.assessed, true);
  assert.match(testedNegative.geneticStatus, /tested: no/i);

  assert.equal(pathogenic.genetic, 8);
  assert.equal(pathogenic.geneticAssessed, true);
  assert.equal(pathogenic.total, 8);
  assert.equal(pathogenic.category, "Probable");
  assert.match(pathogenic.geneticStatus, /pathogenic/i);
});
