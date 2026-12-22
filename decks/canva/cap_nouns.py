#!/usr/bin/env python3
"""Capitalize every noun in the on-slide text of the standard decks (decks/canva/<key>.json), in place:
title, lead, bullets, example items and table cells. Speaker's notes and sample letters are left as written.
Nouns are found with spaCy (en_core_web_sm): NOUN and PROPN tokens get a capital first letter.
Usage: python3 decks/canva/cap_nouns.py [key ...]"""
import json, re, sys
from pathlib import Path
import spacy
nlp = spacy.load("en_core_web_sm")
HERE = Path(__file__).resolve().parent
SKIP = re.compile(r"[@/]|\.com|www|^\$|\d")

def cap(text):
    if not isinstance(text, str) or not text.strip():
        return text
    doc = nlp(text); out = []; capped = set()
    for i, t in enumerate(doc):
        w = t.text
        joined = i and doc[i - 1].text == "-" and not doc[i - 1].whitespace_   # the second half of "at-fault"
        noun = t.pos_ in ("NOUN", "PROPN")
        # a word describing a noun in the same phrase counts with it ("armed forces", "medical expenses")
        mod = t.dep_ in ("compound", "amod") and t.head.pos_ in ("NOUN", "PROPN") and t.head.i > t.i and t.pos_ in ("ADJ", "NOUN", "PROPN", "VERB")
        listed = t.dep_ == "conj" and t.head.i in capped and t.pos_ in ("ADJ", "NOUN", "PROPN")   # "Medical, dental, and ..."
        if (noun or mod or listed) and not joined and w[:1].islower() and w[:1].isalpha() and not SKIP.search(w):
            w = w[0].upper() + w[1:]; capped.add(t.i)
        elif w[:1].isupper(): capped.add(t.i)
        out.append(w + t.whitespace_)
    return "".join(out)

def run(key):
    p = HERE / f"{key}.json"; d = json.loads(p.read_text(encoding="utf-8")); n = 0
    for s in d["slides"]:
        for k in ("title", "lead"):
            if s.get(k):
                new = cap(s[k]); n += new != s[k]; s[k] = new
        for k in ("bullets", "example"):
            if s.get(k):
                new = [cap(x) for x in s[k]]; n += new != s[k]; s[k] = new
        if s.get("table"):
            s["table"]["head"] = [cap(x) for x in s["table"]["head"]]
            s["table"]["rows"] = [[cap(c) for c in r] for r in s["table"]["rows"]]
    p.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    print(key, "slides changed:", n)

if __name__ == "__main__":
    keys = sys.argv[1:] or [p.stem for p in sorted(HERE.glob("*.json")) if p.stem not in ("canva_ids", "lessons", "transitions")]
    for k in keys: run(k)
