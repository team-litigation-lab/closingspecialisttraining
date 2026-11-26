#!/usr/bin/env python3
"""Build js/cs-decks.js, the course's lesson decks, from each deck's slide images and slide text.

decks/<deck>/NN.webp   one image per slide (exported from the deck, 1280x720)
decks/<deck>/text.json  the text on each slide, in order (as read from the deck)

The sections (which topic each slide belongs to) are listed in DECKS below, by slide number. Run after adding or
re-exporting a deck:  python3 decks/build_decks.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Each deck: its title, and its sections as (first slide, last slide, heading). Slide 1 is the cover.
DECKS = {
    "hi-subro": {
        "title": "Health Insurance Subrogation: the Workflow",
        # headers repeated on every slide, which aren't the slide's own title
        "skip": ["hi subro work flow", "fundamentals", "step by step guide"],
        "sections": [
            (1, 3, "Health Insurance Subrogation Training"),
            (4, 6, "The HI Subro Workflow & the Subro Checklist"),
            (7, 9, "Fundamentals: the Notice of Lien"),
            (10, 13, "Steps 1–3: Intake, Transport and the Health Insurance Information"),
            (14, 16, "Step 4: Set Up the Health Subro in the CMS"),
            (17, 23, "Step 5: The Letter of Subrogation with a Signed HIPAA"),
            (24, 24, "Step 6: Send the Letter with the HI Card"),
            (25, 27, "Step 7: Confirm Receipt & the Lien Protection Letter"),
            (28, 33, "Step 8: Review the Subro Lien"),
            (34, 35, "Step 9: Request the Final Lien"),
            (36, 38, "Letter to Bill Health Insurance & the Updated Ledger"),
            (39, 46, "The Final Subrogation Lien, Cost-Benefit Analysis & Reductions"),
            (47, 49, "The Subrogation Lien Ledger"),
            (50, 51, "Thank You"),
        ],
    },
    "liens": {
        "title": "Liens, Lien Holders & Reductions",
        "sections": [
            (1, 1, "Liens, Lien Holders & Reductions"),
            (2, 3, "What Are Liens?"),
            (4, 4, "Possible Lien Holders"),
            (5, 7, "How to Identify Liens: Health Insurance, Medicare, Medicaid & VA"),
            (8, 9, "How to Identify Liens: Workers' Compensation & Child Support"),
            (10, 12, "How to Identify Liens: Funding Companies & Prior Attorneys"),
            (13, 17, "Lien Negotiation"),
            (18, 19, "Subrogation and Reduction"),
            (20, 27, "The Eight Steps: Third-Party Payors to Close-Out"),
            (28, 34, "Medical Bill Reductions"),
        ],
    },
    "health-subro": {
        "title": "Health Subrogation: ERISA & Government Plan Liens",
        "sections": [
            (1, 6, "ERISA Liens: the Basics"),
            (7, 10, "Identifying and Confirming ERISA Liens"),
            (11, 20, "The ERISA Verification Flowchart"),
            (21, 30, "How Plans and Vendors Appear on EOBs, Liens & Letters"),
            (31, 39, "ERISA Negotiation Strategy & Escalating a Denial"),
            (40, 43, "The ERISA Workflow, Do's and Don'ts, and Roles"),
            (44, 52, "Cheat Sheets & Key Takeaways"),
            (53, 56, "Samples: Reduction Form, Final Lien & Medical Benefit"),
            (57, 66, "Medicare, Medicaid, VA & TRICARE Lien Workflows"),
            (67, 72, "Samples: TRICARE, VA Lien Discovery & the Subrogation Lien Packet"),
        ],
    },
}


def clean(raw):
    """The slide's lines, with the reader's "Page n of N." label and repeated lines taken out."""
    seen, lines = set(), []
    for line in raw.splitlines():
        line = re.sub(r"\s+", " ", line).strip()
        if not line or re.fullmatch(r"Page \d+ of \d+\.", line):
            continue
        key = line.lower()
        if key in seen:
            continue
        seen.add(key)
        lines.append(line)
    return lines


def title_of(lines, n, skip=(), section=""):
    lines = [l for l in lines if l.lower() not in skip] or lines
    if not lines:
        return section or f"Slide {n}"
    t = lines[0]
    # A cover or heading split over short lines ("THE LIEN" / "NEGOTIATOR ROLE") reads as one title.
    k = 1
    if len(t.split()) <= 3 and len(lines) > 1 and lines[1].isupper() and len(lines[1].split()) <= 4:
        t = f"{t} {lines[1]}"; k = 2
    # a short heading wrapped over two or three short lines ("After Bills Have" / "Been Submitted")
    while len(t.split()) <= 4 and k < len(lines) and k <= 2 and len(lines[k].split()) <= 4 and lines[k][:1].isupper() and not t.endswith((".", ":", "?")):
        t = f"{t} {lines[k]}"; k += 1
    return t[:120]


def main():
    out = {}
    for deck, spec in DECKS.items():
        folder = ROOT / "decks" / deck
        texts = json.loads((folder / "text.json").read_text(encoding="utf-8"))
        images = sorted(folder.glob("*.webp"))
        if len(images) != len(texts):
            raise SystemExit(f"{deck}: {len(images)} images but {len(texts)} slide texts")
        slides = []
        for n, raw in enumerate(texts, start=1):
            lines = clean(raw)
            sec = next((h for a, b, h in spec["sections"] if a <= n <= b), "")
            skip = [x.lower() for x in spec.get("skip", [])]
            kept = [l for l in lines if l.lower() not in skip]
            title = title_of(kept, n, (), sec) if kept else (sec or f"Slide {n}")
            used = 0
            while used < len(kept) and title.startswith(" ".join(kept[:used + 1])):
                used += 1
            text = kept[used:] if used else kept
            slides.append({"n": n, "img": f"/decks/{deck}/{n:02d}.webp", "title": title, "section": sec, "text": text})
        out[deck] = {"title": spec["title"], "slides": slides}
    js = ("/* GENERATED by decks/build_decks.py from decks/<deck>/NN.webp and decks/<deck>/text.json. Do not edit by hand.\n"
          "   CS_DECKS: deck id -> its title and slides ({ n, img, title, section, text }), shown by a \"slides\" module. */\n"
          "window.CS_DECKS = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")
    (ROOT / "js" / "cs-decks.js").write_text(js, encoding="utf-8")
    print("built js/cs-decks.js:", ", ".join(f"{k} ({len(v['slides'])} slides)" for k, v in out.items()))


if __name__ == "__main__":
    main()
