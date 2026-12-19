import itertools
import json
import subprocess
import unittest
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools" / "validation"))
from statin_interaction_reference import (  # noqa: E402
    AVOID_PAIRS, DOSE_CEILINGS, INTERACTION_ROWS, STATINS,
    applicable_interactions, dose_rule,
)


class StatinInteractionReferenceTests(unittest.TestCase):
    def test_exact_source_row_inventory(self):
        # Independent transcription of ACE Supplement 1, Table 3, PDF p. 17.
        self.assertEqual(len(INTERACTION_ROWS), 31)
        self.assertEqual(sum(len(row[1]) for row in INTERACTION_ROWS), 31)
        self.assertEqual(
            {(medicine, statins, level) for medicine, statins, level in INTERACTION_ROWS},
            set(INTERACTION_ROWS),
        )
        self.assertEqual(
            {(medicine, statin, level)
             for medicine, statins, level in INTERACTION_ROWS
             for statin in (STATINS if "all" in statins else statins)},
            {(medicine, statin, level) for medicine, statins, level in [
                ("colchicine", statin, "monitor") for statin in STATINS
            ]} | {(medicine, statin, level) for medicine, statins, level in [
                ("gemfibrozil", statin, "avoid") for statin in STATINS
            ]} | {(medicine, statin, level) for medicine, statins, level in [
                ("fenofibrate", statin, "monitor") for statin in STATINS
            ]} | {
                (medicine, statins[0], level)
                for medicine, statins, level in INTERACTION_ROWS
                if statins != ("all",)
            },
        )

    def test_source_dose_ceiling_inventory_and_avoid_pairs(self):
        self.assertEqual(len(DOSE_CEILINGS), 16)
        self.assertEqual(len(AVOID_PAIRS), 7)
        self.assertEqual(DOSE_CEILINGS[("rosuvastatin", "fenofibrate")], 10)
        self.assertNotIn(("atorvastatin", "fenofibrate"), DOSE_CEILINGS)
        self.assertNotIn(("lovastatin", "amlodipine"), DOSE_CEILINGS)
        self.assertEqual(
            AVOID_PAIRS,
            frozenset({
                ("simvastatin", "clarithromycin"),
                ("simvastatin", "erythromycin"),
                ("simvastatin", "itraconazole"),
                ("simvastatin", "nirmatrelvir-ritonavir"),
                ("lovastatin", "clarithromycin"),
                ("lovastatin", "erythromycin"),
                ("lovastatin", "itraconazole"),
            }),
        )

    def test_applicability_and_no_cross_statin_leakage(self):
        for statin in STATINS:
            rows = applicable_interactions(
                statin, ["colchicine", "gemfibrozil", "fenofibrate", "clarithromycin"]
            )
            self.assertEqual(rows[:3], [
                {"medicine": "colchicine", "level": "monitor"},
                {"medicine": "gemfibrozil", "level": "avoid"},
                {"medicine": "fenofibrate", "level": "monitor"},
            ])
            expected_clarithromycin = {
                "atorvastatin": "dose", "lovastatin": "avoid",
                "pravastatin": "dose", "simvastatin": "avoid",
            }.get(statin)
            self.assertEqual(
                [row["level"] for row in rows[3:]],
                [expected_clarithromycin] if expected_clarithromycin else [],
            )
        self.assertEqual(applicable_interactions("atorvastatin", ["nirmatrelvir-ritonavir"]), [])
        self.assertEqual(applicable_interactions("rosuvastatin", ["itraconazole"]), [])

    def test_dose_limits_compose_by_lowest_ceiling(self):
        for (statin, medicine), ceiling in DOSE_CEILINGS.items():
            with self.subTest(statin=statin, medicine=medicine):
                self.assertEqual(dose_rule(statin, [medicine])["maxDoseMg"], ceiling)
        self.assertEqual(
            dose_rule("simvastatin", ["amlodipine", "diltiazem"])["maxDoseMg"], 10
        )
        self.assertEqual(
            dose_rule("rosuvastatin", ["fenofibrate", "gemfibrozil"])["maxDoseMg"], 10
        )
        self.assertIsNone(dose_rule("atorvastatin", ["fenofibrate"])["maxDoseMg"])
        self.assertIsNone(dose_rule("lovastatin", ["amlodipine"])["maxDoseMg"])

    def test_avoid_pairs_are_hard_blocks_but_advisories_are_not(self):
        for statin, medicine in AVOID_PAIRS:
            self.assertTrue(dose_rule(statin, [medicine])["blocked"])
        self.assertFalse(dose_rule("atorvastatin", ["clarithromycin"])["blocked"])
        self.assertFalse(dose_rule("simvastatin", ["fluconazole"])["blocked"])
        self.assertFalse(dose_rule("atorvastatin", ["gemfibrozil"])["blocked"])

    def test_differential_against_production_javascript(self):
        medicines = sorted({row[0] for row in INTERACTION_ROWS})
        cases = [
            {"statin": statin, "medicines": list(combo)}
            for statin in STATINS
            for size in range(min(3, len(medicines)) + 1)
            for combo in itertools.combinations(medicines, size)
        ]
        runner = r"""
const fs = require('node:fs'), vm = require('node:vm');
const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const context = vm.createContext({});
vm.runInContext(fs.readFileSync('src/statin-interactions.js', 'utf8'), context);
const api = context.StatinInteractionGuidance;
const output = input.map(c => ({
  rows: api.getApplicableInteractions(c.statin, c.medicines)
    .map(x => ({ medicine: x.medicine, level: x.level })),
  rule: api.getStatinInteractionDoseRule(c.statin, c.medicines)
}));
process.stdout.write(JSON.stringify(output));
"""
        completed = subprocess.run(
            ["node", "-e", runner], cwd=ROOT,
            input=json.dumps(cases), text=True, capture_output=True, check=True,
        )
        actual = json.loads(completed.stdout)
        self.assertEqual(len(actual), len(cases))
        for case, js in zip(cases, actual):
            with self.subTest(statin=case["statin"], medicines=case["medicines"]):
                self.assertEqual(
                    js["rows"], applicable_interactions(case["statin"], case["medicines"])
                )
                self.assertEqual(js["rule"], dose_rule(case["statin"], case["medicines"]))

    def test_source_contract_and_documented_scope(self):
        source = (ROOT / "src" / "statin-interactions.js").read_text()
        traceability = (ROOT / "docs" / "clinical-rule-traceability.md").read_text()
        self.assertIn('"rosuvastatin|fenofibrate": { maxDoseMg: 10 }', source)
        self.assertIn('"rosuvastatin|gemfibrozil": { maxDoseMg: 10 }', source)
        self.assertIn('const ACE_STATIN_AVOID_PAIRS = new Set([', source)
        self.assertIn("ACE Supplement 1 Table 3", traceability)
        self.assertIn("selected ACE Table 3 interaction", traceability)


if __name__ == "__main__":
    unittest.main()
