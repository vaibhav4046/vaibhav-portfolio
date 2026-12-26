/* Mounts the two canvases: the page network and the hero house. The house windows come from data/projects.json. */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    ]).then(function (loaded) {
      // Projects with their own icon take the best windows; otherwise the archive order stands.
      var list = loaded[1].slice().sort(function (a, b) { return Number(!a.image) - Number(!b.image); });
      loaded[0].mountHouse(houseCanvas, { reducedMotion: reduceMotion }).setProjects(list);
    }).catch(function () { /* the text and the project list below still work */ });
  }
})();
