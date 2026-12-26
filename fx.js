/* Section titles rise word by word out of a clipped line. No inline script (CSP). */
(function () {
  "use strict";

  var reduceMotion = false;
  try { reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (error) {}

  function all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  /* ---- Split titles: words rise out of a clipped line ---------------------- */
  function splitNode(node, counter) {
    var frag = document.createDocumentFragment();
    if (node.nodeType === 3) {
      var parts = node.nodeValue.split(/(\s+)/);
      parts.forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        var w = document.createElement("span"); w.className = "w";
        var inner = document.createElement("span"); inner.textContent = part;
        inner.style.setProperty("--wi", String(counter.i++));
        w.appendChild(inner); frag.appendChild(w);
      });
      return frag;
    }
    if (node.nodeType === 1) {
      var clone = node.cloneNode(false);
      Array.prototype.slice.call(node.childNodes).forEach(function (child) { clone.appendChild(splitNode(child, counter)); });
      if (node.tagName === "SPAN" && node.className) {
        // A styled fragment such as the accent word keeps its class on the inner span.
        var w2 = document.createElement("span"); w2.className = "w";
        var inner2 = document.createElement("span"); inner2.className = node.className; inner2.textContent = node.textContent;
        inner2.style.setProperty("--wi", String(counter.i++));
        w2.appendChild(inner2);
        return w2;
      }
      return clone;
    }
    return frag;
  }
  function initSplitTitles() {
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    var titles = all(".section-title");
    if (!titles.length) return;
    titles.forEach(function (title) {
      var counter = { i: 0 };
      var out = document.createDocumentFragment();
      Array.prototype.slice.call(title.childNodes).forEach(function (child) { out.appendChild(splitNode(child, counter)); });
      title.textContent = "";
      title.appendChild(out);
      title.classList.add("split");
    });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.2 });
    titles.forEach(function (title) { observer.observe(title); });
  }

  function boot() {
    try { initSplitTitles(); } catch (error) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
