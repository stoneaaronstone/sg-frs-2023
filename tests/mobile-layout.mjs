import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseUrl = "http://127.0.0.1:4173/index.html";
const browser = await chromium.launch({ headless: true });

try {
  // This suite verifies static responsive layout, not PWA lifecycle behaviour.
  // Block service workers so the intended first-control reload cannot interrupt
  // the geometry measurements below.
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    serviceWorkers: "block"
  });
  const page = await context.newPage();
  await page.goto(baseUrl, { waitUntil: "load" });
  await page.evaluate(() => document.fonts?.ready);

  const mobile = await page.evaluate(() => {
    const card = document.querySelector("#patientDemographicsCard");
    const groups = [...card.querySelectorAll(":scope > div:not(.field-header)")];
    const guide = card.querySelector(".demographics-guide");
    const header = card.querySelector(":scope > .field-header");
    const rect = (element) => {
      const value = element.getBoundingClientRect();
      return { left: value.left, right: value.right, top: value.top, bottom: value.bottom, width: value.width, height: value.height };
    };
    const demographicsStyle = getComputedStyle(card);
    const headerStyle = getComputedStyle(header);
    const guideRect = rect(guide);
    const groupRects = groups.map(rect);
    const demographicsGaps = [
      groupRects[0].top - guideRect.bottom,
      groupRects[1].top - groupRects[0].bottom,
      groupRects[2].top - groupRects[1].bottom
    ];
    const ethnicityButtons = [...document.querySelectorAll("#ethnicityGroup .seg-btn")].map(rect);
    const sexButtons = [...document.querySelectorAll("#sexGroup .seg-btn")].map(rect);
    const ethnicityStyle = getComputedStyle(document.querySelector("#ethnicityGroup"));
    const sexStyle = getComputedStyle(document.querySelector("#sexGroup"));
    const screeningGrid = document.querySelector("#screeningCard .screening-grid");
    const screeningStyle = getComputedStyle(screeningGrid);
    const screeningRows = [...screeningGrid.children].map(rect);
    const ageInput = document.querySelector("#sharedCurrentAge");
    return {
      groups: groupRects,
      guide: guideRect,
      demographicsRowGap: demographicsStyle.rowGap,
      headerMarginBottom: headerStyle.marginBottom,
      demographicsGaps,
      ageInput: rect(ageInput),
      ethnicityButtons,
      sexButtons,
      ethnicityColumns: ethnicityStyle.gridTemplateColumns,
      sexColumns: sexStyle.gridTemplateColumns,
      screeningDisplay: screeningStyle.display,
      screeningGridWidth: rect(screeningGrid).width,
      screeningRows,
      tgInput: rect(document.querySelector("#tgInput")),
      tgFastingStatus: rect(document.querySelector("#tgFastingStatus")),
      tgReviewGridColumns: getComputedStyle(document.querySelector("#triglycerideCard .tg-review-grid")).gridTemplateColumns.trim().split(/\\s+/).length,
      tgReviewItems: [...document.querySelectorAll("#triglycerideCard > .tg-review-grid > *")]
        .filter((element) => getComputedStyle(element).display !== "none")
        .map(rect),
      tgSecondaryChecklistColumns: getComputedStyle(document.querySelector("#tgSecondaryCauseChecklist")).gridTemplateColumns.trim().split(/\\s+/).length,
      tgSecondaryChecklistItems: [...document.querySelectorAll("#tgSecondaryCauseChecklist > label")].map(rect),
      rootFontSize: getComputedStyle(document.documentElement).fontSize,
      bodyFontSize: getComputedStyle(document.body).fontSize,
      bodyLineHeight: getComputedStyle(document.body).lineHeight,
      cardPadding: getComputedStyle(card).padding,
      ethnicityFontSize: getComputedStyle(document.querySelector("#ethnicityGroup .seg-btn")).fontSize
    };
  });

  assert.equal(mobile.groups.length, 3, "age, biological sex and ethnicity must remain three distinct input groups");
  assert.ok(mobile.groups.every((item) => Math.abs(item.left - mobile.groups[0].left) <= 1),
    "the three demographic groups must share the same left edge on mobile");
  assert.ok(mobile.groups[0].top < mobile.groups[1].top && mobile.groups[1].top < mobile.groups[2].top,
    "age, sex and ethnicity groups must stack vertically in that order on mobile");
  assert.ok(mobile.groups.every((item) => item.width >= 300),
    "each demographic group must use the available mobile card width");
  assert.equal(mobile.demographicsRowGap, "10px",
    "the demographics card must use the same 10px mobile row-gap for all fields");
  assert.equal(mobile.headerMarginBottom, "0px",
    "the demographics header must not add a second margin below the Guidance pill");
  assert.ok(Math.abs(mobile.guide.left - mobile.groups[0].left) <= 1,
    "the Guidance pill must align with the left edge of the Age field");
  assert.ok(mobile.demographicsGaps.every((gap) => Math.abs(gap - mobile.demographicsGaps[0]) <= 1),
    "the Guidance-to-Age, Age-to-Sex and Sex-to-Ethnicity gaps must be uniform");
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
  assert.equal(mobile.screeningDisplay, "flex",
    "Step 1 screening checkboxes must use independent flex rows at 390px");
  assert.ok(mobile.screeningRows.every((item) => item.width >= mobile.screeningGridWidth - 1),
    "Step 1 screening rows must each use the full available width on mobile");
  assert.ok(mobile.screeningRows.length >= 5, "all five Step 1 screening rows must remain present");
  assert.ok(mobile.screeningRows.every((item) => Math.abs(item.left - mobile.screeningRows[0].left) <= 1),
    "Step 1 screening rows must share one left edge on mobile");
  assert.ok(mobile.screeningRows.every((item, index, rows) => index === 0 || item.top > rows[index - 1].top),
    "Step 1 screening rows must stack vertically on mobile");
  assert.ok(mobile.tgFastingStatus.top > mobile.tgInput.bottom,
    "triglyceride input and sample status must stack as single-column rows on mobile");
  assert.equal(mobile.tgReviewGridColumns, 1,
    "TG review checkboxes and documentation panels must stack in one column on mobile");
  assert.ok(mobile.tgReviewItems.every((item, index, items) =>
    item.width >= 300 && Math.abs(item.left - items[0].left) <= 1 &&
    (index === 0 || item.top > items[index - 1].top)),
    "all top-level TG review items must use full-width stacked rows on mobile");
  assert.equal(mobile.tgSecondaryChecklistColumns, 1,
    "TG secondary-cause checkboxes must use one column on mobile");
  assert.ok(mobile.tgSecondaryChecklistItems.every((item, index, items) =>
    Math.abs(item.left - items[0].left) <= 1 &&
    (index === 0 || item.top > items[index - 1].top)),
    "TG secondary-cause checkbox options must stack vertically on mobile");
  assert.equal(mobile.ethnicityColumns.trim().split(/\s+/).length, 3,
    "ethnicity segmented control must use three columns at 390px");
  assert.equal(mobile.sexColumns.trim().split(/\s+/).length, 2,
    "sex segmented control must use two columns at 390px");
  assert.equal(mobile.rootFontSize, "16px", "root typography must retain the release baseline");
  assert.equal(mobile.bodyFontSize, "16px", "body typography must retain the release baseline");
  assert.equal(mobile.bodyLineHeight, "normal", "body line-height must retain the release baseline");
  assert.equal(mobile.cardPadding, "14px", "mobile card spacing must match the restored v2.0.0 release stylesheet");
  assert.equal(mobile.ethnicityFontSize, "13.44px", "segmented button typography must match the release baseline (0.84rem)");

  // Keep the TG statin guidance control beside its checkbox and constrain its
  // popover to the viewport across narrow Android-sized CSS viewports.
  for (const width of [320, 360, 390, 412]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const tgGuide = await page.locator("#triglycerideCard .tg-statin-guide").evaluate((details) => {
      details.open = true;
      const checkbox = details.parentElement.querySelector(".chk-item").getBoundingClientRect();
      const summary = details.querySelector("summary").getBoundingClientRect();
      const panel = details.querySelector(".section-guide-panel").getBoundingClientRect();
      return {
        checkboxTop: checkbox.top,
        summaryTop: summary.top,
        summaryRight: summary.right,
        panelLeft: panel.left,
        panelRight: panel.right,
        viewportWidth: document.documentElement.clientWidth
      };
    });
    assert.ok(Math.abs(tgGuide.summaryTop - tgGuide.checkboxTop) <= 1,
      `TG guidance summary must stay aligned beside the statin checkbox at ${width}px`);
    assert.ok(tgGuide.summaryRight <= tgGuide.viewportWidth + 1,
      `TG guidance summary must remain inside the viewport at ${width}px`);
    assert.ok(tgGuide.panelLeft >= -1 && tgGuide.panelRight <= tgGuide.viewportWidth + 1,
      `TG guidance popover must remain fully inside the viewport at ${width}px`);
    await page.locator("#triglycerideCard .tg-statin-guide").evaluate((details) => { details.open = false; });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

  console.log(JSON.stringify({ scenario: "mobile-390x844", result: "passed", metrics: mobile }, null, 2));

  await assertControlContracts(page, "mobile-390x844");
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

  const desktop = await page.locator("#screeningCard .screening-grid").evaluate((element) => {
    const items = [...element.children].map((item) => {
      const rect = item.getBoundingClientRect();
      return { width: rect.width, top: rect.top };
    });
    return { display: getComputedStyle(element).display, width: element.getBoundingClientRect().width, items };
  });
  assert.equal(desktop.display, "flex",
    "Step 1 screening checkboxes must use independent flex rows on desktop");
  assert.ok(desktop.items[0].width < desktop.width * 0.6 && desktop.items[0].width > desktop.width * 0.4,
    "the first screening option must occupy half the desktop row");
  assert.ok(Math.abs(desktop.items[0].top - desktop.items[1].top) <= 1,
    "the first two screening options must share a desktop row");
  assert.ok(desktop.items[2].top > desktop.items[1].top,
    "the next pair of screening options must begin on the following desktop row");
  console.log(JSON.stringify({ scenario: "desktop-1280x900", result: "passed", screeningLayout: desktop }, null, 2));
  await assertControlContracts(page, "desktop-1280x900");
} finally {
  await browser.close();
}

