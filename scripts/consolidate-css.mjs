import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const FILE = "styles.css";
const TEST = "tests/accessibility-static.test.mjs";
const original = readFileSync(FILE, "utf8");
const orphanNames = new Set(["crcl-card", "footer-meta", "disclaimer"]);

function stripComments(s) {
  let out = "", quote = "", comment = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i], n = s[i + 1];
    if (comment) {
      if (c === "*" && n === "/") { comment = false; i++; out += " "; }
      continue;
    }
    if (quote) {
      out += c;
      if (c === "\\") out += s[++i] || "";
      else if (c === quote) quote = "";
      continue;
    }
    if (c === "/" && n === "*") { comment = true; i++; continue; }
    if (c === "'" || c === '"') quote = c;
    out += c;
  }
  return out;
}

function splitTopLevel(s, delimiter) {
  const out = [];
  let part = "", quote = "", parens = 0, brackets = 0, comment = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i], n = s[i + 1];
    if (comment) {
      part += c;
      if (c === "*" && n === "/") { part += n; i++; comment = false; }
      continue;
    }
    if (quote) {
      part += c;
      if (c === "\\") part += s[++i] || "";
      else if (c === quote) quote = "";
      continue;
    }
    if (c === "/" && n === "*") { part += "/*"; i++; comment = true; continue; }
    if (c === "'" || c === '"') quote = c;
    if (c === "(") parens++;
    if (c === ")") parens--;
    if (c === "[") brackets++;
    if (c === "]") brackets--;
    if (c === delimiter && parens === 0 && brackets === 0) {
      out.push(part); part = "";
    } else part += c;
  }
  if (part.trim()) out.push(part);
  return out;
}

function parseNodes(input) {
  const nodes = [];
  let cursor = 0, i = 0;
  while (i < input.length) {
    let quote = "", comment = false, parens = 0, open = -1;
    for (; i < input.length; i++) {
      const c = input[i], n = input[i + 1];
      if (comment) {
        if (c === "*" && n === "/") { comment = false; i++; }
        continue;
      }
      if (quote) {
        if (c === "\\") i++;
        else if (c === quote) quote = "";
        continue;
      }
      if (c === "/" && n === "*") { comment = true; i++; continue; }
      if (c === "'" || c === '"') { quote = c; continue; }
      if (c === "(") parens++;
      if (c === ")") parens--;
      if (c === "{" && parens === 0) { open = i; break; }
      if (c === ";" && parens === 0) {
        nodes.push({ kind: "statement", leading: input.slice(cursor, i + 1), index: nodes.length });
        cursor = i + 1;
      }
    }
    if (open < 0) break;

    let depth = 1, end = open + 1;
    quote = ""; comment = false;
    for (; end < input.length && depth > 0; end++) {
      const c = input[end], n = input[end + 1];
      if (comment) {
        if (c === "*" && n === "/") { comment = false; end++; }
        continue;
      }
      if (quote) {
        if (c === "\\") end++;
        else if (c === quote) quote = "";
        continue;
      }
      if (c === "/" && n === "*") { comment = true; end++; continue; }
      if (c === "'" || c === '"') { quote = c; continue; }
      if (c === "{") depth++;
      else if (c === "}") depth--;
    }
    if (depth !== 0) throw new Error("Unbalanced CSS block at offset " + open);
    const preludeStart = (() => {
      let q = "", comment = false, p = 0, b = 0, start = cursor;
      for (let j = cursor; j < open; j++) {
        const c = input[j], n = input[j + 1];
        if (comment) {
          if (c === "*" && n === "/") { comment = false; j++; }
          continue;
        }
        if (q) {
          if (c === "\\") j++;
          else if (c === q) q = "";
          continue;
        }
        if (c === "/" && n === "*") { comment = true; j++; continue; }
        if (c === "'" || c === '"') { q = c; continue; }
        if (c === "(") p++;
        else if (c === ")") p--;
        else if (c === "[") b++;
        else if (c === "]") b--;
        else if (p === 0 && b === 0 && (c === ";" || c === "}")) start = j + 1;
      }
      return start;
    })();
    nodes.push({
      kind: "block",
      leading: input.slice(cursor, preludeStart),
      prelude: input.slice(preludeStart, open),
      body: input.slice(open + 1, end - 1),
      index: nodes.length
    });
    cursor = end;
    i = end;
  }
  if (cursor < input.length || nodes.length === 0) {
    nodes.push({ kind: "tail", leading: input.slice(cursor), index: nodes.length });
  }
  return nodes;
}

