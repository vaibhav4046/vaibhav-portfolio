/* ============================================================
   Build the portfolio subpages from one data source:
     - /work.html          (archive, strongest first)
     - /work/<slug>.html   (per-project case studies)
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
    <a class="brand" href="/">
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
   DATA: one source of truth. Each claim was checked against the
   project repository on 28 December 2026. Strongest first.
   ============================================================ */
const GH = "https://github.com/vaibhav4046/";
const ARCHIVE = [
  {
    name: "mcp-gatekeeper", slug: "mcp-gatekeeper", tag: "Agent safety · PostgreSQL · Azure",
    desc: "A proxy between an AI agent and PostgreSQL. It checks each statement before it runs. It ran on Azure in December 2026.",
    source: GH + "mcp-gatekeeper",
  },
  {
    name: "ClaimScope", slug: "claimscope", tag: "Fraud detection · Simulated data",
    desc: "240,000 simulated UK motor claims, a fraud model, rules and an investigator that cites its evidence.",
    live: "https://claimscope-eta.vercel.app", source: GH + "claimscope",
  },
  {
    name: "Stay", slug: "stay", tag: "Voice AI · Winner",
    desc: "A voice app for adults with ADHD. It gives one small first step and waits while you think. It is not a doctor.",
    live: "https://stay-two-swart.vercel.app/app/today", source: GH + "stay",
  },
  {
    name: "Apex", slug: "apex", tag: "Local AI · Coding agent", textCover: ["New text, warm laptop, 6 GB GPU", "43 tok/s"],
    desc: "A local app and coding agent that runs a 30B model, compressed to 2 bits, on a laptop with a 6 GB graphics card.",
    source: GH + "mipmoe",
  },
  {
    name: "ReqKeeper", slug: "reqkeeper", tag: "Agent payments · MCP", logoCover: "reqkeeper.svg",
    desc: "An agent proposes a payment and a person approves it. It runs on the Sepolia test network only.",
    live: "https://reqkeeper.vercel.app", source: GH + "reqkeeper",
  },
  {
    name: "Provenant", slug: "provenant", tag: "Retrieval · Evals · MCP", logoCover: "../repos/provenant.png",
    desc: "An MCP server that checks the citations in an AI answer and stops a risky answer for a person.",
    live: "https://provenant-theta.vercel.app", source: GH + "provenant",
  },
  {
    name: "QueueProof", slug: "queueproof", tag: "Retrieval · Work queue",
    desc: "It ranks work from many tools with fixed rules and shows the source record for each task. Tested on simulated records.",
    live: "https://queueproof.vercel.app", source: GH + "queueproof",
  },
  {
    name: "Polira", slug: "polira", tag: "Accessibility · MCP",
    desc: "An MCP server for coding agents. It runs automated checks for part of WCAG 2.2 AA and returns exact fixes.",
    live: "https://slopgate-ten.vercel.app", source: GH + "slopgate",
  },
  {
    name: "Leverage", slug: "leverage", tag: "Agents · Second place",
    desc: "It gives small coding tasks to cheaper models and accepts the work only when the repository tests pass.",
    live: "https://useleverage.vercel.app", source: GH + "leverage",
  },
  {
    name: "Lacuna", slug: "lacuna", tag: "Agent memory · HydraDB",
    desc: "Memory for AI agents. It shows what is true now, what changed, which sources disagree and where the evidence is.",
    live: "https://lacuna-five.vercel.app", source: GH + "lacuna",
  },
  {
    name: "Blue Moon", slug: "blue-moon", tag: "Windows voice agent · Rust",
    desc: "A voice agent for Windows, written in Rust. It types your words and does tasks, with speech recognition on your PC.",
    live: "https://windfall-nine.vercel.app/", source: GH + "bluemoon",
  },
  {
    name: "Kodro", slug: "kodro", tag: "Simulation · MSc project",
    desc: "An offline studio for robot design. You build a robot, program it and watch it move in a 3D world.",
    live: "https://vaibhav4046.github.io/kodro/", source: GH + "kodro",
  },
  {
    name: "XACT", tag: "Evals · Release gate",
    desc: "It turns one bad AI answer into a regression test, so you see if the error returns.",
    live: "https://vaibhav4046.github.io/xact/", source: GH + "xact",
  },
  {
    name: "FinalTab", tag: "Payments · Test network",
    desc: "A model reads a receipt, fixed rules split it and signed payments settle it. Test money only, on Base Sepolia.",
    live: "https://finaltab.vercel.app", source: GH + "finaltab",
  },
  {
    name: "Keystone", tag: "Code review · Graph",
    desc: "A code review tool on the GitLab Orbit graph. It shows what a change affects. Built for the GitLab Transcend hackathon.",
    live: "https://vaibhav4046.github.io/keystone/", source: GH + "keystone",
  },
  {
    name: "Yuzu", tag: "Agent commerce · Judges' Pick",
    desc: "A market where AI agents hire other agents for credits, not money. Signed receipts record each action. Judges' Pick, SharedOS 2026.",
    live: "https://yuzu-market.vercel.app/", source: GH + "yuzu",
  },
  {
    name: "HydraSentry", slug: "hydrasentry", textCover: ["HydraDB Build Blitz", "Winner"], tag: "Agent security · Winner",
    desc: "A prototype that blocks a forged refund approval planted in the memory of an agent. The demo uses fixed test data.",
    source: GH + "hydrasentry",
  },
  {
    name: "Koda", tag: "Research agent",
    desc: "A research agent that cites its answers and keeps to a token budget. It has 17 MCP tools and 289 tests.",
    live: "https://youtu.be/BdnPPS0LXpU", liveLabel: "Watch demo", source: GH + "koda",
  },
  {
    name: "STILL", tag: "Agents · GitLab Duo",
    desc: "A demo booking site with a planted keyboard fault and a plain fallback page. A GitLab Duo agent diagnosed the fault. Simulated data.",
    live: "https://still-continuity.vercel.app", source: GH + "still",
  },
  {
    name: "skillister", tag: "Developer tools",
    desc: "A command-line tool that indexes agent skills, finds skills for a task and prints the install commands.",
    live: "https://skillister.vercel.app", source: GH + "skillister",
  },
  {
    name: "sounds-right", tag: "AI literacy · Team game",
    desc: "A game about AI literacy for ages 11 to 16. Our team built it in a hackathon, and I wrote most of the commits.",
    live: "https://sounds-right-pip.vercel.app/", source: GH + "sounds-right",
  },
  {
    name: "MedReviewAI", tag: "Medical papers · Team project",
    desc: "A team final-year project with me as lead engineer. It searches academic sources and flags quotes it cannot match to a paper.",
    live: "https://medai-deploy.vercel.app", source: GH + "MedReviewAI",
  },
  {
    name: "Qyntra", slug: "qyntra", tag: "Retrieval · Finalist",
    desc: "A wiki from your own files, shown in a 3D view. It was a finalist in Wikithon '26.",
    source: GH + "qyntra-app",
  },
  {
    name: "Own Wiki", tag: "Local AI · Windows",
    desc: "A Windows desktop app that chats with your files using a local model. It has a 3D knowledge map.",
    live: GH + "mnemosyne/releases/latest", liveLabel: "Download", source: GH + "mnemosyne",
  },
  {
    name: "PitchCraft", diagram: true, tag: "Agents · Ticket scams",
    desc: "It checks resale ticket listings for signs of a scam, with Gemini and MongoDB. The demo data is simulated.",
    source: GH + "PitchCraft-Agent",
  },
];

