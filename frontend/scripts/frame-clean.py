# -*- coding: utf-8 -*-
"""Knock out the near-white backdrop left inside the frame-ribbon artwork."""
from pathlib import Path

import numpy as np
from PIL import Image

p = Path(
    r"D:\OneDrive\文档\deepseek-harness\default-workspace\JWC\JWC-develop\frontend\public\assets\decorative\dunhuang\frame-ribbon.webp"
)
img = Image.open(p).convert("RGBA")
a = np.array(img).astype(np.int16)
rgb, alpha = a[..., :3], a[..., 3].astype(np.float32)

mn = rgb.min(axis=2).astype(np.float32)
# 0 at <=232 (cream / art), 1 at >=246 (paper white)
k = np.clip((mn - 232.0) / 14.0, 0.0, 1.0)
alpha = alpha * (1.0 - k)

out = img.copy()
out.putalpha(Image.fromarray(alpha.clip(0, 255).astype(np.uint8), mode="L"))
out.save(p, "WEBP", quality=88, method=6)
print("saved", p.stat().st_size // 1024, "KB")
