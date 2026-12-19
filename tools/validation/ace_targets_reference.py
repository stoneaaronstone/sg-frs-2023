"""Independent reference for selected ACE LDL-C target boundaries.

Rules transcribed from ACE ACG Figure 1 as documented in
docs/clinical-rule-traceability.md (CLN-LDL-001). This is a verification
oracle, not a clinical recommendation engine.
"""


def primary_prevention_target(risk):
    if not isinstance(risk, (int, float)) or isinstance(risk, bool):
        return None
    if risk < 0:
        return None
    if risk > 20:
        return 1.8
    if risk >= 10:
        return 2.6
    return 3.4


def fh_target(age_raw, has_additional_risk, risk_factor_assessment_complete):
    raw = str("" if age_raw is None else age_raw).strip()
    age = None if raw == "" else _parse_number(raw)
    age_valid = raw == "" or (
        age is not None and age.is_integer() and 18 <= age <= 120
    )

    if not age_valid:
        return {
            "target": None,
            "label": "Singapore FH target pending: invalid age — enter an age from 18 to 120 years",
            "note": "<strong>Invalid age input:</strong> Enter an exact age from 18 to 120 years. No age-based FH LDL-C target is assigned until corrected."
        }
    if has_additional_risk or (age is not None and age > 40):
        return {
            "target": 1.8,
            "label": "Singapore FH target to consider: < 1.8 mmol/L (< 70 mg/dL)",
            "note": ""
        }
    if age is None:
        return {
            "target": None,
            "label": "Singapore FH target pending: enter current age (>40 vs ≤40) or confirm additional risk factors",
            "note": "<strong>Target caveat:</strong> Current age is not confirmed (or falls in the 40–44-year SG-FRS band without exact age). Enter current age to determine the ACE FH age criterion; do not assume a less intensive target until confirmed."
        }
    if not risk_factor_assessment_complete:
        return {
            "target": None,
            "label": "Singapore FH target pending: assess smoking, hypertension and confirm DM / CKD status",
            "note": "<strong>Provisional FH target:</strong> At least one required risk factor remains unknown, so do not assume it is absent or present. If all additional risk factors are confirmed absent, consider LDL-C <strong>&lt;2.6 mmol/L</strong>; if any additional risk factor is confirmed present, consider <strong>&lt;1.8 mmol/L</strong>. Clarify the outstanding smoking, hypertension, DM or CKD status. Subclinical atherosclerosis investigation is not required routinely; count it if already identified."
        }
    return {
        "target": 2.6,
        "label": "Singapore FH target to consider: < 2.6 mmol/L (< 100 mg/dL)",
        "note": ""
    }


def _parse_number(value):
    try:
        number = float(value)
        return number if number == number and abs(number) != float("inf") else None
    except (TypeError, ValueError):
        return None
