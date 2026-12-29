"use strict";
/* The facts that the website and the GitHub profile share. Change them here, then run `npm run generate`:
   it writes index.html, work.html, work/*.html and profile/ (the profile repository copies profile/ from main). */
const facts = require("../data/facts.json"); // written by scripts/refresh.mjs from the project repositories
const GH = "https://github.com/vaibhav4046/";
const { gate, claims, stay, apex, pay, prs } = facts;
const auc = (n) => n.toFixed(3);
const num = (n) => n.toLocaleString("en-GB");
const day = new Date(facts.checked + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const person = {
  name: "Vaibhav Lalwani",
  title: "Applied AI Engineer",
  headline: ["I build AI agents.", "Then I try to break them."],
  email: "lalwanivaibhav079@gmail.com",
  site: "https://vaibhavlalwani.vercel.app",
  github: "https://github.com/vaibhav4046",
  linkedin: "https://www.linkedin.com/in/vaibhav-lalwani",
  now: "I finish an MSc in Advanced Data Science and AI at the University of Liverpool in January 2027.",
  want: "I want a graduate or junior AI, software or data job in the UK from February 2027.",
  visa: "I need Skilled Worker sponsorship.",
  visaMore: "My Student visa is valid to 31 May 2027. An employer pays no Immigration Skills Charge when I switch inside the UK.",
  intro: "MSc student in Liverpool. I want graduate AI, software or data work from February 2027.",
  visaSource: "https://www.gov.uk/uk-visa-sponsorship-employers/immigration-skills-charge",
};

/* The five lead projects. `chart` names a drawing in scripts/charts.cjs. */
const lead = [
  {
    slug: "mcp-gatekeeper", name: "mcp-gatekeeper", chart: "gate",
    line: "A checkpoint between an AI agent and a PostgreSQL database.",
    problem: "An agent with database access can delete data, leak secrets or save half of a money transfer.",
    built: "It checks every statement with fixed rules before the database sees it. No AI model decides.",
    measured: `In ${gate.cases} attacks and accidents, a plain SQL tool damaged the data in ${gate.plain}. The gatekeeper: ${gate.gated}. An earlier version ran on Azure.`,
    short: `${gate.cases} attacks: data damaged in ${gate.plain} without it, ${gate.gated} with it`,
    limit: `I wrote the ${gate.cases} cases. A wrong order that breaks no rule still passes.`,
    tools: ["Python", "PostgreSQL", "MCP", "Azure"],
    links: [["Code", GH + "mcp-gatekeeper"], ["Azure record", GH + "mcp-gatekeeper/blob/main/deploy/azure/README.md"]],
  },
  {
    slug: "claimscope", name: "ClaimScope", chart: "claims",
    line: "Finds the insurance claims worth checking first, and shows the evidence.",
    problem: "A claims handler has more claims than time. A wrong accusation hurts a real customer.",
    built: `${num(claims.claims)} simulated UK motor claims, a fraud model, 13 rules and an investigator that cites its evidence. A person decides.`,
    measured: `On the simulated 2024 test claims, LightGBM scored ${auc(claims.model)} (PR-AUC). The rules scored ${auc(claims.rules)} and PyTorch ${auc(claims.torchMin)} to ${auc(claims.torchMax)}.`,
    short: `LightGBM ${auc(claims.model)} against ${auc(claims.rules)} for rules (PR-AUC, simulated claims)`,
    limit: "I planted the fraud in simulated claims, so scores on real claims would be much lower.",
    tools: ["Python", "LightGBM", "TypeScript", "Next.js"],
    media: { img: "/clips/claimscope.webp", w: 960, h: 600, clip: "/clips/claimscope.mp4", alt: "A ClaimScope report on a simulated claim. Each finding cites its evidence." },
    links: [["Live", "https://claimscope-eta.vercel.app"], ["Code", GH + "claimscope"]],
  },
  {
    slug: "stay", name: "Stay", chart: "stay",
    line: "A voice app that helps adults with ADHD start the task they avoid.",
    problem: "People with ADHD often know the task but cannot start it. Some also write when they are in danger.",
    built: "It gives one small first step, and it checks each message for danger with word rules and two small local models before a model replies.",
    measured: `On ${stay.of} sealed at-risk sentences, word rules alone missed ${stay.rules}. The app now misses ${stay.app}. ${num(stay.tests)} unit tests pass.`,
    short: `Missed at-risk messages: ${stay.rules} of ${stay.of} with word rules, ${stay.app} now`,
    limit: `It still misses ${stay.app} in ${stay.of}. It is not a doctor, and no person with ADHD has tested it.`,
    award: "One of 9 winners from 112 projects, AssemblyAI Hack into Speech",
    tools: ["Next.js", "TypeScript", "AssemblyAI", "Groq"],
    media: { img: "/img/stay-app.webp", w: 1600, h: 1000, clip: "/clips/stay.mp4", alt: "Stay gives one first step for an email to a landlord, with a 10 minute timer." },
    links: [["Live", "https://stay-two-swart.vercel.app/app/today"], ["Code", GH + "stay"]],
  },
  {
    slug: "apex", name: "Apex", chart: "apex",
    line: "A coding agent that runs a 30B model on a laptop with a 6 GB graphics card.",
    problem: "A coding agent usually needs a cloud model, and it sends your files to another computer.",
    built: "The model is compressed to 2 bits and runs locally. The agent asks before it changes a file.",
    measured: `I tuned how it reads a prompt: ${apex.before} tokens a second became ${apex.after}. It writes ${apex.write} a second on a warm laptop.`,
    short: `Prompt reading: ${apex.before} to ${apex.after} tokens a second on a 6 GB laptop`,
    limit: `The compression costs quality. It solved ${apex.solved} of ${apex.hard} hard LiveCodeBench problems.`,
    tools: ["Python", "llama.cpp", "CUDA"],
    media: { img: "/clips/apex-code.webp", w: 1280, h: 800, clip: "/clips/apex-code.mp4", alt: "Apex asks to change calc.py and shows the change with Approve and Refuse buttons.", note: "One real run on the laptop, not sped up. Cuts are labelled." },
    links: [["Code", GH + "mipmoe"], ["All benchmarks", GH + "mipmoe/blob/main/docs/BENCHMARKS.md"]],
  },
  {
    slug: "reqkeeper", name: "ReqKeeper", chart: "pay",
    line: "Lets an AI agent retry a payment without paying again.",
    problem: "An agent sends a payment and gets no reply. It tries again, and the money goes out a second time.",
    built: "A tool server that reserves each payment before it sends it. The agent proposes, and only a person can approve.",
    measured: `On ${pay.tasks} tasks, ${pay.models[0].name} made ${pay.models[0].plain} duplicate payments with a plain tool and ${pay.models[0].guarded} with ReqKeeper. A second model made ${pay.models[1].plain} and ${pay.models[1].guarded}.`,
    short: `Duplicate payments by an AI model in ${pay.tasks} tasks: ${pay.models[0].plain} without it, ${pay.models[0].guarded} with it`,
    limit: `Test money only, I wrote the ${pay.tasks} tasks, and no company uses it yet.`,
    tools: ["TypeScript", "MCP", "Java", "SQLite"],
    links: [["Live", "https://reqkeeper.vercel.app"], ["Code", GH + "reqkeeper"]],
  },
];

/* Reader-friendly names. A new repository shows its own name until one is added here. */
const NAMES = {
  "hydra-db/selfgraph": "HydraDB SelfGraph", "argotorg/fe": "Fe compiler", "equinor/ert": "Equinor ERT", "jpype-project/jpype": "JPype",
  "CycloneDX/cyclonedx-python-lib": "OWASP CycloneDX", "KeeperHub/keeperhub": "KeeperHub", "KeeperHub/cli": "KeeperHub CLI",
};
const openSource = {
  total: prs.total, repos: Object.keys(prs.repos).length, checked: day,
  all: "https://github.com/search?q=author%3Avaibhav4046+is%3Apr+is%3Amerged+-user%3Avaibhav4046&type=pullrequests",
  counts: Object.entries(prs.repos).map(([repo, n]) => [NAMES[repo] || repo.split("/")[1], n, repo]),
  picks: [
    ["HydraDB SelfGraph", "https://github.com/hydra-db/selfgraph/pull/1574", "A citation check accepted 5.3% where the source said 3.5%. I fixed it in Python and TypeScript."],
    ["Equinor ERT", "https://github.com/equinor/ert/pull/15093", "A missing column now gives a clear error that names the column."],
    ["OWASP CycloneDX", "https://github.com/CycloneDX/cyclonedx-python-lib/pull/1081", "A missing file now raises the correct Python error."],
    ["JPype", "https://github.com/jpype-project/jpype/pull/1753", "A customizer registered while a Java class loads is no longer lost."],
  ],
};

const awards = [
  ["Winner", "Stay", "/work/stay", "AssemblyAI Hack into Speech"],
  ["Winner", "HydraSentry", "/work/hydrasentry", "HydraDB Build Blitz"],
  ["Judges' Pick", "Yuzu", "https://yuzu-market.vercel.app/", "SharedOS 2026"],
  ["Second place", "Leverage", "/work/leverage", "RocketRide × SCU Buildathon"],
  ["Finalist", "Qyntra", "/work/qyntra", "Wikithon '26"],
  ["Top 3 of 20+", "Security round", "", "HydraDB, authorised testing. I reported the findings privately."],
];

const experience = [
  ["AI Engineer (Full-Stack)", "Meta Solution Technologies", "Apr to May 2026", "Part-time, remote, London", [
    "Built a chat assistant with locked prompts and validated outputs, for students who apply to UK and US universities.",
    "Added pgvector search with reranking and citations, and a BullMQ and Redis queue for document checks.",
    "Set up Docker, GitHub Actions, Cloud Run and tracing. It went to production in 10 languages.",
  ]],
  ["Software Engineer", "RecruitPilot AI", "Jan to Apr 2026", "Part-time, remote, London", ["Built React and TypeScript features on a REST API, with code review and weekly sprints."]],
  ["AI Engineer, freelance", "20+ clients", "May 2024 to Jan 2026", "Remote", ["Delivered 20+ applications and 5 agents, each with a README, a video and a hand-off document."]],
  ["Front-End Developer, intern", "Unified Mentor", "Mar to May 2025", "Remote", ["Built React lessons, progress tracking and dashboards for an education platform."]],
  ["Coding Instructor", "Robocode UK", "Aug 2026 to now", "Liverpool", ["Teach robotics to children aged 9 to 13: 15 classes, 30+ students."]],
];

const education = [
  ["MSc Advanced Data Science and AI", "University of Liverpool", "Jan 2026 to Jan 2027", "MSc Group Project 72, Research Methods 70, MSc Project 66."],
  ["BCA, Computer Applications", "Christ University, Bengaluru", "2022 to 2025", "First Class, CGPA 7.86/10."],
];
const courses = "AWS Academy Graduate and Cloud Foundations. Microsoft (November 2025): AI on Azure, Azure Machine Learning, Natural Language Processing in Azure, Computer Vision in Azure. Google (November 2025): Introduction to AI.";

const research = {
  name: "NEXUS", kind: "Position paper, 2026",
  text: "Can a game controller run a small transformer to hide cloud gaming delay? An architecture and an analytical latency model.",
  links: [["Read the paper", "https://www.researchgate.net/publication/404525159_NEXUS_On-Controller_Transformer_Inference_and_Speculative_Edge_Execution_for_Console-Wired_Latency_Parity_in_Cloud_Gaming"], ["Archived DOI", "https://doi.org/10.5281/zenodo.20059414"]],
};

const skills = [
  ["Agents and models", ["MCP", "Claude API", "OpenAI API", "Gemini", "Groq", "Ollama", "llama.cpp", "human approval steps", "structured outputs"]],
  ["Search and evaluation", ["PyTorch", "LightGBM", "pgvector", "hybrid search", "reranking and citations", "evaluation gates in CI", "LangSmith"]],
  ["Backend and cloud", ["Python", "FastAPI", "PostgreSQL", "Supabase", "Redis", "Docker", "Azure Container Apps", "Cloud Run", "GitHub Actions"]],
  ["Web and languages", ["TypeScript", "React", "Next.js", "Node.js", "Rust", "SQL", "Playwright", "Vitest"]],
];

module.exports = { facts, day, num, auc, GH, person, lead, openSource, awards, experience, education, courses, research, skills };
