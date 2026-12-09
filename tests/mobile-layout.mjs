import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseUrl = "http://127.0.0.1:4173/index.html";
const browser = await chromium.launch({ headless: true });

try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await page.goto(baseUrl, { waitUntil: "load" });
  await page.evaluate(() => document.fonts?.ready);

  const mobile = await page.evaluate(() => {
    const card = document.querySelector("#patientDemographicsCard");
    const groups = [...card.querySelectorAll(":scope > div:not(.field-header)")];
    const rect = (element) => {
      const value = element.getBoundingClientRect();
      return { left: value.left, right: value.right, top: value.top, width: value.width, height: value.height };
    };
    const ethnicityButtons = [...document.querySelectorAll("#ethnicityGroup .seg-btn")].map(rect);
    const sexButtons = [...document.querySelectorAll("#sexGroup .seg-btn")].map(rect);
    const ethnicityStyle = getComputedStyle(document.querySelector("#ethnicityGroup"));
    const sexStyle = getComputedStyle(document.querySelector("#sexGroup"));
    const screeningGrid = document.querySelector("#screeningCard .screen-grid");
    const screeningStyle = getComputedStyle(screeningGrid);
    const screeningRows = [...screeningGrid.children].map(rect);
    const ageInput = document.querySelector("#sharedCurrentAge");
    return {
      groups: groups.map(rect),
      ageInput: rect(ageInput),
      ethnicityButtons,
      sexButtons,
      ethnicityColumns: ethnicityStyle.gridTemplateColumns,
      sexColumns: sexStyle.gridTemplateColumns,
      screeningColumns: screeningStyle.gridTemplateColumns,
      screeningRows,
      rootFontSize: getComputedStyle(document.documentElement).fontSize,
      bodyFontSize: getComputedStyle(document.body).fontSize,
      bodyLineHeight: getComputedStyle(document.body).lineHeight,
      cardPadding: getComputedStyle(card).padding,
      ethnicityFontSize: getComputedStyle(document.querySelector("#ethnicityGroup .seg-btn")).fontSize
    };
  });

  assert.equal(mobile.groups.length, 3, "age, biological sex and ethnicity must remain three distinct input groups");
  assert.ok(
    mobile.groups.every((item) => Math.abs(item.left - mobile.groups[0].left) <= 1),
    "the three demographic groups must share the same left edge on mobile"
  );
  assert.ok(
    mobile.groups[0].top < mobile.groups[1].top && mobile.groups[1].top < mobile.groups[2].top,
    "age, sex and ethnicity groups must stack vertically in that order on mobile"
  );
  assert.ok(mobile.groups.every((item) => item.width >= 300),
    "each demographic group must use the available mobile card width");
  assert.ok(mobile.ageInput.width >= 300,
    "the age input must be wide enough to display its placeholder without narrow-column clipping");
  assert.equal(mobile.ethnicityButtons.length, 3, "all three ethnicity buttons must be visible");
  assert.ok(mobile.ethnicityButtons.every((item) => Math.abs(item.top - mobile.ethnicityButtons[0].top) <= 1),
    "ethnicity buttons must occupy one horizontal row");
  assert.ok(mobile.ethnicityButtons[0].left < mobile.ethnicityButtons[1].left &&
    mobile.ethnicityButtons[1].left < mobile.ethnicityButtons[2].left,
    "ethnicity buttons must be ordered left-to-right");
  assert.equal(mobile.sexButtons.length, 2, "both sex buttons must be visible");
  assert.ok(mobile.sexButtons.every((item) => Math.abs(item.top - mobile.sexButtons[0].top) <= 1),
    "sex buttons must occupy one horizontal row");
  assert.equal(mobile.screeningColumns.trim().split(/\s+/).length, 1,
    "Step 1 screening checkboxes must use one column at 390px");
  assert.ok(mobile.screeningRows.length >= 5,
    "all five Step 1 screening rows must remain present");
  assert.ok(mobile.screeningRows.every((item) => Math.abs(item.left - mobile.screeningRows[0].left) <= 1),
    "Step 1 screening rows must share one left edge on mobile");
  assert.ok(mobile.screeningRows.every((item, index, rows) =>
    index === 0 || item.top > rows[index - 1].top
  ), "Step 1 screening rows must stack vertically on mobile");
  assert.equal(mobile.ethnicityColumns.trim().split(/\s+/).length, 3,
    "ethnicity segmented control must use three columns at 390px");
  assert.equal(mobile.sexColumns.trim().split(/\s+/).length, 2,
    "sex segmented control must use two columns at 390px");
  assert.equal(mobile.rootFontSize, "16px", "root typography must retain the release baseline");
  assert.equal(mobile.bodyFontSize, "16px", "body typography must retain the release baseline");
  assert.equal(mobile.bodyLineHeight, "normal", "body line-height must retain the release baseline");
  assert.equal(mobile.cardPadding, "15px 16px", "mobile card spacing must match the v2.0.0 release baseline");
  assert.equal(mobile.ethnicityFontSize, "13.44px", "segmented button typography must match the release baseline (0.84rem)");

  console.log(JSON.stringify({ scenario: "mobile-390x844", result: "passed", metrics: mobile }, null, 2));

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const desktop = await page.locator("#screeningCard .screen-grid").evaluate((element) => {
    const columns = getComputedStyle(element).gridTemplateColumns.trim().split(/\s+/);
    return { columns, count: columns.length };
  });
  assert.equal(desktop.count, 2,
    "Step 1 screening checkboxes must switch to two columns at the 1280px desktop breakpoint");
  console.log(JSON.stringify({ scenario: "desktop-1280x900", result: "passed", screeningColumns: desktop.columns }, null, 2));
} finally {
  await browser.close();
}
