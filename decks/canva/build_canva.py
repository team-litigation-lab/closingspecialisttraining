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
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "decks" / "canva"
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
table{border-collapse:collapse;width:100%;font-size:28px;background:#fff;}
th{background:#F4F6F8;color:#23293A;text-align:center;padding:14px 14px;font-weight:800;border:2px solid #D2762B;}
td{padding:13px 14px;color:#2D3340;font-weight:600;border:2px solid #D2762B;text-align:center;}
td:first-child{font-weight:800;}
table.wide{font-size:22px;} table.wide th,table.wide td{padding:10px 8px;}
.letter{background:#fff;color:#2D3340;padding:28px 40px;border-top:8px solid #D2762B;}
.letter p{font-size:28px;line-height:1.45;font-weight:500;margin-bottom:12px;}
.letter p:first-child{font-weight:800;}
.imgbox{background:#fff;padding:10px;display:flex;align-items:center;justify-content:center;flex:1;min-height:340px;}
.imgbox img{max-width:100%;max-height:100%;object-fit:contain;display:block;}
.img-side{flex:1;min-height:0;display:flex;flex-direction:column;gap:18px;justify-content:flex-start;}
.img-side .lead{font-size:32px;} .img-side li{font-size:30px;}
"""

# the stripe and the wedge beside it, as on the Lien Negotiator slides (navy right of the stripe)
DECO = ('<svg class="deco" viewBox="0 0 1920 1080"><polygon points="1741,346 1911,1080 1741,1080" fill="#FFFFFF"/>'
        '<polygon points="1661,0 1717,0 1966,1080 1911,1080" fill="#D2762B"/></svg>')
BRAND = SITE + "/decks/canva/brand/"


def body(s):
    out = []
    if s.get("lead"):
        out.append(f'<p class="lead">{E(s["lead"])}</p>')
    if s.get("bullets"):
        tag = "ol" if s.get("numbered") else "ul"
        cls = ' class="cols"' if s.get("cols") == 2 else ""
        start = f' start="{int(s["start"])}"' if s.get("numbered") and s.get("start") else ""
        out.append(f"<{tag}{cls}{start}>" + "".join(f"<li>{E(b)}</li>" for b in s["bullets"]) + f"</{tag}>")
    if s.get("example"):
        out.append('<div class="ex"><b>Example</b><ul>' + "".join(f"<li>{E(b)}</li>" for b in s["example"]) + "</ul></div>")
    if s.get("table"):
        t = s["table"]
        wide = ' class="wide"' if len(t["head"]) >= 5 or max(len(str(c).split()) for r in t["rows"] for c in r) > 14 else ""
        out.append(f"<table{wide}><thead><tr>" + "".join(f"<th>{E(h)}</th>" for h in t["head"]) + "</tr></thead><tbody>"
                   + "".join("<tr>" + "".join(f"<td>{E(c)}</td>" for c in r) + "</tr>" for r in t["rows"]) + "</tbody></table>")
    if s.get("letter"):
        out.append('<div class="letter">' + "".join(f"<p>{E(p)}</p>" for p in s["letter"]) + "</div>")
    if s.get("image"):
        img = f'<div class="imgbox"><img src="{E(SITE + s["image"])}" alt="{E(s["title"])}"></div>'
        return f'<div class="img-side">{"".join(out)}{img}</div>' if out else img
    return "".join(out)


def page(s, deck, logo):
    kind = s.get("type", "content")
    attrs = f'data-document-role="page" data-label="{E(s["title"])}" data-speaker-notes="{E(s.get("notes", ""))}"'
    if kind in ("cover", "section"):
        lead = f'<p class="lead">{E(s["lead"])}</p>' if s.get("lead") else ""
        return (f'<section class="{kind}" {attrs}><img class="bg" src="{BRAND}cover.jpg" alt="">'
                f'<div class="wrap"><p class="kicker">{E(s.get("kicker", ""))}</p><h1 class="title">{E(s["title"])}</h1>{lead}</div></section>')
    big = f'<div class="big">{E(s["big"])}</div>' if s.get("big") else ""
    cls = "content has-big" if s.get("big") else "content"
    if s.get("image") and not (s.get("lead") or s.get("bullets") or s.get("example") or s.get("table") or s.get("letter")):
        cls += " img-only"
    return (f'<section class="{cls}" {attrs}><img class="panel" src="{BRAND}panel.jpg" alt="Legal Support Help">{DECO}{big}'
            f'<div class="wrap"><p class="kicker">{E(s.get("kicker", ""))}</p><h2 class="title">{E(s["title"])}</h2><div class="bar"></div>'
            f'<div class="bodyc">{body(s)}</div></div></section>')


def build(path):
    deck = json.loads(path.read_text(encoding="utf-8"))
    logo = deck.get("logo", "https://closingspecialisttraining.legalsupporthelp.workers.dev/js/lsh-logo-dark.png")
    pages = "\n".join(page(s, deck, logo) for s in deck["slides"])
    doc = (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{E(deck["title"])}</title>'
           f"<style>{CSS}</style></head><body>\n{pages}\n</body></html>\n")
    OUT.mkdir(exist_ok=True)
    (OUT / f'{deck["id"]}.html').write_text(doc, encoding="utf-8")
    print(f'built canva/{deck["id"]}.html: {len(deck["slides"])} slides')


if __name__ == "__main__":
    names = sys.argv[1:]
    for p in sorted(SRC.glob("*.json")):
        if p.stem in ("canva_ids", "lessons"):
            continue
        if not names or p.stem in names:
            build(p)
