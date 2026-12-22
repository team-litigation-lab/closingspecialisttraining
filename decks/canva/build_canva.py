#!/usr/bin/env python3
"""Build the standard-template Canva source pages: decks/canva/<deck>.json -> canva/<deck>.html.

Every training deck is rebuilt in the design of the Lien Negotiator decks (the photo panel with the LSH logo, the
navy panel, bold white caps titles over an orange bar, the orange diagonal stripe and white wedge on the right),
with its content word for word, split over more slides where a slide was crowded. The page is imported into Canva
(Import design from URL), where it becomes an ordinary editable deck; its slides are then exported and embedded here.

Each slide in decks/canva/<deck>.json is one of:
  {"type": "cover",   "kicker", "title", "lead"}
  {"type": "section", "kicker", "title"}
  {"type": "content", "kicker", "title", and any of:
       "lead"     a paragraph under the title
       "bullets"  a list (with "numbered": true for 1, 2, 3, and "start" to carry on counting; "cols": 2 for two columns)
       "example"  an orange-edged example box (a list)
       "table"    {"head": [...], "rows": [[...], ...]}
       "letter"   a letter, one paragraph per item
       "image"    a picture from the original deck (a sample letter, form, screenshot or chart), kept as it was:
                  a path on this site, e.g. "/decks/canva/img/lv1/p12.png" (shown framed under the title, fitted to
                  the space left; with "lead" or "bullets" it sits to their right)
       "big"      a large faint number beside the text (a step's number)}
  and "notes": the speaker's notes (data-speaker-notes, which Canva keeps as presenter notes),
  and "src": [source deck key, page] (where the slide's content comes from in the original Canva deck).

Run:  python3 decks/canva/build_canva.py            (every deck)
      python3 decks/canva/build_canva.py reductions (one)
"""
import html
import re
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from icons import icon_for, svg  # noqa: E402
from concepts import DIAGRAMS, topic_of  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "decks" / "canva"
# speaker notes for the pages the builders add: the day pages' covers and the topic dividers (decks/canva/transitions.json)
TRANSITIONS = json.loads((SRC / "transitions.json").read_text(encoding="utf-8"))
OUT = ROOT / "canva"
E = lambda s: html.escape(str(s), quote=True)
SITE = "https://closingspecialisttraining.legalsupporthelp.workers.dev"

