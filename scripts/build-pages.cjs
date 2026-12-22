/* ============================================================
   Build the portfolio subpages from one data source:
     - /work.html          (full archive, newest first)
     - /work/<slug>.html   (6 per-project case studies)
   CSP-safe output: no inline styles, no inline scripts.
   Only self-hosted /style.css + /script.js + JSON-LD.
   Prose is truthful, pulled from the live committed portfolio.
   No em-dashes anywhere (user writing-style rule): use commas,
   colons, en-dash for ranges, and the middot separator.
   ============================================================ */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SITE = "https://vaibhavlalwani.vercel.app";
const YEAR = "2026";

/* The résumé link carries a short hash of the PDF, so a freshly uploaded file gets past every cache.
   While the PDF is missing (mid-upload on GitHub) the links are left as they are. */
const RESUME_FILE = path.join(ROOT, "Vaibhav_Lalwani_Resume.pdf");
const RESUME_LINK = /\/Vaibhav_Lalwani_Resume\.pdf(\?v=[\w-]*)?/g;
const RESUME = fs.existsSync(RESUME_FILE)
  ? "/Vaibhav_Lalwani_Resume.pdf?v=" + require("crypto").createHash("sha1").update(fs.readFileSync(RESUME_FILE)).digest("hex").slice(0, 8)
  : null;

/* ---------- shared fragments ---------- */
/* Inline icon sprite. The CSP forbids external requests, so every icon
   ships as a <symbol> here and is consumed with a same-document <use>. */
const SPRITE = `  <svg class="sprite" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="vl-tile" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#1e1e1e" />
        <stop offset="1" stop-color="#070707" />
      </linearGradient>
      <symbol id="i-logo" viewBox="0 0 64 64">
        <rect width="64" height="64" rx="15" fill="url(#vl-tile)" />
        <rect x="1.25" y="1.25" width="61.5" height="61.5" rx="13.75" fill="none" stroke="#0b0b0b" stroke-width="2.5" />
        <path d="M7 18h9l5.5 19L27 18h9L26 46h-9z" fill="#f7f7f5" />
        <path d="M40 18h9v19h8v9H40z" fill="#8a8a8a" />
      </symbol>
      <symbol id="i-github" viewBox="0 0 24 24">
        <path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
      </symbol>
      <symbol id="i-linkedin" viewBox="0 0 24 24">
        <path fill="currentColor" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </symbol>
      <symbol id="i-mail" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <rect x="2.75" y="4.75" width="18.5" height="14.5" rx="2.6" />
          <path d="m3.6 7.4 7.2 5.14a2.05 2.05 0 0 0 2.4 0L20.4 7.4" />
        </g>
      </symbol>
      <symbol id="i-doc" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <path d="M13.9 2.75H7.5A2.25 2.25 0 0 0 5.25 5v14A2.25 2.25 0 0 0 7.5 21.25h9A2.25 2.25 0 0 0 18.75 19V7.6z" />
          <path d="M13.75 2.9V7.6h4.7M8.6 13.2h6.8M8.6 16.7h4.6" />
        </g>
      </symbol>
      <symbol id="i-globe" viewBox="0 0 24 24">
        <g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="9.25" />
          <path d="M2.9 12h18.2" />
          <path d="M12 2.75c2.45 2.7 3.7 6 3.7 9.25s-1.25 6.55-3.7 9.25c-2.45-2.7-3.7-6-3.7-9.25S9.55 5.45 12 2.75Z" />
        </g>
      </symbol>
      <symbol id="i-arrow" viewBox="0 0 24 24">
        <path fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" d="M7.6 16.4 16.4 7.6M9 7.6h7.4V15" />
      </symbol>
    </defs>
  </svg>
`;

function head(opts) {
  // opts: title, desc, canonical (path), ogImage (path), extraLD (string|null)
  const canonical = SITE + opts.canonical;
  const ogImage = SITE + (opts.ogImage || "/og.png");
  return `<!DOCTYPE html>
<!-- Generated by scripts/build-pages.cjs. Change the data there, not this file: the sync job rebuilds it and would undo the edit. -->
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${opts.title}</title>
  <meta name="description" content="${opts.desc}" />
  <meta name="author" content="Vaibhav Lalwani" />
  <meta name="theme-color" content="#f3f3f0" />
  <link rel="canonical" href="${canonical}" />

  <meta property="og:type" content="website" />
  <meta property="og:title" content="${opts.ogTitle || opts.title}" />
  <meta property="og:description" content="${opts.desc}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${ogImage}" />
  <meta name="twitter:card" content="summary_large_image" />

  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />
  <link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="/style.css" />
  <link rel="stylesheet" href="/ink.css" />
  <link rel="stylesheet" href="/live.css" />
${opts.extraLD ? "\n  " + opts.extraLD + "\n" : ""}</head>
<body>
  <canvas class="net-page" data-net="page" data-density=".35" aria-hidden="true"></canvas>
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>

${SPRITE}
  <header class="topbar">
    <a class="brand" href="/" aria-label="Vaibhav Lalwani · home">
      <img class="brand-mark" src="/img/avatar.png" width="40" height="40" alt="" />
      <span class="brand-text">Vaibhav&nbsp;Lalwani<small>AI engineer for LLM applications, agents and retrieval</small></span>
    </a>
    <nav class="nav" aria-label="Primary">
      <a class="is-active" aria-current="page" href="/work">Work</a>
      <a href="/#experience">Experience</a>
      <a href="/#contact">Contact</a>
    </nav>
    <a class="topbar-cta" href="${RESUME || "/Vaibhav_Lalwani_Resume.pdf?v=2026-08"}" target="_blank" rel="noopener">Résumé</a>
    <button class="menu-toggle" id="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav">
      <span>Menu</span><i aria-hidden="true"></i>
    </button>
    <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile" hidden>
      <a class="is-active" aria-current="page" href="/work"><span>01</span> Work</a>
      <a href="/#experience"><span>02</span> Experience</a>
      <a href="/#contact"><span>03</span> Contact</a>
      <a href="${RESUME || "/Vaibhav_Lalwani_Resume.pdf?v=2026-08"}" target="_blank" rel="noopener"><span>PDF</span> Résumé</a>
    </nav>
  </header>
`;
}

function foot() {
  return `
  <footer class="foot">
    <div class="foot-inner">
      <div class="foot-brand">Vaibhav <span class="mark">Lalwani.</span></div>
      <div class="foot-meta">
        <nav aria-label="Footer">
          <a href="/#work">Work</a>
          <a href="/work">Archive</a>
          <a href="/#experience">Experience</a>
          <a href="/#contact">Contact</a>
          <a href="https://github.com/vaibhav4046" target="_blank" rel="noopener"><svg class="ico" aria-hidden="true"><use href="#i-github" /></svg> GitHub</a>
          <a href="https://www.linkedin.com/in/vaibhav-lalwani" target="_blank" rel="noopener"><svg class="ico" aria-hidden="true"><use href="#i-linkedin" /></svg> LinkedIn</a>
        </nav>
        <p class="foot-note">Available full-time from February 2027 · Liverpool, UK · <span id="year">${YEAR}</span></p>
      </div>
    </div>
    <div class="foot-legal">
      <p>This site uses plain HTML, CSS and JavaScript. It has no framework and no tracker.</p>
      <p>© <span id="year-2">${YEAR}</span> Vaibhav Lalwani</p>
    </div>
  </footer>

  <button class="back-to-top" id="back-to-top" type="button" aria-label="Back to top">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
  </button>

  <script src="/script.js" defer></script>
  <script src="/live.js" defer></script>
</body>
</html>
`;
}

function linkRow(links) {
  // links: array of {label, href}
  return links
    .map(function (l) {
      return `<a href="${l.href}"${l.href.charAt(0) === "/" ? "" : ' target="_blank" rel="noopener"'}>${l.label}</a>`;
    })
    .join("\n            ");
}

/* ============================================================
   DATA — one source of truth, ground-truthed against the live
   committed portfolio (origin/main). Newest first.
   ============================================================ */
