"""Proof-first rules for the site. Run: uv run scripts/test-portfolio-refresh.py"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES = [ROOT / "index.html", ROOT / "work.html", *sorted((ROOT / "work").glob("*.html")), ROOT / "data" / "projects.json", ROOT / "scripts" / "build_resume.py"]
# Private repositories, links that serve another application, and claims that were withdrawn.
FORBIDDEN = [
    r"github\.com/vaibhav4046/(cherry|scholar\.ai|plainpost|firebreak|veritas|releaserail|scoping_review|atkin)",
    r"hydrasentry\.vercel\.app", r"frontend-nu-ochre", r"recall at \d", r"citation precision",
    r"vibe code", r"graduate visa", r"at most once|payment per debt|paid once|0 duplicates|double.?spend", r"/api/github", r"public repositories</span>",
]
FEATURED = ["Apex", "ClaimScope", "ReqKeeper", "Polira", "Stay"]

errors = []
for page in PAGES:
    text = page.read_text(encoding="utf-8")
    errors += [f"{page.name}: matches {rule}" for rule in FORBIDDEN if re.search(rule, text, re.I)]

index = (ROOT / "index.html").read_text(encoding="utf-8")
work = index[index.index('id="work"'):index.index('id="open-source"')]
names = re.findall(r'<h3><img class="proj-logo"[^>]*/>([^<]+)</h3>', work)
if names != FEATURED:
    errors.append(f"index.html: featured order is {names}")
for label in ("Problem.", "Built.", "Measured.", "Limit."):
    if work.count(f"<b>{label}</b>") != len(FEATURED):
        errors.append(f"index.html: each featured project needs '{label}'")
if "48 merged pull requests in 13 repositories" not in index:
    errors.append("index.html: open source count missing")

if errors:
    raise SystemExit("portfolio checks: FAIL\n" + "\n".join(f"- {e}" for e in errors))
print(f"portfolio checks: PASS ({len(PAGES)} files)")
