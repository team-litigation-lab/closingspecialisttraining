// Every link and button resolves, as in the CM course's links check: on the dashboard, every Day page, every step of
// every day (each lesson deck slide, guide, video, Knowledge Check and Skill Activity), the 🧪 Practice Lab and each of its
// activities, the Lien Desk and the 📁 Case Profile, seen by a trainee and again by a trainer (every day open):
//   • <a href>: a same-site address (/decks/, /handouts/, /canva/, /js/ …) is fetched and must answer 200; "#id" must be
//     an element on the page; an external one must be a well-formed http(s) URL (CI can't reach Canva or Google, so
//     it isn't fetched; run with --external to fetch them too); "#", "" or "javascript:" with nothing to do is a dead end;
//     an external link opens in a new tab (target="_blank"), so the trainee never loses their place in the course (the
//     top bar's 🎓 LSH Academy Index, the way out to the Portal, opens in place);
//   • 🔑 a CaseWorX link opens signed in, as in the CM course: js/lsh-tool-links.js adds a fresh ?ticket= to it;
//   • a button's or link's onclick: every function it calls (goto, LNDesk.open, csJobs.go …) must exist, and a same-site
//     address it opens (window.open('/handouts/…')) must be served.
// Usage: node .github/scripts/links.cjs [baseUrl] [--external]
//        (with .github/scripts/server.mjs running, MASTER_ADMIN_PASSWORD=ci-admin PORTAL_SSO_SECRET=ci-portal)
const { chromium } = require('playwright');
const crypto = require('node:crypto');

