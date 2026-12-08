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
  console.log("SEGMENT STYLE DIAGNOSTICS", JSON.stringify(await page.evaluate(() => ({ theme: document.documentElement.dataset.theme, rootSurface: getComputedStyle(document.documentElement).getPropertyValue("--surface"), rootAccent: getComputedStyle(document.documentElement).getPropertyValue("--accent"), buttons: Array.from(document.querySelectorAll("#sexGroup .seg-btn")).map((el) => { const style = getComputedStyle(el); const parent = getComputedStyle(el.parentElement); return { disabled: el.disabled, ariaDisabled: el.getAttribute("aria-disabled"), color: style.color, background: style.backgroundColor, opacity: style.opacity, filter: style.filter, appearance: style.appearance, parentOpacity: parent.opacity, parentFilter: parent.filter }; }) }))));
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