const ARCHIVE = [
  {
    num: "00", name: "Yuzu", tag: "Agent commerce · Judges' Pick",
    desc: "A market where AI agents hire other agents. Agents bid for a task, agree a contract, do the task, verify it and pay. Ed25519-signed receipts record each action and permission. It won Judges' Pick at SharedOS 2026 and has 446 Vitest tests.",
    live: "https://yuzu-market.vercel.app/", source: "https://github.com/vaibhav4046/yuzu",
  },
  {
    num: "00", name: "Provenant", tag: "Evidence checks · MCP", textCover: ["MultiHop-RAG · vector RAG 50.6%", "57.6%"],
    desc: "An MCP server on HydraDB that checks AI answers. It stopped 8 to 9 of 10 cases that needed a stop; plain models stopped 1 to 2. It adds little accuracy on well-known facts.",
    live: "https://provenant-theta.vercel.app", source: "https://github.com/vaibhav4046/provenant",
  },
  {
    num: "00", name: "ClaimScope", tag: "Fraud detection · Simulation", textCover: ["Simulated PR-AUC · rules 0.709", "0.902"],
    desc: "A simulator of 240,000 UK motor claims, with no real claimants. A model finds fraud better than 13 rules, but it misses fraud types that it did not see in training.",
    live: "https://claimscope-eta.vercel.app", source: "https://github.com/vaibhav4046/claimscope",
  },
  {
    num: "00", name: "Blue Moon", slug: "blue-moon", tag: "Windows voice agent · Rust",
    desc: "A voice agent for Windows. It types your words and does your tasks with on-device speech and your own AI models. It uses Rust and has a one-line installer.",
    live: "https://windfall-nine.vercel.app/", source: "https://github.com/vaibhav4046/bluemoon",
  },
  {
    num: "00", name: "Polira", tag: "MCP · Accessibility",
    desc: "An MCP server for AI coding agents. It checks pages against WCAG 2.2 AA, returns exact fixes and reads the page as a screen reader does.",
    live: "https://slopgate-ten.vercel.app", source: "https://github.com/vaibhav4046/slopgate",
  },
  {
    num: "00", name: "Koda", tag: "Research agent · Agentware",
    desc: "A research and study agent. It cites its answers and keeps to a fixed token budget. It has 17 MCP tools, an AG-UI route and 289 tests. It uses Obsidian memory, a wiki, a kill switch and a hash-chained audit log. Agentware 2026, Research and Study track.",
    live: "https://youtu.be/BdnPPS0LXpU", liveLabel: "Watch demo",
    source: "https://github.com/vaibhav4046/koda",
  },
  {
    num: "00", name: "sounds-right", tag: "AI literacy · Game",
    desc: "A pixel-art game about AI literacy for ages 11-16. You act as the AI for six minutes, then you try to catch it. I built it for a hackathon in November 2026.",
    live: "https://sounds-right-pip.vercel.app/", source: "https://github.com/vaibhav4046/sounds-right",
  },
  {
    num: "00", name: "Stay", slug: "stay", tag: "Voice AI · Winner",
    desc: "A voice app for adults with ADHD. It gives one small first step, waits through pauses and sends a message when a focus block ends. It was one of 9 project winners at AssemblyAI's Hack into Speech, from 112 submissions.",
    live: "https://stay-two-swart.vercel.app", source: "https://github.com/vaibhav4046/stay",
  },
  {
    num: "00", name: "Avanti", tag: "Assistant · Groq",
    desc: "An AI assistant on Next.js and Groq that acts before you ask. It uses agent orchestration, hybrid retrieval, a semantic cache, guarded text-to-SQL, evals and a scheduled daily brief.",
    live: "https://avanti-ebon.vercel.app", // Source omitted: avanti-ai is a private repository, the link 404s for visitors.
  },
  {
    num: "00", name: "Last Light", tag: "Retrieval · Hackathon",
    desc: "A tool that finds story passages that you remember. It runs in the browser and returns exact quotes and sources, not answers. It saves nothing. It is an AI-assisted hackathon prototype.",
    live: "https://last-light-eight.vercel.app", source: "https://github.com/vaibhav4046/last-light",
  },
  {
    num: "00", name: "STILL", tag: "Agents · GitLab Duo",
    desc: "A supervised repair loop for GitLab Duo Agent Platform. If a user journey breaks, users get a plain fallback route. The system trusts an agent fix only after GitLab records confirm it.",
    live: "https://still-continuity.vercel.app", source: "https://github.com/vaibhav4046/still",
  },
  {
    num: "01", name: "Leverage", slug: "leverage", tag: "Agents · Winner",
    desc: "A resource manager for AI models. Your best model keeps the plan, and an auction gives each task to a cheaper model. Checkpoints survive worker failures. Repository tests verify the work. It won the RocketRide × SCU Buildathon.",
    live: "https://useleverage.vercel.app", source: "https://github.com/vaibhav4046/leverage",
  },
  {
    num: "02", name: "Cherry", tag: "Agents · WebMCP",
    desc: "A layer for AI agents that keeps skills, memory, tasks and verification under user control. You can inspect the skills and verify the receipts. It was a WebMCP Challenge 2026 entry.",
    live: "https://cherry-wine.vercel.app", source: "https://github.com/vaibhav4046/cherry",
  },
  {
    num: "03", name: "Atkin", tag: "Documents · Buildathon",
    desc: "A tool for document review. It screens documents, extracts evidence, verifies quotes and exports clean results. It was a RocketRide × SCU Buildathon entry.",
    live: "https://atkin-app.vercel.app", source: "https://github.com/vaibhav4046/atkin",
  },
  {
    num: "04", name: "XACT", tag: "Evals · Release gate",
    desc: "A release gate for AI agents on RocketRide. It turns one bad AI response into a regression test, so the same error cannot return.",
    live: "https://vaibhav4046.github.io/xact/", source: "https://github.com/vaibhav4046/xact",
  },
  {
    num: "05", name: "Lacuna", slug: "lacuna", tag: "Agent memory · HydraDB",
    desc: "Memory for AI agents on HydraDB. It shows what is true now, what changed, which sources disagree and where the evidence is. It has a web app, CLI, API and seven read-only MCP tools. Hack Hydra 2026, Track 3.",
    live: "https://lacuna-five.vercel.app", source: "https://github.com/vaibhav4046/lacuna",
  },
  {
    num: "06", name: "QueueProof", slug: "queueproof", tag: "Retrieval · Winner",
    desc: "Ask one question across your work tools. Each claim in the answer links to its source record. It won the HydraDB × Connectors Hackathon.",
    live: "https://queueproof.vercel.app", source: "https://github.com/vaibhav4046/queueproof",
  },
  {
    num: "07", name: "skillister", tag: "Developer tools · Agents",
    desc: "A tool that finds, routes and installs agent skills for any agent CLI. One index of about 1,200 skills serves five hosts. An audit shows what each skill does.",
    live: "https://skillister.vercel.app", source: "https://github.com/vaibhav4046/skillister",
  },
  {
    num: "08", name: "FinalTab", tag: "Fintech · Onchain",
    desc: "It turns a receipt into a verified on-chain payment. Groq vision reads the receipt, fixed rules split the money, and an EIP-3009 batch settles on Base Sepolia.",
    live: "https://finaltab.vercel.app", source: "https://github.com/vaibhav4046/finaltab",
  },
  {
    num: "09", name: "BhashaFix", tag: "i18n · Verification",
    desc: "An open-source tool for software translation releases. It records real browser evidence, repairs errors within limits and runs the same tests again. It works with web, CLI, MCP and CI.",
    live: "https://bhashafix.vercel.app", source: "https://github.com/vaibhav4046/bhashafix",
  },
  {
    num: "10", name: "Firebreak", tag: "Data · SRE agent",
    desc: "An agent on DataHub for data incidents. It finds what a bad dataset affects, drafts a fix and saves records for review.",
    live: "https://datahub-firebreak.vercel.app", source: "https://github.com/vaibhav4046/firebreak",
  },
  {
    num: "11", name: "Veritas", tag: "Integrity · Agents",
    desc: "An agent that checks the integrity of agent outputs. Anyone can verify its SHA-256 digests and Ed25519 attestations. It was a NANDA hackathon entry.",
    live: "https://veritas-attest.vercel.app", source: "https://github.com/vaibhav4046/veritas",
  },
  {
    num: "12", name: "HydraSentry", slug: "hydrasentry", tag: "Agent security · Winner",
    desc: "A memory-integrity firewall for AI agents. It catches a poisoned memory before the agent acts and makes a signed certificate. It won the HydraDB Build Blitz.",
    live: "https://hydrasentry.vercel.app", source: "https://github.com/vaibhav4046/hydrasentry",
  },
  {
    num: "13", name: "Kodro", slug: "kodro", tag: "Simulation · MSc",
    desc: "An offline studio for robot design and simulation. You build a robot, program it and watch it move in a 3D world. It does not need the cloud.",
    live: "https://vaibhav4046.github.io/kodro/", source: "https://github.com/vaibhav4046/kodro",
  },
  {
    num: "14", name: "Own Wiki", tag: "Local-first AI",
    desc: "A desktop knowledge app with a local LLM. It has RAG chat on your files, a 3D knowledge map and a multi-agent research group. It does not use the cloud.",
    live: "https://github.com/vaibhav4046/mnemosyne/releases/latest", liveLabel: "Download",
    source: "https://github.com/vaibhav4046/mnemosyne",
  },
  {
    num: "15", name: "DRIP", slug: "drip", tag: "Multi-agent · Commerce",
    desc: "An AI sneaker stylist with several agents. The agents consider fit and style. Each shoe has a live StockX resale price and a link to buy it.",
    live: "https://drip-two-rho.vercel.app", source: "https://github.com/vaibhav4046/drip-ai-sneaker-stylist",
  },
  {
    num: "16", name: "Continuity", tag: "Memory agent",
    desc: "A memory agent on HydraDB. It remembers between sessions and replaces facts that conflict. It warns you when a recalled fact changes the safe answer.",
    live: "https://continuity-six.vercel.app", source: "https://github.com/vaibhav4046/continuity",
  },
  {
    num: "18", name: "Keystone", tag: "Code review · Graph",
    desc: "A code review tool on the GitLab Orbit knowledge graph. It shows what a change affects and past decisions, and keeps a tamper-evident audit log. It was a GitLab Transcend Hackathon entry.",
    live: "https://vaibhav4046.github.io/keystone/", source: "https://github.com/vaibhav4046/keystone",
  },
  {
    num: "19", name: "PitchCraft", tag: "Agents · Trust and safety",
    desc: "An agent that flags scams in ticket resale. It uses Gemini, Google ADK, MongoDB Atlas Vector Search and the MongoDB MCP server. Google Cloud Rapid Agent Hackathon, MongoDB track.",
    live: "https://frontend-nu-ochre.vercel.app", source: "https://github.com/vaibhav4046/PitchCraft-Agent",
  },
  {
    num: "20", name: "RecallOps Cortex", tag: "Agents · SRE",
    desc: "A dashboard for product recalls. It reads a live openFDA recall, finds the affected records in BigQuery and drafts actions with an audit chain.",
    source: "https://github.com/vaibhav4046/RecallOps",
  },
  {
    num: "21", name: "CIVICTAS", tag: "Multi-agent · Civic",
    desc: "A multi-agent assistant for civic decisions. It uses Gemini and Groq. A mock mode runs the demo offline. It was a USAII Global AI Hackathon 2026 entry.",
    live: "https://civictas.vercel.app", // Source omitted: CAVICTUS is a private repository, the link 404s for visitors.
  },
  {
    num: "22", name: "Praxon", tag: "Agents · Platform",
    desc: "An open-source AI agent platform. It routes requests between free LLM providers, supports MCP and runs local-first. You can deploy it on Vercel and Supabase.",
    live: "https://praxon-hazel.vercel.app", source: "https://github.com/vaibhav4046/praxon",
  },
  {
    num: "23", name: "Satonic", tag: "Sales · Chatbot",
    desc: "An open-source AI chatbot that finds sales leads. It is a free alternative to Apollo.",
    source: "https://github.com/vaibhav4046/satonic",
  },
  {
    num: "24", name: "RecallOS", tag: "Memory · Productivity",
    desc: "An AI memory app for saved items that you never use. It helps you to act on them.",
    live: "https://recallos-nine.vercel.app", source: "https://github.com/vaibhav4046/recallos",
  },
  {
    num: "25", name: "ReleaseRail", tag: "Content · MCP",
    desc: "An AI content tool with MCP support. It has 27 tools, resume tokens and 138 tests. It was an AI Content Engine Hacks entry.",
    live: "https://releaserail.vercel.app",
  },
  {
    num: "26", name: "GLASSBOX", tag: "Dashboard · LLM ops",
    desc: "A dashboard that shows AI conversations. I built it for a full-stack exercise. It uses simulated data or your Groq or OpenRouter key.",
    live: "https://glassbox-gules.vercel.app",
  },
  {
    num: "27", name: "Qyntra", slug: "qyntra", tag: "Retrieval · Finalist",
    desc: "A personal knowledge app. You add files, view them in a 3D galaxy and ask questions about them. It was a finalist in Wikithon '26.",
    live: "https://qyntra-app.vercel.app", source: "https://github.com/vaibhav4046/qyntra-app",
  },
  {
    num: "28", name: "DelOS", slug: "delos", tag: "Multi-agent · OS",
    desc: "A browser operating system for many agents. Each agent has a terminal and an isolated HydraDB tenant, so agents do not collide under load.",
    live: "https://delrio.vercel.app", source: "https://github.com/vaibhav4046/delos",
  },
  {
    num: "29", name: "Cogniloop", tag: "AI · EdTech",
    desc: "A study app that grades free-text answers against a rubric and tracks each concept. Groq Llama 3.3 70B replies in less than one second.",
    live: "https://cogniloop-vaibhav4046s-projects.vercel.app", source: "https://github.com/vaibhav4046/cogniloop",
  },
  {
    num: "30", name: "MedReviewAI", tag: "Medical AI · RAG",
    desc: "A tool that analyses medical papers. It searches 13 academic sources, extracts PICO fields and links each claim to the source text.",
    live: "https://medai-deploy.vercel.app", source: "https://github.com/vaibhav4046/MedReviewAI",
  },
  {
    num: "31", name: "ScholarAI", tag: "Research · Extension",
    desc: "A Chrome extension for research papers. It makes summaries, extracts claims and answers questions about the paper.",
    source: "https://github.com/vaibhav4046/Scholar.AI-Chrome-Extension",
  },
  {
    num: "32", name: "MCP Marketplace", tag: "MCP · Registry",
    desc: "A searchable list of Model Context Protocol servers. Each server has a one-line install command for Claude Desktop, Cursor and Claude Code. The list syncs daily.",
    live: "https://mcp-hub-registry.vercel.app", source: "https://github.com/vaibhav4046/mcp-marketplace",
  },
  {
    num: "33", name: "The Film Theory Vault", tag: "Web · Just for fun",
    desc: "A movie search site. Each result page uses the colours of the film. AI writes fan theories that stay hidden until you open them.",
    live: "https://film-theory-vault.vercel.app", source: "https://github.com/vaibhav4046/film-theory-vault",
  },
];

