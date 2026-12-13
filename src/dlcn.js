(function (root) {
  "use strict";

  // Pure DLCN point calculation. Input collection and clinical interpretation
  // remain in the application layer.
  function calculateDLCNScore(input) {
    const untreatedRaw = input.untreatedRaw;
    const untreated = untreatedRaw === "" ? null : Number(untreatedRaw);
    const familyRaw = input.familyRaw;
    const clinicalRaw = input.clinicalRaw;
    const physicalRaw = input.physicalRaw;
    const family = familyRaw === "" ? 0 : Number(familyRaw);
    const clinical = clinicalRaw === "" ? 0 : Number(clinicalRaw);
    const physical = physicalRaw === "" ? 0 : Number(physicalRaw);
    const geneticRaw = input.genetic;
    const geneticAssessed = geneticRaw === "0" || geneticRaw === "8" || geneticRaw === 0 || geneticRaw === 8 || geneticRaw === true;
    const genetic = geneticRaw === true || Number(geneticRaw) === 8 ? 8 : 0;
    const geneticStatus = genetic === 8
      ? "Pathogenic / likely pathogenic variant identified"
      : geneticAssessed
        ? "Tested: no pathogenic / likely pathogenic variant identified"
        : "Not assessed / no genetic report";

    let ldlPoints = 0;
    if (untreated !== null && Number.isFinite(untreated) && untreated >= 4.0) {
      if (untreated >= 8.5) ldlPoints = 8;
      else if (untreated >= 6.5) ldlPoints = 5;
      else if (untreated >= 5.0) ldlPoints = 3;
      else ldlPoints = 1;
    }

    const validUntreated = untreated === null || (Number.isFinite(untreated) && untreated >= 0 && untreated <= 20);
    const total = family + clinical + physical + genetic + ldlPoints;
    let category = "Unlikely";
    if (total > 8) category = "Definite";
    else if (total >= 6) category = "Probable";
    else if (total >= 3) category = "Possible";

    const assessed = (untreatedRaw !== "" || familyRaw !== "" || clinicalRaw !== "" || physicalRaw !== "" || geneticAssessed);
    const complete = untreatedRaw !== "" && familyRaw !== "" && clinicalRaw !== "" && physicalRaw !== "";
    const nonLdlPoints = family + clinical + physical + genetic;

    return { total, category, ldlPoints, nonLdlPoints, genetic, geneticAssessed, geneticStatus, assessed, complete, validUntreated, untreated };
  }

  root.DLCNScorer = Object.freeze({ calculateDLCNScore });
})(typeof globalThis !== "undefined" ? globalThis : window);
