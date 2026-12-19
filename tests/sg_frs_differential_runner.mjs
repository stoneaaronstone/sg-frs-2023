import { readFileSync } from "node:fs";
import vm from "node:vm";

const root = process.cwd();
const source = readFileSync(new URL("../src/sg-frs-calculator.js", import.meta.url), "utf8");
const context = vm.createContext({});
vm.runInContext(source, context);
const calculator = context.SGFRSCalculator;
const cases = JSON.parse(readFileSync(0, "utf8"));
const results = cases.map((item) => {
  const ageIdx = calculator.getSgFrsAgeBandIndex(item.age);
  const assessment = calculator.calculateSgFrsAssessment({
    sex: item.sex,
    ethnicity: item.ethnicity,
    ageIdx,
    tcIdx: item.tc_band,
    hdlIdx: item.hdl_band,
    smoker: item.smoker ? "smoker" : "non-smoker",
    bpTx: item.bp_treated ? "treated" : "untreated",
    sbpIdx: item.sbp_band
  }, calculator.data);
  return {
    agePts: assessment.agePts,
    tcPts: assessment.tcPts,
    hdlPts: assessment.hdlPts,
    smokePts: assessment.smokePts,
    sbpPts: assessment.sbpPts,
    totalPts: assessment.totalPts,
    riskStr: assessment.riskStr,
    numericRisk: assessment.numericRisk,
    tierText: assessment.tierText
  };
});
process.stdout.write(JSON.stringify(results));
