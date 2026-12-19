import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ serviceWorkers: "block" });

async function exercisePage(path, isPreview) {
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  try {
    await page.goto(`http://127.0.0.1:4173${path}`, { waitUntil: "load" });
    await page.waitForFunction(() => {
      const risk = document.getElementById("riskOutput");
      return Boolean(risk && risk.textContent.trim() === "Incomplete");
    });

    assert.equal(await page.locator("#calculationErrorBanner").count(), 0,
      `${path}: initial render must not show the calculation-error banner`);

    if (!isPreview) {
      const ageInput = page.locator("#sharedCurrentAge");
      const ageTopBefore = await ageInput.evaluate((el) => el.offsetTop);
      await ageInput.fill("4");
      assert.equal(await page.locator("#sharedAgeError").evaluate((el) => el.classList.contains("show")), true,
        `${path}: invalid age must show its range error while typing`);
      assert.equal(await ageInput.getAttribute("aria-describedby"), "sharedAgeError",
        `${path}: invalid age error description must be attached while typing`);
      assert.equal(await ageInput.getAttribute("aria-invalid"), "true",
        `${path}: invalid age must be exposed programmatically while typing`);
      assert.equal(await ageInput.evaluate((el) => el.offsetTop), ageTopBefore,
        `${path}: showing shared age error must not move the input vertically`);
      await ageInput.fill("40");
      assert.equal(await ageInput.getAttribute("aria-describedby"), null,
        `${path}: corrected shared age must clear its error description`);
      assert.equal(await ageInput.getAttribute("aria-invalid"), null,
        `${path}: corrected shared age must clear aria-invalid`);
      assert.equal(await page.locator("#sharedAgeError").evaluate((el) => el.getBoundingClientRect().height), 0,
        `${path}: valid age must not leave a blank validation row`);
      const ldlInput = page.locator("#ldlInput");
      await ldlInput.fill("0.1");
      assert.equal(await page.locator("#ldlError").evaluate((el) => el.classList.contains("show")), true,
        `${path}: invalid LDL-C must show its range error while typing`);
      assert.equal(await ldlInput.getAttribute("aria-describedby"), "ldlError",
        `${path}: LDL-C error description must be attached while typing`);
      assert.equal(await ldlInput.getAttribute("aria-invalid"), "true",
        `${path}: invalid LDL-C must be exposed programmatically while typing`);
      await ldlInput.blur();
      assert.equal(await ldlInput.getAttribute("aria-invalid"), "true",
        `${path}: invalid LDL-C must remain exposed after blur`);
      await ldlInput.fill("3.0");
      assert.equal(await page.locator("#ldlInput").getAttribute("aria-describedby"), null,
        `${path}: LDL-C error description must be removed when corrected`);
      assert.equal(await page.locator("#ldlInput").getAttribute("aria-invalid"), null,
        `${path}: corrected LDL-C must clear aria-invalid`);
    }

    if (isPreview) {
      const robots = await page.locator('meta[name="robots"]').getAttribute("content");
      assert.match(robots || "", /noindex/i, "preview must remain excluded from search indexing");
    }

    if (!isPreview) {
      const feedbackLink = page.locator('.app-footer a[href*="/issues/new?template=clinical_feedback.yml"]');
      const repositoryLink = page.locator('.app-footer a[href="https://github.com/stoneaaronstone/sg-frs-2023"]');
      assert.equal(await feedbackLink.isVisible(), true, "feedback form link should be visible in the app footer");
      assert.equal(await repositoryLink.isVisible(), true, "source repository link should be visible in the app footer");
      for (const link of [feedbackLink, repositoryLink]) {
        assert.equal(await link.getAttribute("target"), "_blank", "external footer links should open separately");
        assert.equal(await link.getAttribute("rel"), "noopener noreferrer", "external footer links should be isolated from the app window");
      }
      assert.doesNotMatch(await page.locator(".app-footer").innerText(), /Feedback is public|synthetic examples only/i,
        "the project-link footer should not repeat the feedback privacy warning");

      const referenceDisclosure = page.locator("#referenceNotes");
      assert.equal(await referenceDisclosure.locator("summary").innerText(), "References, disclaimers & limitations");
      assert.equal(await referenceDisclosure.locator(".app-footer-disclosure-content").isVisible(), false,
        "clinical references and limitations should start collapsed");
      await referenceDisclosure.locator("summary").click();
      assert.equal(await referenceDisclosure.locator(".app-footer-disclosure-content").isVisible(), true,
        "clinical references and limitations should expand on request");
      await referenceDisclosure.locator("summary").click();

      // Feedback dialog: GitHub is first/recommended; no-login form remains collapsed until requested.
      await page.locator("#openFeedbackModalBtn").click();
      await page.locator("#feedbackModal[open]").waitFor({ state: "visible" });
      assert.match(await page.locator("#feedbackPrivacyWarning").innerText(), /Feedback is public.*synthetic examples only/is,
        "the feedback dialog must retain the public-submission and synthetic-example warning");
      assert.equal(await page.locator(".feedback-option").count(), 2);
      assert.equal(await page.locator(".feedback-option").first().locator("h3").textContent(), "Option 1 — Submit with GitHub account");
      assert.equal(await page.locator(".feedback-option-recommended .pt-pill").textContent(), "Recommended");
      assert.equal(await page.locator("#feedbackFormWrap").isHidden(), true);
      assert.equal(await page.locator("#feedbackToggleDirectBtn").getAttribute("aria-expanded"), "false");
    await page.locator("#feedbackToggleDirectBtn").click();
    assert.equal(await page.locator("#feedbackFormWrap").isHidden(), false);
    assert.equal(await page.locator("#feedbackToggleDirectBtn").getAttribute("aria-expanded"), "true");
    const modalGeometry = await page.evaluate(() => {
      const dialog = document.getElementById("feedbackModal");
      const inner = dialog.querySelector(".feedback-modal-inner");
      return {
        dialogHeight: dialog.getBoundingClientRect().height,
        dialogMaxHeight: getComputedStyle(dialog).maxHeight,
        innerClientHeight: inner.clientHeight,
        innerScrollHeight: inner.scrollHeight,
        overflowY: getComputedStyle(inner).overflowY
      };
    });
    assert.ok(modalGeometry.dialogHeight > 0, "feedback dialog should have a rendered height");
    assert.equal(modalGeometry.overflowY, "auto", "feedback dialog content should use an internal scroll container");
    assert.ok(modalGeometry.innerScrollHeight > modalGeometry.innerClientHeight,
      "expanded feedback form should overflow the inner scroll container on the smoke-test viewport");

    const feedbackPayloads = [];
    await page.route("https://sg-frs-2023.pages.dev/api/feedback", async route => {
      const request = route.request();
      if (request.method() === "OPTIONS") {
        await route.fulfill({
          status: 204,
          headers: {
            "Access-Control-Allow-Origin": "http://127.0.0.1:4173",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Max-Age": "86400",
            "Vary": "Origin"
          }
        });
        return;
      }
      if (request.method() === "POST") {
        feedbackPayloads.push(request.postDataJSON());
        await route.fulfill({
          status: 201,
          headers: {
            "Access-Control-Allow-Origin": "http://127.0.0.1:4173",
            "Content-Type": "application/json",
            "Cache-Control": "no-store"
          },
          body: JSON.stringify({
            ok: true,
            issueNumber: 321,
            issueUrl: "https://github.com/stoneaaronstone/sg-frs-2023/issues/321"
          })
        });
        return;
      }
      await route.continue();
    });
    await page.locator("#feedbackCategory").selectOption("clinical");
    await page.locator("#feedbackTitle").fill("Synthetic browser-smoke feedback");
    await page.locator("#feedbackDetails").fill("Synthetic example only; no patient data.");
    await page.locator("#feedbackSubmitBtn").click();
    await page.locator("#feedbackSuccess a").waitFor({ state: "visible" });
    assert.equal(await page.locator("#feedbackStatus").innerText(), "Feedback submitted successfully.");
    assert.equal(feedbackPayloads.length, 1, "direct feedback should POST exactly once");
    assert.equal(feedbackPayloads[0].category, "clinical");
    assert.equal(feedbackPayloads[0].title, "Synthetic browser-smoke feedback");
    assert.equal(feedbackPayloads[0].details, "Synthetic example only; no patient data.");
    assert.equal(feedbackPayloads[0].appVersion, "v2.0.1");
    assert.equal(await page.locator("#feedbackSuccess a").getAttribute("href"),
      "https://github.com/stoneaaronstone/sg-frs-2023/issues/321");
    await page.unroute("https://sg-frs-2023.pages.dev/api/feedback");

    await page.locator("#feedbackSubmitBtn").scrollIntoViewIfNeeded();
    const submitVisibility = await page.evaluate(() => {
      const inner = document.querySelector(".feedback-modal-inner");
      const submit = document.getElementById("feedbackSubmitBtn").getBoundingClientRect();
      const viewport = inner.getBoundingClientRect();
      return submit.top >= viewport.top && submit.bottom <= viewport.bottom;
    });
    assert.equal(submitVisibility, true, "submit button should be reachable by scrolling within the modal");
    await page.locator("#feedbackModalClose").click();
    await page.locator("#feedbackModal").waitFor({ state: "hidden" });
    await page.locator("#openFeedbackModalBtn").click();
    await page.locator("#feedbackModal[open]").waitFor({ state: "visible" });
    assert.equal(await page.locator("#feedbackFormWrap").isHidden(), true, "reopening the dialog should collapse the no-login form");
    await page.locator("#feedbackModalClose").click();
    await page.locator("#feedbackModal").waitFor({ state: "hidden" });


    }

    if (!isPreview) {
      const qrRequests = [];
      page.on("request", (request) => {
        if (/api\.qrserver\.com/i.test(request.url())) qrRequests.push(request.url());
      });
      await page.locator("#shareAppBtn").click();
      assert.equal(await page.locator("#shareModal").evaluate((dialog) => dialog.open), true,
        "Share dialog should open");
      assert.equal(await page.locator("#shareQrCode").count(), 1,
        "Share dialog should display its embedded SVG QR code");
      assert.equal(await page.locator("#shareQrCode").isVisible(), true,
        "Embedded QR code should be visible without a network request");
      assert.deepEqual(qrRequests, [], "Current share dialog must not request a third-party QR service");
      await page.locator("#shareModalClose").click();
    }

    if (!isPreview) {
      // Expanded screening items take a full flex row; neighbouring items remain half-width on their own row.
      for (const [checkbox, group] of [["#exclAscvd", ".ascvd-option-group"], ["#exclDm", ".dm-option-group"]]) {
        await page.locator(checkbox).check();
        const layout = await page.locator(group).evaluate((item) => {
          const sibling = item.nextElementSibling;
          const itemRect = item.getBoundingClientRect();
          const siblingRect = sibling?.getBoundingClientRect();
          return {
            display: getComputedStyle(item.parentElement).display,
            flexBasis: getComputedStyle(item).flexBasis,
            itemWidth: itemRect.width,
            itemBottom: itemRect.bottom,
            gridWidth: item.parentElement.getBoundingClientRect().width,
            siblingTop: siblingRect?.top,
            siblingWidth: siblingRect?.width,
            selected: item.querySelector(".chk-item")?.classList.contains("is-checked")
          };
        });
        assert.equal(layout.display, "flex", `${path}: screening card must use independent flex rows`);
        assert.equal(layout.flexBasis, "100%", `${path}: expanded ${checkbox} assessment must occupy a full row`);
        assert.ok(layout.itemWidth >= layout.gridWidth - 1, `${path}: expanded ${checkbox} assessment must use the full grid width`);
        assert.ok(layout.siblingTop >= layout.itemBottom - 1, `${path}: clinician-confirmed FH must sit below the expanded item, not stretch beside it`);
        assert.ok(layout.siblingWidth < layout.gridWidth * 0.6, `${path}: neighbouring FH option must remain half-width`);
        assert.equal(layout.selected, true, `${path}: checked option should receive its selected visual state`);
        await page.locator(checkbox).uncheck();
      }
  
      const tgDisclosure = page.locator("#triglycerideCard .tg-secondary-details");
      await tgDisclosure.locator("summary").click();
      const tgLayout = await tgDisclosure.evaluate((item) => ({
        gridColumn: getComputedStyle(item).gridColumn,
        itemWidth: item.getBoundingClientRect().width,
        gridWidth: item.parentElement.getBoundingClientRect().width
      }));
      assert.equal(tgLayout.gridColumn, "1 / -1", `${path}: expanded TG secondary-cause disclosure must span the full row`);
      assert.ok(tgLayout.itemWidth >= tgLayout.gridWidth - 1, `${path}: expanded TG disclosure must use the full grid width`);
      await tgDisclosure.locator("summary").click();
  
  
    }

    // Exercise the CKD pathway, which enters renderUnsafe's CKD routing branch.
    await page.locator("#exclCkd").check();
    await page.locator("#ldlInput").fill("3.0");
    await page.locator('#ldlTreatmentStatusGroup [data-val="untreated"]').click();

    await page.waitForFunction(() => {
      const wrap = document.getElementById("treatmentMedicationWrap");
      return Boolean(wrap && !wrap.hidden);
    });

    const medicationOptions = await page.locator("#treatmentMedication option").evaluateAll(
      (options) => options.map((option) => ({ value: option.value, text: option.textContent.trim() }))
    );
    assert.ok(medicationOptions.some((option) => option.value === "pitavastatin"),
      `${path}: CKD pathway should offer pitavastatin as an option`);

    // CrCl is deliberately left blank: dose selection must remain available.
    await page.locator("#treatmentMedication").selectOption("pitavastatin");
    await page.waitForFunction(() => {
      const card = document.getElementById("treatmentDoseCard");
      const dose = document.getElementById("treatmentDose");
      return Boolean(card && !card.hidden && dose && dose.options.length > 1);
    });

    assert.equal(await page.locator("#treatmentDose").isDisabled(), false,
      `${path}: unassessed CrCl must not disable the pitavastatin dose selector`);

    const doseOptions = await page.locator("#treatmentDose option").evaluateAll(
      (options) => options.map((option) => option.textContent.trim())
    );
    assert.ok(doseOptions.some((label) => /4 mg/i.test(label)),
      `${path}: provisional 4 mg pitavastatin option should remain available when CrCl is unassessed`);

    const renalStatus = await page.locator("#treatmentDoseStatus").innerText();
    assert.match(renalStatus, /CrCl not entered/i);
    assert.match(renalStatus, /renal eligibility is unverified|verify/i);

    assert.equal(await page.locator("#calculationErrorBanner").count(), 0,
      `${path}: CKD and medication selection must not trigger a calculation-error banner`);
    assert.deepEqual(pageErrors, [], `${path}: page must not throw uncaught JavaScript errors`);
  } finally {
  await page.close();
  }
}