CSS = """
@import url('https://fonts.googleapis.com/css2?family=League+Spartan:wght@700;800&family=Montserrat:wght@500;600;700;800&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
body{background:#0E1124;font-family:'Montserrat',Arial,sans-serif;}
section{position:relative;width:1920px;height:1080px;overflow:hidden;background:#23293A;color:#fff;margin:0 auto 40px;}
/* the Lien Negotiator design: the photo panel with the LSH logo on the left, the navy panel, the orange diagonal
   stripe and the white wedge beside it on the right; covers and section slides: navy with the photo past the stripe */
.bg{position:absolute;left:0;top:0;width:1920px;height:1080px;display:block;}
.panel{position:absolute;left:0;top:0;width:546px;height:1080px;display:block;}
.deco{position:absolute;left:0;top:0;width:1920px;height:1080px;}
.kicker{font-size:24px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#E8955A;}
.title{font-family:'League Spartan',Arial,sans-serif;font-weight:800;text-transform:uppercase;line-height:1.05;color:#fff;letter-spacing:.005em;}
.bar{height:26px;background:#D2762B;margin:18px 0 30px;flex:none;}
/* cover and section */
.cover .wrap,.section .wrap{position:absolute;left:56px;top:250px;width:900px;}
.cover .title{font-size:112px;margin-top:14px;}
.section .title{font-size:96px;margin-top:14px;}
.cover .lead,.section .lead{font-size:40px;font-weight:600;margin-top:28px;color:#E6E8F2;}
/* content */
.content .wrap{overflow-wrap:anywhere;position:absolute;left:600px;top:44px;width:980px;bottom:48px;display:flex;flex-direction:column;}
.content .title{font-size:62px;margin-top:6px;}
.bodyc{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;padding-bottom:40px;}
.lead{font-size:42px;line-height:1.36;font-weight:600;color:#fff;}
.lead + ul,.lead + ol,.lead + .ex{margin-top:22px;padding-top:22px;border-top:4px solid #3E4560;}
ul{list-style:square outside;padding-left:40px;} ol{list-style:decimal outside;padding-left:56px;}
li{font-size:39px;line-height:1.34;font-weight:600;color:#fff;margin-bottom:24px;padding-left:6px;}
li::marker{color:#D2762B;} ol li::marker{color:#F0B27A;font-weight:800;}
ul.cols{display:grid;grid-template-columns:1fr 1fr;column-gap:50px;}
.ex{border-left:8px solid #D2762B;background:#2E3549;padding:20px 28px;}
.ex b{display:block;font-size:22px;letter-spacing:.16em;text-transform:uppercase;color:#E8955A;margin-bottom:10px;}
.ex li{font-size:35px;margin-bottom:8px;}
.big{position:absolute;right:250px;top:330px;font-weight:800;font-size:360px;line-height:1;color:#FFFFFF;opacity:.06;}
table{border-collapse:collapse;width:100%;font-size:36px;line-height:1.22;background:#fff;}
/* a table cell breaks only between words: "Statutory" stays whole and its column takes the room it needs */
th,td{overflow-wrap:normal;word-break:normal;hyphens:none;}
th{background:#F4F6F8;color:#23293A;text-align:center;padding:16px 16px;font-weight:800;border:2px solid #D2762B;}
td{padding:15px 16px;color:#2D3340;font-weight:600;border:2px solid #D2762B;text-align:center;}
td:first-child{font-weight:800;}
table.wide{font-size:30px;} table.wide th,table.wide td{padding:12px 10px;}
table.dense{font-size:26px;} table.dense th,table.dense td{padding:9px 8px;}
.letter{background:#fff;color:#2D3340;padding:28px 40px;border-top:8px solid #D2762B;}
.letter p{font-size:28px;line-height:1.45;font-weight:500;margin-bottom:12px;}
.letter p:first-child{font-weight:800;}
.imgbox{background:#fff;padding:10px;display:flex;align-items:center;justify-content:center;flex:1;min-height:340px;}
.imgbox img{max-width:100%;max-height:100%;object-fit:contain;display:block;}
.img-side{flex:1;min-height:0;display:flex;flex-direction:column;gap:18px;justify-content:flex-start;}
.img-side .lead{font-size:32px;} .img-side li{font-size:30px;}
/* visual aids: an icon badge by every title, icon cards for the key points, a numbered chip per step, an icon callout */
.head{display:flex;align-items:center;gap:26px;}
.badge{flex:none;width:104px;height:104px;border-radius:50%;background:#D2762B;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 8px rgba(210,118,43,.22);}
.head .htext{min-width:0;flex:1;}
.cards{display:flex;flex-direction:column;gap:16px;}
.card{display:flex;align-items:center;gap:24px;background:#2E3549;border-left:8px solid #D2762B;border-radius:0 18px 18px 0;padding:16px 24px;}
.card .txt{font-size:35px;line-height:1.3;font-weight:600;color:#fff;}
.chip{flex:none;width:76px;height:76px;border-radius:16px;background:#D2762B;display:flex;align-items:center;justify-content:center;
  font-family:'League Spartan',Arial,sans-serif;font-weight:800;font-size:40px;color:#fff;}
.cards .txt{flex:1;min-width:0;}
.callout{display:flex;align-items:center;gap:36px;background:#2E3549;border-radius:22px;padding:34px 40px;border-left:10px solid #D2762B;}
.callout .big-ic{flex:none;width:150px;height:150px;border-radius:50%;background:#23293A;border:4px solid #D2762B;display:flex;align-items:center;justify-content:center;}
.callout .lead{flex:1;}
.ex b{display:flex;align-items:center;gap:12px;}
.sec-ic{margin-top:46px;width:180px;height:180px;border-radius:50%;background:#D2762B;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 14px rgba(210,118,43,.22);}
/* the rationale diagram: nodes joined by arrows */
.why{display:flex;align-items:stretch;gap:12px;margin-top:30px;}
.why .node{flex:1;min-width:0;background:#F4F6F8;border-radius:16px;padding:18px 14px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;}
.why .nic{width:72px;height:72px;border-radius:50%;background:#D2762B;display:flex;align-items:center;justify-content:center;}
.why .node p{font-size:23px;line-height:1.25;font-weight:700;color:#23293A;}
.why .join{flex:none;align-self:center;font-family:'League Spartan',Arial,sans-serif;font-weight:800;font-size:54px;color:#D2762B;}
.why-k{margin-top:26px;font-size:20px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#E8955A;}
/* the topic divider (the user's pattern): the panel, a bar across the top, the section name small over the topic big,
   an orange bar beside them, and the topic's picture on the right when there is one */
.topic .tbar{position:absolute;left:600px;top:150px;width:1000px;height:22px;background:#D2762B;}
.topic .twrap{position:absolute;left:600px;top:290px;width:1060px;height:520px;display:flex;align-items:center;gap:60px;}
.topic .tvbar{flex:none;width:12px;align-self:stretch;background:#D2762B;}
.topic .ttext{flex:1;min-width:0;}
.topic .kicker{font-size:28px;letter-spacing:.2em;}
.topic .ttitle{font-family:'Montserrat',Arial,sans-serif;font-weight:600;font-size:104px;line-height:1.05;text-transform:uppercase;color:#fff;margin-top:14px;}
.topic .timg{flex:none;max-width:420px;max-height:460px;background:#fff;padding:16px;}
.topic .timg img{max-width:388px;max-height:428px;display:block;}
/* steps as a flow: the numbered cards joined by a line */
.cards.flow{position:relative;}
.cards.flow .card{position:relative;}
.cards.flow .card + .card::before{content:"";position:absolute;left:60px;top:-17px;width:6px;height:18px;background:#D2762B;}
"""


