/* The hero globe: the featured projects as nodes on a turning sphere. 2D canvas, no library.
   The nodes are real links in the page; this module only moves them, so they work by keyboard
   and stay readable if it never runs. */
export function mountGlobe(stage, { reducedMotion = false } = {}) {
  const canvas = stage.querySelector("canvas");
  const ctx = canvas && canvas.getContext("2d");
  if (!ctx) return;
  const rad = Math.PI / 180;
  const point = (lat, lon) => [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
  const nodes = [...stage.querySelectorAll("a[data-lat]")].map((link) => ({
    link, item: link.parentElement, lon: link.dataset.lon * rad, v: point(link.dataset.lat * rad, link.dataset.lon * rad),
  }));

  // Fibonacci lattice for the surface dots; meridians and parallels for the frame.
  const dots = Array.from({ length: 380 }, (_, i) => point(Math.asin(1 - (2 * (i + 0.5)) / 380), i * 2.39996323));
  const line = (make) => Array.from({ length: 49 }, (_, i) => make(i / 48));
  const rings = [
    ...[0, 30, 60, 90, 120, 150].map((lon) => line((t) => point(Math.asin(Math.sin(t * 2 * Math.PI)), lon * rad + (Math.cos(t * 2 * Math.PI) < 0 ? Math.PI : 0)))),
    ...[-45, 0, 45].map((lat) => line((t) => point(lat * rad, t * 2 * Math.PI))),
  ];
  // Great-circle arcs that join each node to the next two.
  const arcs = nodes.flatMap((a, i) => [1, 2].map((step) => {
    const b = nodes[(i + step) % nodes.length];
    const angle = Math.acos(Math.max(-1, Math.min(1, a.v[0] * b.v[0] + a.v[1] * b.v[1] + a.v[2] * b.v[2])));
    return line((t) => {
      const p = Math.sin((1 - t) * angle) / Math.sin(angle), q = Math.sin(t * angle) / Math.sin(angle), lift = 1 + 0.12 * Math.sin(Math.PI * t);
      return [0, 1, 2].map((k) => (a.v[k] * p + b.v[k] * q) * lift);
    });
  }));

  let size = 0, ink = "#fff", accent = "#7ab2ff";
  let yaw = 0.3, pitch = 0.32, goal = null, hold = false, visible = true, frame = 0, last = 0, drag = null;

  // Rotate about the vertical axis, then tilt toward the viewer.
  const project = ([x, y, z]) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), x1 = x * cy + z * sy, z1 = z * cy - x * sy;
    const cp = Math.cos(pitch), sp = Math.sin(pitch), y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    const r = size * 0.38;
    return [size / 2 + x1 * r, size / 2 - y2 * r, z2];
  };
  const stroke = (path, colour, front, back, width) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    for (const near of [false, true]) {
      ctx.globalAlpha = near ? front : back;
      ctx.beginPath();
      let pen = false;
      for (const v of path) {
        const [x, y, z] = project(v);
        if ((z >= 0) !== near) { pen = false; continue; }
        if (pen) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        pen = true;
      }
      ctx.stroke();
    }
  };
  function draw() {
    ctx.clearRect(0, 0, size, size);
    for (const ring of rings) stroke(ring, ink, 0.22, 0.07, 1);
    for (const arc of arcs) stroke(arc, accent, 0.75, 0.16, 1.4);
    ctx.fillStyle = ink;
    for (const v of dots) {
      const [x, y, z] = project(v);
      ctx.globalAlpha = z >= 0 ? 0.25 + 0.6 * z : 0.1;
      ctx.fillRect(x - 1, y - 1, 2, 2);
    }
    for (const node of nodes) {
      const [x, y, z] = project(node.v);
      ctx.globalAlpha = z >= 0 ? 1 : 0.35;
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(x, y, 5 + 3 * Math.max(z, 0), 0, 2 * Math.PI); ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = ink;
      ctx.beginPath(); ctx.arc(x, y, 9 + 4 * Math.max(z, 0), 0, 2 * Math.PI); ctx.stroke();
      // Keep the label inside the stage.
      const half = node.link.offsetWidth / 2;
      node.item.style.transform = `translate(${Math.min(size - half, Math.max(half, x)) - half}px, ${y + 14}px)`;
      node.item.style.zIndex = String(Math.round((z + 1) * 50));
      node.link.classList.toggle("is-back", z < 0);
    }
    ctx.globalAlpha = 1;
  }

  const moving = () => visible && !document.hidden && (goal !== null || (!reducedMotion && !hold && !drag));
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (goal !== null) {
      const gap = Math.atan2(Math.sin(goal - yaw), Math.cos(goal - yaw));
      yaw += reducedMotion ? gap : gap * Math.min(1, dt * 6);
      if (reducedMotion || Math.abs(gap) < 0.01) goal = null;
    } else if (!reducedMotion && !hold && !drag) yaw += dt * 0.16;
    draw();
    frame = moving() ? requestAnimationFrame(tick) : 0;
  }
  const run = () => { if (!frame && moving()) { last = performance.now(); frame = requestAnimationFrame(tick); } };

  function resize() {
    size = stage.clientWidth;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const style = getComputedStyle(stage);
    ink = style.color;
    accent = style.getPropertyValue("--globe-accent").trim() || accent;
    draw();
    run();
  }

  // Focus turns the globe to the node; arrow keys turn it by hand.
  for (const node of nodes) node.link.addEventListener("focus", () => { goal = -node.lon; run(); });
  stage.addEventListener("keydown", (event) => {
    const turn = { ArrowLeft: -0.3, ArrowRight: 0.3 }[event.key];
    if (!turn) return;
    event.preventDefault();
    goal = (goal ?? yaw) + turn;
    run();
  });
  const rest = (on) => { hold = on; run(); };
  stage.addEventListener("pointerenter", () => rest(true));
  stage.addEventListener("pointerleave", () => rest(false));
  stage.addEventListener("focusin", () => rest(true));
  stage.addEventListener("focusout", () => rest(false));
  stage.addEventListener("pointerdown", (event) => {
    if (event.target.closest("a")) return;
    drag = [event.clientX, event.clientY];
    goal = null;
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", (event) => {
    if (!drag) return;
    yaw += (event.clientX - drag[0]) * 0.008;
    pitch = Math.max(-0.7, Math.min(0.9, pitch + (event.clientY - drag[1]) * 0.005));
    drag = [event.clientX, event.clientY];
    draw();
  });
  for (const end of ["pointerup", "pointercancel"]) stage.addEventListener(end, () => { drag = null; if (end === "pointercancel") hold = false; run(); });

  stage.classList.add("is-live");
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); }).observe(stage);
  document.addEventListener("visibilitychange", run);
  window.addEventListener("modechange", resize);
  resize();
}
