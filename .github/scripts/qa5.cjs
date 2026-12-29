// The fifth QA crawl's fixes, each checked on its own (✓ / ✗). Two parts: what the course teaches (the files, no browser)
// and the flows (a browser on the site). The Live Calls grading (worker.js) is checked in ai-call.cjs (QA5 1-4), the staff
// edition in staff-walk.cjs and staff-records.mjs.
//   Content:  C6 a spouse sponsor whose own employer's plan is the family's is in the Selected Reserve (TRICARE Reserve
//             Select), not on active duty (every spouse case; README); C7 the VA's slide: a written compromise or waiver,
//             nothing off by formula; C8 the full Lien Negotiator Part 2 deck (canva/ln2.html, its JSON): a fully insured
//             plan is still ERISA, the Big Four slide opens Medicare, the VA and TRICARE as the course does, Medicaid is
//             notified, the "Specialist" acts; C9 the handout PDFs (std-ln2, std-hs4, std-ln1) say what their decks say;
//             C11 Medicare is opened with the Proof of Representation (Day 2's Knowledge Check and the slide behind it).
//   Flows:    C6 the job's TRICARE letter and DD 2527 on John Doe's case; C10 File E stays John Doe's when the VA &
//             TRICARE letters are renamed for the trainee's client; T1 the Your Case card's words have a tooltip (390);
//             T2 a live call refused with 403 on a line: Close this call, and it isn't left "in progress".
// Usage: node .github/scripts/qa5.cjs http://localhost:8787/   (server.mjs with MASTER_ADMIN_PASSWORD=ci-admin PORTAL_SSO_SECRET=ci-portal)
//        SHOTS=<dir> also saves the changed screens; QA5_ONLY=<regex> runs only the checks it matches.
const { chromium } = require('playwright');
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), zlib = require('node:zlib');
const assert = require('node:assert/strict');
const BASE = process.argv[2] || 'http://localhost:8787/';
const SHOTS = process.env.SHOTS || '';
const ROOT = path.join(__dirname, '..', '..');
const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };
const RUN = Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 5);
const failed = [];
async function fix(name, fn) {
  if (process.env.QA5_ONLY && !new RegExp(process.env.QA5_ONLY).test(name)) return;
  try { await fn(); console.log(`  ✓ ${name}`); }
  catch (e) { failed.push(name); console.log(`  ✗ ${name}\n      ${String(e && e.message || e).split('\n').filter((x) => x.trim()).slice(0, 5).join(' ¦ ').slice(0, 600)}`); }
}
const shot = async (p, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
// 📄 the words of a PDF the site's handouts are (Chromium's: each font's ToUnicode map), with no spaces, to look phrases up in
function pdfText(file) {
  const raw = fs.readFileSync(file), s = raw.toString('latin1'), objs = {};
  const re = /(\d+) 0 obj\b/g; let m; const starts = [];
  while ((m = re.exec(s))) starts.push([Number(m[1]), m.index + m[0].length]);
  for (const [n, at] of starts) {
    const end = s.indexOf('endobj', at); const body = s.slice(at, end); let dict = body, data = null;
    const si = body.indexOf('stream'); if (si >= 0 && /^stream\r?\n/.test(body.slice(si))) { dict = body.slice(0, si); let d0 = si + 6; if (body[d0] === '\r') d0++; if (body[d0] === '\n') d0++;
      const len = /\/Length (\d+)(?! \d+ R)/.exec(dict); const bytes = raw.subarray(at + d0, at + d0 + (len ? Number(len[1]) : body.indexOf('endstream') - d0));
      try { data = /FlateDecode/.test(dict) ? zlib.inflateSync(bytes).toString('latin1') : bytes.toString('latin1'); } catch (e) { data = ''; } }
    objs[n] = { dict, data };
  }
  const ref = (d, k) => { const x = new RegExp('/' + k + ' (\\d+) 0 R').exec(d); return x ? Number(x[1]) : null; };
  const cmaps = {};
  const cmapOf = (n) => { if (cmaps[n]) return cmaps[n]; const map = {}, t = (objs[n] && objs[n].data) || '';
    const hex = (h) => { let o = ''; for (let i = 0; i < h.length; i += 4) o += String.fromCharCode(parseInt(h.slice(i, i + 4), 16)); return o; };
    for (const b of t.match(/beginbfchar[\s\S]*?endbfchar/g) || []) for (const x of b.matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g)) map[parseInt(x[1], 16)] = hex(x[2]);
    for (const b of t.match(/beginbfrange[\s\S]*?endbfrange/g) || []) for (const x of b.matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(<([0-9a-fA-F]+)>|\[([^\]]*)\])/g)) {
      const a = parseInt(x[1], 16), z = parseInt(x[2], 16);
      if (x[4]) { const base = parseInt(x[4], 16); for (let c = a; c <= z; c++) map[c] = String.fromCharCode(base + c - a); }
      else { const arr = [...x[5].matchAll(/<([0-9a-fA-F]+)>/g)].map((y) => hex(y[1])); for (let c = a; c <= z; c++) map[c] = arr[c - a] || ''; } }
    return (cmaps[n] = map); };
  const pages = [];
  for (const [n, o] of Object.entries(objs)) {
    if (!/\/Type\s*\/Page\b/.test(o.dict)) continue;
    let res = o.dict; const rr = ref(o.dict, 'Resources'); if (rr != null) res = objs[rr].dict;
    let fd = /\/Font\s*<<([\s\S]*?)>>/.exec(res); let fonts = {};
    if (!fd) { const fr = ref(res, 'Font'); if (fr != null) fd = [0, objs[fr].dict]; }
    if (fd) for (const x of fd[1].matchAll(/\/(\S+?) (\d+) 0 R/g)) { const tu = ref(objs[x[2]].dict, 'ToUnicode'); fonts[x[1]] = tu != null ? cmapOf(tu) : {}; }
    const cs = []; const c1 = /\/Contents\s*\[([^\]]*)\]/.exec(o.dict); if (c1) for (const x of c1[1].matchAll(/(\d+) 0 R/g)) cs.push(Number(x[1])); else { const c = ref(o.dict, 'Contents'); if (c != null) cs.push(c); }
    let out = '', font = {};
    for (const c of cs) { const t = objs[c].data || '';
      for (const tk of t.matchAll(/\/(\S+)\s+[\d.]+\s+Tf|\[((?:[^\]\\]|\\.)*)\]\s*TJ|<([0-9a-fA-F]*)>\s*Tj|(ET)/g)) {
        if (tk[1]) font = fonts[tk[1]] || {};
        else if (tk[4]) out += '\n';
        else { const hexes = tk[2] != null ? [...tk[2].matchAll(/<([0-9a-fA-F]*)>/g)].map((y) => y[1]) : [tk[3]];
          for (const h of hexes) for (let i = 0; i < h.length; i += 4) out += font[parseInt(h.slice(i, i + 4), 16)] || ''; } } }
    pages.push(out);
  }
  return pages.join('\n');
}

