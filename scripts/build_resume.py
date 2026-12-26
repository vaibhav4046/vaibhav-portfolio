# /// script
# requires-python = ">=3.10"
# dependencies = ["reportlab", "matplotlib"]
# ///
# Build with: uv run scripts/build_resume.py  (matplotlib is only here for the DejaVu fonts)
import importlib.util
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "Vaibhav_Lalwani_Resume.pdf"

INK = colors.HexColor("#111111")
MUTED = colors.HexColor("#5f6368")
RULE = colors.HexColor("#d9d9d6")
ACCENT = colors.HexColor("#d94f00")
LINK = colors.HexColor("#9f3a00")

def font_dirs() -> list[Path]:
    """DejaVu lives in system fonts on Linux and inside matplotlib's data dir elsewhere."""
    dirs = [Path("/usr/share/fonts/truetype/dejavu")]
    spec = importlib.util.find_spec("matplotlib")
    if spec is not None and spec.origin:
        dirs.append(Path(spec.origin).parent / "mpl-data" / "fonts" / "ttf")
    return dirs


def font_path(filename: str) -> str:
    for directory in font_dirs():
        candidate = directory / filename
        if candidate.is_file():
            return str(candidate)
    raise FileNotFoundError(f"DejaVu font not found: {filename}")


pdfmetrics.registerFont(TTFont("DejaVu", font_path("DejaVuSans.ttf")))
pdfmetrics.registerFont(TTFont("DejaVu-Bold", font_path("DejaVuSans-Bold.ttf")))
pdfmetrics.registerFontFamily("DejaVu", normal="DejaVu", bold="DejaVu-Bold", italic="DejaVu", boldItalic="DejaVu-Bold")

styles = getSampleStyleSheet()
name_style = ParagraphStyle("Name", parent=styles["Normal"], fontName="DejaVu-Bold", fontSize=21, leading=23, textColor=INK, spaceAfter=2)
role_style = ParagraphStyle("Role", parent=styles["Normal"], fontName="DejaVu", fontSize=10, leading=12, textColor=MUTED, spaceAfter=5)
contact_style = ParagraphStyle("Contact", parent=styles["Normal"], fontName="DejaVu", fontSize=8.3, leading=10.4, textColor=MUTED, linkColor=LINK, spaceAfter=5)
availability_style = ParagraphStyle("Availability", parent=styles["Normal"], fontName="DejaVu-Bold", fontSize=8.3, leading=10.4, textColor=INK, borderColor=RULE, borderWidth=.6, borderPadding=(4, 6, 4, 6), spaceAfter=5)
section_style = ParagraphStyle("Section", parent=styles["Normal"], fontName="DejaVu-Bold", fontSize=8.2, leading=10, textColor=ACCENT, tracking=1.1, spaceBefore=4.5, spaceAfter=2.5)
body_style = ParagraphStyle("Body", parent=styles["Normal"], fontName="DejaVu", fontSize=8.8, leading=10.6, textColor=INK, alignment=TA_LEFT, spaceAfter=3, linkColor=LINK)
small_style = ParagraphStyle("Small", parent=body_style, fontSize=8.1, leading=9.55)
label_style = ParagraphStyle("Label", parent=small_style, fontName="DejaVu-Bold", textColor=MUTED)


def section(text):
    return Paragraph(text.upper(), section_style)


def role_row(title, dates, meta, bullets):
    header = Table(
        [[Paragraph(f"<b>{title}</b>", body_style), Paragraph(dates, small_style)]],
        colWidths=[143 * mm, 38 * mm],
    )
    header.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ALIGN", (1, 0), (1, 0), "RIGHT"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
    ]))
    items = [header, Paragraph(meta, small_style)]
    for bullet in bullets:
        items.append(Paragraph(f"<font color='#d94f00'>-</font>&nbsp; {bullet}", small_style))
    items.append(Spacer(1, 1.4))
    return items


doc = SimpleDocTemplate(
    str(OUTPUT),
    pagesize=A4,
    rightMargin=12 * mm,
    leftMargin=12 * mm,
    topMargin=8 * mm,
    bottomMargin=7 * mm,
    title="Vaibhav Lalwani - Applied AI Engineer (Python, LLM systems)",
    author="Vaibhav Lalwani",
    invariant=1,  # same content, same bytes, so the cache-busting hash in the site changes only with the text
)

GH = "https://github.com/vaibhav4046/"