async function exerciseMobileLdlCrclSpacing() {
  const page = await context.newPage();
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "load" });
    await page.waitForFunction(() => document.getElementById("riskOutput")?.textContent.trim() === "Incomplete");

    await page.locator("#ldlInput").fill("3.0");
    await page.locator('#ldlTreatmentStatusGroup [data-val="treated"]').click();
    assert.equal(await page.locator("#ldlTreatmentStatus").isVisible(), true,
      "mobile treated/untreated control must appear after a valid current LDL-C");
    assert.equal(await page.locator("#previousUntreatedLdlPanel").isVisible(), true,
      "historical untreated LDL must appear only after selecting Treated");
    assert.equal(await page.locator("#ldlError").evaluate((el) => el.getBoundingClientRect().height), 0,
      "valid current LDL-C must not leave a blank validation row");
    assert.equal(await page.locator("#fhUntreatedLdlError").evaluate((el) => el.getBoundingClientRect().height), 0,
      "blank historical LDL validation must not leave a gap before MOH GAC verification");
    assert.equal(await page.locator("#fhHistoricalGacVerified").isVisible(), true,
      "MOH GAC verification remains visible with the historical untreated LDL field");
    const historicalPanelStyle = await page.locator("#previousUntreatedLdlPanel").evaluate((el) => {
      const style = getComputedStyle(el);
      return { hasGenericPanelClass: el.classList.contains("fh-panel"), paddingBottom: parseFloat(style.paddingBottom), borderBottomWidth: parseFloat(style.borderBottomWidth) };
    });
    assert.deepEqual(historicalPanelStyle, { hasGenericPanelClass: false, paddingBottom: 0, borderBottomWidth: 0 },
      "historical LDL is a compact field group, not a nested padded FH panel");

    // Reveal the contextual CrCl card for layout verification without changing clinical state.
    await page.locator("#crclCard").evaluate((card) => { card.hidden = false; });
    assert.equal(await page.locator("#crclError").evaluate((el) => el.getBoundingClientRect().height), 0,
      "unshown manual CrCl validation must not leave a blank row before Calculate CrCl");
    const crclDescriptionGap = await page.evaluate(() => {
      const description = document.querySelector("#crclCard .helper-note");
      const button = document.getElementById("toggleCrclCalcBtn");
      return button.getBoundingClientRect().top - description.getBoundingClientRect().bottom;
    });
    assert.ok(crclDescriptionGap < 24,
      `manual CrCl description must sit close to Calculate CrCl, got ${crclDescriptionGap}px`);
  } finally {
    await page.close();
  }
}

