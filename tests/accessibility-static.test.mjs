import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(path.join(root, "index.html"), "utf8");
const stylesheet = readFileSync(path.join(root, "styles.css"), "utf8");
const filesAppController = readFileSync(path.join(root, "src", "app-controller.js"), "utf8");

test("shared layout and dark-theme surface selector lists remain valid", () => {
  assert.match(stylesheet, /main > \*, main > section, main > \.part-a-grid, main > \.install-card\s*\{/);
  assert.match(stylesheet, /html\[data-theme="dark"\] \.card, html\[data-theme="dark"\] \.intro-note\s*\{/);
});

test("main workflow provides skip navigation and a focusable main landmark", () => {
  assert.match(html, /<a class="skip-link" href="#mainContent">Skip to main content<\/a>/);
  assert.match(html, /<main id="mainContent" tabindex="-1">/);
});

test("major clinical workflow steps use semantic level-two headings", () => {
  const headings = [...html.matchAll(/<h2 class="section-banner"/g)];
  assert.equal(headings.length, 8);
  assert.match(html, /<h1>SG-FRS-2023 <span class="version-pill">v2\.0\.1<\/span><\/h1>/);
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
  assert.match(html, /syncErrorDescription\(input, "sharedAgeError", showError\)/);
  assert.match(html, /id="sharedAgeError" role="status" aria-live="polite" aria-atomic="true"/);
  assert.match(html, /function updateSharedAgeValidation\(\)/);
  assert.match(html, /const showError = invalid/);
  assert.match(html, /updateSharedAgeValidation\(\);\s*syncCgDemographics\(\)/);
});


test("toast motion does not fade text through transient low-contrast states", () => {
  assert.match(stylesheet, /\.toast\s*\{[\s\S]*?transition:\s*transform 0\.22s ease, opacity 0\.22s ease;/);
  assert.doesNotMatch(stylesheet, /\.toast\s*\{[^}]*transition:\s*all/);
});


test("confirmed unused legacy selectors are absent from the active stylesheet", () => {
  for (const selector of [".rx-list", ".btn-apply", ".action-eyebrow"]) {
    assert.ok(!stylesheet.includes(selector), `${selector} should not remain in the active stylesheet`);
  }
});

test("dark-theme share primary button uses a contrast-safe dark foreground", () => {
  assert.match(stylesheet, /html\[data-theme="dark"\] \.btn-copy,\s*html\[data-theme="dark"\] \.share-modal-actions \.share-primary\s*\{[^}]*color:\s*#001b18(?:\s*!important)?;/);
});


test("visual guidance disclosures stay in the left heading slot and never use obsolete right-aligned card rules", () => {
  assert.match(stylesheet, /section\.card > \.field-header > \.section-guide\s*\{[^}]*width:\s*max-content/);
  assert.match(stylesheet, /\.tg-section-heading \.section-guide\s*\{[^}]*width:\s*100%/);
  assert.match(stylesheet, /section\.card > \.field-header > \.section-guide\s*\{[^}]*margin:\s*0/);
  assert.match(stylesheet, /section\.card > \.field-header > \.section-guide > summary,\s*\.tg-section-heading \.section-guide > summary\s*\{[^}]*justify-content:\s*flex-start/);
  assert.doesNotMatch(stylesheet, /section\.card > \.section-guide/);
  assert.match(stylesheet, /main\s*\{[^}]*width:\s*min\(920px, calc\(100% - 28px\)\)/,
    "the effective main width rule must remain after removing the overridden declaration");
  assert.match(stylesheet, /\.card\s*\{[^}]*padding:\s*16px 18px/);
});


test("header is compact across mobile and desktop and AMOLED dark mode is true black", () => {
  assert.match(stylesheet, /header \.header-actions \.btn-sm\s*\{[^}]*min-height:\s*34px/);
  assert.match(stylesheet, /html\[data-theme="dark"\]\s*\{[^}]*--bg:\s*#000000/);
  assert.match(stylesheet, /--visual-page-bg:\s*#000000/);
  assert.match(stylesheet, /--visual-card-bg:\s*#090909/);
});


test("responsive layout keeps guidance anchored, controls uniform, and references compact", () => {
  assert.match(stylesheet, /section\.card > \.field-header > \.section-guide\s*\{[^}]*width:\s*max-content/);
  assert.match(stylesheet, /\.tg-section-heading \.section-guide\s*\{[^}]*width:\s*100%/);
  assert.match(stylesheet, /section\.card > \.field-header > \.section-guide > summary,\s*\.tg-section-heading \.section-guide > summary\s*\{[^}]*justify-content:\s*flex-start/);
  assert.match(stylesheet, /\.seg-group \.seg-btn\s*\{[^}]*width:\s*100%/);
  assert.match(stylesheet, /\.part-a-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(stylesheet, /\.app-footer\s*\{[^}]*max-width:\s*612px/);
  assert.match(stylesheet, /@media \(max-width: 767px\)[\s\S]*?\.part-a-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\)/);
});

test("sticky header uses opaque theme surfaces and releases the viewport at short heights", () => {
  assert.match(stylesheet, /header\s*\{[^}]*position:\s*sticky;[^}]*top:\s*0;[^}]*z-index:\s*200/s);
  assert.match(stylesheet, /html\[data-theme="dark"\] header[^}]*background:\s*#000/);
  assert.match(stylesheet, /header > \.summary-card\s*\{[^}]*background:\s*#173b49/);
  assert.match(stylesheet, /header::after\s*\{[^}]*pointer-events:\s*none/);
  assert.match(stylesheet, /@media \(max-height: 440px\)\s*\{[\s\S]*?header\s*\{[^}]*position:\s*static(?!\s*!important)/);
  assert.match(stylesheet, /@media \(min-width: 768px\)/);
});

test("responsive header preserves compact mobile rows and the approved desktop two-column composition", () => {
  const header = html.slice(html.indexOf("<header>"), html.indexOf("</header>") + 9);
  assert.ok(header.includes('class="header-brand"'));
  assert.ok(header.includes('class="header-controls"'));
  assert.ok(header.includes('class="header-actions"'));
  assert.ok(header.includes('id="swStatus"'));
  assert.ok(header.includes('class="summary-card"'));
  assert.match(stylesheet, /@media \(max-width: 767px\)/);
  assert.match(stylesheet, /@media \(min-width: 768px\)\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0, 1fr\) minmax\(0, 1\.15fr\)/);
  assert.match(stylesheet, /header \.header-actions\s*\{[^}]*repeat\(5, minmax\(0, 1fr\)\)/);
});

test("desktop header keeps brand and five-button controls on the left with summary on the right", () => {
  const header = html.slice(html.indexOf("<header>"), html.indexOf("</header>") + 9);
  assert.ok(header.indexOf('class="header-brand"') < header.indexOf('class="header-controls"'));
  assert.ok(header.indexOf('id="copyBtn"') < header.indexOf('id="swStatus"'));
  assert.ok(header.indexOf('class="summary-card"') > header.indexOf('class="header-controls"'));
  assert.match(stylesheet, /header > \.summary-card\s*\{[^}]*grid-column:\s*2/);
});

test("TG polite live region is only mutated when its rendered decision changes", () => {
  const treatmentPanel = readFileSync(path.join(root, "src", "ui-treatment-panel.js"), "utf8");
  const start = treatmentPanel.indexOf("function updateTriglycerideDecision()");
  const end = treatmentPanel.indexOf("function updateCurrentStatinDoseOptions()", start);
  assert.ok(start >= 0 && end > start, "TG decision renderer should remain a discrete function");
  const renderer = treatmentPanel.slice(start, end);
  assert.match(renderer, /const renderDecision = \(html\) => \{/);
  assert.match(renderer, /if \(output\.innerHTML !== html\) output\.innerHTML = html;/);
  assert.equal([...renderer.matchAll(/output\.innerHTML\s*=(?!=)/g)].length, 1,
    "the equality-guarded renderer must be the only TG live-region writer");
  assert.doesNotMatch(renderer, /output\.innerHTML\s*\+=/,
    "TG live-region content must not be appended through a separate mutation");
});

test("header risk summary is not a live region while the LDL-C target remains independently announced", () => {
  const header = html.slice(html.indexOf("<header>"), html.indexOf("</header>") + 9);
  assert.match(header, /<div class="summary-card">/);
  assert.doesNotMatch(header, /<div class="summary-card"[^>]*aria-live=/);
  assert.match(header, /<div class="summary-target" aria-live="polite">/);
});


test("summary clipboard denial exposes a selectable manual-copy fallback", () => {
  assert.match(html, /id="summaryFallbackModal"[^>]*aria-labelledby="summaryFallbackTitle"/);
  assert.match(html, /id="summaryFallbackText" class="summary-fallback-text" readonly/);
  assert.match(html, /Press and hold the text below, choose Select all, then Copy\./);
});

test("app-link clipboard denial exposes the already-visible URL as a manual-copy fallback", () => {
  assert.match(html, /id="shareAppUrl" tabindex="0"/);
  assert.match(html, /id="shareClipboardFallback" role="status" aria-live="polite" hidden/);
  assert.match(filesAppController, /clipboardFallback\) clipboardFallback\.hidden = false/);
});


test("summary copy failure opens and selects the exact current summary for manual copying", () => {
  const start = filesAppController.indexOf('document.getElementById("copyBtn").addEventListener');
  const end = filesAppController.indexOf('(function initialiseShareModal()', start);
  const handler = filesAppController.slice(start, end);
  assert.match(handler, /fallbackText\.value = latestSummary/);
  assert.match(handler, /fallback\.showModal\(\)/);
  assert.match(handler, /fallbackText\.select\(\)/);
  assert.match(handler, /fallback\.setAttribute\("open", ""\)/);
});


test("long checkbox labels and compact TG controls reflow at narrow widths", () => {
  assert.match(stylesheet, /\.chk-item > span \{ flex:\s*1 1 0; min-width:\s*0; overflow-wrap:\s*anywhere; \}/);
  assert.match(html, /id="exclFh" \/><span>Clinician-confirmed familial hypercholesterolaemia \(FH\)<\/span>/);
  assert.match(html, /id="tgOnStatin" \/><span>Patient is currently taking a statin<\/span>/);
  const narrowReflow = [...stylesheet.matchAll(/@media \(max-width: 480px\) \{[\s\S]*?\n\}/g)].map((match) => match[0]).find((block) => block.includes(".tg-heading-topline > .pt-pill")) ?? "";
  assert.ok(narrowReflow, "480px responsive rules should exist");
  assert.doesNotMatch(narrowReflow, /\.tg-statin-item/, "TG controls must remain side by side at ordinary phone widths");
  assert.match(stylesheet, /\.tg-statin-item \{[^}]*display: flex; flex-wrap: wrap;/);
  assert.match(stylesheet, /#triglycerideCard \.tg-statin-item > \.chk-item \{[^}]*flex: 1 1 12rem;[^}]*min-width: 0;/);
  assert.match(stylesheet, /\.tg-statin-guide \{[^}]*flex: 0 0 auto; margin-left: auto;/);
  assert.doesNotMatch(stylesheet, /@media \(max-width: \d+px\)[\s\S]{0,400}\.tg-statin-item/, "TG layout must wrap intrinsically without viewport-specific stacking rules");
  assert.match(narrowReflow, /\.tg-heading-topline > \.pt-pill \{[^}]*white-space:\s*normal;[^}]*overflow-wrap:\s*anywhere;/s);
  assert.match(narrowReflow, /section\.card > \.field-header > \.section-guide > summary,[\s\S]*?overflow-wrap: anywhere;/);
  assert.match(narrowReflow, /header \.status-chip,[\s\S]*?overflow-wrap: anywhere;/);
  assert.match(stylesheet, /header \.header-brand-row h1 \{[^}]*white-space: normal; overflow-wrap: anywhere;/);
  assert.match(narrowReflow, /\.pt-pill, \.badge, \.rx-target, header \.status-chip/);
});

test("mobile header reduces vertical gaps without shrinking primary action touch targets", () => {
  assert.match(stylesheet, /@media \(max-width: 767px\)[\s\S]*?header > \.header-top \{[^}]*row-gap:\s*4px/);
  assert.match(stylesheet, /@media \(max-width: 767px\)[\s\S]*?header > \.summary-card \{ gap:\s*6px; \}[\s\S]*?header \.summary-side \{ gap:\s*4px; \}[\s\S]*?header #tierBadge \{ margin-top:\s*3px; \}/);
  assert.match(stylesheet, /header \.header-actions \.btn-sm \{[^}]*min-height:\s*32px/);
});
