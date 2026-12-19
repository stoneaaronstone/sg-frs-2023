"""Independent reference for selected ACE condition-specific LDL-C targets.

Rule values are transcribed from ACE ACG Figure 1 and Recommendation 5,
as documented in docs/clinical-rule-traceability.md (CLN-LDL-001).
This module is a development-time verification oracle, not a clinical engine.
"""


def dm_target(risk_status, ckd_present=False):
    """Return the DM LDL-C target; None means assessment is pending."""
    if risk_status not in ("present", "none", "not-assessed"):
        return None
    if risk_status == "not-assessed" and not ckd_present:
        return None
    if risk_status == "present" or ckd_present:
        return 1.8
    return 2.6


def ckd_target():
    """ACE CKD LDL-C target to consider; lower may be individualised."""
    return 2.6


def ascvd_target(subtype):
    """Return the target for an explicitly classified ASCVD subtype."""
    if subtype == "acs":
        return 1.4
    if subtype == "other":
        return 1.8
    return None
