  function showToast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2000);
  }

  function setSwStatus(message, warning = false) {
    const status = document.getElementById("networkStatus");
    if (!status) return;
    const text = String(message || "").toLowerCase();
    let label = "Status unavailable";
    let state = "warning";
    if (text === "online" || text.includes("network reachable")) {
      label = "Online"; state = "good";
    } else if (text === "offline" || text.startsWith("offline ·") || text.startsWith("offline ")) {
      label = "Offline"; state = "bad";
    } else if (text.includes("network unavailable")) {
      label = navigator.onLine === false ? "Offline" : "Server unreachable"; state = "warning";
    } else if (text.includes("checking")) {
      label = "Checking…"; state = "checking";
    } else if (text.includes("server returned")) {
      label = "Online · server error"; state = "warning";
    }
    status.textContent = label;
    status.dataset.state = warning && state === "good" ? "warning" : state;
  }

  function setCacheStatus(message, warning = false) {
    const status = document.getElementById("cacheStatus");
    if (!status) return;
    const text = String(message || "").toLowerCase();
    let label = "Status unavailable";
    let state = "warning";
    if (text.includes("offline-ready") || text.includes("app cached")) {
      label = "Offline-ready"; state = "good";
    } else if (text.includes("checking")) {
      label = "Checking…"; state = "checking";
    } else if (text.includes("pending")) {
      label = "Setup pending"; state = "checking";
    } else if (text.includes("not ready") || text.includes("unavailable") || text.includes("could not") || text.includes("does not support")) {
      label = "Unavailable"; state = "bad";
    }
    status.textContent = label;
    status.dataset.state = warning && state === "good" ? "warning" : state;
  }

  if ("serviceWorker" in navigator) {
    let swStatusRequestTimer = null;
    let swStatusFallbackTimer = null;
    let swStatusRequestId = 0;
    let latestNetworkProbeId = 0;
    let lastShellMeta = null;
    let probeInFlight = false;

    function safePostMessage(worker, message, failureMessage) {
      try {
        if (!worker) throw new Error("No active service worker");
        worker.postMessage(message);
        return true;
      } catch (error) {
        console.warn("SG-FRS service-worker message failed:", error);
        if (failureMessage) setSwStatus(failureMessage, true);
        return false;
      }
    }

    function applyShellMeta(data) {
      if (!data || data.requestId !== swStatusRequestId) return;
      if (swStatusFallbackTimer) {
        clearTimeout(swStatusFallbackTimer);
        swStatusFallbackTimer = null;
      }
      lastShellMeta = data;
      if (["cache", "network", "install"].includes(data.lastOutcome)) {
        setCacheStatus("Offline-ready");
      } else {
        setCacheStatus("Cache status unavailable", true);
      }
    }

    function applyNetworkProbe(data) {
      if (!data || data.requestId !== latestNetworkProbeId) return;
      probeInFlight = false;
      if (swStatusRequestTimer) {
        clearTimeout(swStatusRequestTimer);
        swStatusRequestTimer = null;
      }

      if (data.reachable === true && data.serverOk === true) {
        setSwStatus("Online");
      } else if (data.reachable === true && data.serverOk === false) {
        setSwStatus("Online · server returned an error", true);
      } else if (navigator.onLine === false) {
        setSwStatus("Offline", true);
      } else {
        setSwStatus("Network unavailable to app server", true);
      }
    }

    function requestNetworkProbe() {
      const worker = navigator.serviceWorker.controller || (swRegistration && swRegistration.active);
      if (!worker) {
        probeInFlight = false;
        if (swStatusRequestTimer) {
          clearTimeout(swStatusRequestTimer);
          swStatusRequestTimer = null;
        }
        setSwStatus("Status unavailable", true);
        setCacheStatus("Offline support not ready", true);
        return;
      }

      if (swStatusRequestTimer) clearTimeout(swStatusRequestTimer);
      const requestId = ++latestNetworkProbeId;
      probeInFlight = true;
      setSwStatus("Checking current network connectivity…");

      const sent = safePostMessage(worker, {
        type: "CHECK_NETWORK_STATUS",
        requestId
      }, "Network status unverified · could not contact the service worker. Reload the app and retry.");

      if (!sent) {
        probeInFlight = false;
        return;
      }

      swStatusRequestTimer = setTimeout(() => {
        if (requestId === latestNetworkProbeId && probeInFlight) {
          probeInFlight = false;
          swStatusRequestTimer = null;
          setSwStatus("Status unavailable", true);
        }
      }, 6000);
    }

    function requestSwStatus() {
      const worker = navigator.serviceWorker.controller || (swRegistration && swRegistration.active);
      if (!worker) {
        setSwStatus("Network status unverified · service worker has not taken control of this page. Reload while online to establish offline support.", true);
        return;
      }

      const requestId = ++swStatusRequestId;
      if (swStatusFallbackTimer) {
        clearTimeout(swStatusFallbackTimer);
        swStatusFallbackTimer = null;
      }
      const sent = safePostMessage(worker, {
        type: "GET_APP_SHELL_STATUS",
        requestId
      }, "Service-worker status unavailable · reload the app and retry.");

      if (sent) {
        swStatusFallbackTimer = setTimeout(() => {
          swStatusFallbackTimer = null;
          if (requestId === swStatusRequestId && (!lastShellMeta || lastShellMeta.requestId !== requestId)) {
            setCacheStatus("Cache status unavailable", true);
          }
        }, 3000);
      }
      requestNetworkProbe();
    }

    navigator.serviceWorker.addEventListener("message", (event) => {
      const data = event.data || {};
      if (data.type === "APP_SHELL_STATUS") {
        applyShellMeta(data);
      } else if (data.type === "NETWORK_STATUS") {
        applyNetworkProbe(data);
      } else if (data.type === "APP_SHELL_NETWORK" || data.type === "APP_SHELL_CACHE") {
        lastShellMeta = {
          ...(lastShellMeta || {}),
          lastNetworkRefresh: data.lastNetworkRefresh || data.updatedAt || (lastShellMeta && lastShellMeta.lastNetworkRefresh),
          lastOutcome: data.lastOutcome || (data.type === "APP_SHELL_CACHE" ? "cache" : "network")
        };
        if (["cache", "network", "install"].includes(lastShellMeta.lastOutcome)) {
          setCacheStatus("Offline-ready");
        }
        if (!probeInFlight) requestNetworkProbe();
      }
    });

    const hadController = Boolean(navigator.serviceWorker.controller);
    let swReloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (hadController && !swReloading) {
        swReloading = true;
        window.location.reload();
        return;
      }
      lastShellMeta = null;
      setSwStatus("Checking connection…");
      setCacheStatus("Checking offline support…");
      requestSwStatus();
    });

    window.addEventListener("offline", () => {
      latestNetworkProbeId++;
      probeInFlight = false;
      if (swStatusFallbackTimer) {
        clearTimeout(swStatusFallbackTimer);
        swStatusFallbackTimer = null;
      }
      if (swStatusRequestTimer) {
        clearTimeout(swStatusRequestTimer);
        swStatusRequestTimer = null;
      }
      setSwStatus("Offline", true);
    });

    window.addEventListener("online", () => requestNetworkProbe());
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") requestNetworkProbe();
    });
    window.addEventListener("focus", () => requestNetworkProbe());

    window.setInterval(() => {
      if (document.visibilityState === "visible") requestNetworkProbe();
    }, 30000);

    let swRegistration = null;
    const checkForSwUpdate = () => {
      if (swRegistration && navigator.onLine !== false) {
        swRegistration.update().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") checkForSwUpdate();
    });
    window.addEventListener("online", checkForSwUpdate);

    navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then(async (registration) => {
      swRegistration = registration;
      try { await navigator.serviceWorker.ready; } catch (_) {}
      const worker = navigator.serviceWorker.controller || (swRegistration && swRegistration.active);
      if (worker) {
        requestSwStatus();
      } else if (registration.active) {
        setSwStatus("Status unavailable", true);
        setCacheStatus("Setup pending", true);
      } else {
        setSwStatus("Checking connection…");
        setCacheStatus("Setup pending", true);
      }
    }).catch((error) => {
      console.warn("SG-FRS service-worker registration failed; offline support may be unavailable:", error);
      setSwStatus("Status unavailable", true);
      setCacheStatus("Offline support unavailable", true);
    });
  } else {
    setSwStatus(navigator.onLine === false ? "Offline" : "Status unavailable", true);
    setCacheStatus("Offline support unavailable", true);
  }

  /* PWA installation support — introduced in v1.7.26; maintained in the current app version. */
  (() => {
    const card = document.getElementById("installCard");
    const action = document.getElementById("installActionBtn");
    const dismiss = document.getElementById("installDismissBtn");
    const instructions = document.getElementById("installInstructions");
    const footerLink = document.getElementById("showInstallHelpBtn");

    if (!card || !action || !dismiss || !instructions || !footerLink) return;

    let deferredPrompt = null;
    let installed = false;

    const isStandalone = () =>
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;

    const isIosManualInstallBrowser = () => {
      const ua = navigator.userAgent;
      return /iPhone|iPad|iPod/i.test(ua) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    };

    const safeGet = (key) => {
      try {
        return localStorage.getItem(key);
      } catch (_) {
        return null;
      }
    };

    const safeSet = (key, value) => {
      try {
        localStorage.setItem(key, value);
      } catch (_) {}
    };

    const hideCard = () => {
      card.classList.remove("show");
    };

    const syncFooterLink = () => {
      if (installed || isStandalone()) {
        footerLink.style.display = "none";
        return;
      }
      if (deferredPrompt || isIosManualInstallBrowser()) {
        footerLink.style.display = "inline";
      }
    };

    const showCard = () => {
      if (installed || isStandalone()) {
        hideCard();
        footerLink.style.display = "none";
        return;
      }
      syncFooterLink();
      if (safeGet("sgfrs_install_dismissed") === "1") return;

      if (!deferredPrompt && !isIosManualInstallBrowser()) return;

      if (deferredPrompt) {
        action.textContent = "Install app";
        instructions.classList.remove("show");
      } else {
        action.textContent = "How to install";
      }

      card.classList.add("show");
    };

    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredPrompt = event;
      showCard();
    });

    window.addEventListener("appinstalled", () => {
      installed = true;
      deferredPrompt = null;
      hideCard();
      footerLink.style.display = "none";

      try {
        localStorage.removeItem("sgfrs_install_dismissed");
      } catch (_) {}
    });

    window.matchMedia("(display-mode: standalone)").addEventListener?.("change", () => {
      if (isStandalone()) {
        installed = true;
        hideCard();
        footerLink.style.display = "none";
      }
    });

    if (isStandalone()) {
      installed = true;
      hideCard();
      footerLink.style.display = "none";
    } else if (isIosManualInstallBrowser()) {
      showCard();
    }

    action.addEventListener("click", async () => {
      if (deferredPrompt) {
        const promptEvent = deferredPrompt;
        deferredPrompt = null;

        try {
          await promptEvent.prompt();
          const choice = await promptEvent.userChoice;

          if (choice && choice.outcome === "accepted") {
            hideCard();
          } else {
            action.textContent = "Try installing again";
          }
        } catch (error) {
          console.warn("PWA installation prompt failed:", error);
          action.textContent = "Install prompt unavailable";
        }

        return;
      }

      if (isIosManualInstallBrowser()) {
        instructions.classList.toggle("show");
      }
    });

    dismiss.addEventListener("click", () => {
      safeSet("sgfrs_install_dismissed", "1");
      hideCard();
    });

    footerLink.addEventListener("click", () => {
      if (installed || isStandalone()) {
        hideCard();
        footerLink.style.display = "none";
        return;
      }

      try {
        localStorage.removeItem("sgfrs_install_dismissed");
      } catch (_) {}

      showCard();

      if (isIosManualInstallBrowser()) {
        instructions.classList.add("show");
      }

      card.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  })();


  // Add an explicit, keyboard-accessible dismiss control to each guidance popover.
  document.querySelectorAll(".section-guide-panel").forEach((panel) => {
    if (panel.querySelector(".section-guide-close")) return;
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "section-guide-close";
    closeBtn.setAttribute("aria-label", "Close guidance");
    closeBtn.textContent = "×";
    panel.prepend(closeBtn);
  });

  // Delegate close actions so dynamically added guidance panels behave identically.
  document.addEventListener("click", (e) => {
    const closeBtn = e.target.closest(".section-guide-close");
    if (!closeBtn) return;
    e.preventDefault();
    e.stopPropagation();
    const details = closeBtn.closest("details.section-guide");
    if (details) {
      details.open = false;
      details.querySelector("summary")?.focus();
    }
  });

  // Close any other guidance popover when one section guide is opened.
  document.addEventListener("toggle", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLDetailsElement) || !target.classList.contains("section-guide") || !target.open) return;
    document.querySelectorAll("details.section-guide[open]").forEach((el) => {
      if (el !== target) el.open = false;
    });
  }, true);

  // Escape dismisses an open guidance popover when focus is within it.
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const details = e.target.closest?.("details.section-guide[open]");
    if (!details) return;
    e.preventDefault();
    details.open = false;
    details.querySelector("summary")?.focus();
  });

  calculateCockcroftGault();
  render();
  updateLdlWorkflowDisclosure();


  // Keep Android/browser chrome in sync with the selected app theme, including
  // theme changes initiated outside this file (e.g. the early bootstrap).
  function syncAndroidThemeBars() {
    const resolved = document.documentElement.dataset.theme;
    document.documentElement.style.backgroundColor = resolved === "dark" ? "#000000" : "#f1f5f9";
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", resolved === "dark" ? "#000000" : "#123047");
  }

  syncAndroidThemeBars();
  if (typeof MutationObserver === "function") {
    const themeObserver = new MutationObserver(syncAndroidThemeBars);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"]
    });
  }

  // Keep the browser chrome in sync with the selected app theme.
  (function bindThemeToggle() {
    const button = document.getElementById("themeToggleBtn");
    if (!button) return;

    const themeLabels = {
      system: { text: "◐ Auto", label: "System", title: "Colour theme: System (tap to change)" },
      light: { text: "☀ Light", label: "Light", title: "Colour theme: Light (tap to change)" },
      dark: { text: "☾ Dark", label: "Dark", title: "Colour theme: Dark (tap to change)" }
    };
    const modes = ["system", "light", "dark"];
    let preference = document.documentElement.dataset.themeMode || "system";
    if (!modes.includes(preference)) preference = "system";

    function applyTheme(nextPreference) {
      preference = modes.includes(nextPreference) ? nextPreference : "system";
      const systemDark = Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
      const resolved = window.ThemeAppearance.resolveThemeAppearance(preference, systemDark);
      document.documentElement.dataset.themeMode = preference;
      document.documentElement.dataset.theme = resolved;

      const label = themeLabels[preference];
      button.textContent = label.text;
      button.setAttribute("aria-label", `Colour theme: ${label.label}. Activate to switch to the next theme.`);
      button.title = label.title;
      try { localStorage.setItem("sgfrs_theme_preference", preference); } catch (_) {}
    }

    button.addEventListener("click", () => {
      const currentIndex = modes.indexOf(preference);
      applyTheme(modes[(currentIndex + 1) % modes.length]);
    });

    if (window.matchMedia) {
      const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
      const handleSystemChange = () => {
        if (preference === "system") applyTheme("system");
      };
      if (typeof colorScheme.addEventListener === "function") {
        colorScheme.addEventListener("change", handleSystemChange);
      } else if (typeof colorScheme.addListener === "function") {
        colorScheme.addListener(handleSystemChange);
      }
    }

    const initialTheme = document.documentElement.dataset.theme;
    const initialMode = document.documentElement.dataset.themeMode || "system";
    applyTheme(initialMode);
    if (initialTheme && initialTheme !== document.documentElement.dataset.theme) {
      document.documentElement.dataset.theme = initialTheme;
    }
  })();

