#!/usr/bin/env python3
"""Turn the Design-canvas cards in cards/ into standalone HTML pages in pages/.

The .dc.html files need the canvas runtime (support.js, {{ }} holes, <sc-if>).
This script fills each {{ hole }} with the card's data-props default, drops the
runtime wrappers, and writes a plain page that index.html can embed.

Run after copying updated cards from the canvas:  python3 scripts/build_pages.py
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CARDS = ROOT / "cards"
PAGES = ROOT / "pages"

PAGE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=1280">
<title>{title}</title>
{helmet}
<style>html,body{{margin:0;background:transparent}}</style>
</head>
<body>
{body}
{script}
</body>
</html>
"""

# The discussion template switches between video, slides and split view.
# The canvas runtime does this with state; here a few lines of plain JS do it.
DISCUSSION_JS = """<script>
(function () {
  var base = 'padding: 8px 15px; border-radius: 999px; border: 1px solid #434B5A; background: #333A47; color: #C3C8D2; font-size: 12.5px; font-weight: 700; letter-spacing: 0.02em;';
  var on = 'padding: 8px 15px; border-radius: 999px; border: 1px solid #C87D46; background: #C87D46; color: #282D37; font-size: 12.5px; font-weight: 800; letter-spacing: 0.02em;';
  var labels = { video: 'AI Video Mode', slides: 'Presentation Slides', split: 'Split Screen' };
  function set(mode) {
    document.getElementById('pane-video').style.display = (mode === 'video' || mode === 'split') ? 'flex' : 'none';
    document.getElementById('pane-slides').style.display = (mode === 'slides' || mode === 'split') ? 'flex' : 'none';
    ['video', 'slides', 'split'].forEach(function (m) {
      var b = document.getElementById('btn-' + m);
      b.setAttribute('style', m === mode ? on : base);
      b.setAttribute('aria-pressed', String(m === mode));
    });
    document.getElementById('mode-label').textContent = labels[mode];
  }
  ['video', 'slides', 'split'].forEach(function (m) {
    document.getElementById('btn-' + m).addEventListener('click', function () { set(m); });
  });
  set('video');
})();
</script>"""


def defaults(src):
    m = re.search(r"data-props='(.*?)'>", src, re.S)
    if not m:
        return {}
    props = json.loads(html.unescape(m.group(1)))
    return {k: v.get("default") for k, v in props.items() if isinstance(v, dict) and "default" in v}


def build(path):
    src = path.read_text(encoding="utf-8")
    title = re.search(r"<title>(.*?)</title>", src, re.S).group(1)
    inner = re.search(r"<x-dc>(.*)</x-dc>", src, re.S).group(1)
    helmet_m = re.search(r"<helmet>(.*?)</helmet>", inner, re.S)
    helmet = helmet_m.group(1).strip() if helmet_m else ""
    body = re.sub(r"<helmet>.*?</helmet>", "", inner, flags=re.S).strip()
    script = ""

    if path.name == "Discussion.dc.html":
        for mode in ("video", "slides", "split"):
            cap = mode.capitalize()
            body = body.replace(
                f'onClick="{{{{ pick{cap} }}}}" style="{{{{ {mode}Btn }}}}"',
                f'id="btn-{mode}" aria-pressed="false"',
            )
        panes = iter(["pane-video", "pane-slides"])
        body = re.sub(r"<sc-if[^>]*>\s*<div", lambda _: f'<div id="{next(panes)}"', body)
        body = re.sub(r"</div>\s*</sc-if>", "</div>", body)
        body = body.replace("{{ modeLabel }}", '<span id="mode-label">AI Video Mode</span>')
        script = DISCUSSION_JS

    vals = defaults(src)
    body = re.sub(
        r"\{\{\s*([A-Za-z_][\w.]*)\s*\}\}",
        lambda m: html.escape(str(vals.get(m.group(1), m.group(0)))),
        body,
    )
    if "{{" in body or "<sc-" in body:
        raise SystemExit(f"{path.name}: unfilled template syntax left after build")

    out = PAGES / path.name.replace(".dc.html", ".html")
    out.write_text(PAGE.format(title=title, helmet=helmet, body=body, script=script), encoding="utf-8")
    return out


def main():
    PAGES.mkdir(exist_ok=True)
    canvas = json.loads((CARDS / "canvas.json").read_text(encoding="utf-8"))
    for name in canvas["order"]:
        print("built", build(CARDS / name).relative_to(ROOT))


if __name__ == "__main__":
    main()
