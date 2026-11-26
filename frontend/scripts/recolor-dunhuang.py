# -*- coding: utf-8 -*-
"""Re-key the hard-coded LZU blues across the frontend to the Dunhuang palette."""
from pathlib import Path

SRC = Path(
    r"D:\OneDrive\文档\deepseek-harness\default-workspace\JWC\JWC-develop\frontend\src"
)

REPLACEMENTS = [
    # brand blues -> deep brown / terracotta / jade
    ("#00356b", "#493c2d"),
    ("#072447", "#33291e"),
    ("#0e3a69", "#5b4a36"),
    ("#1e50a2", "#b97252"),
    ("#2b67c4", "#c98a6a"),
    ("#245b9e", "#5e8669"),
    ("#b85d42", "#b97252"),
    ("#c59a45", "#d0a560"),
    ("#eecca2", "#edd7b0"),
    ("#f8f2e6", "#f6e9d6"),
    ("#f7f4f0", "#f6e9d6"),
    ("#efeae2", "#eadbc4"),
    ("#2b2e34", "#493c2d"),
    ("#59606b", "#6b5b47"),
    ("#8b929c", "#9a8a75"),
    ("#33383f", "#4a3c2a"),
    ("#17457f", "#5b4a36"),
    ("#003057", "#33291e"),
    # rgba tints
    ("rgba(0, 53, 107", "rgba(73, 60, 45"),
    ("rgba(0, 26, 56", "rgba(73, 60, 45"),
    ("rgba(0, 18, 42", "rgba(49, 36, 22"),
    ("rgba(0, 20, 44", "rgba(58, 44, 30"),
    ("rgba(4, 22, 46", "rgba(58, 44, 30"),
    ("rgba(0, 42, 86", "rgba(73, 60, 45"),
    ("rgba(0, 36, 74", "rgba(73, 60, 45"),
    ("rgba(0, 15, 36", "rgba(49, 36, 22"),
    ("rgba(4, 20, 42", "rgba(52, 38, 24"),
]

changed = []
for path in SRC.rglob("*"):
    if path.suffix not in {".vue", ".css", ".json", ".ts"}:
        continue
    if path.name == "tokens.css":
        continue
    text = path.read_text(encoding="utf-8")
    new = text
    for old, rep in REPLACEMENTS:
        new = new.replace(old, rep)
    if new != text:
        path.write_text(new, encoding="utf-8")
        changed.append(path.name)

print("changed files:", len(changed))
for name in sorted(set(changed)):
    print(" -", name)
