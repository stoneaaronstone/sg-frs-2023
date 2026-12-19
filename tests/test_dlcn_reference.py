import itertools
import json
import subprocess
import unittest
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "validation"))
from dlcn_reference import calculate  # noqa: E402


class DlcnReferenceTests(unittest.TestCase):
    def test_local_source_boundaries(self):
        expected = {
            "3.99": 0, "4.00": 1, "4.99": 1, "5.00": 3,
            "6.49": 3, "6.50": 5, "8.49": 5, "8.50": 8,
        }
        for ldl, points in expected.items():
            with self.subTest(ldl=ldl):
                self.assertEqual(calculate(ldl, "0", "0", "0", "")["ldlPoints"], points)

    def test_category_boundaries(self):
        for points, category in ((2, "Unlikely"), (3, "Possible"),
                                 (5, "Possible"), (6, "Probable"),
                                 (8, "Probable"), (9, "Definite")):
            with self.subTest(points=points):
                self.assertEqual(calculate("", str(points), "0", "0", "")["category"], category)

    def test_differential_against_production_javascript(self):
        runner = """
const fs = require('node:fs');
const vm = require('node:vm');
const context = vm.createContext({});
vm.runInContext(fs.readFileSync('src/dlcn.js', 'utf8'), context);
const cases = JSON.parse(fs.readFileSync(0, 'utf8'));
const score = context.DLCNScorer.calculateDLCNScore;
process.stdout.write(JSON.stringify(cases.map(c => score(c))));
"""
        ldl_values = ("", "3.99", "4.00", "4.99", "5.00", "6.49",
                      "6.50", "8.49", "8.50", "20.01", "-1", "invalid")
        domains = (("", "0", "1", "2"), ("", "0", "1", "2"),
                   ("", "0", "4", "6"), ("", "0", "8"))
        cases = [
            {"untreatedRaw": ldl, "familyRaw": family,
             "clinicalRaw": clinical, "physicalRaw": physical,
             "genetic": genetic}
            for ldl, family, clinical, physical, genetic
            in itertools.product(ldl_values, *domains)
        ]
        payload = json.dumps(cases, separators=(",", ":"))
        completed = subprocess.run(
            ["node", "-e", runner], input=payload, text=True,
            capture_output=True, cwd=ROOT, check=True,
        )
        actual = json.loads(completed.stdout)
        self.assertEqual(len(actual), len(cases))
        for case, js in zip(cases, actual):
            py = calculate(case["untreatedRaw"], case["familyRaw"],
                            case["clinicalRaw"], case["physicalRaw"],
                            case["genetic"])
            for key, value in py.items():
                with self.subTest(case=case, field=key):
                    self.assertEqual(js[key], value)


if __name__ == "__main__":
    unittest.main()
