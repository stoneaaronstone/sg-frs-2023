/* Pure lookup for the existing current-statin dose selector. DOM population stays in index.html. */
(function (root) {
  "use strict";

  const OPTIONS = Object.freeze({
    atorvastatin: Object.freeze(["10 mg", "20 mg", "40 mg", "80 mg"]),
    rosuvastatin: Object.freeze(["5 mg", "10 mg", "20 mg", "40 mg"]),
    simvastatin: Object.freeze(["5 mg", "10 mg", "20 mg", "40 mg", "80 mg (long-term use only; not recommended for initiation)"]),
    pravastatin: Object.freeze(["10 mg", "20 mg", "40 mg", "80 mg (outside ACE Supplement 1 listed dose range; verify)"]),
    pitavastatin: Object.freeze(["1 mg", "2 mg", "4 mg"]),
    lovastatin: Object.freeze(["20 mg", "40 mg", "80 mg"])
  });

  function getOptions(statin) {
    return OPTIONS[String(statin ?? "").trim().toLowerCase()] || Object.freeze([]);
  }

  root.CurrentStatinDoseOptions = Object.freeze({ getOptions });
})(typeof globalThis !== "undefined" ? globalThis : this);