def link(url, text):
    return f"<a href='{url}'>{text}</a>"


def para(text):
    return Paragraph(text, small_style)


def rows(pairs):
    table = Table([[para(left), para(right)] for left, right in pairs], colWidths=[143 * mm, 38 * mm])
    table.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ALIGN", (1, 0), (1, -1), "RIGHT"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 1),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
    ]))
    return table


story = [
    Paragraph("Vaibhav Lalwani", name_style),
    Paragraph("Applied AI Engineer (Python, LLM systems)", role_style),
    Paragraph(
        "Liverpool, UK | +44 7544 537860 | "
        + link("mailto:lalwanivaibhav079@gmail.com", "lalwanivaibhav079@gmail.com") + " | "
        + link("https://vaibhavlalwani.vercel.app", "vaibhavlalwani.vercel.app") + " | "
        + link("https://github.com/vaibhav4046", "github.com/vaibhav4046") + " | "
        + link("https://www.linkedin.com/in/vaibhav-lalwani", "linkedin.com/in/vaibhav-lalwani"),
        contact_style,
    ),
    Paragraph(
        "Student visa valid to 31 May 2027. Needs Skilled Worker sponsorship. The employer pays no Immigration Skills "
        "Charge. Available full time from February 2027.",
        availability_style,
    ),
    section("Summary"),
    Paragraph(
        "MSc Advanced Data Science and AI student at the University of Liverpool. I build LLM agents, retrieval systems and "
        "the services around them in Python and TypeScript, and I measure them before I make a claim.",
        body_style,
    ),
    section("Projects"),
]

projects = [
    ("Apex", "local AI workstation and coding agent (Python, llama.cpp)", [("Code", GH + "mipmoe")],
     "Runs a 30B model on a 6 GB laptop GPU. New text at 43 tok/s on a warm laptop and 45 to 49 on a cool one "
     "(RTX 3050, 16 GB RAM, 32K window, medians of 3). The 2-bit compression costs quality."),
    ("ClaimScope", "claim investigation agent (Python, TypeScript)", [("Live", "https://claimscope-eta.vercel.app"), ("Code", GH + "claimscope")],
     "240,000 simulated UK motor claims over real STATS19 collision data; the report cites its evidence. LightGBM PR-AUC "
     "0.902 against 0.709 for 13 rules on a simulated 2024 test set; this is not a real fraud rate."),
    ("ReqKeeper", "one payment per debt for AI agents (TypeScript, MCP)", [("Live", "https://reqkeeper.vercel.app"), ("Code", GH + "reqkeeper")],
     "An agent proposes, a person approves, and each debt is paid at most once. 50 processes raced to pay one invoice: "
     "1 payment, 0 duplicates (test fixture). Sepolia test network only."),
    ("Polira", "accessibility MCP server (Python, FastAPI)", [("Live", "https://slopgate-ten.vercel.app"), ("Code", GH + "slopgate")],
     "Of 24 pages from a small model asked to meet WCAG, 8 had serious failures; with Polira, 1. On 24 new requests a "
     "plain axe-core loop did as well or slightly better, at about half the cost."),
    ("Stay", "voice app for adults with ADHD (Next.js, TypeScript)", [("Live", "https://stay-two-swart.vercel.app/app/today"), ("Code", GH + "stay")],
     "One of 9 winners from 112 submissions, AssemblyAI Hack into Speech. First reply sound a median 966 ms after speech "
     "stops (24 turns, simulated speaker)."),
]
for name, tagline, links, description in projects:
    refs = " | ".join(link(url, text) for text, url in links)
    story.append(para(f"<b>{name}</b> | {tagline} &nbsp;{refs}"))
    story.append(para(description))
    story.append(Spacer(1, 1.4))
story.append(para(
    "<b>Also:</b> " + link(GH + "mcp-gatekeeper", "mcp-gatekeeper") + " (0 of 50 attack cases that I wrote corrupted data, 44 without it); "
    + link(GH + "grounding-reranker", "grounding-reranker") + " (0.908 accuracy and F1 on 55,197 VitaminC test pairs); "
    + link(GH + "provenant", "Provenant") + " (57.6% against 50.6% for vector RAG on 500 questions, a tie with reranked RAG); "
    + link(GH + "bluemoon", "Blue Moon") + " (Windows voice agent in Rust)."
))

