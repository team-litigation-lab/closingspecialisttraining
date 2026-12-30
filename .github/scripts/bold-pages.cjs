// 🔠 Bold, dark text everywhere: every word on every page is bold (700 or heavier), as the 📘 Guides are. What you type
// (fields and the Net Sheet's cells) and the monospace letters and case numbers are 600 (that font's heaviest), and nothing is
// lighter. And no word on a light background is grey or faded: dark ink or the site's navy (light text stays on dark panels,
// colours such as gold, green and red stay; a disabled button, such as a check's answers once answered, may stay faded).
// Walked: the sign-in page; as a trainee, every step of every day and inside every practice (a question, then its answer),
// a Knowledge Check to its result card, the Practice Lab, the Case Profile, the Lien Desk and its pop-up windows, the
// Scorecard and Live Calls; as a trainer, the dashboard, every step, the Scorecards, every Admin tab and the Case Profile.
// Usage: node .github/scripts/bold-pages.cjs http://localhost:8787/   (server.mjs with ci-admin / ci-portal)
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const BASE = process.argv[2] || 'http://localhost:8787/';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };

// (in the page) every visible word lighter than it should be or grey on a light background, and every field lighter than 600
const SCAN = () => {
  document.getAnimations().forEach((a) => { try { a.finish(); } catch (e) {} });   // (a card mid fade-in is not faded text)
  const bad = [], seen = new Set(); let chars = 0;
  const rgba = (s) => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [v[0], v[1], v[2], v.length > 3 ? v[3] : 1]; };
  const mix = (f, b, a) => [0, 1, 2].map((i) => f[i] * a + b[i] * (1 - a));
  const lum = (c) => { const t = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * t[0] + 0.7152 * t[1] + 0.0722 * t[2]; };
  const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  // what is behind an element: its own and its ancestors' backgrounds, layered (a gradient lies over its element's colour)
  const behind = (el) => { const layers = []; let op = 1;
    for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const cs = getComputedStyle(a); op *= +cs.opacity;
      const c = rgba(cs.backgroundColor), gi = cs.backgroundImage;
      if (gi && gi !== 'none' && /gradient/.test(gi)) { const cols = (gi.match(/rgba?\([^)]+\)/g) || []).map(rgba).filter(Boolean);
        if (cols.length) { const avg = [0, 1, 2].map((i) => cols.reduce((t, x) => t + x[i], 0) / cols.length), al = cols.reduce((t, x) => t + x[3], 0) / cols.length; if (al > 0.02) layers.push([...avg, al]); if (al > 0.95) break; } }
      if (c && c[3] > 0.02) { layers.push(c); if (c[3] > 0.95) break; } }
    let bg = [255, 255, 255]; for (let i = layers.length - 1; i >= 0; i--) bg = mix(layers[i], bg, layers[i][3]);
    return { bg, op }; };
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
    // grey (or faded) on a light background: lighter than dark ink, not a colour, not light text
    const raw = rgba(cs.color); if (!raw || el.closest(':disabled,[aria-disabled="true"]')) continue;
    const { bg, op } = behind(el), c = mix(raw, bg, raw[3] * op), L = lum(c), chroma = Math.max(...c) - Math.min(...c);
    if (lum(bg) >= 0.45 && chroma <= 50 && L > 0.045 && L <= 0.6 && !seen.has(where(el) + 'grey')) { seen.add(where(el) + 'grey'); bad.push(`${where(el)} grey ${hex(c)} (${cs.color}) on ${hex(bg)}: "${t.slice(0, 40)}"`); }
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
      let marked = false;   // (the walk above has answered the first question already: the first one still to answer is marked)
      for (let k = 0; k < 80; k++) {
        const w = await p.evaluate((id) => CSPractice.where(id), KC); if (!w || w.at >= w.n) break;
        const box = `#px-${KC}`, st = w.step;
        if (await p.$(`${box} .px-next button`)) { await p.click(`${box} .px-next button`); continue; }   // (answered already: on to the next)
        // 🤔 the first question still to answer marked not sure, then answered right: the mark on its bar, and later the result card, the review and the hub
        if (!marked && st.t === 'choice' && await p.$(`${box} .px-unsure`)) { marked = true; await p.click(`${box} .px-unsure`); await look(p, 'Trainee › 🤔 a question marked not sure');
          await p.locator(`${box} .px-opt[data-i="${st.options.findIndex((o) => o.ok)}"]`).click(); await look(p, 'Trainee › 🤔 marked not sure, answered right'); await p.click(`${box} .px-next button`); continue; }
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
      // 📝 a note on a miss, being written and saved from the review, then 📝 My notes in the 🔁 window over the Practice page
      const nb = p.locator(`#px-rvw-${KC} .px-note`).first();
      if (await nb.count()) { await nb.locator('summary').click(); await nb.locator('textarea').fill('Check the date of loss first.'); await look(p, 'Trainee › 📝 a note being written');
        await nb.locator('button', { hasText: 'Save note' }).click(); await look(p, 'Trainee › 📝 a note saved');
        await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
        await run(p, 'Trainee › 📝 My notes', () => { goto('practice'); setTimeout(() => CSPractice.notes(), 300); }, 900);
        await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close())); }

      for (const [label, code] of await p.evaluate(() => COURSE.days.filter((d) => labMods(d).length).flatMap((d) => [['Practice › Day ' + d.day, `goto('practice');CSLabDay.pick(${d.day})`]].concat(labMods(d).map((m) => ['Practice Lab › ' + m.id, `goto('lab','${m.id}')`])))))
        await run(p, `Trainee › ${label}`, code);
      // 🧮 / 🎲 the practice windows over the Practice page (js/cs-practice.js): the drills, a case missed and its result, a mixed review
      await run(p, 'Trainee › 🧮 Number drills', "goto('practice');CSPractice.drills('')");
      await run(p, 'Trainee › 🧮 a drill case', () => CSPractice.drills('trust'));
      for (let k = 0; k < 12; k++) { const w = await p.evaluate(() => CSPractice.where('cs-drills')); if (!w || w.at >= w.n) break;
        if (!k && await p.$('#px-cs-drills .px-clue-b')) { await p.click('#px-cs-drills .px-clue-b'); await look(p, 'Trainee › 💡 a drill step\'s hint'); }   // (💡 its hint, opened)
        await p.fill('#px-cs-drills-n', String(k ? w.step.answer : w.step.answer + 1)); await p.locator('#px-cs-drills button', { hasText: 'Check' }).first().click();
        if (!k) await look(p, 'Trainee › 🧮 a drill figure missed');
        await p.click('#px-cs-drills .px-next button'); }
      await look(p, 'Trainee › 🧮 a drill result');
      // 🔍 the Closing Statement drill: the statement among its papers, a line picked wrong
      await run(p, 'Trainee › 🔍 the Closing Statement drill', () => CSPractice.drills('closing'));
      { const w = await p.evaluate(() => CSPractice.where('cs-drills')); if (w && w.step && w.step.t === 'choice') { await p.locator(`#px-cs-drills .px-opt[data-i="${w.step.options.findIndex((o) => !o.ok)}"]`).click(); await look(p, 'Trainee › 🔍 a Closing Statement line picked wrong'); } }
      // 🧲 the liens drill: its papers sorted (one wrong), each saying why; then 🔎 a figure that's a common mistake, named
      await run(p, 'Trainee › 🧲 the liens drill', () => CSPractice.drills('liens'));
      { const w = await p.evaluate(() => CSPractice.where('cs-drills'));
        if (w && w.step && w.step.t === 'pick') { for (const [i, x] of w.step.items.entries()) if (!!x.ok !== (i === 0)) await p.check(`#px-cs-drills-p${i}`);
          await p.locator('#px-cs-drills button', { hasText: 'Check' }).first().click(); await look(p, 'Trainee › 🧲 the papers sorted, each saying why');
          await p.click('#px-cs-drills .px-next button'); const w2 = await p.evaluate(() => CSPractice.where('cs-drills'));
          await p.locator(`#px-cs-drills .px-opt[data-i="${w2.step.options.findIndex((o) => o.ok)}"]`).click(); await p.click('#px-cs-drills .px-next button');
          const w3 = await p.evaluate(() => CSPractice.where('cs-drills'));
          if (w3.step.slips && w3.step.slips.length) { await p.fill('#px-cs-drills-n', String(w3.step.slips[0][0])); await p.locator('#px-cs-drills button', { hasText: 'Check' }).first().click(); await look(p, 'Trainee › 🔎 a common mistake named'); } } }
      await p.evaluate(() => { const d = document.getElementById('px-win'); if (d && d.open) d.close(); });
      // 🔁 Go over what you missed, with 📉 the weakest parts of the checks taken
      await run(p, 'Trainee › 🔁 Go over what you missed', () => { goto('practice'); setTimeout(() => CSPractice.hub(), 300); }, 900);
      await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
      // 🤔 the round of the ones right but not sure of, from the hub
      await run(p, 'Trainee › 🤔 the ones not sure of, practised', (id) => CSPractice.practiseDoubts(id), 900, KC);
      await run(p, 'Trainee › 🎲 Mixed review', () => CSPractice.mix(true));
      if (await p.$('#px-cs-mix .px-kc-intro .btn-primary')) { await p.click('#px-cs-mix .px-kc-intro .btn-primary'); await look(p, 'Trainee › 🎲 a mixed question'); }
      // (🤔 the one marked not sure, dealt after the misses: its bar says so)
      for (let k = 0; k < 10; k++) { const w = await p.evaluate(() => CSPractice.where('cs-mix')); if (!w || w.at >= w.n || !w.step) break;
        if (w.step.doubt) { await look(p, 'Trainee › 🎲 a 🤔 one in the mix'); break; }
        if (w.step.t !== 'choice') break; await p.locator('#px-cs-mix .px-opt[data-i="0"]').click(); await p.click('#px-cs-mix .px-next button'); }
      await p.evaluate(() => { const d = document.getElementById('px-win'); if (d && d.open) d.close(); });
      // 📈 the check taken again: the result card shows the scores, attempt by attempt
      await run(p, 'Trainee › 📈 a check taken again', (id) => { openModule(dayOfModule(id), id); CSPractice.reset(id);
        for (;;) { const w = CSPractice.where(id); if (w.at >= w.n) break; const st = w.step;
          if (st.t === 'choice') CSPractice.choose(id, st.options.findIndex((o) => o.ok));
          else if (st.t === 'number') { document.getElementById(`px-${id}-n`).value = String(st.answer); CSPractice.checkNumber(id); }
          else if (st.t === 'pick') { st.items.forEach((x, i) => { document.getElementById(`px-${id}-p${i}`).checked = !!x.ok; }); CSPractice.checkPick(id); }
          else if (st.t === 'fields') { st.fields.forEach((f, i) => { document.getElementById(`px-${id}-f${i}`).value = f.answer; }); CSPractice.checkFields(id); }
          else if (st.t === 'order') st.items.forEach((_, i) => CSPractice.pick(id, i));
          CSPractice.next(id); } }, 900, KC);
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
  if (fail.length) { console.error(fail.join('\n')); console.error(`${fail.length} problem(s): text lighter than bold, or grey on a light background.`); process.exit(1); }
  console.log(`OK: every word bold (700+; typed text and monospace 600) and none grey on a light background, on ${pages} pages and states, ${chars} characters checked.`);
})().catch((e) => { console.error(e); process.exit(1); });