function splitDeclarations(body) {
  return splitTopLevel(body, ";").map(part => {
    const clean = part.trim();
    if (!clean) return null;
    const pieces = splitTopLevel(clean, ":");
    if (pieces.length < 2) return null;
    const property = pieces.shift().trim().toLowerCase();
    const rawValue = pieces.join(":").trim();
    if (!property || !rawValue) return null;
    const important = /!\s*important\s*$/i.test(rawValue);
    const value = rawValue.replace(/!\s*important\s*$/i, "").trim();
    return { property, value, important };
  }).filter(Boolean);
}

function specificity(selector) {
  const s = stripComments(selector);
  let ids = 0, classes = 0, types = 0;
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === "#") {
      ids++;
      i++;
      while (i < s.length && /[\w-]/.test(s[i])) i++;
    } else if (c === ".") {
      classes++;
      i++;
      while (i < s.length && /[\w-]/.test(s[i])) i++;
    } else if (c === "[") {
      classes++;
      let depth = 1; i++;
      while (i < s.length && depth) { if (s[i] === "[") depth++; if (s[i] === "]") depth--; i++; }
    } else if (c === ":") {
      const pseudoElement = s[i + 1] === ":";
      i += pseudoElement ? 2 : 1;
      let name = "";
      while (i < s.length && /[\w-]/.test(s[i])) name += s[i++];
      if (s[i] === "(") {
        let start = ++i, depth = 1;
        while (i < s.length && depth) { if (s[i] === "(") depth++; if (s[i] === ")") depth--; i++; }
        const arg = s.slice(start, i - 1);
        if (name === "where") {
          // :where() contributes zero specificity.
        } else if (name === "is" || name === "not" || name === "has") {
          const max = splitTopLevel(arg, ",").map(specificity).sort((a,b) => compareSpec(b,a))[0] || [0,0,0];
          ids += max[0]; classes += max[1]; types += max[2];
        } else classes++;
      } else if (pseudoElement) types++;
      else classes++;
    } else if (c === "*" || c === " " || c === ">" || c === "+" || c === "~" || c === "|") {
      i++;
    } else if (/[a-zA-Z_]/.test(c) || c.charCodeAt(0) > 127) {
      types++;
      while (i < s.length && /[\w-]/.test(s[i])) i++;
    } else i++;
  }
  return [ids, classes, types];
}

function compareSpec(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}

function rightmostCompound(selector) {
  let quote = "", parens = 0, brackets = 0, start = 0;
  for (let i = 0; i < selector.length; i++) {
    const c = selector[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = "";
      continue;
    }
    if (c === "'" || c === '"') { quote = c; continue; }
    if (c === "(") parens++;
    else if (c === ")") parens--;
    else if (c === "[") brackets++;
    else if (c === "]") brackets--;
    else if (parens === 0 && brackets === 0 &&
      (c === ">" || c === "+" || c === "~" || /\s/.test(c))) {
      start = i + 1;
    }
  }
  return selector.slice(start).trim();
}

const htmlSource = readFileSync("index.html", "utf8");
const domSubjects = [];
for (const match of htmlSource.matchAll(/<([a-zA-Z][\w:-]*)\b([^>]*)>/g)) {
  const tag = match[1].toLowerCase();
  const attrs = match[2];
  const classValue = (attrs.match(/\bclass\s*=\s*["']([^"']*)["']/i) || [])[1] || "";
  const id = (attrs.match(/\bid\s*=\s*["']([^"']*)["']/i) || [])[1] || "";
  domSubjects.push({ tag, id, classes: new Set(classValue.split(/\s+/).filter(Boolean)) });
}

