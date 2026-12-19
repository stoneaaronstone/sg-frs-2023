"""Development-only reference for recorded statin intensity classification.

The thresholds mirror the current application implementation so that the
Python and JavaScript implementations can be checked independently at runtime.
This is an implementation-agreement oracle, not an independent clinical
recommendation or validation of the underlying dose thresholds.
"""

import math
import re

_TIER_RANK = {"none": 0, "low": 1, "moderate": 2, "high": 3}
_MODERATE_THRESHOLDS = {
    "atorvastatin": 10,
    "rosuvastatin": 5,
    "pitavastatin": 1,
    "pravastatin": 40,
    "simvastatin": 20,
    "lovastatin": 40,
}
_LOW_THRESHOLDS = {"simvastatin": 5, "pravastatin": 10, "lovastatin": 20}


def _js_parse_float(value):
    """Approximate JavaScript Number.parseFloat for dose text."""
    if value is None:
        return math.nan
    match = re.match(r"^[\s]*[+-]?(?:Infinity|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)", str(value))
    if not match:
        return math.nan
    try:
        return float(match.group(0))
    except ValueError:
        return math.nan


def recorded_intensity(statin, dose_text):
    dose = _js_parse_float(dose_text)
    if not statin or not math.isfinite(dose) or dose <= 0:
        return "none"
    if (statin == "atorvastatin" and dose >= 40) or (statin == "rosuvastatin" and dose >= 20):
        return "high"
    if dose >= _MODERATE_THRESHOLDS.get(statin, math.inf):
        return "moderate"
    return "low" if dose >= _LOW_THRESHOLDS.get(statin, math.inf) else "none"


def recommended_intensity(treatment_pill, pathway):
    pill = "" if treatment_pill is None else str(treatment_pill)
    if pathway == "Incomplete" or re.search("dialysis", pill, re.I):
        return "none"
    if re.search(r"maximally tolerated|high-intensity", pill, re.I):
        return "high"
    if re.search(r"moderate|at least moderate|risk-benefit discussion", pill, re.I):
        return "moderate"
    return "none"


def filter_switch_options(current_statin, current_dose, proposed_statin, doses):
    current_tier = recorded_intensity(current_statin, current_dose)
    return [
        dose for dose in doses
        if _TIER_RANK[recorded_intensity(proposed_statin, dose)] >= _TIER_RANK[current_tier]
    ]


def resolve_intensity(pathway_intensity, recorded, high_intensity_not_tolerated):
    if pathway_intensity == "none":
        return "none"
    if high_intensity_not_tolerated and pathway_intensity == "high":
        return "moderate"
    if recorded == "high":
        return "high"
    return pathway_intensity
