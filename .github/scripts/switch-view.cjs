// 👁 Switch View shows the trainer exactly what a trainee sees: a new trainee's Dashboard (the same tiles), 🧰 Tools ▾ with
// 🏅 Scorecard (the trainee's page, not the batch's 🏅 Scorecards), the Practice page's day tabs as a trainee's, and the
// 📁 Case Profile without the trainer key under "Why This Case Is Complex", the "Preview a case" picker or the
// "🎯 Assign this case" bar. Out of Switch View the trainer still has all of them.
// Usage: node .github/scripts/switch-view.cjs http://localhost:8787/   (server.mjs with MASTER_ADMIN_PASSWORD=ci-admin PORTAL_SSO_SECRET=ci-portal)
const { chromium } = require('playwright');
const crypto = require('node:crypto');

const BASE = process.argv[2] || 'http://localhost:8787/';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const fail = [];

// what a page shows that tells a trainer's page from a trainee's
const LOOK = async (p) => {
  const out = {};
  await p.click('.nav button:has-text("Dashboard")');
  out.tiles = await p.$$eval('.kpi-strip .kpi span', (els) => els.map((e) => e.textContent.replace(/·.*$/, '').trim()));
  out.tools = await p.$$eval('.nav-dd[data-dd="tools"] .nav-dd-m > *', (els) => els.map((e) => e.textContent.trim()));
  await p.click('.nav button:has-text("Practice")'); await p.click('.pxd-tab:has-text("Day 3")');
  out.dayTab = (await p.textContent('.pxd-tab.on i')).replace(/\d+/g, 'n');
  await p.click('.nav button:has-text("Case Profile")'); await p.click('.cp-tabs button:has-text("Why This Case")');
  out.key = await p.locator('.cp-key').count();
  out.picker = await p.locator('.cp-admin select').count();
  out.assign = await p.locator('.cp-assign').count();
  out.trainerText = /Trainer key|Preview a case|Assign this case/.test(await p.textContent('main'));
  await p.click('.nav .nav-dd-b:has-text("Tools")'); await p.click('.nav-dd-m button:has-text("Scorecard")');
  await p.waitForTimeout(1500);
  out.score = await p.evaluate(() => `${state.view}: ${(document.querySelector('main h2') || {}).textContent || ''}`);
  out.collecting = /Collecting your grades/.test(await p.textContent('main'));
  return out;
};

(async () => {
  const browser = await chromium.launch();
  const open = async () => {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    await ctx.route(/canva\.com|drive\.google\.com|fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: 'stub' }));
    const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => fail.push(`page error: ${e.message}`)); return p;
  };
  const t = await open();
  await t.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'View', last: 'Check' + Date.now() % 100000, b: 'B100926', exp: Date.now() + 300000 })));
  await t.waitForSelector('.day-card');
  // every day open (a branch adds day locks: Days 2–5 stay locked for a new trainee until the day before is done)
  await t.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); render(); });
  const trainee = await LOOK(t);

  const a = await open();
  await a.goto(BASE); await a.waitForSelector('#gate-apass'); await a.fill('#gate-apass', 'ci-admin'); await a.click('#gate-box .go'); await a.waitForSelector('.day-card');
  const trainer = await LOOK(a);
  await a.click('.nav-viewswitch');
  const view = await LOOK(a);

  for (const k of ['tiles', 'tools', 'dayTab'])
    if (JSON.stringify(view[k]) !== JSON.stringify(trainee[k])) fail.push(`Switch View: ${k} ${JSON.stringify(view[k])}, a trainee's ${JSON.stringify(trainee[k])}`);
  for (const k of ['key', 'picker', 'assign']) if (view[k]) fail.push(`Switch View: the Case Profile shows the trainer's ${k === 'key' ? '🔒 Trainer key' : k === 'picker' ? '"Preview a case" picker' : '"🎯 Assign this case" bar'}`);
  if (view.trainerText) fail.push('Switch View: the Case Profile names a trainer-only item');
  if (!/^scorecard: \W*My Scorecard/.test(view.score) || view.collecting) fail.push(`Switch View: 🧰 Tools ▾ → Scorecard opens "${view.score}"${view.collecting ? ' (still "Collecting your grades…")' : ''}, not a trainee's My Scorecard`);
  if (!/^scorecard: \W*My Scorecard/.test(trainee.score)) fail.push(`a trainee's Scorecard opens "${trainee.score}"`);
  // the trainer's own view keeps the trainer's items
  if (!trainer.key || !trainer.picker || !trainer.assign) fail.push('out of Switch View the trainer has lost the Case Profile\'s key, picker or assign bar');
  if (!trainer.tools.some((x) => /Scorecards/.test(x)) || !/^scorecards/.test(trainer.score)) fail.push('out of Switch View 🧰 Tools ▾ no longer opens the batch\'s 🏅 Scorecards');
  await browser.close();
  if (fail.length) { console.error(fail.join('\n')); process.exit(1); }
  console.log('OK: 👁 Switch View shows what a trainee sees.');
})().catch((e) => { console.error(e); process.exit(1); });
