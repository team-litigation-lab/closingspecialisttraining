// Single sign-on, straight against worker.js (no browser): the Portal's ticket signs a trainee in and approves
// them, a ticket signed with another secret or out of date is refused with its reason, an admin ticket works once,
// a name + batch typed here is refused, a missing PORTAL_SSO_SECRET says so, and a trainee reads and writes
// only their own records (never their approval).
// Usage: node .github/scripts/sso.cjs   (run from the repository root)
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');

const SECRET = 'portal-test-secret';
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t, secret = SECRET) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:' + secret).update(p).digest())}`; };

(async () => {
  const worker = (await import(pathToFileURL(path.join(process.cwd(), 'worker.js')).href)).default;
  const store = new Map();
  const KV = { get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, String(v)); }, delete: async (k) => { store.delete(k); },
    list: async ({ prefix = '' } = {}) => ({ keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }) };
  const ASSETS = { fetch: async () => new Response('<html>APP_BUILD = "test"</html>', { headers: { 'Content-Type': 'text/html' } }) };
  const base = { LSH_KV: KV, ASSETS, MASTER_ADMIN_PASSWORD: 'admin-pass', PORTAL_SSO_SECRET: SECRET };
  // 📄 a handout PDF (worker.js /handouts/*) asked for with a session's token: its status
  const handout = async (tok) => (await worker.fetch(new Request('http://x/handouts/std-closing.pdf', { headers: tok ? { Authorization: 'Bearer ' + tok } : {} }), base)).status;
  const call = async (env, p, body, tok) => {
    const r = await worker.fetch(new Request('http://x' + p, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, tok ? { Authorization: 'Bearer ' + tok } : {}), body: JSON.stringify(body || {}) }), env);
    return { status: r.status, j: await r.json() };
  };
  // (every ticket built here is a new one, even two built in the same millisecond: a ticket works once)
  let seq = 0; const exp = () => Date.now() + 5 * 60 * 1000 + seq++;

  let r = await call(base, '/api/auth/status');
  assert.deepEqual(r.j, { secure: true, portalOnly: true, portalSecret: true });

  r = await call(base, '/api/auth/portal', { ticket: ticket({ first: 'Jane', last: 'Doe', b: 'B100926', exp: exp() }) });
  assert.equal(r.status, 200, JSON.stringify(r.j));
  assert.equal(r.j.id, 'jane-doe--b100926');
  const tTok = r.j.token;
  const rec = JSON.parse(store.get('cs:trainee:jane-doe--b100926'));
  assert.equal(rec.approved, true, 'a trainee the Portal signs in is approved here');
  assert.ok([...store.keys()].every((k) => k.startsWith('cs:')), 'every key is under cs:');

  r = await call(base, '/api/auth/portal', { ticket: ticket({ first: 'Jane', last: 'Doe', b: 'B100926', exp: exp() }, 'other') });
  assert.equal(r.status, 401); assert.equal(r.j.code, 'signature');
  r = await call(base, '/api/auth/portal', { ticket: ticket({ first: 'Jane', last: 'Doe', b: 'B100926', exp: Date.now() - 1 }) });
  assert.equal(r.status, 401); assert.equal(r.j.code, 'expired');

  const aT = ticket({ r: 'a', n: 'Trainer', exp: exp() });
  r = await call(base, '/api/auth/portal', { ticket: aT });
  assert.equal(r.j.admin, true); const aTok = r.j.token;
  r = await call(base, '/api/auth/portal', { ticket: aT });
  assert.equal(r.status, 401); assert.equal(r.j.code, 'used', 'an admin ticket works once');

  r = await call(base, '/api/auth/trainee', { name: 'Jane Doe', batch: 'B100926' });
  assert.equal(r.status, 403); assert.equal(r.j.error, 'portal-required');

  r = await call(Object.assign({}, base, { PORTAL_SSO_SECRET: '' }), '/api/auth/portal', { ticket: 'x.y' });
  assert.equal(r.status, 503); assert.equal(r.j.code, 'portal-secret-missing');

  r = await call(base, '/api/auth/admin', { passphrase: 'wrong' }); assert.equal(r.status, 401);
  r = await call(base, '/api/auth/admin', { passphrase: ' admin-pass ' }); assert.equal(r.status, 200);

  // A trainee writes their own progress but never their approval, and reads no one else's record.
  const mine = Object.assign({}, rec, { approved: false, archived: false, dayProgress: { 1: { deck: true, video: true, done: true } } });
  r = await call(base, '/api/storage/set', { key: 'trainee:jane-doe--b100926', value: JSON.stringify(mine) }, tTok);
  assert.equal(r.status, 200);
  const after = JSON.parse(store.get('cs:trainee:jane-doe--b100926'));
  assert.equal(after.approved, true); assert.equal(after.dayProgress[1].done, true);
  r = await call(base, '/api/storage/get', { key: 'trainee:someone-else--b100926' }, tTok); assert.equal(r.status, 403);
  r = await call(base, '/api/storage/set', { key: 'settings:course', value: '{}' }, tTok); assert.equal(r.status, 403);
  r = await call(base, '/api/storage/list', { prefix: 'trainee:' }, tTok); assert.deepEqual(r.j.keys, []);
  r = await call(base, '/api/storage/list', { prefix: 'trainee:' }, aTok); assert.deepEqual(r.j.keys, ['trainee:jane-doe--b100926']);
  r = await call(base, '/api/storage/get', { key: 'trainee:jane-doe--b100926' }); assert.equal(r.status, 401);

  // The Lien Desk: a trainer writes a trainee's case assignment and executed release; the trainee reads only their own.
  r = await call(base, '/api/storage/set', { key: 'assign:jane-doe--b100926', value: JSON.stringify({ caseId: 'miller' }) }, aTok); assert.equal(r.status, 200);
  r = await call(base, '/api/storage/get', { key: 'assign:jane-doe--b100926' }, tTok); assert.equal(JSON.parse(r.j.value).caseId, 'miller');
  r = await call(base, '/api/storage/get', { key: 'assign:someone-else--b100926' }, tTok); assert.equal(r.status, 403);
  r = await call(base, '/api/storage/set', { key: 'assign:jane-doe--b100926', value: '{"caseId":"other"}' }, tTok); assert.equal(r.status, 403, 'a trainee cannot pick their own case');
  r = await call(base, '/api/storage/set', { key: 'release:jane-doe--b100926', value: '{}' }, tTok); assert.equal(r.status, 403, 'a trainee cannot upload an executed release');
  r = await call(base, '/api/storage/get', { key: 'release:jane-doe--b100926' }, tTok); assert.equal(r.status, 200);
  r = await call(base, '/api/checkin', { training: 'Settlement and Liens Specialist Training' }, tTok);
  assert.equal(r.j.ok, true);
  // 🔓 a trainee is never signed out for being idle, a trainer after 8 hours with no activity (worker.js sessionHours,
  // js/lsh-session.js): a trainee's sign-in lasts 30 days and a trainer's 8 hours, and a page in use renews it, so it still works an
  // hour before that and not an hour after (a trainee's name + batch can't bring it back either).
  {
    const realNow = Date.now, later = (h) => { Date.now = () => realNow() + h * 3600e3; };
    const tIn = await call(base, '/api/auth/portal', { ticket: ticket({ first: 'Ida', last: 'Idle', b: 'B100926', exp: exp() }) });
    const aIn = await call(base, '/api/auth/admin', { passphrase: 'admin-pass' });
    assert.ok(tIn.j.token && aIn.j.token, 'signed in');
    try {
      for (const [who, t0, renewBy, h] of [['a trainee', tIn.j.token, true, 30 * 24], ['a trainer', aIn.j.token, false, 8]]) {
        const left = Number(t0.split('.')[2]) - realNow();
        assert.ok(Math.abs(left - h * 3600e3) < 60e3, `${who}'s sign-in lasts ${h} hours from the last activity (it lasts ${(left / 3600e3).toFixed(1)} h)`);
        later(h - 1);
        const r7 = await call(base, '/api/auth/refresh', {}, t0);
        assert.equal(r7.status, 200, `${who} ${h - 1} hours idle is still signed in`); assert.ok(r7.j.token, `${who}'s sign-in is renewed`);
        if (renewBy) assert.equal((await call(base, '/api/auth/trainee', { name: 'Ida Idle', batch: 'B100926' }, t0)).status, 200, `${who} ${h - 1} hours idle still renews by name + batch`);
        later(h - 1 + h - 1);
        assert.equal((await call(base, '/api/auth/refresh', {}, r7.j.token)).status, 200, `${who}'s renewed sign-in lasts ${h} hours from the renewal`);
        later(h + 1);
        assert.equal((await call(base, '/api/auth/refresh', {}, t0)).status, 401, `${who} ${h + 1} hours idle is signed out`);
        assert.equal((await call(base, '/api/storage/get', { key: 'trainee:ida-idle--b100926' }, t0)).status, 401, `${who} ${h + 1} hours idle gets nothing`);
        if (renewBy) {
          const n9 = await call(base, '/api/auth/trainee', { name: 'Ida Idle', batch: 'B100926' }, t0);
          assert.equal(n9.status, 403, `${who} ${h + 1} hours idle can't renew by name + batch`); assert.equal(n9.j.error, 'portal-required');
        }
        Date.now = realNow;
      }
    } finally { Date.now = realNow; }
  }
  // 🔓 the page's side (js/lsh-session.js, in <head>): a stored sign-in that has run out (9 hours idle) is dropped before
  // the page reads it, one still good is kept and renewed, and a hidden tab asks nothing
  {
    const vm = require('node:vm'), fs = require('node:fs');
    const mkStore = (o) => { const m = new Map(Object.entries(o)); return { get length() { return m.size; }, key: (i) => [...m.keys()][i], getItem: (k) => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };
    const tok = (role, h) => `${role}.someone.${Date.now() + h * 3600e3}.${'s'.repeat(43)}`;
    const t7 = tok('t', 1), a9 = tok('a', -1);
    const ls = mkStore({ t: t7, a: a9, other: 'kept' }), ss = mkStore({ old: tok('a', -0.5) });
    const asked = [], set = []; let vis = 'visible', interval = null;
    const sb = { localStorage: ls, sessionStorage: ss, document: { get visibilityState() { return vis; }, addEventListener() {} }, setInterval: (f) => { interval = f; }, setTimeout() {},
      fetch: async (u, o) => { asked.push([u, o.headers.Authorization]); return { ok: true, json: async () => ({ token: 'renewed' }) }; } };
    sb.window = sb; vm.createContext(sb);
    vm.runInContext(fs.readFileSync(path.join(process.cwd(), 'js/lsh-session.js'), 'utf8'), sb);
    const f = ((m) => assert.fail(m));
    if (ls.getItem('a') !== null || ss.getItem('old') !== null) f('a stored sign-in that has run out (9 hours idle) should be dropped when the page opens');
    if (ls.getItem('t') !== t7 || ls.getItem('other') !== 'kept') f('a stored sign-in still good (and anything else stored) should be kept');
    sb.state = { authToken: t7, adminToken: '' }; sb.setTraineeToken = (t) => { set.push(t); sb.state.authToken = t; }; sb.setAdminToken = () => {};
    vis = 'hidden'; await sb.lshSessionRenew();
    if (asked.length) f('a tab in the background should ask nothing');
    vis = 'visible'; await sb.lshSessionRenew();
    if (asked.length !== 1 || asked[0][0] !== '/api/auth/refresh' || asked[0][1] !== 'Bearer ' + t7 || set[0] !== 'renewed') f(`a sign-in in use should be renewed: ${JSON.stringify({ asked, set })}`);
    sb.state.authToken = tok('t', 30 * 24); sb.state.adminToken = tok('a', 8); await sb.lshSessionRenew();
    if (asked.length !== 1) f('a sign-in renewed in the last 10 minutes should not be renewed again');
    sb.state.adminToken = '';
    for (const h of [8, 30 * 24 - 1]) { sb.state.authToken = tok('t', h); asked.length = 0; await sb.lshSessionRenew(); if (asked.length !== 1) f(`a trainee's sign-in with ${h} hours left (30 days when fresh) should be renewed`); }
    if (typeof interval !== 'function') f('the renewal should run on a timer');
  }

  // 🔑 Training tools open signed in, as in the CM course: /api/auth/tool-ticket signs a 5-minute Portal-style ticket that
  // CaseWorX takes (the same secret); a trainee's names only themselves, a trainer's is the Portal's {r: "a"}, and a
  // tool's ticket (p "tool") never signs anyone in to this program.
  {
    const read = (t) => { const [p, sig] = t.split('.'); assert.equal(sig, b64u(crypto.createHmac('sha256', 'portal-sso:' + SECRET).update(p).digest()), 'the tool ticket is signed with the Portal secret'); return JSON.parse(Buffer.from(p.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString()); };
    let q = await call(base, '/api/auth/portal', { ticket: ticket({ first: 'Tia', last: 'Tool', b: 'B100926', exp: exp() }) });
    const tt = q.j.token;
    q = await call(base, '/api/auth/tool-ticket', {}, tt);
    assert.equal(q.status, 200, JSON.stringify(q.j));
    const tp = read(q.j.ticket);
    assert.deepEqual([tp.first, tp.last, tp.b, tp.p], ['Tia', 'Tool', 'B100926', 'tool']);
    assert.ok(tp.exp > Date.now() && tp.exp - Date.now() <= 5 * 60 * 1000 + 1000, 'good for 5 minutes');
    q = await call(base, '/api/auth/portal', { ticket: q.j.ticket });
    assert.equal(q.status, 401, 'a tool\'s ticket never signs anyone in to this program');
    const ad = await call(base, '/api/auth/admin', { passphrase: 'admin-pass' });
    q = await call(base, '/api/auth/tool-ticket', {}, ad.j.token);
    assert.equal(q.status, 200); assert.equal(read(q.j.ticket).r, 'a', 'a trainer gets the Portal\'s administrator ticket');
    q = await call(base, '/api/auth/tool-ticket', {});
    assert.equal(q.status, 401, 'no ticket without a sign-in');
    const recT = JSON.parse(store.get('cs:trainee:tia-tool--b100926')); recT.archived = true; store.set('cs:trainee:tia-tool--b100926', JSON.stringify(recT));
    q = await call(base, '/api/auth/tool-ticket', {}, tt);
    assert.notEqual(q.status, 200, 'an archived trainee gets no tool ticket');
    q = await call(Object.assign({}, base, { PORTAL_SSO_SECRET: '' }), '/api/auth/tool-ticket', {}, ad.j.token);
    assert.equal(q.status, 501, 'without the Portal secret there is no tool ticket (the link opens at CaseWorX\'s own sign-in)');
    // js/lsh-tool-links.js: CaseWorX addresses are tools (the Training Library file, the Call Simulator); the course itself isn't
    const vm = require('node:vm'), fs = require('node:fs');
    const sb = { location: { href: 'https://closingspecialisttraining.legalsupporthelp.workers.dev/' }, document: { addEventListener() {} }, URL };
    sb.window = sb; sb.window.open = () => null; vm.createContext(sb);
    vm.runInContext(fs.readFileSync(path.join(process.cwd(), 'js/lsh-tool-links.js'), 'utf8'), sb);
    assert.ok(sb.LSHToolLinks.isTool('https://lshcasemanagementtraining-trainingcrm.pages.dev/?mock=CW-1&program=cs&from=cs'));
    assert.ok(sb.LSHToolLinks.isTool('https://lshcasemanagementtraining-trainingcrm.pages.dev/?calls=1&program=CS&line=x'));
    assert.ok(!sb.LSHToolLinks.isTool('https://drive.google.com/file/d/x/view'));
    assert.ok(!sb.LSHToolLinks.isTool('/handouts/std-closing.pdf'));
  }

  // 🎯 A Portal ticket names the program it was made for (p): another program's, a tool's or a trainer's ticket for Ring
  // Channel, the CMS or the KB is no sign-in here; this program's, or one with no p, is (COURSE-PROGRAMS.md item 5).
  // Every ticket works once: a trainee's, a trainer's and the Portal's Sign-in check's.
  {
    for (const [t, why] of [[{ first: 'Ann', last: 'Other', b: 'B100926', p: 'EA  PA TRAINING-OUTSOURCED MANP' }, 'another program\'s ticket'],
      [{ first: 'Ann', last: 'Other', b: 'B100926', p: 'ringchannel' }, 'a tool\'s ticket'], [{ r: 'a', p: 'kb' }, 'a trainer\'s ticket for the KB']]) {
      const q = await call(base, '/api/auth/portal', { ticket: ticket(Object.assign({ exp: exp() }, t)) });
      assert.equal(q.status, 401, `${why} should not sign in here`); assert.equal(q.j.code, 'audience', why);
    }
    assert.ok(!store.has('cs:trainee:ann-other--b100926'), 'a refused ticket makes no record');
    const own = ticket({ first: 'Ann', last: 'Own', b: 'B100926', p: 'SETTLEMENTS CLOSING', exp: exp() });
    let q = await call(base, '/api/auth/portal', { ticket: own });
    assert.equal(q.status, 200, 'this program\'s own ticket signs in');
    q = await call(base, '/api/auth/portal', { ticket: own });
    assert.equal(q.status, 401, 'a trainee\'s ticket works once'); assert.equal(q.j.code, 'used');
    const sys = ticket({ r: 's', p: 'SETTLEMENTS CLOSING', exp: exp() });
    q = await call(base, '/api/auth/portal', { ticket: sys }); assert.equal(q.status, 200); assert.equal(q.j.admin, true);
    q = await call(base, '/api/auth/portal', { ticket: sys }); assert.equal(q.status, 401, 'the Sign-in check\'s ticket works once');
    q = await call(Object.assign({}, base, { SSO_REQUIRE_AUDIENCE: '1' }), '/api/auth/portal', { ticket: ticket({ first: 'Ann', last: 'Own', b: 'B100926', exp: exp() }) });
    assert.equal(q.j.code, 'audience', 'SSO_REQUIRE_AUDIENCE=1 refuses a ticket with no program on it');
  }

  // 🚫 The Portal's block list (cs:access:blocked, COURSE-PROGRAMS.md item 3): a trainee on it isn't signed in, a session
  // they hold reads only their own record (shown revoked) and saves nothing, and they leave every list.
  {
    let q = await call(base, '/api/auth/portal', { ticket: ticket({ first: 'Bo', last: 'Blocked', b: 'B100926', exp: exp() }) });
    const bTok = q.j.token;
    await call(base, '/api/storage/set', { key: 'progress:bo-blocked--b100926', value: '{"answers":{}}' }, bTok);
    store.set('cs:access:blocked', JSON.stringify({ ids: { 'bo-blocked--b100926': { why: 'offboarded', by: 'portal' } } }));
    q = await call(base, '/api/auth/portal', { ticket: ticket({ first: 'Bo', last: 'Blocked', b: 'B100926', exp: exp() }) });
    assert.equal(q.status, 403); assert.equal(q.j.code, 'access-offboarded', 'a blocked trainee is not signed in');
    q = await call(base, '/api/storage/get', { key: 'trainee:bo-blocked--b100926' }, bTok);
    assert.equal(q.status, 200); assert.equal(JSON.parse(q.j.value).rejected, true, 'their own record reads as revoked');
    for (const [p, body] of [['/api/storage/set', { key: 'progress:bo-blocked--b100926', value: '{}' }], ['/api/storage/get', { key: 'progress:bo-blocked--b100926' }],
      ['/api/checkin', { training: 'x' }], ['/api/auth/refresh', {}], ['/api/auth/tool-ticket', {}]]) {
      q = await call(base, p, body, bTok);
      assert.equal(q.status, 403, `${p} for a blocked trainee`); assert.equal(q.j.code, 'access-offboarded', p);
    }
    assert.equal(await handout(bTok), 403, 'a blocked trainee gets no handout PDF');
    q = await call(base, '/api/storage/list', { prefix: '' }, aTok);
    assert.ok(!q.j.keys.some((k) => k.endsWith('bo-blocked--b100926')), 'a blocked trainee leaves every list: ' + q.j.keys.join(' '));
    assert.ok(q.j.keys.includes('trainee:jane-doe--b100926'), 'everyone else stays listed');
    store.delete('cs:access:blocked');
    q = await call(base, '/api/auth/portal', { ticket: ticket({ first: 'Bo', last: 'Blocked', b: 'B100926', exp: exp() }) });
    assert.equal(q.status, 200, 'off the list, they sign in again');
  }

  // 🪪 A trainee can't change who their record is (name, batch…) or its access; ⏸ one a trainer here removed saves nothing;
  // their own record stays small; a body that is null or not an object is refused, never a crash.
  {
    let q = await call(base, '/api/auth/portal', { ticket: ticket({ first: 'Pia', last: 'Protect', b: 'B100926', exp: exp() }) });
    const pTok = q.j.token, key = 'trainee:pia-protect--b100926', cur = () => JSON.parse(store.get('cs:' + key));
    q = await call(base, '/api/storage/set', { key, value: JSON.stringify(Object.assign({}, cur(), { name: 'Somebody Else', firstName: 'X', batch: 'B010126', fullName: 'Y', portalUid: 'z', lastActive: 'now' })) }, pTok);
    assert.equal(q.status, 200);
    assert.deepEqual([cur().name, cur().firstName, cur().batch, cur().fullName, cur().portalUid, cur().lastActive], ['Pia Protect', 'Pia', 'B100926', undefined, undefined, 'now'], 'who the record is stays the Worker\'s');
    q = await call(base, '/api/storage/set', { key, value: JSON.stringify(Object.assign({}, cur(), { pad: 'x'.repeat(70 * 1024) })) }, pTok);
    assert.equal(q.status, 403, 'a trainee record over 64 KB is refused'); assert.ok(!cur().pad);
    store.set('cs:' + key, JSON.stringify(Object.assign(cur(), { archived: true })));
    for (const k of [key, 'progress:pia-protect--b100926']) {
      q = await call(base, '/api/storage/set', { key: k, value: JSON.stringify(Object.assign({}, cur(), { lastActive: 'later' })) }, pTok);
      assert.equal(q.status, 403, `${k}: a trainee whose access was removed saves nothing`); assert.equal(q.j.code, 'access-paused');
    }
    assert.equal(cur().lastActive, 'now');
    // ⏸ and reads nothing but their own record (which says archived, so the page shows "Access paused"); the session
    // isn't renewed; Restore access lets them straight back in
    q = await call(base, '/api/storage/get', { key }, pTok); assert.equal(q.status, 200); assert.equal(JSON.parse(q.j.value).archived, true);
    for (const [p, b] of [['/api/storage/get', { key: 'progress:pia-protect--b100926' }], ['/api/storage/get-many', { keys: [key] }], ['/api/storage/get', { key: 'settings:course' }], ['/api/auth/refresh', {}], ['/api/checkin', {}]]) {
      q = await call(base, p, b, pTok); assert.equal(q.status, 403, `${p} ${JSON.stringify(b)}: a removed trainee is refused`); assert.equal(q.j.code, 'access-paused');
    }
    assert.equal(await handout(pTok), 403, 'a removed trainee gets no handout PDF');
    store.set('cs:' + key, JSON.stringify(Object.assign(cur(), { archived: false, rejected: true })));
    q = await call(base, '/api/auth/refresh', {}, pTok); assert.equal(q.status, 403, 'a rejected trainee\'s session isn\'t renewed');
    q = await call(base, '/api/auth/trainee', { name: 'Pia Protect', batch: 'B100926' }, pTok); assert.equal(q.status, 403, 'nor by name + batch'); assert.equal(q.j.code, 'access-paused');
    const back = cur(); delete back.archived; delete back.rejected; store.set('cs:' + key, JSON.stringify(back));
    q = await call(base, '/api/storage/get', { key: 'progress:pia-protect--b100926' }, pTok); assert.equal(q.status, 200, 'Restore access lets them back in');
    assert.equal(await handout(pTok), 200, 'and to the handouts');
    q = await call(base, '/api/auth/refresh', {}, pTok); assert.equal(q.status, 200);
    store.set('cs:' + key, JSON.stringify(Object.assign(cur(), { archived: true })));
    for (const p of ['/api/auth/portal', '/api/auth/admin', '/api/auth/trainee', '/api/checkin', '/api/storage/get', '/api/storage/set', '/api/ai-review']) {
      for (const raw of ['null', '7', '"x"', '[]', '{']) {
        const r2 = await worker.fetch(new Request('http://x' + p, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tTok }, body: raw }), base);
        assert.notEqual(r2.status, 500, `${p} with the body ${raw} crashed the Worker`);   // (501: AI review not switched on here)
      }
    }
  }

  // 🧾 The AI writing review: at most 40 a day for each trainee (each one is billed); a trainer isn't counted.
  {
    const env = Object.assign({}, base, { AI_GATEWAY_SECRET: 'gw' });
    const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    store.set(`cs:aiuse:${day}:jane-doe--b100926`, '40');
    const q = await call(env, '/api/ai-review', { pieces: [{ label: 'E-mail 1', text: 'Hello' }] }, tTok);
    assert.equal(q.status, 429); assert.equal(q.j.code, 'ai-limit', 'the 41st review of the day is refused');
    store.delete(`cs:aiuse:${day}:jane-doe--b100926`);
  }

  // 🔒 five wrong admin passwords from one address shut the password sign-in there for 15 minutes (QA crawl 2026-12-29)
  {
    const post = async (body, h) => { const r = await worker.fetch(new Request('http://x/api/auth/admin', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, h), body: JSON.stringify(body) }), base); return { status: r.status, j: await r.json() }; };
    const ip = { 'CF-Connecting-IP': '203.0.113.9' };
    for (let i = 0; i < 5; i++) assert.equal((await post({ passphrase: 'guess' + i }, ip)).status, 401);
    const q = await post({ passphrase: 'admin-pass' }, ip);
    assert.equal(q.status, 429, 'locked after five wrong passwords, the right one included'); assert.equal(q.j.code, 'admin-locked');
    assert.equal((await post({ passphrase: 'admin-pass' }, { 'CF-Connecting-IP': '198.51.100.4' })).status, 200, 'another address still signs in');
    const ip2 = { 'CF-Connecting-IP': '203.0.113.10' };
    for (let i = 0; i < 4; i++) await post({ passphrase: 'x' }, ip2);
    assert.equal((await post({ passphrase: 'admin-pass' }, ip2)).status, 200);
    for (let i = 0; i < 4; i++) await post({ passphrase: 'x' }, ip2);
    assert.equal((await post({ passphrase: 'admin-pass' }, ip2)).status, 200, 'a right password starts the count again');
  }
  console.log('OK: single sign-on and storage rules hold.');
})().catch((e) => { console.error(e); process.exit(1); });
