// ✍️ A Knowledge Check in progress is kept on the trainee's account: a reload part-way through comes back on the same
// question, with the answers given so far and the score so far (it used to start over at question 1).
// Usage: node .github/scripts/kc-resume.cjs http://localhost:8787/   (server.mjs with PORTAL_SSO_SECRET=ci-portal)
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const ID = 'd1-check';

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.route(/canva\.com|fonts\.googleapis|fonts\.gstatic/, (r) => r.fulfill({ status: 200, body: '' }));
  const p = await ctx.newPage();
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Rhea', last: 'Resume', b: 'B100926', exp: Date.now() + 300000 })));
  await p.waitForSelector('.day-card');
  const open = () => p.evaluate((id) => openModule(1, id), ID);
  await open(); await p.waitForSelector(`#px-${ID}`);
  await p.click(`#px-${ID} .px-kc-intro button.btn-primary`);
  // answer three questions: the first two right, the third wrong (each its own kind of step, answered through the page)
  for (let k = 0; k < 3; k++) {
    const st = (await p.evaluate((id) => CSPractice.where(id), ID)).step, box = `#px-${ID}`;
    if (st.t === 'choice') { const right = st.options.findIndex((o) => o.ok); await p.locator(`${box} .px-opt[data-i="${k === 2 ? (right + 1) % st.options.length : right}"]`).click(); }
    else if (st.t === 'number') { await p.fill(`#px-${ID}-n`, String(k === 2 ? st.answer + 1000 : st.answer)); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'pick') { for (const [i, x] of st.items.entries()) if (!!x.ok !== (k === 2 && i === 0)) await p.check(`#px-${ID}-p${i}`); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'fields') { for (const [i, f] of st.fields.entries()) await p.fill(`#px-${ID}-f${i}`, k === 2 ? 'zzz' : f.answer); await p.click(`${box} button:has-text("Check")`); }
    else if (st.t === 'order') { for (const item of k === 2 ? st.items.slice().reverse() : st.items) await p.locator(`${box} .px-opt`, { hasText: item }).first().click(); }
    if (k < 2) await p.click(`${box} .px-next button`);
  }
  const before = await p.evaluate((id) => ({ w: CSPractice.where(id), score: CSPractice.score(id), count: document.querySelector('.px-kc-count').textContent }), ID);
  assert.equal(before.w.at, 2, 'on the third question'); assert.ok(before.score < 100, 'the third answered wrong');
  await p.waitForTimeout(1200);   // (saved a moment after the answer)
  await p.reload(); await p.waitForSelector('#app main');
  await open(); await p.waitForSelector(`#px-${ID}`);
  const after = await p.evaluate((id) => ({ w: CSPractice.where(id), score: CSPractice.score(id), count: document.querySelector('.px-kc-count') && document.querySelector('.px-kc-count').textContent, fb: !!document.querySelector(`#px-${id} .px-fb, #px-${id} .px-opt.bad, #px-${id} ul.px-picks li.bad, #px-${id} .px-order li.bad`) }), ID);
  assert.equal(after.w.at, 2, 'after a reload: back on the third question, not question 1');
  assert.ok(after.w.started, 'still started');
  assert.equal(after.score, before.score, 'the score so far is kept');
  assert.equal(after.count, before.count, 'the answered count is kept');
  assert.ok(after.fb, "the third question's answer and its feedback are kept");
  // finished, the saved run is cleared: the check opens on its result, and Try again starts over at question 1
  await p.click(`#px-${ID} .px-next button`);
  for (;;) { const w = await p.evaluate((id) => CSPractice.where(id), ID); if (w.at >= w.n) break;
    await p.evaluate((id) => { const st = CSPractice.where(id).step; if(st.t === 'choice') CSPractice.choose(id, st.options.findIndex((o) => o.ok)); else if(st.t === 'number'){ document.getElementById(`px-${id}-n`).value = String(st.answer); CSPractice.checkNumber(id); } else if(st.t === 'pick'){ st.items.forEach((x, i) => { document.getElementById(`px-${id}-p${i}`).checked = !!x.ok; }); CSPractice.checkPick(id); } else if(st.t === 'fields'){ st.fields.forEach((f, i) => { document.getElementById(`px-${id}-f${i}`).value = f.answer; }); CSPractice.checkFields(id); } else if(st.t === 'order'){ st.items.forEach((_, i) => CSPractice.pick(id, i)); } CSPractice.next(id); }, ID); }
  await p.waitForTimeout(1200);
  assert.ok(await p.evaluate((id) => !((state.progress.inProgress || {})[id]), ID), 'a finished check leaves no run in progress');
  await p.reload(); await p.waitForSelector('#app main'); await open(); await p.waitForSelector(`#px-${ID}`);
  assert.ok(await p.evaluate((id) => !!state.progress.practice[id], ID), 'the result is saved');
  assert.equal((await p.evaluate((id) => CSPractice.where(id), ID)).at, 0, 'a new attempt starts at question 1');
  assert.deepEqual(errors, [], 'no page errors');
  await browser.close();
  console.log('OK: a Knowledge Check in progress survives a reload, on the same question with its answers and score.');
})().catch((e) => { console.error(e); process.exit(1); });
