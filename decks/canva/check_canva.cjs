// Checks a standard-template deck page (canva/<id>.html, built by decks/canva/build_canva.py) before it goes to Canva:
// every slide renders at 1920×1080 and nothing runs past the slide (text, a table or a picture). Optionally saves a
// PNG of each slide to look at.
// Usage: node decks/canva/check_canva.cjs <id> [outDir]      (needs Playwright; images on this site are read locally)
const { chromium } = require('playwright');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
(async () => {
  const [id, out] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.route(/^http:\/\/site\.local\//, (r) => {   // the page and its pictures (linked from the site root), read locally
    const local = path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname));
    r.fulfill({ path: local }).catch(() => r.abort());
  });
  await p.goto(`http://site.local/canva/${id}.html`); await p.waitForTimeout(2500);
  const bad = await p.$$eval('section', (ss) => ss.map((s, i) => {
    const w = s.querySelector('.wrap'); if (!w || s.classList.contains('cover') || s.classList.contains('section')) return null;
    const sb = s.getBoundingClientRect(), wb = w.getBoundingClientRect();
    const over = w.scrollHeight > w.clientHeight + 2 || [...w.querySelectorAll('*')].some((e) => { const r = e.getBoundingClientRect(); return r.height && (r.right > wb.right + 2 || r.bottom > sb.bottom - 24); });
    const img = s.querySelector('.imgbox img'), broken = img && !(img.complete && img.naturalWidth > 0);
    return over || broken ? `${i + 1}${broken ? ' (image missing)' : ' (overflows)'}` : null;
  }).filter(Boolean));
  if (out) { const ss = await p.$$('section'); for (let i = 0; i < ss.length; i++) await ss[i].screenshot({ path: path.join(out, `s${String(i + 1).padStart(3, '0')}.png`) }); }
  const n = await p.$$eval('section', (s) => s.length);
  console.log(bad.length ? `${id}: ${n} slides; fix: ${bad.join(', ')}` : `OK: ${id}: ${n} slides, nothing overflows.`);
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
