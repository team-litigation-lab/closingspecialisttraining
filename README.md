# Closing Specialist Training

A 5-day Closing Specialist course for LSH. It combines Lien Verification, Health Subrogation, Lien Negotiation, Settlement Negotiation, and Closing and Disbursement. The course reuses material from the Foundational Training Guide and the Case Management course. It is built in the same lesson card format as the Foundational Training Cards.

## What's here

| Path | What it is |
| --- | --- |
| `plan/closing-specialist-training-plan.md` | The 5-day plan: schedule, sources reused, graded items and sign-off |
| `cards/Main.dc.html` | Day 1 · Role Foundations & Lien Balance Verification |
| `cards/Day2.dc.html` | Day 2 · Health Subrogation |
| `cards/Day3.dc.html` | Day 3 · Lien Negotiation & Reductions |
| `cards/Day4.dc.html` | Day 4 · Settlement Negotiation |
| `cards/Day5.dc.html` | Day 5 · Closing & Settlement Demo |
| `cards/Discussion.dc.html` | Template · Classroom Discussion & Media Player |
| `cards/canvas.json` | Canvas index: card positions, titles and order |

## Viewing the cards

`index.html` embeds every card on one page, scaled to fit the window, with a day-by-day menu. It loads the plain HTML versions in `pages/`. Open it locally, or turn on GitHub Pages (Settings › Pages › Deploy from branch › `main` / root) to get a shareable link.

After updating a card in `cards/`, rebuild the pages:

```bash
python3 scripts/build_pages.py
```

## About the card files

The cards are Design canvas artboards (`.dc.html`), each 1280×720. They render in the Claude Design canvas, which supplies `support.js` and the template runtime. Opened directly in a browser, they show unrendered `{{ }}` placeholders.

Live canvas: https://claude.ai/artifact/NUFX9RnDKNCEaLdxJRZH1L (private until shared from its Share menu).

To change a card, edit it on the canvas, then copy the updated file back here. You can also edit the file here and republish it to the canvas.

## Open items

- Links for the LV Tutorial Video, the Day 18 handouts (Required Documents, Settlement Resistance, Settlement Release, Net Sheet, Closing Statement) and the ERISA lecture.
- Named trainer and sign-off owner for the course.
- Any standalone Lien Nego, Lien Verif or Health Subro decks or SOPs, if they exist, to slot into Days 1–3.