# 🌤 The light design (as the CM, EA PA and Foundational decks): content slides on white with navy type, bold League
# Spartan throughout, navy only for the title band's badge, the dividers and the cover. Long text is split into boxes.
LIGHT = """
section{font-family:'League Spartan',Arial,sans-serif !important;}
section.content{background:#F7F8FB !important;color:#1A2238 !important;}
section.content .title{color:#1A2238 !important;font-weight:800 !important;}
section.content .kicker{color:#B45309 !important;font-weight:800 !important;}
section.content .bar{background:#E8B84B !important;}
section.content p, section.content li, section.content .lead, section.content .txt{color:#1A2238 !important;font-weight:700 !important;font-family:'League Spartan',Arial,sans-serif !important;}
section.content .card{background:#FFFFFF !important;border:2px solid #E2E8F0;border-left:10px solid #D2762B !important;box-shadow:0 10px 24px -18px rgba(26,34,56,.45);}
section.content .callout{background:#FFFFFF !important;border:2px solid #E2E8F0;border-left:12px solid #D2762B !important;}
section.content .callout .big-ic{background:#FFF7ED !important;}
section.content .ex{background:#FFFBEB !important;border-left-color:#E8B84B !important;}
section.content .ex b{color:#B45309 !important;}
section.content .why .node{background:#FFFFFF !important;border:2px solid #E2E8F0;}
section.content .why-k{color:#B45309 !important;}
section.content .big{color:rgba(26,34,56,.08) !important;}
section.content .deco polygon:first-child{fill:#1A2238 !important;}
section.content table{box-shadow:0 10px 24px -18px rgba(26,34,56,.45);}
section.content td{color:#1A2238 !important;font-weight:700;}
section.content ul li::marker, section.content ol li::marker{color:#D2762B;}
section.content .bodyc > ul, section.content .bodyc > ol, section.content .img-side > ul, section.content .img-side > ol{padding-left:0;}
section.content .bodyc > ul > li, section.content .bodyc > ol > li{list-style:none;background:#FFFFFF;border:2px solid #E2E8F0;border-left:10px solid #D2762B;border-radius:0 14px 14px 0;padding:10px 22px;margin:0 0 12px;}
section.content .bodyc > ol{counter-reset:n;} section.content .bodyc > ol > li::before{counter-increment:n;content:counter(n) ". ";color:#D2762B;font-weight:800;}
"""

# the stripe and the wedge beside it, as on the Lien Negotiator slides (navy right of the stripe)
DECO = ('<svg class="deco" viewBox="0 0 1920 1080"><polygon points="1741,346 1911,1080 1741,1080" fill="#FFFFFF"/>'
        '<polygon points="1661,0 1717,0 1966,1080 1911,1080" fill="#D2762B"/></svg>')
