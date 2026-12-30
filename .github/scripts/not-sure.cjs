// 🤔 Not sure (js/cs-practice.js, js/lsh-admin-shell.js, index.html):
//   1) a graded Knowledge Check: each question's bar has 🤔 Not sure? (the ? key too, but not in a figure being typed), pressed
//      once marked, and still marked after a reload; once answered, the mark says so (and, when the answer was right, that it's in
//      the review); a question not marked shows nothing
//   2) the result: practice[<id>].unsure keeps the questions marked, right (1) or missed (0); the result card counts the ones right
//      but not sure of, the review lists them after the misses, and a practice round of them is a click away
//   3) 🔁 Go over what you missed: a chip for the check's ones not sure of, and the count in its line
//   3b) 🎲 the mixed review deals it after the misses, its bar says so; missed there, it stays on the list (and the chip with it)
//   4) that round: just those questions, not graded, with no 🤔 on its bar; each one right is ticked off: after a reload the intro
//      offers them all again, the review marks them right in practice, and the hub's chip has gone
//   4b) 🎲 got right in a mixed review, one not sure of is ticked off there too
//   5) 🤔 is on graded Knowledge Checks only: not on a practice round of misses, a simulation, a drill or a mixed review
//   6) the trainer: 📊 a miss not marked is one the trainee was sure of; the ones right but not sure of are listed, and the mixed
//      reviews' 🤔 ones got right; ✍️ Answers marks the miss that was marked and lists the ones right but not sure of
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const SHOTS = process.env.SHOTS || '';   // a folder for screenshots, when set
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const KC = 'd2-check', SIM = 'd3-medicare-portal';
// (a batch of its own: a 29th, 30th or 31st, days the other checks' random batches (1–28) and the fixed ones never use, so no
// other check's trainee lands in it and its trainer counts stay its own)
const LAST = 'Unsure' + Math.random().toString(36).slice(2, 7), BATCH = (() => { const ok = [];
  for (let m = 1; m <= 12; m++) for (const d of [29, 30, 31]) if (d <= new Date(2026, m, 0).getDate()) ok.push('B' + String(m).padStart(2, '0') + d + '26');
  return ok[Math.floor(Math.random() * ok.length)]; })();