async function exerciseClinicalPathwayPrecedence() {
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  try {
    await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "load" });
    await page.waitForFunction(() => document.getElementById("riskOutput")?.textContent.trim() === "Incomplete");

    await page.setViewportSize({ width: 1280, height: 900 });
    const demographicRects = await page.evaluate(() => {
      const elements = [
        document.getElementById("sharedCurrentAge"),
        document.getElementById("sexGroup"),
        document.getElementById("ethnicityGroup")
      ];
      return elements.map((element) => {
        const rect = element.getBoundingClientRect();
        return { top: rect.top, height: rect.height };
      });
    });
    assert.ok(demographicRects.every((rect) => rect.top === demographicRects[0].top),
      `Demographics controls must share one top coordinate: ${JSON.stringify(demographicRects)}`);
    assert.ok(demographicRects.every((rect) => rect.height === demographicRects[0].height),
      `Demographics controls must share one height: ${JSON.stringify(demographicRects)}`);

    // ASCVD must outrank FH-independent DM and CKD flags when all coexist.
    await page.locator("#exclCkd").check();
    await page.locator("#exclDm").check();
    await page.locator("#exclAscvd").check();
    await page.waitForFunction(() => [
      "partABanner", "partAGrid", "enhancersBanner", "enhancersCard", "workflowRiskJump"
    ].every((id) => document.getElementById(id)?.hidden === true));
    assert.equal(await page.locator("#partAGrid").evaluate((element) =>
      getComputedStyle(element).display), "none",
      "Established ASCVD must hide the SG-FRS grid despite its important grid display rule");
    await page.locator("#ascvdAcs").check();
    await page.waitForFunction(() => [
      "partABanner", "partAGrid", "enhancersBanner", "enhancersCard", "workflowRiskJump"
    ].every((id) => document.getElementById(id)?.hidden === true));
    await page.waitForFunction(() => document.getElementById("rxPathwayLabel")?.textContent.includes("ASCVD"));
    assert.match(await page.locator("#rxTarget").innerText(), /< 1\.4 mmol\/L/i,
      "ASCVD with prior ACS must retain the post-ACS target when DM and CKD coexist");

    // Removing ASCVD leaves DM ahead of CKD; CKD is an additional DM risk factor.
    await page.locator("#exclAscvd").uncheck();
    await page.waitForFunction(() => document.getElementById("rxPathwayLabel")?.textContent.includes("DM"));
    assert.match(await page.locator("#rxTarget").innerText(), /< 1\.8 mmol\/L/i,
      "DM plus CKD must use the DM additional-risk target");
    assert.match(await page.locator("#rxIntensityPill").innerText(), /Maximally tolerated/i,
      "DM plus CKD must use the more intensive DM treatment branch");

    // Removing DM leaves CKD as the active pathway; dialysis removes the routine CKD target.
    await page.locator("#exclDm").uncheck();
    await page.locator("#ckdDialysis").check();
    await page.waitForFunction(() => document.getElementById("rxPathwayLabel")?.textContent.includes("CKD"));
    assert.match(await page.locator("#rxTarget").innerText(), /individualise lipid-lowering decisions/i,
      "CKD-only dialysis must not retain the routine non-dialysis LDL-C target");
    assert.match(await page.locator("#rxIntensityPill").innerText(), /Individualise \(dialysis\)/i);

    assert.equal(await page.locator("#calculationErrorBanner").count(), 0,
      "overlapping condition transitions must not trigger a calculation-error banner");
    assert.deepEqual(pageErrors, [], "overlapping condition transitions must not throw uncaught JavaScript errors");
  } finally {
    await page.close();
  }
}