BRAND = SITE + "/decks/canva/brand/"


def items_html(items, numbered=False, start=1):
    """Up to 3 key points as icon cards (a numbered chip for a step); longer lists stay plain lists."""
    if len(items) > 3:
        tag = "ol" if numbered else "ul"
        st = f' start="{start}"' if numbered and start > 1 else ""
        return f"<{tag}{st}>" + "".join(f"<li>{E(b)}</li>" for b in items) + f"</{tag}>"
    used, out = set(), []
    for i, b in enumerate(items):
        if numbered:
            chip = f'<span class="chip">{start + i}</span>'
        else:
            name = icon_for(b)
            if name in used:
                name = "circle-check"
            used.add(name)
            chip = f'<span class="chip">{svg(name, 44)}</span>'
        out.append(f'<div class="card">{chip}<p class="txt">{E(b)}</p></div>')
    return f'<div class="cards{" flow" if numbered else ""}">' + "".join(out) + "</div>"


def why_html(topic):
    joiner, nodes = DIAGRAMS[topic]
    parts = []
    for i, (ic, label) in enumerate(nodes):
        if i:
            parts.append(f'<span class="join">{E(joiner)}</span>')
        parts.append(f'<div class="node"><span class="nic">{svg(ic, 40)}</span><p>{E(label)}</p></div>')
    return '<p class="why-k">How it works</p><div class="why">' + "".join(parts) + "</div>"


def has_room(s):
    """A diagram fits under short content: a paragraph of up to ~45 words, or up to two short points."""
    if any(s.get(k) for k in ("table", "letter", "image", "example")) or s.get("cols") == 2:
        return False
    w = len(str(s.get("lead", "")).split()) + sum(len(b.split()) for b in s.get("bullets") or [])
    n = len(s.get("bullets") or [])
    return w <= 45 and n <= 2 and len(s["title"].split()) <= 7


SHOWN = set()


def sentences(t):
    """A paragraph's sentences (a period, ? or ! followed by a space and a capital; not after e.g., i.e., Dr., No.)."""
    parts = re.split(r"(?<!\be\.g\.)(?<!\bi\.e\.)(?<!\bDr\.)(?<!\bNo\.)(?<!\bvs\.)(?<!\bv\.)(?<!\bIns\.)(?<!\bExch\.)(?<!\bCo\.)(?<!\bInc\.)(?<=[.!?])\s+(?=[A-Z\"“(])", str(t).strip())
    return [p for p in (x.strip() for x in parts) if p]


def segment(s):
    """Content longer than two sentences is split into boxes: a long lead becomes its sentences as cards."""
    lead = s.get("lead")
    if not lead or s.get("table") or s.get("letter") or s.get("image"):
        return s
    parts = sentences(lead)
    if len(parts) <= 2:
        return s
    s = dict(s)
    if s.get("bullets"):
        s["lead"] = parts[0]; s["bullets"] = parts[1:] + list(s["bullets"])
    else:
        s.pop("lead"); s["bullets"] = parts
    return s