const tidy = (t) => String(t || '').replace(/\s+/g, ' ').trim();
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.route(/canva\.com|fonts\.googleapis|fonts\.gstatic/, (r) => r.fulfill({ status: 200, body: '' }));
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Noor', last: LAST, b: BATCH, exp: Date.now() + 600000 })));
  await p.waitForSelector('.day-card');
  await p.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); });
  const where = (id) => p.evaluate((id) => CSPractice.where(id), id);
  const rec = (id) => p.evaluate((id) => state.progress.practice[id], id);
  const open = async (id) => { const day = await p.evaluate((id) => dayOfModule(id), id); await p.evaluate(([d, id]) => openModule(d, id), [day, id]); await p.waitForSelector(`#px-${id}`); return day; };
  const practicePage = async () => { await p.click('.nav button:has-text("Practice")'); await p.waitForSelector('.lab-card'); };
  const bar = (id) => p.evaluate((id) => { const b = document.querySelector(`#px-${id} .px-kc-task .px-unsure`), t = document.querySelector(`#px-${id} .px-kc-task .px-unsure-tag`);
    return { btn: b ? { pressed: b.getAttribute('aria-pressed'), text: b.textContent, on: b.classList.contains('on') } : null, tag: t ? t.textContent : null }; }, id);
  const blur = () => p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
  const answer = async (id, wrong) => { const st = (await where(id)).step, box = `#px-${id}`;
    if (st.t === 'choice') { const right = st.options.findIndex((o) => o.ok); await p.locator(`${box} .px-opt[data-i="${wrong ? (right + 1) % st.options.length : right}"]`).click(); }
    else if (st.t === 'number') { await p.fill(`#px-${id}-n`, String(wrong ? st.answer + 1000 : st.answer)); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'pick') { for (const [i, x] of st.items.entries()) if (!!x.ok !== (wrong && i === 0)) await p.check(`#px-${id}-p${i}`); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'fields') { for (const [i, f] of st.fields.entries()) await p.fill(`#px-${id}-f${i}`, wrong ? 'zzz' : f.answer); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'order') { for (const item of wrong ? st.items.slice().reverse() : st.items) await p.locator(`${box} .px-opt`, { hasText: item }).first().click(); }
    return st; };
  const next = (id) => p.click(`#px-${id} .px-next button`);

  // ✍️ 1) the check: question 1 marked by key, unmarked, marked by a click, kept over a reload, answered right; question 2 marked
  // and missed; question 3 missed without a mark; a figure being typed takes the ? as typed; the rest right
  await open(KC);
  assert.match(await p.textContent(`#px-${KC} .px-kc-intro .px-keys-tip`), /🤔 Not sure of one\? Press \? before you answer\./, 'the keys say ?');
  await p.click(`#px-${KC} .px-kc-intro button.btn-primary`); await p.waitForSelector(`#px-${KC} .px-kc-task .px-unsure`);
  assert.deepEqual((await bar(KC)).btn, { pressed: 'false', text: '🤔 Not sure?', on: false }, 'each question\'s bar: Not sure?');
  await blur(); await p.keyboard.press('?');
  assert.deepEqual((await bar(KC)).btn, { pressed: 'true', text: '🤔 Marked not sure', on: true }, '? marks it');
  await p.keyboard.press('?'); assert.equal((await bar(KC)).btn.pressed, 'false', '? again unmarks it');
  await p.click(`#px-${KC} .px-kc-task .px-unsure`); assert.equal((await bar(KC)).btn.pressed, 'true', 'a click marks it');
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r9-marked.png' });
  const q0 = (await where(KC)).step.q;
  await p.waitForTimeout(1500); await p.reload(); await p.waitForSelector('#app main'); await p.waitForFunction(() => window.state && state.progress);
  await open(KC); await p.waitForSelector(`#px-${KC} .px-kc-task`);
  assert.equal((await where(KC)).step.q, q0, 'back on the same question');
  assert.equal((await bar(KC)).btn.pressed, 'true', 'still marked after a reload');
  await answer(KC, false);
  assert.deepEqual(await bar(KC), { btn: null, tag: '🤔 Marked not sure: it\'s in your review' }, 'answered right: the mark says it\'s in the review');
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r9-unsure.png' });
  await next(KC);
  await p.click(`#px-${KC} .px-kc-task .px-unsure`); const q1 = (await answer(KC, true)).q;
  assert.deepEqual(await bar(KC), { btn: null, tag: '🤔 Marked not sure' }, 'missed: just the mark');
  await next(KC);
  const q2 = (await answer(KC, true)).q;
  assert.deepEqual(await bar(KC), { btn: null, tag: null }, 'not marked: nothing on the bar once answered');
  await next(KC);
  let typed = false;
  for (;;) { const w = await where(KC); if (w.at >= w.n) break;
    if (w.step.t === 'number' && !typed) { await p.focus(`#px-${KC}-n`); await p.keyboard.press('?');
      assert.equal(await p.inputValue(`#px-${KC}-n`), '?', 'in a figure being typed, ? is typed'); assert.equal((await bar(KC)).btn.pressed, 'false', '…and marks nothing'); typed = true; }
    await answer(KC, false); await next(KC); }
  assert.ok(typed, 'the check has a figure to type');

  // 📋 2) the result
  const r0 = await rec(KC);
  console.log('unsure:', JSON.stringify(r0.unsure));
  assert.deepEqual(r0.unsure.map((x) => [x[1], x[2]]), [[tidy(q0).slice(0, 200), 1], [tidy(q1).slice(0, 200), 0]], 'kept: right (1), missed (0)');
  assert.deepEqual(r0.missed.map((x) => x[1]), [tidy(q1).slice(0, 200), tidy(q2).slice(0, 200)]);
  assert.match(await p.textContent(`#px-${KC} .px-unsure-sum`), /^🤔 1 right that you weren't sure of: it's in your review/, 'the result card counts it');
  assert.equal(tidy(await p.textContent(`#px-${KC} .px-rvw-open`)), '📋 Review the 2 you missed and 1 you weren\'t sure of');
  assert.equal(tidy(await p.textContent(`#px-${KC} .px-doubt-b`)), '🤔 Practice the 1 you weren\'t sure of');
  await p.click(`#px-${KC} .px-rvw-open`); await p.waitForSelector(`#px-rvw-${KC}[open]`);
  const items = await p.$$eval(`#px-rvw-${KC} .px-rvw-list > li`, (l) => l.map((x) => ({ doubt: x.classList.contains('px-rvw-doubt'), t: x.textContent.replace(/\s+/g, ' ').trim() })));
  assert.deepEqual(items.map((x) => x.doubt), [false, false, true], 'the misses, then the one not sure of');
  assert.ok(items[2].t.startsWith('🤔 Right, but you weren\'t sure') && items[2].t.includes(tidy(q0)) && /✅ /.test(items[2].t), 'with its question and the answer: ' + items[2].t.slice(0, 120));
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r9-review.png' });
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);

  // 🔁 3) the hub
  await practicePage();
  assert.match(await p.textContent('.pxr-sum'), / · 🤔 1 you weren't sure of$/, 'the hub\'s line counts it');
  await p.click('.pxr-strip'); await p.waitForSelector('#px-hub[open] .pxr-doubt');
  const chips = await p.$$eval('#px-hub .pxr-doubt .px-kc-part', (b) => b.map((x) => ({ id: x.dataset.id, t: x.textContent.replace(/\s+/g, ' ').trim() })));
  assert.deepEqual(chips, [{ id: KC, t: 'Day 2 · 1 question 🤔 Practice' }]);
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r9-hub.png' });

  // 🎲 3b) the mixed review: the 2 misses, then the one not sure of, said on its bar; missed there, it stays on the list
  assert.match(await p.textContent('#px-hub .pxr-b > .pxr-mix'), /the ones still to get right first, then the 🤔 ones you weren't sure of:/, 'the hub\'s 🎲 line says so');
  await p.click('#px-hub .pxr-mix .btn:has-text("Mixed review")'); await p.waitForSelector('#px-win[open] #px-cs-mix .px-kc-intro');
  assert.equal(tidy(await p.textContent('#px-cs-mix .px-kc-intro p')), '10 questions from Day 2\'s Knowledge Check, in a new mix, with the 2 you\'ve still to get right and one you weren\'t sure of.');
  assert.match(await p.textContent('#px-cs-mix .px-kc-intro .px-meta'), /🤔 Each one you weren't sure of is ticked off once you get it right here\./);
  await p.click('#px-cs-mix .px-kc-intro .btn-primary'); await p.waitForSelector('#px-cs-mix .px-kc-task');
  const dealt = { miss: 0, doubt: [] };
  for (;;) { const w = await where('cs-mix'); if (w.at >= w.n) break; const st = w.step;
    if (st.doubt) { dealt.doubt.push(tidy(st.q)); assert.match(await p.textContent('#px-cs-mix .px-kc-task'), /· 🤔 Not sure last time$/, 'its bar says so');
      assert.equal(await p.$$eval('#px-cs-mix .px-unsure', (x) => x.length), 0, 'and has no 🤔 Not sure? of its own'); if (SHOTS) await p.screenshot({ path: SHOTS + 'r10-mix-doubt.png' }); }
    if (st.miss) dealt.miss++;
    await answer('cs-mix', !!(st.doubt || st.miss)); await next('cs-mix'); }
  assert.deepEqual([dealt.miss, dealt.doubt], [2, [tidy(q0)]], 'the 2 misses and the one not sure of');
  assert.equal(tidy(await p.textContent('#px-cs-mix .px-done-doubt')), '🤔 0 of 1 you weren\'t sure of are right this time · one stays on your list to practice');
  const mx0 = await p.evaluate(() => state.progress.mix); assert.deepEqual([mx0.doubts, mx0.doubtsRight], [1, 0], 'progress.mix counts it');
  assert.ok(!((await rec(KC)).practiced || []).includes(tidy(q0).slice(0, 200)), 'missed in the mix: still to practice');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await practicePage(); await p.click('.pxr-strip'); await p.waitForSelector('#px-hub[open] .pxr-doubt');
  assert.deepEqual(await p.$$eval('#px-hub .pxr-doubt .px-kc-part', (b) => b.map((x) => x.textContent.replace(/\s+/g, ' ').trim())), ['Day 2 · 1 question 🤔 Practice'], 'its chip stays');

  // 🎯 4) the round of the ones not sure of, from the hub's chip
  await p.click('#px-hub .pxr-doubt .px-kc-part'); await p.waitForSelector(`#px-${KC} .px-kc-task`);
  let w = await where(KC); assert.deepEqual([w.drill, w.at, w.n, tidy(w.step.q)], [true, 0, 1, tidy(q0)], 'just the one not sure of');
  assert.equal(tidy(await p.textContent(`#px-${KC} .px-pill-drill`)), '🤔 The ones you weren\'t sure of · not graded');
  assert.deepEqual(await bar(KC), { btn: null, tag: null }, 'no 🤔 on a practice round');
  await answer(KC, false); await next(KC);
  assert.equal(tidy(await p.textContent(`#px-${KC} .px-done h3`)), '🤔 The ones you weren\'t sure of: 1 of 1 right');
  assert.ok((await p.$$eval(`#px-${KC} .px-done-go button`, (b) => b.map((x) => x.textContent.trim()))).includes('🤔 The ones you weren\'t sure of, again'));
  assert.ok((await rec(KC)).practiced.includes(tidy(q0).slice(0, 200)), 'ticked off');
  assert.equal((await rec(KC)).last, r0.last, 'not graded: the result stays');
  await p.waitForTimeout(1500); await p.reload(); await p.waitForSelector('#app main'); await p.waitForFunction(() => window.state && state.progress);
  await open(KC); await p.waitForSelector(`#px-${KC} .px-kc-intro`);
  assert.equal(tidy(await p.textContent(`#px-${KC} .px-doubt-b`)), '🤔 Practice all 1 you weren\'t sure of again (✓ each one right in practice)');
  assert.equal(tidy(await p.textContent(`#px-${KC} .px-rvw-open`)), '📋 Review the 2 you missed and 1 you weren\'t sure of last time');
  assert.match(await p.textContent(`#px-rvw-${KC} .px-rvw-doubt`), /^✓ Right in practice🤔 Right, but you weren't sure/, 'the review ticks it off');
  await practicePage();
  assert.doesNotMatch(await p.textContent('.pxr-sum'), /🤔/, 'the hub\'s line has none left');
  assert.equal(await p.$$eval('#px-hub .pxr-doubt', (x) => x.length), 0, 'and no chip');

  // 5) 🤔 on graded Knowledge Checks only
  await open(KC); await p.evaluate((id) => CSPractice.drill(id), KC); await p.waitForSelector(`#px-${KC} .px-kc-task`);
  assert.equal((await where(KC)).drill, true); assert.deepEqual(await bar(KC), { btn: null, tag: null }, 'not on a practice round of misses');
  await open(SIM); await p.click(`#px-${SIM} .px-intro .btn-primary`); await p.waitForSelector(`#px-${SIM} .px-q`);
  assert.equal(await p.$$eval(`#px-${SIM} .px-unsure`, (x) => x.length), 0, 'not on a simulation');
  await practicePage(); await p.evaluate(() => CSPractice.drills('match')); await p.waitForSelector('#px-win[open] .px-q');
  assert.equal(await p.$$eval('#px-win .px-unsure', (x) => x.length), 0, 'not on a drill');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // 🎲 4b) and not on a mixed review, where one not sure of, got right, is ticked off (set back as still to practise first, as
  // it was before the round in 4)
  await p.evaluate(([id, q]) => { const r = state.progress.practice[id]; state.progress.practice = Object.assign({}, state.progress.practice, { [id]: Object.assign({}, r, { practiced: (r.practiced || []).filter((x) => x !== q) }) }); }, [KC, tidy(q0).slice(0, 200)]);
  await p.evaluate(() => CSPractice.mix(true)); await p.waitForSelector('#px-win[open] .px-kc-intro .btn-primary'); await p.click('#px-win .px-kc-intro .btn-primary'); await p.waitForSelector('#px-win .px-kc-task');
  assert.equal(await p.$$eval('#px-win .px-unsure', (x) => x.length), 0, 'not on a mixed review');
  let again = 0;
  for (;;) { const w = await where('cs-mix'); if (w.at >= w.n) break; if (w.step.doubt) again++; await answer('cs-mix', false); await next('cs-mix'); }
  assert.equal(again, 1, 'dealt again');
  assert.equal(tidy(await p.textContent('#px-cs-mix .px-done-doubt')), '🤔 1 of 1 you weren\'t sure of is right this time: ticked off');
  assert.ok((await rec(KC)).practiced.includes(tidy(q0).slice(0, 200)), 'got right in the mix: ticked off');
  const mx1 = await p.evaluate(() => state.progress.mix); assert.deepEqual([mx1.doubts, mx1.doubtsRight], [2, 1]);
  await p.keyboard.press('Escape'); await p.waitForTimeout(1500);   // (saved a moment later)

  // 📊 6) the trainer
  const a = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  a.on('pageerror', (e) => errors.push('admin: ' + e.message));
  await a.goto(BASE); await a.waitForSelector('#gate-apass'); await a.fill('#gate-apass', 'ci-admin'); await a.click('#gate-box .go'); await a.waitForSelector('.day-card');
  await a.click('.nav button:has-text("Admin")'); await a.waitForTimeout(1000);
  await a.evaluate(() => LSHAdmin.go('score'));
  await a.click('.eash-sub-b:has-text("Checks & Simulations")'); await a.waitForTimeout(300);
  await a.evaluate((b) => LSHAdmin.batch(b), BATCH); await a.waitForSelector('.eash-kc');
  const card = await a.evaluate(() => { const c = [...document.querySelectorAll('.eash-kc')].find((x) => /^✍️ Day 2 · /.test(x.querySelector('h4').textContent));
    return { miss: [...c.querySelectorAll('.eash-kc-miss:not(.eash-kc-doubt):not(.eash-kc-rep) > li')].map((l) => l.textContent.replace(/\s+/g, ' ').trim()), doubt: [...c.querySelectorAll('.eash-kc-doubt > li')].map((l) => l.textContent.replace(/\s+/g, ' ').trim()) }; });
  console.log('trainer sees:', JSON.stringify(card).slice(0, 600));
  const line = (q) => card.miss.find((t) => t.includes(tidy(q).slice(0, 60)));
  assert.match(line(q2) || '', /⚠ Sure of a wrong answer: 1 of the 1 who missed it$/, 'a miss not marked: sure of a wrong answer');
  assert.doesNotMatch(line(q1) || 'missing', /Sure of a wrong answer/, 'a miss marked not sure: a guess');
  assert.deepEqual(card.doubt, ['1 of 1 ' + tidy(q0)], 'the ones right but not sure of');
  const mixStat = await a.evaluate(() => [...document.querySelectorAll('.eash-kc-dr .eash-kc-stats > span')].map((s) => s.textContent).find((t) => /^🤔/.test(t)) || '');
  assert.equal(mixStat, '🤔 Not-sure ones right in a mix 1 of 2', '📊 the mixed reviews\' ones not sure of, got right');
  await a.evaluate(() => [...document.querySelectorAll('.eash-kc')].find((x) => /^✍️ Day 2 · /.test(x.querySelector('h4').textContent)).scrollIntoView({ block: 'center' }));
  if (SHOTS) await a.screenshot({ path: SHOTS + 'r9-admin.png' });
  const id = await a.evaluate((last) => (state.admin.rows.find((r) => String(r.name || '').includes(last)) || {}).id, LAST);
  await a.evaluate((id) => showAnswers(id), id); await a.waitForTimeout(800);
  const ans = await a.evaluate(() => { const li = [...document.querySelectorAll('.topic-list > li')].find((x) => /^Day 2 · Knowledge Check/.test(x.textContent.trim()));
    return { missed: [...li.querySelectorAll('.ad-missed:not(.ad-unsure) li')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()), unsure: [...li.querySelectorAll('.ad-unsure li')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()), sum: (li.querySelector('.ad-unsure summary') || {}).textContent }; });
  console.log('answers tab:', JSON.stringify(ans).slice(0, 500));
  assert.equal(ans.missed.length, 2); assert.ok(ans.missed[0].includes('🤔 Marked not sure') && !ans.missed[1].includes('🤔'), 'the miss that was marked says so');
  assert.equal(ans.sum, '🤔 Right, but not sure: 1'); assert.deepEqual(ans.unsure, [tidy(q0)]);
  const mixLine = await a.evaluate(() => ([...document.querySelectorAll('.topic-list > li')].map((x) => x.textContent.replace(/\s+/g, ' ').trim()).find((t) => /^🎲/.test(t))) || '');
  assert.match(mixLine, / · 🤔 1 of 2 they weren't sure of got right/, '✍️ Answers: the mixed reviews\' ones not sure of: ' + mixLine);
  assert.deepEqual(errors, [], 'no page errors');
  await browser.close(); console.log('OK');
})().catch((e) => { console.error(e); process.exit(1); });
