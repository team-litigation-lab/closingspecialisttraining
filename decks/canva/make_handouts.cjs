// The full redesigned decks as PDF handouts: canva/<key>.html → handouts/std-<key>.pdf, one 16:9 page per slide.
// Usage: node decks/canva/make_handouts.cjs [key ...]      (needs Playwright; images on this site are read locally)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
(async () => {
  let keys = process.argv.slice(2);
  if (!keys.length) keys = fs.readdirSync(path.join(ROOT, 'decks', 'canva')).filter((f) => /^((ln|lv|hs)\d|settlement|closing)\.json$/.test(f)).map((f) => f.replace('.json', ''));
  const b = await chromium.launch();
  for (const key of keys) {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    await p.route(/^http:\/\/site\.local\//, (r) => {   // the page and its pictures (linked from the site root), read locally
      const local = path.join(ROOT, decodeURIComponent(new URL(r.request().url()).pathname));
      r.fulfill({ path: local }).catch(() => r.abort());
    });
    await p.goto(`http://site.local/canva/${key}.html`); await p.waitForTimeout(2500);
    await p.addStyleTag({ content: 'body{background:#0B1230}section{margin:0 auto!important;break-after:page}@page{size:1920px 1080px;margin:0}' });
    const out = path.join(ROOT, 'handouts', `std-${key}.pdf`);
    await p.pdf({ path: out, width: '1920px', height: '1080px', printBackground: true });
    console.log(`handouts/std-${key}.pdf: ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`);
    await p.close();
  }
  await b.close();
})();
