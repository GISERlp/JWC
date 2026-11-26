# -*- coding: utf-8 -*-
"""Slice the decorative rule sheets into individual transparent strips."""
from pathlib import Path

import numpy as np
from PIL import Image

SRC = [
    Path(r"C:\Users\子麝\.dsh\attachments\v1\objects\df\df4ea7aa0a65770713a1b84448b1c838b47beb4a37f07bdad4badb0bb76e0b06"),
    Path(r"C:\Users\子麝\.dsh\attachments\v1\objects\6e\6eb01e0ac89601dcaaa54bcb48fdc3b6a48c2412601361efaceae9f493b5c0f8"),
]
OUT = Path(
    r"D:\OneDrive\文档\deepseek-harness\default-workspace\JWC\JWC-develop\frontend\public\assets\decorative\dunhuang\rules"
)
OUT.mkdir(parents=True, exist_ok=True)

for si, src in enumerate(SRC, start=1):
    img = Image.open(src).convert("RGB")
    a = np.array(img).astype(np.int16)
    # paper background is a light warm grey (~240); artwork is clearly darker / saturated
    dark = a.min(axis=2) < 185
    rows = dark.mean(axis=1) > 0.06

    bands, start = [], None
    for y, on in enumerate(rows):
        if on and start is None:
            start = y
        elif not on and start is not None:
            if y - start > 20:
                bands.append((start, y))
            start = None
    if start is not None:
        bands.append((start, len(rows)))

    for bi, (y0, y1) in enumerate(bands, start=1):
        crop = img.crop((0, y0, img.width, y1))
        ca = np.array(crop).astype(np.int16)
        dark_cols = (ca.min(axis=2) < 225).any(axis=0)
        xs = np.where(dark_cols)[0]
        if len(xs):
            crop = crop.crop((max(xs[0] - 2, 0), 0, min(xs[-1] + 3, crop.width), crop.height))

        rgba = crop.convert("RGBA")
        arr = np.array(rgba).astype(np.float32)
        rgb = arr[..., :3]
        # alpha: paper -> transparent, artwork -> opaque
        mn = rgb.min(axis=2)
        alpha = np.clip((212.0 - mn) / 18.0, 0.0, 1.0) * 255.0
        arr[..., 3] = alpha
        out = Image.fromarray(arr.clip(0, 255).astype(np.uint8), mode="RGBA")
        name = f"sheet{si}-row{bi}.webp"
        out.save(OUT / name, "WEBP", quality=90, method=6)
        print(name, out.size, (OUT / name).stat().st_size // 1024, "KB")
