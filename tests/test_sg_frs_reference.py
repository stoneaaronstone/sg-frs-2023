import itertools
import json
import subprocess
import sys
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "validation"))
from sg_frs_reference import age_band_index, calculate  # noqa: E402

RUNNER = ROOT / "tests" / "sg_frs_differential_runner.mjs"


class SgFrsReferenceTests(unittest.TestCase):
    def test_exact_age_boundaries(self):
        expected = {
            19: None, 20: 0, 34: 0, 35: 1, 39: 1, 40: 2, 44: 2,
            45: 3, 49: 3, 50: 4, 54: 4, 55: 5, 59: 5, 60: 6,
            64: 6, 65: 7, 69: 7, 70: 8, 74: 8, 75: 9, 79: 9, 80: None,
        }
        for age, band in expected.items():
            with self.subTest(age=age):
                self.assertEqual(age_band_index(age), band)
        self.assertIsNone(age_band_index(35.0))
        self.assertIsNone(age_band_index(True))

    def test_reference_tables_against_production_javascript_exhaustively(self):
        # 24,000 combinations cover both sexes, all ethnicities, all age strata,
        # every TC/HDL/SBP band, both BP-treatment states and smoking states.
        ages = (20, 35, 40, 45, 50, 55, 60, 65, 70, 75)
        cases = [
            {
                "age": age,
                "sex": sex,
                "ethnicity": ethnicity,
                "tc_band": tc,
                "hdl_band": hdl,
                "smoker": smoker,
                "bp_treated": treated,
                "sbp_band": sbp,
            }
            for age, sex, ethnicity, tc, hdl, smoker, treated, sbp
            in itertools.product(
                ages, ("male", "female"), ("Chinese", "Malay", "Indian"),
                range(5), range(4), (False, True), (False, True), range(5)
            )
        ]
        payload = json.dumps(cases, separators=(",", ":"))
        completed = subprocess.run(
            ["node", str(RUNNER)],
            input=payload,
            text=True,
            capture_output=True,
            cwd=ROOT,
            check=True,
        )
        actual = json.loads(completed.stdout)
        self.assertEqual(len(actual), len(cases))

        for case, js_result in zip(cases, actual):
            py_result = calculate(
                case["age"], case["sex"], case["ethnicity"],
                case["tc_band"], case["hdl_band"], case["smoker"],
                case["bp_treated"], case["sbp_band"],
            )
            with self.subTest(case=case):
                self.assertEqual(js_result, py_result)


if __name__ == "__main__":
    unittest.main()
