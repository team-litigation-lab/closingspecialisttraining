// 📋 The trainer's Batch Sheet (js/cs-tracking.js) counts only days the trainee actually reached and only jobs actually
// submitted: a score on a day never opened doesn't move "the furthest day reached" or close the days before it, a day
// never opened lists nothing as missed, a job worked on but not submitted is not "handed in" (daily compliance, 🧪 Task
// Tracker) and the trainer's lists never show its live score as a best.
// Usage: node .github/scripts/batch-sheet.cjs http://localhost:8787/   (server.mjs with MASTER_ADMIN_PASSWORD=ci-admin)
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const K = 'B120126';
const T = (id, name, dayProgress) => ({ id, name, firstName: name.split(' ')[0], lastName: name.split(' ')[1], batch: K, registeredAt: new Date().toISOString(), approved: true, dayProgress });
const live = { best: 77, last: 77, runs: 0, job: true, title: 'live work' };   // a job worked on, never submitted
const sub = { best: 92, last: 92, runs: 1, job: true, submitted: true, review: { score: 92 } };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route(/canva\.com|fonts\.googleapis|fonts\.gstatic/, (r) => r.fulfill({ status: 200, body: '' }));
  const a = await ctx.newPage(); const errors = []; a.on('pageerror', (e) => errors.push(e.message));
  await a.goto(BASE); await a.waitForSelector('#gate-apass'); await a.fill('#gate-apass', 'ci-admin'); await a.click('#gate-box .go'); await a.waitForSelector('.day-card');
  await a.evaluate(async ({ T0, T1, live, sub }) => {
    // Una: on Day 1 (not finished), a Day 3 portal activity played though Day 3 was never opened
    await kvSet('trainee:' + T0.id, T0);
    await kvSet('progress:' + T0.id, { practice: { 'd1-liens-lab': live, 'd1-check': { best: 90, last: 90, runs: 1 }, 'd3-erisa-portal': { best: 85, last: 85, runs: 1 } } });
    // Vic: Day 1 closed (done, Day 2 started) with one of its jobs never submitted
    await kvSet('trainee:' + T1.id, T1);
    await kvSet('progress:' + T1.id, { practice: { 'd1-liens-lab': live, 'd1-practice': sub, 'd1-check': { best: 88, last: 88, runs: 1 } } });
  }, { T0: T('una-opened--b120126', 'Una Opened', { 1: { step: 4, modules: { 'd1-deck': true } } }),
       T1: T('vic-closed--b120126', 'Vic Closed', { 1: { done: true, step: 40, modules: { 'd1-deck': true } }, 2: { step: 2, modules: {} } }), live, sub });
  await a.evaluate(async () => { goto('admin'); await loadAdmin(); LSHAdmin.sub('sheet'); LSHAdmin.batch('B120126'); });
  await a.waitForSelector('.cst-sheet');
  const sheet = async (id, tab) => { await a.evaluate(({ id, tab }) => { CSTrack.who(id); CSTrack.tab(tab || 'daily'); }, { id, tab }); await a.waitForSelector('.cst-sheet');
    return a.evaluate(() => ({ days: [...document.querySelectorAll('.cst-day')].map((d) => ({ head: d.querySelector('summary').textContent.replace(/\s+/g, ' ').trim(), missed: [...d.querySelectorAll('.cst-alert li')].map((x) => x.textContent), todo: [...d.querySelectorAll('.cst-todo li')].map((x) => x.textContent) })),
      pills: document.querySelector('.cst-pills').textContent.replace(/\s+/g, ' '), body: document.querySelector('.cst-body').textContent.replace(/\s+/g, ' ') })); };

  // Una: only Day 1 is reached; Day 3's score doesn't make Days 1–2 "closed" or list anything missed on days never opened
  const u = await sheet('una-opened--b120126');
  for (const d of u.days) assert.deepEqual(d.missed, [], `Una: nothing missed (${d.head})`);
  assert.ok(u.days[0].todo.length, 'Una: Day 1 is the day being worked: its items are still to do');
  for (const d of u.days.slice(1)) assert.deepEqual(d.todo, [], `Una: a day never opened has nothing "to do today" (${d.head})`);
  assert.match(u.pills, /No day closed yet/, 'Una: no day closed, so no compliance figure');
  const ut = await sheet('una-opened--b120126', 'tasks');
  assert.doesNotMatch(ut.body, /\b77\b/, "the Task Tracker never shows a job's live score");
  const row = await a.evaluate(() => [...document.querySelectorAll('.cst-t tbody tr')].map((tr) => tr.textContent.replace(/\s+/g, ' ')).find((t) => /Lien Verification Email Sim/.test(t)));
  assert.match(row, /Not yet/, 'a job not submitted is not handed in');
  // Admin → Trainees → answers: no live score as a best
  assert.doesNotMatch(await a.evaluate(() => practiceLine(state.admin.progress['una-opened--b120126']) + answersHtml('una-opened--b120126')), /\b77\b/, "Admin's lists never show a job's live score");

  // Vic: Day 1 closed, its unsubmitted job is missed and counts against compliance
  const v = await sheet('vic-closed--b120126');
  assert.ok(v.days[0].missed.some((x) => /Lien Verification Email Sim/.test(x)), `Vic: the job never submitted is missed on Day 1 (${JSON.stringify(v.days[0].missed)})`);
  assert.deepEqual(v.days[1].missed, [], 'Vic: Day 2, being worked, has nothing missed');
  for (const d of v.days.slice(2)) assert.deepEqual(d.missed.concat(d.todo), [], `Vic: a day never opened lists nothing (${d.head})`);
  assert.doesNotMatch(v.pills, /100%/, 'Vic: compliance is not 100% with a job missing');

  assert.deepEqual(errors, [], 'no page errors');
  await browser.close();
  console.log('OK: the Batch Sheet counts only days reached and jobs submitted, and the trainer lists never show a live job score.');
})().catch((e) => { console.error(e); process.exit(1); });
