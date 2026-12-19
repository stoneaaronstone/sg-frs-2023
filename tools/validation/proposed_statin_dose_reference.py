"""Development-only reference for proposed statin dose filtering.

Mirrors the current JavaScript selector for implementation-agreement checks;
it is not an independent clinical dose recommendation.
"""
import math
import re

_TIER = {"none": 0, "low": 1, "moderate": 2, "high": 3}
_MODERATE = {"atorvastatin": 10, "rosuvastatin": 5, "pitavastatin": 1,
             "pravastatin": 40, "simvastatin": 20, "lovastatin": 40}
_LOW = {"simvastatin": 5, "pravastatin": 10, "lovastatin": 20}


def _parse_float(value):
    match = re.match(r"^[\s]*[+-]?(?:Infinity|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)", str(value))
    try:
        return float(match.group(0)) if match else math.nan
    except ValueError:
        return math.nan


def _intensity(statin, dose):
    n = _parse_float(dose)
    if not statin or not math.isfinite(n) or n <= 0:
        return "none"
    if (statin == "atorvastatin" and n >= 40) or (statin == "rosuvastatin" and n >= 20):
        return "high"
    if n >= _MODERATE.get(statin, math.inf):
        return "moderate"
    return "low" if n >= _LOW.get(statin, math.inf) else "none"


def _switch(current_statin, current_dose, proposed_statin, doses):
    floor = _TIER[_intensity(current_statin, current_dose)]
    return [d for d in doses if _TIER[_intensity(proposed_statin, d)] >= floor]


def resolve_options(data):
    doses = list(data.get("baseDoseOptions") or [])
    current = str(data.get("currentRegimenStatin") or "")
    proposed = str(data.get("proposedStatin") or "")
    try:
        current_dose = float(data.get("currentDoseMg"))
    except (TypeError, ValueError):
        current_dose = math.nan
    fallback = (data.get("highIntensityNotTolerated") is True
                and data.get("currentStatinIntensity") == "moderate")
    if data.get("treated") is True and current and current != "none" and math.isfinite(current_dose):
        if fallback:
            doses = [d for d in doses if _intensity(proposed, d) == "moderate"]
        elif proposed == current:
            doses = [d for d in doses if _parse_float(d) > current_dose]
        else:
            doses = _switch(current, current_dose, proposed, doses)
            if data.get("currentStatinIntensity") == "high" and (current, proposed) in {
                ("atorvastatin", "rosuvastatin"), ("rosuvastatin", "atorvastatin")
            }:
                equivalent = ((40 if current_dose >= 80 else 20) if current == "atorvastatin"
                              else (80 if current_dose >= 40 else 40))
                doses = [d for d in doses if _parse_float(d) >= equivalent]
    rule = data.get("interactionRule") or {}
    if rule.get("blocked") is True:
        return []
    ceiling = rule.get("maxDoseMg")
    if ceiling is not None:
        doses = [d for d in doses if math.isfinite(_parse_float(d)) and _parse_float(d) <= ceiling]
    return doses
