"""Build one Canva source page per lesson topic of the course: canva/day<N>-<module>.html.

The course (js/cs-course.js) shows its lessons by topic: each "slides" module lists its slides in pick, a slide
number of its own lesson deck or "deck#n" from another one (Day 3's Medicare gathers the Liens, HI and ERISA decks'
Medicare slides). Each page holds exactly those slides, behind a cover naming the day and the topic, so each topic
can be imported into Canva as one editable presentation. The lesson decks' slides come from decks/canva/lessons.json
(slide n of a lesson deck here is slide n of the same deck on the site).
Run:  python3 decks/canva/build_lesson_canva.py
"""
import json
import re
import subprocess
from pathlib import Path

import build_canva as B

SRC = Path(__file__).resolve().parent
ROOT = SRC.parent.parent
OUT = SRC / "lesson"


def course_modules():
    """Every lesson module of the course, in order: {day, id, title, deck, pick}."""
    js = ("global.window={};require(%r);console.log(JSON.stringify(window.LN_COURSE.days.flatMap((d)=>d.modules"
          ".filter((m)=>m.kind==='slides').map((m)=>({day:d.day,id:m.id,title:m.title,deck:m.deck,pick:m.pick||null,"
          "course:window.LN_COURSE.title})))))"
          % str(ROOT / "js" / "cs-course.js"))
    return json.loads(subprocess.run(["node", "-e", js], check=True, capture_output=True, text=True).stdout)


def lesson_slides():
    """Each lesson deck's slides, in the order the site shows them."""
    lessons = json.loads((SRC / "lessons.json").read_text(encoding="utf-8"))
    out, cache = {}, {}
    for lesson, spec in lessons.items():
        slides = []
        for key, page in spec["pages"]:
            if key not in cache:
                cache[key] = json.loads((SRC / f"{key}.json").read_text(encoding="utf-8"))
            slides += [s for s in cache[key]["slides"] if s.get("src") == [key, page] and s.get("type", "content") != "cover"]
        out[lesson] = {"slides": slides, "footer": cache[spec["pages"][0][0]].get("footer", "")}
    return out


def main():
    OUT.mkdir(exist_ok=True)
    decks = lesson_slides()
    for f in list(OUT.glob("*.json")) + list((ROOT / "canva").glob("lesson-*.html")) + list((ROOT / "canva").glob("day[0-9]-*.html")):
        f.unlink()   # (the pages of an earlier layout)
    for m in course_modules():
        own = decks[m["deck"]]["slides"]
        refs = m["pick"] or list(range(1, len(own) + 1))
        slides = []
        for r in refs:
            hit = re.match(r"^([a-z0-9-]+)#(\d+)$", str(r))
            deck, n = (hit.group(1), int(hit.group(2))) if hit else (m["deck"], int(r))
            slides.append(decks[deck]["slides"][n - 1])
        slides = [s for s in slides if not re.match(r"thank you\b", s.get("title", ""), re.I)]
        label = f"{m['course']} · Day {m['day']}"   # the course's own name, as the site shows it
        cover = {"type": "cover", "kicker": label, "title": m["title"], "src": slides[0]["src"], "notes": B.TRANSITIONS["covers"].get(m["id"], "")}
        page = f"day{m['day']}-{m['id']}"
        deck = {"id": page, "title": f"Day {m['day']} · {m['title']}", "footer": decks[m["deck"]]["footer"], "slides": [cover] + slides}
        p = OUT / f"{page}.json"
        p.write_text(json.dumps(deck, ensure_ascii=False, indent=1), encoding="utf-8")
        B.build(p)


if __name__ == "__main__":
    main()
