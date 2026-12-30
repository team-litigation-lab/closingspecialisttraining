// 🧮 Number drills and 🎲 mixed reviews (js/cs-practice.js, js/cs-practice-days.js, js/lsh-admin-shell.js, index.html):
//   1) the figures: every drill over 300 seeds, against the papers its case file shows (the ledger's charges and credits, the PIP
//      log, the plan's itemization, Medicare's conditional payments, Medicaid's claims, the settlement, the costs and the letters):
//      each answer, the math its feedback shows, papers that run by date, Medicare's Final Demand as MediTrak works it, Medicaid's
//      formula with its cap (both ways in the 300), and a seed that draws the same case again; 🧲 the liens drill: each paper an
//      item with its own figure, the liens picked, why each is or isn't one, the one that's subrogation and the lien log's total;
//      🔗 the lien against the bills: what the plan paid (not what was billed), the paid bill missing from its ledger, the one
//      still processing, and the lien put right (a prescription for the injuries kept, both ways in the 300);
//      💡 every step has a hint, the method and never the answer (no figure in it, no answer's words);
//      🔎 every case has slips (the figures a common mistake gives), each named, off the answer and off each other, as are every
//      sim's and Knowledge Check's (and a trainee's own Day 3 portals, scaled with their figures)
//   2) a new trainee's Practice page: 🧮 Number drills and 🎲 Mixed review in its Any day row, on one screen; the drills open in a
//      window: Day 1's open, the rest locked until their day; the mixed review asks for a Knowledge Check first
//   3) a round: two cases with their papers in the case file and 📖 the slide that teaches each sum; 💡 a step's hint opens in
//      place (what's typed stays, it's said aloud, the round counts it and the review marks a miss made with it); a figure left
//      empty is said in the step; a wrong one shows the math; the result card counts what's right in each case, the review shows the math, the
//      lessons behind the misses open over the window (Escape closes only them), and New figures deals a new round; a figure
//      that's a common mistake says so (🔎) in the step and in the review
//   4) progress.drills keeps the rounds and what's right in each drill, after a reload too; each drill opens on its day, and the
//      slide each sum links to is taught that day; 🧲 number keys tick the liens drill's papers, each then says why it is or
//      isn't a lien, and a wrong figure that's no common mistake gets no 🔎
//   5) 🎲 after Day 1's and Day 2's checks, with misses: ten questions from those checks only, the misses still to get right
//      first, each tagged with its day; keys answer in the window (a number picks, Enter goes on), not under a window over it;
//      a miss answered right is ticked off on its own check, so 🔁 Go over what you missed has none left when the window
//      closes; a question reported from the mix's review goes against its own check; progress.mix keeps the round
//   5b) 🗓 second looks: a miss put right today isn't one yet; put right two days ago, it is: 🔁 and the 🎲 chip say how many,
//      the mix deals them, each says it's a second look, one got right again is kept and one missed goes back on the list
//   6) the trainer: 📊 Checks & Simulations shows the batch's drills and mixed reviews, ✍️ Answers the trainee's
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const SHOTS = process.env.SHOTS || '';   // a folder for screenshots, when set
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const LAST = 'Drill' + Math.random().toString(36).slice(2, 7), BATCH = 'B' + String(Math.floor(Math.random() * 12) + 1).padStart(2, '0') + String(Math.floor(Math.random() * 28) + 1).padStart(2, '0') + '26';
const D = 'cs-drills', M = 'cs-mix';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.route(/canva\.com|fonts\.googleapis|fonts\.gstatic/, (r) => r.fulfill({ status: 200, body: '' }));
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Remy', last: LAST, b: BATCH, exp: Date.now() + 600000 })));
  await p.waitForSelector('.day-card');
  const where = (id) => p.evaluate((id) => CSPractice.where(id), id);
  const practicePage = async () => { await p.click('.nav button:has-text("Practice")'); await p.waitForSelector('.lab-card'); };
  const open = async (id) => { const day = await p.evaluate((id) => dayOfModule(id), id); await p.evaluate(([d, id]) => openModule(d, id), [day, id]); await p.waitForSelector(`#px-${id}`); };
  // (as review-hub.cjs answers: right, or wrong)
  const answer = async (id, wrong) => { const st = (await where(id)).step, box = `#px-${id}`;
    if (st.t === 'choice') { const right = st.options.findIndex((o) => o.ok); await p.locator(`${box} .px-opt[data-i="${wrong ? (right + 1) % st.options.length : right}"]`).click(); }
    else if (st.t === 'number') { await p.fill(`#px-${id}-n`, String(wrong ? st.answer + 1000 : st.answer)); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'pick') { for (const [i, x] of st.items.entries()) if (!!x.ok !== (wrong && i === 0)) await p.check(`#px-${id}-p${i}`); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'fields') { for (const [i, f] of st.fields.entries()) await p.fill(`#px-${id}-f${i}`, wrong ? 'zzz' : f.answer); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'order') { for (const item of wrong ? st.items.slice().reverse() : st.items) await p.locator(`${box} .px-opt`, { hasText: item }).first().click(); }
    await p.click(`${box} .px-next button`); return st; };
  const finishRound = async (id, wrongAt) => { let n = 0; for (;;) { const w = await where(id); if (w.at >= w.n) break; await answer(id, wrongAt(n)); n++; } return n; };
  const win = () => p.evaluate(() => { const d = document.getElementById('px-win'); return d ? { open: d.open, head: d.querySelector('.px-rvw-h b').textContent } : null; });

  // 🔢 1) the figures, against the papers each case shows
  const fig = await p.evaluate(() => {
    const $ = (t) => Number(String(t).replace(/[$,]/g, '')), c2 = (x) => Math.round(x * 100) / 100, amts = (t) => (String(t).match(/−?\$[\d,]+\.\d\d/g) || []).map((x) => $(x.replace('−', '')));
    const dd = (l) => { const [m, x, y] = l.slice(0, 10).split('/'); return Date.UTC(+y, +m - 1, +x); }, money = (v) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    let n = 0; const bad = [], ok = (c, msg) => { n++; if (!c && bad.length < 20) bad.push(msg); }, capped = [0, 0], errs = {}, lasts = {}, mt = { rx: 0, before: 0 };
    // 🔎 a step's slips: [the figure a common mistake gives, what it is], each named, off the answer and off each other
    const slipsOk = (s) => !s.slips || (Array.isArray(s.slips) && s.slips.every(([v, t], i) => isFinite(v) && Math.abs(v - s.answer) > s.tol && typeof t === 'string' && t.length > 10 && s.slips.every(([u], j) => j === i || Math.abs(u - v) > s.tol)));
    for (const { k } of CSPractice.kinds()) for (let i = 1; i <= 300; i++) {
      const seed = (i * 2654435761) >>> 0, sc = CSPractice.drillCase(k, seed), b = sc.brief, a = sc.steps.map((s) => s.answer), tag = `${k}@${seed}`;
      ok(JSON.stringify(CSPractice.drillCase(k, seed)) === JSON.stringify(sc), tag + ': the same seed draws the same case');
      ok(sc.steps.some((s) => s.t === 'number' && s.slips && s.slips.length), tag + ': 🔎 a common mistake named in the case');
      // 💡 every step's hint: the method, never the answer (no figure in it, and no answer's words)
      sc.steps.forEach((s, j) => ok(typeof s.hint === 'string' && s.hint.length > 20 && !/\$\s?\d/.test(s.hint) && !(s.t === 'number' && s.hint.includes(String(s.answer)))
        && !(s.t === 'choice' && s.options.some((o) => s.hint.includes(o.a))) && !(s.t === 'pick' && s.items.some((x) => s.hint.includes(x.a) || s.hint.includes(x.short))), `${tag} step ${j + 1}: 💡 a hint, with no answer in it: ${s.hint}`));
      sc.steps.forEach((s, j) => { if (s.t === 'choice') return ok(s.options.length >= 3 && s.options.filter((o) => o.ok).length === 1 && s.options.every((o) => o.a && o.fb), `${tag} step ${j + 1}: one right answer, every answer with its feedback`);
        if (s.t === 'pick') return ok(s.items.length >= 4 && s.items.some((x) => x.ok) && s.items.some((x) => !x.ok) && s.items.every((x) => x.a && x.short && x.why) && s.fb, `${tag} step ${j + 1}: right and wrong items, each with why`);
        ok(s.t === 'number' && isFinite(s.answer) && s.answer > 0 && c2(s.answer) === s.answer, `${tag} step ${j + 1}: an answer in cents (${s.answer})`);
        ok(slipsOk(s), `${tag} step ${j + 1}: each slip named, off the answer and off the others: ${JSON.stringify(s.slips)}`);
        ok(s.fb.includes(s.unit === '%' ? s.answer.toFixed(2) + '%' : money(s.answer)), `${tag} step ${j + 1}: its feedback shows the answer: ${s.fb}`); });
      if (k === 'square') { const iB = b.findIndex((l) => /^Balance due/.test(l)), iL = b.findIndex((l) => /^PIP payment log/.test(l)), led = b.slice(2, iB), log = b.slice(iL + 1);
        ok(led.every((l, j) => /^\d\d\/\d\d\/\d{4} · /.test(l) && (!j || dd(led[j - 1]) <= dd(l))) && dd(led[led.length - 1]) < dd(/dated (\S+):/.exec(b[1])[1]), tag + ': the ledger runs by date, dated after it');
        const visits = led.filter((l) => !/PIP payment|Contractual adjustment/.test(l)).map((l) => l.split(' · ')[1]);
        ok(/^(Initial|Consult|New patient|X-ray, lumbar)/.test(visits[0]) && !visits.slice(1).some((v) => /^(Initial|Consult$|New patient)/.test(v)), tag + ': the first visit comes first');
        const ch = led.filter((l) => !/PIP payment|Contractual adjustment/.test(l)).map((l) => amts(l)[0]), adj = amts(led.find((l) => /Contractual adjustment/.test(l)))[0], shown = amts(b[iB])[0];
        ok(c2(ch.reduce((x, y) => x + y, 0)) === a[0], tag + ': the charges');
        ok(c2(a[0] - log.reduce((x, l) => x + amts(l)[0], 0) - adj) === a[1], tag + ': the balance, from the PIP log');
        ok(c2(shown - a[1]) === a[2] && a[2] > 0, tag + ': how far off the Balance due is'); }
      if (k === 'audit') { const dol = /Date of loss: (\S+)/.exec(b[0])[1], lines = b.filter((l) => /^\d\d\/\d\d\/\d{4} · /.test(l)), pre = lines.filter((l) => /annual physical|dermatology|allergy|eye exam|flu shot/i.test(l));
        ok(pre.length === 1 && lines.every((l) => l === pre[0] || dd(l) >= dd(dol)), tag + ': one unrelated charge, the rest on or after the date of loss');
        ok(lines.every((l, j) => !j || dd(lines[j - 1]) <= dd(l)) && dd(lines[lines.length - 1]) < dd(/dated (\S+),/.exec(b[1])[1]), tag + ': the itemization runs by date, dated after it');
        ok(new RegExp(dd(pre[0]) < dd(dol) ? 'is before the accident' : 'has nothing to do with John').test(sc.steps[1].fb), tag + ': the feedback says why it is unrelated');
        ok(c2(lines.reduce((x, l) => x + amts(l)[0], 0)) === a[0], tag + ': the itemization');
        ok(c2(a[0] - amts(pre[0])[0]) === a[1], tag + ': the corrected lien'); ok(c2(a[1] + amts(sc.steps[2].q)[0]) === a[2], tag + ': with the added claim'); }
      if (k === 'medicare') { const dol = /DOL (\S+)/.exec(b[0])[1], total = amts(b[1])[0], lines = b.filter((l) => /^\d\d\/\d\d\/\d{4} · /.test(l)), S = amts(b.find((l) => /^Settlement release/.test(l)))[0];
        const fee = amts(b.find((l) => /^Retainer/.test(l)))[0], costs = amts(b.find((l) => /^Case costs ledger/.test(l)))[0], off = lines.filter((l) => /diabetes|blood pressure|eye exam|skin rash|flu shot/.test(l));
        ok(lines.every((l, j) => !j || dd(lines[j - 1]) <= dd(l)) && dd(lines[lines.length - 1]) < dd(/dated (\S+):/.exec(b[1])[1]), tag + ': the letter runs by date, dated after it'); ok(c2(lines.reduce((x, l) => x + amts(l)[0], 0)) === total, tag + ': the letter\'s total');
        ok(lines.every((l) => l.split(' · ').length === 3), tag + ': three cells a line');
        ok(off.length === 2 && off.filter((l) => dd(l) < dd(dol)).length === 1, tag + ': one claim before the accident, one unrelated after it');
        ok(c2(total - off.reduce((x, l) => x + amts(l)[0], 0)) === a[0], tag + ': the related payments'); ok(fee === c2(S / 3), tag + ': the fee');
        const bp = Math.round((fee + costs) / S * 10000); ok(a[1] === bp / 100, tag + ': the procurement share');
        ok(a[2] === Math.round(Math.round(a[0] * 100) * (10000 - bp) / 10000) / 100 && Math.abs(a[2] - a[0] * (1 - (fee + costs) / S)) <= sc.steps[2].tol, tag + ': the Final Demand, the unrounded share in tolerance');
        ok(sc.steps[2].q === (CSPractice.sims().demandStep ? CSPractice.sims().demandStep({ related: 1, fees: 1, costs: 0, settlement: 3 }).q : sc.steps[2].q), tag + ': worded as MediTrak\'s'); }
      if (k === 'medicaid') { const dol = /DOL (\S+)/.exec(b[0])[1], total = amts(b[1])[0], lines = b.filter((l) => /^\d\d\/\d\d\/\d{4} · /.test(l)), S = amts(b.find((l) => /^Settlement release/.test(l)))[0];
        const costs = amts(b.find((l) => /^Case costs ledger/.test(l)))[0], off = lines.filter((l) => /dental cleaning|annual checkup|eye exam|allergy|skin rash/.test(l));
        ok(lines.every((l, j) => !j || dd(lines[j - 1]) <= dd(l)) && dd(lines[lines.length - 1]) < dd(/dated (\S+):/.exec(b[1])[1]), tag + ': the notice runs by date, dated after it'); ok(c2(lines.reduce((x, l) => x + amts(l)[0], 0)) === total, tag + ': the notice\'s total');
        ok(off.length === 1 && lines.every((l) => l === off[0] || dd(l) >= dd(dol)), tag + ': one unrelated claim, the rest on or after the date of loss');
        ok(new RegExp(dd(off[0]) < dd(dol) ? 'was before the accident' : 'has nothing to do with the accident').test(sc.steps[0].fb), tag + ': the feedback says why it is unrelated');
        ok(c2(total - amts(off[0])[0]) === a[0], tag + ': the related payments'); ok(a[1] === c2(S / 4), tag + ': the deemed fees, 25%');
        ok(a[2] === c2((S - a[1] - costs) / 2), tag + ': half of what remains'); ok(a[3] === Math.min(a[2], a[0]), tag + ': never more than Medicaid paid'); capped[a[3] < a[2] ? 1 : 0]++;
        ok(b.some((l) => /deemed 25% of the recovery/.test(l)) && b.some((l) => /half of what remains, but never more than it paid/.test(l)), tag + ': the statute in the case file'); }
      if (k === 'prorata') { const [S, fee] = amts(b[0]), costs = amts(b[1])[0], B = amts(b[2])[0], pc = +/(\d+)% reduction/.exec(sc.steps[2].q)[1];
        ok(fee === c2(S / 3), tag + ': the fee, 33⅓%'); ok(Math.abs(a[0] - (fee + costs) / S * 100) <= 0.005 + 1e-9, tag + ': the procurement share');
        ok(Math.abs(a[1] - B * (S - fee - costs) / S) <= 0.006, tag + ': the pro-rata ask'); ok(Math.abs(B * (1 - a[0] / 100) - a[1]) <= sc.steps[1].tol, tag + ': the ask from the rounded share is in tolerance');
        ok(a[2] === c2(B * (1 - pc / 100)), tag + ': the counter'); }
      if (k === 'net') { const S = amts(b[1])[0], [costs, lien, pay] = b.slice(3).map((l) => amts(l)[0]), S2 = amts(sc.steps[2].q)[0];
        ok(a[0] === c2(S / 3), tag + ': the fee'); ok(a[1] === c2(S - a[0] - costs - lien - pay) && a[1] > 0, tag + ': the net');
        ok(S2 > S && a[2] === c2(S2 - c2(S2 / 3) - costs - lien - pay), tag + ': the net at the new offer'); }
      if (k === 'trust') { const [S, fee] = amts(b[0]), iL = b.findIndex((l) => /^Final lien letter/.test(l)), costs = b.slice(2, iL).map((l) => amts(l)[0]), L = amts(b[iL])[0], P1 = amts(b[iL + 1])[0], P2 = amts(b[iL + 2])[0];
        ok(fee === c2(S / 3), tag + ': the fee'); ok(a[0] === c2(costs.reduce((x, y) => x + y, 0)), tag + ': the costs'); ok(a[1] === c2(L + P1 + P2), tag + ': the bills and liens');
        ok(a[2] === c2(S - fee - a[0] - a[1]) && a[2] > 0, tag + ': the net'); ok(a[3] === P2 && c2(S - fee - a[0] - L - P1 - a[2]) === P2, tag + ': what the trust ledger holds'); }
      // 🧲 the liens drill: each paper an item with its own figure; liens are the notices, letters of protection and payoffs
      if (k === 'liens') { const today = /^Today: (\S+)$/.exec(b[1]), papers = [];
        b.slice(2).forEach((l) => { if (/^· /.test(l)) papers[papers.length - 1].lines.push(l); else papers.push({ lines: [l] }); });
        papers.forEach((x) => { const m = /^(?:Email from |[^,]+, )(.+?), dated (\S+):/.exec(x.lines[0]); x.who = m && m[1]; x.on = m && m[2]; x.v = amts(x.lines.join(' '))[0]; x.lien = /^(Notice of lien|Letter of protection|Payoff letter),/.test(x.lines[0]); });
        const [pk, sub, log, last] = sc.steps, mine = (x) => pk.items.filter((it) => x.who.startsWith(it.short) && it.a.endsWith(' · ' + money(x.v)));
        ok(/^Client: John Doe · /.test(b[0]) && today && papers.length === 6 && papers.every((x) => x.who && x.v > 0 && dd(x.on) < dd(today[1])), tag + ': six papers, each from someone, with a figure, dated before today');
        ok(papers.every((x, j) => !j || dd(papers[j - 1].on) <= dd(x.on)), tag + ': the papers run by date');
        ok(pk.items.length === 6 && papers.every((x) => { const it = mine(x); return it.length === 1 && it[0].ok === x.lien && /^A (lien|debt): /.test(it[0].why) && it[0].why.startsWith(x.lien ? 'A lien' : 'A debt'); }), tag + ': an item for each paper, a lien if its paper is one, and why');
        const subs = papers.filter((x) => /paid for John's accident care/.test(x.lines[0])), right = sub.options.filter((o) => o.ok);
        ok(subs.length === 1 && subs[0].lien && right.length === 1 && subs[0].who.startsWith(right[0].a.split(' · ')[0]) && sub.options.length === papers.filter((x) => x.lien).length, tag + ': the subrogation lien is the payer\'s, among the liens');
        const L = c2(papers.filter((x) => x.lien).reduce((t, x) => t + x.v, 0)), all = c2(papers.reduce((t, x) => t + x.v, 0));
        ok(log.answer === L && log.slips.some(([v]) => v === all), tag + ': the lien log is the liens\' total, and all six papers is a slip');
        lasts[last.src] = (lasts[last.src] || 0) + 1;
        ok({ 'liens-key#2': () => /asks to be paid out of John's settlement/.test(last.q), 'lv-essentials#32': () => papers.some((x) => /^Letter of protection/.test(x.lines[0]) && last.q.includes(money(x.v))),
          'liens-key#21': () => !papers.some((x) => /Child Support/.test(x.who)) && /child support/.test(last.q), 'liens-key#30': () => !papers.some((x) => /changed firms/.test(x.lines[0])) && /another lawyer/.test(last.q) }[last.src](), tag + ': the last question fits the file: ' + last.src); }
      // 🔗 the lien against the bills: the Meds tab (billed, and paid or still processing) and the plan's ledger; what the plan paid,
      // the one paid bill missing from the ledger, the one still processing, and the lien put right (the claim that isn't the accident
      // care off, the missing one on, a prescription for the injuries kept)
      if (k === 'match') { const dol = /^Client: John Doe · Date of loss: (\S+) · /.exec(b[0])[1], plan = /, and on the right, what (.+) paid$/.exec(b[1])[1], iL = b.findIndex((l) => l.startsWith(plan + "'s subrogation lien ledger, dated "));
        const meds = b.slice(2, iL).map((l) => { const c = l.split(' · '), w = /^(.+) \(billed (\$[\d,.]+)\)$/.exec(c[1]) || [];
          return { n: c.length, at: c[0], s: w[1], billed: amts(w[2] || '')[0], paid: /^\$[\d,.]+$/.test(c[2]) ? amts(c[2])[0] : null, sent: /^sent to (.+) (\S+), not processed yet$/.exec(c[2]) }; });
        const led = b.slice(iL + 1).map((l) => { const c = l.split(' · '); return { n: c.length, at: c[0], s: c[1], v: amts(c[2])[0] }; }), dated = /dated (\S+):/.exec(b[iL])[1];
        ok(b[1].startsWith("Meds tab, John Doe's medical bills: ") && iL === 2 + meds.length && meds.length >= 4 && led.length >= 3, tag + ': the Meds tab, then the ledger');
        ok(meds.every((x) => x.n === 3 && x.s) && led.every((x) => x.n === 3), tag + ': three columns a row, so each fits beside the other paper');
        ok(meds.every((x, j) => (!j || dd(meds[j - 1].at) <= dd(x.at)) && dd(x.at) >= dd(dol) && x.billed > 0 && (x.paid === null) === !!x.sent), tag + ': the Meds tab runs by date, from the date of loss');
        const pend = meds.filter((x) => x.sent); ok(pend.length === 1 && pend[0] === meds[meds.length - 1] && pend[0].sent[1] === plan && dd(pend[0].sent[2]) > dd(pend[0].at), tag + ': the last bill still processing, sent after its date of service');
        ok(meds.filter((x) => dd(x.at) === dd(dol)).length >= 3 && meds[0].s === 'Metro General Hospital: emergency department' && /^Bayside Emergency Physicians: ER physician$/.test(meds[1].s), tag + ': the ER, its physician and more on the date of loss');
        ok(meds.every((x) => x.paid === null || (x.paid >= c2(x.billed * 0.35) && x.paid <= c2(x.billed * 0.7))), tag + ': paid, a discount on what was billed');
        ok(led.every((x, j) => (!j || dd(led[j - 1].at) <= dd(x.at)) && dd(x.at) < dd(dated)) && dd(pend[0].sent[2]) < dd(dated), tag + ': the ledger runs by date, dated after it all');
        const paid = meds.filter((x) => x.paid !== null), on = paid.filter((x) => led.some((y) => y.s === x.s && y.at === x.at && y.v === x.paid)), miss = paid.filter((x) => !led.some((y) => y.s === x.s));
        ok(miss.length === 1 && on.length === paid.length - 1, tag + ': one paid bill off the ledger, the rest on it at what was paid');
        const extra = led.filter((y) => !meds.some((x) => x.s === y.s)), un = extra.filter((y) => /: (routine eye exam|skin rash|annual physical|flu shot|dental cleaning)$/.test(y.s)), rx = extra.filter((y) => /^Harbor Pharmacy: prescription, /.test(y.s));
        ok(un.length === 1 && rx.length <= 1 && extra.length === 1 + rx.length && (!rx.length || dd(rx[0].at) >= dd(dol)), tag + ': one claim that isn\'t the accident care, and maybe a prescription for the injuries');
        ok(a[0] === c2(paid.reduce((x, y) => x + y.paid, 0)), tag + ': what the plan paid, from the Meds tab');
        const s2 = sc.steps[1], right = s2.options.find((o) => o.ok);
        ok(s2.asListed && s2.options.length === meds.length && right.a === `${miss[0].s} (${miss[0].at})` && /send an Abundance Letter with the medical bill/.test(right.fb), tag + ': the paid bill missing from the lien: an Abundance Letter');
        ok(sc.steps[2].q.startsWith(pend[0].s.split(':')[0] + ' billed ' + plan + ' correctly') && sc.steps[2].q.includes(pend[0].sent[2]) && /^Allow more time/.test(sc.steps[2].options.find((o) => o.ok).a), tag + ': the bill still processing: more time');
        const L = c2(led.reduce((x, y) => x + y.v, 0)), before = dd(un[0].at) < dd(dol);
        ok(a[3] === c2(L - un[0].v + miss[0].paid) && a[3] === c2(a[0] + (rx.length ? rx[0].v : 0)), tag + ': the lien put right, a prescription for the injuries kept');
        ok(sc.steps[3].fb.includes(before ? "it's before the accident" : "it isn't John's accident care") && /it stays/.test(sc.steps[3].fb) === !!rx.length, tag + ': why it comes off, and the prescription stays');
        ok(sc.steps[0].slips.some(([v]) => v === c2(meds.reduce((x, y) => x + y.billed, 0))) && sc.steps[3].slips.some(([v]) => v === L), tag + ': 🔎 what was billed, and the lien as asserted');
        ok(['hs-essentials#38', 'hs-essentials#39', 'hs-essentials#39', 'hs-essentials#40'].every((x, j) => sc.steps[j].src === x), tag + ': each step names its slide');
        mt.rx += rx.length; mt.before += before ? 1 : 0; }
      // 🔍 the Closing Statement: every line against its paper, exactly one off (the one the papers set up), the fix and the net
      if (k === 'closing') { const S = amts(b.find((l) => /^Settlement release/.test(l)))[0], third = /fee 33⅓% of/.test(b.find((l) => /^Retainer/.test(l))), fee = c2(third ? S / 3 : S * 0.4);
        const iC = b.findIndex((l) => /^Case costs ledger/.test(l)), iN = b.findIndex((l) => /^CMS note/.test(l)), C = c2(b.slice(iC + 1, iN).reduce((x, l) => x + amts(l)[0], 0)), V = amts(b[iN])[0];
        const L = amts(b.find((l) => /^Final lien letter/.test(l)))[0], B0 = amts(b.find((l) => /^Bill, /.test(l)))[0], B1 = amts(b.find((l) => /^Updated bill, /.test(l)))[0], P2 = amts(b.find((l) => /^Payoff letter, /.test(l)))[0];
        const iS = b.findIndex((l) => /^Closing Statement/.test(l)), rows = b.slice(iS + 1).map((l) => l.replace(/^· /, '').split(' · ')), of = (r) => amts(r[1])[0], iL = rows.findIndex((r) => /, final lien$/.test(r[0]));
        const dFee = of(rows.find((r) => r[0] === 'Attorney fee')), dCosts = rows.filter((r) => /^Case cost, /.test(r[0])).map(of), dC = c2(dCosts.reduce((x, y) => x + y, 0)), dL = of(rows[iL]), dP1 = of(rows[iL + 1]), dP2 = of(rows[iL + 2]), dNet = of(rows[rows.length - 1]);
        const off = { fee: dFee !== fee, costs: dC !== C, lien: dL !== L, old: dP1 !== B1, typo: dP2 !== P2 }, err = Object.keys(off).filter((x) => off[x]), net = c2(S - fee - C - L - B1 - P2);
        ok(err.length === 1, tag + ': exactly one line off its paper: ' + err); errs[err[0]] = (errs[err[0]] || 0) + 1;
        ok(of(rows[0]) === S && rows[rows.length - 1][0] === "John Doe's net" && c2(S - dFee - dC - dL - dP1 - dP2) === dNet, tag + ': the statement adds up from its own lines');
        ok({ fee: dFee === c2(third ? S * 0.4 : S / 3), costs: dCosts.length === 4, lien: dL === V && V !== L, old: dP1 === B0 && B1 < B0, typo: money(dP2).length === money(P2).length && [...money(dP2)].sort().join('') === [...money(P2)].sort().join('') }[err[0]], tag + ': the error is the one the papers set up (' + err + ')');
        const q1 = sc.steps[0], right = q1.options.filter((o) => o.ok);
        ok(q1.asListed && q1.options.length === 7 && right.length === 1 && /^Right\. /.test(right[0].fb) && q1.options.filter((o) => !o.ok).every((o) => /^That line matches its paper|^The net adds up/.test(o.fb)), tag + ': seven lines in the statement\'s order, one wrong, the rest matching their papers');
        ok(a[1] === { fee, costs: C, lien: L, old: B1, typo: P2 }[err[0]] && a[2] === net && net > 0 && sc.steps[2].fb.includes(money(dNet)), tag + ': the right figure, and John\'s net beside the draft\'s');
        ok(/signed by John Doe/.test(b[iS]) === /John signed this Closing Statement/.test(sc.steps[3].q) && sc.steps.every((x) => /^closing-key#\d+$/.test(x.src)), tag + ': signed or not, the last question knows; each step names its slide'); }
    }
    ok(['fee', 'costs', 'lien', 'old', 'typo'].every((x) => errs[x] > 30), 'every kind of Closing Statement error comes up: ' + JSON.stringify(errs));
    ok(capped[0] > 30 && capped[1] > 30, `Medicaid's half and its cap each come up (${capped[0]} half, ${capped[1]} capped)`);
    ok(['liens-key#2', 'lv-essentials#32', 'liens-key#21', 'liens-key#30'].every((x) => lasts[x] > 15), '🧲 every kind of last question comes up: ' + JSON.stringify(lasts));
    ok(mt.rx > 60 && mt.rx < 240 && mt.before > 60 && mt.before < 240, '🔗 a prescription kept, and a claim from before the accident, each come up both ways: ' + JSON.stringify(mt));
    // 🔎 every sim's and Knowledge Check's number steps: slips named, off the answer and off each other (and the portals' with a trainee's own figures)
    const S = CSPractice.sims(); let nSlips = 0;
    Object.entries(S).forEach(([id, sim]) => (sim && sim.scenarios || []).forEach((sc, i) => (sc.steps || []).forEach((s, j) => { if (s.t !== 'number') return; nSlips += (s.slips || []).length; ok(slipsOk(s), `${id} #${i + 1} step ${j + 1}: its slips: ${JSON.stringify(s.slips)}`); })));
    ok(nSlips >= 25, `slips across the sims and checks (${nSlips})`);
    const dm = S.demandStep({ related: 9000, fees: 10000, costs: 1500, settlement: 30000 }); ok(slipsOk(dm) && dm.slips.length === 3 && dm.slips[0][0] === 9000, 'the Final Demand\'s slips: ' + JSON.stringify(dm.slips));
    return { n, bad };
  });
  console.log(`figures: ${fig.n} checks`); assert.deepEqual(fig.bad, [], 'every drill\'s figures add up');

  // 🧮 2) a new trainee's Practice page and the drills
  await practicePage();
  const chips = await p.$$eval('.pxd-chip', (b) => b.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
  assert.ok(chips.some((c) => /^🧮 Number drills/.test(c)) && chips.some((c) => /^🎲 Mixed review/.test(c)), 'both in the Any day row: ' + JSON.stringify(chips));
  assert.ok(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1), 'the Practice page still fits one screen');
  await p.click('.pxd-chip:has-text("Mixed review")'); await p.waitForSelector('#px-win[open] .px-mx-none');
  assert.match(await p.textContent('#px-win .px-mx-none'), /Take Day 1's Knowledge Check first/);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  await p.click('.pxd-chip:has-text("Number drills")'); await p.waitForSelector('#px-win[open] .px-dr-grid');
  const kinds = await p.$$eval('#px-win .px-dr-k', (b) => b.map((x) => ({ k: x.dataset.k, on: !x.disabled, note: x.querySelector('small').textContent })));
  console.log('a new trainee\'s drills:', JSON.stringify(kinds));
  assert.deepEqual(kinds.filter((x) => x.on).map((x) => x.k), ['square', 'liens', 'any'], 'only Day 1\'s drills (and Any) are open');
  assert.ok(kinds.filter((x) => !x.on).every((x) => /^🔒 Opens on Day [2-5]$/.test(x.note)), 'each locked one says the day it opens');
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r5-drills.png' });

  // 🧾 3) a round of Day 1's drill
  await p.click('#px-win .px-dr-k[data-k="square"]'); await p.waitForSelector(`#px-win #px-${D} .px-q`);
  assert.equal((await where(D)).n, 6, 'two cases of three steps');
  const papers = await p.$$eval(`#px-${D} .px-paper`, (x) => x.length); assert.ok(papers >= 2, 'the ledger and the PIP log in the case file');
  assert.match(await p.textContent(`#px-${D} .px-head`), /Case 1 of 2/);
  const brief0 = await p.textContent(`#px-${D} .px-brief`);
  await p.click(`#px-${D} button:has-text("Check")`); await p.waitForSelector(`#px-${D} .px-hint`);
  assert.match(await p.textContent(`#px-${D} .px-hint`), /Enter a number/, 'a figure left empty is said in the step (a toast would sit under the window)');
  const look = []; let slip = null;
  for (let k = 0; ; k++) { const w = await where(D); if (w.at >= w.n) break;
    look.push(await p.textContent(`#px-${D} .px-look .btn`));
    if (k === 1) { assert.ok(w.step.slips && w.step.slips.length, 'the balance names its common mistakes'); slip = w.step.slips[0];
      // 💡 its hint, opened once something's typed: in place, what's typed stays, the figure's in focus again, and it's said
      await p.fill(`#px-${D}-n`, '12'); await p.click(`#px-${D} .px-look .px-clue-b`);
      assert.equal((await p.textContent(`#px-${D} .px-clue`)).trim(), '💡 Hint: ' + w.step.hint, 'the hint, under 📖');
      assert.equal(await p.inputValue(`#px-${D}-n`), '12', 'what was typed stays'); assert.equal(await p.evaluate(() => document.activeElement.id), `px-${D}-n`, 'the figure is in focus again');
      assert.equal(await p.$$eval(`#px-${D} .px-clue-b`, (x) => x.length), 0, 'opened, the button goes');
      await p.waitForFunction((h) => ((document.getElementById('px-live') || {}).textContent || '') === 'Hint: ' + h, w.step.hint);
      if (SHOTS) await p.screenshot({ path: SHOTS + 'r10-hint.png' }); }
    await p.fill(`#px-${D}-n`, String(k === 1 ? slip[0] : w.step.answer)); await p.click(`#px-${D} button:has-text("Check")`);
    if (k === 1) { const fb = await p.textContent(`#px-${D} .px-fb`); assert.ok(fb.includes(w.step.fb), 'a wrong figure shows the math: ' + fb); assert.equal(await p.$$eval(`#px-${D} .px-clue`, (x) => x.length), 1, 'answered, the hint stays with the step');
      assert.ok(fb.includes('🔎 ' + slip[1]), '🔎 a common mistake is named: ' + fb); if (SHOTS) await p.screenshot({ path: SHOTS + 'r5-drill-wrong.png' }); }
    await p.click(`#px-${D} .px-next button`); }
  assert.ok(look.every((t) => /See the slide.*Day 1 · /.test(t.replace(/\s+/g, ' '))), '📖 each sum\'s slide, a Day 1 lesson: ' + JSON.stringify(look.slice(0, 2)));
  await p.waitForSelector(`#px-${D} .px-dr-done`);
  assert.equal(await p.textContent(`#px-${D} .px-dr-done h3`), '🧮 Number drills: 5 of 6 right · 💡 1 with a hint');
  assert.deepEqual(await p.$$eval(`#px-${D} .px-rv b`, (x) => x.map((y) => y.textContent)), ['2/3', '3/3'], 'what\'s right in each case');
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r5-drill-done.png' });
  await p.click(`#px-${D} .px-rvw-open`); await p.waitForSelector(`#px-rvw-${D}[open]`);
  const rv = await p.$$eval(`#px-rvw-${D} .px-rvw-list > li`, (x) => x.map((y) => y.textContent.replace(/\s+/g, ' ')));
  assert.equal(rv.length, 1); assert.ok(rv[0].trim().startsWith('💡 With the hint'), 'the miss says the hint was open'); assert.match(rv[0], /You answered: \$[\d,]+\.\d\d/); assert.match(rv[0], / = \$[\d,]+\.\d\d/); assert.ok(rv[0].includes('🔎 ' + slip[1]), '🔎 and in the review'); assert.ok(!/Something wrong with this question/.test(rv[0]), 'no report form: the figures are drawn fresh');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  assert.equal((await win()).open, true, 'Escape closes the review, not the window');
  await p.click(`#px-${D} .px-go-b`); await p.waitForSelector('#px-lesson[open]'); await p.waitForTimeout(500);
  assert.ok(await p.evaluate(() => document.querySelector('#px-lesson img').naturalWidth > 0), 'the lesson behind the miss shows its slide');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  assert.equal((await win()).open, true, 'and closing it leaves the window open');
  await p.click(`#px-${D} button:has-text("New figures")`); await p.waitForSelector(`#px-${D} .px-q`);
  assert.equal((await where(D)).at, 0, 'New figures deals a new round');
  assert.notEqual(await p.textContent(`#px-${D} .px-brief`), brief0, 'on new figures');

  // 💾 4) progress.drills, after a reload; every drill opens on its day, its slides taught that day
  const saved1 = await p.evaluate(() => state.progress.drills);
  assert.equal(saved1.runs, 1); assert.deepEqual(saved1.last, [5, 6, 1]); assert.deepEqual(saved1.types, { square: [5, 6, 1] }); assert.equal(saved1.hints, 1, '💡 the hints opened, in all');
  await p.waitForTimeout(1500); await p.reload(); await p.waitForSelector('#app main'); await p.waitForFunction(() => window.state && state.progress && state.progress.drills);
  assert.deepEqual(await p.evaluate(() => state.progress.drills.types), { square: [5, 6, 1] }, 'kept on the account');
  await p.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); });
  await practicePage(); await p.click('.pxd-chip:has-text("Number drills")'); await p.waitForSelector('#px-win[open] .px-dr-grid');
  assert.match(await p.textContent('#px-win .px-dr-k[data-k="square"] small'), /5 of 6 right so far/);
  const all = await p.evaluate(() => CSPractice.kinds()); assert.ok(all.every((x) => x.open), 'with every day open, every drill is');
  for (const x of all) {
    await p.evaluate((k) => CSPractice.drills(k), x.k); await p.waitForSelector(`#px-${D} .px-q`);
    for (;;) { const w = await where(D); if (w.at >= w.n) break;
      assert.match((await p.textContent(`#px-${D} .px-look .btn`)).replace(/\s+/g, ' '), new RegExp(`See the (slide|guide).*Day ${x.day} · `), `${x.k}: its lessons are taught on Day ${x.day}`);
      if (w.step.t === 'choice') await p.locator(`#px-${D} .px-opt[data-i="${w.step.options.findIndex((o) => o.ok)}"]`).click();
      else if (w.step.t === 'pick') { for (const [i, it] of w.step.items.entries()) if (it.ok) await p.check(`#px-${D}-p${i}`); await p.click(`#px-${D} button:has-text("Check")`); }
      else { await p.fill(`#px-${D}-n`, String(w.step.answer)); await p.click(`#px-${D} button:has-text("Check")`); }
      await p.click(`#px-${D} .px-next button`); }
    assert.match(await p.textContent(`#px-${D} .px-dr-done h3`), /: (\d+) of \1 right$/, x.k + ': all right');
  }
  const saved2 = await p.evaluate(() => state.progress.drills);
  console.log('progress.drills:', JSON.stringify(saved2));
  assert.equal(saved2.runs, 1 + all.length); assert.ok(all.every((x) => Array.isArray(saved2.types[x.k]) && saved2.types[x.k][1] >= 6), 'each drill counted');
  // 🧲 number keys tick the papers; each then says why it is or isn't a lien; a wrong figure that's no common mistake gets no 🔎
  await p.evaluate(() => CSPractice.drills('liens')); await p.waitForSelector(`#px-${D} .px-picks`);
  const items = (await where(D)).step.items, flip = items.map((x, i) => !!x.ok !== (i === 0));
  assert.equal(await p.$$eval(`#px-${D} .px-paper`, (x) => x.length), items.length, 'a paper in the case file for each item');
  await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
  for (const [i, on] of flip.entries()) if (on) await p.keyboard.press(String(i + 1));
  assert.deepEqual(await p.$$eval(`#px-${D} .px-pick input`, (b) => b.map((x) => x.checked)), flip, '⌨️ a number ticks its paper');
  await p.keyboard.press('Enter'); await p.waitForSelector(`#px-${D} .px-next button`);
  assert.deepEqual(await p.$$eval(`#px-${D} ul.px-picks .px-why`, (x) => x.map((y) => y.textContent)), items.map((x) => x.why), 'each paper says why it is or isn\'t a lien');
  assert.match(await p.textContent(`#px-${D} ul.px-picks li:first-child`), /^✗/, 'the one flipped is marked wrong');
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r8-liens.png' });
  await p.click(`#px-${D} .px-next button`);
  for (;;) { const w = await where(D); if (w.at >= w.n) break; const st = w.step;
    if (st.t === 'number' && w.at === 2) { let v = st.answer + 1000; while (st.slips.some(([u]) => Math.abs(u - v) <= 0.02)) v += 7;
      await p.fill(`#px-${D}-n`, String(v)); await p.click(`#px-${D} button:has-text("Check")`);
      const fb = await p.textContent(`#px-${D} .px-fb`); assert.ok(fb.includes(st.fb) && !fb.includes('🔎'), 'no 🔎 for a figure that\'s no common mistake: ' + fb);
      await p.click(`#px-${D} .px-next button`); continue; }
    await answer(D, false); }
  assert.equal(await p.textContent(`#px-${D} .px-dr-done h3`), '🧮 Number drills: 6 of 8 right');
  assert.deepEqual(await p.evaluate(() => state.progress.drills.types.liens), [14, 16], 'kept with the liens drill');
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);

  // 🎲 5) the mixed review: Day 1's and Day 2's checks taken, with misses
  const MISS = { 'd1-check': [0, 3, 7], 'd2-check': [1, 4] };
  for (const [kc, wrong] of Object.entries(MISS)) { await open(kc); await p.click(`#px-${kc} .px-kc-intro button.btn-primary`); await finishRound(kc, (n) => wrong.includes(n)); }
  const missed = await p.evaluate(() => ['d1-check', 'd2-check'].map((id) => state.progress.practice[id].missed.length)); assert.deepEqual(missed, [3, 2]);
  await practicePage();
  assert.match(await p.textContent('.pxr-sum'), /^5 questions still to get right/);
  await p.click('.pxd-chip:has-text("Mixed review")'); await p.waitForSelector(`#px-win[open] #px-${M} .px-kc-intro`);
  const intro = (await p.textContent(`#px-${M} .px-kc-intro`)).replace(/\s+/g, ' ');
  console.log('mix:', intro.slice(0, 200)); assert.match(intro, /^10 questions from your Knowledge Checks for Day 1 and Day 2, in a new mix, with the 5 you've still to get right\./);
  const plan = await p.evaluate(() => CSPractice.where('cs-mix').n);
  assert.equal(plan, 10);
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r5-mix.png' });
  await p.click(`#px-${M} .px-kc-intro .btn-primary`); await p.waitForSelector(`#px-${M} .px-q`);
  let from = new Set(), nMiss = 0, keyed = 0, wrongOne = false, reported = null;
  for (;;) { const w = await where(M); if (w.at >= w.n) break; const st = w.step;
    from.add(st.from); if (st.miss) nMiss++;
    assert.match(await p.textContent(`#px-${M} .px-kc-task`), new RegExp(`from Day ${st.fromDay}'s Knowledge Check`), 'each question says where it\'s from');
    if (st.t === 'choice' && !keyed) {   // ⌨️ a number picks the answer, Enter goes on
      const right = st.options.findIndex((o) => o.ok), key = await p.getAttribute(`#px-${M} .px-opt[data-i="${right}"]`, 'data-k');
      await p.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
      await p.keyboard.press(key); await p.waitForSelector(`#px-${M} .px-next button`);
      await p.keyboard.press('Enter'); await p.waitForFunction((at) => CSPractice.where('cs-mix').at === at + 1, w.at); keyed++; continue; }
    const wrong = !st.miss && !wrongOne && st.t === 'choice'; if (wrong) wrongOne = true;
    await answer(M, wrong);
  }
  assert.ok(keyed, 'a question answered with the keys'); assert.equal(nMiss, 5, 'the five misses are in it'); assert.ok(wrongOne, 'one missed on purpose');
  assert.deepEqual([...from].sort(), ['d1-check', 'd2-check'], 'only the checks taken');
  await p.waitForSelector(`#px-${M} .px-done`);
  assert.equal(await p.textContent(`#px-${M} .px-done h3`), '🎲 Mixed review: 9 of 10 right');
  assert.match(await p.textContent(`#px-${M} .px-done-prog`), /5 of 5 you'd missed on a check are now right/);
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r5-mix-done.png' });
  // (the review: the one missed, reported against its own check; keys don't answer under it)
  await p.click(`#px-${M} .px-rvw-open`); await p.waitForSelector(`#px-rvw-${M}[open]`);
  const rq = await p.$eval(`#px-rvw-${M} .px-rvw-q`, (x) => x.textContent);
  await p.click(`#px-rvw-${M} .px-rep summary`); await p.check(`#px-rvw-${M} .px-rep input[value="unclear"]`); await p.click(`#px-rvw-${M} .px-rep button`);
  await p.waitForSelector(`#px-rvw-${M} .px-rep-sent`);
  reported = await p.evaluate(() => state.progress.reports.slice(-1)[0]);
  assert.ok(['d1-check', 'd2-check'].includes(reported.m) && reported.q.includes(rq.trim().slice(0, 30)), 'reported against its own check: ' + JSON.stringify(reported));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  const ticks = await p.evaluate(() => ['d1-check', 'd2-check'].map((id) => (state.progress.practice[id].practiced || []).length));
  assert.deepEqual(ticks, [3, 2], 'each miss answered right is ticked off on its own check');
  const mx = await p.evaluate(() => state.progress.mix); console.log('progress.mix:', JSON.stringify(mx));
  assert.equal(mx.runs, 1); assert.deepEqual(mx.last, [9, 10]); assert.equal(mx.fixed, 5);
  await p.click('#px-win .px-rvw-h .px-rvw-x:has-text("Close")'); await p.waitForTimeout(500);
  assert.match(await p.textContent('.pxr-sum'), /^✓ Every miss is now right in practice/, '🔁 none left to get right once the window closes');
  await p.click('.pxr-strip'); await p.waitForSelector('#px-hub[open] .pxr-mix');
  await p.click('#px-hub .pxr-mix .btn'); await p.waitForSelector(`#px-win[open] #px-${M} .px-kc-intro`);
  assert.equal(await p.evaluate(() => document.getElementById('px-hub').open), false, 'from 🔁 Go over what you missed, a new mix in its place');
  assert.match(await p.textContent(`#px-${M} .px-kc-intro`), /^\s*10 questions/);
  await p.keyboard.press('Escape'); await p.waitForTimeout(1500);   // (saved a moment later)

  // 🗓 5b) second looks: the five put right today aren't ready yet; two days on, they are
  assert.equal(await p.evaluate(() => CSPractice.looks()), 0, 'a miss put right today is not ready for a second look');
  assert.doesNotMatch(await p.textContent('.pxr-sum'), /second look/);
  const two = await p.evaluate(() => { const t = new Date(Date.now() - 2 * 864e5).toISOString(), pr = Object.assign({}, state.progress.practice);
    ['d1-check', 'd2-check'].forEach((id) => { const x = pr[id], at = {}; Object.keys(x.fixedAt || {}).forEach((k) => { at[k] = t; }); pr[id] = Object.assign({}, x, { fixedAt: at }); });
    state.progress.practice = pr; saveProgress(true); return ['d1-check', 'd2-check'].map((id) => Object.keys(pr[id].fixedAt).length); });
  assert.deepEqual(two, [3, 2], 'each miss put right has its date');
  await practicePage();
  assert.equal(await p.textContent('.pxr-sum'), '✓ Every miss is now right in practice · 🗓 5 ready for a second look');
  assert.match((await p.textContent('.pxd-chip:has-text("Mixed review")')).replace(/\s+/g, ' '), /🎲 Mixed review 🗓 5 second looks/, 'the chip says so');
  await p.click('.pxr-strip'); await p.waitForSelector('#px-hub[open]');
  const hubRows = await p.$$eval('#px-hub .pxr-n', (x) => x.map((y) => y.textContent.replace(/\s+/g, ' ').trim()));
  console.log('hub:', JSON.stringify(hubRows)); assert.deepEqual(hubRows.map((t) => /🗓 (\d) ready for a second look/.exec(t)[1]).sort(), ['2', '3']);
  assert.match(await p.textContent('#px-hub .pxr-mix span'), /then your 🗓 second looks/);
  await p.click('#px-hub .pxr-mix .btn'); await p.waitForSelector(`#px-win[open] #px-${M} .px-kc-intro`);
  const intro2 = (await p.textContent(`#px-${M} .px-kc-intro`)).replace(/\s+/g, ' ');
  console.log('mix 2:', intro2.slice(0, 260)); assert.match(intro2, /^10 questions from your Knowledge Checks for Day 1 and Day 2, in a new mix, with 5 for a second look\. Not graded: your check results stay as they are\. 🗓 A second look is a miss you put right a day or more ago/);
  await p.click(`#px-${M} .px-kc-intro .btn-primary`); await p.waitForSelector(`#px-${M} .px-q`);
  let looks = 0, missedLook = null;
  for (;;) { const w = await where(M); if (w.at >= w.n) break; const st = w.step;
    assert.equal(/🗓 Second look/.test(await p.textContent(`#px-${M} .px-kc-task`)), !!st.look, 'a second look says so, and only a second look');
    assert.ok(!st.miss, 'nothing left to get right, so no misses in this mix');
    if (st.look) looks++;
    const wrong = !!st.look && !missedLook && st.t === 'choice'; if (wrong) missedLook = st;
    await answer(M, wrong);
  }
  assert.equal(looks, 5, 'the five second looks are in it'); assert.ok(missedLook, 'one second look missed on purpose');
  await p.waitForSelector(`#px-${M} .px-done`);
  assert.equal(await p.textContent(`#px-${M} .px-done h3`), '🎲 Mixed review: 9 of 10 right');
  assert.equal((await p.textContent(`#px-${M} .px-done-look`)).replace(/\s+/g, ' ').trim(), '🗓 4 of 5 second looks right again: kept · one goes back on your list to get right');
  if (SHOTS) await p.screenshot({ path: SHOTS + 'r6-look-done.png' });
  const after = await p.evaluate(() => ['d1-check', 'd2-check'].map((id) => { const x = state.progress.practice[id]; return { practiced: (x.practiced || []).length, looked: (x.looked || []).length, dated: Object.keys(x.fixedAt || {}).length }; }));
  console.log('after the second looks:', JSON.stringify(after));
  assert.equal(after.reduce((a, x) => a + x.looked, 0), 4, 'four kept'); assert.equal(after.reduce((a, x) => a + x.practiced, 0), 4, 'the one missed is back on the list');
  assert.ok(after.every((x) => x.dated === x.practiced), 'its date goes with it');
  const mx2 = await p.evaluate(() => state.progress.mix); console.log('progress.mix:', JSON.stringify(mx2));
  assert.equal(mx2.runs, 2); assert.equal(mx2.fixed, 5); assert.equal(mx2.looks, 5); assert.equal(mx2.kept, 4);
  await p.click('#px-win .px-rvw-h .px-rvw-x:has-text("Close")'); await p.waitForTimeout(500);
  assert.equal(await p.textContent('.pxr-sum'), '1 question still to get right · 2 activities', '🔁 the second look missed is back to get right, and none is ready');
  assert.equal(await p.evaluate(() => CSPractice.looks()), 0);
  await p.waitForTimeout(1500);   // (saved a moment later)

  // 📊 6) the trainer
  const a = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  a.on('pageerror', (e) => errors.push('admin: ' + e.message));
  await a.goto(BASE); await a.waitForSelector('#gate-apass'); await a.fill('#gate-apass', 'ci-admin'); await a.click('#gate-box .go'); await a.waitForSelector('.day-card');
  await a.click('.nav button:has-text("Admin")'); await a.waitForTimeout(1000);
  await a.evaluate(() => LSHAdmin.go('score'));
  await a.click('.eash-sub-b:has-text("Checks & Simulations")'); await a.waitForTimeout(300);
  await a.evaluate((b) => LSHAdmin.batch(b), BATCH); await a.waitForSelector('.eash-kc-dr');
  const card = await a.evaluate(() => { const c = document.querySelector('.eash-kc-dr'); return { stats: [...c.querySelectorAll('.eash-kc-stats > span')].map((s) => s.textContent), rows: [...c.querySelectorAll('.eash-kc-drl li')].map((l) => ({ k: l.dataset.k, t: l.textContent.replace(/\s+/g, ' ').trim() })) }; });
  console.log('trainer sees:', JSON.stringify(card));
  assert.deepEqual(card.stats, ['Drilled 1 of 1', `Drill rounds ${2 + all.length}`, '💡 Hints opened 1', 'Mixed reviews 2 by 1', 'Misses put right in a mix 5', 'Second looks kept 4 of 5']);
  const sq = card.rows.find((r) => r.k === 'square'); assert.match(sq.t, /^\d+% 🧾 Square a lien ledger Day 1 lesson · \d+ of \d+ right · 💡 1 with a hint · 1 trainee$/);
  assert.match(card.rows.find((r) => r.k === 'medicare').t, /^100% 🏛 Medicare's final demand Day 3 lesson · 6 of 6 right · 1 trainee$/);
  assert.match(card.rows.find((r) => r.k === 'medicaid').t, /^100% 🏥 Medicaid's recovery formula Day 3 lesson · 8 of 8 right · 1 trainee$/);
  assert.match(card.rows.find((r) => r.k === 'closing').t, /^100% 🔍 Check the Closing Statement Day 5 lesson · 8 of 8 right · 1 trainee$/);
  assert.match(card.rows.find((r) => r.k === 'liens').t, /^88% 🧲 Liens or debts\? Day 1 lesson · 14 of 16 right · 1 trainee$/);
  assert.match(card.rows.find((r) => r.k === 'match').t, /^100% 🔗 Match the lien to the bills Day 2 lesson · 8 of 8 right · 1 trainee$/);
  assert.equal(card.rows.length, all.length, 'each drill has its row');
  await a.evaluate(() => document.querySelector('.eash-kc-dr').scrollIntoView({ block: 'center' })); if (SHOTS) await a.screenshot({ path: SHOTS + 'r5-admin.png' });
  const id = await a.evaluate((last) => (state.admin.rows.find((r) => String(r.name || '').includes(last)) || {}).id, LAST);
  await a.evaluate((id) => showAnswers(id), id); await a.waitForTimeout(800);
  const lines = await a.evaluate(() => [...document.querySelectorAll('.topic-list > li')].map((x) => x.textContent.replace(/\s+/g, ' ')).filter((t) => /^(🧮|🎲)/.test(t)));
  console.log('answers tab:', JSON.stringify(lines));
  assert.match(lines[0] || '', new RegExp(`^🧮 Number drills \\(not graded\\): ${2 + all.length} rounds · last round 6 of 8 right · 💡 1 hint opened in all · Square a lien ledger: \\d+ of \\d+ right \\(💡 1 with a hint\\) · Liens or debts\\? 14 of 16 right`));
  assert.equal(lines[1], '🎲 Mixed reviews (not graded): 2 · last round 9 of 10 right · 5 of their check misses put right · 🗓 4 of 5 second looks kept');
  assert.deepEqual(errors, [], 'no page errors');
  await browser.close(); console.log('OK');
})().catch((e) => { console.error(e); process.exit(1); });
