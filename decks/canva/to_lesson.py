#!/usr/bin/env python3
"""Make the course's lesson decks from the standard-template decks (decks/canva/<key>.json).

A lesson deck (decks/<lesson>/: NN.webp, text.json, notes.json, deck.json, read by decks/build_decks.py) holds the
key slides of a day. decks/canva/lessons.json names, for each lesson, the source pages it takes, in lesson order:
  { "<lesson>": { "title": "...", "pages": [["<std key>", <source page>], ...] }, ... }
Every standard-template slide made from a listed page goes in (a page split over two slides gives both), with its
speaker's notes, its title, its text and its section (the slide's kicker). The slide pictures are rendered from
canva/<key>.html (the same page that was imported into Canva) at 1280×720. A deck with no section pages of its own gets a
topic divider before each new topic there (build_canva.expand), so a slide's picture is the page expand() puts it on,
not page n: each picture is checked against its page's title (data-label), and deck.json keeps the page as "pages".

Run:  python3 decks/canva/to_lesson.py [lesson ...]      then  python3 decks/build_decks.py
"""
import html
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_canva import expand  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
CANVA = ROOT / "decks" / "canva"
RENDER = Path(tempfile.gettempdir()) / "cs-std-render"
HANDOUT = {k: f"/handouts/std-{k}.pdf" for k in ("ln1", "ln2", "lv1", "lv2", "lv3", "hs1", "hs2", "hs3", "hs4", "hs5", "settlement", "closing")}


def render(key):
    out = RENDER / key
    if not out.exists() or not any(out.glob("s*.png")):
        out.mkdir(parents=True, exist_ok=True)
        subprocess.run(["python3", str(CANVA / "build_canva.py"), key], check=True, stdout=subprocess.DEVNULL)
        env = dict(os.environ, NODE_PATH=subprocess.run(["npm", "root", "-g"], capture_output=True, text=True).stdout.strip())
        subprocess.run(["node", str(CANVA / "check_canva.cjs"), key, str(out)], check=False, env=env)
    return out


def page_labels(key):
    """The title (data-label) of each page of canva/<key>.html, in order."""
    doc = (ROOT / "canva" / f"{key}.html").read_text(encoding="utf-8")
    return [html.unescape(m) for m in re.findall(r'<section [^>]*?data-label="([^"]*)"', doc)]


def text_of(s):
    lines = [s["title"]]
    for k in ("lead",):
        if s.get(k): lines.append(s[k])
    for k in ("bullets", "example", "letter"):
        lines += s.get(k) or []
    if s.get("table"):
        lines.append(" | ".join(s["table"]["head"]))
        lines += [" | ".join(r) for r in s["table"]["rows"]]
    return "\n".join(lines)


def build(lesson, spec):
    folder = ROOT / "decks" / lesson
    folder.mkdir(exist_ok=True)
    for f in folder.glob("*.webp"):
        f.unlink()
    decks, slides, where, labels = {}, [], {}, {}
    for key, page in spec["pages"]:
        if key not in decks:
            decks[key] = json.loads((CANVA / f"{key}.json").read_text(encoding="utf-8"))
            # each slide's page in canva/<key>.html (after the topic dividers build_canva adds)
            where[key] = {id(x): p for p, x in enumerate(expand(decks[key]))}
            labels[key] = page_labels(key)
        for i, s in enumerate(decks[key]["slides"]):
            if s.get("src") == [key, page] and s.get("type", "content") != "cover":
                slides.append((key, i, s))
    texts, notes, titles, sources, sections, pages = [], [], [], [], [], []
    for n, (key, i, s) in enumerate(slides, start=1):
        p = where[key][id(s)]
        if p >= len(labels[key]) or labels[key][p] != s["title"]:
            sys.exit(f"{lesson} slide {n}: canva/{key}.html page {p + 1} is not \"{s['title']}\": rebuild it (build_canva.py {key})")
        png = render(key) / f"s{p + 1:03d}.png"
        pages.append(p + 1)
        Image.open(png).convert("RGB").resize((1280, 720), Image.LANCZOS).save(folder / f"{n:02d}.webp", "WEBP", quality=86)
        texts.append(text_of(s)); notes.append(s.get("notes", "")); titles.append(s["title"])
        sources.append({"src": key, "n": s["src"][1]})
        head = s.get("kicker") or s["title"]
        if sections and sections[-1][2] == head:
            sections[-1][1] = n
        else:
            sections.append([n, n, head])
    (folder / "text.json").write_text(json.dumps(texts, ensure_ascii=False, indent=1), encoding="utf-8")
    (folder / "notes.json").write_text(json.dumps(notes, ensure_ascii=False, indent=1), encoding="utf-8")
    deck = {"title": spec["title"], "sections": sections, "sources": sources, "titles": titles, "pages": pages,
            "handouts": {k: HANDOUT[k] for k in decks if k in HANDOUT}}
    (folder / "deck.json").write_text(json.dumps(deck, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{lesson}: {len(slides)} slides from {', '.join(decks)}")


if __name__ == "__main__":
    lessons = json.loads((CANVA / "lessons.json").read_text(encoding="utf-8"))
    for name, spec in lessons.items():
        if len(sys.argv) < 2 or name in sys.argv[1:]:
            build(name, spec)
