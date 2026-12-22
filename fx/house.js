/* The hero: a house built from a neural network. Its windows hold the projects.
   The newest pushes pulse. 2D canvas, no library. */
import { W, H, GLASS, houseShape } from "./house-shape.js";

const BUILD_MS = 2200;
const LANGS = { TypeScript: "#2463eb", Python: "#f59e0b", Rust: "#ef4444", JavaScript: "#16a34a" };
const colourOf = (project) => LANGS[project.language] || GLASS[project.name.length % GLASS.length];

export function mountHouse(canvas, { reducedMotion = false } = {}) {
  const ctx = canvas.getContext("2d");
  const shape = houseShape();
  const edges = [];
  shape.strokes.forEach(({ pts, weight }) => {
    for (let i = 1; i < pts.length; i++) edges.push({ a: pts[i - 1], b: pts[i], weight, at: (H - (pts[i - 1][1] + pts[i][1]) / 2) / H });
  });
  const nodes = [...new Map(edges.flatMap((e) => [e.a, e.b]).map((p) => [`${p[0] | 0},${p[1] | 0}`, p])).values()];
  // A few links across the glass make it a network and not only a drawing.
  const links = [];
  nodes.forEach((p, i) => {
    const q = nodes[(i * 37 + 11) % nodes.length];
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d > 50 && d < 210) links.push([p, q]);
  });
  const signals = Array.from({ length: 34 }, (_, i) => ({ e: (i * 29) % edges.length, t: (i % 10) / 10, v: 0.7 + (i % 5) * 0.22, colour: GLASS[i % GLASS.length] }));

  let tiles = [], hover = null, scale = 1, ox = 0, oy = 0, w = 0, h = 0, ink = "#0b0b0b";
  let frame = 0, last = 0, seen = false, born = 0;
  const cache = new Map();

  function icon(project) {
    const key = project.name + colourOf(project);
    if (cache.has(key)) return cache.get(key);
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    cache.set(key, c);
    const g = c.getContext("2d");
    const paint = (img) => {
      g.clearRect(0, 0, 128, 128);
      g.save();
      g.beginPath(); g.arc(64, 64, 56, 0, 6.2832); g.clip();
      g.fillStyle = img ? "#ffffff" : colourOf(project); g.fillRect(0, 0, 128, 128);
      if (img) {
        const side = Math.min(img.naturalWidth, img.naturalHeight) || 128;
        g.drawImage(img, 0, 0, side, side, 8, 8, 112, 112);
      } else {
        g.fillStyle = "#ffffff"; g.font = "800 54px Archivo, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(project.name.replace(/[^a-z0-9]/gi, "").slice(0, 2).toUpperCase(), 64, 68);
      }
      g.restore();
      g.lineWidth = 7; g.strokeStyle = colourOf(project);
      g.beginPath(); g.arc(64, 64, 58, 0, 6.2832); g.stroke();
      if (!frame) draw(last);
    };
    paint(null);
    if (project.image) {
      const img = new Image();
      img.onload = () => paint(img);
      img.src = project.image;
    }
    return c;
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = box.width; h = box.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ink = getComputedStyle(canvas).color || ink;
    scale = Math.min(w / (W + 24), h / H);
    ox = (w - W * scale) / 2; oy = h - H * scale;
    draw(last);
  }

  const X = (x) => ox + x * scale;
  const Y = (y) => oy + y * scale;

  function draw(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (!born && seen) born = now;
    // The house builds itself from the ground up the first time it is seen.
    const built = reducedMotion ? 3 : born ? (now - born) / BUILD_MS : 0;
    const s = now / 1000;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round"; ctx.lineJoin = "round";

    shape.panes.forEach((p, i) => {
      ctx.globalAlpha = p.alpha * Math.max(0, Math.min(1, built * 1.4 - 0.4)) * (0.86 + 0.14 * Math.sin(s * 0.8 + i));
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      p.pts.forEach(([x, y], k) => (k ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
      ctx.fill();
    });

    ctx.strokeStyle = ink; ctx.fillStyle = ink;
    ctx.globalAlpha = 0.13; ctx.lineWidth = 1;
    ctx.beginPath();
    for (const [p, q] of links) if ((H - (p[1] + q[1]) / 2) / H < built) { ctx.moveTo(X(p[0]), Y(p[1])); ctx.lineTo(X(q[0]), Y(q[1])); }
    ctx.stroke();

    ctx.globalAlpha = 0.9;
    for (const e of edges) {
      const grow = Math.max(0, Math.min(1, (built - e.at) * 4));
      if (!grow) continue;
      ctx.lineWidth = Math.max(0.6, e.weight * scale * 1.3);
      ctx.beginPath();
      ctx.moveTo(X(e.a[0]), Y(e.a[1]));
      ctx.lineTo(X(e.a[0] + (e.b[0] - e.a[0]) * grow), Y(e.a[1] + (e.b[1] - e.a[1]) * grow));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    for (const [x, y] of nodes) if ((H - y) / H < built) { ctx.moveTo(X(x) + 3.2 * scale, Y(y)); ctx.arc(X(x), Y(y), 3.2 * scale, 0, 6.2832); }
    ctx.fill();

    ctx.lineWidth = Math.max(2, 4 * scale);
    if (built > 1) for (const sig of signals) {
      sig.t += dt * sig.v;
      if (sig.t > 1) { sig.t = 0; sig.e = (sig.e + 53) % edges.length; }
      const { a, b } = edges[sig.e];
      const from = Math.max(0, sig.t - 0.45);
      ctx.strokeStyle = sig.colour;
      ctx.beginPath();
      ctx.moveTo(X(a[0] + (b[0] - a[0]) * from), Y(a[1] + (b[1] - a[1]) * from));
      ctx.lineTo(X(a[0] + (b[0] - a[0]) * sig.t), Y(a[1] + (b[1] - a[1]) * sig.t));
      ctx.stroke();
    }

    tiles.forEach((tile, i) => {
      const { x, y, r } = shape.slots[i];
      const pop = Math.max(0, Math.min(1, (built - 0.6 - i * 0.012) * 3));
      if (!pop) return;
      const size = r * 2 * scale * pop * (tile === hover ? 1.3 : 1);
      const bob = reducedMotion ? 0 : Math.sin(s * 1.1 + i * 1.7) * 1.6;
      if (tile.fresh && !reducedMotion) {
        const beat = (s * 0.7 + i * 0.23) % 1;
        ctx.globalAlpha = (1 - beat) * 0.7;
        ctx.strokeStyle = colourOf(tile.project); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(X(x), Y(y) + bob, size / 2 + beat * 16 * scale, 0, 6.2832); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.drawImage(tile.icon, X(x) - size / 2, Y(y) - size / 2 + bob, size, size);
    });

    if (hover) label(hover);
  }

  function label(tile) {
    const { x, y, r } = shape.slots[tiles.indexOf(tile)];
    const title = tile.project.name;
    const note = tile.project.pushedAt ? "Updated " + tile.project.pushedAt : "Open project";
    ctx.font = "700 14px Archivo, sans-serif";
    const width = Math.max(ctx.measureText(title).width, ctx.measureText(note).width) + 24;
    const left = Math.min(Math.max(X(x) - width / 2, 4), w - width - 4);
    const top = Math.max(4, Y(y) - r * scale - 62);
    ctx.fillStyle = "#0f0b26";
    ctx.beginPath(); ctx.roundRect(left, top, width, 46, 10); ctx.fill();
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#ffffff"; ctx.fillText(title, left + 12, top + 19);
    ctx.fillStyle = "#b9b2e8"; ctx.font = "500 12px Archivo, sans-serif"; ctx.fillText(note, left + 12, top + 36);
  }

  function tick(now) { draw(now); frame = requestAnimationFrame(tick); }
  function run() {
    const want = seen && !document.hidden && !reducedMotion;
    if (want && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    else if (!want && frame) { cancelAnimationFrame(frame); frame = 0; }
  }

  function pick(event) {
    const box = canvas.getBoundingClientRect();
    const px = event.clientX - box.left, py = event.clientY - box.top;
    hover = tiles.find((_, i) => {
      const { x, y, r } = shape.slots[i];
      return Math.hypot(px - X(x), py - Y(y)) < r * scale + 4;
    }) || null;
    canvas.style.cursor = hover ? "pointer" : "";
    if (!frame) draw(last);
  }
  canvas.addEventListener("pointermove", pick, { passive: true });
  canvas.addEventListener("pointerleave", () => { hover = null; if (!frame) draw(last); });
  canvas.addEventListener("click", (event) => {
    pick(event);
    if (hover) window.open(hover.project.url, "_blank", "noopener");
  });

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; run(); }).observe(canvas);
  document.addEventListener("visibilitychange", run);

  return {
    /** Newest first. Called again when live data arrives. */
    setProjects(list) {
      hover = null;
      // The five latest pushes pulse, wherever their window is.
      const latest = new Set([...list].filter((p) => p.pushedAt).sort((a, b) => b.pushedAt.localeCompare(a.pushedAt)).slice(0, 5));
      tiles = list.slice(0, shape.slots.length).map((project) => ({ project, fresh: latest.has(project), icon: icon(project) }));
      draw(last);
    },
  };
}