story.append(section("Experience"))
story.extend(role_row(
    "Coding Instructor | Robocode UK", "Aug 2026 - Present", "Part-time, on-site, Liverpool, England",
    ["Teach children aged 9 to 13 to build robots: 15 classes, 30+ students; Python, Arduino, wiring, sensors."],
))
story.extend(role_row(
    "AI Engineer (Full-Stack) | Meta Solution Technologies Ltd", "Apr - May 2026", "Part-time, remote (London)",
    [
        "Built a chat assistant with locked prompts and Zod-validated outputs for a platform that helps students apply to UK and US universities.",
        "Added pgvector search with reranking and citations, a BullMQ and Redis queue, CI, hosting (GCP Cloud Run, Vercel), tracing and sign-in. The product went to production in 10 languages.",
    ],
))
story.extend(role_row(
    "Software Engineer | RecruitPilot AI", "Jan - Apr 2026", "Part-time, remote (London)",
    ["Built React and TypeScript features on a REST API, with code review and weekly sprints. The founder wrote a recommendation."],
))
story.extend(role_row(
    "AI Engineer | Freelance", "May 2024 - Jan 2026", "Remote",
    ["Delivered 20+ applications and 5 agents for 20+ clients, each with a README, a video and a hand-off document. Contacted 200+ businesses."],
))
story.extend(role_row(
    "Front-End Developer Intern | Unified Mentor", "Mar - May 2025", "Remote",
    ["Built React features on an education platform: lessons, progress and learner dashboards, on a REST API."],
))

story.extend([
    section("Open Source"),
    para(
        "<b>48 merged pull requests in 13 repositories</b> that other people own: TurboLLM 29, Podiom 3, govex 3, "
        "HydraDB SelfGraph 3, Fe 2, KeeperHub 2 (two repositories), and one each in Equinor ERT, OWASP CycloneDX, JPype, "
        "mailctl, AgentMemory and skemora."
    ),
    para(
        "In SelfGraph a citation check accepted 5.3% where the source said 3.5%. I reported it and fixed it in Python and "
        "TypeScript (" + link("https://github.com/hydra-db/selfgraph/pull/1574", "merged") + ")."
    ),
    section("Education"),
    rows([
        ("<b>MSc Advanced Data Science and AI</b> | University of Liverpool. Modules: Data Mining and Visualisation, "
         "MSc Group Project (72), Research Methods in Computer Science (70), MSc Project (66).", "Jan 2026 - Jan 2027"),
        ("<b>Bachelor of Computer Applications</b> | Christ University, Bengaluru, India. First Class, CGPA 7.86/10.", "2022 - 2025"),
    ]),
    section("Awards and Publication"),
    para(
        "Five hackathon wins: Stay (AssemblyAI), Leverage (RocketRide x SCU), QueueProof (HydraDB x Connectors), HydraSentry "
        "(HydraDB Build Blitz), Yuzu (Judges' Pick, SharedOS). Top 3 of 20+, Hack HydraDB security hackathon. Finalist, Wikithon '26."
    ),
    para(
        "<b>NEXUS</b>: on-controller Transformer inference for cloud gaming. Position and architecture paper, May 2026; analytical "
        "latency model, no prototype results. "
        + link("https://www.researchgate.net/publication/404525159_NEXUS_On-Controller_Transformer_Inference_and_Speculative_Edge_Execution_for_Console-Wired_Latency_Parity_in_Cloud_Gaming", "Version 2")
        + " | " + link("https://doi.org/10.5281/zenodo.20059414", "Version 1 DOI")
    ),
    section("Skills"),
    para("<b>Languages:</b> Python, TypeScript, JavaScript, SQL, Rust (Blue Moon). English: fluent."),
    para("<b>AI:</b> Claude and OpenAI APIs, agents, MCP servers, RAG with pgvector, eval sets, guardrails, prompt injection tests, structured outputs."),
    para("<b>Engineering:</b> FastAPI, Node.js, React, Next.js, PostgreSQL, Supabase, Redis, BullMQ, REST APIs, Zod, Docker, GitHub Actions, GCP Cloud Run, Vercel, pytest, Vitest, Playwright."),
    para(
        "<b>Certifications:</b> AWS Academy Graduate, AWS Academy Cloud Foundations; Microsoft (Nov 2025): Preparing for AI-900, "
        "NLP in Azure, Computer Vision in Azure, Azure Machine Learning, AI on Azure; Google Introduction to AI (Nov 2025)."
    ),
])

doc.build(story)
print(f"Wrote {OUTPUT}")
