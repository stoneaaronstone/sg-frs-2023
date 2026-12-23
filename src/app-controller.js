function renderUnsafe() {
    // The DM-specific risk-factor prompt is relevant only while DM is selected.
    // Keep the entire dependent control out of the layout otherwise.
    const dmRiskPanel = document.getElementById("dmRiskAssessmentPanel");
    if (dmRiskPanel) dmRiskPanel.hidden = !document.getElementById("exclDm")?.checked;
    document.querySelector(".ascvd-option-group")?.classList.toggle("is-expanded", Boolean(document.getElementById("exclAscvd")?.checked));
    document.querySelector(".dm-option-group")?.classList.toggle("is-expanded", Boolean(dmRiskPanel && !dmRiskPanel.hidden));
    document.querySelectorAll(".chk-item").forEach((item) => {
      const input = item.querySelector("input");
      if (input) item.classList.toggle("is-checked", input.checked);
    });
    const tgStatinInput = document.getElementById("tgOnStatin");
    document.querySelector(".tg-statin-item")?.classList.toggle("is-checked", Boolean(tgStatinInput?.checked));

    // CKD/dialysis routing state must be local to this render pass.
    // renderExclusionStatus has a separate scope; its variables are not shared.
    const dialysisDependent = Boolean(document.getElementById("ckdDialysis")?.checked);
    const ckdPathway = Boolean(state.excl.ckd || dialysisDependent);
    const fhCandidateFlag = deriveDlcNTriggeredFH();
    const activeExcls = renderExclusionStatus(fhCandidateFlag);
    const exclPill = document.getElementById("exclStatusPill");
    const exclAlert = document.getElementById("exclusionAlert");
    const { scoreReady, agePts, tcPts, hdlPts, smokePts, sbpPts, totalPts, riskStr, numericRisk, tierText, tierClass } = calculateSgFrsAssessment(state, SG_FRS_2023_DATA);

    // Do not display default/partial SG-FRS point contributions before the full score is valid.
    // The scoring function intentionally returns zero contributions while required inputs are incomplete.
    const pointDisplay = scoreReady ? fmtPts : () => "—";
    document.getElementById("agePtsPill").textContent = pointDisplay(agePts);
    document.getElementById("tcPtsPill").textContent = pointDisplay(tcPts);
    document.getElementById("hdlPtsPill").textContent = pointDisplay(hdlPts);
    document.getElementById("smokePtsPill").textContent = pointDisplay(smokePts);
    document.getElementById("sbpPtsPill").textContent = pointDisplay(sbpPts);

    const sexLabel = state.sex === "male" ? "Male" : state.sex === "female" ? "Female" : "Sex not selected";
    document.getElementById("summarySubLabel").textContent = scoreReady ? `10-Year CAD Risk • ${state.ethnicity} ${sexLabel}` : "10-Year CAD Risk • Complete all required inputs";
    document.getElementById("riskOutput").textContent = scoreReady ? riskStr : "Incomplete";
    document.getElementById("pointsOutput").textContent = scoreReady ? `Total: ${totalPts} pts (Age ${agePts} • TC ${tcPts} • HDL ${hdlPts} • Smoke ${smokePts} • SBP ${sbpPts})` : "No risk estimate until all required fields are selected";

    const badge = document.getElementById("tierBadge");
    badge.textContent = tierText;
    badge.className = `badge ${tierClass}`;

    const rawLdl = state.ldlMmol;
    const invalidLdlInput = rawLdl !== null && !Number.isFinite(rawLdl);
    const ldl = Number.isFinite(rawLdl) ? rawLdl : null;
    updateLdlFhAlert(ldl);
    const dlcn = updateDLCNDisplay();
    syncFhExpandedState();
    const possibleOrHigherFH = fhCandidateFlag;
    // Healthier SG advises offering ACE-guided treatment for possible, probable and definite FH.
    // A DLCN category does not itself confirm the diagnosis, but activates FH-oriented treatment
    // while clinical assessment remains pending. A clinician-recorded exclusion returns to non-FH care.
    const fhStatusForRouting = document.getElementById("fhAssessmentStatus")?.value || "pending";
    const isFH = Boolean(state.excl.fh || (possibleOrHigherFH && fhStatusForRouting !== "not-diagnosed"));
    // Resolve this before the FH pathway branch below; referencing a later const
    // declaration here causes a temporal-dead-zone error for confirmed FH.
    const fhAssessmentPending = isFhAssessmentPending(possibleOrHigherFH);
    if (possibleOrHigherFH && !state.excl.fh && fhStatusForRouting !== "not-diagnosed") {
      exclPill.textContent = `FH review: ${dlcn.category}`;
      exclAlert.classList.add("show");
      exclAlert.innerHTML = "<strong>FH assessment pathway:</strong> DLCN suggests possible, probable or definite FH. Offer ACE-guided FH treatment while clinical assessment is pending; SG-FRS is not used in this pathway. This score does not itself confirm FH.";
    }

    updateProgressiveDisclosure(possibleOrHigherFH);

    const fhReviewAlert = document.getElementById("fhReviewAlert");
    if (possibleOrHigherFH && !state.excl.fh && document.getElementById("fhAssessmentStatus")?.value === "pending") {
      fhReviewAlert.classList.add("show");
      fhReviewAlert.innerHTML = `<strong>DLCN suggests ${dlcn.category.toLowerCase()} FH:</strong> Score ${dlcn.total}. MOH Healthier SG advises offering treatment to patients with possible, probable or definite FH according to ACE lipid guidance. Complete the clinical assessment before using SG-FRS; general-population CAD risk scores should not be used once FH is diagnosed. Consider specialist input where necessary, particularly for complex FH. Select an assessment outcome below; a DLCN score alone does not establish the diagnosis.`;
    } else {
      fhReviewAlert.classList.remove("show");
      fhReviewAlert.innerHTML = "";
    }
    const untreatedLdlForRouting = dlcn.validUntreated ? dlcn.untreated : null;
    // Severe hypercholesterolaemia routing is based on valid measured LDL-C,
    // whether treated or untreated. DLCN scoring remains untreated-only.
    const currentSevereLdl = ldl !== null && Number.isFinite(ldl) && ldl > 4.9;
    const isSevereLdl = currentSevereLdl || (untreatedLdlForRouting !== null && untreatedLdlForRouting > 4.9);
    const pathwayResolution = LipidPathwayResolver.resolveLipidPathway({
      ascvd: Boolean(state.excl.ascvd),
      fh: isFH,
      fhAssessmentPending,
      dm: Boolean(state.excl.dm),
      ckd: ckdPathway,
      severeLdl: isSevereLdl,
      scoreReady,
      numericRisk
    });
    const pathway = pathwayResolution.pathway;
    let targetMmol = 3.4;
    let targetLabel = "Ideal LDL-C target: < 3.4 mmol/L (< 130 mg/dL)";
    let treatmentPill = "";
    let headline = "";
    const bullets = [];
    const hasEnh = state.enhancers.length > 0;

    if (pathway === "ASCVD") {

      const acs = document.getElementById("ascvdAcs").checked;
      const otherAscvd = document.getElementById("ascvdOther").checked;
      if (!acs && !otherAscvd) {
        targetMmol = null;
        targetLabel = "ASCVD subtype not confirmed — select prior ACS or other established ASCVD before assigning an LDL-C target";
        treatmentPill = "Incomplete";
        headline = "Confirm ASCVD Subtype";
        bullets.push("<strong>Required input:</strong> Select exactly one ASCVD subtype above. No LDL-C target or statin shortlist is generated until the history is classified.");
      } else {
        targetMmol = acs ? 1.4 : 1.8;
        targetLabel = acs ? "ACE target: < 1.4 mmol/L (< 55 mg/dL) after ACS" : "ACE target: < 1.8 mmol/L (< 70 mg/dL) for other ASCVD";
        treatmentPill = "Maximally tolerated";
        headline = "ASCVD: Intensive Lipid-Lowering Pathway";
        bullets.push("<strong>ACE Recommendation 4:</strong> Use a high-intensity or maximally-tolerated statin; add ezetimibe 10 mg daily if needed to reach target.");
        bullets.push("<strong>Further escalation:</strong> If LDL-C remains ≥1.8 mmol/L despite maximally-tolerated statin plus ezetimibe, consider PCSK9 monoclonal antibody or inclisiran based on clinical need (especially post-ACS, recurrent or polyvascular ASCVD, or FH).");
      }
    } else if (pathway === "FH" || pathway === "Possible / suspected FH") {

      const effectiveAgeRaw = (document.getElementById("sharedCurrentAge")?.value || "").trim();
      const fhSmoking = document.getElementById("fhRiskSmoking").value;
      const fhHypertension = document.getElementById("fhRiskHypertension").value;
      const fhSubclinicalAtherosclerosis = document.getElementById("fhRiskAtherosclerosis").value;
      const fhDm = document.getElementById("fhRiskDm").value;
      const fhCkd = document.getElementById("fhRiskCkd").value;
      const dmPresent = state.excl.dm || fhDm === "yes";
      const ckdPresent = ckdPathway || fhCkd === "yes";
      const hasAdditionalRisk = dmPresent || ckdPresent || fhSmoking === "yes" || fhHypertension === "yes" || fhSubclinicalAtherosclerosis === "yes";
      // Unknown is neither positive nor negative. A known additional risk factor
      // determines the intensive target even if another factor remains unknown.
      const riskFactorAssessmentComplete = fhSmoking !== "" && fhHypertension !== "" &&
        (dmPresent || fhDm === "no") && (ckdPresent || fhCkd === "no");
      const fhTarget = resolveAceFhTarget(effectiveAgeRaw, hasAdditionalRisk, riskFactorAssessmentComplete);
      targetMmol = fhTarget.target;
      targetLabel = fhTarget.label;
      if (fhTarget.note) bullets.push(fhTarget.note);

      treatmentPill = "Maximally tolerated";
      headline = "FH: Intensive Lipid-Lowering Pathway";
      bullets.push("<strong>ACE Recommendation 4:</strong> Use high-intensity or maximally tolerated statin; add ezetimibe 10 mg daily if needed to achieve the agreed LDL-C goal.");
      if (fhAssessmentPending) bullets.push("<strong>Clinical status:</strong> DLCN suggests possible, probable or definite FH. This is a treatment-routing flag, not an automated FH diagnosis. Complete clinical assessment; the clinician retains diagnostic responsibility. Healthier SG advises offering ACE-guided treatment for possible, probable or definite FH and considering specialist referral where necessary.");
      bullets.push("<strong>Specialist evaluation:</strong> For suspected / undiagnosed FH (including a DLCN possible, probable or definite category), consider referral to a lipid specialist / relevant SOC for diagnostic review and treatment planning. If the patient is a Singapore Citizen / PR with a clearly documented LDL-C ≥5.5 mmol/L (current or historical, regardless of treatment status), consider referral to an MOH Genomic Assessment Centre under the National FH Genetic Testing Programme. If LDL-C is >4.9 but <5.5 mmol/L, do not refer to GAC solely for subsidised testing; consider specialist referral outside GAC if genetic testing may be beneficial. If a pathogenic / likely pathogenic variant is identified, discuss first-degree relative cascade testing.");      bullets.push(getFhEscalationGuidance(fhAssessmentPending));
      if (possibleOrHigherFH && !state.excl.fh) bullets.push(`<strong>Automated flag:</strong> Minimum known DLCN score ${dlcn.total} (${dlcn.category} FH) meets the possible-FH threshold (≥3). ${dlcn.complete ? "Review the clinical details before coding or referral." : "Assessment is incomplete; missing domains are not scored as negative. Complete the assessment and review the clinical details before coding or referral."}`);
    } else if (pathway === "DM") {

      const dmRiskStatus = document.getElementById("dmRiskAssessment")?.value || "not-assessed";
      const dmComplicated = dmRiskStatus === "present" || ckdPathway;
      const dmRiskUnassessed = !["present", "none"].includes(dmRiskStatus) && !ckdPathway;
      if (dmRiskUnassessed) {
        targetMmol = null;
        targetLabel = "DM target pending: assess DM-specific risk factors before assigning an LDL-C target";
        treatmentPill = "At least moderate";
        headline = "Diabetes: Assess Additional Risk Factors";
        bullets.push(`<strong>ACE Recommendation 5:</strong> Use at least a moderate-intensity statin (${ACE_STATIN_DOSES.moderate}) while completing the risk-factor assessment.`);
        bullets.push("<strong>Target after assessment:</strong> If any DM-specific risk factor is present, consider maximally tolerated statin ± ezetimibe and LDL-C < 1.8 mmol/L. If all are assessed and none are identified, consider LDL-C < 2.6 mmol/L.");
      } else if (dmComplicated) {
        targetMmol = 1.8;
        targetLabel = "ACE DM target to consider: < 1.8 mmol/L (< 70 mg/dL)";
        treatmentPill = "Maximally tolerated";
        headline = "Diabetes with Additional Risk Factors";
        bullets.push("<strong>ACE Recommendation 5:</strong> With DM-specific risk factors, consider maximally-tolerated statin ± ezetimibe.");
      } else {
        targetMmol = 2.6;
        targetLabel = "ACE DM target: < 2.6 mmol/L (< 100 mg/dL), consider lower if appropriate";
        treatmentPill = "At least moderate";
        headline = "Diabetes: At Least Moderate-Intensity Statin";
        bullets.push(`<strong>ACE Recommendation 5:</strong> Use at least a moderate-intensity statin (${ACE_STATIN_DOSES.moderate}).`);
      }
      bullets.push("<strong>DM-specific risk factors:</strong> CKD, multiple microvascular complications, DM duration ≥10 years, or glycaemic level persistently above target despite optimal treatment.");
    } else if (pathway === "CKD") {

      targetMmol = 2.6;
      targetLabel = "ACE CKD target: < 2.6 mmol/L (< 100 mg/dL), consider lower if appropriate";
      treatmentPill = "Moderate intensity";
      headline = "CKD: Moderate-Intensity Statin Pathway";
      if (document.getElementById("ckdDialysis").checked) {
        treatmentPill = "Individualise (dialysis)";
        headline = "Dialysis-Dependent CKD: Individualise Lipid Therapy";
      } else {
        bullets.push("<strong>Non-dialysis CKD:</strong> Use moderate-intensity statin ± ezetimibe as appropriate. Start at a low dose and titrate cautiously, especially in advanced CKD; monitor renal function and creatine kinase when clinically indicated. Apply drug-specific CrCl limits rather than assuming all statins share the same renal profile.");
      }
    } else if (pathway === "LDL-C >4.9") {

      const highRiskScore = scoreReady && numericRisk > 20;
      targetMmol = scoreReady ? getAcePrimaryPreventionTarget(numericRisk) : null;
      targetLabel = targetMmol === null
        ? "LDL-C >4.9 mmol/L and FH not established: complete SG-FRS / clinical risk assessment before assigning an LDL-C target"
        : `LDL-C >4.9 mmol/L and FH not established: use SG-FRS / clinical risk to guide target (reference < ${targetMmol.toFixed(1)} mmol/L)`;
      treatmentPill = highRiskScore ? "High-intensity / maximally tolerated" : "At least moderate";
      headline = "Severe Hypercholesterolaemia: Evaluate Secondary Causes and FH";
      if (highRiskScore) {
        bullets.push("<strong>ACE Recommendation 5 (>20% 10-year risk):</strong> Offer high-intensity or maximally-tolerated statin therapy (± ezetimibe) in addition to severe-LDL evaluation.");
      } else {
        bullets.push("<strong>ACE Figure 1:</strong> Consider at least a moderate-intensity statin even if FH is not established; use overall CV risk to guide the LDL-C target.");
      }
      if (dlcn.validUntreated && dlcn.total >= 6 && dlcn.nonLdlPoints === 0 && fhStatusForRouting === "not-diagnosed") {
        bullets.push(`<strong>DLCN vs routing note:</strong> Untreated LDL-C alone scores ${dlcn.total} (${dlcn.category} FH on DLCN), but FH was recorded as not diagnosed after clinical assessment — managing under the severe LDL-C pathway.`);
      }
      bullets.push("<strong>FH work-up / referral:</strong> Review documented untreated LDL-C, family history, premature ASCVD, tendon xanthomata and corneal arcus; use DLCN or Simon Broome criteria. Consider lipid-specialist referral for suspected FH. GAC genetic testing referral is a separate pathway for eligible SC / PR patients with documented LDL-C ≥5.5 mmol/L; if LDL-C is >4.9 but <5.5 mmol/L, consider specialist referral outside GAC if genetic testing may change management.");
      bullets.push("<strong>Secondary causes:</strong> Review thyroid function, nephrotic syndrome / proteinuria, cholestatic liver disease (including PBC), medications and dietary / other systemic causes.");
    } else if (pathway === "Incomplete") {

      targetMmol = null;
      targetLabel = "No LDL-C target generated until required SG-FRS inputs are complete or a condition-specific pathway applies";
      treatmentPill = "Incomplete";
      headline = "Complete Required Risk Inputs";
      bullets.push("<strong>Incomplete assessment:</strong> Select sex, ethnicity, age, total cholesterol, HDL-C, smoking status, BP treatment status and systolic BP category. No favourable risk estimate or primary-prevention recommendation is generated from defaults.");
    } else if (pathway === "SG-FRS >20%") {

      targetMmol = 1.8;
      targetLabel = "ACE target to consider: < 1.8 mmol/L (< 70 mg/dL)";
      treatmentPill = "Maximally tolerated";
      headline = "High 10-Year Risk: Consider Intensive Lipid Lowering";
      bullets.push("<strong>ACE Recommendation 5:</strong> Consider high-intensity or maximally-tolerated statin ± ezetimibe; address modifiable risk factors.");
    } else if (pathway === "SG-FRS 10–20%") {

      targetMmol = getAcePrimaryPreventionTarget(numericRisk);
      targetLabel = "ACE target to consider: < 2.6 mmol/L (< 100 mg/dL)";
      treatmentPill = "Moderate intensity";
      headline = "Intermediate Risk: Consider Moderate-Intensity Statin";
      bullets.push("<strong>ACE Recommendation 6:</strong> Consider a moderate-intensity statin, especially if Box A risk enhancers are present.");
    } else if (pathway === "SG-FRS 5–<10%") {

      targetMmol = getAcePrimaryPreventionTarget(numericRisk);
      targetLabel = "ACE target to consider: < 3.4 mmol/L (< 130 mg/dL)";
      treatmentPill = hasEnh ? "Risk-benefit discussion" : "Lifestyle + review";
      headline = hasEnh ? "Borderline Risk: Discuss Statin with Risk Enhancers" : "Borderline Risk: Lifestyle and Risk Review";
      bullets.push("<strong>ACE Recommendation 7:</strong> Consider a risk-benefit discussion for statin therapy if Box A risk enhancers are present.");
    } else {
      targetMmol = 3.4;
      targetLabel = "Ideal LDL-C target: < 3.4 mmol/L (< 130 mg/dL)";
      treatmentPill = "Lifestyle first";
      headline = "Low Risk: Focus on Lifestyle Intervention";
      bullets.push("<strong>ACE Recommendation 7:</strong> Statin therapy is generally not needed at low 10-year risk. If LDL-C remains >4.1 mmol/L despite intensive lifestyle changes, consider a risk-benefit discussion.");
    }
    const recommendationReady = pathwayResolution.recommendationReady;
    document.getElementById("rxCard").hidden = !recommendationReady;
    document.getElementById("rxIntensityPill").textContent = treatmentPill;
    document.getElementById("rxHeadline").textContent = headline;
    document.getElementById("rxTarget").textContent = targetLabel;
    document.getElementById("summaryTargetOutput").textContent = recommendationReady ? targetLabel : "Complete required assessment";
    document.getElementById("summaryPathwayOutput").textContent = recommendationReady ? pathway : "Pathway pending";
    document.getElementById("rxPathwayLabel").textContent = `Singapore guideline pathway: ${pathway}`;

    const scoreNotApplicable = isSgFrsNotApplicable(possibleOrHigherFH);
    const checklist = PathwayCompletionViewModel.resolve({
      pathway,
      state,
      scoreReady,
      scoreNotApplicable,
      fhAssessmentPending,
      dialysisDependent,
      currentAgeRaw: document.getElementById("sharedCurrentAge")?.value || "",
      currentLdlRaw: document.getElementById("ldlInput")?.value || "",
      ldlTreatmentStatus,
      ascvdAcs: Boolean(document.getElementById("ascvdAcs")?.checked),
      ascvdOther: Boolean(document.getElementById("ascvdOther")?.checked),
      dmRiskStatus: document.getElementById("dmRiskAssessment")?.value || "not-assessed",
      fhRisk: {
        smoking: document.getElementById("fhRiskSmoking")?.value || "",
        hypertension: document.getElementById("fhRiskHypertension")?.value || "",
        atherosclerosis: document.getElementById("fhRiskAtherosclerosis")?.value || "",
        dm: document.getElementById("fhRiskDm")?.value || "",
        ckd: document.getElementById("fhRiskCkd")?.value || ""
      },
      highRiskConditions: [
        state.excl?.ascvd ? "Established ASCVD" : "",
        state.excl?.fh ? "Clinician-confirmed FH" : "",
        state.excl?.dm ? "Diabetes mellitus" : "",
        state.excl?.ckd || dialysisDependent ? "Chronic kidney disease" : "",
        dialysisDependent ? "Dialysis-dependent" : ""
      ].filter(Boolean)
    });
    renderWorkflowCompletionChecklist(checklist);
    if (scoreNotApplicable) {
      document.getElementById("summarySubLabel").textContent = fhAssessmentPending
        ? "FH assessment pending • SG-FRS paused"
        : `SG-FRS not applicable • ${state.ethnicity || "Ethnicity not selected"} ${sexLabel}`;
      document.getElementById("riskOutput").textContent = fhAssessmentPending ? "Paused" : "N/A";
      document.getElementById("pointsOutput").textContent = fhAssessmentPending
        ? `SG-FRS paused pending clinical FH assessment (DLCN ${dlcn.total}: ${dlcn.category}). Record the clinician's FH assessment outcome to continue.`
        : "SG-FRS not applicable for ASCVD / FH / DM / CKD";
      document.getElementById("tierBadge").textContent = fhAssessmentPending ? "FH assessment pending" : "Condition-specific pathway";
      document.getElementById("tierBadge").className = "badge badge-borderline";
    }

    const ldlPill = document.getElementById("ldlStatusPill");
    let ldlNote = null;
    if (invalidLdlInput) {
      ldlPill.textContent = "Invalid — correct value";
      ldlNote = "<strong>Invalid LDL-C input:</strong> The entered value is outside the accepted range. Correct or clear it before interpreting LDL-C status; it is not treated as a normal or absent result.";
    }
    if (ldl !== null && Number.isFinite(ldl)) {
      if (ldl > 4.9) {
        ldlPill.textContent = `${formatClinicalNumber(ldl)} (>4.9 FH/Eval)`;
        ldlNote = dialysisDependent
          ? `<strong>Severe Hypercholesterolaemia (LDL-C ${formatClinicalNumber(ldl)} mmol/L &gt; 4.9 mmol/L / &gt;190 mg/dL):</strong> Exclude secondary causes and evaluate for FH. Because the patient is dialysis-dependent, do not treat the usual severe-LDL statin suggestion as an automatic initiation instruction; individualise initiation versus continuation with renal / cardiovascular specialist input.`
          : `<strong>Severe Hypercholesterolaemia (LDL-C ${formatClinicalNumber(ldl)} mmol/L &gt; 4.9 mmol/L / &gt;190 mg/dL):</strong> Exclude secondary causes and evaluate for FH; consider at least moderate-intensity statin.`;
      } else if (targetMmol !== null && ldl > targetMmol) {
        ldlPill.textContent = `${formatClinicalNumber(ldl)} (Above ${targetMmol})`;
        ldlNote = `<strong>LDL-C vs Target:</strong> Measured LDL-C ${formatClinicalNumber(ldl)} mmol/L is above the tier reference threshold (&lt;${targetMmol} mmol/L).`;
      } else if (targetMmol !== null && ldl === targetMmol) {
        ldlPill.textContent = `${formatClinicalNumber(ldl)} (At threshold ${targetMmol})`;
        ldlNote = `<strong>LDL-C vs Target:</strong> Measured LDL-C ${formatClinicalNumber(ldl)} mmol/L equals the threshold; the goal is strictly below ${targetMmol} mmol/L.`;
      } else if (targetMmol === null) {
        ldlPill.textContent = `${formatClinicalNumber(ldl)} (target pending)`;
        ldlNote = "<strong>LDL-C:</strong> A treatment target is pending completion of the risk assessment or confirmation of a condition-specific pathway.";
      } else {
        ldlPill.textContent = `${formatClinicalNumber(ldl)} (At/Below ${targetMmol})`;
        ldlNote = `<strong>LDL-C vs Target:</strong> Measured LDL-C ${formatClinicalNumber(ldl)} mmol/L is below ${targetMmol} mmol/L.`;
      }
    } else if (ldl === null) {
      const untreatedForDisplay = dlcn.validUntreated ? dlcn.untreated : null;
      ldlPill.textContent = untreatedForDisplay !== null
        ? `Measured not entered • Untreated ${formatClinicalNumber(untreatedForDisplay)}`
        : "Not Entered";
      if (untreatedForDisplay !== null && untreatedForDisplay > 4.9) {
        ldlNote = `<strong>Untreated LDL-C ${formatClinicalNumber(untreatedForDisplay)} mmol/L:</strong> This exceeds 4.9 mmol/L and triggers severe hypercholesterolaemia / secondary-cause and FH evaluation. Measured current LDL-C has not been entered.`;
      }
    }

    document.getElementById("enhancerCountPill").textContent = `${state.enhancers.length} Selected`;

    const renal = evaluateRosuvastatinRenal(state.crcl, state.crclBand);
    const crclBelow30 = !dialysisDependent && state.crclBand === "lt30";
    const crclBelow60 = !dialysisDependent && (crclBelow30 || state.crclBand === "30to59");
    if (!dialysisDependent && Number.isFinite(state.crcl) && crclBelow60) bullets.push("<strong>Renal impairment prompt:</strong> CrCl <60 mL/min warrants review for CKD and confirmation using eGFR / urine ACR and chronicity. Cockcroft–Gault CrCl alone does not establish CKD or replace eGFR/ACR criteria.");
    document.getElementById("crclBandPill").textContent = dialysisDependent ? "Dialysis — CrCl thresholds not applied" : renal.bandLabel;

    if (document.getElementById("ascvdAcs").checked && !state.excl.ascvd) bullets.push("<strong>Input consistency warning:</strong> ACS is selected but established ASCVD is not. Select ASCVD if the patient has established ASCVD; the ACS target is otherwise not applied.");
    if (document.getElementById("dmRiskAssessment")?.value === "present" && !state.excl.dm) bullets.push("<strong>Input consistency warning:</strong> DM-specific risk factors are selected without DM; they are not used to determine the DM pathway.");
    if (dialysisDependent) {
      // Dialysis always suppresses an automatic statin-intensity recommendation
      // and shortlist, while retaining a higher-priority ASCVD / FH / DM target
      // for specialist-led interpretation when one applies.
      treatmentPill = "Individualise (dialysis)";
      document.getElementById("rxIntensityPill").textContent = treatmentPill;
      if (pathway === "CKD") {
        targetMmol = null;
        targetLabel = "Dialysis-dependent CKD: individualise lipid-lowering decisions; no routine initiation target is assigned";
        document.getElementById("rxTarget").textContent = targetLabel;
        document.getElementById("summaryTargetOutput").textContent = recommendationReady ? targetLabel : "Complete required assessment";
        document.getElementById("summaryPathwayOutput").textContent = recommendationReady ? pathway : "Pathway pending";
      } else {
        bullets.unshift("<strong>Dialysis and higher-priority pathway:</strong> The displayed ASCVD / FH / DM pathway and target are retained because the ACE hierarchy gives these conditions priority over CKD. Dialysis requires renal / cardiovascular specialist review; do not interpret the target as an automatic instruction to initiate or intensify treatment.");
      }
      bullets.unshift("<strong>Dialysis-specific treatment caution:</strong> ACE reports that benefit from initiating statins has not been demonstrated in dialysis-dependent patients. For a statin-naive patient, do not automatically initiate a statin solely because of the non-dialysis CKD or severe-LDL pathway; individualise after reviewing indication, competing risks, patient preferences and renal / cardiovascular specialist advice. If the patient was already taking a statin when dialysis began, do not automatically stop it; review continuation in the context of the underlying ASCVD / FH / DM indication.");
    }

    const exactAgeRawForSafety = String(document.getElementById("sharedCurrentAge")?.value || "").trim();
    const exactAgeForSafety = exactAgeRawForSafety === "" ? null : Number(exactAgeRawForSafety);
    const ageBandTextForSafety = document.getElementById("ageSelect")?.selectedOptions?.[0]?.textContent || "";
    const olderAdultNeedsReview = (Number.isInteger(exactAgeForSafety) && exactAgeForSafety > 75) ||
      (exactAgeForSafety === null && /75\s*[–-]\s*79/.test(ageBandTextForSafety));
    if (olderAdultNeedsReview) {
      const olderAdultEvidence = !state.excl.ascvd
        ? "Direct evidence for intensive lipid lowering in primary prevention after age 75 is limited."
        : "Balance the established ASCVD indication against tolerability, competing risks and patient preference.";
      const ageQualifier = exactAgeForSafety === null
        ? "The selected age band is 75–79 but exact age is not recorded; apply this consideration if the patient is older than 75."
        : "The patient is older than 75.";
      bullets.push(`<strong>Older-adult consideration:</strong> ${ageQualifier} Age alone is not a contraindication to statin use. Individualise according to functional status, frailty, life expectancy, renal / hepatic impairment, potential drug interactions and patient preference. ${olderAdultEvidence}`);
    }
    if (dialysisDependent && pathway === "CKD" && ldl !== null && Number.isFinite(ldl) && ldl <= 4.9) {
      ldlPill.textContent = "Individualise (dialysis)";
      ldlNote = "<strong>LDL-C:</strong> No routine LDL-C initiation target is assigned in this CKD-only dialysis pathway. Individualise lipid-lowering decisions with renal / cardiovascular specialist input; do not interpret the non-dialysis CKD target of <2.6 mmol/L as applicable here.";
    }

    if (state.enhancers.length > 0 && ["SG-FRS 10–20%", "SG-FRS 5–<10%"].includes(pathway)) {
      bullets.push(`<strong>Risk enhancers (Box A):</strong> ${state.enhancers.join("; ")}.`);
    }
    if (ldlNote) bullets.push(ldlNote);
    // Resolve/clear stale TG fibrate state before the statin interaction and
    // dose controls consume it, then refresh TG wording against the final statin
    // selections after those controls have applied their pathway constraints.
    updateTriglycerideDecision();
    updateTreatmentControls(treatmentPill, pathway);
    updateLdlTreatmentDecision(ldl, targetMmol, pathway, dialysisDependent, treatmentPill);
    updatePrimaryMedicationActionHighlight(pathway);
    updateTriglycerideDecision();
    bullets.push("<strong>Before statin initiation:</strong> Check pregnancy / preconception / breastfeeding status where relevant, baseline liver transaminases, hepatic impairment, renal function, predisposition to adverse effects and concurrent interacting medicines. ACE Supplement 1 lists decompensated cirrhosis and acute liver failure as contraindications; review active liver disease or unexplained persistent transaminase elevations against current product information. If a baseline CK is measured and is >5× ULN, investigate the cause before considering statin initiation. This tool does not capture or verify these pre-treatment checks.");
    bullets.push("<strong>Follow-up and safety:</strong> Reassess lipid profile, adherence, tolerability and modifiable risk factors. Avoid statins during pregnancy, breastfeeding, and when planning to conceive; stop and seek clinician review if pregnancy is planned or occurs. Exceptional very-high-risk situations require specialist-led individualisation. Review the selected agent-specific renal and interaction checks shown in the prescribing section. Lifestyle intervention applies to all risk groups.");
    const recommendationHtml = `<div class="clinical-recommendation-heading">Clinical guidance and safety notes</div><ul>${bullets.map((b) => `<li>${b}</li>`).join("")}</ul>`;
    const topRecommendations = document.getElementById("clinicalRecommendationTop");
    const bottomRecommendations = document.getElementById("clinicalRecommendationBottom");
    topRecommendations.replaceChildren();
    topRecommendations.hidden = true;
    bottomRecommendations.innerHTML = recommendationReady ? recommendationHtml : "";
    bottomRecommendations.hidden = !recommendationReady;
    const selectedText = (id) => {
      const el = document.getElementById(id);
      if (!el) return "Not available";
      if (el.tagName === "SELECT") return el.selectedOptions[0]?.text || "Not selected";
      return el.value.trim() || "Not entered";
    };
    const yesNo = (id) => document.getElementById(id).checked ? "Yes" : "No";
    const ascvdSubtypeRecord = !state.excl.ascvd ? "Not applicable" :
      document.getElementById("ascvdAcs").checked ? "Prior ACS" :
      document.getElementById("ascvdOther").checked ? "Other established ASCVD" : "Subtype pending";
    const fhAssessmentStatus = document.getElementById("fhAssessmentStatus")?.value || "pending";
    const fhAssessmentRecord = fhAssessmentStatus === "diagnosed" ? "FH diagnosed by clinician" :
      fhAssessmentStatus === "not-diagnosed" ? "FH not diagnosed after clinical assessment" :
      "Pending clinical assessment";
    const fhTargetRiskFactorsRecord = [
      `Smoking: ${selectedText("fhRiskSmoking")}`,
      `Hypertension: ${selectedText("fhRiskHypertension")}`,
      `Subclinical atherosclerosis: ${selectedText("fhRiskAtherosclerosis")}`,
      `Diabetes: ${selectedText("fhRiskDm")}`,
      `CKD: ${selectedText("fhRiskCkd")}`
    ].join("; ");
    const interactionStatinLabels = {
      atorvastatin: "Atorvastatin",
      rosuvastatin: "Rosuvastatin",
      pitavastatin: "Pitavastatin",
      pravastatin: "Pravastatin",
      simvastatin: "Simvastatin",
      lovastatin: "Lovastatin"
    };
    const selectedInteractionStatins = Array.from(new Set([
      document.getElementById("currentStatin")?.value || "",
      document.getElementById("treatmentMedication")?.value || ""
    ].filter(value => value && value !== "none")));
    if (!selectedInteractionStatins.length) {
      const interactionStatinFallback = document.getElementById("interactionStatin")?.value || "";
      if (interactionStatinFallback && interactionStatinFallback !== "none") selectedInteractionStatins.push(interactionStatinFallback);
    }
    const interactionStatinsRecord = selectedInteractionStatins.length
      ? selectedInteractionStatins.map(value => interactionStatinLabels[value] || value).join("; ")
      : "Not selected";
    const selectedInteractionMedicines = Array.from(document.querySelectorAll("#interactionMedicines input:checked"))
      .map(input => input.closest?.("label")?.textContent.trim() || input.value);
    if (document.getElementById("tgStartFibrate")?.checked === true &&
        !selectedInteractionMedicines.some(medicine => /fenofibrate/i.test(medicine))) {
      selectedInteractionMedicines.push("Fenofibrate (selected in TG pathway)");
    }
    const concomitantMedicinesRecord = selectedInteractionMedicines.length
      ? selectedInteractionMedicines.join("; ")
      : "None selected";
    const interactionOutput = document.getElementById("interactionResults");
    const interactionGuidanceRecord = interactionOutput && !interactionOutput.hidden
      ? htmlToPlainText(String(interactionOutput.innerHTML || "")) || "No interaction guidance displayed"
      : selectedInteractionStatins.length && selectedInteractionMedicines.length
        ? "No matching pair found in the selected ACE Supplement 1 Table 3 list; this limited checker does not establish absence of an interaction."
        : "Not assessed — no current/proposed statin and concomitant medicine combination selected.";
    const crclRecord = state.crcl !== null && Number.isFinite(state.crcl)
      ? `${formatCrclDisplay(state.crcl, state.crclBand)}; source: ${state.crclSource === "calculator" ? "Cockcroft–Gault calculator" : state.crclSource === "manual" ? "manually entered" : "unknown"}`
      : "Not entered";
    const generatedAt = new Date().toLocaleString();
    latestSummary = ClinicalSummary.buildClinicalSummary({
      appVersion: APP_VERSION,
      generatedAt,
      patient: {
        biologicalSex: state.sex || "Not selected",
        ethnicity: state.ethnicity || "Not selected",
        currentAge: selectedText("sharedCurrentAge"),
        ageBand: selectedText("ageSelect"),
        totalCholesterolBand: selectedText("tcSelect"),
        hdlBand: selectedText("hdlSelect"),
        smokingStatus: state.smoker || "Not selected",
        bpTreatment: state.bpTx || "Not selected",
        systolicBpBand: selectedText("sbpSelect"),
        measuredLdl: rawLdl !== null && !Number.isFinite(rawLdl) ? "Invalid — correct input" : (ldl !== null ? `${formatClinicalNumber(ldl)} mmol/L` : "Not entered"),
        lipidLoweringStatus: ldlTreatmentStatus || "Not selected",
        currentStatin: selectedText("currentStatin"),
        currentStatinDose: selectedText("currentStatinDose"),
        currentEzetimibe: yesNo("currentEzetimibe"),
        highIntensityNotTolerated: yesNo("currentHighIntensityNotTolerated"),
        adequateTreatmentTrial: currentTherapyDuration || "Not selected",
        ldlResponse: htmlToPlainText(document.getElementById("ldlDecisionOutput").innerHTML) || "Not assessed",
        untreatedLdlForDlcn: dlcn.validUntreated && dlcn.untreated !== null ? `${formatClinicalNumber(dlcn.untreated)} mmol/L` : (document.getElementById("fhUntreatedLdl").value.trim() ? "Invalid — correct input" : "Not entered"),
        historicalLdl: document.getElementById("fhUntreatedLdl").value.trim() || "Not entered",
        historicalLdlIsUntreatedBaseline: "Yes — this field accepts documented untreated / pre-treatment results only",
        historicalGacVerified: yesNo("fhHistoricalGacVerified"),
        fhTargetAge: selectedText("sharedCurrentAge"),
        fhFamilyHistory: selectedText("fhFamily"),
        fhClinicalHistory: selectedText("fhClinical"),
        fhPhysicalExamination: selectedText("fhPhysical"),
        pathogenicVariant: selectedText("fhGenetic"),
        fhTargetRiskFactors: fhTargetRiskFactorsRecord,
        interactionStatins: interactionStatinsRecord,
        concomitantMedicines: concomitantMedicinesRecord,
        ascvd: yesNo("exclAscvd"),
        ascvdSubtype: ascvdSubtypeRecord,
        fh: yesNo("exclFh"),
        fhAssessment: fhAssessmentRecord,
        diabetes: yesNo("exclDm"),
        ckd: yesNo("exclCkd"),
        dialysis: yesNo("ckdDialysis"),
        diabetesAdditionalRisk: selectedText("dmRiskAssessment"),
        riskEnhancers: state.enhancers.length ? state.enhancers.join("; ") : "None selected",
        secondaryCausesReviewed: Array.from(document.querySelectorAll(".secondary-cause:checked")).map(x => x.value).join("; ") || "None marked",
        crcl: crclRecord,
        cockcroftGaultInputs: `age ${selectedText("cgAge")}; sex ${selectedText("cgSex")}; entered body weight ${selectedText("cgWeight")} kg; SCr ${selectedText("cgScr")} ${document.getElementById("cgUnit").value === "umol" ? "µmol/L" : "mg/dL"}`
      },
      assessment: {
        cadRisk: scoreNotApplicable ? "Not applicable (condition-specific pathway)" : scoreReady ? `${riskStr} (${tierText}) | Score: ${totalPts} pts` : "Incomplete — no risk estimate generated",
        pathwayFlags: activeExcls.length ? activeExcls.join(", ") : "None",
        acePathway: pathway,
        guidance: `${headline} — ${targetLabel}`,
        clinicianFhFlag: state.excl.fh ? "Yes" : "No",
        dlcnDerivedFhFlag: possibleOrHigherFH ? `Yes (${dlcn.total}, ${dlcn.category})` : "No",
        dlcn: dlcn.assessed && dlcn.validUntreated ? `${dlcn.total} (${dlcn.category})${dlcn.complete ? "" : " — minimum known score; incomplete assessment"}` : "Not assessed / invalid input",
        selectedStatin: selectedOptionSummary("treatmentMedication"),
        selectedDose: selectedOptionSummary("treatmentDose"),
        renalSafety: renal.shortNote,
        interactionGuidance: interactionGuidanceRecord,
        fhGacAlert: htmlToPlainText(document.getElementById("ldlFhAlert").innerHTML) || "None",
        triglycerides: document.getElementById("tgInput").value.trim() || "Not entered",
        triglycerideSample: ({ fasting: "Fasting", "non-fasting": "Non-fasting", unknown: "Not recorded" })[document.getElementById("tgFastingStatus").value] || "Not recorded",
        triglycerideCrcl: state.crcl !== null && Number.isFinite(state.crcl) ? formatCrclDisplay(state.crcl, state.crclBand) : "Not entered",
        tgSecondaryFactors: Array.from(document.querySelectorAll(".tg-secondary-cause:checked")).map(x => x.value).join("; ") || "None documented",
        tgAssessment: htmlToPlainText(document.getElementById("tgDecisionOutput").innerHTML) || "Not assessed",
        clinicalNotes: bullets.map(htmlToPlainText).filter(Boolean)
      }
    });
  }

  function getFhEscalationGuidance(fhAssessmentPending) {
    if (fhAssessmentPending) {
      return "<strong>LDL-C above target despite treatment:</strong> For possible / probable FH with LDL-C remaining above target despite maximally tolerated statin plus ezetimibe, consider specialist referral for reassessment of FH and further lipid-lowering treatment options, including PCSK9 inhibitors or inclisiran where appropriate.";
    }
    return "<strong>Further escalation:</strong> For established FH without ASCVD, consider a PCSK9 monoclonal antibody or inclisiran if LDL-C remains ≥2.6 mmol/L despite maximally tolerated statin plus ezetimibe.";
  }

  function updateSelectedTreatmentSummary() {
    const card = document.getElementById("selectedTreatmentSummary");
    const text = document.getElementById("selectedTreatmentSummaryText");
    if (!card || !text) return;
    const medication = document.getElementById("treatmentMedication");
    const dose = document.getElementById("treatmentDose");
    const summary = SelectedTreatmentSummary.buildSelectedTreatmentSummary({
      medicationSelected: Boolean(medication?.value),
      doseSelected: Boolean(dose?.value),
      medicationName: medication?.selectedOptions?.[0]?.textContent?.trim() || "",
      doseName: dose?.selectedOptions?.[0]?.textContent?.trim() || ""
    });
    card.hidden = summary.hidden;
    text.textContent = summary.text;
  }

  function updateClinicalWorkflowPanelVisibility() {
    // Keep the Results / treatment-plan destination present from first load.
    // The pending-state message is replaced by calculated outputs when ready.
    const panel = document.getElementById("clinicalWorkflowPanel");
    if (!panel) return;
    panel.hidden = false;
    const banner = document.getElementById("clinicalWorkflowBanner");
    const planJump = document.getElementById("workflowPlanJump");
    if (banner) banner.hidden = false;
    if (planJump) planJump.hidden = false;
  }

  function render() {
    try {
      // Exact age changes synchronise the SG-FRS band in the shared-age input
      // handler. Do not repeat that sync here: it would overwrite a clinician's
      // deliberate manual age-band selection on every unrelated render.
      renderUnsafe();
      updateLdlWorkflowDisclosure();
      updateClinicalWorkflowPanelVisibility();
      const existing = document.getElementById("calculationErrorBanner");
      if (existing) existing.remove();
    } catch (error) {
      console.error("SG-FRS calculation/render failure:", error);
      let banner = document.getElementById("calculationErrorBanner");
      if (!banner) {
        banner = document.createElement("div");
        banner.id = "calculationErrorBanner";
        banner.setAttribute("role", "alert");
        banner.setAttribute("aria-live", "assertive");
        banner.style.cssText = "position:sticky;top:0;z-index:9999;margin:0 0 12px;padding:14px 16px;background:#7f1d1d;color:#fff;border:2px solid #fecaca;border-radius:10px;font-weight:800;box-shadow:0 4px 16px rgba(0,0,0,.25)";
        banner.textContent = "CALCULATION ERROR — DO NOT USE THE DISPLAYED CLINICAL OUTPUT. Correct the inputs or reload the app. Seek independent clinical verification.";
        document.body.prepend(banner);
      }
      ["clinicalWorkflowPanel", "rxCard", "treatmentOptionsCard", "ldlDecisionCard", "treatmentDoseCard", "medicationSafetyCard"].forEach((id) => {
        const node = document.getElementById(id);
        if (node) node.hidden = true;
      });
      const safeText = {
        summarySubLabel: "Calculation error — outputs unavailable",
        riskOutput: "Unavailable",
        pointsOutput: "Calculation error — do not use",
        tierBadge: "Calculation error",
        ldlStatusPill: "Unavailable",
        crclBandPill: "Unavailable",
        rxIntensityPill: "Unavailable",
        rxHeadline: "Clinical guidance unavailable",
        rxTarget: "No LDL-C target can be displayed because calculation failed",
        rxPathwayLabel: "ACE pathway: unavailable"
      };
      Object.entries(safeText).forEach(([id, value]) => {
        const node = document.getElementById(id);
        if (node) node.textContent = value;
      });
      ["agePtsPill", "tcPtsPill", "hdlPtsPill", "smokePtsPill", "sbpPtsPill", "fhScorePill", "fhScoreResult", "enhancerCountPill", "exclStatusPill", "cgCalcOutput"].forEach((id) => {
        const node = document.getElementById(id);
        if (node) node.textContent = "Unavailable";
      });
      ["exclusionAlert", "fhReviewAlert", "ldlFhAlert", "ldlError", "crclError", "cgValidationMsg"].forEach((id) => {
        const node = document.getElementById(id);
        if (node) { node.classList.remove("show"); node.textContent = ""; }
      });
        const tier = document.getElementById("tierBadge");
      if (tier) tier.className = "badge badge-borderline";
      ["clinicalRecommendationTop", "clinicalRecommendationBottom"].forEach(id => {
        const node = document.getElementById(id);
        if (node) { node.replaceChildren(); node.hidden = true; }
      });
      const renal = document.getElementById("rosuRenalBox");
      if (renal) {
        renal.className = "renal-box pending";
        renal.textContent = "Renal dosing output unavailable because calculation failed. Do not use.";
      }
      latestSummary = "CALCULATION ERROR — DO NOT USE. Clinical outputs are unavailable; recalculate after correcting inputs and independently verify.";
    }
  }

  function bindSeg(id, key) {
    const el = document.getElementById(id);
    el.addEventListener("click", (e) => {
      const btn = e.target.closest(".seg-btn");
      if (!btn) return;
      el.querySelectorAll(".seg-btn").forEach((b) => { b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      state[key] = btn.dataset.val;
      if (key === "sex") {
        syncCgDemographics();
        calculateCockcroftGault();
        invalidateAppliedCrclForCalculatorChange();
      }
      render();
    });
  }

  document.querySelectorAll("#ldlTreatmentStatusGroup .seg-btn").forEach(button => button.addEventListener("click", () => {
    invalidateNegativeFhAssessment();
    ldlTreatmentStatus = button.dataset.val;
    currentTherapyDuration = null;
    const currentLdlValue = Number(document.getElementById("ldlInput").value);
    if (ldlTreatmentStatus === "treated" && Number.isFinite(currentLdlValue) && currentLdlValue > 4.9) refreshFhDisclosureForClinicalInput();
    render();
    updateLdlWorkflowDisclosure();
  }));
  document.getElementById("historicalLdlToggleBtn").addEventListener("click", () => {
    const panel = document.getElementById("previousUntreatedLdlPanel");
    if (!panel) return;
    panel.dataset.userExpanded = "true";
    updateLdlWorkflowDisclosure();
    document.getElementById("fhUntreatedLdl").focus();
  });
  document.getElementById("openFhAssessmentBtn").addEventListener("click", () => {
    fhManualOverride = true;
    syncFhExpandedState();
    updateProgressiveDisclosure();
    updateLdlWorkflowDisclosure();
    render();
    document.getElementById("fhToggleBtn").focus();
  });
  document.querySelectorAll("#currentTherapyDurationGroup .seg-btn").forEach(button => button.addEventListener("click", () => {
    currentTherapyDuration = button.dataset.val;
    updateLdlWorkflowDisclosure();
    render();
  }));
  document.getElementById("currentStatin").addEventListener("change", () => {
    currentTherapyDuration = null;
    updateCurrentStatinDoseOptions();
    render();
  });
  document.getElementById("currentStatinDose").addEventListener("change", () => {
    currentTherapyDuration = null;
    
    render();
  });
  document.getElementById("currentEzetimibe").addEventListener("change", () => { currentTherapyDuration = null; render(); });
  document.getElementById("currentHighIntensityNotTolerated").addEventListener("change", () => { currentTherapyDuration = null; render(); });
  document.getElementById("treatmentMedication").addEventListener("change", () => {
    document.getElementById("treatmentDose").value = "";
    updateTreatmentControls();
    updatePrimaryMedicationActionHighlight(document.getElementById("rxActionHighlight")?.dataset.pathway || "");
  });
  document.getElementById("treatmentDose").addEventListener("change", () => {
    updateTreatmentControls();
    updateSelectedTreatmentSummary();
    updatePrimaryMedicationActionHighlight(document.getElementById("rxActionHighlight")?.dataset.pathway || "");
  });
  document.querySelectorAll("#interactionMedicines input").forEach((input) => input.addEventListener("change", () => {
    document.getElementById("treatmentDose").value = "";
    render();
  }));
  bindSeg("sexGroup", "sex");
    bindSeg("ethnicityGroup", "ethnicity");
  bindSeg("smokeGroup", "smoker");
  bindSeg("bpTxGroup", "bpTx");

  // Preserve the clinician's visual position when a pathway selection hides
  // large sections elsewhere in the workflow.
  function renderPreservingViewport(anchor) {
    const beforeTop = anchor?.isConnected ? anchor.getBoundingClientRect().top : null;
    render();
    if (beforeTop === null || !anchor?.isConnected) return;
    const delta = anchor.getBoundingClientRect().top - beforeTop;
    if (Math.abs(delta) > 1) window.scrollBy({ top: delta, left: 0, behavior: "instant" });
  }

  ["exclAscvd", "exclFh", "exclDm", "exclCkd"].forEach((id) => {
    document.getElementById(id).addEventListener("change", (e) => {
      const map = { exclAscvd: "ascvd", exclFh: "fh", exclDm: "dm", exclCkd: "ckd" };
      if (id === "exclCkd" && document.getElementById("ckdDialysis").checked && !e.target.checked) {
        e.target.checked = true;
        state.excl.ckd = true;
        showToast("CKD remains selected while dialysis-dependent status is selected");
        render();
        return;
      }
      if (id === "exclAscvd" && !e.target.checked) {
        // Clearing the parent ASCVD pathway also clears its ACS subtype.
        document.getElementById("ascvdAcs").checked = false;
        document.getElementById("ascvdOther").checked = false;
      }
      state.excl[map[id]] = e.target.checked;
      if (id === "exclDm" && !e.target.checked) {
        // A direct DM deselection invalidates the dependent assessment state.
        const transition = DmRiskFactorState.resolveDmRiskFactorTransition({
          riskFactorStatus: "clear",
          dmSelected: e.target.checked,
          dmRiskAutoSetDm
        });
        e.target.checked = transition.dmSelected;
        state.excl.dm = transition.dmSelected;
        document.getElementById("dmRiskAssessment").value = "not-assessed";
        dmRiskAutoSetDm = transition.dmRiskAutoSetDm;
        dmRiskPreviousFhDmValue = "";
      }
      // Keep the FH-specific risk status visibly aligned with the high-risk
      // condition flags. A selected condition is definitive "Yes" and must
      // not require duplicate entry in the FH assessment.
      if (id === "exclDm") {
        document.getElementById("fhRiskDm").value = e.target.checked ? "yes" : "";
      }
      if (id === "exclCkd") {
        document.getElementById("fhRiskCkd").value = e.target.checked ? "yes" : "";
      }
      if (id === "exclFh") {
        // The High Risk checkbox records an already-established diagnosis.
        // Keep DLCN collapsed unless the clinician explicitly opens it.
        document.getElementById("fhAssessmentStatus").value = e.target.checked ? "diagnosed" : "pending";
        fhManualOverride = e.target.checked ? false : null;
      }
      const anchor = e.target.closest(".chk-item") || e.target;
      renderPreservingViewport(anchor);
    });
  });

  ["ascvdAcs", "ascvdOther"].forEach((id) => {
    document.getElementById(id).addEventListener("change", (e) => {
      if (e.target.checked) {
        document.getElementById("exclAscvd").checked = true;
        state.excl.ascvd = true;
      }
      render();
    });
  });

  document.querySelectorAll(".enh-chk").forEach((chk) => {
    chk.addEventListener("change", () => {
      state.enhancers = Array.from(document.querySelectorAll(".enh-chk:checked")).map((c) => c.value);
      render();
    });
  });

  document.getElementById("fhAssessmentStatus").addEventListener("change", (event) => {
    const status = event.target.value;
    // Selecting a clinical outcome inside the open assessment is an explicit
    // interaction; keep that assessment visible for the clinician's review.
    fhManualOverride = status === "diagnosed" ? true : null;
    state.excl.fh = status === "diagnosed";
    const fhExclusionControl = document.getElementById("exclFh");
    if (fhExclusionControl) fhExclusionControl.checked = state.excl.fh;
    // If FH assessment is resolved as not diagnosed, restore the exact-age SG-FRS band.
    syncSgFrsAgeBandFromCurrentAge();
    renderPreservingViewport(event.target.closest(".card") || event.target);
  });

  document.getElementById("fhToggleBtn").addEventListener("click", () => {
    fhManualOverride = !fhExpanded;
    syncFhExpandedState();
    updateProgressiveDisclosure();
    render();
  });

  document.getElementById("sharedCurrentAge").addEventListener("input", () => {
    updateSharedAgeValidation();
    syncCgDemographics();
    calculateCockcroftGault(true);
    syncSgFrsAgeBandFromCurrentAge();
    render();
  });
  document.getElementById("sharedCurrentAge").addEventListener("change", () => {
    syncCgDemographics();
    syncSgFrsAgeBandFromCurrentAge();
    invalidateAppliedCrclForCalculatorChange();
  });
  document.getElementById("sharedCurrentAge").addEventListener("blur", () => {
    updateSharedAgeValidation(true);
    calculateCockcroftGault();
  });
  ["fhRiskSmoking", "fhRiskHypertension", "fhRiskAtherosclerosis"].forEach((id) => document.getElementById(id).addEventListener("change", render));
  ["fhRiskDm", "fhRiskCkd"].forEach((id) => {
    document.getElementById(id).addEventListener("change", (e) => {
      const conditionId = id === "fhRiskDm" ? "exclDm" : "exclCkd";
      const stateKey = id === "fhRiskDm" ? "dm" : "ckd";
      const condition = document.getElementById(conditionId);
      // A positive FH risk selection is also a high-risk condition flag;
      // confirmed No / Unknown clears that flag unless dialysis requires CKD.
      if (e.target.value === "yes") {
        condition.checked = true;
        state.excl[stateKey] = true;
      } else if (!(id === "fhRiskCkd" && document.getElementById("ckdDialysis").checked)) {
        condition.checked = false;
        state.excl[stateKey] = false;
        if (id === "fhRiskDm") {
          // Clearing FH's DM risk-factor flag also invalidates the dependent DM assessment.
          const transition = DmRiskFactorState.resolveDmRiskFactorTransition({
            riskFactorStatus: "clear",
            dmSelected: condition.checked,
            dmRiskAutoSetDm
          });
          condition.checked = transition.dmSelected;
          state.excl.dm = transition.dmSelected;
          document.getElementById("dmRiskAssessment").value = "not-assessed";
          dmRiskAutoSetDm = transition.dmRiskAutoSetDm;
          dmRiskPreviousFhDmValue = "";
        }
      }
      render();
    });
  });
  document.getElementById("fhHistoricalGacVerified").addEventListener("change", render);
  ["fhUntreatedLdl", "fhFamily", "fhClinical", "fhPhysical", "fhGenetic"].forEach((id) => {
    document.getElementById(id).addEventListener("input", () => {
      invalidateNegativeFhAssessment();
      updateDLCNDisplay();
      if (id === "fhUntreatedLdl" && Number(document.getElementById(id).value) > 4.9) refreshFhDisclosureForClinicalInput();
      render();
    });
    document.getElementById(id).addEventListener("change", () => {
      invalidateNegativeFhAssessment();
      updateDLCNDisplay();
      if (id === "fhUntreatedLdl" && Number(document.getElementById(id).value) > 4.9) refreshFhDisclosureForClinicalInput();
      render();
    });
    if (id === "fhUntreatedLdl") {
      const commitHistoricalLdlValidation = () => updateDLCNDisplay();
      document.getElementById(id).addEventListener("blur", commitHistoricalLdlValidation);
      document.getElementById(id).addEventListener("change", commitHistoricalLdlValidation);
    }
  });
  // A CrCl measured before a dialysis-state transition must not silently
  // become the active non-dialysis dose gate if the patient later leaves dialysis.
  function invalidateCrclForDialysisTransition() {
    const transition = CrclStateTransitions.resolveCrclInvalidation({
      reason: "dialysis-transition",
      crclState: state
    });
    if (transition.invalidated) Object.assign(state, transition.nextState);
    const manualInput = document.getElementById("crclInput");
    if (manualInput) { manualInput.value = ""; syncAriaInvalid(manualInput, false); syncErrorDescription(manualInput, "crclError", false); }
    document.getElementById("crclError")?.classList.remove("show");
    const staleNotice = document.getElementById("crclStaleNotice");
    if (staleNotice) staleNotice.hidden = false;
  }

  // Track whether dialysis selection itself added the CKD exclusion, so a
  // temporary dialysis toggle does not leave a false-positive CKD selection.
  let dialysisAutoSetCkd = false;
  let dmRiskAutoSetDm = false;
  let dmRiskPreviousFhDmValue = "";
  ["dmRiskAssessment", "ckdDialysis"].forEach((id) => {
    document.getElementById(id).addEventListener("change", () => {
      if (id === "dmRiskAssessment") {
        const dmControl = document.getElementById("exclDm");
        const fhDmControl = document.getElementById("fhRiskDm");
        const riskFactorStatus = document.getElementById("dmRiskAssessment").value || "not-assessed";
        const transition = DmRiskFactorState.resolveDmRiskFactorTransition({
          riskFactorStatus,
          dmSelected: dmControl.checked,
          dmRiskAutoSetDm
        });
        if (riskFactorStatus === "present" && transition.dmRiskAutoSetDm) {
          dmRiskPreviousFhDmValue = fhDmControl.value;
        }
        dmRiskAutoSetDm = transition.dmRiskAutoSetDm;
        dmControl.checked = transition.dmSelected;
        state.excl.dm = transition.dmSelected;
        if (riskFactorStatus === "present") {
          fhDmControl.value = "yes";
        } else if (!dmRiskAutoSetDm && !transition.dmSelected) {
          fhDmControl.value = dmRiskPreviousFhDmValue;
          dmRiskPreviousFhDmValue = "";
        }
      }
      if (id === "ckdDialysis") {
        invalidateCrclForDialysisTransition();
        const ckdControl = document.getElementById("exclCkd");
        const transition = DialysisCkdState.resolveDialysisCkdTransition({
          dialysisSelected: document.getElementById("ckdDialysis").checked,
          ckdSelected: ckdControl.checked,
          dialysisAutoSetCkd
        });
        dialysisAutoSetCkd = transition.dialysisAutoSetCkd;
        ckdControl.checked = transition.ckdSelected;
        state.excl.ckd = transition.ckdSelected;
        if (transition.fhRiskCkdValue !== null) {
          document.getElementById("fhRiskCkd").value = transition.fhRiskCkdValue;
        }
      }
      render();
    });
  });
  document.querySelectorAll(".secondary-cause").forEach((el) => {
    el.addEventListener("change", render);
  });

  document.getElementById("ageSelect").addEventListener("change", (e) => {
    const exactAge = (document.getElementById("sharedCurrentAge")?.value || "").trim();
    if (exactAge !== "") {
      syncSgFrsAgeBandFromCurrentAge();
      render();
      return;
    }
    state.ageIdx = Number(e.target.value);
    render();
  });
  document.getElementById("tcSelect").addEventListener("change", (e) => { state.tcIdx = Number(e.target.value); render(); });
  document.getElementById("hdlSelect").addEventListener("change", (e) => { state.hdlIdx = Number(e.target.value); render(); });
  document.getElementById("sbpSelect").addEventListener("change", (e) => { state.sbpIdx = Number(e.target.value); render(); });

  document.getElementById("ldlInput").addEventListener("input", (e) => {
    invalidateNegativeFhAssessment();
    const raw = e.target.value.trim();
    const err = document.getElementById("ldlError");
    if (raw === "") {
      state.ldlMmol = null;
      err.classList.remove("show");
      syncAriaInvalid(e.target, false);
      syncErrorDescription(e.target, "ldlError", false);
      render();
      return;
    }
    const v = Number(raw);
    if (!Number.isFinite(v) || v < 0.2 || v > 20) {
      state.ldlMmol = NaN;
      err.classList.add("show");
      syncAriaInvalid(e.target, true);
      syncErrorDescription(e.target, "ldlError", true);
    } else {
      state.ldlMmol = v;
      err.classList.remove("show");
      syncAriaInvalid(e.target, false);
      syncErrorDescription(e.target, "ldlError", false);
      if (v > 4.9) {
        refreshFhDisclosureForClinicalInput();
      }
    }
    render();
    updateLdlWorkflowDisclosure();
  });
  const commitLdlInputValidation = (e) => {
    const raw = e.target.value.trim();
    const value = Number(raw);
    const invalid = raw !== "" && (!Number.isFinite(value) || value < 0.2 || value > 20);
    const error = document.getElementById("ldlError");
    error.classList.toggle("show", invalid);
    syncAriaInvalid(e.target, invalid);
    syncErrorDescription(e.target, "ldlError", invalid);
  };
  document.getElementById("ldlInput").addEventListener("blur", commitLdlInputValidation);

  document.getElementById("crclInput").addEventListener("input", (e) => {
    const raw = e.target.value.trim();
    const err = document.getElementById("crclError");
    const staleNotice = document.getElementById("crclStaleNotice");
    if (staleNotice) staleNotice.hidden = true;
    if (raw === "") {
      state.crcl = null;
      state.crclBand = null;
      state.crclSource = null;
      state.crclExact = null;
      err.classList.remove("show");
      syncAriaInvalid(e.target, false);
      syncErrorDescription(e.target, "crclError", false);
      render();
      return;
    }
    const v = Number(raw);
    const exactBand = crclBandFromDecimal(raw);
    if (!Number.isFinite(v) || v <= 0 || v > 250 || !exactBand) {
      state.crcl = NaN;
      state.crclBand = null;
      state.crclSource = null;
      state.crclExact = null;
      err.classList.remove("show");
      syncAriaInvalid(e.target, false);
      syncErrorDescription(e.target, "crclError", false);
    } else {
      state.crcl = v;
      state.crclBand = exactBand;
      state.crclSource = "manual";
      state.crclExact = decimalToFraction(raw);
      err.classList.remove("show");
      syncAriaInvalid(e.target, false);
      syncErrorDescription(e.target, "crclError", false);
    }
    render();
  });
  const commitCrclInputValidation = (e) => {
    const raw = e.target.value.trim();
    const value = Number(raw);
    const invalid = raw !== "" && (!Number.isFinite(value) || value <= 0 || value > 250 || !crclBandFromDecimal(raw));
    const error = document.getElementById("crclError");
    error.classList.toggle("show", invalid);
    syncAriaInvalid(e.target, invalid);
    syncErrorDescription(e.target, "crclError", invalid);
  };
  document.getElementById("crclInput").addEventListener("blur", commitCrclInputValidation);

  document.getElementById("tgInput").addEventListener("input", render);
  document.getElementById("tgInput").addEventListener("change", render);
  document.getElementById("tgFastingStatus").addEventListener("change", render);
  ["tgSecondaryReviewed", "tgStartFibrate", "tgPriorPancreatitis", "tgOnStatin"].forEach((id) => {
    document.getElementById(id).addEventListener("change", render);
  });
  document.getElementById("toggleCrclCalcBtn").addEventListener("click", () => {
    const panel = document.getElementById("crclPanel");
    const expanded = CrclStateTransitions.resolveCrclPanelExpanded({
      currentlyExpanded: panel.classList.contains("open"),
      contextActive: true,
      manualToggle: !panel.classList.contains("open")
    });
    panel.classList.toggle("open", expanded);
    document.getElementById("toggleCrclCalcBtn").setAttribute("aria-expanded", String(expanded));

  calculateCockcroftGault();
  });

  // Keep connection status inside the brand block; desktop grid positions
  // the brand, action row and summary card as three separate header groups.

  let previousCgUnit = document.getElementById("cgUnit").value;

  function handleCgUnitChange() {
    const unitSelect = document.getElementById("cgUnit");
    const newUnit = unitSelect.value;
    const scrInput = document.getElementById("cgScr");
    const raw = scrInput.value.trim();
    if (raw !== "" && previousCgUnit !== newUnit) {
      const numeric = Number(raw);
      if (Number.isFinite(numeric) && numeric > 0) {
        if (previousCgUnit === "umol" && newUnit === "mgdl") {
          scrInput.value = String(Number((numeric / 88.4).toFixed(2)));
        } else if (previousCgUnit === "mgdl" && newUnit === "umol") {
          scrInput.value = String(Math.round(numeric * 88.4));
        }
      } else {
        scrInput.value = "";
      }
    }
    previousCgUnit = newUnit;
    syncCgScrUnitAttributes();
    invalidateAppliedCrclForCalculatorChange();
  }

  function invalidateAppliedCrclForCalculatorChange() {
    // Any change to age, sex, weight or SCr invalidates both calculated and
    // manually verified CrCl because the value may no longer describe this patient.
    const manualInput = document.getElementById("crclInput");
    const hasUnappliedInvalidManualInput = Boolean(
      manualInput.value.trim() && state.crclSource === null && !Number.isFinite(state.crcl)
    );
    const transition = CrclStateTransitions.resolveCrclInvalidation({
      reason: "calculator-input-change",
      crclState: state,
      hasUnappliedInvalidManualInput
    });
    if (transition.invalidated) {
      Object.assign(state, transition.nextState);
      manualInput.value = "";
      document.getElementById("crclError").classList.remove("show");
      const staleNotice = document.getElementById("crclStaleNotice");
      if (staleNotice) staleNotice.hidden = false;
    }
    calculateCockcroftGault();
    render();
  }

  document.getElementById("cgUnit").addEventListener("change", handleCgUnitChange);
  document.getElementById("cgHeight").addEventListener("input", updateCgBmiWarning);
  document.getElementById("cgWeight").addEventListener("input", () => {
    updateCgBmiWarning();
    calculateCockcroftGault();
  });
  document.getElementById("cgScr").addEventListener("input", calculateCockcroftGault);
  // Invalidate only after the field edit is committed (blur/change), not on each keystroke.
  ["cgWeight", "cgScr"].forEach((id) => {
    document.getElementById(id).addEventListener("change", invalidateAppliedCrclForCalculatorChange);
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    state = { ...defaultState, excl: { ...defaultState.excl }, enhancers: [] };
    fhExpanded = false;
    fhManualOverride = null;
    ldlTreatmentStatus = null;
    currentTherapyDuration = null;
    lastCalculatedCrclBand = null;
    dialysisAutoSetCkd = false;
    dmRiskAutoSetDm = false;
    dmRiskPreviousFhDmValue = "";
    ["exclAscvd", "exclDm", "exclCkd", "ascvdAcs", "ascvdOther", "ckdDialysis"].forEach((id) => { document.getElementById(id).checked = false; });
    document.getElementById("dmRiskAssessment").value = "not-assessed";
    document.getElementById("exclFh").checked = false;
    document.getElementById("fhAssessmentStatus").value = "pending";
    document.querySelectorAll(".enh-chk").forEach((c) => { c.checked = false; });
    ["ageSelect", "tcSelect", "hdlSelect", "sbpSelect"].forEach((id) => { document.getElementById(id).value = ""; });
    ["fhRiskSmoking", "fhRiskHypertension", "fhRiskAtherosclerosis"].forEach((id) => { document.getElementById(id).value = ""; });
    ["fhHistoricalGacVerified"].forEach((id) => { document.getElementById(id).checked = false; });
    ["fhRiskDm", "fhRiskCkd"].forEach((id) => { document.getElementById(id).value = ""; });
    ["sexGroup", "ethnicityGroup", "smokeGroup", "bpTxGroup"].forEach((id) => document.querySelectorAll(`#${id} .seg-btn`).forEach((b) => { b.classList.remove("active"); b.setAttribute("aria-pressed", "false"); }));
    document.getElementById("ldlInput").value = "";
    document.getElementById("tgInput").value = "";
    document.getElementById("tgFastingStatus").value = "unknown";
    document.querySelectorAll(".tg-secondary-cause").forEach((c) => { c.checked = false; });
    ["tgSecondaryReviewed", "tgStartFibrate", "tgPriorPancreatitis", "tgOnStatin"].forEach((id) => { document.getElementById(id).checked = false; });
    document.getElementById("currentStatin").value = "";
    document.getElementById("currentStatinDose").innerHTML = '<option value="">Select dose…</option>';
    document.getElementById("currentStatinDose").value = "";
    document.getElementById("currentStatinDoseWrap").hidden = true;
    
    document.getElementById("currentEzetimibe").checked = false;
    document.getElementById("currentHighIntensityNotTolerated").checked = false;
    document.getElementById("crclInput").value = "";
    const crclPanel = document.getElementById("crclPanel");
    if (crclPanel) crclPanel.classList.remove("open");
    document.getElementById("toggleCrclCalcBtn")?.setAttribute("aria-expanded", "false");
    const crclStaleNotice = document.getElementById("crclStaleNotice");
    if (crclStaleNotice) crclStaleNotice.hidden = true;
    document.getElementById("sharedCurrentAge").value = "";
    syncSgFrsAgeBandFromCurrentAge();
    document.getElementById("sharedAgeError").classList.remove("show");
    syncErrorDescription(document.getElementById("sharedCurrentAge"), "sharedAgeError", false);
    document.getElementById("fhUntreatedLdl").value = "";
    const previousLdlPanel = document.getElementById("previousUntreatedLdlPanel");
    if (previousLdlPanel) delete previousLdlPanel.dataset.userExpanded;
    ["ldlInput", "fhUntreatedLdl", "crclInput", "cgAge", "cgSex", "cgWeight", "cgScr", "sharedCurrentAge", "sexGroup"].forEach((id) => syncAriaInvalid(document.getElementById(id), false));
    [["ldlInput", "ldlError"], ["fhUntreatedLdl", "fhUntreatedLdlError"], ["crclInput", "crclError"]].forEach(([fieldId, errorId]) => syncErrorDescription(document.getElementById(fieldId), errorId, false));
    ["fhFamily", "fhClinical", "fhPhysical"].forEach((id) => { document.getElementById(id).value = ""; });
    document.getElementById("cgAge").value = "";
    document.getElementById("cgSex").value = "";
    document.getElementById("cgHeight").value = "";
    document.getElementById("cgWeight").value = "";
    document.getElementById("cgScr").value = "";
    document.getElementById("treatmentMedication").value = "";
    document.getElementById("treatmentDose").value = "";
    document.getElementById("interactionStatin").value = "";
    document.querySelectorAll("#interactionMedicines input").forEach((input) => { input.checked = false; });
    document.getElementById("interactionResults").textContent = DEFAULT_INTERACTION_GUIDANCE;
    document.getElementById("cgUnit").value = "umol";
    previousCgUnit = "umol";
    syncCgScrUnitAttributes();
    document.getElementById("fhGenetic").value = "";
    document.querySelectorAll(".secondary-cause").forEach((c) => { c.checked = false; });
    document.getElementById("ldlError").classList.remove("show");
    document.getElementById("crclError").classList.remove("show");
    const cgErr = document.getElementById("cgValidationMsg");
    if (cgErr) { cgErr.textContent = ""; cgErr.classList.remove("show"); }
    const resetSeg = (id, val) => {
      document.getElementById(id).querySelectorAll(".seg-btn").forEach((b) => {
        const selected = val !== null && val !== undefined && b.dataset.val === val;
        b.classList.toggle("active", selected);
        b.setAttribute("aria-pressed", selected ? "true" : "false");
      });
    };
    resetSeg("sexGroup", state.sex);
    resetSeg("ethnicityGroup", state.ethnicity);
    resetSeg("smokeGroup", state.smoker);
    resetSeg("bpTxGroup", state.bpTx);
    syncCgDemographics();
    updateCgBmiWarning();
    calculateCockcroftGault();
    currentStatinIntensity = "none";
    render();
    showToast("Reset complete");
  });

  document.getElementById("copyBtn").addEventListener("click", async () => {
    try {
      // Commit any focused numeric edit before generating the copied summary.
      // The field's normal change handler then invalidates stale CrCl if needed.
      const activeInput = document.activeElement;
      if (activeInput && ["sharedCurrentAge", "cgWeight", "cgScr"].includes(activeInput.id)) {
        activeInput.blur();
      }
      render();
      await navigator.clipboard.writeText(latestSummary);
      showToast("Summary copied");
    } catch {
      const fallback = document.getElementById("summaryFallbackModal");
      const fallbackText = document.getElementById("summaryFallbackText");
      if (fallback && fallbackText) {
        fallbackText.value = latestSummary;
        if (typeof fallback.showModal === "function") {
          fallback.showModal();
          fallbackText.focus();
          fallbackText.select();
        } else {
          fallback.setAttribute("open", "");
          fallbackText.focus();
          fallbackText.select();
        }
      } else {
        showToast("Clipboard unavailable");
      }
    }
  });

  (function initialiseShareModal() {
    const dialog = document.getElementById("shareModal");
    const openButton = document.getElementById("shareAppBtn");
    const closeButton = document.getElementById("shareModalClose");
    const doneButton = document.getElementById("shareDoneBtn");
    const copyButton = document.getElementById("shareCopyLinkBtn");
    const nativeButton = document.getElementById("shareNativeBtn");
    const clipboardFallback = document.getElementById("shareClipboardFallback");
    const fallbackDialog = document.getElementById("summaryFallbackModal");
    const fallbackClose = document.getElementById("summaryFallbackClose");
    const fallbackDone = document.getElementById("summaryFallbackDone");
    const appUrl = "https://stoneaaronstone.github.io/sg-frs-2023/";

    function closeDialog() {
      if (dialog && dialog.open) dialog.close();
    }

    openButton?.addEventListener("click", () => {
      if (!dialog) return;
      if (typeof dialog.showModal === "function") dialog.showModal();
      else window.open(appUrl, "_blank", "noopener");
    });
    closeButton?.addEventListener("click", closeDialog);
    doneButton?.addEventListener("click", closeDialog);
    const closeSummaryFallback = () => { if (fallbackDialog?.open) fallbackDialog.close(); };
    fallbackClose?.addEventListener("click", closeSummaryFallback);
    fallbackDone?.addEventListener("click", closeSummaryFallback);
    dialog?.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog();
    });
    copyButton?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(appUrl);
        showToast("App link copied");
      } catch (_) {
        if (clipboardFallback) clipboardFallback.hidden = false;
        showToast("Clipboard blocked — press and hold the app link to copy it");
      }
    });
    nativeButton?.addEventListener("click", async () => {
      if (navigator.share) {
        try {
          await navigator.share({ title: "SG-FRS-2023 Clinical Calculator", text: "Singapore cardiovascular risk and ACE lipid guidance tool", url: appUrl });
        } catch (error) {
          if (error?.name !== "AbortError") showToast("Sharing unavailable");
        }
      } else {
        try {
          await navigator.clipboard.writeText(appUrl);
          showToast("App link copied");
        } catch (_) {
          if (clipboardFallback) clipboardFallback.hidden = false;
          showToast("Clipboard blocked — press and hold the app link to copy it");
        }
      }
    });
})();

  document.getElementById("printBtn").addEventListener("click", () => window.print());

