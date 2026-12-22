// The browser's ← Back and Forward, and a reload, keep the person in the course on the page and tab they were on.
//   · Back walks back through the pages opened (Dashboard → 📁 Case Profile on a tab → 🧪 Practice → 🗂 Lien Desk on a tab),
//     each with the tab it had, and Forward walks forward again: never out of the course, never a reload of the Dashboard.
//   · ⟳ a reload opens the same page and tab: the Lien Desk (and its tab), the Case Profile (and its tab), Practice (and its
//     day tab), a Practice Lab activity, the Scorecard, a day's Objectives and a lesson step; for the trainer too (and its
//     🛡 Admin sections and 🏅 Scorecards), and for the trainer in 👁 Switch View.
// Signed in as a trainee (a Portal ticket) and as the trainer (the admin password), at 1366×768. Pages are opened with the
// top bar's own buttons and the pages' own tabs.
// Usage: node .github/scripts/nav.cjs http://localhost:8787/   (server.mjs with MASTER_ADMIN_PASSWORD=ci-admin PORTAL_SSO_SECRET=ci-portal)
const { chromium } = require('playwright');
const crypto = require('node:crypto');

const BASE = process.argv[2] || 'http://localhost:8787/';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const fail = [];

// where the page is, read from what it shows: the view, and the tab that is on
const WHERE = () => {
  if (!window.state) return 'out of the course';
  const on = (sel) => { const b = document.querySelector(sel); if (!b) return ''; const c = b.cloneNode(true); c.querySelectorAll('.ld-badge').forEach((x) => x.remove()); return c.textContent.replace('📌', '').trim(); };
  const v = state.view;
  const tab = v === 'desk' ? on('.ld-tabs button.on') + (document.querySelector('.ld-box') ? ' › ' + on('.ld-box button.on') : '')
    : v === 'caseprofile' ? on('.cp-tabs button.on')
    : v === 'practice' ? on('.pxd-tab.on b')
    : v === 'admin' ? on('.eash-pill.on') + ' › ' + on('.eash-sub-b.on')
    : v === 'player' ? `Day ${state.dayNum} step ${state.step + 1}` : v === 'day' ? `Day ${state.dayNum}` : v === 'lab' ? state.labId : '';
  return v + (tab ? ` [${tab}]` : '');
};

async function signIn(browser, role) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.route(/canva\.com|drive\.google\.com|fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: 'stub' }));
  const p = await ctx.newPage(); p.setDefaultTimeout(6000);
  p.on('pageerror', (e) => fail.push(`${role}: page error: ${e.message}`));
  if (role === 'trainee') {
    await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Nav', last: 'Check' + Date.now() % 100000, b: 'B100926', exp: Date.now() + 300000 })));
  } else {
    await p.goto(BASE); await p.waitForSelector('#gate-apass'); await p.fill('#gate-apass', 'ci-admin'); await p.click('#gate-box .go');
  }
  await p.waitForSelector('.day-card');
  // every day open (a branch adds day locks: Days 2–5 stay locked for a new trainee until the day before is done)
  if (role === 'trainee') await p.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); render(); });
  return p;
}
const settle = (p) => p.waitForFunction(() => window.state && state.view !== 'boot', null, { timeout: 10000 }).then(() => p.waitForTimeout(400));
const where = (p) => p.evaluate(WHERE).catch(() => 'out of the course');

