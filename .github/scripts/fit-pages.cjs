// One screen for every page, as fit.cjs checks every lesson step: at 1366×768 and 1920×1080, for a trainee and for the
// trainer, the window itself never scrolls, nothing is cut off where it can't be reached, and a panel that scrolls shows it.
//   · every 📘 Guide and 🧰 tool step (Guides ▾), every 📁 Case Profile tab, every 🗂 Lien Desk tab, the 🏅 Scorecard
//     (the trainer's 🏅 Scorecards), every 🛡 Admin section and sub-tab, the Dashboard, every Practice day tab and every
//     Practice Lab activity;
//   · "cut off": text past the edge of a box that hides its overflow (no scroll in between), text cut with "…" or a line
//     clamp with no title to give it in full, or text below the window's bottom;
//   · a panel that scrolls keeps room for its scrollbar (scrollbar-gutter: stable, with the site's always-visible bar), so it
//     shows there is more; scrolled to its end, its last line is clear of its sticky bar (a Practice Lab's Submit bar).
// Phones and narrow windows (< 1100 px) scroll as one page and are not checked here (smoke.cjs checks 390 px).
// Usage: node .github/scripts/fit-pages.cjs http://localhost:8787/   (server.mjs with MASTER_ADMIN_PASSWORD=ci-admin PORTAL_SSO_SECRET=ci-portal)
//        add a group name to check only that group: guides, caseprofile, desk, scorecard, admin, dashboard, practice, labs
const { chromium } = require('playwright');
const crypto = require('node:crypto');

const BASE = process.argv[2] || 'http://localhost:8787/';
const ONLY = process.argv[3] || '';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const fail = [];

