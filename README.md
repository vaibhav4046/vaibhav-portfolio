# Vaibhav Lalwani, portfolio

<p align="center"><a href="https://vaibhavlalwani.vercel.app"><img src="og.png" alt="I build AI agents. Then I try to break them." width="100%" /></a></p>

The source of [vaibhavlalwani.vercel.app](https://vaibhavlalwani.vercel.app) and of
[the GitHub profile](https://github.com/vaibhav4046). Plain HTML, CSS and JavaScript. No framework, no tracker.

## Where things live

| Change this | To change |
|---|---|
| `content/site.cjs` | Headline, five lead projects, experience, awards, skills, contact |
| `content/projects.cjs` | The archive and the case studies |
| `site.css` | Colours, type, spacing (tokens first) |
| `scripts/charts.cjs` | The bar charts |

Then run `npm run generate`. Do not edit `index.html`, `work.html`, `work/` or `profile/` by hand.

## What updates by itself

Every six hours `.github/workflows/refresh.yml`:

1. reads each project's own result files and counts merged pull requests (`scripts/refresh.mjs`, `data/facts.json`);
2. records the order console again when mcp-gatekeeper changes (`scripts/record-gate.py`, `data/gate.json`);
3. rebuilds the pages, charts and profile, runs the checks and commits. Vercel publishes `main`.

The profile repository copies `profile/` from `main` on its own schedule. Text, demo videos and screenshots do not
rewrite themselves: a person changes those in a pull request.

## Run and check

```bash
npm run generate
npm test
python3 scripts/test-portfolio-refresh.py
python3 -m http.server 4173
```

`vendor/gate-figure.js` is one figure from [Hairline](https://github.com/lucasmarkes/hairline) (MIT). Tool logo sources
are in `img/logos/tools/NOTICE.txt`.
