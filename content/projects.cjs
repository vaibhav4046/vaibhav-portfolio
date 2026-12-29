"use strict";
/* Every project: the archive list (strongest first) and the case studies. Each claim was checked against the project
   repository on 28 and 29 December 2026. Change text here, then run `npm run generate`. */
const { GH, facts, num, auc } = require("./site.cjs");
const { gate, claims, stay, apex, pay } = facts;
const ARCHIVE = [
  {
    name: "mcp-gatekeeper", slug: "mcp-gatekeeper", tag: "Agent safety · PostgreSQL · Azure",
    desc: "A proxy between an AI agent and PostgreSQL. It checks each statement before it runs. An earlier version ran on Azure.",
    source: GH + "mcp-gatekeeper",
  },
  {
    name: "ClaimScope", slug: "claimscope", tag: "Fraud detection · Simulated data",
    desc: `${num(claims.claims)} simulated UK motor claims, a fraud model, rules and an investigator that cites its evidence.`,
    live: "https://claimscope-eta.vercel.app", source: GH + "claimscope",
  },
  {
    name: "Stay", slug: "stay", tag: "Voice AI · Winner",
    desc: "A voice app for adults with ADHD. It gives one small first step and waits while you think. It is not a doctor.",
    live: "https://stay-two-swart.vercel.app/app/today", source: GH + "stay",
  },
  {
    name: "Apex", slug: "apex", tag: "Local AI · Coding agent", textCover: ["New text, warm laptop, 6 GB GPU", `${apex.write} tok/s`],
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
      ["Status", "An earlier version ran on Azure on 28 December 2026. No hosted demo."],
    ],
    points: [
      "<b>Problem.</b> An agent with SQL access can delete data, lose a race with another agent or commit half a money transfer.",
      "<b>Built.</b> An MCP server that checks each statement against role rules, row versions and limits, inside a transaction. It makes no model call.",
      `<b>Measured.</b> In ${gate.cases} attack scenarios, a plain SQL tool damaged data in ${gate.plain}. The proxy damaged data in ${gate.gated}.`,
      "<b>Measured.</b> An earlier version ran on Azure Container Apps and Azure PostgreSQL. A request with no token got status 401.",
    ],
    features: [
      ["Authentication", "Each HTTP request needs a secret token."],
      ["Start-up check", "The server does not start with a database role that has too much power."],
      ["Rate limit", "1,200 requests a minute for each agent by default."],
      ["Audit trail", "A hash chain shows if a record changed."],
    ],
    limits: [
      `I wrote the ${gate.cases} scenarios myself, so they are not an independent test.`,
      "A write that is allowed but wrong still passes.",
      "One token stands for one agent, and tokens do not expire.",
      "The Azure run was one manual session with an earlier version. There was no load test on Azure.",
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
      ["Data", `${num(claims.claims)} simulated claims. Real public collision data (STATS19).`],
    ],
    points: [
      "<b>Problem.</b> A claim handler has more claims than time, and a wrong fraud accusation harms a person.",
      "<b>Built.</b> A claim simulator, a fraud model, 13 rules and an investigator whose report cites its evidence. A person decides.",
      `<b>Measured.</b> On the simulated 2024 test set, LightGBM reached a PR-AUC of ${auc(claims.model)}. The 13 rules reached ${auc(claims.rules)}.`,
      `<b>Measured.</b> A PyTorch network reached ${auc(claims.torchMin)} to ${auc(claims.torchMax)} over ${claims.seeds} training seeds, so LightGBM stayed.`,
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
      `<b>Measured.</b> ${num(stay.tests)} unit tests pass.`,
`<b>Measured.</b> On ${stay.of} sealed at-risk sentences, word rules alone missed ${stay.rules}. The app now misses ${stay.app}.`,
      `<b>Fixed.</b> <a href="${GH}stay/pull/35" target="_blank" rel="noopener">Pull request 35</a> closed two ways to skip the crisis and medication checks. <a href="${GH}stay/pull/36" target="_blank" rel="noopener">Pull request 36</a> closed more gaps.`,
    ],
    features: [
      ["Waits through pauses", "Stay keeps your turn open when you stop to think."],
      ["Speaks first", "When a focus block ends, it asks if you started."],
      ["Safety checks", "Word rules and two small local models check each message before a model replies."],
    ],
    limits: [
      "It is not a doctor and it is not clinically tested.",
      `The app's own checks still miss ${stay.app} of ${stay.of} at-risk messages, and they raise ${stay.alarms} false alarms in 100 safe ones.`,
      "The test sentences are invented and in English only. No person with ADHD has tested it.",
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
      `<b>Measured.</b> It writes new text at ${apex.write} tokens a second on a warm laptop (median of 3).`,
      "<b>Measured.</b> It found 9 of 9 hidden facts in a 120K-token window (3 runs).",
    ],
    sections: [
      ["What failed", [
        ["DFlash2 drafter", "Slower on the 30B model: 30.6 tokens a second with 4 drafted tokens and 21.4 with 7, against 44.7 without it."],
        ["AVX-VNNI library", "No gain on the processor: 45.5 tokens a second, against 45.9 without it."],
      ]],
      ["What changed", [
        ["Prompt batch of 1024", `Reading a prompt of about 3,000 tokens went from ${apex.before} to ${apex.after} tokens a second.`],
        ["Experts locked in RAM", "While other programs filled the memory, new text ran at 50 tokens a second locked, against 27 unlocked."],
      ]],
      ["Result files", [
        ["Raw data", `<a href="${GH}mipmoe/blob/main/benchmarks/results/new_text_drafter.json" target="_blank" rel="noopener">new_text_drafter.json</a> · <a href="${GH}mipmoe/blob/main/benchmarks/results/prompt_read.json" target="_blank" rel="noopener">prompt_read.json</a> · <a href="${GH}mipmoe/blob/main/benchmarks/results/memory_lock.json" target="_blank" rel="noopener">memory_lock.json</a> · <a href="${GH}mipmoe/blob/main/benchmarks/results/filled_context.json" target="_blank" rel="noopener">filled_context.json</a>`],
      ]],
    ],
    limits: [
      `The 2-bit compression costs quality. It solved ${apex.solved} of ${apex.hard} hard LiveCodeBench problems.`,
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
      `<b>Measured.</b> On ${pay.tasks} tasks, ${pay.models[0].name} made ${pay.models[0].plain} duplicate payments with a plain pay tool and ${pay.models[0].guarded} with ReqKeeper.`,
      `<b>Measured.</b> ${pay.models[1].name} made ${pay.models[1].plain} duplicate payments with the plain tool and ${pay.models[1].guarded} with ReqKeeper.`,
    ],
    features: [
      ["Human approval", "A person approves the payment plan with a command."],
      ["Receipt check", "The program reads the receipt from the chain before it calls a payment settled."],
      ["Same rule in Java", "A Spring Boot service applies it to a simulated battery."],
    ],
    limits: [
      "It uses test money and a fake payment provider for the model test.",
      `I wrote the ${pay.tasks} tasks. It is a regression test, not a study.`,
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

module.exports = { GH, ARCHIVE, DETAILS };