async function exerciseDmRiskFactorAutoSelection() {
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  try {
    await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "load" });
    await page.waitForFunction(() => document.getElementById("riskOutput")?.textContent.trim() === "Incomplete");

    const dmRiskPanel = page.locator("#dmRiskAssessmentPanel");
    const dmRiskAssessment = page.locator("#dmRiskAssessment");

    // The dependent assessment must not be visible while DM is unchecked.
    assert.equal(await page.locator("#exclDm").isChecked(), false);
    assert.equal(await dmRiskPanel.isVisible(), false,
      "DM-specific risk assessment must be hidden when DM is not selected");

    // Selecting DM reveals the complete assessment, initially unassessed.
    await page.locator("#exclDm").check();
    await page.waitForFunction(() => document.getElementById("dmRiskAssessmentPanel")?.hidden === false);
    assert.equal(await dmRiskPanel.isVisible(), true,
      "selecting DM must reveal the DM-specific risk assessment");
    assert.equal(await dmRiskAssessment.inputValue(), "not-assessed");

    // An unassessed modifier retains moderate-intensity guidance without assigning a target.
    await page.waitForFunction(() => document.getElementById("rxPathwayLabel")?.textContent.includes("DM"));
    assert.match(await page.locator("#rxTarget").innerText(), /DM target pending/i);
    assert.match(await page.locator("#rxIntensityPill").innerText(), /At least moderate/i);

    // An assessed-negative result assigns the less intensive DM target.
    await dmRiskAssessment.selectOption("none");
    await page.waitForFunction(() => (document.getElementById("rxTarget")?.textContent || "").includes("< 2.6 mmol/L"));
    assert.ok((await page.locator("#rxTarget").innerText()).includes("< 2.6 mmol/L"),
      "assessed absence of DM-specific risk factors must use the <2.6 mmol/L target");

    // Present modifiers select the intensive target; returning to none preserves manually selected DM.
    await dmRiskAssessment.selectOption("present");
    await page.waitForFunction(() => (document.getElementById("rxTarget")?.textContent || "").includes("< 1.8 mmol/L"));
    await dmRiskAssessment.selectOption("none");
    await page.waitForFunction(() => document.getElementById("exclDm")?.checked === true);
    assert.ok((await page.locator("#rxTarget").innerText()).includes("< 2.6 mmol/L"),
      "assessed-negative modifiers must retain manually selected DM and use <2.6 mmol/L");

    // Deselecting DM resets the dependent assessment and hides the whole prompt.
    await page.locator("#exclDm").uncheck();
    assert.equal(await dmRiskAssessment.inputValue(), "not-assessed",
      "manual DM deselection must reset the dependent risk assessment");
    assert.equal(await dmRiskPanel.isVisible(), false,
      "deselecting DM must hide the complete DM-specific risk assessment");
    assert.equal(await page.locator("#exclDm").isChecked(), false);
    assert.deepEqual(pageErrors, [], "DM risk-factor transitions must not throw uncaught JavaScript errors");
  } finally {
    await page.close();
  }
}

async function exerciseSharedAgeAriaInvalidDuringCrclIncomplete() {
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  try {
    await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "load" });
    await page.waitForFunction(() => document.getElementById("riskOutput")?.textContent.trim() === "Incomplete");
    await page.locator('#sexGroup [data-val="male"]').click();
    await page.locator("#sharedCurrentAge").fill("4");
    await page.waitForFunction(() =>
      document.getElementById("sharedAgeError")?.textContent.trim().length > 0
    );
    assert.equal(await page.locator("#sharedCurrentAge").getAttribute("aria-invalid"), "true",
      "an incomplete CrCl form must not clear the demographics age invalid state");
    assert.deepEqual(pageErrors, [], "invalid-age input with incomplete CrCl must not throw");
  } finally {
    await page.close();
  }
}

async function exerciseDlcNHistoricalInputState() {
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  try {
    await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "load" });
    await page.waitForFunction(() => document.getElementById("riskOutput")?.textContent.trim() === "Incomplete");

    await page.locator("#ldlInput").fill("4.2");
    await page.locator('#ldlTreatmentStatusGroup [data-val="treated"]').click();
    assert.equal(await page.locator("#previousUntreatedLdlPanel").isVisible(), true);
    await page.locator("#openFhAssessmentBtn").click();
    await page.locator("#fhUntreatedLdl").fill("4.2");
    await page.waitForFunction(() =>
      document.getElementById("fhScorePill")?.textContent.includes("minimum 1 points")
    );

    // The historical field is now populated but will become hidden. When the
    // current result is changed to untreated, DLCN must use that visible value.
    await page.locator("#ldlInput").fill("5.8");
    await page.locator('#ldlTreatmentStatusGroup [data-val="untreated"]').click();
    await page.waitForFunction(() =>
      document.getElementById("previousUntreatedLdlPanel")?.hidden === true &&
      document.getElementById("fhScorePill")?.textContent.includes("minimum 3 points")
    );
    assert.equal(await page.locator("#fhUntreatedLdl").inputValue(), "4.2",
      "the historical value remains available for its separate GAC provenance");
    assert.equal(await page.locator("#previousUntreatedLdlPanel").isVisible(), false,
      "historical LDL entry remains hidden for a current untreated result");
    assert.deepEqual(pageErrors, [], "treatment-state transition must not throw uncaught JavaScript errors");
  } finally {
    await page.close();
  }
}

