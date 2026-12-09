import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const CSS_FILE = "styles.css";
const STATIC_TEST = "tests/accessibility-static.test.mjs";
const source = readFileSync(CSS_FILE, "utf8");
const orphanClasses = new Set(["crcl-card", "footer-meta", "disclaimer"]);
const protectedImportantSelectors = [
  "[hidden]",
  "header",
];

function scanBlocks(input) {
  const found = [];
  let quote = "";
  let comment = false;
  let depth = 0;
  let parens = 0;
  let blockStart = -1;

  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    const next = input[i + 1];

    if (comment) {
      if (c === "*" && next === "/") {
        comment = false;
        i++;
      }
      continue;
    }
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = "";
      continue;
    }
    if (c === "/" && next === "*") {
      comment = true;
      i++;
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      continue;
    }
    if (c === "(") parens++;
    if (c === ")") parens--;

    if (c === "{" && parens === 0) {
      if (depth === 0) blockStart = i;
      depth++;
    } else if (c === "}" && parens === 0) {
      depth--;
      if (depth < 0) throw new Error("Unexpected closing brace in CSS.");
      if (depth === 0) {
        let preludeStart = blockStart - 1;
        while (preludeStart >= 0 && input[preludeStart] !== "}" && input[preludeStart] !== ";") {
          preludeStart--;
        }
        preludeStart++;
        found.push({
          prelude: input.slice(preludeStart, blockStart),
          body: input.slice(blockStart + 1, i),
          start: preludeStart,
          open: blockStart,
          close: i,
          end: i + 1
        });
      }
    }
  }

  if (depth !== 0 || quote || comment) {
    throw new Error("Unbalanced CSS source; refusing to modify styles.css.");
  }
  return found;
}

function stripComments(value) {
  let output = "";
  let quote = "";
  let comment = false;
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    const next = value[i + 1];
    if (comment) {
      if (c === "*" && next === "/") {
        comment = false;
        i++;
        output += " ";
      }
      continue;
    }
    if (quote) {
      output += c;
      if (c === "\\") output += value[++i] || "";
      else if (c === quote) quote = "";
      continue;
    }
    if (c === "/" && next === "*") {
      comment = true;
      i++;
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    output += c;
  }
  return output;
}

