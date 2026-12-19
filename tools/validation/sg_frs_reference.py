"""Independent SG-FRS-2023 reference implementation.

Tables transcribed from the official ACE/MOH SG-FRS-2023 resource:
Tables A1-A4, PDF pages 2-5. This module intentionally does not import
or read the production JavaScript tables.

Inputs use the same categorical indices as the calculator UI:
TC: <4.1, 4.1-5.1, 5.2-6.1, 6.2-7.2, >=7.3 mmol/L.
HDL: >1.6, 1.3-1.5, 1.0-1.2, <1.0 mmol/L.
SBP: <120, 120-129, 130-139, 140-159, >160 mmHg.
"""

AGE_POINTS = {
    "male": (-9, -4, 0, 3, 6, 8, 10, 11, 12, 13),
    "female": (-7, -3, 0, 3, 6, 8, 10, 12, 14, 16),
}
AGE_STRATUM = (0, 0, 1, 1, 2, 2, 3, 3, 4, 4)

TC_POINTS = {
    "male": (
        (0, 0, 0, 0, 0),
        (4, 3, 2, 1, 0),
        (7, 5, 3, 1, 0),
        (9, 6, 4, 2, 1),
        (11, 8, 5, 3, 1),
    ),
    "female": (
        (0, 0, 0, 0, 0),
        (4, 3, 2, 1, 1),
        (8, 6, 4, 2, 1),
        (11, 8, 5, 3, 2),
        (13, 10, 7, 4, 2),
    ),
}
SMOKER_POINTS = {
    "male": (8, 5, 3, 1, 1),
    "female": (9, 7, 4, 2, 1),
}
HDL_POINTS = (-1, 0, 1, 2)
SBP_POINTS = {
    "male": {"untreated": (0, 0, 1, 1, 2), "treated": (0, 1, 2, 2, 3)},
    "female": {"untreated": (0, 1, 2, 3, 4), "treated": (0, 3, 4, 5, 6)},
}

# Rows are consecutive total-point scores; columns are Chinese, Malay, Indian.
RISK_TABLES = {
    "male": (
        ("<1%", "<1%", "<1%"), ("<1%", "<1%", "<1%"),
        ("<1%", "<1%", "<1%"), ("<1%", "<1%", "<1%"),
        ("<1%", "<1%", "<1%"), ("<1%", "<1%", "<1%"),
        ("<1%", "<1%", "1%"), ("<1%", "1%", "1%"),
        ("<1%", "1%", "1%"), ("1%", "1%", "1%"),
        ("1%", "1%", "2%"), ("1%", "2%", "2%"),
        ("1%", "2%", "3%"), ("2%", "3%", "4%"),
        ("2%", "3%", "5%"), ("3%", "4%", "6%"),
        ("3%", "5%", "7%"), ("4%", "7%", "10%"),
        ("5%", "9%", "12%"), ("7%", "11%", "15%"),
        ("9%", "14%", "19%"), ("11%", "18%", "24%"),
        ("14%", "22%", "30%"), ("18%", "28%", "37%"),
        ("23%", "34%", "45%"), ("28%", "42%", "54%"),
    ),
    "female": (
        ("<1%", "<1%", "<1%"), ("<1%", "<1%", "<1%"),
        ("<1%", "<1%", "<1%"), ("<1%", "<1%", "<1%"),
        ("<1%", "<1%", "<1%"), ("<1%", "<1%", "<1%"),
        ("<1%", "<1%", "<1%"), ("<1%", "<1%", "<1%"),
        ("<1%", "<1%", "<1%"), ("<1%", "<1%", "1%"),
        ("<1%", "1%", "1%"), ("<1%", "1%", "1%"),
        ("<1%", "1%", "1%"), ("1%", "1%", "2%"),
        ("1%", "1%", "2%"), ("1%", "2%", "3%"),
        ("1%", "2%", "3%"), ("2%", "3%", "4%"),
        ("2%", "4%", "6%"), ("3%", "5%", "7%"),
        ("4%", "7%", "10%"), ("5%", "9%", "12%"),
        ("7%", "11%", "16%"), ("8%", "14%", "20%"),
        ("11%", "18%", "25%"), ("14%", "23%", "31%"),
        ("18%", "29%", "39%"), ("22%", "36%", "47%"),
    ),
}
MIN_POINTS = {"male": -5, "female": 0}
ETHNICITY_INDEX = {"Chinese": 0, "Malay": 1, "Indian": 2}


def age_band_index(age):
    """Return the official 20-34 to 75-79 age-band index, or None."""
    if isinstance(age, bool) or not isinstance(age, int) or not 20 <= age <= 79:
        return None
    if age <= 34:
        return 0
    return (age - 35) // 5 + 1


def calculate(age, sex, ethnicity, tc_band, hdl_band, smoker, bp_treated, sbp_band):
    """Calculate score points and calibrated 10-year CAD risk from source tables."""
    if sex not in AGE_POINTS or ethnicity not in ETHNICITY_INDEX:
        raise ValueError("Unsupported sex or ethnicity")
    age_index = age_band_index(age)
    if age_index is None:
        raise ValueError("Age must be an integer from 20 to 79")
    if not 0 <= tc_band <= 4 or not 0 <= hdl_band <= 3 or not 0 <= sbp_band <= 4:
        raise ValueError("Cholesterol and SBP band indices are out of range")
    treatment = "treated" if bp_treated else "untreated"
    stratum = AGE_STRATUM[age_index]
    age_points = AGE_POINTS[sex][age_index]
    tc_points = TC_POINTS[sex][tc_band][stratum]
    hdl_points = HDL_POINTS[hdl_band]
    smoke_points = SMOKER_POINTS[sex][stratum] if smoker else 0
    sbp_points = SBP_POINTS[sex][treatment][sbp_band]
    total = age_points + tc_points + hdl_points + smoke_points + sbp_points

    minimum = MIN_POINTS[sex]
    maximum = minimum + len(RISK_TABLES[sex]) - 1
    bounded = min(max(total, minimum), maximum)
    risk = RISK_TABLES[sex][bounded - minimum][ETHNICITY_INDEX[ethnicity]]
    if total > maximum:
        risk = f"≥{risk}"
    numeric_risk = 0.5 if risk == "<1%" else float("".join(ch for ch in risk if ch.isdigit() or ch == "."))
    if numeric_risk > 20:
        tier = "High Risk (>20%)"
    elif numeric_risk >= 10:
        tier = "Intermediate (10–20%)"
    elif numeric_risk >= 5:
        tier = "Borderline (5–<10%)"
    else:
        tier = "Low Risk (<5%)"

    return {
        "agePts": age_points,
        "tcPts": tc_points,
        "hdlPts": hdl_points,
        "smokePts": smoke_points,
        "sbpPts": sbp_points,
        "totalPts": total,
        "riskStr": risk,
        "numericRisk": numeric_risk,
        "tierText": tier,
    }