/* ---------- detail-page content (the case studies) ---------- */
ARCHIVE.forEach(function (p, i) {
  p.num = String(i + 1).padStart(2, "0");
});

const DETAILS = {
  "mcp-gatekeeper": {
    name: "mcp-gatekeeper",
    kicker: "Agent safety · PostgreSQL · Azure · 2026",
    title: "mcp-gatekeeper",
    sub: "A safety proxy between an AI agent and PostgreSQL. It checks each SQL statement before the database runs it.",
    img: "/img/gatekeeper.webp",
    imgWidth: 1280,
    imgHeight: 1112,
    imgAlt: "Terminal demo. The proxy blocks a DELETE that matches every row and a read of a secrets table, and it refuses a write that uses old data.",
    cta: [
      { label: "Source →", href: GH + "mcp-gatekeeper", primary: true },
      { label: "Azure record →", href: GH + "mcp-gatekeeper/blob/main/deploy/azure/README.md" },
      { label: "Proof →", href: GH + "mcp-gatekeeper/blob/main/PROOF.md" },
    ],
    meta: [
      ["Year", "2026"],
      ["Stack", "Python · PostgreSQL · MCP · Docker · Azure Container Apps"],
      ["Status", "Ran on Azure on 28 December 2026. No hosted demo."],
    ],
    points: [
      "<b>Problem.</b> An agent with SQL access can delete data, lose a race with another agent or commit half a money transfer.",
      "<b>Built.</b> An MCP server that checks each statement against role rules, row versions and limits, inside a transaction. It makes no model call.",
      "<b>Measured.</b> In 50 attack scenarios, a plain SQL tool damaged data in 44. The proxy damaged data in 0.",
      "<b>Measured.</b> It ran on Azure Container Apps and Azure PostgreSQL. A request with no token got status 401.",
    ],
    features: [
      ["Authentication", "Each HTTP request needs a secret token."],
      ["Start-up check", "The server does not start with a database role that has too much power."],
      ["Rate limit", "1,200 requests a minute by default."],
      ["Audit trail", "A hash chain shows if a record changed."],
    ],
    limits: [
      "I wrote the 50 scenarios myself, so they are not an independent test.",
      "A write that is allowed but wrong still passes.",
      "One token stands for one agent. There are no user accounts.",
      "The Azure run was one manual session. There was no load test on Azure.",
    ],
  },

  claimscope: {
    name: "ClaimScope",
    kicker: "Fraud detection · Simulated data · 2026",
    title: "ClaimScope",
    sub: "An investigation tool for UK motor insurance claims, on simulated claims.",
    img: "/img/claimscope.webp",
    imgWidth: 1600,
    imgHeight: 1000,
    imgAlt: "A ClaimScope report on a simulated claim: a referral recommendation and findings that cite evidence.",
    cta: [
      { label: "Live site →", href: "https://claimscope-eta.vercel.app/", primary: true },
      { label: "Source →", href: GH + "claimscope" },
    ],
    meta: [
      ["Year", "2026"],
      ["Stack", "Python · LightGBM · TypeScript · Next.js"],
      ["Data", "240,000 simulated claims. Real public collision data (STATS19)."],
    ],
    points: [
      "<b>Problem.</b> A claim handler has more claims than time, and a wrong fraud accusation harms a person.",
      "<b>Built.</b> A claim simulator, a fraud model, 13 rules and an investigator whose report cites its evidence. A person decides.",
      "<b>Measured.</b> On the simulated 2024 test set, LightGBM reached a PR-AUC of 0.902. The 13 rules reached 0.711.",
      "<b>Measured.</b> A PyTorch network reached 0.825 to 0.860 over five training seeds, so LightGBM stayed.",
    ],
    features: [
      ["No answer labels", "The demo builds its fraud rings without the simulated truth."],
      ["Verifier", "It rejects a finding that the evidence does not support."],
      ["Second language", "A C# service gives the same scores. It is not deployed."],
    ],
    limits: [
      "All claims are simulated. The model finds patterns that the simulator planted, so real scores would be much lower.",
      "It finds new fraud types badly: some are found less than 10% of the time.",
      "A small local language model was tried as planner. The system accepted its run on 1 of 20 claims.",
    ],
  },

  stay: {
    name: "Stay",
    kicker: "AssemblyAI Hack into Speech · Winner · 2026",
    title: "Stay",
    sub: "A voice app for adults with ADHD. You say the task that you delay. Stay gives you one small first step.",
    img: "/img/stay-app.webp",
    imgWidth: 1600,
    imgHeight: 1000,
    imgAlt: "Stay Today screen. The user delays an email to their landlord. A card gives one first step, a 10-minute timer and a Make it smaller button.",
    cta: [
      { label: "Open Stay →", href: "https://stay-two-swart.vercel.app/app/today", primary: true },
      { label: "Watch the film →", href: "https://youtu.be/a6J9K-XrTSQ" },
      { label: "Source →", href: GH + "stay" },
    ],
    meta: [
      ["Recognition", "One of 9 project winners from 112 submissions"],
      ["Year", "2026"],
      ["Stack", "Next.js · TypeScript · AssemblyAI · Groq"],
      ["Status", "Live"],
    ],
    points: [
      "<b>Problem.</b> Adults with ADHD often know the task but cannot start it.",
      "<b>Built.</b> A voice app that gives one small first step, waits through pauses and speaks first when the timer ends.",
      "<b>Measured.</b> 1,992 unit tests passed on 28 December 2026.",
      `<b>Measured.</b> On 60 new at-risk test sentences, the local safety checks missed 15. I <a href="${GH}stay#readme" target="_blank" rel="noopener">publish that result</a>.`,
      `<b>Fixed.</b> <a href="${GH}stay/pull/35" target="_blank" rel="noopener">Pull request 35</a> closed two ways to skip the crisis and medication checks. <a href="${GH}stay/pull/36" target="_blank" rel="noopener">Pull request 36</a> closed more gaps.`,
    ],
    features: [
      ["Waits through pauses", "Stay keeps your turn open when you stop to think."],
      ["Speaks first", "When a focus block ends, it asks if you started."],
      ["Safety checks", "Each message is checked for danger before a model replies."],
    ],
    limits: [
      "It is not a doctor and it is not clinically tested.",
      "The safety checks miss some messages from people at risk.",
      "The test sentences are invented and in English only.",
    ],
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
      { label: "Source →", href: GH + "mipmoe", primary: true },
      { label: "All benchmarks →", href: GH + "mipmoe/blob/main/docs/BENCHMARKS.md" },
    ],
    meta: [
      ["Year", "2026"],
      ["Stack", "Python · llama.cpp · CUDA"],
      ["Laptop", "RTX 3050 6 GB · i5-12450HX · 16 GB RAM · Windows 11"],
    ],
    points: [
      "<b>Problem.</b> A coding agent usually needs a cloud model, a subscription and your files on another computer.",
      "<b>Built.</b> A local app and agent that runs a 30B model at 2 bits, with one patch to llama.cpp. It asks before it changes a file.",
      "<b>Measured.</b> It writes new text at 43 tokens a second on a warm laptop (median of 3).",
      "<b>Measured.</b> It found 9 of 9 hidden facts in a 120K-token window (3 runs).",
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
      ["Result files", [
        ["Raw data", `<a href="${GH}mipmoe/blob/main/benchmarks/results/new_text_drafter.json" target="_blank" rel="noopener">new_text_drafter.json</a> · <a href="${GH}mipmoe/blob/main/benchmarks/results/prompt_read.json" target="_blank" rel="noopener">prompt_read.json</a> · <a href="${GH}mipmoe/blob/main/benchmarks/results/memory_lock.json" target="_blank" rel="noopener">memory_lock.json</a> · <a href="${GH}mipmoe/blob/main/benchmarks/results/filled_context.json" target="_blank" rel="noopener">filled_context.json</a>`],
      ]],
    ],
    limits: [
      "The 2-bit compression costs quality. It solved 10 of 40 hard LiveCodeBench problems.",
      "All speeds come from one laptop and change by about 20% between runs.",
    ],
  },

  reqkeeper: {
    name: "ReqKeeper",
    kicker: "Agent payments with human approval · 2026",
    title: "ReqKeeper",
    sub: "A tool server that lets an agent retry a payment request without paying again. Test network only.",
    img: "/og.png",
    figure: "<figure class=\"work-figure flow\" aria-label=\"How ReqKeeper works\">\n              <ol class=\"flow-steps\">\n                <li><b>An agent proposes a payment</b><span>over MCP</span></li>\n                <li><b>A person approves it</b><span>a command-line step</span></li>\n                <li><b>The payment settles</b><span>on the Sepolia test network</span></li>\n              </ol>\n            </figure>",
    cta: [
      { label: "Live site →", href: "https://reqkeeper.vercel.app", primary: true },
      { label: "Source →", href: GH + "reqkeeper" },
    ],
    meta: [
      ["Year", "2026"],
      ["Stack", "TypeScript · MCP · SQLite · Java · Spring Boot · PostgreSQL"],
      ["Network", "Sepolia test network"],
    ],
    points: [
      "<b>Problem.</b> An agent that gets no reply can send the same payment again.",
      "<b>Built.</b> An MCP server where an agent proposes a payment. No agent tool can approve it: a person does that.",
      "<b>Measured.</b> On 10 tasks, gpt-oss-20b made 5 duplicate payments with a plain pay tool and 0 with ReqKeeper.",
      "<b>Measured.</b> qwen3.8-27b made 4 duplicate payments with the plain tool and 0 with ReqKeeper.",
    ],
    features: [
      ["Human approval", "A person approves the payment plan with a command."],
      ["Receipt check", "The program reads the receipt from the chain before it calls a payment settled."],
      ["Same rule in Java", "A Spring Boot service applies it to a simulated battery."],
    ],
    limits: [
      "It uses test money and a fake payment provider for the model test.",
      "I wrote the 10 tasks. It is a regression test, not a study.",
      "The safer tools make the model read three to four times more tokens.",
    ],
  },

  provenant: {
    name: "Provenant",
    kicker: "Retrieval and evidence checks · 2026",
    title: "Provenant",
    sub: "An MCP server, command-line tool and agent skill. It checks the citations in an AI answer.",
    img: "/img/provenant.webp",
    imgWidth: 1600,
    imgHeight: 1000,
    imgAlt: "The home page of the Provenant live site.",
    cta: [
      { label: "Live site →", href: "https://provenant-theta.vercel.app/", primary: true },
      { label: "Source →", href: GH + "provenant" },
    ],
    meta: [
      ["Year", "2026"],
      ["Stack", "Python · HydraDB · MCP · PostgreSQL"],
      ["Data", "Public news articles (MultiHop-RAG)"],
    ],
    points: [
      "<b>Problem.</b> A model can give an old fact or an answer without evidence.",
      "<b>Built.</b> A graph search on HydraDB, a check of each citation and 50 risk rules that stop an answer for a person.",
      "<b>Measured.</b> On 500 held-out questions it answered 57.6% correctly and plain vector search 50.6% (lenient scoring).",
      "<b>Measured.</b> At finding evidence, plain keyword search tied it: 80.1% against 78.8%.",
      "<b>Fixed.</b> The notes tool now keeps tracing off, so note text is not uploaded unless you allow it.",
    ],
    features: [
      ["Citations", "A program checks that each citation number points to a real record."],
      ["Person in the loop", "A risky answer waits for sign-off."],
      ["Evaluation gate", "CI fails when the pgvector search or the agent gets worse."],
    ],
    limits: [
      "The halt rule raises many false alarms: 38 of 50 requests that did not need it.",
      "A citation that points to a real record does not prove that the answer is right.",
      "Plain vector search also had no citation number errors.",
    ],
  },

  queueproof: {
    name: "QueueProof",
    kicker: "Retrieval and work queue · 2026",
    title: "QueueProof",
    sub: "It answers \"what do I do first today, and why?\" with the source record beside each task.",
    img: "/img/queueproof.png",
    imgWidth: 1440,
    imgHeight: 900,
    imgAlt: "The QueueProof ask screen: a question box, four starting questions and a side menu.",
    cta: [
      { label: "Live site (sign-in needed) →", href: "https://queueproof.vercel.app", primary: true },
      { label: "Source →", href: GH + "queueproof" },
      { label: "Method →", href: "https://queueproof.vercel.app/method" },
    ],
    meta: [
      ["Year", "2026"],
      ["Stack", "Next.js · TypeScript · HydraDB · MCP · SQLite"],
      ["Data", "Simulated records in all tests"],
    ],
    points: [
      "<b>Problem.</b> Work is spread across chat, issue tracker, code host and mail, and those sources disagree.",
      "<b>Built.</b> A queue ranked by fixed rules, with cited answers. It writes to another system only after a person approves.",
      "<b>Measured.</b> 30 builds with the records in any order gave one queue.",
      "<b>Measured.</b> On 30 new questions, 20 answers had all the facts.",
    ],
    features: [
      ["Source for each task", "Each line opens the record it came from."],
      ["Visible gaps", "It says when a source did not answer."],
      ["Approval before writes", "Nothing is sent until you approve it."],
    ],
    limits: [
      "It often answers a question that it should refuse.",
      "No real HydraDB or Linear account was used in the tests.",
      "No outside user has tried it.",
    ],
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
      { label: "Source →", href: GH + "slopgate" },
    ],
    meta: [
      ["Year", "2026"],
      ["Stack", "Python · FastAPI · MCP · axe-core"],
      ["Status", "Live"],
    ],
    points: [
      "<b>Problem.</b> Small coding models build pages that people with disabilities cannot use.",
      "<b>Built.</b> An MCP server that gives a design direction, checks the page and returns exact fixes.",
      "<b>Measured.</b> On 24 new requests, 0 to 2 of the pages built with Polira had a serious axe-core failure.",
    ],
    features: [
      ["Check and fix", "The agent applies the returned fixes and checks again."],
      ["Hear the page", "A readout that approximates what a screen reader says."],
    ],
    limits: [
      "A plain axe-core loop did as well or better, at lower cost.",
      "The checks cover only part of WCAG.",
    ],
  },

  leverage: {
    name: "Leverage",
    kicker: "RocketRide × SCU Buildathon · Second place · 2026",
    title: "Leverage",
    sub: "A resource manager for AI models. Cheaper models do the tasks, and repository tests check the work.",
    img: "/img/leverage.png",
    imgWidth: 1440,
    imgHeight: 900,
    imgAlt: "Leverage Mission Control with five workers and their completed tasks.",
    cta: [
      { label: "Live site →", href: "https://useleverage.vercel.app", primary: true },
      { label: "Source →", href: GH + "leverage" },
      { label: "Organiser's results →", href: "https://news.rocketride.ai/mission-17/" },
    ],
    meta: [
      ["Recognition", "Second place, RocketRide × SCU Buildathon"],
      ["Year", "2026"],
      ["Stack", "Next.js · TypeScript · MCP · RocketRide"],
      ["Status", "Live. CI runs 99 tests."],
    ],
    points: [
      "<b>Problem.</b> A top model costs a lot for simple code, and a rate limit loses your context.",
      "<b>Built.</b> It splits a goal into tested tasks and gives each task to a cheaper model. A checkpoint survives a failed worker.",
    ],
    features: [
      ["Tests decide", "A task is complete when the test runner passes."],
      ["Auction for each task", "Models compete on fit, past success and cost."],
    ],
    limits: ["Workers write to a scratch copy. You copy the files back yourself."],
  },

  lacuna: {
    name: "Lacuna",
    kicker: "Hack Hydra 2026 · Memory and context retrieval",
    title: "Lacuna",
    sub: "Memory for AI agents. It keeps old facts, shows disagreements and does not answer without evidence.",
    img: "/img/lacuna.png",
    imgWidth: 1200,
    imgHeight: 630,
    imgAlt: "Lacuna sorts memory into current facts, old facts, contradictions and evidence on a HydraDB graph.",
    cta: [
      { label: "Live workspace →", href: "https://lacuna-five.vercel.app", primary: true },
      { label: "Source →", href: GH + "lacuna" },
      { label: "Evidence index →", href: GH + "lacuna/blob/main/docs/EVIDENCE_INDEX.md" },
    ],
    meta: [
      ["Year", "2026"],
      ["Stack", "HydraDB · TypeScript · Node.js · MCP · Vitest"],
      ["Status", "Live. 2,408 unit tests passed on 22 December 2026."],
    ],
    points: [
      "<b>Problem.</b> Agent memory fails when facts are old, conflicting or without evidence.",
      "<b>Built.</b> A memory layer that links each claim to its source sentence. A correction links to the old fact, and the old fact stays.",
    ],
    features: [
      ["Exact sources", "Each answer links to its source sentence."],
      ["No guess", "If there is no evidence, Lacuna says so."],
    ],
    limits: ["It reads a fixed set of sentence patterns, not all English."],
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
      { label: "Source →", href: GH + "bluemoon" },
    ],
    meta: [
      ["Year", "2026"],
      ["Stack", "Rust · offline speech · MCP"],
      ["Verified", "CI runs 776 tests"],
    ],
    points: [
      "<b>Problem.</b> Windows users type and click for many small tasks.",
      "<b>Built.</b> A voice agent in Rust. It types into most applications and runs voice commands. It checks a control before it clicks.",
    ],
    features: [
      ["Offline speech", "Speech recognition runs on your computer."],
      ["Safety gate", "A risky action needs your confirmation."],
    ],
    limits: ["The program is not code-signed, so Windows can show a warning.", "It cannot control administrator windows."],
  },

  kodro: {
    name: "Kodro",
    kicker: "Offline robot design and simulation · MSc COMP702",
    title: "Kodro",
    sub: "An offline studio where you design a robot, program it and watch it work in a 3D world.",
    img: "/img/kodro.webp",
    imgWidth: 1280,
    imgHeight: 800,
    imgAlt: "Kodro test view: a Python program on the left and a robot in a 3D city on the right.",
    cta: [{ label: "Source →", href: GH + "kodro", primary: true }],
    meta: [
      ["Role", "Solo build, MSc project"],
      ["Year", "2026"],
      ["Stack", "React · Three.js · Python · Ollama"],
      ["Verified", "CI fails below 85% coverage of the Python code"],
    ],
    points: [
      "<b>Problem.</b> Robot practice usually needs hardware or a cloud service.",
      "<b>Built.</b> A desktop studio. You build a robot from parts and program it in a Python subset or with blocks.",
    ],
    features: [
      ["Robot Lab", "It calculates mass, speed and runtime from your parts."],
      ["Test worlds", "A city, a furnished room or planet terrain."],
    ],
    limits: ["Motion is kinematic. It is not a physics simulation."],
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
    cta: [{ label: "Source →", href: GH + "hydrasentry", primary: true }],
    meta: [
      ["Recognition", "HydraDB Build Blitz, Winner"],
      ["Year", "2026"],
      ["Stack", "Python · FastAPI · HydraDB · MCP · Next.js · Supabase"],
    ],
    points: [
      "<b>Problem.</b> One poisoned memory entry can change later runs of an agent.",
      "<b>Built.</b> It runs an agent with clean and poisoned context, compares them and blocks the unsafe action.",
    ],
    features: [
      ["Behaviour replay", "It compares the two runs."],
      ["Firewall gateway", "It blocks the unsafe action before the agent acts."],
    ],
    limits: ["The hosted demo uses fixed test data, not a live HydraDB."],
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
      { label: "Source →", href: GH + "qyntra-app", primary: true },
      { label: "Wikithon finalists →", href: "https://www.aivalley.io/events/wikithon-build-your-own-wikipedia-with-hydradb/projects" },
    ],
    meta: [
      ["Recognition", "Wikithon '26 Finalist"],
      ["Year", "2026"],
      ["Stack", "Next.js · Supabase · Groq · React"],
    ],
    points: [
      "<b>Problem.</b> Saved files are hard to find and use later.",
      "<b>Built.</b> A wiki from Notion, Google Drive, Gmail, GitHub or a folder, with a 3D view of the files.",
    ],
    features: [["Citations", "The model is asked to cite the files that it read."]],
    limits: ["The model reads only the start of the newest files.", "There are no automated tests."],
  },
};

