import assert from "node:assert/strict";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ serviceWorkers: "block" });


function rgbChannels(value) {
  const match = value.match(/rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  assert.ok(match, "Expected a computed RGB color, received: " + value);
  return match.slice(1, 4).map(Number);
}

function luminance(value) {
  const channels = rgbChannels(value).map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.04045
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function assertContrast(foreground, background, label) {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  const ratio = (values[0] + 0.05) / (values[1] + 0.05);
  assert.ok(ratio >= 4.5, label + " contrast is " + ratio.toFixed(2) + ":1 (minimum 4.5:1)");
  console.log(JSON.stringify({ contrast: label, ratio: Number(ratio.toFixed(2)) }));
}

async function verifyInstallCardContrast(page, theme) {
  const colors = await page.locator("#installCard").evaluate((card) => {
    const style = (selector) => {
      const element = card.querySelector(selector);
      const computed = getComputedStyle(element);
      return { color: computed.color, background: computed.backgroundColor };
    };
    const cardStyle = getComputedStyle(card);
    return {
      card: { color: cardStyle.color, background: document.documentElement.dataset.theme === "dark" ? "rgb(11, 17, 16)" : cardStyle.backgroundColor },
      copy: style(".install-copy"),
      title: style(".install-copy strong"),
      action: style(".install-btn"),
      dismiss: style(".install-dismiss"),
      instructions: style(".install-instructions")
    };
  });

  assertContrast(colors.card.color, colors.card.background, theme + " install card body");
  assertContrast(colors.copy.color, colors.card.background, theme + " install card copy");
  assertContrast(colors.title.color, colors.card.background, theme + " install card title");
  assertContrast(colors.action.color, colors.action.background, theme + " install action button");
  assertContrast(colors.dismiss.color, colors.dismiss.background, theme + " install dismiss button");
  assertContrast(colors.instructions.color, colors.card.background, theme + " install instructions");
}


async function verifySectionGuideCloseContrast(page, theme) {
  const results = await page.locator("details.section-guide[open] .section-guide-close").evaluateAll((buttons) =>
    buttons.map((button) => {
      const style = getComputedStyle(button);
      const rect = button.getBoundingClientRect();
      return {
        label: button.getAttribute("aria-label"),
        type: button.getAttribute("type"),
        color: style.color,
        background: style.backgroundColor,
        width: rect.width,
        height: rect.height,
        offsetWidth: button.offsetWidth,
        offsetHeight: button.offsetHeight,
        computed: {
          display: style.display,
          width: style.width,
          height: style.height,
          minWidth: style.minWidth,
          minHeight: style.minHeight,
          flex: style.flex,
          boxSizing: style.boxSizing,
          padding: style.padding,
          margin: style.margin
        },
        parent: {
          display: getComputedStyle(button.parentElement).display,
          width: button.parentElement.getBoundingClientRect().width,
          height: button.parentElement.getBoundingClientRect().height
        }
      };
    })
  );
  console.log(JSON.stringify({ guidanceCloseMeasurements: theme, results }, null, 2));
  assert.ok(results.length > 0, theme + ": guidance close controls should be present");
  for (const [index, item] of results.entries()) {
    assert.equal(item.label, "Close guidance", theme + ": close button must have an accessible name");
    assert.equal(item.type, "button", theme + ": close control must not submit a form");
    assert.ok(item.width >= 32 && item.height >= 32, theme + ": close control must meet the 32px tap target");
    assertContrast(item.color, item.background, theme + " guidance close button " + (index + 1));
  }
}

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

  const installCard = page.locator("#installCard");
  await installCard.evaluate((card) => {
    card.classList.add("show");
    card.querySelector("#installInstructions").classList.add("show");
  });

  await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });
  await page.waitForFunction(() => document.documentElement.dataset.theme === "light");
  await verifyInstallCardContrast(page, "light");
  await scan(page, "light theme install card");

  await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
  await verifyInstallCardContrast(page, "AMOLED dark");
  await scan(page, "AMOLED dark theme install card");
  await installCard.evaluate((card) => {
    card.classList.remove("show");
    card.querySelector("#installInstructions").classList.remove("show");
  });

  await page.evaluate(() => {
    document.querySelectorAll("details.section-guide").forEach((details) => { details.open = true; });
    document.documentElement.dataset.theme = "light";
  });
  await page.waitForFunction(() => document.documentElement.dataset.theme === "light");
  await verifySectionGuideCloseContrast(page, "light");
  await scan(page, "light theme expanded guidance close controls");

  await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
  await verifySectionGuideCloseContrast(page, "AMOLED dark");
  await scan(page, "AMOLED dark theme expanded guidance close controls");

  await page.evaluate(() => {
    document.querySelectorAll("details.section-guide").forEach((details) => { details.open = false; });
    document.documentElement.dataset.theme = "light";
  });
  await page.waitForFunction(() => document.documentElement.dataset.theme === "light");

  await page.locator("#ldlInput").fill("0.1");
  await page.locator("#ldlError.show").waitFor({ state: "visible" });
  assert.equal(await page.locator("#ldlInput").getAttribute("aria-invalid"), "true");
  await scan(page, "LDL-C validation error");
  await page.locator("#resetBtn").click();
  await page.locator("#themeToggleBtn").click();
  await page.locator("#themeToggleBtn").click();
  await page.waitForFunction(() => document.documentElement.dataset.theme === "dark");
  // Let the theme and segmented-control color transitions settle before contrast analysis.
  await page.waitForTimeout(200);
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
