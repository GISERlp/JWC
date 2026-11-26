# -*- coding: utf-8 -*-
"""Cut Dunhuang decorative elements out of the provided sheets.

- gold clouds / motifs live on pure black  -> alpha from luminance
- frames live on white                      -> alpha from edge flood fill
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(
    r"D:\OneDrive\文档\deepseek-harness\default-workspace\JWC\JWC-develop\frontend\public\assets\decorative\dunhuang"
)
OUT.mkdir(parents=True, exist_ok=True)

CLOUDS = Path(
    r"C:\Users\子麝\.dsh\attachments\v1\objects\12\12e16cc9ca5f19cddca83cee2c63ba264f2a33724eb5e66e9651066813c63330"
)
MOTIFS = Path(
    r"C:\Users\子麝\.dsh\attachments\v1\objects\f9\f9b0cba92b2ed2a22ad03b8c4cf5dabd05f568deb2e604f3ce391e839093e0cb"
)
FRAMES = Path(
    r"C:\Users\子麝\.dsh\attachments\v1\objects\97\97c0e1ee59957a65521d61b0becbe8dd3102c16bf75b75b213166d23a2b68e61"
)


def key_black(img: Image.Image, gain: float = 1.25, gamma: float = 0.92) -> Image.Image:
    """black background -> transparent, keeping the golden glow."""
    rgb = np.asarray(img.convert("RGB")).astype(np.float32) / 255.0
    lum = rgb.max(axis=2)
    alpha = np.clip((lum ** gamma) * gain, 0, 1)
    # 去掉极暗的噪点
    alpha = np.where(lum < 0.06, 0.0, alpha)
    out = np.dstack([rgb, alpha])
    return Image.fromarray((out * 255).astype(np.uint8), "RGBA")


def trim(img: Image.Image, pad: int = 6) -> Image.Image:
    bbox = img.getchannel("A").point(lambda v: 255 if v > 12 else 0).getbbox()
    if not bbox:
        return img
    l, t, r, b = bbox
    return img.crop((max(0, l - pad), max(0, t - pad), min(img.width, r + pad), min(img.height, b + pad)))


def save(img: Image.Image, name: str, width: int) -> None:
    h = round(img.height * width / img.width)
    img = img.resize((width, h), Image.LANCZOS)
    p = OUT / name
    img.save(p, "WEBP", quality=88, method=6)
    print(f"{name}: {img.size} {p.stat().st_size // 1024} KB")


clouds = Image.open(CLOUDS)
cloud_boxes = {
    "cloud-a": (300, 20, 980, 330),
    "cloud-b": (40, 590, 560, 770),
    "cloud-c": (630, 1030, 1040, 1300),
}
for name, box in cloud_boxes.items():
    save(trim(key_black(clouds.crop(box))), f"{name}.webp", 460)

motifs = Image.open(MOTIFS)
motif_boxes = {
    "apsara": (30, 40, 370, 560),
    "deer": (380, 40, 760, 530),
    "pipa": (770, 40, 1060, 470),
    "lotus": (40, 560, 340, 890),
}
for name, box in motif_boxes.items():
    save(trim(key_black(motifs.crop(box))), f"{name}.webp", 360)

# 边框：白底，从四边洪水填充去白
frames = Image.open(FRAMES).convert("RGB")
frame_box = (20, 250, 1015, 530)
fr = frames.crop(frame_box).copy()
W, H = fr.size
mask = Image.new("L", (W, H), 0)
dm = mask.load()
for x in range(W):
    dm[x, 0] = 255
    dm[x, H - 1] = 255
for y in range(H):
    dm[0, y] = 255
    dm[W - 1, y] = 255
ImageDraw.floodfill(fr, (0, 0), (255, 0, 255), thresh=26)
arr = np.asarray(fr).astype(np.int16)
bg = (arr[:, :, 0] > 245) & (arr[:, :, 1] < 12) & (arr[:, :, 2] > 245)
alpha = np.where(bg, 0, 255).astype(np.uint8)
a_img = Image.fromarray(alpha, "L").filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
rgba = Image.open(FRAMES).convert("RGB").crop(frame_box).convert("RGBA")
r, g, b, _ = rgba.split()
rgba = Image.merge("RGBA", (r, g, b, a_img.convert("L")))
save(trim(rgba), "frame-ribbon.webp", 900)
