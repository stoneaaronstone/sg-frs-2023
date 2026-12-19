import unittest
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "validation"))
from ace_condition_targets_reference import ascvd_target, ckd_target, dm_target  # noqa: E402


class AceConditionTargetReferenceTests(unittest.TestCase):
    def test_dm_target_requires_risk_assessment_unless_ckd_is_present(self):
        self.assertIsNone(dm_target("not-assessed"))
        self.assertEqual(dm_target("present"), 1.8)
        self.assertEqual(dm_target("none"), 2.6)
        self.assertEqual(dm_target("not-assessed", ckd_present=True), 1.8)
        self.assertEqual(dm_target("none", ckd_present=True), 1.8)
        self.assertEqual(dm_target("present", ckd_present=True), 1.8)
        self.assertIsNone(dm_target("unknown"))
        self.assertIsNone(dm_target(""))

    def test_ckd_target(self):
        self.assertEqual(ckd_target(), 2.6)

    def test_ascvd_subtype_targets_require_explicit_classification(self):
        self.assertIsNone(ascvd_target(None))
        self.assertIsNone(ascvd_target(""))
        self.assertIsNone(ascvd_target("unselected"))
        self.assertEqual(ascvd_target("acs"), 1.4)
        self.assertEqual(ascvd_target("other"), 1.8)

    def test_source_contract_keeps_target_assignments_and_precedence_explicit(self):
        source = (ROOT / "src" / "app-controller.js").read_text()
        asc_start = source.index('if (pathway === "ASCVD")')
        fh_start = source.index('else if (pathway === "FH"')
        dm_start = source.index('else if (pathway === "DM")')
        ckd_start = source.index('else if (pathway === "CKD")')
        severe_start = source.index('else if (pathway === "LDL-C >4.9")', ckd_start)
        asc = source[asc_start:fh_start]
        dm = source[dm_start:ckd_start]
        ckd = source[ckd_start:severe_start]
        resolver = (ROOT / "src" / "lipid-pathway-resolver.js").read_text()

        self.assertIn("acs ? 1.4 : 1.8", asc)
        self.assertIn("dmRiskUnassessed", dm)
        self.assertIn("targetMmol = 1.8", dm)
        self.assertIn("targetMmol = 2.6", dm)
        self.assertIn('dmRiskStatus === "present" || ckdPathway', dm)
        self.assertIn("targetMmol = 2.6", ckd)
        self.assertIn("if (ascvd)", resolver)
        self.assertIn("else if (fh)", resolver)
        self.assertIn("else if (dm)", resolver)
        self.assertIn("else if (ckd)", resolver)


if __name__ == "__main__":
    unittest.main()
