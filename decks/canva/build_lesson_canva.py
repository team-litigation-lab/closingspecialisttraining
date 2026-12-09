"""Build one Canva source page per training lesson deck: canva/lesson-<lesson>.html.

Each page holds exactly the slides the lesson shows (decks/canva/lessons.json), behind a cover with the
lesson's title, so the lesson can be imported into Canva as one editable presentation.
Run:  python3 decks/canva/build_lesson_canva.py
"""
import json
from pathlib import Path

import build_canva as B

SRC = Path(__file__).resolve().parent
OUT = SRC / "lesson"


def main():
    OUT.mkdir(exist_ok=True)
    lessons = json.loads((SRC / "lessons.json").read_text(encoding="utf-8"))
    for lesson, spec in lessons.items():
        decks, slides = {}, []
        for key, page in spec["pages"]:
            if key not in decks:
                decks[key] = json.loads((SRC / f"{key}.json").read_text(encoding="utf-8"))
            slides += [s for s in decks[key]["slides"] if s.get("src") == [key, page] and s.get("type", "content") != "cover"]
        first = decks[spec["pages"][0][0]]
        cover = {"type": "cover", "kicker": "Closing Specialist Training", "title": spec["title"], "src": slides[0]["src"], "notes": ""}
        deck = {"id": f"lesson-{lesson}", "title": spec["title"], "footer": first.get("footer", ""), "slides": [cover] + slides}
        p = OUT / f"{lesson}.json"
        p.write_text(json.dumps(deck, ensure_ascii=False, indent=1), encoding="utf-8")
        B.build(p)


if __name__ == "__main__":
    main()