/* ---------- detail-page content (the case studies) ---------- */
ARCHIVE.forEach(function (p, i) {
  p.num = String(i + 1).padStart(2, "0");
});

const DETAILS = {
  stay: {
    name: "Stay",
    kicker: "AssemblyAI Hack into Speech · Winner · 2026",
    title: "Stay",
    sub: "A voice app for adults with ADHD. You say the task that you delay. Stay gives you one small first step and speaks first when the time ends.",
    img: "/img/stay-app.webp",
    imgWidth: 1600,
    imgHeight: 1000,
    imgAlt: "Stay Today screen. The user delays an email to their landlord. A card gives one first step, a 10-minute timer and a Make it smaller button.",
    cta: [
      { label: "Open Stay →", href: "https://stay-two-swart.vercel.app/app/today", primary: true },
      { label: "Watch the film →", href: "https://youtu.be/a6J9K-XrTSQ" },
      { label: "Source →", href: "https://github.com/vaibhav4046/stay" },
    ],
    meta: [
      ["Role", "Solo build"],
      ["Year", "2026"],
      ["Recognition", "Winner: one of 9 project winners from 112 submissions"],
      ["Stack", "Next.js 15 · React 19 · TypeScript · AssemblyAI speech-to-text and text-to-speech · Groq · Web Push"],
      ["Status", "Live, 1,774 unit tests, 270 browser tests, push path tested on the live site"],
    ],
    prose: [
      { h: "Context", em: "Context", p: [
        "People with ADHD often know what to do but cannot start. A task list does not help them start. The first step must be small, and it must arrive at the correct moment.",
      ]},
      { h: "Actions", em: "Actions", p: [
        "I built Stay alone. Stay listens in the browser with AssemblyAI streaming speech-to-text. It replies with AssemblyAI text-to-speech. It waits through pauses and learns the usual pause length on the device.",
        "Stay gives one small first step and starts a timer if you ask. When the time ends, it speaks first and asks if you started.",
        "With your permission, Stay also sends messages when the app is closed. It sends a maximum of two calm messages a day, and one when a focus block ends. Your phone writes each message, so the server never sees the task.",
      ]},
      { h: "Results", em: "Results", p: [
        "I submitted Stay on 5 November 2026. It was one of 9 project winners at Hack into Speech by AssemblyAI, from 112 submissions.",
        "Stay has 1,774 unit tests and 270 browser tests. I tested the push path on the live site.",
      ]},
      { h: "Learnings", em: "Learnings", p: [
        "All speech tests used synthetic speakers. No person has tested the voice in a real room, so a test with people is still necessary.",
        "Stay is not a crisis service and gives no medication advice.",
      ]},
    ],
    features: [
      ["Waits through pauses", "Stay keeps your turn open when you stop. It learns how long to wait."],
      ["Speaks first", "When a focus block ends, it asks if you started and what helped. It asks one question at a time."],
      ["Private data", "History, memory and message text stay on the device. The server holds only a notification address and a time zone."],
      ["Tested with real services", "Tests use real Chrome, the real push service and the real store on the live site. Safari and Firefox have smoke tests."],
    ],
    prev: null,
    next: { slug: "leverage", name: "Leverage" },
  },

  leverage: {
    name: "Leverage",
    kicker: "RocketRide × SCU Buildathon · 2026",
    title: "Leverage",
    sub: "A resource manager for AI models. Cheaper models do the tasks, checkpoints survive failures, and repository tests verify the work.",
    img: "/img/leverage.png",
    imgWidth: 1440,
    imgHeight: 900,
    imgAlt: "Leverage Mission Control. Five hired workers completed five billing SaaS tasks in 41.6 seconds. All tasks are green and paid spend is zero.",
    cta: [
      { label: "Live site →", href: "https://useleverage.vercel.app", primary: true },
      { label: "Source →", href: "https://github.com/vaibhav4046/leverage" },
      { label: "Technical report →", href: "https://github.com/vaibhav4046/leverage/blob/master/docs/TECHNICAL_REPORT.md" },
    ],
    meta: [
      ["Role", "Solo build"],
      ["Year", "2026"],
      ["Recognition", "RocketRide × SCU Buildathon, Winner"],
      ["Stack", "Next.js 16 · TypeScript · MCP · RocketRide pipelines"],
      ["Status", "Live, 97 tests green"],
    ],
    prose: [
      { h: "Context", em: "Context", p: [
        "A frontier model costs a lot for simple code. When it hits a rate limit, you lose the context. The next attempt starts from zero.",
      ]},
      { h: "Actions", em: "Actions", p: [
        "I built Leverage to turn a repository and a goal into a task graph. Tests define each task. An auction scores each available model on task fit, past results and cost. The winner does that one task.",
        "When a worker fails, Leverage writes a checkpoint with decisions, changed files, passed checks and remaining work. A new worker continues from it. Claude, Codex or Cursor can use Leverage over MCP.",
      ]},
      { h: "Results", em: "Results", p: [
        "Leverage won the RocketRide × SCU Buildathon. In the execution log, five workers built five billing modules in 41.6 seconds. All tests passed and paid inference was zero.",
      ]},
      { h: "Learnings", em: "Learnings", p: [
        "A new worker does not need the full context. A checkpoint that is 76 to 91 percent smaller lets the new worker continue.",
      ]},
    ],
    features: [
      ["Tests decide", "A task is complete when the test runner passes. Then the full suite runs again and writes a proof pack."],
      ["Auction for each task", "Local, free and subscription models compete on fit, past success and cost. A zero budget removes paid models."],
      ["Checkpoints", "A checkpoint is 76 to 91 percent smaller than the worker context. The new worker continues and does not restart."],
      ["Execution log", "Five workers built five billing SaaS modules in 41.6 seconds. All tests passed and paid inference was zero."],
    ],
    prev: { slug: "stay", name: "Stay" },
    next: { slug: "lacuna", name: "Lacuna" },
  },

  lacuna: {
    name: "Lacuna",
    kicker: "Hack Hydra 2026 · Track 3, memory and context retrieval",
    title: "Lacuna",
    sub: "Memory for AI agents. It records what changed, keeps old facts, shows disagreements and does not answer without evidence.",
    img: "/img/lacuna.png",
    imgWidth: 1200,
    imgHeight: 630,
    imgAlt: "Lacuna sorts memory into current facts, old facts, contradictions and evidence on a HydraDB graph.",
    cta: [
      { label: "Live workspace →", href: "https://lacuna-five.vercel.app", primary: true },
      { label: "Source →", href: "https://github.com/vaibhav4046/lacuna" },
      { label: "Evidence index →", href: "https://github.com/vaibhav4046/lacuna/blob/main/docs/EVIDENCE_INDEX.md" },
    ],
    meta: [
      ["Role", "Solo build"],
      ["Year", "2026"],
      ["Recognition", "Hack Hydra 2026 entry, Track 3"],
      ["Stack", "HydraDB · TypeScript · Node.js · MCP · Vitest"],
      ["Status", "Live, 2,408 Vitest tests, 30 of 30 live gates"],
    ],
    prose: [
      { h: "Context", em: "Context", p: [
        "Agents that run for a long time fail when memory is old, conflicting or without evidence. A model can reason correctly from a fact that is no longer true.",
      ]},
      { h: "Actions", em: "Actions", p: [
        "I built Lacuna, a memory layer on HydraDB. It links each claim to its source sentence. It links a correction to the old fact and does not overwrite it. It shows disagreements between sources.",
        "You ask in plain English. Lacuna returns the current answer, the source, the timeline and any conflicts. You can use it from a web app, a CLI, an API or seven read-only MCP tools.",
      ]},
      { h: "Results", em: "Results", p: [
        "The final release had 453 graph nodes, 682 relationships and no orphan edge. A 64-question evaluation gave the same answers over MCP stdio, MCP HTTP and the CLI.",
        "The release passed 30 of 30 live gates.",
      ]},
      { h: "Learnings", em: "Learnings", p: [
        "Correct reasoning is not enough when a fact is old. The memory must link each new fact to the fact that it replaces.",
      ]},
    ],
    features: [
      ["Facts over time", "A new fact links to the fact that it replaces. You can query the history."],
      ["Exact sources", "Each answer links to its source sentence."],
      ["Conflicts", "Lacuna shows sources that disagree. It does not average them."],
      ["No guess", "If there is no evidence, Lacuna says so."],
    ],
    prev: { slug: "leverage", name: "Leverage" },
    next: { slug: "queueproof", name: "QueueProof" },
  },

  queueproof: {
    name: "QueueProof",
    kicker: "HydraDB × Connectors Hackathon · Winner",
    title: "QueueProof",
    sub: "Ask one question across all your sources. Each claim in the answer links to its source record.",
    img: "/img/queueproof.png",
    imgWidth: 1440,
    imgHeight: 900,
    imgAlt: "QueueProof workspace. An answer to a cross-source question has a numbered citation for each claim.",
    cta: [
      { label: "Live site →", href: "https://queueproof.vercel.app", primary: true },
      { label: "Source →", href: "https://github.com/vaibhav4046/queueproof" },
      { label: "Method →", href: "https://queueproof.vercel.app/method" },
    ],
    meta: [
      ["Role", "Solo build"],
      ["Year", "2026"],
      ["Recognition", "HydraDB × Connectors Hackathon, Winner"],
      ["Stack", "Next.js 16 · React 19 · HydraDB · MCP"],
      ["Status", "Live, no login"],
    ],
    prose: [
      { h: "Context", em: "Context", p: [
        "An answer from many tools often loses its evidence. You cannot check which part came from GitHub, Linear, Slack, Gmail or a document. Many tools also hide disagreements.",
      ]},
      { h: "Actions", em: "Actions", p: [
        "I built QueueProof to search through the HydraDB cross-source layer. Each claim in the answer opens its source record. It shows failed connectors and conflicts between sources.",
        "It also builds a priority queue and offers it through MCP. It writes data only after you approve.",
      ]},
      { h: "Results", em: "Results", p: [
        "QueueProof won the HydraDB × Connectors Hackathon. The live demo needs a sign-in.",
      ]},
      { h: "Learnings", em: "Learnings", p: [
        "A saved credential does not show that a connector works, so QueueProof checks real records. A write counts only after QueueProof stores the provider response ID.",
      ]},
    ],
    features: [
      ["Citation for each claim", "Each sentence in the answer links to its source record."],
      ["Connector checks", "QueueProof verifies each source against real records."],
      ["Fixed queue order", "The same data gives the same priority queue. MCP clients can read it."],
      ["Approval before writes", "QueueProof writes nothing until you approve."],
    ],
    prev: { slug: "lacuna", name: "Lacuna" },
    next: { slug: "hydrasentry", name: "HydraSentry" },
  },

  hydrasentry: {
    name: "HydraSentry",
    kicker: "HydraDB Build Blitz · Winner",
    title: "HydraSentry",
    sub: "A memory-integrity firewall for AI agents. It catches a poisoned memory before an agent acts and makes a signed certificate.",
    img: "/img/hydrasentry.png",
    imgWidth: 3200,
    imgHeight: 1800,
    imgAlt: "HydraSentry console. A poisoned memory makes a refund agent approve a payment. The firewall blocks it and issues a signed certificate.",
    cta: [
      { label: "Live demo →", href: "https://hydrasentry.vercel.app", primary: true },
      { label: "Source →", href: "https://github.com/vaibhav4046/hydrasentry" },
    ],
    meta: [
      ["Role", "Solo build"],
      ["Year", "2026"],
      ["Recognition", "HydraDB Build Blitz, Winner"],
      ["Stack", "HydraDB · MCP firewall · FastAPI · Next.js 16 · Supabase"],
      ["Status", "Live, no login"],
    ],
    prose: [
      { h: "Context", em: "Context", p: [
        "An attacker can poison the memory of an agent. One bad entry in a vector store can change each future run.",
      ]},
      { h: "Actions", em: "Actions", p: [
        "I built HydraSentry to run the agent with clean context and with poisoned context, then score the difference. It traces the bad data through the HydraDB query_paths graph. An MCP firewall blocks the unsafe action.",
        "It saves each incident in a signed Memory Integrity Certificate. It runs on Supabase Postgres for many tenants. It detects paraphrase attacks with embeddings. It maps its controls to the OWASP Agentic Top 10.",
      ]},
      { h: "Results", em: "Results", p: [
        "HydraSentry won the HydraDB Build Blitz. The live demo needs a sign-in. You can verify each certificate offline.",
      ]},
      { h: "Learnings", em: "Learnings", p: [
        "Prompt firewalls do not see poison in retrieved data. A defence must also check that data and the behaviour of the agent.",
      ]},
    ],
    features: [
      ["Behaviour replay", "It compares the agent behaviour on clean and poisoned context."],
      ["Graph trace", "It traces the poisoned path through the HydraDB query_paths graph."],
      ["MCP firewall", "It blocks the unsafe action before the agent acts."],
      ["Signed certificate", "You can verify each certificate offline."],
    ],
    prev: { slug: "queueproof", name: "QueueProof" },
    next: { slug: "kodro", name: "Kodro" },
  },

  kodro: {
    name: "Kodro",
    kicker: "Offline robot design and simulation · MSc COMP702",
    title: "Kodro",
    sub: "An offline studio where you design a robot, program it and watch it work in a 3D world. It needs no account or cloud.",
    img: "/img/kodro.png",
    imgWidth: 1280,
    imgHeight: 800,
    imgAlt: "Kodro studio. A code editor is on the left, a city with a robot is in the middle, and live telemetry is on the right.",
    cta: [
      { label: "Source →", href: "https://github.com/vaibhav4046/robolearn", primary: true },
    ],
    meta: [
      ["Role", "Solo build, MSc dissertation"],
      ["Year", "2026"],
      ["Stack", "React · Three.js · Python-subset interpreter · Ollama (optional)"],
      ["Verified", "21 / 21 interpreter QA · 851 engine tests · ~86% coverage"],
      ["Status", "Offline desktop, no cloud"],
    ],
    prose: [
      { h: "Context", em: "Context", p: [
        "Kodro is a desktop studio for robot design and programming. It was my MSc dissertation project.",
      ]},
      { h: "Actions", em: "Actions", p: [
        "I built a studio where you make a robot from a board, sensors, actuators and a chassis. Kodro calculates its mass, speed and runtime.",
        "You can use a Python subset, a blocks editor that makes the same Python, or a local AI assistant on Ollama. The assistant has a rule-based fallback.",
        "Kodro then tests the robot in a suitable 3D world. A car gets a city with traffic, a home robot gets a room, and a rover gets planet terrain. Kodro saves skills in localStorage and improves them after each run without model training.",
      ]},
      { h: "Results", em: "Results", p: [
        "Kodro ships as a Windows executable. It passed 21 of 21 interpreter QA checks and 851 engine tests, with about 86% coverage.",
      ]},
      { h: "Learnings", em: "Learnings", p: [
        "One limit applies: you write code in a subset of Python, not in full Python.",
      ]},
    ],
    features: [
      ["Robot Lab", "Kodro calculates mass, speed and runtime from the parts that you select."],
      ["Three ways to code", "Use Python, blocks or a local Ollama assistant."],
      ["Test worlds", "Choose a city, a furnished room or planet terrain."],
      ["Saved skills", "A localStorage memory keeps skills from each run."],
    ],
    prev: { slug: "hydrasentry", name: "HydraSentry" },
    next: { slug: "drip", name: "DRIP" },
  },

  drip: {
    name: "DRIP",
    kicker: "Multi-agent AI · Live StockX data",
    title: "DRIP",
    sub: "An AI sneaker stylist that considers fit and style. It shows the live resale price of each shoe.",
    img: "/img/drip.png",
    imgWidth: 1440,
    imgHeight: 810,
    imgAlt: "DRIP stylist app with a For You feed, a shoe page with a live StockX price and buy link, and a stylist chat.",
    cta: [
      { label: "Live demo →", href: "https://drip-two-rho.vercel.app", primary: true },
      { label: "Source →", href: "https://github.com/vaibhav4046/drip-ai-sneaker-stylist" },
    ],
    meta: [
      ["Role", "Solo build"],
      ["Year", "2026"],
      ["Stack", "React 19 · Vite · Tailwind v4 · multi-agent LLM · KicksDB / StockX"],
      ["Status", "Live, installable PWA"],
    ],
    prose: [
      { h: "Context", em: "Context", p: [
        "DRIP builds outfits around your sneakers. The advice considers weather and material.",
      ]},
      { h: "Actions", em: "Actions", p: [
        "I built two agents: a Stylist drafts a look, and a Critic improves it. KicksDB supplies live StockX resale prices, buy links and images. Search uses the full catalogue.",
        "A camera scanner finds shoe colours with k-means, then the AI gives a verdict. I also added recommendations, a community feed, a lookbook, a voice stylist and a shop with many currencies.",
      ]},
      { h: "Results", em: "Results", p: [
        "DRIP is live, and you can install it as a mobile PWA.",
      ]},
      { h: "Learnings", em: "Learnings", p: [
        "One limit applies: basic browsing and styling work without API keys, but live AI and market data need provider keys.",
      ]},
    ],
    features: [
      ["Stylist and Critic", "One agent drafts the look. A second agent improves it."],
      ["Live resale prices", "KicksDB supplies StockX prices, buy links and images."],
      ["Camera colour scan", "It finds the shoe colours with k-means, then the AI gives a verdict."],
      ["Works without keys", "Provider keys add live AI and market data."],
    ],
    prev: { slug: "kodro", name: "Kodro" },
    next: { slug: "qyntra", name: "Qyntra" },
  },

  qyntra: {
    name: "Qyntra",
    kicker: "Wikithon '26 Finalist · Personal knowledge app",
    title: "Qyntra",
    sub: "A private wiki from your own files. You ask a question, and each claim in the answer links to a source.",
    img: "/img/qyntra.png",
    imgWidth: 1568,
    imgHeight: 974,
    imgAlt: "Qyntra dashboard with a 3D galaxy view of your files.",
    cta: [
      { label: "Live demo →", href: "https://qyntra-app.vercel.app", primary: true },
      { label: "Source →", href: "https://github.com/vaibhav4046/qyntra-app" },
      { label: "Wikithon finalists →", href: "https://www.aivalley.io/hackathons/wikithon-build-your-own-wikipedia-with-hydradb/projects" },
    ],
    meta: [
      ["Role", "Solo build"],
      ["Year", "2026"],
      ["Recognition", "Wikithon '26 Finalist"],
      ["Stack", "Next.js 16 · Supabase · Groq Llama 3.3 70B · react-three-fiber"],
      ["Status", "Live"],
    ],
    prose: [
      { h: "Context", em: "Context", p: [
        "Qyntra builds a private wiki from your files. It reads Notion, Google Drive, Gmail, GitHub or a desktop folder.",
      ]},
      { h: "Actions", em: "Actions", p: [
        "I put markdown, PDF, DOCX, code and email text into one search index on Supabase. Groq Llama 3.3 70B answers with numbered citations to the exact file. A react-three-fiber 3D view shows each file as a star, grouped by type.",
        "WEB mode searches DuckDuckGo. DEEP mode runs a three-step research pass.",
      ]},
      { h: "Results", em: "Results", p: [
        "Qyntra was a finalist in Wikithon 2026. It is live.",
      ]},
      { h: "Learnings", em: "Learnings", p: [
        "One person can build a cited search over many sources fast: I built Qyntra alone in about one day.",
      ]},
    ],
    features: [
      ["Many sources", "Notion, Drive, Gmail, GitHub or a folder go into one index."],
      ["Cited answers", "Each answer has numbered citations to source files."],
      ["3D galaxy", "Each file is a star, grouped by type and linked in a graph."],
      ["Web and deep modes", "Search the web, or run a research pass with several steps."],
    ],
    prev: { slug: "drip", name: "DRIP" },
    next: { slug: "delos", name: "DelOS" },
  },

  delos: {
    name: "DelOS",
    kicker: "Agents Under Pressure '26 · Browser-OS",
    title: "DelOS",
    sub: "A browser operating system for many agents. Agent coordination is built in, so agents do not collide under load.",
    img: "/img/delos.png",
    imgWidth: 2880,
    imgHeight: 1800,
    imgAlt: "DelOS in a browser with agent terminals, a memory graph and a HydraDB knowledge layer.",
    cta: [
      { label: "Live demo →", href: "https://delrio.vercel.app", primary: true },
      { label: "Source →", href: "https://github.com/vaibhav4046/delos" },
      { label: "Hackathon projects →", href: "https://www.aivalley.io/hackathons/agents-under-pressure-build-your-own-os/projects" },
    ],
    meta: [
      ["Role", "Solo build, 48-hour sprint"],
      ["Year", "2026"],
      ["Context", "Agents Under Pressure '26"],
      ["Stack", "Next.js 16 · HydraDB graph+vector · xterm.js · SSE"],
      ["Verified", "79 endpoints · 14 / 14 regression · 0 console errors"],
    ],
    prose: [
      { h: "Context", em: "Context", p: [
        "DelOS runs many agents in one browser desktop. You watch the agents build apps live.",
      ]},
      { h: "Actions", em: "Actions", p: [
        "I ran each agent in an xterm.js terminal with its own HydraDB tenant. If one LLM provider hits a rate limit, DelOS uses another of seven providers.",
        "I added a memory browser that shows a knowledge graph on HydraDB with a write guard. SSE streams plans, tool calls, recoveries and usage to the terminal.",
      ]},
      { h: "Results", em: "Results", p: [
        "I built DelOS alone in 48 hours, with 79 endpoints. It passed 14 of 14 regression checks with 0 console errors.",
      ]},
      { h: "Learnings", em: "Learnings", p: [
        "Agents that run in parallel need isolation. A separate HydraDB tenant for each agent gives the isolation that git worktrees give on a local machine.",
      ]},
    ],
    features: [
      ["Agent fleet", "Agents run in parallel, each with an isolated HydraDB tenant."],
      ["Seven providers", "DelOS changes provider when one hits a rate limit."],
      ["Memory browser", "A graph view of HydraDB storage with a write guard."],
      ["Live log", "SSE shows plans, tool calls, recoveries and usage in the terminal."],
    ],
    prev: { slug: "qyntra", name: "Qyntra" },
    next: { slug: "blue-moon", name: "Blue Moon" },
  },

  "blue-moon": {
    name: "Blue Moon",
    kicker: "Windows voice agent · Rust · 2026",
    title: "Blue Moon",
    sub: "A voice agent for Windows. It types your words and does your tasks. Its former name was Windfall.",
    img: "/clips/blue-moon.webp",
    imgWidth: 1280,
    imgHeight: 800,
    imgAlt: "Two Blue Moon windows. One shows the Ask Blue Moon field. The other shows the control, model and privacy settings.",
    cta: [
      { label: "Live site →", href: "https://windfall-nine.vercel.app/", primary: true },
      { label: "Source →", href: "https://github.com/vaibhav4046/bluemoon" },
    ],
    meta: [
      ["Year", "2026"],
      ["Stack", "Rust · offline speech · MCP"],
      ["Version", "0.12.0, one 28.7 MB executable"],
      ["Verified", "423 tests, 0 failures on the last test PC run"],
    ],
    prose: [
      { h: "Context", em: "Context", p: [
        "Windows users type and click for many small tasks. Blue Moon is a voice agent for Windows, written in Rust.",
      ]},
      { h: "Actions", em: "Actions", p: [
        "I built dictation that works in all applications, and voice commands. I built a screen agent that clicks and types, with a safety gate.",
        "I added offline speech and an MCP server. A one-line installer checks the SHA-256 value. The user selects the model.",
      ]},
      { h: "Results", em: "Results", p: [
        "Version 0.12.0 is one 28.7 MB executable. The last run on the test PC passed 423 tests with 0 failures.",
      ]},
      { h: "Learnings", em: "Learnings", p: [
        "A voice agent must not act on sound from the PC itself. It must ask before a risky action.",
      ]},
    ],
    features: [
      ["Dictation", "It types your words in all applications."],
      ["Screen agent", "It clicks and types for you."],
      ["Safety gate", "It asks before a risky action."],
      ["Your model", "You select the model."],
    ],
    prev: { slug: "delos", name: "DelOS" },
    next: { slug: "provenant", name: "Provenant" },
  },
  "provenant": {
    name: "Provenant",
    kicker: "Evidence checks · MCP · 2026",
    title: "Provenant",
    sub: "An MCP server, CLI and agent skill. It checks the evidence for an AI answer and stops a risky answer for a person.",
    img: "/img/provenant.webp",
    imgWidth: 1600,
    imgHeight: 1000,
    imgAlt: "The home page of the Provenant live site.",
    cta: [
      { label: "Live site →", href: "https://provenant-theta.vercel.app/", primary: true },
      { label: "Source →", href: "https://github.com/vaibhav4046/provenant" },
    ],
    meta: [
      ["Year", "2026"],
      ["Stack", "HydraDB · SelfGraph · MCP"],
      ["Verified", "500 held-out MultiHop-RAG questions, 0 citation errors"],
    ],
    prose: [
      { h: "Context", em: "Context", p: [
        "A language model can give an old fact, or an answer without evidence. In regulated work, a person must check such an answer.",
      ]},
      { h: "Actions", em: "Actions", p: [
        "I built Provenant on HydraDB and SelfGraph. It prepares evidence from a graph, checks each citation, applies 50 risk rules and stops a risky answer for a person. It does not call a language model itself.",
      ]},
      { h: "Results", em: "Results", p: [
        "It scored 57.6% against 50.6% for vector RAG on 500 held-out questions. It had 0 citation errors. It stopped 8 to 9 of 10 cases that needed a person; plain models stopped 1 to 2.",
      ]},
      { h: "Learnings", em: "Learnings", p: [
        "A graph adds little accuracy on well-known facts. It helps with old facts, refusal and checked citations.",
      ]},
    ],
    features: [
      ["Evidence", "It builds a packet from a graph."],
      ["Citations", "A program checks each one."],
      ["Risk rules", "50 rules run without a model."],
      ["Person in the loop", "A risky answer waits for sign-off."],
    ],
    prev: { slug: "blue-moon", name: "Blue Moon" },
    next: { slug: "claimscope", name: "ClaimScope" },
  },
  "claimscope": {
    name: "ClaimScope",
    kicker: "Fraud detection · Simulation · 2026",
    title: "ClaimScope",
    sub: "A harness that investigates UK motor insurance claims on simulated data.",
    img: "/img/claimscope.webp",
    imgWidth: 1600,
    imgHeight: 1000,
    imgAlt: "The overview screen of the ClaimScope live site.",
    cta: [
      { label: "Live site →", href: "https://claimscope-eta.vercel.app/", primary: true },
      { label: "Source →", href: "https://github.com/vaibhav4046/claimscope" },
    ],
    meta: [
      ["Year", "2026"],
      ["Stack", "Python · LightGBM · STATS19"],
      ["Data", "240,000 simulated claims, no real claimant data"],
    ],
    prose: [
      { h: "Context", em: "Context", p: [
        "Insurers must find fraud in motor claims, and real claim data is private.",
      ]},
      { h: "Actions", em: "Actions", p: [
        "I built a simulator with 240,000 UK motor claims and seven fraud types, with real STATS19 collision data. I compared a LightGBM model with 13 rules.",
      ]},
      { h: "Results", em: "Results", p: [
        "PR-AUC was 0.902, against 0.709 for the rules, on the simulated 2024 test set. This is a simulated benchmark.",
      ]},
      { h: "Learnings", em: "Learnings", p: [
        "The model does not reliably find a fraud type that it did not see in training.",
      ]},
    ],
    features: [
      ["Simulator", "It makes claims with seven fraud types."],
      ["Model", "LightGBM ranks the claims."],
      ["Rules", "13 rules give a baseline."],
      ["Limits", "The project states what it cannot do."],
    ],
    prev: { slug: "provenant", name: "Provenant" },
    next: null,
  },
};

