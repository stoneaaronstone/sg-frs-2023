(function (root) {
  "use strict";

  function decimalToFraction(raw) {
    const text = String(raw ?? "").trim();
    const match = text.match(/^([+-]?)(\d+)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/);
    if (!match) return null;
    const sign = match[1] === "-" ? -1n : 1n;
    const whole = match[2];
    const decimal = match[3] || "";
    const exponent = Number(match[4] || 0);
    if (!Number.isSafeInteger(exponent) || Math.abs(exponent) > 100) return null;
    let numerator = BigInt(whole + decimal) * sign;
    let denominator = 10n ** BigInt(decimal.length);
    if (exponent > 0) numerator *= 10n ** BigInt(exponent);
    if (exponent < 0) denominator *= 10n ** BigInt(-exponent);
    return { n: numerator, d: denominator };
  }

  function compareFractionToInteger(fraction, integer) {
    if (!fraction || fraction.d <= 0n) return null;
    const rhs = BigInt(integer) * fraction.d;
    return fraction.n < rhs ? -1 : fraction.n > rhs ? 1 : 0;
  }

  function getPitavastatinCrclBand(crcl, exactCrcl = null) {
    if (crcl === null || crcl === undefined || crcl === "") return "unassessed";
    if (!Number.isFinite(crcl) || crcl <= 0) return "invalid";
    const exact = exactCrcl || decimalToFraction(String(crcl));
    if (!exact) return "invalid";
    if (compareFractionToInteger(exact, 15) < 0) return "lt15";
    if (compareFractionToInteger(exact, 60) <= 0) return "15to60";
    return "gt60";
  }

  function pitavastatinDoseOptionsForCrCl(crcl, exactCrcl = null, dialysisDependent = false) {
    if (dialysisDependent) {
      return [
        "1 mg once daily (initial dose; Singapore product information for ESRD receiving haemodialysis)",
        "2 mg once daily (maximum dose; Singapore product information for ESRD receiving haemodialysis)"
      ];
    }
    const band = getPitavastatinCrclBand(crcl, exactCrcl);
    if (band === "unassessed") return ["1 mg once daily","2 mg once daily","4 mg once daily (renal status unassessed; verify before prescribing)"];
    if (band === "invalid") return [];
    if (band === "lt15") return ["Review eGFR and product information (no dosing recommendation in the Singapore product information if eGFR <15 mL/min/1.73m² without haemodialysis)"];
    if (band === "15to60") return ["1 mg once daily","2 mg once daily"];
    return ["1 mg once daily","2 mg once daily","4 mg once daily"];
  }

  root.PitavastatinRenalRules = Object.freeze({
    getPitavastatinCrclBand,
    pitavastatinDoseOptionsForCrCl
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
