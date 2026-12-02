#!/usr/bin/env python3
"""Crop each sample-document picture used by the standard decks down to the document itself (no original slide
background, title or logo), from the full-slide exports in decks/canva/img/<key>/pNN.png (1600x900).
Boxes (1920x1080 page coordinates) come from docboxes.json; pages whose document was cleaned (Van Law Firm and real
names replaced) get the cleaned image pasted over the document first (CLEAN: key/page -> (file, element box)).
Writes decks/canva/img/<key>/pNN.png in place (the full-slide originals are kept as pNN.full.png).
Usage: python3 crop_docs.py docboxes.json cleandir"""
import json, sys, shutil
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent
boxes = json.load(open(sys.argv[1])); clean = Path(sys.argv[2])
CLEAN = {("lv2", 9): ("lv2p09-letter-fixed.png", (674.757, 66.365, 794.01, 955.461)),
         ("lv2", 13): ("lv2p13-fixed.png", (64.167, 176.891, 1273.989, 875.867)),
         ("lv2", 26): ("lv2p26-fixed.png", (25.71, 215.186, 1415.03, 649.627)),
         ("hs1", 31): ("hs1p31-fixed.png", (712.448, 200.803, 681.419, 822.753)),
         ("hs3", 19): ("hs3p19-fixed.png", (960, 163.872, 696.05, 859.124)),
         ("hs3", 22): ("hs3p22-fixed.png", (216.414, 372.644, 994.782, 599.356)),
         ("hs3", 30): ("hs3p30-fixed.png", (778.957, 356.239, 694.568, 659.839)),
         ("hs3", 32): ("hs3p32-fixed.png", (716.83, 351.618, 678.761, 703.212)),
         ("hs3", 36): ("hs3p36-fixed.png", (752.411, 226.766, 826.18, 713.878)),
         ("hs3", 40): ("hs3p40-fixed.png", (737.004, 316.312, 818.64, 630.353))}
MASK = {("ln2", 67): (930, 40, 1895, 452), ("ln2", 68): (930, 40, 1895, 452)}  # the slide title, painted out
S = 2  # work at 3200x1800 so the pasted clean copies keep their detail
for key, pages in boxes.items():
    for p, (l, t, r, b) in pages.items():
        p = int(p); src = HERE / "img" / key / f"p{p:02d}.png"; full = src.with_name(f"p{p:02d}.full.png")
        if not full.exists(): shutil.copy(src, full)
        im = Image.open(full).convert("RGB").resize((1920 * S, 1080 * S), Image.LANCZOS)
        if (key, p) in CLEAN:
            f, (el, et, ew, eh) = CLEAN[(key, p)]
            c = Image.open(clean / f).convert("RGB").resize((round(ew * S), round(eh * S)), Image.LANCZOS)
            im.paste(c, (round(el * S), round(et * S)))
            l, t, r, b = min(l, el), min(t, et), max(r, el + ew), max(b, et + eh)
        if (key, p) in MASK:
            from PIL import ImageDraw
            ml, mt, mr, mb = MASK[(key, p)]; col = im.getpixel((round((ml - 12) * S), round((mt + 20) * S)))
            ImageDraw.Draw(im).rectangle((ml * S, mt * S, mr * S, mb * S), fill=col)
        pad = 18
        box = (max(0, round((l - pad) * S)), max(0, round((t - pad) * S)), min(1920 * S, round((r + pad) * S)), min(1080 * S, round((b + pad) * S)))
        out = im.crop(box)
        if out.width > 2000: out = out.resize((2000, round(out.height * 2000 / out.width)), Image.LANCZOS)
        out.save(src); print(key, p, out.size)