/* ============================================================
   RENDERERS
   ============================================================ */
/* The cover file in img/cards/ is keyed by the case-study slug where there is
   one, otherwise by the slugified project name. scripts/build-covers.py writes
   exactly these names, so a missing cover fails the site audit rather than
   shipping a hole in the grid. Koda and sounds-right use hand-made SVG covers in img/cards/ (a pipeline diagram and pixel-art cover art), which build-covers.py does not generate. */
/* Koda and sounds-right covers are SVG (a vector diagram and an SVG-wrapped cover image); every other cover is WebP from build-covers.py. */
function coverExt(p) {
  return p.name === "Koda" || p.name === "sounds-right" ? ".svg" : ".webp";
}
function coverSlug(p) {
  if (p.slug) return p.slug;
  return p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/* A preview clip lives in /clips/<slug>.mp4 with a poster at /clips/<slug>.webp. The poster is the real picture; the empty <video>
   is filled by script.js on hover, so nothing is fetched until someone asks. */
const CHIP = '<span class="clip-chip" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M2.5 1.2v9.6L10.6 6z"/></svg>Watch preview</span>';
function hasClip(slug) { return fs.existsSync(path.join(ROOT, "clips", slug + ".mp4")); }
function clipLayers(slug, w, h, alt, eager) {
  return `<img src="/clips/${slug}.webp" alt="${alt}" width="${w}" height="${h}" loading="${eager ? "eager" : "lazy"}" decoding="async" />
            <video class="clip-video" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" disablepictureinpicture disableremoteplayback width="${w}" height="${h}"></video>
            ${CHIP}`;
}

/* Filter groups for the archive. A project can sit in several; the chips and counts are built from this one table. */
const FILTERS = [
  ["wins", "Awarded"],
  ["voice", "Voice"],
  ["agents", "Agents"],
  ["memory", "Memory"],
  ["tools", "Dev tools"],
  ["apps", "Apps"],
];
const GROUPS = {
  "Stay": "wins voice apps", "Avanti": "agents apps", "Last Light": "memory", "STILL": "agents tools",
  "Leverage": "wins agents", "Cherry": "agents", "Atkin": "memory apps", "XACT": "tools", "Lacuna": "memory agents",
  "QueueProof": "wins memory", "skillister": "tools agents", "FinalTab": "apps", "BhashaFix": "tools",
  "Firebreak": "agents tools", "Veritas": "agents", "HydraSentry": "wins agents", "Kodro": "apps",
  "Own Wiki": "memory apps", "DRIP": "agents apps", "Continuity": "memory agents",
  "Keystone": "tools", "PitchCraft": "agents", "RecallOps Cortex": "agents", "CIVICTAS": "agents",
  "Praxon": "agents tools", "Satonic": "apps", "RecallOS": "memory", "ReleaseRail": "agents tools",
  "GLASSBOX": "tools", "Qyntra": "memory", "DelOS": "agents", "Cogniloop": "apps",
  "Blue Moon": "voice apps", "Provenant": "agents memory tools", "ClaimScope": "apps", "Yuzu": "wins agents", "Koda": "agents", "sounds-right": "apps",
  "MedReviewAI": "memory apps", "ScholarAI": "apps", "MCP Marketplace": "tools", "The Film Theory Vault": "apps",
};
function groupsOf(p) { return GROUPS[p.name] || "apps"; }
function searchText(p) { return (p.name + " " + p.tag + " " + p.desc).toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " "); }
function renderFilterBar() {
  var chips = FILTERS.map(function (f) {
    var n = ARCHIVE.filter(function (p) { return groupsOf(p).split(" ").indexOf(f[0]) >= 0; }).length;
    return `<button type="button" class="chip" data-f="${f[0]}" aria-pressed="false">${f[1]} <i>${n}</i></button>`;
  }).join("\n          ");
  return `      <div class="cat-tools" id="cat-tools" role="search" hidden>
        <label class="cat-search"><span class="sr-only">Search the ${ARCHIVE.length} projects</span><input id="cat-q" type="search" placeholder="Search ${ARCHIVE.length} projects" autocomplete="off" spellcheck="false" /></label>
        <div class="cat-chips" role="group" aria-label="Filter projects by type">
          <button type="button" class="chip" data-f="all" aria-pressed="true">All <i>${ARCHIVE.length}</i></button>
          ${chips}
        </div>
        <p class="cat-status" id="cat-status" role="status" aria-live="polite"></p>
      </div>
      <p class="cat-empty" id="cat-empty" hidden>No project matches your search. <button type="button" class="chip" id="cat-reset">Show all projects</button></p>`;
}