async function assertControlContracts(page, scenario) {
  const metrics = await page.evaluate(() => {
    const rect = (element) => {
      const value = element.getBoundingClientRect();
      return { x: value.x, y: value.y, width: value.width, height: value.height };
    };
    const groupIds = ["sexGroup", "ethnicityGroup", "smokeGroup", "bpTxGroup"];
    const groups = Object.fromEntries(groupIds.map((id) => {
      const element = document.getElementById(id);
      const style = getComputedStyle(element);
      const buttons = [...element.querySelectorAll(".seg-btn")].map(rect);
      return [id, {
        display: style.display,
        columns: style.gridTemplateColumns.trim().split(/\s+/).length,
        buttons
      }];
    }));
    const checkbox = document.querySelector("#exclAscvd").closest(".chk-item");
    const checkboxStyle = getComputedStyle(checkbox);
    const checkboxMetrics = {
      display: checkboxStyle.display,
      padding: checkboxStyle.padding,
      paddingValues: checkboxStyle.padding.split(/\s+/).map((value) => parseFloat(value)),
      borderWidth: checkboxStyle.borderTopWidth,
      borderStyle: checkboxStyle.borderTopStyle,
      borderColor: checkboxStyle.borderTopColor,
      rect: rect(checkbox)
    };
    const numericInput = document.querySelector("#sharedCurrentAge");
    const select = document.querySelector("#tgFastingStatus");
    const inputStyle = getComputedStyle(numericInput);
    const selectStyle = getComputedStyle(select);
    return {
      groups,
      checkbox: checkboxMetrics,
      numericInput: {
        rect: rect(numericInput),
        padding: inputStyle.padding,
        width: inputStyle.width,
        parentWidth: numericInput.parentElement.getBoundingClientRect().width
      },
      select: {
        rect: rect(select),
        padding: selectStyle.padding,
        width: selectStyle.width,
        parentWidth: select.parentElement.getBoundingClientRect().width
      }
    };
  });

  for (const [id, group] of Object.entries(metrics.groups)) {
    assert.equal(group.display, "grid", `${scenario}: #${id} must use display:grid`);
    assert.equal(group.columns, id === "ethnicityGroup" ? 3 : 2,
      `${scenario}: #${id} must have its expected horizontal grid columns`);
    assert.ok(group.buttons.length >= group.columns,
      `${scenario}: #${id} must contain enough segmented buttons`);
    const firstRow = group.buttons.slice(0, group.columns);
    assert.ok(firstRow.every((button) => Math.abs(button.y - firstRow[0].y) <= 1),
      `${scenario}: #${id} buttons must sit side-by-side horizontally`);
    assert.ok(firstRow.every((button, index) => index === 0 || button.x > firstRow[index - 1].x),
      `${scenario}: #${id} buttons must be ordered left-to-right`);
  }

  assert.equal(metrics.checkbox.display, "flex", `${scenario}: .chk-item must use display:flex`);
  assert.ok(metrics.checkbox.paddingValues.every((value) => value > 0),
    `${scenario}: .chk-item must have non-zero padding`);
  assert.equal(metrics.checkbox.borderWidth, "1px",
    `${scenario}: .chk-item must retain a 1px border`);
  assert.notEqual(metrics.checkbox.borderStyle, "none",
    `${scenario}: .chk-item border must be visibly rendered`);
  assert.notEqual(metrics.checkbox.borderColor, "rgba(0, 0, 0, 0)",
    `${scenario}: .chk-item border must not be transparent`);

  for (const [name, control] of Object.entries({
    numericInput: metrics.numericInput,
    select: metrics.select
  })) {
    if (scenario === "desktop-1280x900") {
      assert.ok(control.rect.width > 200,
        `${scenario}: ${name} must be wider than 200px`);
    }
    if (scenario === "mobile-390x844") {
      assert.ok(control.rect.width >= control.parentWidth - 2,
        `${scenario}: ${name} must fill its available column width`);
    }
  }

  console.log(JSON.stringify({ scenario, result: "base-control-contracts-passed", metrics }, null, 2));
}
