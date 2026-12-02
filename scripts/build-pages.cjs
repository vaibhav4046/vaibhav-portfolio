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
        <rect x="1.25" y="1.25" width="61.5" height="61.5" rx="13.75" fill="none" stroke="#ff6a1a" stroke-opacity=".6" stroke-width="2.5" />
        <path d="M7 18h9l5.5 19L27 18h9L26 46h-9z" fill="#f7f7f5" />
        <path d="M40 18h9v19h8v9H40z" fill="#ff6a1a" />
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
  <meta name="theme-color" content="#080808" />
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
  <link rel="stylesheet" href="/live.css" />
${opts.extraLD ? "\n  " + opts.extraLD + "\n" : ""}</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>

${SPRITE}
  <header class="topbar">
    <a class="brand" href="/" aria-label="Vaibhav Lalwani · home">
      <svg class="brand-mark" viewBox="0 0 64 64" width="34" height="34" aria-hidden="true"><use href="#i-logo" /></svg>
      <span class="brand-text">Vaibhav&nbsp;Lalwani</span>
      <span class="brand-index">/ SYSTEMS·26</span>
    </a>
    <nav class="nav" aria-label="Primary">
      <a class="is-active" aria-current="page" href="/work">Work</a>
      <a href="/#experience">Experience</a>
      <a href="/#about">About</a>
      <a href="/#contact">Contact</a>
    </nav>
    <a class="topbar-cta" href="${RESUME || "/Vaibhav_Lalwani_Resume.pdf?v=2026-08"}" target="_blank" rel="noopener">Résumé</a>
    <button class="menu-toggle" id="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav">
      <span>Menu</span><i aria-hidden="true"></i>
    </button>
    <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile" hidden>
      <a class="is-active" aria-current="page" href="/work"><span>01</span> Work</a>
      <a href="/#experience"><span>02</span> Experience</a>
      <a href="/#about"><span>03</span> About</a>
      <a href="/#contact"><span>04</span> Contact</a>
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
          <a href="/#about">About</a>
          <a href="/#experience">Experience</a>
          <a href="/#contact">Contact</a>
          <a href="https://github.com/vaibhav4046" target="_blank" rel="noopener"><svg class="ico" aria-hidden="true"><use href="#i-github" /></svg> GitHub</a>
          <a href="https://www.linkedin.com/in/vaibhav-lalwani" target="_blank" rel="noopener"><svg class="ico" aria-hidden="true"><use href="#i-linkedin" /></svg> LinkedIn</a>
        </nav>
        <p class="foot-note">Open to work · Liverpool, UK · <span id="year">${YEAR}</span></p>
      </div>
    </div>
    <div class="foot-legal">
      <p>Hand-built with plain HTML, CSS and JavaScript. No framework, no tracker.</p>
      <p>© <span id="year-2">${YEAR}</span> Vaibhav Lalwani</p>
    </div>
  </footer>

  <button class="back-to-top" id="back-to-top" type="button" aria-label="Back to top">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
  </button>

  <script src="/script.js" defer></script>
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
    desc: "The market where agents hire agents. Give Yuzu a goal and a budget: agents discover sellers, bid, prove capability, negotiate, contract, execute, verify and settle, with Ed25519-signed receipts recording what happened and which permissions were used. SharedOS 2026 Judges' Pick, 446 Vitest tests.",
    live: "https://yuzu-market.vercel.app/", source: "https://github.com/vaibhav4046/yuzu",
  },
  {
    num: "00", name: "Koda", tag: "Research agent · Agentware",
    desc: "An autonomous research and study agent. Cited answers under a fixed token budget, 17 MCP tools, a 9/9 trap pack and 240/240 tests, with Obsidian memory, a compiled wiki, a kill switch and a hash-chained audit. Agentware 2026, Research and Study track.",
    live: "https://youtu.be/BdnPPS0LXpU", liveLabel: "Watch demo",
    source: "https://github.com/vaibhav4046/koda",
  },
  {
    num: "00", name: "sounds-right", tag: "AI literacy · Game",
    desc: "Be the AI for six minutes. Then catch it. A pixel-art AI literacy game for ages 11-16, built as a hackathon product in November 2026.",
    live: "https://sounds-right-pip.vercel.app/", source: "https://github.com/vaibhav4046/sounds-right",
  },
  {
    num: "00", name: "Stay", slug: "stay", tag: "Voice AI · AssemblyAI",
    desc: "A voice companion for adults with ADHD. One small first step, a wait through every pause, and a message the moment a focus block ends, even with the app closed. Submitted to AssemblyAI Voice Hackathon Week.",
    live: "https://stay-two-swart.vercel.app", source: "https://github.com/vaibhav4046/stay",
  },
  {
    num: "00", name: "Avanti", tag: "Assistant · Groq",
    desc: "A proactive AI assistant on Next.js and Groq: agent orchestration, hybrid retrieval, a semantic cache, guardrailed text-to-SQL, evals and a daily brief on a schedule.",
    live: "https://avanti-ebon.vercel.app", // Source omitted: avanti-ai is a private repository, the link 404s for visitors.
  },
  {
    num: "00", name: "Last Light", tag: "Retrieval · Hackathon",
    desc: "A browser-local passage finder for remembered stories. It returns exact quotes and source spans, not answers, and keeps nothing durable. AI-assisted hackathon prototype.",
    live: "https://last-light-eight.vercel.app", source: "https://github.com/vaibhav4046/last-light",
  },
  {
    num: "00", name: "STILL", tag: "Agents · GitLab Duo",
    desc: "Supervised closed-loop continuity for GitLab Duo Agent Platform repairs. When a journey breaks, a plain route keeps people going, and an agent's fix is trusted only once GitLab's own records back it.",
    live: "https://still-continuity.vercel.app", source: "https://github.com/vaibhav4046/still",
  },
  {
    num: "01", name: "Leverage", slug: "leverage", tag: "Agents · Buildathon",
    desc: "An intelligence resource manager. Your best model keeps the plan, an auction hires cheaper models per task, a checkpoint survives every worker failure, and the repository's own tests decide what counts. RocketRide × SCU Buildathon entry.",
    live: "https://useleverage.vercel.app", source: "https://github.com/vaibhav4046/leverage",
  },
  {
    num: "02", name: "Cherry", tag: "Agents · WebMCP",
    desc: "The user-owned apprenticeship, memory, mission and verification layer for AI agents: skills a person can inspect, receipts a person can verify. WebMCP Challenge 2026 entry.",
    live: "https://cherry-wine.vercel.app", source: "https://github.com/vaibhav4046/cherry",
  },
  {
    num: "03", name: "Atkin", tag: "Documents · Buildathon",
    desc: "The document decision desk. Screening, evidence extraction with quote verification and clean exports for anyone facing a stack of documents and a deadline. RocketRide × SCU Buildathon entry.",
    live: "https://atkin-app.vercel.app", source: "https://github.com/vaibhav4046/atkin",
  },
  {
    num: "04", name: "XACT", tag: "Evals · Release gate",
    desc: "Prove the fix. Turns one bad AI response into a regression test that never fails twice: a complaint-to-regression release gate for AI agents, built on RocketRide.",
    live: "https://vaibhav4046.github.io/xact/", source: "https://github.com/vaibhav4046/xact",
  },
  {
    num: "05", name: "Lacuna", slug: "lacuna", tag: "Agent memory · HydraDB",
    desc: "Temporal, provenance-first memory for AI agents on HydraDB. What is true now, what changed, which sources disagree and where the evidence is, over web, CLI, API and seven read-only MCP tools. Hack Hydra 2026, Track 3.",
    live: "https://lacuna-five.vercel.app", source: "https://github.com/vaibhav4046/lacuna",
  },
  {
    num: "06", name: "QueueProof", slug: "queueproof", tag: "Retrieval · Winner",
    desc: "Evidence-backed cross-source retrieval. Ask one question across your tools and every claim in the answer opens back to the record it came from. HydraDB × Connectors Hackathon winner.",
    live: "https://queueproof.vercel.app", source: "https://github.com/vaibhav4046/queueproof",
  },
  {
    num: "07", name: "skillister", tag: "Developer tools · Agents",
    desc: "Find, route and install agent skills across any agent CLI. One index of about 1,200 skills serving five hosts, with an audit that says what a skill actually does.",
    live: "https://skillister.vercel.app", source: "https://github.com/vaibhav4046/skillister",
  },
  {
    num: "08", name: "FinalTab", tag: "Fintech · Onchain",
    desc: "Receipt to verified on-chain settlement. Groq vision reads the receipt, a deterministic money engine splits it, and an EIP-3009 batch settlement is executed and chain-verified on Base Sepolia.",
    live: "https://finaltab.vercel.app", source: "https://github.com/vaibhav4046/finaltab",
  },
  {
    num: "09", name: "BhashaFix", tag: "i18n · Verification",
    desc: "Open-source localisation release engine: real browser evidence, bounded repair and identical-test verification across web, CLI, MCP and CI.",
    live: "https://bhashafix.vercel.app", source: "https://github.com/vaibhav4046/bhashafix",
  },
  {
    num: "10", name: "Firebreak", tag: "Data · SRE agent",
    desc: "A data-incident SRE agent on DataHub. Finds the blast radius of a bad dataset, drafts the fix and keeps the receipts for the review.",
    live: "https://datahub-firebreak.vercel.app", source: "https://github.com/vaibhav4046/firebreak",
  },
  {
    num: "11", name: "Veritas", tag: "Integrity · Agents",
    desc: "An integrity agent for agent outputs: SHA-256 digests and Ed25519 attestations anyone can verify. NANDA hackathon entry.",
    live: "https://veritas-attest.vercel.app", source: "https://github.com/vaibhav4046/veritas",
  },
  {
    num: "12", name: "HydraSentry", slug: "hydrasentry", tag: "Agent security · Winner",
    desc: "A memory-integrity firewall for AI agents. Catches a poisoned memory before the agent acts and seals a signed certificate. HydraDB Build Blitz winner.",
    live: "https://hydrasentry.vercel.app", source: "https://github.com/vaibhav4046/hydrasentry",
  },
  {
    num: "13", name: "Kodro", slug: "kodro", tag: "Simulation · MSc",
    desc: "An offline robot design and simulation studio. Build a robot, program it, and watch it work in a live 3D world, all local with no cloud.",
    live: "https://vaibhav4046.github.io/kodro/", source: "https://github.com/vaibhav4046/kodro",
  },
  {
    num: "14", name: "Own Wiki", tag: "Local-first AI",
    desc: "A desktop second brain powered by a local LLM. RAG chat over your own files, a 3D knowledge galaxy, and a multi-agent research swarm, zero cloud.",
    live: "https://github.com/vaibhav4046/mnemosyne/releases/latest", liveLabel: "Download",
    source: "https://github.com/vaibhav4046/mnemosyne",
  },
  {
    num: "15", name: "DRIP", slug: "drip", tag: "Multi-agent · Commerce",
    desc: "An AI sneaker stylist. Multi-agent styling that reasons about fit and taste, with live StockX resale prices and buy links per shoe.",
    live: "https://drip-two-rho.vercel.app", source: "https://github.com/vaibhav4046/drip-ai-sneaker-stylist",
  },
  {
    num: "16", name: "Continuity", tag: "Memory agent",
    desc: "A self-evolving memory agent on HydraDB. Remembers across sessions, supersedes itself on contradiction, and warns you when recalled context changes the safe answer.",
    live: "https://continuity-six.vercel.app", source: "https://github.com/vaibhav4046/continuity",
  },
  {
    num: "18", name: "Keystone", tag: "Code review · Graph",
    desc: "Governed change review on the GitLab Orbit code knowledge graph: deterministic blast radius, precedent at the moment of decision and a tamper-evident audit ledger. GitLab Transcend Hackathon entry.",
    live: "https://vaibhav4046.github.io/keystone/", source: "https://github.com/vaibhav4046/keystone",
  },
  {
    num: "19", name: "PitchCraft", tag: "Agents · Trust and safety",
    desc: "An agent that flags ticket-resale scams. Gemini and Google ADK grounded in MongoDB Atlas Vector Search and the MongoDB MCP server. Google Cloud Rapid Agent Hackathon, MongoDB track.",
    live: "https://frontend-nu-ochre.vercel.app", source: "https://github.com/vaibhav4046/PitchCraft-Agent",
  },
  {
    num: "20", name: "RecallOps Cortex", tag: "Agents · SRE",
    desc: "A recall-containment command center. A live openFDA recall scoped across BigQuery into a blast radius, with drafted actions behind an audit chain.",
    source: "https://github.com/vaibhav4046/RecallOps",
  },
  {
    num: "21", name: "CIVICTAS", tag: "Multi-agent · Civic",
    desc: "A multi-agent civic decision copilot. Gemini and Groq providers with a mock mode so the demo runs offline. USAII Global AI Hackathon 2026 entry.",
    live: "https://civictas.vercel.app", // Source omitted: CAVICTUS is a private repository, the link 404s for visitors.
  },
  {
    num: "22", name: "Praxon", tag: "Agents · Platform",
    desc: "Open-source AI agent platform: a multi-LLM router over free providers, MCP-native, local-first, deployable on Vercel and Supabase.",
    live: "https://praxon-hazel.vercel.app", source: "https://github.com/vaibhav4046/praxon",
  },
  {
    num: "23", name: "Satonic", tag: "Sales · Chatbot",
    desc: "Open-source AI lead-generation chatbot, a free alternative to Apollo.",
    source: "https://github.com/vaibhav4046/satonic",
  },
  {
    num: "24", name: "RecallOS", tag: "Memory · Productivity",
    desc: "An AI memory and execution system for the things you keep saving and never use. Stop saving, start building.",
    live: "https://recallos-nine.vercel.app", source: "https://github.com/vaibhav4046/recallos",
  },
  {
    num: "25", name: "ReleaseRail", tag: "Content · MCP",
    desc: "An AI content engine with an MCP surface: 27 tools, resume tokens and 138 tests. AI Content Engine Hacks entry.",
    live: "https://releaserail.vercel.app",
  },
  {
    num: "26", name: "GLASSBOX", tag: "Dashboard · LLM ops",
    desc: "A live dashboard of AI conversations, built as a working product for a full-stack exercise. Simulated data by default, or bring your own Groq or OpenRouter key.",
    live: "https://glassbox-gules.vercel.app",
  },
  {
    num: "27", name: "Qyntra", slug: "qyntra", tag: "Retrieval · Runner-up",
    desc: "A personal knowledge OS. Ingest your files, explore them as a 3D galaxy, and ask questions answered from your own material. Wikithon '26 runner-up.",
    live: "https://qyntra-app.vercel.app", source: "https://github.com/vaibhav4046/qyntra-app",
  },
  {
    num: "28", name: "DelOS", slug: "delos", tag: "Multi-agent · OS",
    desc: "A browser-OS where agents flow under pressure. An xterm agent fleet on isolated HydraDB tenants, coordinated so agents don't collide under load.",
    live: "https://delrio.vercel.app", source: "https://github.com/vaibhav4046/delos",
  },
  {
    num: "29", name: "Cogniloop", tag: "AI · EdTech",
    desc: "A Socratic study system. Grades free-form answers against a rubric and tracks concept mastery, sub-second on Groq Llama 3.3 70B.",
    live: "https://cogniloop-vaibhav4046s-projects.vercel.app", source: "https://github.com/vaibhav4046/cogniloop",
  },
  {
    num: "30", name: "MedReviewAI", tag: "Medical AI · RAG",
    desc: "A grounded medical paper analyzer. Searches 13 academic sources, extracts PICO fields, and keeps generated claims tied to verbatim source evidence.",
    live: "https://medai-deploy.vercel.app", source: "https://github.com/vaibhav4046/MedReviewAI",
  },
  {
    num: "31", name: "ScholarAI", tag: "Research · Extension",
    desc: "A Chrome extension that turns research papers into interactive AI sessions with summaries, extracted claims, and Q&A over the paper.",
    source: "https://github.com/vaibhav4046/Scholar.AI-Chrome-Extension",
  },
  {
    num: "32", name: "MCP Marketplace", tag: "MCP · Registry",
    desc: "A searchable registry of Model Context Protocol servers with one-line install snippets for Claude Desktop, Cursor and Claude Code, synced daily.",
    live: "https://mcp-hub-registry.vercel.app", source: "https://github.com/vaibhav4046/mcp-marketplace",
  },
  {
    num: "33", name: "The Film Theory Vault", tag: "Web · Just for fun",
    desc: "Search any movie and the page regenerates in a cinematic style, auto-themed to the film's colours, with AI-written fan theories behind a spoiler gate.",
    live: "https://film-theory-vault.vercel.app", source: "https://github.com/vaibhav4046/film-theory-vault",
  },
];

