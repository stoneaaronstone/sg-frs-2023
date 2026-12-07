import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(path.join(root, "src/statin-muscle-symptoms.js"), "utf8");
const context = vm.createContext({});
vm.runInContext(source, context);
const api = context.StatinMuscleSymptoms;

test("SAMS rules module exposes a frozen public API", () => {
  assert.ok(Object.isFrozen(api));
  assert.equal(typeof api.resolveBaselineCk, "function");
  assert.equal(typeof api.resolveNewMuscleSymptoms, "function");
  assert.equal(typeof api.assessStatinIntolerance, "function");
});

test("baseline CK above 5 times ULN requires investigation before statin initiation", () => {
  assert.equal(api.resolveBaselineCk({ ckMultipleOfUln: 5 }).status, "no_threshold_flag");
  assert.equal(api.resolveBaselineCk({ ckMultipleOfUln: 5.0001 }).status, "investigate_before_initiation");
  assert.equal(api.resolveBaselineCk({ ckMultipleOfUln: 4.99 }).status, "no_threshold_flag");
});

test("baseline CK rejects missing, negative and non-finite values", () => {
  for (const value of [undefined, null, -0.1, NaN, Infinity, "3"]) {
    assert.equal(api.resolveBaselineCk({ ckMultipleOfUln: value }).status, "incomplete");
  }
});

test("no new muscle symptoms does not trigger a CK management pathway", () => {
  assert.equal(api.resolveNewMuscleSymptoms({ symptomsPresent: false }).action, api.actions.noSymptoms);
});

test("new symptoms require initial clinical assessment and CK before classification", () => {
  const result = api.resolveNewMuscleSymptoms({ symptomsPresent: true });
  assert.equal(result.status, "assessment_incomplete");
  assert.equal(result.action, "measure_ck_before_classification");
  assert.deepEqual(Array.from(result.requires), [
    "history_pattern_temporality", "impact_on_daily_activities", "ck_measurement", "clinical_need_for_statin"
  ]);
});

test("CK at exactly 3 times ULN follows the <=3 pathway", () => {
  const tolerable = api.resolveNewMuscleSymptoms({ ckMultipleOfUln: 3, symptomTolerance: "tolerable" });
  assert.equal(tolerable.action, "reassure_educate_continue");
  const intolerable = api.resolveNewMuscleSymptoms({ ckMultipleOfUln: 3, symptomTolerance: "intolerable" });
  assert.equal(intolerable.holdDurationWeeks[0], 2);
  assert.equal(intolerable.holdDurationWeeks[1], 4);
});

test("CK >3 and <=10 times ULN follows temporary withdrawal and repeat CK pathway", () => {
  for (const value of [3.0001, 5, 10]) {
    const result = api.resolveNewMuscleSymptoms({ ckMultipleOfUln: value });
    assert.equal(result.status, "moderate_ck_elevation");
    assert.equal(result.holdDurationWeeks, 6);
    assert.equal(result.repeatCk, true);
    assert.equal(result.ruleOutOtherCauses, true);
  }
});

test("CK just above 10 times ULN stops statin and checks eGFR", () => {
  const result = api.resolveNewMuscleSymptoms({ ckMultipleOfUln: 10.0001 });
  assert.equal(result.status, "severe_ck_elevation");
  assert.equal(result.action, "stop_statin_check_egfr");
  assert.equal(result.checkEgfr, true);
  assert.equal(result.immediateReferral, false);
});

test("suspected rhabdomyolysis adds immediate referral to the >10 times ULN pathway", () => {
  const result = api.resolveNewMuscleSymptoms({
    ckMultipleOfUln: 11,
    rhabdomyolysisSuspected: true
  });
  assert.equal(result.immediateReferral, true);
  assert.equal(result.referralAction, "immediate_referral_if_rhabdomyolysis_suspected");
});

test("CK <=3 with tolerable symptoms continues treatment with education", () => {
  const result = api.resolveNewMuscleSymptoms({ ckMultipleOfUln: 1.5, symptomTolerance: "tolerable" });
  assert.equal(result.action, "reassure_educate_continue");
  assert.equal(result.education, true);
});

test("CK <=3 with intolerable symptoms and resolution supports cautious rechallenge options", () => {
  const result = api.resolveNewMuscleSymptoms({
    ckMultipleOfUln: 2.5,
    symptomTolerance: "intolerable",
    reassessment: "resolved"
  });
  assert.equal(result.status, "mild_ck_symptoms_resolved_off_statins");
  assert.equal(result.monitorRecurrence, true);
  assert.match(result.action, /reduced_dose_different_statin_or_alternate_day/);
});

