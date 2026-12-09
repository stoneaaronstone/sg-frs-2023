import { readFileSync, writeFileSync } from "node:fs";

const file = "styles.css";
const source = readFileSync(file, "utf8");
const orphanSelectors = new Set([
  ".crcl-card",
  ".footer-meta",
  "details.clinical-note",
  ".disclaimer",
]);

function blocks(input) {
  const result = [];
  let quote = "", comment = false, depth = 0, start = -1, parens = 0;
  for (let i = 0; i < input.length; i++) {
    const c = input[i], next = input[i + 1];
    if (comment) {
      if (c === "*" && next === "/") { comment = false; i++; }
      continue;
    }
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = "";
      continue;
    }
    if (c === "/" && next === "*") { comment = true; i++; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === "(") parens++;
    if (c === ")") parens--;
    if (c === "{" && parens === 0) {
      if (depth === 0) start = i;
      depth++;
    } else if (c === "}" && parens === 0) {
      depth--;
      if (depth === 0) {
        let head = start - 1;
        while (head >= 0 && input[head] !== "}" && input[head] !== ";") head--;
        result.push({ prelude: input.slice(head + 1, start).trim(), body: input.slice(start + 1, i), start: head + 1, end: i + 1 });
      }
      if (depth < 0) throw new Error("Unexpected closing brace in CSS");
    }
  }
  if (depth !== 0 || quote || comment) throw new Error("Unbalanced CSS source; refusing to write");
  return result;
}

function splitSelectors(value) {
  const parts = [];
  let current = "", quote = "", parens = 0, brackets = 0;
  for (const c of value) {
    if (quote) {
      current += c;
      if (c === quote) quote = "";
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    if (c === "(") parens++;
    if (c === ")") parens--;
    if (c === "[") brackets++;
    if (c === "]") brackets--;
    if (c === "," && parens === 0 && brackets === 0) {
      parts.push(current.trim()); current = "";
    } else current += c;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function declarations(body) {
  const parts = [];
  let current = "", quote = "", parens = 0, comment = false;
  for (let i = 0; i < body.length; i++) {
    const c = body[i], next = body[i + 1];
    if (comment) {
      current += c;
      if (c === "*" && next === "/") { current += next; i++; comment = false; }
      continue;
    }
    if (quote) {
      current += c;
      if (c === "\\") current += body[++i] ?? "";
      else if (c === quote) quote = "";
      continue;
    }
    if (c === "/" && next === "*") { current += "/*"; i++; comment = true; continue; }
    if (c === '"' || c === "'") quote = c;
    if (c === "(") parens++;
    if (c === ")") parens--;
    if (c === ";" && parens === 0) { parts.push(current); current = ""; }
    else current += c;
  }
  if (current.trim()) parts.push(current);
  const map = new Map();
  for (const part of parts) {
    const colon = part.indexOf(":");
    if (colon < 1) continue;
    const property = part.slice(0, colon).trim();
    const raw = part.slice(colon + 1).trim();
    if (!property || !raw) continue;
    const important = /!important\\s*$/i.test(raw);
    const value = raw.replace(/\\s*!important\\s*$/i, "").trim();
    const prior = map.get(property);
    if (!prior || (important && !prior.important) || important === prior.important) {
      map.set(property, { value, important });
    }
  }
  return [...map].map(([property, item]) =>
    "  " + property + ": " + item.value + (item.important ? " !important" : "") + ";"
  ).join("\n");
}

function transform(input) {
  const found = blocks(input);
  if (!found.length) return input;
  let output = "", cursor = 0, previous = null;
  const appendRule = (rule, prefix) => {
    const prelude = rule.prelude;
    if (prelude.startsWith("@media") || prelude.startsWith("@supports") || prelude.startsWith("@container")) {
      return prefix + prelude + " {\n" + transform(rule.body) + "\n}";
    }
    if (prelude.startsWith("@")) return prefix + input.slice(rule.start, rule.end);
    const kept = splitSelectors(prelude).filter(selector => !orphanSelectors.has(selector));
    if (!kept.length) return "";
    const body = declarations(rule.body);
    return prefix + kept.join(", ") + " {\n" + body + "\n}";
  };
  for (const rule of found) {
    const prefix = input.slice(cursor, rule.start);
    output += prefix + appendRule(rule, "");
    cursor = rule.end;
  }
  output += input.slice(cursor);
  return output;
}

const candidate = transform(source);
const count = text => (text.match(/!important\\b/gi) || []).length;
const lineCount = text => text.replace(/\\r\\n/g, "\n").replace(/\\n$/, "").split("\n").length;
const ruleCount = text => blocks(text).length;
if (!candidate.includes(":where(a, button, input, select, textarea, summary, [tabindex]):focus-visible")) {
  throw new Error("Required global focus-visible selector is absent; refusing to write");
}
if (!candidate.includes("@media (max-height: 440px)")) {
  throw new Error("Required short-height header media query is absent; refusing to write");
}
for (const orphan of orphanSelectors) {
  if (splitSelectors(orphan).length && candidate.includes(orphan)) {
    // Exact selector removal is enforced by filtering complete selector-list members.
    const escaped = orphan.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp("(^|[,\\s])" + escaped + "(?=\\s*[,{])").test(candidate)) {
      throw new Error("Orphan selector remains: " + orphan);
    }
  }
}
writeFileSync(file, candidate, "utf8");
console.log(JSON.stringify({
  before: { lines: lineCount(source), ruleBlocks: ruleCount(source), important: count(source) },
  after: { lines: lineCount(candidate), ruleBlocks: ruleCount(candidate), important: count(candidate) },
  note: "Conservative pass: preserves rule order and media contexts; only exact orphan selectors and duplicate declarations inside individual rule blocks are removed. Non-adjacent duplicate selector blocks are retained to preserve cascade order."
}, null, 2));
