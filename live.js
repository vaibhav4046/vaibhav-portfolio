/* Real-time layer: reads /api/github, redraws the live section, and gives the
   project network its nodes. All text goes through textContent. If the request
   fails, the built-in figures stay. */
(function () {
  "use strict";
  var REFRESH_MS = 90000;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var house = null;
  var projects = [];
  var latestRepos = [];
  var marks = {};

  // The archive list, joined with GitHub. A repository that is not in the archive
  // yet gets its own window, so new work shows up by itself. Newest first.
  function showHouse() {
    if (!house) return;
    var byName = new Map(latestRepos.map(function (r) { return [r.name.toLowerCase(), r]; }));
    var used = new Set();
    var list = projects.map(function (p) {
      var repo = byName.get(p.repo);
      if (repo) used.add(p.repo);
      return Object.assign({}, p, repo ? { pushedAt: repo.pushedAt, language: repo.language } : {});
    });
    latestRepos.filter(function (r) { return !used.has(r.name.toLowerCase()); }).slice(0, 6).forEach(function (r) {
      list.push({ name: r.name, url: r.homepage || r.url, image: marks[r.name.toLowerCase()] || marks._new || null, pushedAt: r.pushedAt, language: r.language });
    });
    // Projects with their own icon take the best windows, then by last push.
    list.sort(function (a, b) {
      return Number(!a.image) - Number(!b.image) || (b.pushedAt || "").localeCompare(a.pushedAt || "");
    });
    house.setProjects(list);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function anchor(href, text, className) {
    var a = el("a", className, text);
    a.href = /^https?:\/\//.test(href) ? href : "#";
    a.target = "_blank";
    a.rel = "noopener";
    return a;
  }
  function day(iso, withYear) {
    var options = { day: "numeric", month: "short", timeZone: "UTC" };
    if (withYear) options.year = "numeric";
    return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", options);
  }

  function lattice(calendar) {
    var svg = document.querySelector(".lattice-svg");
    if (!svg || !calendar) return;
    var days = calendar.days;
    var first = new Date(days[0].date + "T00:00:00Z").getUTCDay();
    var paths = ["", "", "", "", ""];
    days.forEach(function (d, i) {
      var slot = i + first;
      paths[d.level] += "M" + Math.floor(slot / 7) * 13 + " " + (slot % 7) * 13 + "h10v10h-10z";
    });
    var active = days.filter(function (d) { return d.count > 0; }).length;
    var width = Math.ceil((days.length + first) / 7) * 13 - 3;
    svg.setAttribute("viewBox", "0 0 " + width + " 88");
    svg.setAttribute("aria-label", calendar.total.toLocaleString("en-US") + " contributions, on " + active + " of " + days.length + " days.");
    svg.replaceChildren.apply(svg, paths.map(function (d, level) {
      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("class", "lv" + level);
      path.setAttribute("d", d);
      return path;
    }));
    var spans = document.querySelectorAll(".lattice figcaption span");
    if (spans.length === 3) {
      spans[0].textContent = day(days[0].date, true);
      spans[1].textContent = "Active on " + active + " of " + days.length + " days";
      spans[2].textContent = day(days[days.length - 1].date, true);
    }
    var total = document.querySelector("#live-heading .dotnum");
    if (total) total.textContent = calendar.total.toLocaleString("en-US");
  }

  function row(repo) {
    var li = el("li", "live-row");
    var time = el("time", "live-date", day(repo.pushedAt));
    time.dateTime = repo.pushedAt;
    var name = el("h3", "live-name");
    name.appendChild(anchor(repo.homepage || repo.url, repo.name));
    var meta = el("p", "live-meta");
    if (repo.language) meta.appendChild(el("span", "", repo.language));
    if (repo.homepage) meta.appendChild(anchor(repo.homepage, "Live ↗"));
    meta.appendChild(anchor(repo.url, "Source ↗"));
    li.append(time, name, el("p", "live-desc", repo.description), meta);
    return li;
  }

  function render(data) {
    lattice(data.calendar);
    var list = document.querySelector("#live .live-list");
    if (list && data.repos.length) list.replaceChildren.apply(list, data.repos.slice(0, 6).map(row));
    var note = document.querySelector("#live .live-note");
    var newest = data.repos[0];
    if (note && newest) {
      var checked = new Date(data.fetchedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
      note.replaceChildren("Read from GitHub at " + checked + ". Latest push: ", anchor(newest.url, newest.name), ", " + day(newest.pushedAt, true) + ".");
    }
    var all = document.querySelector("#live .live-foot .btn span");
    if (all) all.textContent = "See all " + data.publicRepos + " public repositories";
    latestRepos = data.repos;
    showHouse();
  }

  var lastFetch = 0;
  function refresh() {
    if (document.hidden || Date.now() - lastFetch < REFRESH_MS - 1000) return;
    lastFetch = Date.now();
    fetch("/api/github").then(function (res) {
      if (!res.ok) throw new Error(String(res.status));
      return res.json();
    }).then(render).catch(function () { /* keep the built figures */ });
  }

  var canvases = document.querySelectorAll("canvas[data-net]");
  if (canvases.length) {
    import("/fx/neural.js").then(function (mod) {
      canvases.forEach(function (canvas) {
        mod.mountNet(canvas, { reducedMotion: reduceMotion, density: Number(canvas.dataset.density) || 1 });
      });
    });
  }
  var houseCanvas = document.querySelector("canvas[data-house]");
  if (houseCanvas) {
    Promise.all([
      import("/fx/house.js"),
      fetch("/data/projects.json").then(function (res) { return res.ok ? res.json() : []; }),
      fetch("/data/repo-icons.json").then(function (res) { return res.ok ? res.json() : {}; }),
    ]).then(function (loaded) {
      marks = loaded[2];
      house = loaded[0].mountHouse(houseCanvas, { reducedMotion: reduceMotion });
      projects = loaded[1];
      showHouse();
    }).catch(function () { /* the text and the project list below still work */ });
  }
  if (document.getElementById("live")) {
    refresh();
    setInterval(refresh, REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
  }
})();