const PAGES = (p) => [
  ['the Lien Desk on Email', async () => { await p.click('.nav .nav-dd-b:has-text("Tools")'); await p.click('.nav-dd-m button:has-text("Email Simulator")'); }],
  ['the Lien Desk on the Case File', async () => { await p.click('.nav .nav-dd-b:has-text("Tools")'); await p.click('.nav-dd-m button:has-text("Lien Desk")'); await p.click('.ld-tabs button:has-text("Case File")'); }],
  ['the Case Profile on a tab', async () => { await p.click('.nav button:has-text("Case Profile")'); await p.click('.cp-tabs button:has-text("Insurance")'); }],
  ['Practice on Day 3', async () => { await p.click('.nav button:has-text("Practice")'); await p.click('.pxd-tab:has-text("Day 3")'); }],
  ['a Practice Lab activity', async () => { await p.click('.nav button:has-text("Practice")'); await p.click('.pxd-tab:has-text("Day 2")'); await p.click('.lab-open >> nth=0'); }],
  ['the Scorecard', async () => { await p.click('.nav .nav-dd-b:has-text("Tools")'); await p.click('.nav-dd-m button:has-text("Scorecard")'); }],
  ['a day\'s Objectives', async () => { await p.click('.nav button:has-text("Dashboard")'); await p.click('#day-2 .module-start-btn'); }],
  ['a lesson step', async () => { await p.click('.nav button:has-text("Dashboard")'); await p.click('#day-2 .module-start-btn'); await p.click('.stage-bar .btn-primary'); await p.click('.next-btn'); await p.click('.next-btn'); }]
];
// each action opens a page (or a tab), then the page is reloaded: it opens on the same page and tab (and keep() still holds)
async function reloads(p, role, list, keep) {
  for (const [what, act] of list) {
    try { await act(); } catch (e) { fail.push(`${role}: couldn't open ${what}: ${e.message.split('\n')[0]}`); continue; }
    await p.waitForTimeout(400);
    const was = await where(p);
    await p.reload(); await settle(p).catch(() => {});
    const now = await where(p);
    if (now !== was) fail.push(`${role}: a reload on ${what} ("${was}") opens "${now}"`);
    if (keep && !(await keep())) fail.push(`${role}: a reload on ${what} turns 👁 Switch View off`);
  }
}
(async () => {
  const browser = await chromium.launch();
  for (const role of ['trainee', 'trainer']) {
    const p = await signIn(browser, role);
    // ← Back and Forward
    const seen = [await where(p)];
    await p.click('.nav button:has-text("Case Profile")'); await p.click('.cp-tabs button:has-text("Parties")'); seen.push(await where(p));
    await p.click('.nav button:has-text("Practice")'); await p.click('.pxd-tab:has-text("Day 3")'); seen.push(await where(p));
    await p.click('.nav .nav-dd-b:has-text("Tools")'); await p.click('.nav-dd-m button:has-text("Email Simulator")'); seen.push(await where(p));
    for (let i = seen.length - 2; i >= 0; i--) {
      await p.goBack().catch(() => {}); await settle(p).catch(() => {});
      const w = await where(p); if (w !== seen[i]) { fail.push(`${role}: ← Back from "${seen[i + 1]}" shows "${w}" (expected "${seen[i]}")`); break; }
    }
    for (let i = 1; i < seen.length; i++) {
      await p.goForward().catch(() => {}); await settle(p).catch(() => {});
      const w = await where(p); if (w !== seen[i]) { fail.push(`${role}: Forward from "${seen[i - 1]}" shows "${w}" (expected "${seen[i]}")`); break; }
    }
    // ⟳ reload: the trainee, the trainer, and the trainer in 👁 Switch View (it stays on, on the same page)
    await reloads(p, role, PAGES(p));
    if (role === 'trainer') {
      await reloads(p, role, [
        ['Admin on a sub-tab', async () => { await p.click('.nav button:has-text("Admin")'); await p.click('.eash-sub-b >> nth=1'); }],
        ['Admin Master Control on a tab', async () => { await p.click('.eash-pill:has-text("Master Control")'); await p.click('.eash-sub-b >> nth=2'); }]
      ]);
      await p.click('.nav-viewswitch');
      await reloads(p, 'trainer in 👁 Switch View', PAGES(p).slice(0, 3).concat(PAGES(p).slice(6)), () => p.evaluate(() => !!state.traineeView));
    }
    await p.context().close();
  }
  await browser.close();
  if (fail.length) { console.error(fail.join('\n')); process.exit(1); }
  console.log('OK: Back and Forward walk the course\'s pages and tabs.');
})().catch((e) => { console.error(e); process.exit(1); });
