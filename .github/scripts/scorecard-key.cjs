// 🏅 The Scorecard's key says what the numbers are: a day's score is the average of its graded pieces (one not graded yet
// is left out, not counted as 0) and Overall is the average of the days that have a score. The text is checked against
// CSScore's own numbers.
// Usage: node .github/scripts/scorecard-key.cjs http://localhost:8787/   (server.mjs with PORTAL_SSO_SECRET=ci-portal)
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.route(/canva\.com|fonts\.googleapis|fonts\.gstatic/, (r) => r.fulfill({ status: 200, body: '' }));
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Kay', last: 'Key', b: 'B100926', exp: Date.now() + 300000 })));
  await p.waitForSelector('.day-card');
  // Day 1: the Knowledge Check at 90, its jobs and case work not graded yet; Day 2: its Knowledge Check at 70; no other day scored
  const c = await p.evaluate(() => { state.progress.practice = { 'd1-check': { best: 90, last: 90, runs: 1 }, 'd2-check': { best: 70, last: 70, runs: 1 } };
    state.trainee.dayProgress[1] = { step: 3, modules: {} }; saveProgress(); const s = CSScore.compute(state.trainee, state.progress); return { d1: s.days[0].score, d2: s.days[1].score, avg: s.average, n1: s.days[0].pieces.length }; });
  // what the code does: the graded pieces only, the scored days only
  assert.ok(c.n1 > 1, 'Day 1 has more than one graded piece'); assert.equal(c.d1, 90, 'a piece not graded yet is left out of the day'); assert.equal(c.avg, 80, 'Overall: the average of the days with a score');
  await p.click('.nav-dd-b:has-text("Tools")'); await p.click('.nav-dd-m button:has-text("Scorecard")');
  await p.waitForSelector('.lsc-mine .lsc-key');
  const key = (await p.textContent('.lsc-mine .lsc-key')).replace(/\s+/g, ' ');
  assert.doesNotMatch(key, /counts as 0/, `the key does not say a missing piece counts as 0: ${key}`);
  assert.match(key, /average of (the day's|its) graded pieces/i, `the key says a day is the average of its graded pieces: ${key}`);
  assert.match(key, /not graded yet[^.;]*left out/i, `the key says a piece not graded yet is left out: ${key}`);
  assert.match(key, /Overall = the average of the days (that have|with) a score/i, `the key says Overall averages the scored days: ${key}`);
  await p.waitForTimeout(800);
  assert.deepEqual(errors, [], 'no page errors');
  await browser.close();
  console.log('OK: the Scorecard key describes how the day scores and Overall are worked out.');
})().catch((e) => { console.error(e); process.exit(1); });
