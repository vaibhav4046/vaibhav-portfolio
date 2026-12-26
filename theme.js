/* Light or dark. Runs before the first paint. The choice stays on this device. */
(function () {
  "use strict";

  var root = document.documentElement;
  var system = window.matchMedia("(prefers-color-scheme: dark)");
  var button = null;
  root.classList.add("js");
  // If script.js never builds the tabs, show every panel again so the route links still work.
  window.addEventListener("load", function () {
    if (document.querySelector("[data-route]") && !document.querySelector('[data-route] [role="tablist"]')) root.classList.remove("js");
  });

  function stored() {
    try { return localStorage.getItem("mode"); } catch (error) { return null; }
  }

  function apply(mode) {
    root.setAttribute("data-mode", mode);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", mode === "dark" ? "#000000" : "#f3f3f0");
    if (button) {
      button.textContent = mode === "dark" ? "Light" : "Dark";
      button.setAttribute("aria-label", "Change to " + button.textContent.toLowerCase() + " mode");
    }
  }

  function current() { return stored() || (system.matches ? "dark" : "light"); }

  apply(current());
  system.addEventListener("change", function () { apply(current()); });

  document.addEventListener("DOMContentLoaded", function () {
    var bar = document.querySelector(".topbar");
    if (!bar) return;
    button = document.createElement("button");
    button.type = "button";
    button.className = "mode-toggle";
    button.addEventListener("click", function () {
      var next = root.getAttribute("data-mode") === "dark" ? "light" : "dark";
      try { localStorage.setItem("mode", next); } catch (error) { /* private window: keep it for this page */ }
      apply(next);
    });
    bar.insertBefore(button, bar.querySelector(".menu-toggle"));
    apply(root.getAttribute("data-mode"));
  });
})();
