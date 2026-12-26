# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow"]
# ///
"""Draw the social preview card (og.png). Run: uv run scripts/build_og.py"""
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
