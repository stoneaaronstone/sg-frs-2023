(function (root) {
  "use strict";

  function resolveThemeAppearance(mode, systemPrefersDark) {
    return mode === "system" ? (systemPrefersDark ? "dark" : "light") : mode;
  }

  root.ThemeAppearance = Object.freeze({ resolveThemeAppearance });
})(typeof window !== "undefined" ? window : globalThis);
