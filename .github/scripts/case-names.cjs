// The trainee's own case is named right wherever a page names it:
//   · the 📁 Case Profile's title is "<client> v. <the other side>": the at-fault party, or for a UM / UIM-only case the
//     client's own carrier ("James Taylor v. Lonestar Family Insurance (UM claim)"), never the client against themselves.
//   · the 🧪 Practice page and the activity name the trainee's client where the activity is worked on their case: Day 3's
//     ERISA plan card ("Classify <client>'s plan …") and the VA & TRICARE letters ("… that land on <client>'s files"),
//     never John Doe's (an 8-year-old client keeps the sample file, whose letters are about an adult).
// Every case is opened through the trainer's "Preview a case" picker; the Practice page as a trainee with an adult client other
// than John Doe (on his own case the page can't show that it names the trainee's client rather than the sample's).
// Usage: node .github/scripts/case-names.cjs http://localhost:8787/   (server.mjs with MASTER_ADMIN_PASSWORD=ci-admin PORTAL_SSO_SECRET=ci-portal)
const { chromium } = require('playwright');
const crypto = require('node:crypto');

const BASE = process.argv[2] || 'http://localhost:8787/';
const fail = [];
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };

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

  // a trainee whose case's client is an adult
  let t = null, cl = null;
  for (let i = 1; i <= 8 && !cl; i++) {
    t = await ctx.newPage(); t.on('pageerror', (e) => fail.push(`page error: ${e.message}`));
    await t.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Names', last: 'Check' + i + (Date.now() % 1000), b: 'B100926', exp: Date.now() + 300000 })));
    await t.waitForSelector('.day-card');
    const c = await t.evaluate(() => LNDesk.caseOf().client);
    // (a minor keeps the sample file; John Doe's own case can't show his name apart from the sample's: both are skipped)
    if (c.guardian || (c.first === 'John' && c.last === 'Doe')) await t.close(); else { cl = c; await t.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); render(); }); }   // every day open (day locks)
  }
  if (!cl) fail.push('no trainee with an adult client (other than John Doe) found');
  else {
    const got = await t.evaluate(() => {
      goto('practice'); CSLabDay.pick(3);
      const cards = [...document.querySelectorAll('.lab-card')].map((c) => c.textContent);
      goto('lab', 'd3-gov-lab');
      return { cards, lab: document.querySelector('main').textContent };
    });
    const who = `${cl.first} ${cl.last}`;
    const erisa = got.cards.find((x) => /PlanScope/.test(x)) || '';
    if (/\bJohn\b/.test(erisa) || !erisa.includes(`${cl.first}'s plan`)) fail.push(`Practice Day 3: the ERISA card doesn't name ${who}: "${erisa.replace(/\s+/g, ' ').slice(0, 120)}"`);
    if (/John Doe/.test(got.lab) || !got.lab.includes(who)) fail.push(`the VA & TRICARE activity doesn't name ${who}: "${got.lab.replace(/\s+/g, ' ').slice(0, 160)}"`);
  }
  await browser.close();
  if (fail.length) { console.error(fail.join('\n')); process.exit(1); }
  console.log(`OK: every case is named right (${titles.length} cases), and the practice files name the trainee's client.`);
})().catch((e) => { console.error(e); process.exit(1); });
