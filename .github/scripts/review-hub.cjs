// 🔁 Going over what was missed (js/cs-practice.js, js/cs-practice-days.js, js/lsh-admin-shell.js):
//   1) a Knowledge Check with questions missed: a screen reader hears each answer (right or not, and the right answer), Next takes
//      the focus (one Enter, one question on), and the result card lists the lessons behind the misses, each opening beside the page
//   2) practice rounds remember what was answered right: the next round offers only what's left, then every one again
//   3) after a reload: the check's intro and its review tick off what's now right in practice
//   4) the Practice page's 🔁 Go over what you missed: one line on the page (the day's activity cards stay on screen), the list in a
//      window: each activity with misses, in day order, its review, the lessons behind what's left, and a simulation's practice round
//      opened from there; it isn't in a day's steps
//   5) 🚩 a question reported from the review stays reported after a reload
//   6) a graded retake starts the ticks over (the check leaves the list once nothing is missed)
//   6b) 📉 the weakest parts across the checks: each part under the pass mark on its last attempt, weakest first, across days;
//      a chip practises its part (every question in it), or opens the check on a retake under way
//   7) the trainer sees the report under 📊 Checks & Simulations: who sent it, what's wrong and their note
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const SHOTS = process.env.SHOTS || '';   // a folder for screenshots, when set
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const KC = process.env.KC || 'd1-check', SIM = process.env.SIM || 'd3-medicare-portal', WRONG = [0, 3, 7, 11];
const NOTE = 'Two of these answers read the same to me.';
const LAST = 'Hub' + Math.random().toString(36).slice(2, 7), BATCH = 'B' + String(Math.floor(Math.random() * 12) + 1).padStart(2, '0') + String(Math.floor(Math.random() * 28) + 1).padStart(2, '0') + '26';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.route(/canva\.com|fonts\.googleapis|fonts\.gstatic/, (r) => r.fulfill({ status: 200, body: '' }));
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Remy', last: LAST, b: BATCH, exp: Date.now() + 600000 })));
  await p.waitForSelector('.day-card');
  await p.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); });
  const where = (id) => p.evaluate((id) => CSPractice.where(id), id);
  const rec = (id) => p.evaluate((id) => state.progress.practice[id], id);
  const openSim = async (id) => { const d = await p.evaluate((id) => dayOfModule(id), id); await p.click('.nav button:has-text("Practice")'); await p.waitForSelector('.lab-card');
    await p.click(`.pxd-tab:has-text("Day ${d}")`); await p.click(`.lab-card[onclick*="'${id}'"] .lab-open`); await p.waitForSelector(`#px-${id}`); };
  const open = async (id) => { const day = await p.evaluate((id) => dayOfModule(id), id); await p.evaluate(([d, id]) => openModule(d, id), [day, id]); await p.waitForSelector(`#px-${id}`); return day; };
  const practicePage = async () => { await p.click('.nav button:has-text("Practice")'); await p.waitForSelector('.lab-card'); };
  const answer = async (id, wrong) => { const st = (await where(id)).step, box = `#px-${id}`;
    if (st.t === 'choice') { const right = st.options.findIndex((o) => o.ok); await p.locator(`${box} .px-opt[data-i="${wrong ? (right + 1) % st.options.length : right}"]`).click(); }
    else if (st.t === 'number') { await p.fill(`#px-${id}-n`, String(wrong ? st.answer + 1000 : st.answer)); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'pick') { for (const [i, x] of st.items.entries()) if (!!x.ok !== (wrong && i === 0)) await p.check(`#px-${id}-p${i}`); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'fields') { for (const [i, f] of st.fields.entries()) await p.fill(`#px-${id}-f${i}`, wrong ? 'zzz' : f.answer); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'order') { for (const item of wrong ? st.items.slice().reverse() : st.items) await p.locator(`${box} .px-opt`, { hasText: item }).first().click(); }
    await p.click(`${box} .px-next button`); return st; };
  const finishRound = async (id, wrongAt) => { let n = 0; for (;;) { const w = await where(id); if (w.at >= w.n) break; await answer(id, wrongAt(n)); n++; } return n; };
  const hush = () => p.evaluate(() => { const l = document.getElementById('px-live'); if (l) l.textContent = ''; });
  const heard = async (re) => { await p.waitForFunction((re) => { const t = (document.getElementById('px-live') || {}).textContent || ''; return re ? new RegExp(re).test(t) : t; }, re ? re.source : '', { timeout: 3000 }).catch(() => {}); return p.textContent('#px-live'); };
  const lessonOpens = async (btn) => { await p.click(btn); await p.waitForSelector('#px-lesson[open]'); await p.waitForTimeout(700);
    const d = await p.evaluate(() => { const d = document.getElementById('px-lesson'), img = d.querySelector('.px-look-b img'); return { head: d.querySelector('.px-rvw-h b').textContent, img: img ? img.naturalWidth : null, guide: !!d.querySelector('.px-rvw-guide') }; });
    assert.ok(d.img > 0 || d.guide, 'the lesson shows its slide or its guide: ' + JSON.stringify(d)); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    assert.equal(await p.evaluate(() => document.getElementById('px-lesson').open), false, 'Escape closes it'); return d; };

  // ✍️♿ 1) the check: the first two answers by hand (what a screen reader hears; where the focus goes), WRONG missed
  await open(KC);
  await p.click(`#px-${KC} .px-kc-intro button.btn-primary`);
  let k = 0, heardBoth = 0;
  for (;;) { const w = await where(KC); if (w.at >= w.n) break;
    if (heardBoth < 2 && w.step.t === 'choice') {
      const right = w.step.options.findIndex((o) => o.ok), wrong = WRONG.includes(k);
      await hush(); await p.locator(`#px-${KC} .px-opt[data-i="${wrong ? (right + 1) % w.step.options.length : right}"]`).click();
      const said = await heard(), sr = await p.evaluate(() => { const l = document.getElementById('px-live'), b = l.getBoundingClientRect(); return { role: l.getAttribute('role'), live: l.getAttribute('aria-live'), w: b.width, out: !l.closest('.px-box'), focus: !!(document.activeElement && document.activeElement.closest('.px-next')) }; });
      console.log('heard:', JSON.stringify(said.slice(0, 160)), JSON.stringify(sr));
      if (wrong) { assert.match(said, /^Not quite\. The right answer: /); assert.ok(said.includes(w.step.options[right].a.slice(0, 40)), 'it says the right answer'); }
      else assert.match(said, /^Right\./);
      assert.deepEqual([sr.role, sr.live, sr.w <= 1, sr.out, sr.focus], ['status', 'polite', true, true, true], 'a polite live region, out of sight and outside the redrawn box; Next has the focus');
      await p.keyboard.press('Enter'); assert.equal((await where(KC)).at, w.at + 1, 'Enter on Next goes on one question');
      heardBoth++; k++; continue; }
    await answer(KC, WRONG.includes(k)); k++; }
  assert.equal(heardBoth, 2);
  const kcRec = await rec(KC); assert.equal(kcRec.missed.length, WRONG.length);
  const doneSaid = await heard(/^Score: /); console.log('heard at the end:', JSON.stringify(doneSaid)); assert.match(doneSaid, /^Score: \d+\/100\./);
  // 📖 the lessons behind the misses: once each, a click opens one beside the page
  const go = await p.evaluate((id) => ({ h: (document.querySelector(`#px-${id} .px-go-h`) || {}).textContent, src: [...document.querySelectorAll(`#px-${id} .px-go-b`)].map((b) => b.dataset.src) }), KC);
  const want = await p.evaluate((id) => { const each = CSPractice.steps(CS_PRACTICE[moduleById(id).sim]); return [...new Set(state.progress.practice[id].missed.map((x) => each[x[0]].st.src).filter(Boolean))]; }, KC);
  console.log('lessons on the result card:', go.h, JSON.stringify(go.src));
  assert.ok(want.length >= 2, 'the misses have lessons'); assert.deepEqual(go.src.slice().sort(), want.slice().sort(), 'each lesson behind a miss, once');
  if (SHOTS) { await p.locator(`#px-${KC} .px-go`).scrollIntoViewIfNeeded(); await p.screenshot({ path: SHOTS + 'r4-result.png' }); }
  console.log('lesson window:', JSON.stringify(await lessonOpens(`#px-${KC} .px-go-b >> nth=0`)));

  // 🎯 2) practice rounds remember: 2 right and 2 missed, then the 2 left, then all again
  assert.match(await p.textContent(`#px-${KC} .px-done-go`), new RegExp(`Practice the ${WRONG.length} you missed`));
  await p.click(`#px-${KC} button:has-text("Practice the ${WRONG.length} you missed")`);
  assert.equal(await finishRound(KC, (n) => n >= 2), WRONG.length);
  assert.equal((await rec(KC)).practiced.length, 2, 'the two answered right in practice are kept');
  let card = await p.textContent(`#px-${KC} .px-done`); console.log('practice round 1:', card.replace(/\s+/g, ' ').slice(0, 300));
  assert.match(card, /✓ 2 of 4 you missed on your last attempt are now right in practice/); assert.match(card, /Practice the 2 still to get right/);
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r4-drill.png' });
  await p.click(`#px-${KC} button:has-text("Practice the 2 still to get right")`);
  assert.deepEqual(await p.evaluate((id) => { const w = CSPractice.where(id); return [w.n, w.drill]; }, KC), [2, true], 'the next round offers only what is left');
  await finishRound(KC, () => false);
  card = await p.textContent(`#px-${KC} .px-done`); console.log('practice round 2:', card.replace(/\s+/g, ' ').slice(0, 300));
  assert.match(card, /✓ All 4 you missed on your last attempt are now right in practice/); assert.match(card, /every one right in practice: take the whole check again to raise your score/);
  await p.click(`#px-${KC} button:has-text("Practice all 4 again")`);
  assert.equal((await where(KC)).n, 4, 'all again: every question missed');
  await finishRound(KC, () => false);
  const kcNow = await rec(KC); assert.deepEqual([kcNow.practiced.length, kcNow.runs, kcNow.best], [4, 1, kcRec.best], 'practice rounds are not graded');
  assert.deepEqual(Object.keys(kcNow.fixedAt || {}).sort(), kcNow.practiced.slice().sort(), '🗓 each miss put right has the day it was put right, for its second look');

  // 📋 3) after a reload: the intro and the last attempt's review tick off what's now right in practice
  await p.reload(); await p.waitForSelector('#app main'); await p.waitForFunction(() => window.state && state.progress && state.progress.practice); await open(KC);
  assert.match(await p.textContent(`#px-${KC} .px-kc-intro`), /Practice all 4 again/);
  await p.click(`#px-${KC} button:has-text("you missed last time")`); await p.waitForTimeout(300);
  const rv = await p.evaluate((id) => ({ head: document.querySelector(`#px-rvw-${id} .px-rvw-h`).textContent, ticks: document.querySelectorAll(`#px-rvw-${id} .px-rvw-done`).length }), KC);
  console.log('review after reload:', JSON.stringify(rv)); assert.match(rv.head, /✓ 4 now right in practice/); assert.equal(rv.ticks, 4);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);

  // 🎯 4) a simulation with 2 steps missed, then the Practice page's 🔁 Go over what you missed
  // (the two steps missed are ones with a lesson, after the first: the list then has lessons to open)
  const SW = await p.evaluate((id) => CSPractice.steps(CS_PRACTICE[moduleById(id).sim]).map((x, i) => [i, !!x.st.src]).filter(([i, s]) => s && i > 0).slice(0, 2).map(([i]) => i), SIM);
  assert.equal(SW.length, 2, 'the simulation has steps with lessons');
  await openSim(SIM); await p.click(`#px-${SIM} .px-intro button.btn-primary`);
  await finishRound(SIM, (n) => SW.includes(n));
  const simRec = await rec(SIM); assert.equal(simRec.missed.length, SW.length);
  await practicePage(); await p.waitForSelector('.pxr');
  const panel = async () => p.evaluate(() => { const d = document.querySelector('.pxr'), h = document.getElementById('px-hub'), c = document.querySelector('.lab-card').getBoundingClientRect();
    return { open: h.open, sum: d.querySelector('.pxr-strip').textContent.replace(/\s+/g, ' '), card: [Math.round(c.height), Math.round(c.bottom), innerHeight],
      rows: [...h.querySelectorAll('.pxr-row')].map((r) => ({ id: r.dataset.id, t: r.textContent.replace(/\s+/g, ' ').trim() })), lessons: [...h.querySelectorAll('.px-go-b')].map((b) => b.dataset.src) }; });
  const hubOpen = () => p.evaluate(() => document.getElementById('px-hub').open);
  let pn = await panel(); console.log('panel:', JSON.stringify(pn, null, 1).slice(0, 1400));
  assert.equal(pn.open, false, 'the list waits in its window'); assert.match(pn.sum, /Go over what you missed\s*2 questions still to get right · 2 activities\s*Open/);
  assert.ok(pn.card[0] > 100 && pn.card[1] <= pn.card[2], 'the line leaves the day\'s activity cards on screen: ' + JSON.stringify(pn.card));
  assert.deepEqual(pn.rows.map((r) => r.id), [KC, SIM], 'each activity with misses, in day order');
  assert.match(pn.rows[0].t, /Day 1 · Knowledge Check.*4 missed on your last attempt · ✓ 4 now right in practice.*Review.*Take the check again/);
  assert.match(pn.rows[1].t, /Day 3 · .*2 missed on your last run.*Review.*Practice the 2/);
  const simSrc = await p.evaluate((id) => { const each = CSPractice.steps(CS_PRACTICE[moduleById(id).sim]); return [...new Set(state.progress.practice[id].missed.map((x) => each[x[0]].st.src).filter(Boolean))]; }, SIM);
  assert.deepEqual(pn.lessons.slice().sort(), simSrc.slice().sort(), 'the lessons behind what is still to get right (the check\'s are all right in practice)');
  await p.click('.pxr-strip'); await p.waitForSelector('#px-hub[open]');
  assert.ok(simSrc.length >= 1); await lessonOpens('.pxr .px-go-b >> nth=0'); assert.equal(await hubOpen(), true, 'a lesson opens over the list, and closes back to it');
  // 🚩 5) report a step from the panel's review: a reason first, then it's sent
  await p.click(`.pxr-row[data-id="${SIM}"] .px-rvw-open`); await p.waitForSelector(`#px-rvw-${SIM}[open]`);
  await p.click(`#px-rvw-${SIM} .px-rep >> nth=0 >> summary`);
  await p.click(`#px-rvw-${SIM} .px-rep-b >> nth=0 >> button`);
  assert.equal(await p.evaluate(() => (state.progress.reports || []).length), 0, 'nothing is sent without a reason');
  assert.equal(await p.textContent(`#px-rvw-${SIM} .px-rep-err >> nth=0`), 'Pick what\'s wrong with it first.', 'the form says so itself (a toast would sit under the window)');
  await p.check(`#px-rvw-${SIM} .px-rep-b >> nth=0 >> input[value="unclear"]`); await p.fill(`#px-rvw-${SIM} .px-rep-b >> nth=0 >> textarea`, NOTE);
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r4-report.png' });
  await p.click(`#px-rvw-${SIM} .px-rep-b >> nth=0 >> button`);
  const reps = await p.evaluate(() => state.progress.reports); console.log('reports:', JSON.stringify(reps));
  assert.equal(reps.length, 1); assert.deepEqual([reps[0].m, reps[0].why, reps[0].note], [SIM, 'unclear', NOTE]); assert.ok(simRec.missed.some((x) => x[1] === reps[0].q && x[0] === reps[0].k), 'the step reported is one missed');
  assert.match(await p.textContent(`#px-rvw-${SIM} .px-rep-sent`), /Sent to your trainer: The question is unclear/);
  assert.equal(await p.evaluate(() => document.activeElement.className), 'px-rep-sent', 'the thank-you takes the focus (it is read out; the window keeps the focus)');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  assert.equal(await hubOpen(), true, 'the review closes back to the list');
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r4-panel.png' });
  // the simulation's practice round opens from the list, with just what's left
  await p.click(`.pxr-row[data-id="${SIM}"] button:has-text("Practice the 2")`); await p.waitForSelector(`#px-${SIM}`);
  assert.deepEqual(await p.evaluate((id) => { const w = CSPractice.where(id); return [w.n, w.drill, w.at]; }, SIM), [2, true, 0], 'its practice round, from the start');
  await finishRound(SIM, () => false);
  assert.match(await p.textContent(`#px-${SIM} .px-done`), /✓ All 2 you missed on your last run are now right in practice/);
  await practicePage(); pn = await panel();
  assert.equal(pn.open, false, 'the list closed when the practice round opened'); assert.match(pn.sum, /Every miss is now right in practice/);
  assert.match(pn.rows[1].t, /✓ 2 now right in practice.*Run it again/); assert.deepEqual(pn.lessons, [], 'no lesson left to go over');
  await p.evaluate(() => goto('day', 1)); await p.waitForTimeout(300);
  assert.equal(await p.evaluate(() => document.querySelectorAll('.pxr').length), 0, 'not in a day\'s steps');

  // 🔄 after a reload the step stays reported (no second form); 6) a graded retake starts the check's ticks over
  await p.reload(); await p.waitForSelector('#app main'); await p.waitForFunction(() => window.state && state.progress && state.progress.practice);
  await practicePage(); await p.click('.pxr-strip'); await p.click(`.pxr-row[data-id="${SIM}"] .px-rvw-open`); await p.waitForSelector(`#px-rvw-${SIM}[open]`);
  const kept = await p.evaluate((id) => ({ sent: [...document.querySelectorAll(`#px-rvw-${id} .px-rep-sent`)].map((x) => x.textContent), forms: document.querySelectorAll(`#px-rvw-${id} .px-rep`).length }), SIM);
  console.log('after reload:', JSON.stringify(kept)); assert.deepEqual(kept.sent, [`🚩 Reported to your trainer: The question is unclear · “${NOTE}”`]); assert.equal(kept.forms, SW.length - 1);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await open(KC); await p.click(`#px-${KC} .px-kc-intro button.btn-primary`); await finishRound(KC, () => false);
  const retook = await rec(KC); assert.deepEqual([retook.runs, retook.missed.length, retook.practiced, retook.fixedAt, retook.looked], [2, 0, undefined, undefined, undefined], 'a graded retake starts over (its ticks and 🗓 second looks too)');
  await practicePage(); pn = await panel(); assert.deepEqual(pn.rows.map((r) => r.id), [SIM], 'the check leaves the list once nothing is missed');
  assert.equal(await p.evaluate(() => document.querySelectorAll('#px-hub .pxr-weak').length), 0, 'no weak part with no check missed');

  // 📉 6b) Day 2's and Day 3's checks, each with a part under the pass mark (and one above it)
  const WEAK = { 'd2-check': [2, 20, 21], 'd3-check': [0, 10, 11, 12] }, weakWant = [];
  for (const [kc, wrong] of Object.entries(WEAK)) {
    const day = await open(kc); await p.click(`#px-${kc} .px-kc-intro button.btn-primary`); await finishRound(kc, (n) => wrong.includes(n));
    const kp = await p.evaluate((id) => CS_PRACTICE[moduleById(id).sim].scenarios.map((sc) => ({ title: sc.title, n: sc.steps.length })), kc);
    const partOf = (i) => { let n = i; for (const [si, x] of kp.entries()) { if (n < x.n) return si; n -= x.n; } return -1; };   // (a first attempt asks them as written)
    kp.forEach((x, si) => { const ok = x.n - wrong.filter((i) => partOf(i) === si).length, pc = Math.round(100 * ok / x.n); if (pc < 80) weakWant.push({ id: kc, si, day, pc, t: `Day ${day} · ${x.title} ${ok}/${x.n} 🎯 Practice` }); }); }
  weakWant.sort((a, b) => a.pc - b.pc || a.day - b.day || a.si - b.si);
  await practicePage(); await p.click('.pxr-strip'); await p.waitForSelector('#px-hub[open]');
  const weakGot = await p.$$eval('#px-hub .pxr-weak button.px-kc-part', (b) => b.map((x) => ({ id: x.dataset.id, si: +x.dataset.si, t: x.textContent.replace(/\s+/g, ' ').trim() })));
  console.log('weakest parts:', JSON.stringify(weakGot));
  assert.equal(weakWant.length, 2, 'a part under the pass mark in each check');
  assert.deepEqual(weakGot, weakWant.map(({ id, si, t }) => ({ id, si, t })), '📉 each part under the pass mark, weakest first, across days');
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r8-weakest.png' });
  await p.click(`#px-hub .pxr-weak button.px-kc-part[data-id="${weakWant[0].id}"]`); await p.waitForSelector(`#px-${weakWant[0].id} .px-q`);
  assert.equal(await p.evaluate(() => { const h = document.getElementById('px-hub'); return !!(h && h.open); }), false, 'the list closes as the part opens');
  const pr = await where(weakWant[0].id), size = (await p.evaluate((id) => CS_PRACTICE[moduleById(id).sim].scenarios.map((sc) => sc.steps.length), weakWant[0].id))[weakWant[0].si];
  assert.deepEqual([pr.drill, pr.at, pr.n], [true, 0, size], 'its part, every question in it, not graded');
  assert.match(await p.textContent(`#px-${weakWant[0].id} .px-pill-drill`), /^🎯 .+ · not graded$/);
  // (a retake under way is never replaced: the chip opens the check on it)
  await open(weakWant[1].id); await p.evaluate((id) => CSPractice.reset(id), weakWant[1].id); await p.waitForSelector(`#px-${weakWant[1].id} .px-q`); await answer(weakWant[1].id, false);   // (↻ Take the whole check again, from its result card)
  await practicePage(); await p.click('.pxr-strip'); await p.waitForSelector('#px-hub[open]');
  await p.click(`#px-hub .pxr-weak button.px-kc-part[data-id="${weakWant[1].id}"]`); await p.waitForSelector(`#px-${weakWant[1].id} .px-q`);
  const rt = await where(weakWant[1].id); assert.deepEqual([rt.drill, rt.at], [false, 1], 'the retake under way, where it was');

  // 👩‍🏫 7) the trainer: the report under 📊 Checks & Simulations
  const a = await (await browser.newContext({ viewport: { width: 1366, height: 900 } })).newPage();
  a.on('pageerror', (e) => errors.push('admin: ' + e.message));
  await a.goto(BASE); await a.waitForSelector('#gate-apass'); await a.fill('#gate-apass', 'ci-admin'); await a.click('#gate-box .go'); await a.waitForSelector('.day-card');
  await a.click('.nav button:has-text("Admin")'); await a.waitForTimeout(1000);
  await a.evaluate(() => LSHAdmin.go('score'));
  await a.click('.eash-sub-b:has-text("Checks & Simulations")'); await a.waitForTimeout(300);
  await a.evaluate((b) => LSHAdmin.batch(b), BATCH); await a.waitForSelector('.eash-kc');
  const reported = await a.evaluate(() => [...document.querySelectorAll('.eash-kc')].filter((c) => c.querySelector('.eash-kc-rep')).map((c) => ({ h: c.querySelector('h4').textContent, li: [...c.querySelectorAll('.eash-kc-rep li')].map((l) => l.textContent.replace(/\s+/g, ' ')) })));
  console.log('trainer sees:', JSON.stringify(reported));
  assert.equal(reported.length, 1); assert.match(reported[0].h, /^🎯 Day 3 · /); assert.equal(reported[0].li.length, 1);
  assert.match(reported[0].li[0], new RegExp(`^1 report .+Remy ${LAST} \\(\\d{4}-\\d\\d-\\d\\d\\): The question is unclear · “${NOTE}”`));
  await a.evaluate(() => document.querySelector('.eash-kc-rep').scrollIntoView({ block: 'center' })); if (SHOTS) await a.screenshot({ path: SHOTS + 'r4-admin.png' });
  assert.deepEqual(errors, [], 'no page errors');
  await browser.close(); console.log('OK');
})().catch((e) => { console.error(e); process.exit(1); });
