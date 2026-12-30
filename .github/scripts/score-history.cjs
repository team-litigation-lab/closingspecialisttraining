// 📈 A Knowledge Check's score history (js/cs-practice.js, index.html):
//   1) a check taken before the history was kept (one run on record): its next graded attempt starts the history from that score
//   2) each graded attempt adds its score and when, oldest first; the result card shows them once there are two (the pass mark's in
//      green, each says its day), with how the last compares with the one before, and so does the check's intro after a reload
//   3) a 🎯 practice round isn't graded, so it adds nothing; a simulation keeps no history
//   4) ten at most: the oldest goes, and the intro says they're the last ten
//   5) the trainer: ✍️ Answers shows the scores in order
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const SHOTS = process.env.SHOTS || '';   // a folder for screenshots, when set
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const KC = 'd1-check', SIM = 'd3-medicare-portal';
// (a batch of its own, as not-sure.cjs's: a 29th, 30th or 31st, days the other checks' batches never use)
const LAST = 'Hist' + Math.random().toString(36).slice(2, 7), BATCH = (() => { const ok = [];
  for (let m = 1; m <= 12; m++) for (const d of [29, 30, 31]) if (d <= new Date(2026, m, 0).getDate()) ok.push('B' + String(m).padStart(2, '0') + d + '26');
  return ok[Math.floor(Math.random() * ok.length)]; })();
