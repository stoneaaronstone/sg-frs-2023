(function (root) {
  "use strict";

  function getAcePrimaryPreventionTarget(risk) {
    if (!Number.isFinite(risk) || risk < 0) return null;
    if (risk > 20) return 1.8;
    if (risk >= 10) return 2.6;
    return 3.4;
  }

  function resolveAceFhTarget(ageRaw, hasAdditionalRisk, riskFactorAssessmentComplete) {
    const raw = String(ageRaw ?? "").trim();
    const age = raw === "" ? null : Number(raw);
    const ageValid = raw === "" || (Number.isInteger(age) && age >= 18 && age <= 120);

    // A confirmed additional CV risk factor independently selects the <1.8 target;
    // it must not be blocked by a missing or invalid age input.
    if (hasAdditionalRisk) {
      return {
        target: 1.8,
        label: "Singapore FH target to consider: < 1.8 mmol/L (< 70 mg/dL)",
        note: ""
      };
    }
    if (!ageValid) {
      return {
        target: null,
        label: "Singapore FH target pending: invalid age — enter an age from 18 to 120 years",
        note: "<strong>Invalid age input:</strong> Enter an exact age from 18 to 120 years. No age-based FH LDL-C target is assigned until corrected."
      };
    }
    if (age !== null && age > 40) {
      return {
        target: 1.8,
        label: "Singapore FH target to consider: < 1.8 mmol/L (< 70 mg/dL)",
        note: ""
      };
    }
    if (age === null) {
      return {
        target: null,
        label: "Singapore FH target pending: enter current age (>40 vs ≤40) or confirm additional risk factors",
        note: "<strong>Target caveat:</strong> Current age is not confirmed (or falls in the 40–44-year SG-FRS band without exact age). Enter current age to determine the ACE FH age criterion; do not assume a less intensive target until confirmed."
      };
    }
    if (!riskFactorAssessmentComplete) {
      return {
        target: null,
        label: "Singapore FH target pending: assess smoking, hypertension and confirm DM / CKD status",
        note: "<strong>Provisional FH target:</strong> At least one required risk factor remains unknown, so do not assume it is absent or present. If all additional risk factors are confirmed absent, consider LDL-C <strong>&lt;2.6 mmol/L</strong>; if any additional risk factor is confirmed present, consider <strong>&lt;1.8 mmol/L</strong>. Clarify the outstanding smoking, hypertension, DM or CKD status. Subclinical atherosclerosis investigation is not required routinely; count it if already identified."
      };
    }
    return {
      target: 2.6,
      label: "Singapore FH target to consider: < 2.6 mmol/L (< 100 mg/dL)",
      note: ""
    };
  }

  root.ACELipidTargets = Object.freeze({
    getAcePrimaryPreventionTarget,
    resolveAceFhTarget
  });
})(typeof window !== "undefined" ? window : globalThis);
