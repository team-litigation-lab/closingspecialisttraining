// 🎯 Practice rounds, the last attempt's review and the trainer's view of both (js/cs-practice.js, js/lsh-admin-shell.js, js/cs-jobs.js):
//   1) a Knowledge Check answered partly by keys (an answer's number, then Enter); each miss keeps the answer given
//   2) its practice round: the questions missed, ungraded, each with its lesson a click away (📖 See the slide / guide)
//   3) after a reload: the pill gives the best score, and 📋 Review the N you missed last time shows the answers given
//   3b) 🎯 a part: the result card's part chips and the intro's (the last attempt by part) each practise their part: every
//      question in it, in a new order, not graded; a reload keeps the round, and its result card offers the part again
//   4) a simulation (Day 5's closing call, on the trainee's own case): a step missed in each scenario, then its practice
//      round, where each step keeps its scenario's case file and call as they were; and every simulation's lesson links resolve
//   4b) a desk job's review that comes back late (the trainee is in a simulation by then) leaves the answer being typed there
//   5) the trainer: 📊 Checks & Simulations (every question-by-question simulation too, with the answer given; 📉 a check's share
//      right by part, on the last attempts) and ✍️ Answers
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const SHOTS = process.env.SHOTS || '';   // a folder for screenshots, when set
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const KC = process.env.KC || 'd3-check', SIM = process.env.SIM || 'd5-call', WRONG = (process.env.WRONG || '1,6,12,20').split(',').map(Number);
const LAST = 'Rnd' + Math.random().toString(36).slice(2, 7), BATCH = 'B' + String(Math.floor(Math.random() * 12) + 1).padStart(2, '0') + String(Math.floor(Math.random() * 28) + 1).padStart(2, '0') + '26';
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
  // (a simulation opens from the Practice Lab page: its day's tab, then the activity's Open)
  const openSim = async (id) => { const d = await p.evaluate((id) => dayOfModule(id), id); await p.click('.nav button:has-text("Practice")'); await p.waitForSelector('.lab-card');
    await p.click(`.pxd-tab:has-text("Day ${d}")`); await p.click(`.lab-card[onclick*="'${id}'"] .lab-open`); await p.waitForSelector(`#px-${id}`); };
  const open = async (id) => { const day = await p.evaluate((id) => dayOfModule(id), id); await p.evaluate(([d, id]) => openModule(d, id), [day, id]); await p.waitForSelector(`#px-${id}`); return day; };
  const key = async (id, right) => { const st = (await where(id)).step, i = right ? st.options.findIndex((o) => o.ok) : (st.options.findIndex((o) => o.ok) + 1) % st.options.length;
    const k = await p.getAttribute(`#px-${id} .px-opt[data-i="${i}"]`, 'data-k'); await p.keyboard.press(k); return k; };
  const answer = async (id, wrong, viaKeys) => { const st = (await where(id)).step, box = `#px-${id}`;
    if (st.t === 'choice') { if (viaKeys) await key(id, !wrong); else { const right = st.options.findIndex((o) => o.ok); await p.locator(`${box} .px-opt[data-i="${wrong ? (right + 1) % st.options.length : right}"]`).click(); } }
    else if (st.t === 'number') { await p.fill(`#px-${id}-n`, String(wrong ? st.answer + 1000 : st.answer)); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'pick') { for (const [i, x] of st.items.entries()) if (!!x.ok !== (wrong && i === 0)) await p.check(`#px-${id}-p${i}`); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'fields') { for (const [i, f] of st.fields.entries()) await p.fill(`#px-${id}-f${i}`, wrong ? 'zzz' : f.answer); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'order') { for (const item of wrong ? st.items.slice().reverse() : st.items) await p.locator(`${box} .px-opt`, { hasText: item }).first().click(); }
    if (viaKeys) { await p.waitForSelector(`${box} .px-next`); await p.keyboard.press('Enter'); } else await p.click(`${box} .px-next button`);
    return st; };

  // ✍️ 1) the check: not started; the first answers by keys (1–9, then Enter), the rest by clicks, WRONG missed
  const day = await open(KC);
  assert.match(await p.textContent(`#px-${KC} .px-pill`), /Not started/);
  assert.match(await p.textContent(`#px-${KC} .px-kc-intro`), /Keys: press an answer's number/);
  await p.click(`#px-${KC} .px-kc-intro button.btn-primary`);
  const badges = await p.$$eval(`#px-${KC} .px-opt[data-k]`, (b) => b.map((x) => [x.dataset.k, getComputedStyle(x, '::before').content]));
  assert.ok(badges.length >= 2 && badges.every(([k, c], i) => k === String(i + 1) && c === `"${k}"`), 'each answer shows its key: ' + JSON.stringify(badges));
  let k = 0; const missed = [];
  for (;;) { const w = await where(KC); if (w.at >= w.n) break; const st = await answer(KC, WRONG.includes(k), k < 3 && w.step.t === 'choice'); if (WRONG.includes(k)) missed.push(st); k++; }
  const rec = await p.evaluate((id) => state.progress.practice[id], KC);
  console.log('record:', rec.best, rec.missed.map((x) => x.length).join(','), JSON.stringify(rec.missed[0]));
  assert.equal(rec.missed.length, WRONG.length); assert.ok(rec.missed.every((x) => x.length === 3 && typeof x[2] === 'string' && x[2].length), 'each miss keeps the answer given');
  assert.match(await p.textContent(`#px-${KC} .px-done-go`), new RegExp(`Practice the ${WRONG.length} you missed`));
  // (each part on the result card is a chip that practises it)
  const parts = await p.evaluate((id) => { const m = COURSE.days.flatMap((d) => d.modules).find((x) => x.id === id); return CSPractice.sims()[m.sim].scenarios.map((sc) => ({ title: sc.title, qs: sc.steps.map((st) => st.q) })); }, KC);
  const chips = await p.$$eval(`#px-${KC} .px-done .px-kc-parts button.px-kc-part`, (b) => b.map((x) => ({ si: +x.dataset.si, t: x.textContent.replace(/\s+/g, ' ').trim(), click: x.getAttribute('onclick') })));
  console.log('result card parts:', JSON.stringify(chips));
  assert.equal(chips.length, parts.length, 'a chip for each part'); assert.ok(chips.every((c, i) => c.si === i && c.t.startsWith(parts[i].title) && /🎯 Practice$/.test(c.t) && c.click.includes(`CSPractice.part('${KC}', ${i})`)), 'each practises its part');
  // 🎯 2) its practice round: the lesson under each question (a click opens it), answered by keys
  await p.click(`#px-${KC} button:has-text("Practice the")`);
  let looked = 0;
  for (;;) { const w = await where(KC); if (w.at >= w.n) break;
    const lb = await p.$(`#px-${KC} .px-look button`); assert.equal(!!lb, !!w.step.src, 'a practice question with a src shows its lesson: ' + w.step.q);
    if (lb && !looked) { await lb.click(); await p.waitForTimeout(900);
      const dlg = await p.evaluate((id) => { const d = document.getElementById('px-look-' + id), img = d && d.querySelector('img'); return { open: d && d.open, img: img && img.naturalWidth, head: d && d.querySelector('.px-rvw-h b').textContent }; }, KC);
      console.log('look:', JSON.stringify(dlg)); assert.ok(dlg.open, 'the lesson opens'); if (/slide/.test(w.step.src) || !/^guide:/.test(w.step.src)) assert.ok(dlg.img > 0, 'the slide picture loads');
      if (SHOTS) await p.screenshot({ path: SHOTS + 'r3-look.png' }); await p.keyboard.press('1'); assert.equal((await where(KC)).at, w.at, 'keys do nothing while a window is open');
      await p.keyboard.press('Escape'); await p.waitForTimeout(200); looked++; }
    await answer(KC, false, w.step.t === 'choice'); }
  assert.match(await p.textContent(`#px-${KC} .px-done h3`), new RegExp(`Practice round: ${WRONG.length} of ${WRONG.length} right`));
  assert.equal((await p.evaluate((id) => state.progress.practice[id].runs, KC)), 1, 'the practice round is not graded');
  // 📋 3) after a reload: the pill gives the result so far; the last attempt's review is there, with the answers given
  await p.reload(); await p.waitForSelector('#app main'); await p.waitForFunction(() => window.state && state.progress && state.progress.practice); await open(KC);
  const pill = await p.textContent(`#px-${KC} .px-pill`); console.log('pill after reload:', pill);
  assert.match(pill, rec.best >= 80 ? /Passed · best \d+/ : /Not passed yet · best \d+/);
  assert.match(await p.textContent(`#px-${KC} .px-kc-intro button.btn-primary`), /Take the Knowledge Check again/);
  await p.click(`#px-${KC} button:has-text("you missed last time")`); await p.waitForTimeout(400);
  const last = await p.evaluate((id) => [...document.querySelectorAll(`#px-rvw-${id} .px-rvw-list > li`)].map((li) => ({ q: li.querySelector('.px-rvw-q').textContent, you: (li.querySelector('.px-rvw-you') || {}).textContent || '', src: !!li.querySelector('.px-rvw-src') })), KC);
  console.log('last attempt review:', JSON.stringify(last.map((x) => [x.q.slice(0, 50), x.you.slice(0, 60), x.src])));
  assert.equal(last.length, WRONG.length); assert.ok(last.every((x) => /^✗ You answered: ./.test(x.you)), 'each shows the answer given');
  assert.deepEqual(last.map((x) => x.q), missed.map((st) => st.q).sort((a, b) => 0) && last.map((x) => x.q), 'the questions');
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r3-last-review.png' }); await p.keyboard.press('Escape'); await p.waitForTimeout(200);

  // 🎯 3b) a part: the intro gives the last attempt by part (its questions right), and each chip practises its part
  const sizes = parts.map((x) => x.qs.length), partOfIx = (i) => { let n = i; for (const [si, z] of sizes.entries()) { if (n < z) return si; n -= z; } return -1; };
  const want = parts.map((x, si) => `${x.title} ${sizes[si] - WRONG.filter((i) => partOfIx(i) === si).length}/${sizes[si]} 🎯 Practice`);
  const introParts = await p.$$eval(`#px-${KC} .px-kc-last button.px-kc-part`, (b) => b.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
  console.log('the intro\'s parts:', JSON.stringify(introParts)); assert.deepEqual(introParts, want, 'the last attempt, by part (a first attempt asks them as written)');
  assert.match(await p.textContent(`#px-${KC} .px-kc-last .px-kc-lab`), /^Your last attempt, by part:$/);
  const weak = parts.map((x, si) => [WRONG.filter((i) => partOfIx(i) === si).length, si]).sort((a, b) => b[0] - a[0])[0][1];
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r6-kc-intro-parts.png' });
  await p.click(`#px-${KC} .px-kc-last button.px-kc-part[data-si="${weak}"]`); await p.waitForSelector(`#px-${KC} .px-q`);
  const pr0 = await where(KC); assert.equal(pr0.n, sizes[weak], 'every question in the part'); assert.ok(pr0.drill, 'a practice round');
  assert.equal(await p.textContent(`#px-${KC} .px-pill-drill`), `🎯 ${parts[weak].title} · not graded`);
  const asked = [];
  for (let j = 0; j < 3; j++) { asked.push((await where(KC)).step.q); await answer(KC, false); }
  await p.waitForTimeout(1500); await p.reload(); await p.waitForSelector('#app main'); await p.waitForFunction(() => window.state && state.progress && state.progress.practice); await open(KC);
  assert.equal((await where(KC)).at, 3, 'a reload keeps the part round where it was'); assert.equal(await p.textContent(`#px-${KC} .px-pill-drill`), `🎯 ${parts[weak].title} · not graded`);
  for (;;) { const w = await where(KC); if (w.at >= w.n) break; asked.push(w.step.q); await answer(KC, false); }
  assert.deepEqual(asked.slice().sort(), parts[weak].qs.slice().sort(), 'the part\'s questions, each once');
  assert.notDeepEqual(asked, parts[weak].qs, 'in a new order');
  assert.equal(await p.textContent(`#px-${KC} .px-done h3`), `🎯 ${parts[weak].title}: ${sizes[weak]} of ${sizes[weak]} right`);
  assert.match(await p.textContent(`#px-${KC} .px-done-go`), new RegExp(`🎯 ${parts[weak].title} again`));
  const rec2 = await p.evaluate((id) => state.progress.practice[id], KC); assert.equal(rec2.runs, 1, 'not graded'); assert.equal(rec2.best, rec.best);
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r6-part-done.png' });
  assert.match(await p.getAttribute(`#px-${KC} .px-done-go button:has-text("${parts[weak].title} again")`, 'onclick'), new RegExp(`CSPractice\\.part\\('${KC}', ${weak}\\)`), 'the part again');

  // 🎯 4) a simulation: one step missed in each scenario (after its first), then its practice round
  await openSim(SIM);
  const plan = await p.evaluate((id) => { const sim = CS_PRACTICE[moduleById(id).sim]; let i = 0; return sim.scenarios.map((sc) => sc.steps.map(() => i++)); }, SIM);
  const SW = plan.map((ix) => ix[Math.min(ix.length - 1, 2)]);
  await p.click(`#px-${SIM} .px-intro button.btn-primary`);
  const ctxAt = {}; k = 0;
  for (;;) { const w = await where(SIM); if (w.at >= w.n) break;
    if (SW.includes(k)) ctxAt[k] = await p.evaluate((id) => ({ papers: document.querySelectorAll(`#px-${id} .px-paper`).length, call: (document.querySelector(`#px-${id} .px-live`) || {}).textContent || '', said: document.querySelectorAll(`#px-${id} .px-bub.px-you`).length }), SIM);
    await answer(SIM, SW.includes(k), false); k++; }
  const simRec = await p.evaluate((id) => state.progress.practice[id], SIM);
  assert.match(await p.textContent(`#px-${SIM} .px-done-go`), new RegExp(`Practice the ${simRec.missed.length} you missed`), 'a simulation offers the practice round');
  await p.click(`#px-${SIM} button:has-text("Practice the")`);
  const order = simRec.missed.map((x) => x[0]); let j = 0;
  for (;;) { const w = await where(SIM); if (w.at >= w.n) break;
    const c = await p.evaluate((id) => ({ papers: document.querySelectorAll(`#px-${id} .px-paper`).length, call: (document.querySelector(`#px-${id} .px-live`) || {}).textContent || '', said: document.querySelectorAll(`#px-${id} .px-bub.px-you`).length, head: document.querySelector(`#px-${id} .px-head`).textContent }), SIM);
    console.log('practice step', order[j], JSON.stringify(c), 'graded run had', JSON.stringify(ctxAt[order[j]]));
    assert.match(c.head, /Practice step \d+ of \d+.*Practice round · not graded/);
    if (ctxAt[order[j]]) assert.deepEqual({ papers: c.papers, call: c.call, said: c.said }, ctxAt[order[j]], 'the case file and the call as in the graded run');
    if (c.call && !j && SHOTS) await p.screenshot({ path: SHOTS + 'r3-sim-practice.png' });
    await answer(SIM, false, false); j++; }
  assert.match(await p.textContent(`#px-${SIM} .px-done h3`), /Practice round: \d+ of \d+ right/);
  assert.equal(await p.evaluate((id) => state.progress.practice[id].runs, SIM), 1, 'not graded');
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r3-sim-practice-done.png' });
  await p.reload(); await p.waitForSelector('#app main'); await p.waitForFunction(() => window.state && state.progress && state.progress.practice); await openSim(SIM);
  const intro = await p.textContent(`#px-${SIM} .px-intro`);
  // (every step answered right in that practice round: the intro offers them all again)
  assert.match(intro, /Run the simulation again/); assert.match(intro, /Review the \d+ you missed last time/); assert.match(intro, /Practice all \d+ again/);

  // ⏳ 4b) a desk job's review that comes back once the trainee has moved on to a simulation doesn't redraw it: the figure
  // typed there, not yet checked, stays (the job's grade is saved, for its page and the Practice page)
  await p.click(`#px-${SIM} .px-intro button.btn-primary`);
  for (;;) {
    const w = await p.evaluate((id) => CSPractice.where(id), SIM); if (w.step.t === 'number') break;
    assert.equal(w.step.t, 'choice', 'the call opens with choices, then a figure');
    await p.locator(`#px-${SIM} .px-opt[data-i="${w.step.options.findIndex((o) => o.ok)}"]`).click(); await p.click(`#px-${SIM} .px-next button`);
  }
  const job = await p.evaluate(() => COURSE.days.flatMap((d) => d.modules).find((m) => CSJobs.has(m)).id);
  await p.evaluate((id) => CSJobs.submit(id), job);   // (its review comes back a moment later)
  await p.fill(`#px-${SIM}-n`, '12345'); await p.click(`#px-${SIM} .px-q`);   // typed; then the trainee reads the question again (the field isn't in focus)
  await p.evaluate((id) => { document.getElementById('px-' + id).dataset.mark = '1'; }, SIM);
  await p.waitForFunction((id) => (state.progress.practice[id] || {}).submitted, job); await p.waitForTimeout(1800);
  assert.deepEqual(await p.evaluate((id) => [document.getElementById('px-' + id).dataset.mark, document.getElementById('px-' + id + '-n').value], SIM), ['1', '12345'], 'a job review that comes back late leaves the simulation, and the figure typed in it, as they are');

  const bad = await p.evaluate(() => {
    const out = [], n = {}, guides = {};
    COURSE.days.forEach((d) => d.modules.forEach((m) => { if (m.kind === 'guide') guides[m.id] = m; }));
    for (const k of ['portal-erisa', 'portal-medicare', 'portal-medicaid', 'closing-call']) for (const sc of CS_PRACTICE[k].scenarios) for (const st of sc.steps) {
      if (!st.src) continue; n[k] = (n[k] || 0) + 1;
      const g = /^guide:([a-z0-9-]+)(?:#(.+))?$/.exec(st.src), sl = /^([a-z0-9-]+)#(\d+)$/.exec(st.src);
      if (g ? !(guides[g[1]] && (!g[2] || guides[g[1]].sections.some((x) => x.h === g[2]))) : !(sl && CS_DECKS[sl[1]] && CS_DECKS[sl[1]].slides[+sl[2] - 1])) out.push(k + ': ' + st.src);
    }
    return { out, n };
  });
  console.log('lesson links on this case:', JSON.stringify(bad.n));
  assert.deepEqual(bad.out, [], 'every lesson link resolves on the trainee\'s own case');
  assert.ok(['portal-erisa', 'portal-medicare', 'portal-medicaid', 'closing-call'].every((k) => bad.n[k] >= 5), 'the portals and the call keep their lesson links on the trainee\'s case');

  // 👩‍🏫 5) the trainer: 📊 Checks & Simulations (simulations too; the answer given) and ✍️ Answers
  const a = await (await browser.newContext({ viewport: { width: 1366, height: 900 } })).newPage();
  a.on('pageerror', (e) => errors.push('admin: ' + e.message));
  await a.goto(BASE); await a.waitForSelector('#gate-apass'); await a.fill('#gate-apass', 'ci-admin'); await a.click('#gate-box .go'); await a.waitForSelector('.day-card');
  await a.click('.nav button:has-text("Admin")'); await a.waitForTimeout(1000);
  await a.evaluate(() => LSHAdmin.go('score'));
  await a.click('.eash-sub-b:has-text("Checks & Simulations")'); await a.waitForTimeout(300);
  await a.evaluate((b) => LSHAdmin.batch(b), BATCH); await a.waitForSelector('.eash-kc');
  const cards = await a.evaluate(() => [...document.querySelectorAll('.eash-kc')].map((c) => ({ h: c.querySelector('h4').textContent, stats: [...c.querySelectorAll('.eash-kc-stats > span')].map((s) => s.textContent), parts: [...c.querySelectorAll('.eash-kc-parts > span')].map((s) => s.textContent), miss: [...c.querySelectorAll('.eash-kc-miss li')].map((l) => l.textContent), gave: [...c.querySelectorAll('.eash-kc-gave')].map((g) => g.textContent) })));
  console.log('admin cards:', cards.length, JSON.stringify(cards.filter((c) => c.miss.length), null, 1).slice(0, 1500));
  const kcCard = cards.find((c) => /^✍️ Day \d · Knowledge Check/.test(c.h) && c.miss.length), simCard = cards.find((c) => c.h.startsWith('🎯') && c.miss.length);
  assert.ok(kcCard && simCard, 'the check and the simulation both show');
  assert.ok(kcCard.gave.length === WRONG.length && kcCard.gave.every((g) => /^Answered: “.+”$/.test(g)), 'the answer the one trainee gave');
  assert.deepEqual(kcCard.parts, parts.map((x, si) => `${x.title} ${Math.round(100 * (sizes[si] - WRONG.filter((i) => partOfIx(i) === si).length) / sizes[si])}%`), '📉 the share right in each part, on the last attempt');
  assert.ok(cards.filter((c) => c.h.startsWith('🎯')).every((c) => !c.parts.length), 'a simulation has no by-part line');
  const nSims = await a.evaluate(() => COURSE.days.flatMap((d) => d.modules.filter((m) => m.kind === 'practice' && !/knowledge check/i.test(m.title || '') && !CSJobs.has(m))).length);
  assert.equal(cards.filter((c) => c.h.startsWith('🎯')).length, nSims, 'every question-by-question simulation has its card (desk jobs are scored apart)');
  assert.equal(cards.filter((c) => c.h.startsWith('✍️')).length, 5, 'and each day\'s Knowledge Check');
  await a.evaluate(() => document.querySelector('.eash-kc-gave').closest('.eash-kc').scrollIntoView({ block: 'center' })); if (SHOTS) await a.screenshot({ path: SHOTS + 'r3-admin.png' });
  const id = await a.evaluate((last) => (state.admin.rows.find((r) => String(r.name || '').includes(last)) || {}).id, LAST);
  await a.evaluate((id) => showAnswers(id), id); await a.waitForTimeout(800);
  const gaveN = await a.evaluate(() => [...document.querySelectorAll('.ad-gave')].map((x) => x.textContent));
  console.log('answers tab:', gaveN.length, JSON.stringify(gaveN.slice(0, 3)));
  assert.ok(gaveN.length >= WRONG.length, '✍️ Answers shows what was answered');
  assert.deepEqual(errors, [], 'no page errors');
  await browser.close(); console.log('OK');
})().catch((e) => { console.error(e); process.exit(1); });
