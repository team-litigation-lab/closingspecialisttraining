// 🎯 The practice sessions and simulations (js/cs-practice.js): every sim plays end to end in the day's step with the
// right answers and scores 100, a wrong answer shows its correction, and the best score is saved to the trainee's account.
// The trainee's CaseWorX file is named by its case number on the Practice Lab page and in each job's 🧰 Your tools.
// Usage: node .github/scripts/practice.cjs http://localhost:8787/   (the site served by .github/scripts/server.mjs)
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Pat', last: 'Practice', b: 'B100926', exp: Date.now() + 300000 })));
  await p.waitForSelector('.day-card');
  await p.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); render(); });   // (every day open: this walks each day as a trainee who has reached it; the day locks have their own check, locks.cjs)
  // 🧪 the Practice page, as CM's: Day tabs, and for the picked day ONE 🛠 Tools row (each tool once, each opening on the
  // day's first activity worked in it) above the day's activity cards, every card's Open button on screen
  await p.click('.nav button:has-text("Practice")'); await p.waitForSelector('.pxd-tabs');
  // 🗂 CaseWorX first (the case in the title bar), and as on the Practice Lab's 🧰 Your tools no ✍️ Drafting Tool, 📁 Case
  // File or 📇 Case Profile of its own: ✍️ Drafts are inside ✉️ Email, the documents are in its 📁 Case File tab, and Email
  // says both
  const any = await p.evaluate(() => ({ cw: !!document.querySelector('.pxd .cw-chip'), chips: [...document.querySelectorAll('.pxd-any .pxd-chip')].map((b) => [b.textContent.replace(/\s+/g, ' ').trim(), b.getAttribute('onclick')]) }));
  assert.ok(any.cw, 'the Practice page shows the trainee\'s 🗂 CaseWorX case first, in the title bar');
  assert.ok(!any.chips.some(([, on]) => /tab\('file'\)|caseprofile/.test(on)), `the Any day row has no 📁 Case File or 📇 Case Profile chip (${any.chips.map(([t]) => t).join(', ')})`);
  assert.ok(!any.chips.some(([t, on]) => /tab\('drafts'\)|Drafting Tool/.test(on + ' ' + t)), `the Any day row has no ✍️ Drafting Tool chip (${any.chips.map(([t]) => t).join(', ')})`);
  assert.ok(any.chips.some(([t, on]) => /tab\('mail'\)/.test(on) && /^✉️ Email with ✍️ Drafts and the 📁 Case File tab/.test(t)), 'the Any day row\'s ✉️ Email names its ✍️ Drafts and 📁 Case File tab');
  for (const d of await p.evaluate(() => COURSE.days.filter((x) => labMods(x).length).map((x) => x.day))) {
    await p.click(`.pxd-tab:has-text("Day ${d}")`);
    const r = await p.evaluate((d) => { const ids = labMods(dayByNum(d)).map((m) => m.id), rows = document.querySelectorAll('.pxd-tools'), tools = [...document.querySelectorAll('.pxd-tools .pxd-tool')].map((b) => b.textContent.trim());
      const cards = [...document.querySelectorAll('.lab-card')], opens = [...document.querySelectorAll('.lab-card .lab-open')].filter((b) => { const q = b.getBoundingClientRect(); return q.height > 10 && q.bottom <= innerHeight; });
      return { ids, rows: rows.length, tools, dup: tools.length !== new Set(tools).size, cards: cards.map((c) => (c.getAttribute('onclick').match(/'([^']+)'\)/) || [])[1]), opens: opens.length,
        firstOk: [...document.querySelectorAll('.pxd-tools .pxd-tool')].every((b) => ids.some((id) => b.getAttribute('onclick').includes(`'${id}'`))), scroll: document.scrollingElement.scrollHeight - innerHeight }; }, d);
    assert.deepEqual(r.cards, r.ids, `Day ${d}: the tab shows exactly the day's activities, in order`);
    assert.equal(r.rows, 1, `Day ${d}: one Tools row`); assert.ok(r.tools.length >= 1 && !r.dup, `Day ${d}: each tool once (${r.tools.join(', ')})`);
    assert.ok(r.firstOk, `Day ${d}: each tool opens on one of the day's activities`);
    assert.ok(!r.tools.some((t) => /Case File$|Case Profile|Drafting Tool|^✍️/.test(t)), `Day ${d}: no ✍️ Drafting Tool, 📁 Case File or 📇 Case Profile tool of its own (${r.tools.join(', ')})`);
    // ✉️ Email names what the day's jobs work inside it: ✍️ Drafts (a letter drafted) and the 📁 Case File tab (documents opened)
    const inMail = await p.evaluate((d) => { const js = labMods(dayByNum(d)).filter((m) => CSJobs.has(m));
      return { drafts: js.some((m) => (CSJobs.JOBS[m.sim].steps || []).some((s) => s.go === 'drafts')), docs: js.some((m) => (CSJobs.brief(m) || {}).docs) }; }, d);
    const mailName = '✉️ Email' + (inMail.drafts || inMail.docs ? ' with ' + [inMail.drafts ? '✍️ Drafts' : '', inMail.docs ? 'the 📁 Case File tab' : ''].filter(Boolean).join(' and ') : '');
    if (inMail.drafts || inMail.docs) assert.ok(r.tools.includes(mailName), `Day ${d}: the day's ✉️ Email tool is "${mailName}" (${r.tools.join(', ')})`);
    assert.equal(r.opens, r.ids.length, `Day ${d}: every activity's Open button is on screen`); assert.ok(r.scroll <= 2, `Day ${d}: the page does not scroll`);
  }
  const mods = await p.evaluate(() => COURSE.days.flatMap((d) => d.modules.filter((m) => m.kind === 'practice').map((m) => ({ day: d.day, id: m.id, label: m.label }))));
  const dayNums = await p.evaluate(() => COURSE.days.map((d) => d.day));
  for (const d of dayNums) assert.ok(mods.some((m) => m.day === d && /check/.test(m.id)), `Day ${d} ends with a Knowledge Check`);
  const jobs = []; let qaN = 0, wrongId = null, backTested = false;   // the first Q&A run (a Knowledge Check) answers one question wrong on purpose
  for (const [n, m] of mods.entries()) {
    if (/check/.test(m.id)) {   // ✍️ the Knowledge Check: the day's last step
      await p.click('.nav button:has-text("Dashboard")'); await p.waitForSelector('.day-card'); await p.click(`#day-${m.day} .module-start-btn`); await p.waitForSelector('.obj-list');
      await p.click('.stage-bar .btn-primary'); await p.click('text=Slide Map');
      await p.evaluate((id) => { const d = dayByNum(state.dayNum); stepTo(stepsOf(d).findIndex((s) => s.type === 'module' && s.module.id === id)); }, m.id);   // straight to the module
    } else {   // 🧪 a simulation: on the Practice Lab page, not in the day's steps
      assert.equal(await p.evaluate((id) => stepsOf(dayByNum(COURSE.days.find((d) => d.modules.some((x) => x.id === id)).day)).some((s) => s.type === 'module' && s.module.id === id), m.id), false, `${m.id} is not a day step`);
      await p.click('.nav button:has-text("Practice")'); await p.waitForSelector('.lab-card');
      // 🗂 the Practice Lab page names the trainee's CaseWorX file (case number, not the MC id) with Open my case
      const chip = await p.evaluate(() => { const el = document.querySelector('.lab-hub > .cw-chip'); return el ? { txt: el.textContent, no: LNDesk.caseOf().caseNo } : null; });
      if (chip) { assert.ok(chip.txt.includes(chip.no), 'the Practice Lab page names the CaseWorX file'); assert.doesNotMatch(chip.txt, /MC-\d/, 'no MC id for a trainee'); }
      else assert.ok(!(await p.evaluate(() => HAS_DESK() && !!LNDesk.caseOf().caseworx)), 'the Practice Lab page names the CaseWorX file');
      // as in CM, the Practice page shows one day at a time: its Day tab first, then the activity's Open
      await p.click(`.pxd-tab:has-text("Day ${m.day}")`);
      assert.ok(await p.locator('.pxd-tabs .pxd-tab.on').textContent().then((t) => t.includes(`Day ${m.day}`)), `Day ${m.day}'s tab is picked`);
      await p.click(`.lab-card[onclick*="'${m.id}'"] .lab-open`);
      // 🧰 with a Lien Desk, the Practice Lab is the job itself: a work order done in the desk's tools, graded from the work
      if (await p.evaluate((id) => !!(window.CSJobs && HAS_DESK() && CSJobs.has(moduleById(id))), m.id)) {
        await p.waitForSelector('.jb');
        assert.equal(await p.locator('.jb .px-opt, .jb input[type=radio]').count(), 0, `${m.id}: no questions, the job is done in the desk`);
        // as in CM: 📂 Your Case, then ✅ What to do step by step, where, and what to hand in; no review or live score before submitting
        assert.ok(await p.locator('.jb-todo ol li').count() >= 3, `${m.id}: the step-by-step instructions`);
        assert.match(await p.textContent('.jb-todo'), /Where:[\s\S]*Hand in:/, `${m.id}: where and what to hand in`);
        assert.equal(await p.locator('.jb-steps').count(), 0, `${m.id}: no review before submitting`);
        assert.match(await p.textContent('.jb-ask'), /\w/, `${m.id}: the attorney's ask`);
        assert.match(await p.textContent('.jb-score'), /Not submitted yet/);
        // 🧰 the tools sit on the side and pop up in their own window, beside the worksheet
        assert.ok(await p.locator('.lab-side .jb-rail .jb-tool').count() >= 2, `${m.id}: the tools on the side`);
        // 🗂 the trainee's CaseWorX file on the side: its case number (never the MC id), and today's change to it
        const cw = await p.evaluate(() => { const c = LNDesk.caseOf(), el = document.querySelector('.lab-side .jb-cw'); return { no: c.caseNo, txt: el ? el.textContent : '' }; });
        assert.ok(cw.txt.includes(cw.no), `${m.id}: the CaseWorX card names the file by its case number`);
        assert.doesNotMatch(cw.txt, /MC-\d/, `${m.id}: a trainee doesn't see the Training Library id`);
        assert.match(cw.txt, /Today: \w/, `${m.id}: the CaseWorX card says what changes on the file today`);
        // 🗂 CaseWorX is the case, so it is the first tool, and the 📁 Case Profile and 📁 Case File buttons that repeated it
        // are gone; a job that opens the documents names the 📁 Case File tab on its ✉️ Email button
        assert.ok(await p.locator('.lab-side .jb-rail .jb-tool').first().evaluate((b) => b.classList.contains('jb-cw')), `${m.id}: 🗂 CaseWorX is the first tool`);
        assert.equal(await p.locator(`.lab-side .jb-rail button[onclick*="'profile'"], .lab-side .jb-rail button[onclick*="'file'"]`).count(), 0, `${m.id}: no 📁 Case Profile or 📁 Case File button`);
        if (/📁 Case File/.test(await p.textContent('.jb-todo'))) assert.match(await p.textContent(`.lab-side .jb-rail button[onclick*="'mail'"], .lab-side .jb-rail button[onclick*="'drafts'"]`), /📁 Case File tab/, `${m.id}: ✉️ Email names the 📁 Case File tab the work order opens`);
        const [pop] = await Promise.all([p.context().waitForEvent('page'), p.click(`.lab-side .jb-rail button[onclick*="'mail'"], .lab-side .jb-rail button[onclick*="'drafts'"]`)]);
        await pop.waitForSelector('.pop-head', { timeout: 20000 });
        assert.equal(await pop.locator('header.topbar').count(), 0, `${m.id}: the pop-up has no top bar`);
        assert.doesNotMatch(await pop.textContent('.pop-head'), /\/100|steps/, `${m.id}: no live score in the tools`);
        await pop.close();
        assert.ok(await p.locator('.jb').count(), `${m.id}: the worksheet stays open`);
        await p.click('.jb-score button[onclick^="CSJobs.submit"]');   // 📤 Submit to the attorney: a run on the record
        await p.waitForFunction((id) => (state.progress.practice[id] || {}).submitted, m.id);
        await p.waitForSelector('.jb-steps ol li');   // then the review, step by step
        assert.ok(await p.locator('.jb-steps ol li').count() >= 2, `${m.id}: the review after submitting`);
        assert.equal(await p.locator('.jb-score button:has-text("Continue Day")').count(), 1, `${m.id}: once graded, Continue Day takes the trainee back to the day`);
        jobs.push(m.id);
        continue;
      }
    }
    await p.waitForSelector(`#px-${m.id}`);
    await p.click(`#px-${m.id} :is(.px-intro, .px-kc-intro) button.btn-primary`);
    let wrongShown = false;
    for (;;) {
      const w = await p.evaluate((id) => CSPractice.where(id), m.id);
      if (w.at >= w.n) break;
      const st = w.step, box = `#px-${m.id}`;
      if (st.t === 'choice') {
        // On the first sim, answer one question wrong on purpose: its correction shows, and the score drops below 100.
        const right = st.options.findIndex((o) => o.ok), pick = qaN === 0 && !wrongShown && st.options.length > 1 ? (right + 1) % st.options.length : right;
        // (the options are shown in an order of their own each run: each keeps its number in data-i)
        await p.locator(`${box} .px-opt[data-i="${pick}"]`).click();
        if (pick !== right) { wrongShown = true; assert.match(await p.textContent(`${box} .px-fb.bad`), /✗/, 'a wrong answer shows its correction'); }
      } else if (st.t === 'fields') {
        for (const [i, f] of st.fields.entries()) await p.fill(`#px-${m.id}-f${i}`, f.answer.replace(/\(your first name\)/, '(Pat)'));
        await p.click(`${box} button:has-text("Check")`);
        assert.equal(await p.locator(`${box} .px-fb.bad`).count(), 0, `${m.id}: the model answers pass their rules`);
      } else if (st.t === 'number') {
        await p.fill(`#px-${m.id}-n`, String(st.answer)); await p.click(`${box} button:has-text("Check")`);
      } else if (st.t === 'pick') {
        for (const [i, x] of st.items.entries()) if (x.ok) await p.check(`#px-${m.id}-p${i}`);
        await p.click(`${box} button:has-text("Check")`);
        assert.equal(await p.locator(`${box} ul.px-picks li.bad`).count(), 0, `${m.id}: the right picks pass`);
      } else if (st.t === 'order') {
        for (const item of st.items) await p.locator(`${box} .px-opt`, { hasText: item }).first().click();
      }
      await p.click(`${box} .px-next button`);
    }
    const score = await p.evaluate((id) => CSPractice.score(id), m.id);
    assert.equal(score, qaN === 0 ? Math.round(100 * (await p.evaluate((id) => { const sim = CS_PRACTICE[COURSE.days.flatMap((d) => d.modules).find((x) => x.id === id).sim]; const w = CSPractice.steps(sim).reduce((a, s) => a + (s.st.t === 'fields' ? s.st.fields.length : s.st.t === 'order' || s.st.t === 'pick' ? s.st.items.length : 1), 0); return (w - 1) / w; }, m.id))) : 100, `${m.id}: scored`);
    assert.match(await p.textContent(`#px-${m.id} .px-done h3`), /\/100/);
    // ↩ graded: Continue Day goes back to the day, on the step after this activity
    assert.equal(await p.locator(`#px-${m.id} .px-done button:has-text("Continue Day")`).count(), 1, `${m.id}: once graded, Continue Day`);
    if (!backTested && await p.evaluate(() => state.view !== 'player')) {
      backTested = true;
      const at = await p.evaluate((id) => { const d = dayByNum(dayOfModule(id)); return stepsOf(d).findIndex((s) => s.module && s.module.id === id); }, m.id);
      await p.click(`#px-${m.id} .px-done button:has-text("Continue Day")`);
      await p.waitForFunction(() => state.view === 'player');
      assert.equal(await p.evaluate(() => state.step), at + 1, `${m.id}: Continue Day lands on the step after the activity`);
      await p.evaluate((id) => goto('lab', id), m.id); await p.waitForSelector(`#px-${m.id} .px-done`);
    }
    if (qaN === 0) wrongId = m.id;
    qaN++;
    await p.click(`#px-${m.id} button:has-text("Try again")`);
    assert.equal(await p.locator(`#px-${m.id} .px-step`).count(), 1, 'Try again starts over');
  }
  await p.waitForTimeout(900);   // the save is debounced
  await p.reload(); await p.waitForFunction(() => window.state && state.progress && state.progress.practice);   // (it resumes on the last step)
  const saved = await p.evaluate(() => state.progress.practice);
  assert.equal(Object.keys(saved).length, mods.length, 'every run is saved to the account');
  for (const m of mods) if (!jobs.includes(m.id) && m.id !== wrongId) assert.equal(saved[m.id].best, 100, `${m.id}: the right answers score 100`);
  console.log(`(${jobs.length} Practice Lab activities are hands-on jobs in the Lien Desk)`);
  assert.deepEqual(errors, [], 'no page errors');
  await browser.close();
  console.log('OK: every practice session plays end to end, corrects a wrong answer and saves the best score.');
})().catch((e) => { console.error(e); process.exit(1); });
