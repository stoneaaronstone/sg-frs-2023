/* ACE ACG v1.1 Recommendation 9 / Figure 6 decision-support rules.
 * This pure resolver is a testable rules layer; it is not a diagnosis or prescribing
 * instruction. The calling UI must retain clinician judgement and local context.
 */
(function (root) {
  "use strict";

  const ACTIONS = Object.freeze({
    noSymptoms: "no_new_muscle_symptoms",
    measureCk: "measure_ck_before_classification",
    continue: "reassure_educate_continue",
    lowCkHold: "exclude_other_causes_hold_2_to_4_weeks_monitor",
    lowCkRestart: "restart_lower_dose_different_statin_or_alternate_day_atorvastatin_rosuvastatin",
    investigateOther: "investigate_non_statin_causes",
    moderateCkHold: "exclude_other_ck_causes_hold_approximately_6_weeks_repeat_ck",
    moderateCkRestart: "restart_lower_dose_different_statin_or_alternate_day_atorvastatin_rosuvastatin_consider_nonstatin",
    specialist: "consider_autoimmune_myositis_or_other_causes_seek_specialist_advice",
    severeCkStop: "stop_statin_check_egfr",
    urgentReferral: "immediate_referral_if_rhabdomyolysis_suspected",
    baselineInvestigate: "investigate_baseline_ck_before_considering_statin",
    baselineNoFlag: "no_ace_baseline_ck_gt_5x_uln_flag"
  });

  function validRatio(value) {
    return typeof value === "number" && Number.isFinite(value) && value >= 0;
  }

  function resolveBaselineCk(input = {}) {
    const ratio = input.ckMultipleOfUln;
    if (!validRatio(ratio)) {
      return Object.freeze({ status: "incomplete", action: "obtain_or_verify_baseline_ck", threshold: 5 });
    }
    if (ratio > 5) {
      return Object.freeze({
        status: "investigate_before_initiation",
        action: ACTIONS.baselineInvestigate,
        ckMultipleOfUln: ratio,
        threshold: 5
      });
    }
    return Object.freeze({
      status: "no_threshold_flag",
      action: ACTIONS.baselineNoFlag,
      ckMultipleOfUln: ratio,
      threshold: 5
    });
  }

  function resolveNewMuscleSymptoms(input = {}) {
    if (input.symptomsPresent === false) {
      return Object.freeze({ status: "no_action", action: ACTIONS.noSymptoms });
    }

    const ratio = input.ckMultipleOfUln;
    if (!validRatio(ratio)) {
      return Object.freeze({
        status: "assessment_incomplete",
        action: ACTIONS.measureCk,
        requires: Object.freeze(["history_pattern_temporality", "impact_on_daily_activities", "ck_measurement", "clinical_need_for_statin"])
      });
    }

    if (ratio > 10) {
      return Object.freeze({
        status: "severe_ck_elevation",
        action: ACTIONS.severeCkStop,
        immediateReferral: input.rhabdomyolysisSuspected === true,
        referralAction: input.rhabdomyolysisSuspected === true ? ACTIONS.urgentReferral : null,
        ckMultipleOfUln: ratio,
        checkEgfr: true
      });
    }

    if (ratio > 3) {
      if (input.reassessment === "resolved_normalised_ck") {
        return Object.freeze({
          status: "moderate_ck_recovered",
          action: ACTIONS.moderateCkRestart,
          monitorRecurrence: true,
          considerNonStatin: true
        });
      }
      if (input.reassessment === "no_improvement") {
        return Object.freeze({
          status: "moderate_ck_not_improved",
          action: ACTIONS.specialist,
          specialistAdvice: true
        });
      }
      return Object.freeze({
        status: "moderate_ck_elevation",
        action: ACTIONS.moderateCkHold,
        holdDurationWeeks: 6,
        repeatCk: true,
        ruleOutOtherCauses: true
      });
    }

    if (input.symptomTolerance === "tolerable") {
      return Object.freeze({
        status: "mild_ck_tolerable_symptoms",
        action: ACTIONS.continue,
        education: true
      });
    }

    if (input.symptomTolerance !== "intolerable") {
      return Object.freeze({
        status: "assessment_incomplete",
        action: "classify_symptom_tolerability",
        ckMultipleOfUln: ratio
      });
    }

    if (input.reassessment === "resolved") {
      return Object.freeze({
        status: "mild_ck_symptoms_resolved_off_statins",
        action: ACTIONS.lowCkRestart,
        monitorRecurrence: true
      });
    }
    if (input.reassessment === "no_improvement") {
      return Object.freeze({
        status: "mild_ck_symptoms_not_improved",
        action: ACTIONS.investigateOther,
        investigateNonStatinCauses: true
      });
    }
    return Object.freeze({
      status: "mild_ck_intolerable_symptoms",
      action: ACTIONS.lowCkHold,
      holdDurationWeeks: Object.freeze([2, 4]),
      ruleOutOtherCauses: true,
      monitorSymptoms: true
    });
  }

  function assessStatinIntolerance(input = {}) {
    const requiredBooleans = [
      "significantSymptomsOrLabAbnormality",
      "resolvedWhenStopped",
      "recurredWhenRestarted",
      "drugInteractionsExcluded",
      "secondaryCausesExcluded",
      "treatmentGoalUnmetOrAdherenceBarrier"
    ];
    const missing = requiredBooleans.filter((key) => typeof input[key] !== "boolean");
    if (!Array.isArray(input.statinsTried)) missing.push("statinsTried");
    if (missing.length) {
      return Object.freeze({
        status: "incomplete",
        criteriaForClinicianReview: false,
        isDiagnosis: false,
        missing: Object.freeze(missing)
      });
    }

    const uniqueStatins = [...new Set(input.statinsTried.filter((value) => typeof value === "string" && value.trim()).map((value) => value.trim().toLowerCase()))];
    const criteria = uniqueStatins.length >= 2
      && requiredBooleans.every((key) => input[key] === true);

    return Object.freeze({
      status: criteria ? "criteria_met_for_clinician_review" : "criteria_not_met_or_not_documented",
      criteriaForClinicianReview: criteria,
      isDiagnosis: false,
      distinctStatinsTried: uniqueStatins.length,
      unmetCriteria: Object.freeze([
        ...(uniqueStatins.length < 2 ? ["at_least_two_different_statins"] : []),
        ...requiredBooleans.filter((key) => input[key] !== true)
      ])
    });
  }

  root.StatinMuscleSymptoms = Object.freeze({
    actions: ACTIONS,
    resolveBaselineCk,
    resolveNewMuscleSymptoms,
    assessStatinIntolerance
  });
})(typeof globalThis !== "undefined" ? globalThis : this);
