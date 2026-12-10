"""Build one Canva source page per training lesson deck: canva/lesson-<lesson>.html.

Each page holds exactly the slides the lesson shows (decks/canva/lessons.json), behind a cover with the
lesson's title, so the lesson can be imported into Canva as one editable presentation.
Run:  python3 decks/canva/build_lesson_canva.py
"""
import json
import re
from pathlib import Path

import build_canva as B

SRC = Path(__file__).resolve().parent
OUT = SRC / "lesson"
COURSE = SRC.parent.parent / "js" / "cs-course.js"


def deck_days():
    """Each lesson deck's day in the Closing Specialist course (js/cs-course.js), so the cover and footer name it."""
    text, out = COURSE.read_text(encoding="utf-8"), {}
    parts = re.split(r"\n\s*day:\s*(\d+),", text)
    for n, body in zip(parts[1::2], parts[2::2]):
        for deck in re.findall(r'kind: "slides"[^\n]*?deck: "([a-z0-9-]+)"', body):
            out.setdefault(deck, int(n))
    return out


def main():
    OUT.mkdir(exist_ok=True)
    lessons = json.loads((SRC / "lessons.json").read_text(encoding="utf-8"))
    days = deck_days()
    for lesson, spec in lessons.items():
        decks, slides = {}, []
        for key, page in spec["pages"]:
            if key not in decks:
                decks[key] = json.loads((SRC / f"{key}.json").read_text(encoding="utf-8"))
            slides += [s for s in decks[key]["slides"] if s.get("src") == [key, page] and s.get("type", "content") != "cover"]
        first = decks[spec["pages"][0][0]]
        day = days.get(lesson)
        label = f"Closing Specialist Training · Day {day}" if day else "Closing Specialist Training"
        cover = {"type": "cover", "kicker": label, "title": spec["title"], "src": slides[0]["src"], "notes": ""}
        deck = {"id": f"lesson-{lesson}", "title": spec["title"], "footer": first.get("footer", ""), "slides": [cover] + slides}
        p = OUT / f"{lesson}.json"
        p.write_text(json.dumps(deck, ensure_ascii=False, indent=1), encoding="utf-8")
        B.build(p)


if __name__ == "__main__":
    main()
