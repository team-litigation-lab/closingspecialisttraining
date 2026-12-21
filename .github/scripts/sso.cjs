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
  const call = async (env, p, body, tok) => {
    const r = await worker.fetch(new Request('http://x' + p, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, tok ? { Authorization: 'Bearer ' + tok } : {}), body: JSON.stringify(body || {}) }), env);
    return { status: r.status, j: await r.json() };
  };
  const exp = () => Date.now() + 5 * 60 * 1000;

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
  // 🔓 signed in until 8 hours with no activity (worker.js SESSION_IDLE_HOURS, js/lsh-session.js): a trainee's and a
  // trainer's sign-in lasts 8 hours and a page in use renews it, so 7 hours away is still signed in and 9 hours away isn't
  // (a trainee's name + batch can't bring it back either). It was 12 hours for a trainer, however busy, and 30 days for a trainee.
  {
    const realNow = Date.now, later = (h) => { Date.now = () => realNow() + h * 3600e3; };
    const tIn = await call(base, '/api/auth/portal', { ticket: ticket({ first: 'Ida', last: 'Idle', b: 'B100926', exp: exp() }) });
    const aIn = await call(base, '/api/auth/admin', { passphrase: 'admin-pass' });
    assert.ok(tIn.j.token && aIn.j.token, 'signed in');
    try {
      for (const [who, t0, renewBy] of [['a trainee', tIn.j.token, true], ['a trainer', aIn.j.token, false]]) {
        const left = Number(t0.split('.')[2]) - realNow();
        assert.ok(Math.abs(left - 8 * 3600e3) < 60e3, `${who}'s sign-in lasts 8 hours from the last activity (it lasts ${(left / 3600e3).toFixed(1)} h)`);
        later(7);
        const r7 = await call(base, '/api/auth/refresh', {}, t0);
        assert.equal(r7.status, 200, `${who} 7 hours idle is still signed in`); assert.ok(r7.j.token, `${who}'s sign-in is renewed`);
        if (renewBy) assert.equal((await call(base, '/api/auth/trainee', { name: 'Ida Idle', batch: 'B100926' }, t0)).status, 200, `${who} 7 hours idle still renews by name + batch`);
        later(7 + 7);
        assert.equal((await call(base, '/api/auth/refresh', {}, r7.j.token)).status, 200, `${who}'s renewed sign-in lasts 8 hours from the renewal`);
        later(9);
        assert.equal((await call(base, '/api/auth/refresh', {}, t0)).status, 401, `${who} 9 hours idle is signed out`);
        assert.equal((await call(base, '/api/storage/get', { key: 'trainee:ida-idle--b100926' }, t0)).status, 401, `${who} 9 hours idle gets nothing`);
        if (renewBy) {
          const n9 = await call(base, '/api/auth/trainee', { name: 'Ida Idle', batch: 'B100926' }, t0);
          assert.equal(n9.status, 403, `${who} 9 hours idle can't renew by name + batch`); assert.equal(n9.j.error, 'portal-required');
        }
        Date.now = realNow;
      }
    } finally { Date.now = realNow; }
  }
  // 🔓 the page's side (js/lsh-session.js, in <head>): a stored sign-in that has run out (9 hours idle) is dropped before
  // the page reads it, one 7 hours idle is kept and renewed, and a hidden tab asks nothing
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
    if (ls.getItem('t') !== t7 || ls.getItem('other') !== 'kept') f('a stored sign-in 7 hours idle (and anything else stored) should be kept');
    sb.state = { authToken: t7, adminToken: '' }; sb.setTraineeToken = (t) => { set.push(t); sb.state.authToken = t; }; sb.setAdminToken = () => {};
    vis = 'hidden'; await sb.lshSessionRenew();
    if (asked.length) f('a tab in the background should ask nothing');
    vis = 'visible'; await sb.lshSessionRenew();
    if (asked.length !== 1 || asked[0][0] !== '/api/auth/refresh' || asked[0][1] !== 'Bearer ' + t7 || set[0] !== 'renewed') f(`a sign-in in use should be renewed: ${JSON.stringify({ asked, set })}`);
    sb.state.authToken = tok('t', 8); await sb.lshSessionRenew();
    if (asked.length !== 1) f('a sign-in renewed in the last 10 minutes should not be renewed again');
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

  console.log('OK: single sign-on and storage rules hold.');
})().catch((e) => { console.error(e); process.exit(1); });
