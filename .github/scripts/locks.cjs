// 🔒 Day locks, as in the Property Damage course: a trainee's Day N+1 opens once Day N is complete (its lessons, its
// Practice Lab activities handed in and its Knowledge Check passed). Every way into a locked day is closed with a message
// naming what is left (the Day card's Start, the Objectives page, the Practice page's day tab, 🧪 Next activity, a deep link
// or ▶ resume), a day the trainee already started never re-locks, and trainers (and their 👁 Switch View) open every day.
// Usage: node .github/scripts/locks.cjs http://localhost:8787/   (server.mjs with PORTAL_SSO_SECRET=ci-portal)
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
  await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Lou', last: 'Locked', b: 'B100926', exp: Date.now() + 300000 })));
  await p.waitForSelector('.day-card');
  assert.equal(await p.evaluate(() => typeof window.dayLocked), 'function', 'dayLocked() is defined');
  const toast = () => p.evaluate(() => document.getElementById('toast').textContent);
  const where = () => p.evaluate(() => ({ view: state.view, day: state.dayNum }));

  // a new trainee: Day 1 opens, every later day is locked
  assert.deepEqual(await p.evaluate(() => COURSE.days.map((d) => dayLocked(d))), [false, true, true, true, true], 'only Day 1 is open');
  assert.match(await p.textContent('#day-2'), /🔒/, 'the Day 2 card shows the lock');
  await p.click('#day-2 .module-start-btn');
  assert.equal(await p.locator('.obj-list').count(), 0, "Day 2's Start does not open it");
  assert.match(await toast(), /Day 2 opens once Day 1 is complete/); assert.match(await toast(), /Knowledge Check/, 'the message names what is left');
  // the Objectives page, a step, an activity, deep links: none of them opens a locked day
  for (const go of ["goto('day', 3)", "openDay(4)", "state.dayNum = 5; state.step = 2; goto('player')", "goto('lab', 'd2-practice')", "openLabs(2)"]) {
    await p.evaluate(() => goto('dashboard'));
    await p.evaluate(go);
    const w = await where();
    assert.ok(!['day', 'player', 'lab'].includes(w.view), `${go} stays out of a locked day (${w.view})`);
    assert.match(await toast(), /opens once Day \d is complete/, `${go}: says why`);
  }
  // Open Lessons from inside Day 1: a locked day's step leaves the trainee where they were
  await p.click('#day-1 .module-start-btn'); await p.waitForSelector('.obj-list'); await p.click('.stage-bar .btn-primary'); await p.waitForSelector('.player');
  await p.evaluate(() => { state.dayNum = 3; state.step = 1; goto('player'); });
  assert.deepEqual(await where(), { view: 'player', day: 1 }, 'a locked step leaves Day 1 open where it was');
  // 🧪 Practice: the locked day's tab shows the lock and no Open buttons
  await p.click('.nav button:has-text("Practice")'); await p.waitForSelector('.pxd-tabs');
  await p.click('.pxd-tab:has-text("Day 2")');
  assert.match(await p.textContent('.pxd-day'), /Day 2 opens once Day 1 is complete/);
  assert.equal(await p.locator('.pxd-day .lab-open').count(), 0, 'no Open buttons on a locked day');
  assert.match(await p.textContent('.pxd-tab:has-text("Day 2")'), /🔒/);
  // ▶ resume: a saved place in a locked day goes to the dashboard
  await p.evaluate(() => { const at = { who: navWho(), view: 'player', dayNum: 3, step: 4 };   // (a reload resumes from the tab's history entry first, then ln.last)
    localStorage.setItem('ln.last', JSON.stringify(at)); history.replaceState({ lsh: at }, ''); });
  await p.reload(); await p.waitForSelector('.day-card');
  assert.equal((await where()).view, 'dashboard', 'resume does not open a locked day');

  // 🧪 Next activity never points into a locked day
  await p.evaluate(() => { const px = state.progress.practice = state.progress.practice || {};
    labMods(dayByNum(1)).forEach((m) => { px[m.id] = { best: 90, last: 90, runs: 1, job: true, submitted: true, review: { score: 90 } }; }); render(); });
  assert.equal(await p.locator('.pxd-next').count(), 0, 'no Next activity into locked Day 2');

  // Day 1 complete (lessons, Practice Lab handed in, Knowledge Check passed): Day 2 opens, Day 3 stays locked
  await p.evaluate(() => { const d = dayByNum(1), mods = {}; stepMods(d).forEach((m) => { mods[m.id] = true; });
    state.progress.practice['d1-check'] = { best: 85, last: 85, runs: 1 };
    state.trainee.dayProgress[1] = { done: true, doneAt: new Date().toISOString(), step: stepsOf(d).length, modules: mods }; saveTrainee(); render(); });
  assert.deepEqual(await p.evaluate(() => COURSE.days.map((d) => dayLocked(d))), [false, false, true, true, true], 'Day 2 opens once Day 1 is complete');
  await p.click('#day-2 .module-start-btn'); await p.waitForSelector('.obj-list');
  // a day already started never re-locks (here: Day 4, started before the locks)
  await p.evaluate(() => { state.trainee.dayProgress[4] = { step: 3, stepAt: new Date().toISOString(), modules: {} }; });
  assert.equal(await p.evaluate(() => dayLocked(dayByNum(4))), false, 'a day already started stays open');
  await p.evaluate(() => goto('day', 4)); assert.equal((await where()).view, 'day');
  // and Day 2, once opened, stays open even if Day 1's record is read back without its done flag
  await p.evaluate(() => { delete state.trainee.dayProgress[1].done; });
  assert.equal(await p.evaluate(() => dayLocked(dayByNum(2))), false, 'a day the trainee opened never re-locks');
  await p.waitForTimeout(500);
  await ctx.close();

  // trainers, and their 👁 Switch View, open every day
  const t = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await t.route(/canva\.com|fonts\.googleapis|fonts\.gstatic/, (r) => r.fulfill({ status: 200, body: '' }));
  const a = await t.newPage(); a.on('pageerror', (e) => errors.push(e.message));
  await a.goto(BASE); await a.waitForSelector('#gate-apass'); await a.fill('#gate-apass', 'ci-admin'); await a.click('#gate-box .go'); await a.waitForSelector('.day-card');
  assert.deepEqual(await a.evaluate(() => COURSE.days.map((d) => dayLocked(d))), [false, false, false, false, false], 'a trainer opens every day');
  await a.click('.nav button:has-text("Switch View")');
  assert.deepEqual(await a.evaluate(() => COURSE.days.map((d) => dayLocked(d))), [false, false, false, false, false], "the trainer's Switch View opens every day");
  await a.click('#day-5 .module-start-btn'); await a.waitForSelector('.obj-list');
  await t.close();

  assert.deepEqual(errors, [], 'no page errors');
  await browser.close();
  console.log('OK: Day N+1 opens once Day N is complete, every way into a locked day says what is left, a started day stays open, trainers open every day.');
})().catch((e) => { console.error(e); process.exit(1); });
