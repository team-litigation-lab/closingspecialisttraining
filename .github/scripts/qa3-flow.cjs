// The third QA crawl's flow fixes outside Live Calls, in a browser, each checked on its own (✓ / ✗):
//   F6 the trainer at 390 px: the Case Profile's "Assigned to" line and Tools → 🏅 Scorecards (the kicker, the heading,
//      the Batch / Trainee pickers) fit the width: nothing scrolls sideways;
//   F7 the sign-in screen asks the Worker for no stored setting (settings:course) before anyone signs in: no 401 in the
//      console; the trainer's course links load once signed in;
//   F8 a Guide read in a panel over the Dashboard (a day not open yet): ← Back closes the panel and stays on the Dashboard;
//      Close takes the panel's history entry off, so the next Back isn't spent on it.
// Usage: node .github/scripts/qa3-flow.cjs http://localhost:8787/   (server.mjs with MASTER_ADMIN_PASSWORD=ci-admin PORTAL_SSO_SECRET=ci-portal)
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const RUN = 'q' + Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 5);
const failed = [];
async function fix(name, fn) {
  try { await fn(); console.log(`  ✓ ${name}`); }
  catch (e) { failed.push(name); console.log(`  ✗ ${name}\n      ${String(e && e.message || e).split('\n').filter((x) => x.trim()).slice(0, 5).join(' ¦ ').slice(0, 500)}`); }
}
async function page(browser, vp) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  await ctx.route(/canva\.com|drive\.google\.com|fonts\.(googleapis|gstatic)\.com|pages\.dev/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
  const p = await ctx.newPage(); p.setDefaultTimeout(10000);
  const errors = [], consoleErr = [], storage = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') consoleErr.push(m.text()); });
  p.on('request', (r) => { if (/\/api\/storage\/get$/.test(r.url())) storage.push({ key: (JSON.parse(r.postData() || '{}').key || ''), auth: !!r.headers().authorization, at: Date.now() }); });
  return { ctx, p, errors, consoleErr, storage };
}
const trainerIn = async (p) => { await p.goto(BASE); await p.waitForSelector('#gate-apass'); await p.fill('#gate-apass', 'ci-admin'); await p.click('#gate-box .go'); await p.waitForSelector('.day-card'); };
// what sticks out past the right edge of the window
const WIDE = (sels) => { const W = innerWidth, out = []; if (document.scrollingElement.scrollWidth > W + 1) out.push(`the page scrolls sideways (${document.scrollingElement.scrollWidth}px in ${W}px)`);
  for (const s of sels) for (const el of document.querySelectorAll(s)) { const r = el.getBoundingClientRect(); if (r.width && (r.right > W + 1 || el.scrollWidth > el.clientWidth + 2)) out.push(`${s} "${el.textContent.trim().slice(0, 30)}" reaches ${Math.round(r.right)}px (scroll ${el.scrollWidth}/${el.clientWidth})`); }
  return out; };

(async () => {
  const browser = await chromium.launch();
  try {
    await fix('F7 the sign-in screen reads no stored setting before sign-in (no 401); the trainer\'s course links load once signed in', async () => {
      const { ctx, p, consoleErr, storage, errors } = await page(browser, { width: 1366, height: 768 });
      await p.goto(BASE); await p.waitForSelector('#gate-apass'); await p.waitForTimeout(600);
      assert.deepEqual(storage, [], 'no /api/storage/get before sign-in: ' + JSON.stringify(storage));
      assert.deepEqual(consoleErr.filter((t) => /401/.test(t)), [], 'no 401 in the console');
      await p.fill('#gate-apass', 'ci-admin'); await p.click('#gate-box .go'); await p.waitForSelector('.day-card');
      assert.ok(storage.some((x) => x.key === 'settings:course' && x.auth), 'settings:course is read once signed in, with the sign-in');
      assert.deepEqual(errors, []); await ctx.close();
    });
    await fix('F6 the trainer at 390 px: the Case Profile\'s "Assigned to" line and 🏅 Scorecards (kicker, heading, pickers) don\'t scroll sideways', async () => {
      const { ctx, p, errors } = await page(browser, { width: 390, height: 844 });
      await trainerIn(p);
      await p.evaluate(() => goto('caseprofile')); await p.waitForSelector('.cp-assign-who');
      const a = await p.evaluate(WIDE, ['.cp-assign-who', '.cp-assign', '.cp-admin']);
      await p.evaluate(() => goto('scorecards')); await p.waitForSelector('.lsc-hero');
      const b = await p.evaluate(WIDE, ['.lsc-k', '.lsc-hero h2', '.lsc-pick', '.lsc-hero']);
      assert.deepEqual(a.concat(b), []);
      assert.deepEqual(errors, []); await ctx.close();
    });
    await fix('F8 a Guide in a panel over the Dashboard: ← Back closes only the panel; Close leaves no extra Back', async () => {
      const { ctx, p, errors } = await page(browser, { width: 1366, height: 768 });
      await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Gus', last: 'Guide' + RUN, b: 'B100926', exp: Date.now() + 300000 })));
      await p.waitForSelector('.day-card');
      // a page before the Dashboard, so a Back that leaves the Dashboard shows
      await p.evaluate(() => goto('practice')); await p.waitForTimeout(150); await p.evaluate(() => goto('dashboard')); await p.waitForSelector('.day-card');
      const g = await p.evaluate(() => { const d = COURSE.days.find((x) => dayLocked(x) && x.modules.some((m) => m.kind === 'guide')); return d ? [d.day, d.modules.find((m) => m.kind === 'guide').id] : null; });
      assert.ok(g, 'a locked day with a Guide');
      await p.evaluate(([d, id]) => openModule(d, id), g); await p.waitForSelector('#overlay');
      await p.goBack(); await p.waitForTimeout(400);
      assert.equal(await p.locator('#overlay').count(), 0, 'Back closed the panel');
      assert.equal(await p.evaluate(() => state.view), 'dashboard', 'and stayed on the Dashboard');
      await p.evaluate(([d, id]) => openModule(d, id), g); await p.waitForSelector('#overlay');
      await p.click('#overlay .overlay-foot button'); await p.waitForTimeout(400);
      assert.equal(await p.locator('#overlay').count(), 0); assert.equal(await p.evaluate(() => state.view), 'dashboard', 'Close stays on the Dashboard');
      await p.goBack(); await p.waitForTimeout(400);
      assert.equal(await p.evaluate(() => state.view), 'practice', 'the next Back goes to the page before (no Back spent on the closed panel)');
      assert.deepEqual(errors, []); await ctx.close();
    });
  } finally { await browser.close(); }
  if (failed.length) { console.error(`${failed.length} of the third QA crawl's flow fixes fail: ${failed.join(' | ')}`); process.exit(1); }
  console.log('OK: the third QA crawl\'s flow fixes hold (the trainer at 390 px, no storage read before sign-in, Back closes a Guide\'s panel).');
})().catch((e) => { console.error(e); process.exit(1); });