const args = process.argv.slice(2);
const EXTERNAL = args.includes('--external');
const BASE = args.find((a) => !a.startsWith('--')) || 'http://localhost:8787/';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const failures = []; const fail = (m) => failures.push(m);

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  await ctx.route(/canva\.com|drive\.google\.com|fonts\.(googleapis|gstatic)\.com|docs\.google\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<html><body>stub</body></html>' }));
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fail(`page error: ${e.message}`));
  const t = ticket({ first: 'Link', last: 'Walker' + String(Date.now()).slice(-5).replace(/\d/g, (d) => 'abcdefghij'[d]), b: 'B100926', exp: Date.now() + 5 * 60 * 1000 });
  await page.goto(BASE + '?ticket=' + encodeURIComponent(t));
  await page.waitForSelector('.day-card');
  await page.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); saveTrainee(); render(); });   // (every day open: this walks each day as a trainee who has reached it; the day locks have their own check, locks.cjs)
  await page.evaluate(() => { window.open = () => null; window.print = () => {}; });

  const r = await page.evaluate(async () => {
    const sleep = (ms) => new Promise((f) => setTimeout(f, ms));
    const items = [], seen = new Set();
    const collect = (where) => {
      const root = document.getElementById('app') || document.body;
      [root, document.getElementById('overlay')].filter(Boolean).forEach((rt) => rt.querySelectorAll('a, button, [onclick]').forEach((el) => {
        const href = el.tagName === 'A' ? el.getAttribute('href') : null, oc = el.getAttribute('onclick') || '';
        const label = (el.textContent || el.getAttribute('aria-label') || el.title || '').trim().replace(/\s+/g, ' ').slice(0, 50);
        const key = `${href}|${oc}|${el.getAttribute('target') || ''}`; if (seen.has(key)) return; seen.add(key);
        items.push({ where, tag: el.tagName.toLowerCase(), href, oc, label, target: el.getAttribute('target') || '', out: el.classList.contains('nav-out') });
      }));
    };
    const visit = async (where, fn) => { try { closeOverlay(); fn(); await sleep(40); collect(where); } catch (e) { items.push({ where, error: String(e && e.message || e) }); } };
    let steps = 0;
    const walk = async (who) => {
      await visit(`${who} · dashboard`, () => goto('dashboard'));
      for (const d of COURSE.days) {
        await visit(`${who} · Day ${d.day} page`, () => goto('day', d.day));
        const ss = stepsOf(d);
        for (let i = 0; i < ss.length; i++) {
          state.dayNum = d.day; state.step = i; steps++;
          await visit(`${who} · Day ${d.day} step ${i + 1} (${(ss[i].module && ss[i].module.id) || ss[i].kind || ss[i].type || ''})`, () => goto('player'));
        }
      }
      await visit(`${who} · Practice Lab`, () => goto('practice'));
      for (const m of ALL_MODULES.filter((x) => x.kind === 'practice' || x.kind === 'lab')) await visit(`${who} · Practice Lab: ${m.id}`, () => goto('lab', m.id));
      await visit(`${who} · Lien Desk`, () => goto('desk'));
      await visit(`${who} · Case Profile`, () => goto('caseprofile'));
    };
    await walk('trainee');
    state.isAdmin = true;
    await walk('trainer');
    for (const v of ['admin', 'scorecards']) await visit(`trainer · ${v}`, () => goto(v));
    goto('dashboard');

    const evalG = (0, eval);
    const fnOk = (p) => { try { return evalG(`typeof ${p}`) === 'function'; } catch (e) { return false; } };
    const defined = (root) => { try { return evalG(`typeof ${root}`) !== 'undefined'; } catch (e) { return false; } };
    const SKIP = new Set(['if', 'for', 'while', 'switch', 'return', 'function', 'typeof', 'new', 'catch', 'this', 'event', 'Math', 'JSON', 'String', 'Number', 'Object', 'Array', 'Boolean', 'Date', 'parseInt', 'parseFloat', 'isNaN', 'encodeURIComponent', 'decodeURIComponent', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'alert', 'confirm', 'prompt']);
    const out = { bad: [], fetch: [], ext: [], calls: 0, items: 0, steps };
    for (const it of items) {
      if (it.error) { out.bad.push(`${it.where}: the view throws: ${it.error}`); continue; }
      out.items++;
      const at = `${it.where}: ${it.tag} "${it.label}"`;
      if (it.tag === 'a' && it.href != null) {
        const h = it.href.trim();
        if (h === '' || h === '#' || /^javascript:/i.test(h)) { if (!it.oc) out.bad.push(`${at}: href="${h}" is a dead end`); else if (h === '#' && !/preventDefault|return false/.test(it.oc)) out.bad.push(`${at}: href="#" jumps to the top of the page (its onclick does not stop it)`); }
        else if (/^#/.test(h)) { if (!document.getElementById(h.slice(1))) out.bad.push(`${at}: ${h} is not on the page`); }
        else if (/^(mailto|tel):/i.test(h)) {}
        else { let u = null; try { u = new URL(h, location.href); } catch (e) {}
          if (!u || !/^https?:$/.test(u.protocol)) out.bad.push(`${at}: "${h}" is not a well-formed address`);
          else if (u.origin === location.origin) out.fetch.push({ at, url: u.pathname + u.search });
          else { if (!/\./.test(u.hostname)) out.bad.push(`${at}: "${h}" is not a well-formed address`);
            else if (it.target !== '_blank' && !it.out) out.bad.push(`${at}: the external link ${u.hostname} opens in the course's own tab (no target="_blank")`);
            out.ext.push({ at, url: u.href }); } }
      } else if (it.tag === 'a' && !it.oc) out.bad.push(`${at}: a link with no href and nothing to do`);
      if (it.oc) {
        const calls = [...it.oc.matchAll(/(^|[^\w$.'"`])([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)\s*\(/g)].map((m) => m[2]);
        for (const c of calls) { const root = c.split('.')[0]; if (SKIP.has(root) || /^(this|event|document|window\.event)\b/.test(c)) continue;
          if (c.split('.').length > 1 && ['document', 'window', 'location', 'history', 'navigator', 'console', 'localStorage', 'sessionStorage', 'state'].includes(root)) continue;
          out.calls++;
          if (!defined(root)) out.bad.push(`${at}: its onclick calls ${c}(), and ${root} does not exist`);
          else if (!fnOk(c)) out.bad.push(`${at}: its onclick calls ${c}(), which is not a function`); }
        [...it.oc.matchAll(/['"`]((?:https?:\/\/|\/)[^'"`\s$]+)['"`]/g)].forEach((m) => { let u = null; try { u = new URL(m[1], location.href); } catch (e) {}
          if (!u) out.bad.push(`${at}: its onclick opens "${m[1]}", not a well-formed address`); else if (u.origin === location.origin) out.fetch.push({ at, url: u.pathname + u.search }); else out.ext.push({ at, url: u.href }); });
      }
    }
    const urls = [...new Set(out.fetch.map((f) => f.url))], status = {};
    await Promise.all(urls.map(async (u) => { try { const res = await fetch(u, { headers: { Range: 'bytes=0-0' } }); status[u] = res.status; } catch (e) { status[u] = 0; } }));
    out.fetch.forEach((f) => { const s = status[f.url]; if (![200, 206, 304].includes(s)) out.bad.push(`${f.at}: ${f.url} answers ${s}`); });
    out.files = urls.length;
    return out;
  });
  [...new Set(r.bad)].forEach(fail);
  // 🔑 CaseWorX opens signed in: the trainee's link to their Training Library file gets a fresh ticket on the way out
  const cw = await page.evaluate(async () => { state.isAdmin = false; const u = 'https://lshcasemanagementtraining-trainingcrm.pages.dev/?mock=CW-TEST&program=cs&from=cs';
    return { tool: !!(window.LSHToolLinks && LSHToolLinks.isTool(u)), out: window.LSHToolLinks ? await LSHToolLinks.ticketed(u) : '' }; });
  if (!cw.tool) fail('js/lsh-tool-links.js does not treat a CaseWorX address as a training tool');
  else if (!/[?&]ticket=[\w-]+\.[\w-]+/.test(cw.out)) fail(`a CaseWorX link does not get the trainee's ticket: ${cw.out}`);

  // --external: fetch each external address once (a debugging run; CI has no route to Canva or Google)
  const extUrls = [...new Set(r.ext.map((e) => e.url))];
  if (EXTERNAL) {
    const bad = {};
    for (const u of extUrls) {
      if (/\.example(\/|$|\?)/.test(new URL(u).hostname + '/')) continue;   // the training replicas' fictional sites
      try { const res = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'Mozilla/5.0 link-check' } }); // (a Portal launch link answers 401 without the Portal's sign-in; a site behind Cloudflare's "Just a moment…" bot check answers 403 to a script, and opens in a browser)
        if (res.status >= 400 && !(res.status === 401 && /\/api\/launch\b/.test(u)) && !(res.status === 403 && res.headers.get('cf-mitigated') === 'challenge')) bad[u] = res.status; }
      catch (e) { bad[u] = 'no answer (' + (e.cause && e.cause.code || e.message) + ')'; }
    }
    r.ext.forEach((e) => { if (bad[e.url] != null) fail(`${e.at}: ${e.url} answers ${bad[e.url]}`); });
  }
  await browser.close();
  const uniq = [...new Set(failures)];
  if (uniq.length) { console.log(`✗ Links and buttons (${uniq.length}):\n  ` + uniq.slice(0, 120).join('\n  ')); process.exit(1); }
  console.log(`OK: links and buttons: ${r.items} on ${r.steps} lesson steps, the Day pages, the Practice Lab, the Lien Desk, the Case Profile and Admin; ${r.files} same-site files answer 200, ${r.calls} onclick calls name a function that exists, ${extUrls.length} external links are well-formed and open in a new tab${EXTERNAL ? ' and answer' : ''}, and no "#" is a dead end.`);
})().catch((e) => { console.log('✗ ' + (e && e.stack || e)); process.exit(1); });
