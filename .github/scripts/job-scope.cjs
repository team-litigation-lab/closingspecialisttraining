// 🧰 A day's job is graded on its own day's e-mails: a later day's refusal (Accounting turning away a Day 5 disbursement
// request, a provider's billing turning away a Day 4 Reduction Request) never lowers Day 1's "every e-mail routes the
// first time" step, or the score kept on Day 1's practice record. A Day 1 request that bounced still costs it.
// Usage: node .github/scripts/job-scope.cjs http://localhost:8787/   (server.mjs with PORTAL_SSO_SECRET=ci-portal)
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.route(/canva\.com|fonts\.googleapis|fonts\.gstatic/, (r) => r.fulfill({ status: 200, body: '' }));
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Jo', last: 'Scope', b: 'B100926', exp: Date.now() + 300000 })));
  await p.waitForSelector('.day-card');
  const r = await p.evaluate(() => {
    state.progress.desk = { cases: {} }; state.progress.practice = {};
    const mods = COURSE.days.flatMap((d) => d.modules).filter((m) => CSJobs.has(m)), by = (sim) => mods.find((m) => m.sim === sim);
    const steps = (sim) => CSJobs.result(by(sim)).steps.map((s) => Math.round(s.g * 1000) / 1000);
    const x = LNDesk.job(), w = x.w, c = x.c, lf = `${c.client.last}, ${c.client.first}`, acct = ((window.LN_FIRM || {}).accounting || {}).email || 'accounting@lshlawfirm.example';
    // Day 1: every lien holder and provider e-mailed (name and DOL), every balance verified
    c.payees.forEach((q, i) => { w.mail.push({ id: 'o' + i, dir: 'out', to: q.email, subject: `${c.client.first} ${c.client.last} - ${q.name} - Request for Lien Verification`, body: `${c.client.first} ${c.client.last} DOL ${c.dol}` }); w.got.verified = w.got.verified || {}; w.got.verified[q.id] = true; });
    const out = { d1: [steps('lv1-sim'), steps('lv')] };
    // Day 1's job submitted at 100: its practice record
    const lv1 = by('lv1-sim'); CSJobs.sync(); state.progress.practice[lv1.id] = Object.assign({}, state.progress.practice[lv1.id], { submitted: true, runs: 1, review: { score: CSJobs.score(lv1) } });
    out.last0 = state.progress.practice[lv1.id].last;
    // Day 5: Accounting turns a disbursement request away (subject line)
    w.mail.push({ id: 'a1', dir: 'out', to: acct, subject: 'disbursement', body: lf, att: [] });
    w.mail.push({ id: 'a2', dir: 'in', from: 'Accounting Department', fromEmail: acct, subject: 'RE: disbursement', body: 'Hi,\n\nAccounting routes disbursement requests by subject line. Please resend with the subject:\n\nDisbursement Request | ' + lf });
    // Day 4: a provider's billing turns a Reduction Request away (subject line, and no client name)
    const p0 = c.payees[0];
    w.mail.push({ id: 'r1', dir: 'out', to: p0.email, subject: 'reduction', body: 'please reduce', att: [{ kind: 'rr', ref: p0.id, name: 'MED - Reduction Request' }] });
    w.mail.push({ id: 'r2', dir: 'in', fromEmail: p0.email, subject: 'RE: reduction', body: 'Good day,\n\nWe were unable to locate this account.' });
    w.mail.push({ id: 'r3', dir: 'in', fromEmail: p0.email, subject: 'RE: reduction', body: 'Good day,\n\nOur billing team routes reduction requests by subject line.' });
    out.later = [steps('lv1-sim'), steps('lv')];
    CSJobs.sync(); out.last1 = state.progress.practice[lv1.id].last;
    // a Day 1 request that bounced still costs the routing step
    w.mail.push({ id: 'b1', dir: 'out', to: p0.email, subject: 'balance', body: 'current balance please' });
    w.mail.push({ id: 'b2', dir: 'in', fromEmail: p0.email, subject: 'RE: balance', body: 'We were unable to locate this account.' });
    out.bounce = [steps('lv1-sim'), steps('lv')];
    return out;
  });
  assert.deepEqual(r.d1[0], [1, 1], 'Day 1: every lien holder e-mailed, every e-mail routed the first time');
  assert.equal(r.d1[1][r.d1[1].length - 1], 1, 'the LV job: every e-mail routed the first time');
  assert.deepEqual(r.later, r.d1, `later days' refusals leave Day 1's jobs as they were (${JSON.stringify(r.later)})`);
  assert.equal(r.last1, r.last0, `Day 1's practice record keeps its score (${r.last0} → ${r.last1})`);
  assert.ok(r.bounce[0][1] < 1 && r.bounce[1][r.bounce[1].length - 1] < 1, 'a Day 1 request that bounced still costs the routing step');
  await p.waitForTimeout(800);
  assert.deepEqual(errors, [], 'no page errors');
  await browser.close();
  console.log("OK: later days' e-mails never change an earlier day's job steps.");
})().catch((e) => { console.error(e); process.exit(1); });
