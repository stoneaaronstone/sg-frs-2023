import json
import subprocess
import unittest
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "validation"))
from current_statin_dose_options_reference import get_options  # noqa: E402


EXPECTED = {
    "atorvastatin": ["10 mg", "20 mg", "40 mg", "80 mg"],
    "rosuvastatin": ["5 mg", "10 mg", "20 mg", "40 mg"],
    "simvastatin": [
        "5 mg", "10 mg", "20 mg", "40 mg",
        "80 mg (long-term use only; not recommended for initiation)",
    ],
    "pravastatin": [
        "10 mg", "20 mg", "40 mg",
        "80 mg (outside ACE Supplement 1 listed dose range; verify)",
    ],
    "pitavastatin": ["1 mg", "2 mg", "4 mg"],
    "lovastatin": ["20 mg", "40 mg", "80 mg"],
}


class CurrentStatinDoseOptionsReferenceTests(unittest.TestCase):
    def test_exact_selector_inventory_and_order(self):
        for statin, options in EXPECTED.items():
            with self.subTest(statin=statin):
                self.assertEqual(get_options(statin), options)

    def test_normalization_and_unknown_inputs(self):
        for statin, options in EXPECTED.items():
            self.assertEqual(get_options(f"  {statin.upper()}  "), options)
        for value in [None, "", "unknown", " atorvastatin extra "]:
            with self.subTest(value=value):
                self.assertEqual(get_options(value), [])

    def test_differential_against_production_javascript(self):
        inputs = list(EXPECTED) + [
            " ATORVASTATIN ", "Rosuvastatin", "SIMVASTATIN",
            "pravastatin", "PITAVASTATIN", "lovastatin",
            None, "", "unknown", "atorvastatin extra",
        ]
        runner = r"""
const fs = require('node:fs'), vm = require('node:vm');
const inputs = JSON.parse(fs.readFileSync(0, 'utf8'));
const context = vm.createContext({});
vm.runInContext(fs.readFileSync('src/current-statin-dose-options.js', 'utf8'), context);
process.stdout.write(JSON.stringify(inputs.map(x => context.CurrentStatinDoseOptions.getOptions(x))));
"""
        result = subprocess.run(
            ["node", "-e", runner], cwd=ROOT, input=json.dumps(inputs),
            text=True, capture_output=True, check=True,
        )
        self.assertEqual(
            json.loads(result.stdout),
            [get_options(value) for value in inputs],
        )

    def test_source_contract_retains_all_selector_options(self):
        source = (ROOT / "src" / "current-statin-dose-options.js").read_text()
        for statin, options in EXPECTED.items():
            self.assertIn(f"{statin}: Object.freeze(", source)
            for option in options:
                self.assertIn(option, source)


if __name__ == "__main__":
    unittest.main()
