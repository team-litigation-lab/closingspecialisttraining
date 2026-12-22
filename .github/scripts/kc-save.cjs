// 💾 A Knowledge Check result is saved the moment it is graded: a reload right after (0.3 s) or ⎋ Sign out right after
// (0.2 s) keeps it, and signing out saves what is still waiting before the sign-in is cleared (no 401 on the way out).
// Usage: node .github/scripts/kc-save.cjs http://localhost:8787/   (server.mjs with PORTAL_SSO_SECRET=ci-portal)
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  // plays a Knowledge Check through (every answer right) and returns as the result is graded
  const play = (p, id) => p.evaluate((id) => { openModule(dayOfModule(id), id); CSPractice.start(id);
    for(;;){ const w = CSPractice.where(id); if(w.at >= w.n) break; const st = w.step;
      if(st.t === 'choice') CSPractice.choose(id, st.options.findIndex((o) => o.ok));
      else if(st.t === 'number'){ document.getElementById(`px-${id}-n`).value = String(st.answer); CSPractice.checkNumber(id); }
      else if(st.t === 'pick'){ st.items.forEach((x, i) => { document.getElementById(`px-${id}-p${i}`).checked = !!x.ok; }); CSPractice.checkPick(id); }
      else if(st.t === 'fields'){ st.fields.forEach((f, i) => { document.getElementById(`px-${id}-f${i}`).value = f.answer; }); CSPractice.checkFields(id); }
      else if(st.t === 'order') st.items.forEach((_, i) => CSPractice.pick(id, i));
      CSPractice.next(id); } }, id);
  const session = async (first, last) => {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    await ctx.route(/canva\.com|fonts\.googleapis|fonts\.gstatic/, (r) => r.fulfill({ status: 200, body: '' }));
    const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
    const denied = []; p.on('response', (r) => { if (/\/api\/storage\/set/.test(r.url()) && r.status() === 401) denied.push(r.url()); });
    await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first, last, b: 'B100926', exp: Date.now() + 300000 })));
    await p.waitForSelector('.day-card');
    return { ctx, p, denied };
  };
  const savedBest = async (first, last, id) => { const s = await session(first, last); const v = await s.p.evaluate((id) => ((state.progress.practice || {})[id] || {}).best, id); await s.ctx.close(); return v; };

  // 1) reload 0.3 s after the result
  { const s = await session('Quinn', 'Reload'); await play(s.p, 'd1-check'); await s.p.waitForTimeout(300); await s.p.reload(); await s.p.waitForSelector('#app main');
    await s.p.waitForTimeout(300); await s.ctx.close();
    assert.equal(await savedBest('Quinn', 'Reload', 'd1-check'), 100, 'a reload right after the result keeps it'); }

  // 2) ⎋ Sign out 0.2 s after the result
  { const s = await session('Sam', 'Signout'); await play(s.p, 'd1-check'); await s.p.waitForTimeout(200);
    await s.p.click('.nav-signout'); await s.p.waitForTimeout(1500);
    assert.deepEqual(s.denied, [], 'nothing is sent after the sign-in is cleared (no 401)');
    assert.equal(await s.p.evaluate(() => state.traineeId), '', 'signed out');
    await s.ctx.close();
    assert.equal(await savedBest('Sam', 'Signout', 'd1-check'), 100, 'Sign out right after the result keeps it'); }

  // 3) work still waiting (an answer typed a moment ago) is saved by ⎋ Sign out too
  { const s = await session('Tess', 'Typing');
    await s.p.evaluate(() => { saveAnswer('d4-questions', 0, 'An answer typed just before signing out.'); });
    await s.p.click('.nav-signout'); await s.p.waitForTimeout(1500);
    assert.deepEqual(s.denied, [], 'no 401 on the way out'); await s.ctx.close();
    const t = await session('Tess', 'Typing'); const a = await t.p.evaluate(() => ((state.progress.answers || {})['d4-questions'] || [])[0]); await t.ctx.close();
    assert.equal(a, 'An answer typed just before signing out.', 'Sign out saves what was still waiting'); }

  assert.deepEqual(errors, [], 'no page errors');
  await browser.close();
  console.log('OK: a Knowledge Check result survives a reload or Sign out right after it, and Sign out saves first.');
})().catch((e) => { console.error(e); process.exit(1); });
