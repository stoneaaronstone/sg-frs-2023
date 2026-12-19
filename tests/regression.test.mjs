import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const htmlDocument = readFileSync(path.join(root, "index.html"), "utf8");
const aboutHtml = readFileSync(path.join(root, "about.html"), "utf8");
const stylesheet = readFileSync(path.join(root, "styles.css"), "utf8");
const privacyHtml = readFileSync(path.join(root, "privacy.html"), "utf8");
const previewHtml = readFileSync(path.join(root, "preview/v1.8/index.html"), "utf8");
const preview19Html = readFileSync(path.join(root, "preview/v1.9/index.html"), "utf8");
const preview19Sw = readFileSync(path.join(root, "preview/v1.9/sw.js"), "utf8");
const preview19Manifest = JSON.parse(readFileSync(path.join(root, "preview/v1.9/manifest.json"), "utf8"));
const preview194Html = readFileSync(path.join(root, "preview/v1.9.4/index.html"), "utf8");
const preview194Sw = readFileSync(path.join(root, "preview/v1.9.4/sw.js"), "utf8");
const preview194Manifest = JSON.parse(readFileSync(path.join(root, "preview/v1.9.4/manifest.json"), "utf8"));
const sw = readFileSync(path.join(root, "sw.js"), "utf8");
const uiThemeAndPwa = readFileSync(path.join(root, "src/ui-theme-and-pwa.js"), "utf8");
const deployWorkflow = readFileSync(path.join(root, ".github/workflows/deploy.yml"), "utf8");
const betaPromotionWorkflow = readFileSync(path.join(root, ".github/workflows/enforce-beta-to-main.yml"), "utf8");
const manifest = JSON.parse(readFileSync(path.join(root, "manifest.json"), "utf8"));
const readme = readFileSync(path.join(root, "README.md"), "utf8");
const feedbackForm = readFileSync(path.join(root, ".github/ISSUE_TEMPLATE/clinical_feedback.yml"), "utf8");
const changelog = readFileSync(path.join(root, "CHANGELOG.md"), "utf8");
const validation = readFileSync(path.join(root, "docs/validation.md"), "utf8");
const sources = readFileSync(path.join(root, "SOURCES.md"), "utf8");
function parseScriptTags(source) {
  const tags = [];
  const lower = source.toLowerCase();
  const isAsciiWhitespace = (code) =>
    code === 32 || code === 9 || code === 10 || code === 13 || code === 12;
  let cursor = 0;

  while (cursor < source.length) {
    const openStart = lower.indexOf("<script", cursor);
    if (openStart === -1) break;

    const afterName = source.charCodeAt(openStart + 7);
    if (afterName !== 62 && !isAsciiWhitespace(afterName)) {
      cursor = openStart + 7;
      continue;
    }

    const openEnd = source.indexOf(">", openStart + 7);
    if (openEnd === -1) break;

    const attributes = source.slice(openStart + 7, openEnd);
    let closeSearch = openEnd + 1;
    let closeStart = -1;
    let closeEnd = -1;

    while (closeSearch < source.length) {
      const candidate = lower.indexOf("</script", closeSearch);
      if (candidate === -1) break;

      const afterCloseName = source.charCodeAt(candidate + 8);
      if (afterCloseName !== 62 && !isAsciiWhitespace(afterCloseName)) {
        closeSearch = candidate + 8;
        continue;
      }

      let bracket = candidate + 8;
      while (isAsciiWhitespace(source.charCodeAt(bracket))) bracket += 1;
      if (source.charCodeAt(bracket) !== 62) {
        closeSearch = candidate + 8;
        continue;
      }

      closeStart = candidate;
      closeEnd = bracket;
      break;
    }

    if (closeStart === -1 || closeEnd === -1) break;

    tags.push({
      attributes,
      content: source.slice(openEnd + 1, closeStart)
    });
    cursor = closeEnd + 1;
  }

  return tags;
}

function extractInlineScripts(source) {
  const scripts = [];
  for (const { attributes, content } of parseScriptTags(source)) {
    if (/\bsrc\s*=/.test(attributes) || /\btype\s*=\s*["'](?:application\/ld\+json|module)["']/i.test(attributes)) continue;
    if (content.trim()) scripts.push(content);
  }
  return scripts;
}

function extractApplicationScripts(source, applicationOnly = false) {
  const scripts = [];
  const appUiScriptPaths = new Set([
    "./src/app-state.js",
    "./src/ui-treatment-panel.js",
    "./src/ui-calculators.js",
    "./src/app-controller.js",
    "./src/ui-theme-and-pwa.js"
  ]);
  for (const { attributes, content } of parseScriptTags(source)) {
    if (/\btype\s*=\s*["'](?:application\/ld\+json|module)["']/i.test(attributes)) continue;
    const src = attributes.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    if (src) {
      const assetPath = src[1];
      if (!assetPath.startsWith("./src/") || (applicationOnly && !appUiScriptPaths.has(assetPath))) continue;
      scripts.push(readFileSync(path.join(root, assetPath.slice(2)), "utf8"));
      continue;
    }
    if (content.trim()) scripts.push(content);
  }
  return scripts;
}

test("script extraction handles closing-tag whitespace, ordering, exclusions and malformed input", () => {
  for (const closingTag of ["</script>", "</script >", "</SCRIPT>", "</script   \n>"]) {
    const source = '<script>payload()' + closingTag;
    const parsed = parseScriptTags(source);
    assert.equal(parsed.length, 1, closingTag + " must parse as one script");
    assert.equal(parsed[0].content, "payload()");
    const oldPatternWouldFindClosingDelimiter = source.toLowerCase().includes("</script>");
    assert.equal(oldPatternWouldFindClosingDelimiter,
      closingTag === "</script>" || closingTag === "</SCRIPT>",
      "the former pattern's exact closing delimiter misses whitespace variants: " + JSON.stringify(closingTag));
  }

  const orderedDocument =
    '<script>firstInline()</script >' +
    '<script src="./src/app-state.js"></script>' +
    '<script>secondInline()</SCRIPT   \n>' +
    '<script type="application/ld+json">{"@type":"Thing"}</script>' +
    '<script type="module">import "./module.js";</script>';

  const parsed = parseScriptTags(orderedDocument);
  assert.deepEqual(parsed.map(({ content }) => content), [
    "firstInline()", "", "secondInline()", '{"@type":"Thing"}', 'import "./module.js";'
  ]);
  assert.deepEqual(extractInlineScripts(orderedDocument), [
    "firstInline()", "secondInline()"
  ], "JSON-LD, module and external scripts must be excluded from inline extraction");

  const applicationScripts = extractApplicationScripts(orderedDocument);
  assert.equal(applicationScripts.length, 3);
  assert.equal(applicationScripts[0], "firstInline()");
  assert.equal(applicationScripts[1], readFileSync(path.join(root, "src/app-state.js"), "utf8"));
  assert.equal(applicationScripts[2], "secondInline()",
    "inline and external scripts must preserve document order");
  assert.deepEqual(extractApplicationScripts(orderedDocument, true), [
    "firstInline()",
    readFileSync(path.join(root, "src/app-state.js"), "utf8"),
    "secondInline()"
  ], "application-only extraction must preserve inline scripts and retain its existing external-source allowlist");

  const htmlLikeContent =
    '<script>const sample = "<div>not a script</div>";' +
    'const tag = "<scripting>not a script</scripting>";</script >' +
    '<script>afterHtmlLikeStrings()</script>';
  assert.deepEqual(extractInlineScripts(htmlLikeContent), [
    'const sample = "<div>not a script</div>";const tag = "<scripting>not a script</scripting>";',
    "afterHtmlLikeStrings()"
  ]);

  for (const malformed of [
    "<script>unterminated",
    "<script src='./missing.js'",
    "<script>content</scriptx>still unclosed",
    "<scriptx>not a script</scriptx>"
  ]) {
    assert.doesNotThrow(() => parseScriptTags(malformed));
    assert.deepEqual(parseScriptTags(malformed), [],
      "malformed or unclosed script input must terminate without partial extraction");
  }
});

const inlineScript = extractApplicationScripts(htmlDocument).join("\n");
const applicationScript = extractApplicationScripts(htmlDocument, true).join("\n");
const html = htmlDocument + "\n" + inlineScript;
const appControllerSource = readFileSync(path.join(root, "src/app-controller.js"), "utf8");
const calculatorModule = readFileSync(path.join(root, "src/sg-frs-calculator.js"), "utf8");
const dlcnModule = readFileSync(path.join(root, "src/dlcn.js"), "utf8");
const pitavastatinRenalModule = readFileSync(path.join(root, "src/pitavastatin-renal.js"), "utf8");
const rosuvastatinRenalModule = readFileSync(path.join(root, "src/rosuvastatin-renal.js"), "utf8");
const cockcroftGaultModule = readFileSync(path.join(root, "src/cockcroft-gault.js"), "utf8");
const statinInteractionModule = readFileSync(path.join(root, "src/statin-interactions.js"), "utf8");
const statinIntensityModule = readFileSync(path.join(root, "src/statin-intensity.js"), "utf8");
const proposedStatinDoseOptionsModule = readFileSync(path.join(root, "src/proposed-statin-dose-options.js"), "utf8");
const aceLipidTargetsModule = readFileSync(path.join(root, "src/ace-lipid-targets.js"), "utf8");
const triglycerideAssessmentModule = readFileSync(path.join(root, "src/triglyceride-assessment.js"), "utf8");
const triglycerideDecisionRouterModule = readFileSync(path.join(root, "src/triglyceride-decision-router.js"), "utf8");
const statinRenalDoseSelectorModule = readFileSync(path.join(root, "src/statin-renal-dose-selector.js"), "utf8");
const crclStateTransitionsModule = readFileSync(path.join(root, "src/crcl-state-transitions.js"), "utf8");
const treatmentProposalStateModule = readFileSync(path.join(root, "src/treatment-proposal-state.js"), "utf8");
const fhAssessmentStateModule = readFileSync(path.join(root, "src/fh-assessment-state.js"), "utf8");
const dialysisCkdStateModule = readFileSync(path.join(root, "src/dialysis-ckd-state.js"), "utf8");
const dmRiskFactorStateModule = readFileSync(path.join(root, "src/dm-risk-factor-state.js"), "utf8");
const fhDisclosureStateModule = readFileSync(path.join(root, "src/fh-disclosure-state.js"), "utf8");
const lipidPathwayResolverModule = readFileSync(path.join(root, "src/lipid-pathway-resolver.js"), "utf8");
const clinicalNumberFormattingModule = readFileSync(path.join(root, "src/clinical-number-formatting.js"), "utf8");
const clinicalSummaryModule = readFileSync(path.join(root, "src/clinical-summary.js"), "utf8");
const exclusionStatusResolverModule = readFileSync(path.join(root, "src/exclusion-status-resolver.js"), "utf8");
const selectedTreatmentSummaryModule = readFileSync(path.join(root, "src/selected-treatment-summary.js"), "utf8");
const clinicalMessageTextModule = readFileSync(path.join(root, "src/clinical-message-text.js"), "utf8");
const sgFrsApplicabilityResolverModule = readFileSync(path.join(root, "src/sg-frs-applicability-resolver.js"), "utf8");
const ldlFhAlertResolverModule = readFileSync(path.join(root, "src/ldl-fh-alert-resolver.js"), "utf8");
const crclContextResolverModule = readFileSync(path.join(root, "src/crcl-context-resolver.js"), "utf8");
const uiTreatmentPanelModule = readFileSync(path.join(root, "src/ui-treatment-panel.js"), "utf8");
const appControllerModule = readFileSync(path.join(root, "src/app-controller.js"), "utf8");
const progressiveDisclosureViewModelModule = readFileSync(path.join(root, "src/progressive-disclosure-view-model.js"), "utf8");
const ldlWorkflowViewModelModule = readFileSync(path.join(root, "src/ldl-workflow-view-model.js"), "utf8");
const currentStatinDoseOptionsModule = readFileSync(path.join(root, "src/current-statin-dose-options.js"), "utf8");
const currentStatinDoseOptionsContext = vm.createContext({});
vm.runInContext(currentStatinDoseOptionsModule, currentStatinDoseOptionsContext);
const proposedStatinDoseOptionsContext = vm.createContext({});
vm.runInContext(statinIntensityModule, proposedStatinDoseOptionsContext);
vm.runInContext(proposedStatinDoseOptionsModule, proposedStatinDoseOptionsContext);
assert.ok(inlineScript, "main application script must exist");

function findBalancedBlock(source, openIndex) {
  const opener = source[openIndex];
  const closer = opener === "{" ? "}" : opener === "[" ? "]" : null;
  assert.ok(closer, "balanced-block opener must be { or [");
  let depth = 0, quote = null, escaped = false, lineComment = false, blockComment = false;
  for (let i = openIndex; i < source.length; i += 1) {
    const ch = source[i], next = source[i + 1];
    if (lineComment) { if (ch === "\n") lineComment = false; continue; }
    if (blockComment) { if (ch === "*" && next === "/") { blockComment = false; i += 1; } continue; }
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === "/" && next === "/") { lineComment = true; i += 1; continue; }
    if (ch === "/" && next === "*") { blockComment = true; i += 1; continue; }
    if (ch === "'" || ch === '"' || ch === "\`") { quote = ch; continue; }
    if (ch === opener) depth += 1;
    if (ch === closer && --depth === 0) return i + 1;
  }
  throw new Error("Unclosed balanced block");
}

function extractFunction(name) {
  const source = name === "calculateSgFrsAssessment" ? calculatorModule : name === "getFhEscalationGuidance" ? appControllerSource : applicationScript;
  const start = source.indexOf("function " + name + "(");
  assert.notEqual(start, -1, "function " + name + " must exist in application source");
  const open = source.indexOf("{", start);
  return source.slice(start, findBalancedBlock(source, open));
}

function loadFunctions(names, globals = {}) {
  const dependencies = {
    getPitavastatinCrclBand: [],
    pitavastatinDoseOptionsForCrCl: [],
    updateTreatmentControls: ["decimalToFraction", "compareFractionToInteger", "getPitavastatinCrclBand", "getRecordedStatinIntensity"],
    updatePrimaryMedicationActionHighlight: [],
    clearSupersededTreatmentProposal: [],
    selectedOptionSummary: [],
    recommendedStatinIntensity: [],
    updateLdlTreatmentDecision: ["decimalToFraction", "compareFractionToInteger", "getPitavastatinCrclBand", "recommendedStatinIntensity", "clearSupersededTreatmentProposal"]
  };
  const ordered = [];
  const add = (name) => {
    if (ordered.includes(name)) return;
    (dependencies[name] || []).forEach(add);
    ordered.push(name);
  };
  names.forEach(add);
  const calculatorContext = vm.createContext({});
  vm.runInContext(calculatorModule, calculatorContext);
  const dlcnContext = vm.createContext({});
  vm.runInContext(dlcnModule, dlcnContext);
  const renalContext = vm.createContext({});
  vm.runInContext(pitavastatinRenalModule, renalContext);
  const rosuvastatinContext = vm.createContext({});
  vm.runInContext(rosuvastatinRenalModule, rosuvastatinContext);
  const cockcroftGaultContext = vm.createContext({});
  vm.runInContext(cockcroftGaultModule, cockcroftGaultContext);
  const statinInteractionContext = vm.createContext({});
  vm.runInContext(statinInteractionModule, statinInteractionContext);
  const statinIntensityContext = vm.createContext({});
  vm.runInContext(statinIntensityModule, statinIntensityContext);
  const aceLipidTargetsContext = vm.createContext({});
  vm.runInContext(aceLipidTargetsModule, aceLipidTargetsContext);
  const triglycerideAssessmentContext = vm.createContext({});
  vm.runInContext(triglycerideAssessmentModule, triglycerideAssessmentContext);
  const triglycerideDecisionRouterContext = vm.createContext({});
  vm.runInContext(triglycerideDecisionRouterModule, triglycerideDecisionRouterContext);
  const statinRenalDoseSelectorContext = vm.createContext({});
  vm.runInContext(statinRenalDoseSelectorModule, statinRenalDoseSelectorContext);
  const crclStateTransitionsContext = vm.createContext({});
  vm.runInContext(crclStateTransitionsModule, crclStateTransitionsContext);
  const treatmentProposalStateContext = vm.createContext({});
  vm.runInContext(treatmentProposalStateModule, treatmentProposalStateContext);
  const fhAssessmentStateContext = vm.createContext({});
  vm.runInContext(fhAssessmentStateModule, fhAssessmentStateContext);
  const fhDisclosureStateContext = vm.createContext({});
  vm.runInContext(fhDisclosureStateModule, fhDisclosureStateContext);
  const lipidPathwayResolverContext = vm.createContext({});
  vm.runInContext(lipidPathwayResolverModule, lipidPathwayResolverContext);
  const exclusionStatusResolverContext = vm.createContext({});
  vm.runInContext(exclusionStatusResolverModule, exclusionStatusResolverContext);
  const clinicalMessageTextContext = vm.createContext({});
  vm.runInContext(clinicalMessageTextModule, clinicalMessageTextContext);
  const clinicalMessageText = clinicalMessageTextContext.ClinicalMessageText;
  const sgFrsApplicabilityContext = vm.createContext({});
  vm.runInContext(sgFrsApplicabilityResolverModule, sgFrsApplicabilityContext);
  const sgFrsApplicabilityResolver = sgFrsApplicabilityContext.SgFrsApplicabilityResolver;
  const ldlFhAlertResolverContext = vm.createContext({});
  vm.runInContext(ldlFhAlertResolverModule, ldlFhAlertResolverContext);
  const crclContextResolverContext = vm.createContext({});
  vm.runInContext(crclContextResolverModule, crclContextResolverContext);
  const progressiveDisclosureViewModelContext = vm.createContext({});
  vm.runInContext(progressiveDisclosureViewModelModule, progressiveDisclosureViewModelContext);
  const ldlWorkflowViewModelContext = vm.createContext({});
  vm.runInContext(ldlWorkflowViewModelModule, ldlWorkflowViewModelContext);
  const context = vm.createContext({ CurrentStatinDoseOptions: currentStatinDoseOptionsContext.CurrentStatinDoseOptions, ProposedStatinDoseOptions: proposedStatinDoseOptionsContext.ProposedStatinDoseOptions, CrclContextResolver: crclContextResolverContext.CrclContextResolver, ProgressiveDisclosureViewModel: progressiveDisclosureViewModelContext.ProgressiveDisclosureViewModel, LdlWorkflowViewModel: ldlWorkflowViewModelContext.LdlWorkflowViewModel, LdlFhAlertResolver: ldlFhAlertResolverContext.LdlFhAlertResolver, SgFrsApplicabilityResolver: sgFrsApplicabilityResolver, ClinicalMessageText: clinicalMessageText, renderClinicalMessageAsText: (target, markup) => { if (!target) return; target.textContent = clinicalMessageText.toPlainText(markup); if (target.style) target.style.whiteSpace = "pre-line"; }, ExclusionStatusResolver: exclusionStatusResolverContext.ExclusionStatusResolver, SGFRSCalculator: calculatorContext.SGFRSCalculator, SG_FRS_2023_DATA: calculatorContext.SGFRSCalculator.data, FhDisclosureState: fhDisclosureStateContext.FhDisclosureState, LipidPathwayResolver: lipidPathwayResolverContext.LipidPathwayResolver, ACELipidTargets: aceLipidTargetsContext.ACELipidTargets, TriglycerideAssessment: triglycerideAssessmentContext.TriglycerideAssessment, TriglycerideDecisionRouter: triglycerideDecisionRouterContext.TriglycerideDecisionRouter, StatinRenalDoseSelector: statinRenalDoseSelectorContext.StatinRenalDoseSelector, CrclStateTransitions: crclStateTransitionsContext.CrclStateTransitions, TreatmentProposalState: treatmentProposalStateContext.TreatmentProposalState, FhAssessmentState: fhAssessmentStateContext.FhAssessmentState, DLCNScorer: dlcnContext.DLCNScorer, PitavastatinRenalRules: renalContext.PitavastatinRenalRules, RosuvastatinRenalGuidance: rosuvastatinContext.RosuvastatinRenalGuidance, CockcroftGaultCalculator: cockcroftGaultContext.CockcroftGaultCalculator, ClinicalNumberFormatting: (() => { const c = vm.createContext({}); vm.runInContext(clinicalNumberFormattingModule, c); return c.ClinicalNumberFormatting; })(), StatinInteractionGuidance: statinInteractionContext.StatinInteractionGuidance, StatinIntensityRules: statinIntensityContext.StatinIntensityRules, historicalLdlExpanded: false, ...globals });
  const safetyNoteDeclaration = uiTreatmentPanelModule.match(/^\s*const EZETIMIBE_SAFETY_NOTE = .*;$/m)?.[0];
  assert.ok(safetyNoteDeclaration, "ezetimibe safety note must be declared in the treatment panel source");
  vm.runInContext(safetyNoteDeclaration, context);
  const declarations = ordered.map(extractFunction).join("\n");
  const exports = ordered.map((name) => JSON.stringify(name) + ": " + name).join(", ");
  vm.runInContext(declarations + "\nthis.__exports = { " + exports + " };", context);
  return { functions: context.__exports, context };
}

function loadScoreData() {
  const context = vm.createContext({});
  vm.runInContext(calculatorModule, context);
  assert.ok(context.SGFRSCalculator, "SG-FRS calculator module must expose its API");
  return context.SGFRSCalculator.data;
}

test("Statin interaction guidance module loads before the app and is precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/statin-interactions.js"') < html.indexOf("function getStatinInteractionDoseRule("));
  assert.match(statinInteractionModule, /root\.StatinInteractionGuidance = Object\.freeze/);
  assert.ok(sw.includes('"./src/statin-interactions.js"'));
  assert.ok(sw.indexOf('const STATIC_ASSET_URLS') < sw.indexOf('"./src/statin-interactions.js"', sw.indexOf('const STATIC_ASSET_URLS')));
});

test("Statin interaction module preserves all ACE entries and matching semantics", () => {
  const context = vm.createContext({});
  vm.runInContext(statinInteractionModule, context);
  const api = context.StatinInteractionGuidance;
  assert.equal(api.interactions.length, 31);
  const matched = JSON.parse(JSON.stringify(api.getApplicableInteractions("rosuvastatin", ["fenofibrate", "colchicine", "clarithromycin"])));
  assert.deepEqual(matched.map(item => item.medicine), ["colchicine", "fenofibrate"]);
  assert.equal(api.getApplicableInteractions("atorvastatin", ["nirmatrelvir-ritonavir"]).length, 0);
  assert.equal(api.getApplicableInteractions("simvastatin", ["nirmatrelvir-ritonavir"]).length, 1);
});

test("Cockcroft–Gault calculation module loads before the app and is precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/cockcroft-gault.js"') < html.indexOf("function calculateCockcroftGault("));
  assert.match(cockcroftGaultModule, /root\.CockcroftGaultCalculator = Object\.freeze/);
  assert.ok(sw.includes('"./src/cockcroft-gault.js"'));
  assert.ok(sw.indexOf('const STATIC_ASSET_URLS') < sw.indexOf('"./src/cockcroft-gault.js"', sw.indexOf('const STATIC_ASSET_URLS')));
});

test("Cockcroft–Gault pure module preserves exact rational calculation and renal bands", () => {
  const context = vm.createContext({});
  vm.runInContext(cockcroftGaultModule, context);
  const cg = context.CockcroftGaultCalculator;
  const male = cg.calculateCockcroftGault({ age: 40, sex: "male", weight: "72.00", serumCreatinine: "1.00", unit: "mgdl" });
  assert.ok(Math.abs(male.crcl - 100) < 1e-10);
  assert.equal(cg.crclBandFromFraction(male.exactCrcl), "ge60");
  const female = cg.calculateCockcroftGault({ age: 40, sex: "female", weight: "72", serumCreatinine: "1", unit: "mgdl" });
  assert.ok(Math.abs(female.crcl - 85) < 1e-10);
  const si = cg.calculateCockcroftGault({ age: 40, sex: "male", weight: "72", serumCreatinine: "88.4", unit: "umol" });
  assert.ok(Math.abs(si.crcl - 100) < 1e-10);
  assert.equal(cg.crclBandFromDecimal("29.9999999999999999"), "lt30");
  assert.equal(cg.crclBandFromDecimal("30"), "30to59");
  assert.equal(cg.crclBandFromDecimal("59.9999999999999999"), "30to59");
  assert.equal(cg.crclBandFromDecimal("60"), "ge60");
  assert.equal(cg.calculateCockcroftGault({ age: 17, sex: "male", weight: "72", serumCreatinine: "1", unit: "mgdl" }), null);
});

test("Pitavastatin renal rules module loads before the app and is precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/pitavastatin-renal.js"') < html.indexOf("function getPitavastatinCrclBand("));
  assert.match(pitavastatinRenalModule, /root\.PitavastatinRenalRules = Object\.freeze/);
  assert.ok(sw.includes('"./src/pitavastatin-renal.js"'));
});

test("Rosuvastatin renal guidance module loads before the app and is precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/rosuvastatin-renal.js"') < html.indexOf("function evaluateRosuvastatinRenal("));
  assert.match(rosuvastatinRenalModule, /root\.RosuvastatinRenalGuidance = Object\.freeze/);
  assert.ok(sw.includes('"./src/rosuvastatin-renal.js"'));
  assert.ok(sw.indexOf('const STATIC_ASSET_URLS') < sw.indexOf('"./src/rosuvastatin-renal.js"', sw.indexOf('const STATIC_ASSET_URLS')));
});

test("CrCl state-transition module loads before the app and is precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/crcl-state-transitions.js"') < html.indexOf("function invalidateCrclForDialysisTransition("));
  assert.match(crclStateTransitionsModule, /root\.CrclStateTransitions = Object\.freeze/);
  assert.ok(sw.includes('"./src/crcl-state-transitions.js"'));
  assert.ok(sw.indexOf('const STATIC_ASSET_URLS') < sw.indexOf('"./src/crcl-state-transitions.js"', sw.indexOf('const STATIC_ASSET_URLS')));
});

test("CrCl state transitions invalidate only when the existing workflow requires it", () => {
  const context = vm.createContext({});
  vm.runInContext(crclStateTransitionsModule, context);
  const resolve = context.CrclStateTransitions.resolveCrclInvalidation;
  const activeCalculated = { crcl: 52.4, crclBand: "30to59", crclSource: "calculator", crclExact: { numerator: "262", denominator: "5" } };
  const activeManual = { crcl: 48, crclBand: "30to59", crclSource: "manual", crclExact: null };
  const untouched = { crcl: null, crclBand: null, crclSource: null, crclExact: null };
  for (const reason of ["dialysis-transition"]) {
    const result = resolve({ reason, crclState: activeCalculated });
    assert.equal(result.invalidated, true);
    assert.deepEqual({ ...result.nextState }, untouched);
  }
  for (const crclState of [activeCalculated, activeManual]) {
    const result = resolve({ reason: "calculator-input-change", crclState });
    assert.equal(result.invalidated, true);
    assert.deepEqual({ ...result.nextState }, untouched);
  }
  const invalidUnapplied = resolve({ reason: "calculator-input-change", crclState: activeCalculated, hasUnappliedInvalidManualInput: true });
  assert.equal(invalidUnapplied.invalidated, true);
  const noAppliedValue = resolve({ reason: "calculator-input-change", crclState: untouched, hasUnappliedInvalidManualInput: false });
  assert.equal(noAppliedValue.invalidated, false);
  assert.deepEqual({ ...noAppliedValue.nextState }, untouched);
  const invalidManualDraft = resolve({ reason: "calculator-input-change", crclState: untouched, hasUnappliedInvalidManualInput: true });
  assert.equal(invalidManualDraft.invalidated, true);
  const unrelatedReason = resolve({ reason: "unrelated", crclState: activeCalculated });
  assert.equal(unrelatedReason.invalidated, false);
  assert.deepEqual({ ...unrelatedReason.nextState }, activeCalculated);
  assert.deepEqual(activeCalculated, { crcl: 52.4, crclBand: "30to59", crclSource: "calculator", crclExact: { numerator: "262", denominator: "5" } });
});

test("Statin renal dose selector module loads before the app and is precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/statin-renal-dose-selector.js"') < html.indexOf("function updateTreatmentControls("));
  assert.match(statinRenalDoseSelectorModule, /root\.StatinRenalDoseSelector = Object\.freeze/);
  assert.ok(sw.includes('"./src/statin-renal-dose-selector.js"'));
  assert.ok(sw.indexOf('const STATIC_ASSET_URLS') < sw.indexOf('"./src/statin-renal-dose-selector.js"', sw.indexOf('const STATIC_ASSET_URLS')));
});

test("statin renal dose selector preserves existing renal and dialysis dose gates", () => {
  const context = vm.createContext({});
  vm.runInContext(statinRenalDoseSelectorModule, context);
  const select = context.StatinRenalDoseSelector.selectStatinRenalDoseOptions;
  const base = ["5 mg once daily", "10 mg once daily", "20 mg once daily", "40 mg once daily"];
  assert.deepEqual(Array.from(select({ drug: "rosuvastatin", baseDoseOptions: base, crclValid: false }).doseOptions), base);
  assert.deepEqual(Array.from(select({ drug: "rosuvastatin", baseDoseOptions: base, crclValid: true, crclBand: "lt30" }).doseOptions), []);
  assert.deepEqual(Array.from(select({ drug: "rosuvastatin", baseDoseOptions: base, crclValid: true, crclBand: "30to59" }).doseOptions), ["5 mg once daily", "10 mg once daily", "20 mg once daily"]);
  assert.deepEqual(Array.from(select({ drug: "rosuvastatin", baseDoseOptions: base, crclValid: true, crclBand: "ge60" }).doseOptions), base);
  assert.deepEqual(Array.from(select({ drug: "pitavastatin", pitavastatinDoseOptions: ["1 mg once daily", "2 mg once daily", "4 mg once daily"], dialysisDependent: true }).doseOptions), ["1 mg once daily", "2 mg once daily"]);
  assert.deepEqual(Array.from(select({ drug: "pitavastatin", pitavastatinDoseOptions: ["1 mg once daily", "2 mg once daily", "4 mg once daily"], dialysisDependent: false }).doseOptions), ["1 mg once daily", "2 mg once daily", "4 mg once daily"]);
  const pravastatinBase = ["40 mg once daily"];
  const expectedPravastatin = [
    "10 mg once daily (low-intensity; renal starting dose only if moderate-to-severe impairment is clinically established)",
    "40 mg once daily (moderate-intensity)"
  ];
  assert.deepEqual(Array.from(select({ drug: "pravastatin", baseDoseOptions: pravastatinBase }).doseOptions), expectedPravastatin);
  assert.deepEqual(Array.from(select({ drug: "pravastatin", baseDoseOptions: pravastatinBase, crclValid: false }).doseOptions), expectedPravastatin);
  assert.deepEqual(Array.from(select({ drug: "pravastatin", baseDoseOptions: pravastatinBase, crclValid: true, crclBand: "ge60" }).doseOptions), expectedPravastatin);
  assert.deepEqual(Array.from(select({ drug: "pravastatin", baseDoseOptions: pravastatinBase, crclValid: true, crclBand: "lt30" }).doseOptions), expectedPravastatin);
  assert.deepEqual(Array.from(select({ drug: "atorvastatin", baseDoseOptions: base, crclValid: true, crclBand: "lt30" }).doseOptions), base);
});

test("DLCN scoring module loads before the app and is precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/dlcn.js"') < html.indexOf("function calculateDLCN()"));
  assert.match(dlcnModule, /root\.DLCNScorer = Object\.freeze/);
  assert.ok(sw.includes('"./src/dlcn.js"'));
});

test("ACE lipid target module loads before the app and is precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/ace-lipid-targets.js"') < html.indexOf("function getAcePrimaryPreventionTarget"));
  assert.match(aceLipidTargetsModule, /root.ACELipidTargets = Object.freeze/);
  assert.ok(sw.includes('"./src/ace-lipid-targets.js"'));
});

test("FH disclosure state module loads before the app and is precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/fh-disclosure-state.js"') < html.indexOf("function syncFhExpandedState"));
  assert.match(fhDisclosureStateModule, /root\.FhDisclosureState = Object\.freeze/);
  assert.ok(sw.includes('"./src/fh-disclosure-state.js"'));
  assert.ok(sw.indexOf('const STATIC_ASSET_URLS') < sw.indexOf('"./src/fh-disclosure-state.js"', sw.indexOf('const STATIC_ASSET_URLS')));
});

test("FH disclosure state preserves clinician override and automatic expansion precedence", () => {
  const context = vm.createContext({});
  vm.runInContext(fhDisclosureStateModule, context);
  const resolve = context.FhDisclosureState.resolveFhExpanded;
  assert.equal(resolve(false, false, null), false);
  assert.equal(resolve(true, false, null), true);
  assert.equal(resolve(true, true, null), false);
  assert.equal(resolve(false, true, null), false);
  assert.equal(resolve(true, false, true), true);
  assert.equal(resolve(false, false, true), true);
  assert.equal(resolve(true, false, false), false);
  assert.equal(resolve(false, false, false), false);
  assert.equal(resolve(true, false, undefined), false);
  assert.equal(resolve(true, false, 1), true);
});

test("Triglyceride classification module loads before the app and is precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/triglyceride-assessment.js"') < html.indexOf("function updateTriglycerideDecision"));
  assert.match(triglycerideAssessmentModule, /root\.TriglycerideAssessment = Object\.freeze/);
  assert.ok(sw.includes('"./src/triglyceride-assessment.js"'));
  assert.equal((sw.match(/"\.\/src\/triglyceride-assessment\.js"/g) || []).length, 3);
});

test("TG decision router preserves workflow precedence and renal safety gates", () => {
  const context = vm.createContext({});
  vm.runInContext(triglycerideDecisionRouterModule, context);
  const resolve = context.TriglycerideDecisionRouter.resolveTriglycerideDecision;
  const base = { category: "high", secondaryReviewed: true, dialysisDependent: false, fibrateSelected: true, crcl: 75, crclBand: "gte60" };
  const stage = overrides => resolve({ ...base, ...overrides }).stage;
  assert.equal(stage({ category: "empty" }), "empty");
  assert.equal(stage({ category: "invalid" }), "invalid");
  assert.equal(stage({ category: "normal" }), "normal");
  assert.equal(stage({ category: "elevated" }), "elevated");
  assert.equal(stage({ category: "severe" }), "severe");
  assert.equal(stage({ dialysisDependent: true, secondaryReviewed: false, fibrateSelected: false }), "dialysis");
  assert.equal(stage({ secondaryReviewed: false, fibrateSelected: false }), "secondary-review");
  assert.equal(stage({ fibrateSelected: false }), "fibrate-decision");
  assert.equal(stage({ crcl: null }), "crcl-unassessed");
  assert.equal(stage({ crcl: 0, crclBand: "lt30" }), "crcl-invalid");
  assert.equal(stage({ crcl: 20, crclBand: "lt30" }), "crcl-lt30");
  assert.equal(stage({ crcl: 45, crclBand: "30to59" }), "crcl-30to59");
  assert.equal(stage({ crcl: 60, crclBand: "gte60" }), "crcl-ge60");
  const unassessed = resolve({ category: "high", secondaryReviewed: true, fibrateSelected: true, crcl: null, crclBand: null });
  assert.equal(unassessed.stage, "crcl-unassessed");
  assert.equal(unassessed.showFibrateChoice, true);
  assert.equal(unassessed.clearFibrateSelection, false);

  // Dialysis routes to specialist assessment and must never expose the routine
  // fenofibrate initiation control, even after secondary-cause review.
  for (const secondaryReviewed of [false, true]) {
    const dialysis = resolve({
      category: "high", secondaryReviewed, dialysisDependent: true,
      fibrateSelected: true, crcl: 75, crclBand: "gte60"
    });
    assert.equal(dialysis.stage, "dialysis");
    assert.equal(dialysis.showFibrateChoice, false);
    assert.equal(dialysis.clearFibrateSelection, true);
  }
  assert.equal(resolve({ category: "elevated", secondaryReviewed: true }).clearFibrateSelection, true);
});

test("Triglyceride classification preserves exact input and clinical threshold boundaries", () => {
  const context = vm.createContext({});
  vm.runInContext(triglycerideAssessmentModule, context);
  const classify = context.TriglycerideAssessment.classifyTriglycerideValue;
  assert.equal(classify(null), "empty");
  assert.equal(classify(undefined), "empty");
  assert.equal(classify(Number.NaN), "invalid");
  assert.equal(classify(-0.01), "invalid");
  assert.equal(classify(0), "normal");
  assert.equal(classify(1.7), "normal");
  assert.equal(classify(1.700001), "elevated");
  assert.equal(classify(4.5), "elevated");
  assert.equal(classify(4.500001), "high");
  assert.equal(classify(9.999999), "high");
  assert.equal(classify(10), "severe");
  assert.equal(classify(100), "severe");
  assert.equal(classify(100.000001), "invalid");
  assert.equal(classify("4.6"), "invalid");
});

test("Statin intensity rules module loads before the app and is precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/statin-intensity.js"') < html.indexOf("function recommendedStatinIntensity"));
  assert.match(statinIntensityModule, /root.StatinIntensityRules = Object.freeze/);
  assert.ok(sw.includes('"./src/statin-intensity.js"'));
});

test("main application loads the external stylesheet and precaches it for offline use", () => {
  assert.match(html, /<link rel="stylesheet" href="\.\/styles\.css"\s*\/>/);
  assert.doesNotMatch(html, /<style\b/i);
  assert.ok(stylesheet.includes(":root"));
  assert.ok(stylesheet.includes('data-theme="dark"'));
  assert.ok(sw.includes('"./styles.css"'));
  const staticAssetList = sw.split("const STATIC_ASSET_URLS = new Set")[1] || "";
  assert.ok(staticAssetList.includes('"./styles.css"'));
  assert.match(sw, /const CACHE_NAME = "sg-frs-2023-v\d+"/);
});

test("SG-FRS age-band helper is exposed by the existing calculator module", () => {
  assert.match(calculatorModule, /getSgFrsAgeBandIndex/);
  const context = vm.createContext({});
  vm.runInContext(calculatorModule, context);
  const getBand = context.SGFRSCalculator.getSgFrsAgeBandIndex;
  assert.equal(getBand(19), null);
  assert.equal(getBand(20), 0);
  assert.equal(getBand(34), 0);
  assert.equal(getBand(35), 1);
  assert.equal(getBand(39), 1);
  assert.equal(getBand(40), 2);
  assert.equal(getBand(44), 2);
  assert.equal(getBand(45), 3);
  assert.equal(getBand(74), 8);
  assert.equal(getBand(75), 9);
  assert.equal(getBand(79), 9);
  assert.equal(getBand(80), null);
  assert.equal(getBand("35"), 1);
  assert.equal(getBand("35.5"), null);
  assert.equal(getBand(""), null);
  assert.equal(getBand(null), null);
  assert.equal(getBand("not-an-age"), null);
});

test("SG-FRS scoring module loads before the app and is precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/sg-frs-calculator.js"') < html.indexOf('const SG_FRS_2023_DATA = window.SGFRSCalculator.data'));
  assert.match(calculatorModule, /root\.SGFRSCalculator = Object\.freeze/);
  const currentCacheName = sw.match(/const CACHE_NAME = "(sg-frs-2023-v\d+)"/)?.[1];
  const previousCacheName = sw.match(/Previous cache namespace retired by this update: (sg-frs-2023-v\d+)/)?.[1];
  const cacheVersion = name => Number(name?.match(/-v(\d+)$/)?.[1]);
  assert.ok(currentCacheName, "service worker must declare its current cache namespace");
  assert.ok(previousCacheName, "service worker must declare its retired cache namespace");
  assert.equal(cacheVersion(currentCacheName), cacheVersion(previousCacheName) + 1,
    "service-worker cache namespace must increment from the retired namespace");
  assert.ok(sw.includes('"./index.html"') && sw.includes('"./src/sg-frs-calculator.js"'));
  assert.doesNotMatch(sw, /OPTIONAL_APP_ASSETS/, "optional assets must not launch untracked install-time precache work");
  const installHandler = sw.slice(sw.indexOf('self.addEventListener("install"'), sw.indexOf('self.addEventListener("activate"'));
  assert.doesNotMatch(installHandler, /Promise\.all\(OPTIONAL_APP_ASSETS/, "install must not start detached optional cache writes");
  assert.match(sw, /const STATIC_ASSET_URLS = new Set\([\s\S]*?manifest\.json[\s\S]*?icon-maskable\.svg/, "optional assets remain cached on demand through the static allowlist");
  for (const asset of ["./src/sg-frs-calculator.js", "./src/dlcn.js", "./src/pitavastatin-renal.js", "./src/rosuvastatin-renal.js", "./src/cockcroft-gault.js", "./src/statin-interactions.js", "./src/statin-intensity.js", "./src/ace-lipid-targets.js", "./src/triglyceride-assessment.js", "./src/triglyceride-decision-router.js", "./src/statin-renal-dose-selector.js", "./src/crcl-state-transitions.js", "./src/treatment-proposal-state.js", "./src/fh-assessment-state.js", "./src/dialysis-ckd-state.js", "./src/fh-disclosure-state.js", "./src/lipid-pathway-resolver.js", "./src/theme-appearance.js", "./src/clinical-number-formatting.js", "./src/clinical-summary.js"]) {
    assert.ok(sw.includes(`"${asset}"`), `${asset} must be precached`);
  }
  assert.ok(sw.match(/const STATIC_ASSET_URLS = new Set\([\s\S]*?fh-assessment-state\.js/), "FH assessment module must use the static-asset cache allowlist");
});

test("FH pathway explains specialist referral, GAC genetic-testing criteria and cascade testing", () => {
  assert.match(html, /Clinical suspicion:[\s\S]*DLCN/);
  assert.match(html, /Singapore Citizen \/ PR[\s\S]*≥5\.5 mmol\/L/);
  assert.match(html, /Below GAC threshold:[\s\S]*specialist referral outside GAC/);
  assert.match(html, /cascade testing of first-degree biological relatives/);
});
 
test("FH genetic testing distinguishes unassessed, negative and pathogenic results", () => {
  assert.match(html, /id="fhGenetic"[^>]*>[\s\S]*?Not assessed \/ no genetic report/);
  assert.match(html, /Tested: no pathogenic \/ likely pathogenic variant \(0 points\)/);
  assert.match(html, /Pathogenic \/ likely pathogenic variant in LDLR, APOB or PCSK9 \(\+8 points\)/);
  assert.match(html, /class="section-guide fh-genetic-guide"[\s\S]*?ⓘ Guidance[\s\S]*?“Not assessed” contributes 0 points but is not a negative test/);
  assert.match(stylesheet, /\.fh-genetic-label-row[\s\S]*?\.fh-genetic-guide > summary/);
  assert.match(html, /A documented negative panel contributes 0 points but does not exclude clinical FH/);
  assert.match(html, /Do not score a variant of uncertain significance \(VUS\)/);
  assert.match(html, /genetic confirmation is not required/);
  assert.doesNotMatch(html, /type="checkbox" id="fhGenetic"/);
});

test("ACE FH target resolver covers exact age and additional-risk boundaries without assuming unassessed risk is absent", () => {
  const { functions } = loadFunctions(["resolveAceFhTarget"]);
  const cases = [
    ["40", false, true, 2.6],
    ["41", false, false, 1.8],
    ["40", true, false, 1.8],
    ["40", false, false, null],
    ["", true, false, 1.8],
    ["", false, true, null],
    ["17", true, true, null],
    ["121", false, true, null]
  ];
  for (const [age, risk, complete, target] of cases) {
    assert.equal(functions.resolveAceFhTarget(age, risk, complete).target, target,
      `FH target age=${age || "missing"}, additionalRisk=${risk}, complete=${complete}`);
  }
  assert.match(functions.resolveAceFhTarget("40", false, false).note, /provisional FH target/i);
  assert.match(functions.resolveAceFhTarget("", false, true).note, /current age is not confirmed/i);
  assert.match(functions.resolveAceFhTarget("17", false, true).note, /invalid age input/i);
});

test("FH additional-risk fields are hidden when age over 40 independently determines the intensive target", () => {
  assert.match(progressiveDisclosureViewModelModule, /Number\.isFinite\(exactCurrentAge\) && exactCurrentAge > 40/);
  assert.ok(progressiveDisclosureViewModelModule.includes("fhRiskAssessmentHidden: !fhPathwayActive || ageMakesAdditionalRiskAssessmentUnnecessary"));
  assert.doesNotMatch(progressiveDisclosureViewModelModule, /additionalRiskFactorPresent/);
  assert.match(progressiveDisclosureViewModelModule, /fhDiagnosticScoringHidden: Boolean\(clinicianConfirmedFH\)/,
    "clinician-confirmed FH must suppress DLCN diagnostic scoring");
  const { functions } = loadFunctions(["resolveAceFhTarget"]);
  assert.equal(functions.resolveAceFhTarget("41", false, false).target, 1.8);
  assert.equal(functions.resolveAceFhTarget("40", false, false).target, null);
  assert.equal(functions.resolveAceFhTarget("40", false, true).target, 2.6);
});

test("MOH GAC LDL-C threshold is inclusive at 5.5 mmol/L and historical results require verification", () => {
  function run(value, status = "untreated", verified = false, historical = false) {
    const alert = { innerHTML: "", classList: { add() {}, remove() {} } };
    const elements = {
      ldlFhAlert: alert,
      fhUntreatedLdl: { value: historical ? String(value) : "" },
      fhHistoricalUntreated: { checked: false },
      fhHistoricalGacVerified: { checked: verified },
      ldlInput: { value: historical ? "" : String(value) }
    };
    const { functions } = loadFunctions(["formatClinicalNumber", "updateLdlFhAlert"], {
      ldlTreatmentStatus: status, document: { getElementById: id => elements[id] }
    });
    functions.updateLdlFhAlert(historical ? null : value);
    return alert.innerHTML;
  }
  assert.doesNotMatch(run(4.9), /FH \/ secondary-cause assessment indicated/);
  assert.match(run(4.9001), /FH \/ secondary-cause assessment indicated/);
  assert.doesNotMatch(run(5.499), /GAC LDL-C threshold reached/);
  assert.doesNotMatch(run(20.01), /GAC LDL-C threshold reached/);
  assert.doesNotMatch(run(20.01, "treated", true, true), /GAC LDL-C threshold reached/);
  assert.match(run(5.5), /Genomic Assessment Centre \(GAC\) LDL-C threshold reached/);
  assert.match(run(5.5, "treated"), /Genomic Assessment Centre \(GAC\) LDL-C threshold reached/);
  assert.match(run(5.5, "treated", false, true), /Historical GAC result needs verification/);
  assert.match(run(5.5, "treated", true, true), /Genomic Assessment Centre \(GAC\) LDL-C threshold reached/);
  const assessmentMessage = (status) => {
    const alert = { innerHTML: "", classList: { add() {}, remove() {} } };
    const elements = {
      ldlFhAlert: alert, fhUntreatedLdl: { value: "" },
      fhHistoricalUntreated: { checked: false }, fhHistoricalGacVerified: { checked: false },
      ldlInput: { value: "5.0" }, fhAssessmentStatus: { value: status },
      exclFh: { checked: false }
    };
    const { functions } = loadFunctions(["formatClinicalNumber", "updateLdlFhAlert"], {
      ldlTreatmentStatus: "untreated", document: { getElementById: id => elements[id] }
    });
    functions.updateLdlFhAlert(5.0);
    return alert.innerHTML;
  };
  assert.match(assessmentMessage("pending"), /assess for FH using DLCN or Simon Broome criteria/);
  assert.match(assessmentMessage("not-diagnosed"), /FH has been assessed and was not diagnosed/);
  assert.match(assessmentMessage("not-diagnosed"), /Review for secondary causes/);
  assert.doesNotMatch(assessmentMessage("not-diagnosed"), /assess for FH using DLCN or Simon Broome criteria/);
  assert.equal(assessmentMessage("diagnosed"), "");
});

test("TG pathway records fasting status and distinguishes conditional referral thresholds", () => {
  assert.match(html, /id="tgFastingStatus"/);
  assert.match(html, /MOH permits non-fasting lipid profiles for initial screening and does not change thresholds/);
  assert.match(html, /ACE describes TG ≥10 mmol\/L as generally warranting specialist assessment; the MOH Healthier SG referral threshold is &gt;10 mmol\/L/);

  const elements = {
    tgDecisionOutput: { innerHTML: "", classList: { remove() {}, add() {} } },
    tgInput: { value: "6" },
    tgSecondaryReviewed: { checked: true },
    tgPriorPancreatitis: { checked: false },
    tgFastingStatus: { value: "unknown" },
    tgOnStatin: { checked: false, disabled: false, dataset: {} },
    tgStartFibrate: { checked: false },
    tgFibrateChoice: { hidden: false },
    ckdDialysis: { checked: false }
  };
  const { functions } = loadFunctions(["updateTriglycerideDecision"], {
    state: { crcl: null, crclBand: null },
    document: { getElementById: id => elements[id] }
  });
  functions.updateTriglycerideDecision();
  assert.match(elements.tgDecisionOutput.innerHTML, /consider endocrinology referral under the current Healthier SG Lipid Disorders protocol/i);
  assert.match(elements.tgDecisionOutput.innerHTML, /Fasting status not recorded/);

  elements.tgFastingStatus.value = "non-fasting";
  elements.tgInput.value = "6";
  functions.updateTriglycerideDecision();
  assert.match(elements.tgDecisionOutput.innerHTML, /Non-fasting sample/);
  assert.match(elements.tgDecisionOutput.innerHTML, /consider a fasting repeat/);

  elements.tgFastingStatus.value = "fasting";
  functions.updateTriglycerideDecision();
  assert.doesNotMatch(elements.tgDecisionOutput.innerHTML, /Fasting status not recorded|Non-fasting sample/);

  elements.tgFastingStatus.value = "unknown";
  elements.tgInput.value = "10";
  functions.updateTriglycerideDecision();
  assert.match(elements.tgDecisionOutput.innerHTML, /Specialist assessment is generally warranted/);
  assert.match(elements.tgDecisionOutput.innerHTML, /Fasting status not recorded/);
  assert.doesNotMatch(elements.tgDecisionOutput.innerHTML, /Healthier SG Lipid Disorders protocol also recommends considering endocrinology referral/);

  elements.tgInput.value = "10.1";
  functions.updateTriglycerideDecision();
  assert.match(elements.tgDecisionOutput.innerHTML, /Healthier SG Lipid Disorders protocol also recommends considering endocrinology referral/);
});

test("CKD selection is not a stand-alone diagnosis and includes low-dose statin caution", () => {
  assert.match(html, /Other persistent markers of kidney damage may also establish CKD/);
  assert.match(inlineScript, /Start at a low dose and titrate cautiously, especially in advanced CKD/);
  assert.match(inlineScript, /Apply drug-specific CrCl limits rather than assuming all statins share the same renal profile/);
});

test("GAC referral prompt includes the MOH LDL result, date and report requirements", () => {
  assert.match(inlineScript, /state the LDL-C value and test date in the referral letter/);
  assert.match(inlineScript, /objective medical \/ laboratory report is available on NEHR or attached/);
  assert.match(inlineScript, /qualifying historical or overseas results/);
  assert.match(inlineScript, /Proband-testing subsidy is once per lifetime; cascade testing has separate once-per-variant criteria/);
  assert.match(inlineScript, /GAC eligibility is separate from the untreated LDL-C requirement for DLCN scoring/);
});

test("ACE triglyceride decision boundaries are correct immediately below, at and above thresholds", () => {
  const elements = {
    tgInput: { value: "1.7" }, crclInput: { value: "" },
    tgSecondaryReviewed: { checked: true }, tgStartFibrate: { checked: false },
    tgFibrateChoice: { hidden: true }, tgPriorPancreatitis: { checked: false },
    tgOnStatin: { checked: false, disabled: false, dataset: {} },
    currentStatin: { value: "" }, treatmentMedication: { value: "" },
    tgDecisionOutput: { innerHTML: "", classList: { add(name) { this[name] = true; }, remove(name) { delete this[name]; } } }
  };
  const { functions } = loadFunctions(["updateTriglycerideDecision"], {
    document: { getElementById: id => elements[id] },
    state: { crcl: null, crclBand: null }
  });
  const evaluate = value => { elements.tgInput.value = String(value); functions.updateTriglycerideDecision(); return elements.tgDecisionOutput.innerHTML; };
  assert.match(evaluate(1.7), /not above the ACE elevated-TG threshold/);
  assert.match(evaluate(1.7001), /Elevated TG/);
  assert.match(evaluate(4.5), /Do not add a fibrate solely for cardiovascular risk reduction/);
  assert.match(evaluate(4.5001), /HIGH PRIORITY — PANCREATITIS RISK/);
  assert.match(evaluate(9.999), /Clinical decision/);
  assert.match(evaluate(10), /Specialist assessment is generally warranted/);
});

test("fenofibrate renal guidance respects CrCl 30 and 60 boundaries without a CrCl hard gate", () => {
  const elements = {
    tgInput: { value: "5" }, crclInput: { value: "" },
    tgSecondaryReviewed: { checked: true }, tgStartFibrate: { checked: true },
    tgFibrateChoice: { hidden: false }, tgPriorPancreatitis: { checked: false },
    tgOnStatin: { checked: false, disabled: false, dataset: {} },
    currentStatin: { value: "" }, treatmentMedication: { value: "" },
    tgDecisionOutput: { innerHTML: "", classList: { add() {}, remove() {} } }
  };
  const globals = {
    document: { getElementById: id => elements[id] },
    state: { crcl: null, crclBand: null }
  };
  const { functions, context } = loadFunctions(["updateTriglycerideDecision"], globals);
  const evaluate = value => {
    elements.crclInput.value = value === null ? "" : String(value);
    context.state.crcl = value;
    context.state.crclBand = value === null ? null : value < 30 ? "lt30" : value < 60 ? "30to59" : "ge60";
    functions.updateTriglycerideDecision();
    return elements.tgDecisionOutput.innerHTML;
  };
  const noCrCl = evaluate(null);
  assert.match(noCrCl, /CrCl is optional and does not block this pathway/);
  assert.match(noCrCl, /Product-specific contraindication check before prescribing/);
  assert.match(noCrCl, /Fenofibrate monitoring/);
  assert.match(noCrCl, /periodic monitoring of serum transaminases/);
  assert.match(noCrCl, /renal-function monitoring in patients at risk of renal impairment/);
  assert.doesNotMatch(noCrCl, /signs and symptoms of myopathy/);
  assert.match(noCrCl, /For Trolate 100 mg specifically/);
  assert.match(noCrCl, /pregnancy or lactation/);
  assert.match(noCrCl, /acute pancreatitis due to severe hypertriglyceridaemia/);
  assert.match(noCrCl, /Fenofibrate 100 mg capsule/);
  assert.match(noCrCl, /Trolate 100 mg/);
  assert.match(noCrCl, /Follow-up after initiation/);
  assert.match(noCrCl, /serum lipid values after several months/);
  assert.match(noCrCl, /renal function during treatment/);
  assert.match(noCrCl, /report unexplained muscle pain/);
  assert.match(noCrCl, /do not interpret this as a requirement for routine serial CK testing/);
  assert.match(evaluate(29.999), /Fenofibrate contraindicated/);
  const moderateRenal = evaluate(30);
  assert.match(moderateRenal, /ACE Supplement 1 advises starting with a 100 mg standard capsule if available/);
  assert.match(moderateRenal, /EP-Feno 145 mg and Lipanthyl Penta 145 mg/);
  assert.match(moderateRenal, /100 mg standard or 67 mg micronised capsule/);
  assert.doesNotMatch(moderateRenal, /If a low-dose formulation is not available, fenofibrate is not recommended\./);
  assert.match(evaluate(59.999), /EP-Feno 145 mg and Lipanthyl Penta 145 mg/);
  const normalRenal = evaluate(60);
  assert.match(normalRenal, /CrCl ≥60 mL\/min/);
  assert.match(normalRenal, /Fenofibrate 100 mg capsule/);
  assert.match(normalRenal, /Trolate 100 mg/);
  assert.match(normalRenal, /periodic monitoring of serum transaminases/);
  assert.match(normalRenal, /renal-function monitoring in patients at risk of renal impairment/);
  // A statin already recorded in the LDL regimen must trigger TG interaction
  // precautions without requiring the duplicate TG checkbox.
  elements.currentStatin.value = "atorvastatin";
  const withRecordedCurrentStatin = evaluate(60);
  assert.equal(elements.tgOnStatin.checked, true, "current statin selection should auto-tick the TG statin checkbox");
  assert.equal(elements.tgOnStatin.disabled, true, "auto-detected current statin status should not be manually contradicted");
  assert.match(withRecordedCurrentStatin, /signs and symptoms of myopathy/);
  assert.match(withRecordedCurrentStatin, /liver-function monitoring for the combination/);
  assert.match(withRecordedCurrentStatin, /maximum rosuvastatin dose of 10 mg daily/i);

  elements.currentStatin.value = "";
  elements.treatmentMedication.value = "rosuvastatin";
  const withRecordedProposedStatin = evaluate(60);
  assert.equal(elements.tgOnStatin.checked, false, "a proposed statin must not be represented as an existing current statin");
  assert.equal(elements.tgOnStatin.disabled, false);
  assert.match(withRecordedProposedStatin, /signs and symptoms of myopathy/);
  assert.match(withRecordedProposedStatin, /liver-function monitoring for the combination/);
  assert.match(withRecordedProposedStatin, /maximum rosuvastatin dose of 10 mg daily/i);

  elements.treatmentMedication.value = "";
  elements.tgOnStatin.checked = true;
  const withCheckboxFallback = evaluate(60);
  assert.match(withCheckboxFallback, /signs and symptoms of myopathy/);
  assert.match(withCheckboxFallback, /liver-function monitoring for the combination/);
  assert.doesNotMatch(withCheckboxFallback, /Monitor for signs and symptoms of myopathy;.*Monitor for signs and symptoms of myopathy/);
  // The TG pathway must use state, not a potentially stale or edited DOM value.
  context.state.crcl = 29;
  context.state.crclBand = "lt30";
  elements.crclInput.value = "90";
  functions.updateTriglycerideDecision();
  assert.match(elements.tgDecisionOutput.innerHTML, /Fenofibrate contraindicated/);
});

test("LDL target comparison treats exact equality as not meeting a strict below-target goal", () => {
  const decision = extractFunction("updateLdlTreatmentDecision");
  assert.match(decision, /const aboveTarget = targetValid && ldl >= targetMmol/);
  assert.match(decision, /ldl === targetMmol \? "At target threshold" : "Above target"/);
  assert.match(decision, /LDL-C is exactly at the target threshold; the goal is below this value/);
  assert.match(decision, /LDL-C is below the recommended target/);
  assert.match(inlineScript, /ldlPill\.textContent = `\$\{formatClinicalNumber\(ldl\)\} \(At threshold \$\{targetMmol\}\)`/);
  assert.match(inlineScript, /equals the threshold; the goal is strictly below/);
});

test("unused FH/workflow locals and duplicate reset assignments are absent", () => {
  assert.doesNotMatch(extractFunction("deriveDlcNTriggeredFH"), /nonLdlPts/);
  assert.doesNotMatch(extractFunction("updateLdlWorkflowDisclosure"), /hasPreviousLdl/);
  const reset = inlineScript.slice(inlineScript.indexOf('document.getElementById("resetBtn").addEventListener("click"'));
  assert.equal((reset.match(/document\.getElementById\("dmRiskAssessment"\)\.value = "not-assessed"/g) || []).length, 1);
  assert.equal((reset.match(/document\.getElementById\("ckdDialysis"\)\.checked = false/g) || []).length, 0);
  assert.match(reset, /sharedCurrentAge"\)\.value = "";[\s\S]*?syncSgFrsAgeBandFromCurrentAge\(\);/);
  assert.match(reset, /delete previousLdlPanel\.dataset\.userExpanded/);
});


test("v1.9.1 polish prevents premature LDL targets and keeps the shared CrCl tool in the statin safety step", () => {
  assert.match(html, /id="rxIntensityPill">Incomplete<\/span>/);
  assert.match(html, /id="rxHeadline">Complete Required Risk Inputs<\/div>/);
  assert.match(html, /id="rxTarget">No LDL-C target displayed until the required assessment is complete\.<\/div>/);
  assert.match(html, /id="rxPathwayLabel">Singapore guideline pathway: pending assessment<\/div>/);
  assert.doesNotMatch(html, /Ideal LDL-C Target: &lt; 3\.4 mmol\/L/);
  assert.doesNotMatch(html, /auto-synced from Step 0|Complete Step 0 age|Select in Step 0/);
  assert.match(html, /Age \(auto-synced from Patient demographics\)/);
  assert.match(html, /Sex \(auto-synced from Patient demographics\)/);
  const crclContext = extractFunction("updateCrclContext");
  assert.match(crclContextResolverModule, /context === "proposed-statin" \? "crclHostProposedStatin"/);
  assert.match(crclContextResolverModule, /context === "current-statin" \? "crclHostStatin"/);
  assert.match(crclContext, /card\.contains\(document\.activeElement\)/);
  assert.match(crclContext, /host\.appendChild\(card\)/);
  assert.match(crclContext, /restored\?\.focus\(\{ preventScroll: true \}\)/);
  assert.equal((html.match(/id="crclCard"/g) || []).length, 1, "only one shared CrCl calculator may exist");
  assert.match(html, /id="crclHostStatin"/);
  assert.match(html, /id="crclHostProposedStatin"/);
});

test("share dialog embeds the exact public app QR code without a third-party image request", () => {
  const shareStart = html.indexOf('id="shareModal"');
  const shareEnd = html.indexOf("</dialog>", shareStart);
  const shareMarkup = html.slice(shareStart, shareEnd);
  assert.match(shareMarkup, /<svg[^>]*id="shareQrCode"[^>]*role="img"/);
  assert.match(shareMarkup, /aria-label="QR code linking to the SG-FRS-2023 clinical calculator"/);
  assert.doesNotMatch(shareMarkup, /<img|shareQrImage|shareQrError|api\.qrserver\.com/);
  assert.match(html, /const appUrl = "https:\/\/stoneaaronstone\.github\.io\/sg-frs-2023\//);
  assert.match(html, /QR code is embedded in the app and works offline/);
});

test("application and service-worker JavaScript parse", () => {
  assert.doesNotThrow(() => new vm.Script(inlineScript));
  assert.doesNotThrow(() => new vm.Script(sw));
});

test("ACE primary-prevention LDL-C targets follow SG-FRS risk bands at exact boundaries", () => {
  const { functions } = loadFunctions(["getAcePrimaryPreventionTarget"]);
  const cases = [
    [0, 3.4], [4.99, 3.4], [5, 3.4], [9.99, 3.4],
    [10, 2.6], [20, 2.6], [20.01, 1.8], [null, null], [-1, null]
  ];
  for (const [risk, target] of cases) {
    assert.equal(functions.getAcePrimaryPreventionTarget(risk), target, "10-year SG-FRS risk " + risk);
  }
  assert.match(inlineScript, /targetMmol = scoreReady \? getAcePrimaryPreventionTarget\(numericRisk\) : null/);
  assert.match(inlineScript, /SG-FRS 10–20%[\s\S]*?targetMmol = getAcePrimaryPreventionTarget\(numericRisk\)/);
  assert.match(inlineScript, /SG-FRS 5–<10%[\s\S]*?targetMmol = getAcePrimaryPreventionTarget\(numericRisk\)/);
});

test("ACE Box A enhancers affect borderline treatment discussion but never alter the SG-FRS score", () => {
  const enhancerInputs = [...html.matchAll(/class="chk-item"><input type="checkbox" class="enh-chk" value="([^"]+)"/g)];
  assert.equal(enhancerInputs.length, 8, "all eight displayed ACE Box A enhancer options are represented");
  assert.match(inlineScript, /state\.enhancers = Array\.from\(document\.querySelectorAll\("\.enh-chk:checked"\)\)\.map\(\(c\) => c\.value\);[\s\S]*?render\(\);/);

  const assessment = extractFunction("calculateSgFrsAssessment");
  assert.doesNotMatch(assessment, /enhancer|Box A/i, "risk enhancers must not be inputs to or modifiers of the numerical SG-FRS calculation");

  const renderBlock = extractFunction("renderUnsafe");
  assert.match(renderBlock, /const hasEnh = state\.enhancers\.length > 0/);
  assert.match(renderBlock, /treatmentPill = hasEnh \? "Risk-benefit discussion" : "Lifestyle \+ review"/);
  assert.match(renderBlock, /ACE Recommendation 7:[\s\S]*?if Box A risk enhancers are present/i);

  const decision = extractFunction("updateLdlTreatmentDecision");
  assert.match(decision, /const statinDiscussion = pathway === "SG-FRS 5–<10%" && treatmentPill === "Risk-benefit discussion"/);
  assert.match(decision, /consider a moderate-intensity statin[\s\S]*?not an automatic treatment instruction/i);
  assert.match(decision, /lifestyleLed = pathway === "SG-FRS <5%" \|\| \(pathway === "SG-FRS 5–<10%" && !statinDiscussion\)/);
});

test("exact patient age maps to the correct SG-FRS age band", () => {
  const { functions } = loadFunctions(["getSgFrsAgeBandIndex"]);
  const expected = [
    [20, 0], [34, 0], [35, 1], [39, 1], [40, 2], [44, 2],
    [45, 3], [49, 3], [50, 4], [54, 4], [55, 5], [59, 5],
    [60, 6], [64, 6], [65, 7], [69, 7], [70, 8], [74, 8],
    [75, 9], [79, 9]
  ];
  for (const [age, band] of expected) {
    assert.equal(functions.getSgFrsAgeBandIndex(age), band, "age " + age);
  }
  for (const age of [null, "", 19, 80, 120, 20.5, NaN, "not an age"]) {
    assert.equal(functions.getSgFrsAgeBandIndex(age), null, "invalid/out-of-range age " + age);
  }
});

test("exact age is authoritative for SG-FRS band; manual selection is available only when exact age is blank", () => {
  const elements = { sharedCurrentAge: { value: "40" }, ageSelect: { value: "", disabled: false } };
  const globals = {
    state: { ageIdx: null },
    document: { getElementById: (id) => elements[id] }
  };
  const { functions, context } = loadFunctions(
    ["getSgFrsAgeBandIndex", "syncSgFrsAgeBandFromCurrentAge"], globals
  );

  functions.syncSgFrsAgeBandFromCurrentAge();
  assert.equal(context.state.ageIdx, 2);
  assert.equal(elements.ageSelect.value, "2");
  assert.equal(elements.ageSelect.disabled, true);

  // Even if a stale or programmatically changed selection exists, exact age wins.
  context.state.ageIdx = 4;
  elements.ageSelect.value = "4";
  functions.syncSgFrsAgeBandFromCurrentAge();
  assert.equal(context.state.ageIdx, 2);
  assert.equal(elements.ageSelect.value, "2");
  assert.equal(elements.ageSelect.disabled, true);

  // Exact-age changes recompute the band, rather than retaining an earlier band.
  elements.sharedCurrentAge.value = "50";
  functions.syncSgFrsAgeBandFromCurrentAge();
  assert.equal(context.state.ageIdx, 4);
  assert.equal(elements.ageSelect.value, "4");

  // Out-of-range SG-FRS ages cannot be overridden with a manually chosen band.
  elements.sharedCurrentAge.value = "80";
  functions.syncSgFrsAgeBandFromCurrentAge();
  assert.equal(context.state.ageIdx, null);
  assert.equal(elements.ageSelect.value, "");
  assert.equal(elements.ageSelect.disabled, true);

  // Clearing exact age re-enables manual selection and preserves the user's
  // existing manual choice when there is no exact age to derive from.
  elements.sharedCurrentAge.value = "";
  context.state.ageIdx = 4;
  elements.ageSelect.value = "4";
  functions.syncSgFrsAgeBandFromCurrentAge();
  assert.equal(context.state.ageIdx, 4);
  assert.equal(elements.ageSelect.value, "4");
  assert.equal(elements.ageSelect.disabled, false);

  assert.match(inlineScript, /ageSelect"\)\.addEventListener\("change", \(e\) => \{[\s\S]*?if \(exactAge !== ""\) \{[\s\S]*?syncSgFrsAgeBandFromCurrentAge\(\);[\s\S]*?return;[\s\S]*?state\.ageIdx = Number\(e\.target\.value\);/);
  assert.match(inlineScript, /sharedCurrentAge"\)\.addEventListener\("input", \(\) => \{[\s\S]*?syncSgFrsAgeBandFromCurrentAge\(\);/);
  assert.match(inlineScript, /sharedCurrentAge"\)\.addEventListener\("change", \(\) => \{[\s\S]*?syncSgFrsAgeBandFromCurrentAge\(\);/);
});

test("SG-FRS total-cholesterol upper band is inclusive at 7.3 mmol/L for both sexes", () => {
  const data = loadScoreData();

  // The categorical selector's top band is the inclusive >=7.3 mmol/L band.
  assert.match(html, /<option value="4">&ge; 7\.3 mmol\/L \(&ge;280 mg\/dL\)<\/option>/);
  assert.match(html, /including female Table A3 &ge;7\.3 mmol\/L/);

  // Verify the upper-band points against the male Table A1 and female Table A3.
  assert.deepEqual(Array.from(data.male.tcPoints[4]), [11, 8, 5, 3, 1]);
  assert.deepEqual(Array.from(data.female.tcPoints[4]), [13, 10, 7, 4, 2]);
});

test("SG-FRS score tables cover every encoded input combination and ethnicity", () => {
  const data = loadScoreData(), ethnicities = ["Chinese", "Malay", "Indian"];
  let combinations = 0;
  for (const sex of ["male", "female"]) {
    const model = data[sex];
    for (let age = 0; age < 10; age += 1) {
      for (let tc = 0; tc < 5; tc += 1) {
        for (let hdl = 0; hdl < 4; hdl += 1) {
          for (const smoker of [false, true]) {
            for (const bpTreatment of ["untreated", "treated"]) {
              for (let sbp = 0; sbp < 5; sbp += 1) {
                const stratum = data.ageStratumMap[age];
                const points = model.agePoints[age] + model.tcPoints[tc][stratum] +
                  model.hdlPoints[hdl] + (smoker ? model.smokerPoints[stratum] : 0) +
                  model.sbpPoints[bpTreatment][sbp];
                const bounded = Math.max(model.minPoints, Math.min(model.maxPoints, points));
                const row = model.riskTable[String(bounded)];
                assert.ok(row, sex + ", score " + bounded);
                for (const ethnicity of ethnicities) {
                  assert.match(row[ethnicity], /^(?:<)?\d+%$/, sex + " " + bounded + " " + ethnicity);
                }
                combinations += 1;
              }
            }
          }
        }
      }
    }
  }
  assert.equal(combinations, 8000);
});

test("SG-FRS assessment helper returns the correct risk for every encoded patient-input combination", () => {
  const data = loadScoreData();
  const { functions } = loadFunctions(["calculateSgFrsAssessment"]);
  let assessments = 0;
  for (const sex of ["male", "female"]) {
    for (let ageIdx = 0; ageIdx < 10; ageIdx += 1) {
      for (let tcIdx = 0; tcIdx < 5; tcIdx += 1) {
        for (let hdlIdx = 0; hdlIdx < 4; hdlIdx += 1) {
          for (const smoker of ["non-smoker", "smoker"]) {
            for (const bpTx of ["untreated", "treated"]) {
              for (let sbpIdx = 0; sbpIdx < 5; sbpIdx += 1) {
                for (const ethnicity of ["Chinese", "Malay", "Indian"]) {
                  const input = { sex, ethnicity, ageIdx, tcIdx, hdlIdx, smoker, bpTx, sbpIdx };
                  const result = functions.calculateSgFrsAssessment(input, data);
                  const model = data[sex];
                  const points = model.agePoints[ageIdx] + model.tcPoints[tcIdx][data.ageStratumMap[ageIdx]] +
                    model.hdlPoints[hdlIdx] + (smoker === "smoker" ? model.smokerPoints[data.ageStratumMap[ageIdx]] : 0) +
                    model.sbpPoints[bpTx][sbpIdx];
                  const bounded = Math.max(model.minPoints, Math.min(model.maxPoints, points));
                  const tableRisk = model.riskTable[String(bounded)][ethnicity];
                  const expectedRisk = points > model.maxPoints ? `≥${tableRisk}` : tableRisk;
                  assert.equal(result.scoreReady, true);
                  assert.equal(result.totalPts, points);
                  assert.equal(result.riskStr, expectedRisk,
                    `${sex} age=${ageIdx} TC=${tcIdx} HDL=${hdlIdx} smoker=${smoker} BP=${bpTx} SBP=${sbpIdx} ethnicity=${ethnicity}`);
                  assessments += 1;
                }
              }
            }
          }
        }
      }
    }
  }
  assert.equal(assessments, 24000);
});

test("SG-FRS-2023 point allocations and ethnicity-specific risk tables match the official ACE score sheets", () => {
  const data = JSON.parse(JSON.stringify(loadScoreData()));
  assert.deepEqual(data.ageStratumMap, [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);

  const expected = {
    male: {
      agePoints: [-9, -4, 0, 3, 6, 8, 10, 11, 12, 13],
      tcPoints: [[0, 0, 0, 0, 0], [4, 3, 2, 1, 0], [7, 5, 3, 1, 0], [9, 6, 4, 2, 1], [11, 8, 5, 3, 1]],
      smokerPoints: [8, 5, 3, 1, 1],
      hdlPoints: [-1, 0, 1, 2],
      sbpPoints: { untreated: [0, 0, 1, 1, 2], treated: [0, 1, 2, 2, 3] },
      minPoints: -5,
      maxPoints: 20,
      riskRows: [
        ["<1%", "<1%", "<1%"], ["<1%", "<1%", "<1%"], ["<1%", "<1%", "<1%"],
        ["<1%", "<1%", "<1%"], ["<1%", "<1%", "<1%"], ["<1%", "<1%", "<1%"],
        ["<1%", "<1%", "1%"], ["<1%", "1%", "1%"], ["<1%", "1%", "1%"],
        ["1%", "1%", "1%"], ["1%", "1%", "2%"], ["1%", "2%", "2%"],
        ["1%", "2%", "3%"], ["2%", "3%", "4%"], ["2%", "3%", "5%"],
        ["3%", "4%", "6%"], ["3%", "5%", "7%"], ["4%", "7%", "10%"],
        ["5%", "9%", "12%"], ["7%", "11%", "15%"], ["9%", "14%", "19%"],
        ["11%", "18%", "24%"], ["14%", "22%", "30%"], ["18%", "28%", "37%"],
        ["23%", "34%", "45%"], ["28%", "42%", "54%"]
      ]
    },
    female: {
      agePoints: [-7, -3, 0, 3, 6, 8, 10, 12, 14, 16],
      tcPoints: [[0, 0, 0, 0, 0], [4, 3, 2, 1, 1], [8, 6, 4, 2, 1], [11, 8, 5, 3, 2], [13, 10, 7, 4, 2]],
      smokerPoints: [9, 7, 4, 2, 1],
      hdlPoints: [-1, 0, 1, 2],
      sbpPoints: { untreated: [0, 1, 2, 3, 4], treated: [0, 3, 4, 5, 6] },
      minPoints: 0,
      maxPoints: 27,
      riskRows: [
        ["<1%", "<1%", "<1%"], ["<1%", "<1%", "<1%"], ["<1%", "<1%", "<1%"],
        ["<1%", "<1%", "<1%"], ["<1%", "<1%", "<1%"], ["<1%", "<1%", "<1%"],
        ["<1%", "<1%", "<1%"], ["<1%", "<1%", "<1%"], ["<1%", "<1%", "<1%"],
        ["<1%", "<1%", "1%"], ["<1%", "1%", "1%"], ["<1%", "1%", "1%"],
        ["<1%", "1%", "1%"], ["1%", "1%", "2%"], ["1%", "1%", "2%"],
        ["1%", "2%", "3%"], ["1%", "2%", "3%"], ["2%", "3%", "4%"],
        ["2%", "4%", "6%"], ["3%", "5%", "7%"], ["4%", "7%", "10%"],
        ["5%", "9%", "12%"], ["7%", "11%", "16%"], ["8%", "14%", "20%"],
        ["11%", "18%", "25%"], ["14%", "23%", "31%"], ["18%", "29%", "39%"],
        ["22%", "36%", "47%"]
      ]
    }
  };

  for (const sex of ["male", "female"]) {
    const actual = data[sex], reference = expected[sex];
    for (const key of ["agePoints", "tcPoints", "smokerPoints", "hdlPoints", "sbpPoints", "minPoints", "maxPoints"]) {
      assert.deepEqual(actual[key], reference[key], sex + " " + key + " must match official Table A" + (sex === "male" ? "1" : "3"));
    }
    const firstPoint = reference.minPoints;
    const actualRows = Object.keys(actual.riskTable).map(Number).sort((a, b) => a - b)
      .map((points) => [actual.riskTable[String(points)].Chinese, actual.riskTable[String(points)].Malay, actual.riskTable[String(points)].Indian]);
    assert.deepEqual(actualRows, reference.riskRows, sex + " ethnicity risk values must match official Table A" + (sex === "male" ? "2" : "4"));
    assert.equal(actualRows.length, reference.maxPoints - firstPoint + 1);
  }
});

test("SG-FRS risk values do not decrease as score points increase", () => {
  const data = loadScoreData();
  for (const sex of ["male", "female"]) {
    const model = data[sex], keys = Object.keys(model.riskTable).map(Number).sort((a, b) => a - b);
    for (const ethnicity of ["Chinese", "Malay", "Indian"]) {
      let previous = -Infinity;
      for (const key of keys) {
        const raw = model.riskTable[String(key)][ethnicity];
        const current = raw.startsWith("<") ? 0.5 : Number(raw.replace("%", ""));
        assert.ok(current >= previous, sex + " " + ethnicity + " risk falls at score " + key);
        previous = current;
      }
    }
  }
});

test("DLCN family-history wording matches premature coronary or vascular disease criteria", () => {
  assert.match(html, /1st-degree relative with premature coronary or vascular disease, or LDL-C &gt;95th percentile \(1\)/);
  assert.doesNotMatch(html, /1st-degree relative premature ASCVD or LDL-C/);
  // The separate ACE Box A enhancer correctly retains its broader ASCVD wording.
  assert.match(html, /Family history of premature ASCVD/);
});

test("DLCN LDL-C point thresholds and category boundaries are correct", () => {
  const fields = {
    fhUntreatedLdl: { value: "" }, fhHistoricalUntreated: { checked: true }, ldlInput: { value: "3.0" }, fhFamily: { value: "0" },
    fhClinical: { value: "0" }, fhPhysical: { value: "0" }, fhGenetic: { value: "" }
  };
  const document = { getElementById: (id) => fields[id] };
  const { functions } = loadFunctions(["calculateDLCN"], { document, ldlTreatmentStatus: "treated" });
  const cases = [[3.99, 0], [4.0, 1], [4.99, 1], [5.0, 3], [6.49, 3], [6.5, 5], [8.49, 5], [8.5, 8]];
  for (const [ldl, points] of cases) {
    fields.fhUntreatedLdl.value = String(ldl);
    assert.equal(functions.calculateDLCN().ldlPoints, points, "untreated LDL-C " + ldl);
  }
  fields.fhUntreatedLdl.value = "";
  for (const [family, total, category] of [
    [2, 2, "Unlikely"], [3, 3, "Possible"], [6, 6, "Probable"], [9, 9, "Definite"]
  ]) {
    fields.fhFamily.value = String(family);
    const result = functions.calculateDLCN();
    assert.equal(result.total, total);
    assert.equal(result.category, category);
  }
  fields.fhFamily.value = "0";
  fields.fhUntreatedLdl.value = "20.01";
  assert.equal(functions.calculateDLCN().validUntreated, false);
});

test("Cockcroft-Gault calculation matches the published equation and SI conversion", () => {
  const fields = {
    cgAge: { value: "40", setAttribute() {}, removeAttribute() {} },
    cgWeight: { value: "72", setAttribute() {}, removeAttribute() {} },
    cgScr: { value: "1", setAttribute() {}, removeAttribute() {} },
    cgSex: { value: "male", setAttribute() {}, removeAttribute() {} },
    sharedCurrentAge: { value: "40", setAttribute() {}, removeAttribute() {} },
    sexGroup: { setAttribute() {}, removeAttribute() {} },
    cgUnit: { value: "mgdl" },
    cgValidationMsg: { textContent: "", classList: { add() {}, remove() {} } },
    cgCalcOutput: { textContent: "" }, crclInput: { value: "", setAttribute() {}, removeAttribute() {} }, crclError: { classList: { add() {}, remove() {} } },
    crclStaleNotice: { hidden: false }
  };
  const globals = {
    state: { crcl: null, crclBand: null, crclSource: null },
    document: { getElementById: (id) => fields[id] },
    syncCgScrUnitAttributes() {},
    lastCalculatedCrclBand: null
  };
  const { functions, context } = loadFunctions([
    "decimalToFraction", "compareFractionToInteger", "crclBandFromFraction",
    "fractionToNumber", "formatCrclDisplay", "syncAriaInvalid", "syncErrorDescription", "calculateCockcroftGault"
  ], globals);

  // Age may be entered before sex, weight or SCr. Do not report a missing-sex
  // validation error until all numeric inputs are complete and valid.
  fields.cgSex.value = "";
  fields.cgWeight.value = "";
  fields.cgScr.value = "";
  assert.equal(functions.calculateCockcroftGault(), null);
  assert.equal(fields.cgValidationMsg.textContent, "",
    "entering age alone must not trigger a premature biological-sex error");

  fields.cgWeight.value = "72";
  fields.cgScr.value = "1";
  assert.equal(functions.calculateCockcroftGault(), null);
  assert.match(fields.cgValidationMsg.textContent, /Select biological sex/,
    "biological sex remains required once age, weight and SCr are complete");

  fields.cgSex.value = "male";
  const maleMgDl = functions.calculateCockcroftGault();
  assert.ok(Math.abs(maleMgDl - 100) < 1e-10);
  assert.equal(context.lastCalculatedCrclBand, "ge60");
  assert.ok(Math.abs(context.state.crcl - 100) < 1e-10);
  assert.equal(context.state.crclSource, "calculator");
  assert.equal(fields.crclStaleNotice.hidden, true,
    "a successful automatic recalculation must clear the stale CrCl notice");

  fields.cgSex.value = "female";
  const femaleMgDl = functions.calculateCockcroftGault();
  assert.ok(Math.abs(femaleMgDl - 85) < 1e-10);

  fields.cgSex.value = "male";
  fields.cgUnit.value = "umol";
  fields.cgScr.value = "88.4";
  const maleUmol = functions.calculateCockcroftGault();
  assert.ok(Math.abs(maleUmol - 100) < 1e-10);

  fields.cgScr.value = "0";
  assert.equal(functions.calculateCockcroftGault(), null);
});

test("Cockcroft-Gault renal bands classify exact 30 and 60 boundaries correctly", () => {
  const { functions } = loadFunctions([
    "decimalToFraction", "compareFractionToInteger", "crclBandFromFraction", "crclBandFromDecimal"
  ]);
  const cases = [
    ["0.5", "lt30"], ["29.999", "lt30"], ["30", "30to59"], ["59.999", "30to59"],
    ["60", "ge60"], ["60.001", "ge60"], ["0", null], ["", null], ["-1", null]
  ];
  for (const [value, expected] of cases) {
    assert.equal(functions.crclBandFromDecimal(value), expected, "CrCl " + value);
  }
  assert.match(inlineScript, /v <= 0 \|\| v > 250/);
  assert.match(html, /id="crclInput" max="250" step="any"/);
});

test("rosuvastatin renal guidance changes at the correct CrCl boundaries", () => {
  const { functions } = loadFunctions(["evaluateRosuvastatinRenal"]);
  assert.match(functions.evaluateRosuvastatinRenal(null).shortNote, /pending/i);
  assert.match(functions.evaluateRosuvastatinRenal(29.999, "lt30").shortNote, /CONTRAINDICATED/i);
  assert.match(functions.evaluateRosuvastatinRenal(30, "30to59").shortNote, /MAX 20 mg\/day/i);
  assert.match(functions.evaluateRosuvastatinRenal(59.999, "30to59").shortNote, /MAX 20 mg\/day/i);
  assert.match(functions.evaluateRosuvastatinRenal(60, "ge60").shortNote, /Asian start 5 mg\/day/i);
});

test("FH-specific cardiovascular risk assessment is disclosed only for the FH pathway", () => {
  const fhOutcomeStart = html.indexOf('id="fhAssessmentStatus"');
  const fhRiskAssessmentStart = html.indexOf('id="fhRiskAssessment"');
  assert.ok(fhOutcomeStart < fhRiskAssessmentStart,
    "FH risk-factor assessment must follow the clinician's FH conclusion immediately in the same workflow");
  const ids = ["partABanner", "partAGrid", "ascvdPartANote", "enhancersCard", "enhancersBanner", "workflowRiskJump", "fhBody", "fhToggleBtn", "fhRiskAssessment", "fhAssessmentStatus", "ckdDialysis", "ldlInput", "fhUntreatedLdl", "severeLdlCard", "fhScreenBanner", "workflowFhJump"];
  const elements = Object.fromEntries(ids.map((id) => [id, {
    hidden: false, inert: false, checked: false, value: "", innerHTML: "", textContent: "",
    setAttribute() {}
  }]));
  const scoringDataContext = vm.createContext({});
  vm.runInContext(calculatorModule, scoringDataContext);
  const globals = {
    SG_FRS_2023_DATA: scoringDataContext.SGFRSCalculator.data,
    state: { excl: { ascvd: false, fh: false, dm: false, ckd: false } },
    fhExpanded: false,
    fhManualOverride: null,
    ldlTreatmentStatus: null,
    document: { getElementById: (id) => elements[id] },
    deriveProbableOrDefiniteFH: () => false,
    deriveDlcNTriggeredFH: () => false,
    calculateSgFrsAssessment: () => ({ scoreReady: false, numericRisk: null })
  };
  const { functions } = loadFunctions([
    "resolveFhExpanded", "syncFhExpandedState", "setSectionInteractiveHidden", "isFhAssessmentPending", "isSgFrsNotApplicable", "updateProgressiveDisclosure"
  ], globals);

  functions.updateProgressiveDisclosure(false);
  assert.equal(elements.fhRiskAssessment.hidden, true, "hide when no FH pathway is active");
  assert.equal(elements.fhRiskAssessment.inert, true, "hidden controls must not remain interactive");

  globals.state.excl.fh = true;
  functions.updateProgressiveDisclosure(false);
  assert.equal(elements.fhRiskAssessment.hidden, false, "show when clinician selects FH");

  globals.state.excl.fh = false;
  elements.fhAssessmentStatus.value = "diagnosed";
  functions.updateProgressiveDisclosure(false);
  assert.equal(elements.fhRiskAssessment.hidden, false, "show FH target modifiers when FH is confirmed through the clinical outcome selector, even if DLCN does not independently trigger");
  elements.fhAssessmentStatus.value = "pending";
  functions.updateProgressiveDisclosure(true);
  assert.equal(elements.fhRiskAssessment.hidden, false, "possible-or-higher DLCN results activate the FH target workflow without confirming FH");
  assert.equal(elements.partABanner.hidden, true, "SG-FRS is paused while a possible/probable/definite FH assessment is pending");
  assert.equal(elements.partAGrid.hidden, true, "SG-FRS inputs are unavailable while FH remains unresolved");
  assert.equal(elements.enhancersCard.hidden, true, "Box A is not presented as part of general-population SG-FRS while FH remains unresolved");
  assert.equal(functions.isSgFrsNotApplicable(true), true, "DLCN possible/probable/definite FH pauses SG-FRS pending clinician assessment");
  elements.fhAssessmentStatus.value = "not-diagnosed";
  functions.updateProgressiveDisclosure(true);
  assert.equal(elements.fhRiskAssessment.hidden, true, "hide FH target modifiers after clinician records FH not diagnosed");
  assert.equal(functions.isSgFrsNotApplicable(true), false, "SG-FRS can resume only after clinician records FH not diagnosed");
  elements.fhAssessmentStatus.value = "pending";

  globals.state.excl.fh = true;
  functions.updateProgressiveDisclosure(false);
  assert.equal(elements.fhRiskAssessment.hidden, false, "clinician-assessed FH activates FH-specific target assessment");
  assert.equal(elements.partABanner.hidden, true, "clinically diagnosed FH excludes SG-FRS Part A");
  assert.equal(functions.isSgFrsNotApplicable(false), true, "clinical FH diagnosis suppresses general-population SG-FRS");

  globals.state.excl.fh = false;
  globals.state.excl.ascvd = true;
  functions.updateProgressiveDisclosure(true);
  assert.equal(elements.fhRiskAssessment.hidden, true, "hide when ASCVD takes precedence over the FH target pathway");
  assert.equal(functions.isSgFrsNotApplicable(true), true, "ASCVD remains an SG-FRS exclusion");

  for (const [label, exclusion] of [
    ["Established ASCVD", "ascvd"],
    ["Clinician-confirmed FH", "fh"],
    ["Diabetes", "dm"],
    ["CKD", "ckd"]
  ]) {
    for (const key of ["ascvd", "fh", "dm", "ckd"]) globals.state.excl[key] = false;
    globals.state.excl[exclusion] = true;
    const previousCalculator = globals.calculateSgFrsAssessment;
    globals.calculateSgFrsAssessment = () => { throw new Error("SG-FRS must not run for " + label); };
    functions.updateProgressiveDisclosure(false);
    for (const id of ["partABanner", "partAGrid", "enhancersBanner", "enhancersCard", "workflowRiskJump"]) {
      assert.equal(elements[id].hidden, true, label + " must hide #" + id);
    }
    globals.calculateSgFrsAssessment = previousCalculator;
  }
});

test("LDL input uses strict numeric parsing and rejects trailing non-numeric characters", () => {
  const start = inlineScript.indexOf('document.getElementById("ldlInput").addEventListener("input"');
  const end = inlineScript.indexOf('document.getElementById("crclInput").addEventListener("input"', start);
  const handler = inlineScript.slice(start, end);
  assert.match(handler, /const v = Number\(raw\)/);
  assert.doesNotMatch(handler, /parseFloat\(raw\)/);
  assert.equal(Number("3.6abc"), NaN);
  assert.equal(Number("3.6"), 3.6);
});

test("shared age edits defer CrCl invalidation until change is committed", () => {
  assert.match(inlineScript, /sharedCurrentAge"\)\.addEventListener\("input", \(\) => \{[\s\S]*?syncSgFrsAgeBandFromCurrentAge\(\)/);
  assert.match(inlineScript, /sharedCurrentAge"\)\.addEventListener\("change", \(\) => \{[\s\S]*?syncSgFrsAgeBandFromCurrentAge\(\);[\s\S]*?invalidateAppliedCrclForCalculatorChange\(\)/);
});

test("copied summary distinguishes empty, invalid and valid historical LDL-C and triglycerides", () => {
  const context = vm.createContext({});
  vm.runInContext(clinicalSummaryModule, context);
  const patient = new Proxy({ historicalLdl: "", historicalLdlIsUntreatedBaseline: "Yes — this field accepts documented untreated / pre-treatment results only", historicalGacVerified: "No" }, {
    get(target, key) { return key in target ? target[key] : "Not selected"; }
  });
  const assessment = new Proxy({ triglycerides: "", triglycerideSample: "Not recorded", triglycerideCrcl: "Not entered", clinicalNotes: [] }, {
    get(target, key) { return key in target ? target[key] : "Not assessed"; }
  });
  const build = () => context.ClinicalSummary.buildClinicalSummary({
    appVersion: "test", generatedAt: "test", patient, assessment
  });
  let output = build();
  assert.match(output, /Historical untreated \/ pre-treatment LDL-C \(shared DLCN \/ GAC input\): Not entered \|/);
  assert.match(output, /Triglycerides: Not entered \|/);
  patient.historicalLdl = "20.1";
  assessment.triglycerides = "100.1";
  output = build();
  assert.match(output, /Historical untreated \/ pre-treatment LDL-C \(shared DLCN \/ GAC input\): Invalid — correct input \|/);
  assert.match(output, /Triglycerides: Invalid — correct input \|/);
  patient.historicalLdl = "5.7";
  assessment.triglycerides = "4.5";
  output = build();
  assert.match(output, /Historical untreated \/ pre-treatment LDL-C \(shared DLCN \/ GAC input\): 5.7 mmol\/L \|/);
  assert.match(output, /Triglycerides: 4.5 mmol\/L \|/);
  patient.historicalLdl = "0";
  assessment.triglycerides = "0";
  output = build();
  assert.match(output, /Historical untreated \/ pre-treatment LDL-C \(shared DLCN \/ GAC input\): 0 mmol\/L \|/);
  assert.match(output, /Triglycerides: 0 mmol\/L \|/);
  patient.pathogenicVariant = "Tested: no pathogenic / likely pathogenic variant (0 points)";
  patient.fhTargetRiskFactors = "Smoking: Current smoker; Hypertension: Not assessed";
  patient.interactionStatins = "Rosuvastatin";
  patient.concomitantMedicines = "Gemfibrozil";
  assessment.interactionGuidance = "Avoid; if gemfibrozil must be used, rosuvastatin 10 mg daily may be considered.";
  output = build();
  assert.match(output, /FH genetic testing status: Tested: no pathogenic \/ likely pathogenic variant \(0 points\)/);
  assert.match(output, /FH target additional-risk assessment: Smoking: Current smoker; Hypertension: Not assessed/);
  assert.match(output, /Statin\(s\) checked for ACE interactions: Rosuvastatin/);
  assert.match(output, /Concomitant medicines selected for ACE interaction review: Gemfibrozil/);
  assert.match(output, /ACE Table 3 interaction review: Avoid; if gemfibrozil must be used/);
});

test("CrCl summary uses the same formatted value as the main CrCl record", () => {
  assert.match(clinicalSummaryModule, /`CrCl: \$\{patient\.crcl\}`/);
  assert.match(inlineScript, /crcl: crclRecord/);
});

test("clinical summary captures FH target determinants and the ACE interaction review state", () => {
  assert.match(inlineScript, /fhTargetRiskFactors: fhTargetRiskFactorsRecord/);
  assert.match(inlineScript, /interactionStatins: interactionStatinsRecord/);
  assert.match(inlineScript, /concomitantMedicines: concomitantMedicinesRecord/);
  assert.match(inlineScript, /interactionGuidance: interactionGuidanceRecord/);
  assert.match(inlineScript, /No matching pair found in the selected ACE Supplement 1 Table 3 list/);
});

test("shared CrCl card preserves focus during host relocation and has no dead apply control", () => {
  assert.match(inlineScript, /card\.contains\(document\.activeElement\)/);
  assert.match(inlineScript, /restored\?\.focus\(\{ preventScroll: true \}\)/);
  assert.doesNotMatch(html, /id="applyCrclBtn"/);
  assert.doesNotMatch(inlineScript, /applyCrclButton/);
});

test("DLCN zero-point assessment is labelled as started rather than incomplete", () => {
  assert.match(inlineScript, /d\.assessed && d\.total === 0 \? "Assessment started · 0 points"/);
});

test("older-adult, hepatic and baseline CK safety nuances are visible and copied", () => {
  assert.match(inlineScript, /exactAgeForSafety > 75/);
  assert.match(inlineScript, /Age alone is not a contraindication to statin use/);
  assert.match(inlineScript, /Direct evidence for intensive lipid lowering in primary prevention after age 75 is limited/);
  assert.match(inlineScript, /baseline liver transaminases/);
  assert.match(inlineScript, /decompensated cirrhosis and acute liver failure as contraindications/);
  assert.match(inlineScript, /baseline CK is measured and is >5× ULN/);
  assert.match(inlineScript, /This tool does not capture or verify these pre-treatment checks/);
});

test("FH trigger variable explicitly includes possible FH", () => {
  assert.match(inlineScript, /function isFhAssessmentPending\(possibleOrHigherFH = deriveDlcNTriggeredFH\(\)\)/);
  assert.doesNotMatch(inlineScript, /probableOrDefiniteFH/);
});

test("historical untreated LDL input immediately refreshes DLCN and clinical outputs", () => {
  assert.match(inlineScript, /\["fhUntreatedLdl", "fhFamily", "fhClinical", "fhPhysical", "fhGenetic"\][\s\S]{0,450}invalidateNegativeFhAssessment\(\)/);
  assert.match(inlineScript, /function renderUnsafe\(\)[\s\S]*?const dlcn = updateDLCNDisplay\(\)/);
  assert.match(inlineScript, /function deriveDlcNTriggeredFH\(\)[\s\S]*?updateDLCNDisplay|function deriveDlcNTriggeredFH/);
});

test("exact age automatically synchronises the SG-FRS age band and preserves CrCl invalidation on commit", () => {
  assert.match(inlineScript, /sharedCurrentAge"\)\.addEventListener\("input", \(\) => \{[\s\S]*?syncSgFrsAgeBandFromCurrentAge\(\);[\s\S]*?render\(\);/);
  assert.match(inlineScript, /sharedCurrentAge"\)\.addEventListener\("change", \(\) => \{[\s\S]*?syncSgFrsAgeBandFromCurrentAge\(\);[\s\S]*?invalidateAppliedCrclForCalculatorChange\(\);/);
  assert.match(inlineScript, /fhAssessmentStatus"[\s\S]*?syncSgFrsAgeBandFromCurrentAge\(\)/);
});

test("pending FH has distinct paused SG-FRS header messaging", () => {
  assert.match(inlineScript, /const fhAssessmentPending = isFhAssessmentPending\(possibleOrHigherFH\)/);
  assert.match(inlineScript, /FH assessment pending • SG-FRS paused/);
  assert.match(inlineScript, /SG-FRS paused pending clinical FH assessment/);
  assert.match(inlineScript, /FH assessment pending" : "Condition-specific pathway/);
});

test("copied summary records ASCVD subtype and FH clinical assessment outcome", () => {
  assert.match(inlineScript, /ascvdSubtypeRecord = !state\.excl\.ascvd \? "Not applicable"/);
  assert.match(inlineScript, /"Other established ASCVD" : "Subtype pending"/);
  assert.match(clinicalSummaryModule, /FH clinical assessment: \$\{patient\.fhAssessment\}/);
  assert.match(inlineScript, /fhAssessment: fhAssessmentRecord/);
  assert.match(inlineScript, /"FH not diagnosed after clinical assessment"/);
  assert.match(inlineScript, /"Pending clinical assessment"/);
});

test("CrCl card returns to its default TG host when no contextual prompt is needed", () => {
  assert.match(inlineScript, /if \(!context \|\| !host\) \{[\s\S]*?const defaultHost = document\.getElementById\("crclHostTg"\)[\s\S]*?defaultHost\.appendChild\(card\)/);
});


test("application footer exposes the clinical feedback form and source repository safely", () => {
  assert.match(html, /<footer class="app-footer" aria-label="Project links and feedback">/);
  assert.match(html, /href="https:\/\/github\.com\/stoneaaronstone\/sg-frs-2023\/issues\/new\?template=clinical_feedback\.yml"/);
  assert.match(html, /href="https:\/\/github\.com\/stoneaaronstone\/sg-frs-2023"/);
  assert.equal((html.match(/target="_blank" rel="noopener noreferrer"/g) || []).length >= 2, true);
  assert.match(html, /Feedback is public\. Use synthetic examples only/);
  assert.match(html, /never include patient-identifiable information, medical records or confidential clinical details/);
});

test("network and cache status chips use consistent initial labels", () => {
  assert.match(html, /id="networkStatus"[^>]*>Checking…</);
  assert.match(html, /id="cacheStatus"[^>]*>Checking…</);
  assert.doesNotMatch(html, /id="networkStatus"[^>]*>Connection: Checking/);
  assert.doesNotMatch(html, /id="cacheStatus"[^>]*>Cache: Checking/);
});

test("SG-FRS endpoint limitation is explicit: myocardial infarction and coronary death, not ischaemic stroke", () => {
  assert.match(html, /SG-FRS estimates 10-year myocardial infarction and coronary death risk/);
  assert.match(html, /does not include ischaemic stroke/);
  assert.match(html, /Assess stroke-specific risk factors separately/);
});

test("lipid pathway resolver module is loaded and cached for offline use", () => {
  assert.ok(html.indexOf('src="./src/lipid-pathway-resolver.js"') < html.indexOf("function renderUnsafe"));
  assert.match(lipidPathwayResolverModule, /root\.LipidPathwayResolver = Object\.freeze/);
  assert.ok(sw.includes('"./src/lipid-pathway-resolver.js"'));
  assert.ok(sw.indexOf('const STATIC_ASSET_URLS') < sw.indexOf('"./src/lipid-pathway-resolver.js"', sw.indexOf('const STATIC_ASSET_URLS')));
});

test("lipid pathway resolver preserves condition precedence and SG-FRS risk boundaries", () => {
  const context = vm.createContext({});
  vm.runInContext(lipidPathwayResolverModule, context);
  const resolve = context.LipidPathwayResolver.resolveLipidPathway;
  const base = { scoreReady: true, numericRisk: 4.9 };
  const route = (overrides = {}) => resolve({ ...base, ...overrides }).pathway;
  assert.equal(route({ ascvd: true, fh: true, dm: true, ckd: true }), "ASCVD");
  assert.equal(route({ fh: true, fhAssessmentPending: true, dm: true, ckd: true }), "Possible / suspected FH");
  assert.equal(route({ fh: true, fhAssessmentPending: false, dm: true, ckd: true }), "FH");
  assert.equal(route({ dm: true, ckd: true }), "DM");
  assert.equal(route({ ckd: true, severeLdl: true }), "CKD");
  assert.equal(route({ severeLdl: true, numericRisk: 25 }), "LDL-C >4.9");
  assert.equal(route({ scoreReady: false, severeLdl: false }), "Incomplete");
  assert.equal(route({ numericRisk: 20.01 }), "SG-FRS >20%");
  assert.equal(route({ numericRisk: 20 }), "SG-FRS 10–20%");
  assert.equal(route({ numericRisk: 10 }), "SG-FRS 10–20%");
  assert.equal(route({ numericRisk: 9.99 }), "SG-FRS 5–<10%");
  assert.equal(route({ numericRisk: 5 }), "SG-FRS 5–<10%");
  assert.equal(route({ numericRisk: 4.99 }), "SG-FRS <5%");
  assert.equal(resolve({ ...base, ascvd: true }).recommendationReady, true);
  assert.equal(resolve({ scoreReady: false, numericRisk: null }).recommendationReady, false);
});

test("condition-specific pathway precedence remains ASCVD > FH > DM > CKD", () => {
  const start = inlineScript.indexOf("function renderUnsafe()");
  const end = inlineScript.indexOf("function render()", start);
  const renderSource = inlineScript.slice(start, end);
  const conditions = [
    'if (pathway === "ASCVD")', 'else if (pathway === "FH" || pathway === "Possible / suspected FH")',
    'else if (pathway === "DM")', 'else if (pathway === "CKD")'
  ].map((condition) => renderSource.indexOf(condition));
  assert.ok(conditions.every((index) => index >= 0));
  assert.deepEqual([...conditions].sort((a, b) => a - b), conditions);
  assert.match(renderSource, /LipidPathwayResolver\.resolveLipidPathway\(/);
  assert.match(renderSource, /const recommendationReady = pathwayResolution\.recommendationReady/);
  assert.match(inlineScript, /function isSgFrsNotApplicable[\s\S]*?SgFrsApplicabilityResolver\.resolve/);
  assert.match(inlineScript, /const isFH = Boolean\(state\.excl\.fh \|\| \(possibleOrHigherFH && fhStatusForRouting !== "not-diagnosed"\)\)/);
  assert.ok(progressiveDisclosureViewModelModule.includes("fhRiskAssessmentHidden: !fhPathwayActive || ageMakesAdditionalRiskAssessmentUnnecessary"));
  assert.doesNotMatch(progressiveDisclosureViewModelModule, /additionalRiskFactorPresent/);
  assert.match(lipidPathwayResolverModule, /input\.fhAssessmentPending \? "Possible \/ suspected FH" : "FH"/);
  assert.match(inlineScript, /FH review: \$\{dlcn\.category\}/);
  assert.match(inlineScript, /FH assessment pathway:[\s\S]*?This score does not itself confirm FH/);
  assert.match(inlineScript, /function updatePrimaryMedicationActionHighlight/);
  assert.match(html, /id="rxActionHighlight"/);
  assert.match(stylesheet, /\.next-action-highlight/);
  assert.match(inlineScript, /MOH Healthier SG advises offering treatment to patients with possible, probable or definite FH/);
  assert.match(html, /genetic confirmation is not required/);
  const ascvdBranch = renderSource.slice(renderSource.indexOf('if (pathway === "ASCVD")'), renderSource.indexOf('} else if (pathway === "FH"'));
  assert.match(ascvdBranch, /const acs = document\.getElementById\("ascvdAcs"\)\.checked/);
  assert.match(ascvdBranch, /targetMmol = acs \? 1\.4 : 1\.8/);
  assert.match(ascvdBranch, /ACE target: < 1\.4 mmol\/L \(< 55 mg\/dL\) after ACS/);
  assert.ok(renderSource.indexOf('if (pathway === "ASCVD")') < renderSource.indexOf('} else if (pathway === "FH"'), "ASCVD must win when ASCVD and FH are both selected");
  const dmBranch = renderSource.slice(renderSource.indexOf('} else if (pathway === "DM")'), renderSource.indexOf('} else if (pathway === "CKD")'));
  assert.match(dmBranch, /const dmRiskStatus = document\.getElementById\("dmRiskAssessment"\)\?\.value \|\| "not-assessed"/);
  assert.match(dmBranch, /const dmRiskUnassessed = !\["present", "none"\]\.includes\(dmRiskStatus\) && !ckdPathway/);
  assert.match(dmBranch, /if \(dmRiskUnassessed\) \{[\s\S]*?targetMmol = null[\s\S]*?treatmentPill = "At least moderate"/);
  assert.match(dmBranch, /const dmComplicated = dmRiskStatus === "present" \|\| ckdPathway/);
  assert.match(dmBranch, /If any DM-specific risk factor is present[\s\S]*?If all are assessed and none are identified/);
  const ckdBranch = renderSource.slice(renderSource.indexOf('} else if (pathway === "CKD")'), renderSource.indexOf('} else if (pathway === "LDL-C >4.9")'));
  assert.match(ckdBranch, /targetMmol = 2\.6/);
  assert.match(ckdBranch, /treatmentPill = "Moderate intensity"/);
  assert.match(ckdBranch, /Individualise \(dialysis\)/);
});

test("DM-specific risk-factor prompt is hidden unless DM is selected", () => {
  assert.ok(html.includes('<div id="dmRiskAssessmentPanel" hidden>'));
  assert.ok(html.includes('<select id="dmRiskAssessment"'));
  assert.ok(html.includes('id="dmRiskAssessmentHelp"'));
  assert.ok(appControllerModule.includes('dmRiskPanel.hidden = !document.getElementById("exclDm")?.checked'));
});

test("DM risk-factor assessment distinguishes not-assessed, present and none while preserving DM ownership", () => {
  const context = vm.createContext({});
  vm.runInContext(dmRiskFactorStateModule, context);
  const resolve = context.DmRiskFactorState.resolveDmRiskFactorTransition;

  const explicitlyCleared = resolve({ riskFactorStatus: "clear", dmSelected: true, dmRiskAutoSetDm: true });
  assert.deepEqual(JSON.parse(JSON.stringify(explicitlyCleared)), { dmSelected: false, dmRiskAutoSetDm: false });

  const autoSelected = resolve({ riskFactorStatus: "present", dmSelected: false, dmRiskAutoSetDm: false });
  assert.deepEqual(JSON.parse(JSON.stringify(autoSelected)), { dmSelected: true, dmRiskAutoSetDm: true });
  const autoClearedAsNone = resolve({ riskFactorStatus: "none", dmSelected: true, dmRiskAutoSetDm: true });
  assert.deepEqual(JSON.parse(JSON.stringify(autoClearedAsNone)), { dmSelected: false, dmRiskAutoSetDm: false });
  const autoClearedAsUnknown = resolve({ riskFactorStatus: "not-assessed", dmSelected: true, dmRiskAutoSetDm: true });
  assert.deepEqual(JSON.parse(JSON.stringify(autoClearedAsUnknown)), { dmSelected: false, dmRiskAutoSetDm: false });

  const manuallySelectedPresent = resolve({ riskFactorStatus: "present", dmSelected: true, dmRiskAutoSetDm: false });
  assert.deepEqual(JSON.parse(JSON.stringify(manuallySelectedPresent)), { dmSelected: true, dmRiskAutoSetDm: false });
  const manualDmRetainedNone = resolve({ riskFactorStatus: "none", dmSelected: true, dmRiskAutoSetDm: false });
  assert.deepEqual(JSON.parse(JSON.stringify(manualDmRetainedNone)), { dmSelected: true, dmRiskAutoSetDm: false });
  const manualDmRetainedUnknown = resolve({ riskFactorStatus: "not-assessed", dmSelected: true, dmRiskAutoSetDm: false });
  assert.deepEqual(JSON.parse(JSON.stringify(manualDmRetainedUnknown)), { dmSelected: true, dmRiskAutoSetDm: false });

  assert.ok(html.includes('<select id="dmRiskAssessment"'));
  assert.ok(html.includes('<option value="not-assessed" selected>Not assessed</option>'));
  assert.ok(html.includes('<option value="none">Assessed — none identified</option>'));
  assert.ok(inlineScript.includes("DmRiskFactorState.resolveDmRiskFactorTransition"));
  assert.ok(inlineScript.includes("riskFactorStatus"));
  assert.ok(inlineScript.includes("dmControl.checked = transition.dmSelected"));
  assert.ok(inlineScript.includes('fhDmControl.value = "yes"'));
  assert.ok(inlineScript.includes('document.getElementById("dmRiskAssessment").value = "not-assessed"'));
  assert.ok(inlineScript.includes('dmRiskAutoSetDm = false;'));
  assert.ok(inlineScript.includes('dmRiskPreviousFhDmValue = ""'));
  assert.equal(sw.split("./src/dm-risk-factor-state.js").length - 1, 3,
    "DM transition module must be in app-shell precache, cache-first allowlist and required assets");
  assert.match(sw, /sg-frs-2023-v138/);
});

test("dialysis status is treated as CKD for pathway routing and FH/DM risk assessment", () => {
  const start = inlineScript.indexOf("function renderUnsafe()");
  const end = inlineScript.indexOf("function render()", start);
  const renderSource = inlineScript.slice(start, end);
  const exclusionStart = inlineScript.indexOf("function renderExclusionStatus(");
  const exclusionEnd = inlineScript.indexOf("function renderUnsafe()", exclusionStart);
  const exclusionSource = inlineScript.slice(exclusionStart, exclusionEnd);
  assert.match(exclusionSource, /ExclusionStatusResolver\.resolveExclusionStatus\(/);
  assert.match(exclusionSource, /dialysisSelected: document\.getElementById\("ckdDialysis"\)\?\.checked/);
  assert.match(exclusionStatusResolverModule, /if \(ckdPathway\) activeExclusions\.push\("CKD"\)/);
  assert.match(renderSource, /else if \(pathway === "CKD"\)/);
  assert.match(renderSource, /const dmRiskStatus = document\.getElementById\("dmRiskAssessment"\)\?\.value \|\| "not-assessed"/);
  assert.match(renderSource, /const dmComplicated = dmRiskStatus === "present" \|\| ckdPathway/);
  assert.match(renderSource, /const dmRiskUnassessed = !\["present", "none"\]\.includes\(dmRiskStatus\) && !ckdPathway/);
  assert.match(renderSource, /const hasAdditionalRisk = dmPresent \|\| ckdPresent \|\| fhSmoking === "yes"/);
  assert.match(renderSource, /const recommendationReady = pathwayResolution\.recommendationReady/);
  assert.match(renderSource, /if \(dialysisDependent\) \{[\s\S]*?treatmentPill = "Individualise \(dialysis\)"/);
  assert.match(renderSource, /rxIntensityPill"\)\.textContent = treatmentPill/);
  assert.match(renderSource, /if \(pathway === "CKD"\)[\s\S]*?targetMmol = null/);
  const intensityContext = vm.createContext({});
  vm.runInContext(statinIntensityModule, intensityContext);
  assert.equal(
    intensityContext.StatinIntensityRules.recommendedStatinIntensity("Individualise (dialysis)", "DM"),
    "none",
    "dialysis must not expose an automatic statin-intensity shortlist even when DM has pathway precedence"
  );
});

test("dialysis suppresses non-dialysis CrCl prompts and rosuvastatin contraindication logic", () => {
  const crclContextStart = inlineScript.indexOf("function updateCrclContext()");
  const crclContextEnd = inlineScript.indexOf("function updateTreatmentControls", crclContextStart);
  const crclContext = inlineScript.slice(crclContextStart, crclContextEnd);
  assert.match(crclContext, /const dialysisDependent = document\.getElementById\("ckdDialysis"\)\?\.checked === true/);
  assert.match(crclContextResolverModule, /const context = dialysisDependent \? ""/);
  const treatmentStart = inlineScript.indexOf("function updateTreatmentControls");
  const treatmentEnd = inlineScript.indexOf("function formatClinicalNumber", treatmentStart);
  const treatment = inlineScript.slice(treatmentStart, treatmentEnd);
  assert.match(treatment, /const crclValid = !dialysisDependent && Number\.isFinite\(state\.crcl\)/);
  assert.match(treatment, /if \(dialysisDependent\) \{[\s\S]*?Do not apply the non-dialysis Cockcroft–Gault CrCl dose bands[\s\S]*?\} else if \(currentRegimenStatin === "rosuvastatin"\)/);
  const renderStart = inlineScript.indexOf("function renderUnsafe()");
  const renderEnd = inlineScript.indexOf("function render()", renderStart);
  const render = inlineScript.slice(renderStart, renderEnd);
  assert.match(render, /const crclBelow30 = !dialysisDependent && state\.crclBand === "lt30"/);
  assert.match(render, /dialysisDependent \? "Dialysis — CrCl thresholds not applied"/);
  assert.match(treatment, /Do not infer a rosuvastatin contraindication from a calculated CrCl/);
  const tgStart = inlineScript.indexOf("function updateTriglycerideDecision()");
  const tgEnd = inlineScript.indexOf("function updateCurrentStatinDoseOptions", tgStart);
  const tgSource = inlineScript.slice(tgStart, tgEnd);
  assert.match(tgSource, /dialysisDependent: document\.getElementById\("ckdDialysis"\)\?\.checked === true/);
  assert.match(triglycerideDecisionRouterModule, /else if \(dialysisDependent\) stage = "dialysis"/);
  assert.match(tgSource, /Do not use this CrCl workflow to authorise fenofibrate[\s\S]*?return;/);
});

test("FH and severe-LDL thresholds remain explicitly represented", () => {
  assert.match(inlineScript, /untreatedLdlForRouting > 4\.9/);
  assert.match(ldlFhAlertResolverModule, /currentGac = currentValid && ldl >= 5\.5/);
  assert.match(ldlFhAlertResolverModule, /historicalGac = historicalGacCandidate && gacHistoricalVerified/);
  assert.match(aceLipidTargetsModule, /hasAdditionalRisk \|\| \(age !== null && age > 40\)/);
  assert.match(aceLipidTargetsModule, /Singapore FH target to consider: < 1\.8 mmol\/L/);
  assert.match(aceLipidTargetsModule, /Singapore FH target to consider: < 2\.6 mmol\/L/);
});

test("reset clears FH risk-assessment controls and clinician confirmation", () => {
  for (const id of ["fhRiskSmoking", "fhRiskHypertension", "fhRiskAtherosclerosis", "fhRiskDm", "fhRiskCkd", "fhHistoricalGacVerified"]) {
    assert.ok(inlineScript.includes('"' + id + '"'), id + " should be included in reset logic");
  }
  assert.match(inlineScript, /\["fhRiskDm", "fhRiskCkd"\]/);
  assert.match(inlineScript, /\["fhHistoricalGacVerified"\]/);
  assert.match(inlineScript, /document\.getElementById\("fhAssessmentStatus"\)\.value = "pending"/);
  assert.match(inlineScript, /document\.getElementById\("fhAssessmentStatus"\)\.addEventListener\("change"/);
  assert.match(inlineScript, /"ascvdAcs", "ascvdOther"[\s\S]*?\.forEach/);
  assert.match(inlineScript, /document\.getElementById\("ascvdOther"\)\.checked = false/);
  assert.doesNotMatch(html, /id="interactionReviewConfirmed"/);
  assert.doesNotMatch(inlineScript, /interactionReviewConfirmed/);
});

test("reset clears v1.9 LDL treatment workflow selections", () => {
  assert.match(inlineScript, /ldlTreatmentStatus = null;/);
  assert.match(inlineScript, /currentTherapyDuration = null;/);
  assert.ok(inlineScript.includes('currentHighIntensityNotTolerated").checked = false;'));
  assert.ok(inlineScript.includes('currentEzetimibe").checked = false;'));
  assert.ok(inlineScript.includes('document.getElementById("tgInput").value = "";'));
  assert.ok(inlineScript.includes('document.getElementById("crclInput").value = "";'));
});

test("service-worker updates preserve active sessions and offer a user-controlled refresh", () => {
  assert.match(uiThemeAndPwa, /const hadControllerAtStartup = Boolean\(navigator\.serviceWorker\.controller\)/);
  assert.match(uiThemeAndPwa, /if \(hadControllerAtStartup\) \{\s*if \(appUpdateBanner\) appUpdateBanner\.hidden = false;/);
  assert.match(uiThemeAndPwa, /dismissAppUpdateBtn\?\.addEventListener\("click", \(\) => \{\s*if \(appUpdateBanner\) appUpdateBanner\.hidden = true;/);
  assert.match(uiThemeAndPwa, /refreshAppUpdateBtn\?\.addEventListener\("click", \(\) => \{\s*window\.location\.reload\(\);/);
  assert.match(html, /id="appUpdateBanner"[^>]*role="status"[^>]*aria-live="polite"[^>]*hidden/);
  assert.match(html, /id="dismissAppUpdateBtn"/);
  assert.match(html, /id="refreshAppUpdateBtn"/);
  assert.match(stylesheet, /\.app-update-banner\s*\{/);
  assert.match(uiThemeAndPwa, /if \(document\.visibilityState === "visible"\) checkForSwUpdate\(\)/);
  assert.match(uiThemeAndPwa, /window\.addEventListener\("online", checkForSwUpdate\)/);
  assert.doesNotMatch(uiThemeAndPwa, /window\.addEventListener\("(?:focus|pageshow)",\s*checkForSwUpdate\)/);
});

test("v2.0.1 release metadata reflects the published release baseline", () => {
  assert.ok(html.includes('const APP_VERSION = "v2.0.1"'));
  assert.ok(html.includes('<h1>SG-FRS-2023 <span class="version-pill">v2.0.1</span></h1>'));
  assert.ok(html.includes('App v2.0.1 · Do not enter patient-identifiable information'));
  assert.match(previewHtml, /<div class="subtitle">v1\.8-dev PREVIEW/);
  assert.match(previewHtml, /Independent, unofficial tool · App v1\.8-dev PREVIEW/);
  assert.ok(readme.includes('**Current published release:** v2.0.1 (13 December 2026;'));
  assert.ok(readme.includes('**Release tag target:** `59be9e4150fdbe494b35f1c83dec75f19ccb068a`'));
  assert.ok(readme.includes('**Application-code merge:** PR #204 at `4123419250cf6076ac5d5a4463b356dc567f69c6`'));
  assert.ok(readme.includes('**PWA update fix included:** PR #272'));
  assert.ok(readme.includes('[verification and validation](./docs/validation.md)'));
  assert.ok(readme.includes('[![Regression tests]'));
  assert.ok(readme.includes('[![GitHub Pages deployment]'));
  assert.ok(!readme.includes('latest main-baseline deployment attempt failed'));
  assert.ok(validation.includes('**Release status:** v2.0.1 published on 13 December 2026 at tag target `59be9e4150fdbe494b35f1c83dec75f19ccb068a`'));
  assert.ok(validation.includes('48186672983'));
  assert.ok(validation.includes('48217645789'));
  assert.ok(validation.includes('48217645838'));
  assert.ok(validation.includes('**Historical engineering disposition — v2.0.0:** the release was published at tag target'));
  assert.ok(feedbackForm.includes('Current main application version: v2.0.1'));
  assert.ok(feedbackForm.includes('value: "v2.0.1"'));
  assert.ok(!feedbackForm.includes('v1.9.3'));
  assert.ok(readme.includes('The [documentation index](./docs/README.md) is the navigation authority.'));
  assert.ok(existsSync(path.join(root, 'docs/README.md')));
  assert.ok(existsSync(path.join(root, 'docs/architecture.md')));
  assert.ok(existsSync(path.join(root, 'docs/clinical-workflow.md')));
  assert.ok(existsSync(path.join(root, 'docs/validation.md')));
  assert.ok(existsSync(path.join(root, 'docs/release-process.md')));
  assert.ok(existsSync(path.join(root, 'docs/privacy-security.md')));
  assert.ok(existsSync(path.join(root, 'docs/release-notes-v1.9.4.md')));
  assert.ok(existsSync(path.join(root, 'docs/release-notes-v2.0.0.md')));
  assert.ok(existsSync(path.join(root, 'docs/release-notes-v2.0.1.md')));
  assert.ok(readme.includes('[release notes](./docs/release-notes-v2.0.1.md)'));
  assert.ok(readme.includes('PR #273\'s service-worker first-control reload fix'));
  assert.ok(validation.includes('PR #272 adds a separate browser test'));
  assert.ok(sources.includes('Current published release:** v2.0.1 (13 December 2026;'));
  const currentCacheName = sw.match(/const CACHE_NAME = "(sg-frs-2023-v\d+)"/)?.[1];
  const previousCacheName = sw.match(/Previous cache namespace retired by this update: (sg-frs-2023-v\d+)/)?.[1];
  const currentCacheVersion = Number(currentCacheName?.match(/-v(\d+)$/)?.[1]);
  assert.ok(currentCacheName, "service worker must declare its current cache namespace");
  assert.ok(previousCacheName, "service worker must declare its retired cache namespace");
  const publishedCacheVersion = Number(changelog.match(/\*\*Service-worker cache namespace:\*\* v(\d+)/)?.[1]);
  assert.ok(Number.isFinite(publishedCacheVersion), "changelog must retain the published release cache baseline");
  assert.ok(changelog.includes("service-worker cache namespace to v" + publishedCacheVersion));
  assert.ok(currentCacheVersion >= publishedCacheVersion,
    "maintenance cache namespace must not precede the published release baseline");
  assert.ok(sw.includes("Service worker version: " + currentCacheVersion));
  assert.ok(sw.includes(previousCacheName));
  assert.ok(existsSync(path.join(root, 'PRE_RELEASE_AUDIT.md')));
  assert.match(readme, /not a comprehensive prescribing system/);
  assert.ok(changelog.includes('## v2.0.0 — 9 December 2026'));
  assert.ok(changelog.includes('## Maintenance between v2.0.0 and v2.0.1'));
  assert.ok(changelog.includes('## v1.9.4 — 5 December 2026'));
  assert.ok(changelog.includes('## v1.9.3 — 3 December 2026'));
  assert.ok(sources.includes("Previous published release baseline:** v2.0.0"));
  assert.ok(privacyHtml.includes('inline QR code embedded in the app'));
  assert.doesNotMatch(privacyHtml, /\bapi\.qrserver\.com\b/i);
  assert.ok(sw.includes('Application version: v2.0.1'));
  assert.ok(sw.includes("Service worker version: " + currentCacheVersion));
  assert.ok(sw.includes(previousCacheName));
  assert.equal(manifest.version, "2.0.1");
  assert.equal(manifest.orientation, "any");
  assert.deepEqual(manifest.icons, [
    { src: "./icon.svg?v=2.0.1", sizes: "any", type: "image/svg+xml", purpose: "any" },
    { src: "./icon-maskable.svg?v=2.0.1", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    { src: "./icon-192.png?v=2.0.1", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "./icon-512.png?v=2.0.1", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "./icon-maskable-512.png?v=2.0.1", sizes: "512x512", type: "image/png", purpose: "maskable" }
  ]);
  assert.ok(sw.includes("./favicon.svg?v=2.0.1") && sw.includes("./icon.svg?v=2.0.1") && sw.includes("./icon-maskable.svg?v=2.0.1"));
  for (const asset of ["favicon-48.png", "favicon.ico", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"]) assert.ok(sw.includes("./" + asset + "?v=2.0.1"));
  assert.match(deployWorkflow, /rsvg-convert -w 192 -h 192 icon\.svg/);
  assert.match(deployWorkflow, /rsvg-convert -w 1200 -h 630 social-preview\.svg/);
  assert.match(deployWorkflow, /convert _site\/favicon-48\.png _site\/favicon\.ico/);
  assert.match(sw, /self\.addEventListener\("activate"/);
  assert.match(sw, /self\.addEventListener\("fetch"/);
});

test("v1.9 places LDL-C before FH screening and SG-FRS, with treatment response after recommendation", () => {
  const screening = html.indexOf('id="screeningCard"');
  const ldl = html.indexOf('id="ldlCard"');
  const fh = html.indexOf('id="severeLdlCard"');
  const sgFrs = html.indexOf('id="partABanner"');
  const target = html.indexOf('id="rxCard"');
  const currentTherapy = html.indexOf('id="currentTherapyCard"');
  assert.ok(screening < ldl && ldl < fh && fh < sgFrs && sgFrs < target && target < currentTherapy);
  assert.match(html, /id="fhUntreatedLdl"/);
  assert.match(html, /id="ldlTreatmentStatus"/);
  assert.match(progressiveDisclosureViewModelModule, /!ascvdSelected\s*&& \(fhSelected\s*\|\| fhAssessmentStatus === "diagnosed"\s*\|\| \(possibleOrHigherFH && fhAssessmentStatus !== "not-diagnosed"\)\)/);
  assert.match(inlineScript, /const isFH = Boolean\(state\.excl\.fh \|\| \(possibleOrHigherFH && fhStatusForRouting !== "not-diagnosed"\)\)/);
  assert.match(html, /id="fhAssessmentStatus"[\s\S]*?FH diagnosed clinically[\s\S]*?FH not diagnosed after clinical assessment/);
  assert.match(html, /declining or deferring treatment alone does not rule out FH/);
  assert.match(inlineScript, /MOH Healthier SG advises offering treatment to patients with possible, probable or definite FH/);
  assert.match(html, /genetic confirmation is not required/);
});

test("v1.9 TG module requires an explicit fibrate decision and applies formulation-specific renal prompts", () => {
  const elements = {
    tgInput: { value: "5.0" }, crclInput: { value: "59" },
    tgSecondaryReviewed: { checked: true }, tgStartFibrate: { checked: false },
    tgFibrateChoice: { hidden: true }, tgPriorPancreatitis: { checked: false },
    tgOnStatin: { checked: true }, ckdDialysis: { checked: false }, tgDecisionOutput: { innerHTML: "", classList: { add(name) { this[name] = true; }, remove(name) { delete this[name]; } } }
  };
  const globals = {
    document: { getElementById: (id) => elements[id] },
    state: { crcl: 59, crclBand: "30to59" }
  };
  const { functions, context } = loadFunctions(["updateTriglycerideDecision"], globals);
  functions.updateTriglycerideDecision();
  assert.equal(elements.tgFibrateChoice.hidden, false);
  assert.match(elements.tgDecisionOutput.innerHTML, /Clinical decision/i);
  assert.doesNotMatch(elements.tgDecisionOutput.innerHTML, /100 mg standard capsule/i);

  elements.tgStartFibrate.checked = true;
  elements.crclInput.value = "";
  context.state.crcl = null;
  context.state.crclBand = null;
  functions.updateTriglycerideDecision();
  assert.match(elements.tgDecisionOutput.innerHTML, /renal function not assessed/i);
  assert.match(elements.tgDecisionOutput.innerHTML, /145 mg nanoparticle tablet/i);
  assert.doesNotMatch(elements.tgDecisionOutput.innerHTML, /Enter or calculate Cockcroft–Gault CrCl/i);

  elements.crclInput.value = "59";
  context.state.crcl = 59;
  context.state.crclBand = "30to59";
  functions.updateTriglycerideDecision();
  assert.match(elements.tgDecisionOutput.innerHTML, /100 mg standard capsule/i);
  assert.match(elements.tgDecisionOutput.innerHTML, /fenofibrate is preferred over gemfibrozil/i);

  elements.tgInput.value = "4.5";
  functions.updateTriglycerideDecision();
  assert.equal(elements.tgStartFibrate.checked, false);
  assert.equal(elements.tgFibrateChoice.hidden, true);
  assert.match(elements.tgDecisionOutput.innerHTML, /Do not add a fibrate solely for cardiovascular risk reduction/i);
  assert.equal(Boolean(elements.tgDecisionOutput.classList["tg-high-risk"]), false);

  elements.tgInput.value = "5.1";
  elements.tgStartFibrate.checked = true;
  elements.crclInput.value = "29.999";
  context.state.crcl = 29.999;
  context.state.crclBand = "lt30";
  functions.updateTriglycerideDecision();
  assert.match(elements.tgDecisionOutput.innerHTML, /HIGH PRIORITY — PANCREATITIS RISK/i);
  assert.equal(elements.tgDecisionOutput.classList["tg-high-risk"], true);
  assert.match(elements.tgDecisionOutput.innerHTML, /Fenofibrate contraindicated/i);

  elements.tgInput.value = "10";
  functions.updateTriglycerideDecision();
  assert.equal(elements.tgFibrateChoice.hidden, true);
  assert.match(elements.tgDecisionOutput.innerHTML, /Specialist assessment is generally warranted/i);
  assert.doesNotMatch(elements.tgDecisionOutput.innerHTML, /100 mg standard capsule/i);

  // Severe TG takes a separate router branch; dialysis contraindication must
  // still be explicit and must not be obscured by generic fibrate consideration.
  elements.ckdDialysis.checked = true;
  functions.updateTriglycerideDecision();
  assert.match(elements.tgDecisionOutput.innerHTML, /dialysis-dependent patient requires individualised renal \/ lipid specialist assessment/i);
  assert.match(elements.tgDecisionOutput.innerHTML, /do not use this aid to initiate fenofibrate/i);
  assert.doesNotMatch(elements.tgDecisionOutput.innerHTML, /ACE advises considering a fibrate/i);
});

test("PWA manifest provides SVG and raster icons generated from canonical artwork", () => {
  assert.deepEqual(manifest.icons.map(icon => icon.src), [
    "./icon.svg?v=2.0.1",
    "./icon-maskable.svg?v=2.0.1",
    "./icon-192.png?v=2.0.1",
    "./icon-512.png?v=2.0.1",
    "./icon-maskable-512.png?v=2.0.1"
  ]);
  assert.ok(html.includes('rel="apple-touch-icon" href="./apple-touch-icon.png?v=2.0.1"'));
  assert.ok(html.includes('href="./favicon-48.png?v=2.0.1" sizes="48x48"'));
  for (const asset of ["icon.svg", "icon-maskable.svg", "favicon.svg"]) assert.equal(existsSync(path.join(root, asset)), true);
  for (const asset of ["apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "favicon-48.png", "favicon.ico"]) {
    assert.ok(deployWorkflow.includes(asset), asset + " must be generated by the deployment workflow");
    assert.ok(sw.includes("./" + asset + "?v=2.0.1"), asset + " must be in the on-demand cache allowlist");
  }
});

test("clinical workflow jump navigation targets existing sections and hides inapplicable SG-FRS link", () => {
  assert.match(html, /<nav class="workflow-nav" aria-label="Jump to clinical workflow section">[\s\S]*?<a href="#screeningCard">/);
  assert.match(html, /<section class="card screening-card" id="screeningCard">/);
  assert.match(html, /<a href="#partAGrid" id="workflowRiskJump">/);
  assert.match(html, /<a href="#severeLdlCard" id="workflowFhJump" hidden>/);
  assert.match(html, /<a href="#clinicalWorkflowPanel" id="workflowPlanJump">/);
  assert.match(progressiveDisclosureViewModelModule, /enhancersJumpHidden: Boolean\(sgFrsNotApplicable \|\| !riskEnhancersNeeded\)/);
  assert.match(inlineScript, /function updateClinicalWorkflowPanelVisibility\(\)[\s\S]*?if \(planJump\) planJump\.hidden = false/);
  assert.match(inlineScript, /riskJump\.hidden = disclosure\.riskJumpHidden/);
});

test("workflow jump navigation accounts for the live sticky-header height", () => {
  assert.match(stylesheet, /html\s*\{[^}]*scroll-padding-top:\s*var\(--sticky-header-offset,\s*220px\);/);
  assert.match(inlineScript, /const syncStickyHeaderOffset = \(\) => \{[\s\S]*?getBoundingClientRect\(\)\.height[\s\S]*?setProperty\("--sticky-header-offset"/);
  assert.match(inlineScript, /new ResizeObserver\(syncStickyHeaderOffset\)\.observe\(stickyHeader\)/);
  assert.match(inlineScript, /window\.addEventListener\("resize", syncStickyHeaderOffset/);
});

test("statin interaction quick-check is explicitly limited to selected ACE Supplement 1 entries", () => {
  assert.match(html, /id="medicationSafetyCard"/);
  assert.match(html, /id="interactionStatin"/);
  assert.match(html, /id="interactionMedicines"/);
  assert.match(html, /src="\.\/src\/statin-interactions\.js"/);
  assert.match(statinInteractionModule, /medicine: "gemfibrozil", statins: \["all"\]/);
  assert.match(statinInteractionModule, /medicine: "nirmatrelvir-ritonavir", statins: \["simvastatin"\]/);
  assert.equal((statinInteractionModule.match(/\{ medicine:/g) || []).length, 31, "all 31 ACE Supplement 1 Table 3 pairs are represented");
  assert.ok(statinInteractionModule.includes('medicine: "erythromycin", statins: ["atorvastatin"]'));
  assert.ok(statinInteractionModule.includes('medicine: "fluconazole", statins: ["atorvastatin"]'));
  assert.match(statinInteractionModule, /root\.StatinInteractionGuidance = Object\.freeze/);
  assert.ok(sw.includes('"./src/statin-interactions.js"'));
  assert.match(inlineScript, /function renderStatinInteractionCheck\(\)/);
  assert.match(inlineScript, /This is not confirmation that no interaction exists/);
  assert.match(html, /not a comprehensive interaction checker/i);
});


test("v1.9 workflow places LDL before risk scoring and carries it through recommendation and treatment", () => {
  const screening = html.indexOf('id="screeningCard"');
  const ldl = html.indexOf('id="ldlCard"');
  const fh = html.indexOf('id="severeLdlCard"');
  const sgFrs = html.indexOf('id="partABanner"');
  const recommendation = html.indexOf('id="rxCard"');
  const currentTherapy = html.indexOf('id="currentTherapyCard"');
  const options = html.indexOf('id="treatmentOptionsCard"');
  assert.ok(screening >= 0 && screening < ldl && ldl < fh && fh < sgFrs);
  assert.ok(sgFrs < recommendation && recommendation < currentTherapy && currentTherapy < options);
  for (const id of ["ldlTreatmentStatusGroup", "currentStatin", "currentStatinDose", "currentEzetimibe", "currentTherapyDurationGroup", "ldlDecisionCard", "treatmentStrategyOutput"]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
});


test("very high treated LDL-C triggers FH assessment, is not scored as untreated, and can meet the GAC threshold", () => {
  function run(status) {
    const alertBox = { innerHTML: "", classList: { remove() {}, add() {} } };
    const untreatedInput = { value: "" };
    const elements = { ldlFhAlert: alertBox, fhUntreatedLdl: untreatedInput, fhHistoricalGacVerified: { checked: false }, ldlInput: { value: "5.5" } };
    const globals = { ldlTreatmentStatus: status, document: { getElementById: (id) => elements[id] } };
    const { functions } = loadFunctions(["formatClinicalNumber", "updateLdlFhAlert"], globals);
    functions.updateLdlFhAlert(5.5);
    return alertBox.innerHTML;
  }
  assert.match(run("treated"), /FH \/ secondary-cause assessment indicated/);
  assert.match(run("treated"), /may be falsely low relative to the untreated baseline/);
  assert.match(run("treated"), /Genomic Assessment Centre \(GAC\) LDL-C threshold reached/);
});

test("v1.9 treatment workflow does not intensify an inadequate or uncertain trial", () => {
  const elements = {
    currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true }, ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
    treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
    treatmentMedicationWrap: { hidden: false },
    currentStatin: { value: "atorvastatin" }, currentStatinDose: { value: "40 mg" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false }, currentTherapyPrompt: { textContent: "" }
  };
  const globals = {
    ldlTreatmentStatus: "treated", currentTherapyDuration: "inadequate",
    document: { getElementById: (id) => elements[id] }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], globals);
  functions.updateLdlTreatmentDecision(2.1, 1.8, "ASCVD", false, "Maximally tolerated");
  assert.equal(elements.ldlDecisionCard.hidden, false);
  assert.equal(elements.treatmentOptionsCard.hidden, true);
  assert.match(elements.ldlDecisionOutput.innerHTML, /adequate treatment trial has not been confirmed/i);
});

test("patient pathway simulation matrix matches ACE statin-intensity and shared-decision recommendations", () => {
  function evaluate({ pathway, treatmentPill, ldl = 3.0, target = 2.6 }) {
    const elements = {
      currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true },
      ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
      treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
      currentStatin: { value: "" }, currentStatinDose: { value: "" },
      currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
      currentTherapyPrompt: { textContent: "" }
    };
    const { functions } = loadFunctions(["updateLdlTreatmentDecision"], {
      ldlTreatmentStatus: "untreated", currentTherapyDuration: null,
      document: { getElementById: id => elements[id] }
    });
    functions.updateLdlTreatmentDecision(ldl, target, pathway, false, treatmentPill);
    return { decision: elements.ldlDecisionOutput.innerHTML, strategy: elements.treatmentStrategyOutput.innerHTML, optionsHidden: elements.treatmentOptionsCard.hidden };
  }
  const cases = [
    { pathway: "ASCVD", treatmentPill: "Maximally tolerated", expected: /Offer or initiate the statin intensity/i },
    { pathway: "FH", treatmentPill: "Maximally tolerated", expected: /Offer or initiate the statin intensity/i },
    { pathway: "Possible / suspected FH", treatmentPill: "Maximally tolerated", expected: /Offer or initiate the statin intensity/i },
    { pathway: "DM", treatmentPill: "At least moderate", expected: /Offer or initiate the statin intensity/i },
    { pathway: "CKD", treatmentPill: "Moderate intensity", expected: /Offer or initiate the statin intensity/i },
    { pathway: "SG-FRS >20%", treatmentPill: "Maximally tolerated", expected: /Offer or initiate the statin intensity/i },
    { pathway: "SG-FRS 10–20%", treatmentPill: "Moderate intensity", expected: /Offer or initiate the statin intensity/i },
    { pathway: "LDL-C >4.9", treatmentPill: "At least moderate", expected: /Offer or initiate the statin intensity/i },
    { pathway: "SG-FRS 5–<10%", treatmentPill: "Risk-benefit discussion", expected: /Shared decision-making/i },
    { pathway: "SG-FRS 5–<10%", treatmentPill: "Lifestyle + review", expected: /not routinely indicated solely/i },
    { pathway: "SG-FRS <5%", treatmentPill: "Lifestyle first", expected: /not routinely indicated solely/i }
  ];
  for (const patient of cases) {
    const result = evaluate(patient);
    assert.match(result.strategy, patient.expected, patient.pathway);
    if (/Lifestyle/.test(patient.treatmentPill)) assert.equal(result.optionsHidden, false);
  }
});

test("recorded statin intensity distinguishes low, moderate, high and unclassified doses", () => {
  const { functions } = loadFunctions(["getRecordedStatinIntensity", "filterStatinSwitchOptions"]);
  assert.equal(functions.getRecordedStatinIntensity("atorvastatin", "40 mg"), "high");
  assert.equal(functions.getRecordedStatinIntensity("atorvastatin", "20 mg"), "moderate");
  assert.equal(functions.getRecordedStatinIntensity("rosuvastatin", "20 mg"), "high");
  assert.equal(functions.getRecordedStatinIntensity("rosuvastatin", "10 mg"), "moderate");
  assert.equal(functions.getRecordedStatinIntensity("simvastatin", "40 mg"), "moderate");
  assert.equal(functions.getRecordedStatinIntensity("pitavastatin", "1 mg"), "moderate");

  assert.equal(functions.getRecordedStatinIntensity("simvastatin", "5 mg"), "low");
  assert.equal(functions.getRecordedStatinIntensity("simvastatin", "10 mg"), "low");
  assert.equal(functions.getRecordedStatinIntensity("pravastatin", "10 mg"), "low");
  assert.equal(functions.getRecordedStatinIntensity("pravastatin", "20 mg"), "low");
  assert.equal(functions.getRecordedStatinIntensity("lovastatin", "20 mg"), "low");

  assert.equal(functions.getRecordedStatinIntensity("atorvastatin", "5 mg"), "none");
  assert.equal(functions.getRecordedStatinIntensity("pravastatin", "5 mg"), "none");
  assert.equal(functions.getRecordedStatinIntensity("lovastatin", "10 mg"), "none");

  assert.deepEqual(
    functions.filterStatinSwitchOptions("simvastatin", "10 mg", "lovastatin", ["10 mg", "20 mg", "40 mg"]),
    ["20 mg", "40 mg"],
    "a switch from a low-intensity regimen must not offer an unclassified lower-intensity dose"
  );
  assert.match(statinIntensityModule, /const TIER_RANK = Object\.freeze\(\{ none: 0, low: 1, moderate: 2, high: 3 \}\)/);
  assert.match(statinIntensityModule, /if \(highIntensityNotTolerated && pathwayIntensity === "high"\) return "moderate"/);
  assert.match(statinIntensityModule, /if \(recordedIntensity === "high"\) return "high"/);
});

test("moderate-intensity ACE pathways do not automatically escalate atorvastatin or rosuvastatin to high intensity", () => {
  function run(statin, dose, pathway, treatmentPill) {
    const elements = {
      currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true },
      ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
      treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
      currentStatin: { value: statin }, currentStatinDose: { value: dose },
      currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
      currentTherapyPrompt: { textContent: "" }
    };
    const { functions } = loadFunctions(["updateLdlTreatmentDecision"], {
      ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate",
      state: { crclBand: "ge60" }, document: { getElementById: id => elements[id] }
    });
    functions.updateLdlTreatmentDecision(3.0, 2.6, pathway, false, treatmentPill);
    return elements.treatmentStrategyOutput.innerHTML;
  }
  const atorvastatin = run("atorvastatin", "20 mg", "CKD", "Moderate intensity");
  assert.match(atorvastatin, /adding ezetimibe 10 mg once daily/i);
  assert.match(atorvastatin, /perform liver-function testing/i);
  assert.match(atorvastatin, /Child-Pugh B\/C/i);
  assert.doesNotMatch(atorvastatin, /increase atorvastatin from 20 mg to 40 mg/i);
  const rosuvastatin = run("rosuvastatin", "10 mg", "DM", "At least moderate");
  assert.match(rosuvastatin, /adding ezetimibe 10 mg once daily/i);
  assert.doesNotMatch(rosuvastatin, /increase rosuvastatin from 10 mg to 20 mg/i);
});

test("dynamic clinical messages are rendered as text, not reparsed as HTML", () => {
  const target = { textContent: "", style: {} };
  const { functions } = loadFunctions(["renderClinicalMessageAsText"]);
  functions.renderClinicalMessageAsText(target, "<strong>FH:</strong><br><img src=x onerror=alert(1)> &lt;script&gt;alert(1)&lt;/script&gt;");
  assert.equal(target.textContent, "FH:\n<img src=x onerror=alert(1)> <script>alert(1)</script>");
  assert.equal(target.style.whiteSpace, "pre-line");
  assert.match(inlineScript, /renderClinicalMessageAsText\(renalBox, renalHtml\)/);
  assert.match(inlineScript, /target\.textContent = ClinicalMessageText\.toPlainText\(markup\)/);
  assert.match(inlineScript, /renderClinicalMessageAsText\(result,/);
  assert.match(inlineScript, /renderClinicalMessageAsText\(box, "Recommended medication plan/);
  assert.doesNotMatch(inlineScript, /renalBox\.innerHTML = renalHtml/);
  assert.doesNotMatch(inlineScript, /box\.innerHTML = '<span class="action-eyebrow">Recommended medication plan/);
  assert.doesNotMatch(inlineScript, /result\.innerHTML = `<strong>\$\{categoryLabel\}/);
});

test("key medication action is promoted into the prominent recommendation card, including hidden PCSK9 escalation details", () => {
  const elements = {
    rxActionHighlight: { hidden: true, innerHTML: "", textContent: "", dataset: {} },
    ldlDecisionCard: { hidden: false },
    treatmentOptionsCard: { hidden: true },
    ldlDecisionOutput: { innerHTML: "<strong>LDL-C remains above target.</strong>" },
    treatmentStrategyOutput: { innerHTML: "<strong>Specialist escalation:</strong> Consider PCSK9 monoclonal antibody or inclisiran." }
  };
  const { functions } = loadFunctions(["updatePrimaryMedicationActionHighlight"], {
    ldlTreatmentStatus: "treated",
    document: { getElementById: id => elements[id] }
  });
  functions.updatePrimaryMedicationActionHighlight("Possible / suspected FH");
  assert.equal(elements.rxActionHighlight.hidden, false);
  assert.match(elements.rxActionHighlight.textContent, /Recommended medication plan/);
  assert.match(elements.rxActionHighlight.textContent, /PCSK9 monoclonal antibody or inclisiran/);
});

test("final FH medication summary gives an actionable untreated option and follows a selected regimen", () => {
  const elements = {
    rxActionHighlight: { hidden: true, innerHTML: "", textContent: "", dataset: {} },
    ldlDecisionCard: { hidden: false },
    ldlDecisionOutput: { innerHTML: "<strong>LDL-C is above target.</strong>" },
    treatmentStrategyOutput: { innerHTML: "<strong>Suggested next step:</strong> Offer or initiate the statin intensity specified by the Step 2 pathway, after reviewing secondary causes, contraindications, interactions and patient preferences. For ASCVD or FH, use a high-intensity or maximally tolerated statin; add ezetimibe when indicated and needed to achieve the agreed goal." },
    treatmentMedication: { value: "" }, treatmentDose: { value: "" }
  };
  const { functions } = loadFunctions(["updatePrimaryMedicationActionHighlight"], {
    ldlTreatmentStatus: "untreated",
    document: { getElementById: id => elements[id] }
  });
  functions.updatePrimaryMedicationActionHighlight("Possible / suspected FH");
  assert.match(elements.rxActionHighlight.textContent, /atorvastatin 40 mg once daily/i);
  assert.match(elements.rxActionHighlight.textContent, /ezetimibe 10 mg once daily/i);
  elements.treatmentMedication.value = "rosuvastatin";
  functions.updatePrimaryMedicationActionHighlight("Possible / suspected FH");
  assert.match(elements.rxActionHighlight.textContent, /selected rosuvastatin/i);
  assert.doesNotMatch(elements.rxActionHighlight.textContent, /atorvastatin 40 mg once daily/i);
});

test("recommended medication plan is promoted above treatment options and clinical guidance", () => {
  const finalSummary = html.indexOf('id="rxActionHighlight"');
  const decisionCard = html.indexOf('id="ldlDecisionCard"');
  const optionsCard = html.indexOf('id="treatmentOptionsCard"');
  const safetyCard = html.indexOf('id="medicationSafetyCard"');
  const clinicalGuidance = html.indexOf('id="clinicalRecommendationBottom"');
  assert.ok(decisionCard < optionsCard && optionsCard < safetyCard && safetyCard < finalSummary && finalSummary < clinicalGuidance,
    "medication plan follows treatment and safety review and precedes clinical guidance");
  assert.match(html, /class="next-action-highlight"[^>]*id="rxActionHighlight"/);
});


test("recommended medication plan sits immediately above clinical guidance after treatment and safety options", () => {
  const optionsCard = html.indexOf('id="treatmentOptionsCard"');
  const safetyCard = html.indexOf('id="medicationSafetyCard"');
  const finalSummary = html.indexOf('id="rxActionHighlight"');
  const clinicalGuidance = html.indexOf('id="clinicalRecommendationBottom"');
  assert.ok(optionsCard < safetyCard && safetyCard < finalSummary && finalSummary < clinicalGuidance,
    "medication plan must follow treatment / interaction review and sit directly before clinical guidance and safety notes");
  assert.match(html, /class="next-action-highlight"[^>]*id="rxActionHighlight"/);
});

test("renal-sensitive current or proposed statin reveals the shared CrCl card without auto-expanding it; dialysis suppresses non-dialysis prompts", () => {
  function run({ current = "", proposed = "", dialysis = false } = {}) {
    const panelState = { open: false };
    const card = { hidden: true, dataset: {}, parentElement: null, contains: () => false };
    const makeHost = () => ({ appendChild(node) { node.parentElement = this; } });
    const statinHost = makeHost();
    const tgHost = makeHost();
    const panel = { classList: {
      toggle(name, value) { if (name === "open") panelState.open = value; },
      remove(name) { if (name === "open") panelState.open = false; },
      contains(name) { return name === "open" && panelState.open; }
    }};
    const elements = {
      crclCard: card, tgInput: { value: "" }, tgStartFibrate: { checked: false },
      tgSecondaryReviewed: { checked: false }, treatmentMedication: { value: proposed }, treatmentDose: { value: proposed ? "20 mg" : "" },
      currentStatin: { value: current }, currentStatinDose: { value: current ? "20 mg" : "" }, ckdDialysis: { checked: dialysis },
      crclHostStatin: statinHost, crclHostProposedStatin: statinHost, crclHostTg: tgHost, crclPanel: panel,
      toggleCrclCalcBtn: { textContent: "", setAttribute() {} }
    };
    const document = { activeElement: null, getElementById(id) { return elements[id] || null; } };
    const { functions } = loadFunctions(["updateCrclContext"], { state: { crcl: null, crclBand: null }, document });
    functions.updateCrclContext();
    return { card, panelState, statinHost };
  }
  for (const statin of ["rosuvastatin", "pitavastatin", "pravastatin", "lovastatin"]) {
    const current = run({ current: statin });
    assert.equal(current.card.hidden, false, statin + " current regimen must reveal CrCl");
    assert.equal(current.card.parentElement, current.statinHost);
    assert.equal(current.panelState.open, false, statin + " CrCl card is visible without auto-opening the calculator panel");
    const proposed = run({ proposed: statin });
    assert.equal(proposed.card.hidden, false, statin + " proposed alternative must reveal CrCl");
    assert.equal(proposed.card.parentElement, proposed.statinHost);
    assert.equal(proposed.panelState.open, false, "proposed statin CrCl remains collapsed until the clinician expands it");
  }
  const dialysis = run({ current: "rosuvastatin", proposed: "pitavastatin", dialysis: true });
  assert.equal(dialysis.card.hidden, true, "dialysis must suppress non-dialysis CrCl prompting");
  assert.equal(dialysis.panelState.open, false);
});

test("high-intensity intolerance guidance recommends a tolerated moderate-intensity regimen", () => {
  const intoleranceBranch = uiTreatmentPanelModule.indexOf(
    "if (highIntensityNotTolerated && highIntensityRequiredByPathway && currentHighIntensity)"
  );
  const usualCeilingBranch = uiTreatmentPanelModule.indexOf(
    "The recorded statin is already at the app's usual dose ceiling"
  );
  assert.ok(intoleranceBranch >= 0, "documented intolerance must have a dedicated treatment-guidance branch");
  assert.ok(usualCeilingBranch > intoleranceBranch,
    "intolerance guidance must run before the ordinary dose-ceiling message");
  assert.match(uiTreatmentPanelModule, /Select a tolerated moderate-intensity dose or alternative statin/);
  assert.match(uiTreatmentPanelModule, /Step down to a tolerated moderate-intensity statin/);
  assert.match(uiTreatmentPanelModule, /consider adding ezetimibe 10 mg once daily/i);
  assert.match(uiTreatmentPanelModule, /continue ezetimibe if appropriate/);
});

test("treated-patient escalation keeps dose optimisation primary while allowing same-intensity alternatives", () => {
  assert.match(html, /Dose optimisation of the current statin remains the primary suggested step/);
  assert.match(html, /same-intensity alternative statin is also a valid option/);
  assert.match(html, /Equivalent-intensity alternative \(or higher if pathway requires\)/);
  assert.match(inlineScript, /const allowed = currentStatinIntensity === "high"/);
});

test("moderate-intensity switches preserve intensity across all listed statins", () => {
  const { functions } = loadFunctions(["getRecordedStatinIntensity", "filterStatinSwitchOptions"], {});
  const cases = [
    ["atorvastatin", "20 mg", "rosuvastatin", ["5 mg", "10 mg"], ["5 mg", "10 mg"]],
    ["rosuvastatin", "10 mg", "atorvastatin", ["10 mg", "20 mg"], ["10 mg", "20 mg"]],
    ["pitavastatin", "2 mg", "simvastatin", ["10 mg", "20 mg", "40 mg"], ["20 mg", "40 mg"]],
    ["pravastatin", "40 mg", "lovastatin", ["20 mg", "40 mg", "80 mg"], ["40 mg", "80 mg"]],
    ["simvastatin", "40 mg", "pitavastatin", ["1 mg", "2 mg", "4 mg"], ["1 mg", "2 mg", "4 mg"]],
    ["lovastatin", "80 mg", "pravastatin", ["10 mg", "40 mg"], ["40 mg"]]
  ];
  for (const [current, currentDose, proposed, options, expected] of cases) {
    assert.deepEqual(functions.filterStatinSwitchOptions(current, currentDose, proposed, options), expected,
      current + " " + currentDose + " → " + proposed + " must not downgrade intensity");
  }
});

test("cross-statin alternatives preserve at least the recorded intensity tier for every statin", () => {
  assert.match(statinIntensityModule, /const TIER_RANK = Object.freeze\(\{ none: 0, low: 1, moderate: 2, high: 3 \}\)/);
  assert.match(statinIntensityModule, /TIER_RANK\[getRecordedStatinIntensity\(proposedStatin, dose\)\] >= TIER_RANK\[currentTier\]/);
  assert.match(proposedStatinDoseOptionsModule, /equipotent high-intensity/);
  assert.match(inlineScript, /highIntensityNotTolerated,\s*interactionRule/);
  assert.match(proposedStatinDoseOptionsModule, /const equivalentDose = currentRegimenStatin === "atorvastatin"/);
  assert.match(inlineScript, /adding ezetimibe 10 mg once daily as the preferred next oral step/i);
  for (const statin of ["pitavastatin", "pravastatin", "simvastatin", "lovastatin"]) {
    assert.match(inlineScript, new RegExp(statin + ":\\["));
  }
});

test("v1.9.4 feature preview is isolated, noindex and contains the current treatment and CrCl fixes", () => {
  assert.match(preview194Html, /const APP_VERSION = "v1\.9\.4 PREVIEW"/);
  assert.match(preview194Html, /<meta name="robots" content="noindex, nofollow"/);
  assert.match(preview194Html, /v1\.9\.4 PREVIEW · TEST ONLY/);
  const previewSafety = preview194Html.indexOf('id="medicationSafetyCard"');
  const previewPlan = preview194Html.indexOf('id="rxActionHighlight"');
  const previewGuidance = preview194Html.indexOf('id="clinicalRecommendationBottom"');
  assert.ok(previewSafety < previewPlan && previewPlan < previewGuidance);
  assert.match(preview194Html, /same-intensity alternative statin is also a valid option/);
  assert.match(preview194Html, /equivalent-intensity alternative.*rosuvastatin for a patient taking high-intensity atorvastatin.*remains selectable/);
  assert.match(preview194Html, /renalRelevantStatins\.has\(drug\) \|\| renalRelevantStatins\.has\(current\)/);
  assert.match(preview194Sw, /sg-frs-preview-v1\.9\.4-3/);
  assert.equal(preview194Manifest.scope, "./");
  assert.match(preview194Html, /href="\.\/manifest\.json"/);
  assert.doesNotMatch(preview194Html, /manifest\.json\?v=/);
  assert.match(preview194Sw, /"\.\/manifest\.json"/);
  for (const iconPath of ["../../favicon.svg", "../../icon.svg", "../../icon-maskable.svg", "./icon-192.png"]) {
    assert.ok(preview194Sw.includes(iconPath), "preview offline shell should cache " + iconPath);
  }
  assert.ok(preview194Manifest.icons.some(icon => icon.src === "../../icon-maskable.svg"));
  assert.ok(preview194Manifest.icons.some(icon => icon.src === "./icon-192.png"));
  assert.ok(existsSync(path.join(root, "preview/v1.9.4/icon-192.png")), "preview install icon must exist in the raw preview branch");
  assert.match(preview194Manifest.description, /Development preview only/);
});

test("current FH pathway separates suspected-FH referral from established-FH PCSK9 thresholds", () => {
  const { functions } = loadFunctions(["getFhEscalationGuidance"]);
  const suspected = functions.getFhEscalationGuidance(true);
  assert.match(suspected, /possible \/ probable FH/i);
  assert.match(suspected, /LDL-C remaining above target despite maximally tolerated statin plus ezetimibe/i);
  assert.match(suspected, /consider specialist referral for reassessment of FH/i);
  assert.match(suspected, /PCSK9 inhibitors or inclisiran where appropriate/i);
  assert.doesNotMatch(suspected, /≥2\.6 mmol\/L/,
    "suspected FH should not be presented with the established-FH escalation threshold");

  const established = functions.getFhEscalationGuidance(false);
  assert.match(established, /established FH without ASCVD/i);
  assert.match(established, /LDL-C remains ≥2\.6 mmol\/L/i);
  assert.match(established, /maximally tolerated statin plus ezetimibe/i);
  assert.doesNotMatch(established, /possible \/ probable FH/i);
});

test("v1.9 treatment workflow suggests statin optimisation and reserves PCSK9 review for ACE ASCVD/FH thresholds", () => {
  const elements = {
    currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true }, ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
    treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
    treatmentMedicationWrap: { hidden: false },
    currentStatin: { value: "atorvastatin" }, currentStatinDose: { value: "40 mg" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false }, currentTherapyPrompt: { textContent: "" }
  };
  const globals = {
    ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate",
    document: { getElementById: (id) => elements[id] }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], globals);
  functions.updateLdlTreatmentDecision(2.1, 1.8, "ASCVD", false, "Maximally tolerated");
  assert.equal(elements.treatmentOptionsCard.hidden, false);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /atorvastatin from 40 mg to 80 mg/i);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /same-intensity alternative statin is also a valid option/i);
  assert.match(html, /Equivalent-intensity alternative \(or higher if pathway requires\)/);

  elements.currentStatinDose.value = "80 mg";
  functions.updateLdlTreatmentDecision(2.1, 1.8, "ASCVD", false, "Maximally tolerated");
  assert.match(elements.treatmentStrategyOutput.innerHTML, /adding ezetimibe 10 mg once daily as the preferred next oral step/i);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /perform liver-function testing/i);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /Child-Pugh B\/C/i);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /equivalent-intensity alternative.*remains selectable/i);
  assert.equal(elements.treatmentMedicationWrap.hidden, false, "at maximum statin dose, retain the equivalent-intensity alternative selector while prioritising ezetimibe");
  assert.match(inlineScript, /const allowed = currentStatinIntensity === "high"/);
  // A pending possible/suspected FH assessment supports FH-oriented statin treatment,
  // but ACE's PCSK9/inclisiran threshold is specified for FH, not unconfirmed suspicion.
  elements.currentStatinDose.value = "80 mg";
  elements.currentEzetimibe.checked = true;
  functions.updateLdlTreatmentDecision(2.7, 2.6, "Possible / suspected FH", false, "Maximally tolerated");
  assert.match(elements.treatmentStrategyOutput.innerHTML, /ACE's specific PCSK9 \/ inclisiran thresholds are defined for ASCVD and FH/i);
  assert.doesNotMatch(elements.treatmentStrategyOutput.innerHTML, /Consider shared-care \/ lipid specialist review for suitability of a PCSK9/i);

  elements.currentEzetimibe.checked = true;
  functions.updateLdlTreatmentDecision(1.9, 1.4, "ASCVD", false, "Maximally tolerated");
  assert.equal(elements.treatmentOptionsCard.hidden, true);
  assert.equal(elements.treatmentMedicationWrap.hidden, true);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /PCSK9 monoclonal antibody or inclisiran/i);
  assert.doesNotMatch(elements.treatmentStrategyOutput.innerHTML, /atorvastatin 40 mg/i);
  const highlight = { hidden: true, innerHTML: "", textContent: "", dataset: {} };
  const { functions: summaryFunctions } = loadFunctions(["updatePrimaryMedicationActionHighlight"], {
    ldlTreatmentStatus: "treated",
    document: { getElementById: id => ({
      rxActionHighlight: highlight,
      ldlDecisionCard: elements.ldlDecisionCard,
      ldlDecisionOutput: elements.ldlDecisionOutput,
      treatmentStrategyOutput: elements.treatmentStrategyOutput
    })[id] }
  });
  summaryFunctions.updatePrimaryMedicationActionHighlight("ASCVD");
  assert.match(highlight.textContent, /PCSK9 monoclonal antibody or inclisiran/i);
  assert.doesNotMatch(highlight.textContent, /atorvastatin 40 mg/i);
});

test("PCSK9 / inclisiran consideration uses inclusive ACE thresholds independently of LDL-C treatment targets", () => {
  const elements = {
    currentTherapyCard: { hidden: true },
    ldlDecisionCard: { hidden: true },
    ldlDecisionOutput: { innerHTML: "" },
    ldlDecisionPill: { textContent: "" },
    treatmentOptionsCard: { hidden: true },
    treatmentStrategyOutput: { innerHTML: "" },
    treatmentMedicationWrap: { hidden: false },
    currentStatin: { value: "atorvastatin" },
    currentStatinDose: { value: "80 mg" },
    currentEzetimibe: { checked: true },
    currentHighIntensityNotTolerated: { checked: false },
    currentTherapyPrompt: { textContent: "" },
    tgStartFibrate: { checked: false }
  };
  const globals = {
    ldlTreatmentStatus: "treated",
    currentTherapyDuration: "adequate",
    state: { crclBand: "ge60", crcl: null, crclExact: null },
    document: { getElementById: id => elements[id] }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], globals);
  const run = (ldl, target, pathway) => {
    elements.ldlDecisionOutput.innerHTML = "";
    elements.treatmentStrategyOutput.innerHTML = "";
    elements.treatmentOptionsCard.hidden = true;
    functions.updateLdlTreatmentDecision(ldl, target, pathway, false, "Maximally tolerated");
    return elements.ldlDecisionOutput.innerHTML + " " + elements.treatmentStrategyOutput.innerHTML;
  };

  const ascEqual = run(1.8, 1.4, "ASCVD");
  assert.match(ascEqual, /PCSK9 monoclonal antibody or inclisiran/i,
    "ASCVD at exactly 1.8 mmol/L meets the ACE consideration threshold, even when the ACS target is <1.4");
  const ascBelow = run(1.79, 1.4, "ASCVD");
  assert.doesNotMatch(ascBelow, /PCSK9 monoclonal antibody or inclisiran/i,
    "ASCVD below 1.8 mmol/L does not meet the PCSK9 / inclisiran consideration threshold");
  assert.match(ascBelow, /individualised specialist \/ shared-care lipid clinic advice/i,
    "above-target ACS LDL-C below 1.8 still permits individualised specialist advice");

  const fhEqual = run(2.6, 1.8, "FH");
  assert.match(fhEqual, /PCSK9 monoclonal antibody or inclisiran/i,
    "established FH without ASCVD at exactly 2.6 mmol/L meets the inclusive threshold");
  const fhBelow = run(2.59, 1.8, "FH");
  assert.doesNotMatch(fhBelow, /PCSK9 monoclonal antibody or inclisiran/i,
    "established FH below 2.6 mmol/L does not meet the PCSK9 / inclisiran consideration threshold");
  assert.match(fhBelow, /individualised specialist \/ shared-care lipid clinic advice/i,
    "FH LDL-C can remain above its treatment target without meeting the separate PCSK9 threshold");

});

test("v1.9 requires high-intensity statin optimisation before PCSK9 escalation in ASCVD", () => {
  const elements = {
    currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true }, ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
    treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
    currentStatin: { value: "simvastatin" }, currentStatinDose: { value: "40 mg" },
    currentEzetimibe: { checked: true }, currentHighIntensityNotTolerated: { checked: false }, currentTherapyPrompt: { textContent: "" }
  };
  const globals = {
    ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate", state: { crclBand: "ge60" },
    document: { getElementById: (id) => elements[id] }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], globals);
  functions.updateLdlTreatmentDecision(2.0, 1.8, "ASCVD", false, "Maximally tolerated");
  assert.match(elements.treatmentStrategyOutput.innerHTML, /alternative high-intensity statin with a suitable interaction profile/i);
  assert.equal(elements.treatmentOptionsCard.hidden, false);
  assert.doesNotMatch(elements.treatmentStrategyOutput.innerHTML, /PCSK9 monoclonal antibody or inclisiran/i);
});

test("rosuvastatin 40 mg is ACE-listed; renal cautions do not hide dose options", () => {
  const elements = {
    currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true }, ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
    treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
    currentStatin: { value: "rosuvastatin" }, currentStatinDose: { value: "40 mg" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false }, currentTherapyPrompt: { textContent: "" }
  };
  const globals = {
    ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate", state: { crcl: 60, crclBand: "ge60" },
    document: { getElementById: (id) => elements[id] }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], globals);
  functions.updateLdlTreatmentDecision(2.1, 1.8, "ASCVD", false, "Maximally tolerated");
  assert.match(elements.treatmentStrategyOutput.innerHTML, /adding ezetimibe 10 mg once daily/i);
  assert.doesNotMatch(elements.treatmentStrategyOutput.innerHTML, /increase rosuvastatin to 40 mg/i);
  assert.ok(inlineScript.includes('rosuvastatin:["20 mg once daily","40 mg once daily (high-intensity)"]'));
  assert.ok(inlineScript.includes('CrCl 30–59 mL/min — ACE Supplement 1 advises not to use doses above 20 mg/day'));
  assert.ok(inlineScript.includes('No rosuvastatin dose options are offered'));
  assert.ok(inlineScript.includes('safetyCeiling = 40'));
  assert.ok(inlineScript.includes('safetyCeiling = 20'));

  globals.state.crclBand = "30to59";
  elements.ldlDecisionOutput.innerHTML = "";
  elements.treatmentStrategyOutput.innerHTML = "";
  functions.updateLdlTreatmentDecision(2.1, 1.8, "ASCVD", false, "Maximally tolerated");
  assert.match(elements.ldlDecisionOutput.innerHTML, /Rosuvastatin dose exceeds the ACE renal cap/);
  assert.match(elements.ldlDecisionOutput.innerHTML, /CrCl 30–59 mL\/min, do not use doses above 20 mg\/day/);
  globals.state.crclBand = "lt30";
  elements.ldlDecisionOutput.innerHTML = "";
  elements.treatmentStrategyOutput.innerHTML = "";
  functions.updateLdlTreatmentDecision(2.1, 1.8, "ASCVD", false, "Maximally tolerated");
  assert.match(elements.ldlDecisionOutput.innerHTML, /Rosuvastatin is contraindicated at CrCl &lt;30 mL\/min/);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /Do not increase rosuvastatin/);
});

test("CrCl remains available but does not auto-open for a current rosuvastatin regimen", () => {
  const card = { hidden: true, dataset: {}, parentElement: null, contains: () => false };
  const statinHost = { appendChild(node) { node.dataset.host = "statin"; node.parentElement = this; } };
  const tgHost = { appendChild(node) { node.dataset.host = "tg"; node.parentElement = this; } };
  let panelOpen = false;
  const panel = { classList: { toggle(_name, value) { panelOpen = value; }, remove() { panelOpen = false; }, contains(name) { return name === "open" && panelOpen; } } };
  const elements = {
    crclCard: card, crclHostStatin: statinHost, crclHostProposedStatin: statinHost, crclHostTg: tgHost,
    tgInput: { value: "" }, tgStartFibrate: { checked: false }, tgSecondaryReviewed: { checked: false },
    treatmentMedication: { value: "" }, treatmentDose: { value: "" }, currentStatin: { value: "rosuvastatin" }, currentStatinDose: { value: "20 mg" },
    ckdDialysis: { checked: false }, crclPanel: panel, toggleCrclCalcBtn: { textContent: "", setAttribute() {} }
  };
  const { functions } = loadFunctions(["updateCrclContext"], {
    state: { crcl: null, crclBand: null },
    document: { getElementById: id => elements[id], activeElement: null }
  });
  functions.updateCrclContext();
  assert.equal(card.hidden, false, "current rosuvastatin must reveal CrCl");
  assert.equal(card.dataset.host, "statin");
  assert.equal(panelOpen, false, "current rosuvastatin reveals CrCl without forcing the calculator open");
  elements.currentStatin.value = "atorvastatin";
  functions.updateCrclContext();
  assert.equal(card.hidden, true, "switching to a statin without a CrCl prompt hides the calculator when no other renal-sensitive statin is selected");
});
test("CrCl follows current statin dose, precedes proposed statin dose and falls back to TG fibrate", () => {
  function run({ current = "none", currentDose = "", proposed = "", proposedDose = "", tg = "", fibrate = false, reviewed = false, dialysis = false, crcl = null, crclBand = null } = {}) {
    const card = { hidden: true, dataset: {}, parentElement: null, contains: () => false };
    const makeHost = name => ({ name, appendChild(node) { node.parentElement = this; } });
    const currentHost = makeHost("current"), proposedHost = makeHost("proposed"), tgHost = makeHost("tg");
    const currentCrclSummary = { hidden: true, textContent: "" };
    let panelOpen = false;
    const panel = { classList: { toggle(_name, value) { panelOpen = value; }, remove() { panelOpen = false; }, contains(name) { return name === "open" && panelOpen; } } };
    const elements = {
      crclCard: card, crclHostStatin: currentHost, crclHostProposedStatin: proposedHost, crclHostTg: tgHost,
      currentCrclSummary,
      tgInput: { value: tg }, tgStartFibrate: { checked: fibrate }, tgSecondaryReviewed: { checked: reviewed },
      treatmentMedication: { value: proposed }, treatmentDose: { value: proposedDose },
      currentStatin: { value: current }, currentStatinDose: { value: currentDose },
      ckdDialysis: { checked: dialysis }, crclPanel: panel, toggleCrclCalcBtn: { textContent: "", setAttribute() {} }
    };
    const { functions } = loadFunctions(["updateCrclContext"], {
      state: { crcl, crclBand },
      document: { activeElement: null, getElementById: id => elements[id] || null }
    });
    functions.updateCrclContext();
    return { card, currentHost, proposedHost, tgHost, panelOpen, currentCrclSummary };
  }
  for (const statin of ["rosuvastatin", "pitavastatin", "pravastatin", "lovastatin"]) {
    const current = run({ current: statin, currentDose: "20 mg" });
    assert.equal(current.card.hidden, false, statin + " current dose must reveal CrCl");
    assert.equal(current.card.parentElement, current.currentHost, statin + " CrCl belongs immediately after current dose");
    const proposed = run({ current: "simvastatin", currentDose: "40 mg", proposed: statin, proposedDose: "20 mg" });
    assert.equal(proposed.card.hidden, false, statin + " proposed dose must reveal CrCl");
    assert.equal(proposed.card.parentElement, proposed.proposedHost, statin + " CrCl belongs before proposed dose selection");
    assert.equal(proposed.panelOpen, false, statin + " proposed CrCl calculator remains collapsed by default");
  }
  assert.equal(run({ current: "rosuvastatin" }).card.hidden, true, "wait until current dose is selected");
  assert.equal(run({ proposed: "rosuvastatin" }).card.hidden, false, "show CrCl immediately after proposed statin selection, before dose selection");
  const tg = run({ tg: "5.2", fibrate: true, reviewed: true });
  assert.equal(tg.card.hidden, false, "fibrate pathway reveals CrCl when no statin prompt is active");
  assert.equal(tg.card.parentElement, tg.tgHost, "TG CrCl belongs in the triglyceride section");
  assert.equal(tg.panelOpen, false, "TG/fibrate CrCl calculator remains collapsed until the clinician expands it");
  assert.equal(run({ current: "rosuvastatin", currentDose: "20 mg", dialysis: true }).card.hidden, true,
    "dialysis suppresses non-dialysis CrCl prompts");
  const both = run({ current: "rosuvastatin", currentDose: "20 mg", proposed: "rosuvastatin", proposedDose: "40 mg", crcl: 45.5, crclBand: "30to59" });
  assert.equal(both.card.parentElement, both.proposedHost, "the shared calculator appears before the proposed dose selector");
  assert.equal(both.currentCrclSummary.hidden, false, "the current regimen retains a CrCl context below its existing dose");
  assert.match(both.currentCrclSummary.textContent, /45\.5 mL\/min/);
  assert.match(both.currentCrclSummary.textContent, /same patient value is used for the proposed statin/);
  const bothUnassessed = run({ current: "rosuvastatin", currentDose: "20 mg", proposed: "rosuvastatin", proposedDose: "40 mg" });
  assert.equal(bothUnassessed.currentCrclSummary.hidden, false);
  assert.match(bothUnassessed.currentCrclSummary.textContent, /not confirmed/);
  assert.match(bothUnassessed.currentCrclSummary.textContent, /dose options remain available at clinician discretion/);
  const bothDialysis = run({ current: "rosuvastatin", currentDose: "20 mg", proposed: "rosuvastatin", proposedDose: "40 mg", dialysis: true });
  assert.equal(bothDialysis.currentCrclSummary.hidden, true, "dialysis suppresses the non-dialysis current-regimen CrCl summary");
});

test("treated high-intensity statin choices cannot reduce dose and preserve atorvastatin / rosuvastatin dose equivalence", () => {
  function run(currentDose, selectedDrug, selectedDose = "") {
    let doseValue = selectedDose;
    let doseOptions = ["", ...(selectedDrug === "atorvastatin" ? ["40 mg once daily", "80 mg once daily"] : ["20 mg once daily", "40 mg once daily"])].map(value => ({ value }));
    const doseSelect = {
      get value() { return doseValue; },
      set value(value) { doseValue = value; },
      get options() { return doseOptions; },
      set innerHTML(markup) {
        doseOptions = [...markup.matchAll(/<option value="([^"]*)"/g)].map(match => ({ value: match[1] }));
      }
    };
    const elements = {
      treatmentMedication: { value: selectedDrug, options: [{ value: "" }, { value: selectedDrug }] },
      treatmentDose: doseSelect,
      treatmentMedicationWrap: { hidden: false }, crclCard: { hidden: false },
      treatmentDoseCard: { hidden: false }, medicationSafetyCard: { hidden: false },
      treatmentChoiceNote: { textContent: "" }, treatmentIntensityPill: { textContent: "" },
      rosuRenalBox: { className: "", innerHTML: "", hidden: false },
      rosuAsianCaution: { innerHTML: "", hidden: true },
      currentStatin: { value: "atorvastatin" }, currentStatinDose: { value: currentDose + " mg" },
      currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
      treatmentDoseStatus: { textContent: "" }, treatmentDosePill: { textContent: "" },
      interactionStatin: { value: "" }, interactionResults: { textContent: "" }
    };
    const globals = {
      state: { crcl: 60, crclBand: "ge60", ethnicity: "Chinese" },
      ldlTreatmentStatus: "treated",
      currentStatinIntensity: "high",
      STATIN_DOSE_OPTIONS: { high: {
        atorvastatin: ["40 mg once daily", "80 mg once daily"],
        rosuvastatin: ["20 mg once daily", "40 mg once daily"]
      } },
      STATIN_LABELS: { atorvastatin: "Atorvastatin", rosuvastatin: "Rosuvastatin" },
      document: { getElementById: id => elements[id], querySelectorAll: () => [] },
      getStatinInteractionDoseRule: () => ({ blocked: false, maxDoseMg: null, notes: [] }),
      renderStatinInteractionCheck: () => {},
      updateSelectedTreatmentSummary: () => {},
      updateCrclContext: () => {},
      pitavastatinDoseOptionsForCrCl: () => []
    };
    const { functions } = loadFunctions(["decimalToFraction", "compareFractionToInteger", "getRecordedStatinIntensity", "filterStatinSwitchOptions", "updateTreatmentControls"], globals);
    functions.updateTreatmentControls();
    return { options: doseOptions.map(option => option.value), asianCaution: elements.rosuAsianCaution };
  }
  assert.deepEqual(run(80, "atorvastatin").options, [""],
    "atorvastatin 80 mg must not offer a reduction to 40 mg");
  assert.deepEqual(run(80, "rosuvastatin").options, ["", "40 mg once daily"],
    "atorvastatin 80 mg maps to rosuvastatin 40 mg, not 20 mg");
  assert.deepEqual(run(40, "atorvastatin").options, ["", "80 mg once daily"],
    "atorvastatin 40 mg may be maintained or increased, never reduced");
  const switchedToRosu40 = run(40, "rosuvastatin", "40 mg once daily");
  assert.deepEqual(switchedToRosu40.options, ["", "20 mg once daily", "40 mg once daily"],
    "atorvastatin 40 mg maps to equivalent rosuvastatin 20 mg and permits 40 mg");
  assert.equal(switchedToRosu40.asianCaution.hidden, false,
    "switching from atorvastatin 40 mg to rosuvastatin 40 mg in an Asian patient must display the caution");
  assert.match(switchedToRosu40.asianCaution.innerHTML, /Asian-patient high-dose caution/);
});
test("rosuvastatin 40 mg always shows ACE specialist / renal monitoring, with an additional Asian caution", () => {
  function run(crcl, band, selectedDose = "", ethnicity = "Chinese", currentStatin = "none", currentDose = "", dialysisDependent = false) {
    let doseValue = selectedDose;
    let doseOptions = ["", "20 mg once daily", "40 mg once daily"].map(value => ({ value }));
    const doseSelect = {
      get value() { return doseValue; },
      set value(value) { doseValue = value; },
      get options() { return doseOptions; },
      set innerHTML(markup) {
        doseOptions = [...markup.matchAll(/<option value="([^"]*)"/g)].map(match => ({ value: match[1] }));
      }
    };
    const medSelect = { value: "rosuvastatin", options: [{ value: "" }, { value: "rosuvastatin" }] };
    const elements = {
      treatmentMedication: medSelect, treatmentDose: doseSelect,
      treatmentMedicationWrap: { hidden: false }, crclCard: { hidden: false },
      treatmentDoseCard: { hidden: false }, medicationSafetyCard: { hidden: false },
      treatmentChoiceNote: { textContent: "" }, treatmentIntensityPill: { textContent: "" },
      rosuRenalBox: { className: "", innerHTML: "", hidden: false },
      rosuAsianCaution: { innerHTML: "", hidden: true },
      currentStatin: { value: currentStatin }, currentStatinDose: { value: currentDose },
      currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
      ckdDialysis: { checked: dialysisDependent },
      treatmentDoseStatus: { textContent: "" }, treatmentDosePill: { textContent: "" },
      interactionStatin: { value: "" }, interactionResults: { textContent: "" }
    };
    const globals = {
      state: { crcl, crclBand: band, ethnicity },
      currentStatinIntensity: "high",
      STATIN_DOSE_OPTIONS: { high: { rosuvastatin: ["20 mg once daily", "40 mg once daily"] } },
      STATIN_LABELS: { rosuvastatin: "Rosuvastatin" },
      document: {
        getElementById: id => elements[id],
        querySelectorAll: () => []
      },
      getStatinInteractionDoseRule: () => ({ blocked: false, maxDoseMg: null, notes: [] }),
      renderStatinInteractionCheck: () => {},
      updateSelectedTreatmentSummary: () => {},
      updateCrclContext: () => {},
      pitavastatinDoseOptionsForCrCl: () => []
    };
    const { functions } = loadFunctions(["decimalToFraction", "compareFractionToInteger", "updateTreatmentControls"], globals);
    functions.updateTreatmentControls();
    return { elements, doseOptions: doseOptions.map(option => option.value), doseValue };
  }
  const noCrCl20 = run(null, null, "20 mg once daily");
  assert.deepEqual(noCrCl20.doseOptions, ["", "20 mg once daily", "40 mg once daily"], "unassessed CrCl must not gate dose choices");
  assert.equal(noCrCl20.elements.treatmentDose.disabled, false);
  const noCrCl40 = run(null, null, "40 mg once daily");
  assert.deepEqual(noCrCl40.doseOptions, ["", "20 mg once daily", "40 mg once daily"], "40 mg remains available with the renal caveat when CrCl is unassessed");
  assert.equal(noCrCl40.elements.treatmentDose.disabled, false);
  assert.match(noCrCl40.elements.treatmentDoseStatus.textContent, /specialist supervision and regular renal-function monitoring/i);
  const eligible20 = run(60, "ge60", "20 mg once daily");
  assert.equal(eligible20.elements.rosuAsianCaution.hidden, true);
  assert.match(eligible20.elements.treatmentDoseStatus.textContent, /selected rosuvastatin dose is 20 mg\/day or less/);
  const eligible40 = run(60, "ge60", "40 mg once daily");
  assert.equal(eligible40.elements.rosuAsianCaution.hidden, false);
  assert.match(eligible40.elements.rosuAsianCaution.innerHTML, /maintenance up to 20 mg once daily/);
  assert.match(eligible40.elements.rosuRenalBox.textContent, /specialist supervision and regular monitoring of renal function/i);
  assert.match(eligible40.elements.treatmentDoseStatus.textContent, /specialist supervision and regular renal-function monitoring/i);
  const nonAsian40 = run(60, "ge60", "40 mg once daily", "Other");
  assert.equal(nonAsian40.elements.rosuAsianCaution.hidden, true);
  assert.match(nonAsian40.elements.rosuRenalBox.textContent, /specialist supervision and regular monitoring of renal function/i);
  const currentNonAsian40 = run(60, "ge60", "", "Other", "rosuvastatin", "40 mg");
  assert.match(currentNonAsian40.elements.rosuRenalBox.textContent, /specialist supervision and regular monitoring of renal function/i);
  const dialysis40 = run(null, null, "40 mg once daily", "Other", "none", "", true);
  assert.match(dialysis40.elements.rosuRenalBox.textContent, /specialist supervision and regular renal-function monitoring/i);
  assert.match(dialysis40.elements.rosuRenalBox.textContent, /dialysis is excluded/i);
  const currentDialysis40 = run(null, null, "", "Other", "rosuvastatin", "40 mg", true);
  assert.match(currentDialysis40.elements.rosuRenalBox.textContent, /specialist supervision and regular renal-function monitoring/i);
  assert.match(currentDialysis40.elements.rosuRenalBox.textContent, /dialysis is excluded/i);

  const contraindicated = run(29.9, "lt30");
  assert.deepEqual(contraindicated.doseOptions, [""]);
  assert.match(contraindicated.elements.rosuRenalBox.textContent, /contraindicated/i);
  const capped = run(30, "30to59");
  assert.deepEqual(capped.doseOptions, ["", "20 mg once daily"]);
  assert.equal(capped.doseValue, "");
  assert.match(capped.elements.rosuRenalBox.textContent, /CrCl 30–59 mL\/min[\s\S]*maximum dose of 20 mg\/day/);
});

test("dialysis-dependent statin dose review does not apply non-dialysis CrCl bands", () => {
  let doseOptions = ["", "20 mg once daily", "40 mg once daily"].map(value => ({ value }));
  const doseSelect = {
    value: "40 mg once daily",
    get options() { return doseOptions; },
    set innerHTML(markup) {
      doseOptions = [...markup.matchAll(/<option value="([^"]*)"/g)].map(match => ({ value: match[1] }));
    }
  };
  const elements = {
    treatmentMedication: { value: "rosuvastatin", options: [{ value: "" }, { value: "rosuvastatin" }] },
    treatmentDose: doseSelect,
    treatmentMedicationWrap: { hidden: false }, crclCard: { hidden: false },
    treatmentDoseCard: { hidden: false }, medicationSafetyCard: { hidden: false },
    treatmentChoiceNote: { textContent: "" }, treatmentIntensityPill: { textContent: "" },
    rosuRenalBox: { className: "", innerHTML: "", hidden: false },
    rosuAsianCaution: { hidden: true, innerHTML: "" },
    currentStatin: { value: "none" }, currentStatinDose: { value: "" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
    treatmentDoseStatus: { textContent: "" }, treatmentDosePill: { textContent: "" },
    interactionStatin: { value: "" }, interactionResults: { textContent: "" },
    ckdDialysis: { checked: true }
  };
  const globals = {
    state: { crcl: 12, crclBand: "lt30", ethnicity: "Chinese", excl: { ckd: true } },
    currentStatinIntensity: "high",
    STATIN_DOSE_OPTIONS: { high: { rosuvastatin: ["20 mg once daily", "40 mg once daily"] } },
    STATIN_LABELS: { rosuvastatin: "Rosuvastatin" },
    document: { getElementById: id => elements[id], querySelectorAll: () => [] },
    getStatinInteractionDoseRule: () => ({ blocked: false, maxDoseMg: null, notes: [] }),
    renderStatinInteractionCheck: () => {},
    updateSelectedTreatmentSummary: () => {},
    updateCrclContext: () => {},
    pitavastatinDoseOptionsForCrCl: () => []
  };
  const { functions } = loadFunctions(["updateTreatmentControls"], globals);
  functions.updateTreatmentControls();
  assert.deepEqual(doseOptions.map(option => option.value), ["", "20 mg once daily", "40 mg once daily"]);
  assert.match(elements.rosuRenalBox.textContent, /Dialysis-dependent CKD/);
  assert.match(elements.rosuRenalBox.textContent, /Do not apply the non-dialysis Cockcroft–Gault CrCl dose bands/);
  assert.equal(elements.rosuAsianCaution.hidden, false);
  assert.match(elements.rosuAsianCaution.innerHTML, /routine maintenance up to 20 mg once daily/);
  assert.match(elements.rosuAsianCaution.innerHTML, /Dialysis is excluded from ACE's non-dialysis CrCl dose table/);
  assert.match(elements.treatmentDoseStatus.textContent, /Individualise statin choice and dose/);
  assert.equal(elements.treatmentDosePill.textContent, "Individualise (dialysis)");
});

test("pitavastatin guidance distinguishes ACE CrCl bands from Livalo GFR dosing", () => {
  assert.match(inlineScript, /ACE Supplement 1 specifies 1 mg once daily initially; maximum 2 mg once daily/);
  assert.match(inlineScript, /current Singapore Livalo product information separately uses GFR 30–59 and 15–29 mL\/min\/1\.73m²/);
  assert.match(inlineScript, /Do not infer eGFR from CrCl/);
  assert.match(inlineScript, /current Singapore Livalo product information specifies a 1 mg\/day starting dose and 2 mg\/day maximum in ESRD receiving haemodialysis/);
});

test("pitavastatin haemodialysis options follow the current Singapore Livalo product information", () => {
  let doseOptions = [];
  const doseSelect = {
    value: "4 mg once daily",
    get options() { return doseOptions; },
    set innerHTML(markup) {
      doseOptions = [...markup.matchAll(/<option value="([^"]*)"/g)].map(match => ({ value: match[1] }));
    }
  };
  const elements = {
    treatmentMedication: { value: "pitavastatin", options: [{ value: "" }, { value: "pitavastatin" }] },
    treatmentDose: doseSelect,
    treatmentMedicationWrap: { hidden: false }, crclCard: { hidden: false },
    treatmentDoseCard: { hidden: false }, medicationSafetyCard: { hidden: false },
    treatmentChoiceNote: { textContent: "" }, treatmentIntensityPill: { textContent: "" },
    rosuRenalBox: { className: "", innerHTML: "", hidden: false },
    currentStatin: { value: "pitavastatin" }, currentStatinDose: { value: "4 mg" },
    currentStatinDoseWrap: { hidden: false },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
    treatmentDoseStatus: { textContent: "" }, treatmentDosePill: { textContent: "" },
    interactionStatin: { value: "" }, interactionResults: { textContent: "" },
    ckdDialysis: { checked: true }
  };
  const globals = {
    state: { crcl: 12, crclBand: "lt30", crclExact: { numerator: 12n, denominator: 1n }, ethnicity: "Chinese", excl: { ckd: true } },
    currentStatinIntensity: "moderate",
    STATIN_DOSE_OPTIONS: { moderate: { pitavastatin: ["1 mg once daily", "2 mg once daily", "4 mg once daily"] } },
    STATIN_LABELS: { pitavastatin: "Pitavastatin" },
    document: { getElementById: id => elements[id], querySelectorAll: () => [] },
    getStatinInteractionDoseRule: () => ({ blocked: false, maxDoseMg: null, notes: [] }),
    renderStatinInteractionCheck: () => {},
    updateSelectedTreatmentSummary: () => {},
    updateCrclContext: () => {},
    pitavastatinDoseOptionsForCrCl: () => ["1 mg once daily (initial dose; Singapore product information for ESRD receiving haemodialysis)", "2 mg once daily (maximum dose; Singapore product information for ESRD receiving haemodialysis)"]
  };
  const { functions } = loadFunctions(["updateTreatmentControls"], globals);
  functions.updateTreatmentControls();
  assert.deepEqual(doseOptions.map(option => option.value), ["", "1 mg once daily (initial dose; Singapore product information for ESRD receiving haemodialysis)", "2 mg once daily (maximum dose; Singapore product information for ESRD receiving haemodialysis)"]);
  assert.match(elements.rosuRenalBox.textContent, /Livalo product information specifies a 1 mg\/day starting dose and 2 mg\/day maximum/);
  assert.match(elements.treatmentDoseStatus.textContent, /maximum of 2 mg\/day in haemodialysis/);
  assert.equal(elements.treatmentDosePill.textContent, "Product-specific renal limit");
  assert.match(elements.rosuRenalBox.textContent, /Current pitavastatin regimen \(4 mg\): review urgently/);
});

test("known CKD without valid CrCl keeps rosuvastatin options available with a caveat", () => {
  let doseOptions = [];
  const doseSelect = {
    value: "40 mg once daily",
    disabled: false,
    get options() { return doseOptions; },
    set innerHTML(markup) {
      doseOptions = [...markup.matchAll(/<option value="([^"]*)"/g)].map(match => ({ value: match[1] }));
    }
  };
  const elements = {
    treatmentMedication: { value: "rosuvastatin", options: [{ value: "" }, { value: "rosuvastatin" }] },
    treatmentDose: doseSelect,
    treatmentMedicationWrap: { hidden: false }, crclCard: { hidden: false },
    treatmentDoseCard: { hidden: false }, medicationSafetyCard: { hidden: false },
    treatmentChoiceNote: { textContent: "" }, treatmentIntensityPill: { textContent: "" },
    rosuRenalBox: { className: "", innerHTML: "", hidden: false },
    currentStatin: { value: "atorvastatin" }, currentStatinDose: { value: "20 mg" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
    treatmentDoseStatus: { textContent: "" }, treatmentDosePill: { textContent: "" },
    interactionStatin: { value: "" }, interactionResults: { textContent: "" },
    ckdDialysis: { checked: false }
  };
  const globals = {
    state: { crcl: null, crclBand: null, crclExact: null, excl: { ckd: true } },
    currentStatinIntensity: "high",
    STATIN_DOSE_OPTIONS: { high: { rosuvastatin: ["20 mg once daily", "40 mg once daily"] } },
    STATIN_LABELS: { rosuvastatin: "Rosuvastatin", atorvastatin: "Atorvastatin" },
    document: { getElementById: id => elements[id], querySelectorAll: () => [] },
    getStatinInteractionDoseRule: () => ({ blocked: false, maxDoseMg: null, notes: [] }),
    renderStatinInteractionCheck: () => {},
    updateSelectedTreatmentSummary: () => {},
    updateCrclContext: () => {},
    pitavastatinDoseOptionsForCrCl: () => []
  };
  const { functions } = loadFunctions(["updateTreatmentControls"], globals);
  functions.updateTreatmentControls();
  assert.equal(doseSelect.disabled, false);
  assert.match(elements.treatmentDoseStatus.textContent, /dose options remain available without applying renal restrictions/i);
  assert.equal(elements.treatmentDosePill.textContent, "Renal function not entered");
});

test("current pitavastatin regimen safety uses exact CrCl fractions at 60 mL/min", () => {
  function run(exactRaw) {
    const elements = {
      treatmentMedication: { value: "atorvastatin", options: [{ value: "" }, { value: "atorvastatin" }] },
      treatmentDose: { value: "", options: [], innerHTML: "" },
      treatmentMedicationWrap: { hidden: false }, crclCard: { hidden: false },
      treatmentDoseCard: { hidden: false }, medicationSafetyCard: { hidden: false },
      treatmentChoiceNote: { textContent: "" }, treatmentIntensityPill: { textContent: "" },
      rosuRenalBox: { className: "", innerHTML: "", hidden: false },
      currentStatin: { value: "pitavastatin" }, currentStatinDose: { value: "4 mg" },
      currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
      currentStatinDoseWrap: { hidden: false },
      treatmentDoseStatus: { textContent: "" }, treatmentDosePill: { textContent: "" },
      interactionStatin: { value: "" }, interactionResults: { textContent: "" },
      ckdDialysis: { checked: false }
    };
    const fraction = loadFunctions(["decimalToFraction"]).functions.decimalToFraction(exactRaw);
    const globals = {
      state: { crcl: 60, crclBand: "ge60", crclExact: fraction, ethnicity: "Chinese", excl: { ckd: false } },
      currentStatinIntensity: "moderate",
      STATIN_DOSE_OPTIONS: { moderate: { atorvastatin: ["10 mg once daily", "20 mg once daily"] } },
      STATIN_LABELS: { atorvastatin: "Atorvastatin", pitavastatin: "Pitavastatin" },
      document: { getElementById: id => elements[id], querySelectorAll: () => [] },
      getStatinInteractionDoseRule: () => ({ blocked: false, maxDoseMg: null, notes: [] }),
      renderStatinInteractionCheck: () => {},
      updateSelectedTreatmentSummary: () => {},
      updateCrclContext: () => {},
      pitavastatinDoseOptionsForCrCl: () => []
    };
    const { functions } = loadFunctions(["updateTreatmentControls"], globals);
    functions.updateTreatmentControls();
    return elements.rosuRenalBox.textContent;
  }
  assert.match(run("60.000000000000001"), /CrCl is >60 mL\/min/);
  assert.doesNotMatch(run("60.000000000000001"), /exceeds the ACE renal dose maximum/);
  assert.match(run("60"), /exceeds the ACE renal dose maximum/);
});

test("proposed pitavastatin keeps options when CrCl is unassessed and applies known ACE renal bands", () => {
  function run(crcl, band) {
    let doseValue = "4 mg once daily";
    let doseOptions = ["", "1 mg once daily", "2 mg once daily", "4 mg once daily"].map(value => ({ value }));
    const doseSelect = {
      get value() { return doseValue; },
      set value(value) { doseValue = value; },
      get options() { return doseOptions; },
      set innerHTML(markup) {
        doseOptions = [...markup.matchAll(/<option value="([^"]*)"/g)].map(match => ({ value: match[1] }));
      }
    };
    const medSelect = { value: "pitavastatin", options: [{ value: "" }, { value: "pitavastatin" }] };
    const elements = {
      treatmentMedication: medSelect, treatmentDose: doseSelect,
      treatmentMedicationWrap: { hidden: false }, crclCard: { hidden: false },
      treatmentDoseCard: { hidden: false }, medicationSafetyCard: { hidden: false },
      treatmentChoiceNote: { textContent: "" }, treatmentIntensityPill: { textContent: "" },
      rosuRenalBox: { className: "", innerHTML: "", hidden: false },
      currentStatin: { value: "none" }, currentStatinDose: { value: "" },
      currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
      treatmentDoseStatus: { textContent: "" }, treatmentDosePill: { textContent: "" },
      interactionStatin: { value: "" }, interactionResults: { textContent: "" }
    };
    const helpers = loadFunctions(["decimalToFraction", "compareFractionToInteger", "pitavastatinDoseOptionsForCrCl"]).functions;
    const globals = {
      state: { crcl, crclBand: band, ethnicity: "Chinese" },
      currentStatinIntensity: "moderate",
      STATIN_DOSE_OPTIONS: { moderate: { pitavastatin: ["1 mg once daily", "2 mg once daily", "4 mg once daily"] } },
      STATIN_LABELS: { pitavastatin: "Pitavastatin" },
      document: { getElementById: id => elements[id], querySelectorAll: () => [] },
      getStatinInteractionDoseRule: () => ({ blocked: false, maxDoseMg: null, notes: [] }),
      renderStatinInteractionCheck: () => {},
      updateSelectedTreatmentSummary: () => {},
      updateCrclContext: () => {},
      pitavastatinDoseOptionsForCrCl: helpers.pitavastatinDoseOptionsForCrCl,
      decimalToFraction: helpers.decimalToFraction,
      compareFractionToInteger: helpers.compareFractionToInteger
    };
    const { functions } = loadFunctions(["updateTreatmentControls"], globals);
    functions.updateTreatmentControls();
    return { elements, doseOptions: doseOptions.map(option => option.value), doseValue };
  }
  const unassessed = run(null, null);
  assert.equal(unassessed.elements.treatmentDoseCard.hidden, false);
  assert.deepEqual(unassessed.doseOptions, ["", "1 mg once daily", "2 mg once daily", "4 mg once daily (renal status unassessed; verify before prescribing)"], "unassessed CrCl must not gate clinician dose selection");
  assert.equal(unassessed.elements.treatmentDose.disabled, false);
  assert.match(unassessed.elements.treatmentDoseStatus.textContent, /CrCl not entered: dose options remain available without applying renal restrictions/i);
  assert.equal(unassessed.elements.treatmentDosePill.textContent, "Renal function not entered");
  const renalBand = run(59.9, "30to59");
  assert.deepEqual(renalBand.doseOptions, ["", "1 mg once daily", "2 mg once daily"]);
  const belowBand = run(14.9, "lt30");
  assert.equal(belowBand.elements.treatmentDoseCard.hidden, false);
  assert.deepEqual(belowBand.doseOptions, ["", "Review eGFR and product information"]);
  assert.equal(belowBand.elements.treatmentDose.disabled, false);
  assert.match(belowBand.elements.treatmentDoseStatus.textContent, /outside the ACE 15–60 mL\/min dosing band/i);
  assert.equal(belowBand.elements.treatmentDosePill.textContent, "Product-specific review");
});

test("pitavastatin optimisation proceeds with a caveat when CrCl is unassessed", () => {
  const elements = {
    currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true },
    ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
    treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
    currentStatin: { value: "pitavastatin" }, currentStatinDose: { value: "1 mg" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
    currentTherapyPrompt: { textContent: "" }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], {
    ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate",
    state: { crcl: null, crclBand: null },
    document: { getElementById: id => elements[id] }
  });
  functions.updateLdlTreatmentDecision(2.1, 1.8, "CKD", false, "Moderate intensity");
  assert.doesNotMatch(elements.ldlDecisionOutput.innerHTML, /Verify renal function before pitavastatin titration/i);
  assert.match(elements.ldlDecisionOutput.innerHTML, /CrCl has not been entered, so renal-dose adjustment has not been assessed/);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /increasing pitavastatin from 1 mg to 2 mg/i);
});

test("high-intensity intolerance does not block moderate-intensity optimisation in intermediate risk", () => {
  const elements = {
    currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true }, ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
    treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
    currentStatin: { value: "atorvastatin" }, currentStatinDose: { value: "10 mg" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: true }, currentTherapyPrompt: { textContent: "" }
  };
  const globals = {
    ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate", state: { crclBand: "ge60" },
    document: { getElementById: (id) => elements[id] }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], globals);
  functions.updateLdlTreatmentDecision(2.1, 1.8, "SG-FRS 10–20%", false, "Moderate intensity statin");
  assert.match(elements.treatmentStrategyOutput.innerHTML, /atorvastatin from 10 mg to 20 mg/i);
});

test("v1.9 respects documented high-intensity statin intolerance", () => {
  const elements = {
    currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true }, ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
    treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
    currentStatin: { value: "simvastatin" }, currentStatinDose: { value: "40 mg" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: true }, currentTherapyPrompt: { textContent: "" }
  };
  const globals = {
    ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate", state: { crclBand: "ge60" },
    document: { getElementById: (id) => elements[id] }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], globals);
  functions.updateLdlTreatmentDecision(2.0, 1.8, "ASCVD", false, "Maximally tolerated");
  assert.match(elements.treatmentStrategyOutput.innerHTML, /adding ezetimibe 10 mg once daily/i);
  assert.doesNotMatch(elements.treatmentStrategyOutput.innerHTML, /switching to high-intensity/i);
});

test("v1.9 low-risk LDL above the ideal level does not automatically trigger statin initiation", () => {
  const elements = {
    currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true }, ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
    treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
    currentStatin: { value: "" }, currentStatinDose: { value: "" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false }, currentTherapyPrompt: { textContent: "" }
  };
  const globals = {
    ldlTreatmentStatus: "untreated", currentTherapyDuration: null,
    document: { getElementById: (id) => elements[id] }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], globals);
  functions.updateLdlTreatmentDecision(3.8, 3.4, "SG-FRS <5%", false, "Lifestyle first");
  assert.equal(elements.ldlDecisionCard.hidden, false);
  assert.equal(elements.treatmentOptionsCard.hidden, false);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /not routinely indicated solely/i);
  assert.doesNotMatch(elements.treatmentStrategyOutput.innerHTML, /initiate an appropriate statin intensity/i);
});

test("pitavastatin CrCl 15–29 mL/min remains within the ACE 15–60 renal dosing band", () => {
  function evaluate(crcl) {
    const elements = {
      currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true },
      ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
      treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
      currentStatin: { value: "pitavastatin" }, currentStatinDose: { value: "1 mg" },
      currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
      currentTherapyPrompt: { textContent: "" }
    };
    const { functions } = loadFunctions(["updateLdlTreatmentDecision"], {
      ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate",
      state: { crcl, crclBand: crcl < 30 ? "lt30" : crcl < 60 ? "30to59" : "ge60" },
      document: { getElementById: id => elements[id] }
    });
    functions.updateLdlTreatmentDecision(3.0, 2.6, "CKD", false, "Moderate intensity");
    return elements;
  }
  for (const crcl of [15, 20, 29.999, 30, 59.999, 60]) {
    const result = evaluate(crcl);
    assert.match(result.treatmentStrategyOutput.innerHTML, /pitavastatin from 1 mg to 2 mg/i, `CrCl ${crcl}`);
    assert.doesNotMatch(result.ldlDecisionOutput.innerHTML, /outside the ACE Supplement 1 dosing band/i);
  }
  const belowBand = evaluate(14.999);
  assert.ok(belowBand.treatmentStrategyOutput.innerHTML.includes("review-only option"));
  assert.doesNotMatch(belowBand.treatmentStrategyOutput.innerHTML, /increasing pitavastatin from 1 mg to 2 mg/i);
  assert.match(belowBand.ldlDecisionOutput.innerHTML, /CrCl below 15 mL\/min is outside the ACE Supplement 1 dosing band/);
  assert.match(belowBand.ldlDecisionOutput.innerHTML, /no dosing recommendation for eGFR below 15 mL\/min\/1\.73m²/i);
});

test("v1.9 pitavastatin optimisation respects the ACE renal dose ceiling", () => {
  const elements = {
    currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true }, ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
    treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
    currentStatin: { value: "pitavastatin" }, currentStatinDose: { value: "2 mg" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false }, currentTherapyPrompt: { textContent: "" }
  };
  const globals = {
    ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate",
    state: { crcl: 59, crclBand: "30to59" },
    document: { getElementById: (id) => elements[id] }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], globals);
  functions.updateLdlTreatmentDecision(2.1, 1.8, "ASCVD", false, "Maximally tolerated");
  assert.match(elements.treatmentStrategyOutput.innerHTML, /alternative high-intensity statin with a suitable interaction profile/i);
  assert.doesNotMatch(elements.treatmentStrategyOutput.innerHTML, /increase pitavastatin/i);
});

test("changing a current statin or dose invalidates the adequate-trial assessment without an interaction attestation gate", () => {
  assert.match(inlineScript, /currentStatin"\)\.addEventListener\("change", \(\) => \{[\s\S]*?currentTherapyDuration = null/);
  assert.match(inlineScript, /currentStatinDose"\)\.addEventListener\("change", \(\) => \{[\s\S]*?currentTherapyDuration = null/);
  assert.doesNotMatch(inlineScript, /interactionReviewConfirmed/);
  assert.ok(inlineScript.includes('document.getElementById("currentEzetimibe").addEventListener("change", () => { currentTherapyDuration = null;'));
  assert.ok(inlineScript.includes('dose.value = "";'));
});

test("treatment dropdown contains no patient free-text fields or clinician decision capture", () => {
  assert.doesNotMatch(html, /id="treatmentRationale"|id="treatmentMonitoring"|id="treatmentFrequency"|id="treatmentDecision"/);
  assert.match(html, /id="treatmentMedication"[^>]*>/);
  assert.match(html, /id="treatmentDose"[^>]*>/);
  assert.match(clinicalSummaryModule, /Selected statin: \$\{assessment\.selectedStatin\}/);
  assert.match(inlineScript, /selectedStatin: selectedOptionSummary\("treatmentMedication"\)/);
  assert.match(clinicalSummaryModule, /Selected dose: \$\{assessment\.selectedDose\}/);
  assert.match(inlineScript, /selectedDose: selectedOptionSummary\("treatmentDose"\)/);
  assert.doesNotMatch(inlineScript, /treatmentRationale|treatmentMonitoring|treatmentFrequency|treatmentDecision/);
});

test("all literal getElementById references resolve to page elements or documented dynamic elements", () => {
  const pageIds = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]));
  const referencedIds = new Set([...inlineScript.matchAll(/getElementById\(["']([^"']+)["']\)/g)].map(match => match[1]));
  const dynamicIds = new Set(["calculationErrorBanner"]);
  const missing = [...referencedIds].filter(id => !pageIds.has(id) && !dynamicIds.has(id));
  assert.deepEqual(missing, []);
});

test("ASCVD requires an explicit ACS versus other-ASCVD subtype before assigning a target", () => {
  assert.match(html, /id="ascvdSubtypePrompt" role="note" hidden/);
  assert.match(html, /type="radio" name="ascvdSubtype" id="ascvdAcs" value="acs"/);
  assert.match(html, /type="radio" name="ascvdSubtype" id="ascvdOther" value="other"/);
  assert.match(html, /Select exactly one option before an LDL-C target or treatment recommendation is generated/);
  assert.match(inlineScript, /\["ascvdAcs", "ascvdOther"\]\.forEach/);
  assert.match(inlineScript, /if \(!acs && !otherAscvd\)[\s\S]*?targetMmol = null;[\s\S]*?treatmentPill = "Incomplete"/);
  assert.match(inlineScript, /targetMmol = acs \? 1\.4 : 1\.8/);
  assert.match(inlineScript, /if \(id === "exclAscvd" && !e\.target\.checked\)[\s\S]*?ascvdOther/);
  assert.match(inlineScript, /const recommendationReady = pathwayResolution\.recommendationReady/);
  assert.match(html, /id="rxCard" hidden/);
});

test("dose change handler does not pass the browser event as a new recommendation", () => {
  assert.match(inlineScript, /treatmentDose"\)\.addEventListener\("change", \(\) => \{[\s\S]*?updateTreatmentControls\(\);[\s\S]*?updateSelectedTreatmentSummary\(\);[\s\S]*?updatePrimaryMedicationActionHighlight\(/);
  assert.ok(!inlineScript.includes('treatmentDose").addEventListener("change", updateTreatmentControls);'));
});

test("statin interaction rules cap or block unsafe dose options", () => {
  const { functions } = loadFunctions(["getStatinInteractionDoseRule"]);
  assert.equal(functions.getStatinInteractionDoseRule("simvastatin", ["amlodipine"]).maxDoseMg, 20);
  assert.equal(functions.getStatinInteractionDoseRule("lovastatin", ["amlodipine"]).blocked, false);
  assert.equal(functions.getStatinInteractionDoseRule("lovastatin", ["amlodipine"]).maxDoseMg, null);
  assert.ok(statinInteractionModule.includes("consider limiting lovastatin to 20 mg daily"));
  assert.equal(functions.getStatinInteractionDoseRule("simvastatin", ["diltiazem"]).maxDoseMg, 10);
  assert.equal(functions.getStatinInteractionDoseRule("simvastatin", ["nirmatrelvir-ritonavir"]).blocked, true);
  assert.equal(functions.getStatinInteractionDoseRule("lovastatin", ["clarithromycin"]).blocked, true);
  assert.equal(functions.getStatinInteractionDoseRule("rosuvastatin", ["gemfibrozil"]).maxDoseMg, 10);
  assert.equal(functions.getStatinInteractionDoseRule("atorvastatin", ["gemfibrozil"]).blocked, false);
  assert.equal(functions.getStatinInteractionDoseRule("pitavastatin", ["erythromycin"]).maxDoseMg, 1);
  assert.match(inlineScript, /doseSelect\.disabled = Boolean\(drug && \(interactionRule\.blocked \|\| doses\.length === 0\)\)/);
  assert.match(proposedStatinDoseOptionsModule, /doses = doses\.filter\(\(dose\) =>/);
  assert.match(inlineScript, /DO NOT PROCEED: this statin has an avoid \/ stop interaction/);
  assert.match(inlineScript, /DOSE LIMIT EXCEEDED:[\s\S]*?interaction-related maximum/);
  assert.match(proposedStatinDoseOptionsModule, /interactionRule\.maxDoseMg !== null[\s\S]*?doses = doses\.filter\(\(dose\) =>/);
  assert.match(proposedStatinDoseOptionsModule, /return match && Number\(match\[1\]\) <= interactionRule\.maxDoseMg/);
});

test("statin interaction guidance is advisory and never gates dose selection", () => {
  assert.match(html, /id="medicationSafetyCard" hidden/);
  assert.doesNotMatch(html, /id="interactionReviewConfirmed"/);
  assert.match(html, /not a medication-reconciliation attestation or prescribing gate/);
  assert.ok(html.indexOf('id="medicationSafetyCard"') < html.indexOf('id="treatmentDoseCard"'));
  assert.match(inlineScript, /const interactionDrug = drug \|\| \(hasCurrentRegimenStatin[\s\S]*?medCard\.hidden = !interactionDrug/);
  assert.match(inlineScript, /doseSelect\.disabled = Boolean\(drug && \(interactionRule\.blocked \|\| doses\.length === 0\)\)/);
  assert.doesNotMatch(inlineScript, /interactionReviewConfirmed/);
  assert.match(inlineScript, /interactionStatin"\)\.value = interactionDrug/);
  assert.match(inlineScript, /#interactionMedicines input[\s\S]*?updateTreatmentControls\(\)/);
});

test("CrCl demographics are synced from Patient demographics and missing sex cannot silently default to male", () => {
  assert.match(html, /id="cgAge"[^>]*readonly/);
  assert.match(html, /id="cgSex" disabled/);
  assert.match(html, /id="sexGroup"/);
  assert.ok(html.indexOf('id="sexGroup"') < html.indexOf('id="partABanner"'), "sex remains available when SG-FRS is hidden");
  assert.match(inlineScript, /function syncCgDemographics\(\)[\s\S]*?cgAge"[\s\S]*?cgSex"[\s\S]*?state\.sex/);
  assert.match(inlineScript, /Select biological sex in the Patient demographics section/);
  assert.doesNotMatch(html, /Calculate &amp; apply CrCl/);
  assert.match(html, /CrCl is calculated and applied automatically/);
  assert.match(html, /Manual override: enter a verified CrCl from an external source/);
});

test("CrCl BMI prompt flags obesity without silently choosing a weight scalar", () => {
  assert.match(html, /id="cgHeight"/);
  assert.match(inlineScript, /BMI \$\{bmi\.toFixed\(1\)\} kg\/m² \(≥30\)[\s\S]*?does not choose one automatically/);
  assert.match(inlineScript, /actual, ideal or adjusted weight scalar/);
});

test("recommendation card is withheld until a valid risk or condition-specific pathway exists", () => {
  assert.match(html, /id="rxCard" hidden/);
  assert.match(inlineScript, /const recommendationReady = pathwayResolution\.recommendationReady/);
  assert.match(inlineScript, /document\.getElementById\("rxCard"\)\.hidden = !recommendationReady/);
});

test("non-Chinese/Malay/Indian ethnicity is not silently mapped to a proxy SG-FRS table", () => {
  assert.match(html, /Other \/ mixed ethnicity/);
  assert.match(html, /Do not select a proxy ethnicity to force a score/);
});

test("workflow navigation groups recommendation and medication safety into one destination", () => {
  assert.match(html, /<a href="#enhancersCard" id="workflowEnhancersJump">5 · Risk enhancers<\/a>/);
  assert.match(progressiveDisclosureViewModelModule, /enhancersJumpHidden: Boolean\(sgFrsNotApplicable \|\| !riskEnhancersNeeded\)/);
  assert.match(html, /<a href="#clinicalWorkflowPanel" id="workflowPlanJump">6 · Plan &amp; safety<\/a>/);
  assert.ok(inlineScript.includes("if (banner) banner.hidden = false"));
  assert.ok(inlineScript.includes("if (planJump) planJump.hidden = false"));
  assert.ok(inlineScript.includes("disclosure.enhancersBannerHidden"));
  assert.match(html, /<a href="#triglycerideCard">7 · TG \(optional\)<\/a>/);
  assert.match(html, /id="clinicalWorkflowPanel"/);
  assert.match(html, /id="treatmentOptionsCard"/);
  assert.match(html, /id="triglycerideCard"/);
});

test("copy action refreshes the clinical summary so clinician-entered decisions are current", () => {
  assert.match(inlineScript, /copyBtn[\s\S]*?render\(\);\s*await navigator\.clipboard\.writeText\(latestSummary\)/);
});

test("simvastatin with ezetimibe displays the ACE eGFR conditional caution without inferring eGFR from CrCl", () => {
  const elements = {
    treatmentMedication: { value: "simvastatin", options: [{ value: "" }, { value: "simvastatin" }] },
    treatmentDose: { value: "40 mg once daily", options: [{ value: "" }, { value: "20 mg once daily" }, { value: "40 mg once daily" }], innerHTML: "" },
    treatmentMedicationWrap: { hidden: false }, crclCard: { hidden: false },
    treatmentDoseCard: { hidden: false }, medicationSafetyCard: { hidden: false },
    treatmentChoiceNote: { textContent: "" }, treatmentIntensityPill: { textContent: "" },
    rosuRenalBox: { className: "", innerHTML: "", hidden: false },
    currentStatin: { value: "simvastatin" }, currentStatinDose: { value: "40 mg" },
    currentEzetimibe: { checked: true }, currentHighIntensityNotTolerated: { checked: false },
    treatmentDoseStatus: { textContent: "" }, treatmentDosePill: { textContent: "" },
    interactionStatin: { value: "" }, interactionResults: { textContent: "" }
  };
  const { functions } = loadFunctions(["decimalToFraction", "compareFractionToInteger", "updateTreatmentControls"], {
    state: { crcl: 75, crclBand: "ge60", crclSource: "manual", ethnicity: "Chinese" },
    currentStatinIntensity: "moderate",
    STATIN_DOSE_OPTIONS: { moderate: { simvastatin: ["20 mg once daily", "40 mg once daily"] } },
    STATIN_LABELS: { simvastatin: "Simvastatin" },
    document: { getElementById: id => elements[id], querySelectorAll: () => [] },
    getStatinInteractionDoseRule: () => ({ blocked: false, maxDoseMg: null, notes: [] }),
    renderStatinInteractionCheck: () => {},
    updateSelectedTreatmentSummary: () => {},
    updateCrclContext: () => {}
  });
  functions.updateTreatmentControls();
  assert.match(elements.rosuRenalBox.textContent, /eGFR <60.*ezetimibe.*>20 mg\/day/i);
  assert.match(elements.rosuRenalBox.textContent, /do not infer it from Cockcroft–Gault CrCl/i);
  assert.equal(elements.treatmentDose.disabled, false);
  assert.deepEqual(elements.treatmentDose.options.map(option => option.value), ["", "20 mg once daily", "40 mg once daily"]);
});

test("statin-specific CrCl guidance covers ACE renal dosing caveats", () => {
  assert.match(inlineScript, /const pitavaRenalDoseBand = pitava && !pitavaBelow15 && pitavaAtOrBelow60/);
  assert.match(inlineScript, /maximum 2 mg once daily/);
  assert.match(inlineScript, /CrCl 15–60 mL\/min/);
  assert.match(inlineScript, /if \(pitavaBelow15 && !dialysisDependent\)/);
  assert.doesNotMatch(inlineScript, /4 mg option should only be used when CrCl is confirmed above 60/);
  assert.match(inlineScript, /CrCl below 15 mL\/min is outside the ACE Supplement 1 dosing band \(15–60\)/);
  assert.match(inlineScript, /no numeric CrCl threshold is specified/);
  assert.match(inlineScript, /assess renal impairment clinically/i);
  assert.match(inlineScript, /CrCl is not below 30 mL\/min/);
  assert.match(inlineScript, /caution with doses &gt;20 mg\/day/);
  assert.match(inlineScript, /Atorvastatin:<\/strong> ACE Supplement 1 states that renal dose adjustment is not required/);
  assert.match(inlineScript, /Simvastatin:<\/strong> ACE Supplement 1 states that routine renal dose adjustment is not required/);
  assert.match(inlineScript, /currentRegimenStatin === "simvastatin"/);
  assert.match(inlineScript, /if eGFR &lt;60 mL\/min\/1\.73m² and simvastatin is used with ezetimibe, use caution with simvastatin doses &gt;20 mg\/day/);
  assert.match(inlineScript, /eGFR is not captured here; do not infer it from Cockcroft–Gault CrCl/);
  assert.match(inlineScript, /currentEzetimibe/);
  assert.match(statinRenalDoseSelectorModule, /drug === "rosuvastatin" && crclValid[\s\S]*?input\.crclBand === "lt30"[\s\S]*?doseOptions = \[\]/);
  assert.match(statinRenalDoseSelectorModule, /input\.crclBand === "30to59"[\s\S]*?Number\.parseFloat\(dose\) <= 20/);
  assert.doesNotMatch(inlineScript, /if \(lova\) doses = doses\.filter/);
  assert.match(inlineScript, /lovastatin: 80/);
  assert.match(crclContextResolverModule, /RENAL_RELEVANT_STATINS\.has\(currentStatin\)/);
  assert.match(crclContextResolverModule, /\["rosuvastatin", "pitavastatin", "pravastatin", "lovastatin"\]/);
  assert.match(inlineScript, /const pitavaBelow15 = crclValid && compareFractionToInteger\(crclExact, 15\) < 0[\s\S]*?const pitavaRenalDoseBand = pitava && !pitavaBelow15 && pitavaAtOrBelow60/);
});

test("pitavastatin dose options enforce the ACE 15–60 band without treating below-band CrCl as a contraindication", () => {
  const { functions } = loadFunctions(["decimalToFraction", "compareFractionToInteger", "pitavastatinDoseOptionsForCrCl"]);
  const options = (value) => JSON.stringify(functions.pitavastatinDoseOptionsForCrCl(value));
  assert.equal(options(null), JSON.stringify(["1 mg once daily", "2 mg once daily", "4 mg once daily (renal status unassessed; verify before prescribing)"]));
  assert.equal(options(14.999), JSON.stringify(["Review eGFR and product information"]));
  assert.equal(options(15), JSON.stringify(["1 mg once daily", "2 mg once daily"]));
  assert.equal(options(29.999), JSON.stringify(["1 mg once daily", "2 mg once daily"]));
  assert.equal(options(60), JSON.stringify(["1 mg once daily", "2 mg once daily"]));
  assert.equal(options(60.001), JSON.stringify(["1 mg once daily", "2 mg once daily", "4 mg once daily"]));
});


test("v1.9 LDL-C is entered before FH assessment and SG-FRS, with one shared LDL field", () => {
  const conditions = html.indexOf('id="screeningCard"');
  const ldl = html.indexOf('id="ldlCard"');
  const fh = html.indexOf('id="severeLdlCard"');
  const sgfrs = html.indexOf('id="partABanner"');
  assert.ok(conditions < ldl && ldl < fh && fh < sgfrs, "Expected conditions → LDL-C → FH assessment → SG-FRS");
  assert.equal((html.match(/id="ldlInput"/g) || []).length, 1);
  assert.match(html, /id="workflowFhJump" hidden/);
});

test("FH assessment helper explains automatic severe-LDL and manual clinical-suspicion entry", () => {
  assert.match(html, /LDL-C &gt;4\.9 mmol\/L automatically opens FH assessment/);
  assert.match(html, /FH can also be suspected at lower LDL-C levels from family history, premature ASCVD or physical signs/);
  assert.doesNotMatch(html, /Use this when FH is clinically suspected/);
});

test("FH assessment appears for severe treated or untreated LDL-C, including alongside other pathways", () => {
  assert.match(inlineScript, /const currentUntreatedSevere = ldlTreatmentStatus === "untreated"/);
  assert.match(inlineScript, /const currentSevereLdl = currentLdlValid && currentLdl > 4\.9/);
  assert.match(inlineScript, /const currentTreatedSevere = ldlTreatmentStatus === "treated" && currentSevereLdl/);
  assert.match(inlineScript, /const historicalLdlValid = Number\.isFinite\(untreatedLdl\) && untreatedLdl >= 0 && untreatedLdl <= 20/);
  assert.match(inlineScript, /const historicalUntreatedSevere = historicalLdlValid && untreatedLdl > 4.9/);
  assert.match(progressiveDisclosureViewModelModule, /currentSevereLdl\s*\|\| currentUntreatedSevere\s*\|\| currentTreatedSevere\s*\|\| historicalUntreatedSevere/);
  assert.doesNotMatch(progressiveDisclosureViewModelModule, /clinicianConfirmedFH\s*\|\| currentUntreatedSevere/,
    "clinician-confirmed FH must not automatically trigger Step 3");
  assert.doesNotMatch(inlineScript, /!sgFrsNotApplicable && \(currentUntreatedSevere/);
  assert.match(inlineScript, /setSectionInteractiveHidden\(document\.getElementById\("severeLdlCard"\), disclosure\.fhCardHidden\)/);
  assert.match(inlineScript, /if \(fhJump\) fhJump\.hidden = disclosure\.fhJumpHidden/);
});

test("v1.9 fully hides SG-FRS inputs and removes the unused placeholder note", () => {
  assert.ok(inlineScript.includes('setSectionInteractiveHidden(document.getElementById("partABanner"), disclosure.partABannerHidden)'));
  assert.ok(inlineScript.includes('setSectionInteractiveHidden(document.getElementById("partAGrid"), disclosure.partAGridHidden)'));
  assert.ok(!html.includes('id="ascvdPartANote"'));
  assert.ok(!inlineScript.includes('ascvdPartANote'));
});


test("historical untreated LDL-C field is revealed only for a valid current LDL-C marked treated", () => {
  const context = vm.createContext({});
  vm.runInContext(ldlWorkflowViewModelModule, context);
  const resolve = context.LdlWorkflowViewModel.resolve;
  assert.equal(resolve({ rawLdl: "3.2", ldlTreatmentStatus: "treated" }).previousUntreatedLdlPanelHidden, false);
  assert.equal(resolve({ rawLdl: "3.2", ldlTreatmentStatus: "untreated" }).previousUntreatedLdlPanelHidden, true);
  assert.equal(resolve({ rawLdl: "3.2", ldlTreatmentStatus: "untreated" }).historicalLdlToggleButtonHidden, false);
  assert.equal(resolve({ rawLdl: "3.2", ldlTreatmentStatus: null }).previousUntreatedLdlPanelHidden, true);
  assert.equal(resolve({ rawLdl: "", ldlTreatmentStatus: "treated" }).previousUntreatedLdlPanelHidden, true);
  assert.equal(resolve({ rawLdl: "21", ldlTreatmentStatus: "treated" }).previousUntreatedLdlPanelHidden, true);
  assert.equal(resolve({ rawLdl: "3.2", ldlTreatmentStatus: "untreated", fhExpanded: true }).previousUntreatedLdlPanelHidden, true);
  assert.equal(resolve({ rawLdl: "", ldlTreatmentStatus: null, fhExpanded: true }).previousUntreatedLdlPanelHidden, true);
  assert.match(appControllerModule, /historicalLdlToggleBtn/);
  assert.match(uiTreatmentPanelModule, /historicalLdlExpanded/);
  assert.match(html, /id="historicalLdlToggleBtn"/);
  assert.doesNotMatch(html, /showHistoricalLdlBtn/);
});

test("treated LDL-C automatically exposes a documented pre-treatment field", () => {
  assert.doesNotMatch(html, /id="openUntreatedLdlBtn"/);
  assert.match(html, /id="previousUntreatedLdlPanel" class="ldl-historical-fields" hidden/);
  assert.match(inlineScript, /previousLdlPanel\.hidden = view\.previousUntreatedLdlPanelHidden/);
  assert.ok(html.includes("Previous highest untreated LDL-C"));
  assert.doesNotMatch(html, /id="fhHistoricalUntreated"/);
  assert.ok(html.includes("Previous highest untreated LDL-C"));
  assert.match(inlineScript, /document\.getElementById\("fhUntreatedLdl"\)\.value/);
  assert.ok(ldlFhAlertResolverModule.includes("const untreatedCandidates = [currentUntreated, historicalUntreated]"));
  assert.doesNotMatch(inlineScript, /copyLdlToUntreated/);
});

test("on-treatment current LDL-C is never used as untreated DLCN LDL-C", () => {
  assert.match(ldlFhAlertResolverModule, /ldlTreatmentStatus === "untreated" && currentValue !== null && currentValue !== undefined[\s\S]*?\? currentValue/);
  assert.match(ldlFhAlertResolverModule, /const currentSevere = currentValid && ldlTreatmentStatus === "untreated" && ldl > 4\.9/);
});


test("treated patients can enter their current regimen after the recommendation even when LDL-C is at target", () => {
  assert.match(inlineScript, /therapyCard\.hidden = ldlTreatmentStatus !== "treated"/);
  assert.ok(html.indexOf('id="rxCard"') < html.indexOf('id="currentTherapyCard"'));
});


test("DLCN uses the highest documented untreated LDL-C and never scores an on-treatment result", () => {
  assert.match(applicationScript, /treatmentStatus === "treated" \|\| treatmentStatus === "untreated"/);
  assert.match(applicationScript, /Math\.max\(\.\.\.untreatedCandidates\)/);
  assert.match(applicationScript, /highest documented untreated LDL-C/);
  assert.doesNotMatch(applicationScript, /treatmentStatus === "untreated" && currentValid \? currentRaw : ""/);
});

test("confirmed FH bypasses diagnostic screening while severe untreated, treated or historical LDL-C expands unconfirmed FH review", () => {
  assert.ok(inlineScript.includes("function syncFhExpandedState()"));
  assert.ok(inlineScript.includes('fhExpanded = resolveFhExpanded(autoTriggered, clinicianConfirmedFH, fhManualOverride, fhExpanded)'));
  assert.ok(inlineScript.includes("function renderUnsafe()"));
  assert.ok(inlineScript.includes("syncFhExpandedState();"));
  assert.ok(inlineScript.includes("fhManualOverride = !fhExpanded"));
  assert.match(progressiveDisclosureViewModelModule, /historicalUntreatedSevere\s*\|\| possibleOrHigherFH\s*\|\| fhManualOverride/);
  assert.match(inlineScript, /setSectionInteractiveHidden\(document\.getElementById\("severeLdlCard"\), disclosure\.fhCardHidden\)/);
  assert.match(inlineScript, /if \(severeSources\.length && !clinicallyDiagnosedFH\)/);
});

test("FH disclosure separates confirmed-FH management from DLCN diagnostic expansion", () => {
  const { functions } = loadFunctions(["resolveFhExpanded"]);
  assert.equal(functions.resolveFhExpanded(false, false, null), false);
  assert.equal(functions.resolveFhExpanded(true, false, null), true, "suspected FH triggers automatic DLCN disclosure");
  assert.equal(functions.resolveFhExpanded(false, true, null), false, "confirmed FH does not automatically open DLCN");
  assert.equal(functions.resolveFhExpanded(false, true, null, true), true, "an already-open FH assessment stays open through confirmation");
  assert.equal(functions.resolveFhExpanded(true, true, null), false, "severe LDL does not reopen DLCN after FH is confirmed");
  assert.equal(functions.resolveFhExpanded(false, true, true), true, "clinician can explicitly open DLCN despite confirmed FH");
  assert.equal(functions.resolveFhExpanded(false, false, true), true, "manual open persists after trigger resolves");
  assert.equal(functions.resolveFhExpanded(true, false, false), false, "manual close is respected while auto-trigger remains");
  assert.equal(functions.resolveFhExpanded(true, true, false), false, "manual close remains respected after FH confirmation");
});


test("CrCl remains available for patients already taking rosuvastatin and checks the current dose", () => {
  assert.match(crclContextResolverModule, /const currentNeedsCrcl = RENAL_RELEVANT_STATINS\.has\(currentStatin\) && Boolean\(currentDose\)/);
  assert.match(crclContextResolverModule, /\["rosuvastatin", "pitavastatin", "pravastatin", "lovastatin"\]/);
  assert.match(inlineScript, /renalBox\.hidden = !renalHtml\.trim\(\)/);
  assert.match(inlineScript, /Current rosuvastatin regimen/);
  assert.match(inlineScript, /Current pitavastatin regimen/);
  assert.match(inlineScript, /Current lovastatin regimen/);
  assert.match(inlineScript, /CrCl is &lt;30 mL\/min/);
  assert.match(inlineScript, /CrCl 30–59 mL\/min, do not exceed 20 mg\/day/);
});

test("recommendations and medication safety are presented in one progressive workflow panel", () => {
  assert.match(html, /id="clinicalWorkflowPanel" aria-label="Clinical recommendation and medication safety"/);
  assert.match(html, /id="clinicalWorkflowPending"/);
  assert.match(html, /workflow-panel-heading">Clinical recommendation &amp; treatment plan/);
  assert.match(inlineScript, /function updateClinicalWorkflowPanelVisibility\(\)/);
  assert.ok(inlineScript.includes("panel.hidden = false"));
  assert.match(inlineScript, /updateClinicalWorkflowPanelVisibility\(\)/);
});


test("LDL recommendations are moved below medication and dose options, with a diabetes missing-LDL exception", () => {
  const rx = html.indexOf('id="rxCard"');
  const target = html.indexOf('id="rxTarget"', rx);
  const top = html.indexOf('id="clinicalRecommendationTop"', rx);
  const dose = html.indexOf('id="treatmentDoseCard"');
  const bottom = html.indexOf('id="clinicalRecommendationBottom"');
  const tg = html.indexOf('id="triglycerideCard"');
  assert.ok(rx >= 0 && target > rx && top > target);
  assert.ok(dose > top && bottom > dose && tg > bottom);
  assert.doesNotMatch(html, /id="rxBullets"/);
  assert.match(html, /OPTIONAL · SEPARATE COMPONENT[\s\S]*?<h2>Triglyceride assessment<\/h2>/);
  assert.match(html, /7 · TG \(optional\)/);
  assert.match(html, /id="referenceNotes"/);
  assert.match(inlineScript, /bottomRecommendations\.innerHTML = recommendationReady \? recommendationHtml : ""/);
  assert.match(inlineScript, /topRecommendations\.hidden = true/);
  assert.match(inlineScript, /bottomRecommendations\.hidden = !recommendationReady/);
  assert.doesNotMatch(inlineScript, /bullets\.push\(renal\.html\)/);
  assert.doesNotMatch(inlineScript, /rosuvastatin-specific limits are shown above/);
});

test("TG component is labelled as optional and separate from the LDL pathway", () => {
  assert.match(html, /OPTIONAL · SEPARATE COMPONENT/);
  assert.match(html, /Independent of the LDL-C assessment and treatment pathway/);
  assert.match(stylesheet, /\.tg-section-heading h2\s*\{[^}]*font-size:\s*1\.28rem/);
});


test("DLCN unassessed domains remain incomplete and are not silently scored as negative", () => {
  const fields = {
    fhUntreatedLdl: { value: "4.2" }, fhHistoricalUntreated: { checked: true }, ldlInput: { value: "5.0" },
    fhFamily: { value: "" }, fhClinical: { value: "" }, fhPhysical: { value: "" }, fhGenetic: { value: "" }
  };
  const { functions } = loadFunctions(["calculateDLCN"], { document: { getElementById: id => fields[id] }, ldlTreatmentStatus: "untreated" });
  const result = functions.calculateDLCN();
  assert.equal(result.total, 3);
  assert.equal(result.complete, false);
  assert.equal(result.category, "Possible");
  assert.equal(result.assessed, true);
});

test("DLCN known minimum score of 3 still activates possible-FH consideration", () => {
  const fields = {
    fhUntreatedLdl: { value: "5.0" }, fhHistoricalUntreated: { checked: true }, ldlInput: { value: "" },
    fhFamily: { value: "" }, fhClinical: { value: "" }, fhPhysical: { value: "" }, fhGenetic: { value: "" }
  };
  const { functions } = loadFunctions(["deriveDlcNTriggeredFH"], {
    document: { getElementById: id => fields[id] }, ldlTreatmentStatus: "untreated",
    calculateDLCN: () => ({ validUntreated: true, assessed: true, total: 3 })
  });
  assert.equal(functions.deriveDlcNTriggeredFH(), true);
});

test("DLCN inputs distinguish assessed zero from not assessed and exclude VUS", () => {
  assert.match(html, /fhFamily[\s\S]*?Not assessed[\s\S]*?Assessed: no qualifying family history \(0\)/);
  assert.match(html, /fhClinical[\s\S]*?Not assessed[\s\S]*?Assessed: no qualifying personal history \(0\)/);
  assert.match(html, /fhPhysical[\s\S]*?Not assessed[\s\S]*?Examined: no qualifying physical signs \(0\)/);
  assert.match(html, /Pathogenic \/ likely pathogenic variant in LDLR, APOB or PCSK9/);
  assert.match(html, /Do not score a variant of uncertain significance \(VUS\)/);
});

test("simvastatin 80 mg is a restricted established-regimen exception, not a routine escalation ceiling", () => {
  assert.ok(currentStatinDoseOptionsModule.includes("80 mg (long-term use only; not recommended for initiation)"));
  assert.match(inlineScript, /establishedSimvastatin80 = statin === "simvastatin" && currentDose === 80/);
  assert.match(inlineScript, /restricted long-term-use exception/);
  assert.match(inlineScript, /Do not initiate or titrate to 80 mg/);
  assert.match(inlineScript, /if \(currentDose > safetyCeiling && !establishedSimvastatin80\)/);
  assert.match(inlineScript, /Do not initiate or titrate to 80 mg/);
});

test("lovastatin CrCl below 30 is a caution, not a hard dose cap or automatic escalation", () => {
  const elements = {
    currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true }, ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
    treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
    currentStatin: { value: "lovastatin" }, currentStatinDose: { value: "20 mg" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false }, currentTherapyPrompt: { textContent: "" }
  };
  const globals = {
    ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate", state: { crcl: 29, crclBand: "lt30" },
    document: { getElementById: (id) => elements[id] }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], globals);
  functions.updateLdlTreatmentDecision(2.1, 1.8, "ASCVD", false, "Maximally tolerated");
  assert.match(elements.ldlDecisionOutput.innerHTML, /Increasing above 20 mg\/day at CrCl &lt;30 mL\/min requires caution/);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /Do not automatically increase lovastatin above 20 mg\/day/);

  elements.currentStatinDose.value = "40 mg";
  elements.ldlDecisionOutput.innerHTML = "";
  elements.treatmentStrategyOutput.innerHTML = "";
  functions.updateLdlTreatmentDecision(2.1, 1.8, "ASCVD", false, "Maximally tolerated");
  assert.match(elements.ldlDecisionOutput.innerHTML, /current dose is above 20 mg\/day and ACE advises caution/);
  assert.doesNotMatch(elements.ldlDecisionOutput.innerHTML, /contraindicated/i);
});

test("lovastatin 80 mg remains an ACE-listed dose; CrCl below 30 surfaces caution above 20 mg", () => {
  assert.ok(html.includes('lovastatin:["40 mg once daily with evening meal","80 mg once daily with evening meal"]'));
  assert.doesNotMatch(inlineScript, /establishedLovastatin80/);
  const renalCaution = inlineScript.indexOf('else if (lova && crclValid && state.crclBand === "lt30") { doseStatus.textContent = "Caution: ACE advises caution with lovastatin doses above 20 mg/day');
  assert.ok(renalCaution >= 0);
  assert.match(inlineScript, /currentRegimenStatin === "lovastatin"[\s\S]*?ACE advises caution with doses above 20 mg\/day when CrCl is &lt;30 mL\/min/);
  assert.doesNotMatch(inlineScript, /if \(statin === "lovastatin" && renalBand === "lt30"\) maxDose = 20/);
  assert.match(inlineScript, /if \(statin === "lovastatin" && renalBand === "lt30" && \(currentDose > 20 \|\| currentDose \* 2 > 20\)\)/);
  assert.doesNotMatch(inlineScript, /dose shortlist may remain visible for clinician review/);
});

test("FH lower-intensity target does not require routine subclinical atherosclerosis imaging", () => {
  assert.match(inlineScript, /riskFactorAssessmentComplete = fhSmoking !== "" && fhHypertension !== ""/);
  assert.match(inlineScript, /const fhDm = document\.getElementById\("fhRiskDm"\)\.value/);
  assert.match(inlineScript, /const fhCkd = document\.getElementById\("fhRiskCkd"\)\.value/);
  assert.match(inlineScript, /if \(id === "exclDm"\) \{\s*document\.getElementById\("fhRiskDm"\)\.value = e\.target\.checked \? "yes" : "";/);
  const fhDmChangeStart = inlineScript.indexOf('["fhRiskDm", "fhRiskCkd"].forEach');
  const fhDmChangeEnd = inlineScript.indexOf('document.getElementById("fhHistoricalGacVerified")', fhDmChangeStart);
  const fhDmChangeHandler = inlineScript.slice(fhDmChangeStart, fhDmChangeEnd);
  assert.match(fhDmChangeHandler, /riskFactorStatus: "clear"/);
  assert.match(fhDmChangeHandler, /dmRiskAssessment"\)\.value = "not-assessed"/);
  assert.match(fhDmChangeHandler, /dmRiskAutoSetDm = transition\.dmRiskAutoSetDm/);
  assert.match(fhDmChangeHandler, /dmRiskPreviousFhDmValue = ""/);
  assert.match(dmRiskFactorStateModule, /riskFactorStatus === "clear"[\s\S]*?dmSelected: false, dmRiskAutoSetDm: false/);
  assert.match(inlineScript, /if \(id === "exclCkd"\) \{\s*document\.getElementById\("fhRiskCkd"\)\.value = e\.target\.checked \? "yes" : "";/);
  assert.match(inlineScript, /if \(e\.target\.value === "yes"\) \{\s*condition\.checked = true;\s*state\.excl\[stateKey\] = true;/);
  assert.match(inlineScript, /const transition = DialysisCkdState\.resolveDialysisCkdTransition\(/);
  assert.match(inlineScript, /if \(transition\.fhRiskCkdValue !== null\) \{\s*document\.getElementById\("fhRiskCkd"\)\.value = transition\.fhRiskCkdValue;/);
  assert.match(inlineScript, /Unknown is neither positive nor negative/);
  assert.match(aceLipidTargetsModule, /If all additional risk factors are confirmed absent/);
  assert.match(html, /id="fhRiskDm"[\s\S]*?Unknown \/ not assessed[\s\S]*?No — confirmed absent[\s\S]*?Yes — present/);
  assert.match(html, /id="fhRiskCkd"[\s\S]*?Unknown \/ not assessed[\s\S]*?No — confirmed absent[\s\S]*?Yes — present/);
  assert.doesNotMatch(inlineScript, /riskFactorAssessmentComplete =[^;]*fhSubclinicalAtherosclerosis !== ""/);
  assert.match(aceLipidTargetsModule, /Subclinical atherosclerosis investigation is not required routinely/);
});


test("interaction guidance uses the same default message after reset and when no statin is selected", () => {
  assert.match(inlineScript, /const DEFAULT_INTERACTION_GUIDANCE = "Select a current or proposed statin and any concomitant medicines to view the corresponding ACE interaction notes\."/);
  assert.match(inlineScript, /interactionResults"\)\.textContent = DEFAULT_INTERACTION_GUIDANCE/);
  assert.match(inlineScript, /output\.textContent = DEFAULT_INTERACTION_GUIDANCE/);
});

test("historical LDL-C field displays inline validation only for a non-empty invalid value", () => {
  assert.match(html, /class="error-text" id="fhUntreatedLdlError"/);
  const errorClasses = new Set();
  const fields = {
    fhUntreatedLdl: { value: "20.1", getAttribute() { return null; }, setAttribute() {}, removeAttribute() {} },
    fhHistoricalUntreated: { checked: false }, ldlInput: { value: "3.0" },
    fhFamily: { value: "" }, fhClinical: { value: "" }, fhPhysical: { value: "" },
    fhGenetic: { value: "" },
    fhUntreatedLdlError: { classList: { toggle: (name, on) => on ? errorClasses.add(name) : errorClasses.delete(name) } },
    fhScoreResult: { textContent: "" }, fhScorePill: { textContent: "" }
  };
  const { functions, context } = loadFunctions(["syncAriaInvalid", "syncErrorDescription", "calculateDLCN", "updateDLCNDisplay"], {
    document: { getElementById: id => fields[id] }, ldlTreatmentStatus: "treated"
  });
  functions.updateDLCNDisplay();
  assert.equal(errorClasses.has("show"), true);
  fields.fhUntreatedLdl.value = "";
  functions.updateDLCNDisplay();
  assert.equal(errorClasses.has("show"), false);

  fields.fhUntreatedLdl.value = "20.1";
  context.ldlTreatmentStatus = "untreated";
  functions.updateDLCNDisplay();
  assert.equal(errorClasses.has("show"), false,
    "a hidden historical field must not keep an inline validation error active");
});

test("historical untreated LDL-C feeds GAC independently and DLCN only when current LDL-C is treated", () => {
  assert.match(html, /id="previousUntreatedLdlPanel" class="ldl-historical-fields" hidden/);
  assert.match(html, /id="historicalLdlToggleBtn"/);
  assert.match(html, /id="fhUntreatedLdl"/);
  assert.match(html, /id="fhHistoricalGacVerified"/);
  assert.doesNotMatch(html, /fhHistoricalGacLdl|fhHistoricalGacPanel/);
  assert.match(inlineScript, /const gacHistoricalValue = historicalRaw === "" \? null : Number\(historicalRaw\)/);
  assert.match(ldlFhAlertResolverModule, /historicalGacCandidate = historicalValue !== null && Number\.isFinite\(historicalValue\) && historicalValue >= 5\.5/);
  assert.match(ldlFhAlertResolverModule, /historicalGac = historicalGacCandidate && gacHistoricalVerified/);
  assert.match(applicationScript, /treatmentStatus === "treated" \|\| treatmentStatus === "untreated"/);
  assert.match(applicationScript, /Math\.max\(\.\.\.untreatedCandidates\)/);
  assert.match(inlineScript, /fhHistoricalGacVerified/);
});

test("reset clears the shared pre-treatment LDL verification and DLCN domain values", () => {
  assert.match(inlineScript, /"fhHistoricalGacVerified"/);
  assert.doesNotMatch(inlineScript, /fhHistoricalGacLdl/);
  assert.match(inlineScript, /\["fhFamily", "fhClinical", "fhPhysical"\][\s\S]*?value = ""/);
});

test("reset leaves DLCN domains unassessed rather than falsely recording zero points", () => {
  const resetStart = inlineScript.indexOf('document.getElementById("resetBtn").addEventListener("click"');
  const resetEnd = inlineScript.indexOf('document.getElementById("copyBtn").addEventListener("click"', resetStart);
  assert.ok(resetStart >= 0 && resetEnd > resetStart, "reset handler boundaries must exist");
  const resetSource = inlineScript.slice(resetStart, resetEnd);
  assert.match(resetSource, /\["fhFamily", "fhClinical", "fhPhysical"\]\.forEach\(\(id\) => \{ document\.getElementById\(id\)\.value = ""/);
  assert.doesNotMatch(resetSource, /fhFamily[^\n]*value = "0"|fhClinical[^\n]*value = "0"|fhPhysical[^\n]*value = "0"/);
});

test("obsolete untreated-LDL reveal control and duplicate event handlers are absent", () => {
  assert.doesNotMatch(html, /id="openUntreatedLdlBtn"/);
  assert.doesNotMatch(inlineScript, /openUntreatedLdlBtn/);
  assert.equal((inlineScript.match(/bindSeg\("sexGroup", "sex"\)/g) || []).length, 1);
  assert.equal((inlineScript.match(/document\.getElementById\("sexGroup"\)\.addEventListener\("click"/g) || []).length, 0);
});

test("clearing ASCVD exclusion clears both ACS and other-ASCVD subtype selections once", () => {
  const parentHandler = inlineScript.slice(inlineScript.indexOf('if (id === "exclAscvd" && !e.target.checked)'), inlineScript.indexOf("state.excl[map[id]]", inlineScript.indexOf('if (id === "exclAscvd" && !e.target.checked)')));
  assert.equal((parentHandler.match(/getElementById\("ascvdAcs"\)\.checked = false/g) || []).length, 1);
  assert.equal((parentHandler.match(/getElementById\("ascvdOther"\)\.checked = false/g) || []).length, 1);
});


test("historical LDL-C is automatically treated as the untreated DLCN baseline", () => {
  const fields = {
    fhUntreatedLdl: { value: "5.7" },
    fhFamily: { value: "0" }, fhClinical: { value: "0" }, fhPhysical: { value: "0" },
    fhGenetic: { value: "" }, ldlInput: { value: "3.0" }
  };
  const { functions } = loadFunctions(["calculateDLCN"], {
    document: { getElementById: id => fields[id] }, ldlTreatmentStatus: "treated"
  });
  assert.equal(functions.calculateDLCN().ldlPoints, 3, "the historical field is defined as an untreated / pre-treatment baseline");
});

test("GAC referral threshold reuses one historical LDL-C input independently of treatment status", () => {
  const fields = {
    ldlFhAlert: { innerHTML: "", classList: { remove() {}, add() {} } },
    fhUntreatedLdl: { value: "" }, fhHistoricalUntreated: { checked: false },
    fhHistoricalGacVerified: { checked: false }, ldlInput: { value: "5.6" }
  };
  const { functions, context } = loadFunctions(["updateLdlFhAlert"], {
    document: { getElementById: id => fields[id] },
    ldlTreatmentStatus: "treated", formatClinicalNumber: value => String(value)
  });
  functions.updateLdlFhAlert(5.6);
  assert.match(fields.ldlFhAlert.innerHTML, /current measured LDL-C 5\.6/);
  fields.ldlFhAlert.innerHTML = "";
  fields.ldlInput.value = "3.0";
  fields.fhUntreatedLdl.value = "5.7";
  fields.fhHistoricalUntreated.checked = false;
  fields.fhHistoricalGacVerified.checked = false;
  functions.updateLdlFhAlert(3.0);
  assert.match(fields.ldlFhAlert.innerHTML, /needs verification/);
  fields.ldlFhAlert.innerHTML = "";
  fields.fhHistoricalGacVerified.checked = true;
  functions.updateLdlFhAlert(3.0);
  assert.match(fields.ldlFhAlert.innerHTML, /verified historical LDL-C 5\.7/);
  assert.match(fields.ldlFhAlert.innerHTML, /GAC eligibility is separate from the untreated LDL-C requirement for DLCN scoring/);
  fields.ldlFhAlert.innerHTML = "";
  context.ldlTreatmentStatus = "untreated";
  functions.updateLdlFhAlert(3.0);
  assert.match(fields.ldlFhAlert.innerHTML, /verified historical LDL-C 5\.7/, "historical GAC eligibility is independent of current treatment status");
});


test("incomplete DLCN minimum score is not described as LDL-only after unassessed domains", () => {
  assert.match(inlineScript, /const ldlOnlyMismatch = d\.complete && d\.total >= 3 && d\.nonLdlPoints === 0/);
  assert.match(inlineScript, /minimum known score; incomplete assessment/);
  assert.match(html, /routine imaging is not required/);
});


test("existing simvastatin 80 mg follows the restricted long-term exception and is not escalated", () => {
  const elements = {
    ldlDecisionCard: { hidden: true }, ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
    currentTherapyCard: { hidden: true }, treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
    currentStatin: { value: "simvastatin" }, currentStatinDose: { value: "80 mg (long-term use only; not recommended for initiation)" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false }, currentTherapyPrompt: { textContent: "" }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], {
    document: { getElementById: id => elements[id] },
    ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate", state: { crclBand: "ge60" }
  });
  functions.updateLdlTreatmentDecision(3.0, 2.6, "FH", false, "Maximally tolerated");
  assert.match(elements.ldlDecisionOutput.innerHTML, /restricted long-term-use exception/);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /Do not increase simvastatin/);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /ezetimibe 10 mg once daily/);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /If eGFR &lt;60.*ezetimibe.*caution with doses &gt;20 mg\/day/);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /do not infer it from Cockcroft–Gault CrCl/);
  assert.equal(elements.treatmentOptionsCard.hidden, false);
});


test("CrCl calculator is embedded contextually in the statin or TG component, never shown as a standalone section", () => {
  const tg = html.indexOf('id="triglycerideCard"');
  const host = html.indexOf('id="crclHostTg"', tg);
  const crcl = html.indexOf('id="crclCard"', host);
  assert.ok(tg >= 0 && host > tg && crcl > host);
  assert.match(html, /id="crclHostStatin"/);
  assert.doesNotMatch(html, /<section class="card crcl-card"/);
  assert.doesNotMatch(html, /href="#crclCard"/);
  assert.match(inlineScript, /function updateCrclContext\(\)/);
  assert.match(crclContextResolverModule, /tg >= 0 && tgStartFibrate === true && tgSecondaryReviewed === true/);
  assert.match(crclContextResolverModule, /const context = dialysisDependent \? "" : proposedNeedsCrcl \? "proposed-statin"/);
  assert.match(inlineScript, /card\.dataset\.context = context/);
  assert.match(uiTreatmentPanelModule, /resolveCrclPanelExpanded\([\s\S]*?contextActive: true/);
  assert.match(uiTreatmentPanelModule, /calculatorButton\.setAttribute\("aria-expanded", String\(expanded\)\)/);
  assert.match(inlineScript, /toggleCrclCalcBtn"\)\.addEventListener\("click", \(\) => \{[\s\S]*?panel\.classList\.toggle\("open", expanded\)/);
});

test("TG secondary-cause checklist documents ACE Recommendation 8 factors and resets", () => {
  const tgStart = html.indexOf('id="tgSecondaryCauseChecklist"');
  const tgEnd = html.indexOf('</fieldset>', tgStart);
  const checklist = html.slice(tgStart, tgEnd);
  for (const factor of ["Diet high in saturated fat", "Overweight or obesity", "Poorly controlled diabetes", "Alcohol intake", "TG-raising medicines", "Hypothyroidism"]) {
    assert.ok(checklist.includes(factor), "Missing TG secondary factor: " + factor);
  }
  assert.match(clinicalSummaryModule, /TG secondary factors reviewed: \$\{assessment\.tgSecondaryFactors\}/);
  assert.match(inlineScript, /tgSecondaryFactors: Array\.from\(document\.querySelectorAll\("\.tg-secondary-cause:checked"\)\)/);
  const resetStart = inlineScript.indexOf('document.getElementById("resetBtn").addEventListener("click"');
  const resetEnd = inlineScript.indexOf('document.getElementById("copyBtn").addEventListener("click"', resetStart);
  assert.match(inlineScript.slice(resetStart, resetEnd), /querySelectorAll\("\.tg-secondary-cause"\)\.forEach/);
  assert.ok(html.includes('<details class="tg-secondary-details">'));
  assert.ok(html.includes('<summary>Review secondary causes <span class="tg-secondary-hint">Optional documentation</span></summary>'));
  assert.doesNotMatch(html.slice(html.indexOf('<details class="tg-secondary-details">'), html.indexOf('</details>', html.indexOf('<details class="tg-secondary-details">'))), /<details[^>]*open/);
  for (const value of [
    "Diet high in saturated fat, simple sugars or excess calories",
    "Overweight or obesity",
    "Poorly controlled diabetes / glycaemia",
    "Alcohol intake",
    "TG-raising medicines (e.g. thiazides or beta-blockers)",
    "Hypothyroidism"
  ]) assert.ok(checklist.includes('value="' + value + '"'), "Clinical documentation value changed: " + value);
});

test("TG assessment reads the canonical state CrCl and flags fenofibrate contraindication below 30", () => {
  assert.match(html, /class="section-guide tg-statin-guide"[\s\S]*?ⓘ Guidance[\s\S]*?Automatically ticked and locked when a current statin is selected above/);
  assert.match(stylesheet, /\.tg-review-grid \{[^}]*align-items: stretch/);
  assert.match(stylesheet, /\.tg-review-grid > \.tg-secondary-details > summary \{ flex: 1; \}/);
  assert.match(stylesheet, /\.tg-statin-item \{ position: relative; display: grid; grid-template-columns: minmax\(0, 1fr\) auto; align-items: start;/);
  assert.match(stylesheet, /\.tg-statin-item \{ position: relative; display: grid; grid-template-columns: minmax\(0, 1fr\) auto; align-items: start; column-gap: 8px; min-width: 0; min-height: 46px; padding: 10px 14px; border: 1px solid var\(--border\);/);
  assert.match(stylesheet, /\.tg-statin-item\.is-checked\s*\{ border-color: var\(--accent\); background: var\(--accent-soft\); \}/);
  assert.match(stylesheet, /#triglycerideCard \.tg-statin-item > \.chk-item \{ display: flex; grid-column: 1; grid-row: 1; width: 100%; min-width: 0; min-height: 0; padding: 0; border: 0; border-radius: 0; background: transparent;/);
  assert.match(stylesheet, /@media \(orientation: landscape\)[\s\S]*?\.part-a-grid \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(stylesheet, /@media \(orientation: landscape\) and \(min-width: 768px\) and \(max-width: 1400px\)/);
  assert.match(stylesheet, /width: min\(1200px, calc\(100% - 48px\)\); max-width: 1200px/);
  assert.match(uiTreatmentPanelModule, /tgStartFibrate[\s\S]*?\["fenofibrate"\]/);
  assert.match(appControllerModule, /updateTriglycerideDecision\(\);\s*updateTreatmentControls\(treatmentPill, pathway\);[\s\S]*?updateTriglycerideDecision\(\);/);
  assert.match(appControllerModule, /tgStartFibrate[\s\S]*?Fenofibrate \(selected in TG pathway\)/);
  assert.match(inlineScript, /const crcl = state\.crcl;\s*const crclBand = state\.crclBand;/);
  const tgStart = inlineScript.indexOf("function updateTriglycerideDecision()");
  const tgEnd = inlineScript.indexOf("\n  function ", tgStart + 10);
  const tgSource = inlineScript.slice(tgStart, tgEnd);
  assert.match(tgSource, /TriglycerideDecisionRouter\.resolveTriglycerideDecision/);
  assert.match(triglycerideDecisionRouterModule, /!secondaryReviewed[\s\S]*?!fibrateSelected[\s\S]*?crclBand === "lt30"/);
  assert.match(tgSource, /Fenofibrate contraindicated: CrCl &lt;30 mL\/min/);
});


test("TG fenofibrate pathway applies ACE statin precautions without importing the older AMS dose ceiling", () => {
  const tgStart = inlineScript.indexOf("function updateTriglycerideDecision()");
  const tgEnd = inlineScript.indexOf("function updateCurrentStatinDoseOptions", tgStart);
  const tgSource = inlineScript.slice(tgStart, tgEnd);
  assert.match(tgSource, /ACE guidance:[\s\S]*?fenofibrate is preferred over gemfibrozil/i);
  assert.match(tgSource, /consider reducing or stopping it if clinically appropriate/i);
  assert.match(tgSource, /exact product-specific prescribing information for the fenofibrate dose/i);
  assert.match(tgSource, /If rosuvastatin is used with fenofibrate, ACE Supplement 1 Table 3 specifies a maximum rosuvastatin dose of 10 mg daily/i);
  assert.doesNotMatch(tgSource, /maximum fenofibrate dose of 200 mg/i);
  const { functions } = loadFunctions(["getStatinInteractionDoseRule"]);
  assert.equal(functions.getStatinInteractionDoseRule("rosuvastatin", ["fenofibrate"]).maxDoseMg, 10,
    "ACE Supplement 1 Table 3 caps rosuvastatin at 10 mg daily with fenofibrate");
  assert.equal(functions.getStatinInteractionDoseRule("atorvastatin", ["fenofibrate"]).maxDoseMg, null);
});

test("selected medication and dose produce a concise treatment summary", () => {
  assert.match(html, /id="selectedTreatmentSummary" hidden/);
  assert.match(html, /Recommended treatment option:/);
  assert.match(inlineScript, /function updateSelectedTreatmentSummary\(\)/);
  assert.match(inlineScript, /SelectedTreatmentSummary\.buildSelectedTreatmentSummary\(/);
  assert.match(inlineScript, /card\.hidden = summary\.hidden/);
  assert.match(inlineScript, /text\.textContent = summary\.text/);
});

test("clinical recommendation and safety guidance remain visible below treatment selection; general caveats stay collapsed", () => {
  assert.match(html, /id="clinicalRecommendationBottom"/);
  assert.match(inlineScript, /bottomRecommendations\.innerHTML = recommendationReady \? recommendationHtml : ""/);
  assert.match(inlineScript, /bottomRecommendations\.hidden = !recommendationReady/);
  assert.match(html, /<details class="app-footer-disclosure" id="referenceNotes">/);
  assert.match(html, /<footer class="app-footer"[\\s\\S]*?<details class="app-footer-disclosure" id="referenceNotes">[\\s\\S]*?<\\/footer>/,
    "references and limitations live in the project footer");
  const footerStart = html.indexOf('<footer class="app-footer"');
  const footerEnd = html.indexOf('</footer>', footerStart);
  const footerMarkup = html.slice(footerStart, footerEnd + '</footer>'.length);
  assert.doesNotMatch(footerMarkup, /Feedback is public/,
    "the duplicate public-feedback notice is removed from the footer");
  assert.match(html, /id="feedbackPrivacyWarning"[^>]*><strong>Feedback is public\\./,
    "the public-feedback warning remains in the feedback dialog");
  assert.match(html, /References, disclaimers &amp; limitations/);
  assert.doesNotMatch(html, /rx-inline-disclaimer/);
  assert.doesNotMatch(inlineScript, /guidanceContent\.innerHTML = recommendationReady/);
});

test("shared current age has one input handler and one change handler", () => {
  assert.equal((inlineScript.match(/getElementById\("sharedCurrentAge"\)\.addEventListener\("input"/g) || []).length, 1);
  assert.equal((inlineScript.match(/getElementById\("sharedCurrentAge"\)\.addEventListener\("change"/g) || []).length, 1);
});

test("ACS subtype has one change handler while DM and dialysis retain their own handlers", () => {
  assert.equal((inlineScript.match(/getElementById\("ascvdAcs"\)\.addEventListener\("change"/g) || []).length, 0);
  assert.match(inlineScript, /\["ascvdAcs", "ascvdOther"\]\.forEach/);
  assert.match(inlineScript, /\["dmRiskAssessment", "ckdDialysis"\]\.forEach/);
});

test("ASCVD subtype reset is performed only by the shared reset list", () => {
  const resetStart = inlineScript.indexOf('document.getElementById("resetBtn").addEventListener("click"');
  const resetEnd = inlineScript.indexOf('document.getElementById("copyBtn").addEventListener("click"', resetStart);
  const resetSource = inlineScript.slice(resetStart, resetEnd);
  assert.equal((resetSource.match(/"ascvdAcs"/g) || []).length, 1);
  assert.equal((resetSource.match(/"ascvdOther"/g) || []).length, 1);
  assert.doesNotMatch(resetSource, /getElementById\("ascvdAcs"\)\.checked = false|getElementById\("ascvdOther"\)\.checked = false/);
});


test("interaction dose rule uses the proposed statin or current-regimen fallback", () => {
  assert.match(inlineScript, /const interactionDrug = drug \|\| \(hasCurrentRegimenStatin \? currentRegimenStatin : ""\);[\s\S]*?getStatinInteractionDoseRule\(interactionDrug, selectedInteractionMedicines\)/);
});

test("invalid LDL summary reports invalid input after clinical value is normalized to null", () => {
  assert.match(inlineScript, /const rawLdl = state\.ldlMmol;[\s\S]*?const invalidLdlInput = rawLdl !== null && !Number\.isFinite\(rawLdl\);[\s\S]*?const ldl = Number\.isFinite\(rawLdl\) \? rawLdl : null;/);
  assert.match(inlineScript, /if \(invalidLdlInput\)[\s\S]*?Invalid LDL-C input/);
  assert.match(inlineScript, /measuredLdl: rawLdl !== null && !Number\.isFinite\(rawLdl\) \? "Invalid — correct input"/);
  assert.match(clinicalSummaryModule, /Measured LDL-C: \$\{patient\.measuredLdl\}/);
  assert.match(inlineScript, /updateLdlTreatmentDecision\(ldl, targetMmol/);
});

test("FH assessment alert has its own container and cannot overwrite ACE comorbidity routing notice", () => {
  assert.match(html, /id="exclusionAlert"/);
  assert.match(html, /id="fhReviewAlert"/);
  assert.match(inlineScript, /const fhReviewAlert = document\.getElementById\("fhReviewAlert"\)/);
  assert.doesNotMatch(inlineScript, /const fhReviewAlert = document\.getElementById\("exclusionAlert"\)/);
  assert.match(inlineScript, /\["exclusionAlert", "fhReviewAlert", "ldlFhAlert"/);
});

test("ASCVD subtype prompt styling is defined once", () => {
  assert.equal((stylesheet.match(/(?:^|\n)\s*\.ascvd-subtype-prompt \{/g) || []).length, 1);
});


test("SG-FRS scoring is a pure helper that uses only its supplied state and score data", () => {
  const { functions } = loadFunctions(["calculateSgFrsAssessment"]);
  const data = loadScoreData();
  const inputState = {
    sex: "male", ethnicity: "Chinese", ageIdx: 0, tcIdx: 4, hdlIdx: 0,
    smoker: "non-smoker", bpTx: "untreated", sbpIdx: 0
  };
  const result = functions.calculateSgFrsAssessment(inputState, data);
  assert.equal(result.scoreReady, true);
  assert.equal(result.agePts, data.male.agePoints[0]);
  assert.equal(result.tcPts, data.male.tcPoints[4][data.ageStratumMap[0]]);
  assert.equal(result.totalPts, result.agePts + result.tcPts + result.hdlPts + result.smokePts + result.sbpPts);
  assert.equal(result.riskStr, data.male.riskTable[String(Math.max(data.male.minPoints, Math.min(data.male.maxPoints, result.totalPts)))].Chinese);
  assert.doesNotMatch(extractFunction("calculateSgFrsAssessment"), /\bstate\.|SG_FRS_2023_DATA/);
});

test("manual and calculator CrCl are invalidated when patient demographics or renal inputs change", () => {
  for (const source of ["manual", "calculator"]) {
    const elements = {
      crclInput: { value: "48" },
      crclError: { classList: { remove() {} } },
      crclStaleNotice: { hidden: true }
    };
    const state = { crcl: 48, crclBand: "30to59", crclSource: source };
    let calculations = 0, renders = 0;
    const { functions } = loadFunctions(["invalidateAppliedCrclForCalculatorChange"], {
      state,
      document: { getElementById: (id) => elements[id] },
      calculateCockcroftGault: () => { calculations += 1; },
      render: () => { renders += 1; }
    });
    functions.invalidateAppliedCrclForCalculatorChange();
    assert.equal(state.crcl, null);
    assert.equal(state.crclBand, null);
    assert.equal(state.crclSource, null);
    assert.equal(elements.crclInput.value, "");
    assert.equal(elements.crclStaleNotice.hidden, false);
    assert.equal(calculations, 1);
    assert.equal(renders, 1);
  }
  assert.match(inlineScript, /sharedCurrentAge[\s\S]*?invalidateAppliedCrclForCalculatorChange/);
  assert.match(inlineScript, /\["cgWeight", "cgScr"\]\.forEach/);
  assert.match(inlineScript, /if \(key === "sex"\)[\s\S]*?invalidateAppliedCrclForCalculatorChange\(\)/);
});

test("FH expanded state is resolved by one shared helper for rendering and progressive disclosure", () => {
  const elements = {
    ldlInput: { value: "6.2" },
    fhUntreatedLdl: { value: "" },
    fhHistoricalUntreated: { checked: false }
  };
  const globals = {
    state: { excl: { fh: false } },
    ldlTreatmentStatus: "treated",
    fhManualOverride: null,
    fhExpanded: false,
    document: { getElementById: (id) => elements[id] }
  };
  const { functions, context } = loadFunctions(["resolveFhExpanded", "syncFhExpandedState"], globals);
  assert.equal(functions.syncFhExpandedState(), true);
  context.fhManualOverride = false;
  assert.equal(functions.syncFhExpandedState(), false);
  context.fhManualOverride = null;
  elements.ldlInput.value = "2.0";
  elements.fhUntreatedLdl.value = "5.8";
  elements.fhHistoricalUntreated.checked = true;
  assert.equal(functions.syncFhExpandedState(), true);
  assert.match(inlineScript, /function updateProgressiveDisclosure[\s\S]*?syncFhExpandedState\(\)/);
  assert.match(inlineScript, /const currentSevereLdl = currentLdlValid && currentLdl > 4\.9/);
  assert.match(inlineScript, /currentSevereLdl,[\s\S]*?currentUntreatedSevere/);
  assert.match(inlineScript, /function renderUnsafe[\s\S]*?syncFhExpandedState\(\)/);
});

test("ezetimibe monotherapy is distinct from no lipid-lowering therapy and follows ACE intolerance safeguards", () => {
  const start = inlineScript.indexOf('if (statin === "none")');
  const end = inlineScript.indexOf('\n    if (!Number.isFinite(currentDose))', start);
  const branch = inlineScript.slice(start, end);
  assert.match(branch, /if \(ezetimibe\)/);
  assert.match(branch, /Ezetimibe monotherapy is recorded/);
  assert.match(branch, /at least two different statins/);
  assert.match(branch, /resolving when treatment is stopped and recurring on rechallenge/);
  assert.match(branch, /not explained by drug interactions or secondary causes/);
  assert.match(branch, /non-daily atorvastatin \/ rosuvastatin/);
  assert.match(branch, /unable to tolerate even the lowest statin dose/);
  assert.match(branch, /provided ezetimibe is suitable for the patient/);
  assert.match(branch, /separate contraindication or precaution/);
  assert.match(branch, /do not assume this is statin intolerance/);
  assert.match(branch, /ACE-supported alternative for a minority/);
  assert.match(branch, /Current therapy is recorded as no lipid-lowering medication/);
});

test("rosuvastatin dose options remain available when CrCl is unassessed and enforce known renal boundaries", () => {
  assert.match(inlineScript, /ACE Table 1 lists rosuvastatin 20–40 mg daily as high-intensity/);
  assert.match(rosuvastatinRenalModule, /maintain routinely up to 20 mg/);
  assert.match(rosuvastatinRenalModule, /doses above 20 mg require individualised caution/);
  assert.ok(inlineScript.includes('rosuvastatin:["20 mg once daily","40 mg once daily (high-intensity)'));
  assert.match(inlineScript, /const pitavaBelow15 = crclValid && compareFractionToInteger\(crclExact, 15\) < 0[\s\S]*?const pitavaRenalDoseBand = pitava && !pitavaBelow15 && pitavaAtOrBelow60/);
  assert.match(inlineScript, /doseCard\.hidden = !drug/);
  assert.doesNotMatch(inlineScript, /rosu && crclValid && state\.crclBand === "lt30"[^;]*doseCard\.hidden/);
  assert.match(inlineScript, /CrCl not entered: dose options remain available without applying renal restrictions/);
  assert.match(inlineScript, /No rosuvastatin dose options are offered/);
  assert.match(inlineScript, /CrCl is a clinical safety prompt, not a treatment gate/);
  assert.doesNotMatch(inlineScript, /renalAssessmentRequired/);
  assert.match(inlineScript, /const maxima = \{[^}]*rosuvastatin: 40/);
});

test("workflow navigation and body banners use one linear numbering sequence", () => {
  const nav = html.slice(html.indexOf('<nav class="workflow-nav"'), html.indexOf("</nav>"));
  const navSteps = [...nav.matchAll(/>([1-7]) ·/g)].map((match) => Number(match[1]));
  assert.deepEqual(navSteps, [1, 2, 3, 4, 5, 6, 7]);
  const bannerSteps = [...html.matchAll(/class="section-banner"[^>]*>Step ([1-7]):/g)].map((match) => Number(match[1]));
  assert.deepEqual(bannerSteps, [1, 2, 3, 4, 5, 6, 7]);
  assert.doesNotMatch(html, /Step 0A:|Step 0:|Step 1: SG-FRS/);
});

test("hidden interaction select does not reserve an empty desktop grid column; redundant ASCVD note removed", () => {
  assert.match(stylesheet, /\.med-check-grid\s*\{\s*display:\s*grid;\s*grid-template-columns:\s*minmax\(0, 1fr\)/);
  assert.match(html, /<div hidden>\s*<select id="interactionStatin"/);
  assert.doesNotMatch(html, /id="ascvdPartANote"/);
  assert.doesNotMatch(inlineScript, /ascvdPartANote/);
});


test("rosuvastatin dose selector remains available when CrCl is unassessed", () => {
  assert.match(inlineScript, /CrCl not entered: dose options remain available without applying renal restrictions/);
  assert.match(inlineScript, /doseSelect\.disabled = Boolean\(drug && \(interactionRule\.blocked \|\| doses\.length === 0\)\)/);
  assert.match(rosuvastatinRenalModule, /CrCl 30–59 mL\/min has a maximum dose of 20 mg\/day/);
  assert.match(rosuvastatinRenalModule, /CrCl &lt;30 mL\/min is contraindicated/);
});

test("proposed rosuvastatin retains unassessed options and enforces known renal contraindication and dose cap", () => {
  assert.match(inlineScript, /const pitavaBelow15 = crclValid && compareFractionToInteger\(crclExact, 15\) < 0[\s\S]*?const pitavaRenalDoseBand = pitava && !pitavaBelow15 && pitavaAtOrBelow60/);
  assert.doesNotMatch(inlineScript, /renalBlocked/);
  assert.match(statinRenalDoseSelectorModule, /input\.crclBand === "lt30"/);
  assert.match(statinRenalDoseSelectorModule, /input\.crclBand === "30to59"/);
  assert.match(inlineScript, /CrCl not entered: dose options remain available without applying renal restrictions/);
  assert.match(inlineScript, /CrCl &lt;30 mL\/min — ACE Supplement 1 lists rosuvastatin as contraindicated[\s\S]*?No rosuvastatin dose options are offered/);
  assert.match(inlineScript, /CrCl 30–59 mL\/min — ACE Supplement 1 advises not to use doses above 20 mg\/day/);
  assert.match(statinRenalDoseSelectorModule, /input\.crclBand === "30to59"[\s\S]*?Number\.parseFloat\(dose\) <= 20/);
  assert.doesNotMatch(inlineScript, /Renal assessment needed:<\/strong> Enter or calculate CrCl before assessing rosuvastatin dose optimisation/);
});

test("current rosuvastatin regimen exposes CrCl and flags doses above 20 mg when renal status is unknown", () => {
  const currentCard = html.indexOf('id="currentTherapyCard"');
  const crclHost = html.indexOf('id="crclHostStatin"');
  const decisionCard = html.indexOf('id="ldlDecisionCard"');
  const optionsCard = html.indexOf('id="treatmentOptionsCard"');
  const safetyCard = html.indexOf('id="medicationSafetyCard"');
  assert.ok(currentCard < crclHost && crclHost < decisionCard, "CrCl host must be available beside the current regimen, not nested in a conditionally hidden card");
  assert.ok(optionsCard < safetyCard && !html.slice(optionsCard, safetyCard).includes('id="crclHostStatin"'));
  assert.match(inlineScript, /const current = document\.getElementById\("currentStatin"\)\?\.value \|\| ""/);
  assert.match(crclContextResolverModule, /const context = dialysisDependent \? "" : proposedNeedsCrcl \? "proposed-statin"/);
  assert.match(inlineScript, /Current rosuvastatin regimen \(" \+ doseLabel \+ "\): renal eligibility is unverified/);
  assert.match(inlineScript, /current dose remains displayed for clinician review without applying a renal restriction/);
  assert.match(inlineScript, /Known CKD with current rosuvastatin:[\s\S]*?Dose options remain available at clinician discretion/);
  assert.doesNotMatch(inlineScript, /Confirm CrCl ≥60 mL\/min before continuing a dose above 20 mg\/day/);
});

test("proposed statin CrCl takes priority before dose selection and remains collapsed by default; TG context remains available otherwise", () => {
  assert.match(crclContextResolverModule, /const context = dialysisDependent \? "" : proposedNeedsCrcl \? "proposed-statin"/);
  assert.match(crclContextResolverModule, /tg >= 0 && tgStartFibrate === true && tgSecondaryReviewed === true/);
  assert.ok(html.indexOf('id="crclHostStatin"') < html.indexOf('id="crclHostTg"'));
  assert.ok(html.indexOf('id="crclHostProposedStatin"') < html.indexOf('id="treatmentDoseCard"'), "proposed CrCl must render before dose options");
  assert.match(crclContextResolverModule, /const proposedNeedsCrcl = RENAL_RELEVANT_STATINS\.has\(proposedStatin\)/);
  assert.match(uiTreatmentPanelModule, /resolveCrclPanelExpanded\([\s\S]*?contextActive: true/);
  assert.match(uiTreatmentPanelModule, /calculatorButton\.setAttribute\("aria-expanded", String\(expanded\)\)/);
  assert.match(crclContextResolverModule, /const hostId = context === "proposed-statin" \? "crclHostProposedStatin"/);
  assert.match(html, /id="tgStartFibrate"/);
});

test("known CrCl below 30 contraindication prevents routine rosuvastatin titration", () => {
  const elements = {
    currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true },
    ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
    treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
    currentStatin: { value: "rosuvastatin" }, currentStatinDose: { value: "5 mg" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
    currentTherapyPrompt: { textContent: "" }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], {
    ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate",
    state: { crclBand: "lt30" }, document: { getElementById: id => elements[id] }
  });
  functions.updateLdlTreatmentDecision(2.1, 1.8, "ASCVD", false, "Maximally tolerated");
  assert.match(elements.ldlDecisionOutput.innerHTML, /Rosuvastatin is contraindicated at CrCl &lt;30 mL\/min/);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /Do not increase rosuvastatin/);
  assert.doesNotMatch(elements.treatmentStrategyOutput.innerHTML, /titrating rosuvastatin to 20 mg/i);
  assert.equal(elements.treatmentOptionsCard.hidden, false, "the alternative-treatment review remains available");
});

test("current rosuvastatin 5 mg can be assessed without CrCl", () => {
  const elements = {
    ldlDecisionCard: { hidden: true }, ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
    currentTherapyCard: { hidden: true }, treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
    currentStatin: { value: "rosuvastatin" }, currentStatinDose: { value: "5 mg" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false }, currentTherapyPrompt: { textContent: "" }
  };
  const globals = {
    ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate", state: { crclBand: null },
    document: { getElementById: (id) => elements[id] }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], globals);
  functions.updateLdlTreatmentDecision(2.1, 1.8, "ASCVD", false, "Maximally tolerated");
  assert.match(elements.treatmentStrategyOutput.innerHTML, /titrating rosuvastatin to 20 mg once daily/i);
  assert.doesNotMatch(elements.ldlDecisionOutput.innerHTML, /Renal assessment needed|CrCl required|enter or calculate CrCl/i);
});


test("FH/DLCN review prompt cannot overwrite the ACE Figure 1 exclusion routing notice", () => {
  assert.match(html, /id="exclusionAlert"/);
  assert.match(html, /id="fhReviewAlert" role="status"/);
  assert.match(inlineScript, /const fhReviewAlert = document\.getElementById\("fhReviewAlert"\)/);
});

test("statin dose parsing uses parseFloat for decimal dose strings", () => {
  assert.match(inlineScript, /const currentDose = Number\.parseFloat\(doseText,?\s*\)/);
  assert.doesNotMatch(inlineScript, /Number\.parseInt\(doseText/);
});

test("gemfibrozil raises a high-risk advisory without blanket-blocking non-rosuvastatin review", () => {
  const objectValue = (name) => {
    const marker = "const " + name + " =";
    const start = inlineScript.indexOf(marker);
    const open = inlineScript.indexOf("{", start);
    const end = findBalancedBlock(inlineScript, open);
    return vm.runInNewContext("(" + inlineScript.slice(open, end) + ")");
  };
  const arrayValue = (name) => {
    const marker = "const " + name + " = new Set(";
    const start = inlineScript.indexOf(marker);
    const open = inlineScript.indexOf("[", start);
    const end = findBalancedBlock(inlineScript, open);
    return new Set(vm.runInNewContext("(" + inlineScript.slice(open, end) + ")"));
  };
  const { functions } = loadFunctions(["getStatinInteractionDoseRule"], {
    ACE_STATIN_DOSE_RULES: objectValue("ACE_STATIN_DOSE_RULES"),
    ACE_STATIN_AVOID_PAIRS: arrayValue("ACE_STATIN_AVOID_PAIRS")
  });
  assert.equal(functions.getStatinInteractionDoseRule("atorvastatin", ["gemfibrozil"]).blocked, false);
  assert.match(inlineScript, /HIGH-RISK INTERACTION — avoid combining gemfibrozil with this statin where possible/);
  assert.match(inlineScript, /Dose options remain visible for clinical review only/);
  assert.equal(functions.getStatinInteractionDoseRule("simvastatin", ["clarithromycin"]).blocked, true);
});

test("Reset clears dynamically populated current statin dose options and hides the dose wrapper", () => {
  const resetStart = inlineScript.indexOf('document.getElementById("resetBtn").addEventListener("click"');
  const resetEnd = inlineScript.indexOf('document.getElementById("copyBtn").addEventListener("click"', resetStart);
  const resetSource = inlineScript.slice(resetStart, resetEnd);
  assert.ok(resetSource.includes('document.getElementById("currentStatinDose").innerHTML = \'<option value="">Select dose…</option>\';'));
  assert.match(resetSource, /currentStatinDoseWrap"\)\.hidden = true/);
});

test("concomitant medicine checkbox group uses fieldset and legend semantics", () => {
  assert.match(html, /<fieldset class="medication-options" id="interactionMedicines">/);
  assert.ok(html.includes('<legend class="mini-lbl">Concomitant medicines (select all that apply)</legend>'));
  assert.doesNotMatch(html, /<label class="mini-lbl" for="interactionMedicines">/);
});


test("treatment dose selection is cleared when a rebuilt option list no longer contains the prior dose", () => {
  const doseRebuildStart = inlineScript.indexOf('const doseMarkup =');
  const doseRebuildEnd = inlineScript.indexOf('let renalHtml =', doseRebuildStart);
  const doseRebuild = inlineScript.slice(doseRebuildStart, doseRebuildEnd);
  assert.match(doseRebuild, /if \(doses\.includes\(priorDose\)\)\s*\{\s*doseSelect\.value = priorDose;\s*\}\s*else\s*\{\s*doseSelect\.value = "";\s*\}/);
  assert.match(doseRebuild, /else if \(!doses\.includes\(priorDose\)\)\s*\{[\s\S]*?doseSelect\.value = "";\s*\}/);
});


test("confirmed FH selection resolves pathway state before branching and preserves the viewport", () => {
  const pendingDeclaration = inlineScript.indexOf("const fhAssessmentPending = isFhAssessmentPending(possibleOrHigherFH);");
  const resolverCall = inlineScript.indexOf("const pathwayResolution = LipidPathwayResolver.resolveLipidPathway(");
  const fhBranch = inlineScript.indexOf('} else if (pathway === "FH"');
  assert.ok(pendingDeclaration >= 0 && pendingDeclaration < resolverCall && resolverCall < fhBranch,
    "FH assessment state must be resolved before the pure pathway resolver selects the FH branch");
  assert.match(inlineScript, /function renderPreservingViewport\(anchor\)[\s\S]*?window\.scrollBy\(\{ top: delta, left: 0, behavior: "instant" \}\)/);
  assert.match(inlineScript, /renderPreservingViewport\(anchor\)/);
  assert.match(inlineScript, /renderPreservingViewport\(event\.target\.closest\("\.card"\) \|\| event\.target\)/);
  assert.match(inlineScript, /fhAssessmentStatus"\)\.value = e\.target\.checked \? "diagnosed" : "pending"/);
  assert.match(inlineScript, /fhExclusionControl\) fhExclusionControl\.checked = state\.excl\.fh/);
});

test("confirmed FH with current LDL-C 5.0 mmol/L does not show an empty FH alert", () => {
  const classes = new Set();
  const fields = {
    ldlFhAlert: { innerHTML: "", classList: { remove: name => classes.delete(name), add: name => classes.add(name) } },
    fhUntreatedLdl: { value: "" },
    fhHistoricalGacVerified: { checked: false },
    ldlInput: { value: "5.0" },
    fhHistoricalUntreated: { checked: false },
    exclFh: { checked: true }
  };
  const { functions } = loadFunctions(["formatClinicalNumber", "updateLdlFhAlert"], {
    document: { getElementById: id => fields[id] },
    ldlTreatmentStatus: "untreated"
  });
  functions.updateLdlFhAlert(5.0);
  assert.equal(fields.ldlFhAlert.innerHTML, "");
  assert.equal(classes.has("show"), false);
});


test("theme appearance module loads before the anti-flash bootstrap and is precached", () => {
  const module = readFileSync(path.join(root, "src/theme-appearance.js"), "utf8");
  assert.ok(html.indexOf('src="./src/theme-appearance.js"') < html.indexOf("// Apply the saved theme before styles render"));
  assert.ok(module.includes("root.ThemeAppearance = Object.freeze"));
  assert.ok(sw.includes('"./src/theme-appearance.js"'));
  assert.ok(sw.indexOf("const STATIC_ASSET_URLS") < sw.indexOf('"./src/theme-appearance.js"', sw.indexOf("const STATIC_ASSET_URLS")));
});

test("runtime theme observer synchronizes Android status and navigation bar colours", () => {
  assert.ok(uiThemeAndPwa.includes("new MutationObserver(syncAndroidThemeBars)"));
  assert.ok(uiThemeAndPwa.includes('attributeFilter: ["data-theme"]'));
  assert.ok(uiThemeAndPwa.includes("syncAndroidThemeBars();"));
  assert.ok(uiThemeAndPwa.includes('resolved === "dark" ? "#000000" : "#f1f5f9"'));
  assert.ok(uiThemeAndPwa.includes('resolved === "dark" ? "#000000" : "#123047"'));
});

test("theme appearance resolver preserves system, light and dark selection", () => {
  const module = readFileSync(path.join(root, "src/theme-appearance.js"), "utf8");
  const context = vm.createContext({});
  vm.runInContext(module, context);
  const resolve = context.ThemeAppearance.resolveThemeAppearance;
  assert.equal(resolve("system", true), "dark");
  assert.equal(resolve("system", false), "light");
  assert.equal(resolve("light", true), "light");
  assert.equal(resolve("light", false), "light");
  assert.equal(resolve("dark", true), "dark");
  assert.equal(resolve("dark", false), "dark");
  assert.equal(resolve("unexpected", true), "unexpected");
  assert.ok(html.includes('localStorage.getItem("sgfrs_theme_preference")'));
  assert.match(html, /prefers-color-scheme: dark/);
  assert.match(html, /id="themeToggleBtn"/);
  assert.ok(html.includes('localStorage.setItem("sgfrs_theme_preference", mode)'));
  assert.ok(html.includes('media.addEventListener("change", onSystemChange)'));
  assert.doesNotMatch(uiThemeAndPwa, /bindThemeToggle|button\.addEventListener\("click"/,
    "app-state.js must remain the sole owner of theme toggle and system-preference listeners");
});


test("clinical message text formatter is loaded before the app and precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/clinical-message-text.js"') < html.indexOf("function renderUnsafe"));
  assert.match(clinicalMessageTextModule, /root\.ClinicalMessageText = Object\.freeze/);
  assert.equal(sw.split('"./src/clinical-message-text.js"').length - 1, 3);
  assert.match(sw, /sg-frs-2023-v\d+/);
  assert.match(inlineScript, /ClinicalMessageText\.toPlainText\(markup\)/);
});

test("clinical message text formatter preserves supported markup and entity conversion", () => {
  const context = vm.createContext({});
  vm.runInContext(clinicalMessageTextModule, context);
  const format = context.ClinicalMessageText.toPlainText;
  assert.equal(format("<strong>Recommended:</strong> dose<br><br>LDL &lt; 2.0 &amp; safe"), "Recommended: dose\n\nLDL < 2.0 & safe");
  assert.equal(format("Line one<br />Line two<br/>Line three<br>Line four"), "Line one\nLine two\nLine three\nLine four");
  assert.equal(format("5 &gt; 3"), "5 > 3");
  assert.equal(format(null), "");
  assert.equal(format(0), "0");
});

test("selected-treatment summary builder is loaded before the app and precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/selected-treatment-summary.js"') < html.indexOf("function renderUnsafe"));
  assert.match(selectedTreatmentSummaryModule, /root\.SelectedTreatmentSummary = Object\.freeze/);
  assert.equal((sw.match(/"\.\/src\/selected-treatment-summary\.js"/g) || []).length, 3);
  assert.match(sw, /sg-frs-2023-v\d+/);
  assert.match(inlineScript, /SelectedTreatmentSummary\.buildSelectedTreatmentSummary\(/);
});

test("selected-treatment summary preserves selection, labels and frequency formatting", () => {
  const context = vm.createContext({});
  vm.runInContext(selectedTreatmentSummaryModule, context);
  const build = context.SelectedTreatmentSummary.buildSelectedTreatmentSummary;
  assert.deepEqual(JSON.parse(JSON.stringify(build({
    medicationSelected: false, doseSelected: false, medicationName: "Atorvastatin", doseName: "40 mg"
  }))), { hidden: true, text: "" });
  assert.deepEqual(JSON.parse(JSON.stringify(build({
    medicationSelected: true, doseSelected: false, medicationName: "Atorvastatin", doseName: "40 mg"
  }))), { hidden: true, text: "" });
  assert.deepEqual(JSON.parse(JSON.stringify(build({
    medicationSelected: true, doseSelected: true, medicationName: "Atorvastatin", doseName: "40 mg"
  }))), { hidden: false, text: "Atorvastatin 40 mg once daily" });
  assert.equal(build({
    medicationSelected: true, doseSelected: true, medicationName: "Rosuvastatin", doseName: "10 mg twice daily"
  }).text, "Rosuvastatin 10 mg twice daily");
  assert.equal(build({
    medicationSelected: true, doseSelected: true, medicationName: "Pravastatin", doseName: "20 mg at night"
  }).text, "Pravastatin 20 mg at night");
  assert.equal(build({
    medicationSelected: true, doseSelected: true, medicationName: "Drug", doseName: "5 mg once daily"
  }).text, "Drug 5 mg once daily");
});

test("clinical summary builder is loaded before the app and precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/clinical-summary.js"') < html.indexOf("function renderUnsafe"));
  assert.match(clinicalSummaryModule, /root\.ClinicalSummary = Object\.freeze/);
  assert.ok(sw.includes('"./src/clinical-summary.js"'));
  assert.match(sw, /sg-frs-2023-v\d+/);
  assert.match(inlineScript, /latestSummary = ClinicalSummary\.buildClinicalSummary\(/);
  assert.doesNotMatch(inlineScript, /latestSummary = \[[\s\S]*?\.join\("\\n"\)/);
});

test("clinical summary builder preserves the established headings, field order and line formatting", () => {
  const context = vm.createContext({});
  vm.runInContext(clinicalSummaryModule, context);
  const summary = context.ClinicalSummary.buildClinicalSummary({
    appVersion: "v-test",
    generatedAt: "7/12/2026, 3:00:00 pm",
    patient: {
      biologicalSex: "female", ethnicity: "Chinese", currentAge: "45", ageBand: "45–49",
      totalCholesterolBand: "5.2–6.1", hdlBand: "1.0–1.2", smokingStatus: "No",
      bpTreatment: "No", systolicBpBand: "120–129", measuredLdl: "3.8 mmol/L",
      lipidLoweringStatus: "Untreated", currentStatin: "Not selected", currentStatinDose: "Not selected",
      currentEzetimibe: "No", highIntensityNotTolerated: "No", adequateTreatmentTrial: "Not selected",
      ldlResponse: "Not assessed", untreatedLdlForDlcn: "Not entered", historicalLdl: "Not entered",
      historicalLdlIsUntreatedBaseline: "Yes — this field accepts documented untreated / pre-treatment results only", historicalGacVerified: "No", fhTargetAge: "45",
      fhFamilyHistory: "Not selected", fhClinicalHistory: "Not selected", fhPhysicalExamination: "Not selected",
      pathogenicVariant: "Not assessed / no genetic report", fhTargetRiskFactors: "Not assessed", interactionStatins: "Not selected", concomitantMedicines: "None selected", ascvd: "No", ascvdSubtype: "Not applicable", fh: "No",
      fhAssessment: "Pending clinical assessment", diabetes: "No", ckd: "No", dialysis: "No",
      diabetesAdditionalRisk: "No", riskEnhancers: "None selected", secondaryCausesReviewed: "None marked",
      crcl: "Not entered", cockcroftGaultInputs: "age Not selected; sex Not selected; entered body weight Not selected kg; SCr Not selected mg/dL"
    },
    assessment: {
      cadRisk: "Incomplete — no risk estimate generated", pathwayFlags: "None", acePathway: "General",
      guidance: "Guidance — target", clinicianFhFlag: "No", dlcnDerivedFhFlag: "No",
      dlcn: "Not assessed / invalid input", selectedStatin: "Not selected", selectedDose: "Not selected",
      renalSafety: "Not assessed", interactionGuidance: "Not assessed", fhGacAlert: "None", triglycerides: "Not entered",
      triglycerideSample: "Not recorded", triglycerideCrcl: "Not entered",
      tgSecondaryFactors: "None documented", tgAssessment: "Not assessed",
      clinicalNotes: ["Follow-up and safety note"]
    }
  });
  assert.equal(summary.split("\n")[0], "SG-FRS-2023 + ACE Lipid Rx — v-test");
  assert.ok(summary.includes("Historical untreated / pre-treatment LDL-C (shared DLCN / GAC input): Not entered | Treated as untreated baseline for DLCN: Yes — this field accepts documented untreated / pre-treatment results only | Objective report verified for GAC: No"));
  assert.ok(summary.includes("FH / GAC alert:\nNone"));
  assert.ok(summary.endsWith("--- Clinical pathway notes and safety warnings ---\n- Follow-up and safety note"));
  assert.equal(summary.split("\n").length, 53);
});

test("clinical number formatting module loads before the app and is precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/clinical-number-formatting.js"') < html.indexOf("function formatClinicalNumber("));
  assert.match(clinicalNumberFormattingModule, /root\.ClinicalNumberFormatting = Object\.freeze/);
  assert.ok(sw.includes('"./src/clinical-number-formatting.js"'));
  assert.ok(sw.indexOf("const STATIC_ASSET_URLS") < sw.indexOf('"./src/clinical-number-formatting.js"', sw.indexOf("const STATIC_ASSET_URLS")));
});

test("clinical number formatting preserves finite-number and invalid-value display semantics", () => {
  const context = vm.createContext({});
  vm.runInContext(clinicalNumberFormattingModule, context);
  const format = context.ClinicalNumberFormatting.formatClinicalNumber;
  assert.equal(format(4.9), "4.9");
  assert.equal(format(5.0), "5");
  assert.equal(format(0), "0");
  assert.equal(format(-2.5), "-2.5");
  assert.equal(format(Number.NaN), "Invalid");
  assert.equal(format(Number.POSITIVE_INFINITY), "Invalid");
  assert.equal(format("4.9"), "Invalid");
  assert.equal(format(null), "Invalid");
  assert.match(inlineScript, /return ClinicalNumberFormatting\.formatClinicalNumber\(\.\.\.args\)/);
});

// Preview deployment regression coverage
test("v1.9 preview literal getElementById references resolve to preview DOM elements", () => {
  const previewScript = extractInlineScripts(preview19Html)
    .find((script) => script.includes("const SG_FRS_2023_DATA"));
  assert.ok(previewScript, "v1.9 preview application script must exist");
  const pageIds = new Set([...preview19Html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]));
  const referencedIds = new Set([...previewScript.matchAll(/getElementById\(["']([^"']+)["']\)/g)].map(match => match[1]));
  const dynamicIds = new Set(["calculationErrorBanner"]);
  const missing = [...referencedIds].filter(id => !pageIds.has(id) && !dynamicIds.has(id));
  assert.deepEqual(missing, []);
});


test("v1.9 development preview is isolated from the released application", () => {
  assert.match(preview19Html, /const APP_VERSION = "v1\.9-dev PREVIEW"/);
  assert.match(preview19Html, /<div class="subtitle">v1\.9-dev PREVIEW/);
  assert.match(preview19Html, /Independent, unofficial clinical decision-support tool/);
  assert.match(preview19Html, /<meta name="robots" content="noindex, nofollow"/);
  assert.match(preview19Sw, /const CACHE_NAME = "sg-frs-preview-v1\.9-24"/);
  assert.match(preview19Manifest.description, /Development preview only/);
  assert.match(preview19Manifest.scope, /^\.\//);
  assert.ok(html.includes('const APP_VERSION = "v2.0.1"'));
});


test("v1.9 preview uses treatment-aware LDL-first FH routing", () => {
  const conditions = preview19Html.indexOf('id="screeningCard"');
  const ldl = preview19Html.indexOf('id="ldlCard"');
  const fh = preview19Html.indexOf('id="severeLdlCard"');
  const sgfrs = preview19Html.indexOf('id="partABanner"');
  const recommendation = preview19Html.indexOf('id="rxCard"');
  const currentTherapy = preview19Html.indexOf('id="currentTherapyCard"');
  assert.ok(conditions < ldl && ldl < fh && fh < sgfrs && sgfrs < recommendation && recommendation < currentTherapy);
  assert.doesNotMatch(preview19Html, /id="openUntreatedLdlBtn"/);
  assert.match(preview19Html, /previousLdlPanel\) previousLdlPanel\.hidden = !\(valid && \(ldlTreatmentStatus === "treated" \|\| historicalLdlExpanded\)\)/);
  assert.match(preview19Html, /const currentUntreatedSevere = ldlTreatmentStatus === "untreated"/);
  assert.match(preview19Html, /const untreated = historicalValue !== null/);
  assert.match(preview19Html, /therapyCard\.hidden = ldlTreatmentStatus !== "treated"/);
  assert.doesNotMatch(preview19Html, /ascvdPartANote/);
});





test("v1.9 preview keeps CrCl available for existing rosuvastatin and checks its current dose", () => {
  const previewScript = extractInlineScripts(preview19Html)
    .find((script) => script.includes("const SG_FRS_2023_DATA"));
  assert.ok(previewScript, "v1.9 preview application script must exist");
  assert.match(previewScript, /const interactionDrug = drug \|\| \(hasCurrentRegimenStatin \? currentRegimenStatin : ""\)/);
  assert.match(previewScript, /renalBox\.hidden = !drug && !hasCurrentRegimenStatin/);
  assert.match(previewScript, /Current rosuvastatin regimen/);
  assert.match(previewScript, /Current pitavastatin regimen/);
  assert.match(previewScript, /Current lovastatin regimen/);
  assert.match(previewScript, /CrCl is &lt;30 mL\/min/);
  assert.match(previewScript, /CrCl 30–59 mL\/min, do not exceed 20 mg\/day/);
});


test("v1.9 preview groups recommendations and medication safety in one progressive workflow panel", () => {
  assert.match(preview19Html, /id="clinicalWorkflowPanel" hidden aria-label="Clinical recommendation and medication safety"/);
  assert.match(preview19Html, /workflow-panel-heading">Clinical recommendation &amp; treatment plan/);
  assert.match(preview19Html, /<a href="#clinicalWorkflowPanel" id="workflowPlanJump">6 · Plan &amp; safety<\/a>/);
  const previewScript = extractInlineScripts(preview19Html)
    .find((script) => script.includes("const SG_FRS_2023_DATA"));
  assert.match(previewScript, /function updateClinicalWorkflowPanelVisibility\(\)/);
  assert.match(previewScript, /panel\.hidden = !hasVisibleSection/);
});



test("current app places MOH GAC prompt with the recommendation and keeps the panel visible for it", () => {
  assert.ok(html.indexOf('workflow-panel-intro') < html.indexOf('id="ldlFhAlert"'));
  assert.ok(html.indexOf('id="fhHistoricalGacVerified"') < html.indexOf('id="ldlFhAlert"'));
  assert.ok(inlineScript.includes("panel.hidden = false"));
  assert.ok(html.includes('id="ldlFhAlert"'));
  assert.ok(html.includes('id="clinicalWorkflowPending"'));
});

test("v1.9 preview places detailed clinical recommendations after medication and dose options", () => {
  const rx = preview19Html.indexOf('id="rxCard"');
  const target = preview19Html.indexOf('id="rxTarget"', rx);
  const top = preview19Html.indexOf('id="clinicalRecommendationTop"', rx);
  const dose = preview19Html.indexOf('id="treatmentDoseCard"');
  const bottom = preview19Html.indexOf('id="clinicalRecommendationBottom"');
  const tg = preview19Html.indexOf('id="triglycerideCard"');
  assert.ok(rx >= 0 && target > rx && top > target);
  assert.ok(dose > top && bottom > dose && tg > bottom);
  assert.doesNotMatch(preview19Html, /id="rxBullets"/);
  assert.match(preview19Html, /OPTIONAL · SEPARATE COMPONENT[\s\S]*?<h2>Triglyceride assessment<\/h2>/);
  assert.match(preview19Html, /7 · TG \(optional\)/);
  const previewScript = extractInlineScripts(preview19Html)
    .find((script) => script.includes("const SG_FRS_2023_DATA"));
  assert.match(previewScript, /const recommendationReady = Boolean\(state\.excl\.ascvd \|\| isFH \|\| state\.excl\.dm/);
  assert.match(previewScript, /topRecommendations\.hidden = true/);
  assert.match(previewScript, /bottomRecommendations\.hidden = !recommendationReady/);
  assert.doesNotMatch(previewScript, /bullets\.push\(renal\.html\)/);
  assert.doesNotMatch(previewScript, /rosuvastatin-specific limits are shown above/);
});


// Release-specific assertions must track the APP_VERSION declared by the candidate HTML.
test("v2.0.0 keeps historical LDL accessible and suppresses empty renal guidance", () => {
  const status = html.indexOf('id="ldlTreatmentStatus"');
  const statusGroup = html.indexOf('id="ldlTreatmentStatusGroup"', status);
  const historical = html.indexOf('id="previousUntreatedLdlPanel"');
  const fhBanner = html.indexOf('id="fhScreenBanner"', status);
  assert.ok(status >= 0 && statusGroup > status && historical > statusGroup && historical < fhBanner);
  assert.match(inlineScript, /previousLdlPanel\.hidden = view\.previousUntreatedLdlPanelHidden/);
  assert.match(inlineScript, /renalBox\.hidden = !renalHtml\.trim\(\)/);
  assert.match(html, /const APP_VERSION = "v2\.0\.1"/);
  assert.match(sw, /sg-frs-2023-v\d+/);
});


test("v2.0.0 has one gated historical LDL control set and no historical checkboxes beside current LDL", () => {
  for (const id of ["fhUntreatedLdl", "fhHistoricalGacVerified", "previousUntreatedLdlPanel"]) {
    assert.equal((html.match(new RegExp('id="' + id + '"', "g")) || []).length, 1, id + " must appear exactly once");
  }
  assert.doesNotMatch(html, /id="fhHistoricalUntreated"/);
  const ldlCardStart = html.indexOf('id="ldlCard"');
  const statusStart = html.indexOf('id="ldlTreatmentStatus"');
  const historicalStart = html.indexOf('id="previousUntreatedLdlPanel"');
  const currentInput = html.indexOf('id="ldlInput"', ldlCardStart);
  const currentInputEnd = html.indexOf('id="ldlError"', currentInput);
  assert.ok(currentInput >= 0 && currentInputEnd > currentInput && currentInputEnd < statusStart);
  const currentEntry = html.slice(currentInput, statusStart);
  assert.ok(!currentEntry.includes('fhHistoricalUntreated'));
  assert.ok(!currentEntry.includes('fhHistoricalGacVerified'));
  assert.ok(historicalStart > statusStart);
});

test("v2.0.0 does not display default SG-FRS component points before the full score is ready", () => {
  for (const id of ["agePtsPill", "tcPtsPill", "hdlPtsPill", "smokePtsPill", "sbpPtsPill"]) {
    const match = html.match(new RegExp('<span class="pt-pill" id="' + id + '">([^<]*)</span>'));
    assert.ok(match, id + " must exist");
    assert.equal(match[1], "—", id + " must start neutral");
  }
  assert.match(inlineScript, /const pointDisplay = scoreReady \? fmtPts : \(\) => "—"/);
  assert.match(inlineScript, /document\.getElementById\("tcPtsPill"\)\.textContent = pointDisplay\(tcPts\)/);
  assert.match(inlineScript, /document\.getElementById\("sbpPtsPill"\)\.textContent = pointDisplay\(sbpPts\)/);
  assert.match(sw, /sg-frs-2023-v\d+/);
});


test("browser and installed-app icons expose raster fallbacks and SVG artwork", () => {
  assert.ok(html.includes('rel="icon" type="image/svg+xml" href="./favicon.svg?v=2.0.1" sizes="any"'));
  assert.ok(html.includes('rel="icon" type="image/png" href="./favicon-48.png?v=2.0.1" sizes="48x48"'));
  assert.ok(html.includes('rel="apple-touch-icon" href="./apple-touch-icon.png?v=2.0.1"'));
  assert.ok(html.includes('<link rel="manifest" href="./manifest.json?v=2.0.1" />'));
  assert.match(deployWorkflow, /rsvg-convert -w 180 -h 180 icon\.svg > _site\/apple-touch-icon\.png/);
  assert.match(deployWorkflow, /rsvg-convert -w 512 -h 512 icon-maskable\.svg > _site\/icon-maskable-512\.png/);
  const currentCacheName = sw.match(/const CACHE_NAME = "(sg-frs-2023-v\d+)"/)?.[1];
  const previousCacheName = sw.match(/Previous cache namespace retired by this update: (sg-frs-2023-v\d+)/)?.[1];
  const cacheVersion = name => Number(name?.match(/-v(\d+)$/)?.[1]);
  assert.ok(currentCacheName, "service worker must declare its current cache namespace");
  assert.ok(previousCacheName, "service worker must declare its retired cache namespace");
  assert.equal(cacheVersion(currentCacheName), cacheVersion(previousCacheName) + 1,
    "service-worker cache version must increment exactly once");
  for (const asset of ["favicon-48.png", "favicon.ico", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"]) {
    assert.ok(sw.includes("./" + asset + "?v=2.0.1"), asset + " must be cacheable on demand");
  }
});


test("current-regimen optimiser respects ACE interaction caps, avoid advice and non-cap cautions", () => {
  function runCase({ statin, dose, medicines = [], maxDoseMg = null, blocked = false, notes = [], ezetimibe = false, tgFibrate = false, treatmentPill = "Moderate intensity", crcl = 90, crclBand = "ge60" }) {
    const elements = {
      ldlDecisionCard: { hidden: true },
      ldlDecisionOutput: { innerHTML: "" },
      ldlDecisionPill: { textContent: "" },
      currentTherapyCard: { hidden: true },
      currentStatin: { value: statin },
      currentStatinDose: { value: dose + " mg" },
      currentEzetimibe: { checked: ezetimibe },
      currentHighIntensityNotTolerated: { checked: false },
      tgStartFibrate: { checked: tgFibrate },
      currentTherapyPrompt: { textContent: "" },
      treatmentOptionsCard: { hidden: true },
      treatmentStrategyOutput: { innerHTML: "" }
    };
    const { functions } = loadFunctions(["updateLdlTreatmentDecision"], {
      document: {
        getElementById: (id) => elements[id] || { value: "", checked: false, hidden: false, innerHTML: "", textContent: "" },
        querySelectorAll: (selector) => selector === "#interactionMedicines input:checked" ? medicines.map((value) => ({ value })) : []
      },
      state: { crclBand, crcl },
      ldlTreatmentStatus: "treated",
      currentTherapyDuration: "adequate",
      getStatinInteractionDoseRule: (drug, selectedMedicines) =>
        tgFibrate && drug === "rosuvastatin" && selectedMedicines.includes("fenofibrate")
          ? { blocked: false, maxDoseMg: 10, notes: ["Fenofibrate co-administration: maximum rosuvastatin 10 mg daily."] }
          : ({ blocked, maxDoseMg, notes })
    });
    functions.updateLdlTreatmentDecision(4.2, 2.6, "SG-FRS 10–20%", false, treatmentPill);
    return elements;
  }

  const lovastatinAt20 = runCase({
    statin: "lovastatin",
    dose: 20,
    medicines: ["amlodipine"],
    notes: ["Monitor signs and symptoms of myopathy; consider limiting lovastatin to 20 mg daily."]
  });
  assert.match(lovastatinAt20.ldlDecisionOutput.innerHTML, /consider limiting lovastatin to 20 mg daily/i);
  assert.match(lovastatinAt20.ldlDecisionOutput.innerHTML, /not a formal dose cap/i);
  assert.match(lovastatinAt20.treatmentStrategyOutput.innerHTML, /alternative statin or add-on therapy/i);

  const lovastatinAt10 = runCase({
    statin: "lovastatin",
    dose: 10,
    medicines: ["amlodipine"],
    notes: ["Monitor signs and symptoms of myopathy; consider limiting lovastatin to 20 mg daily."]
  });
  assert.match(lovastatinAt10.treatmentStrategyOutput.innerHTML, /increasing lovastatin from 10 mg to 20 mg/i);
  const atorvastatinWithVerapamil = runCase({
    statin: "atorvastatin",
    dose: 20,
    medicines: ["verapamil"],
    notes: ["Consider lower doses of atorvastatin and monitor for myopathy."]
  });
  assert.match(atorvastatinWithVerapamil.ldlDecisionOutput.innerHTML, /ACE interaction caution/i);
  assert.match(atorvastatinWithVerapamil.treatmentStrategyOutput.innerHTML, /Review the selected interaction/i);

  const atorvastatinWithGemfibrozil = runCase({
    statin: "atorvastatin",
    dose: 20,
    medicines: ["gemfibrozil"],
    notes: ["Avoid the combination where possible; if gemfibrozil is essential, rosuvastatin 10 mg daily may be considered."]
  });
  assert.match(atorvastatinWithGemfibrozil.ldlDecisionOutput.innerHTML, /advises avoiding this combination where possible/i);
  assert.match(atorvastatinWithGemfibrozil.treatmentStrategyOutput.innerHTML, /alternative statin or add-on therapy/i);


  const simvastatinAt20WithEzetimibe = runCase({
    statin: "simvastatin",
    dose: 20,
    ezetimibe: true
  });
  assert.match(simvastatinAt20WithEzetimibe.ldlDecisionOutput.innerHTML, /ACE conditional caution/i);
  assert.match(simvastatinAt20WithEzetimibe.ldlDecisionOutput.innerHTML, /eGFR is not captured here/i);
  assert.match(simvastatinAt20WithEzetimibe.ldlDecisionOutput.innerHTML, /not a hard dose cap/i);
  assert.match(simvastatinAt20WithEzetimibe.treatmentStrategyOutput.innerHTML, /Confirm eGFR/i);
  assert.doesNotMatch(simvastatinAt20WithEzetimibe.treatmentStrategyOutput.innerHTML, /increase simvastatin/i);

  const simvastatinAt10WithEzetimibe = runCase({
    statin: "simvastatin",
    dose: 10,
    ezetimibe: true
  });
  assert.match(simvastatinAt10WithEzetimibe.treatmentStrategyOutput.innerHTML, /Ezetimibe is already in use.*optimising the current statin to the maximally tolerated/i);

  const simvastatinAt20 = runCase({
    statin: "simvastatin",
    dose: 20,
    medicines: ["amlodipine"],
    maxDoseMg: 20,
    notes: ["Do not exceed simvastatin 20 mg daily with amlodipine."]
  });
  assert.match(simvastatinAt20.treatmentStrategyOutput.innerHTML, /ezetimibe/i);
  assert.doesNotMatch(simvastatinAt20.treatmentStrategyOutput.innerHTML, /increase simvastatin/i);

  const simvastatinAt40 = runCase({
    statin: "simvastatin",
    dose: 40,
    medicines: ["amlodipine"],
    maxDoseMg: 20,
    notes: ["Do not exceed simvastatin 20 mg daily with amlodipine."]
  });
  assert.match(simvastatinAt40.ldlDecisionOutput.innerHTML, /exceeds an ACE interaction-specific maximum of 20 mg\/day/i);

  const blockedCombination = runCase({
    statin: "simvastatin",
    dose: 20,
    medicines: ["clarithromycin"],
    blocked: true,
    notes: ["Avoid concomitant use; temporarily withhold simvastatin while clarithromycin is used."]
  });
  assert.match(blockedCombination.ldlDecisionOutput.innerHTML, /ACE interaction review required/i);

  const highIntensityRosuvastatinCapped = runCase({
    statin: "rosuvastatin",
    dose: 5,
    medicines: ["gemfibrozil"],
    maxDoseMg: 10,
    notes: ["Avoid the combination where possible; if gemfibrozil is essential, rosuvastatin 10 mg daily may be considered."],
    treatmentPill: "High-intensity statin"
  });
  assert.match(highIntensityRosuvastatinCapped.treatmentStrategyOutput.innerHTML, /alternative high-intensity statin/i);
  assert.doesNotMatch(highIntensityRosuvastatinCapped.treatmentStrategyOutput.innerHTML, /rosuvastatin to 20 mg/i);

  const rosuvastatin20WithTgFenofibrate = runCase({
    statin: "rosuvastatin", dose: 20, tgFibrate: true
  });
  assert.match(rosuvastatin20WithTgFenofibrate.ldlDecisionOutput.innerHTML, /DOSE LIMIT EXCEEDED.*10 mg\/day/i,
    "TG-selected fenofibrate must constrain the recorded current rosuvastatin regimen without a duplicate interaction checkbox");
  const pravastatinAt10 = runCase({ statin: "pravastatin", dose: 10 });
  assert.match(pravastatinAt10.treatmentStrategyOutput.innerHTML, /increasing pravastatin from 10 mg to 40 mg/i);
  assert.doesNotMatch(pravastatinAt10.treatmentStrategyOutput.innerHTML, /20 mg/i);

  const pravastatinAt40 = runCase({ statin: "pravastatin", dose: 40 });
  assert.match(pravastatinAt40.treatmentStrategyOutput.innerHTML, /ezetimibe/i);
  assert.doesNotMatch(pravastatinAt40.treatmentStrategyOutput.innerHTML, /pravastatin to 80 mg/i);

  const pitavastatinAt4Crcl30 = runCase({
    statin: "pitavastatin",
    dose: 4,
    crcl: 30,
    crclBand: "30to59"
  });
  assert.match(pitavastatinAt4Crcl30.ldlDecisionOutput.innerHTML, /pitavastatin dose exceeds the ACE renal maximum/i);
  assert.match(pitavastatinAt4Crcl30.treatmentStrategyOutput.innerHTML, /above 2 mg\/day at this CrCl/i);

  const pitavastatinAt1Crcl60 = runCase({
    statin: "pitavastatin",
    dose: 1,
    crcl: 60,
    crclBand: "ge60"
  });
  assert.match(pitavastatinAt1Crcl60.treatmentStrategyOutput.innerHTML, /increasing pitavastatin from 1 mg to 2 mg/i);

  const pravastatinAt80 = runCase({ statin: "pravastatin", dose: 80 });
  assert.match(pravastatinAt80.ldlDecisionOutput.innerHTML, /above this tool's routine dose ceiling/i);

  assert.match(statinRenalDoseSelectorModule, /drug === "pravastatin"[\s\S]*?renal starting dose only if moderate-to-severe impairment is clinically established/);
  assert.match(inlineScript, /If moderate-to-severe renal impairment is clinically established, use 10 mg once daily initially[\s\S]*?do not infer this impairment category from CrCl alone/);
  assert.match(inlineScript, /Table 2 lists 10–40 mg\/day, although Table 1 lists 40–80 mg as moderate-intensity/);


  const listenerStart = inlineScript.indexOf('document.querySelectorAll("#interactionMedicines input")');
  const listenerEnd = inlineScript.indexOf('bindSeg("sexGroup"', listenerStart);
  const interactionChangeHandler = inlineScript.slice(listenerStart, listenerEnd);
  assert.match(interactionChangeHandler, /render\(\)/);
  assert.doesNotMatch(interactionChangeHandler, /renderUnsafe\(\)/);
  assert.match(inlineScript, /function render\(\)\s*\{\s*try\s*\{[\s\S]*?renderUnsafe\(\)/);
});


test("current regimen capture includes low-dose simvastatin from the Singapore registered range", () => {
  const elements = {
    currentStatin: { value: "simvastatin" },
    currentStatinDoseWrap: { hidden: true },
    currentStatinDose: { innerHTML: "", value: "" }
  };
  const { functions } = loadFunctions(["updateCurrentStatinDoseOptions"], {
    document: { getElementById: id => elements[id] }
  });
  functions.updateCurrentStatinDoseOptions();
  assert.match(elements.currentStatinDose.innerHTML, /<option value="5 mg">5 mg<\/option>/);
});

test("pravastatin 80 mg is recordable only with an explicit out-of-range warning", () => {
  const elements = {
    currentStatin: { value: "pravastatin" },
    currentStatinDoseWrap: { hidden: true },
    currentStatinDose: { innerHTML: "", value: "" }
  };
  const { functions } = loadFunctions(["updateCurrentStatinDoseOptions"], {
    document: { getElementById: (id) => elements[id] }
  });
  functions.updateCurrentStatinDoseOptions();
  assert.match(elements.currentStatinDose.innerHTML, /80 mg \(outside ACE Supplement 1 listed dose range; verify\)/);
  assert.match(currentStatinDoseOptionsModule, /pravastatin: Object\.freeze\(\["10 mg", "20 mg", "40 mg"/);
});


test("share modal exposes an embedded offline SVG QR code and native/copy sharing without patient data", () => {
  assert.match(html, /id="shareAppBtn"/);
  assert.match(html, /<dialog class="share-modal" id="shareModal"/);
  assert.match(html, /<svg[^>]*id="shareQrCode"[^>]*role="img"/);
  assert.match(html, /aria-label="QR code linking to the SG-FRS-2023 clinical calculator"/);
  assert.doesNotMatch(html, /shareQrImage|shareQrError|api\.qrserver\.com/);
  assert.match(html, /const appUrl = "https:\/\/stoneaaronstone\.github\.io\/sg-frs-2023\//);
  assert.match(html, /navigator\.share\(\{ title: "SG-FRS-2023 Clinical Calculator"/);
  assert.match(html, /navigator\.clipboard\.writeText\(appUrl\)/);
  assert.match(html, /contains only this public app URL/);
  assert.match(html, /QR code is embedded in the app and works offline/);
});


test("Cloudflare Web Analytics beacon is configured and disclosed without clinical telemetry", () => {
  assert.match(html, /<script type='module' src='https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js' data-cf-beacon='\{"token": "f7db4d73c73c4662971c71f769b861ef"\}'><\/script>/);
  assert.match(privacyHtml, /Cloudflare Web Analytics/);
  assert.match(privacyHtml, /does not use cookies or local storage for analytics/i);
  assert.match(privacyHtml, /does not transmit.*clinical values|not configured to transmit calculator inputs/i);
  assert.match(privacyHtml, /cloudflareinsights\.com/);
});


test("Cockcroft-Gault weight and SCr edits invalidate applied CrCl only on commit", () => {
  assert.match(inlineScript, /\["cgWeight", "cgScr"\]\.forEach\(\(id\) => \{\s*document\.getElementById\(id\)\.addEventListener\("change", invalidateAppliedCrclForCalculatorChange\);\s*\}\);/);
  assert.doesNotMatch(inlineScript, /\["cgWeight", "cgScr"\]\.forEach\(\(id\) => \{\s*document\.getElementById\(id\)\.addEventListener\("input", invalidateAppliedCrclForCalculatorChange\)/);
});

test("dialysis toggle delegates CKD ownership transitions to the pure resolver", () => {
  assert.match(inlineScript, /let dialysisAutoSetCkd = false/);
  assert.match(inlineScript, /DialysisCkdState\.resolveDialysisCkdTransition\(/);
  assert.match(inlineScript, /ckdControl\.checked = transition\.ckdSelected/);
  assert.match(inlineScript, /if \(transition\.fhRiskCkdValue !== null\)[\s\S]*?fhRiskCkd/);
  assert.match(inlineScript, /dialysisAutoSetCkd = false;[\s\S]*?resetBtn/);
});

test("demographic changes clear invalid manually entered CrCl text", () => {
  assert.match(inlineScript, /const hasUnappliedInvalidManualInput = Boolean\([\s\S]*?manualInput\.value\.trim\(\)[\s\S]*?state\.crclSource === null[\s\S]*?!Number\.isFinite\(state\.crcl\)/);
  assert.match(crclStateTransitionsModule, /current\.crclSource === "manual"[\s\S]*?input\.hasUnappliedInvalidManualInput/);
});

test("service-worker cache fallback timer is cancelled when superseded or resolved", () => {
  assert.match(inlineScript, /let swStatusFallbackTimer = null/);
  assert.match(inlineScript, /clearTimeout\(swStatusFallbackTimer\)/);
  assert.match(inlineScript, /swStatusFallbackTimer = setTimeout\(/);
  assert.match(inlineScript, /if \(swStatusFallbackTimer\) \{\s*clearTimeout\(swStatusFallbackTimer\);\s*swStatusFallbackTimer = null;\s*\}\s*lastShellMeta = data/);
});

test("patient age and biological sex are presented separately from high-risk conditions", () => {
  const demographicsStart = html.indexOf('id="patientDemographicsCard"');
  const highRiskStart = html.indexOf('id="screeningCard"');
  assert.ok(demographicsStart >= 0 && demographicsStart < highRiskStart,
    "patient demographics must appear before the high-risk conditions card");
  const demographicsEnd = html.indexOf("</section>", demographicsStart);
  const demographicsMarkup = html.slice(demographicsStart, demographicsEnd);
  const highRiskMarkup = html.slice(highRiskStart, html.indexOf("</section>", highRiskStart));
  assert.match(demographicsMarkup, /id="sharedCurrentAge"/);
  assert.match(demographicsMarkup, /id="sexGroup"/);
  assert.match(demographicsMarkup, /id="ethnicityGroup"/);
  assert.match(demographicsMarkup, /Current patient age \(years; used for FH target and SG-FRS age band\)/);
  assert.match(demographicsMarkup, /Biological sex \(also used for Cockcroft–Gault\)/);
  assert.match(demographicsMarkup, /Ethnicity/);
  assert.match(stylesheet, /\.demographics-card\s*\{[^}]*border-left:\s*4px solid var\(--accent\)/, "the demographics card must have a distinct visual marker");
  assert.doesNotMatch(highRiskMarkup, /id="sharedCurrentAge"|id="sexGroup"|id="ethnicityGroup"/);
  assert.match(html, /href="#patientDemographicsCard">Patient details/);
  assert.match(inlineScript, /Select biological sex in the Patient demographics section/);
});


test("over-ceiling current statin dose exposes the safety review options card", () => {
  const elements = {
    ldlDecisionCard: { hidden: true }, ldlDecisionOutput: { innerHTML: "" },
    ldlDecisionPill: { textContent: "" }, currentTherapyCard: { hidden: true },
    currentStatin: { value: "rosuvastatin" }, currentStatinDose: { value: "40 mg" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
    currentTherapyPrompt: { textContent: "" }, treatmentOptionsCard: { hidden: true },
    treatmentStrategyOutput: { innerHTML: "" }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], {
    document: { getElementById: id => elements[id] || { value: "", checked: false, hidden: false, innerHTML: "", textContent: "" }, querySelectorAll: () => [] },
    state: { crcl: 45, crclBand: "30to59" },
    ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate",
    getStatinInteractionDoseRule: () => ({ blocked: false, maxDoseMg: null, notes: [] })
  });
  functions.updateLdlTreatmentDecision(4.2, 2.6, "SG-FRS 10–20%", false, "High-intensity statin");
  assert.equal(elements.treatmentOptionsCard.hidden, false);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /Safety review required/);
});

test("copy action commits focused CrCl-demographic edits before refreshing the summary", () => {
  const copyStart = inlineScript.indexOf('document.getElementById("copyBtn").addEventListener("click"');
  const copyEnd = inlineScript.indexOf("initialiseShareModal", copyStart);
  const copySource = inlineScript.slice(copyStart, copyEnd);
  assert.match(copySource, /const activeInput = document\.activeElement/);
  assert.match(copySource, /\["sharedCurrentAge", "cgWeight", "cgScr"\]\.includes\(activeInput\.id\)/);
  assert.match(copySource, /activeInput\.blur\(\);[\s\S]*?render\(\);[\s\S]*?writeText\(latestSummary\)/);
});

test("triglyceride renal checks use the canonical state CrCl and band", () => {
  const tgStart = inlineScript.indexOf("function updateTriglycerideDecision()");
  const tgEnd = inlineScript.indexOf("function updateCurrentStatinDoseOptions", tgStart);
  const tgSource = inlineScript.slice(tgStart, tgEnd);
  assert.match(tgSource, /const crcl = state\.crcl;\s*const crclBand = state\.crclBand;/);
  assert.doesNotMatch(tgSource, /crclBandFromDecimal\(crclRaw\)/);
});

test("unused severe-LDL locals are absent from renderUnsafe", () => {
  const start = inlineScript.indexOf("function renderUnsafe()");
  const end = inlineScript.indexOf("function render()", start);
  const source = inlineScript.slice(start, end);
  assert.doesNotMatch(source, /severeUntreatedLdlPresent|severeTreatedLdlReview/);
});


test("confirmed-FH target assessment is structurally independent of DLCN disclosure", () => {
  assert.match(inlineScript, /const clinicianConfirmedFH = Boolean\(\s*state\.excl\.fh \|\|\s*document\.getElementById\("fhAssessmentStatus"\)\?\.value === "diagnosed"\s*\);\s*fhExpanded = resolveFhExpanded\(autoTriggered, clinicianConfirmedFH, fhManualOverride, fhExpanded\);/);
  assert.match(progressiveDisclosureViewModelModule, /currentSevereLdl\s*\|\| currentUntreatedSevere\s*\|\| currentTreatedSevere\s*\|\| historicalUntreatedSevere/);
  assert.doesNotMatch(progressiveDisclosureViewModelModule, /clinicianConfirmedFH\s*\|\| currentUntreatedSevere/,
    "clinician-confirmed FH must not automatically trigger Step 3");
  assert.match(html, /<div class="fh-panel" id="dlcnPanel">[\s\S]*?id="fhAssessmentStatus"/);
  assert.match(inlineScript, /setSectionInteractiveHidden\(document\.getElementById\("dlcnPanel"\), disclosure\.fhDiagnosticScoringHidden\)/);
  const dlcnBodyStart = html.indexOf('id="fhAssessmentBody"');
  const targetPanelStart = html.indexOf('id="fhRiskAssessment"');
  const bodyClose = html.indexOf('</div>', html.indexOf('id="fhAssessmentStatus"'));
  assert.ok(dlcnBodyStart < bodyClose && bodyClose < targetPanelStart, "FH target assessment must be outside the collapsible DLCN body");
  assert.match(inlineScript, /setSectionInteractiveHidden\(document\.getElementById\("fhRiskAssessment"\), disclosure\.fhRiskAssessmentHidden\)/);
  assert.match(inlineScript, /fhManualOverride = e\.target\.checked \? false : null/);
  assert.match(inlineScript, /fhManualOverride = status === "diagnosed" \? true : null/);
});

test("new FH clinical triggers override an earlier manual collapse", () => {
  assert.match(inlineScript, /function refreshFhDisclosureForClinicalInput\(\) \{\s*fhManualOverride = null;\s*syncFhExpandedState\(\);\s*\}/);
  assert.equal((inlineScript.match(/refreshFhDisclosureForClinicalInput\(\);/g) || []).length, 4);
  assert.doesNotMatch(inlineScript, /fhExpanded = true;/);
});

test("serum-creatinine unit conversion respects displayed input precision", () => {
  const start = inlineScript.indexOf("function handleCgUnitChange()");
  const end = inlineScript.indexOf("function invalidateAppliedCrclForCalculatorChange()", start);
  const source = inlineScript.slice(start, end);
  assert.match(source, /scrInput\.value = String\(Number\(\(numeric \/ 88\.4\)\.toFixed\(2\)\)\)/);
  assert.match(source, /scrInput\.value = String\(Math\.round\(numeric \* 88\.4\)\)/);
  assert.doesNotMatch(source, /scrInput\.value = String\(numeric \/ 88\.4\)/);
});


test("rosuvastatin 20 mg can be intensified to 40 mg when the renal band permits, with Asian and unassessed-CrCl caveats", () => {
  function evaluate(crcl, crclBand, ethnicity) {
    const elements = {
      currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true },
      ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
      treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
      currentStatin: { value: "rosuvastatin" }, currentStatinDose: { value: "20 mg" },
      currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
      currentTherapyPrompt: { textContent: "" }
    };
    const { functions } = loadFunctions(["updateLdlTreatmentDecision"], {
      ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate",
      state: { crcl, crclBand, crclExact: null, ethnicity },
      document: { getElementById: id => elements[id], querySelectorAll: () => [] },
      getStatinInteractionDoseRule: () => ({ blocked: false, maxDoseMg: null, notes: [] })
    });
    functions.updateLdlTreatmentDecision(3.0, 1.8, "ASCVD", false, "High-intensity");
    return elements;
  }
  const unassessedAsian = evaluate(null, null, "Chinese");
  assert.match(unassessedAsian.treatmentStrategyOutput.innerHTML, /increasing rosuvastatin from 20 mg to 40 mg/i);
  assert.match(unassessedAsian.treatmentStrategyOutput.innerHTML, /Asian-patient caution/);
  assert.match(unassessedAsian.treatmentStrategyOutput.innerHTML, /CrCl has not been assessed/);
  const adequateRenalNonAsian = evaluate(60, "ge60", "Other");
  assert.match(adequateRenalNonAsian.treatmentStrategyOutput.innerHTML, /increasing rosuvastatin from 20 mg to 40 mg/i);
  assert.doesNotMatch(adequateRenalNonAsian.treatmentStrategyOutput.innerHTML, /Asian-patient caution/);
  const moderateRenal = evaluate(59.9, "30to59", "Chinese");
  assert.doesNotMatch(moderateRenal.treatmentStrategyOutput.innerHTML, /increasing rosuvastatin from 20 mg to 40 mg/i);
  assert.match(moderateRenal.treatmentStrategyOutput.innerHTML, /ezetimibe 10 mg once daily/);
});

test("pitavastatin renal boundaries use exact CrCl fractions in dose selection and optimisation", () => {
  const { functions } = loadFunctions([
    "decimalToFraction",
    "compareFractionToInteger",
    "getPitavastatinCrclBand",
    "pitavastatinDoseOptionsForCrCl"
  ]);
  const band = functions.getPitavastatinCrclBand;
  const doses = functions.pitavastatinDoseOptionsForCrCl;
  assert.equal(band(null), "unassessed");
  assert.equal(band(14.999999999999999, functions.decimalToFraction("14.9999999999999999")), "lt15");
  assert.equal(band(15, functions.decimalToFraction("15")), "15to60");
  assert.equal(band(60, functions.decimalToFraction("60")), "15to60");
  assert.equal(band(60, functions.decimalToFraction("60.000000000000001")), "gt60");
  assert.deepEqual(Array.from(doses(null)), [
    "1 mg once daily", "2 mg once daily", "4 mg once daily (renal status unassessed; verify before prescribing)"
  ]);
  assert.deepEqual(Array.from(doses(15, functions.decimalToFraction("14.9999999999999999"))), [
    "Review eGFR and product information"
  ]);
  assert.deepEqual(Array.from(doses(15, functions.decimalToFraction("15"))), [
    "1 mg once daily", "2 mg once daily"
  ]);
  assert.deepEqual(Array.from(doses(null, null, true)), [
    "1 mg once daily (initial dose; Singapore product information for ESRD receiving haemodialysis)",
    "2 mg once daily (maximum dose; Singapore product information for ESRD receiving haemodialysis)"
  ]);
  assert.deepEqual(Array.from(doses(60, functions.decimalToFraction("60"))), [
    "1 mg once daily", "2 mg once daily"
  ]);
  assert.deepEqual(Array.from(doses(60, functions.decimalToFraction("60.000000000000001"))), [
    "1 mg once daily", "2 mg once daily", "4 mg once daily"
  ]);
  assert.match(inlineScript, /getPitavastatinCrclBand\(renalCrcl, typeof state !== "undefined" \? state\.crclExact : null\)/);
});

test("pitavastatin optimisation honours exact CrCl values when Number rounding crosses 15 and 60", () => {
  function evaluate(crcl, exactRaw, dose) {
    const elements = {
      currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true },
      ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
      treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
      currentStatin: { value: "pitavastatin" }, currentStatinDose: { value: dose + " mg" },
      currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
      currentTherapyPrompt: { textContent: "" }
    };
    const { functions } = loadFunctions(["updateLdlTreatmentDecision"], {
      ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate",
      state: {
        crcl,
        crclBand: crcl < 30 ? "lt30" : crcl < 60 ? "30to59" : "ge60",
        crclExact: functionsFraction(exactRaw)
      },
      document: { getElementById: id => elements[id], querySelectorAll: () => [] }
    });
    functions.updateLdlTreatmentDecision(3.0, 2.6, "CKD", false, "Moderate intensity");
    return elements;
  }
  function functionsFraction(raw) {
    const { functions } = loadFunctions(["decimalToFraction"]);
    return functions.decimalToFraction(raw);
  }

  const justBelow15 = evaluate(15, "14.9999999999999999", 1);
  assert.match(justBelow15.ldlDecisionOutput.innerHTML, /CrCl below 15 mL\/min is outside the ACE Supplement 1 dosing band/i);
  assert.ok(justBelow15.ldlDecisionOutput.innerHTML.includes("no dosing recommendation for eGFR below 15"));
  assert.ok(justBelow15.treatmentStrategyOutput.innerHTML.includes("review-only option"));
  assert.doesNotMatch(justBelow15.treatmentStrategyOutput.innerHTML, /increasing pitavastatin from 1 mg to 2 mg/i);

  const exactly60 = evaluate(60, "60", 2);
  assert.doesNotMatch(exactly60.treatmentStrategyOutput.innerHTML, /increasing pitavastatin from 2 mg to 4 mg/i);

  const justAbove60 = evaluate(60, "60.000000000000001", 2);
  assert.match(justAbove60.treatmentStrategyOutput.innerHTML, /increasing pitavastatin from 2 mg to 4 mg/i);
  const justAbove60At4 = evaluate(60, "60.000000000000001", 4);
  assert.doesNotMatch(justAbove60At4.ldlDecisionOutput.innerHTML, /dose exceeds the ACE renal maximum/i);
  const exactly60At4 = evaluate(60, "60", 4);
  assert.match(exactly60At4.ldlDecisionOutput.innerHTML, /dose exceeds the ACE renal maximum/i);
});

test("known CKD with unassessed CrCl does not block clinician-selected statin optimisation", () => {
  function evaluate(statin, crcl, ckd = true, currentDose = null) {
    const elements = {
      currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true },
      ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
      treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
      currentStatin: { value: statin }, currentStatinDose: { value: currentDose || (statin === "rosuvastatin" ? "10 mg" : "20 mg") },
      currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
      currentTherapyPrompt: { textContent: "" }
    };
    const clinicalState = { crcl, crclBand: null, crclExact: null, excl: { ckd } };
    const { functions } = loadFunctions(["updateLdlTreatmentDecision"], {
      ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate",
      state: clinicalState,
      document: { getElementById: id => elements[id], querySelectorAll: () => [] }
    });
    functions.updateLdlTreatmentDecision(3.0, 2.6, "CKD", false, "Moderate intensity");
    return elements;
  }
  for (const statin of ["rosuvastatin", "lovastatin", "pravastatin"]) {
    const missing = evaluate(statin, null);
    assert.doesNotMatch(missing.ldlDecisionOutput.innerHTML, /Known CKD with renal function not assessed/);
    assert.doesNotMatch(missing.treatmentStrategyOutput.innerHTML, /Do not use the automatic dose-optimisation pathway/);
    assert.ok(missing.treatmentStrategyOutput.innerHTML.length > 0, statin + " should retain an optimisation recommendation");
    const invalid = evaluate(statin, NaN);
    assert.doesNotMatch(invalid.ldlDecisionOutput.innerHTML, /Known CKD with renal function not assessed/);
    assert.ok(invalid.treatmentStrategyOutput.innerHTML.length > 0);
  }
  const unverifiedHighDose = evaluate("rosuvastatin", null, false, "40 mg");
  assert.doesNotMatch(unverifiedHighDose.ldlDecisionOutput.innerHTML, /Renal eligibility for the current dose is not established/);
  assert.ok(unverifiedHighDose.treatmentStrategyOutput.innerHTML.length > 0);
});
test("pitavastatin optimisation remains available when CrCl is unassessed, with a caveat", () => {
  const elements = {
    currentTherapyCard: { hidden: true }, ldlDecisionCard: { hidden: true },
    ldlDecisionOutput: { innerHTML: "" }, ldlDecisionPill: { textContent: "" },
    treatmentOptionsCard: { hidden: true }, treatmentStrategyOutput: { innerHTML: "" },
    currentStatin: { value: "pitavastatin" }, currentStatinDose: { value: "2 mg" },
    currentEzetimibe: { checked: false }, currentHighIntensityNotTolerated: { checked: false },
    currentTherapyPrompt: { textContent: "" }
  };
  const clinicalState = { crcl: null, crclBand: null, crclExact: null };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], {
    ldlTreatmentStatus: "treated", currentTherapyDuration: "adequate",
    state: clinicalState,
    document: { getElementById: id => elements[id], querySelectorAll: () => [] }
  });
  functions.updateLdlTreatmentDecision(3.0, 2.6, "CKD", false, "Moderate intensity");
  assert.doesNotMatch(elements.ldlDecisionOutput.innerHTML, /Verify renal function before pitavastatin titration/);
  assert.match(elements.ldlDecisionOutput.innerHTML, /CrCl has not been entered, so renal-dose adjustment has not been assessed/);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /increasing pitavastatin from 2 mg to 4 mg/i);
  clinicalState.crcl = NaN;
  clinicalState.crclBand = null;
  clinicalState.crclExact = null;
  elements.ldlDecisionOutput.innerHTML = "";
  elements.treatmentStrategyOutput.innerHTML = "";
  functions.updateLdlTreatmentDecision(3.0, 2.6, "CKD", false, "Moderate intensity");
  assert.doesNotMatch(elements.ldlDecisionOutput.innerHTML, /Verify renal function before pitavastatin titration/);
  assert.match(elements.ldlDecisionOutput.innerHTML, /CrCl has not been entered, so renal-dose adjustment has not been assessed/);
});

test("historical LDL-C remains hidden without a valid current LDL-C marked treated, even when FH assessment is open", () => {
  function evaluate(fhExpanded, currentLdl = "", status = "") {
    const elements = {
      ldlInput: { value: currentLdl },
      ldlTreatmentStatus: { hidden: true },
      previousUntreatedLdlPanel: { hidden: true, dataset: {} },
      historicalLdlToggleBtn: { hidden: true },
      openFhAssessmentBtn: { hidden: true }
    };
    const { functions } = loadFunctions(["updateLdlWorkflowDisclosure"], {
      document: {
        getElementById: id => elements[id],
        querySelectorAll: () => []
      },
      fhExpanded,
      state: { excl: { fh: false } },
      ldlTreatmentStatus: status,
      currentTherapyDuration: ""
    });
    functions.updateLdlWorkflowDisclosure();
    return elements;
  }
  const closed = evaluate(false);
  assert.equal(closed.openFhAssessmentBtn.hidden, false);
  assert.equal(closed.ldlTreatmentStatus.hidden, true);
  assert.equal(closed.previousUntreatedLdlPanel.hidden, true);

  const open = evaluate(true);
  assert.equal(open.ldlTreatmentStatus.hidden, false);
  assert.equal(open.previousUntreatedLdlPanel.hidden, true);

  const treated = evaluate(false, "3.2", "treated");
  assert.equal(treated.previousUntreatedLdlPanel.hidden, false);
  assert.equal(open.openFhAssessmentBtn.hidden, true);
});

test("out-of-range LDL-C values do not trigger the FH assessment workflow", () => {
  function evaluate(current, historical = "", historicalUntreated = false, status = "treated") {
    const fields = {
      ldlInput: { value: String(current) },
      fhUntreatedLdl: { value: String(historical) },
      fhHistoricalUntreated: { checked: historicalUntreated }
    };
    const { functions } = loadFunctions(["resolveFhExpanded", "syncFhExpandedState"], {
      document: { getElementById: id => fields[id] },
      ldlTreatmentStatus: status,
      state: { excl: { fh: false } },
      fhManualOverride: null,
      deriveDlcNTriggeredFH: () => false,
      fhExpanded: false
    });
    return functions.syncFhExpandedState();
  }
  assert.equal(evaluate("21"), false);
  assert.equal(evaluate("3.0", "21", true), false);
  assert.equal(evaluate("5.0"), true);
  assert.equal(evaluate("5.0", "", false, ""), true,
    "a valid current LDL-C above 4.9 must auto-expand before treatment status is selected");
  assert.equal(evaluate("3.0", "5.2", true), true);
});

test("confirmed FH keeps DLCN closed despite severe LDL while suspected FH still auto-expands", () => {
  function evaluate({ confirmed, currentLdl = "5.0", manualOverride = null }) {
    const fields = {
      ldlInput: { value: currentLdl },
      fhUntreatedLdl: { value: "" },
      fhHistoricalUntreated: { checked: false },
      fhAssessmentStatus: { value: confirmed ? "diagnosed" : "pending" }
    };
    const { functions } = loadFunctions(["resolveFhExpanded", "syncFhExpandedState"], {
      document: { getElementById: id => fields[id] },
      ldlTreatmentStatus: "treated",
      state: { excl: { fh: confirmed } },
      fhManualOverride: manualOverride,
      deriveDlcNTriggeredFH: () => false,
      fhExpanded: false
    });
    return functions.syncFhExpandedState();
  }
  assert.equal(evaluate({ confirmed: true }), false,
    "the High Risk FH checkbox must not automatically expand DLCN even with LDL-C >4.9");
  assert.equal(evaluate({ confirmed: false }), true,
    "severe LDL-C still triggers the suspected-FH assessment");
  assert.equal(evaluate({ confirmed: true, manualOverride: true }), true,
    "the clinician may deliberately open DLCN after confirming FH");
  assert.equal(evaluate({ confirmed: true, manualOverride: false }), false,
    "a deliberate collapse remains respected after confirmation");
});

test("FH assessment state resolver invalidates only a previous negative assessment", () => {
  const context = vm.createContext({});
  vm.runInContext(fhAssessmentStateModule, context);
  const resolve = context.FhAssessmentState.resolveNegativeAssessmentInvalidation;
  assert.equal(resolve("not-diagnosed"), "pending");
  assert.equal(resolve("diagnosed"), "diagnosed");
  assert.equal(resolve("pending"), "pending");
  assert.equal(resolve("unexpected"), "unexpected");
});

test("dialysis CKD state resolver preserves whether CKD was selected independently", () => {
  const context = vm.createContext({});
  vm.runInContext(dialysisCkdStateModule, context);
  const resolve = context.DialysisCkdState.resolveDialysisCkdTransition;

  assert.deepEqual({ ...resolve({
    dialysisSelected: true, ckdSelected: false, dialysisAutoSetCkd: false
  }) }, {
    ckdSelected: true, fhRiskCkdValue: "yes", dialysisAutoSetCkd: true
  });

  assert.deepEqual({ ...resolve({
    dialysisSelected: false, ckdSelected: true, dialysisAutoSetCkd: true
  }) }, {
    ckdSelected: false, fhRiskCkdValue: "", dialysisAutoSetCkd: false
  });

  assert.deepEqual({ ...resolve({
    dialysisSelected: false, ckdSelected: true, dialysisAutoSetCkd: false
  }) }, {
    ckdSelected: true, fhRiskCkdValue: null, dialysisAutoSetCkd: false
  });

  assert.deepEqual({ ...resolve({
    dialysisSelected: true, ckdSelected: true, dialysisAutoSetCkd: false
  }) }, {
    ckdSelected: true, fhRiskCkdValue: "yes", dialysisAutoSetCkd: false
  });
});

test("dialysis CKD state module loads before the app and is precached", () => {
  assert.ok(html.indexOf('src="./src/dialysis-ckd-state.js"') < html.indexOf('let dialysisAutoSetCkd = false'));
  assert.match(dialysisCkdStateModule, /root\.DialysisCkdState = Object\.freeze/);
  assert.ok(sw.includes('"./src/dialysis-ckd-state.js"'));
  assert.ok(sw.indexOf('const STATIC_ASSET_URLS') < sw.indexOf('"./src/dialysis-ckd-state.js"', sw.indexOf('const STATIC_ASSET_URLS')));
});

test("negative FH assessment DOM state is invalidated when assessment data changes", () => {
  const status = { value: "not-diagnosed" };
  const { functions } = loadFunctions(["invalidateNegativeFhAssessment"], {
    document: { getElementById: (id) => id === "fhAssessmentStatus" ? status : null }
  });
  functions.invalidateNegativeFhAssessment();
  assert.equal(status.value, "pending");

  status.value = "diagnosed";
  functions.invalidateNegativeFhAssessment();
  assert.equal(status.value, "diagnosed");

  status.value = "pending";
  functions.invalidateNegativeFhAssessment();
  assert.equal(status.value, "pending");
});

test("FH assessment invalidation is wired to all DLCN source inputs", () => {
  assert.match(html, /#ldlTreatmentStatusGroup[\s\S]{0,180}invalidateNegativeFhAssessment\(\)/);
  assert.doesNotMatch(html, /fhHistoricalUntreated/);
  assert.match(html, /\["fhUntreatedLdl", "fhFamily", "fhClinical", "fhPhysical", "fhGenetic"\][\s\S]{0,450}invalidateNegativeFhAssessment\(\)/);
  assert.match(html, /getElementById\("ldlInput"\)\.addEventListener\("input", \(e\) => \{\s*invalidateNegativeFhAssessment\(\)/);
  assert.match(inlineScript, /if \(v > 4\.9\) \{\s*refreshFhDisclosureForClinicalInput\(\);/);
  assert.doesNotMatch(inlineScript, /v > 4\.9 && \(ldlTreatmentStatus === "untreated" \|\| ldlTreatmentStatus === "treated"\)/);
});

test("treated current LDL-C above 4.9 enters severe LDL routing without changing untreated-only DLCN scoring", () => {
  assert.match(html, /const currentSevereLdl = ldl !== null && Number\.isFinite\(ldl\) && ldl > 4\.9/);
  assert.match(html, /const isSevereLdl = currentSevereLdl \|\| \(untreatedLdlForRouting !== null && untreatedLdlForRouting > 4\.9\)/);
  assert.match(ldlFhAlertResolverModule, /const currentUntreated = ldlTreatmentStatus === "untreated"/);
});


test("renal-relevant statin options are not gated by unassessed CrCl and markup has no literal newline escapes", () => {
  assert.match(inlineScript, /CrCl is a clinical safety prompt, not a treatment gate/);
  assert.doesNotMatch(inlineScript, /renalAssessmentRequired/);
  assert.match(inlineScript, /doseSelect\.disabled = Boolean\(drug && \(interactionRule\.blocked \|\| doses\.length === 0\)\)/);
  assert.equal(html.includes('</div>\\n    <div id="crclHostStatin"'), false, "current regimen must not render a literal newline escape");
  assert.equal(html.includes('</div>\\n  <div class="renal-box warn" id="rosuAsianCaution"'), false, "treatment dose section must not render a literal newline escape");
  assert.ok(html.indexOf('id="currentStatinDoseWrap"') < html.indexOf('id="crclHostStatin"'), "current CrCl host follows current statin dose wrap");
  assert.ok(html.indexOf('id="crclHostProposedStatin"') < html.indexOf('id="treatmentDoseCard"'), "proposed CrCl host precedes treatment dose card");
});


test("renal guidance distinguishes unassessed renal function from established impairment", () => {
  assert.match(inlineScript, /dose options remain available without applying renal restrictions/);
  assert.ok(inlineScript.includes('CrCl 30'));
  assert.ok(inlineScript.includes('rosuvastatin as contraindicated'));
  assert.ok(inlineScript.includes('ACE Supplement 1 advises caution'));
  assert.match(inlineScript, /moderate-to-severe renal impairment, the initial dose is 10 mg once daily/);
});


test("dialysis-state transitions invalidate previously entered CrCl", () => {
  const state = { crcl: 48.5, crclBand: "30to59", crclSource: "manual", crclExact: "97/2" };
  const fields = {
    crclInput: { value: "48.5", getAttribute() { return null; }, setAttribute() {}, removeAttribute() {} },
    crclError: { classList: { remove() {} } },
    crclStaleNotice: { hidden: true }
  };
  const { functions } = loadFunctions(["syncAriaInvalid", "syncErrorDescription", "invalidateCrclForDialysisTransition"], {
    state,
    document: { getElementById: (id) => fields[id] || null }
  });
  functions.invalidateCrclForDialysisTransition();
  assert.equal(state.crcl, null);
  assert.equal(state.crclBand, null);
  assert.equal(state.crclSource, null);
  assert.equal(state.crclExact, null);
  assert.equal(fields.crclInput.value, "");
  assert.equal(fields.crclStaleNotice.hidden, false);
  assert.match(inlineScript, /if \(id === "ckdDialysis"\) \{\s*invalidateCrclForDialysisTransition\(\)/);
});

test("Asian rosuvastatin doses above 20 mg retain the caution during dialysis", () => {
  assert.match(inlineScript, /const showRosuAsianCaution = \(proposedRosu40 \|\| currentRegimenRosu40\) &&\s*asianPatientForRosu;/);
  assert.match(inlineScript, /asianCaution\.innerHTML = showRosuAsianCaution\s*\? dialysisDependent\s*\?/);
  assert.match(inlineScript, /Asian-patient high-dose caution in dialysis/);
  assert.match(inlineScript, /currentRegimenRosu40/);
  assert.doesNotMatch(inlineScript, /showRosuAsianCaution = \(proposedRosu40 \|\| currentRegimenRosu40\) &&\s*asianPatientForRosu && !dialysisDependent/);
});
test("exclusion-status resolver preserves precedence, pending FH and dialysis-as-CKD flags", () => {
  const context = vm.createContext({});
  vm.runInContext(exclusionStatusResolverModule, context);
  const resolve = context.ExclusionStatusResolver.resolveExclusionStatus;
  assert.deepEqual(Array.from(resolve({
    ascvdSelected: true, fhSelected: false, fhAssessmentStatus: "pending",
    possibleOrHigherFH: true, diabetesSelected: true, ckdSelected: false, dialysisSelected: true
  }).activeExclusions), ["ASCVD", "FH assessment pending", "DM", "CKD"]);
  assert.deepEqual(Array.from(resolve({
    ascvdSelected: false, fhSelected: false, fhAssessmentStatus: "not-diagnosed",
    possibleOrHigherFH: true, diabetesSelected: false, ckdSelected: false, dialysisSelected: false
  }).activeExclusions), []);
  const diagnosed = resolve({
    ascvdSelected: false, fhSelected: false, fhAssessmentStatus: "diagnosed",
    possibleOrHigherFH: false, diabetesSelected: false, ckdSelected: false, dialysisSelected: false
  });
  assert.equal(diagnosed.clinicianConfirmedFH, true);
  assert.deepEqual(Array.from(diagnosed.activeExclusions), ["FH"]);
  const dialysis = resolve({
    ascvdSelected: false, fhSelected: false, fhAssessmentStatus: "pending",
    possibleOrHigherFH: false, diabetesSelected: false, ckdSelected: false, dialysisSelected: true
  });
  assert.equal(dialysis.ckdPathway, true);
  assert.deepEqual(Array.from(dialysis.activeExclusions), ["CKD"]);
});

test("exclusion-status resolver is loaded before the app and precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/exclusion-status-resolver.js"') < html.indexOf("function renderExclusionStatus("));
  assert.match(exclusionStatusResolverModule, /root\.ExclusionStatusResolver = Object\.freeze/);
  assert.ok(sw.includes('"./src/exclusion-status-resolver.js"'));
  const staticAssetList = sw.split("const STATIC_ASSET_URLS = new Set")[1] || "";
  assert.ok(staticAssetList.includes('"./src/exclusion-status-resolver.js"'));
  assert.match(sw, /const CACHE_NAME = "sg-frs-2023-v\d+"/);
  assert.match(inlineScript, /ExclusionStatusResolver\.resolveExclusionStatus\(/);
});

test("pending possible-or-higher DLCN FH is reflected in the exclusion status without diagnosing FH", () => {
  const elements = {
    ckdDialysis: { checked: false },
    fhAssessmentStatus: { value: "pending" },
    exclStatusPill: { textContent: "" },
    exclusionAlert: { innerHTML: "", textContent: "", classList: { add() {}, remove() {} } },
    ascvdSubtypePrompt: { hidden: true }
  };
  const { functions } = loadFunctions(["renderExclusionStatus"], {
    state: { excl: { ascvd: false, fh: false, dm: false, ckd: false } },
    document: { getElementById: id => elements[id] || null },
    deriveDlcNTriggeredFH: () => true
  });
  functions.renderExclusionStatus(true);
  assert.equal(elements.exclStatusPill.textContent, "Flagged: FH assessment pending");
  assert.match(elements.exclusionAlert.innerHTML, /FH assessment pending/);
  assert.doesNotMatch(elements.exclusionAlert.innerHTML, /diagnosed FH/i);

  elements.fhAssessmentStatus.value = "not-diagnosed";
  functions.renderExclusionStatus(true);
  assert.equal(elements.exclStatusPill.textContent, "Primary Prev. Eligible");

  elements.fhAssessmentStatus.value = "diagnosed";
  functions.renderExclusionStatus(false);
  assert.equal(elements.exclStatusPill.textContent, "Flagged: FH");
});

test("renderUnsafe declares CKD and dialysis routing state in its own scope", () => {
  const renderBody = extractFunction("renderUnsafe");
  assert.match(renderBody, /const dialysisDependent = Boolean\(document\.getElementById\("ckdDialysis"\)\?\.checked\)/);
  assert.match(renderBody, /const ckdPathway = Boolean\(state\.excl\.ckd \|\| dialysisDependent\)/);
  assert.match(renderBody, /else if \(pathway === "CKD"\)/);
});

test("renderUnsafe receives active exclusion flags for the copied clinical summary", () => {
  const renderBody = extractFunction("renderUnsafe");
  const exclusionRenderer = extractFunction("renderExclusionStatus");
  assert.match(renderBody, /const activeExcls = renderExclusionStatus\(fhCandidateFlag\)/);
  assert.match(renderBody, /pathwayFlags: activeExcls\.length \? activeExcls\.join\(", "\) : "None"/);
  assert.match(exclusionRenderer, /return activeExcls/);
});

test("BP range and treatment-status labels share unbold secondary typography", () => {
  assert.ok(html.includes('<label class="bp-control-label" for="sbpSelect">Systolic BP range (mmHg)</label>'));
  assert.ok(html.includes('<div class="bp-control-label" id="bpTreatmentLabel">BP treatment status</div>'));
  assert.match(stylesheet, /\.bp-control-label\s*\{[^}]*font-weight:\s*(?:600|650)/);
});
test("screening disclosures use independent flex rows so expanded items do not stretch adjacent options", () => {
  assert.match(html, /<div class="screening-grid">[\s\S]*?<div class="ascvd-option-group">/);
  assert.match(stylesheet, /\.screening-grid\s*\{[^}]*display:\s*flex;[^}]*flex-wrap:\s*wrap;[^}]*align-items:\s*flex-start/s);
  assert.match(stylesheet, /\.screening-grid > \*\s*\{[^}]*flex:\s*0 0 calc\(50% - 5px\)/);
  assert.match(stylesheet, /\.screening-grid > \.ascvd-option-group\.is-expanded, \.screening-grid > \.dm-option-group\.is-expanded\s*\{[^}]*flex-basis:\s*100%/);
  assert.match(stylesheet, /@media \(max-width: 767px\)[\s\S]*?\.screening-grid > \*\s*\{\s*flex-basis:\s*100%/);
  assert.doesNotMatch(stylesheet, /\.screening-card \.ascvd-option-group\.is-expanded[^}]*grid-column/);
});

test("BP assessment card spans the full desktop risk-input grid", () => {
  assert.match(stylesheet, /\.part-a-grid > \.bp-card\s*\{[^}]*grid-column:\s*1 \/ -1/);
});

test("historical LDL toggle spans the desktop LDL treatment-status grid", () => {
  assert.match(htmlDocument, /id="historicalLdlToggleBtn"/);
  assert.match(stylesheet, /\.ldl-card #previousUntreatedLdlPanel, \.ldl-card #historicalLdlToggleBtn\s*\{\s*grid-column:\s*1 \/ -1;\s*\}/);
  assert.doesNotMatch(stylesheet, /#showHistoricalLdlBtn/,
    "desktop layout must target the current historical LDL toggle ID");
});

test("ASCVD, FH and DM dialysis transitions clear stale proposals for treated and untreated patients", () => {
  for (const pathway of ["ASCVD", "FH", "DM"]) {
    for (const treatmentStatus of ["treated", "untreated"]) {
      const elements = {
        ldlDecisionCard: { hidden: true },
        ldlDecisionOutput: { innerHTML: "" },
        ldlDecisionPill: { textContent: "" },
        currentTherapyCard: { hidden: false },
        treatmentOptionsCard: { hidden: false },
        treatmentStrategyOutput: { innerHTML: "stale strategy" },
        currentStatin: { value: "atorvastatin" },
        currentStatinDose: { value: "40 mg" },
        treatmentMedication: { value: "rosuvastatin" },
        treatmentDose: { value: "40" },
        treatmentDoseCard: { hidden: false },
        rosuAsianCaution: { hidden: false, innerHTML: "stale Asian caution" },
        selectedTreatmentSummary: { hidden: false },
        selectedTreatmentSummaryText: { textContent: "Rosuvastatin 40 mg once daily (high-intensity)" }
      };
      let controlsRefreshed = 0;
      const { functions } = loadFunctions(["updateLdlTreatmentDecision"], {
        ldlTreatmentStatus: treatmentStatus,
        document: { getElementById: id => elements[id] || null },
        updateTreatmentControls: () => { controlsRefreshed += 1; }
      });
      functions.updateLdlTreatmentDecision(2.5, 1.8, pathway, true, "Maximally tolerated");
      assert.equal(elements.treatmentOptionsCard.hidden, true, pathway + " / " + treatmentStatus);
      assert.equal(elements.treatmentMedication.value, "", pathway + " / " + treatmentStatus);
      assert.equal(elements.treatmentDose.value, "", pathway + " / " + treatmentStatus);
      assert.equal(elements.treatmentDoseCard.hidden, true, pathway + " / " + treatmentStatus);
      assert.equal(elements.rosuAsianCaution.hidden, true, pathway + " / " + treatmentStatus);
      assert.equal(elements.rosuAsianCaution.innerHTML, "", pathway + " / " + treatmentStatus);
      assert.equal(elements.selectedTreatmentSummary.hidden, true, pathway + " / " + treatmentStatus);
      assert.equal(elements.selectedTreatmentSummaryText.textContent, "", pathway + " / " + treatmentStatus);
      assert.equal(elements.ldlDecisionPill.textContent, "Individualise", pathway + " / " + treatmentStatus);
      assert.match(elements.ldlDecisionOutput.innerHTML, /Dialysis-dependent CKD/, pathway + " / " + treatmentStatus);
      assert.equal(elements.currentStatin.value, "atorvastatin", "recorded current statin is preserved");
      assert.equal(elements.currentStatinDose.value, "40 mg", "recorded current dose is preserved");
      assert.equal(controlsRefreshed, 1, "current-regimen safety controls refresh for " + pathway + " / " + treatmentStatus);
    }
  }
});

test("release preview mirrors unconditional dialysis proposal cleanup", () => {
  for (const source of [html, preview194Html]) {
    const start = source.indexOf("function updateLdlTreatmentDecision");
    const dialysis = source.indexOf("if (dialysisDependent) {", start);
    assert.notEqual(start, -1);
    assert.notEqual(dialysis, -1);
    assert.match(source.slice(dialysis, dialysis + 180), /if \(dialysisDependent\) \{\s*clearSupersededTreatmentProposal\(\);/);
  }
});

test("copied treatment summary reports cleared select controls as Not selected", () => {
  const medication = { value: "", selectedOptions: [{ textContent: "Select statin…" }] };
  const dose = { value: "", selectedOptions: [{ textContent: "Select dose…" }] };
  const { functions } = loadFunctions(["selectedOptionSummary"], {
    document: { getElementById: id => id === "treatmentMedication" ? medication : dose }
  });
  assert.equal(functions.selectedOptionSummary("treatmentMedication"), "Not selected");
  assert.equal(functions.selectedOptionSummary("treatmentDose"), "Not selected");
  medication.value = "rosuvastatin";
  medication.selectedOptions = [{ textContent: "Rosuvastatin" }];
  assert.equal(functions.selectedOptionSummary("treatmentMedication"), "Rosuvastatin");
});

test("treatment proposal state resolver returns the complete cleared proposal state", () => {
  const context = vm.createContext({});
  vm.runInContext(treatmentProposalStateModule, context);
  const next = context.TreatmentProposalState.resolveSupersededTreatmentProposal();
  assert.deepEqual({ ...next }, {
    medication: "",
    dose: "",
    doseCardHidden: true,
    asianCautionHidden: true,
    asianCautionHtml: "",
    summaryHidden: true,
    summaryText: ""
  });
  assert.equal(Object.isFrozen(next), true);
});

test("superseded proposed statin and dose are cleared when the LDL pathway no longer supports escalation", () => {
  const elements = {
    treatmentMedication: { value: "rosuvastatin" },
    treatmentDose: { value: "20 mg once daily" },
    treatmentDoseCard: { hidden: false },
    rosuAsianCaution: { hidden: false, innerHTML: "stale Asian dose caution" },
    selectedTreatmentSummary: { hidden: false },
    selectedTreatmentSummaryText: { textContent: "Rosuvastatin 20 mg once daily" }
  };
  let controlsRefreshed = 0;
  const { functions } = loadFunctions(["clearSupersededTreatmentProposal"], {
    document: { getElementById: id => elements[id] || null },
    updateTreatmentControls: () => { controlsRefreshed += 1; }
  });
  functions.clearSupersededTreatmentProposal();
  assert.equal(elements.treatmentMedication.value, "");
  assert.equal(elements.treatmentDose.value, "");
  assert.equal(elements.treatmentDoseCard.hidden, true);
  assert.equal(elements.rosuAsianCaution.hidden, true);
  assert.equal(elements.rosuAsianCaution.innerHTML, "");
  assert.equal(elements.selectedTreatmentSummary.hidden, true);
  assert.equal(elements.selectedTreatmentSummaryText.textContent, "");
  assert.equal(controlsRefreshed, 1);
});

test("stale proposed treatment is cleared on below-target, unassessed-trial and maximised-oral pathways", () => {
  const decision = extractFunction("updateLdlTreatmentDecision");
  assert.match(decision, /if \(ldlTreatmentStatus === "treated"\) \{\s*clearSupersededTreatmentProposal\(\)/);
  assert.match(decision, /if \(duration !== "adequate"\) \{\s*clearSupersededTreatmentProposal\(\)/);
  assert.match(decision, /optionsCard\.hidden = true;\s*clearSupersededTreatmentProposal\(\);\s*decisionOutput\.innerHTML = pcsk9Eligible/);
});

test("lifestyle-led LDL pathways clear stale proposed statin and dose without changing current regimen", () => {
  const elements = {
    ldlDecisionCard: { hidden: false },
    ldlDecisionOutput: { innerHTML: "" },
    ldlDecisionPill: { textContent: "" },
    currentTherapyCard: { hidden: false },
    treatmentOptionsCard: { hidden: false },
    treatmentStrategyOutput: { innerHTML: "" },
    treatmentMedication: { value: "rosuvastatin" },
    treatmentDose: { value: "20 mg once daily" },
    treatmentDoseCard: { hidden: false },
    rosuAsianCaution: { hidden: false, innerHTML: "stale caution" },
    selectedTreatmentSummary: { hidden: false },
    selectedTreatmentSummaryText: { textContent: "Rosuvastatin 20 mg once daily" },
    currentStatin: { value: "atorvastatin" },
    currentStatinDose: { value: "40 mg once daily" },
    currentEzetimibe: { checked: true }
  };
  const { functions } = loadFunctions(["updateLdlTreatmentDecision"], {
    document: { getElementById: id => elements[id] || null },
    ldlTreatmentStatus: "untreated",
    updateTreatmentControls: () => {}
  });

  functions.updateLdlTreatmentDecision(4.5, 3.4, "SG-FRS <5%", false, "Lifestyle");
  assert.equal(elements.treatmentMedication.value, "");
  assert.equal(elements.treatmentDose.value, "");
  assert.equal(elements.treatmentDoseCard.hidden, true);
  assert.equal(elements.rosuAsianCaution.hidden, true);
  assert.equal(elements.selectedTreatmentSummary.hidden, true);
  assert.match(elements.treatmentStrategyOutput.innerHTML, /Lifestyle and review/);
  assert.equal(elements.currentStatin.value, "atorvastatin");
  assert.equal(elements.currentStatinDose.value, "40 mg once daily");
  assert.equal(elements.currentEzetimibe.checked, true);

  elements.treatmentMedication.value = "rosuvastatin";
  elements.treatmentDose.value = "20 mg once daily";
  elements.treatmentDoseCard.hidden = false;
  elements.selectedTreatmentSummary.hidden = false;
  functions.updateLdlTreatmentDecision(null, 3.4, "SG-FRS <5%", false, "Lifestyle");
  assert.equal(elements.treatmentMedication.value, "");
  assert.equal(elements.treatmentDose.value, "");
  assert.equal(elements.treatmentDoseCard.hidden, true, "proposal is cleared even while LDL-C is unavailable");
});

test("text-link buttons have authored styling and BP select has one associated label", () => {
  assert.match(stylesheet, /\.text-link \{[\s\S]*?text-decoration: underline/);
  assert.doesNotMatch(html, /\.untreated-ldl-link/);
  assert.equal((html.match(/<label[^>]+for="sbpSelect"/g) || []).length, 1);
});

test("CrCl context surface colours are defined for light and dark themes", () => {
  assert.match(stylesheet, /--surface-2:\s*#f1f5f9/);
  assert.match(stylesheet, /html\[data-theme="dark"\][\s\S]*?--surface-2:\s*#0e1513/);
});

test("v1.9.4 preview is noindex and its service worker only cleans preview caches", () => {
  assert.match(preview194Html, /<meta name="robots" content="noindex, nofollow"/);
  assert.ok(preview194Html.includes('href="https://stoneaaronstone.github.io/sg-frs-2023/preview/v1.9.4/"'));
  assert.match(preview194Html, /navigator\.serviceWorker\.register\("\.\/sw\.js"\)/);
  assert.match(preview194Sw, /CACHE_NAME = "sg-frs-preview-v1\.9\.4-/);
  assert.ok(preview194Sw.includes('key.startsWith("sg-frs-preview-v1.9.4-") && key !== CACHE_NAME'), "preview activation only evicts older v1.9.4 preview caches");
  assert.ok(!preview194Sw.includes('key.startsWith("sg-frs-2023-")'), "preview activation must never evict production caches");
  assert.match(preview194Sw, /async function getCachedShell\(request, cache\)\s*\{\s*\/\/[\s\S]*?return await cache\.match\(request, \{ ignoreSearch: true \}\)/, "preview shell fallback searches only its own cache");
  assert.doesNotMatch(preview194Sw, /caches\.match\(request/, "preview shell fallback must not search origin-wide CacheStorage");
});


test("syncAriaInvalid adds and removes the programmatic invalid state", () => {
  const attributes = new Map();
  const element = {
    setAttribute: (name, value) => attributes.set(name, value),
    removeAttribute: name => attributes.delete(name)
  };
  const { functions } = loadFunctions(["syncAriaInvalid"]);
  functions.syncAriaInvalid(element, true);
  assert.equal(attributes.get("aria-invalid"), "true");
  functions.syncAriaInvalid(element, false);
  assert.equal(attributes.has("aria-invalid"), false);
  functions.syncAriaInvalid(null, true);
  assert.equal(attributes.has("aria-invalid"), false);
});


test("syncErrorDescription adds and removes only the requested description ID", () => {
  const attributes = new Map([["aria-describedby", "existingHelp"]]);
  const element = {
    getAttribute: name => attributes.get(name) ?? null,
    setAttribute: (name, value) => attributes.set(name, value),
    removeAttribute: name => attributes.delete(name)
  };
  const { functions } = loadFunctions(["syncErrorDescription"]);
  functions.syncErrorDescription(element, "validationError", true);
  assert.equal(attributes.get("aria-describedby"), "existingHelp validationError");
  functions.syncErrorDescription(element, "validationError", false);
  assert.equal(attributes.get("aria-describedby"), "existingHelp");
  functions.syncErrorDescription(element, "existingHelp", false);
  assert.equal(attributes.has("aria-describedby"), false);
});


test("LDL FH alert resolver preserves severe LDL-C and GAC threshold semantics", () => {
  const context = vm.createContext({});
  vm.runInContext(ldlFhAlertResolverModule, context);
  const resolve = context.LdlFhAlertResolver.resolve;
  const base = { ldlTreatmentStatus: "untreated", ldl: 5.5, currentValue: 5.5 };
  const current = resolve(base);
  assert.equal(current.currentSevere, true);
  assert.equal(current.currentGac, true);
  assert.equal(current.hasRelevantFinding, true);
  assert.equal(resolve({ ...base, ldl: 5.499 }).currentGac, false);
  assert.equal(resolve({ ...base, ldl: 4.9 }).currentSevere, false);
  assert.equal(resolve({ ...base, ldl: 20.01 }).currentValid, false);
  const unclassified = resolve({ ldlTreatmentStatus: "", ldl: 5.0, currentValue: 5.0 });
  assert.equal(unclassified.currentSevereForScreening, true);
  assert.equal(unclassified.currentSevere, false);
  assert.equal(unclassified.currentTreatedSevere, false);
  assert.equal(unclassified.untreatedValid, false);
  assert.equal(unclassified.hasRelevantFinding, true);
  assert.equal(resolve({ ldlTreatmentStatus: "", ldl: 4.9, currentValue: 4.9 }).currentSevereForScreening, false);
  const treated = resolve({ ...base, ldlTreatmentStatus: "treated", ldl: 5.5 });
  assert.equal(treated.currentTreatedSevere, true);
  assert.equal(treated.currentSevere, false);
  const verifiedHistorical = resolve({
    ldlTreatmentStatus: "treated", ldl: 2.0, currentValue: 2.0,
    historicalValue: 5.5, gacHistoricalVerified: true
  });
  assert.equal(verifiedHistorical.historicalGac, true);
  assert.equal(verifiedHistorical.currentGac, false);
  const unverifiedHistorical = resolve({
    ldlTreatmentStatus: "treated", ldl: 2.0, historicalValue: 5.5
  });
  assert.equal(unverifiedHistorical.historicalGacCandidate, true);
  assert.equal(unverifiedHistorical.historicalGac, false);
  assert.equal(resolve({ ...base, ldl: 3.0, currentValue: 3.0 }).hasRelevantFinding, false);
});

test("LDL FH alert resolver loads before the app and is precached for offline use", () => {
  assert.ok(html.indexOf('src="./src/ldl-fh-alert-resolver.js"') < html.indexOf("function updateLdlFhAlert("));
  assert.match(ldlFhAlertResolverModule, /root\.LdlFhAlertResolver = Object\.freeze/);
  assert.ok(sw.includes('"./src/ldl-fh-alert-resolver.js"'));
  const staticAssetList = sw.split("const STATIC_ASSET_URLS = new Set")[1] || "";
  assert.ok(staticAssetList.includes('"./src/ldl-fh-alert-resolver.js"'));
});

test("SG-FRS applicability resolver preserves pending FH and high-risk exclusion semantics", () => {
  const context = vm.createContext({});
  const source = readFileSync(path.join(root, "src/sg-frs-applicability-resolver.js"), "utf8");
  vm.runInContext(source, context);
  const resolve = context.SgFrsApplicabilityResolver.resolve;

  assert.deepEqual(JSON.parse(JSON.stringify(resolve({}))), {
    fhAssessmentPending: false,
    sgFrsNotApplicable: false
  });
  assert.deepEqual(JSON.parse(JSON.stringify(resolve({ possibleOrHigherFH: true }))), {
    fhAssessmentPending: true,
    sgFrsNotApplicable: true
  });
  assert.deepEqual(JSON.parse(JSON.stringify(resolve({
    fhSelected: true,
    possibleOrHigherFH: true
  }))), {
    fhAssessmentPending: false,
    sgFrsNotApplicable: true
  });
  for (const key of ["ascvdSelected", "diabetesSelected", "ckdSelected", "dialysisSelected"]) {
    const result = resolve({ [key]: true });
    assert.equal(result.sgFrsNotApplicable, true, key + " must pause SG-FRS");
    assert.equal(result.fhAssessmentPending, false, key + " must not imply pending FH");
  }
  assert.deepEqual(JSON.parse(JSON.stringify(resolve({
    fhAssessmentStatus: "not-diagnosed",
    possibleOrHigherFH: true
  }))), {
    fhAssessmentPending: false,
    sgFrsNotApplicable: false
  });
  // Applicability continues to follow the canonical clinician-confirmed FH state flag;
  // the assessment-status select alone is not allowed to silently rewrite it.
  assert.deepEqual(JSON.parse(JSON.stringify(resolve({
    fhAssessmentStatus: "diagnosed",
    possibleOrHigherFH: false
  }))), {
    fhAssessmentPending: false,
    sgFrsNotApplicable: false
  });
});

test("progressive-disclosure view model preserves FH and SG-FRS visibility decisions", () => {
  const context = vm.createContext({});
  vm.runInContext(progressiveDisclosureViewModelModule, context);
  const resolve = context.ProgressiveDisclosureViewModel.resolve;

  const initial = JSON.parse(JSON.stringify(resolve()));
  assert.equal(initial.fhCardHidden, true);
  assert.equal(initial.fhRiskAssessmentHidden, true);
  assert.equal(initial.partAGridHidden, false);
  assert.equal(initial.fhAssessmentStatusValue, "pending");
  assert.equal(initial.fhToggleText, "Show FH / DLCN");

  const possibleFh = JSON.parse(JSON.stringify(resolve({
    possibleOrHigherFH: true,
    fhAssessmentStatus: "pending",
    fhExpanded: true
  })));
  assert.equal(possibleFh.fhScreenTriggered, true);
  assert.equal(possibleFh.fhCardHidden, false);
  assert.equal(possibleFh.fhPathwayActive, true);
  assert.equal(possibleFh.fhRiskAssessmentHidden, false);
  assert.equal(possibleFh.fhBodyHidden, false);
  assert.equal(possibleFh.fhToggleAriaExpanded, "true");
  assert.equal(possibleFh.fhToggleText, "Hide FH / DLCN");

  const rejectedFh = resolve({
    possibleOrHigherFH: true,
    fhAssessmentStatus: "not-diagnosed"
  });
  assert.equal(rejectedFh.fhScreenTriggered, true);
  assert.equal(rejectedFh.fhPathwayActive, false);

  const confirmedFh = resolve({
    clinicianConfirmedFH: true,
    fhSelected: true,
    fhAssessmentStatus: "pending",
    exactCurrentAge: 41
  });
  assert.equal(confirmedFh.fhAssessmentStatusValue, "diagnosed");
  assert.equal(confirmedFh.fhExclusionChecked, true);
  assert.equal(confirmedFh.fhPathwayActive, true);
  assert.equal(confirmedFh.fhScreenTriggered, false,
    "clinician-confirmed FH must not automatically open Step 3");
  assert.equal(confirmedFh.fhDiagnosticScoringHidden, true,
    "clinician-confirmed FH must suppress DLCN scoring even if the assessment is expanded");
  assert.equal(confirmedFh.fhRiskAssessmentHidden, true,
    "age above 40 makes the additional FH risk-assessment panel unnecessary");
  const confirmedFhYounger = resolve({
    clinicianConfirmedFH: true,
    fhSelected: true,
    exactCurrentAge: 40,
    fhExpanded: true
  });
  assert.equal(confirmedFhYounger.fhScreenTriggered, false);
  assert.equal(confirmedFhYounger.fhDiagnosticScoringHidden, true);
  assert.equal(confirmedFhYounger.fhRiskAssessmentHidden, false,
    "age 40 without additional risk must retain the additional cardiovascular risk assessment");
  const confirmedFhAgeUnknown = resolve({
    clinicianConfirmedFH: true,
    fhSelected: true,
    exactCurrentAge: 0
  });
  assert.equal(confirmedFhAgeUnknown.fhRiskAssessmentHidden, false,
    "unknown age must retain the additional cardiovascular risk assessment");
  const confirmedFhWithRisk = resolve({
    clinicianConfirmedFH: true,
    fhSelected: true,
    exactCurrentAge: 40
  });
  assert.equal(confirmedFhWithRisk.fhRiskAssessmentHidden, false,
    "a positive risk factor must not hide the remaining FH risk-assessment fields");
  assert.equal(confirmedFhWithRisk.fhPathwayActive, true);

  const ascvd = resolve({
    ascvdSelected: true,
    fhSelected: true,
    fhAssessmentStatus: "diagnosed"
  });
  assert.equal(ascvd.fhPathwayActive, false);

  const notApplicable = resolve({ sgFrsNotApplicable: true });
  assert.equal(notApplicable.sgFrsNotApplicable, true,
    "the view model must expose the resolved SG-FRS applicability state");
  for (const key of ["riskJumpHidden", "enhancersJumpHidden", "partABannerHidden",
    "partAGridHidden", "enhancersCardHidden", "enhancersBannerHidden"]) {
    assert.equal(notApplicable[key], true, key + " must hide when SG-FRS is not applicable");
  }

  assert.equal(resolve({ exactCurrentAge: 40, possibleOrHigherFH: true }).fhRiskAssessmentHidden, false);
  assert.equal(resolve({ exactCurrentAge: 40, possibleOrHigherFH: true, currentSevereLdl: true }).fhScreenTriggered, true);
  assert.equal(resolve({ exactCurrentAge: 40.5, possibleOrHigherFH: true }).fhRiskAssessmentHidden, true);
  assert.equal(resolve({ exactCurrentAge: 41, possibleOrHigherFH: true }).fhRiskAssessmentHidden, true);
  assert.equal(resolve({ currentSevereLdl: true }).fhScreenTriggered, true);
  assert.equal(resolve({ currentTreatedSevere: true }).fhScreenTriggered, true);
  assert.equal(resolve({ historicalUntreatedSevere: true }).fhScreenTriggered, true);
  assert.equal(resolve({ clinicianConfirmedFH: true }).fhScreenTriggered, false);
  assert.equal(resolve({ clinicianConfirmedFH: true, fhManualOverride: true }).fhScreenTriggered, true);
  assert.equal(resolve({ fhManualOverride: true }).fhScreenTriggered, true);
});

test("FH risk-factor select changes do not scroll or move focus", () => {
  const start = inlineScript.indexOf('["fhRiskSmoking", "fhRiskHypertension", "fhRiskAtherosclerosis"]');
  const end = inlineScript.indexOf('document.getElementById("fhHistoricalGacVerified")', start);
  assert.ok(start >= 0 && end > start, "FH risk-factor handlers must be present");
  const handlers = inlineScript.slice(start, end);
  assert.match(handlers, /addEventListener\("change", render\)/);
  assert.doesNotMatch(handlers, /scrollBy|scrollIntoView|\.focus\(/);
});

test("clinician-confirmed FH suppresses DLCN scoring while retaining FH target risk assessment", () => {
  assert.match(html, /<div class="fh-panel" id="dlcnPanel">[\s\S]*?id="fhFamily"[\s\S]*?id="fhClinical"[\s\S]*?id="fhPhysical"[\s\S]*?id="fhGenetic"[\s\S]*?id="fhAssessmentStatus"/);
  assert.match(inlineScript, /setSectionInteractiveHidden\(document\.getElementById\("dlcnPanel"\), disclosure\.fhDiagnosticScoringHidden\)/);
  assert.doesNotMatch(inlineScript, /additionalRiskFactorPresent: Boolean/);
  assert.match(progressiveDisclosureViewModelModule, /fhDiagnosticScoringHidden: Boolean\(clinicianConfirmedFH\)/);
  const context = vm.createContext({});
  vm.runInContext(progressiveDisclosureViewModelModule, context);
  const resolve = context.ProgressiveDisclosureViewModel.resolve;
  const confirmed = resolve({ clinicianConfirmedFH: true, fhSelected: true, exactCurrentAge: 40, fhExpanded: true });
  assert.equal(confirmed.fhScreenTriggered, false);
  assert.equal(confirmed.fhPathwayActive, true);
  assert.equal(confirmed.fhDiagnosticScoringHidden, true);
  assert.equal(confirmed.fhRiskAssessmentHidden, false);
  const riskConfirmed = resolve({ clinicianConfirmedFH: true, fhSelected: true, exactCurrentAge: 40 });
  assert.equal(riskConfirmed.fhRiskAssessmentHidden, false,
    "the FH risk assessment remains visible after a positive risk factor is selected");
  const older = resolve({ clinicianConfirmedFH: true, fhSelected: true, exactCurrentAge: 41 });
  assert.equal(older.fhRiskAssessmentHidden, true);
  const manual = resolve({ clinicianConfirmedFH: true, fhSelected: true, fhManualOverride: true });
  assert.equal(manual.fhScreenTriggered, true);
  assert.equal(manual.fhDiagnosticScoringHidden, true);
});

test("progressive-disclosure view model loads before the app and is precached for offline use", () => {
  assert.match(html, /<script src="\.\/src\/progressive-disclosure-view-model\.js"><\/script>/);
  assert.ok(html.indexOf('src="./src/progressive-disclosure-view-model.js"') < html.indexOf("function updateProgressiveDisclosure("));
  assert.match(progressiveDisclosureViewModelModule, /root\.ProgressiveDisclosureViewModel = Object\.freeze/);
  assert.equal((sw.match(/\.\/src\/progressive-disclosure-view-model\.js/g) || []).length, 3);
  const staticAssetList = sw.split("const STATIC_ASSET_URLS = new Set")[1] || "";
  assert.ok(staticAssetList.includes('"./src/progressive-disclosure-view-model.js"'));
});

test("SG-FRS applicability resolver is loaded before the app and precached for offline use", () => {
  assert.match(html, /<script src="\.\/src\/sg-frs-applicability-resolver\.js"><\/script>/);
  assert.ok(html.indexOf('<script src="./src/sg-frs-applicability-resolver.js"></script>') < html.indexOf("function deriveDlcNTriggeredFH"), "resolver must load before inline application code");
  assert.match(sw, /sg-frs-2023-v\d+/);
  assert.equal((sw.match(/\.\/src\/sg-frs-applicability-resolver\.js/g) || []).length, 3, "resolver must be in app-shell precache and cache-first allowlist");
  assert.equal((sw.match(/\.\/src\/ldl-fh-alert-resolver\.js/g) || []).length, 3, "LDL FH alert resolver must be in app-shell precache and cache-first allowlist");
});


test("current statin dose options preserve the existing agent-specific choices", () => {
  const context = vm.createContext({});
  vm.runInContext(currentStatinDoseOptionsModule, context);
  const get = (statin) => Array.from(context.CurrentStatinDoseOptions.getOptions(statin));
  assert.deepEqual(get("atorvastatin"), ["10 mg", "20 mg", "40 mg", "80 mg"]);
  assert.deepEqual(get("rosuvastatin"), ["5 mg", "10 mg", "20 mg", "40 mg"]);
  assert.deepEqual(get("simvastatin"), ["5 mg", "10 mg", "20 mg", "40 mg", "80 mg (long-term use only; not recommended for initiation)"]);
  assert.deepEqual(get("pravastatin"), ["10 mg", "20 mg", "40 mg", "80 mg (outside ACE Supplement 1 listed dose range; verify)"]);
  assert.deepEqual(get("pitavastatin"), ["1 mg", "2 mg", "4 mg"]);
  assert.deepEqual(get("lovastatin"), ["20 mg", "40 mg", "80 mg"]);
  assert.deepEqual(get("unknown"), []);
  assert.deepEqual(get(""), []);
});

test("current statin dose options module loads before the application and is precached", () => {
  assert.ok(html.includes('<script src="./src/current-statin-dose-options.js"></script>'));
  assert.ok(html.indexOf('src="./src/current-statin-dose-options.js"') < html.indexOf("function updateCurrentStatinDoseOptions"));
  assert.equal((sw.match(/\.\/src\/current-statin-dose-options\.js/g) || []).length, 3);
  assert.match(sw, /sg-frs-2023-v\d+/);
});

test("proposed statin dose resolver preserves treated-regimen escalation and interaction constraints", () => {
  const resolve = proposedStatinDoseOptionsContext.ProposedStatinDoseOptions.resolveProposedStatinDoseOptions;
  const run = (input) => Array.from(resolve(input));

  assert.deepEqual(run({
    baseDoseOptions: ["10 mg", "20 mg", "40 mg"], currentRegimenStatin: "atorvastatin",
    currentDoseMg: 20, proposedStatin: "atorvastatin", currentStatinIntensity: "moderate",
    treated: true, interactionRule: { blocked: false, maxDoseMg: null }
  }), ["40 mg"], "same-statin options must be a strict dose increase");

  assert.deepEqual(run({
    baseDoseOptions: ["10 mg", "20 mg", "40 mg"], currentRegimenStatin: "atorvastatin",
    currentDoseMg: 20, proposedStatin: "atorvastatin", treated: false,
    interactionRule: { blocked: false, maxDoseMg: null }
  }), ["10 mg", "20 mg", "40 mg"], "untreated selection must not inherit escalation filtering");

  assert.deepEqual(run({
    baseDoseOptions: ["10 mg", "20 mg", "40 mg"], currentRegimenStatin: "pitavastatin",
    currentDoseMg: 2, proposedStatin: "simvastatin", treated: true,
    interactionRule: { blocked: false, maxDoseMg: null }
  }), ["20 mg", "40 mg"], "switches must preserve at least the recorded intensity tier");

  assert.deepEqual(run({
    baseDoseOptions: ["20 mg once daily", "40 mg once daily"], currentRegimenStatin: "atorvastatin",
    currentDoseMg: 80, proposedStatin: "rosuvastatin", currentStatinIntensity: "high",
    treated: true, interactionRule: { blocked: false, maxDoseMg: null }
  }), ["40 mg once daily"], "atorvastatin 80 mg must map to rosuvastatin 40 mg, not 20 mg");

  assert.deepEqual(run({
    baseDoseOptions: ["10 mg", "20 mg", "40 mg"], proposedStatin: "simvastatin",
    interactionRule: { blocked: false, maxDoseMg: 20 }
  }), ["10 mg", "20 mg"], "interaction maximum must cap proposed dose options");

  assert.deepEqual(run({
    baseDoseOptions: ["10 mg", "20 mg"], currentRegimenStatin: "atorvastatin",
    currentDoseMg: 40, proposedStatin: "atorvastatin", currentStatinIntensity: "moderate",
    highIntensityNotTolerated: true, treated: true,
    interactionRule: { blocked: false, maxDoseMg: null }
  }), ["10 mg", "20 mg"], "documented high-intensity intolerance must allow a same-statin step-down to moderate intensity");

  assert.deepEqual(run({
    baseDoseOptions: ["10 mg", "20 mg", "40 mg"], currentRegimenStatin: "simvastatin",
    currentDoseMg: 20, proposedStatin: "simvastatin", currentStatinIntensity: "moderate",
    highIntensityNotTolerated: true, treated: true,
    interactionRule: { blocked: false, maxDoseMg: null }
  }), ["20 mg", "40 mg"], "intolerance to high-intensity therapy must not block titration from simvastatin 20 mg to 40 mg within the moderate-intensity tier");

  assert.deepEqual(run({
    baseDoseOptions: ["5 mg", "10 mg", "20 mg"], currentRegimenStatin: "atorvastatin",
    currentDoseMg: 40, proposedStatin: "rosuvastatin", currentStatinIntensity: "moderate",
    highIntensityNotTolerated: true, treated: true,
    interactionRule: { blocked: false, maxDoseMg: null }
  }), ["5 mg", "10 mg"], "documented high-intensity intolerance must allow only a moderate-intensity alternative");

  assert.deepEqual(run({
    baseDoseOptions: ["10 mg", "20 mg"], proposedStatin: "simvastatin",
    interactionRule: { blocked: true, maxDoseMg: null }
  }), [], "blocked interactions must remove all proposed dose options");
});

test("proposed statin dose resolver is loaded before the app and precached for offline use", () => {
  assert.ok(html.includes('<script src="./src/proposed-statin-dose-options.js"></script>'));
  assert.ok(html.indexOf('src="./src/proposed-statin-dose-options.js"') < html.indexOf("function updateTreatmentControls"));
  assert.match(proposedStatinDoseOptionsModule, /root\.ProposedStatinDoseOptions = Object\.freeze/);
  assert.equal((sw.match(/\.\/src\/proposed-statin-dose-options\.js/g) || []).length, 3);
  assert.match(sw, /sg-frs-2023-v\d+/);
});


test("dynamic clinical outputs and validation/disclosure controls retain accessible announcement contracts", () => {
  // Result regions announce recalculated clinical content without interrupting the user.
  for (const id of ["ldlDecisionOutput", "treatmentStrategyOutput", "selectedTreatmentSummary", "tgDecisionOutput"]) {
    assert.match(html, new RegExp(`id="${id}"[^>]*aria-live="polite"`), id + " must be a polite live region");
  }

  // FH review status, CrCl stale-state notice and validation errors are exposed to assistive technology.
  assert.match(html, /id="fhReviewAlert"[^>]*role="status"/);
  assert.match(html, /id="crclStaleNotice"[^>]*role="status"/);
  assert.match(html, /id="crclError"[^>]*role="status"[^>]*aria-live="polite"[^>]*aria-atomic="true"/);
  assert.match(html, /id="ldlError"[^>]*role="status"[^>]*aria-live="polite"[^>]*aria-atomic="true"/);

  // The FH/DLCN disclosure exposes its state and relationship to the controlled panel.
  assert.match(html, /id="fhToggleBtn"[^>]*aria-expanded="false"[^>]*aria-controls="fhAssessmentBody"/);
  assert.match(html, /fhToggleBtn\.setAttribute\("aria-expanded", disclosure\.fhToggleAriaExpanded\)/);
  assert.match(html, /id="toggleCrclCalcBtn"[^>]*aria-expanded="false"[^>]*aria-controls="crclPanel"/);
});



test("clinical UI refinement preserves touch targets, responsive workflow navigation and severity styling", () => {
  assert.match(stylesheet, /\[hidden\]\s*\{\s*display:\s*none !important;/);
  assert.match(stylesheet, /\.fh-genetic-label-row\s*\{[^}]*position:\s*relative;[^}]*min-width:\s*0/s);
  assert.match(stylesheet, /\.fh-genetic-guide \.section-guide-panel\s*\{[^}]*right:\s*0;[^}]*left:\s*auto;[^}]*overflow-wrap:\s*anywhere;/s);
  assert.match(stylesheet, /\.medication-results\s*\{[^}]*min-width:\s*0;[^}]*max-width:\s*100%;[^}]*overflow-wrap:\s*anywhere;/s);
  assert.match(stylesheet, /section\.card > \.field-header > \.section-guide \.section-guide-panel, \.tg-section-heading \.section-guide \.section-guide-panel\s*\{[^}]*width:\s*min\(680px, 100%\);[^}]*max-width:\s*100%;/s);
  assert.doesNotMatch(stylesheet, /section\.card > \.field-header > \.section-guide \.section-guide-panel, \.tg-section-heading \.section-guide \.section-guide-panel\s*\{[^}]*100vw\s*-\s*36px/s);
  assert.match(stylesheet, /select:focus-visible, input\[type="number"\]:focus-visible \{[^}]*box-shadow:[^}]*\}/);
  assert.doesNotMatch(stylesheet, /select:focus-visible, input\[type="number"\]:focus-visible \{[^}]*outline:\s*none/);
  assert.match(stylesheet, /@media \(forced-colors: active\)\s*\{\s*html body :focus-visible\s*\{[^}]*outline:\s*2px solid Highlight;[^}]*outline-offset:\s*3px;[^}]*box-shadow:\s*none;/s);
  assert.match(stylesheet, /\.app-footer \{[^}]*width:\s*min\(1200px, calc\(100% - 48px\)\);[^}]*max-width:\s*1200px;/s);
  assert.doesNotMatch(stylesheet, /@media \(min-width: 1200px\)\s*\{\s*\.app-footer \{[^}]*1800px/s);
  assert.doesNotMatch(stylesheet, /\.app-footer\s*\{[^}]*1800px/s);
  // A single global [hidden] rule owns hidden-state rendering.
  assert.doesNotMatch(stylesheet, /\.workflow-nav \{\\n/);
  assert.match(stylesheet, /#patientDemographicsCard\s*\{[^}]*grid-template-columns:\s*repeat\(3, minmax\(0, 1fr\)\)[^}]*align-items:\s*stretch/s);
  assert.match(stylesheet, /#patientDemographicsCard > div:not\(\.field-header\)\s*\{[^}]*justify-content:\s*flex-start/s);
  assert.match(stylesheet, /#patientDemographicsCard \.mini-lbl\s*\{[^}]*background:\s*transparent;/);

  assert.match(stylesheet, /--accent:\s*#0f766e/);
  assert.match(stylesheet, /--accent:\s*#68cbbb/);
  assert.match(stylesheet, /--low:\s*#36b37e/);
  assert.match(stylesheet, /--borderline:\s*#d6a34a/);
  assert.match(stylesheet, /--intermediate:\s*#e28a4b/);
  assert.match(stylesheet, /--high:\s*#ef6464/);
  assert.match(stylesheet, /html\[data-theme="dark"\] \.seg-group \.seg-btn,\s*html\[data-theme="dark"\] \.seg-btn\s*\{[^}]*background:\s*#111515;/);
  assert.match(stylesheet, /\.seg-btn:disabled\s*\{[^}]*opacity:\s*1/s);
  assert.match(stylesheet, /\.workflow-nav\s*\{[^}]*display:\s*flex;/);
  assert.match(stylesheet, /\.workflow-nav a\s*\{[^}]*flex:\s*0 0 auto;[^}]*min-height:\s*29px/s);
  assert.match(stylesheet, /\.seg-btn\s*\{[^}]*min-height:\s*42px/);
  assert.match(stylesheet, /\.chk-item\s*\{[^}]*min-height:\s*46px/);
  assert.match(stylesheet, /font-variant-numeric:\s*tabular-nums/);
  assert.match(stylesheet, /\.ascvd-subtype-prompt\s*\{[^}]*background:\s*var\(--warn-bg\)/);
  assert.match(stylesheet, /\.exclusion-alert,[\s\S]*?var\(--warn-bg\)/);
  assert.match(sw, /const CACHE_NAME = "sg-frs-2023-v\d+"/);
});


test("clinical layout keeps short helper notes inline and consolidates long criteria", () => {
  const sectionGuides = [...html.matchAll(/<details class="section-guide">([\s\S]*?)<\/details>/g)];
  assert.ok(sectionGuides.length >= 5 && sectionGuides.length <= 7,
    "long clinical criteria should be consolidated to one disclosure per major card");
  assert.ok(sectionGuides.every((match) => !/\bopen\b/.test(match[0].slice(0, 80))),
    "step guidance must be collapsed by default");
  assert.ok(sectionGuides.every((match) => /<summary>ⓘ Guidance<\/summary>/.test(match[0])));
  assert.doesNotMatch(html, /<details class="clinical-note">/,
    "individual clinical-note accordions should be removed");
  assert.match(html, /id="exclCkd"[^>]*><span>Chronic kidney disease \(CKD\)<\/span>/);
  assert.match(html, /<details class="section-guide">[\s\S]*?eGFR &lt;60[\s\S]*?ACR &ge;3[\s\S]*?<\/details>/);
  assert.match(html, /<label class="field-title" for="dmRiskAssessment">DM-specific risk-factor assessment<\/label>/);
  assert.match(html, /<select id="dmRiskAssessment"[^>]*>[\s\S]*?value="not-assessed" selected>Not assessed[\s\S]*?value="present">Present[\s\S]*?value="none">Assessed — none identified[\s\S]*?<\/select>/);
  assert.match(html, /id="dmRiskAssessmentHelp">Assess CKD, multiple microvascular complications, diabetes duration/);
  assert.match(html, /<details class="section-guide">[\s\S]*?at least 4 weeks[\s\S]*?<\/details>/);
  assert.match(html, /<details class="section-guide">[\s\S]*?Cockcroft–Gault formula[\s\S]*?appropriate weight scalar[\s\S]*?<\/details>/);
  assert.match(html, /<details class="section-guide">[\s\S]*?Fenofibrate formulations are not interchangeable[\s\S]*?<\/details>/);
  assert.match(html, /id="summaryTargetOutput"/);
  assert.match(html, /id="summaryPathwayOutput"/);
  assert.match(html, /class="crcl-measurement-grid"/);
  assert.match(stylesheet, /\.demographics-card[\s\S]*?grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
  assert.match(stylesheet, /\.crcl-measurement-grid[\s\S]*?repeat\(3, minmax\(0, 1fr\)\)/);
  assert.match(stylesheet, /.section-guide > summary/);
  assert.match(stylesheet, /background: #f1f5f9/);
  assert.match(stylesheet, /background: #1e293b/);
});

test("responsive header keeps status with controls and preserves all existing header IDs", () => {
  const header = html.match(/<header>[\s\S]*?<\/header>/)?.[0];
  assert.ok(header, "application header exists");
  assert.match(header, /<div class="header-controls">\s*<div class="header-actions">[\s\S]*?<\/div>\s*<div id="swStatus"/);
  const metaRow = header.match(/<div class="header-meta-row">([\s\S]*?)<\/div>/)?.[1] ?? "";
  assert.doesNotMatch(metaRow, /swStatus/);

  for (const id of [
    "swStatus", "networkStatus", "cacheStatus", "shareAppBtn", "themeToggleBtn",
    "printBtn", "resetBtn", "copyBtn", "summarySubLabel", "riskOutput",
    "pointsOutput", "summaryTargetOutput", "summaryPathwayOutput", "tierBadge"
  ]) {
    assert.equal((header.match(new RegExp('id="' + id + '"', "g")) ?? []).length, 1, id);
  }

  assert.match(stylesheet, /@media \(max-width: 767px\)[\s\S]*?header \.header-controls\s*\{\s*display:\s*contents;\s*\}/);
  assert.match(stylesheet, /header \.header-actions \.btn-sm\s*\{[^}]*white-space:\s*normal;[^}]*overflow:\s*visible;[^}]*overflow-wrap:\s*anywhere;[^}]*text-align:\s*center;/s);
  assert.doesNotMatch(stylesheet, /header \.header-actions \.btn-sm\s*\{[^}]*text-overflow:\s*clip|header \.header-actions \.btn-sm\s*\{[^}]*overflow:\s*hidden/s);
  assert.match(stylesheet, /@media \(min-width: 768px\)[\s\S]*?grid-template-columns: minmax\(0, 1fr\) minmax\(0, 1\.15fr\)/);
  assert.match(stylesheet, /@media \(max-height: 440px\)[\s\S]*?header\s*\{[^}]*position:\s*static(?!\s*!important)/);
  assert.doesNotMatch(stylesheet, /@media \(min-width: 600px\) and \(max-height: 560px\)/);
  assert.doesNotMatch(stylesheet, /header\s+\.header-top\s*>\s*#swStatus/);
});


test("numeric range errors appear while typing and clear when corrected", () => {
  const ageValidation = inlineScript.slice(inlineScript.indexOf("function updateSharedAgeValidation"), inlineScript.indexOf("// Static source anchors retained", inlineScript.indexOf("function updateSharedAgeValidation")));
  assert.match(ageValidation, /const showError = invalid;/);
  assert.match(applicationScript, /sharedCurrentAge[\s\S]*?addEventListener\("input", \(\) => \{[\s\S]*?updateSharedAgeValidation\(\)/);
  assert.match(applicationScript, /sharedCurrentAge[\s\S]*?addEventListener\("blur", \(\) => \{\s*updateSharedAgeValidation\(true\);\s*calculateCockcroftGault\(\);\s*\}\)/);
  assert.match(applicationScript, /const commitLdlInputValidation = \(e\) =>/);
  const ldlInputHandler = applicationScript.slice(applicationScript.indexOf('document.getElementById("ldlInput").addEventListener("input"'), applicationScript.indexOf('const commitLdlInputValidation'));
  assert.match(ldlInputHandler, /err\.classList\.add\("show"\)/);
  assert.match(ldlInputHandler, /syncAriaInvalid\(e\.target, true\)/);
  assert.match(applicationScript, /const commitCrclInputValidation = \(e\) =>/);
  assert.match(applicationScript, /ldlInput[\s\S]*?addEventListener\("input"/);
  assert.match(applicationScript, /crclInput[\s\S]*?addEventListener\("input"/);
  assert.match(applicationScript, /historicalPanelVisible = ldlTreatmentStatus === "treated"/);
  const cgStart = applicationScript.indexOf("function calculateCockcroftGault");
  const incompleteStart = applicationScript.indexOf("if (!(Number.isInteger(age)", cgStart);
  const incompleteBranchEnd = applicationScript.indexOf("return null;\n    }", incompleteStart);
  const calculationStart = applicationScript.indexOf("const calculation = CockcroftGaultCalculator", incompleteStart);
  assert.ok(cgStart >= 0 && incompleteStart > cgStart && incompleteBranchEnd > incompleteStart && calculationStart > incompleteBranchEnd);
  assert.doesNotMatch(applicationScript.slice(incompleteStart, incompleteBranchEnd), /sharedCurrentAge/,
    "an incomplete CrCl form must not clear the independently managed shared-age aria-invalid state");
  assert.match(applicationScript.slice(incompleteBranchEnd, calculationStart), /sharedCurrentAge/,
    "the shared age state may be cleared after the complete CrCl calculation path is valid");
});

test("validation messages do not reserve layout space while inactive", () => {
  assert.match(stylesheet, /\.error-text \{[^}]*display: none[^}]*\}/);
  assert.match(stylesheet, /\.error-text\.show \{ display: block; \}/);
  assert.doesNotMatch(stylesheet, /\.ldl-card \.error-text|#crclCard > \.error-text|#previousUntreatedLdlPanel \{/,
    "LDL and CrCl validation must use the shared rule, not component-specific overrides");
  assert.doesNotMatch(stylesheet, /\.demographics-card \.error-text|#patientDemographicsCard \.error-text/,
    "demographics must use the same shared validation behaviour");
});


test("CSS cascade has one shared inactive-error rule and only documented priority exceptions", () => {
  assert.match(stylesheet, /\[hidden\]\s*\{\s*display:\s*none !important;\s*\}/);
  assert.match(stylesheet, /#sgFrsEndpointNote\s*\{\s*color:\s*var\(--muted\);\s*\}/,
    "endpoint note contrast must follow the active theme token");
  assert.equal((stylesheet.match(/!important\b/g) || []).length, 2,
    "priority is limited to the global hidden and print visibility contracts");
  assert.doesNotMatch(stylesheet, /:has\(/, "checked-state styling must not rely on unsupported relational selectors");
  assert.match(stylesheet, /\.chk-item input\[type="checkbox"\]:checked\s*\{\s*animation:\s*checkbox-check-pop/);
  assert.match(stylesheet, /\.section-guide\[open\] > \.section-guide-panel\s*\{\s*animation:\s*guidance-panel-enter/);
  assert.match(stylesheet, /\.section-guide\[open\] > \.section-guide-panel\s*\{[^}]*animation:\s*guidance-panel-enter 0\.26s/);
  assert.match(stylesheet, /@keyframes guidance-panel-enter\s*\{\s*from\s*\{\s*transform:\s*translateY\(-10px\)\s*;/);
  assert.doesNotMatch(stylesheet.match(/@keyframes guidance-panel-enter\s*\{[^}]*\}/s)?.[0] || "", /scale\(/,
    "guidance entrance must not scale down interactive tap targets");
  assert.doesNotMatch(stylesheet.match(/@keyframes guidance-panel-enter\s*\{[^}]*\}/s)?.[0] || "", /opacity:/,
    "guidance reveal must not fade clinical text and reduce contrast during the accessibility scan");
  assert.match(stylesheet, /\.toast\s*\{[^}]*transition:\s*transform\s+0\.22s\s+ease,\s*opacity\s+0\.22s\s+ease/s);
  assert.match(stylesheet, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.chk-item input\[type="checkbox"\]:checked,[\s\S]*?animation:\s*none/s);
  assert.match(htmlDocument, /<div class="toast" id="toast" role="status" aria-live="polite" aria-atomic="true">Copied<\/div>/);
  assert.match(stylesheet, /\.tg-statin-item\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s+auto/s,
    "TG statin checkbox and guidance must occupy stable separate grid columns instead of wrapping unpredictably");
  assert.match(stylesheet, /\.tg-statin-guide \.section-guide-panel\s*\{[^}]*width:\s*min\(340px,\s*calc\(100vw\s*-\s*32px\)\)[^}]*overflow-wrap:\s*anywhere/s,
    "TG guidance popover must constrain its width and wrap safely within narrow viewports");
  assert.match(stylesheet, /\.tg-statin-item\.is-checked\s*\{/);
  assert.match(appControllerModule, /\.tg-statin-item"\)\?\.classList\.toggle\("is-checked"/);
  assert.match(stylesheet, /\.chk-item\.is-checked\s*\{/);
  assert.match(stylesheet, /\.screening-grid > \.dm-option-group\.is-expanded/);
  assert.match(stylesheet, /\.tg-secondary-details\[open\]/);
  assert.match(stylesheet, /\.error-text\s*\{[^}]*display:\s*none[^}]*\}/);
  assert.match(stylesheet, /\.error-text\.show\s*\{\s*display:\s*block;\s*\}/);
  assert.doesNotMatch(stylesheet, /\.ldl-card\s+#previousUntreatedLdlPanel\s*>\s*\.error-text|#crclCard\s*>\s*\.error-text|#patientDemographicsCard\s+\.error-text/,
    "LDL, CrCl and demographics must not need component-specific error spacing overrides");
  assert.doesNotMatch(stylesheet, /(?:workflow-nav a|clinical-workflow-panel|clinical-recommendation-details|crcl-context-summary|fh-body|workflow-pending-state|feedback-form-wrap)\[hidden\]\s*\{\s*display:\s*none !important/,
    "the global hidden contract must own hidden-state rendering");
  assert.equal((stylesheet.match(/html\[data-theme="dark"\] \.seg-group \.seg-btn(?:\.active)?, html\[data-theme="dark"\] \.seg-btn(?:\.active)?\s*\{/g) || []).length, 2,
    "dark segmented-control styling must have one base rule and one active-state rule");
  assert.match(stylesheet, /\.tg-section-heading \.section-guide\s*\{[^}]*width:\s*100%[^}]*\}/);
  assert.match(stylesheet, /section\.card > \.field-header > \.section-guide\s*\{[^}]*width:\s*max-content[^}]*\}/);
  assert.match(html, /<div id="previousUntreatedLdlPanel" class="ldl-historical-fields" hidden>/);
  assert.doesNotMatch(html, /id="previousUntreatedLdlPanel" class="fh-panel"/,
    "historical LDL must not inherit the generic FH panel padding and border");
});

test("SG-FRS field labels use clear units without duplicating the section step number", () => {
  assert.match(htmlDocument, /id="partABanner"[^>]*>Step 4: SG-FRS-2023 primary-prevention risk score/);
  assert.match(htmlDocument, /<label class="field-title" for="tcSelect">Total Cholesterol \(mmol\/L\)<\/label>/);
  assert.match(htmlDocument, /<label class="field-title" for="hdlSelect">HDL Cholesterol \(mmol\/L\)<\/label>/);
  assert.match(htmlDocument, /<label class="field-title" for="ageSelect">Age Band \(SG-FRS-2023\)<\/label>/);
  assert.match(htmlDocument, /<span class="field-title">Smoking Status<\/span>/);
  assert.doesNotMatch(htmlDocument, /for="(?:ageSelect|tcSelect|hdlSelect)">[3-5]\. /);
  assert.doesNotMatch(htmlDocument, /<span class="field-title">6\. Smoking Status/);
});
test("main promotion policy requires the repository's own beta branch", () => {
  assert.match(betaPromotionWorkflow, /pull_request:\s*\n\s+branches:\s*\[main\]/);
  assert.match(betaPromotionWorkflow, /HEAD_REF: \$\{\{ github\.head_ref \}\}/);
  assert.match(betaPromotionWorkflow, /HEAD_REPO: \$\{\{ github\.event\.pull_request\.head\.repo\.full_name \}\}/);
  assert.match(betaPromotionWorkflow, /BASE_REPO: \$\{\{ github\.repository \}\}/);
  assert.match(betaPromotionWorkflow, /HEAD_REPO.*BASE_REPO/s);
});


test("renal context and renal panel are updated through one treatment-control path", () => {
  const renderStart = applicationScript.indexOf("function renderUnsafe()");
  const renderEnd = applicationScript.indexOf("function render()", renderStart);
  const renderSource = applicationScript.slice(renderStart, renderEnd);
  assert.ok(renderStart >= 0 && renderEnd > renderStart);
  assert.match(renderSource, /updateTreatmentControls\(treatmentPill, pathway\)/);
  assert.doesNotMatch(renderSource, /rosuRenalBox|updateCrclContext\(\)/,
    "renderUnsafe must not write a renal panel or refresh CrCl context a second time");

  const controlsStart = applicationScript.indexOf("function updateTreatmentControls(");
  const controlsEnd = applicationScript.indexOf("function updateLdlTreatmentDecision(", controlsStart);
  const controlsSource = applicationScript.slice(controlsStart, controlsEnd);
  assert.equal((controlsSource.match(/updateCrclContext\(\)/g) ?? []).length, 1,
    "the treatment-control path must refresh CrCl context exactly once");

  const currentStatinStart = applicationScript.indexOf('document.getElementById("currentStatin").addEventListener("change"');
  const currentStatinEnd = applicationScript.indexOf('document.getElementById("currentStatinDose")', currentStatinStart);
  const currentStatinHandler = applicationScript.slice(currentStatinStart, currentStatinEnd);
  assert.doesNotMatch(currentStatinHandler, /updateCrclContext\(\)/,
    "the full render refreshes CrCl context after the current statin changes");

  const proposedStatinStart = applicationScript.indexOf('document.getElementById("treatmentMedication").addEventListener("change"');
  const proposedStatinEnd = applicationScript.indexOf('document.getElementById("treatmentDose").addEventListener("change"', proposedStatinStart);
  const proposedStatinHandler = applicationScript.slice(proposedStatinStart, proposedStatinEnd);
  assert.match(proposedStatinHandler, /updateTreatmentControls\(\)/);
  assert.doesNotMatch(proposedStatinHandler, /updateCrclContext\(\)/,
    "updateTreatmentControls owns the CrCl refresh for proposed statin changes");
});

test("pathway completion view model reports only applicable existing requirements", () => {
  const context = vm.createContext({});
  vm.runInContext(readFileSync(path.join(root, "src/pathway-completion-view-model.js"), "utf8"), context);
  const resolve = context.PathwayCompletionViewModel.resolve;

  const baseState = {
    sex: "male", ethnicity: "Chinese", ageIdx: 2, tcIdx: 1, hdlIdx: 2,
    smoker: "no", bpTx: "no", sbpIdx: 1,
    excl: { ascvd: false, fh: false, dm: false, ckd: false }
  };

  const primary = resolve({
    pathway: "Incomplete", state: { ...baseState, tcIdx: null },
    scoreReady: false, currentLdlRaw: "3.2"
  });
  assert.equal(primary.required, 10);
  assert.equal(primary.completed, 8);
  assert.ok(primary.groups.find((group) => group.id === "risk").items.some((entry) => entry.id === "sgfrs-tcIdx" && !entry.complete));
  assert.ok(primary.groups.find((group) => group.id === "lipid").items.some((entry) => entry.id === "ldl-treatment-status" && !entry.complete));

  const ascvd = resolve({
    pathway: "ASCVD", state: baseState, scoreReady: true, scoreNotApplicable: true,
    ascvdAcs: false, ascvdOther: false, currentLdlRaw: "2.1", ldlTreatmentStatus: "treated"
  });
  assert.equal(ascvd.required, 3);
  assert.ok(ascvd.groups.find((group) => group.id === "clinical").items.some((entry) => entry.id === "ascvd-subtype" && !entry.complete));
  assert.equal(ascvd.groups.find((group) => group.id === "risk").items.length, 0);
  assert.equal(ascvd.groups.find((group) => group.id === "risk").note.length > 0, true);

  const dmPending = resolve({
    pathway: "DM", state: { ...baseState, excl: { ...baseState.excl, dm: true, ckd: false } },
    dmRiskStatus: "not-assessed", currentLdlRaw: "3.0", ldlTreatmentStatus: "untreated"
  });
  assert.equal(dmPending.required, 3);
  assert.ok(dmPending.groups.find((group) => group.id === "clinical").items.some((entry) => entry.id === "dm-risk-assessment"));

  const dmCkd = resolve({
    pathway: "DM", state: { ...baseState, excl: { ...baseState.excl, dm: true, ckd: true } },
    dmRiskStatus: "not-assessed", currentLdlRaw: "3.0", ldlTreatmentStatus: "untreated"
  });
  assert.equal(dmCkd.required, 2);
  assert.equal(dmCkd.groups.some((group) => group.items.some((entry) => entry.id === "dm-risk-assessment")), false);

  const fhAge41 = resolve({
    pathway: "FH", state: { ...baseState, excl: { ...baseState.excl, fh: true } },
    currentAgeRaw: "41", currentLdlRaw: "3.0", ldlTreatmentStatus: "untreated"
  });
  assert.equal(fhAge41.required, 2);
  assert.equal(fhAge41.groups.some((group) => group.items.some((entry) => entry.id.startsWith("fh-"))), false);

  const fhYoungUnknown = resolve({
    pathway: "FH", state: { ...baseState, excl: { ...baseState.excl, fh: true } },
    currentAgeRaw: "35", currentLdlRaw: "3.0", ldlTreatmentStatus: "untreated",
    fhRisk: { smoking: "", hypertension: "", dm: "", ckd: "" }
  });
  assert.equal(fhYoungUnknown.required, 6);
  assert.equal(fhYoungUnknown.groups.find((group) => group.id === "clinical").items.length, 4);

  const fhPending = resolve({
    pathway: "Possible / suspected FH", state: baseState, fhAssessmentPending: true,
    currentAgeRaw: "45", currentLdlRaw: "3.0", ldlTreatmentStatus: "untreated"
  });
  assert.ok(fhPending.groups.find((group) => group.id === "clinical").items.some((entry) => entry.id === "fh-clinical-assessment"));

  const fhKnownRiskWithoutAge = resolve({
    pathway: "FH", state: { ...baseState, excl: { ...baseState.excl, fh: true } },
    currentAgeRaw: "", currentLdlRaw: "3.0", ldlTreatmentStatus: "untreated",
    fhRisk: { smoking: "yes" }
  });
  assert.equal(fhKnownRiskWithoutAge.groups.some((group) => group.items.some((entry) => entry.id === "fh-age")), false,
    "a known additional risk factor already resolves the existing FH target without requiring age");

  const fhInvalidAge = resolve({
    pathway: "FH", state: { ...baseState, excl: { ...baseState.excl, fh: true } },
    currentAgeRaw: "17", currentLdlRaw: "3.0", ldlTreatmentStatus: "untreated",
    fhRisk: { smoking: "yes" }
  });
  assert.ok(fhInvalidAge.groups.find((group) => group.id === "clinical").items.some((entry) => entry.id === "fh-age"));

  const severeLdl = resolve({
    pathway: "LDL-C >4.9", state: { ...baseState, hdlIdx: null },
    scoreReady: false, currentLdlRaw: "5.2", ldlTreatmentStatus: "untreated"
  });
  assert.ok(severeLdl.groups.find((group) => group.id === "risk").items.some((entry) => entry.id === "sgfrs-hdlIdx"));

  const noHighRiskSelected = resolve({
    pathway: "Incomplete", state: baseState, currentLdlRaw: "3.0", highRiskConditions: []
  });
  const highRiskGroup = noHighRiskSelected.groups.find((group) => group.id === "high-risk");
  assert.ok(highRiskGroup.note.includes("leave all options unchecked and proceed"));
  assert.ok(highRiskGroup.note.includes("None selected (all options currently unchecked)"));
  assert.equal(noHighRiskSelected.required, 10,
    "high-risk condition context is visible but does not add a separate completion gate");

  const selectedHighRisk = resolve({
    pathway: "ASCVD", state: baseState, currentLdlRaw: "2.1", ldlTreatmentStatus: "treated",
    highRiskConditions: ["Established ASCVD", "Diabetes mellitus"]
  });
  assert.ok(selectedHighRisk.groups.find((group) => group.id === "high-risk").note.includes("Established ASCVD, Diabetes mellitus"));

  const invalidLdl = resolve({
    pathway: "CKD", state: baseState, currentLdlRaw: "99"
  });
  assert.ok(invalidLdl.groups.find((group) => group.id === "lipid").items.some((entry) => entry.id === "current-ldl" && !entry.complete));
  assert.equal(invalidLdl.groups.find((group) => group.id === "lipid").items.some((entry) => entry.id === "ldl-treatment-status"), false);
  assert.equal(invalidLdl.complete, false);
});


test("homepage title is concise and consistent across search and social metadata", () => {
  const title = htmlDocument.match(/<title>([^<]+)<\/title>/i)?.[1] ?? null;
  const openGraphTitle = htmlDocument.match(/<meta\s+property="og:title"\s+content="([^"]+)"\s*\/?>/i)?.[1] ?? null;
  const twitterTitle = htmlDocument.match(/<meta\s+name="twitter:title"\s+content="([^"]+)"\s*\/?>/i)?.[1] ?? null;

  assert.ok(title, "homepage title exists");
  assert.ok(title.length <= 60, "homepage title should be concise (60 characters or fewer); got " + title.length);
  assert.equal(openGraphTitle, title, "OpenGraph title matches the homepage title");
  assert.equal(twitterTitle, title, "Twitter title matches the homepage title");
  assert.match(title, /Singapore SG-FRS-2023/);
});


test("homepage and About page use concise, unique SEO meta descriptions", () => {
  const extractMetaDescription = (source) =>
    source.match(/<meta\s+name="description"\s+content="([^"]+)"\s*\/?>/i)?.[1] ?? null;
  const homepageDescription = extractMetaDescription(htmlDocument);
  const aboutDescription = extractMetaDescription(aboutHtml);

  assert.ok(homepageDescription, "homepage meta description exists");
  assert.ok(aboutDescription, "About page meta description exists");
  for (const [page, description] of [
    ["homepage", homepageDescription],
    ["About page", aboutDescription]
  ]) {
    assert.ok(description.length >= 120 && description.length <= 160,
      `${page} meta description should be concise (120–160 characters); got ${description.length}`);
  }
  assert.notEqual(homepageDescription, aboutDescription,
    "each indexable page should have a unique meta description");
  assert.match(homepageDescription, /SG-FRS-2023/);
  assert.match(aboutDescription, /clinical scope/);
});
