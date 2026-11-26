# -*- coding: utf-8 -*-
"""Convert the four Dunhuang panel frames to tiled webp assets."""
from pathlib import Path

from PIL import Image

SRC = [
    r"C:\Users\子麝\.dsh\attachments\v1\objects\56\56f46fda20aef422c6a542a9b6e93475b620a38a3614f54db077d054f6704d8e",
    r"C:\Users\子麝\.dsh\attachments\v1\objects\67\672ebd87236ff2be0100da8d946764f41908852b0e73a55644c208251abf73aa",
    r"C:\Users\子麝\.dsh\attachments\v1\objects\e8\e800f483f86835995e9e700bc142ffa1ff74053c73c697c5d8b6bde278becd16",
    r"C:\Users\子麝\.dsh\attachments\v1\objects\95\956f430255aa9e44972d6a75a479bee3279c2f80032ff72445d581fbdab1834f",
]
OUT = Path(
    r"D:\OneDrive\文档\deepseek-harness\default-workspace\JWC\JWC-develop\frontend\public\assets\decorative\dunhuang"
)

for i, src in enumerate(SRC, start=1):
    img = Image.open(src).convert("RGB")
    w = 560
    img = img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)
    out = OUT / f"frame-tile-{i}.webp"
    img.save(out, "WEBP", quality=84, method=6)
    print(out.name, img.size, out.stat().st_size // 1024, "KB")
