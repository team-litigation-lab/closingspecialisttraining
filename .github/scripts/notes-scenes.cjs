// 📝 A trainee's notes, and 🎯 practising one scenario of a simulation (js/cs-practice.js, index.html, css/cs-academy.css):
//   1) a note on a missed question, from the check's review: written, saved, edited and emptied (removed); kept on the account
//      (practice[<module id>].notes, by the question's words), in the trainee's words and never read as HTML
//   2) it comes back with the question's feedback when the question is asked again in a practice round; a question missed in
//      practice offers one; one answered right, with no note, offers none
//   3) 📝 My notes, in the 🔁 window: each note with its question, its answer and its lesson
//   4) a graded retake keeps the notes; with nothing missed, the 🔁 line stays for them
//   5) a simulation's result card: each scenario's score practises that scenario (every step, in its own order, not graded); its
//      result names it and offers it again; the intro shows the last run by scenario, each a chip that practises it, readable on
//      a laptop
//   6) the trainer's ✍️ Answers: a note beside the miss it's on, and the rest on their own
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const SHOTS = process.env.SHOTS || '';   // a folder for screenshots, when set
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const KC = 'd1-check', SIM = 'd5-call', WRONG = [1, 4, 7], SIM_WRONG = [1, 2, 3];
const NOTE1 = 'Check who paid:\nthe funder steps into the provider\'s shoes.', NOTE2 = 'The <b>funder</b> holds the lien for what it paid & no more.';
const SIM_NOTE = 'Read the statement line by line before saying a figure.';
const LAST = 'Notes' + Math.random().toString(36).slice(2, 7), BATCH = 'B' + String(Math.floor(Math.random() * 12) + 1).padStart(2, '0') + String(Math.floor(Math.random() * 28) + 1).padStart(2, '0') + '26';
const flat = (t) => String(t || '').replace(/\s+/g, ' ').trim();

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.route(/canva\.com|fonts\.googleapis|fonts\.gstatic/, (r) => r.fulfill({ status: 200, body: '' }));
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Remy', last: LAST, b: BATCH, exp: Date.now() + 600000 })));
  await p.waitForSelector('.day-card');
  await p.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); });
  const where = (id) => p.evaluate((id) => CSPractice.where(id), id);
  const rec = (id) => p.evaluate((id) => state.progress.practice[id], id);
  const open = async (id) => { const day = await p.evaluate((id) => dayOfModule(id), id); await p.evaluate(([d, id]) => openModule(d, id), [day, id]); await p.waitForSelector(`#px-${id}`); };
  const openSim = async (id) => { const d = await p.evaluate((id) => dayOfModule(id), id); await practicePage();
    await p.click(`.pxd-tab:has-text("Day ${d}")`); await p.click(`.lab-card[onclick*="'${id}'"] .lab-open`); await p.waitForSelector(`#px-${id}`); };
  const practicePage = async () => { await p.click('.nav button:has-text("Practice")'); await p.waitForSelector('.lab-card'); };
  // (answer the step in front, right or wrong; Next only when asked)
  const answer = async (id, wrong, next = true) => { const st = (await where(id)).step, box = `#px-${id}`;
    if (st.t === 'choice') { const right = st.options.findIndex((o) => o.ok); await p.locator(`${box} .px-opt[data-i="${wrong ? (right + 1) % st.options.length : right}"]`).click(); }
    else if (st.t === 'number') { await p.fill(`#px-${id}-n`, String(wrong ? st.answer + 1000 : st.answer)); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'pick') { for (const [i, x] of st.items.entries()) if (!!x.ok !== (wrong && i === 0)) await p.check(`#px-${id}-p${i}`); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'fields') { for (const [i, f] of st.fields.entries()) await p.fill(`#px-${id}-f${i}`, wrong ? 'zzz' : f.answer); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'order') { for (const item of wrong ? st.items.slice().reverse() : st.items) await p.locator(`${box} .px-opt`, { hasText: item }).first().click(); }
    if (next) await p.click(`${box} .px-next button`); return st; };
  const finishRound = async (id, wrongAt) => { let n = 0; for (;;) { const w = await where(id); if (w.at >= w.n) break; await answer(id, wrongAt(n)); n++; } return n; };
  const boxes = (sel) => p.$$eval(`${sel} .px-note`, (b) => b.map((x) => ({ s: x.querySelector('summary').textContent.replace(/\s+/g, ' ').trim(), has: x.classList.contains('px-note-has'), tags: x.querySelectorAll('summary b').length })));
  const reload = async () => { await p.reload(); await p.waitForSelector('#app main'); await p.waitForFunction(() => window.state && state.progress && state.progress.practice); };
  const save = async (box, text) => { if (!(await box.evaluate((d) => d.open))) await box.locator('summary').click();
    await box.locator('textarea').fill(text); await box.locator('button:has-text("Save note")').click(); await p.waitForTimeout(250); };

  // 📝 1) a Knowledge Check with 3 missed: a note on the first, saved, edited; one on the second, then emptied
  await open(KC); await p.click(`#px-${KC} .px-kc-intro button.btn-primary`);
  await finishRound(KC, (n) => WRONG.includes(n));
  const kc0 = await rec(KC), each = await p.evaluate((id) => CSPractice.steps(CS_PRACTICE[moduleById(id).sim]).map((x) => x.st), KC);
  assert.equal(kc0.missed.length, WRONG.length); assert.equal(kc0.notes, undefined, 'no notes yet');
  await p.click(`#px-${KC} .px-rvw-open`); await p.waitForSelector(`#px-rvw-${KC}[open]`);
  let bx = await boxes(`#px-rvw-${KC}`);
  assert.equal(bx.length, WRONG.length, 'a note box under each miss'); assert.ok(bx.every((x) => /^📝 Add a note: in your own words, what to remember next time$/.test(x.s) && !x.has));
  const first = p.locator(`#px-rvw-${KC} .px-note`).first();
  assert.equal(await first.locator('textarea').getAttribute('maxlength'), '300');
  await save(first, NOTE1);
  const q1 = kc0.missed[0][1], st1 = each[kc0.missed[0][0]];
  let kc1 = await rec(KC); assert.deepEqual(Object.keys(kc1.notes), [q1], 'kept by the question\'s words'); assert.equal(kc1.notes[q1].t, flat(NOTE1), 'in one line, as written');
  bx = await boxes(`#px-rvw-${KC}`); assert.equal(bx[0].s, `📝 Your note: ${flat(NOTE1)} Edit`); assert.ok(bx[0].has);
  await first.locator('summary').click(); assert.equal(await first.locator('textarea').inputValue(), flat(NOTE1), 'Edit opens it with the note in');
  await save(first, NOTE2);
  kc1 = await rec(KC); assert.equal(kc1.notes[q1].t, NOTE2, 'edited');
  bx = await boxes(`#px-rvw-${KC}`); assert.equal(bx[0].s, `📝 Your note: ${NOTE2} Edit`, 'shown as typed'); assert.equal(bx[0].tags, 1, 'never read as HTML');
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r7-note-review.png' });
  const second = p.locator(`#px-rvw-${KC} .px-note`).nth(1);
  await save(second, 'temporary'); assert.equal(Object.keys((await rec(KC)).notes).length, 2);
  await save(second, '   '); kc1 = await rec(KC);
  assert.deepEqual(Object.keys(kc1.notes), [q1], 'an emptied note is removed'); assert.match((await boxes(`#px-rvw-${KC}`))[1].s, /^📝 Add a note/);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);

  // 🎯 2) a practice round: the noted question (missed again) brings its note back; another missed offers one; one right, none
  await p.click(`#px-${KC} .px-done-go button:has-text("Practice the 3 you missed")`);
  const seen = []; let others = 0;
  for (;;) { const w = await where(KC); if (w.at >= w.n) break; const noted = w.step.q === st1.q, wrong = noted || others++ === 0;   // (the noted one and the first other one missed again)
    await answer(KC, wrong, false); seen.push({ noted, wrong, b: await boxes(`#px-${KC}`) });
    await p.click(`#px-${KC} .px-next button`); }
  console.log('in practice:', JSON.stringify(seen));
  const nb = seen.find((x) => x.noted); assert.ok(nb, 'the noted question was asked');
  assert.deepEqual(nb.b.map((x) => x.s), [`📝 Your note: ${NOTE2} Edit`], 'its note, with its feedback');
  assert.ok(seen.filter((x) => !x.noted && x.wrong).every((x) => x.b.length === 1 && /^📝 Add a note/.test(x.b[0].s)), 'missed in practice: a note can be added');
  assert.ok(seen.filter((x) => !x.noted && !x.wrong).every((x) => x.b.length === 0), 'right, and no note: none');

  // 📋 3) 📝 My notes, in the 🔁 window
  await practicePage(); await p.click('.pxr-strip'); await p.waitForSelector('#px-hub[open]');
  assert.equal(flat(await p.textContent('#px-hub .pxr-notes button')), '📝 My notes (1)');
  await p.click('#px-hub .pxr-notes button'); await p.waitForSelector('#px-notes[open]');
  const mine = await p.evaluate(() => { const d = document.getElementById('px-notes'); return { head: d.querySelector('.px-rvw-h b').textContent.replace(/\s+/g, ' ').trim(), h: [...d.querySelectorAll('.px-notes-h')].map((x) => x.textContent), li: [...d.querySelectorAll('.px-rvw-list > li')].map((x) => x.textContent.replace(/\s+/g, ' ')), src: d.querySelectorAll('.px-rvw-src').length }; });
  console.log('My notes:', JSON.stringify(mine));
  assert.equal(mine.head, '📝 My notes · 1 note, in your own words'); assert.deepEqual(mine.h, ['Day 1 · Knowledge Check']);
  assert.equal(mine.li.length, 1); assert.ok(mine.li[0].includes(st1.q) && mine.li[0].includes('✅ ' + st1.options.find((o) => o.ok).a) && mine.li[0].includes(NOTE2), 'the question, its answer and the note');
  assert.equal(mine.src, 1, 'and its lesson');
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r7-my-notes.png' });
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('Escape'); await p.waitForTimeout(150);

  // 🔄 4) a graded retake, all right: the note stays, and so does the 🔁 line, for it
  await open(KC); await p.evaluate((id) => CSPractice.reset(id), KC); await finishRound(KC, () => false);   // (the done card's ↻ whole check again)
  const kc2 = await rec(KC); assert.deepEqual([kc2.runs, kc2.missed.length, kc2.notes[q1] && kc2.notes[q1].t], [2, 0, NOTE2], 'a retake keeps the notes');
  await practicePage(); assert.equal(flat(await p.textContent('.pxr-sum')), '✓ Nothing missed on your last attempts · 📝 1 note');
  assert.equal(await p.evaluate(() => CSPractice.noteCount()), 1);

  // 🎯 5) a simulation: each scenario's score practises it, in its own order
  await openSim(SIM); await p.click(`#px-${SIM} .px-intro button.btn-primary`);
  await finishRound(SIM, (n) => SIM_WRONG.includes(n));
  const sim0 = await rec(SIM), scenes = await p.evaluate((id) => { const sim = CS_PRACTICE[moduleById(id).sim]; return CSPractice.steps(sim).map((x) => ({ si: x.si, q: x.st.q })); }, SIM);
  const titles = await p.evaluate((id) => CS_PRACTICE[moduleById(id).sim].scenarios.map((x) => x.title), SIM);
  assert.ok(titles.length >= 2 && scenes.filter((x) => x.si === 0).length > Math.max(...SIM_WRONG), 'the misses are in the first scenario');
  const rows = await p.$$eval(`#px-${SIM} .px-review .px-rv`, (b) => b.map((x) => ({ tag: x.tagName, si: x.dataset.si, t: x.textContent.replace(/\s+/g, ' ').trim() })));
  console.log('result rows:', JSON.stringify(rows));
  assert.deepEqual(rows.map((r) => [r.tag, r.si]), titles.map((t, i) => ['BUTTON', String(i)]), 'each scenario a button');
  assert.ok(rows.every((r, i) => r.t.startsWith(titles[i]) && r.t.endsWith('🎯 Practice')));
  const SI = 1, want = scenes.filter((x) => x.si === SI).map((x) => x.q);
  await p.click(`#px-${SIM} .px-review button.px-rv[data-si="${SI}"]`);
  const w1 = await where(SIM); assert.deepEqual([w1.at, w1.n], [0, want.length], 'every step of that scenario');
  assert.equal(flat(await p.textContent(`#px-${SIM} .px-pill-drill`)), `🎯 ${titles[SI]} · not graded`);
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r7-sim-scene.png' });
  const asked = []; for (;;) { const w = await where(SIM); if (w.at >= w.n) break; asked.push(w.step.q); await answer(SIM, false); }
  assert.deepEqual(asked, want, 'in the scenario\'s own order (its steps build on each other)');
  assert.equal(flat(await p.textContent(`#px-${SIM} .px-done h3`)), `🎯 ${titles[SI]}: ${want.length} of ${want.length} right`);
  const go = await p.$$eval(`#px-${SIM} .px-done-go button`, (b) => b.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
  assert.ok(go.includes(`🎯 ${titles[SI]} again`) && go.includes('↻ Run the whole simulation again'), JSON.stringify(go));
  const sim1 = await rec(SIM); assert.deepEqual([sim1.runs, sim1.best, sim1.last, sim1.missed.length], [sim0.runs, sim0.best, sim0.last, SIM_WRONG.length], 'not graded: the score stays');
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r7-sim-scene-done.png' });
  await p.click(`#px-${SIM} .px-done-go button:has-text("again")`); assert.deepEqual(await where(SIM).then((w) => [w.at, w.n]), [0, want.length], 'again: the same scenario');
  for (;;) { const w = await where(SIM); if (w.at >= w.n) break; await answer(SIM, false); }
  // (the intro, after a reload: the last run, by scenario, readable on a laptop; a chip practises its scenario)
  await reload(); await openSim(SIM); await p.waitForSelector(`#px-${SIM} .px-kc-last`);
  const intro = await p.evaluate((id) => { const box = document.getElementById('px-' + id); return { lab: box.querySelector('.px-kc-lab').textContent, chips: [...box.querySelectorAll('.px-kc-last .px-kc-part')].map((c) => ({ t: c.textContent.replace(/\s+/g, ' ').trim(), cls: c.className, px: parseFloat(getComputedStyle(c).fontSize) })), btn: [...box.querySelectorAll('.px-intro-go .btn')].map((b) => parseFloat(getComputedStyle(b).fontSize)) }; }, SIM);
  console.log('intro:', JSON.stringify(intro));
  assert.equal(intro.lab, 'Your last run, by scenario:'); assert.equal(intro.chips.length, titles.length);
  const n0 = scenes.filter((x) => x.si === 0).length;
  assert.ok(intro.chips[0].t.startsWith(`${titles[0]} ${n0 - SIM_WRONG.length}/${n0}`) && / bad$/.test(intro.chips[0].cls), 'the first scenario, with its 2 misses');
  assert.ok(intro.chips.every((c) => c.px >= 14) && intro.btn.every((x) => x >= 15), 'readable on a laptop (14px and up)');
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r7-sim-intro.png' });
  await p.click(`#px-${SIM} .px-kc-last .px-kc-part[data-si="0"]`);
  assert.deepEqual(await where(SIM).then((w) => [w.at, w.n]), [0, n0], 'a chip practises its scenario');
  // (a note on the simulation's miss, from the 🔁 window)
  await practicePage(); await p.click('.pxr-strip'); await p.click(`.pxr-row[data-id="${SIM}"] .px-rvw-open`); await p.waitForSelector(`#px-rvw-${SIM}[open]`);
  await save(p.locator(`#px-rvw-${SIM} .px-note`).first(), SIM_NOTE);
  await p.keyboard.press('Escape'); await p.waitForTimeout(150); await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(() => CSPractice.noteCount()), 2);
  await p.waitForTimeout(1500);   // (saved a moment later)

  // 👩‍🏫 6) the trainer's ✍️ Answers
  const a = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  a.on('pageerror', (e) => errors.push('admin: ' + e.message));
  await a.goto(BASE); await a.waitForSelector('#gate-apass'); await a.fill('#gate-apass', 'ci-admin'); await a.click('#gate-box .go'); await a.waitForSelector('.day-card');
  await a.click('.nav button:has-text("Admin")'); await a.waitForTimeout(1000);
  await a.evaluate(() => LSHAdmin.go('score'));
  await a.click('.eash-sub-b:has-text("Checks & Simulations")'); await a.waitForTimeout(300);
  await a.evaluate((b) => LSHAdmin.batch(b), BATCH); await a.waitForSelector('.eash-kc');
  const id = await a.evaluate((last) => (state.admin.rows.find((r) => String(r.name || '').includes(last)) || {}).id, LAST);
  assert.ok(id, 'the trainee is listed');
  await a.evaluate((id) => showAnswers(id), id); await a.waitForTimeout(800);
  const ans = await a.evaluate(() => [...document.querySelectorAll('.topic-list > li')].filter((li) => li.querySelector('.ad-note')).map((li) => ({ t: li.querySelector(':scope > b').textContent,
    beside: [...li.querySelectorAll('.ad-missed:not(.ad-notes) .ad-note')].map((x) => x.textContent), own: li.querySelector('.ad-notes') ? { s: li.querySelector('.ad-notes summary').textContent, n: [...li.querySelectorAll('.ad-notes li')].map((x) => x.textContent) } : null,
    tags: li.querySelectorAll('.ad-note b').length })));
  console.log('trainer sees:', JSON.stringify(ans));
  const kcA = ans.find((x) => /Knowledge Check|Liens & Lien Balance/.test(x.t) && x.own), simA = ans.find((x) => x.beside.length);
  assert.ok(kcA && simA, 'both notes');
  assert.deepEqual(kcA.own, { s: '📝 Their notes on other questions: 1', n: [`${q1}📝 ${NOTE2}`] }, 'the check\'s note on its own (nothing missed now), as typed');
  assert.deepEqual(simA.beside, [`📝 Their note: ${SIM_NOTE}`], 'the simulation\'s, beside its miss');
  assert.ok(ans.every((x) => x.tags === 0), 'a note is never read as HTML');
  assert.deepEqual(errors, [], 'no page errors');
  await browser.close(); console.log('OK');
})().catch((e) => { console.error(e); process.exit(1); });
