import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(path.join(root, "src/rosuvastatin-renal.js"), "utf8");
const context = vm.createContext({});
vm.runInContext(source, context);
const guidance = context.RosuvastatinRenalGuidance;

test("rosuvastatin renal guidance preserves unassessed and invalid CrCl states", () => {
  const pending = guidance.evaluateRosuvastatinRenal(null);
  assert.equal(pending.bandLabel, "Not Entered");
  assert.equal(pending.boxClass, "pending");
  assert.match(pending.shortNote, /unverified/i);
  assert.match(pending.html, /dose options remain available/i);
  for (const value of [0, -1, NaN, Infinity]) {
    const invalid = guidance.evaluateRosuvastatinRenal(value);
    assert.equal(invalid.bandLabel, "Invalid CrCl");
    assert.equal(invalid.boxClass, "danger");
  }
});

test("rosuvastatin renal guidance preserves <30 contraindication and 30–59 maximum 20 mg/day", () => {
  const below = guidance.evaluateRosuvastatinRenal(29.999, "lt30");
  assert.equal(below.boxClass, "danger");
  assert.match(below.shortNote, /CONTRAINDICATED/);
  assert.match(below.html, /Avoid rosuvastatin/);

  for (const value of [30, 45, 59.999]) {
    const capped = guidance.evaluateRosuvastatinRenal(value, "30to59");
    assert.equal(capped.boxClass, "warn");
    assert.match(capped.shortNote, /MAX 20 mg\/day/);
    assert.match(capped.html, /Doses &gt;20 mg daily must not be used/);
  }
});

test("rosuvastatin renal guidance preserves ≥60 and Asian dosing information", () => {
  const normal = guidance.evaluateRosuvastatinRenal(60, "ge60");
  assert.equal(normal.bandLabel, "CrCl 60.000 mL/min (≥60)");
  assert.match(normal.shortNote, /Asian start 5 mg\/day/);
  assert.match(normal.html, /initial dose of <strong>5 mg once daily<\/strong>/);
  assert.match(normal.html, /doses <strong>&gt;20 mg daily<\/strong> require caution/);
});

test("CrCl display preserves the exact renal band when rounded display reaches a boundary", () => {
  assert.equal(guidance.formatCrclDisplay(29.9996, "lt30"), "30.000 mL/min (actual value <30)");
  assert.equal(guidance.formatCrclDisplay(59.9996, "30to59"), "60.000 mL/min (actual value <60)");
  assert.equal(guidance.formatCrclDisplay(60, "ge60"), "60.000 mL/min");
});
