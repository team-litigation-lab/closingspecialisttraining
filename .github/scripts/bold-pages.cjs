// 🔠 Bold everywhere: every word on every page is bold (700 or heavier), as the 📘 Guides are. What you type (fields and
// the Net Sheet's cells) and the monospace letters and case numbers are 600 (that font's heaviest), and nothing is lighter.
// Walked: the sign-in page; as a trainee, every step of every day and inside every practice (a question, then its answer),
// a Knowledge Check to its result card, the Practice Lab, the Case Profile, the Lien Desk and its pop-up windows, the
// Scorecard and Live Calls; as a trainer, the dashboard, every step, the Scorecards, every Admin tab and the Case Profile.
// Usage: node .github/scripts/bold-pages.cjs http://localhost:8787/   (server.mjs with ci-admin / ci-portal)
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const BASE = process.argv[2] || 'http://localhost:8787/';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };

// (in the page) every visible word lighter than it should be, and every field lighter than 600
const SCAN = () => {
  const bad = [], seen = new Set(); let chars = 0;
  const vis = (el) => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && +cs.opacity > 0.05; };
  const name = (el) => { const c = [...el.classList].find((x) => !/^(on|active|sel|done|open|is-|btn$)/.test(x)); return el.tagName.toLowerCase() + (c ? '.' + c : el.id ? '#' + el.id : ''); };
  const where = (el) => { const p = el.parentElement; return (p && p !== document.body ? name(p) + ' > ' : '') + name(el); };
  const fam = (cs) => cs.fontFamily.split(',')[0].replace(/["']/g, '');
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.textContent.replace(/\s+/g, ' ').trim(); if (!/[A-Za-z0-9]/.test(t)) continue;
    const el = n.parentElement; if (!el || el.closest('script,style,noscript,template,[aria-hidden="true"]') || !vis(el)) continue;
    const cs = getComputedStyle(el), wt = +cs.fontWeight, need = /mono/i.test(cs.fontFamily) || el.closest('textarea,select,option,output') ? 600 : 700;
    chars += t.length;
    if (wt < need && !seen.has(where(el) + wt)) { seen.add(where(el) + wt); bad.push(`${where(el)} at ${wt} (${fam(cs)} ${cs.fontSize}): "${t.slice(0, 40)}"`); }
  }
  for (const el of document.querySelectorAll('input,textarea,select')) {
    if (/^(checkbox|radio|range|color|file|hidden|submit|button|image|reset)$/.test(el.type) || !vis(el)) continue;
    const wt = +getComputedStyle(el).fontWeight;
    if (wt < 600 && !seen.has(where(el) + wt)) { seen.add(where(el) + wt); bad.push(`${where(el)} (a field) at ${wt}`); }
  }
  return { bad, chars };
};

