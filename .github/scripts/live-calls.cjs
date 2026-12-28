// 🎧 Live Calls (js/cs-calls.js, worker.js /api/ai-call), in the browser. The AI is a stand-in (page.route on
// /api/ai-call) except where the real Worker answers that it is off. Checks:
//   · Tools ▾ → 🎧 Live Calls: six categories (Client · Providers & Lien Holders · Health Plans · Medicare & Medicaid ·
//     Adjusters · Accounting & Attorney), each with its situations and the counterpart on the line;
//   · the trainee's assigned case reaches the request (client, case number, the payee and its balance, the caller's private
//     position), and a case with no such payer plays a Lien Desk case that has one, and says so;
//   · a line sent reaches the AI with the transcript; a line that gets no answer leaves the transcript and goes back in the
//     box; lines spend no call (nothing is recorded until the debrief);
//   · the debrief is shown, saved in progress.calls (on the server too) and its score shows in the call history, on the
//     category and on the Practice page; a 2-part call sends Part 2; ⏱ Timed shows the clock and no prompt cards;
//   · AI off (the real Worker, no key): the hub says live calls need the AI key, in trainee words; a trainer is told what to set;
//   · every day's Practice page lists its calls; routing: Back/Forward and a reload (a call in progress included);
//   · day locks keep a locked day's calls shut, and practice calls change no day's completion and no Scorecard figure;
//   · one screen at 1366×768 and 1920×1080 (the hub, every category, a call, Part 2, the debrief).
// SHOTS=<dir> also saves screenshots (deviceScaleFactor 1): the hub, each category, a call per persona, the debrief,
// Part 2, and each day's Practice page, at 1366×768, 1920×1080 and 390 px.
// Usage: node .github/scripts/live-calls.cjs http://localhost:8836/   (server.mjs with MASTER_ADMIN_PASSWORD=ci-admin PORTAL_SSO_SECRET=ci-portal)
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const SHOTS = process.env.SHOTS || '';
const QA_ONLY = !!process.env.QA_ONLY;
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const RUN = 'x' + Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 5);   // (a new trainee each run: the server keeps its records)

// what doesn't fit on one screen (as fit-pages.cjs checks it)
const AUDIT = () => {
  const out = [], H = innerHeight, se = document.scrollingElement;
  const name = (el) => `${el.tagName.toLowerCase()}${[...el.classList].slice(0, 2).map((c) => '.' + c).join('')} "${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
  if (se.scrollHeight > H + 1) out.push(`the window scrolls (${se.scrollHeight}px in ${H}px)`);
  const vis = (el) => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('.nav-dd-m,#toast,[aria-hidden="true"]') && !(el.closest('details:not([open])') && !el.closest('summary')); };
  const scrolls = (cs) => /auto|scroll/.test(cs.overflowY) || /auto|scroll/.test(cs.overflowX);
  for (const el of document.querySelectorAll('#app *')) {
    if (!vis(el)) continue;
    const cs = getComputedStyle(el);
    const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (/auto|scroll/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 4 && el.clientHeight > 40 && cs.scrollbarGutter !== 'stable' && !el.matches('textarea,select'))
      out.push(`${name(el)} scrolls with no room kept for its scrollbar`);
    if (!text) continue;
    const clamp = (cs.webkitLineClamp && cs.webkitLineClamp !== 'none') || cs.textOverflow === 'ellipsis';
    if (clamp && (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) && !el.closest('[title]')) out.push(`${name(el)} is cut with "…"`);
    const r = el.getBoundingClientRect();
    let a = el.parentElement, reach = false;
    for (; a && a !== document.body; a = a.parentElement) {
      const ac = getComputedStyle(a);
      if (scrolls(ac)) { reach = true; break; }
      if (/hidden|clip/.test(ac.overflowY + ac.overflowX)) { const ar = a.getBoundingClientRect(); if (r.bottom > ar.bottom + 3 || r.right > ar.right + 3) { out.push(`${name(el)} is cut off by ${a.tagName.toLowerCase()}.${[...a.classList][0] || ''}`); reach = true; break; } }
    }
    if (!reach && r.bottom > H + 2 && se.scrollHeight <= H + 1) out.push(`${name(el)} is below the window`);
  }
  const f = document.querySelector('.footer-note'); if (f && f.getBoundingClientRect().bottom > H + 1) out.push('the footer is below the window');
  return [...new Set(out)].slice(0, 6);
};

// the stand-in AI: a line in character, a debrief with every skill; fail = the next request's error, if any
function stub(seen, ctl) {
  return async (route) => { try { await answer(route); } catch (e) { /* the page went away (a reload) before the answer */ } };
  async function answer(route) {
    const body = JSON.parse(route.request().postData() || '{}'); seen.push(body);
    const j = (o, s = 200) => route.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
    if (body.kind === 'status') return j(ctl.off ? { on: false, limit: 20, left: 20 } : Object.assign({ on: true, limit: 20, left: ctl.left != null ? ctl.left : 17 }, ctl.linesLeft != null ? { linesLeft: ctl.linesLeft } : {}));
    if (ctl.hold) { ctl.hold = false; await new Promise((res) => { ctl.release = res; }); }
    if (ctl.delay) { const d = ctl.delay; ctl.delay = 0; await new Promise((res) => setTimeout(res, d)); }
    if (ctl.fail) { const f = ctl.fail; ctl.fail = null; try { return await j(f.body, f.status); } catch (e) { return; } }
    if (body.kind === 'debrief' && ctl.debrief) { const d = ctl.debrief; ctl.debrief = null; return j(d); }
    if (body.kind === 'turn') {
      if (!body.lines.length) return j({ say: `Hi, this is ${body.who.name.split(' (')[0]}. ${body.call.id.startsWith('c-') ? "I'm calling about my case. I'm really worried about the money." : 'Who am I speaking with, and which patient or claim is this about?'}`, hangup: false, ticket: 'tkt' + seen.length + '.9999999999999.sig', left: ctl.left != null ? ctl.left : 17 });
      if (/goodbye/i.test(body.lines[body.lines.length - 1].text)) return j({ say: 'Okay, goodbye.', hangup: true });
      const n = body.lines.filter((x) => x.by === 'me').length, who = body.who.name.split(' (')[0];
      const say = !body.lines.length ? `Hi, this is ${who}. ${body.call.id.startsWith('c-') ? "I'm calling about my case. I'm really worried about the money." : 'Who am I speaking with, and which patient or claim is this about?'}`
        : n === 1 ? 'Okay. Before I go any further, what is the date of birth and the date of loss on file?' : n === 2 ? "Thanks. I can't promise anything on the phone, but put it in writing and I'll take it to my supervisor today." : 'Understood. Anything else?';
      return j({ say, hangup: false });
    }
    return j({ score: 84, summary: 'You verified the caller and used the file\'s figures; get the agreement in writing before you hang up.', next: 'Ask for the agreed amount by e-mail, with its good-through date.',
      items: ['Identity & authority', 'HIPAA, LOR & privacy', 'Accurate figures from the file', 'Reductions with justification', 'In writing', 'No unauthorized promises', 'Plain-language explanation', 'Next steps & dates', 'CaseWorX documentation']
        .map((label, i) => ({ label, applies: i !== 3 || !body.call.id.startsWith('c-'), score: [9, 8, 9, 7, 5, 10, 8, 7, 8][i], good: 'Clear and specific.', fix: i === 4 ? 'Ask for it by e-mail.' : '' })) });
  }
}

async function signIn(browser, vp, who, opts = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  await ctx.route(/canva\.com|drive\.google\.com|fonts\.(googleapis|gstatic)\.com|pages\.dev/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
  const seen = [], ctl = {};
  if (!opts.realAi) await ctx.route('**/api/ai-call', stub(seen, ctl));
  const p = await ctx.newPage(); p.setDefaultTimeout(10000); p.on('dialog', (d) => d.accept().catch(() => {}));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  if (who === 'trainer') { await p.goto(BASE); await p.waitForSelector('#gate-apass'); await p.fill('#gate-apass', 'ci-admin'); await p.click('#gate-box .go'); }
  else await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: who.split(' ')[0], last: who.split(' ')[1], b: 'B100926', exp: Date.now() + 300000 })));
  await p.waitForSelector('.day-card');
  if (who !== 'trainer' && !opts.locked) await p.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); render(); });
  await p.evaluate(() => { window.open = () => null; });
  return { p, ctx, seen, ctl, errors };
}
const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}.png` }); };
const view = (p) => p.evaluate(() => ({ view: state.view, at: Object.assign({}, state.callsAt) }));