function renderArchiveCard(p, index) {
  var nameHref = p.slug ? "/work/" + p.slug : (p.live || p.source);
  var external = p.slug ? "" : ' target="_blank" rel="noopener"';

  var links = [];
  if (p.slug) links.push({ label: "Case study", href: "/work/" + p.slug });
  if (p.live) links.push({ label: p.liveLabel || "Live", href: p.live });
  if (p.source) links.push({ label: "Source", href: p.source });

  // A project with no screenshot yet shows its main result on a plain panel.
  var cover = p.textCover ? `<span class="signal-kicker">${p.textCover[0]}</span><span class="signal-word">${p.textCover[1]}</span>`
    : hasClip(coverSlug(p)) ? clipLayers(coverSlug(p), 1280, 800, "", false)
    : '<img src="/img/cards/' + coverSlug(p) + coverExt(p) + '" alt="" width="900" height="563" loading="lazy" decoding="async" />';

  // The cover sits beside the name and the description it illustrates, so it is
  // decorative in context and announcing it again would only add noise.
  return `        <article class="cat-card reveal${index === 0 ? " cat-lead" : ""}" data-groups="${groupsOf(p)}" data-search="${searchText(p)}">
          <div class="cat-media${p.textCover ? " cat-media-signal" : ""}"${hasClip(coverSlug(p)) ? ' data-clip="/clips/' + coverSlug(p) + '.mp4"' : ""}>
            ${cover}
            <a class="cat-media-link" href="${nameHref}"${external} tabindex="-1" aria-hidden="true"></a>
            <span class="cat-num">${p.num}</span>
          </div>
          <div class="cat-body">
            <p class="cat-tag">${p.tag}</p>
            <h2 class="cat-name"><a href="${nameHref}"${external}>${p.name}<span class="cat-go" aria-hidden="true">&#8599;</span></a></h2>
            <p class="cat-desc">${p.desc}</p>
            <p class="cat-links">
              ${linkRow(links)}
            </p>
          </div>
        </article>`;
}

