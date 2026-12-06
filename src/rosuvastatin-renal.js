(function (root) {
  "use strict";

  function formatCrclDisplay(crcl, exactBand = null) {
    if (!Number.isFinite(crcl)) return "Invalid";
    const rounded = Number(crcl.toFixed(3));
    const band = exactBand || (crcl < 30 ? "lt30" : crcl < 60 ? "30to59" : "ge60");
    if (band === "lt30" && rounded >= 30) return `${crcl.toFixed(3)} mL/min (actual value <30)`;
    if (band === "30to59" && rounded >= 60) return `${crcl.toFixed(3)} mL/min (actual value <60)`;
    return `${crcl.toFixed(3)} mL/min`;
  }

  function evaluateRosuvastatinRenal(crcl, exactBand = null) {
    if (crcl === null) {
      return {
        bandLabel: "Not Entered",
        boxClass: "pending",
        shortNote: "CrCl pending: dose options remain available only where no renal impairment is known; renal eligibility is unverified.",
        html: `<strong>Rosuvastatin renal guidance (CrCl not entered):</strong> Dose options remain available for clinician selection. For this decision-support shortlist, no renal impairment has been entered; renal function has not been independently verified. If known or suspected renal impairment is present, assess renal function and apply the relevant product / ACE restrictions: CrCl &lt;30 mL/min is contraindicated and CrCl 30–59 mL/min has a maximum dose of 20 mg/day. ACE Table 1 lists 20–40 mg as high-intensity. For Asian patients, start at 5 mg/day and maintain routinely up to 20 mg/day; doses above 20 mg require individualised caution.`
      };
    }
    if (!Number.isFinite(crcl) || crcl <= 0) {
      return {
        bandLabel: "Invalid CrCl",
        boxClass: "danger",
        shortNote: "Invalid CrCl input: renal safety check cannot be completed.",
        html: "<strong>Invalid CrCl:</strong> Correct the input or calculate Cockcroft–Gault before selecting rosuvastatin dose."
      };
    }
    const renalBand = exactBand || (crcl < 30 ? "lt30" : crcl < 60 ? "30to59" : "ge60");
    if (renalBand === "lt30") {
      return {
        bandLabel: `CrCl ${formatCrclDisplay(crcl, renalBand)} (<30)`,
        boxClass: "danger",
        shortNote: `Rosuvastatin CONTRAINDICATED (CrCl ${formatCrclDisplay(crcl, renalBand)} < 30 mL/min).`,
        html: `<strong>Rosuvastatin CONTRAINDICATED (CrCl ${formatCrclDisplay(crcl, renalBand)} &lt; 30):</strong> Avoid rosuvastatin. Consider atorvastatin (no renal dose adjustment required; titrate cautiously in advanced CKD); avoid fibrates when CrCl &lt;30 mL/min.`
      };
    }
    if (renalBand === "30to59") {
      return {
        bandLabel: `CrCl ${formatCrclDisplay(crcl, renalBand)} (30–59)`,
        boxClass: "warn",
        shortNote: `Rosuvastatin capped at MAX 20 mg/day (CrCl ${formatCrclDisplay(crcl, renalBand)} < 60 mL/min).`,
        html: `<strong>Rosuvastatin Renal Cap — Max 20 mg Daily (CrCl ${formatCrclDisplay(crcl, renalBand)} &lt; 60):</strong> Doses &gt;20 mg daily must not be used (avoid 40 mg high-intensity rosuvastatin; start conservatively at 5 mg daily in Asian patients with cautious titration).`
      };
    }
    return {
      bandLabel: `CrCl ${formatCrclDisplay(crcl, renalBand)} (≥60)`,
      boxClass: "",
      shortNote: `Rosuvastatin CrCl ≥60 mL/min: Asian start 5 mg/day, maintenance up to 20 mg/day (caution >20 mg/day).`,
      html: `<strong>Rosuvastatin Renal &amp; Asian Dosing (CrCl ${formatCrclDisplay(crcl, renalBand)} &ge;60):</strong> ACE Table 1 lists 20–40 mg as high-intensity. For Asian patients, use an initial dose of <strong>5 mg once daily</strong> and routine maintenance up to <strong>20 mg once daily</strong>; doses <strong>&gt;20 mg daily</strong> require caution, specialist oversight and renal monitoring if considered.`
    };
  }

  root.RosuvastatinRenalGuidance = Object.freeze({
    formatCrclDisplay,
    evaluateRosuvastatinRenal
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
