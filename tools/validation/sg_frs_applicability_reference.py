"""Development reference for SG-FRS applicability gating.

This transcribes the current JavaScript resolver for implementation-consistency
checks. It is not an independent clinical standard or clinical validation.
"""


def resolve(
    ascvd_selected=False,
    fh_selected=False,
    fh_assessment_status="pending",
    possible_or_higher_fh=False,
    diabetes_selected=False,
    ckd_selected=False,
    dialysis_selected=False,
):
    """Return FH pending state and whether SG-FRS is not applicable."""
    confirmed_fh = bool(fh_selected)
    fh_assessment_pending = (
        not confirmed_fh
        and fh_assessment_status == "pending"
        and bool(possible_or_higher_fh)
    )
    return {
        "fhAssessmentPending": fh_assessment_pending,
        "sgFrsNotApplicable": bool(
            ascvd_selected
            or confirmed_fh
            or fh_assessment_pending
            or diabetes_selected
            or ckd_selected
            or dialysis_selected
        ),
    }
