import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("primary-source register uses the current Healthier SG lipid protocol URL", async () => {
  const paths = [
    "SOURCES.md",
    "docs/clinical-hazard-analysis.md",
    "docs/clinical-rule-traceability.md",
  ];
  const documents = await Promise.all(paths.map(read));
  const combined = documents.join("\n");
  assert.match(
    documents[0],
    /https:\/\/www\.primarycarepages\.sg\/healthier-sg\/care-protocols\/chronic\/lipid-disorders/,
  );
  assert.doesNotMatch(
    combined,
    /https:\/\/www\.primarycarepages\.sg\/healthier-sg\/care-protocols\/chronic-care-protocols\/lipid-disorders/,
  );
});

test("source URL verification script and manual workflow are documented and present", async () => {
  const [script, workflow, releaseProcess] = await Promise.all([
    read("scripts/check-source-links.mjs"),
    read(".github/workflows/source-links.yml"),
    read("docs/release-process.md"),
  ]);
  assert.match(script, /redirect:\s*"follow"/);
  const syntaxCheck = spawnSync(process.execPath, ["--check", fileURLToPath(new URL("../scripts/check-source-links.mjs", import.meta.url))], { encoding: "utf8" });
  assert.equal(syntaxCheck.status, 0, syntaxCheck.stderr);
  assert.match(script, /finalUrl/);
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /node scripts\/check-source-links\.mjs/);
  assert.match(releaseProcess, /Source URL verification is a release gate/);
});

test("current risk-management and superseded pre-release records identify v2.0.1", async () => {
  const [risk, preRelease] = await Promise.all([
    read("docs/risk-management-file.md"),
    read("PRE_RELEASE_AUDIT.md"),
  ]);
  assert.match(risk, /Application release baseline:\*\* v2\.0\.1/);
  assert.doesNotMatch(risk, /v2\.0\.0 remains the published release|v2\.0\.1 is not released/);
  assert.match(preRelease, /current published application release is v2\.0\.1/i);
});

test("published privacy policy metadata matches the current v2.0.1 release", async () => {
  const privacy = await read("privacy.html");
  assert.match(privacy, /Published release: v2\.0\.1 · 13 December 2026/);
  assert.match(privacy, /Effective date: 13 December 2026 · Last updated: 13 December 2026/);
  assert.doesNotMatch(privacy, /Published release: v2\.0\.0/);
});

test("public project information page is discoverable and states its clinical boundaries", async () => {
  const [about, homepage, sitemap] = await Promise.all([
    read("about.html"),
    read("index.html"),
    read("sitemap.xml"),
  ]);
  assert.match(about, /<title>Singapore SG-FRS-2023 Calculator &amp; ACE Lipid Guide \| About<\/title>/);
  assert.match(about, /name="description"/);
  assert.match(about, /rel="canonical" href="https:\/\/stoneaaronstone\.github\.io\/sg-frs-2023\/about\.html"/);
  assert.match(about, /"@type": "WebPage"/);
  assert.match(about, /does not estimate ischaemic stroke risk/i);
  assert.match(about, /not a total atherosclerotic cardiovascular disease \(ASCVD\) score/i);
  assert.match(about, /has not undergone independent clinical validation or formal clinician\/pharmacist sign-off/i);
  assert.match(about, /not an official MOH or ACE application/i);
  assert.match(about, /Cockcroft–Gault/);
  assert.match(about, /Dutch Lipid Clinic Network \(DLCN\)/);
  assert.match(about, /primarycarepages\.sg\/healthier-sg\/care-protocols\/chronic\/lipid-disorders/);
  assert.doesNotMatch(about, /chronic-care-protocols\/lipid-disorders/);
  assert.match(homepage, /<a href="\.\/about\.html">About this calculator and its clinical scope<\/a>/);
  assert.equal((sitemap.match(/https:\/\/stoneaaronstone\.github\.io\/sg-frs-2023\/about\.html/g) || []).length, 1);
});
