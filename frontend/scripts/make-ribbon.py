# -*- coding: utf-8 -*-
"""Replace the section-title ribbon with the properly cropped banner asset."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC = r"C:\Users\子麝\.dsh\attachments\v1\objects\cf\cf33a6296cdfe096c50279ad33b3cd9c2051e87ca5081823a66e9a53601d8bc5"
OUT = Path(
    r"D:\OneDrive\文档\deepseek-harness\default-workspace\JWC\JWC-develop\frontend\public\assets\decorative\dunhuang\frame-ribbon.webp"
)

img = Image.open(SRC).convert("RGB")
w = 900
img = img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)

# flood fill the white backdrop from the four edges so the cream interior stays
filled = img.copy()
KEY = (255, 0, 255)
w0, h0 = filled.size
seeds = [(2, 2), (w0 - 3, 2), (2, h0 - 3), (w0 - 3, h0 - 3), (w0 // 2, 2), (w0 // 2, h0 - 3)]
for pt in seeds:
    ImageDraw.floodfill(filled, pt, KEY, thresh=36)

arr = np.array(filled).astype(np.int16)
mask_bg = (arr[..., 0] > 240) & (arr[..., 1] < 40) & (arr[..., 2] > 240)

alpha = np.where(mask_bg, 0, 255).astype(np.uint8)
a_img = Image.fromarray(alpha, mode="L").filter(ImageFilter.MinFilter(3))
a_img = a_img.filter(ImageFilter.GaussianBlur(0.6))

out = Image.merge("RGBA", (*img.split(), a_img))
out.save(OUT, "WEBP", quality=88, method=6)
print("saved", out.size, OUT.stat().st_size // 1024, "KB", "ratio", round(out.width / out.height, 3))
