# -*- coding: utf-8 -*-
"""Remove the diagonal watermarks inside the four panel frames (v2).

Interior bounds are found by walking outward from the image centre along the
middle row / column while the colour stays close to the centre colour, so the
ornate border (and its orange sand tones) is never touched.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

SRC = [
    r"C:\Users\子麝\.dsh\attachments\v1\objects\56\56f46fda20aef422c6a542a9b6e93475b620a38a3614f54db077d054f6704d8e",
    r"C:\Users\子麝\.dsh\attachments\v1\objects\67\672ebd87236ff2be0100da8d946764f41908852b0e73a55644c208251abf73aa",
    r"C:\Users\子麝\.dsh\attachments\v1\objects\e8\e800f483f86835995e9e700bc142ffa1ff74053c73c697c5d8b6bde278becd16",
    r"C:\Users\子麝\.dsh\attachments\v1\objects\95\956f430255aa9e44972d6a75a479bee3279c2f80032ff72445d581fbdab1834f",
]
OUT = Path(
    r"D:\OneDrive\文档\deepseek-harness\default-workspace\JWC\JWC-develop\frontend\public\assets\decorative\dunhuang"
)
TOL = 30


def run_bounds(line: np.ndarray, centre: int) -> tuple[int, int]:
    ref = line[centre]
    lo = centre
    while lo > 0 and np.abs(line[lo - 1] - ref).max() < TOL:
        lo -= 1
    hi = centre
    while hi < len(line) - 1 and np.abs(line[hi + 1] - ref).max() < TOL:
        hi += 1
    return lo, hi


for i, src in enumerate(SRC, start=1):
    img = Image.open(src).convert("RGB")
    w = 560
    img = img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)
    a = np.asarray(img).astype(np.int16)
    h, ww = a.shape[:2]

    cy, cx = h // 2, ww // 2
    x0, x1 = run_bounds(a[cy], cx)
    y0, y1 = run_bounds(a[:, cx], cy)

    pad = 24
    x0, y0, x1, y1 = x0 + pad, y0 + pad, x1 - pad, y1 - pad

    inner = img.crop((x0, y0, x1, y1))
    smooth = inner.filter(ImageFilter.GaussianBlur(24))

    rng = np.random.default_rng(i)
    arr = np.asarray(smooth).astype(np.float32)
    arr += rng.normal(0, 2.0, arr.shape).astype(np.float32)
    smooth = Image.fromarray(arr.clip(0, 255).astype(np.uint8))

    # rounded mask: keeps the patch away from the ornate corners
    mask = Image.new("L", smooth.size, 0)
    from PIL import ImageDraw

    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, smooth.width - 1, smooth.height - 1), radius=64, fill=255
    )
    mask = mask.filter(ImageFilter.GaussianBlur(4))

    img.paste(smooth, (x0, y0), mask)
    out = OUT / f"frame-tile-{i}.webp"
    img.save(out, "WEBP", quality=86, method=6)
    print(out.name, "inner", (x0, y0, x1, y1), out.stat().st_size // 1024, "KB")