(async () => {
  const browser = await chromium.launch();
  const fail = [];
  try {
    if (!QA_ONLY) {   // (QA_ONLY=1: only the QA crawl's fixes below, e.g. to show them failing on the code before them)
    // ---------- AI off: the real Worker has no key ----------
    {
      const { p, ctx, errors } = await signIn(browser, { width: 1366, height: 768 }, 'Ofe Line' + RUN, { realAi: true });
      await p.click('.nav-dd-b:has-text("Tools")'); await p.click('.nav-dd-m button:has-text("Live Calls")');
      await p.waitForSelector('.cl-ai-off');
      assert.match(await p.textContent('.cl-ai-off'), /Live calls need the AI key[\s\S]*Tell your trainer/, 'trainee words: tell your trainer');
      assert.doesNotMatch(await p.textContent('.cl-ai-off'), /ANTHROPIC_API_KEY/, 'no setting names for a trainee');
      await p.evaluate(() => goto('calls', 'cat:client'));
      assert.ok(await p.locator('.cl-start').isDisabled(), 'no call can start without the AI');
      assert.deepEqual(errors, []); await ctx.close();
      const t = await signIn(browser, { width: 1366, height: 768 }, 'trainer', { realAi: true });
      await t.p.evaluate(() => goto('calls', 'hub')); await t.p.waitForSelector('.cl-ai-off');
      assert.match(await t.p.textContent('.cl-ai-off'), /ANTHROPIC_API_KEY[\s\S]*Variables and Secrets/, 'the trainer is told what to set');
      // a setup error on the call itself: said once, no Try again
      await t.p.evaluate(() => { state.callsAt.cat = 'client'; state.callsAt.sit = 'c-check'; window.__ai = null; });
      await t.p.evaluate(() => CSCalls.start()); await t.p.waitForSelector('.cl-err');
      assert.match(await t.p.textContent('.cl-err'), /Live calls can't start[\s\S]*ANTHROPIC_API_KEY/);
      assert.equal(await t.p.locator('.cl-err button:has-text("Try again")').count(), 0, 'a setup error is not retried');
      await t.ctx.close();
    }

    // ---------- the trainee: hub, categories, a call, the debrief ----------
    const { p, ctx, seen, ctl, errors } = await signIn(browser, { width: 1366, height: 768 }, 'Cal Practice' + RUN);
    const before = await p.evaluate(() => JSON.stringify({ days: COURSE.days.map((d) => [d.day, dayDone(d), dayStatus(d), dayLocked(d)]), dp: COURSE.days.map((d) => { const x = dayProg(d); return [!!x.done, x.step || 0, Object.keys(x.modules || {}).length]; }), sc: CSScore.compute(state.trainee, state.progress) }));
    await p.click('.nav-dd-b:has-text("Tools")'); await p.click('.nav-dd-m button:has-text("Live Calls")');
    await p.waitForSelector('.cl-cat');
    assert.deepEqual(await p.$$eval('.cl-cat b', (els) => els.map((e) => e.textContent)), ['Client', 'Providers & Lien Holders', 'Health Plans', 'Medicare & Medicaid', 'Adjusters (BI/UM)', 'Accounting & Attorney']);
    assert.match(await p.textContent('.cl-left'), /17 of 20 calls left today/);
    await shot(p, 'hub-1366');
    const cats = await p.evaluate(() => CSCalls.CATS.map((c) => ({ id: c.id, n: CSCalls.SITS.filter((s) => s.cat === c.id).length })));
    for (const c of cats) assert.ok(c.n >= (c.id === 'firm' ? 2 : 4) && c.n <= 5, `${c.id}: 4-5 situations (${c.n})`);
    // every situation: its counterpart on the line, played on a case that has that payer
    for (const c of cats) {
      await p.evaluate((id) => goto('calls', 'cat:' + id), c.id); await p.waitForSelector('.cl-setup .cl-who');
      assert.equal(await p.locator('.cl-sit').count(), c.n);
      await shot(p, `category-${c.id}-1366`);
      const sits = await p.evaluate((id) => CSCalls.SITS.filter((s) => s.cat === id).map((s) => s.id), c.id);
      for (const s of sits) {
        await p.click(`.cl-sit:has-text(${JSON.stringify(await p.evaluate((x) => CSCalls.SITS.find((q) => q.id === x).title, s))})`);
        const w = await p.evaluate((x) => { const sit = CSCalls.SITS.find((q) => q.id === x), F = CSCalls.fileFor(sit); return { who: CSCalls.whoFor(sit, F).name, kind: CSCalls.PERSONA[sit.who].kind, at: state.callsAt.sit, facts: CSCalls.fileText(F), ctx: sit.ctx(F), borrowed: !!F.borrowed, mine: LNDesk.caseOf().id, caseId: F.c.id }; }, s);
        assert.equal(w.at, s); assert.match(await p.textContent('.cl-setup .cl-who b'), new RegExp(w.who.replace(/[()]/g, '.')), `${s}: ${w.who} on the line`);
        assert.ok(!/undefined|NaN|\[object/.test(w.ctx + w.facts), `${s}: the situation reads cleanly`);
        if (w.borrowed) assert.match(await p.textContent('.cl-setup'), /a Lien Desk practice case/, `${s}: says it's another case's file`);
        else assert.equal(w.caseId, w.mine, `${s}: on the trainee's own case`);
      }
    }
    // a Guided call on the reduction request: the case's figures reach the AI
    await p.evaluate(() => goto('calls', 'sit:p-reduce'));
    const F = await p.evaluate(() => { const F = CSCalls.fileFor(CSCalls.SITS.find((s) => s.id === 'p-reduce')); return { full: F.full, caseNo: F.caseNo, prov: F.prov.p.name, bal: F.prov.bal, floor: F.prov.floor, gross: F.gross, own: F.own }; });
    assert.ok(F.own, 'the reduction call is on the trainee\'s own case');
    await p.click('.cl-start'); await p.waitForSelector('.cl-msg.them:not(.wait)');
    assert.deepEqual(await view(p).then((v) => [v.view, v.at.live]), ['calls', true]);
    const open = seen.filter((x) => x.kind === 'turn')[0];
    assert.deepEqual(open.lines, [], 'the opening line');
    const $ = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    assert.ok(open.facts.includes(F.full) && open.facts.includes(F.caseNo), 'the client and the case number reach the AI');
    assert.ok(open.situation.includes(F.prov) && open.situation.includes($(F.bal)), 'the provider and its balance');
    assert.ok(open.secret.includes($(F.floor)), 'the billing office\'s floor is its private position');
    assert.ok(open.facts.includes($(F.gross)), 'the settlement');
    assert.equal(await p.locator('.cl-cards li').count(), 5, 'Guided: prompt cards');
    await shot(p, 'call-guided-billing-1366');
    // a line, answered; the transcript goes with it; nothing is recorded per line
    await p.fill('#clSay', `Hi, this is the lien team at LSH Law Firm calling about ${F.full}.`); await p.click('.cl-sayrow .btn-primary');
    await p.waitForFunction(() => document.querySelectorAll('.cl-msg.them:not(.wait)').length === 2);
    const t2 = seen.filter((x) => x.kind === 'turn').pop();
    assert.deepEqual(t2.lines.map((x) => x.by), ['caller', 'me']); assert.match(t2.lines[1].text, /lien team/);
    // no answer: the line leaves the transcript and goes back in the box
    ctl.fail = { status: 429, body: { error: 'The AI is busy right now. Try again in a minute.', code: 'ai-busy' } };
    await p.fill('#clSay', 'Date of birth 01/02/1980, date of loss on file.'); await p.click('.cl-sayrow .btn-primary');
    await p.waitForSelector('.cl-senderr');
    assert.equal(await p.inputValue('#clSay'), 'Date of birth 01/02/1980, date of loss on file.', 'the reply is back in the box');
    assert.doesNotMatch(await p.textContent('.cl-trans'), /Date of birth 01\/02\/1980/, 'and not in the transcript');
    assert.match(await p.textContent('.cl-senderr'), /Not sent[\s\S]*busy[\s\S]*press Send to try again/);
    assert.equal(await p.locator('.cl-msg.me').count(), 1);
    await p.click('.cl-sayrow .btn-primary'); await p.waitForFunction(() => document.querySelectorAll('.cl-msg.me').length === 2 && !document.querySelector('.cl-senderr'));
    await p.fill('#clSay', 'Can you reduce the balance? The policy was limited and the bills are high. Please confirm by e-mail.'); await p.click('.cl-sayrow .btn-primary');
    await p.waitForFunction(() => document.querySelectorAll('.cl-msg.them:not(.wait)').length === 4);
    assert.equal(await p.evaluate(() => (state.progress.calls || {})['p-reduce']), undefined, 'lines spend nothing: no call recorded before the debrief');
    assert.equal(seen.filter((x) => x.kind === 'debrief').length, 0);
    // a reload in the middle of the call keeps it
    await p.reload(); await p.waitForSelector('.cl-msg.me');
    assert.equal(await p.locator('.cl-msg.me').count(), 3, 'the call is still there after a reload');
    // the debrief
    await p.click('.cl-end'); await p.waitForSelector('.cl-ring');
    const d = seen.filter((x) => x.kind === 'debrief').pop();
    assert.equal(d.lines.filter((x) => x.by === 'me').length, 3); assert.equal(d.mode, 'Guided'); assert.ok(d.seconds >= 0); assert.equal(d.part2, undefined);
    assert.match(await p.textContent('.cl-ring'), /84/); assert.equal(await p.locator('.cl-rub tbody tr').count(), 9, 'every skill of the rubric');
    assert.match(await p.textContent('.cl-report'), /not part of a day or the Scorecard/);
    await shot(p, 'debrief-1366');
    const rec = await p.evaluate(() => state.progress.calls['p-reduce']);
    assert.equal(rec.best, 84); assert.equal(rec.n, 1); assert.equal(rec.runs[0].items.length, 9);
    // saved with the trainee's progress, on the server
    await p.waitForTimeout(800);
    const saved = await p.evaluate(async () => (await kvGet('progress:' + state.traineeId)).calls);
    assert.equal(saved['p-reduce'].best, 84, 'progress.calls is saved');
    // the score shows in the call history, on the category and on Day 4's Practice page
    await p.evaluate(() => goto('calls', 'hub')); assert.match(await p.textContent('.cl-hist'), /The reduction request call[\s\S]*84/);
    await p.evaluate(() => goto('calls', 'cat:providers')); assert.match(await p.textContent('.cl-sit:has-text("reduction request")'), /84/);
    await p.evaluate(() => { goto('practice'); CSLabDay.pick(4); });
    assert.match(await p.textContent('.pxd-call:has-text("Ask for a reduction")'), /84/);
    // every day's Practice page lists its calls
    for (const n of [1, 2, 3, 4, 5]) {
      await p.evaluate((x) => CSLabDay.pick(x), n);
      const want = await p.evaluate((x) => CSCalls.forDay(x).map((s) => s.short), n);
      assert.ok(want.length >= 2, `Day ${n} has its calls`);
      assert.deepEqual(await p.$$eval('.pxd-call:not(.pxd-call-all)', (els) => els.map((e) => e.textContent.replace(/\s*\d+\s*$/, '').replace(/^\S+\s/, '').trim())), want, `Day ${n} lists its calls`);
      await shot(p, `practice-day${n}-1366`);
    }
    const perDay = await p.evaluate(() => [1, 2, 3, 4, 5].map((n) => [...new Set(CSCalls.forDay(n).map((s) => s.who))]));
    const everyone = new Set(perDay.flat()); for (const k of ['client', 'billing', 'funding', 'plan', 'vendor', 'bcrc', 'medicaid', 'va', 'adjuster', 'accounting', 'attorney']) assert.ok(everyone.has(k), `over the week the trainee calls the ${k}`);
    // a chip opens its call
    await p.evaluate(() => CSLabDay.pick(3)); await p.click('.pxd-call:has-text("Self-funded")');
    assert.deepEqual((await view(p)).at.sit, 'h-type');
    // routing: Back and Forward, and a reload
    await p.evaluate(() => goto('calls', 'hub')); await p.evaluate(() => goto('calls', 'cat:gov'));
    await p.goBack(); await p.waitForSelector('.cl-cats'); assert.equal((await view(p)).at.cat, '', 'Back: the hub');
    await p.goForward(); await p.waitForSelector('.cl-sits'); assert.equal((await view(p)).at.cat, 'gov', 'Forward: Medicare & Medicaid');
    await p.reload(); await p.waitForSelector('.cl-sits'); assert.equal((await view(p)).at.cat, 'gov', 'a reload reopens the category');
    // ⏱ Timed: the clock, no prompt cards
    await p.evaluate(() => goto('calls', 'sit:g-va')); await p.click('.cl-modes label:has-text("Timed")'); await p.click('.cl-start'); await p.waitForSelector('.cl-msg.them:not(.wait)');
    assert.equal(await p.locator('.cl-cards').count(), 0); assert.match(await p.textContent('#clTimer'), /\/ 05:00/);
    await shot(p, 'call-timed-va-1366');
    // 🎯 2-Part: Part 2 is sent with the debrief
    await p.evaluate(() => CSCalls.leave()); await p.evaluate(() => goto('calls', 'sit:a-delay')); await p.click('.cl-modes label:has-text("2-Part")'); await p.click('.cl-start');
    await p.waitForSelector('.cl-msg.them:not(.wait)'); await p.fill('#clSay', 'Hi, calling about the settlement check on our client\'s claim.'); await p.click('.cl-sayrow .btn-primary');
    await p.waitForFunction(() => document.querySelectorAll('.cl-msg.them:not(.wait)').length === 2);
    await p.click('.cl-end'); await p.waitForSelector('#clNote');
    await shot(p, 'part2-1366');
    await p.fill('#clNote', 'Spoke with the adjuster: check not issued, W-9 unsigned. Follow up Friday.'); await p.fill('#clFollow', 'Confirming our call: the check issues within 3 business days.');
    await p.click('.cl-p2 .btn-primary'); await p.waitForSelector('.cl-ring');
    const d2 = seen.filter((x) => x.kind === 'debrief').pop();
    assert.match(d2.part2.note, /W-9 unsigned/); assert.match(d2.part2.followup, /3 business days/); assert.equal(d2.mode, '2-Part');
    // a call per persona (screenshots), and one screen for every call page
    const persona = await p.evaluate(() => { const o = {}; CSCalls.SITS.forEach((s) => { if (!o[s.who]) o[s.who] = s.id; }); return o; });
    for (const [who, sit] of Object.entries(persona)) {
      await p.evaluate(() => { CSCalls.endIt(); CSCalls.leave(); }); await p.evaluate((x) => goto('calls', 'sit:' + x), sit); await p.click('.cl-modes label:has-text("Guided")');
      await p.click('.cl-start'); await p.waitForSelector('.cl-msg.them:not(.wait)');
      await p.fill('#clSay', 'Thanks for taking the call. Let me verify a few details first.'); await p.click('.cl-sayrow .btn-primary');
      await p.waitForFunction(() => document.querySelectorAll('.cl-msg.them:not(.wait)').length === 2);
      assert.equal(seen.filter((x) => x.kind === 'turn').pop().who.style, await p.evaluate((k) => CSCalls.PERSONA[k].style, who), `${who}: the persona's behaviour reaches the AI`);
      await shot(p, `call-${who}-1366`);
    }
    // nothing about the days or the Scorecard changed
    await p.evaluate(() => goto('dashboard'));
    const after = await p.evaluate(() => JSON.stringify({ days: COURSE.days.map((d) => [d.day, dayDone(d), dayStatus(d), dayLocked(d)]), dp: COURSE.days.map((d) => { const x = dayProg(d); return [!!x.done, x.step || 0, Object.keys(x.modules || {}).length]; }), sc: CSScore.compute(state.trainee, state.progress) }));
    assert.equal(after, before, 'practice calls change no day and no Scorecard figure');
    assert.deepEqual(errors, []);

    // ---------- one screen, and the screenshots at each size ----------
    for (const vp of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }, { width: 390, height: 844 }]) {
      await p.setViewportSize(vp);
      const tag = `${vp.width}`, wide = vp.width > 1100;
      const pages = [['hub', "goto('calls','hub')"], ...cats.map((c) => [`category-${c.id}`, `goto('calls','cat:${c.id}')`])];
      for (const [label, code] of pages) {
        await p.evaluate(() => { CSCalls.endIt(); CSCalls.leave('hub'); }); await p.evaluate(code); await p.waitForTimeout(250);
        if (wide) { const bad = await p.evaluate(AUDIT); if (bad.length) fail.push(`${vp.width}×${vp.height} ${label}: ${bad.join(' · ')}`); }
        if (vp.width !== 1366) await shot(p, `${label}-${tag}`);
      }
      // a long call (the transcript scrolls), Part 2 and the debrief
      await p.evaluate(() => goto('calls', 'sit:c-statement')); await p.click('.cl-modes label:has-text("2-Part")'); await p.click('.cl-start'); await p.waitForSelector('.cl-msg.them:not(.wait)');
      for (let i = 0; i < 5; i++) { await p.fill('#clSay', `Line ${i + 1}: the gross settlement, then the fee from your signed agreement, then the costs, each bill and lien, and your net.`); await p.click('.cl-sayrow .btn-primary'); await p.waitForFunction((n) => document.querySelectorAll('.cl-msg.them:not(.wait)').length === n, i + 2); }
      if (wide) { const bad = await p.evaluate(AUDIT); if (bad.length) fail.push(`${vp.width}×${vp.height} a long call: ${bad.join(' · ')}`); }
      await shot(p, `call-client-long-${tag}`);
      await p.click('.cl-end'); await p.waitForSelector('#clNote');
      if (wide) { const bad = await p.evaluate(AUDIT); if (bad.length) fail.push(`${vp.width}×${vp.height} Part 2: ${bad.join(' · ')}`); }
      if (vp.width !== 1366) await shot(p, `part2-${tag}`);
      await p.fill('#clNote', 'Walked the client through the closing statement.'); await p.click('.cl-p2 .btn-primary'); await p.waitForSelector('.cl-ring');
      if (wide) { const bad = await p.evaluate(AUDIT); if (bad.length) fail.push(`${vp.width}×${vp.height} the debrief: ${bad.join(' · ')}`); }
      if (vp.width !== 1366) await shot(p, `debrief-${tag}`);
      for (const n of [1, 2, 3, 4, 5]) {
        await p.evaluate((x) => { goto('practice'); CSLabDay.pick(x); }, n); await p.waitForTimeout(200);
        if (wide) { const bad = await p.evaluate(AUDIT); if (bad.length) fail.push(`${vp.width}×${vp.height} Practice Day ${n}: ${bad.join(' · ')}`); }
        if (vp.width !== 1366) await shot(p, `practice-day${n}-${tag}`);
      }
      if (!wide) { // a phone scrolls as one page, with no sideways scroll
        await p.evaluate(() => goto('calls', 'hub'));
        assert.ok(await p.evaluate(() => document.scrollingElement.scrollWidth <= innerWidth + 1), '390 px: no sideways scroll');
      }
    }
    await ctx.close();

    }
    // ---------- the QA crawl's fixes: each one checked on its own (✓ / ✗), all must hold ----------
    {
      const { p: q, ctx: c3, seen: s3, ctl: k3, errors: e3 } = await signIn(browser, { width: 1366, height: 768 }, 'Qa Fixes' + RUN);
      const qa = [];
      // a case's file for a situation (CSCalls.fileOf; before it was exported, the case assigned and read back)
      await q.evaluate(() => { window.__fo = (c) => CSCalls.fileOf ? CSCalls.fileOf(c) : (state.deskAssign = c.id, CSCalls.fileFor({ id: '_' })); });
      const fix = async (name, fn) => { try { await fn(); console.log(`  ✓ ${name}`); } catch (e) { qa.push(name); console.log(`  ✗ ${name}\n      ${String(e && e.message || e).split('\n').filter((x) => x.trim()).slice(0, 6).join(' ¦ ').slice(0, 500)}`); } };
      const fresh = async (sit, mode) => { await q.evaluate(() => { const s = CSCalls.session(); if (s) { s.debrief = s.debrief || { score: 0, items: [] }; } CSCalls.leave('hub'); }); await q.evaluate((x) => goto('calls', 'sit:' + x), sit); if (mode) await q.click(`.cl-modes label:has-text("${mode}")`); await q.click('.cl-start'); await q.waitForSelector('.cl-msg.them:not(.wait), .cl-err'); };
      const say = async (t) => { await q.fill('#clSay', t); await q.click('.cl-sayrow .btn-primary'); };
      const all = (fn) => q.evaluate((src) => { const f = eval(src); const out = []; for (const s of CSCalls.SITS) for (const c of LN_CASES) { const F = __fo(c); if (s.need && !s.need(F)) continue; const w = CSCalls.whoFor(s, F); const r = f(s, F, w, c); if (r) out.push(`${s.id}/${c.id}: ${r}`); } return out.slice(0, 5); }, fn.toString());
      const F1 = (sit, cid) => q.evaluate(([s, c]) => { const sit = CSCalls.SITS.find((x) => x.id === s), F = __fo(LN_CASES.find((x) => x.id === c)), w = CSCalls.whoFor(sit, F);
        return { ctx: sit.ctx(F), secret: sit.secret(F), aim: sit.aim(F), brief: JSON.stringify(sit.brief(F)), cards: JSON.stringify(sit.cards(F)), facts: CSCalls.fileText(F, sit, w), who: w.name, need: !sit.need || sit.need(F) }; }, [sit, cid]);

      // content (js/cs-calls.js): every situation on every case that has its payer
      await fix('L1 h-common: "Not self-funded" is not read as self-funded (johndoe, miller: the pro-rata basis)', async () => {
        for (const c of ['johndoe', 'miller']) { const x = await F1('h-common', c); assert.match(x.aim, /fully insured: state law, so its pro-rata share of the fee and costs, \(fee \+ costs\) ÷ gross/, c); assert.doesNotMatch(x.aim, /no common fund/i, c); }
      });
      await fix('L2 h-common: self-funded is "the plan document controls" (McCutchen), not a flat "no common fund"', async () => {
        const bad = await all((s, F) => s.id === 'h-common' && /self-funded ERISA: no common fund/.test(s.aim(F) + s.secret(F)) ? 'flat rule' : '');
        assert.deepEqual(bad, []);
        for (const c of ['chen', 'taylor', 'hassan']) { const x = await F1('h-common', c); assert.match(x.aim, /plan document controls[\s\S]*McCutchen/, c); }
        const plans = await q.evaluate(() => ['chen', 'taylor'].map((id) => LN_CASES.find((c) => c.id === id).payees.find((p) => /^self-funded/i.test(p.plan || '')).plan));
        for (const t of plans) assert.match(t, /plan document controls[\s\S]*(McCutchen)/, 'chen/taylor plan texts');
      });
      await fix('L4 h-common on nguyen: the made-whole rule, not pro-rata', async () => { const x = await F1('h-common', 'nguyen'); assert.match(x.aim, /made-whole/); assert.doesNotMatch(x.aim, /pro-rata share of the fee/); });
      await fix('L5 c-skip on nguyen: a lien still owed, not the waived $0.00 plan', async () => { const x = await F1('c-skip', 'nguyen'); assert.doesNotMatch(x.ctx, /Olympic/); assert.doesNotMatch(x.ctx, /\(\$0\.00\)/); });
      await fix('L6 p-pip: an extra line on the bill is named (not "find the posting"); another patient\'s visit is a HIPAA flag; no "PIP log" label without PIP', async () => {
        for (const c of ['chen', 'rodriguez', 'taylor', 'vane', 'peterson', 'ortiz']) {
          const x = await F1('p-pip', c), l = await q.evaluate((id) => { const F = __fo(LN_CASES.find((z) => z.id === id)); return F.outProv.p.onFile.extraLines[0]; }, c);
          assert.match(x.aim, /name the line that doesn't belong/, c); assert.ok(x.secret.includes(l.desc) && !/find the posting/.test(x.secret), `${c}: the secret names ${l.desc}`);
          assert.doesNotMatch(x.brief, /File \/ PIP log/, `${c}: no PIP label`);
          if (c === 'ortiz') assert.match(x.aim, /another patient's record \(a HIPAA problem\)/);
        }
        const jd = await F1('p-pip', 'janedoe'); assert.match(jd.aim, /PIP log's payments/, 'a PIP mismatch still walks the PIP log');
      });
      await fix('L7 g-procure on winslow: $13,937.15 (the course\'s method) and either rounding accepted', async () => { const x = await F1('g-procure', 'winslow'); assert.match(x.secret, /\$13,937\.15[\s\S]*\$13,937\.01 unrounded: accept either/); assert.match(x.aim, /\$13,937\.15, or \$13,937\.01[\s\S]*either is right/); });
      await fix('L8 Medicare is the BCRC on every Medicare call (no "CRC" counterpart)', async () => {
        const t = await q.evaluate(() => JSON.stringify([CSCalls.PERSONA.bcrc.kind, CSCalls.CATS.find((c) => c.id === 'gov').sub, ...['g-cpl', 'g-procure'].map((id) => { const s = CSCalls.SITS.find((x) => x.id === id), F = CSCalls.fileFor(s); return CSCalls.whoFor(s, F).name + s.ctx(F); })]));
        assert.doesNotMatch(t.replace(/BCRC/g, ''), /\bCRC\b/);
      });
      await fix('L9 g-va plays the course\'s VA file (John Doe, a veteran), never the minor', async () => {
        const v = await q.evaluate(() => { const s = CSCalls.SITS.find((x) => x.id === 'g-va'), F = CSCalls.fileFor(s); return { id: F.c.id, facts: CSCalls.fileText(F, s, CSCalls.whoFor(s, F)), ok: LN_CASES.filter((c) => !s.need || s.need(__fo(c))).map((c) => c.id) }; });
        assert.equal(v.id, 'johndoe'); assert.deepEqual(v.ok, ['johndoe']); assert.match(v.facts, /is a veteran[\s\S]*VA Medical Center/);
      });
      await fix('L11 the counterpart outside the firm isn\'t handed the defendant\'s insurer, claim or adjuster (the vendor, the plan, billing); the firm\'s people are', async () => {
        const bad = await all((s, F, w) => { const t = CSCalls.fileText(F, s, w); const has = F.sets.some((x) => t.includes(x.claimNo) || t.includes(x.adjuster) || (x.insured && t.includes(x.insured))); const knows = ['client', 'accounting', 'attorney', 'adjuster'].includes(w.key); return has !== knows && !s.ctx(F).includes(F.bi.carrier) ? `${w.key} ${has ? 'has' : 'lacks'} the carrier` : ''; });
        assert.deepEqual(bad, []);
        const v = await F1('h-vendor', 'johndoe'); assert.match(v.secret, /you don't know who the defendant's insurer is or its policy limits/);
      });
      await fix('L21 h-type and h-common are Day 3 (ERISA); c-plan\'s aim has no ERISA', async () => {
        const d = await q.evaluate(() => ['h-type', 'h-common'].map((id) => CSCalls.SITS.find((s) => s.id === id).day)); assert.deepEqual(d, [3, 3]);
        const bad = await all((s, F) => s.id === 'c-plan' && /ERISA|self-funded/i.test(s.aim(F) + JSON.stringify(s.cards(F))) ? 'ERISA on Day 2' : ''); assert.deepEqual(bad, []);
      });
      await fix('L22 c-liens (Day 1) asks no PIP; a-medicare (Day 3) asks only the Medicare status (no check payees)', async () => {
        const bad = await all((s, F) => (s.id === 'c-liens' && /\bPIP\b/.test(s.aim(F) + JSON.stringify(s.cards(F)))) || (s.id === 'a-medicare' && /payable|on the check|hold-harmless/i.test(s.aim(F) + s.secret(F) + s.ctx(F) + JSON.stringify(s.cards(F)))) ? 'off-day topic' : ''); assert.deepEqual(bad, []);
      });
      await fix('L23 x-accounting: the figure read back wrong really is wrong, on every case', async () => {
        const bad = await all((s, F) => { if (s.id !== 'x-accounting') return ''; const m = /change one figure on purpose: (.+?) at (\$[\d,]+\.\d\d) \(the statement says (\$[\d,]+\.\d\d)\)/.exec(s.secret(F)); return !m ? 'no planted figure' : m[2] === m[3] ? `reads back ${m[2]}, the right figure` : ''; });
        assert.deepEqual(bad, []);
      });
      await fix('L24 a minor (ortiz): the court\'s approval (10/28/2026), the guardian as payee, the restricted account; no money "this week"', async () => {
        for (const id of ['c-check', 'a-payees', 'x-accounting', 'c-liens']) { const x = await F1(id, 'ortiz'); const t = x.ctx + x.secret + x.aim + x.brief; assert.match(t, /court|restricted/, id); if (id !== 'c-liens') { assert.match(t, /10\/28\/2026/, id); assert.match(t, /parent and natural guardian|PARENT AND NATURAL GUARDIAN/, id); } assert.match(t, /restricted (depository )?account/, id); }
        const c = await F1('c-check', 'ortiz'); assert.doesNotMatch(c.ctx, /wants the money this week/); assert.match(c.aim, /no money "this week"/);
        const f = await F1('p-lv', 'ortiz'); assert.match(f.facts, /A minor's settlement: the court approved it on 10\/28\/2026/);
      });
      await fix('L25 no doubled full stops ("..") in any situation, brief or file', async () => {
        const bad = await all((s, F, w) => { const t = [s.ctx(F), s.secret(F), s.aim(F), JSON.stringify(s.brief(F)), CSCalls.fileText(F, s, w)].join(' ').replace(/\.\.\./g, '…'); const m = /[^.]{0,30}\.\.(?!\.)[^.]{0,10}/.exec(t); return m ? m[0] : ''; });
        assert.deepEqual(bad, []);
      });
      await q.evaluate(() => { delete state.deskAssign; });
      await fix('L26 a borrowed file says what this situation needs, and the call\'s panel is "📁 Practice file: <name>"', async () => {
        await q.evaluate(() => { state.deskAssign = 'janedoe'; });
        await q.evaluate(() => goto('calls', 'sit:c-plan')); const own = await q.evaluate(() => LNDesk.caseOf().id);
        const b = await q.evaluate(() => { const s = CSCalls.SITS.find((x) => x.id === 'g-cpl'); return CSCalls.fileFor(s).full; });
        await q.evaluate(() => goto('calls', 'sit:g-cpl')); assert.match(await q.textContent('.cl-borrow'), /has no Medicare lien/);
        await q.evaluate(() => goto('calls', 'sit:p-pip')); if (await q.evaluate(() => CSCalls.fileFor(CSCalls.SITS.find((x) => x.id === 'p-pip')).borrowed)) assert.match(await q.textContent('.cl-borrow'), /provider bill on file that differs/);
        await fresh('g-cpl', 'Guided'); assert.equal(await q.textContent('.cl-file h2'), `📁 Practice file: ${b}`); void own;
      });
      await fix('L28 the recovery vendor isn\'t "Keystone Recovery Partners" (Keystone Legal Funding is a funding company)', async () => { const x = await F1('h-vendor', 'johndoe'); assert.doesNotMatch(x.secret + x.who, /Keystone/); });
      await fix('L29 the guardian\'s pronoun comes from the case (they when not given)', async () => {
        const t = await q.evaluate(() => { const s = CSCalls.SITS.find((x) => x.id === 'c-liens'), c = JSON.parse(JSON.stringify(LN_CASES.find((x) => x.id === 'ortiz'))); const a = s.ctx(__fo(c)); delete c.client.guardianHe; return [a, s.ctx(__fo(c))]; });
        assert.match(t[0], /and she just learned/); assert.match(t[1], /and they just learned/);
      });
      await fix('U5 the case number, never CaseWorX\'s MC id, in Part 2 and in what the AI reads', async () => {
        const bad = await all((s, F, w) => /MC-\d+|CaseWorX MC/.test(CSCalls.fileText(F, s, w)) ? 'MC id' : ''); assert.deepEqual(bad, []);
        await fresh('a-delay', '2-Part'); await say('Hi, calling about the settlement check.'); await q.waitForFunction(() => document.querySelectorAll('.cl-msg.them:not(.wait)').length === 2);
        await q.click('.cl-end'); await q.waitForSelector('#clNote'); const lab = await q.textContent('.cl-p2 label');
        assert.doesNotMatch(lab, /MC-\d/); assert.match(lab, /case LSH-/);
      });

      // the call itself
      await fix('A1 the counterpart never gets the aim (what the trainee must catch); the grader gets it, the skills that don\'t apply, the mood\'s key and the call\'s ticket', async () => {
        await fresh('c-check', 'Guided'); await say('Hi, can I verify your date of birth?'); await q.waitForFunction(() => document.querySelectorAll('.cl-msg.them:not(.wait)').length === 2);
        const t = s3.filter((x) => x.kind === 'turn').slice(-2); for (const x of t) { assert.equal(x.aim, undefined, 'no aim on a turn'); assert.equal(x.mood, 'usual', 'the mood key'); assert.equal(x.who.key, 'client'); }
        assert.match(t[1].ticket || '', /^tkt\d+\./, 'the opening line\'s ticket goes with the next line');
        await q.click('.cl-end'); await q.waitForSelector('.cl-ring'); const d = s3.filter((x) => x.kind === 'debrief').pop();
        assert.ok(d.aim && d.aim.length > 20, 'the grader gets the aim'); assert.deepEqual(d.skip, ['Reductions with justification']); assert.match(d.ticket, /^tkt/);
      });
      await fix('A2 ⏱ Timed sends its 300-second target to the grader', async () => {
        await fresh('c-liens', 'Timed'); await say('Hello, who am I speaking with?'); await q.waitForFunction(() => document.querySelectorAll('.cl-msg.them:not(.wait)').length === 2);
        await q.click('.cl-end'); await q.waitForSelector('.cl-ring'); const d = s3.filter((x) => x.kind === 'debrief').pop(); assert.equal(d.target, 300); assert.equal(d.mode, 'Timed');
      });
      await fix('A3 the debrief shows which skills were missed (✗) and which were met (✓)', async () => {
        assert.match(await q.textContent('.cl-missed'), /✗ Missed: In writing/); assert.equal(await q.locator('.cl-rub tr.miss').count(), 1); assert.ok(await q.locator('.cl-rub tr.met').count() >= 7);
      });
      await fix('U1 the counter shown refreshes from the server\'s answer', async () => {
        await fresh('c-liens', 'Guided'); await say('Hello, who am I speaking with?'); await q.waitForFunction(() => document.querySelectorAll('.cl-msg.them:not(.wait)').length === 2);
        k3.debrief = { score: 70, summary: 's', next: 'n', left: 5, items: [{ label: 'Identity & authority', applies: true, score: 7, good: '', fix: '' }] };
        await q.click('.cl-end'); await q.waitForSelector('.cl-ring'); await q.evaluate(() => goto('calls', 'hub')); assert.match(await q.textContent('.cl-left'), /(^|\D)5 of 20 calls left today/);
      });
      await fix('U2 a reload while a reply is pending keeps the line: back in the box, said truthfully', async () => {
        await fresh('p-lv', 'Guided'); k3.hold = true; await say('Line A: calling for John Doe.'); await q.waitForSelector('.cl-msg.wait');
        await q.fill('#clSay', 'Line B typed after'); await q.reload(); await q.waitForSelector('#clSay'); if (k3.release) k3.release();
        assert.equal(await q.inputValue('#clSay'), 'Line A: calling for John Doe.\nLine B typed after'); assert.match(await q.textContent('.cl-senderr'), /page reloaded before the reply came back[\s\S]*back in the box/);
        assert.doesNotMatch(await q.textContent('.cl-trans'), /Line A/);
      });
      await fix('U3 a line that fails while the next is typed comes back ahead of it, and the message says so', async () => {
        await q.fill('#clSay', 'Line C'); k3.delay = 700; k3.fail = { status: 429, body: { error: 'The AI is busy right now. Try again in a minute.', code: 'ai-busy' } };
        await q.click('.cl-sayrow .btn-primary'); await q.waitForSelector('.cl-msg.wait'); await q.fill('#clSay', 'Line D'); await q.waitForSelector('.cl-senderr');
        assert.equal(await q.inputValue('#clSay'), 'Line C\nLine D'); assert.match(await q.textContent('.cl-senderr'), /ahead of what you'd typed since/);
      });
      await fix('U6 after the other side hangs up, the box and Send are shut; End stays', async () => {
        await q.fill('#clSay', 'Thanks, goodbye.'); await q.click('.cl-sayrow .btn-primary'); await q.waitForSelector('.cl-hung');
        assert.ok(await q.locator('#clSay').isDisabled()); assert.ok(await q.locator('.cl-sayrow .btn-primary').isDisabled()); assert.ok(!(await q.locator('.cl-end').isDisabled()));
      });
      await fix('U8 a 200 with no line, or an unreadable debrief, says the reply couldn\'t be read (not "Couldn\'t reach the server")', async () => {
        await fresh('p-lv', 'Guided'); k3.fail = { status: 200, body: { say: '', hangup: false } }; await say('Hello?'); await q.waitForSelector('.cl-senderr');
        assert.match(await q.textContent('.cl-senderr'), /The reply couldn't be read/); assert.doesNotMatch(await q.textContent('.cl-senderr'), /reach the server/);
      });
      await fix('U10 a debrief without its skills, or with a null score, is unreadable: not shown, not recorded', async () => {
        const n0 = await q.evaluate(() => ((state.progress.calls || {})['p-lv'] || {}).n || 0);
        await say('Hello, John Doe, DOB 08/13/1990.'); await q.waitForFunction(() => document.querySelectorAll('.cl-msg.me').length >= 1 && !document.querySelector('.cl-msg.wait'));
        k3.debrief = { score: 90, summary: 's', next: 'n', items: 'great' }; await q.click('.cl-end'); await q.waitForSelector('.cl-report .cl-err');
        assert.match(await q.textContent('.cl-report .cl-err'), /debrief couldn't be read/); assert.equal(await q.locator('.cl-rub').count(), 0);
        k3.debrief = { score: null, summary: 's', next: 'n', items: [{ label: 'In writing', applies: true, score: 5 }] }; await q.click('.cl-report .cl-err button'); await q.waitForSelector('.cl-report .cl-err');
        assert.equal(await q.evaluate(() => ((state.progress.calls || {})['p-lv'] || {}).n || 0), n0, 'nothing recorded');
      });
      await fix('L19 a refused debrief says it couldn\'t grade the call (not "Rephrase it")', async () => {
        k3.fail = { status: 422, body: { error: 'The AI declined to answer that.', code: 'ai-refused' } }; await q.click('.cl-report .cl-err button'); await q.waitForSelector('.cl-report .cl-err');
        assert.match(await q.textContent('.cl-report .cl-err'), /couldn't grade this call/); assert.doesNotMatch(await q.textContent('.cl-report .cl-err'), /Rephrase/);
      });
      await fix('U12 a server fault reads as a friendly line, never "Request failed (502)" or "Internal error"', async () => {
        k3.fail = { status: 500, body: { error: 'Unhandled Worker exception.' } }; await q.click('.cl-report .cl-err button'); await q.waitForSelector('.cl-report .cl-err');
        const t = await q.textContent('.cl-report .cl-err'); assert.match(t, /AI service had a problem/); assert.doesNotMatch(t, /Request failed|Unhandled|Internal/);
      });
      await fix('U11 a long unbroken word wraps inside its bubble', async () => {
        await fresh('p-lv', 'Guided'); await say('x'.repeat(400)); await q.waitForFunction(() => document.querySelectorAll('.cl-msg.them:not(.wait)').length === 2);
        assert.ok(await q.evaluate(() => { const b = [...document.querySelectorAll('.cl-msg.me')].pop(); return b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().right <= document.getElementById('clTrans').getBoundingClientRect().right + 1; }));
      });
      await fix('U14 the hub shows the call in progress (Resume / End it), and no new call can be placed over it', async () => {
        await q.evaluate(() => goto('calls', 'hub')); assert.match(await q.textContent('.cl-going'), /Call in progress[\s\S]*Resume[\s\S]*End it/);
        await q.evaluate(() => goto('calls', 'sit:c-liens')); assert.ok(await q.locator('.cl-start').isDisabled(), 'Start is shut');
        await q.click('.cl-going button:has-text("Resume")'); await q.waitForSelector('.cl-msg.me'); assert.equal((await q.evaluate(() => state.callsAt.live)), true);
        await q.evaluate(() => goto('calls', 'hub')); await q.click('.cl-going button:has-text("End it")'); assert.equal(await q.locator('.cl-going').count(), 0);
      });
      await fix('L14 the call stops at its line limit (80), with a clear note; a line is capped at 600 characters', async () => {
        await fresh('p-lv', 'Guided'); await q.evaluate(() => { const s = CSCalls.session(); while (s.lines.length < CSCalls.MAX_LINES) s.lines.push({ by: s.lines.length % 2 ? 'me' : 'caller', text: 'filler' }); goto('calls', 'live'); });
        assert.ok(await q.locator('#clSay').isDisabled()); assert.match(await q.textContent('.cl-full'), /reached 80 lines/); assert.equal(await q.getAttribute('#clSay', 'maxlength'), '600');
      });
      await fix('U9 no calls left: Start is shut with a clear note; a refusal (403, the day\'s limit) offers no Try again', async () => {
        await q.evaluate(() => { CSCalls.endIt(); }); k3.left = 0; await q.reload(); await q.waitForSelector('.day-card, .cl'); await q.evaluate(() => goto('calls', 'sit:c-liens')); await q.waitForSelector('.cl-out');
        assert.ok(await q.locator('.cl-start').isDisabled()); assert.match(await q.textContent('.cl-out'), /today's 20 live calls used up/);
        k3.left = 17; await q.reload(); await q.waitForSelector('.day-card, .cl'); await q.evaluate(() => goto('calls', 'sit:c-liens'));
        for (const f of [{ status: 403, body: { error: 'Live calls are for trainees on the program.' } }, { status: 429, body: { error: "That's today's 20 live calls used up. Practice again tomorrow.", code: 'ai-limit' } }]) {
          k3.fail = f; await q.evaluate(() => { CSCalls.endIt(); goto('calls', 'sit:c-liens'); }); await q.click('.cl-start'); await q.waitForSelector('.cl-err');
          assert.match(await q.textContent('.cl-err'), /Live calls can't start/); assert.equal(await q.locator('.cl-err button:has-text("Try again")').count(), 0, `${f.status}: no Try again`);
        }
      });
      // ---------- the third QA crawl ----------
      await fix('C3 F1 a category lists its situations in day order (Health Plans: Day 2 before Day 3)', async () => {
        for (const cat of ['client', 'providers', 'plans', 'gov', 'adjusters', 'firm']) {
          await q.evaluate((c) => goto('calls', 'cat:' + c), cat);
          const days = (await q.$$eval('.cl-sit .cl-day', (els) => els.map((e) => Number(e.textContent.replace(/\D/g, ''))))); const sorted = days.slice().sort((a, b) => a - b);
          assert.deepEqual(days, sorted, `${cat}: ${days.join(',')}`);
        }
      });
      await fix('C3 2/16 the debrief reads the whole file (the defendant\'s insurer and claim, to spot a disclosure) with a debrief id; a line doesn\'t', async () => {
        await q.evaluate(() => { state.deskAssign = 'johndoe'; });
        await fresh('h-vendor', 'Guided'); await say('Hello, who is this and who do you act for?'); await q.waitForFunction(() => document.querySelectorAll('.cl-msg.them:not(.wait)').length === 2);
        const t = s3.filter((x) => x.kind === 'turn').pop(); assert.doesNotMatch(t.facts, /8678440420-2|Harold Hines|Renee Starling/, 'the vendor isn\'t handed the defendant\'s claim, adjuster or insured');
        await q.click('.cl-end'); await q.waitForSelector('.cl-ring'); const d = s3.filter((x) => x.kind === 'debrief').pop();
        assert.match(d.facts, /BI settlement: Gulfline Casualty Company, insured Renee Starling, claim 8678440420-2, adjuster Harold Hines/, 'the grader gets the insurer and the claim'); assert.match(d.debriefId || '', /^[a-z0-9]{6,40}$/, 'a debrief id');
      });
      await fix('C3 F2 a reload while "Reviewing your call…", then "Try the debrief again": the same debrief id (the Worker counts it once)', async () => {
        await fresh('c-liens', 'Guided'); await say('Hello, can I have your date of birth?'); await q.waitForFunction(() => document.querySelectorAll('.cl-msg.them:not(.wait)').length === 2);
        const n0 = s3.filter((x) => x.kind === 'debrief').length;
        k3.hold = true; await q.click('.cl-end'); await q.waitForSelector('.cl-wait');
        await q.reload(); await q.waitForSelector('.cl-report .cl-err'); if (k3.release) k3.release();
        await q.click('.cl-report .cl-err button:has-text("Try the debrief again")'); await q.waitForSelector('.cl-ring');
        const ds = s3.filter((x) => x.kind === 'debrief').slice(n0); assert.equal(ds.length, 2, 'two requests'); assert.match(ds[0].debriefId || '', /^[a-z0-9]{6,40}$/, 'a debrief id'); assert.equal(ds[0].debriefId, ds[1].debriefId, 'one debrief id for the call');
      });
      await fix('C3 F2 a debrief still being written says so (wait, it won\'t be counted twice)', async () => {
        await fresh('c-liens', 'Guided'); await say('Hello?'); await q.waitForFunction(() => document.querySelectorAll('.cl-msg.them:not(.wait)').length === 2);
        k3.fail = { status: 409, body: { error: 'Your debrief is still being written.', code: 'debrief-pending' } }; await q.click('.cl-end'); await q.waitForSelector('.cl-report .cl-err');
        assert.match(await q.textContent('.cl-report .cl-err'), /still being written[\s\S]*won't be counted twice/); assert.equal(await q.locator('.cl-report .cl-err button:has-text("Try the debrief again")').count(), 1);
        k3.fail = null; await q.evaluate(() => CSCalls.endIt());
      });
      await fix('C3 F3 the day\'s lines used up: Start is shut and the note says live-call time (not "calls left")', async () => {
        k3.linesLeft = 0; await q.reload(); await q.waitForSelector('.day-card, .cl'); await q.evaluate(() => goto('calls', 'sit:c-liens')); await q.waitForSelector('.cl-out');
        assert.ok(await q.locator('.cl-start').isDisabled(), 'Start is shut'); assert.match(await q.textContent('.cl-out'), /live-call time used up/);
        k3.linesLeft = null; await q.reload(); await q.waitForSelector('.day-card, .cl');
      });
      await fix('C3 F5 a sign-in that expired mid-call: the reply is kept in the box for after signing back in (no "press Send to try again")', async () => {
        await fresh('p-lv', 'Guided'); k3.fail = { status: 401, body: { error: 'Sign in again.' } }; await say('Hello, calling for John Doe.'); await q.waitForSelector('.cl-senderr');
        const t = await q.textContent('.cl-senderr'); assert.match(t, /sign-in has expired[\s\S]*kept in the box[\s\S]*sign out and back in/); assert.doesNotMatch(t, /press Send to try again/);
        assert.equal(await q.inputValue('#clSay'), 'Hello, calling for John Doe.'); await q.evaluate(() => CSCalls.endIt());
      });
      await fix('C3 F4 the debrief table\'s headers never break mid-word (1366 and 1920)', async () => {
        for (const vp of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }]) {
          await q.setViewportSize(vp); await fresh('c-liens', 'Guided'); await say('Hello?'); await q.waitForFunction(() => document.querySelectorAll('.cl-msg.them:not(.wait)').length === 2);
          const long = 'You verified the caller by name and date of birth, and walked each balance with its date of service, its charges, the payments and the adjustments, so the figures matched the file.';
          k3.debrief = { score: 84, summary: 's', next: 'n', items: ['Identity & authority', 'HIPAA, LOR & privacy', 'Accurate figures from the file', 'Reductions with justification', 'In writing', 'No unauthorized promises', 'Plain-language explanation', 'Next steps & dates', 'CaseWorX documentation'].map((label) => ({ label, applies: true, score: 8, good: long, fix: long })) };
          await q.click('.cl-end'); await q.waitForSelector('.cl-ring');
          const bad = await q.$$eval('.cl-rub thead th', (ths) => ths.filter((th) => th.textContent.trim().split(/\s+/).some((w) => { const r = document.createRange(); const t = th.firstChild; const i = th.textContent.indexOf(w); r.setStart(t, i); r.setEnd(t, i + w.length); return r.getClientRects().length > 1; })).map((th) => th.textContent));
          assert.deepEqual(bad, [], `${vp.width}`);
        }
        await q.setViewportSize({ width: 1366, height: 768 });
      });
      await q.evaluate(() => { window.__fo = (c) => CSCalls.fileOf(c); });   // (again: the reloads above dropped it)
      await fix('C3 6 h-type: an individual plan isn\'t "an employer plan governed by ERISA"; an employer group plan is', async () => {
        for (const c of ['janedoe', 'rodriguez', 'brooks']) { const x = await F1('h-type', c); assert.doesNotMatch(x.secret, /employer plan governed by ERISA/, c); assert.match(x.secret, /individual policy[\s\S]*ERISA doesn't apply/, c); }
        for (const c of ['johndoe', 'miller', 'chen']) { const x = await F1('h-type', c); assert.match(x.secret, /employer plan governed by ERISA/, c); }
      });
      await fix('C3 8 the VA: the Office of General Counsel\'s Revenue Law Group, the Request for VA Billing, the ~60-day ledger, FMCRA § 2651 and § 1729', async () => {
        const v = await F1('g-va', 'johndoe'), st = await q.evaluate(() => CSCalls.PERSONA.va.style + ' ' + CSCalls.PERSONA.va.kind);
        assert.match(st, /Revenue Law Group[\s\S]*Request for VA Billing[\s\S]*60 days[\s\S]*2651[\s\S]*1729/); assert.doesNotMatch(st, /Revenue Office/);
        assert.match(v.aim + v.secret, /Request for VA Billing/); assert.match(v.secret, /60 days/); assert.match(v.who, /Revenue Law Group/);
      });
      await fix('C3 13 g-va: File D is a separate file of John Doe\'s with its own figures (none of the Lien Desk case\'s net or liens)', async () => {
        const v = await F1('g-va', 'johndoe');
        assert.match(v.facts, /separate file[\s\S]*its own figures/); assert.doesNotMatch(v.facts, /Gross settlement|net to the client|Sunshine|Colonnade|\$10,000\.00/, 'no Lien Desk figures in File D');
      });
      await fix('C3 9 p-pip (the PIP log) is Day 2, the day PIP is taught', async () => {
        assert.equal(await q.evaluate(() => CSCalls.SITS.find((s) => s.id === 'p-pip').day), 2);
      });
      await fix('C3 11 ortiz: a minor\'s net over $15,000 in Florida: a guardianship of the property unless the order directs a restricted account; the funding needed the court', async () => {
        const f = await F1('p-lv', 'ortiz'); assert.match(f.facts, /\$22,522\.33\) is over \$15,000[\s\S]*744\.301\(2\)[\s\S]*744\.387[\s\S]*restricted depository account[\s\S]*Evergreen[\s\S]*court's approval/);
        const p = await F1('p-payoff', 'ortiz'); assert.match(p.aim, /minor's claim, confirm the court approved it/);
      });
      await fix('C3 14 c-liens: an LOP is explained only when one is on file', async () => {
        const bad = await all((s, F) => { if (s.id !== 'c-liens') return ''; const lop = F.rows.some((x) => !x.p.lien && /LOP/.test(x.p.type)); const t = s.aim(F) + JSON.stringify(s.cards(F)); return lop === /\bLOP\b/.test(t) ? '' : (lop ? 'LOP on file, not explained' : 'LOP explained, none on file'); });
        assert.deepEqual(bad, []);
      });
      await fix('C3 15 nguyen\'s basis isn\'t doubled; chen/taylor/hassan ask on hardship, not "its share of the procurement costs"; pronouns follow the case', async () => {
        const n = await F1('h-common', 'nguyen'); assert.doesNotMatch(n.aim, /made-whole rule: Washington's made-whole rule/i); assert.match(n.aim, /Washington's made-whole rule/);
        for (const c of ['chen', 'taylor', 'hassan']) { const x = await F1('h-common', c); assert.doesNotMatch(x.ctx, /for its share of the procurement costs/, c); assert.match(x.ctx, /hardship/, c); }
        const j = await F1('c-liens', 'johndoe'); assert.match(j.ctx, /what he will get/); const k = await F1('c-check', 'janedoe'); assert.match(k.ctx, /wants her money/);
      });
      await fix('C3 17 John Doe p-pip: the ledger shows LESS than the file; billing\'s position fits an under-billed balance', async () => {
        const x = await F1('p-pip', 'johndoe'); assert.match(x.secret, /\$7,844\.59, less than the firm's file[\s\S]*\$13\.54 more in PIP/); assert.match(x.aim, /goes up/);
      });
      await fix('C3 ortiz x-accounting: the brief shows the court order and the restricted account the aim expects', async () => {
        const x = await F1('x-accounting', 'ortiz'); assert.match(x.brief, /Court order of 10\/28\/2026[\s\S]*restricted depository account/); assert.match(x.ctx, /court's order/);
      });
      await q.evaluate(() => { delete state.deskAssign; });
      await fix('T1 a trainer\'s debrief doesn\'t claim to be saved', async () => {
        const t = await signIn(browser, { width: 1366, height: 768 }, 'trainer');
        await t.p.evaluate(() => goto('calls', 'sit:c-liens')); await t.p.click('.cl-start'); await t.p.waitForSelector('.cl-msg.them:not(.wait)');
        await t.p.fill('#clSay', 'Hello.'); await t.p.click('.cl-sayrow .btn-primary'); await t.p.waitForFunction(() => document.querySelectorAll('.cl-msg.them:not(.wait)').length === 2);
        await t.p.click('.cl-end'); await t.p.waitForSelector('.cl-ring'); assert.match(await t.p.textContent('.cl-rhead small'), /Trainer view: this debrief isn't saved/);
        await t.ctx.close();
      });
      if (SHOTS) {
        for (const vp of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }, { width: 390, height: 844 }]) {
          await q.setViewportSize(vp); k3.left = 17;
          await q.evaluate(() => { CSCalls.endIt(); goto('calls', 'sit:c-liens'); }); await q.click('.cl-start'); await q.waitForSelector('.cl-msg.them:not(.wait)');
          await q.fill('#clSay', 'Hello, this is the lien team at LSH Law Firm.'); await q.click('.cl-sayrow .btn-primary'); await q.waitForFunction(() => document.querySelectorAll('.cl-msg.them:not(.wait)').length === 2);
          await q.evaluate(() => goto('calls', 'hub')); await shot(q, `fix-hub-call-in-progress-${vp.width}`);
          await q.evaluate(() => goto('calls', 'live')); await q.fill('#clSay', 'Thanks, goodbye.'); await q.click('.cl-sayrow .btn-primary'); await q.waitForSelector('.cl-hung'); await shot(q, `fix-hung-up-${vp.width}`);
          await q.click('.cl-end'); await q.waitForSelector('.cl-ring'); await shot(q, `fix-debrief-missed-${vp.width}`);
          await q.evaluate(() => { CSCalls.leave('hub'); state.deskAssign = 'janedoe'; goto('calls', 'sit:g-cpl'); }); await q.click('.cl-start'); await q.waitForSelector('.cl-msg.them:not(.wait)'); await shot(q, `fix-practice-file-${vp.width}`);
          if (vp.width > 1100) { const bad = await q.evaluate(AUDIT); if (bad.length) fail.push(`${vp.width} practice-file call: ${bad.join(' · ')}`); }
          await q.evaluate(() => { CSCalls.endIt(); });
        }
      }
      assert.deepEqual(e3, [], 'no page errors'); await c3.close();
      if (qa.length) fail.push(`QA-crawl fixes failing: ${qa.join(' | ')}`);
    }

    // ---------- day locks: a new trainee's Day 2 calls stay shut ----------
    {
      const { p: q, ctx: c2, errors: e2 } = await signIn(browser, { width: 1366, height: 768 }, 'Lou Calls' + RUN, { locked: true });
      await q.evaluate(() => goto('calls', 'cat:plans'));
      assert.match(await q.textContent('.cl-sits'), /🔒 Day 2/, 'a locked day\'s call shows the lock');
      assert.equal(await q.evaluate(() => state.callsAt.sit), '', 'no locked situation is picked');
      await q.evaluate(() => goto('calls', 'sit:h-itemize'));
      assert.notEqual(await q.evaluate(() => state.callsAt.sit), 'h-itemize', 'a locked call does not open');
      assert.match(await q.textContent('#toast'), /Day 2 opens once Day 1 is complete/);
      await q.evaluate(() => goto('calls', 'sit:c-liens')); assert.equal(await q.evaluate(() => state.callsAt.sit), 'c-liens', 'Day 1\'s calls open');
      assert.equal(await q.evaluate(() => !!(state.trainee.dayProgress[1] || {}).opened), false, 'a practice call doesn\'t mark Day 1 opened');
      await q.evaluate(() => { goto('practice'); CSLabDay.pick(2); }); assert.equal(await q.locator('.pxd-call').count(), 0, 'a locked day\'s Practice page offers no calls');
      assert.deepEqual(e2, []); await c2.close();
    }
  } finally { await browser.close(); }
  if (fail.length) { console.error(fail.join('\n')); console.error(`${fail.length} Live Calls page(s) don't fit.`); process.exit(1); }
  console.log('OK: Live Calls: six categories of counterparts on the trainee\'s case, lines that cost nothing and come back to the box on a failure, a saved debrief shown in the history and on the Practice page, every day\'s calls, routing, day locks, AI off, and one screen.');
})().catch((e) => { console.error(e); process.exit(1); });