def body(s):
    s = segment(s)
    topic = topic_of(s.get("kicker"), s["title"])
    key = (topic, (s.get("kicker") or "").split(" ·")[0])
    if topic in DIAGRAMS and has_room(s) and key not in SHOWN:
        SHOWN.add(key)
        inner = ""
        if s.get("lead"):
            inner += f'<p class="lead">{E(s["lead"])}</p>'
        if s.get("bullets"):
            inner += items_html(s["bullets"], s.get("numbered"), int(s.get("start") or 1))
        return inner + why_html(topic)
    out = []
    only_lead = s.get("lead") and len(s["lead"].split()) <= 50 and not any(s.get(k) for k in ("bullets", "example", "table", "letter", "image"))
    if only_lead:
        return f'<div class="callout"><span class="big-ic">{svg(icon_for(s["title"], s.get("kicker"), s["lead"]), 80, "#D2762B", 1.6)}</span><p class="lead">{E(s["lead"])}</p></div>'
    if s.get("lead"):
        out.append(f'<p class="lead">{E(s["lead"])}</p>')
    if s.get("bullets"):
        if s.get("cols") == 2:
            out.append('<ul class="cols">' + "".join(f"<li>{E(b)}</li>" for b in s["bullets"]) + "</ul>")
        elif s.get("image"):   # beside a picture, a plain list leaves the picture its room
            tag = "ol" if s.get("numbered") else "ul"
            st = f' start="{int(s["start"])}"' if s.get("numbered") and s.get("start") else ""
            out.append(f"<{tag}{st}>" + "".join(f"<li>{E(b)}</li>" for b in s["bullets"]) + f"</{tag}>")
        else:
            out.append(items_html(s["bullets"], s.get("numbered"), int(s.get("start") or 1)))
    if s.get("example"):
        out.append(f'<div class="ex"><b>{svg("bulb", 30, "#E8955A")} Example</b><ul>' + "".join(f"<li>{E(b)}</li>" for b in s["example"]) + "</ul></div>")
    if s.get("table"):
        t = s["table"]
        # as large as the slide allows: 36px for a short table, 30px for a fuller one, 26px for a dense one
        words = sum(len(str(c).split()) for r in [t["head"]] + t["rows"] for c in r) + 3 * len(t["rows"]) + (8 if len(s["title"]) > 40 else 0)
        long_cell = max(len(str(c).split()) for r in t["rows"] for c in r) > 14
        wide = ' class="dense"' if len(t["head"]) >= 5 or words > 90 or (long_cell and words > 60) else ' class="wide"' if long_cell or words > 45 else ""
        out.append(f"<table{wide}><thead><tr>" + "".join(f"<th>{E(h)}</th>" for h in t["head"]) + "</tr></thead><tbody>"
                   + "".join("<tr>" + "".join(f"<td>{E(c)}</td>" for c in r) + "</tr>" for r in t["rows"]) + "</tbody></table>")
    if s.get("letter"):
        out.append('<div class="letter">' + "".join(f"<p>{E(p)}</p>" for p in s["letter"]) + "</div>")
    if s.get("image"):
        img = f'<div class="imgbox"><img src="{E(SITE + s["image"])}" alt="{E(s["title"])}"></div>'
        return f'<div class="img-side">{"".join(out)}{img}</div>' if out else img
    return "".join(out)


PANELS = ["panel.jpg", "panel-scales.jpg", "panel-office.jpg"]


def page(s, deck, logo, panel="panel.jpg"):
    kind = s.get("type", "content")
    attrs = f'data-document-role="page" data-label="{E(s["title"])}" data-speaker-notes="{E(s.get("notes", ""))}"'
    if kind == "topic" or (kind == "section" and not re.search(r"thank you", s["title"], re.I)):
        kick = s.get("kicker", "")
        if re.match(r"(part|section|module|chapter|lesson|step)\s*(\d+|one|two|three|four|five|six|seven|eight|nine|ten)$", kick.strip(), re.I) or not kick.strip():   # no numbering on a divider
            kick = deck.get("topic_kicker", re.sub(r"\s*(Training|Day\s*\d+)\b", "", deck["title"]).split(" ·")[0].strip())
        s = dict(s, kicker=kick)
        img = f'<div class="timg"><img src="{E(SITE + s["image"])}" alt="{E(s["title"])}"></div>' if s.get("image") else ""
        return (f'<section class="topic" {attrs}><img class="panel" src="{BRAND}{panel}" alt="Legal Support Help">{DECO}<div class="tbar"></div>'
                f'<div class="twrap"><div class="tvbar"></div><div class="ttext"><p class="kicker">{E(s.get("kicker", ""))}</p>'
                f'<h2 class="ttitle">{E(s["title"])}</h2></div>{img}</div></section>')
    if kind in ("cover", "section"):
        lead = f'<p class="lead">{E(s["lead"])}</p>' if s.get("lead") else ""
        return (f'<section class="{kind}" {attrs}><img class="bg" src="{BRAND}cover.jpg" alt="">'
                f'<div class="wrap"><p class="kicker">{E(s.get("kicker", ""))}</p><h1 class="title">{E(s["title"])}</h1>{lead}'
                f'<div class="sec-ic">{svg(icon_for(s["title"], s.get("lead"), default="book-2"), 104)}</div></div></section>')
    big = f'<div class="big">{E(s["big"])}</div>' if s.get("big") else ""
    cls = "content has-big" if s.get("big") else "content"
    if s.get("image") and not (s.get("lead") or s.get("bullets") or s.get("example") or s.get("table") or s.get("letter")):
        cls += " img-only"
    ic = svg(icon_for(s["title"], s.get("kicker")), 58)
    return (f'<section class="{cls}" {attrs}><img class="panel" src="{BRAND}{panel}" alt="Legal Support Help">{DECO}{big}'
            f'<div class="wrap"><div class="head"><span class="badge">{ic}</span><div class="htext"><p class="kicker">{E(s.get("kicker", ""))}</p><h2 class="title">{E(s["title"])}</h2></div></div><div class="bar"></div>'
            f'<div class="bodyc">{body(s)}</div></div></section>')


