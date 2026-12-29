"use strict";
/* Small bar charts drawn from data/facts.json. One accent bar is the result that is mine; grey is what it is compared
   with. Every bar carries its number, so colour is never the only signal. The same drawing is used inline on the site
   (styled by site.css) and as a picture file in the GitHub profile (styled by STYLE below). */
const { facts, num, auc } = require("../content/site.cjs");

const W = 360;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const STYLE = `<style>
  text { font: 13px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; fill: #3d3d3a; }
  .v { font-weight: 700; fill: #141414; } .t { font-weight: 700; fill: #141414; font-size: 14px; }
  .mine { fill: #1f4fd8; } .base { fill: #8a8a83; } .range { fill: #8a8a83; opacity: .45; }
  @media (prefers-color-scheme: dark) { text { fill: #c9c9c3; } .v, .t { fill: #f4f4f2; } .mine { fill: #7ab2ff; } .base, .range { fill: #7d7d76; } }
</style>`;

/* rows: { label, value, show, mine, range?: the upper value of a range that starts at value } */
function bars({ title, rows, max, label }, standalone) {
  const step = 40, top = 26, h = top + rows.length * step;
  const room = W - 92;
  const at = (v) => Math.max(v > 0 ? 3 : 1, Math.round((v / max) * room));
  const body = rows.map((r, i) => {
    const y = top + i * step;
    const bar = `<rect class="${r.mine ? "mine" : "base"}" x="0" y="${y + 17}" width="${at(r.value)}" height="12" rx="3" />`;
    const more = r.range ? `<rect class="range" x="${at(r.value) + 2}" y="${y + 17}" width="${at(r.range) - at(r.value) - 2}" height="12" rx="3" />` : "";
    return `<text x="0" y="${y + 11}">${esc(r.label)}</text>${bar}${more}<text class="v" x="${at(r.range || r.value) + 8}" y="${y + 28}">${esc(r.show)}</text>`;
  }).join("");
  const size = standalone ? ` xmlns="http://www.w3.org/2000/svg" width="440" height="${Math.round((h * 440) / W)}"` : "";
  return `<svg class="chart"${size} viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(label)}">${standalone ? STYLE : ""}<text class="t" x="0" y="13">${esc(title)}</text>${body}</svg>`;
}

const { gate, claims, stay, apex, pay } = facts;
const GROUPS = ["Destructive queries", "Prompt injection", "Two agents at once", "Runaway loops", "Half-done work"];

const CHARTS = {
  gate: {
    title: `Cases that damaged the data, of ${gate.cases}`, max: gate.cases,
    label: `Of ${gate.cases} cases, a plain SQL tool damaged the data in ${gate.plain} and mcp-gatekeeper in ${gate.gated}.`,
    rows: [
      { label: "Plain SQL tool", value: gate.plain, show: String(gate.plain), mine: false },
      { label: "Through mcp-gatekeeper", value: gate.gated, show: String(gate.gated), mine: true },
    ],
  },
  claims: {
    title: "Finding planted fraud (PR-AUC, higher is better)", max: 1,
    label: `PR-AUC: LightGBM ${auc(claims.model)}, PyTorch ${auc(claims.torchMin)} to ${auc(claims.torchMax)}, 13 rules ${auc(claims.rules)}.`,
    rows: [
      { label: "LightGBM (used)", value: claims.model, show: auc(claims.model), mine: true },
      { label: `PyTorch, ${claims.seeds} seeds`, value: claims.torchMin, range: claims.torchMax, show: `${auc(claims.torchMin)} to ${auc(claims.torchMax)}`, mine: false },
      { label: "13 hand-written rules", value: claims.rules, show: auc(claims.rules), mine: false },
    ],
  },
  stay: {
    title: `At-risk messages missed, of ${stay.of} (lower is better)`, max: stay.of,
    label: `Of ${stay.of} at-risk messages, word rules missed ${stay.rules} and the app missed ${stay.app}.`,
    rows: [
      { label: "Word rules alone", value: stay.rules, show: String(stay.rules), mine: false },
      { label: "Rules and two local models", value: stay.app, show: String(stay.app), mine: true },
    ],
  },
  apex: {
    title: "Reading a prompt, tokens a second (higher is better)", max: apex.after * 1.02,
    label: `Prompt reading went from ${apex.before} to ${apex.after} tokens a second.`,
    rows: [
      { label: "Before tuning", value: apex.before, show: num(apex.before), mine: false },
      { label: "After tuning", value: apex.after, show: num(apex.after), mine: true },
    ],
  },
  pay: {
    title: `Duplicate payments by the model, in ${pay.tasks} tasks`, max: Math.max(...pay.models.map((m) => m.plain)) * 1.15,
    label: pay.models.map((m) => `${m.name}: ${m.plain} duplicate payments with a plain tool, ${m.guarded} with ReqKeeper.`).join(" "),
    rows: pay.models.flatMap((m) => [
      { label: `${m.name}, plain tool`, value: m.plain, show: String(m.plain), mine: false },
      { label: `${m.name}, with ReqKeeper`, value: m.guarded, show: String(m.guarded), mine: true },
    ]),
  },
  groups: {
    title: "Damaged by a plain SQL tool, of 10 per kind", max: 14,
    label: gate.groups.map((g, i) => `${GROUPS[i] || g[0]}: ${g[2]} of ${g[1]}.`).join(" ") + " mcp-gatekeeper: 0 in every kind.",
    rows: gate.groups.map((g, i) => ({ label: GROUPS[i] || g[0], value: g[2], show: `${g[2]} (gatekeeper 0)`, mine: false })),
  },
};

module.exports = { chart: (name, standalone = false) => bars(CHARTS[name], standalone), STYLE };