/* Accessible two-option feedback dialog and no-login submission. */
(() => {
  const dialog = document.getElementById("feedbackModal");
  const link = document.getElementById("openFeedbackModalBtn");
  const close = document.getElementById("feedbackModalClose");
  const form = document.getElementById("feedbackForm");
  const toggleDirectBtn = document.getElementById("feedbackToggleDirectBtn");
  const formWrap = document.getElementById("feedbackFormWrap");
  if (!dialog || !link || !form || !toggleDirectBtn || !formWrap) return;

  const submit = document.getElementById("feedbackSubmitBtn");
  const status = document.getElementById("feedbackStatus");
  const success = document.getElementById("feedbackSuccess");
  const github = document.getElementById("feedbackGithubLink");

  function setDirectFormExpanded(expanded) {
    formWrap.hidden = !expanded;
    toggleDirectBtn.setAttribute("aria-expanded", String(expanded));
  }

  link.addEventListener("click", (e) => {
    e.preventDefault();
    setDirectFormExpanded(false);
    status.textContent = "";
    success.hidden = true;
    dialog.showModal();
    github?.focus();
  });

  toggleDirectBtn.addEventListener("click", () => {
    const willExpand = formWrap.hidden;
    setDirectFormExpanded(willExpand);
    if (willExpand) {
      document.getElementById("feedbackCategory")?.focus();
    }
  });

  close?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => {
    setDirectFormExpanded(false);
    link.focus();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.textContent = "Submitting feedback…";
    success.hidden = true;
    submit.disabled = true;
    submit.textContent = "Submitting…";
    const data = Object.fromEntries(new FormData(form).entries());
    data.pageUrl = location.href;
    data.appVersion = document.querySelector(".version-pill")?.textContent?.trim() || "unknown";
    data.userAgent = navigator.userAgent;
    const endpoint = location.hostname.endsWith(".pages.dev")
      ? "/api/feedback"
      : "https://sg-frs-2023.pages.dev/api/feedback";
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const result = await r.json().catch(() => ({}));
      if (!r.ok || !result.ok) throw Error(result.error || "Direct submission failed.");
      form.reset();
      status.textContent = "Feedback submitted successfully.";
      success.hidden = false;
      success.replaceChildren(document.createTextNode("Created GitHub Issue: "));
      if (result.issueUrl) {
        const a = document.createElement("a");
        a.href = result.issueUrl;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = "#" + result.issueNumber;
        success.append(a);
      }
    } catch (err) {
      status.textContent = (err.message || "Direct submission is unavailable.") + " Use Open on GitHub instead (login required).";
      github?.focus();
    } finally {
      submit.disabled = false;
      submit.textContent = "Submit feedback";
    }
  });
})();
