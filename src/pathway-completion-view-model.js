/* Pure pathway-aware completion checklist. This reports existing input state; it does not gate or alter clinical decisions. */
(function (root) {
  "use strict";

  const SG_FRS_FIELDS = Object.freeze([
    ["sex", "Select biological sex", "#sexGroup"],
    ["ethnicity", "Select ethnicity", "#ethnicityGroup"],
    ["ageIdx", "Enter age within the SG-FRS range (20–79 years)", "#sharedCurrentAge"],
    ["tcIdx", "Enter total cholesterol", "#tcSelect"],
    ["hdlIdx", "Enter HDL cholesterol", "#hdlSelect"],
    ["smoker", "Record smoking status", "#smokeGroup"],
    ["bpTx", "Record blood-pressure treatment status", "#bpTxGroup"],
    ["sbpIdx", "Select systolic blood-pressure category", "#sbpSelect"]
  ]);

  function item(id, label, href, complete) {
    return Object.freeze({ id, label, href, complete: Boolean(complete) });
  }

  function resolve({
    pathway = "Incomplete",
    state = {},
    scoreReady = false,
    scoreNotApplicable = false,
    fhAssessmentPending = false,
    dialysisDependent = false,
    currentAgeRaw = "",
    currentLdlRaw = "",
    ldlTreatmentStatus = null,
    ascvdAcs = false,
    ascvdOther = false,
    dmRiskStatus = "not-assessed",
    fhRisk = {},
    highRiskConditions = []
  } = {}) {
    const clinical = [];
    const risk = [];
    const lipid = [];

    if (pathway === "ASCVD") {
      clinical.push(item(
        "ascvd-subtype",
        "Confirm the established ASCVD subtype",
        "#ascvdSubtypePrompt",
        Boolean(ascvdAcs) !== Boolean(ascvdOther)
      ));
    }

    if (pathway === "FH" || pathway === "Possible / suspected FH") {
      if (fhAssessmentPending) {
        clinical.push(item(
          "fh-clinical-assessment",
          "Record the clinician’s FH assessment outcome",
          "#fhAssessmentStatus",
          false
        ));
      }

      const ageRaw = String(currentAgeRaw ?? "").trim();
      const age = ageRaw === "" ? null : Number(ageRaw);
      const ageValid = ageRaw === "" || (Number.isInteger(age) && age >= 18 && age <= 120);
      const knownDm = Boolean(state.excl?.dm) || fhRisk.dm === "yes";
      const knownCkd = Boolean(state.excl?.ckd) || Boolean(dialysisDependent) || fhRisk.ckd === "yes";
      const knownAdditionalRisk = knownDm || knownCkd || fhRisk.smoking === "yes" || fhRisk.hypertension === "yes" || fhRisk.atherosclerosis === "yes";

      if (!ageValid) {
        clinical.push(item(
          "fh-age",
          "Correct the invalid age before assigning the FH LDL-C target",
          "#sharedCurrentAge",
          false
        ));
      } else if (age === null && !knownAdditionalRisk) {
        clinical.push(item(
          "fh-age",
          "Enter exact age or establish an additional risk factor for the FH LDL-C target",
          "#sharedCurrentAge",
          false
        ));
      } else if (age !== null && age <= 40 && !knownAdditionalRisk) {
        clinical.push(item("fh-smoking", "Clarify current smoking status for the FH target", "#fhRiskSmoking", fhRisk.smoking !== ""));
        clinical.push(item("fh-hypertension", "Clarify hypertension status for the FH target", "#fhRiskHypertension", fhRisk.hypertension !== ""));
        clinical.push(item("fh-dm", "Clarify diabetes status for the FH target", "#fhRiskDm", knownDm || fhRisk.dm === "no"));
        clinical.push(item("fh-ckd", "Clarify CKD status for the FH target", "#fhRiskCkd", knownCkd || fhRisk.ckd === "no"));
      }
    }

    if (pathway === "DM" && !state.excl?.ckd && !dialysisDependent && !["present", "none"].includes(dmRiskStatus)) {
      clinical.push(item(
        "dm-risk-assessment",
        "Complete the DM-specific risk-factor assessment",
        "#dmRiskAssessment",
        false
      ));
    }

    const scoreRequired = pathway === "Incomplete" || (pathway === "LDL-C >4.9" && !scoreReady);
    if (scoreRequired && !scoreNotApplicable) {
      for (const [key, label, href] of SG_FRS_FIELDS) {
        risk.push(item("sgfrs-" + key, label, href, state[key] !== null && state[key] !== undefined && state[key] !== ""));
      }
    }

    const ldlRaw = String(currentLdlRaw ?? "").trim();
    const ldlValue = ldlRaw === "" ? null : Number(ldlRaw);
    const ldlValid = ldlValue !== null && Number.isFinite(ldlValue) && ldlValue >= 0.2 && ldlValue <= 20;
    lipid.push(item(
      "current-ldl",
      ldlRaw !== "" && !ldlValid ? "Correct the current LDL-C value" : "Enter the current measured LDL-C",
      "#ldlInput",
      ldlValid
    ));
    if (ldlValid) {
      lipid.push(item(
        "ldl-treatment-status",
        "Record whether the LDL-C was measured on lipid-lowering treatment",
        "#ldlTreatmentStatusGroup",
        ldlTreatmentStatus === "treated" || ldlTreatmentStatus === "untreated"
      ));
    }

    const selectedHighRiskConditions = Array.isArray(highRiskConditions)
      ? highRiskConditions.filter(Boolean)
      : [];
    const highRiskNote = "Select all high-risk conditions that apply in Step 1. If none apply, leave all options unchecked and proceed. Current selection: " +
      (selectedHighRiskConditions.length ? selectedHighRiskConditions.join(", ") : "None selected (all options currently unchecked)." );

    const groups = [
      Object.freeze({ id: "high-risk", title: "High-risk conditions", items: Object.freeze([]), note: highRiskNote }),
      Object.freeze({ id: "clinical", title: "Clinical pathway", items: Object.freeze(clinical) }),
      Object.freeze({
        id: "risk",
        title: "Risk estimate",
        items: Object.freeze(risk),
        note: scoreNotApplicable ? "SG-FRS is not applicable to the active condition-specific pathway." : ""
      }),
      Object.freeze({ id: "lipid", title: "Lipid assessment", items: Object.freeze(lipid) })
    ].filter((group) => group.items.length > 0 || group.note);

    const allItems = groups.flatMap((group) => group.items);
    const completed = allItems.filter((entry) => entry.complete).length;
    const required = allItems.length;
    return Object.freeze({
      groups: Object.freeze(groups),
      completed,
      required,
      pending: required - completed,
      complete: required > 0 && completed === required,
      pathway
    });
  }

  root.PathwayCompletionViewModel = Object.freeze({ resolve });
})(typeof window !== "undefined" ? window : globalThis);
