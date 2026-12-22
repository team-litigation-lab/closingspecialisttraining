// ✍️ A day completes only with its Knowledge Check PASSED (the pass mark, 80) and its Practice Lab handed in: a failed
// Knowledge Check or a job not submitted keeps END of Module from marking the day ✓ Completed, the message says what is
// left, and the dashboard and the 🏅 Scorecard agree on it (an older record marked done over a failed check included).
// Usage: node .github/scripts/kc-pass.cjs http://localhost:8787/   (server.mjs with PORTAL_SSO_SECRET=ci-portal)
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
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Kit', last: 'Check', b: 'B100926', exp: Date.now() + 300000 })));
  await p.waitForSelector('.day-card');
  const toast = () => p.evaluate(() => document.getElementById('toast').textContent);
  // Day 1's lessons done up to the Knowledge Check; then from the Knowledge Check step: Next, then 🏁 END of Module
  const endDay = async () => {
    await p.evaluate(() => { const d = dayByNum(1), st = stepsOf(d); state.dayNum = 1; state.step = st.findIndex((s) => s.type === 'module' && IS_KC(s.module)); goto('player'); });
    await p.click('.next-btn');
    await p.waitForFunction(() => state.step === stepsOf(dayByNum(1)).length - 1); await p.click('.next-btn');   // (🏁 END of Module, or ✍️ Knowledge Check first →)
    await p.waitForTimeout(200); await p.evaluate(() => goto('dashboard')); await p.waitForSelector('.day-card');
  };
  const agree = () => p.evaluate(() => ({ dash: dayStatus(dayByNum(1)) === 'done', card: /✓/.test(document.querySelector('#day-1 .ac-st') ? document.querySelector('#day-1 .ac-st').textContent : ''),
    flag: !!state.trainee.dayProgress[1].done, score: CSScore.compute(state.trainee, state.progress).days[0].done }));
  await p.evaluate(() => { const d = dayByNum(1), mods = {}; stepMods(d).filter((m) => !IS_KC(m)).forEach((m) => { mods[m.id] = true; });
    state.trainee.dayProgress[1] = { step: 1, stepAt: new Date().toISOString(), modules: mods };
    const px = state.progress.practice = {};
    labMods(d).forEach((m) => { px[m.id] = { best: 90, last: 90, runs: 1, job: true, submitted: true, review: { score: 90 } }; });
    px['d1-check'] = { best: 50, last: 50, runs: 1 };   // failed: below 80
    saveTrainee(); saveProgress(); });

  // 1) the Knowledge Check taken but failed: not complete
  await endDay();
  assert.match(await toast(), /Finish the Knowledge Check first/, 'says to finish (pass) the Knowledge Check');
  assert.deepEqual(await agree(), { dash: false, card: false, flag: false, score: false }, 'a failed Knowledge Check does not complete the day');

  // 2) passed, but a Practice Lab job not submitted: not complete, and the message names it
  await p.evaluate(() => { const m = labMods(dayByNum(1))[0]; state.progress.practice[m.id] = { best: 95, last: 95, runs: 0, job: true }; state.progress.practice['d1-check'] = { best: 85, last: 85, runs: 2 }; saveProgress(); });
  await endDay();
  assert.match(await toast(), /Practice Lab/, 'names the Practice Lab still to hand in');
  assert.deepEqual(await agree(), { dash: false, card: false, flag: false, score: false }, 'a job not submitted does not complete the day');

  // 3) handed in: complete, on the dashboard and the Scorecard alike (the day settles as soon as the last piece lands)
  await p.evaluate(() => { const m = labMods(dayByNum(1))[0]; state.progress.practice[m.id] = { best: 95, last: 95, runs: 1, job: true, submitted: true, review: { score: 95 } }; saveProgress(); render(); });
  assert.deepEqual(await agree(), { dash: true, card: true, flag: true, score: true }, 'complete once every piece is in');

  // 4) an older record marked done over a failed Knowledge Check: neither the dashboard nor the Scorecard calls it complete
  const old = await p.evaluate(() => { const rec = { dayProgress: { 1: { done: true, step: 99, modules: {} } } }, prog = { practice: { 'd1-check': { best: 40, last: 40, runs: 1 } } };
    return { dash: dayStatus(dayByNum(1), rec, prog), score: CSScore.compute(rec, prog).days[0].done }; });
  assert.notEqual(old.dash, 'done', 'the dashboard: not complete'); assert.equal(old.score, false, 'the Scorecard: not complete');
  // the wording, the same everywhere
  assert.match(await p.evaluate(() => { state.dayNum = 2; state.trainee.dayProgress[2] = { step: 1, modules: {} }; state.step = stepsOf(dayByNum(2)).length - 1; goto('player'); return document.querySelector('.next-btn').textContent; }), /Knowledge Check first/);
  await p.waitForTimeout(500);
  assert.deepEqual(errors, [], 'no page errors');
  await browser.close();
  console.log('OK: a day completes only with its Knowledge Check passed and its Practice Lab handed in, and the dashboard and Scorecard agree.');
})().catch((e) => { console.error(e); process.exit(1); });
