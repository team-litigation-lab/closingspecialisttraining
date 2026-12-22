// (links-pages.cjs: the page-by-page walk with each 🧪 Practice day tab and the goto() targets; links.cjs is the trainee + trainer walk with signed-in CaseWorX links)
// 🔗 Every link and button resolves (as in the Case Management course's links.cjs). Read at 1366×768 by a trainee who
// arrives from the Portal, with every day open (state.isAdmin for the walk, as CM's trainer view), on: the top bar, the
// dashboard, the 📁 Case Profile's tabs, the 🗂 Lien Desk's tabs, every day's Objectives and every step of its deck,
// the 🧪 Practice Lab page (each day's tab) and every Practice Lab activity:
//   • <a href>: "#id" must be an element on the page; a same-site address (/documents/, /js/ …) is fetched and must
//     answer 200; an external one must be a well-formed http(s) URL (CI cannot reach Canva or Google, so it is not
//     fetched); "#", "" or "javascript:" with nothing to do is a dead end;
//   • a button's or link's onclick: every function it calls (goto, LNDesk.tab, CSJobs.open …) must exist; goto('view')
//     must name a page render() draws, goto('lab', id) a Practice Lab activity and goto('day', n) a day; a same-site
//     address it opens must be served.
// Usage: node .github/scripts/links.cjs [baseUrl]   (with .github/scripts/server.mjs running; needs Playwright)
const { chromium } = require('playwright');
const crypto = require('node:crypto');
const BASE = process.argv[2] || 'http://localhost:8787/';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const failures = []; const fail = (m) => failures.push(m);
(async () => {
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  page.on('pageerror', e => fail(`page error: ${e.message}`));
  await page.route(/canva\.com|fonts\.(googleapis|gstatic)\.com|pages\.dev/, r => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
  await page.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: 'Link', last: 'Walker', b: 'B100926', exp: Date.now() + 300000 })));
  await page.waitForSelector('.day-card');
  await page.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); render(); });   // (every day open: this walks each day as a trainee who has reached it; the day locks have their own check, locks.cjs)
  await page.evaluate(() => { window.open = () => null; });
  const r = await page.evaluate(async () => {
    const sleep = ms => new Promise(f => setTimeout(f, ms));
    const items = [], seen = new Set();
    const collect = (where) => {
      document.body.querySelectorAll('a, button, [onclick]').forEach(el => {
        if (el.closest('#lecture-viewer-pane:not(.open)')) return;   // the closed video viewer: its ↗ gets the video's address when it opens
        const href = el.tagName === 'A' ? el.getAttribute('href') : null, oc = el.getAttribute('onclick') || '';
        const label = (el.textContent || el.getAttribute('aria-label') || el.title || '').trim().replace(/\s+/g, ' ').slice(0, 50);
        const key = `${href}|${oc}`; if (seen.has(key)) return; seen.add(key);
        items.push({ where, tag: el.tagName.toLowerCase(), href, oc, label });
      });
    };
    // the pictures and frames each page shows (deck slides, the case's documents): a same-site one must be served
    const media = new Map();
    const collectMedia = (where) => document.body.querySelectorAll('img[src], iframe[src], source[src], video[src]').forEach(el => {
      let u = null; try { u = new URL(el.getAttribute('src'), location.href); } catch (e) { return; }
      if (u.origin === location.origin && !media.has(u.pathname)) media.set(u.pathname, `${where}: ${el.tagName.toLowerCase()}`); });
    let pages = 0;
    const at = async (where, fn) => { try { fn(); } catch (e) { items.push({ where, tag: 'page', href: null, oc: '', label: '', err: e.message }); return; } await sleep(60); collect(where); collectMedia(where); pages++; };
    await at('Dashboard', () => goto('dashboard'));
    await at('Scorecard', () => goto('scorecard'));
    if (window.CSCaseProfile) for (const [id, , label] of CSCaseProfile.tabs) await at(`📁 Case Profile · ${label}`, () => { goto('caseprofile'); CSCaseProfile.tab(id); });
    if (window.LNDesk) for (const t of ['file', 'mail', 'drafts', 'sheet', 'tasks']) await at(`🗂 Lien Desk · ${t}`, () => { goto('desk'); LNDesk.tab(t); });
    state.isAdmin = true; state.traineeView = true;   // every day open, as a trainee sees it
    await at('Practice Lab page', () => goto('practice'));
    for (const d of COURSE.days) {
      if (window.CSLabDay) await at(`Practice Lab page · Day ${d.day} tab`, () => { goto('practice'); CSLabDay.pick(d.day); });
      await at(`Day ${d.day} Objectives`, () => goto('day', d.day));
      const steps = stepsOf(d);
      for (let i = 0; i < steps.length; i++) await at(`Day ${d.day} step ${i + 1} (${steps[i].type}${steps[i].module ? ' ' + steps[i].module.id : ''})`, () => { state.dayNum = d.day; state.step = i; goto('player'); });
      for (const m of labMods(d)) await at(`Practice Lab ${m.id}`, () => goto('lab', m.id));
    }
    const src = await (await fetch(location.pathname)).text();
    const drawn = new Set([...src.matchAll(/state\.view\s*===\s*["'](\w+)["']/g)].map(m => m[1]));
    const evalG = (0, eval);
    const fnOk = path => { try { return evalG(`typeof ${path}`) === 'function'; } catch (e) { return false; } };
    const defined = root => { try { return evalG(`typeof ${root}`) !== 'undefined'; } catch (e) { return false; } };
    const SKIP = new Set(['if', 'for', 'while', 'switch', 'return', 'function', 'typeof', 'new', 'catch', 'this', 'event', 'Math', 'JSON', 'String', 'Number', 'Object', 'Array', 'Boolean', 'Date', 'parseInt', 'parseFloat', 'isNaN', 'encodeURIComponent', 'decodeURIComponent', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'alert', 'confirm', 'prompt']);
    const out = { bad: [], fetch: [], ext: 0, calls: 0, targets: 0, items: items.length, pages };
    for (const it of items) {
      const at = `${it.where}: ${it.tag} "${it.label}"`;
      if (it.err) { out.bad.push(`${it.where}: the page did not draw (${it.err})`); continue; }
      if (it.tag === 'a' && it.href != null) {
        const h = it.href.trim();
        if (h === '' || h === '#' || /^javascript:/i.test(h)) { if (!it.oc) out.bad.push(`${at}: href="${h}" is a dead end`); else if (h === '#' && !/preventDefault|return false/.test(it.oc)) out.bad.push(`${at}: href="#" jumps to the top of the page (its onclick does not stop it)`); }
        else if (/^#/.test(h)) { if (!document.getElementById(h.slice(1))) out.bad.push(`${at}: ${h} is not on the page`); }
        else if (/^(mailto|tel):/i.test(h)) {}
        else { let u = null; try { u = new URL(h, location.href); } catch (e) {}
          if (!u || !/^https?:$/.test(u.protocol)) out.bad.push(`${at}: "${h}" is not a well-formed address`);
          else if (u.origin === location.origin) out.fetch.push({ at, url: u.pathname + u.search });
          else { out.ext++; if (!/\./.test(u.hostname)) out.bad.push(`${at}: "${h}" is not a well-formed address`); } }
      } else if (it.tag === 'a' && !it.oc) out.bad.push(`${at}: a link with no href and nothing to do`);
      if (it.oc) {
        const calls = [...it.oc.matchAll(/(^|[^\w$.'"`])([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*\(/g)].map(m => m[2]);
        for (const c of calls) { const root = c.split('.')[0]; if (SKIP.has(root) || /^(this|event|document|window\.event)\b/.test(c)) continue;
          if (c.split('.').length > 1 && ['document', 'window', 'location', 'history', 'navigator', 'console', 'localStorage', 'sessionStorage', 'state'].includes(root)) continue;
          out.calls++;
          if (!defined(root)) out.bad.push(`${at}: its onclick calls ${c}(), and ${root} does not exist`);
          else if (!fnOk(c)) out.bad.push(`${at}: its onclick calls ${c}(), which is not a function`); }
        for (const m of it.oc.matchAll(/\bgoto\(\s*['"](\w*)['"]\s*(?:,\s*['"]?([\w-]+)['"]?)?/g)) { out.targets++; const v = m[1], id = m[2];
          if (v === 'day') { if (id && /^\d+$/.test(id) && !dayByNum(id)) out.bad.push(`${at}: goto('day', ${id}): there is no Day ${id}`); }
          else if (v === 'lab') { if (id && /-/.test(id) && !moduleById(id)) out.bad.push(`${at}: goto('lab', '${id}'): no such activity`); }
          else if (!drawn.has(v)) out.bad.push(`${at}: goto('${v}'): no such page`); }
        [...it.oc.matchAll(/['"`]((?:https?:\/\/|\/)[^'"`\s]+)['"`]/g)].forEach(m => { let u = null; try { u = new URL(m[1], location.href); } catch (e) {}
          if (!u) out.bad.push(`${at}: its onclick opens "${m[1]}", not a well-formed address`); else if (u.origin === location.origin) out.fetch.push({ at, url: u.pathname + u.search }); else out.ext++; });
      }
    }
    media.forEach((at, url) => out.fetch.push({ at, url }));
    const urls = [...new Set(out.fetch.map(f => f.url))], status = {};
    await Promise.all(urls.map(async u => { try { const res = await fetch(u, { method: 'GET', headers: { Range: 'bytes=0-0' } }); status[u] = res.status; } catch (e) { status[u] = 0; } }));
    out.fetch.forEach(f => { const s = status[f.url]; if (![200, 206, 304].includes(s)) out.bad.push(`${f.at}: ${f.url} answers ${s}`); });
    out.files = urls.length;
    return out;
  });
  [...new Set(r.bad)].forEach(fail);
  await browser.close();
  if (failures.length) { console.log(`✗ Links and buttons (${failures.length}):\n  ` + failures.slice(0, 120).join('\n  ')); process.exit(1); }
  console.log(`🔗 Links and buttons: ${r.items} on ${r.pages} pages (dashboard, Case Profile, Lien Desk, Objectives, every day step, the Practice Lab page and every activity); ${r.files} same-site files (links, deck pictures, documents) answer 200, ${r.calls} onclick calls name a function that exists, ${r.targets} goto() targets exist, ${r.ext} external links are well-formed, and no "#" is a dead end.`);
})().catch(e => { console.log('✗ ' + (e && e.stack || e)); process.exit(1); });