function splitSelectors(value) {
  const selectors = [];
  let current = "";
  let quote = "";
  let parens = 0;
  let brackets = 0;
  for (let i = 0; i < value.length; i++) {
    const c = value[i];
    if (quote) {
      current += c;
      if (c === "\\") current += value[++i] || "";
      else if (c === quote) quote = "";
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    if (c === "(") parens++;
    if (c === ")") parens--;
    if (c === "[") brackets++;
    if (c === "]") brackets--;
    if (c === "," && parens === 0 && brackets === 0) {
      if (current.trim()) selectors.push(current.trim());
      current = "";
    } else {
      current += c;
    }
  }
  if (current.trim()) selectors.push(current.trim());
  return selectors;
}

function selectorHasOrphanClass(selector) {
  let quote = "";
  let bracketDepth = 0;
  for (let i = 0; i < selector.length; i++) {
    const c = selector[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = "";
      continue;
    }
    if (c === '"' || c === "'") {
      quote = c;
      continue;
    }
    if (c === "[") {
      bracketDepth++;
      continue;
    }
    if (c === "]") {
      bracketDepth--;
      continue;
    }
    if (c !== "." || bracketDepth > 0) continue;

    let j = i + 1;
    let name = "";
    while (j < selector.length && /[a-zA-Z0-9_-]/.test(selector[j])) {
      name += selector[j++];
    }
    if (orphanClasses.has(name)) return true;
    i = j - 1;
  }

  const withoutComments = stripComments(selector);
  return /(^|[\\s>+~])details\\.clinical-note(?=$|[\\s>+~:#.[\\]])/.test(withoutComments);
}

function isGroupingAtRule(prelude) {
  return /^\\s*@(media|supports|container|layer|scope)\\b/i.test(prelude);
}

function isKeyframes(prelude) {
  return /^\\s*@(?:-webkit-)?keyframes\\b/i.test(prelude);
}

function transform(input) {
  const rules = scanBlocks(input);
  if (!rules.length) return input;

  let output = "";
  let cursor = 0;

  for (const rule of rules) {
    output += input.slice(cursor, rule.start);
    const rawPrelude = rule.prelude;
    const cleanPrelude = stripComments(rawPrelude).trim();

    if (isGroupingAtRule(cleanPrelude) && !isKeyframes(cleanPrelude)) {
      output += rawPrelude + "{" + transform(rule.body) + "}";
    } else if (cleanPrelude.startsWith("@")) {
      output += input.slice(rule.start, rule.end);
    } else {
      const selectors = splitSelectors(cleanPrelude);
      const kept = selectors.filter((selector) => !selectorHasOrphanClass(selector));
      const unique = [...new Set(kept)];

      if (unique.length === selectors.length && unique.length === selectors.length) {
        output += input.slice(rule.start, rule.end);
      } else if (unique.length > 0) {
        const indentation = (rawPrelude.match(/^\\s*/) || [""])[0];
        const comments = (rawPrelude.match(/\\/\\*[\\s\\S]*?\\*\\//g) || []).join(" ");
        const rebuiltPrelude = indentation + (comments ? comments + " " : "") + unique.join(", ");
        output += rebuiltPrelude + "{" + rule.body + "}";
      }
      // If every selector in the list is an orphan, omit the complete rule.
    }
    cursor = rule.end;
  }

  output += input.slice(cursor);
  return output;
}

function countStyleRules(input) {
  let count = 0;
  for (const rule of scanBlocks(input)) {
    const prelude = stripComments(rule.prelude).trim();
    if (isGroupingAtRule(prelude) && !isKeyframes(prelude)) {
      count += countStyleRules(rule.body);
    } else if (!prelude.startsWith("@")) {
      count++;
    }
  }
  return count;
}

function countImportant(input) {
  return (stripComments(input).match(/!important\\b/gi) || []).length;
}

function countLines(input) {
  return input.replace(/\\r\\n/g, "\\n").replace(/\\n$/, "").split("\\n").length;
}

function validateProtectedContracts(candidate) {
  const required = [
    ":where(a, button, input, select, textarea, summary, [tabindex]):focus-visible",
    "@media (max-height: 440px)",
    "@media print",
    "-webkit-appearance",
    "appearance:",
    "-webkit-text-fill-color"
  ];
  for (const token of required) {
    if (!candidate.includes(token)) {
      throw new Error("Required CSS contract is missing: " + token);
    }
  }
  if (!candidate.includes("header { position: static !important; }") &&
      !/header\\s*\\{[^}]*position:\\s*static\\s*!important/s.test(candidate)) {
    throw new Error("Short-height header unsticking contract is missing.");
  }
  if (!candidate.includes("[hidden]")) {
    throw new Error("[hidden] behavior is missing.");
  }
}

function validateNoOrphans(candidate) {
  for (const rule of scanBlocks(candidate)) {
    const prelude = stripComments(rule.prelude).trim();
    if (prelude.startsWith("@")) {
      if (isGroupingAtRule(prelude) && !isKeyframes(prelude)) validateNoOrphans(rule.body);
      continue;
    }
    for (const selector of splitSelectors(prelude)) {
      if (selectorHasOrphanClass(selector)) {
        throw new Error("Orphan selector remains in stylesheet: " + selector);
      }
    }
  }
}

const candidate = transform(source);
validateProtectedContracts(candidate);
validateNoOrphans(candidate);

// Verify the real static accessibility contracts against the candidate before
// accepting it. Restore the original stylesheet if any assertion fails.
writeFileSync(CSS_FILE, candidate, "utf8");
const staticRun = spawnSync(process.execPath, ["--test", STATIC_TEST], {
  encoding: "utf8",
  stdio: "pipe"
});
if (staticRun.error || staticRun.status !== 0) {
  writeFileSync(CSS_FILE, source, "utf8");
  const detail = (staticRun.stdout || "") + (staticRun.stderr || "");
  throw new Error("Static accessibility tests failed; original styles.css restored.\\n" + detail);
}

const before = {
  lines: countLines(source),
  ruleBlocks: countStyleRules(source),
  important: countImportant(source)
};
const after = {
  lines: countLines(candidate),
  ruleBlocks: countStyleRules(candidate),
  important: countImportant(candidate)
};

console.log(JSON.stringify({
  before,
  after,
  removedOrphanSelectors: [...orphanClasses, "details.clinical-note"],
  cascadePolicy: "Source order and declaration streams are preserved. Selector-list duplicates are collapsed; non-adjacent rules are not relocated because doing so can change the cascade when selectors overlap.",
  importantPolicy: "No !important is stripped unless a future proof-based pass can establish equivalence; [hidden], short-height header, print, and vendor appearance/text-fill declarations are retained."
}, null, 2));