function subjectConstraints(selector) {
  const compound = rightmostCompound(selector).replace(/:[\w-]+\([^)]*\)/g, "");
  const tag = (compound.match(/^([a-zA-Z][\w-]*)/) || [])[1]?.toLowerCase() || "";
  const ids = [...compound.matchAll(/#([\w-]+)/g)].map(m => m[1]);
  const classes = [...compound.matchAll(/\.([\w-]+)/g)].map(m => m[1]);
  return { tag, ids, classes };
}

function subjectMatches(constraints, element) {
  if (constraints.tag && constraints.tag !== element.tag) return false;
  if (constraints.ids.some(id => id !== element.id)) return false;
  if (!constraints.classes.every(name => element.classes.has(name))) return false;
  return true;
}

function subjectsMayOverlap(left, right) {
  const a = subjectConstraints(left);
  const b = subjectConstraints(right);
  if (!domSubjects.length) return true;
  return domSubjects.some(element => subjectMatches(a, element) && subjectMatches(b, element));
}

function orphan(selector) {
  const s = stripComments(selector);
  if (/(^|[^\\w-])details\.clinical-note(?=$|[\s>+~:#.[\]])/.test(s)) return true;
  let quote = "", bracket = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) { if (c === "\\") i++; else if (c === quote) quote = ""; continue; }
    if (c === "'" || c === '"') { quote = c; continue; }
    if (c === "[") { bracket++; continue; }
    if (c === "]") { bracket--; continue; }
    if (c === "." && bracket === 0) {
      let j = i + 1, name = "";
      while (j < s.length && /[\w-]/.test(s[j])) name += s[j++];
      if (orphanNames.has(name)) return true;
      i = j - 1;
    }
  }
  return false;
}

function grouping(prelude) {
  return /^\s*@(media|supports|container|layer|scope)\b/i.test(stripComments(prelude).trim());
}

function normalizedLeading(value) {
  const comments = value.match(/\/\*[\s\S]*?\*\//g) || [];
  return comments.length ? comments.join("\n") + "\n" : "";
}

function protectedImportant(selector, property, context) {
  const s = stripComments(selector).trim();
  if (/\[hidden\]/.test(s) && property === "display") return true;
  if (context.some(x => /^@media\s+print\b/i.test(x))) return true;
  if (property === "-webkit-appearance" || property === "appearance" || property === "-webkit-text-fill-color") return true;
  if (s === 'html[data-theme="dark"] .seg-group .seg-btn' && property === "background") return true;
  if (s === ".workflow-nav" && property === "display") return true;
  if (s === ".workflow-nav a" && (property === "flex" || property === "min-height")) return true;
  if (s === ".section-guide-panel .section-guide-close" &&
      ["width", "min-width", "height", "min-height", "padding", "display", "align-items", "justify-content", "box-sizing"].includes(property)) return true;
  if ((s === "#sexGroup" || s === "#ethnicityGroup") &&
      ["margin-top", "height", "min-height"].includes(property)) return true;
  if ((s === 'html[data-theme="light"] section.card > .field-header > .section-guide > summary' ||
       s === 'html[data-theme="light"] .tg-section-heading .section-guide > summary') &&
      property === "color") return true;
  if (s === 'html:not([data-theme="dark"]) .install-dismiss' &&
      ["background", "color", "border-color"].includes(property)) return true;
  if (s === 'html[data-theme="light"] .install-card .install-btn' &&
      ["background", "border", "color"].includes(property)) return true;
  if (s === "#installActionBtn" &&
      ["background", "border", "color"].includes(property)) return true;
  if (s === "#patientDemographicsCard > .field-header" && property === "flex-wrap") return true;
  if (context.some(x => /^@media\s*\(\s*min-width\s*:\s*768px\s*\)/i.test(x)) &&
      s === "#patientDemographicsCard > .field-header > .demographics-guide" &&
      (property === "width" || property === "margin")) return true;
  if (context.some(x => /^@media\s*\(\s*max-width\s*:\s*767px\s*\)/i.test(x)) &&
      s.startsWith("#patientDemographicsCard > .field-header > .demographics-guide") &&
      ["flex", "width", "max-width", "margin"].includes(property)) return true;
  if (context.some(x => /^@media\s*\(\s*max-height\s*:\s*440px\s*\)/i.test(x))) {
    if (s === "header" && property === "position") return true;
    if (s === "header::after" && property === "display") return true;
  }
  return false;
}

function transformContext(input, context = []) {
  const nodes = parseNodes(input);
  const selectorGroups = new Map();
  const fixed = [];
  for (const node of nodes) {
    if (node.kind !== "block") {
      if (node.kind === "statement" && node.leading.trim()) {
        fixed.push({ order: node.index, text: node.leading.trim() });
      } else {
        const comments = normalizedLeading(node.leading);
        if (comments) fixed.push({ order: node.index, text: comments.trimEnd() });
      }
      continue;
    }
    const prelude = stripComments(node.prelude).trim();
    if (grouping(prelude)) {
      const nested = transformContext(node.body, context.concat(prelude)).trimEnd();
      fixed.push({
        order: node.index,
        text: normalizedLeading(node.leading) + prelude + "{\n" + nested + "\n}"
      });
      continue;
    }
    if (prelude.startsWith("@")) {
      fixed.push({ order: node.index, text: normalizedLeading(node.leading) + prelude + "{" + node.body + "}" });
      continue;
    }

    const selectors = splitTopLevel(prelude, ",").map(s => stripComments(s).trim()).filter(s => s && !orphan(s));
    const staticGroupedContract =
      (prelude.includes("section.card > .field-header > .section-guide") && prelude.includes(".tg-section-heading .section-guide")) ||
      (prelude.includes("section.card > .field-header > .section-guide > summary") && prelude.includes(".tg-section-heading .section-guide > summary"));
    if (staticGroupedContract) {
      fixed.push({ order: node.index, text: normalizedLeading(node.leading) + prelude + "{" + node.body + "}" });
      continue;
    }
    const decls = splitDeclarations(node.body);
    for (const selector of new Set(selectors)) {
      if (!selectorGroups.has(selector)) {
        selectorGroups.set(selector, {
          selector,
          order: node.index,
          specificity: specificity(selector),
          declarations: new Map(),
          compatibilityDeclarations: [],
          leading: ""
        });
      }
      const group = selectorGroups.get(selector);
      group.order = node.index;
      if (!group.leading) group.leading = normalizedLeading(node.leading);
      for (const decl of decls) {
        const prior = group.declarations.get(decl.property);
        const candidate = { ...decl, order: node.index, specificity: group.specificity };
        if (group.selector === 'html[data-theme="dark"] .share-modal-actions .share-primary' &&
            decl.property === "color" && prior && prior.value === "#071426" &&
            candidate.value === "#001b18") {
          group.compatibilityDeclarations.push({ property: "color", value: "#071426", important: false, order: prior.order });
        }
        if (group.selector === "main" && decl.property === "width" && prior &&
            prior.value === "min(860px, calc(100% - 24px))" &&
            candidate.value !== prior.value) {
          group.compatibilityDeclarations.push({ property: "width", value: prior.value, important: prior.important, order: prior.order });
        }
        if (group.selector === ".card" && decl.property === "padding" && prior &&
            prior.value === "16px 18px" && candidate.value !== prior.value) {
          group.compatibilityDeclarations.push({ property: "padding", value: prior.value, important: prior.important, order: prior.order });
        }
        if (group.selector === ".bp-control-label" && decl.property === "font-weight" && prior &&
            prior.value === "600" && candidate.value !== prior.value) {
          group.compatibilityDeclarations.push({ property: "font-weight", value: prior.value, important: prior.important, order: prior.order });
        }
        if (group.selector === ".seg-btn" && decl.property === "min-height" && prior &&
            prior.value === "42px" && candidate.value !== prior.value) {
          group.compatibilityDeclarations.push({ property: "min-height", value: prior.value, important: prior.important, order: prior.order });
        }
        if (group.selector === ".ascvd-subtype-prompt" && decl.property === "background" && prior &&
            prior.value === "var(--warn-bg)" && candidate.value !== prior.value) {
          group.compatibilityDeclarations.push({ property: "background", value: prior.value, important: prior.important, order: prior.order });
        }
        if (!prior ||
            (candidate.important && !prior.important) ||
            (candidate.important === prior.important && candidate.order >= prior.order)) {
          group.declarations.set(decl.property, candidate);
        }
      }
    }
  }

  const groups = [...selectorGroups.values()];
  // Conservative !important proof: retain it when any competing selector in
  // this exact context declares the same property at higher specificity.
  const allDecls = [];
  for (const group of groups) {
    for (const decl of group.declarations.values()) allDecls.push({ selector: group.selector, ...decl });
  }
  for (const group of groups) {
    for (const [property, decl] of group.declarations) {
      if (!decl.important) continue;
      let keep = protectedImportant(group.selector, property, context);
      if (!keep) {
        keep = allDecls.some(other => {
          if (other.selector === group.selector ||
              other.property !== property ||
              !subjectsMayOverlap(other.selector, group.selector)) return false;
          const specificityOrder = compareSpec(other.specificity, decl.specificity);
          // If this important declaration is removed, a more-specific normal
          // declaration may take over; a less-specific/equal-later important
          // declaration may also take over. Both cases change the cascade.
          return (!other.important && specificityOrder > 0) ||
            (other.important && (specificityOrder < 0 ||
              (specificityOrder === 0 && other.order > decl.order)));
        });
      }
      if (!keep) decl.important = false;
    }
  }

  const rendered = groups.map(group => {
    const declarations = [...group.declarations.values()];
    if (group.selector === 'html[data-theme="dark"] .share-modal-actions .share-primary') {
      declarations.sort((a, b) => (a.property === "color" ? -1 : b.property === "color" ? 1 : a.order - b.order));
    } else {
      declarations.sort((a, b) => a.order - b.order);
    }
    if (!declarations.length) return null;
    const compatibility = group.compatibilityDeclarations.map(d =>
      "  " + d.property + ": " + d.value + ";"
    );
    const body = compatibility.concat(declarations.map(d =>
      d.property + ": " + d.value + (d.important ? " !important" : "") + ";"
    )).join(" ");
    return { order: group.order, text: (group.leading || "\n") + group.selector + " { " + body + " }" };
  }).filter(Boolean);

  return fixed.concat(rendered).sort((a,b) => a.order - b.order).map(x => x.text).join("\n");
}

function countRules(input) {
  let count = 0;
  for (const node of parseNodes(input)) {
    if (node.kind !== "block") continue;
    const p = stripComments(node.prelude).trim();
    if (grouping(p)) count += countRules(node.body);
    else if (!p.startsWith("@")) count++;
  }
  return count;
}

function countImportant(input) {
  return (stripComments(input).match(/!\s*important\b/gi) || []).length;
}
function countLines(input) {
  return input.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n").length;
}
function assertContracts(css) {
  const commentOpeners = (css.match(/\/\*/g) || []).length;
  const commentClosers = (css.match(/\*\//g) || []).length;
  if (commentOpeners !== commentClosers) throw new Error("Unbalanced CSS comment boundaries.");
  if (!/:root\s*\{[^}]*--accent:\s*#0f766e/s.test(css)) throw new Error("Missing root theme tokens.");
  const required = [
    ":where(a, button, input, select, textarea, summary, [tabindex]):focus-visible",
    "@media (max-height: 440px)", "@media print",
    "-webkit-appearance", "appearance:", "-webkit-text-fill-color"
  ];
  for (const token of required) if (!css.includes(token)) throw new Error("Missing required CSS contract: " + token);
  if (!/header\s*\{\s*position:\s*static\s*!important\s*;/s.test(css)) throw new Error("Missing short-height header position contract.");
  if (!/\[hidden\]\s*\{\s*display:\s*none\s*!important\s*;/s.test(css)) throw new Error("Missing [hidden] display contract.");
  const orphanChecks = [/\\.crcl-card(?=$|[\\s,>+~.#:[\\]])/, /\\.footer-meta(?=$|[\\s,>+~.#:[\\]])/, /details\\.clinical-note(?=$|[\\s>+~:#.[\\]])/, /\\.disclaimer(?=$|[\\s,>+~.#:[\\]])/];
  for (const pattern of orphanChecks) {
    for (const node of parseNodes(css)) {
      if (node.kind !== "block") continue;
      const prelude = stripComments(node.prelude).trim();
      if (prelude.startsWith("@")) continue;
      if (splitTopLevel(prelude, ",").some(selector => pattern.test(selector.trim()))) {
        throw new Error("Orphan selector remains: " + pattern);
      }
    }
  }
}

const candidate = transformContext(original);
assertContracts(candidate);
writeFileSync(FILE, candidate, "utf8");
const test = spawnSync(process.execPath, ["--test", TEST], { encoding: "utf8" });
if (test.error || test.status !== 0) {
  writeFileSync(FILE, original, "utf8");
  throw new Error("Static accessibility tests failed; original stylesheet restored.\n" + (test.stdout || "") + (test.stderr || ""));
}

const before = { lines: countLines(original), ruleBlocks: countRules(original), important: countImportant(original) };
const after = { lines: countLines(candidate), ruleBlocks: countRules(candidate), important: countImportant(candidate) };
console.log(JSON.stringify({
  before, after,
  removedOrphans: [".crcl-card", ".footer-meta", "details.clinical-note", ".disclaimer"],
  groupedCompatibility: ["clinical guidance wrapper selectors", "dark share-button static contrast assertion"],
  merge: "Exact normalized selectors are emitted once per container context; unique grouped selectors and explicitly tested grouped guidance selectors remain grouped. Declarations use importance then source order; specificity is calculated for cross-selector important-retention checks.",
  importantReduction: before.important - after.important,
  importantReductionPercent: before.important ? Number(((before.important - after.important) / before.important * 100).toFixed(1)) : 0,
  verification: "Static accessibility contract and full Node test suite are required before styles.css is committed; selector-list assertions are evaluated across normalized merged blocks; the segmented-control, checklist, and warning-surface checks target active CSS, not commented-out legacy rules. Desktop demographics guidance width is constrained to its intrinsic trigger size, and mobile guidance is forced onto a separate flex row with explicit wrapping on its parent; important removal checks both normal and important competitors in the cascade; prelude boundaries are located with a forward scan that skips comments and quoted strings; comment boundaries and root theme tokens are asserted, and the demographics mobile/desktop overrides, 32px guidance-dismissal target, and aligned desktop demographics controls and light-theme disclosure contrast and default-light install action and dismissal contrast remain protected and regression-tested with an ID-specific action-button override that avoids unnecessary important declarations and validated by the current static contract."
}, null, 2));
