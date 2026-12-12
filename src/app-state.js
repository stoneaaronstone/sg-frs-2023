
  const SG_FRS_2023_DATA = window.SGFRSCalculator.data;
  const calculateSgFrsAssessment = window.SGFRSCalculator.calculateSgFrsAssessment;

  const ACE_STATIN_DOSES = {
    high: "Atorvastatin 40–80 mg daily; ACE Table 1 lists rosuvastatin 20–40 mg daily as high-intensity. Rosuvastatin doses above 20 mg require confirmation of renal eligibility and, in Asian patients, an individualised benefit–risk review.",
    moderate: "Atorvastatin 10–20 mg daily; Rosuvastatin 5–10 mg daily; Pitavastatin 1–4 mg daily; Pravastatin 40 mg daily (verify current Singapore product information); Simvastatin 20–40 mg daily; Lovastatin 40–80 mg daily with evening meal (30–49% LDL-C reduction; avoid simvastatin 80 mg)"
  };

  const stickyHeader = document.querySelector("body > header");
  const syncStickyHeaderOffset = () => {
    if (!stickyHeader) return;
    const headerHeight = Math.ceil(stickyHeader.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--sticky-header-offset", (headerHeight + 12) + "px");
  };
  syncStickyHeaderOffset();
  window.addEventListener("resize", syncStickyHeaderOffset, { passive: true });
  if (typeof ResizeObserver !== "undefined" && stickyHeader) {
    new ResizeObserver(syncStickyHeaderOffset).observe(stickyHeader);
  }

  function syncIpadChromeViewport() {
    const ua = navigator.userAgent || "";
    const isIpad = /iPad/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (!isIpad || !/CriOS/.test(ua)) return;

    const viewportMeta = document.querySelector('meta[name="viewport"]');
    if (!viewportMeta) return;

    const orientationType = window.screen?.orientation?.type;
    const orientationAngle = window.screen?.orientation?.angle;
    const isLandscape = typeof orientationType === "string"
      ? orientationType.startsWith("landscape")
      : typeof orientationAngle === "number"
        ? Math.abs(orientationAngle) === 90 || Math.abs(orientationAngle) === 270
        : typeof window.orientation === "number"
          ? Math.abs(window.orientation) === 90
          : window.matchMedia("(orientation: landscape)").matches;

    const landscapeWidth = Math.max(window.screen.width || 0, window.screen.height || 0);
    const viewportWidth = document.documentElement.clientWidth;

    const nextWidth = isLandscape && landscapeWidth >= 768 && viewportWidth < landscapeWidth
      ? String(landscapeWidth)
      : !isLandscape
        ? "device-width"
        : null;

    if (nextWidth !== null) {
      const currentContent = viewportMeta.getAttribute("content") || "";
      const updatedContent = /(^|,)\\s*width\\s*=[^,]+/i.test(currentContent)
        ? currentContent.replace(/(^|,)\\s*width\\s*=[^,]+/i, `$1 width=${nextWidth}`)
        : `width=${nextWidth}, ${currentContent}`;
      if (updatedContent !== currentContent) {
        viewportMeta.setAttribute("content", updatedContent);
      }
    }

    syncStickyHeaderOffset();
  }

  window.addEventListener("orientationchange", syncIpadChromeViewport, { passive: true });
  syncIpadChromeViewport();

  const APP_VERSION = "v2.0.1";

  (function initialiseThemeControl() {
    const root = document.documentElement;
    const button = document.getElementById("themeToggleBtn");
    const meta = document.querySelector('meta[name="theme-color"]');
    const media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    const modes = ["system", "light", "dark"];
    const labels = { system: "◐ Auto", light: "☀ Light", dark: "☾ Dark" };
    let mode = modes.includes(root.dataset.themeMode) ? root.dataset.themeMode : "system";

    function applyTheme(nextMode, save) {
      mode = modes.includes(nextMode) ? nextMode : "system";
      const resolved = ThemeAppearance.resolveThemeAppearance(mode, !!(media && media.matches));
      root.dataset.themeMode = mode;
      root.dataset.theme = resolved;
      if (meta) meta.setAttribute("content", resolved === "dark" ? "#000000" : "#123047");
      if (button) {
        const next = modes[(modes.indexOf(mode) + 1) % modes.length];
        button.textContent = labels[mode];
        button.dataset.themeMode = mode;
        button.dataset.themeIcon = mode === "system" ? "◐" : mode === "light" ? "☀" : "☾";
        button.setAttribute("aria-label", "Colour theme: " + (mode === "system" ? "System" : mode === "light" ? "Light" : "Dark") + ". Activate to switch to " + (next === "system" ? "System" : next === "light" ? "Light" : "Dark") + ".");
        button.title = "Colour theme: " + (mode === "system" ? "System" : mode === "light" ? "Light" : "Dark") + " (tap to change)";
      }
      if (save) {
        try {
          if (mode === "system") localStorage.removeItem("sgfrs_theme_preference");
          else localStorage.setItem("sgfrs_theme_preference", mode);
        } catch (_) {}
      }
    }

    if (button) button.addEventListener("click", () => {
      const next = modes[(modes.indexOf(mode) + 1) % modes.length];
      applyTheme(next, true);
    });
    if (media) {
      const onSystemChange = () => { if (mode === "system") applyTheme("system", false); };
      if (typeof media.addEventListener === "function") media.addEventListener("change", onSystemChange);
      else if (typeof media.addListener === "function") media.addListener(onSystemChange);
    }
    applyTheme(mode, false);
  })();

  const defaultState = {
    excl: { ascvd: false, fh: false, dm: false, ckd: false },
    sex: null,
    ethnicity: null,
    ageIdx: null,
    tcIdx: null,
    hdlIdx: null,
    smoker: null,
    bpTx: null,
    sbpIdx: null,
    ldlMmol: null,
    enhancers: [],
    crcl: null,
    crclBand: null,
    crclSource: null,
    crclExact: null
  };

  let state = {
    ...defaultState,
    excl: { ...defaultState.excl },
    enhancers: []
  };
  let latestSummary = "";
  let fhExpanded = false;
  // null = automatic disclosure; boolean = explicit clinician choice.
  let fhManualOverride = null;
  let currentStatinIntensity = "none";
  let ldlTreatmentStatus = null;
  let currentTherapyDuration = null;

  const fmtPts = (n) => (n > 0 ? `+${n} pt${n === 1 ? "" : "s"}` : `${n} pt${Math.abs(n) === 1 ? "" : "s"}`);

  function resolveFhExpanded(...args) {
    return FhDisclosureState.resolveFhExpanded(...args);
  }

  function syncFhExpandedState() {
    const currentRaw = document.getElementById("ldlInput")?.value?.trim() || "";
    const currentLdl = currentRaw === "" ? null : Number(currentRaw);
    const historicalRaw = document.getElementById("fhUntreatedLdl")?.value?.trim() || "";
    const historicalLdl = historicalRaw === "" ? null : Number(historicalRaw);
    const autoTriggered =
      (Number.isFinite(currentLdl) && currentLdl >= 0.2 && currentLdl <= 20 && currentLdl > 4.9) ||
      (Number.isFinite(historicalLdl) && historicalLdl >= 0 && historicalLdl <= 20 && historicalLdl > 4.9) ||
      deriveDlcNTriggeredFH();
    const clinicianConfirmedFH = Boolean(
      state.excl.fh ||
      document.getElementById("fhAssessmentStatus")?.value === "diagnosed"
    );
    fhExpanded = resolveFhExpanded(autoTriggered, clinicianConfirmedFH, fhManualOverride, fhExpanded);
    return fhExpanded;
  }

  // A newly entered clinical trigger should supersede a previous manual collapse.
  // Re-evaluate automatic disclosure instead of assigning fhExpanded directly,
  // because syncFhExpandedState() is authoritative during the subsequent render.
  function refreshFhDisclosureForClinicalInput() {
    fhManualOverride = null;
    syncFhExpandedState();
  }

  // A negative FH assessment is valid only for the data that was reviewed.
  // Re-open it whenever an input contributing to DLCN changes.
  function invalidateNegativeFhAssessment() {
    const status = document.getElementById("fhAssessmentStatus");
    if (status) status.value = FhAssessmentState.resolveNegativeAssessmentInvalidation(status.value);
  }
