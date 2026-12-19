"""Independent DLCN point reference based on AMS CPG 2023 Table 22.

This module intentionally does not import or parse production JavaScript.
Inputs represent the documented point selections exposed by the clinical UI.
"""
from __future__ import annotations

import math


def _number(value: object) -> float:
    if value is None:
        return 0.0
    if value == "":
        return 0.0
    if value is True:
        return 1.0
    if value is False:
        return 0.0
    try:
        return float(value)
    except (TypeError, ValueError):
        return math.nan


def calculate(untreated_raw: object, family_raw: object, clinical_raw: object,
              physical_raw: object, genetic_raw: object) -> dict:
    untreated = None if untreated_raw == "" else _number(untreated_raw)
    family = 0.0 if family_raw == "" else _number(family_raw)
    clinical = 0.0 if clinical_raw == "" else _number(clinical_raw)
    physical = 0.0 if physical_raw == "" else _number(physical_raw)

    genetic_assessed = genetic_raw in ("0", "8", 0, 8, True)
    genetic = 8 if genetic_raw is True or _number(genetic_raw) == 8 else 0

    ldl_points = 0
    if untreated is not None and math.isfinite(untreated) and untreated >= 4.0:
        if untreated >= 8.5:
            ldl_points = 8
        elif untreated >= 6.5:
            ldl_points = 5
        elif untreated >= 5.0:
            ldl_points = 3
        else:
            ldl_points = 1

    valid_untreated = untreated is None or (
        math.isfinite(untreated) and 0 <= untreated <= 20
    )
    total = family + clinical + physical + genetic + ldl_points
    if total > 8:
        category = "Definite"
    elif total >= 6:
        category = "Probable"
    elif total >= 3:
        category = "Possible"
    else:
        category = "Unlikely"

    assessed = (
        untreated_raw != "" or family_raw != "" or clinical_raw != ""
        or physical_raw != "" or genetic_assessed
    )
    complete = (
        untreated_raw != "" and family_raw != ""
        and clinical_raw != "" and physical_raw != ""
    )
    return {
        "total": total,
        "category": category,
        "ldlPoints": ldl_points,
        "nonLdlPoints": family + clinical + physical + genetic,
        "genetic": genetic,
        "geneticAssessed": genetic_assessed,
        "assessed": assessed,
        "complete": complete,
        "validUntreated": valid_untreated,
        "untreated": untreated if untreated is None or math.isfinite(untreated) else None,
    }
