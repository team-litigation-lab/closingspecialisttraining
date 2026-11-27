// 🏅 The Scorecard (js/cs-scorecard.js): a trainee's page reads their practice, case work and process-question
// scores against the pass mark (Passed, Needs work, In progress, Not started, with remarks and totals) and explains
// each score in the standard why-this-score table, and a
// trainer's Admin → 🏅 Scorecards lists the batch with each day's score and opens a trainee's card.
// Usage: node .github/scripts/scorecard.cjs http://localhost:8787/   (the site served by .github/scripts/server.mjs)
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } }); p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Score', last: 'Card', b: 'B100926', exp: Date.now() + 300000 })));
  await p.waitForSelector('.day-card');
  // Day 1: steps done, practice 92 → Passed. Day 2: practice 70 → Needs work. Day 4: questions graded 85, practice not yet → In progress.
  await p.evaluate(() => {
    state.progress.practice = { 'd1-practice': { best: 92, last: 92, runs: 2 }, 'd2-practice': { best: 70, last: 70, runs: 1 } };
    state.progress.answerGrades = { 'd4-questions': { score: 85, covered: 50, total: 60, per: [{ c: 6, t: 6, w: 40 }, { c: 3, t: 6, w: 30 }, { c: 4, t: 4, w: 12 }] } };
    state.trainee.dayProgress[1] = Object.assign({}, state.trainee.dayProgress[1], { done: true });
    saveProgress();
  });
  await p.click('.nav button:has-text("Scorecard")');
  await p.waitForSelector('.sc-st-t');
  const heads = await p.$$eval('.sc-st-t thead th', (ths) => ths.map((th) => th.textContent.trim()));
  assert.deepEqual(heads, ['Activity', 'Score', '🧾 Why this score', '⭐ What you did great', '❌ What was wrong', '💡 What could have been done better'], 'the standard column headings');
  const days = await p.$$eval('.sc-st-t tr.sc-day', (trs) => trs.map((tr) => tr.textContent.replace(/\s+/g, ' ').trim()));
  assert.equal(days.length, 5, 'a group per day');
  assert.match(days[0], /Day score 92/); assert.match(days[0], /Passed/, 'Day 1 passed');
  assert.match(days[1], /Needs work/, 'Day 2 below the pass mark'); assert.match(days[1], /practice \(70\)/, 'the remark names what to redo');
  assert.match(days[3], /In progress/, 'Day 4 has its practice still to do'); assert.match(days[3], /Still to do: practice/);
  assert.match(days[4], /Not started/);
  const acts = await p.$$eval('.sc-st-t tbody', (tbs) => tbs.map((tb) => [...tb.querySelectorAll('tr.sc-act')].map((tr) => [...tr.children].map((td) => td.textContent.replace(/\s+/g, ' ').trim()))));
  assert.equal(acts[0].length, 1, 'Day 1 has one graded piece (no case work)');
  assert.match(acts[0][0][1], /92/); assert.match(acts[0][0][2], /Best of 2 runs/); assert.match(acts[0][0][4], /8 of the 100 points were lost.*wasn't recorded/, 'says honestly the run details were not saved');
  assert.match(acts[1][0][2], /below the pass mark/); assert.match(acts[1][0][5], /aim for 80/);
  assert.match(acts[2].map((r) => r[0]).join(' '), /Case work · not graded yet/, 'Day 3 has case work, not done yet');
  const q = acts[3].find((r) => /Process questions/.test(r[0]));
  assert.match(q[1], /85/); assert.match(q[2], /50 of 60 key concepts/); assert.match(q[4], /Q2: 3 of 6 key concepts/); assert.match(q[4], /Q3: under 25 words/); assert.match(q[3], /Q1: every key concept covered/);
  for(const r of acts.flat()) for(const c of r.slice(2)) assert.ok(c.length, 'no blank cell');
  const tiles = await p.$$eval('.sc-tile', (ts) => ts.map((t) => t.textContent.replace(/\s+/g, ' ').trim()));
  assert.match(tiles[0], /1\s*\/5/); assert.match(tiles[3], /Needs work/);
  // the trainer's view: the same results, computed from a trainee's two records
  const admin = await p.evaluate(() => {
    const rec = { dayProgress: { 1: { done: true }, 2: { done: true }, 3: { done: true, deskScore: 94 }, 4: { done: true }, 5: { done: true, deskScore: 88 } } };
    const prog = { practice: Object.fromEntries(['d1', 'd2', 'd3', 'd4', 'd5'].map((d) => [d + '-practice', { best: 90, last: 90, runs: 1 }])), answerGrades: { 'd4-questions': { score: 81 } } };
    const s = CSScore.compute(rec, prog); return { result: s.result, avg: s.average, passed: s.piecesPassed, total: s.piecesTotal };
  });
  assert.deepEqual(admin, { result: 'Ready for certification', avg: 89, passed: 8, total: 8 }, 'every day passed: ready for certification');
  await p.waitForTimeout(900);   // the trainee's save is debounced
  await p.close();

  // Admin → 🏅 Scorecards lists the trainee once, with ▸ Open showing their card.
  const a = await browser.newPage({ viewport: { width: 1366, height: 768 } }); a.on('pageerror', (e) => errors.push(e.message));
  await a.goto(BASE); await a.waitForSelector('#gate-apass'); await a.fill('#gate-apass', 'ci-admin'); await a.click('#gate-box .go');
  await a.waitForSelector('.day-card'); await a.click('.nav button:has-text("Admin")');
  await a.waitForSelector('h2:has-text("Scorecards")');
  const row = a.locator('section:has(h2:has-text("Scorecards")) tr', { hasText: 'Score Card' });
  await row.waitFor();
  assert.match(await row.textContent(), /92/); assert.match(await row.textContent(), /Needs work/);
  await row.locator('button:has-text("Open")').click();
  await a.waitForSelector('#overlay .sc-st-t');
  assert.equal(await a.locator('#overlay .sc-st-t tr.sc-day').count(), 5);
  assert.match(await a.locator('#overlay .sc-st-t tr.sc-act').first().textContent(), /Best of 2 runs/, 'the trainer sees the same explanation');
  assert.deepEqual(errors, [], 'no page errors');
  await browser.close();
  console.log('OK: the Scorecard reads every graded piece against the pass mark, for the trainee and the trainer.');
})().catch((e) => { console.error(e); process.exit(1); });
