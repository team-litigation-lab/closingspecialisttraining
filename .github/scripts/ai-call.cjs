// 🎧 Live Calls, the Worker's side (worker.js POST /api/ai-call), checked as a unit: the Worker is loaded straight from
// worker.js with an in-memory KV and a stand-in for the network (the Claude API and the Portal's gateway), so no port and
// no browser are needed.
//   · sign-in: no token → 401; a trainee no longer on the program → 403; a trainer has no quota;
//   · AI off (no key): status says so and a turn is 501 ai-off;
//   · the Claude request: model, effort, version, fallbacks and a JSON schema, as /api/ai-review sends them; the call's
//     facts and the transcript reach it; the answer is cleaned ({ say, hangup } and { score, summary, items, next });
//   · the quota: a line counts toward the day's lines (aicallturn), only a debrief toward the day's calls (aicall), and
//     only an answer that came back counts; a spent day stops a new call and a debrief (not a call already going);
//   · the fallback: Claude down → the gateway answers; Claude declined → no gateway, 422 ai-refused; a scoreless answer is
//     asked again once;
//   · /api/ai-review's quota (aiuse) is never touched.
// Usage: node .github/scripts/ai-call.cjs
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const b64u = (b) => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ticket = (t) => { const p = b64u(JSON.stringify(t)); return `${p}.${b64u(crypto.createHmac('sha256', 'portal-sso:ci-portal').update(p).digest())}`; };

