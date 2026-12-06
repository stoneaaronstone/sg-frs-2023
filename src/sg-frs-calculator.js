(function (root) {
  "use strict";

  const SG_FRS_2023_DATA = {
    ageStratumMap: [0, 0, 1, 1, 2, 2, 3, 3, 4, 4],
    male: {
      agePoints: [-9, -4, 0, 3, 6, 8, 10, 11, 12, 13],
      tcPoints: [
        [0, 0, 0, 0, 0],
        [4, 3, 2, 1, 0],
        [7, 5, 3, 1, 0],
        [9, 6, 4, 2, 1],
        [11, 8, 5, 3, 1]
      ],
      smokerPoints: [8, 5, 3, 1, 1],
      hdlPoints: [-1, 0, 1, 2],
      sbpPoints: {
        untreated: [0, 0, 1, 1, 2],
        treated:   [0, 1, 2, 2, 3]
      },
      minPoints: -5,
      maxPoints: 20,
      riskTable: {
        "-5": { Chinese: "<1%", Malay: "<1%", Indian: "<1%" },
        "-4": { Chinese: "<1%", Malay: "<1%", Indian: "<1%" },
        "-3": { Chinese: "<1%", Malay: "<1%", Indian: "<1%" },
        "-2": { Chinese: "<1%", Malay: "<1%", Indian: "<1%" },
        "-1": { Chinese: "<1%", Malay: "<1%", Indian: "<1%" },
        "0":  { Chinese: "<1%", Malay: "<1%", Indian: "<1%" },
        "1":  { Chinese: "<1%", Malay: "<1%", Indian: "1%"  },
        "2":  { Chinese: "<1%", Malay: "1%",  Indian: "1%"  },
        "3":  { Chinese: "<1%", Malay: "1%",  Indian: "1%"  },
        "4":  { Chinese: "1%",  Malay: "1%",  Indian: "1%"  },
        "5":  { Chinese: "1%",  Malay: "1%",  Indian: "2%"  },
        "6":  { Chinese: "1%",  Malay: "2%",  Indian: "2%"  },
        "7":  { Chinese: "1%",  Malay: "2%",  Indian: "3%"  },
        "8":  { Chinese: "2%",  Malay: "3%",  Indian: "4%"  },
        "9":  { Chinese: "2%",  Malay: "3%",  Indian: "5%"  },
        "10": { Chinese: "3%",  Malay: "4%",  Indian: "6%"  },
        "11": { Chinese: "3%",  Malay: "5%",  Indian: "7%"  },
        "12": { Chinese: "4%",  Malay: "7%",  Indian: "10%" },
        "13": { Chinese: "5%",  Malay: "9%",  Indian: "12%" },
        "14": { Chinese: "7%",  Malay: "11%", Indian: "15%" },
        "15": { Chinese: "9%",  Malay: "14%", Indian: "19%" },
        "16": { Chinese: "11%", Malay: "18%", Indian: "24%" },
        "17": { Chinese: "14%", Malay: "22%", Indian: "30%" },
        "18": { Chinese: "18%", Malay: "28%", Indian: "37%" },
        "19": { Chinese: "23%", Malay: "34%", Indian: "45%" },
        "20": { Chinese: "28%", Malay: "42%", Indian: "54%" }
      }
    },
    female: {
      agePoints: [-7, -3, 0, 3, 6, 8, 10, 12, 14, 16],
      tcPoints: [
        [0, 0, 0, 0, 0],
        [4, 3, 2, 1, 1],
        [8, 6, 4, 2, 1],
        [11, 8, 5, 3, 2],
        [13, 10, 7, 4, 2]
      ],
      smokerPoints: [9, 7, 4, 2, 1],
      hdlPoints: [-1, 0, 1, 2],
      sbpPoints: {
        untreated: [0, 1, 2, 3, 4],
        treated:   [0, 3, 4, 5, 6]
      },
      minPoints: 0,
      maxPoints: 27,
      riskTable: {
        "0":  { Chinese: "<1%", Malay: "<1%", Indian: "<1%" },
        "1":  { Chinese: "<1%", Malay: "<1%", Indian: "<1%" },
        "2":  { Chinese: "<1%", Malay: "<1%", Indian: "<1%" },
        "3":  { Chinese: "<1%", Malay: "<1%", Indian: "<1%" },
        "4":  { Chinese: "<1%", Malay: "<1%", Indian: "<1%" },
        "5":  { Chinese: "<1%", Malay: "<1%", Indian: "<1%" },
        "6":  { Chinese: "<1%", Malay: "<1%", Indian: "<1%" },
        "7":  { Chinese: "<1%", Malay: "<1%", Indian: "<1%" },
        "8":  { Chinese: "<1%", Malay: "<1%", Indian: "<1%" },
        "9":  { Chinese: "<1%", Malay: "<1%", Indian: "1%"  },
        "10": { Chinese: "<1%", Malay: "1%",  Indian: "1%"  },
        "11": { Chinese: "<1%", Malay: "1%",  Indian: "1%"  },
        "12": { Chinese: "<1%", Malay: "1%",  Indian: "1%"  },
        "13": { Chinese: "1%",  Malay: "1%",  Indian: "2%"  },
        "14": { Chinese: "1%",  Malay: "1%",  Indian: "2%"  },
        "15": { Chinese: "1%",  Malay: "2%",  Indian: "3%"  },
        "16": { Chinese: "1%",  Malay: "2%",  Indian: "3%"  },
        "17": { Chinese: "2%",  Malay: "3%",  Indian: "4%"  },
        "18": { Chinese: "2%",  Malay: "4%",  Indian: "6%"  },
        "19": { Chinese: "3%",  Malay: "5%",  Indian: "7%"  },
        "20": { Chinese: "4%",  Malay: "7%",  Indian: "10%" },
        "21": { Chinese: "5%",  Malay: "9%",  Indian: "12%" },
        "22": { Chinese: "7%",  Malay: "11%", Indian: "16%" },
        "23": { Chinese: "8%",  Malay: "14%", Indian: "20%" },
        "24": { Chinese: "11%", Malay: "18%", Indian: "25%" },
        "25": { Chinese: "14%", Malay: "23%", Indian: "31%" },
        "26": { Chinese: "18%", Malay: "29%", Indian: "39%" },
        "27": { Chinese: "22%", Malay: "36%", Indian: "47%" }
      }
    }
  };

  function getSgFrsAgeBandIndex(age) {
    const exactAge = Number(age);
    if (!Number.isInteger(exactAge) || exactAge < 20 || exactAge > 79) return null;
    if (exactAge <= 34) return 0;
    return Math.floor((exactAge - 35) / 5) + 1;
  }

  function calculateSgFrsAssessment(inputState, scoreData) {
    const scoreReady = Boolean(inputState.sex && inputState.ethnicity && Number.isInteger(inputState.ageIdx) && Number.isInteger(inputState.tcIdx) && Number.isInteger(inputState.hdlIdx) && inputState.smoker && inputState.bpTx && Number.isInteger(inputState.sbpIdx));
    const model = scoreReady ? scoreData[inputState.sex] : null;
    const stratum = scoreReady ? scoreData.ageStratumMap[inputState.ageIdx] : null;
    const agePts = scoreReady ? model.agePoints[inputState.ageIdx] : 0;
    const tcPts = scoreReady ? model.tcPoints[inputState.tcIdx][stratum] : 0;
    const hdlPts = scoreReady ? model.hdlPoints[inputState.hdlIdx] : 0;
    const smokePts = scoreReady && inputState.smoker === "smoker" ? model.smokerPoints[stratum] : 0;
    const sbpPts = scoreReady ? model.sbpPoints[inputState.bpTx][inputState.sbpIdx] : 0;
    const totalPts = agePts + tcPts + hdlPts + smokePts + sbpPts;

    let riskStr = null;
    if (scoreReady && totalPts <= model.minPoints) {
      riskStr = model.riskTable[String(model.minPoints)][inputState.ethnicity];
    } else if (scoreReady && totalPts >= model.maxPoints) {
      const topVal = model.riskTable[String(model.maxPoints)][inputState.ethnicity];
      riskStr = totalPts > model.maxPoints ? `≥${topVal}` : topVal;
    } else if (scoreReady) {
      riskStr = model.riskTable[String(totalPts)][inputState.ethnicity];
    }

    const numericRisk = scoreReady ? (riskStr === "<1%" ? 0.5 : parseFloat(riskStr.replace(/[^0-9.]/g, ""))) : null;
    let tierText = scoreReady ? "Low Risk (<5%)" : "Incomplete — select all risk inputs";
    let tierClass = "badge-low";
    if (scoreReady && numericRisk > 20) { tierText = "High Risk (>20%)"; tierClass = "badge-high"; }
    else if (scoreReady && numericRisk >= 10) { tierText = "Intermediate (10–20%)"; tierClass = "badge-intermediate"; }
    else if (scoreReady && numericRisk >= 5) { tierText = "Borderline (5–<10%)"; tierClass = "badge-borderline"; }

    return { scoreReady, model, stratum, agePts, tcPts, hdlPts, smokePts, sbpPts, totalPts, riskStr, numericRisk, tierText, tierClass };
  }

  root.SGFRSCalculator = Object.freeze({ data: SG_FRS_2023_DATA, calculateSgFrsAssessment, getSgFrsAgeBandIndex });
})(typeof globalThis !== "undefined" ? globalThis : window);
