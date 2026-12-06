import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const issueTemplateDir = path.join(root, ".github/ISSUE_TEMPLATE");

function readTopLevelDescription(source, file) {
  const match = source.match(/^description:\s*(.*?)\s*$/m);
  assert.ok(match, file + " must define a top-level description");

  const scalar = match[1];
  assert.ok(
    scalar.startsWith('"') || scalar.startsWith("'"),
    file + " top-level description must be quoted to avoid YAML parsing errors from punctuation such as colon-space"
  );

  if (scalar.startsWith('"')) {
    try {
      return JSON.parse(scalar);
    } catch {
      assert.fail(file + " has an invalid double-quoted YAML description");
    }
  }

  assert.ok(scalar.endsWith("'"), file + " has an unterminated single-quoted YAML description");
  return scalar.slice(1, -1).replace(/''/g, "'");
}

test("GitHub issue-form descriptions are quoted and satisfy the 3–200 character limit", () => {
  const templates = readdirSync(issueTemplateDir)
    .filter(name => /\.ya?ml$/i.test(name))
    .sort();

  assert.ok(templates.length > 0, "at least one GitHub issue-form YAML template must exist");

  for (const name of templates) {
    const file = path.join(issueTemplateDir, name);
    const description = readTopLevelDescription(readFileSync(file, "utf8"), name);
    assert.equal(typeof description, "string", name + " description must be a string");
    assert.ok(description.length >= 3 && description.length <= 200,
      name + " top-level description must be 3–200 characters; got " + description.length);
  }
});
