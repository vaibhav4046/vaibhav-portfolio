# Vaibhav Lalwani — Applied AI Engineer (Python, LLM systems)

<p align="center">
  <a href="https://vaibhavlalwani.vercel.app">
    <img src="og.png" alt="Vaibhav Lalwani: I build LLM agents and retrieval systems, and I measure them" width="100%" />
  </a>
</p>

<p align="center">
  <a href="https://vaibhavlalwani.vercel.app"><strong>Live portfolio</strong></a>
  · <a href="https://vaibhavlalwani.vercel.app/work">Work archive</a>
  · <a href="https://www.linkedin.com/in/vaibhav-lalwani">LinkedIn</a>
  · <a href="https://github.com/vaibhav4046">GitHub</a>
</p>

A fast, proof-first portfolio for LLM applications, retrieval systems and AI agents. The site is hand-built with semantic HTML, modern CSS and dependency-free JavaScript, then deployed from `main` to Vercel.

## What makes it different

- **Ink on paper:** the same language as the GitHub profile, with a house of projects drawn as a neural network on a 2D canvas, with no library.
- **Proof over project grids:** five projects lead with the problem, what was built, one measured result, its limit, code and live links.
- **Readable by default:** black ink and paper white; restrained motion; visible focus; semantic headings.
- **Progressive enhancement:** the portfolio content remains usable if JavaScript, animation or the canvas is unavailable.
- **Mobile-aware:** accessible navigation, compact layouts, capped canvas density and a 30 fps mobile render budget.
- **No framework or tracker:** no client framework, analytics SDK or third-party font request on the critical path.

## Site map

- `/` — positioning, five projects, open source, experience, recognition, hackathons, research, skills, education and contact
- `/work` — archive of projects with public code
- `/work/{project}` — eleven case studies
- `/Vaibhav_Lalwani_Resume.pdf` — résumé

## Architecture

| File | Responsibility |
|---|---|
| `index.html` | Homepage content and structured metadata |
| `style.css` | Design tokens, responsive layout, accessibility and motion |
| `script.js` | Navigation and the wavefront reveal that carries each section in |
| `fx.js`, `fx.css` | Motion layer: split titles, magnetic controls |
| `ink.css` | The ink theme, the hero and the black bands |
| `fx/neural.js` | The quiet network behind every page |
| `fx/house.js`, `fx/house-shape.js` | The hero: a house of projects, drawn as a network; `data/projects.json` fills its windows |
| `live.js` | Mounts the two canvases |
| `scripts/build-pages.cjs` | Canonical archive and case-study data/templates |
| `scripts/build-covers.py` | Archive card covers in `img/cards/` (screenshots plus generated dot-matrix art) |
| `scripts/site-audit.mjs` | Static route, metadata, asset and link-integrity checks |
| `work.html`, `work/*.html` | Generated archive catalogue and case-study output |
| `vercel.json` | Clean URLs, security headers and cache policy |

## Run locally

```bash
python3 -m http.server 4173
```

Open `http://localhost:4173`.

## Generate and verify

```bash
python scripts/build-covers.py   # only when a project or screenshot changes
npm run generate
npm test
uv run scripts/test-portfolio-refresh.py   # proof-first rules: order, private repositories, withdrawn claims
uv run scripts/build_resume.py            # rebuild the résumé, then run npm run generate
```

The audit checks all HTML pages, internal routes and assets, heading structure, canonical metadata, image alternatives, external-link safety, syntax and accidental theme/font regressions.

## Performance contract

- Core content is normal HTML; the canvas is decorative.
- Device pixel ratio is capped at `1.5` (`1.25` on small screens).
- Animation pauses offscreen and when the tab is hidden.
- Reduced-motion and data-saver users receive a static frame.
- Project screenshots use WebP with PNG fallbacks.
- Target Core Web Vitals: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.

## Deployment

Vercel is connected to `vaibhav4046/vaibhav-portfolio` with Framework Preset **Other**, repository root as the output, and `main` as the production branch. A push to `main` updates [vaibhavlalwani.vercel.app](https://vaibhavlalwani.vercel.app).

This README and social preview are intentionally designed to make the repository useful when pinned on the GitHub profile. Pinning itself is GitHub profile metadata and must be done from **Profile → Customize your pins**.
