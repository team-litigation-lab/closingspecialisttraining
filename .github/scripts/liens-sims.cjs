// 🧰 The Settlement & Liens simulators, from the QA crawl: each section is a bug that was found, played in a browser the
// way a trainee meets it (the AI writing review stubbed with page.route). Every section runs, and each failure is listed.
//   1. a reply that came in while the work was open in a pop-up (an older record: its flags never kept) still counts on
//      the worksheet, and the worksheet's Submit keeps it;
//   2. CaseWorX opened from a named tool window (the rail's 🗂 CaseWorX, the Practice page's Open my case) gets the ticket;
//   3. a late AI review for an older submission never overwrites a newer one;
//   4. the 80/20 blend is the job's best and last (a writing score of 0 never shows 100);
//   5. an AI reply out of shape (score 150, items "none") is kept 0–100 and always renders, after a reload too;
//   7. Day 2's health insurance lien on a Medicare case is worked the Medicare way (Proof of Representation, Conditional
//      Payment Letter), not as a private plan (Member Services, Letter of Subrogation, HIPAA);
//   8. an e-mail being written in the Lien Desk survives a reload (To, subject, message, attachments);
//   9. Day 5's closing call never asks for a negative net before anything was negotiated, and writes no "$-".
// Usage: node .github/scripts/liens-sims.cjs http://localhost:8787/   (server.mjs with PORTAL_SSO_SECRET=ci-portal)
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const CMS = /lshcasemanagementtraining-trainingcrm\.pages\.dev/;
let browser, n = 0;
const RUN = Date.now().toString(36).replace(/\d/g, (d) => 'abcdefghij'[d]);   // a new trainee each run
const failed = [];

async function trainee(last, review) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route(/canva\.com|fonts\.googleapis|fonts\.gstatic/, (r) => r.fulfill({ status: 200, body: '' }));
  await ctx.route(CMS, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<html><body>CaseWorX stand-in</body></html>' }));
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  if (review) await p.route('**/api/ai-review', review);
  await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Sim', last: last + RUN + (n++), b: 'B100926', exp: Date.now() + 600000 })));
  await p.waitForSelector('.day-card');
  await p.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); render(); });   // (every day open: these jobs run on Days 2–5; the day locks have their own check, locks.cjs)
  return { ctx, p, errors };
}
async function section(name, fn) {
  try { await fn(); console.log(`  ✓ ${name}`); }
  catch (e) { failed.push(name); console.log(`  ✗ ${name}\n      ${String(e && e.message || e).split('\n').slice(0, 4).join('\n      ')}`); }
}
const json = (r, body, delay) => setTimeout(() => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) }).catch(() => {}), delay || 0);
// the whole Day 1 e-mail job done (every payee e-mailed with the client's name and DOL, every document read): work 100
const doLv1 = (p) => p.evaluate(() => { const x = LNDesk.job(), w = x.w, c = x.c;
  c.payees.forEach((q, i) => w.mail.push({ id: 'o' + i, dir: 'out', to: q.email, subject: `${c.client.first} ${c.client.last} - ${q.name} - Request for Lien Verification`, body: `Good day! Please verify the balance for ${c.client.first} ${c.client.last}, DOL ${c.dol}.` }));
  x.docs.forEach((d) => { w.viewed[d.id] = true; }); return CSJobs.score(moduleById('d1-liens-lab')); });
const rec = (p, id) => p.evaluate((id) => JSON.parse(JSON.stringify(state.progress.practice[id] || null)), id);
const submit = (p) => p.click('.jb-score button[onclick^="CSJobs.submit"]');

