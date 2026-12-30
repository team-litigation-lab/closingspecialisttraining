// 🧮 The Settlement & Liens figures and the AI quota, straight from the code (no browser), from the QA crawl:
//   6. MediTrak™'s "estimate the Final Demand", on every case: the method the lesson teaches (the share rounded to a
//      percentage with two decimals) and Medicare's own letter are both right, and the feedback's arithmetic is true;
//  10. every insured health plan's reduction floor is amount × (1 − (fee + costs) ÷ gross) (Day 2's pro-rata method), and
//      Medicare's is the course's method (the share to four places);
//   9. no PIP log pays more than its PIP limit; worker.js counts a trainee's daily AI reviews only for reviews that came
//      back (not a failed call, not "Nothing written").
// Usage: node .github/scripts/liens-data.cjs   (run from the repository root)
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const ROOT = process.cwd();
const load = (ctx, f) => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
const failed = [];
async function section(name, fn) {
  try { await fn(); console.log(`  ✓ ${name}`); }
  catch (e) { failed.push(name); console.log(`  ✗ ${name}\n      ${String(e && e.message || e).split('\n').slice(0, 4).join('\n      ')}`); }
}
const cents = (s) => Number(String(s).replace(/[$,]/g, ''));

(async () => {
  const win = {}; const ctx = vm.createContext({ window: win, console }); win.window = win;
  load(ctx, 'js/ln-desk-cases.js');
  const CASES = win.LN_CASES;

  await section('6. MediTrak: the Final Demand estimate, on every case', async () => {
    let current = null;
    const w2 = { LNDesk: { caseOf: () => current } }; w2.window = w2; const c2 = vm.createContext({ window: w2, console });
    load(c2, 'js/portal-practice.js');
    const P = w2.CS_PRACTICE;
    for (const c of [null].concat(CASES)) {
      current = c; const label = c ? c.id : 'the built-in file';
      const sim = c ? P['portal-medicare'] : (w2.LNDesk = null, P['portal-medicare']); w2.LNDesk = { caseOf: () => current };
      const steps = sim.scenarios.flatMap((s) => s.steps);
      const st = steps.find((s) => s.t === 'number' && /estimate the Final Demand/.test(s.q));
      const brief = sim.scenarios.flatMap((s) => s.brief || []).join('\n');
      const amt = (re) => { const m = re.exec(brief); assert.ok(m, `${label}: ${re} in the brief`); return cents(m[1]); };
      const related = amt(/after the dispute:? (\$[\d,]+\.\d\d)/i), gross = amt(/total settlement:? (\$[\d,]+\.\d\d)/i), fee = amt(/attorney fee[^$]*(\$[\d,]+\.\d\d)/i), costs = amt(/postage · (\$[\d,]+\.\d\d)/);
      const share = Math.round((fee + costs) / gross * 10000) / 10000;
      const taught = Math.round(related * (1 - share) * 100) / 100;
      const letter = cents(/amount due (\$[\d,]+\.\d\d)/.exec(JSON.stringify(steps))[1]);
      assert.ok(Math.abs(taught - st.answer) <= st.tol, `${label}: the taught method ${related} × (1 − ${share}) = ${taught} is marked right (answer ${st.answer} ± ${st.tol})`);
      assert.ok(Math.abs(letter - st.answer) <= st.tol, `${label}: the letter's ${letter} is marked right (answer ${st.answer} ± ${st.tol})`);
      assert.ok(st.tol <= Math.max(0.5, related * 0.0002), `${label}: the tolerance stays small (${st.tol})`);
      // the feedback's own sum: X × (1 − s) = Y
      const m = /(\$[\d,]+\.\d\d) × \(1 − (0\.\d+)\) = (\$[\d,]+\.\d\d)/.exec(st.fb);
      assert.ok(m, `${label}: the feedback shows the multiplication (${st.fb})`);
      const got = cents(m[1]) * (1 - Number(m[2]));
      assert.ok(Math.abs(got - cents(m[3])) < 0.006, `${label}: ${m[1]} × (1 − ${m[2]}) is ${got.toFixed(4)}, not ${m[3]}`);
    }
  });

  await section('10. every insured health plan\'s floor is its pro-rata share: amount × (1 − (fee + costs) ÷ gross), as Day 2 teaches', async () => {
    const r2 = (n) => Math.round(n * 100) / 100, rate = (v) => /⅓|1\/3/.test(String(v)) ? 1 / 3 : parseFloat(String(v)) / 100;
    let n = 0;
    for (const c of CASES) {
      const gross = r2(c.settlements.reduce((s, x) => s + x.amount, 0)), fee = r2(gross * rate(c.fee.pct)), costs = r2(c.costs.reduce((s, x) => s + x.amount, 0));
      for (const p of c.payees) {
        if (!p.lien || !/health subrogation/i.test(p.type) || !p.reduce || p.reduce.floor == null) continue;
        if (/medicare/i.test(p.type)) {   // Medicare: its own formula, worked as the course does (the share to 4 places) or unrounded
          const share = Math.round((fee + costs) / gross * 10000) / 10000, lo = r2(p.amount * (1 - (fee + costs) / gross)), hi = r2(p.amount * (1 - share));
          assert.equal(p.reduce.floor, hi, `${c.id} ${p.id}: Medicare's floor is the course's method, ${hi} (unrounded ${lo})`);
          assert.match(p.reduce.why, new RegExp('\\$' + hi.toLocaleString('en-US', { minimumFractionDigits: 2 }).replace(/\./, '\\.')), `${c.id}: the why shows ${hi}`);
          continue;
        }
        if (/^self-funded/i.test(p.plan || '') || /made-whole/i.test(p.reduce.why || '')) continue;   // a plan document that overrides the common fund, or made-whole
        const want = r2(p.amount * (1 - (fee + costs) / gross));
        assert.equal(p.reduce.floor, want, `${c.id} ${p.id}: ${p.amount} × (1 − (${fee} + ${costs}) ÷ ${gross}) = ${want}, not ${p.reduce.floor}`);
        assert.match(p.reduce.why || '', /fee \+ costs/, `${c.id} ${p.id}: the why names (fee + costs) ÷ gross`);
        n++;
      }
    }
    assert.equal(n, 10, `ten insured plans take the pro-rata share (${n})`);
  });

  await section('9a. no PIP log pays more than its limit', async () => {
    for (const c of CASES) if (c.pip) {
      const paid = c.pip.payments.reduce((s, x) => s + x.amount, 0);
      assert.ok(paid <= c.pip.limit + 0.001, `${c.id}: PIP paid $${paid.toFixed(2)} against a $${c.pip.limit} limit`);
      const byPayee = c.payees.reduce((s, p) => s + (p.pip || 0), 0);
      assert.ok(Math.abs(byPayee - paid) < 0.005, `${c.id}: the bills' PIP payments ($${byPayee.toFixed(2)}) match the log ($${paid.toFixed(2)})`);
    }
  });

  await section('9b. the daily AI quota counts only reviews that came back', async () => {
    const worker = (await import(pathToFileURL(path.join(ROOT, 'worker.js')).href)).default;
    const store = new Map();
    const KV = { get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, String(v)); }, delete: async (k) => { store.delete(k); },
      list: async ({ prefix = '' } = {}) => ({ keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }) };
    const env = { LSH_KV: KV, ASSETS: { fetch: async () => new Response('') }, MASTER_ADMIN_PASSWORD: 'ci-admin', PORTAL_SSO_SECRET: 'ci-portal', ANTHROPIC_API_KEY: 'sk-test', ANTHROPIC_BASE_URL: 'http://claude.test' };
    const call = async (p, body, tok) => { const r = await worker.fetch(new Request('http://x' + p, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, tok ? { Authorization: 'Bearer ' + tok } : {}), body: JSON.stringify(body || {}) }), env); return { status: r.status, j: await r.json() }; };
    const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
    let r = await call('/api/auth/portal', { ticket: ticket({ first: 'Quinn', last: 'Quota', b: 'B100926', exp: Date.now() + 300000 }) });
    assert.equal(r.status, 200, JSON.stringify(r.j)); const tok = r.j.token;
    let claudeUp = false; const real = globalThis.fetch, log = console.log; console.log = () => {};   // (the Worker logs each failed call)
    globalThis.fetch = async (url, init) => {
      if (!String(url).startsWith('http://claude.test')) return real(url, init);
      if (!claudeUp) return new Response(JSON.stringify({ type: 'error', error: { type: 'overloaded_error', message: 'Overloaded' } }), { status: 529, headers: { 'Content-Type': 'application/json' } });
      return new Response(JSON.stringify({ id: 'm', type: 'message', role: 'assistant', stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify({ summary: 'ok', items: [{ label: 'E-mail 1', score: 70, good: 'g', fix: '' }] }) }] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    };
    try {
      const body = { sim: 'lv1-sim', title: 'T', ask: 'A', facts: 'F', pieces: [{ label: 'E-mail 1', text: 'Good day, please verify.' }] };
      for (let i = 0; i < 45; i++) { r = await call('/api/ai-review', body, tok); assert.notEqual(r.status, 200, 'the Claude API is down'); assert.notEqual(r.j.code, 'ai-limit', `failed call ${i + 1}: the quota is used up`); }
      for (let i = 0; i < 5; i++) { r = await call('/api/ai-review', { pieces: [] }, tok); assert.equal(r.status, 400); }
      claudeUp = true;
      r = await call('/api/ai-review', body, tok);
      assert.equal(r.status, 200, `a review after 45 failed calls and 5 empty ones still runs (${r.status} ${JSON.stringify(r.j)})`); assert.equal(r.j.score, 70);
      const used = [...store.entries()].filter(([k]) => /aiuse:/.test(k)).map(([, v]) => Number(v));
      assert.deepEqual(used, [1], 'one review counted');
      for (let i = 1; i < 40; i++) { r = await call('/api/ai-review', body, tok); assert.equal(r.status, 200); }
      r = await call('/api/ai-review', body, tok); assert.equal(r.status, 429, 'the 41st review today is refused'); assert.equal(r.j.code, 'ai-limit');
    } finally { globalThis.fetch = real; console.log = log; }
  });

  // ---- the third QA crawl: what the knowledge checks and practice files teach, and the minor's and Texas cases' notes ----
  const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
  await section('QA3 7. a fully insured employer plan is still ERISA: state insurance law governs its reduction (the savings clause)', async () => {
    const t = src('js/cs-checks.js'); assert.doesNotMatch(t, /Fully insured \(non-ERISA\)/); assert.match(t, /fully insured employer plan is still an ERISA plan[^"]*savings clause/);
  });
  await section('QA3 8. the VA: the Office of General Counsel\'s Revenue Law Group, the Request for VA Billing, the ~60-day ledger, 42 U.S.C. § 2651 (Day 1 KC, File D, the call)', async () => {
    for (const f of ['js/cs-checks.js', 'js/cs-practice.js', 'js/cs-calls.js']) { const t = src(f); assert.doesNotMatch(t, /Revenue Office/, `${f}: no "Revenue Office"`); assert.match(t, /Revenue Law Group/, f); assert.match(t, /Request for VA Billing/, f); assert.match(t, /2651/, f); }
    assert.match(src('js/cs-checks.js'), /normally within 60 days/);
  });
  await section('QA3 10. Medicare recovers the amount from whoever received the payment (the attorney included), double damages from the primary plan', async () => {
    const t = src('js/cs-checks.js'); assert.doesNotMatch(t, /double the lien amount from any responsible party, including the law firm/); assert.match(t, /411\.24\(g\)[^"]*double damages[^"]*primary plan/);
  });
  // a case's net, as the Lien Desk reckons it (the reductions at their floors)
  const net = (c) => { const r2 = (n) => Math.round(n * 100) / 100, g = c.settlements.reduce((s, x) => s + x.amount, 0), pct = /⅓/.test(c.fee.pct) ? 1 / 3 : parseFloat(c.fee.pct) / 100;
    const owed = c.payees.reduce((s, p) => { const bal = p.lien ? p.amount : r2(p.lines.reduce((a, l) => a + l.amount, 0) - (p.pip || 0) - (p.health || 0) - (p.adj || 0)); return s + (bal <= 0 ? 0 : p.reduce && p.reduce.floor != null && p.reduce.floor < bal ? p.reduce.floor : bal); }, 0);
    return r2(g - r2(g * pct) - c.costs.reduce((s, x) => s + x.amount, 0) - owed); };
  await section('QA3 11. ortiz: the minor\'s net ($22,522.33, unchanged) is over $15,000: a guardianship of the property unless the order directs a restricted account; the funding needed the court', async () => {
    const c = CASES.find((x) => x.id === 'ortiz'); assert.equal(net(c), 22522.33);
    const t = c.challenges.join(' '); assert.match(t, /\$22,522\.33\) is over \$15,000[\s\S]*744\.301\(2\)[\s\S]*744\.387[\s\S]*restricted depository account[\s\S]*Evergreen[\s\S]*court's approval/);
  });
  await section('QA3 12. thompson: the 40% share is the plan\'s agreement; Texas CPRC § 140.007 caps it at one-third without one (the floor stays $1,828.46)', async () => {
    const u = CASES.find((x) => x.id === 'thompson').payees.find((p) => p.id === 'unity');
    assert.equal(u.reduce.floor, 1828.46); assert.match(u.plan, /agreed in writing[\s\S]*§ 140\.007 caps its fee share at one-third/); assert.match(u.reduce.why, /\$2,036\.46/);
    assert.equal(Math.round((3120 - 3120 / 3 - 3120 * 1395.5 / 100000) * 100) / 100, 2036.46, 'the one-third cap\'s figure');
  });

  if (failed.length) { console.error(`FAILED: ${failed.join('; ')}`); process.exit(1); }
  console.log('OK: MediTrak\'s Final Demand estimate is right both ways on every case, with true feedback; PIP logs stay within their limits; the AI quota counts only reviews that came back.');
})().catch((e) => { console.error(e); process.exit(1); });
