# -*- coding: utf-8 -*-
"""Trim leftover near-white margins from the frame-ribbon asset."""
from pathlib import Path

import numpy as np
from PIL import Image

p = Path(
    r"D:\OneDrive\文档\deepseek-harness\default-workspace\JWC\JWC-develop\frontend\public\assets\decorative\dunhuang\frame-ribbon.webp"
)
img = Image.open(p).convert("RGBA")
a = np.array(img)
rgb, alpha = a[..., :3].astype(np.int16), a[..., 3]

# a pixel counts as "white junk" when it is opaque and near-white
near_white = (alpha > 200) & (rgb.min(axis=2) > 243)

h, w = near_white.shape
top = 0
while top < h and near_white[top].mean() > 0.97:
    top += 1
bottom = h
while bottom > top and near_white[bottom - 1].mean() > 0.97:
    bottom -= 1
left = 0
while left < w and near_white[:, left].mean() > 0.97:
    left += 1
right = w
while right > left and near_white[:, right - 1].mean() > 0.97:
    right -= 1

print("crop", left, top, right, bottom, "of", w, h)
img.crop((left, top, right, bottom)).save(p, "WEBP", quality=88, method=6)
print("saved", p.stat().st_size // 1024, "KB")
