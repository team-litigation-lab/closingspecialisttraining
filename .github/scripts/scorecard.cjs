// 🏅 The Scorecard (js/cs-scorecard.js): a trainee's page reads their practice, case work and process-question
// scores against the pass mark (Passed, Needs work, In progress, Not started, with remarks and totals) and explains
// each score in the standard why-this-score rows (the standard LSH Scorecard, js/lsh-scorecard.js), and a
// trainer's Admin → 👥 Trainees lists the batch with each day's score and opens a trainee's card; 🏅 Scorecards has their row.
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
  // Day 1: steps done, every practice 92 (its two hands-on jobs submitted at 92) → Passed. Day 2: its job submitted at 70 → Needs work.
  // Day 3 (ERISA): not started. Day 4 (Settlement Negotiation & Reductions): questions graded 85, its jobs not submitted (one worked on, at 95) → In progress.
  await p.evaluate(() => {
    const job = (score, runs, steps) => ({ best: score, last: score, runs, job: true, submitted: true, review: { score, steps } });
    state.progress.practice = { 'd1-practice': job(92, 2, []), 'd1-liens-lab': job(92, 2, []), 'd1-check': { best: 92, last: 92, runs: 2 },
      'd2-practice': job(70, 1, [{ t: 'A', w: 40, got: 40 }, { t: 'B', w: 40, got: 30 }, { t: 'C', w: 20, got: 0 }]), 'd4-practice': { best: 95, last: 95, runs: 0, job: true, steps: [] } };
    state.progress.answerGrades = { 'd4-questions': { score: 85, covered: 50, total: 60, per: [{ c: 6, t: 6, w: 40 }, { c: 3, t: 6, w: 30 }, { c: 4, t: 4, w: 12 }] } };
    state.trainee.dayProgress[1] = Object.assign({}, state.trainee.dayProgress[1], { done: true, deskScore: 92, score: 92 });
    saveProgress();
  });
  await p.click('.nav-dd-b:has-text("Tools")'); await p.click('.nav-dd-m button:has-text("Scorecard")');
  await p.waitForSelector('.lsc-mine tr.lsc-day');   // the standard LSH Scorecard (js/lsh-scorecard.js, set up by js/cs-scorecard-setup.js)
  const heads = await p.$$eval('.lsc-mine .lsc-parts >> nth=0', (t) => [...t[0].querySelectorAll('thead th')].map((th) => th.textContent.trim()));
  assert.deepEqual(heads, ['Activity', 'Score', '🧾 Why this score', '⭐ What you did great', '❌ What was wrong', '💡 What could have been done better'], 'the standard column headings');
  const days = await p.$$eval('.lsc-mine tr.lsc-day', (ss) => ss.map((x) => (x.cells[0].textContent + ' ' + x.cells[1].textContent + ' ' + ((x.querySelector('.lsc-remark') || {}).textContent || '')).replace(/\s+/g, ' ').trim()));
  assert.equal(days.length, 5, 'a group per day');
  assert.match(days[0], /92%/); assert.match(days[0], /Passed/, 'Day 1 passed');
  assert.match(days[1], /Needs work/, 'Day 2 below the pass mark'); assert.match(days[1], /hands-on job \(70\)/, 'the remark names what to redo');
  assert.match(days[2], /Not started/, 'Day 3 not started'); assert.match(days[3], /In progress/, 'Day 4 has its jobs still to submit'); assert.match(days[3], /Still to do: hands-on job/);
  assert.match(days[4], /Not started/);
  const acts = await p.$$eval('.lsc-mine tr.lsc-day', (ds) => ds.map((d) => { const w = d.nextElementSibling, at = w && w.classList.contains('lsc-day-why') ? w : d;   // (a day's graded pieces sit in the row under it)
    return [...at.querySelectorAll('.lsc-parts tbody tr')].map((tr) => { const c = [...tr.children].map((td) => td.textContent.replace(/\s+/g, ' ').trim()); return [c[0], c[1], c.slice(2).join(' ')]; }); }));   // (the why: every column after the score)
  assert.equal(acts[0].length, 4, 'Day 1: two practice labs, the case work and the Knowledge Check');
  // a hands-on job: named as the Practice Lab names it, scored by its submission
  assert.match(acts[0][0][0], /Lien Verification Email Sim: Identify and E-mail the Lien Holders/); assert.match(acts[0][0][0], /submitted 2 times/); assert.match(acts[0][0][1], /92/);
  assert.match(acts[0][3][1], /92/); assert.match(acts[0][3][2], /Best of 2 runs/); assert.match(acts[0][3][2], /8 of the 100 points were lost.*wasn't recorded/, 'says honestly the run details were not saved');
  assert.match(acts[1][0][2], /below the pass mark/); assert.match(acts[1][0][2], /Not done yet: C/); assert.match(acts[1][0][2], /submit it again/);
  assert.match(acts[3][0][0], /The Settlement Release Round-Trip/); assert.match(acts[3][0][0], /not submitted/, 'a job worked on but not submitted is not scored'); assert.doesNotMatch(acts[3][0][1], /95/);
  assert.match(acts[3].map((r) => r[0]).join(' '), /Case work · not graded yet/, 'Day 4 has case work, not done yet');
  const q = acts[3].find((r) => /Process questions/.test(r[0]));
  assert.match(q[1], /85/); assert.match(q[2], /50 of 60 key concepts/); assert.match(q[2], /Q2: 3 of 6 key concepts/); assert.match(q[2], /Q3: under 25 words/); assert.match(q[2], /Q1: every key concept covered/);
  for(const r of acts.flat()) assert.ok(r[2].length, 'no blank cell');
  const sum = (await p.textContent('.lsc-mine .lsc-pt-h')).replace(/\s+/g, ' ');
  assert.match(sum, /Needs work/); assert.match(sum, /Days passed 1 \/ 5/);
  // the trainer's view: the same results, computed from a trainee's two records
  const admin = await p.evaluate(() => {
    const rec = { dayProgress: { 1: { done: true, deskScore: 90 }, 2: { done: true }, 3: { done: true }, 4: { done: true, deskScore: 94 }, 5: { done: true, deskScore: 88 } } };
    const prog = { practice: Object.fromEntries(COURSE.days.flatMap((d) => d.modules.filter((m) => m.kind === 'practice').map((m) => [m.id, Object.assign({ best: 90, last: 90, runs: 1 }, CSJobs.has(m) ? { job: true, submitted: true, review: { score: 90 } } : {})]))), answerGrades: { 'd4-questions': { score: 81 } } };
    const s = CSScore.compute(rec, prog);
    // a job not submitted isn't scored, and a day not started isn't graded on an old case-work score
    const un = CSScore.compute(rec, { practice: Object.assign({}, prog.practice, { 'd1-liens-lab': { best: 100, last: 100, runs: 0, job: true } }), answerGrades: prog.answerGrades });
    const idle = CSScore.compute({ dayProgress: { 4: { deskScore: 40, score: 40 } } }, {});
    return { result: s.result, avg: s.average, passed: s.piecesPassed, total: s.piecesTotal, un: [un.days[0].pieces[0].score, un.days[0].result], idle: idle.days[3].result };
  });
  const prac = await p.evaluate(() => COURSE.days.flatMap((d) => d.modules.filter((m) => m.kind === 'practice')).length);
  // (+ 4: the case work on Days 1, 4 and 5, and Day 4's Process Questions)
  assert.deepEqual({ result: admin.result, passed: admin.passed, total: admin.total }, { result: 'Ready for certification', passed: prac + 4, total: prac + 4 }, 'every day passed: ready for certification');
  assert.deepEqual(admin.un, [null, 'In progress'], 'a job not submitted is not scored'); assert.equal(admin.idle, 'Not started', 'a day not started is not "Needs work"');
  await p.waitForTimeout(900);   // the trainee's save is debounced
  await p.close();

  // Admin → 👥 Trainees lists the trainee once, with ▸ Open showing their card in the standard format.
  const a = await browser.newPage({ viewport: { width: 1366, height: 768 } }); a.on('pageerror', (e) => errors.push(e.message));
  await a.goto(BASE); await a.waitForSelector('#gate-apass'); await a.fill('#gate-apass', 'ci-admin'); await a.click('#gate-box .go');
  await a.waitForSelector('.day-card'); await a.click('.nav button:has-text("Admin")');
  await a.waitForSelector('.adm-sc .lsc-t');
  const row = a.locator('.adm-sc .lsc-t tbody tr', { hasText: 'Score Card' });
  await row.waitFor();
  assert.match(await row.textContent(), /92/); assert.match(await row.textContent(), /Needs work/);
  // 👥 Trainees & Actions (the EA / PA layout): the trainee's row, its View Detail
  await a.click('.eash-sub-b:has-text("Trainees & Actions")'); const prow = a.locator('.eash-people tbody tr', { hasText: 'Score Card' }); await prow.waitFor();
  assert.match(await prow.textContent(), /Needs work/); assert.match(await prow.textContent(), /92/);
  await prow.locator('button:has-text("View Detail")').click(); await a.waitForSelector('#overlay .lsc-card'); await a.click('#overlay .overlay-foot button:has-text("Close")');
  await a.click('.eash-sub-b:has-text("Rankings")'); assert.match(await a.textContent('.eash-rep'), /Score Card/, 'the trainee is ranked');
  await a.click('.eash-pill:has-text("Admin Master Control")'); 
  await a.waitForFunction((n) => [...document.querySelectorAll('#ad-file-pick option')].some((o) => o.textContent.includes(n)), 'Score Card'); await a.selectOption('#ad-file-pick', { label: (await a.$$eval('#ad-file-pick option', (os, n) => os.map((o) => o.textContent).find((t) => t.includes(n)), 'Score Card')) }); await a.click('.ad-files button:has-text("Open")');
  await a.waitForSelector('#overlay .lsc-card');
  assert.equal(await a.locator('#overlay .lsc-card tr.lsc-day').count(), 5);
  assert.match(await a.locator('#overlay .lsc-parts tbody tr').first().textContent(), /submitted 2 times/, 'the trainer sees the same explanation');
  assert.match(await a.locator('#overlay .lsc-parts tbody tr', { hasText: 'Knowledge Check' }).first().textContent(), /Best of 2 runs/);
  // 🏅 Scorecards (the top bar): the trainee's row on 🏅 Scores, and their card
  await a.click('#overlay .overlay-foot button:has-text("Close")');
  await a.click('.nav-dd-b:has-text("Tools")'); await a.click('.nav-dd-m button:has-text("Scorecards")');
  await a.waitForSelector('.lsc-admin #lsc-scores');
  const srow = a.locator('#lsc-scores tbody tr', { hasText: 'Score Card' });
  await srow.waitFor();
  assert.match(await srow.textContent(), /92%/); assert.match(await srow.textContent(), /Needs work/);
  assert.deepEqual(errors, [], 'no page errors');
  await browser.close();
  console.log('OK: the Scorecard reads every graded piece against the pass mark, for the trainee and the trainer.');
})().catch((e) => { console.error(e); process.exit(1); });
