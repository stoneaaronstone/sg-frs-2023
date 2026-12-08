import assert from "node:assert/strict";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ serviceWorkers: "block" });

async function scan(page, label) {
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();

  const summary = result.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    helpUrl: violation.helpUrl,
    nodes: violation.nodes.map((node) => ({
      target: node.target,
      summary: node.failureSummary
    }))
  }));

  console.log(JSON.stringify({ scenario: label, violations: summary }, null, 2));

  const blockers = result.violations.filter((violation) =>
    ["critical", "serious"].includes(violation.impact)
  );
  assert.equal(blockers.length, 0,
    label + ": no critical or serious WCAG violations are permitted");
}

try {
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "load" });
  await page.waitForFunction(() => {
    const risk = document.getElementById("riskOutput");
    return Boolean(risk && risk.textContent.trim() === "Incomplete");
  });

  await scan(page, "initial application");

  await page.locator("#ldlInput").fill("0.1");
  await page.locator("#ldlError.show").waitFor({ state: "visible" });
  assert.equal(await page.locator("#ldlInput").getAttribute("aria-invalid"), "true");
  await scan(page, "LDL-C validation error");
  await page.locator("#resetBtn").click();
  await page.locator("#themeToggleBtn").click();
  await page.locator("#themeToggleBtn").click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
  console.log("SEGMENT STYLE DIAGNOSTICS", JSON.stringify(await page.evaluate(() => {
    const rules = [];
    const walk = (list, context = []) => Array.from(list || []).forEach((rule) => {
      if (rule.selectorText && rule.selectorText.includes(".seg-btn")) rules.push({ selector: rule.selectorText, style: rule.style.cssText, context });
      if (rule.cssRules && rule.cssRules.length) walk(rule.cssRules, [...context, rule.conditionText || rule.name || rule.cssText.slice(0, 80)]);
    });
    const sheets = Array.from(document.styleSheets).map((sheet) => {
      try { walk(sheet.cssRules); return { href: sheet.href, media: sheet.media.mediaText, rules: sheet.cssRules.length }; }
      catch (_) { return { href: sheet.href, error: "inaccessible" }; }
    });
    return {
      theme: document.documentElement.dataset.theme,
      rootSurface: getComputedStyle(document.documentElement).getPropertyValue("--surface"),
      rootAccent: getComputedStyle(document.documentElement).getPropertyValue("--accent"),
      sheets,
      rules,
      buttons: Array.from(document.querySelectorAll("#sexGroup .seg-btn")).map((el) => {
        const style = getComputedStyle(el);
        return { disabled: el.disabled, parentClass: el.parentElement.className, matchesDarkSelector: el.matches('html[data-theme="dark"] .seg-group .seg-btn'), color: style.color, background: style.backgroundColor, opacity: style.opacity, appearance: style.appearance };
      })
    };
  })));
  await scan(page, "dark theme initial application");
  const tierBadge = page.locator("#tierBadge");
  for (const tier of ["badge-low", "badge-borderline", "badge-intermediate", "badge-high"]) {
    await tierBadge.evaluate((element, className) => { element.className = `badge ${className}`; }, tier);
    await scan(page, `dark theme ${tier} contrast`);
  }
  await page.locator("#resetBtn").click();

  await page.locator("#tgInput").fill("5.2");
  await page.locator("#tgSecondaryReviewed").check();
  await page.locator("#tgFibrateChoice").waitFor({ state: "visible" });
  await scan(page, "triglyceride fibrate decision");

  await page.locator("#shareAppBtn").click();
  await page.locator("#shareModal[open]").waitFor({ state: "visible" });
  await scan(page, "share dialog");

  await page.close();
} finally {
  await context.close();
  await browser.close();
}