function buildArchive(freshSection) {
  var cards = ARCHIVE.map(renderArchiveCard).join("\n");
  var ld = `<script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "Work archive · Vaibhav Lalwani",
    "url": "${SITE}/work",
    "isPartOf": { "@type": "WebSite", "url": "${SITE}/" }
  }
  </script>`;

  var page = head({
    title: "Work archive · Vaibhav Lalwani",
    ogTitle: "Work archive · Vaibhav Lalwani",
    desc: "All projects by Vaibhav Lalwani: LLM applications, agents, retrieval and full-stack apps, with live demos or public repositories.",
    canonical: "/work",
    ogImage: "/og.png",
    extraLD: ld,
  });

  page += `
  <main id="main" tabindex="-1">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/">Home</a>
      <span class="sep">/</span>
      <span class="here">Work</span>
    </nav>

    <section class="section wrap" aria-labelledby="archive-heading">
      <div class="section-head">
        <h1 class="section-title" id="archive-heading">All <span class="em">projects</span></h1>
        <p class="section-lede">${ARCHIVE.length} projects, newest first. ${Object.keys(DETAILS).length} projects have a case study. The others link to a demo, release or repository.</p>
      </div>

${renderFilterBar()}
      <div class="catalog" aria-label="Project catalogue">
${cards}
      </div>

${freshSection || ""}      <a class="btn" href="/#work"><span class="arrow" aria-hidden="true">←</span> <span>Back to selected work</span></a>
    </section>
  </main>
`;
  page += foot();
  return page;
}