const flat = (t) => String(t).replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/\s+/g, '');
const has = (hay, phrase) => flat(hay).includes(flat(phrase));
// (in a PDF the emoji and arrows are pictures, not text: its words are compared letters and digits only)
const words = (t) => String(t).replace(/[^A-Za-z0-9]/g, ''), hasW = (hay, phrase) => words(hay).includes(words(phrase));

async function open(browser, vp, who, opts = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  await ctx.route(/canva\.com|drive\.google\.com|fonts\.(googleapis|gstatic)\.com|pages\.dev/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '' }));
  if (opts.ai) await ctx.route('**/api/ai-call', opts.ai);
  const p = await ctx.newPage(); p.setDefaultTimeout(10000); p.on('dialog', (d) => d.accept().catch(() => {}));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  if (who === 'trainer') { await p.goto(BASE); await p.waitForSelector('#gate-apass'); await p.fill('#gate-apass', 'ci-admin'); await p.click('#gate-box .go'); }
  else await p.goto(BASE + '?ticket=' + encodeURIComponent(ticket({ first: who.split(' ')[0], last: who.split(' ')[1] + RUN, b: opts.batch || 'B100926', exp: Date.now() + 300000 })));
  await p.waitForSelector('.day-card');
  if (who !== 'trainer') await p.evaluate(() => { COURSE.days.forEach((d) => { state.trainee.dayProgress[d.day] = Object.assign({}, state.trainee.dayProgress[d.day], { opened: true }); }); window.csDeskDay = () => 5; saveTrainee(); render(); });
  await p.evaluate(() => { window.open = () => null; });
  return { ctx, p, errors };
}

