import itertools
import json
import subprocess
import unittest
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "validation"))
from sg_frs_applicability_reference import resolve  # noqa: E402


class SgFrsApplicabilityReferenceTests(unittest.TestCase):
    def test_each_exclusion_and_no_exclusion(self):
        self.assertEqual(resolve(), {
            "fhAssessmentPending": False,
            "sgFrsNotApplicable": False,
        })
        for key in [
            "ascvd_selected", "fh_selected", "diabetes_selected",
            "ckd_selected", "dialysis_selected",
        ]:
            with self.subTest(key=key):
                self.assertTrue(resolve(**{key: True})["sgFrsNotApplicable"])

    def test_possible_fh_pending_semantics(self):
        self.assertEqual(resolve(
            possible_or_higher_fh=True
        ), {"fhAssessmentPending": True, "sgFrsNotApplicable": True})
        self.assertFalse(resolve(
            possible_or_higher_fh=True,
            fh_assessment_status="not-diagnosed",
        )["sgFrsNotApplicable"])
        self.assertFalse(resolve(
            fh_selected=True,
            possible_or_higher_fh=True,
        )["fhAssessmentPending"])
        self.assertTrue(resolve(
            fh_selected=True,
            possible_or_higher_fh=True,
        )["sgFrsNotApplicable"])

    def test_pending_requires_exact_pending_status(self):
        for status in ["not-diagnosed", "diagnosed", "", None, "PENDING"]:
            with self.subTest(status=status):
                result = resolve(
                    fh_assessment_status=status,
                    possible_or_higher_fh=True,
                )
                self.assertFalse(result["fhAssessmentPending"])

    def test_differential_against_production_javascript(self):
        cases = []
        bool_keys = [
            "ascvdSelected", "fhSelected", "possibleOrHigherFH",
            "diabetesSelected", "ckdSelected", "dialysisSelected",
        ]
        for values in itertools.product([False, True], repeat=len(bool_keys)):
            base = dict(zip(bool_keys, values))
            for status in ["pending", "not-diagnosed", "diagnosed", None]:
                cases.append({**base, "fhAssessmentStatus": status})
        runner = r"""
const fs = require('node:fs'), vm = require('node:vm');
const cases = JSON.parse(fs.readFileSync(0, 'utf8'));
const context = vm.createContext({});
vm.runInContext(fs.readFileSync('src/sg-frs-applicability-resolver.js', 'utf8'), context);
const api = context.SgFrsApplicabilityResolver;
const result = cases.map(x => api.resolve({
  ascvdSelected: x.ascvdSelected,
  fhSelected: x.fhSelected,
  fhAssessmentStatus: x.fhAssessmentStatus,
  possibleOrHigherFH: x.possibleOrHigherFH,
  diabetesSelected: x.diabetesSelected,
  ckdSelected: x.ckdSelected,
  dialysisSelected: x.dialysisSelected
}));
process.stdout.write(JSON.stringify(result));
"""
        result = subprocess.run(
            ["node", "-e", runner], cwd=ROOT, input=json.dumps(cases),
            text=True, capture_output=True, check=True,
        )
        actual = json.loads(result.stdout)
        expected = [resolve(
            ascvd_selected=x["ascvdSelected"],
            fh_selected=x["fhSelected"],
            fh_assessment_status=x["fhAssessmentStatus"],
            possible_or_higher_fh=x["possibleOrHigherFH"],
            diabetes_selected=x["diabetesSelected"],
            ckd_selected=x["ckdSelected"],
            dialysis_selected=x["dialysisSelected"],
        ) for x in cases]
        self.assertEqual(actual, expected)
        self.assertEqual(len(cases), 256)

    def test_source_contract(self):
        source = (ROOT / "src" / "sg-frs-applicability-resolver.js").read_text()
        self.assertIn('fhAssessmentStatus === "pending"', source)
        self.assertIn("Boolean(possibleOrHigherFH)", source)
        self.assertIn("dialysisSelected", source)
        self.assertIn("sgFrsNotApplicable", source)


if __name__ == "__main__":
    unittest.main()