function renderMeta(meta) {
  return meta
    .map(function (m) {
      return `        <dl class="meta-block"><dt>${m[0]}</dt><dd>${m[1]}</dd></dl>`;
    })
    .join("\n");
}

function renderProse(prose) {
  return prose
    .map(function (block) {
      var h = block.em
        ? block.h.replace(block.em, `<span class="em">${block.em}</span>`)
        : block.h;
      var ps = block.p.map(function (t) { return `        <p>${t}</p>`; }).join("\n");
      return `        <h2>${h}</h2>\n${ps}`;
    })
    .join("\n");
}

function renderFeatures(features) {
  var items = features
    .map(function (f) {
      return `          <li><b>${f[0]}</b><span>${f[1]}</span></li>`;
    })
    .join("\n");
  return `        <h2>Highlights</h2>\n        <ul class="feature-list">\n${items}\n        </ul>`;
}

function ctaIcon(href) {
  if (/github\.com/i.test(href)) return "i-github";
  if (/^mailto:/i.test(href)) return "i-mail";
  if (/\.pdf(\?|$)/i.test(href)) return "i-doc";
  return "i-globe";
}

function renderCta(cta) {
  return cta
    .map(function (c) {
      var cls = c.primary ? "btn btn-primary" : "btn";
      var icon = ctaIcon(c.href);
      return `        <a class="${cls}" href="${c.href}" target="_blank" rel="noopener"><svg class="ico" aria-hidden="true"><use href="#${icon}" /></svg> <span>${c.label}</span></a>`;
    })
    .join("\n");
}

function renderPager(d) {
  var prev = d.prev
    ? `    <a href="/work/${d.prev.slug}">
      <span class="p-dir">Previous</span>
      <span class="p-name">${d.prev.name}</span>
    </a>`
    : `    <a href="/work">
      <span class="p-dir">Index</span>
      <span class="p-name">All work</span>
    </a>`;
  var next = d.next
    ? `    <a class="next" href="/work/${d.next.slug}">
      <span class="p-dir">Next</span>
      <span class="p-name">${d.next.name}</span>
    </a>`
    : `    <a class="next" href="/#contact">
      <span class="p-dir">Next</span>
      <span class="p-name">Contact</span>
    </a>`;
  return `  <nav class="pager wrap" aria-label="More work">\n${prev}\n${next}\n  </nav>`;
}

function buildDetail(slug, d) {
  var webp = d.img.replace(/\.png$/i, ".webp");
  var ld = `<script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "${SITE}/" },
      { "@type": "ListItem", "position": 2, "name": "Work", "item": "${SITE}/work" },
      { "@type": "ListItem", "position": 3, "name": "${d.name}", "item": "${SITE}/work/${slug}" }
    ]
  }
  </script>`;

  var page = head({
    title: d.name + " · Vaibhav Lalwani",
    ogTitle: d.name + " · case study",
    desc: d.sub,
    canonical: "/work/" + slug,
    ogImage: d.img,
    extraLD: ld,
  });

  page += `
  <main id="main" tabindex="-1">
    <nav class="breadcrumb wrap" aria-label="Breadcrumb">
      <a href="/">Home</a>
      <span class="sep">/</span>
      <a href="/work">Work</a>
      <span class="sep">/</span>
      <span class="here">${d.name}</span>
    </nav>

    <header class="detail-hero wrap">
      <p class="detail-kicker">${d.kicker}</p>
      <h1 class="detail-title">${d.title}</h1>
      <p class="detail-sub">${d.sub}</p>
      <div class="detail-cta">
${renderCta(d.cta)}
      </div>
      <figure class="detail-figure"${hasClip(slug) ? ' data-clip="/clips/' + slug + '.mp4" data-autoplay' : ""}>
        <picture>
          <source srcset="${webp}" type="image/webp" />
          <img src="${d.img}" alt="${d.imgAlt}" width="${d.imgWidth}" height="${d.imgHeight}" loading="eager" decoding="async" />
        </picture>${hasClip(slug) ? '\n        <video class="clip-video" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" disablepictureinpicture disableremoteplayback width="' + d.imgWidth + '" height="' + d.imgHeight + '"></video>' : ""}
      </figure>
    </header>

    <section class="section wrap">
      <div class="detail-grid">
        <aside class="detail-aside">
${renderMeta(d.meta)}
        </aside>
        <div class="prose">
${renderProse(d.prose)}
${renderFeatures(d.features)}
        </div>
      </div>
    </section>

${renderPager(d)}
  </main>
`;
  page += foot();
  return page;
}

/* ============================================================
   LIVE FROM GITHUB
   data/github.json is written by scripts/sync-github.mjs on a schedule. Everything below is
   baked into the HTML at build time, so the page never calls GitHub (the CSP allows no
   outside requests) and reads the same with scripts off.
   ============================================================ */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function niceDate(iso, withYear) {
  var p = iso.split("-");
  return Number(p[2]) + " " + MONTHS[Number(p[1]) - 1] + (withYear ? " " + p[0] : "");
}
function thousands(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

function loadGithub() {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, "data", "github.json"), "utf8")); }
  catch (error) { return null; }
}

/* A repository counts as written up once its URL appears in the archive or on the home page. */
function curatedRepoUrls(indexHtml) {
  var seen = new Set();
  ARCHIVE.forEach(function (p) { if (p.source) seen.add(p.source.toLowerCase().replace(/\/$/, "")); });
  // The generated live section links the newest repositories whether or not they are written up, so it does not count.
  var a = indexHtml.indexOf(LIVE_START);
  var b = indexHtml.indexOf(LIVE_END);
  var handWritten = a >= 0 && b > a ? indexHtml.slice(0, a) + indexHtml.slice(b) : indexHtml;
  (handWritten.match(/https:\/\/github\.com\/vaibhav4046\/[A-Za-z0-9._-]+/g) || []).forEach(function (u) { seen.add(u.toLowerCase()); });
  return seen;
}

/* The contribution calendar as the same square-dot lattice the hero is drawn in: one <path> per
   intensity level, so a year of days costs five elements. */