/* Previous and next follow the archive order. */
const CASES = ARCHIVE.filter(function (p) { return p.slug; });
CASES.forEach(function (p, i) {
  const at = function (q) { return q ? { slug: q.slug, name: q.name } : null; };
  DETAILS[p.slug].prev = at(CASES[i - 1]);
  DETAILS[p.slug].next = at(CASES[i + 1]);
});

/* ---------- tool logos ---------- */
/* Files in img/logos/tools/. "mono" marks a black logo that is turned white in dark mode.
   A tool with no official logo file here stays as plain text. */
const TOOLS = [
  ["Python", "python"], ["TypeScript", "typescript"], ["PostgreSQL", "postgresql"], ["Azure", "azure"],
  ["Docker", "docker"], ["Next.js", "nextjs", true], ["React", "react"], ["Rust", "rust", true],
  ["SQLite", "sqlite"], ["Java", "java"], ["Spring Boot", "spring"], ["FastAPI", "fastapi"],
  ["Supabase", "supabase"], ["Three.js", "threejs", true], ["Node.js", "nodejs"], ["MCP", "mcp", true],
  ["Groq", "groq", true], ["Ollama", "ollama", true], ["AssemblyAI", "assemblyai"], ["CUDA", "nvidia"],
];
function toolChip(label) {
  const tool = TOOLS.find(function (t) { return label === t[0] || label.indexOf(t[0] + " ") === 0; });
  const icon = tool
    ? `<img class="tool-ico${tool[2] ? " mono" : ""}" src="/img/logos/tools/${tool[1]}.svg" alt="" width="14" height="14" loading="lazy" decoding="async" />`
    : "";
  return `<li>${icon}${label}</li>`;
}
/* The home page is written by hand; its tag lists get the same logos. */
function decorateTags(html) {
  return html.replace(/<ul class="tags">([\s\S]*?)<\/ul>/g, function (all, inner) {
    const labels = inner.match(/<li>[\s\S]*?<\/li>/g) || [];
    return '<ul class="tags">' + labels.map(function (li) { return toolChip(li.replace(/<[^>]+>/g, "")); }).join("") + "</ul>";
  });
}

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
function hasPoster(slug) { return fs.existsSync(path.join(ROOT, "clips", slug + ".webp")); }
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
  "mcp-gatekeeper": "agents tools", "ClaimScope": "agents apps", "Stay": "wins voice apps", "Apex": "agents tools",
  "ReqKeeper": "agents tools", "Provenant": "agents memory tools", "QueueProof": "memory apps", "Polira": "agents tools",
  "Leverage": "wins agents tools", "Lacuna": "memory agents", "Blue Moon": "voice apps", "Kodro": "apps",
  "XACT": "tools", "FinalTab": "apps", "Keystone": "tools", "Yuzu": "wins agents", "HydraSentry": "wins agents",
  "Koda": "agents", "STILL": "agents tools", "skillister": "tools agents", "sounds-right": "apps",
  "MedReviewAI": "memory apps", "Qyntra": "memory", "Own Wiki": "memory apps", "PitchCraft": "agents",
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
    : hasPoster(coverSlug(p)) ? clipLayers(coverSlug(p), 1280, 800, "", false)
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
      const value = m[0] === "Stack" ? `<ul class="tags">${m[1].split(" · ").map(toolChip).join("")}</ul>` : m[1];
      return `        <dl class="meta-block"><dt>${m[0]}</dt><dd>${value}</dd></dl>`;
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
        <h2>Limits</h2>
${renderPoints(d.limits)}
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
  let home = decorateTags(fs.readFileSync(indexPath, "utf8"));
  if (RESUME) home = home.replace(RESUME_LINK, RESUME);
  fs.writeFileSync(indexPath, home);
  bad += write("work.html", buildArchive());
  Object.keys(DETAILS).forEach(function (slug) {
    bad += write(path.join("work", slug + ".html"), buildDetail(slug, DETAILS[slug]));
  });
  console.log(bad ? "DONE with " + bad + " em-dashes (FIX)" : "DONE, 0 em-dashes.");
}

main();