(async () => {
  // ================= what the course teaches (the files) =================
  const desk = src('js/ln-desk.js'), cases = src('js/ln-desk-cases.js'), checks = src('js/cs-checks.js'), decks = src('js/cs-decks.js'), readme = src('README.md');
  const ln2 = src('canva/ln2.html'), ln2j = src('decks/canva/ln2.json'), va = src('canva/day3-d3-va.html') + src('decks/canva/lesson/day3-d3-va.json');
  await fix('C6 a spouse sponsor with a civilian employer\'s plan is in the Selected Reserve (TRICARE Reserve Select), not on active duty; the README says so', async () => {
    assert.doesNotMatch(desk, /active duty, U\.S\. Army|TRICARE Select \(family member of an active-duty sponsor\)/, 'no active-duty spouse sponsor');
    assert.match(desk, /\(Selected Reserve, U\.S\. Army\)`, plan: "TRICARE Reserve Select \(family member of a Selected Reserve sponsor\)"/);
    // every spouse case's health plan is the spouse's employer's (so the spouse works a civilian job)
    const spouses = [...cases.matchAll(/spouse: "([^"]+)"/g)].map((x) => x[1]); assert.ok(spouses.length >= 1);
    for (const sp of spouses) assert.match(cases, new RegExp(`\\(${sp.split(' ')[0]}'s employer\\)`), sp + ': the plan is the spouse\'s employer\'s');
    assert.doesNotMatch(readme, /spouse is the active-duty TRICARE sponsor/); assert.match(readme, /Selected Reserve on TRICARE Reserve Select as a family member/);
  });
  await fix('C7 the VA\'s Limited Negotiation slide: a written compromise or waiver (38 U.S.C. § 1729(c)(1)), nothing off by formula (erisa-key 41, Day 3 VA, Part 2)', async () => {
    for (const [n, t] of [['cs-decks.js', decks], ['day3-d3-va', va], ['ln2', ln2 + ln2j], ['erisa-key', src('decks/erisa-key/text.json') + src('decks/erisa-key/notes.json')]]) {
      assert.doesNotMatch(t, /statutory formula/i, n + ': no "statutory formulas"');
      assert.ok(has(t, 'A written compromise or waiver (38 U.S.C. § 1729(c)(1)); nothing off by formula') || n === 'erisa-key' && /written compromise or waiver/.test(t), n + ': the compromise or waiver');
    }
    assert.match(decks, /"n": 41,[\s\S]{0,400}A written compromise or waiver \(38 U\.S\.C\. § 1729\(c\)\(1\)\); nothing off by formula/, 'slide 41');
    // the speaker's notes are kept out of cs-decks.js (trainers get them from /api/deck-notes): slide 41's note is in deck-notes.mjs
    const dn = src('decks/deck-notes.mjs'), at = dn.indexOf('"erisa-key"');
    assert.ok(at >= 0 && /compromise or waiver of its claim, under 38 U\.S\.C\. section 1729\(c\)\(1\)/.test(dn.slice(at)), 'slide 41\'s notes');
  });
  const OLD8 = ['Not ERISA (state‑regulated)', 'Handle as Traditional Insurance Lien', 'it is fully insured, not ERISA', 'the plan is fully insured, and it is not ERISA', '❌ Non‑ERISA Plan', 'A non-ERISA plan is fully insured',
    'Fully Insured Plans are not ERISA', 'When it is a fully insured Cigna plan, it is not ERISA', 'NOT ERISA if fully Insured Aetna Policy', 'A fully insured Aetna policy is not ERISA', 'Fully Insured BCBS = State-regulated',
    "Fully Insured Plans follow Florida’s Subrogation Laws, NOT ERISA", 'Receptionist/VA Action', 'Send Letter of Representation automatically', 'Do not proactively Chase', 'generally not liable to pay', 'Absolute Rights to recover', 'send a letter of representation automatically', 'non-priority: wait for a lien notice'];
  const NEW8 = ['If NO → Fully Insured: ✅ Still the Employer’s ERISA Plan ➡️ State Insurance Law governs the Reduction', '✅ Still ERISA · State Law governs the Reduction', '✅ Fully Insured ERISA Plan',
    'Fully Insured: still ERISA, State Insurance Law governs', "Fully Insured Plans: still ERISA, but Florida’s Insurance and Subrogation Laws govern the Reduction", 'Specialist Action',
    'Medicare, the Proof of Representation (or Consent to Release) to the BCRC, or the MSPRP; VA, the Request for VA Billing; TRICARE, the DD Form 2527', 'notify the State Medicaid Recovery Unit and request the Lien Amount', 'Medicaid has a Statutory Right to be repaid'];
  await fix('C8 the full Part 2 deck (canva/ln2.html, decks/canva/ln2.json): a fully insured plan is still ERISA (Steps 3B, 4, 6, Aetna, Cigna, BCBS, Florida); the Big Four slide as the course teaches it', async () => {
    for (const [n, t] of [['ln2.html', ln2], ['ln2.json', ln2j]]) {
      for (const o of OLD8) assert.ok(!has(t, o), `${n} still says "${o}"`);
      for (const w of NEW8) assert.ok(has(t, w), `${n} doesn't say "${w}"`);
    }
  });
  await fix('C9 the handout PDFs say what their decks say (std-ln2, std-hs4, std-ln1): no old wording, the corrected wording, one page per slide', async () => {
    const OLD9 = { ln2: OLD8.filter((o) => o !== '❌ Non‑ERISA Plan').concat(['Non‑ERISA PlanSelf‑funded', 'Adjustments according to Statutory Formulas']), hs4: ['send a Letter of Representation and HIPAA to Medicare', 'Double the Lien Amount from any Responsible Party'], ln1: ['contact the Medicare Hotline', 'Each VA Facility has a Revenue Office', 'It is the VA\'s Job to communicate'] };
    const NEW9 = { ln2: NEW8.filter((w) => !/^✅ Still ERISA · /.test(w)).concat(['A written compromise or waiver (38 U.S.C. § 1729(c)(1)); nothing off by formula']), hs4: ['a Proof of Representation signed by the beneficiary', 'Double the Lien Amount from the Primary Plan'],
      ln1: ["open the Subrogation Claim with Medicare's BCRC (the signed Proof of Representation or a Consent to Release, or the MSPRP)", 'Revenue Law Group', 'It is your Job, as the Specialist'] };
    for (const k of ['ln2', 'hs4', 'ln1']) {
      const t = pdfText(path.join(ROOT, 'handouts', `std-${k}.pdf`)), slides = (src(`canva/${k}.html`).match(/<section /g) || []).length;
      for (const o of OLD9[k]) assert.ok(!hasW(t, o), `std-${k}.pdf still says "${o}"`);
      for (const w of NEW9[k]) assert.ok(hasW(t, w), `std-${k}.pdf doesn't say "${w}"`);
      const pages = (fs.readFileSync(path.join(ROOT, 'handouts', `std-${k}.pdf`), 'latin1').match(/\/Type\s*\/Page\b/g) || []).length;
      assert.equal(pages, slides, `std-${k}.pdf: a page per slide`);
    }
  });
  await fix('C11 Medicare is opened with the Proof of Representation (or Consent to Release) to the BCRC, or the MSPRP: Day 2\'s Knowledge Check and the slide behind it, no "Medicare hotline"', async () => {
    assert.doesNotMatch(checks, /Medicare hotline/i);
    assert.match(checks, /src: "liens-key#14"[^\n]*\n\s*\{ a: "Yes: send Medicare's BCRC the Proof of Representation he signed \(or his Consent to Release\), or open the case on the Medicare portal \(MSPRP\)/);
    for (const f of ['js/cs-decks.js', 'decks/liens-key/text.json', 'decks/liens-key/notes.json', 'decks/canva/ln1.json', 'canva/ln1.html', 'canva/day3-d3-medicare.html', 'decks/canva/lesson/day3-d3-medicare.json']) assert.doesNotMatch(src(f), /Medicare hotline/i, f);
  });

  // ================= the flows (a browser) =================
  const browser = await chromium.launch();
  try {
    await fix('C6 John Doe\'s TRICARE letter and DD 2527: Mary is a Selected Reserve sponsor on TRICARE Reserve Select, her employer\'s plan (Sunshine) primary', async () => {
      const { ctx, p, errors } = await open(browser, { width: 1366, height: 768 }, 'trainer');
      const all = await p.evaluate(() => LNDesk.cases.filter((c) => c.client.spouse).map((c) => { state.deskAssign = c.id; const x = LNDesk.job(), G = LNDesk.govPlans(c), d = (id) => { const y = x.docs.find((z) => z.id === id); return y ? y.html() : ''; };
        return { id: c.id, spouse: c.client.spouse, tri: G.tri, docs: d('gov-tri') + d('dd2527') }; }));
      assert.ok(all.length >= 1);
      for (const c of all) {
        assert.match(c.tri.sponsor, /Selected Reserve/, c.id); assert.match(c.tri.plan, /^TRICARE Reserve Select/, c.id); assert.doesNotMatch(c.tri.sponsor + c.tri.plan + c.docs, /active duty|active-duty/i, c.id);
        assert.match(c.tri.ohi, /\(primary\)$/, c.id + ': the spouse\'s employer plan is primary');
      }
      assert.deepEqual(errors, []); await ctx.close();
    });
    await fix('C10 the VA & TRICARE letters renamed for the trainee\'s client: File E stays John Doe\'s (his spouse is the sponsor)', async () => {
      const { ctx, p, errors } = await open(browser, { width: 1366, height: 768 }, 'trainer');
      const r = await p.evaluate(() => { const c = LNDesk.cases.find((x) => !x.client.guardian && !x.client.spouse && x.client.first !== 'John'); state.deskAssign = c.id;
        const g = CS_PRACTICE['gov-plans'], b = g.scenarios[0].brief; return { first: c.client.first, brief: b, intro: g.intro }; });
      const e = r.brief.find((x) => /^File E · /.test(x)), d = r.brief.find((x) => /^File D · /.test(x));
      assert.ok(e, 'File E\'s line'); assert.match(e, /^File E · John's spouse is active duty; John is covered by TRICARE\./, 'File E is not renamed: ' + e);
      assert.match(r.intro + d, new RegExp(r.first), 'the rest is the trainee\'s client\'s (' + r.first + ')');
      assert.deepEqual(errors, []); await ctx.close();
    });
    await fix('T1 at 390: the Your Case · Lien Desk card\'s words, cut off, have a tooltip with all of them (as the day cards do)', async () => {
      const { ctx, p, errors } = await open(browser, { width: 390, height: 844 }, 'Too Ltip');
      const r = await p.evaluate(() => [...document.querySelectorAll('.day-card p.ac-theme, .acad-card p.ac-theme, p.ac-theme')].filter((e) => e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2)
        .map((e) => ({ t: e.textContent.trim(), title: e.getAttribute('title') || (e.closest('[title]') || {}).title || '' })));
      const desk = await p.evaluate(() => { const e = [...document.querySelectorAll('p.ac-theme')].find((x) => /Case File, Email/.test(x.textContent)); return e ? e.getAttribute('title') : null; });
      assert.equal(desk, 'The Case File, Email (with its Drafts) and the Net Sheet', 'the Your Case card has its tooltip');
      for (const x of r) assert.equal(x.title, x.t, 'cut off without its words in a tooltip: ' + x.t);
      const el = await p.$$('p.ac-theme'); for (const e of el) if (/Case File, Email/.test(await e.textContent())) { await e.scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 150)); }
      await shot(p, 't1-yourcase-390');
      assert.deepEqual(errors, []); await ctx.close();
    });
    await fix('T2 a live call refused with 403 on a line: Close this call (Send and End shut), and the call isn\'t left in progress', async () => {
      const ai = async (route) => { const b = JSON.parse(route.request().postData() || '{}'), j = (o, s = 200) => route.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
        if (b.kind === 'status') return j({ on: true, limit: 20, left: 20, linesLeft: 400 });
        if (!b.lines.length) return j({ say: 'Billing, this is Denise. Patient name?', hangup: false, ticket: 'abcdef12.' + (Date.now() + 9e7) + '.x', left: 20 });
        return j({ error: 'Live calls are for trainees on the program.' }, 403); };
      for (const vp of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
        const { ctx, p, errors } = await open(browser, vp, 'For Bidden', { ai });
        await p.evaluate(() => goto('calls', 'sit:p-lv')); await p.click('.cl-start'); await p.waitForSelector('.cl-msg.them:not(.wait)');
        await p.fill('#clSay', 'Hi Denise, this is the lien team at LSH.'); await p.click('.cl-sayrow .btn-primary'); await p.waitForSelector('.cl-senderr');
        assert.equal(await p.locator('.cl-sayrow .btn-primary').isDisabled(), true, 'Send is shut');
        assert.equal(await p.locator('.cl-end:not([disabled])').count(), 0, 'no End & get debrief (it would be refused too)');
        assert.equal(await p.locator('.cl-senderr button:has-text("Close this call")').count(), 1, 'Close this call is offered');
        await shot(p, `t2-403-${vp.width}`);
        // leaving it without closing: not "in progress"
        await p.evaluate(() => CSCalls.leave('hub')); await p.waitForTimeout(200);
        assert.equal(await p.locator('.cl-going').count(), 0, 'the hub shows no call in progress');
        await p.evaluate(() => goto('calls', 'sit:p-lv')); await p.waitForTimeout(200);
        assert.equal(await p.locator('.cl-start:not([disabled])').count(), 1, 'a new call can start');
        // and Close itself ends it
        await p.click('.cl-start'); await p.waitForSelector('.cl-msg.them:not(.wait)'); await p.fill('#clSay', 'Hello again.'); await p.click('.cl-sayrow .btn-primary'); await p.waitForSelector('.cl-senderr');
        await p.click('.cl-senderr button:has-text("Close this call")'); await p.waitForTimeout(200);
        assert.equal(await p.locator('.cl-phone').count(), 0, 'Close leaves the call'); assert.equal(await p.locator('.cl-going').count(), 0);
        assert.deepEqual(errors, []); await ctx.close();
      }
    });
  } finally { await browser.close(); }
  if (failed.length) { console.error(`FAILED (${failed.length}): ${failed.join(' | ')}`); process.exit(1); }
  console.log('OK: the fifth QA crawl\'s fixes hold: the TRICARE sponsor, the VA\'s waiver, the full Part 2 deck and its handouts, Medicare\'s Proof of Representation, File E, the Your Case tooltip and a refused live call.');
})().catch((e) => { console.error(e); process.exit(1); });
