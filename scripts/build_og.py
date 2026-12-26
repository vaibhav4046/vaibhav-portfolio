# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow"]
# ///
"""Draw the social preview card and the ReqKeeper diagram. Run: uv run scripts/build_og.py"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]


def font(size, weight):
    face = ImageFont.truetype(str(ROOT / "fonts" / "archivo.woff2"), size)
    face.set_variation_by_name(weight)
    return face


card = Image.new("RGB", (1200, 630), "#000000")
draw = ImageDraw.Draw(card)
draw.rectangle((60, 60, 1152, 582), fill="#7ab2ff")
draw.rectangle((44, 44, 1136, 566), fill="#0b0b0b", outline="#ffffff", width=3)
draw.text((92, 88), "Vaibhav Lalwani  ·  Applied AI Engineer", font=font(30, "Bold"), fill="#7ab2ff")
for i, line in enumerate(("I build LLM agents", "and retrieval systems,", "and I measure them.")):
    draw.text((88, 158 + i * 92), line, font=font(80, "ExtraBold"), fill="#ffffff")
draw.text((92, 462), "Liverpool, UK  ·  Full-time from February 2027", font=font(30, "Medium"), fill="#d6d6d2")
draw.text((92, 504), "Needs Skilled Worker sponsorship", font=font(30, "Medium"), fill="#d6d6d2")
card.save(ROOT / "og.png", optimize=True)

# ReqKeeper: the flow only. Its live console states a guarantee that the current code does not meet, so no screenshot.
flow = Image.new("RGB", (1280, 800), "#0b0b0b")
draw = ImageDraw.Draw(flow)
for i, step in enumerate(("Agent proposes", "Person approves", "Sepolia test network")):
    top = 70 + i * 250
    draw.rectangle((190, top, 1090, top + 160), outline="#ffffff", width=4)
    draw.text((640, top + 80), step, font=font(64, "Bold"), fill="#ffffff", anchor="mm")
    if i < 2:
        draw.line((640, top + 160, 640, top + 222), fill="#7ab2ff", width=8)
        draw.polygon(((616, top + 218), (664, top + 218), (640, top + 250)), fill="#7ab2ff")
flow.save(ROOT / "img" / "reqkeeper-flow.png", optimize=True)
