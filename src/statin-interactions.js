(function (root) {
  "use strict";

  const ACE_STATIN_INTERACTIONS = [
      { medicine: "colchicine", statins: ["all"], note: "Monitor for muscle pain, tenderness or weakness; assess for myopathy if symptoms occur.", level: "monitor" },
      { medicine: "gemfibrozil", statins: ["all"], note: "Avoid the combination where possible. If gemfibrozil is essential, ACE notes that rosuvastatin 10 mg daily may be considered; verify current product information and specialist advice.", level: "avoid" },
      { medicine: "fenofibrate", statins: ["all"], note: "Monitor for symptoms of myopathy. If combined with rosuvastatin, ACE specifies a maximum rosuvastatin dose of 10 mg daily.", level: "monitor" },
      { medicine: "clarithromycin", statins: ["atorvastatin"], note: "Limit atorvastatin to 20 mg daily while co-administered; review the need for temporary interruption or an alternative based on the full product information.", level: "dose" },
      { medicine: "erythromycin", statins: ["atorvastatin"], note: "Monitor for signs and symptoms of myopathy.", level: "monitor" },
      { medicine: "fluconazole", statins: ["atorvastatin"], note: "Monitor for signs and symptoms of myopathy.", level: "monitor" },
      { medicine: "itraconazole", statins: ["atorvastatin"], note: "Limit atorvastatin to 20 mg daily; verify the current product information and consider an alternative statin.", level: "dose" },
      { medicine: "sacubitril-valsartan", statins: ["atorvastatin"], note: "Consider a lower atorvastatin dose with monitoring for myopathy, or use another statin.", level: "monitor" },
      { medicine: "verapamil", statins: ["atorvastatin"], note: "Consider a lower atorvastatin dose and monitor for myopathy.", level: "monitor" },
      { medicine: "amlodipine", statins: ["lovastatin"], note: "Monitor for myopathy; consider limiting lovastatin to 20 mg daily.", level: "dose" },
      { medicine: "amiodarone", statins: ["lovastatin"], note: "Limit lovastatin to 40 mg daily.", level: "dose" },
      { medicine: "clarithromycin", statins: ["lovastatin"], note: "Avoid the combination. If clarithromycin is required, temporarily stop lovastatin for the treatment course and verify the product-specific washout advice.", level: "avoid" },
      { medicine: "diltiazem", statins: ["lovastatin"], note: "Limit lovastatin to 20 mg daily.", level: "dose" },
      { medicine: "erythromycin", statins: ["lovastatin"], note: "Avoid the combination.", level: "avoid" },
      { medicine: "fluconazole", statins: ["lovastatin"], note: "Monitor for symptoms of myopathy.", level: "monitor" },
      { medicine: "itraconazole", statins: ["lovastatin"], note: "Avoid the combination; lovastatin is contraindicated during itraconazole treatment and for 2 weeks after it ends.", level: "avoid" },
      { medicine: "ticagrelor", statins: ["lovastatin"], note: "Limit lovastatin to 40 mg daily.", level: "dose" },
      { medicine: "verapamil", statins: ["lovastatin"], note: "Limit lovastatin to 20 mg daily.", level: "dose" },
      { medicine: "erythromycin", statins: ["pitavastatin"], note: "Limit pitavastatin to 1 mg daily.", level: "dose" },
      { medicine: "clarithromycin", statins: ["pravastatin"], note: "Limit pravastatin to 40 mg daily.", level: "dose" },
      { medicine: "clopidogrel", statins: ["rosuvastatin"], note: "Limit rosuvastatin to 20 mg daily.", level: "dose" },
      { medicine: "amlodipine", statins: ["simvastatin"], note: "Limit simvastatin to 20 mg daily.", level: "dose" },
      { medicine: "amiodarone", statins: ["simvastatin"], note: "Limit simvastatin to 20 mg daily.", level: "dose" },
      { medicine: "clarithromycin", statins: ["simvastatin"], note: "Avoid the combination. If clarithromycin is required, temporarily stop simvastatin for the treatment course and verify product-specific washout advice.", level: "avoid" },
      { medicine: "diltiazem", statins: ["simvastatin"], note: "Avoid simvastatin doses above 10 mg daily when diltiazem doses exceed 240 mg daily; check both doses and the current product information.", level: "dose" },
      { medicine: "erythromycin", statins: ["simvastatin"], note: "Avoid the combination.", level: "avoid" },
      { medicine: "fluconazole", statins: ["simvastatin"], note: "Monitor for symptoms of myopathy.", level: "monitor" },
      { medicine: "itraconazole", statins: ["simvastatin"], note: "Avoid the combination; simvastatin is contraindicated during itraconazole treatment and for 2 weeks after it ends.", level: "avoid" },
      { medicine: "nirmatrelvir-ritonavir", statins: ["simvastatin"], note: "Temporarily stop simvastatin for the nirmatrelvir / ritonavir treatment course; confirm the restart timing against current product information.", level: "avoid" },
      { medicine: "ticagrelor", statins: ["simvastatin"], note: "Limit simvastatin to 40 mg daily.", level: "dose" },
      { medicine: "verapamil", statins: ["simvastatin"], note: "Limit simvastatin to 10 mg daily.", level: "dose" }
    ];
  
    const ACE_STATIN_DOSE_RULES = {
      "simvastatin|amlodipine": { maxDoseMg: 20 },
      "simvastatin|amiodarone": { maxDoseMg: 20 },
      "simvastatin|diltiazem": { maxDoseMg: 10, note: "Diltiazem dose is not captured; the tool applies a conservative 10 mg simvastatin ceiling until dose-specific product information is checked." },
      "simvastatin|verapamil": { maxDoseMg: 10 },
      "simvastatin|ticagrelor": { maxDoseMg: 40 },
      "lovastatin|amiodarone": { maxDoseMg: 40 },
      "lovastatin|diltiazem": { maxDoseMg: 20 },
      "lovastatin|ticagrelor": { maxDoseMg: 40 },
      "lovastatin|verapamil": { maxDoseMg: 20 },
      "atorvastatin|clarithromycin": { maxDoseMg: 20 },
      "atorvastatin|itraconazole": { maxDoseMg: 20 },
      "pitavastatin|erythromycin": { maxDoseMg: 1 },
      "pravastatin|clarithromycin": { maxDoseMg: 40 },
      "rosuvastatin|clopidogrel": { maxDoseMg: 20 },
      "rosuvastatin|fenofibrate": { maxDoseMg: 10 },
      "rosuvastatin|gemfibrozil": { maxDoseMg: 10 }
    };
    const ACE_STATIN_AVOID_PAIRS = new Set([
      "simvastatin|clarithromycin", "simvastatin|erythromycin", "simvastatin|itraconazole",
      "simvastatin|nirmatrelvir-ritonavir",
      "lovastatin|clarithromycin", "lovastatin|erythromycin", "lovastatin|itraconazole"
    ]);
  
    function getStatinInteractionDoseRule(statin, medicines) {
      let maxDoseMg = Infinity;
      let blocked = false;
      const notes = [];
      for (const medicine of medicines) {
        const key = statin + "|" + medicine;
        if (ACE_STATIN_AVOID_PAIRS.has(key)) {
          blocked = true;
          notes.push(medicine + ": avoid this statin combination");
        }
        if (medicine === "gemfibrozil" && statin !== "rosuvastatin") {
          notes.push("gemfibrozil: high-risk statin interaction; avoid combination where possible and consider an alternative");
        }
        const rule = ACE_STATIN_DOSE_RULES[key];
        if (rule) {
          maxDoseMg = Math.min(maxDoseMg, rule.maxDoseMg);
          if (rule.note) notes.push(rule.note);
        }
      }
      return { blocked, maxDoseMg: Number.isFinite(maxDoseMg) ? maxDoseMg : null, notes };
    }

  function getApplicableInteractions(statin, medicines) {
    const selected = new Set(medicines);
    return ACE_STATIN_INTERACTIONS.filter((item) =>
      selected.has(item.medicine) && (item.statins.includes("all") || item.statins.includes(statin))
    );
  }

  ACE_STATIN_INTERACTIONS.forEach((item) => {
    Object.freeze(item.statins);
    Object.freeze(item);
  });
  Object.freeze(ACE_STATIN_INTERACTIONS);
  Object.freeze(ACE_STATIN_DOSE_RULES);

  root.StatinInteractionGuidance = Object.freeze({
    interactions: ACE_STATIN_INTERACTIONS,
    getApplicableInteractions,
    getStatinInteractionDoseRule
  });
})(typeof window !== "undefined" ? window : globalThis);
