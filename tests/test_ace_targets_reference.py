import itertools
import json
import subprocess
import unittest
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "validation"))
from ace_targets_reference import fh_target, primary_prevention_target  # noqa: E402


class AceTargetReferenceTests(unittest.TestCase):
    def test_primary_prevention_exact_boundaries(self):
        expected = {
            -0.1: None, 0: 3.4, 4.99: 3.4, 5: 3.4,
            9.99: 3.4, 10: 2.6, 20: 2.6, 20.0001: 1.8,
        }
        for risk, target in expected.items():
            with self.subTest(risk=risk):
                self.assertEqual(primary_prevention_target(risk), target)
        self.assertIsNone(primary_prevention_target(None))
        self.assertIsNone(primary_prevention_target("10"))

    def test_fh_age_and_risk_factor_boundaries(self):
        self.assertEqual(fh_target("40", False, True)["target"], 2.6)
        self.assertEqual(fh_target("41", False, False)["target"], 1.8)
        self.assertEqual(fh_target("40", True, False)["target"], 1.8)
        self.assertIsNone(fh_target("40", False, False)["target"])
        self.assertEqual(fh_target("", True, False)["target"], 1.8)
        self.assertIsNone(fh_target("", False, True)["target"])
        self.assertIsNone(fh_target("40.5", False, True)["target"])
        self.assertIsNone(fh_target("17", False, True)["target"])
        self.assertIsNone(fh_target("121", False, True)["target"])

    def test_differential_against_production_javascript(self):
        runner = """
const fs = require('node:fs');
const vm = require('node:vm');
const context = vm.createContext({});
vm.runInContext(fs.readFileSync('src/ace-lipid-targets.js', 'utf8'), context);
const cases = JSON.parse(fs.readFileSync(0, 'utf8'));
const api = context.ACELipidTargets;
process.stdout.write(JSON.stringify(cases.map(c => ({
  primary: api.getAcePrimaryPreventionTarget(c.risk),
  fh: api.resolveAceFhTarget(c.age, c.additionalRisk, c.complete)
}))));
"""
        risks = [None, -0.1, 0, 4.99, 5, 9.99, 10, 20, 20.0001, 25]
        ages = ["", "40", "41", "18", "120", "17", "40.5", "121", "invalid"]
        cases = [
            {"risk": risk, "age": age, "additionalRisk": additional, "complete": complete}
            for risk, age, additional, complete
            in itertools.product(risks, ages, (False, True), (False, True))
        ]
        completed = subprocess.run(
            ["node", "-e", runner],
            input=json.dumps(cases, separators=(",", ":")),
            text=True, capture_output=True, cwd=ROOT, check=True,
        )
        actual = json.loads(completed.stdout)
        self.assertEqual(len(actual), len(cases))
        for case, js in zip(cases, actual):
            with self.subTest(case=case):
                self.assertEqual(js["primary"], primary_prevention_target(case["risk"]))
                self.assertEqual(js["fh"], fh_target(
                    case["age"], case["additionalRisk"], case["complete"]
                ))


if __name__ == "__main__":
    unittest.main()
