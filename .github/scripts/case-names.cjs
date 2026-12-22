// The trainee's own case is named right wherever a page names it:
//   · the 📁 Case Profile's title is "<client> v. <the other side>": the at-fault party, or for a UM / UIM-only case the
//     client's own carrier ("James Taylor v. Lonestar Family Insurance (UM claim)"), never the client against themselves.
// Every case is opened through the trainer's "Preview a case" picker.
// Usage: node .github/scripts/case-names.cjs http://localhost:8787/   (server.mjs with MASTER_ADMIN_PASSWORD=ci-admin PORTAL_SSO_SECRET=ci-portal)
const { chromium } = require('playwright');

const BASE = process.argv[2] || 'http://localhost:8787/';
const fail = [];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.route(/canva\.com|drive\.google\.com|fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: 'stub' }));
  const a = await ctx.newPage(); a.on('pageerror', (e) => fail.push(`page error: ${e.message}`));
  await a.goto(BASE); await a.waitForSelector('#gate-apass'); await a.fill('#gate-apass', 'ci-admin'); await a.click('#gate-box .go'); await a.waitForSelector('.day-card');
  const titles = await a.evaluate(() => LNDesk.cases.map((c) => { goto('caseprofile'); CSCaseProfile.pick(c.id); return { id: c.id, client: `${c.client.first} ${c.client.last}`, um: c.settlements.every((s) => /^U(M|IM)/i.test(s.type)), carrier: (c.settlements[0] || {}).carrier, h1: document.querySelector('.cp-hero h1').textContent.trim() }; }));
  for (const t of titles) {
    const other = t.h1.split(' v. ')[1] || '';
    if (!t.h1.startsWith(t.client + ' v. ') || !other) fail.push(`${t.id}: the Case Profile's title is "${t.h1}"`);
    if (other.startsWith(t.client)) fail.push(`${t.id}: the Case Profile's title puts the client on both sides: "${t.h1}"`);
    if (t.um && !(other.includes(t.carrier.replace(/\s*\(.*\)\s*$/, '')) && /\(UI?M claim\)/.test(other))) fail.push(`${t.id}: a UM-only case's title names the client's carrier and the UM claim: "${t.h1}"`);
  }
  if (!titles.some((t) => t.um)) fail.push('no UM-only case found to check');
  await browser.close();
  if (fail.length) { console.error(fail.join('\n')); process.exit(1); }
  console.log(`OK: every case is named right (${titles.length} cases).`);
})().catch((e) => { console.error(e); process.exit(1); });
