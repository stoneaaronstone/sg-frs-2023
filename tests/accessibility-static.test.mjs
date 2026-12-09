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
  assert.match(html, /<h1>SG-FRS-2023 <span class="version-pill">v2\.0\.0<\/span><\/h1>/);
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
  assert.match(stylesheet, /\.part-a-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(stylesheet, /#referenceNotes\s*\{[^}]*max-width:\s*612px/);
  assert.match(stylesheet, /@media \(max-width: 767px\)[\s\S]*?\.part-a-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\)/);
});

test("sticky header uses opaque theme surfaces and releases the viewport at short heights", () => {
  assert.match(stylesheet, /header\s*\{[^}]*position:\s*sticky;[^}]*top:\s*0;[^}]*z-index:\s*200/s);
  assert.match(stylesheet, /html\[data-theme="dark"\] header[^}]*background:\s*#000/);
  assert.match(stylesheet, /header > \.summary-card\s*\{[^}]*background:\s*#173b49/);
  assert.match(stylesheet, /header::after\s*\{[^}]*pointer-events:\s*none/);
  assert.match(stylesheet, /@media \(max-height: 440px\)\s*\{[\s\S]*?header\s*\{[^}]*position:\s*static !important/);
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

test("consolidated stylesheet removes confirmed orphan selectors and reduces important overrides", () => {
  let withoutComments = "";
  let quote = "";
  let inComment = false;
  for (let i = 0; i < stylesheet.length; i++) {
    const char = stylesheet[i];
    const next = stylesheet[i + 1];
    if (inComment) {
      if (char === "*" && next === "/") { inComment = false; i++; withoutComments += " "; }
      continue;
    }
    if (quote) {
      withoutComments += char;
      if (char === "\\") withoutComments += stylesheet[++i] || "";
      else if (char === quote) quote = "";
      continue;
    }
    if (char === "/" && next === "*") { inComment = true; i++; continue; }
    if (char === "'" || char === '"') quote = char;
    withoutComments += char;
  }
  for (const orphan of [
    /\.crcl-card(?=$|[\s,>+~.#:[\]])/,
    /\.footer-meta(?=$|[\s,>+~.#:[\]])/,
    /details\.clinical-note(?=$|[\s>+~:#.[\]])/,
    /\.disclaimer(?=$|[\s,>+~.#:[\]])/
  ]) {
    assert.doesNotMatch(withoutComments, orphan);
  }
  const importantCount = (withoutComments.match(/!\s*important\b/gi) || []).length;
  assert.ok(importantCount <= 400, "expected consolidated important count <= 400, got " + importantCount);
});

test("mobile demographics guidance wraps without horizontal overflow", () => {
  assert.match(stylesheet, /@media \(max-width: 767px\)[\s\S]*?#patientDemographicsCard > \.field-header\s*\{\s*flex-wrap:\s*wrap(?: !important)?;/);
  assert.match(stylesheet, /@media \(max-width: 767px\)[\s\S]*?#patientDemographicsCard > \.field-header > \.demographics-guide[^}]*flex:\s*0 0 100%(?: !important)?/);
  assert.match(stylesheet, /@media \(min-width: 768px\)[\s\S]*?#patientDemographicsCard > \.field-header > \.demographics-guide\s*\{[^}]*width:\s*auto(?: !important)?;[^}]*margin:\s*0 0 0 auto(?: !important)?;/);
});

test("guidance dismissal control retains a 32px minimum touch target", () => {
  assert.match(stylesheet, /\.section-guide-panel \.section-guide-close\s*\{[^}]*width:\s*32px(?: !important)?;[^}]*min-width:\s*32px(?: !important)?;[^}]*height:\s*32px(?: !important)?;[^}]*min-height:\s*32px(?: !important)?;/s);
});

test("light-theme install dismissal uses an explicit contrast-safe surface", () => {
  assert.match(stylesheet, /html\[data-theme="light"\] \.install-card \.install-dismiss\s*\{[^}]*background:\s*var\(--surface-2\);[^}]*color:\s*var\(--text\);/);
});

test("desktop demographic segmented controls align with the age input", () => {
  assert.match(stylesheet, /@media \(min-width: 768px\)[\s\S]*?#sexGroup\s*\{[^}]*margin-top:\s*0(?: !important)?;[^}]*height:\s*48px(?: !important)?;[^}]*min-height:\s*48px(?: !important)?;/);
  assert.match(stylesheet, /@media \(min-width: 768px\)[\s\S]*?#ethnicityGroup\s*\{[^}]*margin-top:\s*0(?: !important)?;[^}]*height:\s*48px(?: !important)?;[^}]*min-height:\s*48px(?: !important)?;/);
});

test("light-theme install action button retains an opaque contrast-safe accent surface", () => {
  assert.match(stylesheet, /html\[data-theme="light"\] \.install-card \.install-btn\s*\{[^}]*background:\s*var\(--accent\);[^}]*color:\s*#ffffff;/);
});

test("consolidated stylesheet preserves comment boundaries and root theme tokens", () => {
  assert.equal((stylesheet.match(/\/\*/g) || []).length, (stylesheet.match(/\*\//g) || []).length,
    "CSS comment openers and closers must remain balanced");
  assert.match(stylesheet, /:root\s*\{[^}]*--accent:\s*#0f766e/);
});

test("AMOLED install action button retains an opaque high-contrast teal surface", () => {
  assert.match(stylesheet, /html\[data-theme="dark"\] \.install-card \.install-btn\s*\{[^}]*background:\s*#55bbaa;[^}]*color:\s*#001b18;/);
});

test("light-theme guidance panel overrides the dark fallback with a readable surface", () => {
  assert.match(stylesheet, /html\[data-theme="light"\] section\.card > \.field-header > \.section-guide \.section-guide-panel\s*\{[^}]*background:\s*#fff(?: !important)?;[^}]*color:\s*#263b35(?: !important)?;/);
});