(async () => {
  const worker = (await import(pathToFileURL(path.join(__dirname, '..', '..', 'worker.js')).href)).default;
  const store = new Map();
  const KV = { get: async (k) => (store.has(k) ? store.get(k) : null), put: async (k, v) => { store.set(k, String(v)); }, delete: async (k) => { store.delete(k); },
    list: async ({ prefix = '' } = {}) => ({ keys: [...store.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }) };
  const base = { LSH_KV: KV, ASSETS: { fetch: async () => new Response('<html></html>', { headers: { 'Content-Type': 'text/html' } }) }, SESSION_SECRET: 'ci-only-secret',
    MASTER_ADMIN_PASSWORD: 'ci-admin', PORTAL_SSO_SECRET: 'ci-portal', ANTHROPIC_BASE_URL: 'http://claude.stub', PORTAL_URL: 'http://portal.stub' };
  // the network: what the Worker sends out, and how the stand-ins answer
  const out = []; let claude = 'ok';
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    const u = String(url), body = JSON.parse(init.body);
    out.push({ url: u, headers: init.headers, body });
    const j = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
    if (u.startsWith('http://claude.stub/v1/messages')) {
      if (claude === 'down') return j({ type: 'error', error: { type: 'overloaded_error', message: 'Overloaded' } }, 529);
      if (claude === 'refuse') return j({ id: 'm', type: 'message', model: body.model, stop_reason: 'refusal', content: [] });
      if (claude === 'empty') return j({ id: 'm', type: 'message', model: body.model, stop_reason: 'end_turn', content: [{ type: 'text', text: '{}' }] });
      const isTurn = body.output_config.format.schema.required.includes('say');
      const ans = isTurn ? { say: '"Billing, this is Denise. Patient name and date of birth?"', hangup: false }
        : { score: 81, summary: 'Verified and asked well; get it in writing.', next: 'Ask for the agreement by e-mail.', items: [{ label: 'In writing', applies: true, score: 14, good: 'Asked for e-mail.', fix: '' }, { label: 'HIPAA, LOR & privacy', applies: false, score: 3, good: '', fix: '' }] };
      return j({ id: 'm', type: 'message', model: body.model, stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '', signature: 'x' }, { type: 'text', text: JSON.stringify(ans) }] });
    }
    if (u === 'http://portal.stub/api/ai-gateway') return j({ success: true, model: 'stand-in', text: 'Sure: ' + JSON.stringify(body.system.includes('grade') ? { score: 66, summary: 's', items: [], next: 'n' } : { say: 'Gateway here.', hangup: true }) });
    return realFetch(url, init);
  };
  const call = async (env, p, body, tok) => {
    const r = await worker.fetch(new Request('http://x' + p, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, tok ? { Authorization: 'Bearer ' + tok } : {}), body: JSON.stringify(body || {}) }), env, { waitUntil() {} });
    return { status: r.status, j: await r.json().catch(() => ({})) };
  };
  const day = () => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); return p; };
  const env = Object.assign({}, base, { ANTHROPIC_API_KEY: 'sk-test' });
  const signIn = async (e, first, last) => (await call(e, '/api/auth/portal', { ticket: ticket({ first, last, b: 'B100926', exp: Date.now() + 300000 }) })).j;
  const me = await signIn(env, 'Cal', 'Practice'); assert.ok(me.token, 'a trainee signs in');
  const id = decodeURIComponent(me.token.split('.')[1]);
  const keys = () => { const d = [...store.keys()].filter((k) => /^cs:aicall/.test(k)); return Object.fromEntries(d.map((k) => [k.replace(/:\d{4}-\d{2}-\d{2}:.*$/, ''), Number(store.get(k))])); };
  const turn = (lines) => ({ kind: 'turn', call: { id: 'p-reduce', title: 'The reduction request call', category: 'Providers & Lien Holders', day: 4 }, who: { name: 'Denise (billing, Shreeve MRI)', role: 'Billing office', style: 'Busy and policy-bound.' },
    mood: 'rushed', situation: 'You call Shreeve MRI to ask for a reduction of John Doe\'s $743.65 balance.', secret: 'The least you approve is $250.00.', aim: 'Get it in writing.', facts: 'Client: John Doe. Case LSH-2026-MVA-902661.', lines });

  // sign-in
  assert.equal((await call(env, '/api/ai-call', { kind: 'status' })).status, 401, 'no token: sign-in required');
  // status: on, 20 left; nothing sent anywhere
  let r = await call(env, '/api/ai-call', { kind: 'status' }, me.token);
  assert.deepEqual(r.j, { on: true, limit: 20, left: 20 }); assert.equal(out.length, 0);
  // the opening line: Claude's request has /api/ai-review's shape, with its own schema; the facts reach it
  r = await call(env, '/api/ai-call', turn([]), me.token);
  assert.equal(r.status, 200); assert.equal(r.j.say, 'Billing, this is Denise. Patient name and date of birth?', 'quotes are trimmed'); assert.equal(r.j.hangup, false);
  let c = out[out.length - 1];
  assert.equal(c.url, 'http://claude.stub/v1/messages'); assert.equal(c.headers['x-api-key'], 'sk-test'); assert.equal(c.headers['anthropic-version'], '2026-10-21');
  assert.match(c.headers['anthropic-beta'], /server-side-fallback-2026-07-01/); assert.equal(c.body.model, 'claude-opus-5-6'); assert.equal(c.body.fallbacks, 'default');
  assert.equal(c.body.output_config.effort, 'medium'); assert.equal(c.body.output_config.format.type, 'json_schema'); assert.deepEqual(c.body.output_config.format.schema.required, ['say', 'hangup']);
  assert.match(c.body.system, /You play Denise \(billing, Shreeve MRI\)/); assert.match(c.body.system, /rushed/);
  assert.match(c.body.messages[0].content, /John Doe/); assert.match(c.body.messages[0].content, /\$250\.00/, 'the private position reaches the caller'); assert.match(c.body.messages[0].content, /opening line/);
  assert.deepEqual(keys(), { 'cs:aicallturn': 1 }, 'a line counts toward the day\'s lines, not its calls');
  // a reply: the transcript reaches it
  const lines = [{ by: 'caller', text: 'Billing, this is Denise.' }, { by: 'me', text: 'Hi Denise, this is the lien team at LSH Law Firm about John Doe, DOB 08/13/1990.' }];
  r = await call(env, '/api/ai-call', turn(lines), me.token); assert.equal(r.status, 200);
  assert.match(out[out.length - 1].body.messages[0].content, /SPECIALIST: Hi Denise, this is the lien team/);
  assert.equal((await call(env, '/api/ai-call', turn(lines.slice(0, 1)), me.token)).status, 400, 'a turn must answer the specialist');
  // Claude down, no gateway: an error, nothing counted
  claude = 'down'; r = await call(env, '/api/ai-call', turn(lines), me.token);
  assert.equal(r.status, 429); assert.equal(r.j.code, 'ai-busy'); assert.deepEqual(keys(), { 'cs:aicallturn': 2 }, 'a failed line costs nothing');
  // the debrief: its own schema and the rubric; it counts one call
  claude = 'ok';
  r = await call(env, '/api/ai-call', Object.assign(turn(lines), { kind: 'debrief', mode: '2-Part', seconds: 95, part2: { note: 'Spoke with Denise in billing.', followup: 'Confirming $250.00.' } }), me.token);
  assert.equal(r.status, 200); assert.equal(r.j.score, 81); assert.equal(r.j.items[0].score, 10, 'an item score is 0-10'); assert.equal(r.j.items[1].applies, false); assert.equal(r.j.next, 'Ask for the agreement by e-mail.');
  c = out[out.length - 1]; assert.deepEqual(c.body.output_config.format.schema.required, ['score', 'summary', 'items', 'next']);
  assert.match(c.body.system, /Identity & authority/); assert.match(c.body.system, /CaseWorX documentation/); assert.match(c.body.messages[0].content, /PART 2, AFTER THE CALL[\s\S]*Spoke with Denise/, 'Part 2 is graded');
  assert.deepEqual(keys(), { 'cs:aicallturn': 2, 'cs:aicall': 1 });
  assert.equal((await call(env, '/api/ai-call', Object.assign(turn(lines.slice(0, 1)), { kind: 'debrief' }), me.token)).status, 400, 'no debrief of a call with nothing said');
  // a scoreless debrief is asked again once, then it's an error (never a 0)
  claude = 'empty'; const n0 = out.length; r = await call(env, '/api/ai-call', Object.assign(turn(lines), { kind: 'debrief' }), me.token);
  assert.equal(r.status, 502); assert.equal(out.length - n0, 2, 'asked twice'); assert.deepEqual(keys(), { 'cs:aicallturn': 2, 'cs:aicall': 1 });
  // declined: no gateway, even with one
  const both = Object.assign({}, env, { AI_GATEWAY_SECRET: 'gw-test' });
  claude = 'refuse'; let n1 = out.length; r = await call(both, '/api/ai-call', turn(lines), me.token);
  assert.equal(r.status, 422); assert.equal(r.j.code, 'ai-refused'); assert.deepEqual(out.slice(n1).map((x) => x.url), ['http://claude.stub/v1/messages'], 'a refusal is not put to the gateway');
  // Claude down with the gateway: the gateway answers
  claude = 'down'; n1 = out.length; r = await call(both, '/api/ai-call', turn(lines), me.token);
  assert.equal(r.status, 200); assert.equal(r.j.say, 'Gateway here.'); assert.equal(r.j.hangup, true);
  assert.deepEqual(out.slice(n1).map((x) => x.url), ['http://claude.stub/v1/messages', 'http://portal.stub/api/ai-gateway']); assert.equal(out[out.length - 1].body.module, 'cs-call'); assert.equal(out[out.length - 1].headers['X-Gateway-Key'], 'gw-test');
  // the gateway alone
  claude = 'ok'; const gw = Object.assign({}, base, { AI_GATEWAY_SECRET: 'gw-test' });
  n1 = out.length; r = await call(gw, '/api/ai-call', Object.assign(turn(lines), { kind: 'debrief' }), me.token);
  assert.equal(r.status, 200); assert.equal(r.j.score, 66); assert.deepEqual(out.slice(n1).map((x) => x.url), ['http://portal.stub/api/ai-gateway']);
  assert.deepEqual(keys(), { 'cs:aicallturn': 3, 'cs:aicall': 2 });
  // the day's calls used up: no new call and no debrief, but a call already going goes on
  store.set(`cs:aicall:${day()}:${id}`, '20');
  r = await call(env, '/api/ai-call', { kind: 'status' }, me.token); assert.equal(r.j.left, 0);
  r = await call(env, '/api/ai-call', turn([]), me.token); assert.equal(r.status, 429); assert.equal(r.j.code, 'ai-limit');
  r = await call(env, '/api/ai-call', Object.assign(turn(lines), { kind: 'debrief' }), me.token); assert.equal(r.status, 429);
  r = await call(env, '/api/ai-call', turn(lines), me.token); assert.equal(r.status, 200, 'a call already going is not cut off');
  // a trainer: no quota
  const adm = (await call(env, '/api/auth/admin', { passphrase: 'ci-admin' })).j.token;
  r = await call(env, '/api/ai-call', { kind: 'status' }, adm); assert.deepEqual(r.j, { on: true, limit: null, left: null });
  r = await call(env, '/api/ai-call', turn([]), adm); assert.equal(r.status, 200);
  // AI off
  const off = Object.assign({}, base);
  r = await call(off, '/api/ai-call', { kind: 'status' }, me.token); assert.equal(r.j.on, false);
  r = await call(off, '/api/ai-call', turn([]), me.token); assert.equal(r.status, 501); assert.equal(r.j.code, 'ai-off');
  // a trainee no longer on the program
  const rec = JSON.parse(store.get(`cs:trainee:${id}`)); store.set(`cs:trainee:${id}`, JSON.stringify(Object.assign(rec, { archived: true })));
  r = await call(env, '/api/ai-call', turn([]), me.token); assert.equal(r.status, 403);
  // the writing review's quota is untouched
  assert.equal([...store.keys()].filter((k) => /^cs:aiuse:/.test(k)).length, 0);
  console.log('OK: /api/ai-call signs in, sends Claude the call as /api/ai-review does (its own schema), falls back to the gateway (not on a refusal), and counts only answers: lines apart from calls, a debrief as one call.');
})().catch((e) => { console.error(e); process.exit(1); });
