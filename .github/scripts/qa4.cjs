// The fourth QA crawl's fixes, each checked on its own (✓ / ✗). Two parts: what the course teaches (the code, no browser)
// and the flows (a browser on the site).
//   Content:  C5–C8 the VA & TRICARE Letters job as the course teaches it (the Revenue Law Group, the Request for VA Billing
//             first, the ~60-day ledger, the statutes, § 1095b, the DD 2527's 35 days); C9 a fully insured plan is still
//             ERISA (the Day 3 deck); C10 Medicare is opened with the Proof of Representation; C11 File D is a separate
//             practice file; C12 Medicare's double damages and the "cancellation" line; C13 no "VA" Virtual Assistant;
//             C14 the procurement share's arithmetic; C15 the VA's compromise or waiver under § 1729(c)(1).
//   Flows:    G6 the job on every one of the 16 cases (who the client is to the VA and TRICARE; Mia Ortiz: no claim, the
//             check with the guardian); G5 the VA's ledger comes "about 60 days" later, and a follow-up before it is marked;
//             F1 the call bar at 390; F2 the watermark inside a <dialog>; F3 in the full-screen element; F4 the copy guard
//             inside the Case File's iframes (trainers exempt); F6 Back closes a Knowledge Check dialog, not the check;
//             F7 the Net Sheet scrolls inside its card at 390; F8 the Case Snapshot stacks at 390; F9 the day card's
//             Practice Lab chip at 390; F10 a Batch ID that isn't a date; F11 the KC part chips show the points they're
//             coloured by; F12 the day's lines used up (the pill, Send, the wording); F13 an opening line's 401.
// Usage: node .github/scripts/qa4.cjs http://localhost:8787/   (server.mjs with MASTER_ADMIN_PASSWORD=ci-admin PORTAL_SSO_SECRET=ci-portal)
//        SHOTS=<dir> also saves the changed screens; QA4_ONLY=<regex> runs only the checks it matches.
const { chromium } = require('playwright');
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const SHOTS = process.env.SHOTS || '';
const ROOT = path.join(__dirname, '..', '..');
const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const RUN = Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 5);
const failed = [];
async function fix(name, fn) {
  if (process.env.QA4_ONLY && !new RegExp(process.env.QA4_ONLY).test(name)) return;   // (QA4_ONLY=<regex>: just those)
  try { await fn(); console.log(`  ✓ ${name}`); }
  catch (e) { failed.push(name); console.log(`  ✗ ${name}\n      ${String(e && e.message || e).split('\n').filter((x) => x.trim()).slice(0, 5).join(' ¦ ').slice(0, 600)}`); }
}
const shot = async (p, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, name + '.png') }); } };

async function open(browser, vp, who, opts = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  await ctx.route(/canva\.com|drive\.google\.com|fonts\.(googleapis|gstatic)\.com|pages\.dev/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
  if (opts.ai) await ctx.route('**/api/ai-call', opts.ai);
  const p = await ctx.newPage(); p.setDefaultTimeout(10000); p.on('dialog', (d) => d.accept().catch(() => {}));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  if (who === 'trainer') { await p.goto(BASE); await p.waitForSelector('#gate-apass'); await p.fill('#gate-apass', 'ci-admin'); await p.click('#gate-box .go'); }
  else await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: who.split(' ')[0], last: who.split(' ')[1] + RUN, b: opts.batch || 'B100926', exp: Date.now() + 300000 })));
  await p.waitForSelector('.day-card');
  if (who !== 'trainer') await p.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); window.csDeskDay = () => 5; saveTrainee(); render(); });
  await p.evaluate(() => { window.open = () => null; });
  return { ctx, p, errors };
}
// what sticks out past the right edge of the window
const WIDE = (sels) => { const W = innerWidth, out = []; if (document.scrollingElement.scrollWidth > W + 1) out.push(`the page scrolls sideways (${document.scrollingElement.scrollWidth}px in ${W}px)`);
  for (const s of sels) for (const el of document.querySelectorAll(s)) { const r = el.getBoundingClientRect(); if (r.width && r.right > W + 1) out.push(`${s} "${el.textContent.trim().slice(0, 30)}" reaches ${Math.round(r.right)}px`); }
  return out; };

