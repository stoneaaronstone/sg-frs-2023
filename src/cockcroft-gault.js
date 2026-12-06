(function (root) {
  "use strict";

  function decimalToFraction(raw) {
    const text = String(raw ?? "").trim();
    const match = text.match(/^([+-]?)(\\d+)(?:\\.(\\d*))?(?:[eE]([+-]?\\d+))?$/);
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

  function crclBandFromFraction(fraction) {
    if (!fraction || fraction.n <= 0n || fraction.d <= 0n) return null;
    if (compareFractionToInteger(fraction, 30) < 0) return "lt30";
    if (compareFractionToInteger(fraction, 60) < 0) return "30to59";
    return "ge60";
  }

  function crclBandFromDecimal(raw) {
    return crclBandFromFraction(decimalToFraction(raw));
  }

  function fractionToNumber(fraction) {
    return fraction ? Number(fraction.n) / Number(fraction.d) : NaN;
  }

  function calculateCockcroftGault(input) {
    if (!input || !Number.isInteger(input.age) || input.age < 18 || input.age > 120) return null;
    if (input.sex !== "male" && input.sex !== "female") return null;
    if (!["umol", "mgdl"].includes(input.unit)) return null;
    const weight = decimalToFraction(input.weight);
    const scr = decimalToFraction(input.serumCreatinine);
    if (!weight || !scr || weight.n <= 0n || scr.n <= 0n) return null;
    const weightValue = fractionToNumber(weight);
    const scrValue = fractionToNumber(scr);
    if (!Number.isFinite(weightValue) || weightValue < 20 || weightValue > 250) return null;
    const minScr = input.unit === "umol" ? 10 : 0.1;
    const maxScr = input.unit === "umol" ? 2000 : 25;
    if (!Number.isFinite(scrValue) || scrValue < minScr || scrValue > maxScr) return null;

    const factorNumerator = input.sex === "female" ? 85n : 1n;
    const factorDenominator = input.sex === "female" ? 100n : 1n;
    const conversionNumerator = input.unit === "umol" ? 884n : 1n;
    const conversionDenominator = input.unit === "umol" ? 10n : 1n;
    const exactCrcl = {
      n: BigInt(140 - input.age) * weight.n * conversionNumerator * scr.d * factorNumerator,
      d: weight.d * conversionDenominator * 72n * scr.n * factorDenominator
    };
    const crcl = fractionToNumber(exactCrcl);
    const band = crclBandFromFraction(exactCrcl);
    if (!Number.isFinite(crcl) || crcl <= 0 || !band) return null;
    return { crcl, exactCrcl, band };
  }

  root.CockcroftGaultCalculator = Object.freeze({
    decimalToFraction,
    compareFractionToInteger,
    crclBandFromFraction,
    crclBandFromDecimal,
    fractionToNumber,
    calculateCockcroftGault
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
