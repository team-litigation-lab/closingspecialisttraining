#!/usr/bin/env python3
"""Apply the LSH Canva SOP's text-density rules to the standard decks (decks/canva/<key>.json), in place.

"Keep slides visually uncluttered with light text blocks (sticking to 3 quick takeaways)"; "If a slide or page feels
packed, split it into two instead of shrinking the font." So, with every word kept:
  - a list (bullets or an example) holds at most 3 items per slide (a two-column checklist of short items, 6);
  - a paragraph over ~70 words is split at sentence ends;
  - a table holds at most 5 rows per slide (the header repeats);
  - a numbered list carries on counting on the next slide ("start");
  - the parts of one source slide are titled "Title (1 of n)", "(2 of n)", … and keep its speaker's notes.
Run after a deck changes, then build_canva.py:  python3 decks/canva/normalize.py [key ...]
"""
import copy
import json
import re
import sys
from pathlib import Path

CANVA = Path(__file__).resolve().parent
SUFFIX = re.compile(r"\s*\((\d+) of (\d+)\)\s*$")
MAX_ITEMS, MAX_COLS, MAX_ROWS, MAX_WORDS = 3, 6, 5, 70


def words(t):
    return len(str(t).split())


def split_text(t):
    """A long paragraph in parts of at most ~MAX_WORDS words, cut at sentence ends."""
    if words(t) <= MAX_WORDS + 10:
        return [t]
    sents = re.split(r"(?<=[.!?:])\s+(?=[A-Z0-9\"“(])", t)
    parts, cur = [], ""
    for s in sents:
        if cur and words(cur) + words(s) > MAX_WORDS:
            parts.append(cur.strip()); cur = s
        else:
            cur = f"{cur} {s}" if cur else s
    if cur:
        parts.append(cur.strip())
    return parts


def chunks(lst, n):
    """lst in groups of at most n, as even as can be (10 by 3: 3, 3, 2, 2; never 3, 3, 3, 1)."""
    if not lst:
        return []
    k = -(-len(lst) // n)
    size, extra = divmod(len(lst), k)
    out, i = [], 0
    for g in range(k):
        m = size + (1 if g < extra else 0)
        out.append(lst[i:i + m]); i += m
    return out


def split_slide(s):
    if s.get("type", "content") != "content":
        return [s]
    base = {k: v for k, v in s.items() if k not in ("lead", "bullets", "example", "table", "letter", "image", "big", "start")}
    out = []
    leads = split_text(s["lead"]) if s.get("lead") else []
    items_key = "bullets" if s.get("bullets") else "example" if s.get("example") else None
    items = s.get(items_key) or []
    per = MAX_COLS if s.get("cols") == 2 else MAX_ITEMS
    groups = chunks(items, per) if items else []
    if items and s.get("cols") != 2 and any(sum(words(x) for x in g) > 45 for g in groups):
        groups = chunks(items, 2) if all(sum(words(x) for x in g) <= 45 for g in chunks(items, 2)) else chunks(items, 1)
    rows = (s.get("table") or {}).get("rows") or []
    heavy = s.get("lead") and items and words(s["lead"]) + sum(words(x) for x in items) > 60 - max(0, words(s["title"]) - 6) * 3
    cells = [sum(words(c) for c in r) for r in rows]
    if not (len(leads) > 1 or len(groups) > 1 or heavy or len(rows) > MAX_ROWS or sum(cells) > 110):
        return [s]
    # the image stays on the first part when the text is short enough to sit beside it, else it gets its own slide
    if s.get("image"):
        out.append(dict(base, image=s["image"]))
    for i, l in enumerate(leads):
        part = dict(base, lead=l)
        if i == len(leads) - 1 and groups and words(l) + sum(words(x) for x in groups[0]) <= 60 - max(0, words(s["title"]) - 6) * 3:
            part[items_key] = groups.pop(0)
            if s.get("numbered"): part["numbered"] = True
        out.append(part)
    n = 1 + (len(items) - sum(len(g) for g in groups))
    for g in groups:
        part = dict(base, **{items_key: g})
        if s.get("numbered"):
            part["numbered"] = True
            if n > 1: part["start"] = n
        n += len(g)
        out.append(part)
    if s.get("table"):
        # at most MAX_ROWS rows and about 110 words of cells per slide
        per_rows = MAX_ROWS
        while per_rows > 1 and max(sum(cells[i:i + per_rows]) for i in range(0, len(rows), per_rows)) > 110:
            per_rows -= 1
        for r in chunks(rows, per_rows):
            out.append(dict(base, table={"head": s["table"]["head"], "rows": r}))
    if s.get("letter"):
        out.append(dict(base, letter=s["letter"]))
    if s.get("big") and out:
        out[0]["big"] = s["big"]
    return out


def renumber(slides):
    """Consecutive slides from one source page with the same title are numbered (1 of n) … (n of n)."""
    i = 0
    while i < len(slides):
        base = SUFFIX.sub("", slides[i]["title"])
        j = i
        while j + 1 < len(slides) and slides[j + 1].get("type", "content") == "content" and slides[i].get("type", "content") == "content" \
                and SUFFIX.sub("", slides[j + 1]["title"]) == base and slides[j + 1].get("src", [None])[0] == slides[i].get("src", [None])[0]:
            j += 1
        if j > i:
            for k in range(i, j + 1):
                slides[k]["title"] = base   # no "(n of m)": the parts of one page share its title (the user's pattern)
        else:
            slides[i]["title"] = base if SUFFIX.search(slides[i]["title"]) and not slides[i]["title"].startswith(base + " (") else slides[i]["title"]
        i = j + 1
    return slides


def normalize(key):
    p = CANVA / f"{key}.json"
    d = json.loads(p.read_text(encoding="utf-8"))
    before = len(d["slides"])
    out = []
    for s in d["slides"]:
        out += split_slide(copy.deepcopy(s))
    d["slides"] = renumber(out)
    p.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{key}: {before} → {len(d['slides'])} slides")


if __name__ == "__main__":
    keys = sys.argv[1:] or ["ln1", "ln2", "lv1", "lv2", "lv3", "hs1", "hs2", "hs3", "hs4", "hs5", "reductions", "settlement"]
    for k in keys:
        normalize(k)
