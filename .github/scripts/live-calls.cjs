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
  return async (route) => {
    const body = JSON.parse(route.request().postData() || '{}'); seen.push(body);
    const j = (o, s = 200) => route.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
    if (body.kind === 'status') return j(ctl.off ? { on: false, limit: 20, left: 20 } : { on: true, limit: 20, left: 17 });
    if (ctl.fail) { const f = ctl.fail; ctl.fail = null; return j(f.body, f.status); }
    if (body.kind === 'turn') {
      const n = body.lines.filter((x) => x.by === 'me').length, who = body.who.name.split(' (')[0];
      const say = !body.lines.length ? `Hi, this is ${who}. ${body.call.id.startsWith('c-') ? "I'm calling about my case. I'm really worried about the money." : 'Who am I speaking with, and which patient or claim is this about?'}`
        : n === 1 ? 'Okay. Before I go any further, what is the date of birth and the date of loss on file?' : n === 2 ? "Thanks. I can't promise anything on the phone, but put it in writing and I'll take it to my supervisor today." : 'Understood. Anything else?';
      return j({ say, hangup: false });
    }
    return j({ score: 84, summary: 'You verified the caller and used the file\'s figures; get the agreement in writing before you hang up.', next: 'Ask for the agreed amount by e-mail, with its good-through date.',
      items: ['Identity & authority', 'HIPAA, LOR & privacy', 'Accurate figures from the file', 'Reductions with justification', 'In writing', 'No unauthorized promises', 'Plain-language explanation', 'Next steps & dates', 'CaseWorX documentation']
        .map((label, i) => ({ label, applies: i !== 3 || !body.call.id.startsWith('c-'), score: [9, 8, 9, 7, 6, 10, 8, 7, 8][i], good: 'Clear and specific.', fix: i === 4 ? 'Ask for it by e-mail.' : '' })) });
  };
}

async function signIn(browser, vp, who, opts = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  await ctx.route(/canva\.com|drive\.google\.com|fonts\.(googleapis|gstatic)\.com|pages\.dev/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
  const seen = [], ctl = {};
  if (!opts.realAi) await ctx.route('**/api/ai-call', stub(seen, ctl));
  const p = await ctx.newPage(); p.setDefaultTimeout(10000);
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
      assert.ok(want.length >= 4, `Day ${n} has its calls`);
      assert.deepEqual(await p.$$eval('.pxd-call:not(.pxd-call-all)', (els) => els.map((e) => e.textContent.replace(/\s*\d+\s*$/, '').replace(/^\S+\s/, '').trim())), want, `Day ${n} lists its calls`);
      await shot(p, `practice-day${n}-1366`);
    }
    const perDay = await p.evaluate(() => [1, 2, 3, 4, 5].map((n) => [...new Set(CSCalls.forDay(n).map((s) => s.who))]));
    const everyone = new Set(perDay.flat()); for (const k of ['client', 'billing', 'funding', 'plan', 'vendor', 'bcrc', 'medicaid', 'va', 'adjuster', 'accounting', 'attorney']) assert.ok(everyone.has(k), `over the week the trainee calls the ${k}`);
    // a chip opens its call
    await p.evaluate(() => CSLabDay.pick(2)); await p.click('.pxd-call:has-text("Self-funded")');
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
      await p.evaluate(() => CSCalls.leave()); await p.evaluate((x) => goto('calls', 'sit:' + x), sit); await p.click('.cl-modes label:has-text("Guided")');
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
        await p.evaluate(() => CSCalls.leave('hub')); await p.evaluate(code); await p.waitForTimeout(250);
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

    // ---------- day locks: a new trainee's Day 2 calls stay shut ----------
    {
      const { p: q, ctx: c2, errors: e2 } = await signIn(browser, { width: 1366, height: 768 }, 'Lou Calls' + RUN, { locked: true });
      await q.evaluate(() => goto('calls', 'cat:plans'));
      assert.match(await q.textContent('.cl-sits'), /🔒 Day 2/, 'a locked day\'s call shows the lock');
      assert.equal(await q.evaluate(() => state.callsAt.sit), '', 'no locked situation is picked');
      await q.evaluate(() => goto('calls', 'sit:h-type'));
      assert.notEqual(await q.evaluate(() => state.callsAt.sit), 'h-type', 'a locked call does not open');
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
