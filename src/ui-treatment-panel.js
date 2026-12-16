  const DEFAULT_INTERACTION_GUIDANCE = "Select a current or proposed statin and any concomitant medicines to view the corresponding ACE interaction notes.";
  const EZETIMIBE_SAFETY_NOTE = " <strong>Ezetimibe safety:</strong> When adding ezetimibe to a statin, perform liver-function testing. The manufacturer does not advise ezetimibe in moderate or severe hepatic impairment (Child-Pugh B/C).";

  function decimalToFraction(...args) { return CockcroftGaultCalculator.decimalToFraction(...args); }
  function compareFractionToInteger(...args) { return CockcroftGaultCalculator.compareFractionToInteger(...args); }
  function crclBandFromFraction(...args) { return CockcroftGaultCalculator.crclBandFromFraction(...args); }
  function crclBandFromDecimal(...args) { return CockcroftGaultCalculator.crclBandFromDecimal(...args); }
  function fractionToNumber(...args) { return CockcroftGaultCalculator.fractionToNumber(...args); }

  function formatCrclDisplay(crcl, exactBand = null) {
    return RosuvastatinRenalGuidance.formatCrclDisplay(crcl, exactBand);
  }

  function evaluateRosuvastatinRenal(crcl, exactBand = null) {
    return RosuvastatinRenalGuidance.evaluateRosuvastatinRenal(crcl, exactBand);
  }

  function getStatinInteractionDoseRule(statin, medicines) {
    return StatinInteractionGuidance.getStatinInteractionDoseRule(statin, medicines);
  }

  function renderStatinInteractionCheck() {
    const selected = Array.from(new Set([
      ...Array.from(document.querySelectorAll("#interactionMedicines input:checked")).map((input) => input.value),
      ...(document.getElementById("tgStartFibrate")?.checked === true ? ["fenofibrate"] : [])
    ]));
    const output = document.getElementById("interactionResults");
    const currentStatin = document.getElementById("currentStatin").value;
    const proposedStatin = document.getElementById("treatmentMedication").value;
    const candidates = [];
    if (currentStatin && currentStatin !== "none") {
      candidates.push({ statin: currentStatin, label: currentStatin === proposedStatin ? "Current and proposed regimen" : "Current regimen" });
    }
    if (proposedStatin && proposedStatin !== currentStatin) {
      candidates.push({ statin: proposedStatin, label: "Proposed regimen" });
    }
    if (!candidates.length) {
      const linkedStatin = document.getElementById("interactionStatin").value;
      if (linkedStatin) candidates.push({ statin: linkedStatin, label: "Selected statin" });
    }

    // This quick-check is limited to selected ACE Supplement 1 entries; This is not confirmation that no interaction exists.
    // Display only interactions explicitly listed for the selected statin–medicine
    // pair in the ACE interaction table. No generic "no entry" or speculative
    // interaction warnings are shown for unmatched combinations.
    const matchedCandidates = candidates.map((candidate) => ({
      ...candidate,
      matched: StatinInteractionGuidance.getApplicableInteractions(candidate.statin, selected)
    })).filter((candidate) => candidate.matched.length > 0);

    output.replaceChildren();
    output.textContent = DEFAULT_INTERACTION_GUIDANCE;
    output.hidden = matchedCandidates.length === 0;
    if (!matchedCandidates.length) return;

    for (const candidate of matchedCandidates) {
      const statin = candidate.statin;
      const section = document.createElement("div");
      const heading = document.createElement("strong");
      heading.textContent = candidate.label + ": " + (STATIN_LABELS[statin] || statin);
      section.append(heading);

      const list = document.createElement("ul");
      candidate.matched.forEach((item) => {
        const li = document.createElement("li");
        const label = document.createElement("strong");
        label.className = item.level === "avoid" ? "med-alert-danger" : "med-alert";
        label.textContent = item.medicine.replace(/-/g, " ") + ": ";
        li.append(label, document.createTextNode(item.note));
        list.append(li);
      });
      section.append(list);

      const doseRule = getStatinInteractionDoseRule(statin, selected);
      if (doseRule.blocked) {
        const alert = document.createElement("p");
        alert.className = "med-alert-danger";
        alert.textContent = "DO NOT PROCEED: this statin has an avoid / stop interaction with a selected concomitant medicine. Choose an alternative or resolve the interaction and verify current product information.";
        section.append(alert);
      } else if (selected.includes("gemfibrozil") && statin !== "rosuvastatin") {
        const alert = document.createElement("p");
        alert.className = "med-alert-danger";
        alert.textContent = "HIGH-RISK INTERACTION — avoid combining gemfibrozil with this statin where possible; consider fenofibrate or an alternative lipid-lowering strategy. Dose options remain visible for clinical review only and this is not an endorsement to co-prescribe. If an exceptional combination is considered, verify current Singapore product information and arrange appropriate monitoring.";
        section.append(alert);
      }
      section.append(document.createElement("hr"));
      output.append(section);
    }
  }

  function recommendedStatinIntensity(treatmentPill, pathway) {
    return StatinIntensityRules.recommendedStatinIntensity(treatmentPill, pathway);
  }
  const STATIN_LABELS = { atorvastatin:"Atorvastatin", rosuvastatin:"Rosuvastatin", pitavastatin:"Pitavastatin", pravastatin:"Pravastatin", simvastatin:"Simvastatin", lovastatin:"Lovastatin" };
  const STATIN_DOSE_OPTIONS = {
    high: { atorvastatin:["40 mg once daily","80 mg once daily"], rosuvastatin:["20 mg once daily","40 mg once daily (high-intensity)"] },
    moderate: {
      atorvastatin:["10 mg once daily","20 mg once daily"], rosuvastatin:["5 mg once daily","10 mg once daily"],
      pitavastatin:["1 mg once daily","2 mg once daily","4 mg once daily"], pravastatin:["40 mg once daily"],
      simvastatin:["20 mg once daily","40 mg once daily"], lovastatin:["40 mg once daily with evening meal","80 mg once daily with evening meal"]
    }
  };
  function getPitavastatinCrclBand(crcl, exactCrcl = null) {
    return PitavastatinRenalRules.getPitavastatinCrclBand(crcl, exactCrcl);
  }

  function pitavastatinDoseOptionsForCrCl(crcl, exactCrcl = null, dialysisDependent = false) {
    return PitavastatinRenalRules.pitavastatinDoseOptionsForCrCl(crcl, exactCrcl, dialysisDependent);
  }

  function updateCrclContext() {
    const card = document.getElementById("crclCard");
    const drug = document.getElementById("treatmentMedication")?.value || "";
    const proposedDose = document.getElementById("treatmentDose")?.value || "";
    const current = document.getElementById("currentStatin")?.value || "";
    const currentDose = document.getElementById("currentStatinDose")?.value || "";
    const dialysisDependent = document.getElementById("ckdDialysis")?.checked === true;
    const contextState = CrclContextResolver.resolve({
      triglycerideValue: document.getElementById("tgInput")?.value?.trim() || "",
      tgStartFibrate: document.getElementById("tgStartFibrate")?.checked === true,
      tgSecondaryReviewed: document.getElementById("tgSecondaryReviewed")?.checked === true,
      proposedStatin: drug,
      proposedDose,
      currentStatin: current,
      currentDose,
      dialysisDependent,
      crcl: state.crcl,
      crclBand: state.crclBand
    });
    const { crclAlreadyValid, showCurrentCrclSummary, context, hostId, valid, contextKey } = contextState;
    const currentCrclSummary = document.getElementById("currentCrclSummary");
    if (currentCrclSummary) {
      currentCrclSummary.hidden = !showCurrentCrclSummary;
      if (showCurrentCrclSummary) {
        currentCrclSummary.textContent = crclAlreadyValid
          ? "Current regimen CrCl: " + Number(state.crcl).toFixed(1) + " mL/min (Cockcroft–Gault). The same patient value is used for the proposed statin dose assessment above."
          : "Current regimen CrCl: not confirmed. The calculator is shown before the proposed dose selector; without a valid CrCl, dose options remain available at clinician discretion with agent-specific renal caveats.";
      }
    }
    const host = hostId ? document.getElementById(hostId) : null;
    if (!context || !host) {
      const defaultHost = document.getElementById("crclHostTg");
      if (defaultHost && card.parentElement !== defaultHost) defaultHost.appendChild(card);
      card.hidden = true;
      card.dataset.context = "";
      card.dataset.hostId = "";
      card.dataset.contextKey = "";
      card.dataset.hasValid = String(valid);
      const panel = document.getElementById("crclPanel");
      const expanded = CrclStateTransitions.resolveCrclPanelExpanded({
        currentlyExpanded: panel?.classList.contains("open"),
        contextActive: false
      });
      panel?.classList.toggle("open", expanded);
      document.getElementById("toggleCrclCalcBtn")?.setAttribute("aria-expanded", String(expanded));
      return;
    }
    if (card.parentElement !== host) {
      const active = card.contains(document.activeElement) ? document.activeElement : null;
      const activeId = active?.id || "";
      const selectionStart = typeof active?.selectionStart === "number" ? active.selectionStart : null;
      const selectionEnd = typeof active?.selectionEnd === "number" ? active.selectionEnd : null;
      host.appendChild(card);
      if (active && activeId) {
        const restored = document.getElementById(activeId);
        restored?.focus({ preventScroll: true });
        if (selectionStart !== null && typeof restored?.setSelectionRange === "function") {
          try { restored.setSelectionRange(selectionStart, selectionEnd); } catch (_) { /* number inputs may not support selection ranges */ }
        }
      }
    }
    card.hidden = false;
    // A context, dose or CrCl recalculation must not dismiss a panel the
    // clinician has already opened. It closes only when its parent context ends.
    const panel = document.getElementById("crclPanel");
    const previousHostId = card.dataset.hostId || "";
    const hostChanged = Boolean(previousHostId && previousHostId !== hostId);
    const expanded = CrclStateTransitions.resolveCrclPanelExpanded({
      currentlyExpanded: panel?.classList.contains("open"),
      contextActive: true,
      contextChanged: hostChanged,
      crclValid: valid
    });
    panel?.classList.toggle("open", expanded);
    card.dataset.context = context;
    card.dataset.hostId = hostId;
    card.dataset.contextKey = contextKey;
    card.dataset.hasValid = String(valid);
    const calculatorButton = document.getElementById("toggleCrclCalcBtn");
    calculatorButton.textContent = valid
      ? "View / update Cockcroft–Gault CrCl" : "Calculate Cockcroft–Gault CrCl";
    calculatorButton.setAttribute("aria-expanded", String(expanded));
  }

  function getRecordedStatinIntensity(statin, doseText) {
    return StatinIntensityRules.getRecordedStatinIntensity(statin, doseText);
  }
  function filterStatinSwitchOptions(currentStatin, currentDose, proposedStatin, doses) {
    return StatinIntensityRules.filterStatinSwitchOptions(currentStatin, currentDose, proposedStatin, doses);
  }

  function updateTreatmentControls(treatmentPill, pathway) {
    // Only a full calculator render may refresh the recommendation and rebuild
    // the statin shortlist. User selection events update downstream controls only.
    const refreshRecommendation = treatmentPill !== undefined;
    const highIntensityNotTolerated = document.getElementById("currentHighIntensityNotTolerated")?.checked === true;
    if (refreshRecommendation) {
      const pathwayIntensity = recommendedStatinIntensity(treatmentPill, pathway);
      const currentStatin = document.getElementById("currentStatin")?.value || "";
      const currentDose = document.getElementById("currentStatinDose")?.value || "";
      const recordedIntensity = ldlTreatmentStatus === "treated"
        ? getRecordedStatinIntensity(currentStatin, currentDose)
        : "none";
      // Never offer a lower-intensity alternative than the patient's recorded
      // regimen. A documented high-intensity intolerance is the exception.
      currentStatinIntensity = StatinIntensityRules.resolveStatinIntensity(
        pathwayIntensity, recordedIntensity, highIntensityNotTolerated
      );
    }

    const medSelect = document.getElementById("treatmentMedication");
    const doseSelect = document.getElementById("treatmentDose");
    const medWrap = document.getElementById("treatmentMedicationWrap");
    const crclCard = document.getElementById("crclCard");
    const doseCard = document.getElementById("treatmentDoseCard");
    const medCard = document.getElementById("medicationSafetyCard");
    const selectedInteractionMedicines = Array.from(new Set([
      ...Array.from(document.querySelectorAll("#interactionMedicines input:checked")).map((input) => input.value),
      ...(document.getElementById("tgStartFibrate")?.checked === true ? ["fenofibrate"] : [])
    ]));
    const note = document.getElementById("treatmentChoiceNote");
    const medicationLabel = document.getElementById("treatmentMedicationLabel");
    const intensityPill = document.getElementById("treatmentIntensityPill");
    const renalBox = document.getElementById("rosuRenalBox");
    const priorDrug = medSelect.value;
    const priorDose = doseSelect.value;
    const allowed = currentStatinIntensity === "high" ? ["atorvastatin","rosuvastatin"] :
      currentStatinIntensity === "moderate" ? ["atorvastatin","rosuvastatin","pitavastatin","pravastatin","simvastatin","lovastatin"] : [];

    if (refreshRecommendation) {
      medWrap.hidden = allowed.length === 0;
      if (medicationLabel) medicationLabel.textContent = ldlTreatmentStatus === "treated"
        ? "Equivalent-intensity alternative (or higher if pathway requires)"
        : "Recommended statin options";
      intensityPill.textContent = currentStatinIntensity === "high" ? "High intensity" :
        currentStatinIntensity === "moderate" ? "Moderate intensity" : "No automatic statin shortlist";
      if (!allowed.length) {
        note.textContent = pathway === "Incomplete"
          ? "Complete the required risk assessment before treatment options can be displayed."
          : /dialysis/i.test(treatmentPill || "")
            ? "Dialysis-dependent pathway: lipid-lowering therapy requires individualised clinical review; no automatic statin shortlist is shown."
            : "The current recommendation is lifestyle-first / no routine statin. Reassess if clinical circumstances or risk factors change.";
      } else {
        note.textContent = currentStatinIntensity === "high"
          ? "The recommendation supports a high-intensity or maximally tolerated statin. Select an option below."
          : /risk-benefit discussion/i.test(treatmentPill || "")
            ? "The recommendation is to discuss the potential benefits and risks. Moderate-intensity options are shown to support that discussion, not as an automatic treatment instruction."
            : ldlTreatmentStatus === "treated"
              ? "Dose optimisation of the current statin remains the primary suggested step where appropriate. The options below are also valid equivalent-intensity alternatives (or higher when required by the pathway); lower-intensity substitutions are not offered."
              : "The recommendation supports at least moderate-intensity statin therapy. Select an appropriate option below.";
      }
      const allowedMarkup = '<option value="">Select statin…</option>' + allowed.map(v=>'<option value="'+v+'">'+STATIN_LABELS[v]+'</option>').join("");
      const existingValues = Array.from(medSelect.options).map(option => option.value);
      if (existingValues.join("|") !== (["", ...allowed]).join("|")) {
        medSelect.innerHTML = allowedMarkup;
        if (allowed.includes(priorDrug)) medSelect.value = priorDrug;
      }
      if (!allowed.includes(priorDrug)) {
        medSelect.value = "";
        doseSelect.innerHTML = '<option value="">Select dose…</option>';
        doseSelect.value = "";
      }
    }

    const drug = medSelect.value;
    const currentRegimenStatin = document.getElementById("currentStatin").value;
    const hasCurrentRegimenStatin = Boolean(currentRegimenStatin && currentRegimenStatin !== "none");
    const interactionDrug = drug || (hasCurrentRegimenStatin ? currentRegimenStatin : "");
    const interactionRule = getStatinInteractionDoseRule(interactionDrug, selectedInteractionMedicines);
    const rosu = drug === "rosuvastatin";
    const pitava = drug === "pitavastatin";
    const prava = drug === "pravastatin";
    const lova = drug === "lovastatin";
    const dialysisDependent = document.getElementById("ckdDialysis")?.checked === true;
    // A stored CrCl must not trigger non-dialysis renal thresholds once dialysis-dependent status is selected.
    const crclValid = !dialysisDependent && Number.isFinite(state.crcl) && state.crcl > 0 && state.crclBand !== null;

    // CrCl is a clinical safety prompt, not a treatment gate. When unassessed,
    // retain ordinary dose options without applying renal restrictions and display
    // an explicit verification caveat. Known renal impairment still applies the
    // agent-specific restrictions below.
    const crclExact = state.crclExact || decimalToFraction(String(state.crcl));
    const pitavaBelow15 = crclValid && compareFractionToInteger(crclExact, 15) < 0;
    const pitavaAtOrBelow60 = crclValid && compareFractionToInteger(crclExact, 60) <= 0;
    const pitavaRenalDoseBand = pitava && !pitavaBelow15 && pitavaAtOrBelow60;
    // CrCl below 15 without dialysis is outside the ACE table; offer review only.
    // Haemodialysis options are separately labelled with the product-specific indication.
    doseCard.hidden = !drug;

    // Renal dose eligibility is resolved separately from dose-intensity and interaction filtering.
    // The existing CrCl validation and pitavastatin exact-decimal helper remain authoritative.
    const renalDoseSelection = StatinRenalDoseSelector.selectStatinRenalDoseOptions({
      drug,
      baseDoseOptions: drug ? (STATIN_DOSE_OPTIONS[currentStatinIntensity]?.[drug] || []) : [],
      pitavastatinDoseOptions: pitava
        ? pitavastatinDoseOptionsForCrCl(crclValid ? state.crcl : null, crclValid ? crclExact : null, dialysisDependent)
        : null,
      crclValid,
      crclBand: state.crclBand,
      dialysisDependent
    });
    let doses = Array.from(renalDoseSelection.doseOptions);
    const currentDoseMgForChoice = Number.parseFloat(document.getElementById("currentStatinDose")?.value || "");
    doses = ProposedStatinDoseOptions.resolveProposedStatinDoseOptions({
      baseDoseOptions: doses,
      currentRegimenStatin: hasCurrentRegimenStatin ? currentRegimenStatin : "",
      currentDoseMg: currentDoseMgForChoice,
      proposedStatin: drug,
      currentStatinIntensity,
      treated: typeof ldlTreatmentStatus !== "undefined" && ldlTreatmentStatus === "treated",
      highIntensityNotTolerated,
      interactionRule
    });
    // Below CrCl 15 without dialysis, offer review only after ordinary dose
    // filtering so the non-dose action cannot be mistaken for a numeric regimen.
    if (pitavaBelow15 && !dialysisDependent) {
      doses = pitavastatinDoseOptionsForCrCl(state.crcl, crclExact, false);
    }

    const doseMarkup = '<option value="">Select dose…</option>' + doses.map(v=>'<option value="'+v+'">'+v+'</option>').join("");
    const existingDoseValues = Array.from(doseSelect.options).map(option => option.value);
    if (existingDoseValues.join("|") !== (["", ...doses]).join("|")) {
      doseSelect.innerHTML = doseMarkup;
      if (doses.includes(priorDose)) {
        doseSelect.value = priorDose;
      } else {
        doseSelect.value = "";
      }
    } else if (!doses.includes(priorDose)) {
      // Never retain a dose that is no longer valid for the selected drug,
      // intensity, renal band, or interaction context.
      doseSelect.value = "";
    }

    const selectedDoseMg = Number.parseFloat(doseSelect.value);
    const rosuvastatin40Selected = rosu && Number.isFinite(selectedDoseMg) && selectedDoseMg > 20;
    let renalHtml = "";
    let renalClass = "pending";
    if (dialysisDependent) {
      renalClass = "pending";
      renalHtml = "<strong>Dialysis-dependent CKD:</strong> ACE Supplement 1 excludes dialysis from its renal dose-adjustment table. Do not apply the non-dialysis Cockcroft–Gault CrCl dose bands. Do not infer a rosuvastatin contraindication from a calculated CrCl. This tool does not recommend initiating, stopping or continuing statin therapy in dialysis; individualise with renal / cardiovascular specialist input and current product information.";
      if (pitava) renalHtml += " The current Singapore Livalo product information specifies a 1 mg/day starting dose and 2 mg/day maximum in ESRD receiving haemodialysis. The 4 mg option is withheld; verify the exact registered product insert.";
      if (rosu && rosuvastatin40Selected) {
        renalClass = "warn";
        renalHtml += " <strong>Rosuvastatin 40 mg:</strong> ACE Supplement 1 recommends specialist supervision and regular renal-function monitoring at this dose. Dialysis is excluded from the renal dose-adjustment table, so suitability must be individualised with renal / cardiovascular specialist input.";
      }
    } else if (rosu) {
      if (!crclValid) {
        renalHtml = "<strong>Rosuvastatin — CrCl not entered:</strong> Dose options remain available without applying renal restrictions, at clinician discretion. Renal eligibility is unverified; if renal impairment is known or suspected, verify Cockcroft–Gault CrCl and apply the relevant restrictions before prescribing (CrCl 30–59 mL/min: maximum 20 mg/day; CrCl &lt;30 mL/min: contraindicated)." + (rosuvastatin40Selected ? " <strong>40 mg supervision:</strong> ACE Supplement 1 recommends specialist supervision and regular renal-function monitoring when treated with 40 mg/day." : "");
      } else if (state.crclBand === "lt30") {
        renalClass = "danger";
        renalHtml = "<strong>Contraindication:</strong> CrCl &lt;30 mL/min — ACE Supplement 1 lists rosuvastatin as contraindicated. No rosuvastatin dose options are offered when this CrCl is entered. Select an alternative only after checking its renal dosing and current Singapore product information; seek specialist / pharmacy advice where appropriate.";
      } else if (state.crclBand === "30to59") {
        renalClass = "warn";
        renalHtml = "<strong>Rosuvastatin renal dose cap:</strong> CrCl 30–59 mL/min — ACE Supplement 1 advises not to use doses above 20 mg/day (maximum dose of 20 mg/day). Doses above 20 mg/day are not offered.";
      } else if (!rosuvastatin40Selected) {
        renalClass = "pending";
        renalHtml = "<strong>Rosuvastatin renal assessment:</strong> CrCl ≥60 mL/min. The renal restriction does not cap the dose at 20 mg/day; 20 mg and 40 mg are available when supported by the treatment-intensity pathway. For Asian patients, the additional 40 mg caution appears only if 40 mg is selected.";
      } else {
        // The 40 mg dose requires specialist supervision and regular renal
        // monitoring for all patients; the separate Asian warning adds the
        // ethnicity-specific starting / maintenance-dose caution.
        renalClass = "warn";
        renalHtml = "<strong>Rosuvastatin 40 mg — specialist supervision and renal monitoring:</strong> ACE Supplement 1 recommends specialist supervision and regular monitoring of renal function when treated with 40 mg/day.";
      }
    } else if (pitava) {
      if (!crclValid) {
        renalHtml = "<strong>Pitavastatin — CrCl not entered:</strong> Dose options remain available without applying renal restrictions, at clinician discretion. Renal eligibility is unverified; the 4 mg option remains available provisionally. If CrCl is 15–60 mL/min, ACE Supplement 1 specifies 1 mg once daily initially and a maximum of 2 mg/day; CrCl below 15 mL/min is outside that ACE band. Singapore Livalo product information separately uses GFR thresholds; do not infer eGFR from CrCl. Verify the metric and exact product before prescribing.";
      } else if (pitavaRenalDoseBand) {
        renalClass = "warn";
        renalHtml = "<strong>Pitavastatin renal dose applied:</strong> CrCl 15–60 mL/min — ACE Supplement 1 specifies 1 mg once daily initially; maximum 2 mg once daily. The 4 mg option is removed. The current Singapore Livalo product information separately uses GFR 30–59 and 15–29 mL/min/1.73m² for the same 1 mg starting / 2 mg maximum dose. CrCl and eGFR are not interchangeable; verify the product-specific renal metric.";
      } else if (pitavaBelow15) {
        renalClass = "warn";
        renalHtml = "<strong>Pitavastatin — renal review required:</strong> CrCl below 15 mL/min is outside the ACE Supplement 1 dosing band (15–60). No pitavastatin dose options are offered here. Confirm eGFR and dialysis modality before prescribing. The current Singapore Livalo product information provides no dosing recommendation for eGFR below 15 mL/min/1.73m² in patients not receiving haemodialysis; it specifies 1 mg once daily initially and a 2 mg/day maximum for ESRD receiving haemodialysis. Do not infer eGFR from CrCl; seek renal / pharmacy advice.";
      } else {
        renalClass = "";
        renalHtml = "<strong>Pitavastatin:</strong> CrCl ≥60 mL/min — ACE Supplement 1 does not specify a renal dose reduction. The current Singapore Livalo product information separately specifies 1 mg initially and maximum 2 mg when GFR is 30–59 or 15–29 mL/min/1.73m², or in ESRD on haemodialysis. Do not infer eGFR from CrCl; verify the product-specific renal metric before finalising the dose.";
      }
    } else if (prava) {
      renalClass = "pending";
      renalHtml = "<strong>Pravastatin:</strong> ACE Supplement 1 Table 2 lists 10–40 mg once daily. In moderate-to-severe renal impairment, the initial dose is 10 mg once daily; no numeric CrCl threshold is specified. CrCl has not been entered, so this shortlist does not apply a renal-dose restriction. If moderate-to-severe impairment is known or suspected, review the 10 mg initial-dose guidance and current product information. The 10 mg option is the renal starting dose, not a moderate-intensity dose.";
    } else if (lova) {
      renalClass = crclValid && state.crclBand === "lt30" ? "warn" : "pending";
      renalHtml = crclValid && state.crclBand === "lt30"
        ? "<strong>Lovastatin caution:</strong> CrCl &lt;30 mL/min — ACE Supplement 1 advises caution with doses &gt;20 mg/day. The moderate-intensity doses shown exceed 20 mg; consider an alternative or verify product information before proceeding."
        : crclValid
          ? "<strong>Lovastatin:</strong> CrCl is not below 30 mL/min. ACE Supplement 1 renal caution applies to doses &gt;20 mg/day when CrCl is &lt;30 mL/min; reassess if renal function changes."
          : "<strong>Lovastatin — CrCl not entered:</strong> Dose options remain available without applying renal restrictions, at clinician discretion. If CrCl is &lt;30 mL/min, ACE Supplement 1 advises caution with doses &gt;20 mg/day; verify renal function where impairment is known or suspected.";
    } else if (drug === "atorvastatin") {
      renalClass = "";
      renalHtml = "<strong>Atorvastatin:</strong> ACE Supplement 1 states that renal dose adjustment is not required. In advanced CKD, titrate cautiously and monitor for adverse effects.";
    } else if (drug === "simvastatin") {
      renalClass = "";
      renalHtml = "<strong>Simvastatin:</strong> ACE Supplement 1 states that routine renal dose adjustment is not required. Conditional ezetimibe caution: if eGFR &lt;60 mL/min/1.73m² and simvastatin is used with ezetimibe, use caution with simvastatin doses &gt;20 mg/day. eGFR is not captured here; do not infer it from Cockcroft–Gault CrCl. Review the separate 80 mg long-term-use restriction and relevant drug interactions.";
    }
    if (hasCurrentRegimenStatin) {
      const currentDoseText = document.getElementById("currentStatinDose").value;
      const currentDoseMg = Number.parseFloat(currentDoseText);
      let currentRegimenSafety = "";
      if (dialysisDependent) {
        if (currentRegimenStatin === "pitavastatin") {
          currentRegimenSafety = Number.isFinite(currentDoseMg) && currentDoseMg > 2
            ? "<strong>Current pitavastatin regimen (" + currentDoseText + "): review urgently.</strong> The current Singapore Livalo product information specifies a maximum of 2 mg/day in ESRD receiving haemodialysis. Verify the exact product insert and review with renal / cardiovascular specialist input."
            : "<strong>Current pitavastatin regimen:</strong> The current Singapore Livalo product information specifies 1 mg/day initially and a maximum of 2 mg/day in ESRD receiving haemodialysis. ACE Supplement 1 excludes dialysis from its CrCl table; verify the exact product insert and individualise.";
          renalClass = Number.isFinite(currentDoseMg) && currentDoseMg > 2 ? "danger" : "pending";
        } else if (currentRegimenStatin === "rosuvastatin" && Number.isFinite(currentDoseMg) && currentDoseMg > 20) {
          currentRegimenSafety = "<strong>Current rosuvastatin 40 mg regimen:</strong> ACE Supplement 1 recommends specialist supervision and regular renal-function monitoring at this dose. Dialysis is excluded from the renal dose-adjustment table; urgently review suitability with renal / cardiovascular specialist input and current product information.";
          renalClass = "warn";
        } else {
          currentRegimenSafety = "";
          renalClass = "pending";
        }
      } else if (currentRegimenStatin === "rosuvastatin") {
        const doseLabel = currentDoseText || "dose not entered";
        const currentDoseAbove20 = Number.isFinite(currentDoseMg) && currentDoseMg > 20;
        const asianPatient = ["Chinese", "Malay", "Indian"].includes(state.ethnicity);
        if (!crclValid) {
          if (currentDoseAbove20) {
            currentRegimenSafety = "<strong>Current rosuvastatin regimen (" + doseLabel + "): renal eligibility is unverified.</strong> The current dose remains displayed for clinician review without applying a renal restriction because CrCl has not been supplied. Verify renal function where possible; CrCl 30–59 mL/min has a 20 mg/day maximum and CrCl &lt;30 mL/min is contraindicated. ACE Supplement 1 recommends specialist supervision and regular renal-function monitoring for a 40 mg/day regimen. For Asian patients, doses above 20 mg/day also require caution and specialist-led individualisation.";
            renalClass = asianPatient ? "warn" : "pending";
          } else if (state.excl?.ckd) {
            currentRegimenSafety = "<strong>Known CKD with current rosuvastatin:</strong> CrCl has not been entered or validated, so no numeric renal band is applied to this display. Dose options remain available at clinician discretion with a caveat; verify renal function where possible because CrCl 30–59 mL/min has a 20 mg/day maximum and CrCl &lt;30 mL/min is contraindicated.";
            renalClass = "pending";
          }
        } else if (state.crclBand === "lt30") {
          currentRegimenSafety = "<strong>Current rosuvastatin regimen (" + doseLabel + "): CONTRAINDICATED.</strong> CrCl is &lt;30 mL/min. Do not continue the routine rosuvastatin regimen; urgently review with the prescriber and current product information.";
          renalClass = "danger";
        } else if (currentDoseAbove20 && state.crclBand === "30to59") {
          currentRegimenSafety = "<strong>Current rosuvastatin regimen (" + doseLabel + "): exceeds the renal dose cap.</strong> At CrCl 30–59 mL/min, do not exceed 20 mg/day. Review and adjust with clinical judgement.";
          renalClass = "danger";
        } else if (currentDoseAbove20 && state.crclBand === "ge60") {
          currentRegimenSafety = "<strong>Current rosuvastatin regimen (" + doseLabel + "): specialist review and monitoring required.</strong> CrCl is ≥60 mL/min, but ACE Supplement 1 recommends specialist supervision and regular monitoring of renal function when treated with 40 mg/day.";
          renalClass = "warn";
        }
      } else if (currentRegimenStatin === "simvastatin") {
        currentRegimenSafety = "<strong>Current simvastatin regimen:</strong> ACE Supplement 1 states that routine renal dose adjustment is not required. Review the separate 80 mg long-term-use restriction and relevant drug interactions.";
        if (document.getElementById("currentEzetimibe").checked) {
          currentRegimenSafety += " <strong>ACE conditional caution:</strong> If eGFR &lt;60 mL/min/1.73m² and simvastatin is used with ezetimibe, use caution with simvastatin doses &gt;20 mg/day. eGFR is not captured here; do not infer it from Cockcroft–Gault CrCl. Confirm eGFR before increasing above 20 mg/day.";
          if (Number.isFinite(currentDoseMg) && currentDoseMg > 20) renalClass = "warn";
        }
      } else if (currentRegimenStatin === "pitavastatin") {
        const currentPitavastatinBand = getPitavastatinCrclBand(state.crcl, state.crclExact);
        if (!crclValid) {
          currentRegimenSafety = "<strong>Current pitavastatin regimen:</strong> CrCl has not been entered, so renal-dose eligibility has not been assessed. The usual dose options remain available at clinician discretion without applying a renal restriction; verify renal function where possible before prescribing. At CrCl 15–60 mL/min, start 1 mg/day and do not exceed 2 mg/day; below 15 mL/min, the dose is outside the ACE Supplement 1 band. A 4 mg dose remains available for clinician review while renal status is unassessed, with product-specific renal caveats.";
          renalClass = "pending";
        } else if (currentPitavastatinBand === "lt15") {
          currentRegimenSafety = "<strong>Current pitavastatin regimen:</strong> CrCl &lt;15 mL/min is outside the ACE Supplement 1 dosing band, but is not a stated contraindication. No CrCl-based dose cap is inferred; verify the product-specific GFR guidance and exact renal metric before prescribing, with specialist / pharmacy input where appropriate.";
          renalClass = "warn";
        } else if (currentPitavastatinBand === "15to60" && Number.isFinite(currentDoseMg) && currentDoseMg > 2) {
          currentRegimenSafety = "<strong>Current pitavastatin regimen (" + currentDoseText + "): exceeds the ACE renal dose maximum.</strong> At CrCl 15–60 mL/min, start 1 mg/day and do not exceed 2 mg/day.";
          renalClass = "danger";
        } else if (currentPitavastatinBand === "15to60") {
          currentRegimenSafety = "<strong>Current pitavastatin regimen:</strong> At CrCl 15–60 mL/min, start 1 mg/day; maximum 2 mg/day.";
          renalClass = "warn";
        } else {
          currentRegimenSafety = "<strong>Current pitavastatin regimen:</strong> CrCl is &gt;60 mL/min; ACE Supplement 1 does not specify a renal dose reduction. Verify the selected dose against current product information and other patient factors.";
          renalClass = "";
        }
      } else if (currentRegimenStatin === "lovastatin") {
        if (!crclValid) {
          currentRegimenSafety = "<strong>Current lovastatin regimen:</strong> CrCl has not been entered, so dose options remain available without applying renal restrictions, at clinician discretion. Verify renal function where impairment is known or suspected; ACE advises caution with doses &gt;20 mg/day when CrCl is &lt;30 mL/min.";
          renalClass = "pending";
        } else if (state.crclBand === "lt30" && Number.isFinite(currentDoseMg) && currentDoseMg > 20) {
          currentRegimenSafety = "<strong>Current lovastatin regimen (" + currentDoseText + "): caution.</strong> ACE advises caution with doses above 20 mg/day when CrCl is &lt;30 mL/min.";
          renalClass = "warn";
        } else {
          currentRegimenSafety = "<strong>Current lovastatin regimen:</strong> The ACE renal caution applies to doses &gt;20 mg/day when CrCl is &lt;30 mL/min. Review again if renal function or dose changes.";
          renalClass = "";
        }
      } else if (currentRegimenStatin === "pravastatin") {
        currentRegimenSafety = Number.isFinite(currentDoseMg) && currentDoseMg > 40
          ? "<strong>Current pravastatin regimen (" + currentDoseText + "): above the ACE Supplement 1 listed dose range.</strong> Table 2 lists 10–40 mg/day, although Table 1 lists 40–80 mg as moderate-intensity. Do not use this aid to escalate above 40 mg/day; verify current Singapore product information and the clinical rationale."
          : "<strong>Current pravastatin regimen:</strong> ACE Supplement 1 Table 2 lists 10–40 mg/day. In moderate-to-severe renal impairment, the initial dose is 10 mg/day; no numeric CrCl threshold is specified. Assess renal impairment clinically.";
        if (Number.isFinite(currentDoseMg) && currentDoseMg > 40) renalClass = "warn";
      }
      if (currentRegimenSafety) renalHtml += (renalHtml ? "<br><br>" : "") + currentRegimenSafety;
    }

    renalBox.className = "renal-box " + renalClass;
    renderClinicalMessageAsText(renalBox, renalHtml);
    renalBox.hidden = !renalHtml.trim();
    // Read ethnicity from the live control as well as state. This keeps the
    // safety prompt synchronized during rapid pathway / statin changes and
    // prevents a stale state snapshot from suppressing the Asian-dose warning.
    const selectedEthnicity = document.getElementById?.("ethnicityGroup")?.querySelector?.(".seg-btn.active")?.dataset.val || state.ethnicity || "";
    const asianPatientForRosu = ["Chinese", "Malay", "Indian"].includes(selectedEthnicity);
    const asianCaution = document.getElementById("rosuAsianCaution");
    const currentRegimenDoseMgForAsianCheck = Number.parseFloat(document.getElementById("currentStatinDose")?.value || "");
    const currentRegimenRosu40 = currentRegimenStatin === "rosuvastatin" &&
      Number.isFinite(currentRegimenDoseMgForAsianCheck) && currentRegimenDoseMgForAsianCheck > 20;
    const proposedDoseTextForAsianCheck = doseSelect.options[doseSelect.selectedIndex]?.value || doseSelect.value || "";
    const proposedDoseMgForAsianCheck = Number.parseFloat(proposedDoseTextForAsianCheck);
    const proposedRosu40 = drug === "rosuvastatin" &&
      Number.isFinite(proposedDoseMgForAsianCheck) && proposedDoseMgForAsianCheck > 20;
    // Apply the warning to the actual proposed rosuvastatin dose OR the
    // recorded current regimen. CrCl is not a prerequisite for displaying it.
    const showRosuAsianCaution = (proposedRosu40 || currentRegimenRosu40) &&
      asianPatientForRosu;
    if (asianCaution) {
      asianCaution.hidden = !showRosuAsianCaution;
      asianCaution.innerHTML = showRosuAsianCaution
      ? dialysisDependent
        ? "<strong>Asian-patient high-dose caution in dialysis:</strong> ACE advises an initial rosuvastatin dose of 5 mg once daily and routine maintenance up to 20 mg once daily in Asian patients. A dose above 20 mg/day requires individualised benefit–risk assessment and specialist-led review. Dialysis is excluded from ACE's non-dialysis CrCl dose table; do not infer rosuvastatin eligibility from CrCl. Review any current or proposed high dose with renal / cardiovascular specialist input and current product information."
        : crclValid && state.crclBand === "ge60"
          ? "<strong>Asian-patient high-dose caution:</strong> CrCl ≥60 mL/min removes the renal restriction, but does not remove the ethnicity-related caution. ACE advises starting rosuvastatin at 5 mg once daily and routine maintenance up to 20 mg once daily. A dose above 20 mg/day is above the usual Asian maintenance dose and should be considered only after individualised benefit–risk assessment, specialist-led review and appropriate renal / adverse-effect monitoring."
          : crclValid && state.crclBand === "30to59"
            ? "<strong>Asian-patient high-dose / renal warning:</strong> ACE advises routine rosuvastatin maintenance up to 20 mg once daily in Asian patients. In addition, CrCl 30–59 mL/min has a maximum rosuvastatin dose of 20 mg/day; a dose above 20 mg/day exceeds the renal dose limit and requires prompt clinical review."
            : crclValid && state.crclBand === "lt30"
              ? "<strong>Rosuvastatin contraindication:</strong> CrCl <30 mL/min. ACE lists rosuvastatin as contraindicated at this level. The Asian-patient maintenance caution is also relevant, but the renal contraindication takes precedence; urgently review the current regimen."
              : "<strong>Asian-patient high-dose caution:</strong> ACE advises starting rosuvastatin at 5 mg once daily and routine maintenance up to 20 mg once daily. A dose above 20 mg/day is above the usual Asian maintenance dose and should be considered only after individualised benefit–risk assessment, specialist-led review and appropriate renal / adverse-effect monitoring. CrCl has not been confirmed; renal eligibility is unverified (CrCl 30–59 mL/min: maximum 20 mg/day; CrCl <30 mL/min: contraindicated)."
      : "";
    }

    doseSelect.disabled = Boolean(drug && (interactionRule.blocked || doses.length === 0));
    const doseStatus = document.getElementById("treatmentDoseStatus");
    const dosePill = document.getElementById("treatmentDosePill");
    if (!drug) { doseStatus.textContent = "Select a statin to view dose options."; dosePill.textContent = "Awaiting selection"; }
    else if (dialysisDependent) { doseStatus.textContent = pitava ? "Dialysis-dependent CKD: ACE renal table excludes dialysis. Current Singapore Livalo product information specifies 1 mg/day initially and a maximum of 2 mg/day in haemodialysis; verify the exact product and individualise with specialist input." : "Dialysis-dependent CKD: non-dialysis CrCl dose bands are not applied. Individualise statin choice and dose with renal / cardiovascular specialist input and current product information."; dosePill.textContent = pitava ? "Product-specific renal limit" : "Individualise (dialysis)"; }
    else if (rosu && !crclValid) { doseStatus.textContent = "CrCl not entered: dose options remain available without applying renal restrictions, at clinician discretion. Renal eligibility is unverified; if impairment is known or suspected, verify CrCl and apply the relevant restrictions before prescribing." + (rosuvastatin40Selected ? " ACE Supplement 1 recommends specialist supervision and regular renal-function monitoring at 40 mg/day." : ""); dosePill.textContent = "Renal function not entered"; }
    else if (pitava && !crclValid) { doseStatus.textContent = "CrCl not entered: dose options remain available without applying renal restrictions, at clinician discretion. The 4 mg option remains available provisionally; at CrCl 15–60 mL/min, the ACE maximum is 2 mg/day, and CrCl below 15 mL/min is outside the ACE band. Verify the product-specific renal metric before prescribing; do not infer eGFR from CrCl."; dosePill.textContent = "Renal function not entered"; }
    else if ((prava || lova) && !crclValid) { doseStatus.textContent = "CrCl not entered. Dose options remain available without applying renal restrictions, at clinician discretion. If impairment is known or suspected, verify renal function and review the agent-specific caution above."; dosePill.textContent = "Renal function not entered"; }
    else if (rosu && state.crclBand === "lt30") { doseStatus.textContent = "Contraindicated: ACE Supplement 1 lists rosuvastatin as contraindicated at CrCl below 30 mL/min. No dose options are offered."; dosePill.textContent = "Contraindicated"; }
    else if (pitava && pitavaBelow15) { doseStatus.textContent = "CrCl below 15 mL/min is outside the ACE 15–60 mL/min dosing band, but is not an ACE-stated contraindication. Usual dose options remain available at clinician discretion; the Singapore product information uses GFR, which must not be inferred from CrCl. Verify product-specific renal guidance and consider specialist input."; dosePill.textContent = "Product-specific review"; }
    else if (interactionRule.blocked) { doseStatus.textContent = "Do not proceed with this statin–medicine combination. Select an alternative statin or resolve the interacting medicine and recheck current product information."; dosePill.textContent = "Interaction block"; }
    else if (interactionRule.maxDoseMg !== null && doses.length === 0) { doseStatus.textContent = "No dose in the recommended shortlist is within the interaction-related maximum of " + interactionRule.maxDoseMg + " mg/day. Select an alternative statin or review the interacting medicine."; dosePill.textContent = "Dose limit — no safe option"; }
    else if (interactionRule.maxDoseMg !== null) { doseStatus.textContent = "Interaction-related dose limit: maximum " + interactionRule.maxDoseMg + " mg/day. " + interactionRule.notes.join(" "); dosePill.textContent = "Interaction dose cap"; }
    else if (rosu && state.crclBand === "30to59") { doseStatus.textContent = "CrCl 30–59 mL/min: doses above 20 mg/day are removed. For Asian patients, start conservatively at 5 mg/day and titrate cautiously."; dosePill.textContent = "Renal cap applied"; }
    else if (lova && crclValid && state.crclBand === "lt30") { doseStatus.textContent = "Caution: ACE advises caution with lovastatin doses above 20 mg/day when CrCl is below 30 mL/min. This is a caution, not a stated contraindication."; dosePill.textContent = "Caution applies"; }
    else if (pitavaRenalDoseBand) { doseStatus.textContent = "CrCl 15–60 mL/min: initial 1 mg daily; maximum 2 mg daily. The 4 mg dose is not offered."; dosePill.textContent = "Renal cap applies"; }
    else if (prava) { doseStatus.textContent = "ACE Supplement 1 Table 2 lists pravastatin 10–40 mg once daily. If moderate-to-severe renal impairment is clinically established, use 10 mg once daily initially. ACE does not specify a numeric CrCl threshold; do not infer this impairment category from CrCl alone."; dosePill.textContent = "Clinical renal review"; }
    else if (rosu && rosuvastatin40Selected) { doseStatus.textContent = "CrCl ≥60 mL/min confirmed. ACE Supplement 1 recommends specialist supervision and regular renal-function monitoring at 40 mg/day. Review the additional Asian-patient high-dose caution immediately below where applicable."; dosePill.textContent = "Specialist review / renal monitoring"; }
    else if (rosu) { doseStatus.textContent = "CrCl ≥60 mL/min confirmed. The selected rosuvastatin dose is 20 mg/day or less; no >20 mg Asian-dose caution applies."; dosePill.textContent = "CrCl check complete"; }
    else { doseStatus.textContent = "Dose shortlist reflects recommendation intensity. Review the agent-specific renal guidance above, product information and other patient factors."; dosePill.textContent = "Clinician review"; }

    document.getElementById("interactionStatin").value = interactionDrug;
    medCard.hidden = !interactionDrug;
    if (!drug) document.getElementById("interactionResults").textContent = "Select a statin to view interaction guidance.";
    renderStatinInteractionCheck();
    updateSelectedTreatmentSummary();
    updateCrclContext();
  }

  function formatClinicalNumber(...args) {
    return ClinicalNumberFormatting.formatClinicalNumber(...args);
  }

  function updateLdlFhAlert(ldl) {
    const alertBox = document.getElementById("ldlFhAlert");
    const historicalRaw = document.getElementById("fhUntreatedLdl").value.trim();
    const gacHistoricalValue = historicalRaw === "" ? null : Number(historicalRaw);
    const gacHistoricalVerified = document.getElementById("fhHistoricalGacVerified").checked;
    const currentRaw = document.getElementById("ldlInput").value.trim();
    const currentValue = currentRaw === "" ? null : Number(currentRaw);
    const historicalValue = historicalRaw === "" ? null : Number(historicalRaw);
    const fhAssessmentStatus = document.getElementById("fhAssessmentStatus")?.value || "pending";
    const clinicallyDiagnosedFH = document.getElementById("exclFh")?.checked === true || fhAssessmentStatus === "diagnosed";
    const result = LdlFhAlertResolver.resolve({
      ldlTreatmentStatus, ldl, currentValue, historicalValue,
      gacHistoricalVerified, fhAssessmentStatus, clinicallyDiagnosedFH
    });
    const { untreated, currentSevereForScreening, currentSevere, currentTreatedSevere, untreatedSevere,
      currentGac, historicalGacCandidate, historicalGac } = result;

    alertBox.classList.remove("show");
    alertBox.innerHTML = "";
    if (!result.hasRelevantFinding) return;

    const severeSources = [];
    if (currentSevere) severeSources.push(`current untreated LDL-C ${formatClinicalNumber(ldl)} mmol/L`);
    if (currentTreatedSevere) severeSources.push(`current on-treatment LDL-C ${formatClinicalNumber(ldl)} mmol/L`);
    if (currentSevereForScreening && !currentSevere && !currentTreatedSevere) {
      severeSources.push(`current LDL-C ${formatClinicalNumber(ldl)} mmol/L (treatment status not yet recorded)`);
    }
    if (untreatedSevere) severeSources.push(`documented untreated LDL-C ${formatClinicalNumber(untreated)} mmol/L`);
    let message = "";
    // A clinician-confirmed FH diagnosis bypasses diagnostic FH screening / DLCN prompts.
    // Once FH has been assessed and not diagnosed, retain secondary-cause review but
    // do not continue asking the clinician to assess for FH.
    if (severeSources.length && !clinicallyDiagnosedFH) {
      if (fhAssessmentStatus === "not-diagnosed") {
        message = `<strong>Secondary-cause review:</strong> ${severeSources.join(" and ")} exceed 4.9 mmol/L. FH has been assessed and was not diagnosed. Review for secondary causes of severe LDL-C elevation; reconsider FH only if new clinical or family-history evidence emerges.`;
      } else {
        message = `<strong>FH / secondary-cause assessment indicated:</strong> ${severeSources.join(" and ")} exceed 4.9 mmol/L. Review secondary causes and assess for FH using DLCN or Simon Broome criteria. LDL-C alone does not establish an FH diagnosis.`;
      }
      if (currentTreatedSevere && !untreatedSevere) message += `<br><strong>Important:</strong> A treated LDL-C may be falsely low relative to the untreated baseline. It is a valid trigger for assessment, but do not enter it as untreated LDL-C or use it for DLCN LDL points. Seek a documented pre-treatment result where available; otherwise interpret the DLCN score as potentially underestimated.`;
    }

    if (historicalGacCandidate && !gacHistoricalVerified) {
      message += `${message ? "<br><br>" : ""}<strong>Historical GAC result needs verification:</strong> LDL-C ${formatClinicalNumber(gacHistoricalValue)} mmol/L reaches the numerical threshold, but confirm it against an objective medical / laboratory report before considering referral.`;
    }
    if (currentGac || historicalGac) {
      const sources = [];
      if (currentGac) sources.push(`current measured LDL-C ${formatClinicalNumber(ldl)} mmol/L`);
      if (historicalGac) sources.push(`verified historical LDL-C ${formatClinicalNumber(gacHistoricalValue)} mmol/L`);
      message += `${message ? "<br><br>" : ""}<strong>MOH Genomic Assessment Centre (GAC) LDL-C threshold reached:</strong> ${sources.join(" and ")} meet the ≥5.5 mmol/L threshold. For referral, state the LDL-C value and test date in the referral letter, and ensure the unambiguous objective medical / laboratory report is available on NEHR or attached. MOH accepts qualifying historical or overseas results when clearly documented. Proband-testing subsidy is once per lifetime; cascade testing has separate once-per-variant criteria. Both require the current MOH-approved clinical pathway and site; confirm eligibility before referral. A qualifying historical result remains relevant even if the current LDL-C is lower; GAC eligibility is separate from the untreated LDL-C requirement for DLCN scoring. Consider referral only if Singapore Citizen / PR and current programme eligibility criteria are met. This is a referral criterion, not an FH diagnosis. The shared historical LDL-C value contributes to DLCN scoring only when confirmed to have been measured untreated.`;
    }
    if (!message) return;
    alertBox.innerHTML = message;
    alertBox.classList.add("show");
  }

  function setSectionInteractiveHidden(el, shouldHide) {
    if (!el) return;
    el.hidden = shouldHide;
    if ("inert" in el) {
      el.inert = shouldHide;
    }
  }

  function getAcePrimaryPreventionTarget(risk) {
    return ACELipidTargets.getAcePrimaryPreventionTarget(risk);
  }

  function getSgFrsAgeBandIndex(...args) {
    return SGFRSCalculator.getSgFrsAgeBandIndex(...args);
  }

  function syncSgFrsAgeBandFromCurrentAge() {
    const ageInput = document.getElementById("sharedCurrentAge");
    const rawAge = (ageInput?.value || "").trim();
    const ageSelect = document.getElementById("ageSelect");

    // An entered exact age is authoritative: lock the manual selector and
    // derive the score band from that age. Manual selection remains available
    // only when the exact-age field is blank.
    if (ageSelect) ageSelect.disabled = rawAge !== "";
    if (rawAge === "") return;

    const ageBandIndex = getSgFrsAgeBandIndex(Number(rawAge));
    state.ageIdx = ageBandIndex;
    if (ageSelect) ageSelect.value = ageBandIndex === null ? "" : String(ageBandIndex);
  }

  function resolveAceFhTarget(ageRaw, hasAdditionalRisk, riskFactorAssessmentComplete) {
    return ACELipidTargets.resolveAceFhTarget(ageRaw, hasAdditionalRisk, riskFactorAssessmentComplete);
  }

  function deriveDlcNTriggeredFH() {
    const d = calculateDLCN();
    // Singapore primary-care guidance offers treatment for possible, probable and definite FH.
    // DLCN ≥3 routes to FH consideration; clinical assessment remains essential.
    return Boolean(d.validUntreated && d.assessed && d.total >= 3);
  }

  function isFhAssessmentPending(possibleOrHigherFH = deriveDlcNTriggeredFH()) {
    const status = document.getElementById("fhAssessmentStatus")?.value || "pending";
    return SgFrsApplicabilityResolver.resolve({
      ascvdSelected: state.excl.ascvd,
      fhSelected: state.excl.fh,
      fhAssessmentStatus: status,
      possibleOrHigherFH,
      diabetesSelected: state.excl.dm,
      ckdSelected: state.excl.ckd,
      dialysisSelected: document.getElementById("ckdDialysis")?.checked
    }).fhAssessmentPending;
  }

  function isSgFrsNotApplicable(possibleOrHigherFH = deriveDlcNTriggeredFH()) {
    // General-population CAD risk scores are not used in established high-risk pathways.
    // A possible/probable/definite DLCN result pauses SG-FRS until the clinician records the assessment outcome.
    const status = document.getElementById("fhAssessmentStatus")?.value || "pending";
    return SgFrsApplicabilityResolver.resolve({
      ascvdSelected: state.excl.ascvd,
      fhSelected: state.excl.fh,
      fhAssessmentStatus: status,
      possibleOrHigherFH,
      diabetesSelected: state.excl.dm,
      ckdSelected: state.excl.ckd,
      dialysisSelected: document.getElementById("ckdDialysis")?.checked
    }).sgFrsNotApplicable;
  }

  function updateProgressiveDisclosure(possibleOrHigherFH = deriveDlcNTriggeredFH()) {
    syncFhExpandedState();
    const sgFrsNotApplicable = isSgFrsNotApplicable(possibleOrHigherFH);
    const currentLdlRaw = document.getElementById("ldlInput").value.trim();
    const currentLdl = currentLdlRaw === "" ? null : Number(currentLdlRaw);
    const untreatedLdlRaw = document.getElementById("fhUntreatedLdl").value.trim();
    const untreatedLdl = untreatedLdlRaw === "" ? null : Number(untreatedLdlRaw);
    const currentLdlValid = Number.isFinite(currentLdl) && currentLdl >= 0.2 && currentLdl <= 20;
    const historicalLdlValid = Number.isFinite(untreatedLdl) && untreatedLdl >= 0 && untreatedLdl <= 20;
    const currentSevereLdl = currentLdlValid && currentLdl > 4.9;
    const currentUntreatedSevere = ldlTreatmentStatus === "untreated" && currentSevereLdl;
    const currentTreatedSevere = ldlTreatmentStatus === "treated" && currentSevereLdl;
    const historicalUntreatedSevere = historicalLdlValid && untreatedLdl > 4.9;
    // A high on-treatment LDL-C prompts FH / secondary-cause review, but is never
    // substituted for an untreated value in DLCN scoring. Historical GAC eligibility is assessed separately.
    // The risk-assessment panel currently lives inside the FH assessment card.
    // Keep that parent mounted and expanded after clinical confirmation; hiding
    // the screening card here also hides the required FH management fields.
    const fhOutcomeForTargets = document.getElementById("fhAssessmentStatus")?.value || "pending";
    // High-risk pathways do not use the general-population SG-FRS model.
    // Do not evaluate it on excluded pathways, and tolerate isolated test/embedding
    // contexts where the optional scoring data has not been loaded.
    const riskAssessmentForDisclosure = sgFrsNotApplicable
      ? null
      : (typeof SG_FRS_2023_DATA !== "undefined"
        && typeof calculateSgFrsAssessment === "function"
        ? calculateSgFrsAssessment(state, SG_FRS_2023_DATA)
        : null);
    // ACE Box A risk enhancers help refine decisions when statin initiation is
    // uncertain at borderline (5–<10%) or intermediate (10–20%) SG-FRS risk.
    // Do not surface this assessment for incomplete scores or other pathways.
    const riskEnhancersNeeded = Boolean(
      !sgFrsNotApplicable
      && riskAssessmentForDisclosure?.scoreReady
      && Number.isFinite(riskAssessmentForDisclosure?.numericRisk)
      && riskAssessmentForDisclosure.numericRisk >= 5
      && riskAssessmentForDisclosure.numericRisk <= 20
    );
    const disclosure = ProgressiveDisclosureViewModel.resolve({
      sgFrsNotApplicable,
      riskEnhancersNeeded,
      clinicianConfirmedFH: Boolean(state.excl.fh || fhOutcomeForTargets === "diagnosed"),
      currentSevereLdl,
      currentUntreatedSevere,
      currentTreatedSevere,
      historicalUntreatedSevere,
      possibleOrHigherFH,
      fhManualOverride: fhManualOverride === true,
      ascvdSelected: state.excl.ascvd,
      fhSelected: state.excl.fh,
      fhAssessmentStatus: fhOutcomeForTargets,
      exactCurrentAge: Number((document.getElementById("sharedCurrentAge")?.value || "").trim()),
      fhExpanded
    });

    setSectionInteractiveHidden(document.getElementById("severeLdlCard"), disclosure.fhCardHidden);
    setSectionInteractiveHidden(document.getElementById("fhScreenBanner"), disclosure.fhBannerHidden);
    const fhJump = document.getElementById("workflowFhJump");
    if (fhJump) fhJump.hidden = disclosure.fhJumpHidden;
    setSectionInteractiveHidden(document.getElementById("fhRiskAssessment"), disclosure.fhRiskAssessmentHidden);
    setSectionInteractiveHidden(document.getElementById("dlcnPanel"), disclosure.fhDiagnosticScoringHidden);
    setSectionInteractiveHidden(document.getElementById("partABanner"), disclosure.partABannerHidden);
    setSectionInteractiveHidden(document.getElementById("partAGrid"), disclosure.partAGridHidden);
    setSectionInteractiveHidden(document.getElementById("enhancersCard"), disclosure.enhancersCardHidden);
    setSectionInteractiveHidden(document.getElementById("enhancersBanner"), disclosure.enhancersBannerHidden);

    const riskJump = document.getElementById("workflowRiskJump");
    if (riskJump) riskJump.hidden = disclosure.riskJumpHidden;
    const enhancersJump = document.getElementById("workflowEnhancersJump");
    if (enhancersJump) enhancersJump.hidden = disclosure.enhancersJumpHidden;

    const fhAssessmentControl = document.getElementById("fhAssessmentStatus");
    if (fhAssessmentControl) fhAssessmentControl.value = disclosure.fhAssessmentStatusValue;
    const fhExclusionControl = document.getElementById("exclFh");
    if (fhExclusionControl) fhExclusionControl.checked = disclosure.fhExclusionChecked;
    setSectionInteractiveHidden(document.getElementById("fhAssessmentBody"), disclosure.fhBodyHidden);
    const fhToggleBtn = document.getElementById("fhToggleBtn");
    if (fhToggleBtn) {
      fhToggleBtn.setAttribute("aria-expanded", disclosure.fhToggleAriaExpanded);
      fhToggleBtn.textContent = disclosure.fhToggleText;
    }
  }


  function updateLdlWorkflowDisclosure() {
    const view = LdlWorkflowViewModel.resolve({
      rawLdl: document.getElementById("ldlInput").value,
      ldlTreatmentStatus,
      fhExpanded,
      fhSelected: state.excl.fh,
      currentTherapyDuration,
      historicalLdlExpanded: document.getElementById("previousUntreatedLdlPanel")?.dataset?.userExpanded === "true"
    });
    document.getElementById("ldlTreatmentStatus").hidden = view.treatmentStatusCardHidden;
    const previousLdlPanel = document.getElementById("previousUntreatedLdlPanel");
    if (previousLdlPanel) previousLdlPanel.hidden = view.previousUntreatedLdlPanelHidden;
    const historicalLdlToggle = document.getElementById("historicalLdlToggleBtn");
    if (historicalLdlToggle) historicalLdlToggle.hidden = view.historicalLdlToggleButtonHidden;
    const openFhButton = document.getElementById("openFhAssessmentBtn");
    if (openFhButton) openFhButton.hidden = view.openFhAssessmentButtonHidden;
    document.querySelectorAll("#ldlTreatmentStatusGroup .seg-btn").forEach(button => {
      const active = button.dataset.val === view.ldlTreatmentStatusActiveValue;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    document.querySelectorAll("#currentTherapyDurationGroup .seg-btn").forEach(button => {
      const active = button.dataset.val === view.currentTherapyDurationActiveValue;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function updateTriglycerideDecision() {
    const output = document.getElementById("tgDecisionOutput");
    const renderDecision = (html) => {
      // General calculator renders may call this after unrelated input changes.
      // Preserve the polite live region without re-announcing identical content.
      if (output.innerHTML !== html) output.innerHTML = html;
    };
    output.classList?.remove("tg-high-risk");
    const raw = document.getElementById("tgInput").value.trim();
    const tg = raw === "" ? null : Number(raw);
    const tgCategory = TriglycerideAssessment.classifyTriglycerideValue(tg);
    // Use the canonical CrCl state shared with the statin pathway; never
    // independently reinterpret the input element in the TG pathway.
    const crcl = state.crcl;
    const crclBand = state.crclBand;
    const secondaryReviewed = document.getElementById("tgSecondaryReviewed").checked;
    const priorPancreatitis = document.getElementById("tgPriorPancreatitis").checked;
    const fastingStatus = document.getElementById("tgFastingStatus")?.value || "unknown";
    const recordedCurrentStatin = document.getElementById("currentStatin")?.value || "";
    const recordedProposedStatin = document.getElementById("treatmentMedication")?.value || "";
    const tgOnStatin = document.getElementById("tgOnStatin");
    const currentStatinRecorded = Boolean(recordedCurrentStatin && recordedCurrentStatin !== "none");
    // Reflect a statin already recorded in the current regimen directly in the TG checkbox.
    // Lock the auto-selected state to avoid a contradictory manual untick. If no current
    // statin is recorded, retain the checkbox as a manual fallback for unrecorded regimens.
    if (tgOnStatin) {
      if (currentStatinRecorded) {
        tgOnStatin.checked = true;
        tgOnStatin.disabled = true;
        if (tgOnStatin.dataset) tgOnStatin.dataset.autoDetected = "true";
      } else {
        if (tgOnStatin.dataset?.autoDetected === "true") {
          tgOnStatin.checked = false;
          delete tgOnStatin.dataset.autoDetected;
        }
        tgOnStatin.disabled = false;
      }
    }
    // Proposed statins still trigger combination precautions, but do not imply the patient
    // is already taking a statin and therefore do not auto-tick the checkbox.
    const onStatin = Boolean(tgOnStatin?.checked) ||
      currentStatinRecorded ||
      Boolean(recordedProposedStatin && recordedProposedStatin !== "none");
    const startFibrate = document.getElementById("tgStartFibrate");
    const fibrateChoice = document.getElementById("tgFibrateChoice");
    const tgDecision = TriglycerideDecisionRouter.resolveTriglycerideDecision({
      category: tgCategory,
      secondaryReviewed,
      dialysisDependent: document.getElementById("ckdDialysis")?.checked === true,
      fibrateSelected: Boolean(startFibrate?.checked),
      crcl,
      crclBand
    });
    if (tgDecision.clearFibrateSelection) {
      if (startFibrate) startFibrate.checked = false;
      if (fibrateChoice) fibrateChoice.hidden = true;
    } else if (fibrateChoice) {
      fibrateChoice.hidden = false;
    }
    if (tgDecision.stage === "empty") {
      renderDecision("Enter triglycerides to assess the need for lifestyle intervention, secondary-cause review or fibrate consideration.");
      return;
    }
    if (tgDecision.stage === "invalid") {
      renderDecision("<strong>Invalid TG value.</strong> Enter a value between 0 and 100 mmol/L.");
      return;
    }
    if (tgDecision.stage === "normal") {
      renderDecision("<strong>TG is not above the ACE elevated-TG threshold (&gt;1.7 mmol/L).</strong> Continue routine lipid and cardiovascular risk management.");
      return;
    }
    if (tgDecision.stage === "elevated") {
      renderDecision("<strong>Elevated TG (&gt;1.7 to 4.5 mmol/L):</strong> Address lifestyle and secondary causes (dietary sugars / excess calories, weight, glycaemic control, alcohol, hypothyroidism and medicines). Do not add a fibrate solely for cardiovascular risk reduction; ACE notes no significant additional CV benefit from fibrates in patients optimised on statins.");
      if (priorPancreatitis) renderDecision(output.innerHTML + "<br><br><strong>Previous pancreatitis:</strong> This increases recurrence risk even at more modest TG levels. Individualise management and consider specialist advice rather than relying on the usual threshold alone.");
      return;
    }
    output.classList?.add("tg-high-risk");
    const dialysisDependent = document.getElementById("ckdDialysis")?.checked === true;
    let result = dialysisDependent
      ? "<strong>HIGH PRIORITY — PANCREATITIS RISK:</strong> TG &gt;4.5 mmol/L in a dialysis-dependent patient requires individualised renal / lipid specialist assessment. Do not use this aid to initiate fenofibrate; relevant Singapore product information lists severe chronic kidney disease as a contraindication; dialysis-dependent patients require separate renal / lipid specialist review."
      : "<strong>HIGH PRIORITY — PANCREATITIS RISK:</strong> TG &gt;4.5 mmol/L. After addressing reversible secondary causes and lifestyle factors, ACE advises considering a fibrate to reduce pancreatitis risk.";
    if (fastingStatus === "non-fasting") {
      result += "<br><br><strong>Non-fasting sample:</strong> MOH permits non-fasting lipid profiles for initial screening and does not change thresholds. If the TG result's validity is uncertain, consider a fasting repeat, particularly before pharmacotherapy. Do not delay urgent assessment for very high TG or concerning symptoms.";
    } else if (fastingStatus !== "fasting") {
      result += "<br><br><strong>Fasting status not recorded:</strong> Verify the sample status. If uncertain and the result's validity is in doubt, consider a fasting repeat, particularly before pharmacotherapy. Do not delay urgent assessment for very high TG or concerning symptoms.";
    }
    if (tgDecision.stage === "severe") {
      result += "<br><br><strong>Severe hypertriglyceridaemia (≥10 mmol/L):</strong> Specialist assessment is generally warranted. Do not use this tool to select or delay urgent management.";
      if (dialysisDependent) result += " Dialysis-dependent CKD: do not initiate fenofibrate through this aid; arrange renal / lipid specialist assessment.";
      if (tg > 10) result += " The Healthier SG Lipid Disorders protocol also recommends considering endocrinology referral when TG is >10 mmol/L.";
      renderDecision(result);
      return;
    }
    if (priorPancreatitis) result += "<br><br><strong>Previous pancreatitis:</strong> Higher recurrence concern; consider prompt specialist assessment and individualise the treatment threshold.";
    if (secondaryReviewed) result += "<br><br><strong>Referral consideration:</strong> If TG remains &gt;4.5 mmol/L despite dietary changes and maximum tolerated drug therapy, consider endocrinology referral under the current Healthier SG Lipid Disorders protocol.";
    if (tgDecision.stage === "dialysis") {
      result += "<br><br><strong>Dialysis-dependent CKD:</strong> Do not use this CrCl workflow to authorise fenofibrate. ACE Supplement 1 lists fenofibrate as contraindicated at CrCl &lt;30 mL/min, and relevant Singapore product information lists severe chronic kidney disease as a contraindication. Do not initiate fenofibrate through this aid; arrange renal / lipid specialist review for severe hypertriglyceridaemia.";
      renderDecision(result);
      return;
    }
    if (tgDecision.stage === "secondary-review") {
      result += "<br><br><strong>Next step:</strong> Assess and address secondary causes and lifestyle factors before deciding whether to initiate a fibrate.";
      renderDecision(result);
      return;
    }
    if (tgDecision.stage === "fibrate-decision") {
      result += "<br><br><strong>Clinical decision:</strong> You may proceed with fenofibrate after considering patient-specific benefits, risks and preferences, or defer pharmacotherapy and continue lifestyle / secondary-cause management. Select “Proceed with fenofibrate initiation” above to open the CrCl assessment and renal-dose guidance.";
      renderDecision(result);
      return;
    }
    result += "<br><br><strong>Product-specific contraindication check before prescribing:</strong> Verify the current Singapore package insert for the exact formulation. For Trolate 100 mg specifically, listed contraindications include pregnancy or lactation, hepatic insufficiency (including biliary cirrhosis or unexplained persistent liver-function abnormality), known gallbladder disease, severe chronic kidney disease, chronic or acute pancreatitis (except acute pancreatitis due to severe hypertriglyceridaemia), known fibrate / ketoprofen photoallergy or phototoxicity, and hypersensitivity. Do not assume this list or dosing applies unchanged to other fenofibrate formulations.";
    result += "<br><br><strong>Fenofibrate monitoring:</strong> ACE Supplement 1 advises periodic monitoring of serum transaminases and consideration of renal-function monitoring in patients at risk of renal impairment. The cited guidance does not specify a universal testing interval; use clinical context and the exact product information.";
    if (tgDecision.stage === "crcl-unassessed") {
      result += "<br><br><strong>Renal function not assessed in this tool:</strong> CrCl is optional and does not block this pathway. Fenofibrate formulation and dose must be checked against current renal function, the exact Singapore product information and local formulary before prescribing. If renal impairment is known or suspected, assess renal function first.";
      result += "<br><br><strong>Standard capsule option:</strong> Fenofibrate 100 mg capsule (e.g. Trolate / Trolip) is a commonly available Singapore formulation. For Trolate 100 mg, the Singapore product information lists an initial dose of 100 mg three times daily with meals or 300 mg/day as a single dose. Follow the exact brand product information and institutional formulary; do not assume all 100 mg capsules share the same regimen. CrCl remains unassessed here, so check renal function before prescribing if impairment is known or suspected.";
      result += "<br><br><strong>Other formulations (not dose-equivalent):</strong> ACE Supplement 1 also lists a 145 mg nanoparticle tablet once daily or micronised 160 mg tablet once daily with food. Verify the exact product information; do not assume renal suitability when CrCl is unknown.";
      result += "<br><br><strong>Follow-up after initiation:</strong> Reassess serum lipid values after several months (for example, around 3 months); if response is inadequate, reconsider treatment. Review renal function during treatment, especially in CKD or patients at risk, and follow the exact product insert (for EP-Feno 145 mg, discontinue if CrCl falls persistently below 30 mL/min). Counsel the patient to report unexplained muscle pain, tenderness or weakness promptly. Check CK when muscle symptoms or other clinical indications arise; do not interpret this as a requirement for routine serial CK testing in every patient. In patients with chronic liver disease and transaminases below 3 times ULN, Healthier SG advises a lower starting dose and careful transaminase and CK monitoring after commencement.";
      if (onStatin) result += "<br><br><strong>Concomitant statin — ACE guidance:</strong> If a fibrate is required with a statin, fenofibrate is preferred over gemfibrozil because it has a lower risk of severe myopathy from drug interactions. Monitor for signs and symptoms of myopathy; ACE Recommendation 8 also requires liver-function monitoring for the combination due to hepatotoxicity risk; review the need for fenofibrate and consider reducing or stopping it if clinically appropriate. ACE advises using the exact product-specific prescribing information for the fenofibrate dose. Check the selected statin and dose against current product information. If rosuvastatin is used with fenofibrate, ACE Supplement 1 Table 3 specifies a maximum rosuvastatin dose of 10 mg daily.";
      renderDecision(result);
      return;
    }
    if (tgDecision.stage === "crcl-invalid") {
      renderDecision(result + "<br><br><strong>Invalid CrCl:</strong> Enter a valid Cockcroft–Gault CrCl between 1 and 250 mL/min.");
      return;
    }
    if (tgDecision.stage === "crcl-lt30") {
      result += "<br><br><strong>Fenofibrate contraindicated: CrCl &lt;30 mL/min.</strong> Do not start fenofibrate. Seek specialist advice for severe hypertriglyceridaemia.";
      renderDecision(result);
      return;
    }
    if (tgDecision.stage === "crcl-30to59") {
      result += "<br><br><strong>Renal impairment (CrCl 30–59 mL/min):</strong> ACE Supplement 1 advises starting with a 100 mg standard capsule if available. The Singapore product inserts for EP-Feno 145 mg and Lipanthyl Penta 145 mg state that these products are not recommended in CrCl 30–59 mL/min if a low-dose formulation (100 mg standard or 67 mg micronised capsule) is unavailable. Check the exact product insert for other formulations; do not assume the same restriction or dose applies across products.";
    } else {
      result += "<br><br><strong>CrCl ≥60 mL/min — standard capsule option:</strong> Fenofibrate 100 mg capsule (e.g. Trolate / Trolip) is a commonly available Singapore formulation. For Trolate 100 mg, the Singapore product information lists an initial dose of 100 mg three times daily with meals or 300 mg/day as a single dose. Follow the exact brand product information and institutional formulary; other 100 mg products may have different instructions. ACE Supplement 1 also lists 145 mg nanoparticle tablet once daily or micronised 160 mg tablet once daily with food. These formulations are not dose-equivalent.";
    }
    result += "<br><br><strong>Follow-up after initiation:</strong> Reassess serum lipid values after several months (for example, around 3 months); if response is inadequate, reconsider treatment. Review renal function during treatment, especially in CKD or patients at risk, and follow the exact product insert (for EP-Feno 145 mg, discontinue if CrCl falls persistently below 30 mL/min). Counsel the patient to report unexplained muscle pain, tenderness or weakness promptly. Check CK when muscle symptoms or other clinical indications arise; do not interpret this as a requirement for routine serial CK testing in every patient. In patients with chronic liver disease and transaminases below 3 times ULN, Healthier SG advises a lower starting dose and careful transaminase and CK monitoring after commencement.";
    if (onStatin) {
      result += "<br><br><strong>Concomitant statin — ACE guidance:</strong> If a fibrate is required with a statin, fenofibrate is preferred over gemfibrozil because it has a lower risk of severe myopathy from drug interactions. Monitor for signs and symptoms of myopathy; ACE Recommendation 8 also requires liver-function monitoring for the combination due to hepatotoxicity risk; review the need for fenofibrate and consider reducing or stopping it if clinically appropriate. ACE advises using the exact product-specific prescribing information for the fenofibrate dose. Check the selected statin and dose against current product information. If rosuvastatin is used with fenofibrate, ACE Supplement 1 Table 3 specifies a maximum rosuvastatin dose of 10 mg daily.";
    }
    renderDecision(result);
  }
  function updateCurrentStatinDoseOptions() {
    const statin = document.getElementById("currentStatin").value;
    const wrap = document.getElementById("currentStatinDoseWrap");
    const dose = document.getElementById("currentStatinDose");
    const choices = CurrentStatinDoseOptions.getOptions(statin);
    dose.innerHTML = '<option value="">Select dose…</option>' + choices.map(value => '<option value="' + value + '">' + value + '</option>').join("");
    dose.value = "";
    wrap.hidden = choices.length === 0;
  }

  function updatePrimaryMedicationActionHighlight(pathway) {
    const box = document.getElementById("rxActionHighlight");
    if (!box) return;
    box.dataset.pathway = pathway || "";
    const decisionCard = document.getElementById("ldlDecisionCard");
    const decision = document.getElementById("ldlDecisionOutput");
    const strategy = document.getElementById("treatmentStrategyOutput");
    const selectedDrug = document.getElementById("treatmentMedication")?.value || "";
    const selectedDose = document.getElementById("treatmentDose")?.value || "";
    let source = strategy?.innerHTML.trim() || "";
    const fhPathway = ["FH", "Possible / suspected FH"].includes(pathway);
    const untreated = ldlTreatmentStatus === "untreated";

    // Give an actionable default for untreated FH rather than repeating generic
    // guideline prose. A clinician's explicit drug + dose selection takes priority.
    if (untreated && fhPathway && source.includes("Offer or initiate the statin intensity specified")) {
      const selectedLabel = (typeof STATIN_LABELS !== "undefined" && STATIN_LABELS[selectedDrug]) || selectedDrug;
      const selectedRegimen = selectedDrug && selectedDose
        ? "Use the selected regimen: <strong>" + selectedLabel + " " + selectedDose.replace(/</g, "&lt;").replace(/>/g, "&gt;") + "</strong>, if appropriate after renal, interaction, contraindication and tolerability checks."
        : selectedDrug
          ? "The clinician has selected <strong>" + selectedLabel + "</strong>. Complete dose selection and the linked renal / interaction checks before confirming the exact regimen."
          : "A practical initial high-intensity option is <strong>atorvastatin 40 mg once daily</strong>, if appropriate after reviewing contraindications, interactions and tolerability.";
      source = "<strong>Recommended treatment:</strong> " + selectedRegimen + " Reassess LDL-C response and adherence. If LDL-C remains above the patient's individualised target despite a maximally tolerated statin, consider <strong>adding ezetimibe 10 mg once daily</strong>." + EZETIMIBE_SAFETY_NOTE;
    } else if (source) {
      // The treatment-decision engine already accounts for the current agent,
      // dose, ezetimibe use, treatment trial and renal / interaction constraints.
      // Preserve that patient-specific next step; never replace it with a generic
      // lower-dose statin suggestion.
    } else if (decisionCard && !decisionCard.hidden && decision?.innerHTML.trim()) {
      source = decision.innerHTML;
    }

    if (!source) { box.hidden = true; box.innerHTML = ""; return; }
    renderClinicalMessageAsText(box, "Recommended medication plan\n" + source);
    box.hidden = false;
  }

  function selectedOptionSummary(id) {
    const select = document.getElementById(id);
    if (!select || !select.value) return "Not selected";
    return select.selectedOptions?.[0]?.textContent || "Not selected";
  }

  function clearSupersededTreatmentProposal() {
    // The pure transition defines the cleared proposal state; this layer applies
    // it to controls and refreshes current-regimen safety guidance.
    const next = TreatmentProposalState.resolveSupersededTreatmentProposal();
    const medication = document.getElementById("treatmentMedication");
    const dose = document.getElementById("treatmentDose");
    if (medication) medication.value = next.medication;
    if (dose) dose.value = next.dose;

    const doseCard = document.getElementById("treatmentDoseCard");
    if (doseCard) doseCard.hidden = next.doseCardHidden;
    const asianCaution = document.getElementById("rosuAsianCaution");
    if (asianCaution) {
      asianCaution.hidden = next.asianCautionHidden;
      asianCaution.innerHTML = next.asianCautionHtml;
    }
    const summary = document.getElementById("selectedTreatmentSummary");
    const summaryText = document.getElementById("selectedTreatmentSummaryText");
    if (summary) summary.hidden = next.summaryHidden;
    if (summaryText) summaryText.textContent = next.summaryText;

    // Rebuild the safety panel against the recorded current regimen only.
    if (typeof updateTreatmentControls === "function") updateTreatmentControls();
  }

  function updateLdlTreatmentDecision(ldl, targetMmol, pathway, dialysisDependent, treatmentPill) {
    const decisionCard = document.getElementById("ldlDecisionCard");
    const decisionOutput = document.getElementById("ldlDecisionOutput");
    const decisionPill = document.getElementById("ldlDecisionPill");
    const therapyCard = document.getElementById("currentTherapyCard");
    const optionsCard = document.getElementById("treatmentOptionsCard");
    const strategy = document.getElementById("treatmentStrategyOutput");
    const validLdl = ldl !== null && Number.isFinite(ldl) && ldl >= 0.2 && ldl <= 20;
    const targetValid = targetMmol !== null && Number.isFinite(targetMmol);
    const statinRecommended = ["ASCVD", "FH", "Possible / suspected FH", "DM", "CKD", "SG-FRS >20%", "SG-FRS 10–20%", "LDL-C >4.9"].includes(pathway);
    const statinDiscussion = pathway === "SG-FRS 5–<10%" && treatmentPill === "Risk-benefit discussion";
    const lifestyleLed = pathway === "SG-FRS <5%" || (pathway === "SG-FRS 5–<10%" && !statinDiscussion);
    // A lifestyle-led pathway supersedes any earlier statin proposal. Clear only
    // the proposed medication/dose; the recorded current regimen is preserved.
    if (lifestyleLed) clearSupersededTreatmentProposal();
    strategy.innerHTML = "";
    decisionCard.hidden = true;
    therapyCard.hidden = ldlTreatmentStatus !== "treated";
    optionsCard.hidden = true;
    if (!validLdl || !ldlTreatmentStatus) {
      // The Step 2 risk-based recommendation must remain actionable even before
      // an LDL-C value / treatment-status entry. Do not make the statin shortlist
      // depend on the separate LDL-C target-response workflow.
      const initialIntensity = recommendedStatinIntensity(treatmentPill, pathway);
      if (!dialysisDependent && ldlTreatmentStatus !== "treated" && initialIntensity !== "none") {
        optionsCard.hidden = false;
        strategy.innerHTML = initialIntensity === "high"
          ? "<strong>Risk-based treatment option:</strong> The Step 2 pathway supports a high-intensity or maximally tolerated statin. Select an appropriate option after reviewing contraindications, interactions and patient preferences. Enter LDL-C separately to assess the treatment target."
          : /risk-benefit discussion/i.test(treatmentPill || "")
            ? "<strong>Shared decision-making:</strong> The Step 2 pathway supports discussing a moderate-intensity statin. If clinician and patient agree, select an option below. Enter LDL-C separately to assess the treatment target."
            : "<strong>Risk-based treatment option:</strong> The Step 2 pathway supports at least moderate-intensity statin therapy. Select an appropriate option after reviewing contraindications, interactions and patient preferences. Enter LDL-C separately to assess the treatment target.";
      }
      if (ldlTreatmentStatus === "treated") clearSupersededTreatmentProposal();
      return;
    }

    const aboveTarget = targetValid && ldl >= targetMmol;
    // For untreated patients, pharmacotherapy eligibility comes from the risk
    // pathway, not from whether LDL-C happens to be above the target value.
    // Keep the recommended shortlist visible while separately reporting LDL-C.
    if (!dialysisDependent && ldlTreatmentStatus === "untreated" && (statinRecommended || statinDiscussion)) {
      optionsCard.hidden = false;
      strategy.innerHTML = statinDiscussion
        ? "<strong>Shared decision-making:</strong> ACE supports an individualised risk-benefit discussion for borderline 10-year risk, particularly with Box A risk enhancers. If the patient and clinician agree to pharmacotherapy, consider a moderate-intensity statin; this is not an automatic treatment instruction."
        : "<strong>Risk-based treatment option:</strong> The Step 2 pathway supports the displayed statin intensity. LDL-C is assessed separately against the target below; being at or below target does not erase the risk-based treatment recommendation.";
    }
    if (dialysisDependent) {
      clearSupersededTreatmentProposal();
      decisionCard.hidden = false;
      decisionPill.textContent = "Individualise";
      decisionOutput.innerHTML = "<strong>Dialysis-dependent CKD:</strong> Do not use the usual LDL-C target as an automatic initiation or intensification trigger. Individualise continuation or initiation with renal / cardiovascular specialist input.";
      return;
    }
    if (!targetValid) {
      decisionCard.hidden = false;
      decisionPill.textContent = "Target pending";
      decisionOutput.innerHTML = "<strong>Target not yet assigned:</strong> Complete the risk assessment and any FH-specific target assessment before interpreting LDL-C or selecting treatment.";
      if (ldlTreatmentStatus === "treated") clearSupersededTreatmentProposal();
      return;
    }
    if (!aboveTarget) {
      decisionCard.hidden = false;
      decisionPill.textContent = "Below target";
      if (ldlTreatmentStatus === "treated") {
        clearSupersededTreatmentProposal();
        decisionOutput.innerHTML = "<strong>LDL-C is below the recommended target.</strong> Continue the current tolerated regimen and reinforce adherence and lifestyle measures. Reassess according to clinical context and after any treatment change.";
      } else {
        decisionOutput.innerHTML = "<strong>LDL-C is below the target.</strong> This result alone does not determine whether pharmacotherapy is indicated. Follow the Step 2 risk-based recommendation: initiate / offer treatment when the pathway recommends it, or use shared decision-making and lifestyle follow-up where treatment is discretionary.";
      }
      return;
    }

    decisionCard.hidden = false;
    decisionPill.textContent = ldl === targetMmol ? "At target threshold" : "Above target";
    if (ldlTreatmentStatus === "untreated") {
      decisionOutput.innerHTML = ldl === targetMmol
        ? "<strong>LDL-C is exactly at the target threshold; the goal is below this value.</strong> Interpret this alongside the Step 2 pharmacotherapy recommendation; an LDL-C target is not, by itself, an automatic statin indication."
        : "<strong>LDL-C is above the displayed target.</strong> Interpret this alongside the Step 2 pharmacotherapy recommendation; an LDL-C target is not, by itself, an automatic statin indication.";
      if (lifestyleLed) {
        optionsCard.hidden = false;
        strategy.innerHTML = pathway === "SG-FRS <5%" && ldl > 4.1
          ? "<strong>Lifestyle and review:</strong> ACE generally does not recommend statins at low 10-year risk. If LDL-C remains >4.1 mmol/L despite intensive lifestyle changes, consider an individualised risk-benefit discussion. The displayed <3.4 mmol/L value is an ideal level for shared decision-making, not an automatic drug-treatment threshold."
          : "<strong>Lifestyle and review:</strong> Pharmacotherapy is not routinely indicated solely because LDL-C is above the ideal reference level in this risk group. Optimise lifestyle and reassess; individualise if additional risk factors or persistent marked LDL-C elevation are present.";
        return;
      }
      if (statinDiscussion) {
        optionsCard.hidden = false;
        strategy.innerHTML = "<strong>Shared decision-making:</strong> ACE supports an individualised risk-benefit discussion for borderline 10-year risk, particularly with risk enhancers. If the patient and clinician agree to pharmacotherapy, consider a moderate-intensity statin; this is not an automatic treatment instruction.";
        return;
      }
      if (statinRecommended) {
        optionsCard.hidden = false;
        strategy.innerHTML = "<strong>Suggested next step:</strong> Offer or initiate the statin intensity specified by the Step 2 pathway, after reviewing secondary causes, contraindications, interactions and patient preferences. For ASCVD or FH, use a high-intensity or maximally tolerated statin; add ezetimibe when indicated and needed to achieve the agreed goal.";
        return;
      }
      optionsCard.hidden = false;
      strategy.innerHTML = "<strong>Clinical review:</strong> Follow the Step 2 pathway and individualise whether pharmacotherapy is indicated. Do not initiate treatment solely to achieve an ideal LDL-C value.";
      return;
    }

    if (lifestyleLed && !statinRecommended) {
      optionsCard.hidden = false;
      decisionOutput.innerHTML = ldl === targetMmol
        ? "<strong>LDL-C is exactly at the ideal reference threshold (the displayed goal is below this value), but the risk pathway does not automatically call for statin intensification.</strong> Review lifestyle, adherence and the patient's overall risk; consider a risk-benefit discussion if LDL-C remains persistently elevated or risk enhancers are present."
        : "<strong>LDL-C is above the ideal reference level, but the risk pathway does not automatically call for statin intensification.</strong> Review lifestyle, adherence and the patient's overall risk; consider a risk-benefit discussion if LDL-C remains persistently elevated or risk enhancers are present.";
      strategy.innerHTML = "<strong>Suggested next step:</strong> Do not automatically increase medication to reach an ideal LDL-C value. Individualise treatment according to the risk pathway and patient preference.";
      return;
    }

    therapyCard.hidden = false;
    const duration = currentTherapyDuration;
    const statin = document.getElementById("currentStatin").value;
    const doseText = document.getElementById("currentStatinDose").value;
    const ezetimibe = document.getElementById("currentEzetimibe").checked;
    if (duration !== "adequate") {
      clearSupersededTreatmentProposal();
      decisionOutput.innerHTML = "<strong>LDL-C is above target, but an adequate treatment trial has not been confirmed.</strong> First verify the prescribed regimen, adherence, administration, tolerability and recent dose changes. Address barriers and repeat the lipid profile after a stable trial before routine escalation, unless the clinical situation warrants earlier specialist-led action.";
      document.getElementById("currentTherapyPrompt").textContent = "Select “Yes — adequate trial” only if the regimen has been stable for at least 4 weeks, adherence is reasonable and the LDL-C measurement was taken after the change. This is an operational app definition, not a minimum interval mandated by ACE.";
      return;
    }
    if (!statin) {
      decisionOutput.innerHTML = "<strong>Current statin regimen not specified.</strong> Select the current statin and dose, or choose “No statin / unable to tolerate”, before the app can suggest an optimisation step.";
      return;
    }

    const maxima = { atorvastatin: 80, rosuvastatin: 40, simvastatin: 40, pravastatin: 40, pitavastatin: 4, lovastatin: 80 };
    const names = { atorvastatin: "atorvastatin", rosuvastatin: "rosuvastatin", simvastatin: "simvastatin", pravastatin: "pravastatin", pitavastatin: "pitavastatin", lovastatin: "lovastatin" };
    const currentDose = Number.parseFloat(doseText);
    const selectedInteractionMedicines = typeof document.querySelectorAll === "function"
      ? Array.from(document.querySelectorAll("#interactionMedicines input:checked")).map((input) => input.value)
      : [];
    if (document.getElementById("tgStartFibrate")?.checked === true &&
        !selectedInteractionMedicines.includes("fenofibrate")) selectedInteractionMedicines.push("fenofibrate");
    const interactionRule = typeof getStatinInteractionDoseRule === "function"
      ? getStatinInteractionDoseRule(statin, selectedInteractionMedicines)
      : { blocked: false, maxDoseMg: null, notes: [] };
    const highIntensityNotTolerated = document.getElementById("currentHighIntensityNotTolerated").checked;
    const renalBand = typeof state !== "undefined" ? state.crclBand : null;
    const renalCrcl = typeof state !== "undefined" ? state.crcl : null;
    const pitavastatinRenalBand = statin === "pitavastatin" ? getPitavastatinCrclBand(renalCrcl, typeof state !== "undefined" ? state.crclExact : null) : "unassessed";
    let maxDose = maxima[statin];
    let safetyCeiling = maxDose;
    if (statin === "rosuvastatin") {
      if (renalBand === "lt30" || renalBand === "30to59") {
        // CrCl <30 is handled as a contraindication above; CrCl 30–59 has a
        // maximum of 20 mg/day. A known renal band therefore caps escalation.
        maxDose = 20;
        safetyCeiling = 20;
      } else {
        // The ACE high-intensity range is 20–40 mg/day. When CrCl is
        // unassessed, retain the usual option with a visible verification caveat.
        // Asian-patient doses above 20 mg require separate individualisation.
        maxDose = 40;
        safetyCeiling = 40;
      }
    }
    if (statin === "pitavastatin") {
      if (pitavastatinRenalBand === "unassessed" || pitavastatinRenalBand === "invalid") {
        // Continue the usual clinician-selected titration pathway. Missing CrCl
        // is surfaced as a caveat in the recommendation, not used as a blocker.
      }
      if (pitavastatinRenalBand === "15to60") {
        maxDose = 2;
        safetyCeiling = 2;
      }
    }
    const pitavastatinCrclUnassessed = statin === "pitavastatin" && (pitavastatinRenalBand === "unassessed" || pitavastatinRenalBand === "invalid");
    const pitavastatinCrclOutsideAceBand = statin === "pitavastatin" && pitavastatinRenalBand === "lt15";
    if (statin === "none") {
      if (ezetimibe) {
        decisionOutput.innerHTML = "<strong>Ezetimibe monotherapy is recorded; this is not the same as no lipid-lowering therapy.</strong> ACE reserves ezetimibe monotherapy for a minority unable to tolerate even the lowest statin dose, after systematic assessment. Confirm the statin history, adherence and tolerability before deciding the next step.";
        strategy.innerHTML = "<strong>Suggested next step:</strong> Confirm whether complete statin intolerance is established. ACE defines this as significant symptoms or abnormal laboratory markers with at least two different statins, resolving when treatment is stopped and recurring on rechallenge, and not explained by drug interactions or secondary causes. Consider a lower dose, a different statin or non-daily atorvastatin / rosuvastatin where clinically appropriate. Only if the patient remains unable to tolerate even the lowest statin dose, consider ezetimibe 10 mg once daily as monotherapy, provided ezetimibe is suitable for the patient; this is an ACE-supported alternative for a minority of patients. For ASCVD / FH or persistent above-target LDL-C, consider specialist / shared-care review for further non-statin options; do not automatically apply statin titration or PCSK9 thresholds to ezetimibe monotherapy.";
      } else {
        decisionOutput.innerHTML = "<strong>LDL-C remains above target on an adequate trial.</strong> Current therapy is recorded as no lipid-lowering medication. Confirm whether this reflects intolerance, contraindication or a treatment decision before choosing the next step.";
        strategy.innerHTML = "<strong>Suggested next step:</strong> First establish why no statin is recorded. If there is no contraindication or prior intolerance, consider initiating an appropriate statin. If intolerance is suspected, systematically assess significant symptoms or abnormal laboratory markers across at least two different statins; check that they resolve when treatment is stopped and recur on rechallenge, and exclude drug interactions and secondary causes. Consider a lower dose, a different statin or non-daily atorvastatin / rosuvastatin where clinically appropriate. If complete intolerance is confirmed despite these measures, consider ezetimibe 10 mg once daily as monotherapy only if ezetimibe is suitable; ACE reserves this for a minority unable to tolerate even the lowest statin dose. If statin use is withheld because of a separate contraindication or precaution, do not assume this is statin intolerance or that ezetimibe is automatically suitable; review the specific contraindication and individualise non-statin treatment, with specialist / shared-care advice for ASCVD or FH.";
      }
      optionsCard.hidden = false;
      return;
    }
    if (!Number.isFinite(currentDose)) {
      decisionOutput.innerHTML = "<strong>Current statin dose is missing.</strong> Select the current daily dose before the app suggests titration or add-on treatment.";
      return;
    }
    if (statin === "rosuvastatin" && renalBand === "lt30") {
      decisionOutput.innerHTML = "<strong>Rosuvastatin is contraindicated at CrCl &lt;30 mL/min (ACE Supplement 1).</strong> Do not follow the routine rosuvastatin titration pathway. Promptly review the current regimen with the prescriber / renal or lipid specialist and select an alternative only after checking its renal dosing and current Singapore product information. No rosuvastatin dose options are offered.";
      strategy.innerHTML = "<strong>Safety review required:</strong> Do not increase rosuvastatin. Review the contraindicated current regimen and an appropriate alternative with the prescriber / specialist.";
      optionsCard.hidden = false;
      return;
    }
    if (statin === "pitavastatin" && pitavastatinRenalBand === "15to60" && currentDose > 2) {
      decisionOutput.innerHTML = "<strong>Pitavastatin dose exceeds the ACE renal maximum.</strong> At CrCl 15–60 mL/min, ACE Supplement 1 specifies an initial dose of 1 mg/day and a maximum of 2 mg/day. Review and correct the recorded 4 mg regimen before further titration.";
      strategy.innerHTML = "<strong>Safety review required:</strong> Do not automatically continue or escalate pitavastatin above 2 mg/day at this CrCl. Review the current regimen and consider an appropriate alternative or add-on therapy after correction.";
      optionsCard.hidden = false;
      return;
    }
    if (pitavastatinCrclOutsideAceBand) {
      decisionOutput.innerHTML = "<strong>Pitavastatin dose selection requires renal review.</strong> CrCl below 15 mL/min is outside the ACE Supplement 1 dosing band; this is not itself a contraindication. The Singapore product information provides no dosing recommendation for eGFR below 15 mL/min/1.73m² in patients not receiving haemodialysis. Confirm eGFR and dialysis modality; do not infer eGFR from Cockcroft–Gault CrCl.";
      strategy.innerHTML = "<strong>Suggested next step:</strong> Select the review-only option, confirm eGFR and dialysis modality, and check the exact product information with renal / lipid specialist or pharmacy input. Do not select a pitavastatin dose based on CrCl below 15 alone.";
      optionsCard.hidden = false;
      return;
    }
    if (interactionRule.blocked) {
      const interactionDetails = interactionRule.notes.join(" ");
      decisionOutput.innerHTML = "<strong>ACE interaction review required:</strong> " + (interactionDetails || "The selected statin–medicine combination is listed as avoid / contraindicated in ACE Supplement 1.") + " Do not follow the routine titration pathway while this combination is selected; review an alternative statin or temporary interruption as appropriate.";
      strategy.innerHTML = "<strong>Safety review required:</strong> Resolve the selected statin–medicine interaction before continuing the optimisation pathway. The treatment selector remains available for review of alternatives.";
      optionsCard.hidden = false;
      return;
    }
    // Missing or invalid CrCl does not suspend the clinician-selected optimisation pathway.
    // The renal context is displayed beside the regimen; known numeric restrictions
    // are enforced above, while unassessed renal status remains a visible caveat.
    if (statin === "lovastatin" && renalBand === "lt30" && (currentDose > 20 || currentDose * 2 > 20)) {
      decisionOutput.innerHTML = currentDose > 20
        ? "<strong>Lovastatin renal caution:</strong> The current dose is above 20 mg/day and ACE advises caution at CrCl &lt;30 mL/min. This is not an absolute contraindication; review myopathy risk, interacting medicines and the individual benefit-risk before continuing or changing the dose."
        : "<strong>Lovastatin renal caution:</strong> Increasing above 20 mg/day at CrCl &lt;30 mL/min requires caution under ACE Supplement 1. This is not an absolute contraindication; review myopathy risk, interacting medicines and the individual benefit-risk before considering escalation.";
      strategy.innerHTML = ezetimibe
        ? "<strong>Suggested next step:</strong> Do not automatically increase lovastatin above 20 mg/day in this renal setting. Review the current regimen and consider specialist / pharmacy input or other LDL-lowering options as clinically appropriate."
        : "<strong>Suggested next step:</strong> Do not automatically increase lovastatin above 20 mg/day in this renal setting. Review myopathy risk and interactions; consider ezetimibe or specialist / pharmacy input as clinically appropriate.";
      optionsCard.hidden = false;
      return;
    }
    if (interactionRule.maxDoseMg !== null) {
      maxDose = Math.min(maxDose, interactionRule.maxDoseMg);
      safetyCeiling = Math.min(safetyCeiling, interactionRule.maxDoseMg);
      if (currentDose > interactionRule.maxDoseMg) {
        decisionOutput.innerHTML = "<strong>DOSE LIMIT EXCEEDED: current dose exceeds an ACE interaction-specific maximum of " + interactionRule.maxDoseMg + " mg/day (interaction-related maximum).</strong> " + interactionRule.notes.join(" ") + " Review and correct the recorded regimen before further titration.";
        strategy.innerHTML = "<strong>Safety review required:</strong> Do not automatically continue or increase a dose above the interaction-specific maximum. Review an alternative statin or dose with the prescriber / pharmacist.";
        optionsCard.hidden = false;
        return;
      }
    }
    const interactionCautionNote = interactionRule.maxDoseMg === null
      ? interactionRule.notes.find((note) => /avoid|consider lower doses|consider limiting/i.test(note))
      : null;
    if (interactionCautionNote) {
      const limitMatch = interactionCautionNote.match(/consider limiting .*? to (\d+(?:\.\d+)?) mg/i);
      const considerationCeiling = limitMatch ? Number(limitMatch[1]) : null;
      const proposedDose = currentDose * 2;
      const wouldExceedConsideration = considerationCeiling === null || currentDose > considerationCeiling || proposedDose > considerationCeiling;
      if (wouldExceedConsideration) {
        const avoidAdvice = /avoid/i.test(interactionCautionNote);
        decisionOutput.innerHTML = avoidAdvice
          ? "<strong>ACE interaction warning:</strong> " + interactionCautionNote + " ACE advises avoiding this combination where possible. Automatic titration is paused pending clinician review; the selector remains available for clinician review only, not as an endorsement to co-prescribe."
          : "<strong>ACE interaction caution:</strong> " + interactionCautionNote + (considerationCeiling !== null
            ? " Automatic escalation above " + considerationCeiling + " mg/day is withheld. This is a consideration, not a formal dose cap or contraindication."
            : " Automatic escalation is paused pending clinician review. This is not a hard dose cap or software contraindication.");
        strategy.innerHTML = "<strong>Suggested next step:</strong> Review the selected interaction, myopathy risk and patient-specific benefit–risk before increasing this statin. Consider an alternative statin or add-on therapy as appropriate; dose options remain available for clinician review.";
        optionsCard.hidden = false;
        return;
      }
    }
    const establishedSimvastatin80 = statin === "simvastatin" && currentDose === 80;
    const simvastatinEzetimibeCaution = statin === "simvastatin" && currentDose > 20
      ? " If eGFR &lt;60 mL/min/1.73m² and simvastatin is used with ezetimibe, ACE advises caution with doses &gt;20 mg/day. eGFR is not captured here; do not infer it from Cockcroft–Gault CrCl."
      : "";
    if (currentDose > safetyCeiling && !establishedSimvastatin80) {
      optionsCard.hidden = false;
      if (statin === "rosuvastatin" && renalBand === "30to59") {
        decisionOutput.innerHTML = "<strong>Rosuvastatin dose exceeds the ACE renal cap.</strong> At CrCl 30–59 mL/min, do not use doses above 20 mg/day. A recorded 40 mg regimen requires prompt prescriber review and dose correction; do not follow the routine titration pathway.";
      } else if (statin === "rosuvastatin") {
        decisionOutput.innerHTML = "<strong>Recorded rosuvastatin dose is above the range supported by this aid.</strong> ACE Table 1 lists 20–40 mg as high-intensity; for Asian patients, doses above 20 mg require caution and specialist-led individualisation. Verify the indication, renal function, interactions and current Singapore product information.";
      } else {
        decisionOutput.innerHTML = "<strong>Recorded dose is above this tool's routine dose ceiling.</strong> Do not use the automatic escalation suggestion. Verify the current Singapore product information, renal function, interactions and tolerability before changing therapy.";
      }
      strategy.innerHTML = "<strong>Safety review required:</strong> Resolve the recorded dose / safety discrepancy before adding or increasing medication.";
      return;
    }
    if (establishedSimvastatin80) {
      decisionOutput.innerHTML = "<strong>Existing simvastatin 80 mg regimen — restricted long-term-use exception.</strong> ACE does not recommend this dose for initiation; retain it only if the patient has taken it long-term without evidence of myopathy. Verify duration, myopathy history and interacting medicines. Do not initiate or titrate to 80 mg.";
      strategy.innerHTML = (ezetimibe
        ? "<strong>Suggested next step:</strong> Do not increase simvastatin. If LDL-C remains above target, review adherence, interactions and tolerability, then consider specialist-guided additional LDL-lowering therapy."
        : "<strong>Suggested next step:</strong> Do not increase simvastatin. If LDL-C remains above target and no contraindication exists, consider adding ezetimibe 10 mg once daily after reviewing adherence, interactions and tolerability.") + simvastatinEzetimibeCaution;
      decisionOutput.innerHTML += simvastatinEzetimibeCaution;
      optionsCard.hidden = false;
      return;
    }
    const highIntensityRequiredByPathway = /maximally tolerated|high-intensity/i.test(treatmentPill || "");
    if (statin === "simvastatin" && ezetimibe && (currentDose > 20 || currentDose * 2 > 20) && !highIntensityRequiredByPathway) {
      decisionOutput.innerHTML = "<strong>ACE conditional caution:</strong> If eGFR &lt;60 mL/min/1.73m² and simvastatin is used with ezetimibe, use caution with simvastatin doses &gt;20 mg/day. eGFR is not captured here and must not be inferred from Cockcroft–Gault CrCl. Confirm eGFR before automatically increasing above 20 mg/day. This is a conditional caution, not a hard dose cap or contraindication.";
      strategy.innerHTML = "<strong>Suggested next step:</strong> Confirm eGFR and review myopathy risk before increasing simvastatin above 20 mg/day. The dose selector remains available for clinician review; consider an alternative statin or add-on therapy as appropriate.";
      optionsCard.hidden = false;
      return;
    }
    if (!highIntensityRequiredByPathway) {
      // Do not automatically escalate atorvastatin or rosuvastatin beyond
      // moderate-intensity doses when ACE recommends at least / moderate intensity.
      const moderateIntensityCeilings = {
        atorvastatin: 20, rosuvastatin: 10, simvastatin: 40,
        pravastatin: 40, pitavastatin: 4, lovastatin: 80
      };
      maxDose = Math.min(maxDose, moderateIntensityCeilings[statin] ?? maxDose);
    }
    if (highIntensityNotTolerated && highIntensityRequiredByPathway) maxDose = currentDose;
    const highIntensityRequired = highIntensityRequiredByPathway && !highIntensityNotTolerated;
    const currentHighIntensity = (statin === "atorvastatin" && currentDose >= 40) || (statin === "rosuvastatin" && currentDose >= 20);
    if (highIntensityRequired && !currentHighIntensity) {
      if (statin === "atorvastatin" && currentDose < 40 && maxDose >= 40) {
        strategy.innerHTML = "<strong>Suggested next step:</strong> Consider increasing atorvastatin to 40 mg once daily to reach a high-intensity regimen, if tolerated and appropriate. Reassess LDL-C response before further escalation.";
      } else if (statin === "rosuvastatin" && currentDose < 20 && maxDose >= 20) {
        strategy.innerHTML = "<strong>Suggested next step:</strong> Consider titrating rosuvastatin to 20 mg once daily if renal function, ethnicity-specific guidance and tolerability permit. Reassess LDL-C response.";
      } else {
        const highIntensityThreshold = statin === "atorvastatin" ? 40 : statin === "rosuvastatin" ? 20 : null;
        const interactionLimitsHighIntensity = highIntensityThreshold !== null && interactionRule.maxDoseMg !== null && interactionRule.maxDoseMg < highIntensityThreshold;
        strategy.innerHTML = interactionLimitsHighIntensity
          ? "<strong>Suggested next step:</strong> The selected interaction limits the current statin below the high-intensity range. Consider an alternative high-intensity statin with a suitable interaction profile or specialist review; verify renal and local product restrictions before selecting an alternative."
          : "<strong>Suggested next step:</strong> The recorded statin is not a high-intensity option at this dose. If higher-intensity therapy is required and tolerated, consider an alternative high-intensity statin with a suitable interaction profile, subject to renal and local product restrictions.";
      }
      strategy.innerHTML += " A same-intensity alternative statin is also a valid option from the selector (or a higher-intensity option when required by the pathway), if clinically appropriate. Lower-intensity substitutions are not offered.";
      optionsCard.hidden = false;
      decisionOutput.innerHTML = "<strong>The current regimen may not yet meet the intensity recommended for this risk pathway.</strong> Optimise to a high-intensity or maximally tolerated statin, where appropriate, before treating the regimen as maximised.";
      return;
    }
    if (currentDose < maxDose) {
      const nextDose = statin === "pravastatin" && currentDose < 40
        ? Math.min(maxDose, 40)
        : Math.min(maxDose, currentDose * 2);
      strategy.innerHTML = ezetimibe
        ? "<strong>Suggested next step:</strong> Ezetimibe is already in use. Consider optimising the current statin to the maximally tolerated / guideline-appropriate dose before considering further escalation."
        : "<strong>Suggested next step:</strong> Consider increasing " + names[statin] + " from " + currentDose + " mg to " + nextDose + " mg daily, if tolerated and appropriate. Recheck LDL-C after the dose change; add ezetimibe if the target remains unmet.";
      strategy.innerHTML += " A same-intensity alternative statin is also a valid option from the selector (or a higher-intensity option when required by the pathway), if clinically appropriate. Lower-intensity substitutions are not offered.";
      if (statin === "rosuvastatin" && nextDose > 20) {
        const asianPatient = ["Chinese", "Malay", "Indian"].includes(state?.ethnicity);
        if (asianPatient) strategy.innerHTML += " <strong>Asian-patient caution:</strong> ACE advises an initial dose of 5 mg/day and routine maintenance up to 20 mg/day. A dose above 20 mg/day requires caution and specialist-led individualisation.";
        if (!renalBand) strategy.innerHTML += " <strong>Renal caveat:</strong> CrCl has not been assessed; this option is shown at clinician discretion without applying a renal restriction. Verify renal function before prescribing where relevant (CrCl 30–59 mL/min: maximum 20 mg/day; CrCl <30 mL/min: contraindicated).";
      }
      optionsCard.hidden = false;
      decisionOutput.innerHTML = "<strong>LDL-C remains above target despite treatment.</strong> The recorded statin dose is below the app's usual dose ceiling. Check adherence, tolerability, renal / hepatic function and interactions before titration." + (pitavastatinCrclUnassessed ? " CrCl has not been entered, so renal-dose adjustment has not been assessed; ACE Supplement 1 limits pitavastatin to 2 mg/day at CrCl 15–60 mL/min." : "") + (pitavastatinCrclOutsideAceBand ? " CrCl below 15 mL/min is outside the ACE Supplement 1 dosing band, but is not stated as a pitavastatin contraindication. This recommendation is shown at clinician discretion without applying a CrCl-based dose cap. The Singapore product information uses GFR 15–29 mL/min/1.73m² and haemodialysis criteria; do not infer eGFR from CrCl. Verify the exact product and renal metric, with specialist / pharmacy input where appropriate." : "");
      return;
    }
    if (highIntensityNotTolerated && highIntensityRequiredByPathway && currentHighIntensity) {
      decisionOutput.innerHTML = "<strong>Documented high-intensity intolerance:</strong> The recorded atorvastatin / rosuvastatin dose is still high-intensity; do not describe it as the maximally tolerated regimen. Select a tolerated moderate-intensity dose or alternative statin before treating therapy as optimised.";
      strategy.innerHTML = ezetimibe
        ? "<strong>Suggested next step:</strong> Step down to a tolerated moderate-intensity statin and continue ezetimibe if appropriate. Reassess LDL-C response on the maximally tolerated combination; consider specialist review if the target remains unmet."
        : "<strong>Suggested next step:</strong> Step down to a tolerated moderate-intensity statin (a lower dose or an alternative statin). If LDL-C remains above target on the maximally tolerated statin, consider adding ezetimibe 10 mg once daily, if appropriate.";
      optionsCard.hidden = false;
      return;
    }
    if (!ezetimibe) {
      strategy.innerHTML = "<strong>Suggested next step:</strong> The recorded statin is already at the app's usual dose ceiling. Consider adding ezetimibe 10 mg once daily as the preferred next oral step, if appropriate, then reassess LDL-C response. If a change of statin is clinically preferred, an equivalent-intensity alternative (including rosuvastatin for a patient taking high-intensity atorvastatin) remains selectable; check renal function, interactions, ethnicity-specific cautions and local product information before switching." + EZETIMIBE_SAFETY_NOTE + simvastatinEzetimibeCaution;
      optionsCard.hidden = false;
      // Keep the equivalent-intensity alternative selector available at the statin ceiling.
      // Ezetimibe remains the preferred next oral step; the selector supports clinician choice.
      decisionOutput.innerHTML = "<strong>LDL-C remains above target on a high / maximum recorded statin dose.</strong> Check adherence and tolerability, then consider ezetimibe as the preferred next oral step. An equivalent-intensity alternative statin remains available for clinician selection." + EZETIMIBE_SAFETY_NOTE + simvastatinEzetimibeCaution;
      return;
    }

    const alternativeWrap = document.getElementById("treatmentMedicationWrap");
    if (alternativeWrap) alternativeWrap.hidden = true;
    const pcsk9Eligible = (pathway === "ASCVD" && ldl >= 1.8) || (pathway === "FH" && ldl >= 2.6);
    strategy.innerHTML = pcsk9Eligible
      ? "<strong>Specialist escalation:</strong> LDL-C remains above the ACE consideration threshold despite the recorded statin plus ezetimibe. Consider shared-care / lipid specialist review for suitability of a PCSK9 monoclonal antibody or inclisiran, taking clinical need, adherence, tolerability, cost and patient preference into account."
      : "<strong>Specialist review:</strong> LDL-C remains above target despite the recorded statin plus ezetimibe. Review adherence, secondary causes, statin tolerance and the accuracy of the recorded regimen. Consider specialist advice for further options; ACE's specific PCSK9 / inclisiran thresholds are defined for ASCVD and FH, not all risk groups.";
    optionsCard.hidden = true;
    clearSupersededTreatmentProposal();
    decisionOutput.innerHTML = pcsk9Eligible
      ? "<strong>LDL-C remains above target despite the recorded maximised oral regimen.</strong> The ACE guideline allows consideration of a PCSK9 monoclonal antibody or inclisiran for selected ASCVD / FH patients at the relevant LDL-C threshold. Arrange shared-care / lipid specialist review to assess suitability, access and clinical need; this is not an automatic prescription."
      : "<strong>LDL-C remains above target despite the recorded maximised oral regimen.</strong> Seek individualised specialist / shared-care lipid clinic advice where clinically appropriate. Do not extrapolate ASCVD / FH PCSK9 thresholds to other risk groups.";
  }
