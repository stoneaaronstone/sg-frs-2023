import itertools
import json
import subprocess
import unittest
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "validation"))
from proposed_statin_dose_reference import resolve_options  # noqa: E402

STATINS = {
    "atorvastatin": ["10 mg", "20 mg", "40 mg", "80 mg"],
    "rosuvastatin": ["5 mg", "10 mg", "20 mg", "40 mg"],
    "pitavastatin": ["1 mg", "2 mg", "4 mg"],
    "pravastatin": ["10 mg", "20 mg", "40 mg", "80 mg"],
    "simvastatin": ["5 mg", "10 mg", "20 mg", "40 mg"],
    "lovastatin": ["20 mg", "40 mg", "80 mg"],
}


class ProposedStatinDoseReferenceTests(unittest.TestCase):
    def test_untreated_and_incomplete_inputs_preserve_base_options(self):
        for statin, doses in STATINS.items():
            self.assertEqual(resolve_options({"proposedStatin": statin, "baseDoseOptions": doses}), doses)
            self.assertEqual(resolve_options({
                "treated": True, "currentRegimenStatin": statin, "currentDoseMg": None,
                "proposedStatin": statin, "baseDoseOptions": doses,
            }), doses)

    def test_same_statin_requires_up_titration(self):
        for statin, doses in STATINS.items():
            for current in [1, 5, 10, 20, 40]:
                result = resolve_options({
                    "treated": True, "currentRegimenStatin": statin, "currentDoseMg": current,
                    "proposedStatin": statin, "baseDoseOptions": doses,
                })
                self.assertEqual(result, [d for d in doses if float(d.split()[0]) > current])

    def test_switch_intensity_and_high_intensity_equivalence_floor(self):
        self.assertEqual(resolve_options({
            "treated": True, "currentRegimenStatin": "atorvastatin", "currentDoseMg": 40,
            "currentStatinIntensity": "high", "proposedStatin": "rosuvastatin",
            "baseDoseOptions": STATINS["rosuvastatin"],
        }), ["20 mg", "40 mg"])
        self.assertEqual(resolve_options({
            "treated": True, "currentRegimenStatin": "rosuvastatin", "currentDoseMg": 20,
            "currentStatinIntensity": "high", "proposedStatin": "atorvastatin",
            "baseDoseOptions": STATINS["atorvastatin"],
        }), ["40 mg", "80 mg"])
        self.assertEqual(resolve_options({
            "treated": True, "currentRegimenStatin": "atorvastatin", "currentDoseMg": 20,
            "currentStatinIntensity": "moderate", "proposedStatin": "pravastatin",
            "baseDoseOptions": STATINS["pravastatin"],
        }), ["40 mg", "80 mg"])

    def test_intolerance_fallback_selects_moderate_tier(self):
        for proposed, doses in STATINS.items():
            result = resolve_options({
                "treated": True, "currentRegimenStatin": "atorvastatin", "currentDoseMg": 40,
                "currentStatinIntensity": "moderate", "highIntensityNotTolerated": True,
                "proposedStatin": proposed, "baseDoseOptions": doses,
            })
            expected = [d for d in doses if {
                "atorvastatin": ["10 mg", "20 mg"], "rosuvastatin": ["5 mg", "10 mg"],
                "pitavastatin": ["1 mg", "2 mg", "4 mg"], "pravastatin": ["40 mg", "80 mg"],
                "simvastatin": ["20 mg", "40 mg"], "lovastatin": ["40 mg", "80 mg"],
            }[proposed].__contains__(d)]
            self.assertEqual(result, expected)

    def test_interaction_block_and_ceiling_apply_after_regimen_filtering(self):
        common = {
            "treated": True, "currentRegimenStatin": "atorvastatin", "currentDoseMg": 20,
            "currentStatinIntensity": "moderate", "proposedStatin": "rosuvastatin",
            "baseDoseOptions": STATINS["rosuvastatin"],
        }
        self.assertEqual(resolve_options({**common, "interactionRule": {"blocked": True}}), [])
        self.assertEqual(resolve_options({**common, "interactionRule": {"maxDoseMg": 10}}), ["5 mg", "10 mg"])
        self.assertEqual(resolve_options({**common, "interactionRule": {"maxDoseMg": 20}}), ["5 mg", "10 mg", "20 mg"])

    def test_differential_against_production_javascript(self):
        cases = [
            {
                "treated": True, "currentRegimenStatin": current, "currentDoseMg": dose,
                "currentStatinIntensity": tier, "highIntensityNotTolerated": intolerant,
                "proposedStatin": proposed, "baseDoseOptions": STATINS[proposed],
                "interactionRule": {},
            }
            for current, proposed in itertools.product(STATINS, STATINS)
            for dose in [5, 10, 20, 40]
            for tier in ["low", "moderate", "high"]
            for intolerant in [False, True]
        ]
        runner = r"""
const fs = require('node:fs'), vm = require('node:vm');
const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const context = vm.createContext({});
for (const file of ['src/statin-intensity.js', 'src/proposed-statin-dose-options.js'])
  vm.runInContext(fs.readFileSync(file, 'utf8'), context);
const api = context.ProposedStatinDoseOptions;
process.stdout.write(JSON.stringify(input.map(x => api.resolveProposedStatinDoseOptions(x))));
"""
        result = subprocess.run(["node", "-e", runner], cwd=ROOT, input=json.dumps(cases),
                                text=True, capture_output=True, check=True)
        self.assertEqual(json.loads(result.stdout), [resolve_options(case) for case in cases])

    def test_source_contract(self):
        source = (ROOT / "src" / "proposed-statin-dose-options.js").read_text()
        for fragment in (
            "input.treated === true", "moderateFallbackAfterIntolerance",
            "root.StatinIntensityRules.getRecordedStatinIntensity",
            "root.StatinIntensityRules.filterStatinSwitchOptions",
            "interactionRule.blocked", "interactionRule.maxDoseMg",
        ):
            self.assertIn(fragment, source)


if __name__ == "__main__":
    unittest.main()
