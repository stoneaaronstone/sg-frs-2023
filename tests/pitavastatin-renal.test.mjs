import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(path.join(root, "src/pitavastatin-renal.js"), "utf8");
const context = vm.createContext({});
vm.runInContext(source, context);
const rules = context.PitavastatinRenalRules;

test("pitavastatin CrCl bands preserve inclusive 15–60 mL/min boundaries", () => {
  const cases = [
    [null, null, "unassessed"], [0, null, "invalid"], [-1, null, "invalid"],
    [14.999, "14.999", "lt15"], [15, "15", "15to60"],
    [29.999, "29.999", "15to60"], [60, "60", "15to60"],
    [60.001, "60.001", "gt60"]
  ];
  for (const [value, exact, expected] of cases) {
    const fraction = exact === null ? null : rules.getPitavastatinCrclBand(value) && (() => {
      const match = exact.match(/^(\d+)(?:\.(\d+))?$/);
      const decimals = match[2] || "";
      return { n: BigInt(match[1] + decimals), d: 10n ** BigInt(decimals.length) };
    })();
    assert.equal(rules.getPitavastatinCrclBand(value, fraction), expected, String(value));
  }
});

test("pitavastatin exact decimal values do not round across 15 or 60", () => {
  const justBelow15 = { n: 149999999999999999n, d: 10000000000000000n };
  const justAbove60 = { n: 60000000000000001n, d: 1000000000000000n };
  assert.equal(rules.getPitavastatinCrclBand(15, justBelow15), "lt15");
  assert.equal(rules.getPitavastatinCrclBand(60, justAbove60), "gt60");
  assert.equal(rules.getPitavastatinCrclBand(60, { n: 60n, d: 1n }), "15to60");
});

test("pitavastatin dose options preserve unassessed, invalid and renal-band behaviour", () => {
  assert.deepEqual(Array.from(rules.pitavastatinDoseOptionsForCrCl(null)), [
    "1 mg once daily", "2 mg once daily", "4 mg once daily (renal status unassessed; verify before prescribing)"
  ]);
  assert.deepEqual(Array.from(rules.pitavastatinDoseOptionsForCrCl(0)), []);
  assert.deepEqual(Array.from(rules.pitavastatinDoseOptionsForCrCl(14.999)), [
    "Review eGFR and product information"
  ]);
  assert.deepEqual(Array.from(rules.pitavastatinDoseOptionsForCrCl(null, null, true)), [
    "1 mg once daily (initial dose; Singapore product information for ESRD receiving haemodialysis)",
    "2 mg once daily (maximum dose; Singapore product information for ESRD receiving haemodialysis)"
  ]);
  assert.deepEqual(Array.from(rules.pitavastatinDoseOptionsForCrCl(15)), ["1 mg once daily", "2 mg once daily"]);
  assert.deepEqual(Array.from(rules.pitavastatinDoseOptionsForCrCl(60)), ["1 mg once daily", "2 mg once daily"]);
  assert.deepEqual(Array.from(rules.pitavastatinDoseOptionsForCrCl(60.001)), ["1 mg once daily", "2 mg once daily", "4 mg once daily"]);
});