(async () => {
  browser = await chromium.launch();
  try {
    await section('1. a reply kept by an older pop-up still counts on the worksheet, and its Submit keeps it', async () => {
      const { ctx, p, errors } = await trainee('Popup');
      await p.evaluate(() => goto('lab', 'd4-practice')); await p.waitForSelector('.jb');
      const before = await p.evaluate(() => { const x = LNDesk.job(), w = x.w, c = x.c;
        c.settlements.forEach((s) => { w.viewed['release-' + s.type] = true; });
        w.got.releaseSent = true;
        // the trainer's reply with the executed release, as an older pop-up saved it: in the inbox, its flag not kept
        w.mail.push({ id: 'ex1', dir: 'in', unread: true, from: 'Trainer', subject: 'Fully Executed Releases', body: 'Attached.', onArrive: 'exec',
          att: c.settlements.map((s) => ({ kind: 'doc', ref: 'exec-' + s.type, name: 'Fully Executed Release ' + s.type })) });
        return w.got.exec; });
      assert.equal(before, undefined);
      assert.equal(await p.evaluate(() => CSJobs.score(moduleById('d4-practice'))), 100, 'the worksheet scores the executed release that came in');
      await submit(p); await p.waitForTimeout(400);
      const r = await rec(p, 'd4-practice');
      assert.equal(r.last, 100, 'Submit from the worksheet keeps the 100');
      assert.equal(await p.evaluate(() => LNDesk.job().w.got.exec), true, 'the flag is on the saved case');
      assert.deepEqual(errors, []); await ctx.close();
    });

    await section('2. CaseWorX from a named tool window opens signed in (?ticket=)', async () => {
      const { ctx, p, errors } = await trainee('Cms');
      for (const [where, open, sel] of [['the work order\'s 🗂 CaseWorX', () => p.evaluate(() => goto('lab', 'd4-practice')), '.jb-tool.jb-cw'],
        ['the Practice page\'s Open my case', () => p.evaluate(() => goto('practice')), '.cw-chip button']]) {
        await open(); await p.waitForSelector(sel);
        const before = p.url();
        const [pop] = await Promise.all([ctx.waitForEvent('page'), p.click(sel)]);
        await pop.waitForURL(CMS, { timeout: 8000 });
        await pop.waitForTimeout(300);
        const u = new URL(pop.url());
        assert.ok(u.searchParams.get('ticket'), `${where}: the CMS address carries the ticket (${pop.url().slice(0, 120)})`);
        assert.equal(u.searchParams.get('program'), 'cs');
        assert.equal(p.url(), before, `${where}: the course page stays where it was`);
        await pop.close();
      }
      assert.deepEqual(errors, []); await ctx.close();
    });

    await section('3. a late AI review for an older submission never overwrites a newer one', async () => {
      let calls = 0;
      const { ctx, p, errors } = await trainee('Race', (r) => { calls++; json(r, { score: 20, summary: 'FIRST, late', items: [] }, 2500); });
      await p.evaluate(() => goto('lab', 'd1-liens-lab')); await p.waitForSelector('.jb'); await doLv1(p);
      await submit(p);
      await p.waitForFunction(() => { const r = state.progress.practice['d1-liens-lab']; return r && r.review && r.review.ai && r.review.ai.pending; });
      // meanwhile a newer submission, reviewed already, comes in (from another window of the course)
      await p.evaluate(() => { const r = state.progress.practice['d1-liens-lab'];
        state.progress.practice['d1-liens-lab'] = Object.assign({}, r, { runs: 2, last: 98, best: 98, at: new Date().toISOString(),
          review: { score: 98, work: 100, steps: r.review.steps, at: new Date().toISOString(), sub: 'newer', ai: { score: 90, summary: 'SECOND', items: [], at: new Date().toISOString() } } }); });
      await p.waitForTimeout(3600);
      assert.equal(calls, 1);
      const r = await rec(p, 'd1-liens-lab');
      assert.equal(r.review.ai.summary, 'SECOND', 'the newer review stays');
      assert.equal(r.last, 98); assert.equal(r.best, 98);
      assert.deepEqual(errors, []); await ctx.close();
    });

    await section('4. the 80/20 blend is the job\'s best and last (writing 0: 80, never 100)', async () => {
      const { ctx, p, errors } = await trainee('Blend', (r) => json(r, { score: 0, summary: 'Poor writing: no greeting, no sign-off.', items: [] }));
      await p.evaluate(() => goto('lab', 'd1-liens-lab')); await p.waitForSelector('.jb');
      assert.equal(await doLv1(p), 100);
      await p.evaluate(() => CSJobs.sync());   // the live record of work not yet submitted
      await submit(p); await p.waitForSelector('.jb-ai .jb-ai-s', { timeout: 15000 }); await p.waitForTimeout(300);
      let r = await rec(p, 'd1-liens-lab');
      assert.equal(r.review.score, 80); assert.equal(r.last, 80, 'last is the blended grade');
      assert.equal(r.best, 80, 'best is the blended grade, not the work alone');
      await p.evaluate(() => CSJobs.sync()); r = await rec(p, 'd1-liens-lab');
      assert.equal(r.best, 80, 'the autograder keeps it'); assert.equal(r.last, 80);
      assert.match(await p.textContent('.jb-score'), /Best 80\/100/);
      assert.deepEqual(errors, []); await ctx.close();
    });

    await section('4b. with the AI off, the grade is the work alone (as before)', async () => {
      const { ctx, p, errors } = await trainee('Off', (r) => r.fulfill({ status: 501, contentType: 'application/json', body: JSON.stringify({ error: 'AI review is not switched on for this program yet.', code: 'ai-off' }) }));
      await p.evaluate(() => goto('lab', 'd1-liens-lab')); await p.waitForSelector('.jb'); await doLv1(p);
      await submit(p); await p.waitForFunction(() => { const r = state.progress.practice['d1-liens-lab']; return r && r.review && r.review.ai && !r.review.ai.pending; });
      const r = await rec(p, 'd1-liens-lab');
      assert.equal(r.last, 100); assert.equal(r.best, 100); assert.equal(r.review.ai.error, 'off');
      assert.deepEqual(errors, []); await ctx.close();
    });

    await section('5. an AI reply out of shape is kept 0–100 and always renders, after a reload too', async () => {
      let reply = { score: 150, summary: 'Over the top.', items: [{ label: 'E-mail 1', score: 300, good: 'Names the client.', fix: '' }] };
      const { ctx, p, errors } = await trainee('Shape', (r) => json(r, reply));
      await p.evaluate(() => goto('lab', 'd1-liens-lab')); await p.waitForSelector('.jb'); await doLv1(p);
      await submit(p); await p.waitForSelector('.jb-ai .jb-ai-s', { timeout: 15000 }); await p.waitForTimeout(300);
      let r = await rec(p, 'd1-liens-lab');
      assert.equal(r.review.ai.score, 100, 'the writing score is at most 100'); assert.equal(r.review.ai.items[0].score, 100);
      assert.ok(r.last <= 100 && r.best <= 100 && r.review.score <= 100, `the grade is at most 100 (${r.last})`);
      reply = { score: 70, summary: 'No list.', items: 'none' };
      await p.waitForSelector('.jb-score button[onclick^="CSJobs.submit"]:not([disabled])'); await p.waitForTimeout(300);
      await p.evaluate(() => CSJobs.submit('d1-liens-lab')); await p.waitForFunction(() => { const r = state.progress.practice['d1-liens-lab']; return r.runs === 2 && r.review.ai && !r.review.ai.pending; }, null, { timeout: 15000 });
      await p.waitForTimeout(300);
      r = await rec(p, 'd1-liens-lab');
      assert.ok(Array.isArray(r.review.ai.items), 'items are always a list');
      assert.match(await p.textContent('.jb-ai'), /No list\./);
      // a review saved before replies were checked still renders
      await p.evaluate(() => { state.progress.practice['d1-liens-lab'].review.ai = { score: 70, summary: 'Old record.', items: 'none', at: new Date().toISOString() }; saveProgress(); });
      await p.waitForTimeout(1200);
      await p.reload(); await p.waitForSelector('.day-card, .jb');
      await p.evaluate(() => goto('lab', 'd1-liens-lab')); await p.waitForSelector('.jb');
      assert.match(await p.textContent('.jb-ai'), /Old record\./);
      assert.deepEqual(errors, []); await ctx.close();
    });

    await section('7. Day 2\'s health insurance lien on the Medicare case is worked the Medicare way', async () => {
      const { ctx, p, errors } = await trainee('Medicare');
      await p.evaluate(() => { state.deskAssign = 'winslow'; state.progress.desk = { cases: {} }; goto('lab', 'd2-practice'); });
      await p.waitForSelector('.jb');
      const job = await p.evaluate(() => { const r = CSJobs.result(moduleById('d2-practice')); return { steps: r.steps.filter((s) => !s.na).map((s) => s.t).join(' | '), ask: r.j.ask(r.x.c), todo: r.j.todo.map((t) => typeof t === 'function' ? t(r.x.c) : t).join(' | ') }; });
      assert.doesNotMatch(job.steps, /Member Services|subrogation company|Letter of Subrogation|HIPAA/, 'not graded as a private plan: ' + job.steps);
      assert.doesNotMatch(job.todo, /Member Services|subrogation company|Initiate subrogation/, 'not worked as a private plan: ' + job.todo);
      assert.match(job.todo, /Proof of Representation/); assert.match(job.ask, /Medicare/);
      await p.evaluate(() => goto('desk')); await p.waitForSelector('.ld-head');
      await p.click('.ld-tabs button:has-text("Email")'); await p.click('.ld-new');
      const to = await p.$$eval('#ldTo option', (o) => o.map((x) => x.textContent));
      assert.ok(!to.some((t) => /Member Services/.test(t)), 'no Member Services to write to');
      const c = await p.evaluate(() => { const c = LNDesk.caseOf(); return { fn: c.client.first + ' ' + c.client.last, dol: c.dol, mc: c.payees.find((q) => q.id === 'medicare').email }; });
      await p.selectOption('#ldTo', { value: c.mc });
      await p.fill('#ldSubj', `${c.fn} - Medicare - Proof of Representation`);
      await p.fill('#ldBody', `Good day. Please find the signed Proof of Representation for ${c.fn}, date of injury ${c.dol}. Please send the Conditional Payment Letter.`);
      await p.locator('.ld-att-row').filter({ has: p.locator('.ld-att-name[value*="Proof of Representation"]') }).first().locator('input[type=checkbox]').check();
      await p.click('.ld-compose .btn-primary');
      await p.waitForFunction(() => LNDesk.job().w.mail.some((m) => m.dir === 'in'), null, { timeout: 9000 });
      const reply = await p.evaluate(() => LNDesk.job().w.mail.filter((m) => m.dir === 'in').pop());
      assert.match(reply.body, /Proof of Representation/); assert.match(reply.att.map((a) => a.name).join(), /Conditional Payment Letter/);
      assert.doesNotMatch(reply.body, /subrogation file/i);
      const sc = await p.evaluate(() => { const x = LNDesk.job(); x.docs.forEach((d) => { x.w.viewed[d.id] = true; }); return CSJobs.score(moduleById('d2-practice')); });
      assert.equal(sc, 100, 'the job done the Medicare way scores 100');
      assert.deepEqual(errors, []); await ctx.close();
    });

    await section('8. an e-mail being written survives a reload', async () => {
      const { ctx, p, errors } = await trainee('Draft');
      await p.evaluate(() => goto('desk')); await p.waitForSelector('.ld-head');
      await p.click('.ld-tabs button:has-text("Email")'); await p.click('.ld-new');
      const to = await p.evaluate(() => LNDesk.caseOf().payees[0].email);
      await p.selectOption('#ldTo', { value: to });
      await p.fill('#ldSubj', 'Draft subject kept');
      await p.fill('#ldBody', 'A long message I was still writing.');
      await p.locator('.ld-att-row input[type=checkbox]').first().check();
      await p.waitForTimeout(1500);
      await p.reload(); await p.waitForSelector('.day-card, .ld-head');
      await p.evaluate(() => goto('desk')); await p.waitForSelector('.ld-head');
      await p.click('.ld-tabs button:has-text("Email")');
      await p.waitForSelector('#ldSubj', { timeout: 3000 });
      assert.equal(await p.inputValue('#ldTo'), to); assert.equal(await p.inputValue('#ldSubj'), 'Draft subject kept');
      assert.equal(await p.inputValue('#ldBody'), 'A long message I was still writing.');
      assert.equal(await p.locator('.ld-att-row input[type=checkbox]').first().isChecked(), true);
      await p.click('.ld-compose button:has-text("Discard")');
      assert.equal(await p.evaluate(() => LNDesk.job().w.compose), undefined, 'Discard drops the draft');
      assert.deepEqual(errors, []); await ctx.close();
    });

    await section('9. Day 5\'s closing call: no negative net before anything was negotiated, no "$-"', async () => {
      const { ctx, p, errors } = await trainee('Call');
      for (const id of ['johndoe', 'janedoe']) {
        const r = await p.evaluate((id) => { state.deskAssign = id; state.progress.desk = { cases: {} };
          const sim = CS_PRACTICE['closing-call'], steps = sim.scenarios.flatMap((s) => s.steps);
          const net = steps.find((s) => s.t === 'number' && /net settlement/i.test(s.q));
          return { net: net.answer, fb: net.fb, all: JSON.stringify(sim) }; }, id);
        assert.ok(r.net >= 0, `${id}: the client's net is ${r.net}`);
        assert.ok(!r.all.includes('$-'), `${id}: no "$-" anywhere in the call`);
      }
      assert.deepEqual(errors, []); await ctx.close();
    });
  } finally { await browser.close(); }
  if (failed.length) { console.error(`FAILED: ${failed.length} of the simulator checks: ${failed.join('; ')}`); process.exit(1); }
  console.log('OK: the Settlement & Liens simulators: pop-up replies count, CaseWorX opens signed in, the AI review is tagged, blended, clamped and always renders, Medicare is worked as Medicare, e-mail drafts survive a reload, and the closing call adds up.');
})().catch((e) => { console.error(e); process.exit(1); });
