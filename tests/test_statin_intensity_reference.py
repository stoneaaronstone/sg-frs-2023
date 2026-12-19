import json
import subprocess
import unittest
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "validation"))
from statin_intensity_reference import (  # noqa: E402
    filter_switch_options, recorded_intensity, recommended_intensity, resolve_intensity,
)


class StatinIntensityReferenceTests(unittest.TestCase):
    def test_recorded_intensity_boundaries(self):
        cases = [
            ("atorvastatin", "9.9", "none"), ("atorvastatin", "10", "moderate"),
            ("atorvastatin", "39.9", "moderate"), ("atorvastatin", "40", "high"),
            ("rosuvastatin", "4.9", "none"), ("rosuvastatin", "5", "moderate"),
            ("rosuvastatin", "19.9", "moderate"), ("rosuvastatin", "20", "high"),
            ("pitavastatin", "0.9", "none"), ("pitavastatin", "1", "moderate"),
            ("pravastatin", "9.9", "none"), ("pravastatin", "10", "low"),
            ("pravastatin", "39.9", "low"), ("pravastatin", "40", "moderate"),
            ("simvastatin", "4.9", "none"), ("simvastatin", "5", "low"),
            ("simvastatin", "19.9", "low"), ("simvastatin", "20", "moderate"),
            ("lovastatin", "19.9", "none"), ("lovastatin", "20", "low"),
            ("lovastatin", "39.9", "low"), ("lovastatin", "40", "moderate"),
            ("unknown", "100", "none"), ("atorvastatin", "", "none"),
            ("atorvastatin", "0", "none"), ("", "40", "none"),
            ("atorvastatin", "20 mg daily", "moderate"),
            ("atorvastatin", "Infinity", "none"),
        ]
        for statin, dose, expected in cases:
            with self.subTest(statin=statin, dose=dose):
                self.assertEqual(recorded_intensity(statin, dose), expected)

    def test_pathway_recommendation_and_resolution(self):
        self.assertEqual(recommended_intensity("Incomplete", "Incomplete"), "none")
        self.assertEqual(recommended_intensity("High-intensity statin", "Complete"), "high")
        self.assertEqual(recommended_intensity("Maximally tolerated statin", "Complete"), "high")
        self.assertEqual(recommended_intensity("At least moderate intensity", "Complete"), "moderate")
        self.assertEqual(recommended_intensity("Risk-benefit discussion", "Complete"), "moderate")
        self.assertEqual(recommended_intensity("Dialysis-dependent pathway", "Complete"), "none")
        self.assertEqual(recommended_intensity("Lifestyle-first", "Complete"), "none")
        self.assertEqual(resolve_intensity("none", "high", False), "none")
        self.assertEqual(resolve_intensity("high", "high", False), "high")
        self.assertEqual(resolve_intensity("high", "none", True), "moderate")
        self.assertEqual(resolve_intensity("moderate", "high", False), "high")
        self.assertEqual(resolve_intensity("moderate", "none", False), "moderate")

    def test_switch_shortlist_does_not_drop_below_recorded_tier(self):
        self.assertEqual(
            filter_switch_options("atorvastatin", "40", "rosuvastatin",
                                  ["5 mg", "10 mg", "20 mg", "40 mg"]),
            ["20 mg", "40 mg"],
        )
        self.assertEqual(
            filter_switch_options("atorvastatin", "20", "pravastatin",
                                  ["20 mg", "40 mg"]),
            ["40 mg"],
        )
        self.assertEqual(
            filter_switch_options("", "", "pitavastatin", ["1 mg", "2 mg", "4 mg"]),
            ["1 mg", "2 mg", "4 mg"],
        )
        self.assertEqual(
            filter_switch_options("pitavastatin", "1", "pravastatin",
                                  ["10 mg", "20 mg", "40 mg"]),
            ["40 mg"],
        )

    def test_differential_against_production_javascript(self):
        cases = []
        for statin, doses in {
            "atorvastatin": ["", "0", "9.9", "10", "20 mg", "39.9", "40", "80"],
            "rosuvastatin": ["4.9", "5", "10", "19.9", "20", "40"],
            "pitavastatin": ["0.9", "1", "2", "4"],
            "pravastatin": ["9.9", "10", "20", "39.9", "40", "80"],
            "simvastatin": ["4.9", "5", "10", "19.9", "20", "40"],
            "lovastatin": ["19.9", "20", "40", "80"],
            "unknown": ["10", "100"],
        }.items():
            for dose in doses:
                cases.append({"statin": statin, "dose": dose})
        for pill, pathway in [
            ("Incomplete", "Incomplete"), ("High-intensity statin", "Complete"),
            ("Maximally tolerated statin", "Complete"),
            ("At least moderate intensity", "Complete"),
            ("Risk-benefit discussion", "Complete"),
            ("Dialysis-dependent pathway", "Complete"), ("Lifestyle-first", "Complete"),
        ]:
            cases.append({"pill": pill, "pathway": pathway})

        script = r"""
const fs = require('fs'), vm = require('vm');
const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const context = { window: {} };
vm.runInNewContext(fs.readFileSync('src/statin-intensity.js', 'utf8'), context);
const api = context.window.StatinIntensityRules;
const out = input.map(c => c.statin !== undefined
  ? api.getRecordedStatinIntensity(c.statin, c.dose)
  : api.recommendedStatinIntensity(c.pill, c.pathway));
process.stdout.write(JSON.stringify(out));
"""
        completed = subprocess.run(
            ["node", "-e", script], cwd=ROOT, input=json.dumps(cases),
            text=True, capture_output=True, check=True,
        )
        actual = json.loads(completed.stdout)
        expected = [
            recorded_intensity(c["statin"], c["dose"]) if "statin" in c
            else recommended_intensity(c["pill"], c["pathway"])
            for c in cases
        ]
        self.assertEqual(actual, expected)

    def test_source_contract_keeps_intensity_thresholds_and_resolution_branches(self):
        source = (ROOT / "src" / "statin-intensity.js").read_text()
        for fragment in (
            'atorvastatin: 10', 'rosuvastatin: 5', 'pitavastatin: 1',
            'pravastatin: 40', 'simvastatin: 20', 'lovastatin: 40',
            'simvastatin: 5', 'pravastatin: 10', 'lovastatin: 20',
            'dose >= 40', 'dose >= 20',
            'highIntensityNotTolerated && pathwayIntensity === "high"',
        ):
            self.assertIn(fragment, source)
        self.assertIn("filterStatinSwitchOptions", source)
        self.assertIn("resolveStatinIntensity", source)


if __name__ == "__main__":
    unittest.main()