(async () => {
  const browser = await chromium.launch();
  const fail = [], errors = []; let pages = 0, chars = 0;
  const ctxOf = async () => { const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    await ctx.route(/canva\.com|drive\.google\.com|pages\.dev|fonts\.googleapis|fonts\.gstatic/, (r) => r.fulfill(/\.js(\?|$)/.test(r.request().url()) ? { status: 200, contentType: 'text/javascript', body: '' } : { status: 200, contentType: 'text/html', body: '<html><body></body></html>' }));
    return ctx; };
  const watch = (p, who) => p.on('pageerror', (e) => errors.push(`${who}: ${e.message}`));
  const look = async (p, label, wait = 350) => { await p.waitForTimeout(wait); const s = await p.evaluate(SCAN); pages++; chars += s.chars; for (const b of s.bad) fail.push(`${label}: ${b}`); };
  const run = async (p, label, code, wait, arg) => { try { await p.evaluate(code, arg); } catch (e) { fail.push(`${label}: could not open (${e.message.split('\n')[0]})`); return; } await look(p, label, wait); };

  // 🔑 the sign-in page
  { const ctx = await ctxOf(), p = await ctx.newPage(); watch(p, 'sign-in'); await p.goto(BASE); await p.waitForSelector('#gate-apass'); await look(p, 'Sign-in'); await ctx.close(); }

  for (const role of ['trainee', 'trainer']) {
    const ctx = await ctxOf(), p = await ctx.newPage(); p.setDefaultTimeout(10000); watch(p, role);
    if (role === 'trainee') await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Bea', last: 'Bold' + Date.now().toString(36), b: 'B100926', exp: Date.now() + 600000 })));
    else { await p.goto(BASE); await p.waitForSelector('#gate-apass'); await p.fill('#gate-apass', 'ci-admin'); await p.click('#gate-box .go'); }
    await p.waitForSelector('.day-card');
    if (role === 'trainee') await p.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); render(); });
    await p.evaluate(() => { window.open = () => null; });
    const R = role[0].toUpperCase() + role.slice(1);
    await run(p, `${R} › Dashboard`, () => goto('dashboard'));

    // every step of every day; a practice also started (its first question), then answered (its feedback)
    const steps = await p.evaluate(() => COURSE.days.flatMap((d) => d.modules.map((m) => [d.day, m.id, m.kind])));
    for (const [day, id, kind] of steps) {
      const label = `${R} › Day ${day} › ${kind} ${id}`;
      await run(p, label, ([d, i]) => openModule(d, i), 400 + (kind === 'guide' ? 300 : 0), [day, id]);
      if (role !== 'trainee' || !(await p.$(`#px-${id}`))) continue;
      const go = await p.$(`#px-${id} .px-kc-intro button.btn-primary, #px-${id} .px-intro button.btn-primary`);
      if (!go) continue;
      await go.click(); await look(p, label + ' (a question)');
      const opt = await p.$(`#px-${id} .px-opt`);
      if (opt) await opt.click(); else { const chk = p.locator(`#px-${id} button`, { hasText: 'Check' }).first(); if (await chk.count()) await chk.click().catch(() => {}); }
      await look(p, label + ' (its answer)');
    }

    if (role === 'trainee') {
      // ✍️ a Knowledge Check to its result card (every answer the first one), then its answer review
      const KC = await p.evaluate(() => stepMods(dayByNum(1)).find((m) => IS_KC(m)).id);
      await p.evaluate((id) => openModule(dayOfModule(id), id), KC); await p.waitForSelector(`#px-${KC}`);
      const go = await p.$(`#px-${KC} .px-kc-intro button.btn-primary`); if (go) await go.click();
      for (let k = 0; k < 80; k++) {
        const w = await p.evaluate((id) => CSPractice.where(id), KC); if (!w || w.at >= w.n) break;
        const box = `#px-${KC}`, st = w.step;
        if (await p.$(`${box} .px-next button`)) { await p.click(`${box} .px-next button`); continue; }   // (answered already: on to the next)
        if (st.t === 'number') { await p.fill(`#px-${KC}-n`, '1'); await p.locator(`${box} button`, { hasText: 'Check' }).first().click(); }
        else if (st.t === 'fields') { for (const [i] of st.fields.entries()) await p.fill(`#px-${KC}-f${i}`, 'x'); await p.locator(`${box} button`, { hasText: 'Check' }).first().click(); }
        else if (st.t === 'pick') { await p.check(`#px-${KC}-p0`); await p.locator(`${box} button`, { hasText: 'Check' }).first().click(); }
        else if (st.t === 'order') { for (const item of st.items) await p.locator(`${box} .px-opt`, { hasText: item }).first().click(); }
        else await p.locator(`${box} .px-opt[data-i="0"]`).click();
        await p.click(`${box} .px-next button`);
      }
      await look(p, `Trainee › ${KC} result card`);
      const rv = p.locator(`#px-${KC} button`, { hasText: /Review|answers/i }).first();
      if (await rv.count()) { await rv.click().catch(() => {}); await look(p, `Trainee › ${KC} answer review`); }

      for (const [label, code] of await p.evaluate(() => COURSE.days.filter((d) => labMods(d).length).flatMap((d) => [['Practice › Day ' + d.day, `goto('practice');CSLabDay.pick(${d.day})`]].concat(labMods(d).map((m) => ['Practice Lab › ' + m.id, `goto('lab','${m.id}')`])))))
        await run(p, `Trainee › ${label}`, code);
      await run(p, 'Trainee › Scorecard', () => goto('scorecard'), 900);
      await run(p, 'Trainee › Live Calls', () => goto('calls', 'hub'));
      for (const id of await p.evaluate(() => (window.CSCalls ? CSCalls.CATS.map((c) => c.id) : [])))
        await run(p, `Trainee › Live Calls › ${id}`, `goto('calls','cat:${id}')`);
    }

    // 📁 the Case Profile and 🗂 the Lien Desk
    for (const [label, code] of await p.evaluate(() => CSCaseProfile.tabs.map((t) => ['Case Profile › ' + t[2], `goto('caseprofile');CSCaseProfile.tab('${t[0]}')`])))
      await run(p, `${R} › ${label}`, code);
    if (role === 'trainee')
      for (const [k, n] of [['tasks', 'Tasks'], ['file', 'Case File'], ['mail', 'Email'], ['drafts', 'Drafts'], ['sheet', 'Net Sheet']])
        await run(p, `Trainee › Lien Desk › ${n}`, `goto('desk');LNDesk.tab('${k}')`);

    if (role === 'trainer') {
      await run(p, 'Trainer › Scorecards', () => goto('scorecards'), 900);
      for (const k of ['cards', 'ranks', 'people', 'sheet', 'weekly', 'kcs']) await run(p, `Trainer › Admin › ${k}`, `goto('admin');LSHAdmin.sub('${k}')`, 900);
      for (const k of ['files', 'videos', 'links']) await run(p, `Trainer › Admin › ${k}`, `goto('admin');LSHAdmin.amc('${k}')`, 700);
      for (const [label, code] of await p.evaluate(() => COURSE.days.filter((d) => labMods(d).length).map((d) => ['Practice › Day ' + d.day, `goto('practice');CSLabDay.pick(${d.day})`])))
        await run(p, `Trainer › ${label}`, code);
      await run(p, 'Trainer › Live Calls', () => goto('calls', 'hub'));
    }

    // 🧰 the pop-up tool windows (the same site, beside the worksheet)
    if (role === 'trainee') {
      for (const q of ['pop=desk&tab=tasks', 'pop=desk&tab=file', 'pop=desk&tab=mail', 'pop=desk&tab=sheet', 'pop=caseprofile']) {
        const w = await ctx.newPage(); watch(w, 'pop-up'); await w.goto(BASE + '?' + q); await w.waitForSelector('.pop-head', { timeout: 10000 }).catch(() => {});
        await look(w, `Trainee › pop-up ${q}`, 700); await w.close();
      }
    }
    await ctx.close();
  }
  await browser.close();
  if (errors.length) fail.push(...errors.map((e) => 'page error: ' + e));
  if (fail.length) { console.error(fail.join('\n')); console.error(`${fail.length} problem(s): text lighter than bold.`); process.exit(1); }
  console.log(`OK: every word bold (700+; typed text and monospace 600) on ${pages} pages and states, ${chars} characters checked.`);
})().catch((e) => { console.error(e); process.exit(1); });
