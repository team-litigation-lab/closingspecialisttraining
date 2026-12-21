// ✍️ The AI writing review (worker.js /api/ai-review, js/cs-jobs.js aiReview): a trainee's e-mails for a work order are graded
// for their writing, which counts 20% of the grade. With ANTHROPIC_API_KEY on the Worker, Claude grades them first; the
// Portal's shared AI gateway (AI_GATEWAY_SECRET) answers when Claude can't, or when there is no key. Runs its own copy of the
// site against a stand-in Claude and a stand-in gateway, three ways:
//   1. the gateway alone (no key): the secret is sent, the grade blends 80/20 and the review shows;
//   2. Claude (the key): the key and the model are sent, Claude's grade is used and the gateway is never asked;
//   3. Claude failing (a 529 overload): the gateway takes over, and the trainee still gets their review.
// Usage: node .github/scripts/ai-review.cjs   (needs Playwright)
const { chromium } = require('playwright');
const http = require('node:http'), crypto = require('node:crypto'), path = require('node:path'), { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const GW = 8941, CL = 8943;
const review = (score, fix) => JSON.stringify({ score, summary: 'Clear requests; add a sign-off.', items: [{ label: 'E-mail 1', score, good: 'Names the client and DOL.', fix }] });
(async () => {
  const gwSeen = [], clSeen = []; let claudeDown = false;
  const body = (req) => new Promise((r) => { let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => r(JSON.parse(b || '{}'))); });
  const gw = http.createServer(async (req, res) => { gwSeen.push({ key: req.headers['x-gateway-key'], path: req.url, body: await body(req) });
    res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ success: true, model: 'stand-in', text: 'Here it is: ' + review(70, 'Close with your name and the firm.') })); }).listen(GW);
  const cl = http.createServer(async (req, res) => { clSeen.push({ key: req.headers['x-api-key'], version: req.headers['anthropic-version'], path: req.url, body: await body(req) });
    if (claudeDown) { res.writeHead(529, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ type: 'error', error: { type: 'overloaded_error', message: 'Overloaded' } })); return; }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-sonnet-5-5', stop_reason: 'end_turn', content: [{ type: 'text', text: review(90, 'Add the claim number.') }] })); }).listen(CL);
  const browser = await chromium.launch();
  const run = async (port, env, expectAi, label) => {
    const site = spawn(process.execPath, [path.join(__dirname, 'server.mjs'), String(port)], { env: Object.assign({}, process.env, { MASTER_ADMIN_PASSWORD: 'ci-admin', PORTAL_SSO_SECRET: 'ci-portal', PORTAL_URL: `http://localhost:${GW}`, ANTHROPIC_URL: `http://localhost:${CL}` }, env), stdio: 'ignore' });
    await new Promise((r) => setTimeout(r, 2500));
    try {
      const p = await browser.newPage({ viewport: { width: 1366, height: 900 } });
      const errors = []; p.on('pageerror', (e) => errors.push(e.message));
      await p.goto(`http://localhost:${port}/?ticket=` + encodeURIComponent(ticket({ first: 'Ada', last: 'Writer' + port, b: 'B100926', exp: Date.now() + 300000 })));
      await p.waitForSelector('.day-card');
      await p.evaluate(() => goto('lab', 'd1-liens-lab')); await p.waitForSelector('.jb');
      const rules = await p.evaluate(() => { const x = LNDesk.job(), w = x.w, c = x.c;
        c.payees.forEach((q, i) => w.mail.push({ id: 'o' + i, dir: 'out', to: q.email, subject: `${c.client.first} ${c.client.last} - ${q.name} - Request for Lien Verification`, body: `Good day! Please verify the balance for ${c.client.first} ${c.client.last}, DOL ${c.dol}.` }));
        x.docs.forEach((d) => { w.viewed[d.id] = true; }); return CSJobs.score(moduleById('d1-liens-lab')); });
      await p.click('.jb-score button[onclick^="CSJobs.submit"]');
      await p.waitForSelector('.jb-ai .jb-ai-s', { timeout: 20000 });
      const rec = await p.evaluate((id) => state.progress.practice[id], 'd1-liens-lab');
      const want = Math.round(rules * 0.8 + expectAi * 0.2);
      assert.equal(rec.review.ai.score, expectAi, `${label}: the writing score`); assert.equal(rec.last, want, `${label}: the grade blends the work and the writing (${rules} → ${want})`);
      assert.match(await p.textContent('.jb-ai'), new RegExp(`= ${want}/100`));
      assert.deepEqual(errors, []);
      return rules;
    } finally { site.kill(); }
  };
  try {
    // 1. the gateway alone
    let rules = await run(8942, { AI_GATEWAY_SECRET: 'gw-test' }, 70, 'gateway');
    assert.equal(gwSeen.length, 1, 'one call to the gateway'); assert.equal(gwSeen[0].key, 'gw-test', 'the gateway secret is sent');
    assert.equal(gwSeen[0].path, '/api/ai-gateway'); assert.equal(gwSeen[0].body.module, 'cs'); assert.ok(gwSeen[0].body.json);
    assert.match(gwSeen[0].body.messages[0].text, /Request for Lien Verification/, 'the e-mails are what is reviewed');
    assert.equal(clSeen.length, 0, 'no key: Claude is not asked');
    // 2. Claude first
    await run(8944, { AI_GATEWAY_SECRET: 'gw-test', ANTHROPIC_API_KEY: 'sk-test-key' }, 90, 'Claude');
    assert.equal(clSeen.length, 1, 'one call to Claude'); assert.equal(gwSeen.length, 1, 'Claude answered: the gateway is not asked');
    assert.equal(clSeen[0].key, 'sk-test-key', 'the key is sent'); assert.equal(clSeen[0].path, '/v1/messages'); assert.ok(clSeen[0].version, 'an anthropic-version is sent');
    assert.equal(clSeen[0].body.model, 'claude-sonnet-5-5'); assert.equal(clSeen[0].body.fallbacks, 'default', 'a declined request falls back on Anthropic\'s side');
    assert.match(clSeen[0].body.messages[0].content, /Request for Lien Verification/); assert.match(clSeen[0].body.system, /Closing Specialist/);
    // 3. Claude down: the gateway takes over
    claudeDown = true;
    await run(8945, { AI_GATEWAY_SECRET: 'gw-test', ANTHROPIC_API_KEY: 'sk-test-key' }, 70, 'fallback');
    assert.equal(clSeen.length, 2); assert.equal(gwSeen.length, 2, 'Claude failed: the gateway answered');
    console.log(`OK: the AI writing review grades the trainee's e-mails with Claude first (ANTHROPIC_API_KEY), the Portal's gateway when Claude can't or there is no key, and counts 20% (work ${rules}).`);
  } finally { await browser.close(); gw.close(); cl.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