const LATTICE = { pitch: 13, dot: 10 };
function contributionLevel(count) { return count === 0 ? 0 : count < 5 ? 1 : count < 15 ? 2 : count < 40 ? 3 : 4; }
function renderLattice(cal) {
  var first = new Date(cal.from + "T00:00:00Z").getUTCDay();
  var paths = ["", "", "", "", ""];
  cal.days.forEach(function (count, i) {
    var cell = i + first;
    var x = Math.floor(cell / 7) * LATTICE.pitch;
    var y = (cell % 7) * LATTICE.pitch;
    paths[contributionLevel(count)] += "M" + x + " " + y + "h" + LATTICE.dot + "v" + LATTICE.dot + "h-" + LATTICE.dot + "z";
  });
  var cols = Math.ceil((cal.days.length + first) / 7);
  var w = cols * LATTICE.pitch - (LATTICE.pitch - LATTICE.dot);
  var h = 7 * LATTICE.pitch - (LATTICE.pitch - LATTICE.dot);
  var busiest = Math.max.apply(null, cal.days);
  var active = cal.days.filter(function (c) { return c > 0; }).length;
  var label = thousands(cal.total) + " contributions between " + niceDate(cal.from, true) + " and " + niceDate(cal.to, true) +
    ", on " + active + " of " + cal.days.length + " days. Busiest day: " + busiest + ".";
  return {
    active: active,
    svg: `<svg class="lattice-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">
            ${paths.map(function (d, level) { return d ? `<path class="lv${level}" d="${d}" />` : ""; }).join("\n            ")}
          </svg>`,
  };
}

/* GitHub descriptions are cut at 220 characters by the sync; finish a cut one on a whole word. */
function tidyDescription(text) {
  var clean = text.replace(/\s*[—–]\s*/g, ", ").trim();
  if (clean.length < 215 || /[.!?]$/.test(clean)) return clean;
  return clean.replace(/\s+\S*$/, "").replace(/[,;:]$/, "") + "…";
}
function renderRepoRow(r) {
  var links = [];
  if (r.homepage) links.push(`<a href="${esc(r.homepage)}" target="_blank" rel="noopener">Live <span aria-hidden="true">&#8599;</span></a>`);
  links.push(`<a href="${esc(r.url)}" target="_blank" rel="noopener">Source <span aria-hidden="true">&#8599;</span></a>`);
  return `          <li class="live-row">
            <time class="live-date" datetime="${r.pushedAt}">${niceDate(r.pushedAt)}</time>
            <h3 class="live-name"><a href="${esc(r.homepage || r.url)}" target="_blank" rel="noopener">${esc(r.name)}</a></h3>
            <p class="live-desc">${esc(tidyDescription(r.description))}</p>
            <p class="live-meta">${r.language ? `<span>${esc(r.language)}</span>` : ""}${links.join("")}</p>
          </li>`;
}

/* The reel: two rows of the recorded product loops. Each tile is a poster until it is hovered,
   focused or (on touch) mostly on screen, when script.js plays its clip. The rows drift against
   each other as the page scrolls (live.css); without that they are two rows you can swipe. */
const REEL_SIZE = 14;
function renderReelTile(p) {
  var slug = coverSlug(p);
  var href = DETAILS[slug] ? "/work/" + slug : (p.live || p.source || "/work");
  var outside = /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : "";
  var logo = fs.existsSync(path.join(ROOT, "img", "logos", "projects", slug + ".svg"))
    ? '<img class="proj-logo" src="/img/logos/projects/' + slug + '.svg" width="28" height="28" alt="" />' : "";
  return `            <li><a class="reel-tile" href="${esc(href)}"${outside} data-clip="/clips/${slug}.mp4">
              ${clipLayers(slug, 1280, 800, "", false)}
              <span class="reel-cap">${logo}<b>${esc(p.name)}</b><i>${esc(p.tag)}</i></span>
            </a></li>`;
}
function renderReel() {
  var withClips = ARCHIVE.filter(function (p) { return hasClip(coverSlug(p)); });
  var picks = withClips.slice(0, REEL_SIZE);
  if (picks.length < 4) return "";
  var half = Math.ceil(picks.length / 2);
  function row(list, name) {
    return `        <div class="reel-track">
          <ul class="reel-row ${name}">
${list.map(renderReelTile).join("\n")}
          </ul>
        </div>`;
  }
  return `    <section class="reel" id="reel" aria-labelledby="reel-heading">
      <div class="wrap reel-head">
        <h2 class="reel-title" id="reel-heading"><span class="dotnum">${withClips.length}</span> project previews</h2>
        <p class="reel-note">These silent videos show the deployed projects. Point at a video or scroll to it to play it.</p>
      </div>
      <div class="reel-rows">
${row(picks.slice(0, half), "reel-row-a")}
${row(picks.slice(half), "reel-row-b")}
      </div>
    </section>

`;
}

function renderLiveSection(gh) {
  var latest = gh.repos[0];
  var lattice = gh.calendar ? renderLattice(gh.calendar) : null;
  var heading = gh.calendar
    ? `<span class="dotnum">${thousands(gh.calendar.total)}</span> contributions in the last year.`
    : `<span class="dotnum">${gh.publicRepos}</span> public repositories.`;
  return `    <section class="live" id="live" aria-labelledby="live-heading">
      <div class="wrap">
        <div class="live-head">
          <h2 class="live-title" id="live-heading">${heading}</h2>
          <p class="live-note">This section shows data from GitHub. Latest push: <a href="${esc(latest.url)}" target="_blank" rel="noopener">${esc(latest.name)}</a>, <time datetime="${latest.pushedAt}">${niceDate(latest.pushedAt, true)}</time>.</p>
        </div>
${lattice ? `        <figure class="lattice">
          ${lattice.svg}
          <figcaption><span>${niceDate(gh.calendar.from, true)}</span><span>Active on ${lattice.active} of ${gh.calendar.days.length} days</span><span>${niceDate(gh.calendar.to, true)}</span></figcaption>
        </figure>
` : ""}        <ol class="live-list" aria-label="Most recently pushed repositories">
${gh.repos.slice(0, 6).map(renderRepoRow).join("\n")}
        </ol>
        <p class="live-foot"><a class="btn" href="/work#fresh"><span>See all ${gh.publicRepos} public repositories</span> <span class="arrow" aria-hidden="true">→</span></a></p>
      </div>
    </section>`;
}

function renderFreshSection(gh, curated) {
  var fresh = gh.repos.filter(function (r) { return !curated.has(r.url.toLowerCase()); });
  if (!fresh.length) return "";
  return `      <section class="fresh" id="fresh" aria-labelledby="fresh-heading">
        <h2 class="fresh-title" id="fresh-heading">More GitHub repositories</h2>
        <p class="fresh-note">${fresh.length} more public repositories from GitHub, newest push first. Each repository supplies its own description.</p>
        <ol class="live-list">
${fresh.map(renderRepoRow).join("\n")}
        </ol>
      </section>
`;
}

/* The house in the hero draws its windows from this list. */
function writeProjects() {
  var list = ARCHIVE.map(function (p) {
    var slug = coverSlug(p);
    var icon = ["projects/", "repos/"].flatMap(function (dir) { return [".svg", ".png"].map(function (ext) { return "img/logos/" + dir + slug + ext; }); })
      .find(function (file) { return fs.existsSync(path.join(ROOT, file)); });
    var repo = /github\.com\/[^/]+\/([^/#?]+)/.exec(p.source || "");
    return {
      name: p.name,
      repo: repo ? repo[1].toLowerCase() : slug,
      url: p.live || p.source || "/work",
      image: icon ? "/" + icon : null,
    };
  });
  fs.writeFileSync(path.join(ROOT, "data", "projects.json"), JSON.stringify(list, null, 1) + "\n");
  // Marks for repositories that are not in the archive, keyed by repository name.
  var marks = {};
  fs.readdirSync(path.join(ROOT, "img", "logos", "repos")).sort().forEach(function (file) {
    marks[file.replace(/\.[^.]+$/, "")] = "/img/logos/repos/" + file;
  });
  fs.writeFileSync(path.join(ROOT, "data", "repo-icons.json"), JSON.stringify(marks, null, 1) + "\n");
}

const LIVE_START = "<!-- sync:live:start (generated from data/github.json by scripts/build-pages.cjs; edits inside are overwritten) -->";
const LIVE_END = "<!-- sync:live:end -->";
function injectLive(indexHtml, gh) {
  var a = indexHtml.indexOf(LIVE_START);
  var b = indexHtml.indexOf(LIVE_END);
  if (a < 0 || b < a) throw new Error("index.html is missing the sync:live markers");
  return indexHtml.slice(0, a + LIVE_START.length) + "\n" + renderLiveSection(gh) + "\n    " + indexHtml.slice(b);
}

/* ============================================================
   WRITE
   ============================================================ */
function write(rel, content) {
  var full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
  var dashes = (content.match(/—/g) || []).length;
  console.log(
    (dashes ? "  [!] " + dashes + " em-dash  " : "  ok       ") + rel + "  (" + content.length + " bytes)"
  );
  return dashes;
}

function main() {
  console.log("Building portfolio subpages...");
  writeProjects();
  var bad = 0;
  var gh = loadGithub();
  var indexPath = path.join(ROOT, "index.html");
  var indexHtml = fs.readFileSync(indexPath, "utf8");
  if (RESUME) indexHtml = indexHtml.replace(RESUME_LINK, RESUME);
  if (gh) {
    fs.writeFileSync(indexPath, injectLive(indexHtml, gh));
    console.log("  ok       index.html  (live section: " + gh.repos.length + " repositories)");
  } else {
    fs.writeFileSync(indexPath, indexHtml);
    console.log("  skip     index.html  (no data/github.json; run scripts/sync-github.mjs)");
  }
  bad += write("work.html", buildArchive(gh ? renderFreshSection(gh, curatedRepoUrls(indexHtml)) : ""));
  Object.keys(DETAILS).forEach(function (slug) {
    bad += write(path.join("work", slug + ".html"), buildDetail(slug, DETAILS[slug]));
  });
  console.log(bad ? "DONE with " + bad + " em-dashes (FIX)" : "DONE, 0 em-dashes.");
}

main();
