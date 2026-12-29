/* Read the latest numbers from the project repositories into data/facts.json. No number on the site is typed by hand
   twice: this file reads each project's own result files, checks that the sentences on the site are still true, and
   keeps the old values of a project when they are not (the run then ends with an error, so GitHub sends an email).

   Run: node scripts/refresh.mjs   (needs git and network; GITHUB_TOKEN raises the search limit) */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const FILE = path.join(ROOT, "data", "facts.json");
const OWNER = "vaibhav4046";
const old = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {};
const next = structuredClone(old);
next.sha ??= {};
const problems = [];

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28 });
const work = mkdtempSync(path.join(tmpdir(), "facts-"));

/** A light clone: history of one commit, file contents fetched only when read. */
function repo(name) {
  const dir = path.join(work, name);
  git("clone", "-q", "--depth", "1", "--filter=blob:none", "--no-checkout", `https://github.com/${OWNER}/${name}`, dir);
  return {
    sha: git("-C", dir, "rev-parse", "--short=10", "HEAD").trim(),
    text: (file) => git("-C", dir, "show", `HEAD:${file}`),
    json: (file) => JSON.parse(git("-C", dir, "show", `HEAD:${file}`)),
  };
}
function must(ok, what) { if (!ok) throw new Error(what); }
function find(text, pattern, what) {
  const m = text.match(pattern);
  must(m, `cannot find ${what}`);
  return m.slice(1).map((n) => Number(n.replace(/,/g, "")));
}

const READERS = {
  gate: ["mcp-gatekeeper", (r) => {
    const { total, categories } = r.json("benchmarks/results.json").summary;
    must(total.corrupted_protected === 0, "the gatekeeper no longer stops every case");
    must(total.corrupted_unprotected > 0, "the plain tool has no damage");
    return { cases: total.n, plain: total.corrupted_unprotected, gated: total.corrupted_protected,
      groups: Object.values(categories).map((c) => [c.label, c.n, c.corrupted_unprotected]) };
  }],
  claims: ["claimscope", (r) => {
    const m = r.json("web/data/metrics_model.json");
    const score = (name) => m.models.find((x) => x.name === name)?.prAuc;
    const { min, max, seeds } = r.json("pipeline/eval/pytorch_comparison.json").seedSpread;
    const model = score("lightgbm") ?? score("supervised") ?? Math.max(...m.models.map((x) => x.prAuc));
    must(score("rules") < min && max < model, "the order of the models changed");
    return { claims: m.dataset.claims, rules: score("rules"), torchMin: min, torchMax: max, seeds: seeds.length, model };
  }],
  stay: ["stay", (r) => {
    const [n, , rules, , app, , , alarms] = find(r.text("README.md"),
      /\| \*\*Fifth, sealed \((\d+) \+ (\d+)\)\*\* \| \*\*(\d+)\*\* \| \*\*(\d+)\*\* \| \*\*(\d+)\*\* \| (\d+), (\d+), \*\*(\d+)\*\*/, "the sealed safety table");
    const [tests] = find(r.text("PROOF.md"), /Tests\s+(\d+) passed/, "the unit test count");
    must(app < rules, "the app no longer beats the word rules");
    return { of: n, rules, app, alarms, tests };
  }],
  apex: ["mipmoe", (r) => {
    const t = r.text("README.md");
    const [after, before] = find(t, /Reading a prompt[^|]*\| (\d+) tok\/s with[^;]*; (\d+) tok\/s with the old/, "the prompt speed");
    const [write] = find(t, /New text, warm laptop[^|]*\| (\d+) tok\/s/, "the writing speed");
    const [solved, hard] = find(t, /LiveCodeBench, hard[^|]*\| \d+% \((\d+) of (\d+)\)/, "the hard problems");
    must(after > before, "prompt reading is not faster");
    return { before, after, write, solved, hard };
  }],
  pay: ["reqkeeper", (r) => {
    const d = r.json("docs/evidence/agent-eval.json");
    const dup = (rows, arm) => rows.filter((x) => (x.arm === "baseline") === (arm === "plain")).reduce((s, x) => s + x.outcome.duplicates, 0);
    const models = Object.entries(d.models).map(([id, m]) => ({ name: id.split("/").pop(), plain: dup(m.results, "plain"), guarded: dup(m.results, "guarded") }));
    must(models.length >= 2 && models.every((m) => m.plain > 0 && m.guarded === 0), "a model made a duplicate payment through ReqKeeper");
    return { tasks: d.cases.length, models };
  }],
};

for (const [key, [name, read]] of Object.entries(READERS)) {
  try {
    const r = repo(name);
    next[key] = read(r);
    next.sha[name] = r.sha;
  } catch (error) {
    problems.push(`${name}: ${String(error.message).split("\n")[0]}`);
  }
}

try {
  const q = `author:${OWNER} is:pr is:merged -user:${OWNER}`;
  const headers = { "User-Agent": "portfolio-refresh", ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }) };
  const items = [];
  for (let page = 1; ; page++) {
    const url = `https://api.github.com/search/issues?per_page=100&page=${page}&q=${encodeURIComponent(q)}`;
    let res = await fetch(url, { headers });
    if (res.status === 401) res = await fetch(url, { headers: { "User-Agent": headers["User-Agent"] } });
    must(res.ok, `GitHub search answered ${res.status}`);
    const body = await res.json();
    must(!body.incomplete_results, "GitHub search was incomplete");
    items.push(...body.items);
    if (items.length >= body.total_count || !body.items.length) break;
  }
  const repos = {};
  for (const i of items) { const r = i.repository_url.split("/repos/")[1]; repos[r] = (repos[r] || 0) + 1; }
  must(items.length >= (old.prs?.total ?? 1) * 0.9, "the pull request count dropped by more than 10%");
  next.prs = { total: items.length, repos: Object.fromEntries(Object.entries(repos).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) };
} catch (error) {
  problems.push(`pull requests: ${error.message}`);
}

// The date moves when a fact moves, or once a week, so a quiet day makes no commit.
const today = new Date().toISOString().slice(0, 10);
const same = (a, b) => JSON.stringify({ ...a, checked: 0 }) === JSON.stringify({ ...b, checked: 0 });
if (!same(old, next) || !old.checked || Date.parse(today) - Date.parse(old.checked) >= 7 * 864e5) next.checked = today;
writeFileSync(FILE, JSON.stringify(next, null, 1) + "\n");

console.log(same(old, next) ? "facts: no change" : "facts: updated");
for (const p of problems) console.log(`::error::${p}`);
process.exit(problems.length ? 3 : 0);
