// ✍️ The AI writing review (worker.js /api/ai-review, js/cs-jobs.js aiReview): a trainee's e-mails for a work order go to the
// Portal's shared AI gateway and come back with a writing score that counts 20% of the grade. Runs its own copy of the site
// with AI_GATEWAY_SECRET set, against a stand-in gateway; checks the secret is sent, the grade blends 80/20 and the review shows.
// With CLAUDE=1 the same run goes through Claude instead (ANTHROPIC_API_KEY set, a stand-in Messages API): the key is
// sent and the Claude answer is read the same way.
// Usage: node .github/scripts/ai-review.cjs   ·   CLAUDE=1 node .github/scripts/ai-review.cjs   (needs Playwright)
const { chromium } = require('playwright');
const http = require('node:http'), crypto = require('node:crypto'), path = require('node:path'), { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const GW = 8941, SITE = 8942, CLAUDE = !!process.env.CLAUDE;
(async () => {
  const seen = [];
  const gw = http.createServer((req, res) => { let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => {
    const body = JSON.parse(b || '{}'); seen.push({ key: req.headers['x-gateway-key'] || req.headers['x-api-key'], path: req.url, body });
    res.writeHead(200, { 'Content-Type': 'application/json' });
    if (req.url === '/v1/messages') return res.end(JSON.stringify({ model: 'claude-stand-in', stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify({ score: 70, summary: 'Clear requests; add a sign-off.', items: [{ label: 'E-mail 1', score: 70, good: 'Names the client and DOL.', fix: 'Close with your name and the firm.' }] }) }] }));
    res.end(JSON.stringify({ success: true, model: 'stand-in', text: 'Here it is: ' + JSON.stringify({ score: 70, summary: 'Clear requests; add a sign-off.', items: [{ label: 'E-mail 1', score: 70, good: 'Names the client and DOL.', fix: 'Close with your name and the firm.' }] }) }));
  }); }).listen(GW);
  const site = spawn(process.execPath, [path.join(__dirname, 'server.mjs'), String(SITE)], { env: Object.assign({}, process.env, { MASTER_ADMIN_PASSWORD: 'ci-admin', PORTAL_SSO_SECRET: 'ci-portal', AI_GATEWAY_SECRET: 'gw-test', PORTAL_URL: `http://localhost:${GW}`, ...(CLAUDE ? { ANTHROPIC_API_KEY: 'claude-test', ANTHROPIC_BASE_URL: `http://localhost:${GW}` } : {}) }), stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 2500));
  const browser = await chromium.launch();
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    const errors = []; p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(`http://localhost:${SITE}/?ticket=` + encodeURIComponent(ticket({ first: 'Ada', last: 'Writer', b: 'B100926', exp: Date.now() + 300000 })));
    await p.waitForSelector('.day-card');
    await p.evaluate(() => goto('lab', 'd1-liens-lab')); await p.waitForSelector('.jb');
    const rules = await p.evaluate(() => { const x = LNDesk.job(), w = x.w, c = x.c;
      c.payees.forEach((q, i) => w.mail.push({ id: 'o' + i, dir: 'out', to: q.email, subject: `${c.client.first} ${c.client.last} - ${q.name} - Request for Lien Verification`, body: `Good day! Please verify the balance for ${c.client.first} ${c.client.last}, DOL ${c.dol}.` }));
      x.docs.forEach((d) => { w.viewed[d.id] = true; }); return CSJobs.score(moduleById('d1-liens-lab')); });
    await p.click('.jb-score button[onclick^="CSJobs.submit"]');
    await p.waitForSelector('.jb-ai .jb-ai-s', { timeout: 20000 });
    if (CLAUDE) {
      assert.equal(seen.length, 1, 'one call to Claude, none to the gateway'); assert.equal(seen[0].key, 'claude-test', 'the Anthropic key is sent');
      assert.equal(seen[0].path, '/v1/messages'); assert.ok(seen[0].body.model && seen[0].body.system);
      assert.match(seen[0].body.messages[0].content, /Request for Lien Verification/, 'the e-mails are what is reviewed');
    } else {
    assert.equal(seen.length, 1, 'one call to the gateway'); assert.equal(seen[0].key, 'gw-test', 'the gateway secret is sent');
    assert.equal(seen[0].path, '/api/ai-gateway'); assert.equal(seen[0].body.module, 'cs'); assert.ok(seen[0].body.json);
    assert.match(seen[0].body.messages[0].text, /Request for Lien Verification/, 'the e-mails are what is reviewed');
    }
    const rec = await p.evaluate(() => state.progress.practice['d1-liens-lab']);
    const want = Math.round(rules * 0.8 + 70 * 0.2);
    assert.equal(rec.review.ai.score, 70); assert.equal(rec.review.work, rules); assert.equal(rec.last, want, `the grade blends the work and the writing (${rules} → ${want})`);
    assert.match(await p.textContent('.jb-ai'), /Close with your name and the firm/);
    assert.match(await p.textContent('.jb-ai'), new RegExp(`= ${want}/100`));
    assert.deepEqual(errors, []);
    console.log(`OK: the AI writing review reads the trainee's e-mails through ${CLAUDE ? 'Claude (ANTHROPIC_API_KEY)' : "the Portal's gateway"} and counts 20% (work ${rules}, writing 70, grade ${want}).`);
  } finally { await browser.close(); site.kill(); gw.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
