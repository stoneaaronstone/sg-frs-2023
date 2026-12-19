"""Independent development-time reference for selected renal-dose rules.

The calculation uses exact rational arithmetic for Cockcroft–Gault and CrCl
band classification. Dose bands are transcribed from the Singapore ACE lipid
guidance/product-information mapping documented in
docs/clinical-rule-traceability.md. This is a verification oracle, not a
prescribing tool or independent clinical validation.
"""

from fractions import Fraction
from math import isfinite


def _fraction(raw):
    """Parse a decimal-like value without binary floating-point rounding."""
    if raw is None or isinstance(raw, bool):
        return None
    try:
        value = Fraction(str(raw).strip())
    except (ValueError, ZeroDivisionError, TypeError, OverflowError):
        return None
    return value


def _valid_number(value, minimum, maximum):
    try:
        number = float(value)
    except (TypeError, ValueError, OverflowError):
        return False
    return isfinite(number) and minimum <= number <= maximum


def crcl_band(exact_crcl):
    """Classify an exact CrCl: <30, 30–59, or >=60 mL/min."""
    if exact_crcl is None or exact_crcl <= 0:
        return None
    if exact_crcl < 30:
        return "lt30"
    if exact_crcl < 60:
        return "30to59"
    return "ge60"


def calculate_cockcroft_gault(age, sex, weight, serum_creatinine, unit):
    """Return Cockcroft–Gault CrCl and exact threshold band, or None if invalid."""
    if isinstance(age, bool) or not isinstance(age, int) or not 18 <= age <= 120:
        return None
    if sex not in ("male", "female") or unit not in ("umol", "mgdl"):
        return None

    weight_fraction = _fraction(weight)
    scr_fraction = _fraction(serum_creatinine)
    if not weight_fraction or not scr_fraction or weight_fraction <= 0 or scr_fraction <= 0:
        return None
    if not _valid_number(weight, 20, 250):
        return None
    scr_min, scr_max = (10, 2000) if unit == "umol" else (0.1, 25)
    if not _valid_number(serum_creatinine, scr_min, scr_max):
        return None

    sex_factor = Fraction(85, 100) if sex == "female" else Fraction(1, 1)
    creatinine_conversion = Fraction(884, 10) if unit == "umol" else Fraction(1, 1)
    exact = Fraction(140 - age, 1) * weight_fraction * sex_factor
    exact /= 72 * scr_fraction
    exact *= creatinine_conversion
    return {"crcl": float(exact), "band": crcl_band(exact)}


def pitavastatin_band(crcl):
    """Classify the Singapore pitavastatin renal bands."""
    if crcl is None or crcl == "":
        return "unassessed"
    try:
        value = _fraction(crcl)
    except (ValueError, TypeError):
        return "invalid"
    if value is None or value <= 0:
        return "invalid"
    if value < 15:
        return "lt15"
    if value <= 60:
        return "15to60"
    return "gt60"


def pitavastatin_dose_options(crcl, dialysis_dependent=False):
    """Return the renal-specific pitavastatin shortlist."""
    if dialysis_dependent:
        return [
            "1 mg once daily (initial dose; Singapore product information for ESRD receiving haemodialysis)",
            "2 mg once daily (maximum dose; Singapore product information for ESRD receiving haemodialysis)",
        ]
    band = pitavastatin_band(crcl)
    if band == "unassessed":
        return [
            "1 mg once daily",
            "2 mg once daily",
            "4 mg once daily (renal status unassessed; verify before prescribing)",
        ]
    if band == "invalid":
        return []
    if band == "lt15":
        return ["Review eGFR and product information"]
    if band == "15to60":
        return ["1 mg once daily", "2 mg once daily"]
    return ["1 mg once daily", "2 mg once daily", "4 mg once daily"]


def select_statin_renal_doses(
    drug, base_dose_options, crcl_valid=False, crcl_band_value=None,
    crcl=None, dialysis_dependent=False,
):
    """Model the app's statin-specific renal dose-selection gates."""
    options = list(base_dose_options or [])
    if drug == "pitavastatin":
        options = pitavastatin_dose_options(crcl, dialysis_dependent)
        if dialysis_dependent:
            options = [dose for dose in options if float(dose.split()[0]) <= 2]
    elif drug == "pravastatin":
        options = [
            "10 mg once daily (low-intensity; renal starting dose only if moderate-to-severe impairment is clinically established)",
            "40 mg once daily (moderate-intensity)",
        ]
    elif drug == "rosuvastatin" and crcl_valid:
        if crcl_band_value == "lt30":
            options = []
        elif crcl_band_value == "30to59":
            options = [
                dose for dose in options
                if _fraction(dose.split()[0]) is not None
                and _fraction(dose.split()[0]) <= 20
            ]
    return options
