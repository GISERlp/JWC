# -*- coding: utf-8 -*-
"""Re-key the blue pigments of the rule strips to the Dunhuang palette."""
from pathlib import Path

import numpy as np
from PIL import Image

DIR = Path(
    r"D:\OneDrive\文档\deepseek-harness\default-workspace\JWC\JWC-develop\frontend\public\assets\decorative\dunhuang\rules"
)

DARK = np.array([73, 60, 45], dtype=np.float32)      # 深褐
JADE = np.array([94, 134, 105], dtype=np.float32)    # 青玉
GOLD = np.array([208, 165, 96], dtype=np.float32)    # 金


def duotone(rgb: np.ndarray) -> np.ndarray:
    lum = (0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]) / 255.0
    lum = np.clip(lum, 0, 1)[..., None]
    low = DARK + (JADE - DARK) * (lum / 0.55).clip(0, 1)
    high = JADE + (GOLD - JADE) * ((lum - 0.55) / 0.45).clip(0, 1)
    return np.where(lum < 0.55, low, high)


for p in sorted(DIR.glob("*.webp")):
    im = Image.open(p).convert("RGBA")
    a = np.asarray(im).astype(np.float32)
    rgb, alpha = a[..., :3], a[..., 3]

    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    blue = (b > r * 1.12) & (b > g * 1.12) & (alpha > 8)
    if not blue.any():
        print("skip", p.name)
        continue

    soft = blue.astype(np.float32)
    # 轻微膨胀，避免蓝边残留
    for _ in range(2):
        soft = np.maximum.reduce(
            [
                soft,
                np.roll(soft, 1, axis=0),
                np.roll(soft, -1, axis=0),
                np.roll(soft, 1, axis=1),
                np.roll(soft, -1, axis=1),
            ]
        )
    soft = (soft[..., None] * 0.92)

    target = duotone(rgb)
    out = rgb * (1 - soft) + target * soft
    res = np.concatenate([out, a[..., 3:]], axis=2).clip(0, 255).astype(np.uint8)
    Image.fromarray(res, "RGBA").save(p, "WEBP", quality=88, method=6)
    print("recolored", p.name, p.stat().st_size // 1024, "KB")