async function exerciseDlcNFhRoutingInteraction() {
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  try {
    await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "load" });
    await page.waitForFunction(() => document.getElementById("riskOutput")?.textContent.trim() === "Incomplete");

    // Establish a 5% SG-FRS profile with untreated LDL-C 4.8 mmol/L.
    await page.locator('#sexGroup [data-val="male"]').click();
    await page.locator('#ethnicityGroup [data-val="Chinese"]').click();
    await page.locator("#sharedCurrentAge").fill("52");
    await page.locator("#tcSelect").selectOption("4");
    await page.locator("#hdlSelect").selectOption("3");
    await page.locator('#smokeGroup [data-val="non-smoker"]').click();
    await page.locator("#sbpSelect").selectOption("0");
    await page.locator('#bpTxGroup [data-val="untreated"]').click();
    await page.locator("#ldlInput").fill("4.8");
    await page.locator('#ldlTreatmentStatusGroup [data-val="untreated"]').click();
    assert.equal(await page.locator("#previousUntreatedLdlPanel").isVisible(), false,
      "historical untreated LDL field must remain hidden when current LDL-C is untreated");
    await page.locator('#ldlTreatmentStatusGroup [data-val="treated"]').click();
    assert.equal(await page.locator("#previousUntreatedLdlPanel").isVisible(), true,
      "historical untreated LDL field must appear when valid current LDL-C is marked treated");

    await page.locator("#openFhAssessmentBtn").click();
    await page.locator("#fhUntreatedLdl").fill("4.8");
    assert.equal(await page.locator("#fhHistoricalUntreated").count(), 0, "historical LDL is explicitly untreated; no confirmation checkbox is shown");
    await page.locator("#fhFamily").selectOption("2");
    await page.waitForFunction(() =>
      document.getElementById("fhScorePill")?.textContent.includes("minimum 3 points") &&
      document.getElementById("riskOutput")?.textContent.trim() === "Paused"
    );
    assert.match(await page.locator("#rxPathwayLabel").innerText(), /Possible \/ suspected FH/,
      "DLCN score >=3 with pending assessment should route to possible/suspected FH");
    assert.match(await page.locator("#fhReviewAlert").innerText(), /DLCN suggests possible FH/i,
      "pending possible FH must display the clinical assessment reminder");

    // Explicit negative clinical assessment should release the SG-FRS pause.
    await page.locator("#fhAssessmentStatus").selectOption("not-diagnosed");
    await page.waitForFunction(() =>
      document.getElementById("riskOutput")?.textContent.trim() === "5%" &&
      document.getElementById("rxPathwayLabel")?.textContent.includes("SG-FRS 5–<10%")
    );
    assert.equal(await page.locator("#fhReviewAlert").innerText(), "",
      "recording FH not diagnosed after clinical review should clear the pending alert");

    // A negative assessment applies only to the data reviewed. Changing a DLCN
    // input must invalidate that outcome and restore the pending FH assessment.
    await page.locator("#fhUntreatedLdl").fill("5.0");
    await page.waitForFunction(() =>
      document.getElementById("fhAssessmentStatus")?.value === "pending" &&
      document.getElementById("riskOutput")?.textContent.trim() === "Paused" &&
      document.getElementById("fhReviewAlert")?.textContent.includes("DLCN suggests")
    );
    assert.match(await page.locator("#rxPathwayLabel").innerText(), /Possible \/ suspected FH/,
      "changing untreated LDL-C after a negative assessment must restore suspected-FH routing");

    // Selecting a clinical diagnosis must synchronise the high-risk checkbox
    // and move from pending possible FH to the established-FH pathway.
    await page.locator("#fhAssessmentStatus").selectOption("diagnosed");
    await page.waitForFunction(() =>
      document.getElementById("exclFh")?.checked === true &&
      document.getElementById("riskOutput")?.textContent.trim() === "N/A" &&
      document.getElementById("rxPathwayLabel")?.textContent.includes("FH")
    );
    assert.match(await page.locator("#rxHeadline").innerText(), /FH: Intensive Lipid-Lowering Pathway/i,
      "selecting FH diagnosed clinically should activate the FH treatment pathway");

    // Clearing the high-risk checkbox must undo the diagnosis, return the
    // assessment to pending, and restore the possible-FH pause and reminder.
    await page.locator("#exclFh").uncheck();
    await page.waitForFunction(() =>
      document.getElementById("fhAssessmentStatus")?.value === "pending" &&
      document.getElementById("riskOutput")?.textContent.trim() === "Paused" &&
      document.getElementById("fhReviewAlert")?.textContent.includes("DLCN suggests")
    );
    assert.equal(await page.locator("#exclFh").isChecked(), false,
      "clearing clinician-confirmed FH must clear the high-risk checkbox");
    assert.match(await page.locator("#rxPathwayLabel").innerText(), /Possible \/ suspected FH/,
      "clearing clinician-confirmed FH must restore pending possible-FH routing");

    // Reconfirming through the assessment selector must synchronise both
    // controls again and restore the FH pathway.
    await page.locator("#fhAssessmentStatus").selectOption("diagnosed");
    await page.waitForFunction(() =>
      document.getElementById("exclFh")?.checked === true &&
      document.getElementById("riskOutput")?.textContent.trim() === "N/A" &&
      document.getElementById("rxPathwayLabel")?.textContent.includes("FH")
    );
    assert.equal(await page.locator("#fhAssessmentStatus").inputValue(), "diagnosed",
      "reconfirming FH must keep the clinical assessment outcome synchronised");
    assert.equal(await page.locator("#exclFh").isChecked(), true,
      "reconfirming FH must restore the high-risk checkbox");

    assert.equal(await page.locator("#calculationErrorBanner").count(), 0,
      "FH assessment transitions must not trigger a calculation-error banner");
    assert.deepEqual(pageErrors, [], "FH assessment transitions must not throw uncaught JavaScript errors");
  } finally {
    await page.close();
  }
}

async function exerciseBoxAEnhancerInteraction() {
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  try {
    await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "load" });
    await page.waitForFunction(() => document.getElementById("riskOutput")?.textContent.trim() === "Incomplete");

    // Male, Chinese, age 50–54, TC >=7.3, HDL <1.0, non-smoker,
    // untreated SBP <120 gives a reproducible 5% SG-FRS result.
    await page.locator('#sexGroup [data-val="male"]').click();
    await page.locator('#ethnicityGroup [data-val="Chinese"]').click();
    await page.locator("#sharedCurrentAge").fill("52");
    await page.locator("#tcSelect").selectOption("4");
    await page.locator("#hdlSelect").selectOption("3");
    await page.locator('#smokeGroup [data-val="non-smoker"]').click();
    await page.locator("#sbpSelect").selectOption("0");
    await page.locator('#bpTxGroup [data-val="untreated"]').click();

    await page.waitForFunction(() =>
      document.getElementById("riskOutput")?.textContent.trim() === "5%" &&
      document.getElementById("rxPathwayLabel")?.textContent.includes("SG-FRS 5–<10%")
    );
    assert.equal(await page.locator("#rxIntensityPill").innerText(), "Lifestyle + review",
      "borderline 5% pathway without enhancers should remain lifestyle-led");
    const baselineRisk = await page.locator("#riskOutput").innerText();
    const enhancer = page.locator(".enh-chk").first();
    await page.locator(".enhancers-disclosure > summary").click();
    await page.locator(".enhancers-disclosure[open]").waitFor();

    await enhancer.check();
    await page.waitForFunction(() =>
      document.getElementById("rxIntensityPill")?.textContent.trim() === "Risk-benefit discussion"
    );
    assert.match(await page.locator("#rxHeadline").innerText(), /Discuss Statin with Risk Enhancers/i,
      "selecting a Box A enhancer should update the borderline recommendation headline");
    assert.equal(await page.locator("#enhancerCountPill").innerText(), "1 Selected");
    assert.equal(await page.locator("#riskOutput").innerText(), baselineRisk,
      "selecting an enhancer must not alter the numerical SG-FRS risk");

    await enhancer.uncheck();
    await page.waitForFunction(() =>
      document.getElementById("rxIntensityPill")?.textContent.trim() === "Lifestyle + review"
    );
    assert.match(await page.locator("#rxHeadline").innerText(), /Lifestyle and Risk Review/i,
      "clearing the last Box A enhancer should restore the lifestyle-led recommendation");
    assert.equal(await page.locator("#enhancerCountPill").innerText(), "0 Selected");
    assert.equal(await page.locator("#riskOutput").innerText(), baselineRisk,
      "clearing enhancers must leave the numerical SG-FRS risk unchanged");

    assert.equal(await page.locator("#calculationErrorBanner").count(), 0,
      "Box A selection and deselection must not trigger a calculation-error banner");
    assert.deepEqual(pageErrors, [], "Box A interaction must not throw uncaught JavaScript errors");
  } finally {
    await page.close();
  }
}