def topic_notes(topic, first):
    """What the trainer says on a topic divider: the note written for this topic where it leads into this slide, else
    for the topic, else a plain line."""
    t = TRANSITIONS["topics"]
    return t.get(f"{topic} > {first}") or t.get(topic) or f"Next, {topic}."


def expand(deck):
    """The deck's pages in the order canva/<deck>.html has them: its own slides, and, in a deck that has no section pages
    of its own, a topic divider before each new topic. A divider has no entry in the deck's slides, so page n of the
    HTML is not slide n of the JSON: decks/canva/to_lesson.py finds each slide's page here (the same object)."""
    slides, last_k, prev, seen = [], None, None, set()
    # a deck that has its own section pages keeps them as its dividers; one without gets a divider per new topic
    own = any(x.get("type") == "section" and not re.search(r"thank you", x["title"], re.I) for x in deck["slides"])
    for s in deck["slides"]:
        k = (s.get("kicker") or "").split(" ·")[0]
        if not own and s.get("type", "content") == "content" and k and k != last_k and k not in seen and (prev or {}).get("type", "content") == "content" \
                and not re.search(r"^day \d|table of contents|course outline", k + " " + s["title"], re.I):
            # a divider for each new topic (the user's pattern), unless one is already there
            slides.append({"type": "topic", "kicker": deck.get("topic_kicker", re.sub(r"\s*(Training|Day\s*\d+)\b", "", deck["title"]).split(" ·")[0].strip()),
                           "title": k, "notes": topic_notes(k, s["title"]), "src": s.get("src")})
        seen.add(k)
        if s.get("type") in ("section", "topic"):
            last_k = (s.get("title") or "").split(" ·")[0]
        else:
            last_k = k or last_k
        slides.append(s); prev = s
    return slides


def build(path):
    deck = json.loads(path.read_text(encoding="utf-8"))
    logo = deck.get("logo", "https://closingspecialisttraining.legalsupporthelp.workers.dev/js/lsh-logo-dark.png")
    SHOWN.clear()
    pages, sec, last = [], 0, None
    slides = expand(deck)
    for s in slides:
        k = s.get("kicker") or ""
        if s.get("type") == "section" or (k and k.split(" ·")[0] != last):
            sec += 1
            last = k.split(" ·")[0]
        t = topic_of(s["title"]) or topic_of(s.get("kicker")) or topic_of(s.get("lead"), " ".join(s.get("bullets") or [])) or topic_of(deck["title"])
        pic = f"topic-{t}.jpg" if t and (SRC / "brand" / f"topic-{t}.jpg").exists() else PANELS[sec % len(PANELS)]
        pages.append(page(s, deck, logo, pic))
    count = len(pages)
    pages = "\n".join(pages)
    doc = (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{E(deck["title"])}</title>'
           f"<style>{CSS}{LIGHT}</style></head><body>\n{pages}\n</body></html>\n")
    OUT.mkdir(exist_ok=True)
    (OUT / f'{deck["id"]}.html').write_text(doc, encoding="utf-8")
    print(f'built canva/{deck["id"]}.html: {count} slides')


if __name__ == "__main__":
    names = sys.argv[1:]
    for p in sorted(SRC.glob("*.json")):
        if p.stem in ("canva_ids", "lessons", "transitions"):
            continue
        if not names or p.stem in names:
            build(p)
