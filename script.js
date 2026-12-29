/* Vaibhav Lalwani: the menu, the order console, recorded demos and the archive filter. Every page works without it. */
(function () {
  "use strict";

  var reduceMotion = false;
  try { reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (error) {}
  function all(selector, context) { return Array.prototype.slice.call((context || document).querySelectorAll(selector)); }

  /* The order console: the order links become tabs, one recorded result shows at a time. */
  function initBench() {
    var bench = document.querySelector("[data-bench]");
    if (!bench) return;
    var list = bench.querySelector(".order-tabs");
    var tabs = all(".order-tab", list);
    var panels = tabs.map(function (tab) { return document.getElementById(tab.getAttribute("href").slice(1)); });
    function select(index, stamp) {
      tabs.forEach(function (tab, i) {
        tab.setAttribute("aria-selected", i === index ? "true" : "false");
        tab.tabIndex = i === index ? 0 : -1;
        panels[i].classList.toggle("is-on", i === index);
        panels[i].classList.toggle("is-new", i === index && stamp);
      });
    }
    list.setAttribute("role", "tablist");
    tabs.forEach(function (tab, i) {
      tab.removeAttribute("aria-current");
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", panels[i].id);
      panels[i].setAttribute("role", "tabpanel");
      panels[i].setAttribute("aria-labelledby", tab.id);
      tab.addEventListener("click", function (event) { event.preventDefault(); select(i, true); });
    });
    list.addEventListener("keydown", function (event) {
      var at = tabs.indexOf(event.target);
      if (at < 0 || event.altKey || event.ctrlKey || event.metaKey) return;
      var next = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: tabs.length - 1, " ": at }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      next = (next + tabs.length) % tabs.length;
      tabs[next].focus();
      select(next, true);
    });
    var fromHash = panels.map(function (p) { return "#" + p.id; }).indexOf(location.hash);
    select(Math.max(0, fromHash), false);
  }

  function initMobileMenu() {
    var button = document.getElementById("menu-toggle");
    var menu = document.getElementById("mobile-nav");
    if (!button || !menu) return;
    function setOpen(open) {
      button.setAttribute("aria-expanded", open ? "true" : "false");
      menu.hidden = !open;
      document.body.classList.toggle("menu-open", open);
    }
    button.addEventListener("click", function () {
      setOpen(button.getAttribute("aria-expanded") !== "true");
    });
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        button.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) setOpen(false);
    }, { passive: true });
  }

  /* Recorded demos. Each [data-clip] card holds a poster; a click or Enter on it fetches and plays the clip, a second
     one stops it. Clips marked data-autoplay (case study figures) play on screen unless motion or data is reduced. */
  function initClips() {
    var hosts = all("[data-clip]");
    if (!hosts.length) return;
    var current = null;
    var saveData = false;
    try { saveData = !!(navigator.connection && navigator.connection.saveData); } catch (error) {}

    function videoOf(host) {
      var video = host.querySelector("video");
      if (!video) {
        video = document.createElement("video");
        video.className = "clip-video";
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.setAttribute("aria-hidden", "true");
        host.appendChild(video);
      }
      if (!video.getAttribute("src")) video.setAttribute("src", host.getAttribute("data-clip"));
      return video;
    }
    function word(host, playing) { return (playing ? "Stop " : "Play ") + (host.getAttribute("data-kind") || "demo"); }
    function label(host, playing) {
      var button = host.querySelector(".demo-btn");
      if (!button) return;
      button.setAttribute("aria-pressed", playing ? "true" : "false");
      button.firstChild.textContent = word(host, playing);
    }
    function stop(host) {
      var video = host.querySelector("video");
      host.classList.remove("is-playing");
      label(host, false);
      if (video) { try { video.pause(); video.currentTime = 0; } catch (error) {} }
      if (current === host) current = null;
    }
    function play(host) {
      if (current && current !== host) stop(current);
      var video = videoOf(host);
      if (!host.hasAttribute("data-autoplay")) current = host;
      host.classList.add("is-playing");
      label(host, true);
      var started = video.play();
      if (started && started.catch) started.catch(function () { stop(host); });
    }

    var watcher = null;
    if (!reduceMotion && !saveData && "IntersectionObserver" in window) {
      watcher = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) play(entry.target);
          else stop(entry.target);
        });
      }, { threshold: [0.62] });
    }

    var offscreen = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (!entry.isIntersecting && entry.target === current) stop(current); });
    }) : null;

    hosts.forEach(function (host) {
      if (host.hasAttribute("data-autoplay")) { if (watcher) watcher.observe(host); return; }
      var button = document.createElement("button");
      button.type = "button";
      button.className = "demo-btn";
      button.setAttribute("aria-pressed", "false");
      var text = document.createElement("span");
      text.textContent = word(host, false);
      button.appendChild(text);
      var name = host.getAttribute("data-name") || (host.closest("article") && host.closest("article").querySelector("h2, h3").textContent.replace(/[^\w .-]/g, "").trim());
      if (name) { var hidden = document.createElement("b"); hidden.className = "sr-only"; hidden.textContent = " of " + name; button.appendChild(hidden); }
      button.addEventListener("click", function () { if (host.classList.contains("is-playing")) stop(host); else play(host); });
      host.appendChild(button);
      if (offscreen) offscreen.observe(host);
      var card = host.closest(".cat-card");
      if (!card) return;
      card.classList.add("has-demo");
      card.addEventListener("click", function (event) {
        if (event.target.closest("a, button") || String(window.getSelection())) return;
        if (!host.classList.contains("is-playing")) host.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
        button.click();
      });
    });

    document.addEventListener("visibilitychange", function () { if (document.hidden && current) stop(current); });
  }


  /* Archive filter and search. The bar ships hidden and appears only when this script runs, so with no script the full list is simply shown.
     Typing narrows the list as you go; a chip narrows it by type; both together AND. The choice lives in the address (#agents, ?q=mcp) so it can be shared. */
  function initArchiveFilter() {
    var bar = document.getElementById("cat-tools");
    var cards = all(".cat-card");
    if (!bar || !cards.length) return;
    bar.hidden = false;
    var input = document.getElementById("cat-q");
    var status = document.getElementById("cat-status");
    var empty = document.getElementById("cat-empty");
    var chips = all(".chip[data-f]", bar);
    var active = "all";

    function norm(text) { return String(text).toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); }
    function apply(fromUser) {
      var words = norm(input.value).split(" ").filter(Boolean);
      var shown = 0;
      cards.forEach(function (card) {
        var inGroup = active === "all" || (" " + card.getAttribute("data-groups") + " ").indexOf(" " + active + " ") >= 0;
        var hay = card.getAttribute("data-search") || "";
        var match = inGroup && words.every(function (w) { return hay.indexOf(w) >= 0; });
        card.hidden = !match;
        if (match) { shown += 1; card.classList.add("is-in"); }
      });
      chips.forEach(function (chip) { chip.setAttribute("aria-pressed", chip.getAttribute("data-f") === active ? "true" : "false"); });
      status.textContent = shown === cards.length ? "All " + cards.length + " projects" : "Showing " + shown + " of " + cards.length;
      empty.hidden = shown !== 0;
      if (fromUser) {
        try {
          var q = input.value.trim();
          history.replaceState(null, "", location.pathname + (q ? "?q=" + encodeURIComponent(q) : "") + (active !== "all" ? "#" + active : ""));
        } catch (error) {}
      }
    }

    chips.forEach(function (chip) { chip.addEventListener("click", function () { active = chip.getAttribute("data-f"); apply(true); }); });
    input.addEventListener("input", function () { apply(true); });
    document.getElementById("cat-reset").addEventListener("click", function () { active = "all"; input.value = ""; apply(true); input.focus(); });

    try {
      var fromHash = location.hash.replace("#", "");
      if (chips.some(function (chip) { return chip.getAttribute("data-f") === fromHash; })) active = fromHash;
      var fromQuery = new URLSearchParams(location.search).get("q");
      if (fromQuery) input.value = fromQuery.slice(0, 60);
    } catch (error) {}
    input.setAttribute("aria-keyshortcuts", "/");
    document.addEventListener("keydown", function (event) {
      var tag = (event.target && event.target.tagName) || "";
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
      event.preventDefault();
      input.focus();
    });
    apply(false);
  }

  function boot() {
    [initBench, initMobileMenu, initClips, initArchiveFilter].forEach(function (init) { try { init(); } catch (error) { if (init === initBench) document.documentElement.classList.remove("js"); } });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