async function exerciseTriglycerideCrclDisclosure() {
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  try {
    await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "load" });
    await page.locator("#tgInput").fill("5.2");
    await page.locator("#tgSecondaryReviewed").check();

    const choice = page.locator("#tgFibrateChoice");
    await choice.waitFor({ state: "visible" });
    assert.equal(await page.locator("#crclCard").isVisible(), false,
      "TG CrCl panel must remain hidden until the clinician selects fibrate initiation");

    await page.locator("#tgStartFibrate").check();
    await page.waitForFunction(() => {
      const card = document.getElementById("crclCard");
      return Boolean(card && !card.hidden && card.parentElement?.id === "crclHostTg");
    });

    assert.equal(await page.locator("#crclCard").isVisible(), true,
      "TG CrCl panel must appear after fibrate initiation is selected");
    assert.equal(await page.locator("#crclCard").evaluate((card) =>
      Boolean(card.closest("#tgFibrateChoice"))), true,
      "TG CrCl panel must be positioned directly within the fibrate decision section");

    await page.locator("#tgStartFibrate").uncheck();
    await page.waitForFunction(() => document.getElementById("crclCard")?.hidden === true);
    assert.equal(await page.locator("#crclCard").isVisible(), false,
      "TG CrCl panel must hide again when fibrate initiation is deselected");
    assert.deepEqual(pageErrors, [], "TG disclosure must not throw uncaught JavaScript errors");
  } finally {
    await page.close();
  }
}


async function exerciseRosuvastatinCrClLiveRevalidation() {
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  try {
    await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "load" });
    await page.waitForFunction(() => document.getElementById("riskOutput")?.textContent.trim() === "Incomplete");

    // ASCVD activates the high-intensity shortlist. Asian ethnicity is retained
    // for the separate rosuvastatin >20 mg caution.
    await page.locator("#ethnicityGroup [data-val=\"Chinese\"]").click();
    await page.locator("#ldlInput").fill("3.0");
    await page.locator('#ldlTreatmentStatusGroup [data-val="untreated"]').click();
    await page.locator("#exclAscvd").check();
    // An ASCVD flag without a classified subtype must not expose a statin shortlist.
    assert.equal(await page.locator("#treatmentMedicationWrap").isVisible(), false,
      "ASCVD without a selected subtype must withhold the statin shortlist");
    assert.equal(await page.locator("#treatmentMedication option").evaluateAll(
      (options) => options.some((option) => option.value === "rosuvastatin")
    ), false, "rosuvastatin must not be offered before the ASCVD subtype is classified");

    // The app intentionally withholds an ASCVD statin shortlist until its
    // subtype is classified; choose other established ASCVD for this scenario.
    await page.locator("#ascvdOther").check();
    await page.waitForFunction(() => {
      const wrap = document.getElementById("treatmentMedicationWrap");
      const medication = document.getElementById("treatmentMedication");
      return Boolean(wrap && !wrap.hidden && medication &&
        Array.from(medication.options).some((option) => option.value === "rosuvastatin"));
    });

    await page.locator("#treatmentMedication").selectOption("rosuvastatin");
    const initialDoses = await page.locator("#treatmentDose option").evaluateAll((options) =>
      options.map((option) => ({ value: option.value, label: option.textContent.trim() }))
    );
    const dose40 = initialDoses.find((option) => /^40(?:\.0)?\s*mg/i.test(option.label));
    assert.ok(dose40, "40 mg rosuvastatin should remain provisionally selectable when CrCl is unknown");
    assert.equal(await page.locator("#treatmentDose").isDisabled(), false,
      "unknown CrCl must not gatekeep the clinician's rosuvastatin dose selection");

    await page.locator("#treatmentDose").selectOption(dose40.value);
    assert.equal(await page.locator("#rosuAsianCaution").isVisible(), true,
      "selecting rosuvastatin 40 mg in an Asian patient must display the high-dose caution even before CrCl is entered");
    assert.match(await page.locator("#rosuAsianCaution").innerText(), /CrCl has not been confirmed|renal eligibility is unverified/i);

    // A CrCl in the 30–59 band removes doses above 20 mg and clears the
    // previously selected 40 mg rather than retaining a now-invalid proposal.
    await page.locator("#crclInput").fill("45");
    await page.waitForFunction(() => {
      const dose = document.getElementById("treatmentDose");
      return dose && dose.value === "" &&
        Array.from(dose.options).every((option) => !option.value || Number.parseFloat(option.value) <= 20);
    });
    assert.match(await page.locator("#treatmentDoseStatus").innerText(), /maximum of 20 mg|doses above 20 mg/i);

    // CrCl below 30 is a contraindication: no dose remains selectable.
    await page.locator("#crclInput").fill("15");
    await page.waitForFunction(() => {
      const dose = document.getElementById("treatmentDose");
      return dose && dose.disabled && dose.value === "" &&
        Array.from(dose.options).filter((option) => option.value).length === 0;
    });
    assert.match(await page.locator("#treatmentDoseStatus").innerText(), /contraindicated/i);
    assert.match(await page.locator("#treatmentDoseStatus").innerText(), /below 30/i);

    assert.equal(await page.locator("#calculationErrorBanner").count(), 0,
      "rosuvastatin CrCl transitions must not trigger a calculation-error banner");
    assert.deepEqual(pageErrors, [], "rosuvastatin CrCl transitions must not throw uncaught JavaScript errors");
  } finally {
    await page.close();
  }
}