function renderWorkflowCompletionChecklist(model) {
    const summary = document.getElementById("workflowChecklistSummary");
    const container = document.getElementById("workflowChecklistGroups");
    if (!summary || !container) return;

    summary.textContent = model.complete
      ? `All ${model.required} required inputs complete`
      : `${model.completed} of ${model.required} required inputs complete · ${model.pending} remaining`;

    const fragment = document.createDocumentFragment();
    model.groups.forEach((group) => {
      const section = document.createElement("section");
      section.className = "workflow-checklist-group";

      const heading = document.createElement("h3");
      heading.textContent = group.title;
      section.appendChild(heading);

      if (group.note) {
        const note = document.createElement("p");
        note.className = "workflow-checklist-note";
        note.textContent = group.note;
        section.appendChild(note);
      }

      if (group.items.length) {
        const list = document.createElement("ul");
        group.items.forEach((entry) => {
          const row = document.createElement("li");
          row.className = entry.complete ? "is-complete" : "is-pending";

          const link = document.createElement("a");
          link.href = entry.href;
          link.textContent = entry.label;
          row.appendChild(link);

          const status = document.createElement("span");
          status.className = "workflow-checklist-status";
          status.textContent = entry.complete ? "Complete" : "To do";
          row.appendChild(status);
          list.appendChild(row);
        });
        section.appendChild(list);
      }
      fragment.appendChild(section);
    });
    container.replaceChildren(fragment);
  }

