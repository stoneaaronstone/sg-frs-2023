
  function calculateDLCN() {
    const historicalRaw = document.getElementById("fhUntreatedLdl").value.trim();
    const currentRaw = document.getElementById("ldlInput")?.value.trim() || "";
    const currentValue = currentRaw === "" ? null : Number(currentRaw);
    const currentValid = Number.isFinite(currentValue) && currentValue >= 0.2 && currentValue <= 20;
    // DLCN LDL points use the highest documented untreated LDL-C. A current
    // untreated result and a previous untreated result are both eligible; an
    // on-treatment current result is never scored as untreated.
    const treatmentStatus = typeof ldlTreatmentStatus === "undefined" ? null : ldlTreatmentStatus;
    const historicalValue = historicalRaw === "" ? null : Number(historicalRaw);
    const historicalValid = historicalValue !== null && Number.isFinite(historicalValue) && historicalValue >= 0 && historicalValue <= 20;
    const untreatedCandidates = [];
    if (treatmentStatus === "untreated" && currentValid) untreatedCandidates.push(currentValue);
    if ((treatmentStatus === "treated" || treatmentStatus === "untreated") && historicalValid) untreatedCandidates.push(historicalValue);
    const untreatedRaw = treatmentStatus === "treated" && historicalRaw !== "" && !historicalValid
      ? historicalRaw
      : untreatedCandidates.length ? String(Math.max(...untreatedCandidates)) : "";
    return DLCNScorer.calculateDLCNScore({
      untreatedRaw,
      familyRaw: document.getElementById("fhFamily").value,
      clinicalRaw: document.getElementById("fhClinical").value,
      physicalRaw: document.getElementById("fhPhysical").value,
      genetic: document.getElementById("fhGenetic").value
    });
  }

  function updateDLCNDisplay() {
    const d = calculateDLCN();
    const result = document.getElementById("fhScoreResult");
    const pill = document.getElementById("fhScorePill");
    const historicalRaw = document.getElementById("fhUntreatedLdl").value.trim();
    const historicalValue = historicalRaw === "" ? null : Number(historicalRaw);
    const historicalValid = historicalRaw === "" || (Number.isFinite(historicalValue) && historicalValue >= 0 && historicalValue <= 20);
    const currentRaw = document.getElementById("ldlInput")?.value.trim() || "";
    const currentValue = currentRaw === "" ? null : Number(currentRaw);
    const currentValid = Number.isFinite(currentValue) && currentValue >= 0.2 && currentValue <= 20;
    const historicalError = document.getElementById("fhUntreatedLdlError");
    const historicalInput = document.getElementById("fhUntreatedLdl");
    const historicalPanelVisible = ldlTreatmentStatus === "treated" ||
      document.getElementById("previousUntreatedLdlPanel")?.hidden === false;
    const showHistoricalError = typeof ldlTreatmentStatus !== "undefined" &&
      (ldlTreatmentStatus === "treated" || ldlTreatmentStatus === "untreated") &&
      currentValid && historicalPanelVisible && historicalRaw !== "" && !historicalValid;
    if (historicalError) historicalError.classList.toggle("show", showHistoricalError);
    syncAriaInvalid(historicalInput, showHistoricalError);
    syncErrorDescription(historicalInput, "fhUntreatedLdlError", showHistoricalError);
    if (!d.validUntreated) {
      result.textContent = "Invalid untreated LDL-C entry. Enter 0–20 mmol/L or leave blank.";
      pill.textContent = "Invalid DLCN input";
      return d;
    }
    if (!d.assessed) {
      result.textContent = "DLCN assessment not started. Enter untreated LDL-C and assess each clinical domain where information is available.";
      pill.textContent = "DLCN not assessed";
      return d;
    }
    const ldlOnlyMismatch = d.complete && d.total >= 3 && d.nonLdlPoints === 0;
    const incompleteNote = d.complete ? "" : "<br><strong>Assessment incomplete:</strong> This is the minimum known score; one or more core clinical domains or untreated LDL-C have not been assessed / documented. Do not interpret missing information as a negative finding. Genetic testing is optional; an unassessed result contributes 0 points but is not a negative test.";
    const categoryLabel = d.complete ? "DLCN score" : "Minimum known DLCN score";
    const familyLabel = document.getElementById("fhFamily").value === "" ? "not assessed" : document.getElementById("fhFamily").value;
    const clinicalLabel = document.getElementById("fhClinical").value === "" ? "not assessed" : document.getElementById("fhClinical").value;
    const physicalLabel = document.getElementById("fhPhysical").value === "" ? "not assessed" : document.getElementById("fhPhysical").value;
    const treatedWithoutBaseline = ldlTreatmentStatus === "treated" && !document.getElementById("fhUntreatedLdl").value.trim();
    const mismatchNote = ldlOnlyMismatch
      ? `<br><strong>Clinical interpretation:</strong> The DLCN category is driven by untreated LDL-C alone. This supports FH assessment but does not establish the diagnosis. Review secondary causes and clinical/family features.`
      : "";
    const treatedNote = treatedWithoutBaseline
      ? `<br><strong>On-treatment LDL-C caveat:</strong> The current treated LDL-C is not scored as untreated LDL-C. Without a documented pre-treatment result, the DLCN score may underestimate the untreated phenotype and is incomplete. A very high treated LDL-C still triggers FH/secondary-cause assessment because the result may change clinical management.`
      : "";
    renderClinicalMessageAsText(result, `${categoryLabel}: ${d.total} — ${d.category} FH.\nFamily history ${familyLabel} + personal history ${clinicalLabel} + physical signs ${physicalLabel} + untreated LDL-C ${d.ldlPoints} + genetic result ${d.genetic} points (${d.geneticStatus}).${incompleteNote}${mismatchNote}${treatedNote}`);
    pill.textContent = d.complete ? `${d.total} points: ${d.category}` : (d.assessed && d.total === 0 ? "Assessment started · 0 points" : `Incomplete · minimum ${d.total} points`);
    return d;
  }

  let lastCalculatedCrclBand = null;

  function syncCgDemographics() {
    const ageRaw = document.getElementById("sharedCurrentAge").value.trim();
    // Preserve the raw age so Cockcroft–Gault validation can report an
    // out-of-range value immediately instead of treating it as missing.
    document.getElementById("cgAge").value = ageRaw;
    document.getElementById("cgSex").value = state.sex === "male" || state.sex === "female" ? state.sex : "";
    updateCgBmiWarning();
  }

  function updateCgBmiWarning() {
    const heightRaw = document.getElementById("cgHeight")?.value.trim() || "";
    const weightRaw = document.getElementById("cgWeight")?.value.trim() || "";
    const output = document.getElementById("cgBmiWarning");
    if (!output) return;
    const height = Number(heightRaw), weight = Number(weightRaw);
    if (!heightRaw || !weightRaw || !Number.isFinite(height) || !Number.isFinite(weight) || height < 100 || height > 230 || weight < 20 || weight > 250) {
      output.textContent = "Optional BMI check: enter height and weight to screen for obesity. No automatic weight scalar is applied.";
      return;
    }
    const bmi = weight / ((height / 100) ** 2);
    output.textContent = bmi >= 30
      ? `BMI ${bmi.toFixed(1)} kg/m² (≥30): entered body weight may overestimate Cockcroft–Gault CrCl. Confirm the appropriate actual, ideal or adjusted weight scalar using local guidance; this tool does not choose one automatically.`
      : `BMI ${bmi.toFixed(1)} kg/m². Confirm the clinically appropriate weight scalar; no automatic adjustment is applied.`;
  }

  function syncCgScrUnitAttributes() {
    const unit = document.getElementById("cgUnit").value;
    const scrLabel = document.getElementById("cgScrLabel");
    const scrInput = document.getElementById("cgScr");
    if (unit === "umol") {
      if (scrLabel) scrLabel.textContent = "Serum Creatinine (μmol/L, 10–2000)";
      if (scrInput) {
        scrInput.min = "10";
        scrInput.max = "2000";
        scrInput.step = "1";
        scrInput.placeholder = "85";
      }
    } else {
      if (scrLabel) scrLabel.textContent = "Serum Creatinine (mg/dL, 0.1–25)";
      if (scrInput) {
        scrInput.min = "0.1";
        scrInput.max = "25";
        scrInput.step = "0.01";
        scrInput.placeholder = "0.9";
      }
    }
  }

  function calculateCockcroftGault(deferSharedAgeValidation = false) {
    syncCgScrUnitAttributes();
    const ageRaw = document.getElementById("cgAge").value.trim();
    const weightRaw = document.getElementById("cgWeight").value.trim();
    const scrText = document.getElementById("cgScr").value.trim();
    const age = Number(ageRaw);
    const sex = document.getElementById("cgSex").value;
    const weight = Number(weightRaw);
    const unit = document.getElementById("cgUnit").value;
    const scrRaw = Number(scrText);
    const errEl = document.getElementById("cgValidationMsg");

    const minScr = unit === "umol" ? 10 : 0.1;
    const maxScr = unit === "umol" ? 2000 : 25;
    const unitText = unit === "umol" ? "µmol/L" : "mg/dL";

    const hasAnyInput = ageRaw !== "" || weightRaw !== "" || scrText !== "";
    if (!hasAnyInput) {
      if (errEl) { errEl.textContent = ""; errEl.classList.remove("show"); }
      ["cgAge", "cgWeight", "cgScr", "cgSex", "sharedCurrentAge", "sexGroup"].forEach((id) => syncAriaInvalid(document.getElementById(id), false));
      lastCalculatedCrclBand = null;
      document.getElementById("cgCalcOutput").textContent = "Calculated CrCl: — (enter age, weight & SCr)";
      return null;
    }

    const invalidAge = ageRaw !== "" && (!Number.isInteger(age) || age < 18 || age > 120);
    const deferAgeError = deferSharedAgeValidation && invalidAge;
    const invalidWeight = weightRaw !== "" && (!Number.isFinite(weight) || weight < 20 || weight > 250);
    const invalidScr = scrText !== "" && (!Number.isFinite(scrRaw) || scrRaw < minScr || scrRaw > maxScr);
    const hasCompleteNumericInputs =
      Number.isInteger(age) && age >= 18 && age <= 120 &&
      Number.isFinite(weight) && weight >= 20 && weight <= 250 &&
      Number.isFinite(scrRaw) && scrRaw >= minScr && scrRaw <= maxScr;
    const invalidSex = hasCompleteNumericInputs && sex !== "male" && sex !== "female";
    const errors = [];
    if (invalidAge && !deferAgeError) {
      errors.push("Age must be 18–120 years.");
    }
    if (invalidWeight) {
      errors.push("Weight must be 20–250 kg.");
    }
    if (invalidSex) errors.push("Select biological sex in the Patient demographics section.");
    if (invalidScr) {
      errors.push(`SCr must be ${minScr}–${maxScr} ${unitText}.`);
    }

    if (errors.length > 0) {
      if (errEl) { errEl.textContent = errors.join(" "); errEl.classList.add("show"); }
      syncAriaInvalid(document.getElementById("cgAge"), invalidAge && !deferAgeError);
      syncAriaInvalid(document.getElementById("cgWeight"), invalidWeight);
      syncAriaInvalid(document.getElementById("cgScr"), invalidScr);
      syncAriaInvalid(document.getElementById("cgSex"), invalidSex);
      syncAriaInvalid(document.getElementById("sexGroup"), invalidSex);
      lastCalculatedCrclBand = null;
      document.getElementById("cgCalcOutput").textContent = "Calculated CrCl: — (invalid input)";
      return null;
    }

    if (!(Number.isInteger(age) && age >= 18 && age <= 120 &&
          Number.isFinite(weight) && weight >= 20 && weight <= 250 &&
          Number.isFinite(scrRaw) && scrRaw >= minScr && scrRaw <= maxScr)) {
      if (errEl) { errEl.textContent = ""; errEl.classList.remove("show"); }
      // The shared age field owns its own validation state; do not clear it just because CrCl inputs are incomplete.
      ["cgAge", "cgWeight", "cgScr", "cgSex", "sexGroup"].forEach((id) => syncAriaInvalid(document.getElementById(id), false));
      lastCalculatedCrclBand = null;
      document.getElementById("cgCalcOutput").textContent = "Calculated CrCl: — (enter age, weight & SCr)";
      return null;
    }

    if (errEl) { errEl.textContent = ""; errEl.classList.remove("show"); }
    ["cgAge", "cgWeight", "cgScr", "cgSex", "sharedCurrentAge", "sexGroup"].forEach((id) => syncAriaInvalid(document.getElementById(id), false));
    const calculation = CockcroftGaultCalculator.calculateCockcroftGault({
      age,
      sex,
      weight: weightRaw,
      serumCreatinine: scrText,
      unit
    });
    if (!calculation) {
      lastCalculatedCrclBand = null;
      document.getElementById("cgCalcOutput").textContent = "Calculated CrCl: — (check inputs)";
      return null;
    }
    const { crcl, exactCrcl } = calculation;
    lastCalculatedCrclBand = calculation.band;
    if (!Number.isFinite(crcl) || crcl <= 0 || !lastCalculatedCrclBand) {
      lastCalculatedCrclBand = null;
      document.getElementById("cgCalcOutput").textContent = "Calculated CrCl: — (check inputs)";
      return null;
    }
    if (state.crclSource !== "manual") {
      state.crcl = crcl;
      state.crclBand = lastCalculatedCrclBand;
      state.crclSource = "calculator";
      state.crclExact = exactCrcl;
      const crclInput = document.getElementById("crclInput");
      if (crclInput) crclInput.value = String(crcl);
      const crclError = document.getElementById("crclError");
      if (crclError) crclError.classList.remove("show");
      const staleNotice = document.getElementById("crclStaleNotice");
      if (staleNotice) staleNotice.hidden = true;
      syncAriaInvalid(crclInput, false);
      syncErrorDescription(crclInput, "crclError", false);
      document.getElementById("cgCalcOutput").textContent = `Calculated CrCl: ${formatCrclDisplay(crcl, lastCalculatedCrclBand)} · automatically applied to renal-dose checks`;
    } else {
      document.getElementById("cgCalcOutput").textContent = `Calculated CrCl: ${formatCrclDisplay(crcl, lastCalculatedCrclBand)} · manual verified CrCl override remains active`;
    }
    return crcl;
  }

  function renderClinicalMessageAsText(target, markup) {
    if (!target) return;
    target.textContent = ClinicalMessageText.toPlainText(markup);
    if (target.style) target.style.whiteSpace = "pre-line";
  }

  function htmlToPlainText(html) {
    const node = document.createElement("div");
    node.innerHTML = (html || "").replace(/<br\s*\/?\s*>/gi, "<br>\n");
    return (node.innerText || node.textContent || "")
      .split(/\r?\n/)
      .map((line) => line.replace(/[ \t]+/g, " ").trim())
      .filter(Boolean)
      .join("\n");
  }

  

  function renderExclusionStatus(possibleOrHigherFH) {
    const resolved = ExclusionStatusResolver.resolveExclusionStatus({
      ascvdSelected: state.excl.ascvd,
      fhSelected: state.excl.fh,
      fhAssessmentStatus: document.getElementById("fhAssessmentStatus")?.value || "pending",
      possibleOrHigherFH,
      diabetesSelected: state.excl.dm,
      ckdSelected: state.excl.ckd,
      dialysisSelected: document.getElementById("ckdDialysis")?.checked
    });
    const activeExcls = resolved.activeExclusions;

    const exclPill = document.getElementById("exclStatusPill");
    const exclAlert = document.getElementById("exclusionAlert");
    const ascvdSubtypePrompt = document.getElementById("ascvdSubtypePrompt");
    if (ascvdSubtypePrompt) ascvdSubtypePrompt.hidden = !state.excl.ascvd;
    if (activeExcls.length > 0) {
      exclPill.textContent = `Flagged: ${activeExcls.join(", ")}`;
      exclAlert.classList.add("show");
      exclAlert.innerHTML = `<strong>ACE Figure 1 Routing Notice (${activeExcls.join(", ")}):</strong> SG-FRS is not applicable in this clinical pathway. Where multiple conditions coexist, ASCVD takes precedence, followed by FH, DM and CKD.`;
    } else {
      exclPill.textContent = "Primary Prev. Eligible";
      exclAlert.classList.remove("show");
      exclAlert.textContent = "";
    }
    // Return the locally derived flags for the copied clinical summary.
    return activeExcls;
  }