async function exerciseSectionGuideDismissal() {
  const page = await context.newPage({ viewport: { width: 390, height: 844 } });
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  try {
    await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "load" });
    await page.waitForFunction(() => Boolean(document.querySelector(".section-guide-panel .section-guide-close")));

    const panels = page.locator(".section-guide-panel");
    const panelCount = await panels.count();
    assert.ok(panelCount > 0, "application should contain section guidance panels");
    assert.equal(await page.locator(".section-guide-panel .section-guide-close").count(), panelCount,
      "every guidance panel should receive exactly one close button");

    const firstDetails = page.locator("details.section-guide").first();
    const firstSummary = firstDetails.locator(":scope > summary");
    const closeButton = firstDetails.locator(".section-guide-close");
    await firstDetails.locator(":scope > summary").click();
    assert.equal(await firstDetails.evaluate((details) => details.open), true,
      "guidance details should open from its summary");
    assert.equal(await closeButton.getAttribute("aria-label"), "Close guidance");
    const tapTarget = await closeButton.boundingBox();
    assert.ok(tapTarget && tapTarget.width >= 32 && tapTarget.height >= 32,
      "guidance close button should provide a minimum 32 by 32 CSS-pixel tap target");
    await closeButton.click();
    assert.equal(await firstDetails.evaluate((details) => details.open), false,
      "close button should collapse its guidance details");
    assert.equal(await firstSummary.evaluate((summary) => document.activeElement === summary), true,
      "close button should return focus to its summary");

    await firstSummary.click();
    await closeButton.focus();
    await page.keyboard.press("Escape");
    assert.equal(await firstDetails.evaluate((details) => details.open), false,
      "Escape should collapse an open guidance panel when focus is inside it");
    assert.equal(await firstSummary.evaluate((summary) => document.activeElement === summary), true,
      "Escape should return focus to the guidance summary");
    assert.deepEqual(pageErrors, [], "guidance dismissal interactions should not throw JavaScript errors");
  } finally {
    await page.close();
  }
}

async function exerciseClinicalGridIndependentExpansion() {
  const page = await context.newPage();
  try {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "load" });

    const height = async (selector) => page.locator(selector).evaluate((el) =>
      el.getBoundingClientRect().height
    );
    const assertHeightUnchanged = async (selector, before, label) => {
      const after = await height(selector);
      assert.ok(Math.abs(after - before) <= 1,
        `${label} must not stretch when its neighbouring grid item expands (before=${before}, after=${after})`);
    };

    // Expanding the ASCVD subtype prompt must not stretch the adjacent FH option.
    const fhOptionBefore = await page.locator("#exclFh").evaluate((el) => el.closest("label").getBoundingClientRect().height);
    await page.locator("#exclAscvd").check();
    await page.locator("#ascvdSubtypePrompt").waitFor({ state: "visible" });
    const fhOptionAfter = await page.locator("#exclFh").evaluate((el) => el.closest("label").getBoundingClientRect().height);
    assert.ok(Math.abs(fhOptionAfter - fhOptionBefore) <= 1,
      `Clinician-confirmed FH grid item must not stretch when ASCVD expands (before=${fhOptionBefore}, after=${fhOptionAfter})`);

    // Expanding DM-specific assessment must not stretch the adjacent CKD option.
    const ckdOptionBefore = await page.locator("#exclCkd").evaluate((el) => el.closest("label").getBoundingClientRect().height);
    await page.locator("#exclDm").check();
    await page.locator("#dmRiskAssessmentPanel").waitFor({ state: "visible" });
    const ckdOptionAfter = await page.locator("#exclCkd").evaluate((el) => el.closest("label").getBoundingClientRect().height);
    assert.ok(Math.abs(ckdOptionAfter - ckdOptionBefore) <= 1,
      `CKD grid item must not stretch when DM assessment expands (before=${ckdOptionBefore}, after=${ckdOptionAfter})`);

    // The TG documentation disclosure must not stretch the adjacent review checkbox.
    const tgPage = await context.newPage();
    try {
      await tgPage.setViewportSize({ width: 1280, height: 900 });
      await tgPage.goto("http://127.0.0.1:4173/index.html", { waitUntil: "load" });
      const reviewBefore = await tgPage.locator("#tgSecondaryReviewedLabel").evaluate((el) =>
        el.getBoundingClientRect().height
      );
      await tgPage.locator(".tg-secondary-details > summary").click();
      await tgPage.locator("#tgSecondaryCauseChecklist").waitFor({ state: "visible" });
      const reviewAfter = await tgPage.locator("#tgSecondaryReviewedLabel").evaluate((el) =>
        el.getBoundingClientRect().height
      );
      assert.ok(Math.abs(reviewAfter - reviewBefore) <= 1,
        `TG review checkbox must not stretch when secondary-cause details expand (before=${reviewBefore}, after=${reviewAfter})`);
    } finally {
      await tgPage.close();
    }
  } finally {
    await page.close();
  }
}

