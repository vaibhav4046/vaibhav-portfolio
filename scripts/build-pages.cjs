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
  <script src="/theme.js"></script>
  <link rel="stylesheet" href="/style.css" />
  <link rel="stylesheet" href="/ink.css" />
${opts.extraLD ? "\n  " + opts.extraLD + "\n" : ""}</head>
<body>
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
      <a href="/#open-source">Open source</a>
      <a href="/#experience">Experience</a>
      <a href="/#contact">Contact</a>
    </nav>
    <a class="topbar-cta" href="${RESUME || "/Vaibhav_Lalwani_Resume.pdf?v=2026-08"}" target="_blank" rel="noopener">Résumé</a>
    <button class="menu-toggle" id="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav">
      <span>Menu</span><i aria-hidden="true"></i>
    </button>
    <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile" hidden>
      <a class="is-active" aria-current="page" href="/work">Work</a>
      <a href="/#open-source">Open source</a>
      <a href="/#experience">Experience</a>
      <a href="/#contact">Contact</a>
      <a href="${RESUME || "/Vaibhav_Lalwani_Resume.pdf?v=2026-08"}" target="_blank" rel="noopener">Résumé</a>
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
    num: "00", name: "Apex", slug: "apex", tag: "Local AI workstation", textCover: ["Benchmark median of 3, warm laptop, 6 GB GPU", "43 tok/s"],
    desc: "A local app and coding agent that runs a 30B model, compressed to 2 bits, on a laptop with a 6 GB graphics card and 16 GB of RAM.",
    source: "https://github.com/vaibhav4046/mipmoe",
  },
  {
    num: "00", name: "ClaimScope", slug: "claimscope", tag: "Fraud detection · Simulation",
    desc: "A simulator of 240,000 UK motor claims with no real claimants, and a rule-driven investigator that cites its evidence.",
    live: "https://claimscope-eta.vercel.app", source: "https://github.com/vaibhav4046/claimscope",
  },
  {
    num: "00", name: "ReqKeeper", slug: "reqkeeper", tag: "Agent payments · MCP",
    logoCover: "reqkeeper.svg",
    desc: "An agent proposes a payment on the Sepolia test network. Approval is a command-line step.",
    live: "https://reqkeeper.vercel.app", source: "https://github.com/vaibhav4046/reqkeeper",
  },
  {
    num: "00", name: "Polira", slug: "polira", tag: "MCP · Accessibility",
    desc: "An MCP server for AI coding agents. It runs automated checks for part of WCAG 2.2 AA, returns exact fixes and approximates what a screen reader says.",
    live: "https://slopgate-ten.vercel.app", source: "https://github.com/vaibhav4046/slopgate",
  },
  {
    num: "00", name: "Stay", slug: "stay", tag: "Voice AI · Winner",
    desc: "A voice app for adults with ADHD. It gives one small first step, waits through pauses and sends a message when a focus block ends. It was one of 9 project winners at AssemblyAI's Hack into Speech, from 112 submissions.",
    live: "https://stay-two-swart.vercel.app", source: "https://github.com/vaibhav4046/stay",
  },
  {
    num: "00", name: "Yuzu", tag: "Agent commerce · Judges' Pick",
    desc: "A market where AI agents hire other agents. Agents bid for a task, agree a contract, do the task, verify it and pay in credits. Ed25519-signed receipts record each action and permission. It won Judges' Pick at SharedOS 2026 and has 446 Vitest tests.",
    live: "https://yuzu-market.vercel.app/", source: "https://github.com/vaibhav4046/yuzu",
  },
  {
    num: "00", name: "Provenant", slug: "provenant", tag: "Evidence checks · MCP", logoCover: "../repos/provenant.png",
    desc: "An MCP server on HydraDB that checks the evidence for an AI answer and can stop a risky answer for a person.",
    live: "https://provenant-theta.vercel.app", source: "https://github.com/vaibhav4046/provenant",
  },
  {
    num: "00", name: "Blue Moon", slug: "blue-moon", tag: "Windows voice agent · Rust",
    desc: "A voice agent for Windows. It types your words and does your tasks with on-device speech and your own AI models. It is written in Rust and has a one-line installer.",
    live: "https://windfall-nine.vercel.app/", source: "https://github.com/vaibhav4046/bluemoon",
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
    desc: "A resource manager for AI models. Your best model keeps the plan, and an auction gives each task to a cheaper model. Checkpoints survive worker failures. Repository tests check the work. It won the RocketRide × SCU Buildathon.",
    live: "https://useleverage.vercel.app", source: "https://github.com/vaibhav4046/leverage",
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
    num: "12", name: "HydraSentry", slug: "hydrasentry", textCover: ["HydraDB Build Blitz", "Winner"], tag: "Agent security · Winner",
    desc: "A prototype that blocks a forged refund approval planted in the memory of an agent. It won the HydraDB Build Blitz.",
    source: "https://github.com/vaibhav4046/hydrasentry",
  },
  {
    num: "13", name: "Kodro", slug: "kodro", tag: "Simulation · MSc",
    desc: "An offline studio for robot design and simulation. You build a robot, program it and watch it move in a 3D world. It does not need the cloud.",
    live: "https://vaibhav4046.github.io/kodro/", source: "https://github.com/vaibhav4046/kodro",
  },
  {
    num: "14", name: "Own Wiki", tag: "Local-first AI",
    desc: "A desktop knowledge app with a local LLM. It has RAG chat on your files, a 3D knowledge map and a multi-agent research group. It runs a local model by default, with an optional cloud fallback.",
    live: "https://github.com/vaibhav4046/mnemosyne/releases/latest", liveLabel: "Download",
    source: "https://github.com/vaibhav4046/mnemosyne",
  },
  {
    num: "15", name: "DRIP", slug: "drip", tag: "Multi-agent · Commerce",
    desc: "An AI sneaker stylist with several agents. The agents consider fit and style. A shoe page shows a StockX price when KicksDB finds a match.",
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
    num: "19", name: "PitchCraft", diagram: true, tag: "Agents · Trust and safety",
    desc: "An agent that flags scams in ticket resale. It uses Gemini, Google ADK, MongoDB Atlas Vector Search and the MongoDB MCP server. Google Cloud Rapid Agent Hackathon, MongoDB track.",
    source: "https://github.com/vaibhav4046/PitchCraft-Agent",
  },
  {
    num: "20", name: "RecallOps Cortex", tag: "Agents · SRE",
    logoCover: "recallops-cortex.svg",
    desc: "A dashboard for product recalls. Demo with a fictitious recall; the live path is not deployed.",
    source: "https://github.com/vaibhav4046/RecallOps",
  },
  {
    num: "22", name: "Praxon", tag: "Agents · Platform",
    desc: "An open-source AI agent platform. It routes requests between free LLM providers, supports MCP and runs local-first. You can deploy it on Vercel and Supabase.",
    live: "https://praxon-hazel.vercel.app", source: "https://github.com/vaibhav4046/praxon",
  },
  {
    num: "23", name: "Satonic", diagram: true, tag: "Sales · Chatbot",
    desc: "An open-source AI chatbot that finds sales leads.",
    source: "https://github.com/vaibhav4046/satonic",
  },
  {
    num: "24", name: "RecallOS", logoCover: "recallos.png", tag: "Memory · Productivity",
    desc: "An AI memory app for saved items that you never use, now named Musemint. It turns them into plans and reminders.",
    live: "https://recallos-nine.vercel.app", source: "https://github.com/vaibhav4046/recallos",
  },
  {
    num: "27", name: "Qyntra", slug: "qyntra", tag: "Retrieval · Finalist",
    desc: "A personal knowledge app. You add files, view them in a 3D galaxy and ask questions about them. It was a finalist in Wikithon '26.",
    live: "https://qyntra-app.vercel.app", source: "https://github.com/vaibhav4046/qyntra-app",
  },
  {
    num: "29", name: "Cogniloop", logoCover: "cogniloop.svg", tag: "AI · EdTech",
    desc: "A study app that grades free-text answers against a rubric and tracks each concept. It uses Groq Llama 3.3 70B.",
    live: "https://cogniloop-vaibhav4046s-projects.vercel.app", source: "https://github.com/vaibhav4046/cogniloop",
  },
  {
    num: "30", name: "MedReviewAI", tag: "Medical AI · RAG",
    desc: "A tool that analyses medical papers. It searches 13 academic sources, extracts PICO fields and links each claim to the source text.",
    live: "https://medai-deploy.vercel.app", source: "https://github.com/vaibhav4046/MedReviewAI",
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
      ["Status", "Live"],
    ],
    points: [
      "People with ADHD often know what to do but cannot start, and a task list does not help them.",
      "I built Stay alone: it listens with AssemblyAI, gives one small first step and speaks first when the timer ends.",
      "With your permission, it sends at most two calm messages a day, and one when a focus block ends. Your phone writes each one.",
      "It waited through 20 of 20 pauses of 1.8 to 2.5 seconds, and its first reply sound came a median 966 ms after speech stopped (24 turns, simulated speaker, live model).",
      "Stay was one of 9 project winners from 112 submissions at Hack into Speech by AssemblyAI.",
    ],
    features: [
      ["Waits through pauses", "Stay keeps your turn open when you stop to think."],
      ["Speaks first", "When a focus block ends, it asks if you started and what helped. It asks one question at a time."],
      ["Your data", "History is saved on your device; speech text passes through my server, not stored."],
      ["Safety gates first", "In the default voice mode, crisis and medication wording is checked before any model runs."],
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
    imgAlt: "Leverage Mission Control with five workers and their completed tasks.",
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
      ["Status", "Live, 99 tests passed in CI"],
    ],
    points: [
      "A frontier model costs a lot for simple code, and when it hits a rate limit, you lose the context.",
      "I built Leverage to split a repository and a goal into tested tasks, and to give each task to the best model for the cost.",
      "When a worker fails, a checkpoint lets a new worker continue. Claude, Codex or Cursor can use Leverage over MCP.",
      "It won the RocketRide × SCU Buildathon.",
    ],
    features: [
      ["Tests decide", "A task is complete when the test runner passes. Then the full suite runs again and writes a proof pack."],
      ["Auction for each task", "Local, free and subscription models compete on fit, past success and cost. A zero budget removes paid models."],
      ["Checkpoints", "A new worker continues from the checkpoint and does not restart."],
      ["Execution log", "Each task, worker and test result is recorded."],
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
      ["Status", "Live, 2,408 Vitest tests passed in CI"],
    ],
    points: [
      "Long-running agents fail when their memory is old, conflicting or without evidence.",
      "I built Lacuna, a memory layer on HydraDB that links each claim to its source sentence and keeps each old fact next to its correction.",
      "You ask in plain English and get the answer, its source, its timeline and any conflicts, from a web app, a CLI, an API or seven read-only MCP tools.",
      "Correct reasoning is not enough when a fact is old, so each new fact must link to the fact that it replaces.",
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
    imgAlt: "The QueueProof ask screen: a question box, four starting questions and a side menu.",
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
      ["Status", "Live, sign-in needed"],
    ],
    points: [
      "An answer from many tools often loses its evidence and hides disagreements.",
      "I built QueueProof to search GitHub, Linear, Slack, Gmail and documents through HydraDB, and to open the source record for each claim.",
      "It shows failed connectors and conflicts, offers a priority queue through MCP and writes data only after you approve.",
      "It won the HydraDB × Connectors Hackathon. The live demo needs a sign-in.",
      "A saved credential does not show that a connector works, so QueueProof checks real records. A write counts only after it stores the provider response ID.",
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
    sub: "A prototype that blocks a forged refund approval planted in the memory of an agent.",
    img: "/img/hydrasentry.png",
    imgWidth: 3200,
    imgHeight: 1800,
    imgAlt: "The HydraSentry home page: Secure the memory layer before your agent acts, beside a graph of a refund request.",
    cta: [
      { label: "Source →", href: "https://github.com/vaibhav4046/hydrasentry", primary: true },
    ],
    meta: [
      ["Role", "Solo build"],
      ["Year", "2026"],
      ["Recognition", "HydraDB Build Blitz, Winner"],
      ["Stack", "HydraDB · MCP firewall · FastAPI · Next.js 16 · Supabase"],
    ],
    points: [
      "One poisoned entry in a vector store can change every future run of an agent.",
      "I built HydraSentry to run an agent with clean and poisoned context, score the difference and block the unsafe action with an MCP firewall.",
      "It runs on Supabase Postgres for many tenants and saves each incident in a signed certificate.",
      "It won the HydraDB Build Blitz.",
    ],
    features: [
      ["Behaviour replay", "It compares the agent behaviour on clean and poisoned context."],
      ["MCP firewall", "It blocks the unsafe action before the agent acts."],
      ["Signed certificate", "The key holder can verify each certificate offline."],
    ],
    prev: { slug: "queueproof", name: "QueueProof" },
    next: { slug: "kodro", name: "Kodro" },
  },

  kodro: {
    name: "Kodro",
    kicker: "Offline robot design and simulation · MSc COMP702",
    title: "Kodro",
    sub: "An offline studio where you design a robot, program it and watch it work in a 3D world. It needs no account or cloud.",
    img: "/img/kodro.webp",
    imgWidth: 1280,
    imgHeight: 800,
    imgAlt: "Kodro test view: a Python program on the left and a robot in a 3D city on the right.",
    cta: [
      { label: "Source →", href: "https://github.com/vaibhav4046/kodro", primary: true },
    ],
    meta: [
      ["Role", "Solo build, MSc dissertation"],
      ["Year", "2026"],
      ["Stack", "React · Three.js · Python-subset interpreter · Ollama (optional)"],
      ["Verified", "CI fails below 85% combined line and branch coverage"],
      ["Status", "Offline desktop, no cloud"],
    ],
    points: [
      "For my MSc dissertation, I built Kodro, a desktop studio where you design a robot from parts and program it.",
      "You write in a Python subset, move blocks or ask a local AI assistant, then test the robot in a 3D world that fits it.",
      "Kodro calculates mass, speed and runtime, and it improves saved skills after each run without model training.",
      "It ships as a Windows program, and CI fails the build below 85% combined line and branch coverage.",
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
    kicker: "Multi-agent AI · StockX data",
    title: "DRIP",
    sub: "An AI sneaker stylist that considers fit and style. A shoe page shows a StockX price when KicksDB finds a match.",
    img: "/img/drip.webp",
    imgWidth: 1440,
    imgHeight: 810,
    imgAlt: "Three DRIP phone screens: a feed, a shoe page with a StockX price, and a stylist chat.",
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
    points: [
      "I built DRIP to make outfits around your sneakers, with advice that considers weather and material.",
      "One agent drafts the look and a second agent improves it.",
      "A camera scanner reads the shoe colours, and the app also has a community feed, a voice stylist and a shop.",
      "DRIP is live, and you can install it on a phone.",
    ],
    features: [
      ["Stylist and Critic", "One agent drafts the look. A second agent improves it."],
      ["StockX prices", "A shoe page shows a StockX price when KicksDB finds a match."],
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
    sub: "A wiki from your own files. You ask a question, and the model is asked to cite them.",
    img: "/img/qyntra.png",
    imgWidth: 1568,
    imgHeight: 974,
    imgAlt: "The Qyntra home page: Your own Wikipedia, beside a globe of labelled points.",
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
    points: [
      "Qyntra builds a private wiki from your files in Notion, Google Drive, Gmail, GitHub or a desktop folder.",
      "Llama 3.3 70B on Groq reads the start of each file and is asked to cite it.",
      "A 3D view shows each file as a star.",
      "It is live, and it was a finalist in Wikithon 2026.",
    ],
    features: [
      ["Many sources", "Notion, Drive, Gmail, GitHub or a folder go into one library."],
      ["Citations", "The model is asked to cite the files that it read."],
      ["3D galaxy", "Each file is a star, grouped by type."],
    ],
    prev: { slug: "drip", name: "DRIP" },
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
      ["Version", "1.1.0, exe and msi with checksums"],
      ["Verified", "776 tests passed in CI"],
    ],
    points: [
      "Windows users type and click for many small tasks, so I built Blue Moon, a voice agent written in Rust.",
      "It takes dictation in any application, runs voice commands, and clicks and types on screen behind a safety gate.",
      "It has offline speech and an MCP server, you select the model, and the installer checks the SHA-256 value.",
      "Release 1.1.0 ships as an exe and an msi, and CI passed 776 tests.",
      "A voice agent must not act on sound from its own PC, and it must ask before a risky action.",
    ],
    features: [
      ["Dictation", "It types your words in all applications."],
      ["Screen agent", "It clicks and types for you."],
      ["Safety gate", "It checks the name of a control before it clicks."],
      ["Your model", "You select the model."],
    ],
    prev: { slug: "qyntra", name: "Qyntra" },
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
    points: [
      "A language model can give an old fact or an answer without evidence, and in regulated work a person must check it.",
      "I built Provenant on HydraDB and SelfGraph to check each citation, apply 50 risk rules and stop a risky answer for a person. It does not call a language model itself.",
      "It returned 0 citation errors on 500 held-out MultiHop-RAG questions.",
      "A graph helps with old facts, refusal and checked citations.",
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
    sub: "A rule-driven investigator for UK motor insurance claims, on simulated data.",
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
    points: [
      "Insurers must find fraud in motor claims, but real claim data is private.",
      "I built a simulator with 240,000 UK motor claims, seven fraud types and real STATS19 collision data.",
      "On its simulated 2024 test set, a LightGBM model reached a PR-AUC of 0.902, against 0.709 for 13 rules.",
    ],
    features: [
      ["Simulator", "It makes claims with seven fraud types."],
      ["Model", "LightGBM ranks the claims."],
      ["Rules", "13 rules give a baseline."],
      ["Verifier", "It rejects findings that the evidence does not support."],
    ],
    prev: { slug: "provenant", name: "Provenant" },
    next: { slug: "apex", name: "Apex" },
  },

  apex: {
    name: "Apex",
    kicker: "Local AI workstation · 2026",
    title: "Apex",
    sub: "A coding agent that runs a 30B model on a laptop with a 6 GB graphics card and 16 GB of RAM.",
    img: "/clips/apex-code.webp",
    clip: "apex-code",
    caption: "One real run on the laptop, not sped up; cuts are labelled.",
    imgWidth: 1280,
    imgHeight: 800,
    imgAlt: "Apex asks to change calc.py and shows the diff with Approve and Refuse buttons.",
    cta: [
      { label: "Source →", href: "https://github.com/vaibhav4046/mipmoe", primary: true },
      { label: "All benchmarks →", href: "https://github.com/vaibhav4046/mipmoe/blob/main/docs/BENCHMARKS.md" },
    ],
    meta: [
      ["Year", "2026"],
      ["Stack", "Python · llama.cpp with one patch · CUDA"],
      ["Laptop", "RTX 3050 6 GB · i5-12450HX · 16 GB RAM · Windows 11"],
    ],
    points: [
      "A coding agent usually needs a cloud model, a subscription and your files on another computer.",
      "Apex runs Cascade-3 30B at 2 bits, with no experts removed, on one laptop.",
      "The agent works in one folder and asks you before it changes a file.",
    ],
    sections: [
      ["What failed", [
        ["DFlash2 drafter", "Slower on the 30B model: 30.6 tokens a second with 4 drafted tokens and 21.4 with 7, against 44.7 without it."],
        ["AVX-VNNI library", "No gain on the processor: 45.5 tokens a second, against 45.9 without it."],
      ]],
      ["What changed", [
        ["Prompt batch of 1024", "Reading a prompt of about 3,000 tokens went from 339 to 900 tokens a second."],
        ["Experts locked in RAM", "While other programs filled the memory, new text ran at 50 tokens a second locked, against 27 unlocked."],
      ]],
      ["How it was measured", [
        ["Benchmark medians", "Each speed is a median of 3 runs on this laptop in a 32K window. New text: 45 to 49 tokens a second on a cool laptop, 43 on a warm one."],
        ["Long context", "In a 120K-token window it found 9 of 9 hidden facts (3 runs)."],
        ["Result files", '<a href="https://github.com/vaibhav4046/mipmoe/blob/main/benchmarks/results/new_text_drafter.json" target="_blank" rel="noopener">new_text_drafter.json</a> · <a href="https://github.com/vaibhav4046/mipmoe/blob/main/benchmarks/results/prompt_read.json" target="_blank" rel="noopener">prompt_read.json</a> · <a href="https://github.com/vaibhav4046/mipmoe/blob/main/benchmarks/results/memory_lock.json" target="_blank" rel="noopener">memory_lock.json</a> · <a href="https://github.com/vaibhav4046/mipmoe/blob/main/benchmarks/results/filled_context.json" target="_blank" rel="noopener">filled_context.json</a>'],
      ]],
    ],
    prev: { slug: "claimscope", name: "ClaimScope" },
    next: { slug: "reqkeeper", name: "ReqKeeper" },
  },

  reqkeeper: {
    name: "ReqKeeper",
    kicker: "Agent payments with human approval · 2026",
    title: "ReqKeeper",
    sub: "An agent proposes a payment on the Sepolia test network. Approval is a command-line step.",
    img: "/og.png",
    figure: "<figure class=\"work-figure flow\" aria-label=\"How ReqKeeper works\">\n              <ol class=\"flow-steps\">\n                <li><b>An agent proposes a payment</b><span>over MCP</span></li>\n                <li><b>A person approves it</b><span>a command-line step</span></li>\n                <li><b>The payment settles</b><span>on the Sepolia test network</span></li>\n              </ol>\n            </figure>",
    cta: [
      { label: "Live site →", href: "https://reqkeeper.vercel.app", primary: true },
      { label: "Source →", href: "https://github.com/vaibhav4046/reqkeeper" },
    ],
    meta: [
      ["Year", "2026"],
      ["Stack", "TypeScript · MCP · SQLite"],
      ["Network", "Sepolia test network"],
    ],
    points: [
      "An agent that pays on its own can send money that no person checked.",
      "I built an MCP server and a console where an agent proposes a payment.",
      "38 testnet settlements, made before the approval gate; approval is now a command-line step.",
    ],
    features: [
      ["Human approval", "A person approves the payment plan with a command."],
      ["Calldata check", "The transaction bytes are decoded and verified as a separate step."],
      ["Receipt check", "Settlement is decided by an independently read receipt and the fee-proxy event for the same transaction and amount."],
    ],
    prev: { slug: "apex", name: "Apex" },
    next: { slug: "polira", name: "Polira" },
  },

  polira: {
    name: "Polira",
    kicker: "Accessibility checks for AI coding agents · 2026",
    title: "Polira",
    sub: "An MCP server that runs automated checks for part of WCAG 2.2 AA on a page an agent built.",
    img: "/img/polira.webp",
    imgWidth: 1280,
    imgHeight: 800,
    imgAlt: "The Polira site: your agent builds the page, Polira checks it and tells it what to fix.",
    cta: [
      { label: "Live site →", href: "https://slopgate-ten.vercel.app", primary: true },
      { label: "Source →", href: "https://github.com/vaibhav4046/slopgate" },
    ],
    meta: [
      ["Year", "2026"],
      ["Stack", "Python · FastAPI · MCP · axe-core"],
      ["Status", "Live"],
    ],
    points: [
      "Small coding models build pages that people with disabilities cannot use.",
      "Polira gives a coding agent a design direction, runs automated checks for part of WCAG 2.2 AA and returns exact fixes.",
      "On 24 new requests, 0 to 2 of the pages built with Polira had a serious axe-core failure; a plain axe loop did as well.",
    ],
    features: [
      ["Design brief", "One art direction for each request, before the agent builds."],
      ["Check and fix", "The agent applies the returned fixes and checks again."],
      ["Hear the page", "A readout that approximates what a screen reader says."],
    ],
    prev: { slug: "reqkeeper", name: "ReqKeeper" },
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
function hasClip(slug) { return fs.existsSync(path.join(ROOT, "clips", slug + ".mp4")); }
function clipLayers(slug, w, h, alt, eager) {
  return `<img src="/clips/${slug}.webp" alt="${alt}" width="${w}" height="${h}" loading="${eager ? "eager" : "lazy"}" decoding="async" />`;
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
  "Apex": "agents tools", "ReqKeeper": "agents tools", "Stay": "wins voice apps", "Last Light": "memory", "STILL": "agents tools",
  "Leverage": "wins agents", "XACT": "tools", "Lacuna": "memory agents",
  "QueueProof": "wins memory", "skillister": "tools agents", "FinalTab": "apps", 
  "HydraSentry": "wins agents", "Kodro": "apps",
  "Own Wiki": "memory apps", "DRIP": "agents apps", "Continuity": "memory agents",
  "Keystone": "tools", "PitchCraft": "agents", "RecallOps Cortex": "agents", 
  "Praxon": "agents tools", "Satonic": "apps", "RecallOS": "memory", 
  "Qyntra": "memory", "Cogniloop": "apps",
  "Blue Moon": "voice apps", "Provenant": "agents memory tools", "ClaimScope": "apps", "Yuzu": "wins agents", "Koda": "agents", "sounds-right": "apps",
  "MedReviewAI": "memory apps", "MCP Marketplace": "tools", "The Film Theory Vault": "apps",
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
    : p.logoCover ? '<img class="cat-logo" src="/img/logos/projects/' + p.logoCover + '" alt="" width="128" height="128" loading="lazy" decoding="async" />'
    : hasClip(coverSlug(p)) ? clipLayers(coverSlug(p), 1280, 800, "", false)
    : '<img src="/img/cards/' + coverSlug(p) + coverExt(p) + '" alt="" width="900" height="563" loading="lazy" decoding="async" />';

  // The cover sits beside the name and the description it illustrates, so it is
  // decorative in context and announcing it again would only add noise.
  return `        <article class="cat-card reveal${index === 0 ? " cat-lead" : ""}" data-project="${coverSlug(p)}" data-groups="${groupsOf(p)}" data-search="${searchText(p)}">
          <div class="cat-media${p.textCover ? " cat-media-signal" : ""}"${hasClip(coverSlug(p)) ? ' data-clip="/clips/' + coverSlug(p) + '.mp4"' : ""}${p.diagram ? ' data-kind="diagram"' : ""}>
            ${cover}
            <a class="cat-media-link" href="${nameHref}"${external} tabindex="-1" aria-hidden="true"></a>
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

function buildArchive() {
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
    desc: "Projects by Vaibhav Lalwani with public code: LLM applications, agents, retrieval and full-stack apps.",
    canonical: "/work",
    ogImage: "/og.png",
    extraLD: ld,
  });

  page += `
  <main id="main" tabindex="-1">
    <nav class="breadcrumb wrap" aria-label="Breadcrumb">
      <a href="/">Home</a>
      <span class="sep">/</span>
      <span class="here">Work</span>
    </nav>

    <section class="section wrap" aria-labelledby="archive-heading">
      <div class="section-head">
        <h1 class="section-title" id="archive-heading">All <span class="em">projects</span></h1>
        <p class="section-lede">${ARCHIVE.length} projects with public code. The five main ones come first. ${ARCHIVE.filter(function (p) { return p.slug; }).length} projects have a case study. The others link to a demo, release or repository.</p>
      </div>

${renderFilterBar()}
      <div class="catalog" aria-label="Project catalogue">
${cards}
      </div>

      <a class="btn" href="/#work"><span class="arrow" aria-hidden="true">←</span> <span>Back to selected work</span></a>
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

function renderPoints(points) {
  var items = points
    .map(function (t) { return `          <li>${t}</li>`; })
    .join("\n");
  return `        <ul class="bullet-list">\n${items}\n        </ul>`;
}

function renderFeatures(heading, features) {
  var items = features
    .map(function (f) {
      return `          <li><b>${f[0]}</b><span>${f[1]}</span></li>`;
    })
    .join("\n");
  return `        <h2>${heading}</h2>\n        <ul class="feature-list">\n${items}\n        </ul>`;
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
  var clip = d.clip || slug;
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
  <main id="main" tabindex="-1" data-project="${slug}">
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
${d.figure ? "      " + d.figure + "\n" : `      <figure class="detail-figure"${hasClip(clip) ? ' data-clip="/clips/' + clip + '.mp4" data-autoplay' : ""}>
        <picture>
          <source srcset="${webp}" type="image/webp" />
          <img src="${d.img}" alt="${d.imgAlt}" width="${d.imgWidth}" height="${d.imgHeight}" loading="eager" decoding="async" />
        </picture>${hasClip(clip) ? '\n        <video class="clip-video" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" disablepictureinpicture disableremoteplayback width="' + d.imgWidth + '" height="' + d.imgHeight + '"></video>' : ""}
      </figure>${d.caption ? '\n      <p class="detail-caption">' + d.caption + "</p>" : ""}
`}    </header>

    <section class="section wrap">
      <div class="detail-grid">
        <aside class="detail-aside">
${renderMeta(d.meta)}
        </aside>
        <div class="prose">
${renderPoints(d.points)}
${(d.sections || [["Highlights", d.features]]).map(function (s) { return renderFeatures(s[0], s[1]); }).join("\n")}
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
  var indexPath = path.join(ROOT, "index.html");
  if (RESUME) fs.writeFileSync(indexPath, fs.readFileSync(indexPath, "utf8").replace(RESUME_LINK, RESUME));
  bad += write("work.html", buildArchive());
  Object.keys(DETAILS).forEach(function (slug) {
    bad += write(path.join("work", slug + ".html"), buildDetail(slug, DETAILS[slug]));
  });
  console.log(bad ? "DONE with " + bad + " em-dashes (FIX)" : "DONE, 0 em-dashes.");
}

main();