test("CK <=3 with no improvement directs investigation of non-statin causes", () => {
  const result = api.resolveNewMuscleSymptoms({
    ckMultipleOfUln: 2,
    symptomTolerance: "intolerable",
    reassessment: "no_improvement"
  });
  assert.equal(result.action, "investigate_non_statin_causes");
});

test("CK >3 to <=10 with resolution and normalised CK supports rechallenge plus non-statin consideration", () => {
  const result = api.resolveNewMuscleSymptoms({
    ckMultipleOfUln: 4,
    reassessment: "resolved_normalised_ck"
  });
  assert.equal(result.status, "moderate_ck_recovered");
  assert.equal(result.monitorRecurrence, true);
  assert.equal(result.considerNonStatin, true);
});

test("CK >3 to <=10 with no improvement raises specialist review pathway", () => {
  const result = api.resolveNewMuscleSymptoms({
    ckMultipleOfUln: 6,
    reassessment: "no_improvement"
  });
  assert.equal(result.status, "moderate_ck_not_improved");
  assert.equal(result.specialistAdvice, true);
});

test("CK >3 to <=10 takes precedence over symptom tolerability", () => {
  const result = api.resolveNewMuscleSymptoms({
    ckMultipleOfUln: 7,
    symptomTolerance: "tolerable"
  });
  assert.equal(result.status, "moderate_ck_elevation");
  assert.equal(result.holdDurationWeeks, 6);
});

test("invalid CK values never fall through to a low-CK continuation pathway", () => {
  for (const value of [-1, NaN, Infinity, "2", null]) {
    assert.equal(api.resolveNewMuscleSymptoms({
      ckMultipleOfUln: value,
      symptomTolerance: "tolerable"
    }).action, "measure_ck_before_classification");
  }
});

const completeIntoleranceRecord = {
  statinsTried: ["atorvastatin", "rosuvastatin"],
  significantSymptomsOrLabAbnormality: true,
  resolvedWhenStopped: true,
  recurredWhenRestarted: true,
  drugInteractionsExcluded: true,
  secondaryCausesExcluded: true,
  treatmentGoalUnmetOrAdherenceBarrier: true
};

test("statin intolerance criteria require at least two different statins and all ACE elements", () => {
  const result = api.assessStatinIntolerance(completeIntoleranceRecord);
  assert.equal(result.status, "criteria_met_for_clinician_review");
  assert.equal(result.criteriaForClinicianReview, true);
  assert.equal(result.isDiagnosis, false);
});

test("repeating the same statin does not satisfy the two-different-statin criterion", () => {
  const result = api.assessStatinIntolerance({
    ...completeIntoleranceRecord,
    statinsTried: ["atorvastatin", "ATORVASTATIN"]
  });
  assert.equal(result.criteriaForClinicianReview, false);
  assert.ok(Array.from(result.unmetCriteria).includes("at_least_two_different_statins"));
});

test("a drug interaction or secondary cause not excluded prevents criteria from being met", () => {
  for (const field of ["drugInteractionsExcluded", "secondaryCausesExcluded"]) {
    const result = api.assessStatinIntolerance({ ...completeIntoleranceRecord, [field]: false });
    assert.equal(result.criteriaForClinicianReview, false);
    assert.ok(Array.from(result.unmetCriteria).includes(field));
  }
});

test("absence of symptom resolution or recurrence prevents criteria from being met", () => {
  for (const field of ["resolvedWhenStopped", "recurredWhenRestarted"]) {
    assert.equal(api.assessStatinIntolerance({
      ...completeIntoleranceRecord,
      [field]: false
    }).criteriaForClinicianReview, false);
  }
});

test("incomplete statin intolerance records are not treated as negative or confirmed", () => {
  const result = api.assessStatinIntolerance({ statinsTried: ["atorvastatin"] });
  assert.equal(result.status, "incomplete");
  assert.equal(result.isDiagnosis, false);
  assert.equal(result.criteriaForClinicianReview, false);
});

test("statin intolerance output is explicitly a clinician-review prompt, never an automated diagnosis", () => {
  const result = api.assessStatinIntolerance(completeIntoleranceRecord);
  assert.equal(result.isDiagnosis, false);
  assert.equal(result.status, "criteria_met_for_clinician_review");
});
