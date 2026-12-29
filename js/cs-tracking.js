/* ============================================================
   📋 Facilitator tracking (LSH Academy View 5): two more tabs in Admin → 🏅 Scorecard.

   📋 Batch Sheet                one trainee at a time, picked by Batch and Trainee:
                                   a navy header: ⬇ Download, ↻ Refresh, 🔗 Link files by name and ⚡ Update all scores
                                   score pills: Overall, Assessment and Daily compliance
                                   tabs: 📅 Daily Outputs & Day Scores (a row per day, opened or closed, with a red callout
                                   for each missed item and the trainer's output score and remark), 🧪 Task Tracker
                                   Evaluation (every Skill Activity), ✍️ Knowledge Checks and 📈 Weekly Rating
   📈 Weekly Progress & Ranking  the cohort: a matrix of every trainee's competency scores for the week, the trainer's
                                   written feedback beside it, and the week's ranking as a color-graded spreadsheet

   The course's own scores come from CSScore (the same numbers as each trainee's 🏅 Scorecard). The trainer's
   additions are saved by Admin under this course's storage:
     bsheet:<traineeId>            { files: {<day>: [{name, url, at}]}, days: {<day>: {score, remark, at}} }
     weekly:<batch>:W<n>           { ratings: {<id>: {att, disp, pd, ts, acc, dig, multi, tm}}, notes: {<id>: {strength, improve}}, at }
     bsheet-scores:<batch>         the ⚡ Update all scores snapshot { at, rows: [...] }
   Attendance comes from the automatic Time In (checkin:<YYYY-MM-DD>:<traineeId>, written on a trainee's first visit
   of the day). Daily compliance = the share of required items done on the days the trainee has closed (reached, and complete
   or a later day reached; a score alone never makes a day reached): the Knowledge Check taken, every Skill Activity handed
   in (a job submitted: its live score while it's worked on doesn't count), and the day's output file linked.
   js/lsh-admin-shell.js calls CSTrack.html(sub, batch, helpers).
   ============================================================ */
