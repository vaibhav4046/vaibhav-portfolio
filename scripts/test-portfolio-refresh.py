"""Proof-first rules for the site. Run: uv run scripts/test-portfolio-refresh.py"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES = [ROOT / "index.html", ROOT / "work.html", *sorted((ROOT / "work").glob("*.html")), ROOT / "scripts" / "build_resume.py"]
# Private repositories, links that serve another application, and claims that were withdrawn.
FORBIDDEN = [
    r"github\.com/vaibhav4046/(cherry|scholar\.ai|plainpost|firebreak|veritas|releaserail|scoping_review|atkin)",
    r"hydrasentry\.vercel\.app", r"frontend-nu-ochre", r"recall at \d", r"citation precision",
    r"vibe code", r"graduate visa", r"at most once|payment per debt|paid once|0 duplicates|double.?spend", r"/api/github", r"public repositories</span>",
    # withdrawn after the fact check of 26 December 2026
    r"805 tests|97 tests", r"8 to 9 of 10", r"WebMCP|QLoRA|semantic caching|text-to-SQL", r"Chris Hines|senior engineers", r"100% client.side",
    r"server never sees", r"\"worksFor\"", r"reqkeeper\.(mp4|webp)|recallos\.(mp4|webp)|recallops-cortex\.(mp4|webp)|cogniloop\.(mp4|webp)", r"6 reproducible defects",
]
# Withdrawn or removed on 28 December 2026. Web pages only: the resume source has its own owner.
SITE_ONLY = [
    r"5 hackathon wins|48 merged pull requests|thousands of users|1,774",
    r"continuity-six\.vercel\.app|qyntra-app\.vercel\.app",
    r"QueueProof[^.<]{0,60}Winner|Winner[^.<]{0,20}QueueProof",
    r"0\.709|0\.861",  # ClaimScope figures replaced by its pull request 4
]
FEATURED = ["mcp-gatekeeper", "ClaimScope", "Stay", "Apex", "ReqKeeper"]

errors = []
for page in PAGES:
    text = page.read_text(encoding="utf-8")
    rules = FORBIDDEN + (SITE_ONLY if page.suffix == ".html" else [])
    errors += [f"{page.name}: matches {rule}" for rule in rules if re.search(rule, text, re.I)]

index = (ROOT / "index.html").read_text(encoding="utf-8")
work = index[index.index('id="work"'):index.index('id="open-source"')]
names = re.findall(r'<h3><img class="proj-logo"[^>]*/>([^<]+)</h3>', work)
if names != FEATURED:
    errors.append(f"index.html: featured order is {names}")
for label in ("Problem.", "Built.", "Measured.", "Limit."):
    if work.count(f"<b>{label}</b>") != len(FEATURED):
        errors.append(f"index.html: each featured project needs '{label}'")
if "50 merged pull requests in 13 repositories" not in index:
    errors.append("index.html: open source count missing")

# Every project's gradient stops must stay readable on the darkest light surface and the lightest dark one.
def _lum(h):
    f = lambda v: v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = (f(int(h[i : i + 2], 16) / 255) for i in (1, 3, 5))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


css = (ROOT / "ink.css").read_text(encoding="utf-8")
stops = re.findall(r'^(:root\[data-mode="dark"\] )?\[data-project="([^"]+)"\] \{ --g1: (#[0-9a-f]{6}); --g2: (#[0-9a-f]{6}); \}', css, re.M)
if not stops:
    errors.append("ink.css: no project colours found")
for dark, name, *pair in stops:
    ground = _lum("#1d1d1d" if dark else "#e2e2dd")
    for stop in pair:
        hi, lo = max(_lum(stop), ground), min(_lum(stop), ground)
        if (hi + 0.05) / (lo + 0.05) < 4.5:
            errors.append(f"ink.css: {name} {'dark' if dark else 'light'} stop {stop} is below 4.5:1")

if errors:
    raise SystemExit("portfolio checks: FAIL\n" + "\n".join(f"- {e}" for e in errors))
print(f"portfolio checks: PASS ({len(PAGES)} files)")
