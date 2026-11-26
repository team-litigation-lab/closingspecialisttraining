#!/usr/bin/env python3
"""Build the standard-template Canva source pages: decks/canva/<deck>.json -> canva/<deck>.html.

Every training deck is rebuilt in one LSH template (navy, orange diagonal stripes, bold caps titles, the LSH logo),
with its content word for word, split over more slides where a slide was crowded. The page is imported into Canva
(Import design from URL), where it becomes an ordinary editable deck; its slides are then exported and embedded here.

Each slide in decks/canva/<deck>.json is one of:
  {"type": "cover",   "kicker", "title", "lead"}
  {"type": "section", "kicker", "title"}
  {"type": "content", "kicker", "title", and any of:
       "lead"     a paragraph under the title
       "bullets"  a list (with "numbered": true for 1, 2, 3; "cols": 2 for two columns)
       "example"  an orange-edged example box (a list)
       "table"    {"head": [...], "rows": [[...], ...]}
       "letter"   a letter, one paragraph per item
       "big"      a large faint number beside the text (a step's number)}
  and "notes": the speaker's notes (data-speaker-notes, which Canva keeps as presenter notes).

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

CSS = """
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@500;600;700;800&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
body{background:#0E1124;font-family:'Montserrat',Arial,sans-serif;}
section{position:relative;width:1920px;height:1080px;overflow:hidden;background:#1F2440;color:#fff;margin:0 auto 40px;}
.lines{position:absolute;right:60px;top:40px;width:280px;height:200px;}
.band{position:absolute;left:-200px;right:-200px;height:90px;background:#DB8437;transform:rotate(-8deg);}
.band2{position:absolute;left:-200px;right:-200px;height:14px;background:#A8592A;transform:rotate(-8deg);}
.logo{position:absolute;right:56px;bottom:40px;width:150px;height:92px;background:#fff;border-radius:12px;padding:8px 12px;}
.logo img{width:100%;height:100%;object-fit:contain;display:block;}
.foot{position:absolute;left:96px;bottom:56px;font-size:20px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:#8E93B2;}
.topbar{position:absolute;left:0;top:0;width:180px;height:10px;background:#DB8437;}
.kicker{font-size:24px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#DB8437;}
.title{font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;text-transform:uppercase;line-height:1;color:#fff;}
.rule{width:100px;height:7px;background:#DB8437;margin:26px 0 36px;}
/* cover and section */
.cover .wrap{position:absolute;left:110px;top:200px;right:300px;}
.cover .title{font-size:220px;margin-top:18px;}
.cover .lead{font-size:40px;font-weight:600;margin-top:30px;color:#E6E8F2;}
.section .wrap{position:absolute;left:110px;top:300px;right:300px;}
.section .title{font-size:170px;margin-top:18px;}
/* content */
.content .wrap{position:absolute;left:96px;top:84px;right:96px;bottom:150px;}
.content .title{font-size:84px;max-width:1500px;}
.lead{font-size:40px;line-height:1.5;font-weight:600;color:#fff;max-width:1600px;}
.lead + ul,.lead + ol,.lead + .ex{margin-top:34px;}
ul,ol{list-style:none;}
li{position:relative;font-size:37px;line-height:1.45;font-weight:600;color:#fff;padding-left:52px;margin-bottom:22px;max-width:1600px;}
ul li::before{content:"";position:absolute;left:6px;top:20px;width:16px;height:16px;background:#DB8437;}
ol{counter-reset:n;} ol li{counter-increment:n;padding-left:84px;}
ol li::before{content:counter(n,decimal-leading-zero);position:absolute;left:0;top:-4px;font-family:'Bebas Neue',Impact,sans-serif;font-size:56px;color:#DB8437;}
ul.cols{display:grid;grid-template-columns:1fr 1fr;column-gap:80px;}
.ex{border-left:8px solid #DB8437;background:#2A3058;border-radius:0 16px 16px 0;padding:28px 36px;max-width:1500px;}
.ex b{display:block;font-size:24px;letter-spacing:.18em;text-transform:uppercase;color:#F0C08A;margin-bottom:14px;}
.ex li{font-size:34px;margin-bottom:12px;}
.big{position:absolute;right:120px;top:300px;font-family:'Bebas Neue',Impact,sans-serif;font-size:420px;line-height:1;color:#DB8437;opacity:.22;}
.has-big .lead{max-width:1240px;}
table{border-collapse:collapse;width:100%;font-size:27px;}
th{background:#DB8437;color:#fff;text-align:left;padding:16px 18px;font-weight:800;}
td{padding:16px 18px;color:#fff;font-weight:600;border-bottom:1px solid #3A4170;}
tr:nth-child(even) td{background:#262C50;}
td:first-child{font-weight:800;}
.letter{background:#fff;color:#1F2440;border-radius:16px;padding:40px 56px;max-width:1500px;border-top:10px solid #DB8437;}
.letter p{font-size:29px;line-height:1.55;font-weight:500;margin-bottom:16px;}
.letter p:first-child{font-weight:800;}
"""

LINES = ('<svg class="lines" viewBox="0 0 280 200"><line x1="20" y1="190" x2="270" y2="20" stroke="#DB8437" stroke-width="7"/>'
         '<line x1="60" y1="200" x2="280" y2="52" stroke="#A8592A" stroke-width="5"/></svg>')


def body(s):
    out = []
    if s.get("lead"):
        out.append(f'<p class="lead">{E(s["lead"])}</p>')
    if s.get("bullets"):
        tag = "ol" if s.get("numbered") else "ul"
        cls = ' class="cols"' if s.get("cols") == 2 else ""
        out.append(f"<{tag}{cls}>" + "".join(f"<li>{E(b)}</li>" for b in s["bullets"]) + f"</{tag}>")
    if s.get("example"):
        out.append('<div class="ex"><b>Example</b><ul>' + "".join(f"<li>{E(b)}</li>" for b in s["example"]) + "</ul></div>")
    if s.get("table"):
        t = s["table"]
        out.append("<table><thead><tr>" + "".join(f"<th>{E(h)}</th>" for h in t["head"]) + "</tr></thead><tbody>"
                   + "".join("<tr>" + "".join(f"<td>{E(c)}</td>" for c in r) + "</tr>" for r in t["rows"]) + "</tbody></table>")
    if s.get("letter"):
        out.append('<div class="letter">' + "".join(f"<p>{E(p)}</p>" for p in s["letter"]) + "</div>")
    return "".join(out)


def page(s, deck, logo):
    kind = s.get("type", "content")
    attrs = f'data-document-role="page" data-label="{E(s["title"])}" data-speaker-notes="{E(s.get("notes", ""))}"'
    logo_html = f'<div class="logo"><img src="{E(logo)}" alt="Legal Support Help"></div>'
    if kind in ("cover", "section"):
        size = "cover" if kind == "cover" else "section"
        lead = f'<p class="lead">{E(s["lead"])}</p>' if s.get("lead") else ""
        return (f'<section class="{size}" {attrs}>{LINES}'
                f'<div class="band" style="bottom:170px"></div><div class="band2" style="bottom:120px"></div>'
                f'<div class="wrap"><p class="kicker">{E(s["kicker"])}</p><h1 class="title">{E(s["title"])}</h1>{lead}</div>'
                f'{logo_html}</section>')
    big = f'<div class="big">{E(s["big"])}</div>' if s.get("big") else ""
    cls = "content has-big" if s.get("big") else "content"
    return (f'<section class="{cls}" {attrs}><div class="topbar"></div>{LINES}{big}'
            f'<div class="wrap"><p class="kicker">{E(s["kicker"])}</p><h2 class="title">{E(s["title"])}</h2><div class="rule"></div>{body(s)}</div>'
            f'<p class="foot">Legal Support Help · {E(deck["footer"])}</p>{logo_html}</section>')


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
        if not names or p.stem in names:
            build(p)