(async () => {
  // ================= what the course teaches (the code) =================
  const desk = src('js/ln-desk.js'), jobs = src('js/cs-jobs.js'), checks = src('js/cs-checks.js'), decks = src('js/cs-decks.js'), hs = src('js/hs-practice.js'), calls = src('js/cs-calls.js'), readme = src('README.md');
  await fix('C7 TRICARE\'s letter cites 10 U.S.C. § 1095b (not § 1095)', async () => {
    assert.doesNotMatch(desk, /10 U\.S\.C\. § 1095 /); assert.match(desk, /10 U\.S\.C\. § 1095b and the Federal Medical Care Recovery Act/);
  });
  await fix('C5 the job: the Revenue Law Group, the Request for VA Billing first, the ledger in ~60 days, § 2651 and § 1729 (letter, job, README, KC feedback)', async () => {
    assert.doesNotMatch(desk + jobs, /Revenue Office|va-medcenter\.example"|VA Medical Center · Revenue/, 'no VA facility Revenue Office');
    assert.match(desk, /Federal Medical Care Recovery Act \(42 U\.S\.C\. § 2651\) from the person at fault, and under 38 U\.S\.C\. § 1729 from insurers/);
    assert.match(jobs, /send your Revenue Law Group contact the Request for VA Billing[\s\S]*about 60 days: don't follow up before it comes/);
    assert.doesNotMatch(readme, /VA Revenue Office/);
    const kc = checks.slice(checks.indexOf('Notice of claim for medical care provided'), checks.indexOf('Notice of claim for medical care provided') + 1500);
    assert.match(kc, /42 U\.S\.C\. § 2651[\s\S]*38 U\.S\.C\. § 1729/, 'the KC\'s VA feedback cites both statutes'); assert.match(kc, /Request for VA Billing/);
  });
  await fix('C8 the DD 2527 is due within 35 calendar days and TRICARE suspends the claims until then (the letter, the job, the replies)', async () => {
    assert.match(desk, /within 35 calendar days \(by \$\{E\(g\.due\)\}\)[\s\S]*claims are suspended/); assert.match(jobs, /due within 35 calendar days[\s\S]*suspended until it arrives/);
    assert.match(desk, /received within the 35 calendar days: the beneficiary's suspended TRICARE claims are released/);
  });
  const files9 = ['js/cs-decks.js', 'canva/day3-d2-deck.html', 'canva/ln2.html', 'decks/canva/lesson/day3-d2-deck.json', 'decks/canva/ln2.json'];
  await fix('C9 the Day 3 deck: a fully insured plan is still ERISA (state insurance law governs the reduction); "Carrier pays = state law governs"', async () => {
    for (const f of files9) { const t = src(f); assert.doesNotMatch(t, /Fully Insured \(Non-ERISA\)|Carrier pays = not ERISA/, f); assert.match(t, /Fully insured \(still ERISA; state insurance law governs the reduction\)/, f); assert.match(t, /Carrier pays = state law governs/, f); }
  });
  await fix('C10 Medicare is opened with the Proof of Representation signed by the beneficiary (or a Consent to Release, or the MSPRP): the Day 3 KC and deck', async () => {
    assert.doesNotMatch(checks, /Letter of Representation and HIPAA to Medicare|LOR and HIPAA to the BCRC/);
    assert.match(checks, /Proof of Representation John Doe signed \(or his Consent to Release\), or open the case on the Medicare Secondary Payer Recovery Portal \(MSPRP\)", ok: true/);
    for (const f of ['js/cs-decks.js', 'canva/day3-d3-medicare.html', 'decks/canva/lesson/day3-d3-medicare.json']) assert.doesNotMatch(src(f), /Letter of Representation and HIPAA to Medicare/, f);
  });
  await fix('C11 File D is a separate VA practice file (the call, the KC, the README), not the Day 3 job', async () => {
    assert.doesNotMatch(readme + calls, /File D of the Day 3 VA & TRICARE simulation|js\/cs-practice\.js gov-plans, File D/);
    assert.match(calls, /File D, the course's VA practice file: a separate file[\s\S]*not your Lien Desk case, and not the VA & TRICARE Letters job/);
    assert.match(checks, /On File D \(the course's VA practice file\)/);
  });
  await fix('C12 Medicare\'s double damages run against the primary plan; no "Medicare cancellation for the client"', async () => {
    assert.doesNotMatch(hs, /from any responsible party, including the defendant's insurer, the client's insurer or the law firm|from any responsible party, the law firm included/);
    for (const f of ['canva/hs4.html', 'decks/canva/hs4.json']) assert.doesNotMatch(src(f), /Medicare cancellation for the client|Medicare Cancellation for the Client/i, f);
    // (the deck's Double Damages slide and its notes, in every copy: double damages from the primary plan; the payments from whoever received the settlement)
    for (const f of ['canva/hs4.html', 'canva/day3-d3-medicare.html', 'decks/canva/hs4.json', 'decks/canva/lesson/day3-d3-medicare.json', 'decks/hs-essentials/text.json', 'decks/hs-essentials/notes.json', 'js/cs-decks.js', 'decks/deck-notes.mjs']) {
      const t = src(f); assert.doesNotMatch(t, /from any Responsible Party, which includes|claim that from any responsible party|letter of representation and HIPAA, or open the claim/, f); }
  });
  await fix('C13 the Day 4 deck: "VA" is no Virtual Assistant, and no he/she, his/her', async () => {
    // (decks/deck-notes.mjs: the slides' speaker notes, which js/cs-decks.js carried before they were locked to the trainer)
    for (const f of ['decks/canva/lesson/day4-d3-deck.json', 'canva/day4-d3-deck.html', 'js/cs-decks.js', 'decks/deck-notes.mjs']) { const t = src(f); assert.doesNotMatch(t, /the VA(&#x27;|')s [Jj]ob|VA here means|he\/she|his\/her/, f); }
  });
  await fix('C14 $4,416.90 × 36.33% is $1,604.66 (the unrounded share gives $1,604.81)', async () => {
    assert.doesNotMatch(hs, /\$4,416\.90 × 36\.33% = \$1,604\.81/); assert.match(hs, /\$4,416\.90 × 36\.33% = \$1,604\.66/);
    assert.equal(Math.round(4416.90 * 0.3633 * 100) / 100, 1604.66); assert.equal(Math.round(4416.90 * 21800 / 60000 * 100) / 100, 1604.81);
  });
  await fix('C15 the VA\'s hardship relief is a written compromise or waiver under § 1729(c)(1), not "statutory formulas"', async () => {
    assert.doesNotMatch(checks, /or under its statutory formulas/); assert.match(checks, /written compromise or waiver under 38 U\.S\.C\. § 1729\(c\)\(1\)/);
  });
  await fix('F11 a Knowledge Check part chip shows the points share it is coloured by', async () => {
    const px = src('js/cs-practice.js'); assert.match(px, /<b>\$\{ok\}\/\$\{g\.length\}<\/b> · <b class="px-kc-pc">\$\{pc\}%<\/b>/);
  });

  // ================= the flows (a browser) =================
  const browser = await chromium.launch();
  try {
    await fix('G6 the VA & TRICARE job fits each of the 16 cases: who the client is, the sponsor, the signer, the other insurance; Ortiz: no claim, the guardian check', async () => {
      const { ctx, p, errors } = await open(browser, { width: 1366, height: 768 }, 'trainer');
      const all = await p.evaluate(() => LNDesk.cases.map((c) => { state.deskAssign = c.id; const x = LNDesk.job(), G = LNDesk.govPlans(c), m = COURSE.days.flatMap((d) => d.modules).find((y) => y.sim === 'gov-plans');
        const doc = (id) => { const d = x.docs.find((y) => y.id === id); return d ? d.html() : ''; };
        return { id: c.id, minor: !!c.client.guardian, spouse: c.client.spouse || '', medicare: !!(LNDesk.gov(c) && LNDesk.gov(c).medicare), hi: !!LNDesk.hiOf(c), va: !!G.va, tri: G.tri, key: CSJobs.result(m).key, title: CSJobs.result(m).j.title,
          gov: x.docs.filter((d) => d.group === 'Government benefits').map((d) => d.id), notice: doc('gov-va'), letter: doc('gov-tri'), dd: doc('dd2527') }; }));
      assert.equal(all.length, 16);
      for (const c of all) {
        if (c.minor) {
          assert.equal(c.va, false, c.id + ': a child is no veteran'); assert.equal(c.tri, null, c.id + ': no military sponsor'); assert.deepEqual(c.gov, [], c.id + ': no letters');
          assert.equal(c.key, 'gov-none', c.id); assert.equal(c.title, 'Check for VA and TRICARE Claims'); continue;
        }
        assert.ok(c.va && c.tri, c.id); assert.equal(c.key, 'gov-plans', c.id); assert.deepEqual(c.gov, ['gov-va', 'vabill', 'gov-tri', 'dd2527'], c.id);
        assert.match(c.notice, /Office of General Counsel[\s\S]*Revenue Law Group[\s\S]*42 U\.S\.C\. § 2651[\s\S]*38 U\.S\.C\. § 1729[\s\S]*Request for VA Billing[\s\S]*normally within 60 days/, c.id);
        assert.match(c.letter, /§ 1095b[\s\S]*within 35 calendar days[\s\S]*suspended/, c.id);
        if (c.spouse) { assert.equal(c.tri.relation, 'Spouse', c.id); assert.match(c.tri.sponsor, new RegExp(c.spouse), c.id); }
        else { assert.match(c.tri.relation, /^Self/, c.id); assert.doesNotMatch(c.dd + c.letter, /spouse/i, c.id + ': no invented spouse'); }
        if (c.medicare && !c.spouse) { assert.match(c.tri.plan, /TRICARE For Life/, c.id); assert.match(c.tri.ohi, /^Medicare/, c.id); }
        else if (c.hi) assert.doesNotMatch(c.tri.ohi, /^None/, c.id);
      }
      assert.deepEqual(errors, []); await ctx.close();
    });
    // the trainee's own Email: send, and the next reply
    const sender = (p) => async (to, subject, body, attach) => {
      await p.evaluate(() => LNDesk.tab('mail')); await p.click('.ld-new'); await p.selectOption('#ldTo', { value: to }); await p.fill('#ldSubj', subject); await p.fill('#ldBody', body);
      for (const match of attach || []) await p.locator('.ld-att-row').filter({ has: p.locator(`.ld-att-name[value*="${match}"]`) }).first().locator('input[type=checkbox]').check();
      const n = await p.evaluate(() => LNDesk.job().w.mail.filter((x) => x.dir === 'in').length);
      await p.click('.ld-compose .btn-primary');
      await p.waitForFunction((k) => LNDesk.job().w.mail.filter((x) => x.dir === 'in').length > k, n, { timeout: 8000 });
      return p.evaluate(() => { const m = LNDesk.job().w.mail.filter((x) => x.dir === 'in').pop(); return { body: m.body, att: (m.att || []).map((a) => a.name), from: m.fromEmail }; });
    };
    await fix('G5 the VA: the Request for VA Billing first; the ledger "about 60 days" later (not with the reply); a follow-up before it is answered "don\'t follow up" and costs the waiting step', async () => {
      const { ctx, p, errors } = await open(browser, { width: 1366, height: 768 }, 'Vera Ledger');
      await p.evaluate(() => { state.deskAssign = 'janedoe'; goto('desk'); }); await p.waitForSelector('.ld-head');
      const send = sender(p), RLG = 'dana.whitfield@va-rlg.example', who = 'Jane Doe, DOL 01/23/2026';
      let r = await send(RLG, 'Jane Doe - Request for VA Billing', who + ': the Request for VA Billing is attached.', ['Request for VA Billing']);
      assert.match(r.body, /about 60 days \(expect it by \d\d\/\d\d\/\d{4}\)/); assert.deepEqual(r.att, []);
      const due = await p.evaluate(() => { const x = LNDesk.job().w.pending.find((y) => y.m.vaLedger); return x ? x.due - Date.now() : -1; });
      assert.ok(due > 120000, 'the ledger is minutes away, not seconds: ' + due);
      r = await send(RLG, 'RE: Jane Doe', who + ': any update on the ledger?', []); assert.match(r.body, /don't follow up before then/);
      const step = await p.evaluate(() => { const m = COURSE.days.flatMap((d) => d.modules).find((y) => y.sim === 'gov-plans'); return CSJobs.result(m).steps.map((s) => [s.t.slice(0, 30), s.g]); });
      assert.equal(step.find((s) => /wait for the ledger/.test(s[0]))[1], 0, 'the early follow-up costs the waiting step');
      // ⏩ the next TRICARE step brings it
      r = await send('jane.doe@mail.example', 'TRICARE form', 'Hi Jane, please complete and sign the attached DD Form 2527 within 35 days.', ['DD Form 2527 (blank)']);
      assert.match(r.body, /I'm the sponsor\./); assert.doesNotMatch(r.body, /spouse/i);
      await p.waitForFunction(() => LNDesk.job().w.got.vaLedger === true, null, { timeout: 15000 });
      await p.evaluate(() => LNDesk.tab('mail')); await shot(p, 'g5-va-ledger-1366');
      assert.deepEqual(errors, []); await ctx.close();
    });
    await fix('G6b Mia Ortiz: no letters; the guardian is asked about TRICARE and answers in writing (Check for VA and TRICARE Claims: 100)', async () => {
      const { ctx, p, errors } = await open(browser, { width: 1366, height: 768 }, 'Ora Guard');
      await p.evaluate(() => { state.deskAssign = 'ortiz'; goto('desk'); }); await p.waitForSelector('.ld-head');
      const book = await p.evaluate(() => [...document.querySelectorAll('#ldTo option')].map((o) => o.value));
      assert.ok(!book.some((x) => /va-rlg|tricare/.test(x)), 'no VA or TRICARE contact: ' + book.join(','));
      await p.evaluate(() => { const w = LNDesk.job().w; w.viewed.retainer = true; w.viewed['bill-' + LNDesk.gov().p.id] = true; });
      const r = await sender(p)('carla.ortiz@mail.example', 'Mia Ortiz - TRICARE?', 'Hi Carla, does anyone in Mia\'s family serve in the military, and does Mia have TRICARE or any coverage besides Medicaid?', []);
      assert.match(r.body, /no TRICARE, and no VA care/);
      const m = await p.evaluate(() => { const m = COURSE.days.flatMap((d) => d.modules).find((y) => y.sim === 'gov-plans'); return CSJobs.result(m); });
      assert.equal(m.key, 'gov-none'); assert.equal(m.score, 100);
      await p.evaluate(() => goto('lab', 'd3-gov-lab')); await p.waitForTimeout(500); await shot(p, 'g6-ortiz-job-1366');
      const fit = await p.evaluate(() => [document.scrollingElement.scrollHeight, innerHeight]); assert.ok(fit[0] <= fit[1] + 2, 'the job fits one screen at 1366×768: ' + fit);
      assert.deepEqual(errors, []); await ctx.close();
    });
    await fix('G6c the VA & TRICARE job page fits one screen (1366×768, 1920×1080)', async () => {
      for (const vp of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }]) {
        const { ctx, p, errors } = await open(browser, vp, 'Fitz Gov');
        await p.evaluate(() => { state.deskAssign = 'johndoe'; goto('lab', 'd3-gov-lab'); }); await p.waitForTimeout(500);
        await shot(p, `job-gov-${vp.width}`);
        const h = await p.evaluate(() => [document.scrollingElement.scrollHeight, innerHeight]); assert.ok(h[0] <= h[1] + 2, `${vp.width}: ${h}`);
        assert.deepEqual(errors, []); await ctx.close();
      }
    });
    await fix('F4 the Case File\'s documents (iframes): copy and right-click are blocked for a trainee, not for a trainer', async () => {
      for (const who of ['Ivy Frame', 'trainer']) {
        const { ctx, p } = await open(browser, { width: 1366, height: 768 }, who);
        await p.evaluate(() => { state.deskAssign = 'johndoe'; goto('desk'); LNDesk.tab('file'); }); await p.waitForSelector('.ld-doc');
        await p.click('.ld-list button >> nth=0'); await p.waitForTimeout(500);
        const r = await p.evaluate(() => { const d = document.querySelector('.ld-doc').contentDocument; const c = new Event('copy', { bubbles: true, cancelable: true }), m = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
          d.body.dispatchEvent(c); d.body.dispatchEvent(m); return { copy: c.defaultPrevented, menu: m.defaultPrevented, cls: d.documentElement.classList.contains('lsh-no-copy'), sel: getComputedStyle(d.body).userSelect }; });
        if (who === 'trainer') assert.deepEqual([r.copy, r.menu, r.cls], [false, false, false], 'a trainer is exempt');
        else assert.deepEqual([r.copy, r.menu, r.cls, r.sel], [true, true, true, 'none'], 'a trainee: ' + JSON.stringify(r));
        await ctx.close();
      }
    });
    await fix('F2 / F6 a dialog (a Knowledge Check\'s Review): the watermark inside it; Back closes only the dialog; Close takes its history entry off', async () => {
      const { ctx, p, errors } = await open(browser, { width: 1366, height: 768 }, 'Dia Log');
      await p.evaluate(() => goto('lab', 'd1-check')).catch(() => {});
      await p.evaluate(() => { const m = COURSE.days[0].modules.find((x) => /-check$/.test(x.sim || '')); goto('lab', m.id); });
      await p.waitForTimeout(400);
      const v0 = await p.evaluate(() => [state.view, state.labId || state.sub && JSON.stringify(state.sub), history.length]);
      await p.evaluate(() => { const d = document.createElement('dialog'); d.className = 'px-rvw-dlg'; d.id = 'px-rvw-qa4'; d.innerHTML = '<p>A slide</p>'; document.body.appendChild(d); CSPractice.review('qa4'); });
      await p.waitForTimeout(200);
      assert.equal(await p.evaluate(() => !!document.querySelector('#px-rvw-qa4 > .lsh-no-copy-dmark')), true, 'the watermark is inside the open dialog');
      await shot(p, 'f2-dialog-mark-1366');
      await p.goBack(); await p.waitForTimeout(300);
      const v1 = await p.evaluate(() => [state.view, state.labId || state.sub && JSON.stringify(state.sub), document.getElementById('px-rvw-qa4').open]);
      assert.deepEqual(v1.slice(0, 2), v0.slice(0, 2), 'Back stayed on the check'); assert.equal(v1[2], false, 'Back closed the dialog');
      // Close (not Back): the entry comes off, so the next Back isn't spent on it
      await p.evaluate(() => CSPractice.review('qa4')); const h1 = await p.evaluate(() => history.state && history.state.ov);
      await p.evaluate(() => document.getElementById('px-rvw-qa4').close()); await p.waitForTimeout(300);
      assert.equal(h1, 1); assert.equal(await p.evaluate(() => !!(history.state && history.state.ov)), false, 'its history entry is gone');
      assert.deepEqual(errors, []); await ctx.close();
    });
    await fix('F3 the watermark is inside the element shown full screen (the lesson player), and back on the page after', async () => {
      const { ctx, p } = await open(browser, { width: 1366, height: 768 }, 'Full Screen');
      await p.evaluate(() => { const b = document.createElement('button'); b.id = 'qa4fs'; b.textContent = 'fs'; b.style.cssText = 'position:fixed;top:0;left:0;z-index:2147483647'; b.onclick = () => { const s = document.createElement('div'); s.className = 'stage'; s.id = 'qa4stage'; s.textContent = 'slide'; document.body.appendChild(s); s.requestFullscreen(); }; document.body.appendChild(b); });
      await p.click('#qa4fs'); await p.waitForFunction(() => !!document.fullscreenElement, null, { timeout: 5000 });
      await p.waitForTimeout(200);
      assert.equal(await p.evaluate(() => document.getElementById('lsh-no-copy-mark').parentNode.id), 'qa4stage', 'the mark is inside the full-screen element');
      await p.evaluate(() => document.exitFullscreen()); await p.waitForFunction(() => !document.fullscreenElement); await p.waitForTimeout(200);
      assert.equal(await p.evaluate(() => document.getElementById('lsh-no-copy-mark').parentNode === document.body), true, 'and back on the body');
      await ctx.close();
    });
    await fix('F9 at 390: the day card\'s "🧪 Practice Lab · N" chip is whole (not clipped by its card)', async () => {
      const { ctx, p, errors } = await open(browser, { width: 390, height: 844 }, 'Nar Chip');
      const cut = await p.evaluate(() => [...document.querySelectorAll('.dc-foot')].filter((b) => b.offsetParent).map((b) => {
        const card = b.closest('.day-card') || b.parentElement, r = b.getBoundingClientRect(), cr = card.getBoundingClientRect(), last = b.lastElementChild ? b.lastElementChild.getBoundingClientRect() : r;
        return [b.textContent.trim(), Math.round(Math.max(r.right - cr.right, last.right - r.right, b.scrollWidth - b.clientWidth))]; }).filter(([, o]) => o > 1));
      assert.deepEqual(cut, [], 'chips cut off');
      await p.evaluate(() => { const b = [...document.querySelectorAll('.dc-lab')].filter((x) => x.offsetParent)[2]; if (b) b.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(800); await shot(p, 'f9-dash-390');
      assert.deepEqual(errors, []); await ctx.close();
    });
    await fix('F7 at 390: the Net Sheet scrolls sideways inside its card (nothing cut off)', async () => {
      const { ctx, p, errors } = await open(browser, { width: 390, height: 844 }, 'Nar Sheet');
      await p.evaluate(() => { state.deskAssign = 'ortiz'; goto('desk'); LNDesk.tab('sheet'); }); await p.waitForSelector('.gs');
      const gs = await p.evaluate(() => { const g = document.querySelector('.gs'); return { ox: getComputedStyle(g).overflowX, sw: g.scrollWidth, cw: g.clientWidth }; });
      assert.equal(gs.ox, 'auto', 'the sheet scrolls sideways inside its card'); assert.ok(gs.sw > gs.cw, 'the sheet is wider than the card');
      await p.evaluate(() => { document.querySelector('.gs').scrollLeft = 9999; }); await shot(p, 'f7-sheet-390');
      assert.deepEqual(errors, []); await ctx.close();
    });
    await fix('F8 at 390: the Case Snapshot stacks label over value (no sideways scroll)', async () => {
      const { ctx, p, errors } = await open(browser, { width: 390, height: 844 }, 'Nar Snap');
      await p.evaluate(() => { state.deskAssign = 'ortiz'; goto('caseprofile'); }); await p.waitForTimeout(400);
      await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /Case Snapshot/.test(x.textContent)); if (b) b.click(); }); await p.waitForSelector('.cp-kv');
      const kv = await p.evaluate(() => getComputedStyle(document.querySelector('.cp-kv')).gridTemplateColumns.split(' ').length);
      assert.equal(kv, 1, 'label over value'); assert.deepEqual(await p.evaluate(WIDE, ['.cp-kv dd']), []);
      await shot(p, 'f8-snapshot-390');
      assert.deepEqual(errors, []); await ctx.close();
    });
    // Live Calls with a stand-in AI
    const ai = (ctl) => async (route) => { const b = JSON.parse(route.request().postData() || '{}'), j = (o, s = 200) => route.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
      if (b.kind === 'status') return j({ on: true, limit: 20, left: 20, linesLeft: ctl.linesLeft != null ? ctl.linesLeft : 400 });
      if (ctl.open401 && !b.lines.length) return j({ error: 'Sign-in required' }, 401);
      if (!b.lines.length) return j({ say: 'Billing, this is Denise. Patient name?', hangup: false, ticket: 'abcdef12.' + (Date.now() + 9e7) + '.x', left: 20 });
      if (ctl.limit) return j({ error: "That's today's live-call time used up. End this call for its debrief, or practice again tomorrow.", code: 'ai-limit', left: 20, linesLeft: 0 }, 429);
      return j({ say: 'Okay.', hangup: false, left: 20 }); };
    await fix('F1 the call bar at 390: in rows (the title gets its own row, End fits): nothing one letter wide', async () => {
      const { ctx, p, errors } = await open(browser, { width: 390, height: 844 }, 'Bar Row', { ai: ai({}) });
      await p.evaluate(() => goto('calls', 'sit:p-lv')); await p.click('.cl-start'); await p.waitForSelector('.cl-msg.them:not(.wait)');
      const b = await p.evaluate(() => { const t = document.querySelector('.cl-bar-t').getBoundingClientRect(), bar = document.querySelector('.cl-bar').getBoundingClientRect(), e = document.querySelector('.cl-end').getBoundingClientRect(); return { tw: t.width, bh: bar.height, er: e.right }; });
      assert.ok(b.tw > 250, 'the title is wide: ' + b.tw); assert.ok(b.bh < 200, 'the bar is short: ' + b.bh); assert.ok(b.er <= 391, 'End fits');
      await shot(p, 'f1-callbar-390');
      assert.deepEqual(errors, []); await ctx.close();
    });
    await fix('F12 the day\'s lines used up: the pill says so; a refused send shuts Send; refused before any line of yours: "can\'t be debriefed" and Close', async () => {
      let t = await open(browser, { width: 1366, height: 768 }, 'Lin Out', { ai: ai({ linesLeft: 0 }) });
      await t.p.evaluate(() => goto('calls', 'hub')); await t.p.waitForSelector('.cl-left');
      assert.match(await t.p.textContent('.cl-left'), /live-call time used up/); assert.doesNotMatch(await t.p.textContent('.cl-head'), /20 of 20 calls left/);
      await t.ctx.close();
      const ctl = {}; t = await open(browser, { width: 1366, height: 768 }, 'Lin Mid', { ai: ai(ctl) });
      await t.p.evaluate(() => goto('calls', 'sit:p-lv')); await t.p.click('.cl-start'); await t.p.waitForSelector('.cl-msg.them:not(.wait)');
      ctl.limit = true; await t.p.fill('#clSay', 'Hi Denise, this is the lien team.'); await t.p.click('.cl-sayrow .btn-primary'); await t.p.waitForSelector('.cl-senderr');
      assert.equal(await t.p.locator('.cl-sayrow .btn-primary').isDisabled(), true, 'Send is shut');
      assert.match(await t.p.textContent('.cl-senderr'), /No line of yours went through, so this call can't be debriefed/); assert.equal(await t.p.locator('.cl-senderr button:has-text("Close this call")').count(), 1);
      assert.doesNotMatch(await t.p.textContent('.cl-senderr'), /End this call for its debrief/);
      await shot(t.p, 'f12-lines-out-1366');
      assert.deepEqual(t.errors, []); await t.ctx.close();
    });
    await fix('F13 the opening line refused with 401: no "Try again"; sign out and back in, Close', async () => {
      const t = await open(browser, { width: 1366, height: 768 }, 'Sig Nout', { ai: ai({ open401: true }) });
      await t.p.evaluate(() => goto('calls', 'sit:p-lv')); await t.p.click('.cl-start'); await t.p.waitForSelector('.cl-err');
      assert.equal(await t.p.locator('.cl-err button:has-text("Try again")').count(), 0); assert.match(await t.p.textContent('.cl-err'), /sign out and back in/i);
      assert.equal(await t.p.locator('.cl-err button:has-text("Close")').count(), 1);
      await t.ctx.close();
    });
    await fix('F10 a Batch ID that isn\'t a date (B200926): Weekly Progress opens (weeks from the first Time In or today) with a note; no error', async () => {
      const tr = await open(browser, { width: 1366, height: 768 }, 'Bat Twenty', { batch: 'B200926' }); await tr.ctx.close();
      const { ctx, p, errors } = await open(browser, { width: 1366, height: 768 }, 'trainer');
      await p.evaluate(async () => { goto('admin'); await loadAdmin(); LSHAdmin.sub('weekly'); LSHAdmin.batch('B200926'); });
      await p.waitForSelector('.cst-weekly', { timeout: 15000 });
      assert.match(await p.textContent('.cst-weekly'), /The Batch ID B200926 isn't a date/);
      await shot(p, 'f10-weekly-1366');
      assert.deepEqual(errors, []); await ctx.close();
    });
  } finally { await browser.close(); }
  if (failed.length) { console.error(`FAILED (${failed.length}): ${failed.join(' | ')}`); process.exit(1); }
  console.log('OK: the fourth QA crawl\'s fixes hold: the VA & TRICARE job as the course teaches it on all 16 cases, the decks and checks, the watermark and copy guard everywhere, the narrow screens, the batch weeks and the Live Calls limits.');
})().catch((e) => { console.error(e); process.exit(1); });
