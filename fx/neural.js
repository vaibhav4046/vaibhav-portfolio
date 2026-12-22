/* The quiet neural network behind every page. 2D canvas, no library.
   It draws only while it is on screen. */
const SPARKS = ["#2463eb", "#f59e0b", "#e11d74", "#0d9488"];

export function mountNet(canvas, { reducedMotion = false, density = 1 } = {}) {
  const ctx = canvas.getContext("2d");
  const rand = (a, b) => a + Math.random() * (b - a);
  let w = 0, h = 0, ink = "#0b0b0b", nodes = [], edges = [], signals = [];
  let frame = 0, last = 0, seen = false;

  function build() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = box.width; h = box.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ink = getComputedStyle(canvas).color || ink;
    const count = Math.min(110, Math.round((w * h) / 9000 * density));
    const cols = Math.max(1, Math.round(Math.sqrt(count * w / h)));
    const rows = Math.max(1, Math.ceil(count / cols));
    nodes = Array.from({ length: count }, (_, i) => {
      const x = ((i % cols) + rand(0.2, 0.8)) * (w / cols);
      const y = (Math.floor(i / cols) + rand(0.2, 0.8)) * (h / rows);
      return { x, y, hx: x, hy: y, phase: rand(0, 6.28), r: rand(1.2, 3.4) };
    });
    const link = Math.sqrt((w * h) / Math.max(1, count)) * 1.55;
    edges = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (Math.hypot(nodes[i].hx - nodes[j].hx, nodes[i].hy - nodes[j].hy) < link) edges.push([nodes[i], nodes[j]]);
      }
    }
    signals = edges.length
      ? Array.from({ length: Math.ceil(edges.length * 0.08) }, () => ({ e: Math.floor(rand(0, edges.length)), t: Math.random(), v: rand(0.35, 0.9) }))
      : [];
    draw(last);
  }

  function draw(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    const s = now / 1000;
    ctx.clearRect(0, 0, w, h);
    for (const n of nodes) {
      n.x = n.hx + Math.sin(s * 0.45 + n.phase) * 7;
      n.y = n.hy + Math.cos(s * 0.38 + n.phase * 1.7) * 7;
    }
    ctx.strokeStyle = ink; ctx.lineCap = "round";
    ctx.globalAlpha = 0.2; ctx.lineWidth = 1;
    ctx.beginPath();
    for (const [a, b] of edges) { ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }
    ctx.stroke();

    ctx.globalAlpha = 0.95; ctx.lineWidth = 2.6;
    signals.forEach((sig, i) => {
      sig.t += dt * sig.v;
      if (sig.t > 1) { sig.t = 0; sig.e = Math.floor(rand(0, edges.length)); }
      const [a, b] = edges[sig.e];
      const from = Math.max(0, sig.t - 0.16);
      ctx.strokeStyle = SPARKS[i % SPARKS.length];
      ctx.beginPath();
      ctx.moveTo(a.x + (b.x - a.x) * from, a.y + (b.y - a.y) * from);
      ctx.lineTo(a.x + (b.x - a.x) * sig.t, a.y + (b.y - a.y) * sig.t);
      ctx.stroke();
    });

    ctx.globalAlpha = 1;
    nodes.forEach((n, i) => {
      ctx.fillStyle = i % 3 ? ink : SPARKS[(i / 3) % SPARKS.length];
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 6.2832); ctx.fill();
    });
  }

  function tick(now) { draw(now); frame = requestAnimationFrame(tick); }
  function run() {
    const want = seen && !document.hidden && !reducedMotion;
    if (want && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    else if (!want && frame) { cancelAnimationFrame(frame); frame = 0; }
  }

  new ResizeObserver(build).observe(canvas);
  window.addEventListener("modechange", build);
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; run(); }).observe(canvas);
  document.addEventListener("visibilitychange", run);
}
