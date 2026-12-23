import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const baseUrl = "http://127.0.0.1:4173/index.html";
const outputDir = "artifacts/header-layout";
await mkdir(outputDir, { recursive: true });

const cases = [
  { label: "mobile-375x812", width: 375, height: 812 },
  { label: "mobile-390x844", width: 390, height: 844 },
  { label: "ipad-portrait-768x1024", width: 768, height: 1024 },
  { label: "ipad-portrait-820x1180", width: 820, height: 1180 },
  { label: "ipad-pro-portrait-1024x1366", width: 1024, height: 1366 },
  { label: "ipad-landscape-1024x768", width: 1024, height: 768 },
  { label: "ipad-pro-landscape-1366x1024", width: 1366, height: 1024 }
];

for (const [width, height, name] of [
  [1920, 1080, "windows-1920x1080"],
  [1366, 768, "windows-1366x768"]
]) {
  for (const zoom of [100, 125, 150, 175, 200, 300, 400]) {
    cases.push({
      label: `${name}-${zoom}pct`,
      width: Math.max(320, Math.round(width / (zoom / 100))),
      height: Math.max(200, Math.round(height / (zoom / 100)))
    });
  }
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ deviceScaleFactor: 1 });
const failures = [];

function overlaps(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

try {
  await page.goto(baseUrl, { waitUntil: "load" });
  await page.waitForFunction(() => {
    const header = document.querySelector("body > header");
    return header && header.querySelector("#copyBtn") && header.querySelector("#swStatus");
  });
  await page.evaluate(() => document.fonts?.ready);

  // Verify that the same open page switches its tablet layout when orientation changes.
  await page.setViewportSize({ width: 1366, height: 1024 });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const landscapeLayout = await page.evaluate(() => ({
    portrait: matchMedia("(orientation: portrait)").matches,
    mainWidth: document.querySelector("main").getBoundingClientRect().width
  }));
  await page.setViewportSize({ width: 1024, height: 1366 });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const portraitLayout = await page.evaluate(() => ({
    portrait: matchMedia("(orientation: portrait)").matches,
    mainWidth: document.querySelector("main").getBoundingClientRect().width
  }));
  assert.equal(landscapeLayout.portrait, false, "iPad Pro landscape viewport must be detected after rotation");
  assert.equal(portraitLayout.portrait, true, "the same page must detect iPad Pro portrait after rotation");
  assert.ok(portraitLayout.mainWidth < landscapeLayout.mainWidth,
    "iPad Pro portrait content must become narrower than landscape without reloading");
  await page.setViewportSize({ width: 1366, height: 1024 });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const returnedLandscape = await page.evaluate(() => matchMedia("(orientation: landscape)").matches);
  assert.equal(returnedLandscape, true, "rotating iPad Pro back to landscape must restore landscape media rules");

  for (const item of cases) {
    await page.setViewportSize({ width: item.width, height: item.height });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const metrics = await page.evaluate(() => {
      const rect = (element) => {
        const r = element.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
      };
      const header = document.querySelector("body > header");
      const brand = header.querySelector(".header-brand");
      const controls = header.querySelector(".header-controls");
      const actions = header.querySelector(".header-actions");
      const status = header.querySelector("#swStatus");
      const summary = header.querySelector(".summary-card");
      const introNote = document.querySelector("main > .intro-note");
      const subtitle = header.querySelector(".subtitle");
      const buttons = Array.from(header.querySelectorAll(".header-actions .btn-sm"));
      return {
        viewport: { width: window.innerWidth, height: window.innerHeight },
        header: rect(header),
        headerPosition: getComputedStyle(header).position,
        brand: rect(brand),
        controls: rect(controls),
        actions: rect(actions),
        status: rect(status),
        summary: rect(summary),
        introNote: rect(introNote),
        mainContent: rect(document.querySelector("main")),
        subtitle: rect(subtitle),
        buttons: buttons.map(rect),
        buttonCount: buttons.length,
        controlsDisplay: getComputedStyle(controls).display,
        headerColumns: getComputedStyle(header).gridTemplateColumns.split(" ").filter(Boolean).length,
        actionsDisplay: getComputedStyle(actions).display,
        actionsFlexWrap: getComputedStyle(actions).flexWrap,
        actionsColumns: getComputedStyle(actions).gridTemplateColumns.split(" ").filter(Boolean).length,
        brandDisplay: getComputedStyle(brand).display,
        statusRight: rect(status).right,
        meta: rect(header.querySelector(".header-meta-row")),
        themeAfterContent: getComputedStyle(header.querySelector(".theme-toggle-btn"), "::after").content,
        actionsWidth: rect(actions).width,
        documentWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        overflowElements: Array.from(document.querySelectorAll("body *")).map(element => {
          const r = element.getBoundingClientRect();
          return {
            tag: element.tagName.toLowerCase(),
            id: element.id,
            className: typeof element.className === "string" ? element.className : "",
            left: Math.round(r.left * 10) / 10,
            right: Math.round(r.right * 10) / 10,
            width: Math.round(r.width * 10) / 10,
            position: getComputedStyle(element).position,
            display: getComputedStyle(element).display,
            flex: getComputedStyle(element).flex,
            flexBasis: getComputedStyle(element).flexBasis,
            marginLeft: getComputedStyle(element).marginLeft,
            parentFlexWrap: getComputedStyle(element.parentElement).flexWrap,
            ancestors: (() => {
              const chain = [];
              let parent = element.parentElement;
              for (let depth = 0; parent && depth < 5; depth++, parent = parent.parentElement) {
                const box = parent.getBoundingClientRect();
                const style = getComputedStyle(parent);
                chain.push({
                  tag: parent.tagName.toLowerCase(),
                  id: parent.id,
                  className: typeof parent.className === "string" ? parent.className : "",
                  left: Math.round(box.left * 10) / 10,
                  right: Math.round(box.right * 10) / 10,
                  width: Math.round(box.width * 10) / 10,
                  minWidth: style.minWidth,
                  widthStyle: style.width,
                  display: style.display,
                  gridColumn: style.gridColumn
                });
              }
              return chain;
            })()
          };
        }).filter(element => element.display !== "none" && (element.left < -1 || element.right > document.documentElement.clientWidth + 1)).slice(0, 20)
      };
    });

    await page.screenshot({
      path: `${outputDir}/${item.label}.png`,
      fullPage: false
    });

    const issues = [];
    if (metrics.buttonCount !== 5) issues.push(`expected 5 buttons, found ${metrics.buttonCount}`);
    if (metrics.buttons.some(button => button.width <= 0 || button.height <= 0)) issues.push("one or more action buttons are not visible");
    if (metrics.buttons.some(button => button.left < metrics.actions.left - 1 || button.right > metrics.actions.right + 1)) issues.push("an action button extends outside the action row");
    const yValues = metrics.buttons.map(button => button.top);
    if (yValues.length && Math.max(...yValues) - Math.min(...yValues) > 2) issues.push("the five action buttons are not on one horizontal row");
    if (metrics.introNote.width <= 0 || metrics.introNote.height <= 0) issues.push("app introduction is not visible");
    if (Math.abs(metrics.introNote.width - metrics.mainContent.width) > 2) issues.push("app introduction does not span the full main content width");
    if (metrics.subtitle.width <= 0 || metrics.subtitle.height <= 0) issues.push("calculator subtitle is not visible");
    if (metrics.viewport.width > 767 && metrics.status.top < metrics.actions.bottom - 2) issues.push("tablet/desktop status indicators are not below the action buttons");
    if (overlaps(metrics.actions, metrics.summary)) issues.push("summary card overlaps the action buttons");
    if (overlaps(metrics.brand, metrics.controls) || overlaps(metrics.brand, metrics.summary) || overlaps(metrics.controls, metrics.summary)) issues.push("header columns overlap");
    if (metrics.summary.left < metrics.header.left - 1 || metrics.summary.right > metrics.header.right + 1) issues.push("summary card extends outside the header");
    if (metrics.documentWidth > metrics.clientWidth + 1) issues.push("page has horizontal overflow");
    if (metrics.viewport.height <= 440 && metrics.headerPosition !== "static") issues.push("short viewport header must unstick to preserve access to clinical inputs");
    if (metrics.viewport.width <= 767) {
      if (metrics.controlsDisplay !== "contents") issues.push("mobile header-controls must use display: contents");
      if (metrics.actionsDisplay !== "grid") issues.push("mobile action row display must remain unchanged");
      if (metrics.actionsColumns !== 5) issues.push(`mobile action row has ${metrics.actionsColumns} grid tracks instead of five`);
      if (metrics.status.bottom <= metrics.meta.top || metrics.status.top >= metrics.meta.bottom) issues.push("mobile subtitle and status chips must share row 2");
      if (metrics.status.left < metrics.meta.right - 2) issues.push("mobile status chips must sit to the right of the subtitle");
      if (metrics.themeAfterContent !== "none") issues.push("theme toggle must not inject a duplicate pseudo-element icon");
    } else {
      if (metrics.headerColumns !== 2) issues.push(`tablet/desktop header has ${metrics.headerColumns} columns instead of two`);
      if (metrics.brand.top > metrics.controls.top + 1) issues.push("tablet/desktop brand must appear above header controls");
      if (metrics.controlsDisplay !== "flex") issues.push("tablet/desktop header-controls must be a flex column");
      if (metrics.actionsDisplay !== "flex") issues.push("tablet/desktop action row must use compact flex layout");
      if (metrics.actionsFlexWrap !== "nowrap") issues.push("tablet/desktop action row must not wrap");
    }

    const result = {
      case: item.label,
      viewport: metrics.viewport,
      issues,
      ...(issues.includes("page has horizontal overflow") ? { overflowElements: metrics.overflowElements } : {})
    };
    console.log(JSON.stringify(result));
    if (issues.length) failures.push(result);
  }
} finally {
  await browser.close();
}

if (failures.length) {
  console.error("Responsive header layout failures:");
  for (const failure of failures) console.error(JSON.stringify(failure));
  process.exitCode = 1;
} else {
  console.log(`Responsive header passed all ${cases.length} viewport/zoom cases. Screenshots: ${outputDir}`);
}