(function(){
"use strict";
const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const Q = (s) => E(String(s == null ? "" : s).replace(/\\/g, "\\\\").replace(/'/g, "\\'"));
const COURSE = () => window.LN_COURSE;
const A = () => window.state.admin;
const fin = (v) => typeof v === "number" && isFinite(v);
const avg = (xs) => { const v = xs.filter(fin); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; };
const grade = (v) => !fin(v) ? "na" : v >= 85 ? "hi" : v >= 70 ? "mid" : "lo";
const nameOf = (r) => r.name || r.id;
const dayKey = (d) => String(d);

const COMP = [
  ["att", "Attendance & Alert", "Att."], ["disp", "Disposition", "Disp."], ["pd", "Professional Development", "Prof. Dev."],
  ["ts", "Timely Submissions", "Timely"], ["acc", "Accountability", "Account."], ["dig", "Digital Proficiency", "Digital"],
  ["multi", "Multitasking", "Multi."], ["tm", "Task Mastery", "Mastery"]];
const AUTO_NOTE = { att: "Days with a Time In ÷ training days so far this week", ts: "Daily compliance", acc: "Daily compliance",
  dig: "Practice Lab average", tm: "Overall course score" };

/* ---------- what is loaded for the batch ---------- */
const T = () => A().track || (A().track = { batch: null, loading: false, bs: {}, wk: {}, checkins: [], snap: null, tab: "daily", who: null, week: null, open: {} });
let H = null;   // the shell's helpers (members, statsOf, summaryOf) for this render

async function load(k, force){
  const t = T(); if(t.loading || (!force && t.batch === k)) return;
  t.loading = true; t.batch = k;
  try{
    const list = H.members(k, true), keys = list.map((r) => "bsheet:" + r.id), bs = {};
    for(let i = 0; i < keys.length; i += 100){
      const { values } = await api("/api/storage/get-many", { keys: keys.slice(i, i + 100) });
      Object.entries(values || {}).forEach(([key, v]) => { try{ bs[key.slice(7)] = JSON.parse(v); }catch(e){} });
    }
    t.bs = bs;
    t.checkins = ((await api("/api/storage/list", { prefix: "checkin:" })).keys || []).map((x) => x.split(":")).filter((p) => p.length >= 3).map((p) => ({ date: p[1], id: p.slice(2).join(":") }));
    t.snap = await kvGet("bsheet-scores:" + k);
    t.wk = {};
    await loadWeek(k, weekNow(k));
  }catch(e){ toast(e.message); }
  t.loading = false; render();
}
async function loadWeek(k, n){
  const t = T(), key = `weekly:${k}:W${n}`;
  if(!(key in t.wk)){ try{ t.wk[key] = (await kvGet(key)) || null; }catch(e){ t.wk[key] = null; } }
  return t.wk[key];
}

/* ---------- dates and weeks: a Batch ID is B + MMDDYY, its first training day ---------- */
const iso = (d) => d.toISOString().slice(0, 10);
function todayET(){ const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); return p; }
// (a Batch ID that isn't a real MMDDYY date, B200926 say, never breaks the page: the weeks count from the batch's first
// Time In, or today, and startNote says so)
const realDay = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d; };
function startOf(k){
  const m = /^B?(\d{2})(\d{2})(\d{2})$/i.exec(k || "");
  if(m && realDay(2000 + Number(m[3]), Number(m[1]), Number(m[2]))) return `20${m[3]}-${m[1]}-${m[2]}`;
  const ids = new Set(H.members(k, true).map((r) => r.id)), ds = ((T().checkins) || []).filter((c) => ids.has(c.id) && /^\d{4}-\d{2}-\d{2}$/.test(c.date)).map((c) => c.date).sort();
  return ds[0] || todayET();
}
function startNote(k){
  const m = /^B?(\d{2})(\d{2})(\d{2})$/i.exec(k || "");
  if(m && realDay(2000 + Number(m[3]), Number(m[1]), Number(m[2]))) return "";
  return `The Batch ID ${k} isn't a date (B + MMDDYY), so the weeks count from ${startOf(k)} (the batch's first Time In, or today).`;
}
const addDays = (s, n) => { const d = new Date(s + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const weekday = (s) => new Date(s + "T12:00:00Z").getUTCDay();
function weekNow(k){ const s = startOf(k), diff = Math.floor((Date.parse(todayET()) - Date.parse(s)) / 864e5); return Math.max(1, Math.min(8, Math.floor(diff / 7) + 1)); }
// the training days (Mon–Fri) of week n, up to today
function weekDays(k, n){
  const s = addDays(startOf(k), (n - 1) * 7), today = todayET(), out = [];
  for(let i = 0; i < 7; i++){ const d = addDays(s, i); if(d > today) break; const w = weekday(d); if(w > 0 && w < 6) out.push(d); }
  return out;
}

/* ---------- one trainee's tracking numbers ---------- */
const isCheck = (m) => m.kind === "practice" && /-check$/.test(m.sim || "");
const isJob = (m) => m.kind === "practice" && window.CSJobs && CSJobs.has(m);
function dayState(r, d){ const dp = r.dayProgress || {}; return dp[d.day] || dp[String(d.day)] || {}; }
// a day the trainee actually reached: opened or started (its steps), never a score alone (a practice record can carry a
// score for a day never opened)
const reachedDay = (st) => !!(st.done || st.step || st.opened || Object.keys(st.modules || {}).length);
// a job is handed in once it is submitted (its live score while it is worked on is not a hand-in)
const handedIn = (m, x) => !!(x && x.submitted);
function track(r){
  const s = H.statsOf(r), P = (A().progress || {})[r.id] || {}, px = P.practice || {}, bs = T().bs[r.id] || {}, files = bs.files || {}, marks = bs.days || {};
  const days = COURSE().days;
  // the furthest day reached
  let reach = 0; days.forEach((d, i) => { if(reachedDay(dayState(r, d))) reach = i + 1; });
  let need = 0, got = 0;
  const rows = days.map((d, i) => {
    const kc = d.modules.filter(isCheck), jobs = d.modules.filter(isJob), sc = s.c.days[i] || {}, st = dayState(r, d);
    const f = files[dayKey(d.day)] || [], missed = [];
    const items = [];
    kc.forEach((m) => items.push({ t: "Knowledge Check", ok: !!(px[m.id] && fin(px[m.id].best)), m }));
    jobs.forEach((m) => items.push({ t: m.title, ok: handedIn(m, px[m.id]), m, job: true }));
    items.push({ t: "Daily output file linked", ok: f.length > 0, file: true });
    // a day counts once it is reached and closed: complete, or a later day reached; the day being worked shows what is
    // still to do, and a day never reached lists nothing
    const reached = reachedDay(st), closed = reached && (window.CSScore.dayDone(d, r, P) || days.slice(i + 1).some((x) => reachedDay(dayState(r, x)))), todo = [];
    if(closed) items.forEach((x) => { need++; if(x.ok) got++; else missed.push(x.t); });
    else if(reached) items.forEach((x) => { if(!x.ok) todo.push(x.t); });
    return { d, i, sc, st, kc, jobs, files: f, mark: marks[dayKey(d.day)] || {}, items, missed, todo, reached, closed };
  });
  const kcs = days.flatMap((d) => d.modules.filter(isCheck).map((m) => ({ d, m, r: px[m.id] || null })));
  const jobsAll = days.flatMap((d) => d.modules.filter(isJob).map((m) => ({ d, m, r: px[m.id] || null })));
  return { s, rows, reach, kcs, jobs: jobsAll, overall: s.c.average, assess: avg(kcs.map((x) => x.r && x.r.best)),
    compliance: need ? Math.round(got / need * 100) : null, need, got };
}
function attendance(r, k, n){
  const ds = weekDays(k, n); if(!ds.length) return null;
  const set = new Set(T().checkins.filter((c) => c.id === r.id).map((c) => c.date));
  return Math.round(ds.filter((d) => set.has(d)).length / ds.length * 100);
}
function autoOf(r, k, n, tr){
  tr = tr || track(r);
  return { att: attendance(r, k, n), ts: tr.compliance, acc: tr.compliance, dig: tr.s.pr, tm: tr.overall };
}
function ratingsOf(r, k, n, tr){
  const w = T().wk[`weekly:${k}:W${n}`] || {}, saved = (w.ratings || {})[r.id] || {}, draft = (T().draft || {})[r.id] || {}, auto = autoOf(r, k, n, tr), out = {};
  COMP.forEach(([id]) => { const v = id in draft ? draft[id] : id in saved ? saved[id] : auto[id]; out[id] = fin(v) ? v : null; });
  out.overall = avg(COMP.map(([id]) => out[id]));
  return out;
}

/* ---------- UI pieces ---------- */
const pill = (label, v, note) => `<div class="cst-pill cst-${grade(v)}"><span>${E(label)}</span><b>${fin(v) ? v + "%" : "—"}</b>${note ? `<small>${E(note)}</small>` : ""}</div>`;
const num = (v) => `<span class="cst-num cst-${grade(v)}">${fin(v) ? v : "—"}</span>`;
function header(title, sub, acts){
  return `<header class="cst-head"><div class="cst-head-t"><p class="cst-k">Legal Support Help · ${E(COURSE().title)} · Facilitator Tracking</p><h2>${title}</h2>${sub ? `<p class="cst-sub">${sub}</p>` : ""}</div><div class="cst-acts">${acts}</div></header>`;
}
function batchSelect(k){
  return `<label class="cst-f">Batch <select onchange="LSHAdmin.batch(this.value)">${H.batches().map((x) => `<option value="${E(x)}" ${x === k ? "selected" : ""}>${E(x)}</option>`).join("")}</select></label>`;
}
const loading = (k) => `<div class="cst-wrap">${header("📋 Loading…", E(k), "")}<div class="eash-part" style="text-align:center">Loading the batch's tracking records…</div></div>`;

/* ---------- 📋 Batch Sheet ---------- */
function sheetHtml(k){
  const t = T(), list = H.members(k, false);
  if(!list.length) return `<div class="empty-note">No trainee in this batch yet.</div>`;
  const r = list.find((x) => x.id === t.who) || list[0]; t.who = r.id;
  const tr = track(r), snap = t.snap;
  const acts = `<button class="btn btn-sm cst-b" onclick="CSTrack.download('${Q(k)}')" title="This batch's sheet as a spreadsheet">⬇ Download</button>
    <button class="btn btn-sm cst-b" onclick="CSTrack.refresh()">↻ Refresh</button>
    <button class="btn btn-sm cst-b" onclick="CSTrack.linkFiles('${Q(k)}')" title="Paste file names and links: each is filed under the trainee and day its name says">🔗 Link files by name</button>
    <button class="btn btn-sm cst-gold" onclick="CSTrack.updateAll('${Q(k)}')" title="Re-score every trainee in the batch and save the batch's score sheet">⚡ Update all scores</button>`;
  const sub = `${list.length} trainee${list.length === 1 ? "" : "s"} · Pass mark ${window.CSScore.PASS}${snap && snap.at ? ` · Scores last updated ${E(new Date(snap.at).toLocaleString())}` : ""}`;
  const who = `<label class="cst-f">Trainee <select onchange="CSTrack.who(this.value)">${list.map((x) => `<option value="${E(x.id)}" ${x.id === r.id ? "selected" : ""}>${E(nameOf(x))}</option>`).join("")}</select></label>`;
  const tabs = [["daily", "📅 Daily Outputs & Day Scores"], ["tasks", "🧪 Task Tracker Evaluation"], ["kc", "✍️ Knowledge Checks"], ["weekly", "📈 Weekly Rating"]];
  const tab = tabs.some((x) => x[0] === t.tab) ? t.tab : "daily";
  const body = tab === "tasks" ? tasksTab(tr) : tab === "kc" ? kcTab(tr) : tab === "weekly" ? myWeekTab(r, k, tr) : dailyTab(r, tr);
  return `<div class="cst-wrap cst-sheet">${header(`📋 Batch Sheet · ${E(k)}`, sub, acts)}
    <div class="cst-bar">${batchSelect(k)}${who}
      <div class="cst-pills">${pill("Overall", tr.overall, "Course score")}${pill("Assessment", tr.assess, "Knowledge Checks")}${pill("Daily compliance", tr.compliance, tr.need ? `${tr.got} of ${tr.need} items, closed days` : "No day closed yet")}</div></div>
    <nav class="cst-tabs" role="tablist">${tabs.map(([id, l]) => `<button type="button" role="tab" class="cst-tab ${tab === id ? "on" : ""}" onclick="CSTrack.tab('${id}')">${l}</button>`).join("")}</nav>
    <section class="cst-body">${body}</section></div>`;
}
function dailyTab(r, tr){
  const open = T().open;
  return tr.rows.map((x) => {
    const id = `${r.id}:${x.d.day}`, isOpen = id in open ? open[id] : x.missed.length > 0 || (x.reached && x.i === tr.reach - 1);
    const res = x.sc.result || "Not started";
    const files = x.files.length ? x.files.map((f, j) => `<li><a href="${E(f.url)}" target="_blank" rel="noopener">📎 ${E(f.name || f.url)}</a><button class="cst-x" title="Unlink" onclick="CSTrack.unlink('${Q(r.id)}','${x.d.day}',${j})">✕</button></li>`).join("") : `<li class="cst-none">No output file linked yet.</li>`;
    const pieces = (x.sc.pieces || []).map((p) => `<li><span>${E(p.title)}</span>${num(p.score)}</li>`).join("") || `<li class="cst-none">Nothing graded on this day.</li>`;
    const alerts = x.missed.length ? `<div class="cst-alert" role="alert"><b>❗ Missed</b><ul>${x.missed.map((m) => `<li>${E(m)}</li>`).join("")}</ul></div>`
      : x.todo.length ? `<div class="cst-todo"><b>⏳ Still to do today</b><ul>${x.todo.map((m) => `<li>${E(m)}</li>`).join("")}</ul></div>`
      : x.reached ? `<div class="cst-okline">✓ Every required item is in.</div>` : "";
    return `<details class="cst-day${x.missed.length ? " cst-day-alert" : ""}" ${isOpen ? "open" : ""} ontoggle="CSTrack.toggle('${Q(id)}',this.open)">
      <summary><span class="cst-dn">Day ${x.d.day}</span><span class="cst-dt">${E(x.d.title)}</span>
        <span class="cst-res cst-res-${res === "Passed" ? "ok" : res === "Needs work" ? "bad" : res === "In progress" ? "mid" : "none"}">${E(res)}</span>
        ${x.missed.length ? `<span class="cst-miss">❗ ${x.missed.length} missed</span>` : x.todo.length ? `<span class="cst-due">⏳ ${x.todo.length} to do</span>` : ""}
        <span class="cst-ds">Day score ${num(x.sc.score)}</span><span class="cst-ds">Output ${num(x.mark.score)}</span></summary>
      <div class="cst-dgrid">
        <div><h4>Graded pieces</h4><ul class="cst-list">${pieces}</ul>${alerts}</div>
        <div><h4>Daily outputs</h4><ul class="cst-files">${files}</ul>
          <div class="cst-addf"><input type="text" placeholder="File name" id="cst-fn-${x.d.day}"><input type="url" placeholder="https://…" id="cst-fu-${x.d.day}"><button class="btn btn-sm cst-b2" onclick="CSTrack.addFile('${Q(r.id)}','${x.d.day}')">+ Link</button></div></div>
        <div><h4>Trainer's score</h4>
          <label class="cst-in">Output score (0–100)<input type="number" min="0" max="100" id="cst-sc-${x.d.day}" value="${fin(x.mark.score) ? x.mark.score : ""}"></label>
          <label class="cst-in">Remark<textarea rows="2" id="cst-rm-${x.d.day}" placeholder="What was good, what is missing">${E(x.mark.remark || "")}</textarea></label>
          <button class="btn btn-sm cst-gold" onclick="CSTrack.saveDay('${Q(r.id)}','${x.d.day}')">Save Day ${x.d.day}</button>${x.mark.at ? `<small class="cst-at">Saved ${E(new Date(x.mark.at).toLocaleString())}</small>` : ""}</div>
      </div></details>`;
  }).join("");
}
function tasksTab(tr){
  if(!tr.jobs.length) return `<div class="empty-note">This course has no Skill Activity yet.</div>`;
  return `<div class="eash-tw"><table class="cst-t"><thead><tr><th>Day</th><th>Skill Activity</th><th>Handed in</th><th>Runs</th><th>Best</th><th>Last</th><th>Step review</th></tr></thead><tbody>${tr.jobs.map(({ d, m, r }) => {
    const rev = r && Array.isArray(r.review) ? r.review : [], sc = window.CSScore.jobScore(m, r);   // (a job's score is its last submission's, never the live work)
    const steps = rev.length ? `<div class="cst-steps">${rev.map((s) => `<span class="cst-step cst-${s.ok || s.pass ? "hi" : "lo"}" title="${E(s.label || s.t || "")}">${s.ok || s.pass ? "✓" : "✕"} ${E((s.label || s.t || "").slice(0, 34))}</span>`).join("")}</div>` : "<small>—</small>";
    return `<tr><td class="cst-c">Day ${d.day}</td><th scope="row">${E(m.title)}</th><td class="cst-c">${handedIn(m, r) ? `<span class="cst-yes">✓ ${r.at ? E(new Date(r.at).toLocaleDateString()) : "Yes"}</span>` : `<span class="cst-no">❗ Not yet</span>`}</td>
      <td class="cst-c">${handedIn(m, r) ? r.runs || 1 : 0}</td><td class="cst-c">${num(sc)}</td><td class="cst-c">${num(sc)}</td><td>${steps}</td></tr>`; }).join("")}</tbody></table></div>`;
}
function kcTab(tr){
  return `<div class="eash-tw"><table class="cst-t"><thead><tr><th>Day</th><th>Knowledge Check</th><th>Best</th><th>Last</th><th>Runs</th><th>Taken</th><th>Result</th></tr></thead><tbody>${tr.kcs.map(({ d, m, r }) => `<tr><td class="cst-c">Day ${d.day}</td><th scope="row">${E(d.title)} · ${E(m.title)}</th>
    <td class="cst-c">${num(r && r.best)}</td><td class="cst-c">${num(r && r.last)}</td><td class="cst-c">${r ? r.runs || 1 : 0}</td><td class="cst-c">${r && r.at ? E(new Date(r.at).toLocaleDateString()) : "—"}</td>
    <td class="cst-c">${!r || !fin(r.best) ? `<span class="cst-no">❗ Not taken</span>` : r.best >= window.CSScore.PASS ? `<span class="cst-yes">✓ Passed</span>` : `<span class="cst-no">Below ${window.CSScore.PASS}</span>`}</td></tr>`).join("")}</tbody></table></div>`;
}
function myWeekTab(r, k, tr){
  const n = T().week || weekNow(k), rt = ratingsOf(r, k, n, tr), w = T().wk[`weekly:${k}:W${n}`] || {}, note = (w.notes || {})[r.id] || {};
  return `<p class="cst-note">Week ${n} of ${E(k)} · rate the week in 📈 Weekly Progress & Ranking.</p>
    <div class="cst-comps">${COMP.map(([id, l]) => `<div class="cst-comp cst-${grade(rt[id])}"><span>${E(l)}</span><b>${fin(rt[id]) ? rt[id] : "—"}</b></div>`).join("")}<div class="cst-comp cst-comp-o cst-${grade(rt.overall)}"><span>Overall</span><b>${fin(rt.overall) ? rt.overall : "—"}</b></div></div>
    <div class="cst-fb"><div><h4>Strengths</h4><p>${E(note.strength || "No feedback written yet.")}</p></div><div><h4>Areas to improve</h4><p>${E(note.improve || "No feedback written yet.")}</p></div></div>`;
}

/* ---------- 📈 Weekly Progress & Ranking ---------- */
function weeklyHtml(k){
  const t = T(), list = H.members(k, false);
  if(!list.length) return `<div class="empty-note">No trainee in this batch yet.</div>`;
  const now = weekNow(k), n = Math.min(t.week || now, Math.max(now, 1)); t.week = n;
  const key = `weekly:${k}:W${n}`;
  if(!(key in t.wk)){ loadWeek(k, n).then(() => render()); return loading(k); }
  const w = t.wk[key] || {}, days = weekDays(k, n);
  const rows = list.map((r) => { const tr = track(r); return { r, tr, rt: ratingsOf(r, k, n, tr), auto: autoOf(r, k, n, tr), sm: H.summaryOf(tr.s) }; });
  const ranked = rows.slice().sort((a, b) => (fin(b.rt.overall) ? b.rt.overall : -1) - (fin(a.rt.overall) ? a.rt.overall : -1) || nameOf(a.r).localeCompare(nameOf(b.r)));
  const weekOpts = Array.from({ length: Math.max(now, n) }, (_, i) => i + 1).map((i) => `<option value="${i}" ${i === n ? "selected" : ""}>Week ${i}</option>`).join("");
  const dirty = t.draft && Object.keys(t.draft).length;
  const acts = `<label class="cst-f cst-f-d">Week <select onchange="CSTrack.week(this.value)">${weekOpts}</select></label>
    <button class="btn btn-sm cst-b" onclick="CSTrack.weeklyCsv('${Q(k)}')">⬇ Download</button>
    <button class="btn btn-sm cst-b" onclick="CSTrack.refresh()">↻ Refresh</button>
    <button class="btn btn-sm cst-gold" onclick="CSTrack.saveWeek('${Q(k)}')">💾 Save the week${dirty ? " •" : ""}</button>`;
  const sub = (startNote(k) ? `<span class="cst-datenote" style="color:#FDE68A;font-weight:700">⚠ ${E(startNote(k))}</span><br>` : "") + `Week ${n} · ${days.length ? `${E(days[0])} to ${E(days[days.length - 1])} · ${days.length} training day${days.length === 1 ? "" : "s"} so far` : "not started yet"}${w.at ? ` · Saved ${E(new Date(w.at).toLocaleString())}` : " · Not saved yet"}`;
  const matrix = `<div class="eash-tw cst-mx-w"><table class="cst-t cst-mx"><thead><tr><th>Trainee</th>${COMP.map(([id, l, s]) => `<th title="${E(l)}${AUTO_NOTE[id] ? " · filled from " + AUTO_NOTE[id] : " · trainer's rating"}">${E(l)}</th>`).join("")}<th>Overall</th></tr></thead>
    <tbody>${rows.map(({ r, rt, auto }) => `<tr><th scope="row">${E(nameOf(r))}</th>${COMP.map(([id, l]) => `<td class="cst-${grade(rt[id])}"><input class="cst-rate" type="number" min="0" max="100" aria-label="${E(nameOf(r))} · ${E(l)}" value="${fin(rt[id]) ? rt[id] : ""}" placeholder="${fin(auto[id]) ? auto[id] : "—"}" onchange="CSTrack.rate('${Q(r.id)}','${id}',this.value)"></td>`).join("")}<td class="cst-ov cst-${grade(rt.overall)}"><b>${fin(rt.overall) ? rt.overall : "—"}</b></td></tr>`).join("")}</tbody></table>
    <p class="cst-note">Filled in for you: Attendance & Alert (Time In), Timely Submissions and Accountability (daily compliance), Digital Proficiency (Practice Labs), Task Mastery (course score). Type over any of them; Disposition, Professional Development and Multitasking are yours to rate. 85+ green · 70–84 amber · below 70 red.</p></div>`;
  const notes = (w.notes || {}), dn = t.ndraft || {};
  const fb = `<aside class="cst-fbs"><h3>📝 Narrative feedback</h3>${rows.map(({ r, sm }) => { const v = Object.assign({}, notes[r.id] || {}, dn[r.id] || {});
    return `<div class="cst-fbk"><h4>${E(nameOf(r))}</h4>
      <label>Strengths<textarea rows="2" onchange="CSTrack.note('${Q(r.id)}','strength',this.value)" placeholder="${E(sm.strength)}">${E(v.strength || "")}</textarea></label>
      <label>Areas to improve<textarea rows="2" onchange="CSTrack.note('${Q(r.id)}','improve',this.value)" placeholder="${E(sm.challenges)}">${E(v.improve || "")}</textarea></label></div>`; }).join("")}</aside>`;
  const cols = ["Rank", "Trainee"].concat(COMP.map((c) => c[2]), ["Overall"]), L = (i) => String.fromCharCode(65 + i);
  const xl = `<section class="cst-xl"><h3>🏆 Weekly Ranking · Week ${n}</h3><div class="eash-tw"><table class="cst-xt"><thead><tr><th class="cst-rn"></th>${cols.map((_, i) => `<th class="cst-cl">${L(i)}</th>`).join("")}</tr>
    <tr><th class="cst-rn">1</th>${cols.map((c) => `<th>${E(c)}</th>`).join("")}</tr></thead>
    <tbody>${ranked.map((x, i) => `<tr><th class="cst-rn">${i + 2}</th><td class="cst-c"><b>${fin(x.rt.overall) ? i + 1 : "—"}</b></td><td class="cst-name">${E(nameOf(x.r))}</td>${COMP.map(([id]) => `<td class="cst-c cst-g-${grade(x.rt[id])}">${fin(x.rt[id]) ? x.rt[id] : ""}</td>`).join("")}<td class="cst-c cst-g-${grade(x.rt.overall)}"><b>${fin(x.rt.overall) ? x.rt.overall : ""}</b></td></tr>`).join("")}</tbody></table></div></section>`;
  return `<div class="cst-wrap cst-weekly">${header(`📈 Weekly Progress & Ranking · ${E(k)}`, sub, acts)}
    <div class="cst-bar">${batchSelect(k)}<span class="cst-legend"><i class="cst-hi"></i>85+ <i class="cst-mid"></i>70–84 <i class="cst-lo"></i>below 70</span></div>
    <div class="cst-split">${matrix}${fb}</div>${xl}</div>`;
}

/* ---------- actions ---------- */
async function saveSheet(id, fn){
  const t = T(), cur = JSON.parse(JSON.stringify(t.bs[id] || {}));
  cur.files = cur.files || {}; cur.days = cur.days || {};
  fn(cur);
  try{ await kvSet("bsheet:" + id, cur); t.bs[id] = cur; return true; }catch(e){ toast(e.message); return false; }
}
function rowsFor(k){ return H.members(k, false).map((r) => ({ r, tr: track(r) })); }
const csvq = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
function save(name, text){
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv" })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
const safe = (k) => String(k).replace(/[^A-Za-z0-9_-]/g, "_");
// "file name<TAB>link", "file name, link" or "file name link": the link is the part that starts with http
function parseLines(text){
  return String(text || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = /(https?:\/\/\S+)/i.exec(l); if(!m) return { line: l, bad: "no link" };
    const name = l.replace(m[1], "").replace(/[\t,|;]+/g, " ").trim() || decodeURIComponent(m[1].split("/").pop() || m[1]);
    return { line: l, name, url: m[1] };
  });
}
function matchTrainee(name, list){
  const n = " " + String(name).toLowerCase().replace(/[^a-z0-9]+/g, " ") + " ";
  const hits = list.filter((r) => { const parts = String(nameOf(r)).toLowerCase().split(/[^a-z0-9]+/).filter((p) => p.length > 1); return parts.length && parts.every((p) => n.includes(" " + p + " ")); });
  if(hits.length === 1) return hits[0];
  const byId = list.filter((r) => n.includes(" " + String(r.id).toLowerCase() + " "));
  return byId.length === 1 ? byId[0] : null;
}

window.CSTrack = {
  html(sub, k, helpers){
    H = helpers;
    if(T().batch !== k){ setTimeout(() => load(k), 0); return loading(k); }
    if(T().loading) return loading(k);
    return sub === "weekly" ? weeklyHtml(k) : sheetHtml(k);
  },
  refresh(){ const k = T().batch; T().batch = null; T().wk = {}; T().draft = {}; T().ndraft = {}; if(typeof loadAdmin === "function") loadAdmin().then(() => load(k, true)); },
  who(id){ T().who = id; render(); },
  tab(id){ T().tab = id; render(); },
  toggle(id, on){ T().open[id] = !!on; },
  async week(n){ T().week = +n || 1; T().draft = {}; T().ndraft = {}; render(); },
  async addFile(id, day){
    const n = document.getElementById("cst-fn-" + day), u = document.getElementById("cst-fu-" + day), url = (u && u.value || "").trim();
    if(!/^https?:\/\//i.test(url)){ toast("Paste the file's link (https://…)."); return; }
    if(await saveSheet(id, (c) => { (c.files[day] = c.files[day] || []).push({ name: (n && n.value || "").trim() || url, url, at: new Date().toISOString() }); })){ toast("File linked."); render(); }
  },
  async unlink(id, day, j){
    if(!confirm("Unlink this file from the day?")) return;
    if(await saveSheet(id, (c) => { (c.files[day] || []).splice(j, 1); })){ toast("File unlinked."); render(); }
  },
  async saveDay(id, day){
    const s = document.getElementById("cst-sc-" + day), rm = document.getElementById("cst-rm-" + day);
    const v = s && s.value !== "" ? Math.max(0, Math.min(100, Math.round(+s.value))) : null;
    if(await saveSheet(id, (c) => { c.days[day] = { score: v, remark: (rm && rm.value || "").trim(), at: new Date().toISOString() }; })){ toast(`Day ${day} saved.`); render(); }
  },
  linkFiles(k){
    const list = H.members(k, false), D = COURSE().days;
    overlay(`<div class="mh-day">📋 Batch Sheet · ${E(k)}</div><div class="mh-title">🔗 Link files by name</div>`, `<p class="cst-note">Paste one file per line: its name, then its link (a tab, a comma or a space between them). Each file is filed under the trainee whose name is in the file name, on the day it names ("Day 2"), or on the day you pick below.</p>
      <textarea id="cst-lf" rows="8" class="cst-lf" placeholder="Ada Lovelace - Day 1 - LV emails.pdf&#9;https://drive.google.com/…&#10;Grace Hopper Day 2 Plan Notes, https://drive.google.com/…"></textarea>
      <label class="cst-in">When the name has no day <select id="cst-lfd"><option value="">Skip the file</option>${D.map((d) => `<option value="${d.day}">Day ${d.day}</option>`).join("")}</select></label>
      <div id="cst-lfo"></div><button class="btn btn-sm cst-gold" onclick="CSTrack.applyLinks('${Q(k)}')">Link the files</button>
      <p class="cst-note">${list.length} trainee${list.length === 1 ? "" : "s"} in ${E(k)}: ${list.map((r) => E(nameOf(r))).join(", ")}</p>`);
  },
  async applyLinks(k){
    const list = H.members(k, false), ta = document.getElementById("cst-lf"), dd = document.getElementById("cst-lfd"), out = document.getElementById("cst-lfo");
    const lines = parseLines(ta && ta.value), byId = {}, skipped = [];
    lines.forEach((x) => {
      if(x.bad){ skipped.push(`${x.line} (${x.bad})`); return; }
      const r = matchTrainee(x.name, list); if(!r){ skipped.push(`${x.name} (no single trainee matches the name)`); return; }
      const m = /\bday\s*[-_ ]?\s*(\d+)/i.exec(x.name), day = m ? m[1] : (dd && dd.value);
      if(!day || !COURSE().days.some((d) => String(d.day) === String(day))){ skipped.push(`${x.name} (no day)`); return; }
      (byId[r.id] = byId[r.id] || []).push({ day: String(day), name: x.name, url: x.url });
    });
    let n = 0;
    for(const [id, fs] of Object.entries(byId)){
      if(await saveSheet(id, (c) => fs.forEach((f) => { const a = (c.files[f.day] = c.files[f.day] || []); if(!a.some((y) => y.url === f.url)){ a.push({ name: f.name, url: f.url, at: new Date().toISOString() }); n++; } }))) {}
    }
    if(out) out.innerHTML = `<div class="${skipped.length ? "cst-alert" : "cst-okline"}"><b>${n} file${n === 1 ? "" : "s"} linked.</b>${skipped.length ? `<ul>${skipped.map((s) => `<li>${E(s)}</li>`).join("")}</ul>` : ""}</div>`;
    toast(`${n} file${n === 1 ? "" : "s"} linked${skipped.length ? `, ${skipped.length} skipped` : ""}.`);
    if(!skipped.length){ closeOverlay(); }
    render();
  },
  async updateAll(k){
    const rows = rowsFor(k);
    const snap = { at: new Date().toISOString(), batch: k, rows: rows.map(({ r, tr }) => ({ id: r.id, name: nameOf(r), overall: tr.overall, assessment: tr.assess, compliance: tr.compliance,
      days: tr.rows.map((x) => ({ day: x.d.day, score: fin(x.sc.score) ? x.sc.score : null, result: x.sc.result, output: fin(x.mark.score) ? x.mark.score : null, missed: x.missed })), result: tr.s.c.result })) };
    try{ await kvSet("bsheet-scores:" + k, snap); T().snap = snap; toast(`Scores updated for ${rows.length} trainee${rows.length === 1 ? "" : "s"}.`); render(); }catch(e){ toast(e.message); }
  },
  download(k){
    const D = COURSE().days, rows = rowsFor(k);
    const head = ["Trainee", "ID", "Overall", "Assessment", "Daily compliance"].concat(D.flatMap((d) => [`Day ${d.day} score`, `Day ${d.day} output`, `Day ${d.day} missed`, `Day ${d.day} files`]), ["Result"]);
    const lines = [head.map(csvq).join(",")].concat(rows.map(({ r, tr }) => [nameOf(r), r.id, tr.overall, tr.assess, tr.compliance]
      .concat(tr.rows.flatMap((x) => [x.sc.score, x.mark.score, x.missed.join("; "), x.files.map((f) => f.url).join(" ")]), [tr.s.c.result]).map(csvq).join(",")));
    save(`batch-sheet-${safe(k)}.csv`, lines.join("\r\n"));
  },
  rate(id, c, v){
    const d = (T().draft = T().draft || {}), x = (d[id] = d[id] || {});
    x[c] = v === "" ? null : Math.max(0, Math.min(100, Math.round(+v)));
    render();
  },
  note(id, f, v){ const d = (T().ndraft = T().ndraft || {}); (d[id] = d[id] || {})[f] = v; },
  async saveWeek(k){
    const t = T(), n = t.week || weekNow(k), key = `weekly:${k}:W${n}`, cur = JSON.parse(JSON.stringify(t.wk[key] || {}));
    cur.ratings = cur.ratings || {}; cur.notes = cur.notes || {};
    H.members(k, false).forEach((r) => { const rt = ratingsOf(r, k, n); cur.ratings[r.id] = {}; COMP.forEach(([id]) => { cur.ratings[r.id][id] = rt[id]; }); });
    Object.entries(t.ndraft || {}).forEach(([id, v]) => { cur.notes[id] = Object.assign({}, cur.notes[id] || {}, v); });
    cur.at = new Date().toISOString(); cur.week = n; cur.batch = k;
    try{ await kvSet(key, cur); t.wk[key] = cur; t.draft = {}; t.ndraft = {}; toast(`Week ${n} saved.`); render(); }catch(e){ toast(e.message); }
  },
  weeklyCsv(k){
    const n = T().week || weekNow(k), w = T().wk[`weekly:${k}:W${n}`] || {}, notes = w.notes || {};
    const rows = H.members(k, false).map((r) => ({ r, rt: ratingsOf(r, k, n) })).sort((a, b) => (fin(b.rt.overall) ? b.rt.overall : -1) - (fin(a.rt.overall) ? a.rt.overall : -1));
    const head = ["Rank", "Trainee"].concat(COMP.map((c) => c[1]), ["Overall", "Strengths", "Areas to improve"]);
    const lines = [head.map(csvq).join(",")].concat(rows.map((x, i) => [i + 1, nameOf(x.r)].concat(COMP.map(([id]) => x.rt[id]), [x.rt.overall, (notes[x.r.id] || {}).strength, (notes[x.r.id] || {}).improve]).map(csvq).join(",")));
    save(`weekly-progress-${safe(k)}-W${n}.csv`, lines.join("\r\n"));
  },
  _track: (r) => track(r)
};

const st = document.createElement("style"); st.id = "cs-tracking"; st.textContent = `
.cst-wrap{font-family:'Inter',system-ui,sans-serif;color:#0F172A;}
.cst-head{display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap;background:linear-gradient(135deg,#0F172A,#1E293B);color:#fff;border-radius:12px;padding:16px 20px;margin:0 0 12px;}
.cst-k{margin:0;font:700 11px 'Inter',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#FCD34D;}
.cst-head h2{margin:2px 0 0;font:900 24px 'Inter',sans-serif;color:#fff;}
.cst-sub{margin:4px 0 0;font:700 13px 'Inter',sans-serif;color:#CBD5E1;}
.cst-acts{display:flex;gap:8px;flex-wrap:wrap;align-items:center;}
html body .cst-b{background:#1E293B;color:#fff;border:1px solid #475569;font-weight:800;}
html body .cst-b:hover{background:#334155;}
html body .cst-gold{background:#F59E0B;color:#0F172A;border:1px solid #D97706;font-weight:900;}
html body .cst-gold:hover{background:#D97706;}
html body .cst-b2{background:#0F172A;color:#fff;font-weight:800;}
.cst-f{display:inline-flex;gap:6px;align-items:center;font:800 13px 'Inter',sans-serif;color:#0F172A;}
.cst-f select{font:700 14px 'Inter',sans-serif;padding:7px 10px;border:1px solid #CBD5E1;border-radius:8px;background:#fff;color:#0F172A;}
.cst-f-d{color:#fff;}
.cst-bar{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:0 0 12px;}
.cst-pills{display:flex;gap:10px;margin-left:auto;flex-wrap:wrap;}
.cst-pill{display:grid;grid-template-columns:auto auto;align-items:center;column-gap:10px;padding:8px 14px;border-radius:12px;border:1px solid #CBD5E1;background:#fff;min-width:150px;}
.cst-pill span{font:800 12px 'Inter',sans-serif;text-transform:uppercase;letter-spacing:.04em;color:#334155;}
.cst-pill b{font:800 24px 'JetBrains Mono',monospace;grid-row:span 2;text-align:right;}
.cst-pill small{font:700 11px 'Inter',sans-serif;color:#475569;}
.cst-pill.cst-hi{border-color:#10B981;box-shadow:inset 4px 0 0 #10B981;} .cst-pill.cst-hi b{color:#047857;}
.cst-pill.cst-mid{border-color:#F59E0B;box-shadow:inset 4px 0 0 #F59E0B;} .cst-pill.cst-mid b{color:#B45309;}
.cst-pill.cst-lo{border-color:#EF4444;box-shadow:inset 4px 0 0 #EF4444;} .cst-pill.cst-lo b{color:#B91C1C;}
.cst-tabs{display:flex;gap:4px;border-bottom:2px solid #CBD5E1;margin:0 0 12px;flex-wrap:wrap;}
.cst-tab{font:800 14px 'Inter',sans-serif;padding:10px 16px;border:0;background:none;color:#334155;cursor:pointer;border-bottom:3px solid transparent;margin-bottom:-2px;}
.cst-tab.on{color:#0F172A;border-bottom-color:#F59E0B;}
.cst-day{background:#fff;border:1px solid #CBD5E1;border-radius:12px;margin:0 0 8px;overflow:hidden;}
.cst-day-alert{border-color:#FCA5A5;}
.cst-day summary{display:flex;gap:12px;align-items:center;padding:10px 16px;cursor:pointer;list-style:none;flex-wrap:wrap;}
.cst-day summary::-webkit-details-marker{display:none;}
.cst-day summary::before{content:"▸";font-weight:900;color:#334155;transition:transform .15s;}
.cst-day[open] summary::before{transform:rotate(90deg);}
.cst-dn{font:900 15px 'JetBrains Mono',monospace;color:#0F172A;}
.cst-dt{font:800 15px 'Inter',sans-serif;flex:1;min-width:180px;}
.cst-ds{font:700 13px 'Inter',sans-serif;color:#334155;}
.cst-res{font:800 12px 'Inter',sans-serif;padding:3px 10px;border-radius:999px;}
.cst-res-ok{background:#D1FAE5;color:#065F46;} .cst-res-bad{background:#FEE2E2;color:#991B1B;} .cst-res-mid{background:#FEF3C7;color:#92400E;} .cst-res-none{background:#F1F5F9;color:#334155;}
.cst-miss{font:800 12px 'Inter',sans-serif;color:#fff;background:#DC2626;padding:3px 10px;border-radius:999px;}
.cst-dgrid{display:grid;grid-template-columns:1.1fr 1.1fr 1fr;gap:16px;padding:4px 16px 14px;border-top:1px solid #E2E8F0;}
.cst-dgrid h4{margin:10px 0 6px;font:800 13px 'Inter',sans-serif;text-transform:uppercase;letter-spacing:.04em;color:#334155;}
.cst-list,.cst-files{list-style:none;margin:0;padding:0;}
.cst-list li,.cst-files li{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:5px 0;border-bottom:1px dashed #E2E8F0;font:700 14px 'Inter',sans-serif;}
.cst-files a{color:#1D4ED8;font-weight:700;word-break:break-all;}
.cst-none{color:#475569;font-style:italic;}
.cst-x{border:0;background:none;color:#B91C1C;font-weight:900;cursor:pointer;}
.cst-addf{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;}
.cst-addf input{flex:1;min-width:90px;font:600 13px 'Inter',sans-serif;padding:6px 8px;border:1px solid #CBD5E1;border-radius:8px;}
.cst-in{display:flex;flex-direction:column;gap:4px;font:700 13px 'Inter',sans-serif;color:#334155;margin:0 0 8px;}
.cst-in input,.cst-in textarea,.cst-in select{font:600 14px 'Inter',sans-serif;padding:7px 9px;border:1px solid #CBD5E1;border-radius:8px;color:#0F172A;}
.cst-at{display:block;margin-top:4px;color:#475569;font:700 12px 'Inter',sans-serif;}
.cst-alert{background:#FEF2F2;border:1px solid #FCA5A5;border-left:5px solid #EF4444;border-radius:10px;padding:8px 12px;margin:10px 0 0;color:#7F1D1D;font:700 13px 'Inter',sans-serif;}
.cst-alert b{color:#991B1B;} .cst-alert ul{margin:4px 0 0;padding-left:18px;}
.cst-todo{background:#FFFBEB;border:1px solid #FCD34D;border-left:5px solid #F59E0B;border-radius:10px;padding:8px 12px;margin:10px 0 0;color:#78350F;font:700 13px 'Inter',sans-serif;} .cst-todo ul{margin:4px 0 0;padding-left:18px;}
.cst-due{font:800 12px 'Inter',sans-serif;color:#78350F;background:#FEF3C7;border:1px solid #F59E0B;padding:2px 9px;border-radius:999px;}
.cst-okline{background:#ECFDF5;border:1px solid #6EE7B7;border-radius:10px;padding:8px 12px;margin:10px 0 0;color:#065F46;font:700 13px 'Inter',sans-serif;}
.cst-num{font:800 14px 'JetBrains Mono',monospace;padding:2px 8px;border-radius:6px;}
.cst-num.cst-hi{background:#D1FAE5;color:#065F46;} .cst-num.cst-mid{background:#FEF3C7;color:#92400E;} .cst-num.cst-lo{background:#FEE2E2;color:#991B1B;} .cst-num.cst-na{color:#475569;}
.cst-t{width:100%;border-collapse:collapse;background:#fff;border:1px solid #CBD5E1;border-radius:12px;overflow:hidden;font:700 14px 'Inter',sans-serif;}
.cst-t th,.cst-t td{padding:8px 10px;border-bottom:1px solid #E2E8F0;text-align:left;vertical-align:middle;}
.cst-t thead th{background:#0F172A;color:#fff;font:800 12px 'Inter',sans-serif;text-transform:uppercase;letter-spacing:.03em;}
.cst-c{text-align:center !important;}
.cst-yes{color:#047857;font-weight:800;} .cst-no{color:#B91C1C;font-weight:800;}
.cst-steps{display:flex;flex-wrap:wrap;gap:4px;} .cst-step{font:700 11px 'Inter',sans-serif;padding:2px 6px;border-radius:6px;}
.cst-step.cst-hi{background:#D1FAE5;color:#065F46;} .cst-step.cst-lo{background:#FEE2E2;color:#991B1B;}
.cst-note{font:700 13px 'Inter',sans-serif;color:#475569;margin:8px 0;}
.cst-comps{display:grid;grid-template-columns:repeat(9,1fr);gap:8px;}
.cst-comp{background:#fff;border:1px solid #CBD5E1;border-radius:12px;padding:10px;text-align:center;}
.cst-comp span{display:block;font:800 11px 'Inter',sans-serif;color:#334155;min-height:28px;}
.cst-comp b{font:800 24px 'JetBrains Mono',monospace;}
.cst-comp.cst-hi b{color:#047857;} .cst-comp.cst-mid b{color:#B45309;} .cst-comp.cst-lo b{color:#B91C1C;}
.cst-comp-o{background:#0F172A;} .cst-comp-o span{color:#FCD34D;} .cst-comp-o.cst-hi b,.cst-comp-o.cst-mid b,.cst-comp-o.cst-lo b,.cst-comp-o b{color:#fff;}
.cst-fb{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px;}
.cst-fb > div{background:#fff;border:1px solid #CBD5E1;border-radius:12px;padding:12px 14px;} .cst-fb h4{margin:0 0 4px;font:800 14px 'Inter',sans-serif;} .cst-fb p{margin:0;font:700 14px 'Inter',sans-serif;color:#334155;}
.cst-legend{font:700 13px 'Inter',sans-serif;color:#334155;display:inline-flex;gap:6px;align-items:center;margin-left:auto;}
.cst-legend i{display:inline-block;width:14px;height:14px;border-radius:4px;margin-left:8px;}
.cst-legend i.cst-hi{background:#A7F3D0;} .cst-legend i.cst-mid{background:#FDE68A;} .cst-legend i.cst-lo{background:#FECACA;}
.cst-split{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:12px;align-items:start;}
.cst-mx th[scope=row]{font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.cst-mx{table-layout:fixed;} .cst-mx thead th{font-size:10.5px;text-align:center;line-height:1.2;white-space:normal;padding:8px 3px;letter-spacing:0;} .cst-mx thead th:first-child{width:128px;text-align:left;padding-left:10px;}
.cst-mx td{padding:4px;text-align:center;}
.cst-mx td.cst-hi{background:#D1FAE5;} .cst-mx td.cst-mid{background:#FEF3C7;} .cst-mx td.cst-lo{background:#FEE2E2;}
.cst-rate{width:100%;max-width:58px;box-sizing:border-box;font:800 15px 'JetBrains Mono',monospace;text-align:center;border:1px solid transparent;border-radius:6px;background:transparent;color:#0F172A;padding:5px 2px;}
.cst-rate:hover,.cst-rate:focus{border-color:#0F172A;background:#fff;}
.cst-rate::placeholder{color:#64748B;}
.cst-ov{font:900 17px 'JetBrains Mono',monospace;}
.cst-fbs{background:#fff;border:1px solid #CBD5E1;border-radius:12px;padding:12px 14px;max-height:460px;overflow:auto;}
.cst-fbs h3{margin:0 0 8px;font:900 16px 'Inter',sans-serif;}
.cst-fbk{border-top:1px solid #E2E8F0;padding:8px 0;} .cst-fbk h4{margin:0 0 4px;font:800 14px 'Inter',sans-serif;}
.cst-fbk label{display:block;font:700 12px 'Inter',sans-serif;color:#334155;margin:4px 0;}
.cst-fbk textarea{width:100%;box-sizing:border-box;font:600 13px 'Inter',sans-serif;padding:6px 8px;border:1px solid #CBD5E1;border-radius:8px;margin-top:2px;resize:vertical;}
.cst-xl{margin-top:14px;} .cst-xl h3{margin:0 0 8px;font:900 18px 'Inter',sans-serif;}
.cst-xt{border-collapse:collapse;background:#fff;font:700 14px 'Inter',sans-serif;min-width:100%;}
.cst-xt th,.cst-xt td{border:1px solid #CBD5E1;padding:6px 10px;}
.cst-xt thead tr:first-child th{background:#E2E8F0;color:#334155;font:700 12px 'JetBrains Mono',monospace;text-align:center;}
.cst-xt thead tr:nth-child(2) th{background:#0F172A;color:#fff;font:800 12px 'Inter',sans-serif;text-align:center;}
.cst-xt .cst-rn{background:#E2E8F0 !important;color:#334155 !important;font:700 12px 'JetBrains Mono',monospace !important;width:32px;text-align:center;}
.cst-xt td.cst-c{font-family:'JetBrains Mono',monospace;}
.cst-xt .cst-name{font-weight:800;white-space:nowrap;}
.cst-g-hi{background:#A7F3D0;color:#064E3B;} .cst-g-mid{background:#FDE68A;color:#78350F;} .cst-g-lo{background:#FECACA;color:#7F1D1D;} .cst-g-na{background:#F8FAFC;}
.cst-lf{width:100%;box-sizing:border-box;font:700 13px 'JetBrains Mono',monospace;padding:8px;border:1px solid #CBD5E1;border-radius:8px;margin:6px 0 10px;}
@media (max-width:1100px){ .cst-split{grid-template-columns:1fr;} .cst-dgrid{grid-template-columns:1fr;} .cst-comps{grid-template-columns:repeat(3,1fr);} .cst-pills{margin-left:0;} }
`;
document.head.appendChild(st);
})();
