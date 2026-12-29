// 📘 Every Guide's words are big, bold and within reach (index.html's fitGuide), at 1280×720, 1366×768, 1536×864 and 1920×1080:
//   · the words (a step, a note) at least 15px and bold (700), the labels at least 12.6px (800), the titles at least 15.9px;
//   · nothing out of reach: no box past the Guide's right edge (a long Guide scrolls down, its boxes in balanced columns),
//     and a Guide that doesn't scroll ends inside its stage; one that does scrolls down (overflow-y auto);
//   · the HI Subro Guide (9 workflow steps) on one screen at 1920×1080, its long box going on in the next column;
//   · a locked day's Guide, in its pop-up: the 16px type, its boxes one under another.
// Usage: node .github/scripts/guide-type.cjs http://localhost:8787/   (server.mjs with PORTAL_SSO_SECRET=ci-portal)
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');

const BASE = process.argv[2] || 'http://localhost:8787/';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const RUN = Math.random().toString(36).slice(2, 7);

async function trainee(browser, vp, last, open) {
  const ctx = await browser.newContext({ viewport: vp });
  await ctx.route(/canva\.com|drive\.google\.com|fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
  const p = await ctx.newPage(); p.setDefaultTimeout(10000);
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Gia', last: last + RUN, b: 'B100926', exp: Date.now() + 300000 })));
  await p.waitForSelector('.day-card');
  if (open) await p.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); });
  return { ctx, p, errors };
}

// the Guide on the page now: its scale, its smallest type and whether anything is out of reach
const LOOK = () => {
  const g = document.querySelector('.guide'), gr = g.getBoundingClientRect(), cs = getComputedStyle(g);
  const min = (sel) => { let s = 1e9, w = 1e9; g.querySelectorAll(sel).forEach((e) => { const c = getComputedStyle(e); s = Math.min(s, parseFloat(c.fontSize)); w = Math.min(w, +c.fontWeight); }); return [s, w]; };
  const frags = [...g.querySelectorAll('.guide-sec')].flatMap((s) => [...s.getClientRects()].map((r) => ({ h: s.querySelector('h3').textContent.slice(0, 30), right: r.right, bottom: r.bottom })));
  return { gk: +g.style.getPropertyValue('--gk') || 1, scroll: g.classList.contains('guide-scroll'), oy: cs.overflowY, words: min('.guide-sec p, .guide-rows td'), labels: min('.guide-rows th'), titles: min('.guide-sec h3'),
    side: g.scrollWidth - g.clientWidth, pastRight: frags.filter((f) => f.right > gr.right + 1).map((f) => f.h), pastBottom: frags.filter((f) => f.bottom > gr.bottom + 1).map((f) => f.h),
    split: [...g.querySelectorAll('.guide-sec')].map((s) => s.getClientRects().length), cols: getComputedStyle(g.querySelector('.guide-cols') || g).columnCount, overlay: !!g.closest('#overlay'), win: document.scrollingElement.scrollHeight - innerHeight };
};

(async () => {
  const browser = await chromium.launch();
  const fail = [];
  for (const vp of [{ width: 1280, height: 720 }, { width: 1366, height: 768 }, { width: 1536, height: 864 }, { width: 1920, height: 1080 }]) {
    const { ctx, p, errors } = await trainee(browser, vp, 'Type' + vp.width, true);
    const guides = await p.evaluate(() => COURSE.days.flatMap((d) => d.modules.filter((m) => m.kind === 'guide').map((m) => [d.day, m.id])));
    for (const [d, id] of guides) {
      await p.evaluate(([d, id]) => openModule(d, id), [d, id]); await p.waitForSelector('.guide-sec'); await p.waitForTimeout(450);
      const L = await p.evaluate(LOOK), at = `${vp.width}×${vp.height} ${id}`;
      console.log(`${at}: ${L.scroll ? 'scrolls' : 'one screen'} at ${L.gk}× (words ${L.words[0]}px/${L.words[1]}, labels ${L.labels[0]}px/${L.labels[1]}, titles ${L.titles[0]}px), boxes ${L.split.join(',')}`);
      if (L.words[0] < 15 || L.words[1] < 700) fail.push(`${at}: the words are ${L.words[0]}px/${L.words[1]} (15px and 700 at the least)`);
      if (L.labels[0] < 1e9 && (L.labels[0] < 12.6 || L.labels[1] < 800)) fail.push(`${at}: the labels are ${L.labels[0]}px/${L.labels[1]} (12.6px and 800 at the least)`);
      if (L.titles[0] < 15.9) fail.push(`${at}: the titles are ${L.titles[0]}px (15.9px at the least)`);
      if (L.side > 1 || L.pastRight.length) fail.push(`${at}: out of reach to the side: ${L.pastRight.join(' · ') || L.side + 'px'}`);
      if (!L.scroll && L.pastBottom.length) fail.push(`${at}: cut off at the bottom, with no scroll: ${L.pastBottom.join(' · ')}`);
      if (L.scroll && !/auto|scroll/.test(L.oy)) fail.push(`${at}: too long for one screen, and doesn't scroll`);
      if (L.win > 1) fail.push(`${at}: the window scrolls (${L.win}px)`);
      if (vp.width === 1920 && id === 'd2-hi-guide') {
        if (L.scroll) fail.push(`${at}: the HI Subro Guide should be on one screen at 1920×1080`);
        if (!L.split.some((n) => n > 1)) fail.push(`${at}: the workflow (9 steps) should go on in the next column`);
      }
    }
    if (errors.length) fail.push(`${vp.width}: page errors: ${errors.join(' | ')}`);
    await ctx.close();
  }
  // a locked day's Guide opens in the pop-up: 1× type, one column, and the pop-up (not the window) scrolls
  {
    const { ctx, p, errors } = await trainee(browser, { width: 1366, height: 768 }, 'Locked', false);
    const g = await p.evaluate(() => { const d = COURSE.days.find((x) => dayLocked(x) && x.modules.some((m) => m.kind === 'guide')); return d ? [d.day, d.modules.find((m) => m.kind === 'guide').id] : null; });
    assert.ok(g, 'a locked day with a Guide');
    await p.evaluate(([d, id]) => openModule(d, id), g); await p.waitForSelector('#overlay .guide-sec'); await p.waitForTimeout(450);
    const L = await p.evaluate(LOOK);
    console.log(`pop-up (Day ${g[0]} ${g[1]}): ${L.gk}×, words ${L.words[0]}px/${L.words[1]}, columns ${L.cols}`);
    if (!L.overlay) fail.push('the locked Guide is not in the pop-up');
    if (L.gk !== 1 || L.words[0] !== 16) fail.push(`the pop-up's Guide is at ${L.gk}× (words ${L.words[0]}px): it should keep the 16px type`);
    if (L.cols !== 'auto') fail.push(`the pop-up's Guide is in ${L.cols} columns: its boxes should be one under another`);
    if (L.win > 1) fail.push(`with the pop-up open the window scrolls (${L.win}px)`);
    if (errors.length) fail.push(`pop-up: page errors: ${errors.join(' | ')}`);
    await ctx.close();
  }
  await browser.close();
  if (fail.length) { console.error('FAIL\n- ' + fail.join('\n- ')); process.exit(1); }
  console.log('PASS: every Guide is big, bold and within reach at 1280×720, 1366×768, 1536×864 and 1920×1080, and in its pop-up');
})().catch((e) => { console.error(e); process.exit(1); });