const tidy = (t) => String(t || '').replace(/\s+/g, ' ').trim();
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, locale: 'en-US', timezoneId: 'UTC' });   // (each score's day, as Dec 20)
  await ctx.route(/canva\.com|fonts\.googleapis|fonts\.gstatic/, (r) => r.fulfill({ status: 200, body: '' }));
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Ivy', last: LAST, b: BATCH, exp: Date.now() + 600000 })));
  await p.waitForSelector('.day-card');
  await p.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); });
  const rec = (id) => p.evaluate((id) => state.progress.practice[id], id);
  const open = async (id) => { const day = await p.evaluate((id) => dayOfModule(id), id); await p.evaluate(([d, id]) => openModule(d, id), [day, id]); await p.waitForSelector(`#px-${id}`); };
  // (plays an attempt through as kc-save.cjs does, the first `wrong` answers wrong: `how` 'start' from the intro, 'reset' to take
  // it again (↻ the whole check again: start does nothing on one finished), or nothing to go on with the round that's open)
  const play = (id, wrong, how) => p.evaluate(([id, wrong, how]) => { if(how) CSPractice[how](id);
    for(let n = 0; ; n++){ const w = CSPractice.where(id); if(w.at >= w.n) break; const st = w.step, bad = n < wrong;
      if(st.t === 'choice'){ const ok = st.options.findIndex((o) => o.ok); CSPractice.choose(id, bad ? (ok + 1) % st.options.length : ok); }
      else if(st.t === 'number'){ document.getElementById(`px-${id}-n`).value = String(bad ? st.answer + 1000 : st.answer); CSPractice.checkNumber(id); }
      else if(st.t === 'pick'){ st.items.forEach((x, i) => { document.getElementById(`px-${id}-p${i}`).checked = bad ? !x.ok : !!x.ok; }); CSPractice.checkPick(id); }
      else if(st.t === 'fields'){ st.fields.forEach((f, i) => { document.getElementById(`px-${id}-f${i}`).value = bad ? 'zzz' : f.answer; }); CSPractice.checkFields(id); }
      else if(st.t === 'order') (bad ? st.items.map((_, i) => i).reverse() : st.items.map((_, i) => i)).forEach((i) => CSPractice.pick(id, i));
      CSPractice.next(id); } }, [id, wrong, how || '']);
  const line = (sel) => p.evaluate((sel) => { const el = document.querySelector(sel); return el ? { t: el.textContent.replace(/\s+/g, ' ').trim(), s: [...el.querySelectorAll('.px-hist-s')].map((x) => ({ v: x.textContent, ok: x.classList.contains('ok'), day: x.title })) } : null; }, sel);

  // 1) a check taken before the history was kept: one run, at 56
  await open(KC);
  await p.evaluate((id) => { state.progress.practice = Object.assign({}, state.progress.practice, { [id]: { best: 56, last: 56, runs: 1, at: '2026-12-20T15:00:00.000Z', sim: id, missed: [] } }); }, KC);
  await play(KC, 3, 'start'); const r1 = await rec(KC);
  assert.deepEqual(r1.hist.map((x) => x[0]), [56, r1.last], 'the history starts from the run on record');
  assert.equal(r1.hist[0][1], '2026-12-20T15:00:00.000Z', 'with its day'); assert.equal(r1.hist[1][1], r1.at, 'and this attempt\'s');
  assert.ok(r1.last > 56 && r1.last < 100, 'three missed: ' + r1.last);
  // 2) the result card: both, the pass mark's in green, each with its day, and the last against the one before
  const pass = await p.evaluate(() => (window.CSScore || {}).PASS || 80);
  let h = await line(`#px-${KC} .px-done .px-hist`);
  assert.deepEqual(h.s.map((x) => [x.v, x.ok]), [['56', 56 >= pass], [String(r1.last), r1.last >= pass]], 'each score, in green from the pass mark');
  assert.equal(h.s[0].day, 'Dec 20', 'each says its day'); assert.ok(/^[A-Z][a-z]{2} \d{1,2}$/.test(h.s[1].day), 'this one\'s too: ' + h.s[1].day);
  // (the arrows are for the eye; a screen reader hears ", then")
  assert.equal(h.t, `📈 Your attempts: 56 → , then ${r1.last} ▲ up ${r1.last - 56} on the attempt before`, 'the line: ' + h.t);
  // (a 🎯 practice round of the misses isn't graded: nothing's added)
  await play(KC, 0, 'drill');
  assert.deepEqual((await rec(KC)).hist, r1.hist, 'a practice round adds nothing');
  // (graded again, every answer right)
  await play(KC, 0, 'reset'); const r2 = await rec(KC);
  assert.deepEqual(r2.hist.map((x) => x[0]), [56, r1.last, 100]);
  h = await line(`#px-${KC} .px-done .px-hist`); assert.match(h.t, new RegExp(`▲ up ${100 - r1.last} on the attempt before$`));
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r10-history-card.png' });
  // (the check's intro, after a reload)
  await p.waitForTimeout(1500); await p.reload(); await p.waitForSelector('#app main'); await p.waitForFunction(() => window.state && state.progress);
  await open(KC); await p.waitForSelector(`#px-${KC} .px-kc-intro`);
  h = await line(`#px-${KC} .px-kc-intro .px-hist`); assert.deepEqual(h.s.map((x) => x.v), ['56', String(r1.last), '100'], 'on the intro too, after a reload');
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r10-history-intro.png' });

  // 3) a simulation keeps no history
  await open(SIM); await play(SIM, 1, 'start'); await play(SIM, 0, 'reset');
  const sim = await rec(SIM); assert.equal(sim && sim.runs, 2, 'the simulation is graded, twice'); assert.equal(sim.hist, undefined, 'and keeps no history');
  assert.equal(await p.$$eval(`#px-${SIM} .px-hist`, (x) => x.length), 0, 'nor shows one');

  // 4) ten at most: a long history (12 runs, 10 kept) drops its oldest
  await p.evaluate((id) => { const r = state.progress.practice[id], hist = [40, 45, 50, 55, 60, 65, 70, 75, 80, 85].map((v, i) => [v, new Date(Date.UTC(2026, 11, 10 + i, 15)).toISOString()]);
    state.progress.practice = Object.assign({}, state.progress.practice, { [id]: Object.assign({}, r, { runs: 12, last: 85, hist }) }); }, KC);
  await open(KC); await play(KC, 2, 'reset'); const r3 = await rec(KC);
  assert.deepEqual(r3.hist.map((x) => x[0]), [45, 50, 55, 60, 65, 70, 75, 80, 85, r3.last], 'ten kept, the oldest gone');
  h = await line(`#px-${KC} .px-done .px-hist`); assert.ok(h.t.startsWith('📈 Your attempts (the last 10): 45 →'), 'says they\'re the last ten: ' + h.t);
  assert.equal(h.s.length, 10);
  await p.waitForTimeout(1500);   // (saved a moment later)

  // 5) the trainer: ✍️ Answers shows the scores in order
  const a = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  a.on('pageerror', (e) => errors.push('admin: ' + e.message));
  await a.goto(BASE); await a.waitForSelector('#gate-apass'); await a.fill('#gate-apass', 'ci-admin'); await a.click('#gate-box .go'); await a.waitForSelector('.day-card');
  await a.click('.nav button:has-text("Admin")'); await a.waitForTimeout(1000);
  await a.evaluate(() => LSHAdmin.go('score')); await a.click('.eash-sub-b:has-text("Checks & Simulations")'); await a.waitForTimeout(300);
  await a.evaluate((b) => LSHAdmin.batch(b), BATCH); await a.waitForSelector('.eash-kc');
  const id = await a.evaluate((last) => (state.admin.rows.find((r) => String(r.name || '').includes(last)) || {}).id, LAST);
  assert.ok(id, 'the trainee is on the trainer\'s list');
  await a.evaluate((id) => showAnswers(id), id); await a.waitForTimeout(800);
  const ans = await a.evaluate(() => [...document.querySelectorAll('.topic-list > li')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
  const [kcT, simT] = await a.evaluate((ids) => ids.map((id) => COURSE.days.flatMap((d) => d.modules).find((m) => m.id === id).title), [KC, SIM]);
  const kcLine = ans.find((t) => t.startsWith(`Day 1 · ${kcT}: best `)) || '', simLine = ans.find((t) => t.startsWith(`Day 3 · ${simT}: best `)) || '';
  console.log('answers tab:', JSON.stringify([kcLine.slice(0, 200), simLine.slice(0, 120)]));
  assert.ok(kcLine.includes(` · 📈 ${r3.hist.map((x) => x[0]).join(' → ')}`), '✍️ Answers: the scores in order: ' + kcLine.slice(0, 200));
  assert.ok(simLine && !simLine.includes('📈'), 'and none for a simulation: ' + simLine.slice(0, 120));
  assert.deepEqual(errors, [], 'no page errors');
  await browser.close(); console.log('OK');
})().catch((e) => { console.error(e); process.exit(1); });