async function exerciseResetAndReentry() {
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  try {
    await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "load" });
    await page.waitForFunction(() => document.getElementById("riskOutput")?.textContent.trim() === "Incomplete");

    // Build several independent disclosure states before resetting.
    await page.locator("#sharedCurrentAge").fill("52");
    await page.locator("#ldlInput").fill("3.0");
    await page.locator('#ldlTreatmentStatusGroup [data-val="treated"]').click();
    await page.locator("#previousUntreatedLdlPanel").waitFor({ state: "visible" });
    await page.locator("#fhUntreatedLdl").fill("5.5");
    await page.locator("#fhHistoricalGacVerified").check();
    await page.locator("#exclDm").check();
    await page.locator("#dmRiskAssessment").selectOption("present");
    await page.locator("#tgInput").fill("5.2");
    await page.locator("#tgSecondaryReviewed").check();
    await page.locator("#tgStartFibrate").check();
    await page.locator("#crclCard").waitFor({ state: "visible" });
    await page.locator("#crclInput").fill("45");

    assert.equal(await page.locator("#previousUntreatedLdlPanel").isVisible(), true,
      "pre-reset treated LDL workflow should expose historical untreated LDL");
    assert.equal(await page.locator("#fhHistoricalGacVerified").isChecked(), true,
      "pre-reset historical GAC verification should be recorded");
    assert.equal(await page.locator("#exclDm").isChecked(), true,
      "pre-reset present DM modifiers should select the DM pathway");
    assert.equal(await page.locator("#crclCard").isVisible(), true,
      "pre-reset fibrate selection should expose the contextual CrCl card");

    // Create active validation states so reset must clear both messages and ARIA.
    await page.locator("#sharedCurrentAge").fill("4");
    await page.locator("#ldlInput").fill("0.1");
    assert.equal(await page.locator("#sharedAgeError").evaluate((el) => el.classList.contains("show")), true);
    assert.equal(await page.locator("#ldlError").evaluate((el) => el.classList.contains("show")), true);
    assert.equal(await page.locator("#sharedCurrentAge").getAttribute("aria-invalid"), "true");
    assert.equal(await page.locator("#ldlInput").getAttribute("aria-invalid"), "true");

    await page.locator("#resetBtn").click();
    await page.waitForFunction(() =>
      document.getElementById("riskOutput")?.textContent.trim() === "Incomplete" &&
      document.getElementById("previousUntreatedLdlPanel")?.hidden === true &&
      document.getElementById("crclCard")?.hidden === true
    );

    for (const id of ["sharedCurrentAge", "ldlInput", "fhUntreatedLdl", "crclInput", "tgInput"]) {
      assert.equal(await page.locator("#" + id).inputValue(), "", id + " must be cleared by reset");
      assert.equal(await page.locator("#" + id).getAttribute("aria-invalid"), null,
        id + " must not retain stale aria-invalid after reset");
    }
    assert.equal(await page.locator("#fhAssessmentStatus").inputValue(), "pending");
    assert.equal(await page.locator("#fhHistoricalGacVerified").isChecked(), false);
    assert.equal(await page.locator("#dmRiskAssessment").inputValue(), "not-assessed");
    assert.equal(await page.locator("#exclDm").isChecked(), false);
    assert.equal(await page.locator("#tgStartFibrate").isChecked(), false);
    assert.equal(await page.locator("#previousUntreatedLdlPanel").isVisible(), false);
    assert.equal(await page.locator("#crclCard").isVisible(), false);

    for (const id of ["sharedAgeError", "ldlError", "fhUntreatedLdlError", "crclError"]) {
      assert.equal(await page.locator("#" + id).evaluate((el) => el.classList.contains("show")), false,
        id + " must be inactive after reset");
      assert.equal(await page.locator("#" + id).evaluate((el) => el.getBoundingClientRect().height), 0,
        id + " must not leave a blank validation row after reset");
    }

    // Re-enter a valid case to prove reset leaves no stale pathway or disclosure state.
    await page.locator('#sexGroup [data-val="male"]').click();
    await page.locator('#ethnicityGroup [data-val="Chinese"]').click();
    await page.locator("#sharedCurrentAge").fill("52");
    await page.locator("#tcSelect").selectOption("4");
    await page.locator("#hdlSelect").selectOption("3");
    await page.locator('#smokeGroup [data-val="non-smoker"]').click();
    await page.locator("#sbpSelect").selectOption("0");
    await page.locator('#bpTxGroup [data-val="untreated"]').click();
    await page.locator("#ldlInput").fill("3.0");
    await page.locator('#ldlTreatmentStatusGroup [data-val="untreated"]').click();
    await page.waitForFunction(() =>
      document.getElementById("riskOutput")?.textContent.trim() === "5%" &&
      document.getElementById("rxPathwayLabel")?.textContent.includes("SG-FRS")
    );
    assert.equal(await page.locator("#previousUntreatedLdlPanel").isVisible(), false,
      "re-entered untreated LDL must not inherit the previous historical-LDL disclosure");
    assert.equal(await page.locator("#fhHistoricalGacVerified").isChecked(), false,
      "re-entry must not inherit historical GAC verification");
    assert.equal(await page.locator("#fhAssessmentStatus").inputValue(), "pending",
      "re-entry must not inherit the previous FH assessment outcome");
    assert.equal(await page.locator("#calculationErrorBanner").count(), 0,
      "reset and re-entry must not trigger a calculation-error banner");
    assert.deepEqual(pageErrors, [], "reset and re-entry must not throw uncaught JavaScript errors");
  } finally {
    await page.close();
  }
}

async function exerciseFirstServiceWorkerControlReload() {
  const page = await context.newPage();
  try {
    await page.addInitScript(() => {
      const bootKey = "__sgfrs_sw_control_boots";
      if (localStorage.getItem("__sgfrs_sw_test_started") !== "1") {
        localStorage.setItem("__sgfrs_sw_test_started", "1");
        localStorage.removeItem(bootKey);
        localStorage.removeItem("__sgfrs_sw_controlled");
      }
      localStorage.setItem(bootKey, String(Number(localStorage.getItem(bootKey) || "0") + 1));

      let controlled = localStorage.getItem("__sgfrs_sw_controlled") === "1";
      const worker = { postMessage() {} };
      const registration = {
        active: worker,
        installing: null,
        waiting: null,
        update: async () => {}
      };
      const serviceWorker = new EventTarget();
      Object.defineProperty(serviceWorker, "controller", {
        configurable: true,
        get: () => controlled ? worker : null
      });
      serviceWorker.ready = Promise.resolve(registration);
      serviceWorker.register = async () => registration;
      serviceWorker.__takeControlForTest = () => {
        controlled = true;
        localStorage.setItem("__sgfrs_sw_controlled", "1");
        serviceWorker.dispatchEvent(new Event("controllerchange"));
      };
      Object.defineProperty(navigator, "serviceWorker", {
        configurable: true,
        value: serviceWorker
      });
    });

    await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "load" });
    await page.waitForFunction(() => document.getElementById("riskOutput")?.textContent.trim() === "Incomplete");
    assert.equal(await page.evaluate(() => localStorage.getItem("__sgfrs_sw_control_boots")), "1",
      "test must begin with an uncontrolled first page load");

    await page.evaluate(() => navigator.serviceWorker.__takeControlForTest());
    await page.waitForFunction(() =>
      localStorage.getItem("__sgfrs_sw_control_boots") === "2" &&
      document.getElementById("riskOutput")?.textContent.trim() === "Incomplete"
    , null, { timeout: 5000 });
    assert.equal(await page.locator("#calculationErrorBanner").count(), 0,
      "first service-worker takeover must reload into a clean app shell");
  } finally {
    await page.close();
  }
}

try {
  await exerciseFirstServiceWorkerControlReload();
  await exerciseClinicalGridIndependentExpansion();
  await exerciseResetAndReentry();
  await exerciseSectionGuideDismissal();
  await exercisePage("/index.html", false);
  await exercisePage("/preview/v1.9.4/index.html", true);
  await exerciseDmRiskFactorAutoSelection();
  await exerciseMobileLdlCrclSpacing();
  await exerciseClinicalPathwayPrecedence();
  await exerciseSharedAgeAriaInvalidDuringCrclIncomplete();
  await exerciseDlcNHistoricalInputState();
  await exerciseDlcNFhRoutingInteraction();
  await exerciseBoxAEnhancerInteraction();
  await exerciseTriglycerideCrclDisclosure();
  await exerciseRosuvastatinCrClLiveRevalidation();
} finally {
  await context.close();
  await browser.close();
}