// what doesn't fit on the page as it is drawn now
const AUDIT = () => {
  const out = [], H = innerHeight, se = document.scrollingElement;
  const name = (el) => `${el.tagName.toLowerCase()}${[...el.classList].slice(0, 2).map((c) => '.' + c).join('')} "${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
  if (se.scrollHeight > H + 1) out.push(`the window scrolls (${se.scrollHeight}px in ${H}px)`);
  const vis = (el) => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('.nav-dd-m,#toast,[aria-hidden="true"]') && !(el.closest('details:not([open])') && !el.closest('summary')); };
  const scrolls = (cs) => /auto|scroll/.test(cs.overflowY) || /auto|scroll/.test(cs.overflowX);
  for (const el of document.querySelectorAll('#app *, #overlay *')) {
    if (!vis(el)) continue;
    const cs = getComputedStyle(el);
    const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    // a panel that scrolls: it keeps room for its (always visible) scrollbar
    if (/auto|scroll/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 4 && el.clientHeight > 40 && cs.scrollbarGutter !== 'stable' && !el.matches('textarea,select'))
      out.push(`${name(el)} scrolls (${el.scrollHeight}px in ${el.clientHeight}px) with no room kept for its scrollbar`);
    if (!text) continue;
    // cut with "…" or a line clamp, and no title to give it in full
    const clamp = (cs.webkitLineClamp && cs.webkitLineClamp !== 'none') || cs.textOverflow === 'ellipsis';
    if (clamp && (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) && !el.closest('[title]')) out.push(`${name(el)} is cut with "…"`);
    // past the edge of a box that hides its overflow, with nothing that scrolls in between
    const r = el.getBoundingClientRect();
    let a = el.parentElement, reach = false;
    for (; a && a !== document.body; a = a.parentElement) {
      const ac = getComputedStyle(a);
      if (scrolls(ac)) { reach = true; break; }
      if (/hidden|clip/.test(ac.overflowY + ac.overflowX)) { const ar = a.getBoundingClientRect(); if (r.bottom > ar.bottom + 3) { out.push(`${name(el)} is cut off by ${a.tagName.toLowerCase()}.${[...a.classList][0] || ''}`); reach = true; break; } }
    }
    if (!reach && r.bottom > H + 2 && se.scrollHeight <= H + 1) out.push(`${name(el)} is below the window`);
  }
  // scrolled to its end, a panel's last line is above its sticky bar (a Practice Lab activity's Submit bar)
  for (const bar of document.querySelectorAll('#app *')) {
    const bs = getComputedStyle(bar); if (bs.position !== 'sticky' || bs.bottom === 'auto' || !vis(bar)) continue;   // a bar stuck to the bottom
    let sc = bar.parentElement; while (sc && !/auto|scroll/.test(getComputedStyle(sc).overflowY)) sc = sc.parentElement;
    if (!sc || sc.scrollTop + sc.clientHeight < sc.scrollHeight - 1) continue;
    const b = bar.getBoundingClientRect();
    const hid = [...sc.querySelectorAll('*')].find((x) => !bar.contains(x) && !x.contains(bar) && vis(x) && [...x.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1) && (() => { const r = x.getBoundingClientRect(); return b.top >= r.top && r.bottom > b.top + 2 && r.top < b.bottom; })());
    if (hid) out.push(`${name(hid)} stays under ${name(bar)} even scrolled to the end`);
  }
  const f = document.querySelector('.footer-note'); if (f && f.getBoundingClientRect().bottom > H + 1) out.push('the footer is below the window');
  return [...new Set(out)].slice(0, 6);
};

async function open(browser, role, vp) {
  const ctx = await browser.newContext({ viewport: vp });
  await ctx.route(/canva\.com|drive\.google\.com|fonts\.(googleapis|gstatic)\.com|pages\.dev/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<html><body>stub</body></html>' }));
  const p = await ctx.newPage(); p.setDefaultTimeout(10000);
  p.on('pageerror', (e) => { if (!/Unexpected token '<'/.test(e.message)) fail.push(`${role} ${vp.width}: page error: ${e.message}`); });
  if (role === 'trainee') await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Fit', last: 'Pages' + vp.width, b: 'B100926', exp: Date.now() + 300000 })));
  else { await p.goto(BASE); await p.waitForSelector('#gate-apass'); await p.fill('#gate-apass', 'ci-admin'); await p.click('#gate-box .go'); }
  await p.waitForSelector('.day-card');
  // every day open (a branch adds day locks: Days 2–5 stay locked for a new trainee until the day before is done)
  if (role === 'trainee') await p.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); render(); });
  await p.evaluate(() => { window.open = () => null; });
  return p;
}

// each group: [label, in-page code that opens it]; built in the page from the course itself
const GROUPS = (role) => ({
  guides: `COURSE.days.flatMap((d) => d.modules.filter((m) => m.kind === 'guide' || m.kind === 'tools').map((m) => ['Guide ' + (m.label || m.title) + ' (Day ' + d.day + ')', "openModule(" + d.day + ",'" + m.id + "')"]))`,
  caseprofile: `CSCaseProfile.tabs.map((t) => ['Case Profile › ' + t[2], "goto('caseprofile');CSCaseProfile.tab('" + t[0] + "')"])`,
  desk: `[['tasks','Tasks'],['file','Case File'],['mail','Email'],['drafts','Drafts'],['sheet','Net Sheet']].map(([k, n]) => ['Lien Desk › ' + n, "goto('desk');LNDesk.tab('" + k + "')"])`,
  scorecard: role === 'trainer' ? `[['🏅 Scorecards', "goto('scorecards')"]]` : `[['🏅 Scorecard', "goto('scorecard')"]]`,
  admin: role === 'trainer' ? `['cards','ranks','people','sheet','weekly'].map((k) => ['Admin › Scorecard › ' + k, "goto('admin');LSHAdmin.sub('" + k + "')"]).concat(['files','videos','links'].map((k) => ['Admin › Master Control › ' + k, "goto('admin');LSHAdmin.amc('" + k + "')"]))` : `[]`,
  dashboard: `[['Dashboard', "goto('dashboard')"]]`,
  practice: `COURSE.days.filter((d) => labMods(d).length).map((d) => ['Practice › Day ' + d.day, "goto('practice');CSLabDay.pick(" + d.day + ")"])`,
  labs: role === 'trainee' ? `COURSE.days.flatMap((d) => labMods(d).map((m) => ['Practice Lab › ' + m.id, "goto('lab','" + m.id + "')"]).concat(labMods(d).map((m) => ['Practice Lab › ' + m.id + ' scrolled to the end', "goto('lab','" + m.id + "');setTimeout(() => document.querySelectorAll('.lab-split .stage-body').forEach((b) => { b.scrollTop = b.scrollHeight; }), 150)"])))` : `[]`
});

(async () => {
  const browser = await chromium.launch();
  // a batch of trainees for the trainer's pages (long names included)
  for (const [f, l] of [['Alexandria', 'Montgomery-Fitzgerald'], ['Crawl', 'Clip13 Longname'], ['Bo', 'Li'], ['Dee', 'Ochoa'], ['Ezekiel', 'Abernathy-Whitfield'], ['Fran', 'Ng']])
    await fetch(BASE + 'api/auth/portal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticket: ticket({ first: f, last: l, b: 'B100926', exp: Date.now() + 300000 }) }) }).catch(() => {});
  for (const role of ['trainee', 'trainer']) {
    for (const vp of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }]) {
      const p = await open(browser, role, vp);
      const groups = GROUPS(role);
      for (const g of Object.keys(groups)) {
        if (ONLY && ONLY !== g) continue;
        const list = await p.evaluate(groups[g]);
        for (const [label, code] of list) {
          await p.evaluate(code); await p.waitForTimeout(g === 'scorecard' || g === 'admin' ? 900 : 350);
          const bad = await p.evaluate(AUDIT);
          if (bad.length) fail.push(`${role} ${vp.width}×${vp.height} ${label}: ${bad.join(' · ')}`);
        }
      }
      await p.context().close();
    }
  }
  await browser.close();
  if (fail.length) { console.error(fail.join('\n')); console.error(`${fail.length} page(s) don't fit.`); process.exit(1); }
  console.log('OK: every page fits on one screen (1366×768 and 1920×1080, trainee and trainer).');
})().catch((e) => { console.error(e); process.exit(1); });
