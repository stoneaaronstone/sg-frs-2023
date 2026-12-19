"""ACE Supplement 1 Table 3 statin-interaction reference transcription.

Expected rows are transcribed from ACE Supplement 1, Table 3 (PDF p. 17).
This is a source-derived reference, not a complete drug-interaction database.
"""

STATINS = (
    "atorvastatin", "lovastatin", "pitavastatin",
    "pravastatin", "rosuvastatin", "simvastatin",
)

# Each tuple is (medicine, applicable statins, action level).
INTERACTION_ROWS = (
    ("colchicine", ("all",), "monitor"),
    ("gemfibrozil", ("all",), "avoid"),
    ("fenofibrate", ("all",), "monitor"),
    ("clarithromycin", ("atorvastatin",), "dose"),
    ("erythromycin", ("atorvastatin",), "monitor"),
    ("fluconazole", ("atorvastatin",), "monitor"),
    ("itraconazole", ("atorvastatin",), "dose"),
    ("sacubitril-valsartan", ("atorvastatin",), "monitor"),
    ("verapamil", ("atorvastatin",), "monitor"),
    ("amlodipine", ("lovastatin",), "dose"),
    ("amiodarone", ("lovastatin",), "dose"),
    ("clarithromycin", ("lovastatin",), "avoid"),
    ("diltiazem", ("lovastatin",), "dose"),
    ("erythromycin", ("lovastatin",), "avoid"),
    ("fluconazole", ("lovastatin",), "monitor"),
    ("itraconazole", ("lovastatin",), "avoid"),
    ("ticagrelor", ("lovastatin",), "dose"),
    ("verapamil", ("lovastatin",), "dose"),
    ("erythromycin", ("pitavastatin",), "dose"),
    ("clarithromycin", ("pravastatin",), "dose"),
    ("clopidogrel", ("rosuvastatin",), "dose"),
    ("amlodipine", ("simvastatin",), "dose"),
    ("amiodarone", ("simvastatin",), "dose"),
    ("clarithromycin", ("simvastatin",), "avoid"),
    ("diltiazem", ("simvastatin",), "dose"),
    ("erythromycin", ("simvastatin",), "avoid"),
    ("fluconazole", ("simvastatin",), "monitor"),
    ("itraconazole", ("simvastatin",), "avoid"),
    ("nirmatrelvir-ritonavir", ("simvastatin",), "avoid"),
    ("ticagrelor", ("simvastatin",), "dose"),
    ("verapamil", ("simvastatin",), "dose"),
)

# Explicit numeric ceilings from the ACE table. The lovastatin/amlodipine
# entry is advisory wording ("consider limiting"), not a hard numeric rule.
DOSE_CEILINGS = {
    ("simvastatin", "amlodipine"): 20,
    ("simvastatin", "amiodarone"): 20,
    ("simvastatin", "diltiazem"): 10,
    ("simvastatin", "verapamil"): 10,
    ("simvastatin", "ticagrelor"): 40,
    ("lovastatin", "amiodarone"): 40,
    ("lovastatin", "diltiazem"): 20,
    ("lovastatin", "ticagrelor"): 40,
    ("lovastatin", "verapamil"): 20,
    ("atorvastatin", "clarithromycin"): 20,
    ("atorvastatin", "itraconazole"): 20,
    ("pitavastatin", "erythromycin"): 1,
    ("pravastatin", "clarithromycin"): 40,
    ("rosuvastatin", "clopidogrel"): 20,
    ("rosuvastatin", "fenofibrate"): 10,
    ("rosuvastatin", "gemfibrozil"): 10,
}

AVOID_PAIRS = frozenset({
    ("simvastatin", "clarithromycin"),
    ("simvastatin", "erythromycin"),
    ("simvastatin", "itraconazole"),
    ("simvastatin", "nirmatrelvir-ritonavir"),
    ("lovastatin", "clarithromycin"),
    ("lovastatin", "erythromycin"),
    ("lovastatin", "itraconazole"),
})


def applicable_interactions(statin, medicines):
    """Return source rows applying to the selected statin and medicines."""
    selected = set(medicines)
    return [
        {"medicine": medicine, "level": level}
        for medicine, statins, level in INTERACTION_ROWS
        if medicine in selected and ("all" in statins or statin in statins)
    ]


def dose_rule(statin, medicines):
    """Resolve hard block and lowest numeric ceiling across selected medicines."""
    blocked = False
    ceilings = []
    notes = []
    for medicine in medicines:
        pair = (statin, medicine)
        if pair in AVOID_PAIRS:
            blocked = True
            notes.append(f"{medicine}: avoid this statin combination")
        if medicine == "gemfibrozil" and statin != "rosuvastatin":
            notes.append(
                "gemfibrozil: high-risk statin interaction; avoid combination "
                "where possible and consider an alternative"
            )
        if pair == ("simvastatin", "diltiazem"):
            notes.append(
                "Diltiazem dose is not captured; the tool applies a conservative "
                "10 mg simvastatin ceiling until dose-specific product information "
                "is checked."
            )
        if pair in DOSE_CEILINGS:
            ceilings.append(DOSE_CEILINGS[pair])
    return {
        "blocked": blocked,
        "maxDoseMg": min(ceilings) if ceilings else None,
        "notes": notes,
    }
