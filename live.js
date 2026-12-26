/* Mounts the page network and the hero globe. The text of the page does not wait for either. */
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
  var globe = document.querySelector("[data-globe]");
  if (globe) {
    import("/fx/globe.js").then(function (mod) { mod.mountGlobe(globe, { reducedMotion: reduceMotion }); })
      .catch(function () { /* the project links stay as a plain list */ });
  }
})();