/* ---------- detail-page content (the 6 case studies) ---------- */
ARCHIVE.forEach(function (p, i) {
  p.num = String(i + 1).padStart(2, "0");
});

const DETAILS = {
  stay: {
    name: "Stay",
    kicker: "AssemblyAI Voice Hackathon Week · 2026",
    title: "Stay",
    sub: "A voice companion for adults with ADHD who keep putting things off. You say the thing you are avoiding, Stay gives you one small first step, waits through your pauses, and speaks first when the time is up.",
    img: "/img/stay-app.webp",
    imgWidth: 1600,
    imgHeight: 1000,
    imgAlt: "Stay's Today screen after typing that someone keeps putting off an email to their landlord: a card gives one first step, a 10-minute timer and a Make it smaller button.",
    cta: [
      { label: "Open Stay →", href: "https://stay-two-swart.vercel.app/app/today", primary: true },
      { label: "Watch the film →", href: "https://youtu.be/a6J9K-XrTSQ" },
      { label: "Source →", href: "https://github.com/vaibhav4046/stay" },
    ],
    meta: [
      ["Role", "Solo build"],
      ["Year", "2026"],
      ["Recognition", "Submitted to AssemblyAI Voice Hackathon Week"],
      ["Stack", "Next.js 15 · React 19 · TypeScript · AssemblyAI speech-to-text and text-to-speech · Groq · Web Push"],
      ["Status", "Live, 1,774 unit tests, 270 browser tests, push path checked against the live site"],
    ],
    prose: [
      { h: "The problem", em: "problem", p: [
        "People with ADHD often know exactly what to do and still cannot start. A task list does not help with starting, and a voice assistant that answers everything does not either. The first step has to be small enough to begin, offered at the moment it is needed, by something that waits instead of interrupting.",
      ]},
      { h: "How it works", em: "works", p: [
        "Stay listens in the browser with AssemblyAI streaming speech-to-text and answers in a voice from AssemblyAI text-to-speech. It waits through pauses and learns, on the device, how long this person usually pauses. It gives one small first step, starts a timer if asked, and when the time is up it speaks first and asks whether they started.",
        "With the person's permission it also speaks first when the app is closed: at most two calm messages a day in their own morning and evening windows, and a ping at the moment a focus block ends. The sentence is written on the phone from the person's own list, so the server never sees what they are avoiding.",
      ]},
      { h: "What is not claimed", em: "claimed", p: [
        "Every speech test so far used synthetic speakers, and no human voice has been tried in a real room yet. Stay is not a crisis service and gives no medication advice. It was submitted to the hackathon on 5 November 2026; no result is claimed.",
      ]},
    ],
    features: [
      ["Waits through pauses", "A turn that trails off is held open, and how long it is held is learned from whether this person picks the sentence up again."],
      ["Speaks first", "When a focus block ends it asks whether you started, then what helped, one question at a time."],
      ["Private by construction", "History, memory and the sentence of every check-in stay on the device. The server holds a notification address and a time zone."],
      ["Checked against real services", "A real Chrome, the real push service and the real store, run against the live site, plus Safari's engine and Firefox smoke tests."],
    ],
    prev: null,
    next: { slug: "leverage", name: "Leverage" },
  },

  leverage: {
    name: "Leverage",
    kicker: "RocketRide × SCU Buildathon · 2026",
    title: "Leverage",
    sub: "The intelligence resource manager under the model you already pay for. Cheaper models do the work, a checkpoint survives every failure, and the repository's own tests decide what counts.",
    img: "/img/leverage.png",
    imgWidth: 1440,
    imgHeight: 900,
    imgAlt: "Leverage Mission Control: a five-task billing SaaS mission completed by five hired workers in 41.6 seconds, every task green, paid spend zero.",
    cta: [
      { label: "Live site →", href: "https://useleverage.vercel.app", primary: true },
      { label: "Source →", href: "https://github.com/vaibhav4046/leverage" },
      { label: "Technical report →", href: "https://github.com/vaibhav4046/leverage/blob/master/docs/TECHNICAL_REPORT.md" },
    ],
    meta: [
      ["Role", "Solo build"],
      ["Year", "2026"],
      ["Recognition", "RocketRide × SCU Buildathon entry"],
      ["Stack", "Next.js 16 · TypeScript · MCP · RocketRide pipelines"],
      ["Status", "Live, 97 tests green"],
    ],
    prose: [
      { h: "The problem", em: "problem", p: [
        "Shipping with a frontier model in the loop means paying frontier prices for boilerplate, and losing the whole thread when a rate limit lands. The expensive model is asked to do everything, including the fortieth test, and when it fails mid-task the next attempt starts from zero.",
      ]},
      { h: "How it works", em: "works", p: [
        "Leverage sits under the model you already pay for and turns a repository plus a goal into a task graph, each task held to the tests that define it. An auction scores every model it can reach, local runtime, free routes or a subscription seat, on task fit, verified history and cost, then hires the winner for that one task.",
        "When a worker hits a limit or fails a test, Leverage writes down what it understood, decisions, files touched, checks already passing, what is left, and hands that checkpoint to a replacement. Nothing counts until the suite is green. Every hire, handoff and proof is on the console, and the same control plane is exposed over MCP to Claude, Codex or Cursor.",
      ]},
    ],
    features: [
      ["Tests as the boss", "A task is finished when the test runner says so, then the whole suite runs once more and a proof pack is written."],
      ["Per-task auction", "Local, free and subscription models compete on fit, verified success and cost; a zero budget removes paid routes before the auction starts."],
      ["Cognitive handoff", "A failed worker leaves a compact checkpoint, 76 to 91 percent smaller than its context, and the replacement resumes instead of restarting."],
      ["Receipts on screen", "Five modules of a billing SaaS by five workers in 41.6 seconds, whole suite green, paid inference zero, all of it in the execution log."],
    ],
    prev: { slug: "stay", name: "Stay" },
    next: { slug: "lacuna", name: "Lacuna" },
  },

  lacuna: {
    name: "Lacuna",
    kicker: "Hack Hydra 2026 · Track 3, memory and context retrieval",
    title: "Lacuna",
    sub: "Temporal, provenance-first memory for AI agents. It remembers what changed, preserves what was true, exposes disagreements and refuses to invent an answer when the evidence is missing.",
    img: "/img/lacuna.png",
    imgWidth: 1200,
    imgHeight: 630,
    imgAlt: "Lacuna: memory fragments reorganising into current facts, superseded facts, contradictions and evidence on a HydraDB graph.",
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
      ["Status", "Live, 2,348 Vitest tests, 30 of 30 live gates"],
    ],
    prose: [
      { h: "The problem", em: "problem", p: [
        "Long-running agents fail when memory goes stale, contradicts itself or loses the evidence it came from. A model can reason correctly from a premise that stopped being true months ago, and four agents that each keep their own memory slowly become four versions of reality.",
      ]},
      { h: "How it works", em: "works", p: [
        "Lacuna is an evidence-bearing memory layer on HydraDB. Every claim stays tied to the sentence it came from; a correction is linked to what it replaced instead of overwriting it; sources that disagree are shown as a disagreement; and when the evidence is missing, the answer says so.",
        "Ask in plain English and it returns the current answer, its source, its timeline and any conflicts. The same shared memory is exposed through the web workspace, a CLI, an API and seven public read-only MCP tools, so a compatible AI client gets a focused evidence pack instead of the whole history. The final release carried 453 graph nodes and 682 relationships with no orphan edge, a 64-question evaluation that answered identically over MCP stdio, MCP over HTTP and the CLI, and a verified product film.",
      ]},
    ],
    features: [
      ["Temporal claims", "New information links to what it superseded; the history stays queryable."],
      ["Exact provenance", "Every answer opens to the sentence it was drawn from."],
      ["Contradictions surfaced", "Sources that disagree are shown as a disagreement, never averaged away."],
      ["Abstention", "No evidence, no answer: the system says what was never stated."],
    ],
    prev: { slug: "leverage", name: "Leverage" },
    next: { slug: "queueproof", name: "QueueProof" },
  },

  queueproof: {
    name: "QueueProof",
    kicker: "HydraDB × Connectors Hackathon · Winner",
    title: "QueueProof",
    sub: "Ask one plain-language question across every source you own and get an answer where each claim opens back to the record it came from.",
    img: "/img/queueproof.png",
    imgWidth: 1440,
    imgHeight: 900,
    imgAlt: "QueueProof workspace: a cross-source question answered with numbered claim citations back to their original source records.",
    cta: [
      { label: "Live demo →", href: "https://queueproof.vercel.app", primary: true },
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
      { h: "The problem", em: "problem", p: [
        "Answers that cross tools lose their evidence. Ask a question that touches GitHub, Linear, Slack, Gmail and a folder of documents, and most tools hand you a confident paragraph with no way to check where any of it came from. When the sources disagree, the disagreement gets smoothed over instead of surfaced.",
      ]},
      { h: "How it works", em: "works", p: [
        "QueueProof retrieves through HydraDB's cross-source evidence layer and returns a concise answer whose every claim opens to the original source record behind it. Connectors are verified against attributable records rather than saved credentials, and evidence is merged without collapsing distinct entities into one.",
        "A degraded connector or a contradiction between sources stays visible instead of being hidden. The same read contract compiles into a deterministic priority queue and is exposed through MCP so AI clients can consume it directly. Writes stay behind an explicit approval boundary and only count as executed once a provider response ID has been stored.",
      ]},
    ],
    features: [
      ["Claim-level citations", "Every sentence in the answer links to the exact record it was drawn from."],
      ["Connector receipts", "Sources are verified against attributable records, not against stored credentials."],
      ["Deterministic queue", "The read contract compiles into a repeatable priority queue and an MCP surface."],
      ["Approval-gated writes", "Nothing is written until you approve it, and a write only counts once its response ID is stored."],
    ],
    prev: { slug: "lacuna", name: "Lacuna" },
    next: { slug: "hydrasentry", name: "HydraSentry" },
  },

  hydrasentry: {
    name: "HydraSentry",
    kicker: "HydraDB Build Blitz · Winner",
    title: "HydraSentry",
    sub: "A memory-integrity firewall for AI agents. When a poisoned memory tries to make an agent act, it catches it and seals a signed certificate.",
    img: "/img/hydrasentry.png",
    imgWidth: 3200,
    imgHeight: 1800,
    imgAlt: "HydraSentry live console: a poisoned memory makes an AI refund agent auto-approve a payment, then the firewall blocks it and a signed Memory Integrity Certificate is issued.",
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
      { h: "The problem", em: "problem", p: [
        "Agents that run on persistent memory can be poisoned. A single bad memory in a vector store or RAG index can silently override an agent's policy on every future run. Prompt firewalls never see it, because the poison lives in what the agent retrieves, not in the prompt it was given.",
      ]},
      { h: "How it works", em: "works", p: [
        "HydraSentry replays the agent on clean versus poisoned context and scores the difference in behaviour. It traces the exact taint path through the real HydraDB query_paths graph, blocks the unsafe action through an MCP firewall before the agent acts, and seals each incident into a signed, offline-verifiable Memory Integrity Certificate.",
        "It runs multi-tenant on Supabase Postgres, detects semantic paraphrase attacks through embeddings, and ships a self-verifying map against the OWASP Agentic Top 10. The demo is public with no login.",
      ]},
    ],
    features: [
      ["Behaviour replay", "The agent runs on clean and poisoned context, and the behaviour diff is scored."],
      ["Graph taint trace", "The exact poison path is traced through the real HydraDB query_paths graph."],
      ["MCP firewall", "The unsafe action is blocked before the agent acts, not flagged afterward."],
      ["Signed certificate", "Each incident seals into an offline-verifiable Memory Integrity Certificate."],
    ],
    prev: { slug: "queueproof", name: "QueueProof" },
    next: { slug: "kodro", name: "Kodro" },
  },

  kodro: {
    name: "Kodro",
    kicker: "Offline robot design and simulation · MSc COMP702",
    title: "Kodro",
    sub: "An offline studio for the whole loop: design a robot, program it, and watch it work in a live 3D world. No account, no cloud.",
    img: "/img/kodro.png",
    imgWidth: 1280,
    imgHeight: 800,
    imgAlt: "Kodro studio: a code editor on the left, the City world with traffic and a pedestrian crossing and the robot in the middle, and live telemetry on the right.",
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
      { h: "The idea", em: "idea", p: [
        "Kodro is a desktop studio for the loop of design a robot, program it, watch it work, running entirely offline with no account and no cloud. You assemble a custom robot in the Robot Lab from a board, sensors, actuators and a chassis, and Kodro derives its mass, speed and runtime from what you built.",
      ]},
      { h: "Program it three ways", em: "three ways", p: [
        "You program the robot with a Python subset interpreter, a blocks editor that compiles to the same Python, or an optional local AI assistant running on Ollama with a deterministic rule-based fallback. Then Kodro validates the behaviour in a 3D world chosen to fit the robot: a self-driving car gets the City with looping one-way traffic, pedestrians and a crossing; a home or arm robot gets a furnished Room; a rover gets planetary terrain.",
        "Movement reads correctly per type, with weight transfer, banking and suspension rather than props sliding across the floor. A localStorage memory layer reflects on each run and keeps saved skills, so the studio refines from your own verified work at the system level, with no model retraining. It is built with vendored React and Three.js, pre-compiled to a single offline bundle and packaged as a Windows executable.",
      ]},
    ],
    features: [
      ["Robot Lab", "Assemble the robot and its mass, speed and runtime are derived from the parts."],
      ["Three ways to code", "A Python subset, a blocks editor that compiles to it, or an optional local Ollama assistant."],
      ["Worlds that fit", "A City with traffic and a crossing, a furnished Room, or planetary terrain, chosen per robot."],
      ["Self-refining", "A localStorage memory reflects on each run and keeps skills, with no retraining."],
    ],
    prev: { slug: "hydrasentry", name: "HydraSentry" },
    next: { slug: "drip", name: "DRIP" },
  },

  drip: {
    name: "DRIP",
    kicker: "Multi-agent AI · Live StockX data",
    title: "DRIP",
    sub: "An AI sneaker stylist that reasons about fit and taste instead of just returning search results, with live resale prices per shoe.",
    img: "/img/drip.png",
    imgWidth: 1440,
    imgHeight: 810,
    imgAlt: "DRIP AI sneaker stylist: a For You feed, a shoe detail with live StockX resale price and buy link, and the multi-agent AI stylist chat.",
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
      { h: "The idea", em: "idea", p: [
        "DRIP builds outfits around your sneaker collection, like Nike SNKRS meeting a personal stylist. A multi-agent LLM does the styling: a Stylist agent drafts a look and a Critic agent refines it, so the advice is honest and weather- and material-aware. It will tell you not to wear suede in the rain rather than hype every pick.",
      ]},
      { h: "Real data underneath", em: "Real data", p: [
        "Live StockX resale prices, buy links and product images stream in per shoe through KicksDB, and search hits the entire real catalog rather than a static list. A camera scanner extracts dominant colours with k-means and auto-captures when you hold a shoe steady, then an AI writes the fit verdict.",
        "Under the surface it runs a content-based recommendation engine with taste vectors and MMR diversity, a weather-aware outfit engine grounded in colour theory, a community feed, a saved-fit lookbook, a voice stylist and a multi-currency shop. The core browsing and deterministic styling flow works key-free; provider keys enable live AI and market data. It installs as a mobile-first PWA.",
      ]},
    ],
    features: [
      ["Stylist and Critic", "One agent drafts the look, a second refines it into honest, wearable advice."],
      ["Live resale prices", "StockX prices, buy links and images stream per shoe through KicksDB."],
      ["Camera colour scan", "k-means extracts a shoe's colours and auto-captures, then the AI writes a verdict."],
      ["Key-free core", "Core browsing and deterministic styling work without keys; provider keys enable live AI and market data."],
    ],
    prev: { slug: "kodro", name: "Kodro" },
    next: { slug: "qyntra", name: "Qyntra" },
  },

  qyntra: {
    name: "Qyntra",
    kicker: "Wikithon '26 Runner-up · Personal Knowledge OS",
    title: "Qyntra",
    sub: "A private Wikipedia compiled from your own files. Ask a question and it answers straight from your material, every claim clickable.",
    img: "/img/qyntra.png",
    imgWidth: 1568,
    imgHeight: 974,
    imgAlt: "Qyntra Personal Knowledge OS dashboard with a 3D galaxy view of ingested files.",
    cta: [
      { label: "Live demo →", href: "https://qyntra-app.vercel.app", primary: true },
      { label: "Source →", href: "https://github.com/vaibhav4046/qyntra-app" },
      { label: "Wikithon finalists →", href: "https://www.aivalley.io/hackathons/wikithon-build-your-own-wikipedia-with-hydradb/projects" },
    ],
    meta: [
      ["Role", "Solo build"],
      ["Year", "2026"],
      ["Recognition", "Wikithon '26 Runner-up"],
      ["Stack", "Next.js 16 · Supabase · Groq Llama 3.3 70B · react-three-fiber"],
      ["Status", "Live"],
    ],
    prose: [
      { h: "The idea", em: "idea", p: [
        "Qyntra is a private Wikipedia compiled from your own files. Connect Notion, Google Drive, Gmail, GitHub or a desktop folder, and it ingests every supported file, from markdown and PDF to DOCX, code, email bodies, Notion blocks and READMEs, into one searchable corpus on Supabase.",
      ]},
      { h: "Ask, and see the source", em: "see the source", p: [
        "Ask a question and Groq Llama 3.3 70B answers with numbered citations back to the exact file it pulled from, so each claim can be inspected against its source. A react-three-fiber 3D galaxy lays out every file as a star, clustered by type, with bezier knowledge-graph edges between them.",
        "WEB mode falls back to live DuckDuckGo search, and DEEP mode reframes the query as a three-step research pass. It was built solo in about a day between exam revision sessions, and took a place in the Wikithon '26 finals.",
      ]},
    ],
    features: [
      ["Ingest anything", "Notion, Drive, Gmail, GitHub or a folder, all into one searchable corpus."],
      ["Cited answers", "Groq answers with numbered citations back to the exact source file."],
      ["3D galaxy", "Every file is a star clustered by type, with knowledge-graph edges."],
      ["Web and deep modes", "Fall back to live search, or run a multi-step research pass."],
    ],
    prev: { slug: "drip", name: "DRIP" },
    next: { slug: "delos", name: "DelOS" },
  },

  delos: {
    name: "DelOS",
    kicker: "Agents Under Pressure '26 · Browser-OS",
    title: "DelOS",
    sub: "A browser-OS where multi-agent orchestration is wired in by default, so agents keep flowing instead of colliding under load.",
    img: "/img/delos.png",
    imgWidth: 2880,
    imgHeight: 1800,
    imgAlt: "DelOS browser-OS with multi-agent orchestration, an xterm Agent Fleet, a force-directed memory graph and a HydraDB-backed knowledge layer.",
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
      { h: "The idea", em: "idea", p: [
        "DelOS is a browser-OS where multi-agent orchestration is a default, not a feature bolted on later. Memory, Tools, Recovery and Adaptation are first-class primitives, and agents build the apps live in front of you.",
      ]},
      { h: "Agents that flow under load", em: "flow under load", p: [
        "Real xterm.js terminal panes drive an Agent Fleet of parallel agents, each on an isolated HydraDB tenant subnamespace, which is the serverless answer to git worktrees. A seven-provider LLM cascade across Groq, Mistral, Gemini, NIM, Cerebras, Bytez and OpenRouter keeps the OS responsive when any single provider rate-limits.",
        "A Memory Browser renders a force-directed knowledge graph over HydraDB graph and vector storage with a three-tier write-guard, and SSE streams every phase, from plan to tool calls to recoveries to usage, into the terminal so you watch the agent think. It was built solo across a 48-hour sprint, with 79 endpoints and a clean regression pass.",
      ]},
    ],
    features: [
      ["Agent Fleet", "Parallel agents in real xterm.js panes, each on its own isolated HydraDB tenant."],
      ["Seven-provider cascade", "The OS stays responsive by falling across seven providers when one rate-limits."],
      ["Memory Browser", "A force-directed graph over HydraDB graph and vector storage, write-guarded."],
      ["Watch it think", "SSE streams plan, tool calls, recoveries and usage straight into the terminal."],
    ],
    prev: { slug: "qyntra", name: "Qyntra" },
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
  "Stay": "voice apps", "Avanti": "agents apps", "Last Light": "memory", "STILL": "agents tools",
  "Leverage": "wins agents", "Cherry": "agents", "Atkin": "memory apps", "XACT": "tools", "Lacuna": "memory agents",
  "QueueProof": "wins memory", "skillister": "tools agents", "FinalTab": "apps", "BhashaFix": "tools",
  "Firebreak": "agents tools", "Veritas": "agents", "HydraSentry": "wins agents", "Kodro": "apps",
  "Own Wiki": "memory apps", "DRIP": "agents apps", "Continuity": "memory agents",
  "Keystone": "tools", "PitchCraft": "agents", "RecallOps Cortex": "agents", "CIVICTAS": "agents",
  "Praxon": "agents tools", "Satonic": "apps", "RecallOS": "memory", "ReleaseRail": "agents tools",
  "GLASSBOX": "tools", "Qyntra": "wins memory", "DelOS": "agents", "Cogniloop": "apps",
  "Yuzu": "wins agents", "Koda": "agents", "sounds-right": "apps",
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
      <p class="cat-empty" id="cat-empty" hidden>Nothing matches that. <button type="button" class="chip" id="cat-reset">Show all projects</button></p>`;
}

function renderArchiveCard(p, index) {
  var nameHref = p.slug ? "/work/" + p.slug : (p.live || p.source);
  var external = p.slug ? "" : ' target="_blank" rel="noopener"';

  var links = [];
  if (p.slug) links.push({ label: "Case study", href: "/work/" + p.slug });
  if (p.live) links.push({ label: p.liveLabel || "Live", href: p.live });
  if (p.source) links.push({ label: "Source", href: p.source });

  // The cover sits beside the name and the description it illustrates, so it is
  // decorative in context and announcing it again would only add noise.
  return `        <article class="cat-card reveal${index === 0 ? " cat-lead" : ""}" data-groups="${groupsOf(p)}" data-search="${searchText(p)}">
          <div class="cat-media"${hasClip(coverSlug(p)) ? ' data-clip="/clips/' + coverSlug(p) + '.mp4"' : ""}>
            ${hasClip(coverSlug(p)) ? clipLayers(coverSlug(p), 1280, 800, "", false) : '<img src="/img/cards/' + coverSlug(p) + coverExt(p) + '" alt="" width="900" height="563" loading="lazy" decoding="async" />'}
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
    desc: "Everything Vaibhav Lalwani has shipped: production LLM systems, autonomous agents, retrieval and full-stack apps, with live demos or reproducible repositories.",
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
        <h1 class="section-title" id="archive-heading">Everything <span class="em">shipped</span>.</h1>
        <p class="section-lede">${ARCHIVE.length} builds, newest first: production systems, hackathon entries and open source. ${Object.keys(DETAILS).length} have a full case study; the rest link to the strongest available demo, release or repository.</p>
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
      <span class="p-name">Get in touch</span>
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
  return `            <li><a class="reel-tile" href="${esc(href)}"${outside} data-clip="/clips/${slug}.mp4">
              ${clipLayers(slug, 1280, 800, "", false)}
              <span class="reel-cap"><b>${esc(p.name)}</b><i>${esc(p.tag)}</i></span>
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
        <h2 class="reel-title" id="reel-heading"><span class="dotnum">${withClips.length}</span> products, recorded running.</h2>
        <p class="reel-note">Silent loops captured from the deployed builds, not mock-ups. Each one plays when you point at it or scroll it into view.</p>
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
          <p class="live-note">This part of the page rebuilds itself from GitHub every six hours. Latest push: <a href="${esc(latest.url)}" target="_blank" rel="noopener">${esc(latest.name)}</a>, <time datetime="${latest.pushedAt}">${niceDate(latest.pushedAt, true)}</time>.</p>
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
        <h2 class="fresh-title" id="fresh-heading">On GitHub, not written up yet</h2>
        <p class="fresh-note">${fresh.length} more public repositories, pulled from GitHub automatically and listed by most recent push. Descriptions are the repositories' own.</p>
        <ol class="live-list">
${fresh.map(renderRepoRow).join("\n")}
        </ol>
      </section>
`;
}

const LIVE_START = "<!-- sync:live:start (generated from data/github.json by scripts/build-pages.cjs; edits inside are overwritten) -->";
const LIVE_END = "<!-- sync:live:end -->";
function injectLive(indexHtml, gh) {
  var a = indexHtml.indexOf(LIVE_START);
  var b = indexHtml.indexOf(LIVE_END);
  if (a < 0 || b < a) throw new Error("index.html is missing the sync:live markers");
  return indexHtml.slice(0, a + LIVE_START.length) + "\n" + renderReel() + renderLiveSection(gh) + "\n    " + indexHtml.slice(b);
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
