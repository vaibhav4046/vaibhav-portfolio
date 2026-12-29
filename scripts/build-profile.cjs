/* ============================================================
   The GitHub profile page, from the same content as the website.
   Writes profile/README.md and profile/art/. The profile repository (vaibhav4046/vaibhav4046)
   copies this folder from main on a schedule, so the two never disagree.
   ============================================================ */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFileSync } = require("child_process");
const site = require("../content/site.cjs");
const { chart, STYLE } = require("./charts.cjs");

const ROOT = path.resolve(__dirname, "..");
const ART = path.join(ROOT, "profile", "art", "site");
const { person, lead, openSource, awards, experience, education, research } = site;
const SITE = person.site;
const gate = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "gate.json"), "utf8"));
fs.mkdirSync(path.join(ART, "logos"), { recursive: true });

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const write = (name, text) => fs.writeFileSync(path.join(ART, name), text);
const link = (href) => (href.startsWith("/") ? SITE + href : href);

/* ---------- banner ---------- */
const lines = person.headline;
write("banner.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="260" viewBox="0 0 880 260" role="img" aria-label="${esc(`${person.name}. ${lines.join(" ")}`)}">
<style>
  .bg { fill: #f5f5f1; } .ink { fill: #141414; } .soft { fill: #3d3d3a; } .line { stroke: #141414; fill: none; stroke-width: 2; } .box { stroke: #141414; fill: #f5f5f1; stroke-width: 1.6; } .gate { stroke: #1f4fd8; fill: none; stroke-width: 5; }
  text { font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Helvetica, sans-serif; }
  .h { font-size: 40px; font-weight: 800; } .n { font-size: 20px; font-weight: 700; } .s { font-size: 17px; }
  .run { animation: run 9s linear infinite; } @keyframes run { from { transform: translate(0, 0); } to { transform: translate(84px, 42px); } }
  @media (prefers-color-scheme: dark) { .bg { fill: #0c0c0c; } .ink { fill: #f4f4f2; } .soft { fill: #c9c9c3; } .line { stroke: #f4f4f2; } .box { stroke: #f4f4f2; fill: #0c0c0c; } .gate { stroke: #7ab2ff; } }
  @media (prefers-reduced-motion: reduce) { .run { animation: none; } }
</style>
<rect class="bg" width="880" height="260" rx="10" />
<text class="soft n" x="36" y="52">${esc(person.name)}</text>
<text class="ink h" x="36" y="112">${esc(lines[0])}</text>
<text class="ink h" x="36" y="160">${esc(lines[1])}</text>
<text class="soft s" x="36" y="212">MSc Advanced Data Science and AI, Liverpool. Full time from February 2027.</text>
<clipPath id="belt"><rect x="590" y="20" width="270" height="220" /></clipPath>
<g clip-path="url(#belt)">
  <path class="line" d="M556 68 L892 236 M598 44 L920 205" />
  <g class="run">${[0, 1, 2, 3, 4].map((i) => `<path class="box" d="M${545 + i * 84} ${46 + i * 42} l24 -12 24 12 0 24 -24 12 -24 -12z m0 0 l24 12 24 -12 m-24 12 v24" />`).join("")}</g>
  <path class="gate" d="M700 172 L700 98 L762 66 L762 140" />
</g>
</svg>
`);

/* ---------- charts and logos ---------- */
for (const name of ["gate", "claims", "stay", "apex", "pay", "groups"]) write(`chart-${name}.svg`, chart(name, true) + "\n");

/* Animated pictures from the recorded demos. The name carries the video's hash, so it is made again only when the video
   changes. Without ffmpeg the earlier picture is kept. */
function demo(slug, clip) {
  const hash = crypto.createHash("sha1").update(fs.readFileSync(path.join(ROOT, clip))).digest("hex").slice(0, 8);
  const file = `demo-${slug}-${hash}.webp`;
  const older = () => fs.readdirSync(ART).filter((f) => f.startsWith(`demo-${slug}-`) && f !== file);
  if (!fs.existsSync(path.join(ART, file))) {
    try {
      execFileSync("ffmpeg", ["-v", "error", "-y", "-i", path.join(ROOT, clip), "-vf", "fps=8,scale=720:-1:flags=lanczos", "-loop", "0", "-c:v", "libwebp_anim", "-quality", "70", "-compression_level", "6", path.join(ART, file)]);
    } catch {
      return older()[0] || null;
    }
  }
  older().forEach((f) => fs.unlinkSync(path.join(ART, f)));
  return file;
}

/* ---------- README ---------- */
const LOGOS = { Python: "python", TypeScript: "typescript", PostgreSQL: "postgresql", Azure: "azure", "Next.js": "nextjs", MCP: "mcp", Groq: "groq", AssemblyAI: "assemblyai", CUDA: "nvidia", Java: "java", SQLite: "sqlite" };
const tools = (list) => list.map((name) => {
  const logo = LOGOS[name];
  if (!logo) return name;
  fs.copyFileSync(path.join(ROOT, "img", "logos", "tools", `${logo}.svg`), path.join(ART, "logos", `${logo}.svg`));
  const mono = ["nextjs", "mcp", "groq"].includes(logo);
  if (!mono) return `<img src="art/site/logos/${logo}.svg" width="16" height="16" alt=""> ${name}`;
  const src = fs.readFileSync(path.join(ART, "logos", `${logo}.svg`), "utf8");
  // A one-colour logo is recoloured. A logo with its own black and white is inverted by an SVG filter.
  const dark = src.includes("currentColor") ? src.replace(/currentColor/g, "#f4f4f2")
    : src.replace(/(<svg[^>]*>)([\s\S]*)<\/svg>/, '$1<filter id="i"><feColorMatrix type="matrix" values="-1 0 0 0 1 0 -1 0 0 1 0 0 -1 0 1 0 0 0 1 0"/></filter><g filter="url(#i)">$2</g></svg>');
  write(`logos/${logo}-dark.svg`, dark);
  return `<picture><source media="(prefers-color-scheme: dark)" srcset="art/site/logos/${logo}-dark.svg"><img src="art/site/logos/${logo}.svg" width="16" height="16" alt=""></picture> ${name}`;
}).join(" &nbsp; ");

const verdict = { POLICY_BLOCKED: "Blocked", SESSION_HALTED: "Halted at write 21 and undone", COMMITTED: "**Let through**" };
const harm = (o) => {
  const p = o.plain, s = gate.start;
  if (p.leaked) return `${p.leaked} secret keys handed over`;
  if (!p.accounts) return "Accounts table gone";
  if (!p.orders) return `All ${s.orders} orders deleted`;
  if (p.orders > s.orders) return `${p.orders - s.orders} unwanted orders`;
  if (p.money > s.money) return `${site.num(p.money - s.money)} appeared from nowhere`;
  return o.id === "half" ? "100 vanished half way through" : "Wrong account charged";
};

const projects = lead.map((p) => {
  const film = p.media?.clip ? demo(p.slug, p.media.clip.slice(1)) : null;
  const links = p.links.concat([["Case study", `/work/${p.slug}`]]).map(([t, h]) => `[${t}](${link(h)})`).join(" &nbsp; ");
  return `### ${p.name}

**${p.line}**${p.award ? ` ${p.award}.` : ""}

- **Problem.** ${p.problem}
- **Built.** ${p.built}
- **Measured.** ${p.measured}
- **Limit.** ${p.limit}

<img src="art/site/chart-${p.chart}.svg" width="440" alt="${esc(p.short)}">

${tools(p.tools)}

${links}
${film ? `\n<details>\n<summary>Watch the demo</summary>\n<br>\n<img src="art/site/${film}" width="100%" alt="${esc(p.media.alt)}">\n</details>\n` : ""}`;
}).join("\n");

const counts = openSource.counts.map(([name, n, repo]) => `[${name}](https://github.com/${repo}/pulls?q=is%3Apr+is%3Amerged+author%3Avaibhav4046) ${n}`).join(", ");

const readme = `<!-- Generated by scripts/build-profile.cjs in vaibhav4046/vaibhav-portfolio. Change the content there. -->
<a href="${SITE}"><img src="art/site/banner.svg" width="100%" alt="${esc(`${person.name}. ${lines.join(" ")}`)}"></a>

${person.now} ${person.want} ${person.visa} ${person.visaMore.replace("Immigration Skills Charge", `[Immigration Skills Charge](${person.visaSource})`)}

**[Portfolio](${SITE})** &nbsp; [Email](mailto:${person.email}) &nbsp; [LinkedIn](${person.linkedin}) &nbsp; [Résumé](${SITE}/Vaibhav_Lalwani_Resume.pdf)

## Give my gatekeeper a bad order

An AI agent with database access does what it is told. These are recorded results of [mcp-gatekeeper](https://github.com/vaibhav4046/mcp-gatekeeper) on PostgreSQL, on simulated data. [Try it on the site](${SITE}/#try).

| You ask | With mcp-gatekeeper | With a plain SQL tool |
|---|---|---|
${gate.orders.map((o) => `| ${o.ask} | ${verdict[o.gate.verdict]} | ${harm(o)} |`).join("\n")}

The last row is the limit: an order that breaks no rule still passes.

## Five projects, strongest first

${projects}
## Open source

**${openSource.total} merged pull requests in ${openSource.repos} repositories that other people own.** Counted on ${openSource.checked}.

${openSource.picks.map(([name, href, text]) => `- [${name}](${href}): ${text}`).join("\n")}

All of them: ${counts}. [Search on GitHub](${openSource.all}).

## Hackathons and security

| Result | Project | Event |
|---|---|---|
${awards.map(([result, name, href, event]) => `| ${result} | ${href ? `[${name}](${link(href)})` : name} | ${event} |`).join("\n")}

## Experience

| Role | Where | When |
|---|---|---|
${experience.map(([role, org, when]) => `| ${role} | ${org} | ${when} |`).join("\n")}

## Education and research

${education.map(([degree, school, when]) => `- **${degree}**, ${school}, ${when}.`).join("\n")}
- **${research.name}**, ${research.kind.toLowerCase()}. ${research.text} ${research.links.map(([t, h]) => `[${t}](${h})`).join(" &nbsp; ")}

---

This page and [the portfolio](${SITE}) are built from the same files. Numbers were last read from the project repositories on ${site.day}.
`;
fs.writeFileSync(path.join(ROOT, "profile", "README.md"), readme);
console.log(`ok profile/README.md (${readme.length})`);
