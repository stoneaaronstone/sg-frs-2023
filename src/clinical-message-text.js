(function (root) {
  "use strict";

  function toPlainText(markup) {
    return String(markup ?? "")
      .replaceAll("<strong>", "")
      .replaceAll("</strong>", "")
      .replaceAll("<br><br>", "\n\n")
      .replaceAll("<br />", "\n")
      .replaceAll("<br/>", "\n")
      .replaceAll("<br>", "\n")
      .replaceAll("&lt;", "<")
      .replaceAll("&gt;", ">")
      .replaceAll("&amp;", "&");
  }

  root.ClinicalMessageText = Object.freeze({ toPlainText });
})(typeof window !== "undefined" ? window : globalThis);
