// The gothic house as data, on a 1000 x 720 grid: outlines, stained-glass panes
// and the places where project icons sit. Pure, so the site canvas and the
// GitHub profile SVG draw the same building.
export const W = 1000;
export const H = 720;
export const GLASS = ["#2463eb", "#7c3aed", "#e11d74", "#f59e0b", "#0d9488", "#ef4444", "#22c55e", "#0ea5e9"];
const BASE = 690;

const quad = (a, c, b, steps) => Array.from({ length: steps + 1 }, (_, i) => {
  const t = i / steps, u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
});
const line = (a, b, steps) => Array.from({ length: steps + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * (i / steps), a[1] + (b[1] - a[1]) * (i / steps)]);

/** A pointed arch from the ground up the left jamb, over the apex and down again. */
function arch(x0, x1, spring, apex) {
  const cx = (x0 + x1) / 2, cy = apex + (spring - apex) * 0.3;
  const side = Math.max(2, Math.round((BASE - spring) / 70));
  return [
    ...line([x0, BASE], [x0, spring], side),
    ...quad([x0, spring], [x0, cy], [cx, apex], 6).slice(1),
    ...quad([cx, apex], [x1, cy], [x1, spring], 6).slice(1),
    ...line([x1, spring], [x1, BASE], side).slice(1),
  ];
}

const circle = (cx, cy, r, steps) => Array.from({ length: steps + 1 }, (_, i) => {
  const a = (i / steps) * Math.PI * 2 - Math.PI / 2;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});

export function houseShape() {
  const strokes = [], panes = [], slots = [];
  const add = (pts, weight = 1) => strokes.push({ pts, weight });
  const pane = (pts, i, alpha = 0.3) => panes.push({ pts, colour: GLASS[i % GLASS.length], alpha });

  // Ground.
  add(line([0, BASE], [W, BASE], 20), 2);

  // Great arch, its inner order and the two lancets.
  add(arch(318, 682, 360, 30), 3);
  add(arch(334, 666, 366, 52), 1.5);
  pane(arch(334, 666, 366, 52), 0, 0.16);
  [[340, 494, 1], [506, 660, 2]].forEach(([x0, x1, c]) => {
    add(arch(x0, x1, 390, 300), 1.6);
    pane(arch(x0, x1, 390, 300), c, 0.26);
    add(line([(x0 + x1) / 2, 372], [(x0 + x1) / 2, BASE], 5), 0.8);
    [455, 525, 595].forEach((y) => add(line([x0, y], [x1, y], 3), 0.6));
  });

  // Rose window: two rings and eight coloured petals.
  const [rx, ry] = [500, 205];
  add(circle(rx, ry, 88, 24), 2.4);
  add(circle(rx, ry, 42, 12), 1.2);
  const rim = circle(rx, ry, 88, 24), hub = circle(rx, ry, 42, 24);
  for (let k = 0; k < 8; k++) {
    pane([...rim.slice(k * 3, k * 3 + 4), ...hub.slice(k * 3, k * 3 + 4).reverse()], k + 3, 0.5);
    add(line(hub[k * 3], rim[k * 3], 2), 0.8);
  }

  // Side and outer arches.
  [[168, 302, 405, 250, 4], [698, 832, 405, 250, 5]].forEach(([x0, x1, s, a, c]) => {
    add(arch(x0, x1, s, a), 2);
    pane(arch(x0, x1, s, a), c);
    add(line([(x0 + x1) / 2, a], [(x0 + x1) / 2, BASE], 6), 0.7);
  });
  [[40, 138, 495, 405, 6], [862, 960, 495, 405, 7]].forEach(([x0, x1, s, a, c]) => {
    add(arch(x0, x1, s, a), 1.6);
    pane(arch(x0, x1, s, a), c);
  });

  // Spires.
  const spires = [[20, 300], [153, 215], [310, 105], [690, 105], [847, 215], [980, 300]];
  spires.forEach(([x, top]) => {
    add(line([x - 7, BASE], [x - 7, top + 34], 6), 2.2);
    add(line([x + 7, BASE], [x + 7, top + 34], 6), 2.2);
    add([[x - 7, top + 34], [x, top], [x + 7, top + 34]], 2.2);
  });

  // Icon places, most prominent first.
  const slot = (x, y, r) => slots.push({ x, y, r });
  slot(rx, ry, 33);
  [[378, 455], [456, 455], [544, 455], [622, 455], [378, 525], [456, 525], [544, 525], [622, 525],
   [378, 595], [456, 595], [544, 595], [622, 595], [417, 660], [583, 660]].forEach(([x, y]) => slot(x, y, 27));
  for (let k = 0; k < 8; k++) {
    const a = ((k + 0.5) / 8) * Math.PI * 2 - Math.PI / 2;
    slot(rx + 65 * Math.cos(a), ry + 65 * Math.sin(a), 18);
  }
  [202, 268, 732, 798].forEach((x) => [455, 535, 615].forEach((y) => slot(x, y, 24)));
  [89, 911].forEach((x) => [520, 590, 655].forEach((y) => slot(x, y, 22)));
  spires.forEach(([x, top]) => slot(x, top - 6, 17));

  return { strokes, panes, slots };
}
