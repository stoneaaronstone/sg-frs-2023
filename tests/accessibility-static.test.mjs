import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(path.join(root, "index.html"), "utf8");
const stylesheet = readFileSync(path.join(root, "styles.css"), "utf8");

test("main workflow provides skip navigation and a focusable main landmark", () => {
  assert.match(html, /<a class="skip-link" href="#mainContent">Skip to main content<\/a>/);
  assert.match(html, /<main id="mainContent" tabindex="-1">/);
});

test("major clinical workflow steps use semantic level-two headings", () => {
  const headings = [...html.matchAll(/<h2 class="section-banner"/g)];
  assert.equal(headings.length, 8);
  assert.match(html, /<h1>SG-FRS-2023 <span class="version-pill">v1\.9\.4<\/span><\/h1>/);
});

test("interactive controls have an authored global focus-visible indicator", () => {
  assert.match(stylesheet, /:where\(a, button, input, select, textarea, summary, \[tabindex\]\):focus-visible\s*\{[\s\S]*?outline:\s*3px solid var\(--accent\)/);
  assert.match(stylesheet, /\.skip-link:focus\s*\{\s*transform:\s*translateY\(0\)/);
});


test("validation errors are programmatically associated with their fields", () => {
  assert.match(html, /id="ldlInput"[^>]*min="0\.2"/);
  assert.match(html, /id="fhUntreatedLdl"[^>]*min="0"/);
  assert.match(html, /id="crclInput"[^>]*max="250"/);
  for (const id of ["ldlError", "fhUntreatedLdlError", "crclError"]) {
    assert.match(html, new RegExp(`id="${id}" role="status" aria-live="polite" aria-atomic="true"`));
  }
  assert.match(html, /id="cgValidationMsg" role="status" aria-live="polite" aria-atomic="true"/);
  for (const id of ["cgAge", "cgWeight", "cgScr", "cgSex"]) {
    assert.match(html, new RegExp(`(?:id="${id}"[^>]*aria-describedby="cgValidationMsg"|aria-describedby="cgValidationMsg"[^>]*id="${id}")`));
  }
  assert.match(html, /id="sexGroup"[^>]*aria-describedby="cgValidationMsg"/);
  assert.match(html, /function syncAriaInvalid\(element, invalid\)/);
  assert.match(html, /function syncErrorDescription\(element, descriptionId, include\)/);
  assert.match(html, /syncErrorDescription\(e\.target, "ldlError", true\)/);
  assert.match(html, /syncAriaInvalid\(e\.target, true\)/);
});


test("dark-theme low-risk badge uses a contrast-safe foreground/background pair", () => {
  assert.match(stylesheet, /html\[data-theme="dark"\][\s\S]*?--low:\s*#36b37e;/);
});

test("shared age validation is visible and programmatically associated", () => {
  assert.match(html, /id="sharedCurrentAge"[^>]*max="120"/);
  assert.match(html, /syncErrorDescription\(input, "sharedAgeError", invalid\)/);
  assert.match(html, /id="sharedAgeError" role="status" aria-live="polite" aria-atomic="true"/);
  assert.match(html, /function updateSharedAgeValidation\(\)/);
  assert.match(html, /updateSharedAgeValidation\(\);\s*syncCgDemographics\(\)/);
});


test("toast motion does not fade text through transient low-contrast states", () => {
  assert.match(stylesheet, /\.toast\s*\{[\s\S]*?transition:\s*transform 0\.25s ease;/);
  assert.doesNotMatch(stylesheet, /\.toast\s*\{[^}]*transition:\s*all/);
});


test("dark-theme share primary button uses a contrast-safe dark foreground", () => {
  assert.match(stylesheet, /html\[data-theme="dark"\] \.share-modal-actions \.share-primary\s*\{\s*color:\s*#071426;/);
});


test("visual guidance disclosures stay in the left heading slot and never use obsolete right-aligned card rules", () => {
  assert.match(stylesheet, /section\.card > \.field-header > \.section-guide,\s*\.tg-section-heading \.section-guide\s*\{[^}]*width:\s*max-content/);
  assert.match(stylesheet, /section\.card > \.field-header > \.section-guide\s*\{[^}]*margin:\s*0/);
  assert.match(stylesheet, /section\.card > \.field-header > \.section-guide > summary,\s*\.tg-section-heading \.section-guide > summary\s*\{[^}]*justify-content:\s*flex-start/);
  assert.doesNotMatch(stylesheet, /section\.card > \.section-guide/);
  assert.match(stylesheet, /main\s*\{[^}]*width:\s*min\(860px, calc\(100% - 24px\)\)/);
  assert.match(stylesheet, /\.card\s*\{[^}]*padding:\s*16px 18px/);
});


test("header is compact across mobile and desktop and AMOLED dark mode is true black", () => {
  assert.match(stylesheet, /header \.header-actions \.btn-sm\s*\{[^}]*min-height:\s*34px/);
  assert.match(stylesheet, /html\[data-theme="dark"\]\s*\{[^}]*--bg:\s*#000000/);
  assert.match(stylesheet, /--visual-page-bg:\s*#000000/);
  assert.match(stylesheet, /--visual-card-bg:\s*#090909/);
});


test("responsive layout keeps guidance anchored, controls uniform, and references compact", () => {
  assert.match(stylesheet, /section\.card > \.field-header > \.section-guide,\s*\.tg-section-heading \.section-guide\s*\{[^}]*width:\s*max-content/);
  assert.match(stylesheet, /section\.card > \.field-header > \.section-guide > summary,\s*\.tg-section-heading \.section-guide > summary\s*\{[^}]*justify-content:\s*flex-start/);
  assert.match(stylesheet, /\.seg-group \.seg-btn\s*\{[^}]*width:\s*100%/);
  assert.match(stylesheet, /\.part-a-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(stylesheet, /#referenceNotes\s*\{[^}]*max-width:\s*612px/);
  assert.match(stylesheet, /@media \(max-width: 767px\)[\s\S]*?\.part-a-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\)/);
});

test("sticky header uses opaque theme surfaces without legacy layout overrides", () => {
  assert.ok(stylesheet.includes('position: sticky; top: 0; z-index: 200;'));
  assert.ok(stylesheet.includes('html[data-theme="dark"] header { background: #000; }'));
  assert.ok(stylesheet.includes("header > .summary-card {"));
  assert.ok(stylesheet.includes("background: #173b49;"));
  const canonical = stylesheet.slice(stylesheet.indexOf("/* Canonical responsive header layout."));
  assert.equal(canonical.includes("!important"), false);
});

test("sticky header stacks above scrolling Guidance popovers", () => {
  assert.ok(stylesheet.includes("position: sticky; top: 0; z-index: 200;"));
  assert.ok(stylesheet.includes(".section-guide-panel"));
  assert.ok(stylesheet.includes("z-index: 120 !important;"));
});

test("version badge has a polished theme-aware accent and closing panels share a width", () => {
  assert.match(stylesheet, /header h1 \.version-pill\s*\{[^}]*linear-gradient\(120deg/);
  assert.match(stylesheet, /html\[data-theme="dark"\] header h1 \.version-pill\s*\{[^}]*color:\s*#a7f3e8/);
  assert.match(stylesheet, /#referenceNotes\s*\{[^}]*max-width:\s*612px/);
  assert.match(stylesheet, /\.app-footer\s*\{[^}]*max-width:\s*612px/);
  assert.match(stylesheet, /\.app-footer\s*\{[^}]*margin:\s*8px auto 24px/);
});


test("responsive header uses explicit mobile, tablet and desktop compositions", () => {
  assert.ok(stylesheet.includes("width: min(1800px, calc(100% - 48px))"));
  assert.ok(stylesheet.includes("grid-template-columns: repeat(2, minmax(0, 1fr)"));
  const header = html.slice(html.indexOf("<header>"), html.indexOf("</header>") + 9);
  assert.ok(header.indexOf('class="header-brand"') < header.indexOf('class="header-controls"'));
  assert.ok(header.includes('<div class="header-controls">'));
  assert.ok(header.includes('<div class="header-actions">'));
  assert.ok(header.includes('id="swStatus"'));
  assert.ok(header.includes('<div class="summary-card"'));
  assert.ok(stylesheet.includes("@media (max-width: 767px)"));
  assert.ok(stylesheet.includes("header .header-controls { display: contents; }"));
  assert.ok(stylesheet.includes("@media (min-width: 768px) and (max-width: 1023px)"));
  assert.ok(stylesheet.includes("grid-template-columns: minmax(0, 1.08fr) minmax(0, .92fr)"));
  assert.ok(stylesheet.includes("@media (min-width: 1024px)"));
  assert.ok(stylesheet.includes("grid-template-columns: auto minmax(0, 1fr) minmax(290px, 1.15fr)"));
  assert.ok(stylesheet.includes("grid-template-columns: minmax(340px, .78fr) minmax(0, 1.55fr)"));
});

test("desktop header separates brand, five-button controls and risk summary into independent tracks", () => {
  const header = html.slice(html.indexOf("<header>"), html.indexOf("</header>") + 9);
  assert.ok(header.indexOf('class="header-brand"') < header.indexOf('class="header-controls"'));
  assert.ok(header.indexOf('class="header-controls"') < header.indexOf('class="summary-card"'));
  assert.ok(header.indexOf('id="copyBtn"') < header.indexOf('id="swStatus"'));
  assert.ok(stylesheet.includes("grid-template-columns: auto minmax(0, 1fr) minmax(290px, 1.15fr)"));
  assert.ok(stylesheet.includes("max-width:none !important;"));
  assert.ok(stylesheet.includes("max-width:1800px !important;"));
});



