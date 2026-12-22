// Live GitHub data for the page. The browser may only call this origin (CSP),
// and the CDN cache keeps GitHub's rate limit safe. GITHUB_TOKEN is optional.
// The listing rules (hidden repositories, topic "portfolio-hide") are the same
// as for the static fallback that scripts/sync-github.mjs writes.
import { shapeRepos } from "../scripts/sync-github.mjs";

const USER = "vaibhav4046";
const token = process.env.GITHUB_TOKEN || "";

async function get(url, accept) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "portfolio-live",
      Accept: accept,
      ...(token && url.startsWith("https://api.github.com/") ? { Authorization: `Bearer ${token}` } : {}),
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`${url} returned ${res.status}`);
  return res;
}

async function repositories() {
  const all = [];
  for (let page = 1; page <= 4; page++) {
    const batch = await (await get(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed&page=${page}`, "application/vnd.github+json")).json();
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

export function parseCalendar(html) {
  const counts = new Map();
  for (const [, id, text] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    counts.set(id, Number((text.match(/^([\d,]+) contribution/) || [])[1]?.replace(/,/g, "") || 0));
  }
  const days = [];
  for (const [cell] of html.matchAll(/<td[^>]*\bdata-date="[^>]*>/g)) {
    const attr = (name) => (cell.match(new RegExp(`\\b${name}="([^"]*)"`)) || [])[1];
    days.push({ date: attr("data-date"), level: Number(attr("data-level") || 0), count: counts.get(attr("id")) || 0 });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  return days.length ? { total: days.reduce((sum, d) => sum + d.count, 0), days } : null;
}

export default async function handler(req, res) {
  const send = (status, cache, body) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", cache);
    res.end(JSON.stringify(body));
  };
  if (req.method !== "GET") return send(405, "no-store", { error: "GET only" });

  const [repos, calendar] = await Promise.allSettled([
    repositories(),
    get(`https://github.com/users/${USER}/contributions`, "text/html").then((r) => r.text()).then(parseCalendar),
  ]);
  // On failure the page keeps the figures it was built with.
  if (repos.status === "rejected") return send(502, "no-store", { error: "GitHub did not answer" });

  send(200, "public, s-maxage=180, stale-while-revalidate=3600", {
    fetchedAt: new Date().toISOString(),
    publicRepos: repos.value.filter((r) => !r.fork && !r.private).length,
    repos: shapeRepos(repos.value).sort((a, b) => b.pushedAt.localeCompare(a.pushedAt)),
    calendar: calendar.status === "fulfilled" ? calendar.value : null,
  });
}
