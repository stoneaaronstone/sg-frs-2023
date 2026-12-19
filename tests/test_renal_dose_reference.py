import itertools
import json
import subprocess
import unittest
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "validation"))
from renal_dose_reference import (  # noqa: E402
    calculate_cockcroft_gault,
    crcl_band,
    pitavastatin_band,
    pitavastatin_dose_options,
    select_statin_renal_doses,
)


class RenalDoseReferenceTests(unittest.TestCase):
    def test_cockcroft_gault_exact_crcl_boundaries(self):
        self.assertIsNone(crcl_band(None))
        self.assertIsNone(crcl_band(0))
        self.assertEqual(crcl_band(29.999), "lt30")
        self.assertEqual(crcl_band(30), "30to59")
        self.assertEqual(crcl_band(59.999), "30to59")
        self.assertEqual(crcl_band(60), "ge60")

    def test_cockcroft_gault_validation_and_sex_factor(self):
        male = calculate_cockcroft_gault(40, "male", "70", "100", "umol")
        female = calculate_cockcroft_gault(40, "female", "70", "100", "umol")
        self.assertIsNotNone(male)
        self.assertAlmostEqual(female["crcl"], male["crcl"] * 0.85)
        invalid = (
            (17, "male", 70, 100, "umol"),
            (121, "male", 70, 100, "umol"),
            (40, "other", 70, 100, "umol"),
            (40, "male", 19.9, 100, "umol"),
            (40, "male", 70, 9.9, "umol"),
            (40, "male", 70, 2001, "umol"),
            (40, "male", 70, 0.09, "mgdl"),
            (40, "male", 70, 25.1, "mgdl"),
            (40, "male", 70, 100, "invalid"),
        )
        for args in invalid:
            with self.subTest(args=args):
                self.assertIsNone(calculate_cockcroft_gault(*args))

    def test_pitavastatin_exact_boundaries_and_dialysis(self):
        expected = {
            None: "unassessed", "": "unassessed", "0": "invalid",
            "14.999": "lt15", "15": "15to60", "60": "15to60",
            "60.001": "gt60",
        }
        for value, band in expected.items():
            with self.subTest(value=value):
                self.assertEqual(pitavastatin_band(value), band)
        self.assertEqual(pitavastatin_dose_options("14.999"),
                         ["Review eGFR and product information"])
        self.assertEqual(pitavastatin_dose_options("15"),
                         ["1 mg once daily", "2 mg once daily"])
        self.assertEqual(len(pitavastatin_dose_options("60.001")), 3)
        dialysis = pitavastatin_dose_options("8", dialysis_dependent=True)
        self.assertEqual(len(dialysis), 2)
        self.assertTrue(all(x.startswith(("1 mg", "2 mg")) for x in dialysis))

    def test_statinspecific_renal_selection(self):
        base = ["5 mg once daily", "10 mg once daily", "20 mg once daily",
                "40 mg once daily"]
        self.assertEqual(select_statin_renal_doses(
            "rosuvastatin", base, True, "lt30"), [])
        self.assertEqual(select_statin_renal_doses(
            "rosuvastatin", base, True, "30to59"),
            ["5 mg once daily", "10 mg once daily", "20 mg once daily"])
        self.assertEqual(select_statin_renal_doses(
            "rosuvastatin", base, False, "lt30"), base)
        self.assertEqual(len(select_statin_renal_doses(
            "pravastatin", [], False)), 2)
        self.assertEqual(len(select_statin_renal_doses(
            "pitavastatin", [], crcl="8", dialysis_dependent=True)), 2)

    def test_differential_against_production_javascript(self):
        runner = """
const fs = require('node:fs');
const vm = require('node:vm');
const context = vm.createContext({});
for (const file of ['src/cockcroft-gault.js', 'src/pitavastatin-renal.js',
                    'src/statin-renal-dose-selector.js']) {
  vm.runInContext(fs.readFileSync(file, 'utf8'), context);
}
const cases = JSON.parse(fs.readFileSync(0, 'utf8'));
const cg = context.CockcroftGaultCalculator;
const pita = context.PitavastatinRenalRules;
const selector = context.StatinRenalDoseSelector;
const result = cases.map(c => {
  const calculated = cg.calculateCockcroftGault({
    age: c.age, sex: c.sex, weight: c.weight,
    serumCreatinine: c.scr, unit: c.unit
  });
  return {
    cg: calculated && { crcl: calculated.crcl, band: calculated.band },
    pitaBand: pita.getPitavastatinCrclBand(c.pita === null ? null : Number(c.pita)),
    pitaDoses: pita.pitavastatinDoseOptionsForCrCl(
      c.pita === null ? null : Number(c.pita), null, c.dialysis
    ),
    rosuvastatin: selector.selectStatinRenalDoseOptions({
      drug: 'rosuvastatin', baseDoseOptions: c.base,
      crclValid: c.crclValid, crclBand: c.band
    }).doseOptions
  };
});
process.stdout.write(JSON.stringify(result));
"""
        cg_inputs = itertools.product(
            (18, 40, 75, 120), ("male", "female"),
            ("20", "70.5", "250"), ("10", "100", "2000"), ("umol",)
        )
        cases = []
        for age, sex, weight, scr, unit in cg_inputs:
            for pita, dialysis in (("14.999", False), ("15", False),
                                   ("60", False), ("60.001", False),
                                   ("8", True), (None, False)):
                cases.append({
                    "age": age, "sex": sex, "weight": weight, "scr": scr,
                    "unit": unit, "pita": pita, "dialysis": dialysis,
                    "base": ["5 mg once daily", "10 mg once daily",
                             "20 mg once daily", "40 mg once daily"],
                    "crclValid": True, "band": "30to59",
                })
        completed = subprocess.run(
            ["node", "-e", runner],
            input=json.dumps(cases, separators=(",", ":")),
            text=True, capture_output=True, cwd=ROOT, check=True,
        )
        actual = json.loads(completed.stdout)
        self.assertEqual(len(actual), len(cases))
        for case, js in zip(cases, actual):
            with self.subTest(case=case):
                py_cg = calculate_cockcroft_gault(
                    case["age"], case["sex"], case["weight"],
                    case["scr"], case["unit"],
                )
                self.assertEqual(js["cg"] is None, py_cg is None)
                if py_cg is not None:
                    self.assertAlmostEqual(js["cg"]["crcl"], py_cg["crcl"], places=12)
                    self.assertEqual(js["cg"]["band"], py_cg["band"])
                self.assertEqual(js["pitaBand"], pitavastatin_band(case["pita"]))
                self.assertEqual(js["pitaDoses"], pitavastatin_dose_options(
                    case["pita"], case["dialysis"]
                ))
                self.assertEqual(js["rosuvastatin"], select_statin_renal_doses(
                    "rosuvastatin", case["base"], True, case["band"]
                ))

    def test_documented_source_contract(self):
        cg_source = (ROOT / "src" / "cockcroft-gault.js").read_text()
        rosuvastatin = (ROOT / "src" / "rosuvastatin-renal.js").read_text()
        pitavastatin = (ROOT / "src" / "pitavastatin-renal.js").read_text()
        selector = (ROOT / "src" / "statin-renal-dose-selector.js").read_text()

        self.assertIn("input.age < 18 || input.age > 120", cg_source)
        self.assertIn("weightValue < 20 || weightValue > 250", cg_source)
        self.assertIn("function crclBandFromFraction(fraction)", cg_source)
        self.assertIn("compareFractionToInteger(fraction, 30) < 0", cg_source)
        self.assertIn("compareFractionToInteger(fraction, 60) < 0", cg_source)
        self.assertIn('renalBand === "lt30"', rosuvastatin)
        self.assertIn('renalBand === "30to59"', rosuvastatin)
        self.assertIn("Doses &gt;20 mg daily must not be used", rosuvastatin)
        self.assertIn('if (band === "lt15")', pitavastatin)
        self.assertIn('if (band === "15to60")', pitavastatin)
        self.assertIn('drug === "rosuvastatin" && crclValid', selector)
        self.assertIn('drug === "pravastatin"', selector)


if __name__ == "__main__":
    unittest.main()
