"""把水彩蓝玫瑰从白底上抠出来，输出透明 PNG 图标。

思路：从四角做洪水填充（阈值），只清掉「连到边缘的白底」，
保留花瓣内部那些白色描边与高光；再对 alpha 边缘轻微羽化。
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
SRC = HERE / "out" / "flower-src.jpg"
DST = HERE.parent / "public" / "assets" / "decorative" / "notice-flower.png"

KEY = (255, 0, 255)

img = Image.open(SRC).convert("RGB")
w, h = img.size

# 1) 从四角与四条边的中点洪水填充背景
filled = img.copy()
seed_points = [
    (0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1),
    (w // 2, 0), (w // 2, h - 1), (0, h // 2), (w - 1, h // 2),
]
for pt in seed_points:
    px = filled.getpixel(pt)
    if px == KEY:
        continue
    ImageDraw.floodfill(filled, pt, KEY, thresh=42)

arr = np.array(filled)
mask_bg = np.all(arr == np.array(KEY), axis=2)

alpha = np.where(mask_bg, 0, 255).astype(np.uint8)
# 收边：先腐蚀 1px 去掉贴着白底的那圈半透明白，再轻微羽化
a_img = Image.fromarray(alpha, mode="L").filter(ImageFilter.MinFilter(3))
a_img = a_img.filter(ImageFilter.GaussianBlur(0.7))
alpha = np.array(a_img)
# 抬一下对比，避免边缘发灰
alpha = np.clip((alpha.astype(np.int32) - 24) * 255 // 200, 0, 255).astype(np.uint8)

# 保留原始颜色，仅替换 alpha
out = Image.fromarray(np.array(img), mode="RGB").convert("RGBA")
out.putalpha(Image.fromarray(alpha, mode="L"))

# 2) 按 alpha 裁到内容框，留 4% 余量
bbox = out.split()[3].getbbox()
if bbox:
    pad = int(max(bbox[2] - bbox[0], bbox[3] - bbox[1]) * 0.04)
    bbox = (
        max(0, bbox[0] - pad),
        max(0, bbox[1] - pad),
        min(w, bbox[2] + pad),
        min(h, bbox[3] + pad),
    )
    out = out.crop(bbox)

# 3) 缩放到 160×160（显示 20px，留 8x 余量）
out = out.resize((160, 160), Image.LANCZOS)
DST.parent.mkdir(parents=True, exist_ok=True)
out.save(DST, optimize=True)

# 4) 预览图：分别贴在白底 / 深蓝底上，确认没有白边残留
preview = Image.new("RGB", (360, 180), (255, 255, 255))
preview.paste(out, (10, 10), out)
dark = Image.new("RGB", (160, 160), (0, 38, 78))
dark.paste(out, (0, 0), out)
preview.paste(dark, (190, 10))
preview.save(HERE / "out" / "flower-preview.png")

print(f"saved {DST} ({DST.stat().st_size} bytes), crop={bbox}")
