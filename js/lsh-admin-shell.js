/* ============================================================
   🛡 The Admin screen in sections, cloned from the EA / PA Training (js/eapa-admin-shell.js) for this course's engine.

   Two section pills: 🏅 Scorecard and 🛡 Admin Master Control.
     🏅 Scorecard            sub-tabs:
                               🏅 Scorecards                  the standard LSH Scorecard (js/lsh-scorecard.js): its own hero
                                                              and batch picker, every trainee read by itself
                               🏆 Rankings & Progress Report  each trainee ranked in the batch: Strength, Challenges and the
                                                              General Attribute Rating (a general summary), days passed
                               👥 Trainees & Actions          every trainee: where they are now, lessons, days, Knowledge
                                                              Checks, Practice Labs, case work, review, and every action on
                                                              the row (View Detail, Answers, Lien Desk, Remove / Restore access)
                               📋 Batch Sheet · 📈 Weekly Progress & Ranking  (js/cs-tracking.js)
                               📊 Checks & Simulations        each day's Knowledge Check and simulations for the batch: taken,
                                                              passed (80+), average best, the questions most missed on the
                                                              trainees' last attempts and the wrong answer given most
                             Rankings, Trainees & Actions and Checks & Simulations under a navy banner with every batch button: the batch, Include archived,
                             🔄 Refresh, ⬇ Records (CSV), ⬇ Full backup (JSON), ⬇ Progress Report (CSV), 📦 Archive This Batch.
     🛡 Admin Master Control 🗂 Trainee files · 🎬 Videos · ⚙ Course links, each under the same navy banner.
   It reads what Admin already loads (state.admin: rows = trainee:<id>, progress = progress:<id>) and scores each trainee
   with CSScore.compute, the same numbers as their own 🏅 Scorecard. index.html's viewAdmin calls LSHAdmin.html(parts).
   ============================================================ */
(function(){
"use strict";
const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const Q = (s) => E(String(s == null ? "" : s).replace(/\\/g, "\\\\").replace(/'/g, "\\'"));
const COURSE = () => window.LN_COURSE;
const S = () => window.state.admin;
const KICKER = () => "Legal Support Help · " + COURSE().title;
const NB = "(no batch)";
const fin = (v) => typeof v === "number" && isFinite(v);
const avg = (xs) => { const v = xs.filter(fin); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; };
const pc = (v) => fin(v) ? v + "%" : "—";
const tone = (v) => !fin(v) ? "" : v >= 85 ? "eash-hi" : v >= 70 ? "eash-mid" : "eash-lo";
const nameOf = (r) => r.name || r.id;
const batchOf = (r) => r.batch || NB;
const isArch = (r) => !!(r.archived || r.rejected);

function batches(){
  const all = S().rows || [];
  const keys = [...new Set(all.map(batchOf))];
  // (a Batch ID is B + MMDDYY: the newest first)
  const d = (k) => { const m = /^B?(\d{2})(\d{2})(\d{2})$/i.exec(k); return m ? `20${m[3]}${m[1]}${m[2]}` : ""; };
  return keys.sort((a, b) => d(b).localeCompare(d(a)) || b.localeCompare(a));
}
function pickBatch(){
  const ks = batches(); if(!ks.length) return null;
  if(S().scBatch && ks.includes(S().scBatch)) return S().scBatch;
  const live = ks.filter((k) => (S().rows || []).some((r) => batchOf(r) === k && !isArch(r)));
  return (live[0] || ks[0]);
}
const members = (k, withArch) => (S().rows || []).filter((r) => batchOf(r) === k && (withArch || !isArch(r)));

// one trainee's numbers, from CSScore (the same as their own 🏅 Scorecard)
function statsOf(r){
  const P = (S().progress || {})[r.id] || {};
  const c = window.CSScore.compute(r, P), days = COURSE().days;
  const pieces = c.days.flatMap((d) => d.pieces);
  const checks = pieces.filter((p) => p.kind === "practice" && /check/i.test(p.title));
  const labs = pieces.filter((p) => p.kind === "practice" && !/check/i.test(p.title));
  const work = pieces.filter((p) => p.kind === "case" || p.kind === "questions");
  let steps = 0, stepsDone = 0, now = "Not started";
  days.forEach((d) => {
    const dp = ((r.dayProgress || {})[d.day]) || ((r.dayProgress || {})[String(d.day)]) || {};
    const ms = d.modules.filter((m) => m.kind !== "video" && m.kind !== "videos");
    steps += ms.length; stepsDone += dp.done ? ms.length : ms.filter((m) => dp.modules && dp.modules[m.id]).length;
  });
  const open = days.find((d) => !window.CSScore.dayDone(d, r, P));   // (complete: the lessons, the Knowledge Check passed, the Practice Lab handed in)
  if(!open) now = "✓ All days done";
  else { const dp = (r.dayProgress || {})[open.day] || (r.dayProgress || {})[String(open.day)] || {}; if(stepsDone || dp.step) now = `Day ${open.day}${dp.step ? ` · step ${dp.step + 1}` : ""}`; }
  return { c, checks, labs, work, kc: avg(checks.map((p) => p.score)), pr: avg(labs.map((p) => p.score)), cw: avg(work.map((p) => p.score)),
    steps, stepsDone, now, any: pieces.some((p) => fin(p.score)), passed: c.days.filter((d) => d.result === "Passed").length };
}
const scoreList = (ps) => ps.length ? ps.map((p) => `<span class="${tone(p.score)}" title="${E(p.title)}">${fin(p.score) ? p.score : "—"}</span>`).join("") : "<small>—</small>";
const resPill = (r) => `<span class="eash-res eash-res-${r === "Ready for certification" || r === "Passed" ? "ok" : r === "Needs work" ? "bad" : r === "In progress" ? "mid" : "none"}">${E(r)}</span>`;

function peopleHtml(k){
  const list = members(k, S().showArch);
  if(!list.length) return `<div class="empty-note">No trainee in this batch yet.</div>`;
  const days = COURSE().days, desk = (typeof HAS_DESK === "function" && HAS_DESK());
  const rows = list.map((r) => { const s = statsOf(r), id = Q(r.id);
    const dayCells = s.c.days.map((d) => `<span class="eash-dc eash-dc-${d.result === "Passed" ? "ok" : d.result === "Needs work" ? "bad" : d.result === "In progress" ? "mid" : "none"}" title="Day ${d.day}: ${E(d.result)}${fin(d.score) ? " · " + d.score : ""}">${d.day}</span>`).join("");
    return `<tr${isArch(r) ? ` class="eash-arch"` : ""}><th scope="row">${E(nameOf(r))}<small>${E(r.id)}${r.lastActive ? ` · ${E(new Date(r.lastActive).toLocaleDateString())}` : ""}</small>${isArch(r) ? `<small class="eash-tagx">access removed</small>` : ""}</th>
      <td>${E(s.now)}</td>
      <td class="eash-n">${s.stepsDone}/${s.steps}</td>
      <td><div class="eash-cells">${dayCells}</div></td>
      <td><div class="eash-cells">${scoreList(s.checks)}</div></td>
      <td><div class="eash-cells">${scoreList(s.labs)}</div></td>
      ${s.work.length || COURSE().days.some((d) => d.modules.some((m) => m.kind === "lab" || m.kind === "questions")) ? `<td><div class="eash-cells">${scoreList(s.work)}</div></td>` : ""}
      <td>${resPill(s.c.result)}${fin(s.c.average) ? `<small>Overall ${s.c.average}</small>` : ""}</td>
      <td class="at-act"><div class="at-btns">
        <button class="btn btn-sm btn-primary" onclick="openTrainee('${id}','score')">View Detail</button>
        <button class="btn btn-sm btn-ghost" onclick="openTrainee('${id}','answers')">✍️ Answers</button>
        ${desk ? `<button class="btn btn-sm btn-ghost" onclick="openTrainee('${id}','desk')">🗂 Lien Desk</button>` : ""}
        ${isArch(r) ? `<button class="btn btn-sm btn-ghost" onclick="setTraineeFlag('${id}','restore')">♻ Restore</button>`
          : `<button class="btn btn-sm btn-ghost eash-rv" onclick="if(confirm('Remove ${Q(nameOf(r))}\\'s access to this course?'))setTraineeFlag('${id}','archive')">Revoke</button>`}
      </div></td></tr>`; }).join("");
  const hasWork = COURSE().days.some((d) => d.modules.some((m) => m.kind === "lab" || m.kind === "questions"));
  return `<div class="eash-tw"><table class="eash-t eash-people"><thead><tr><th>Trainee</th><th>Now</th><th>Lessons</th><th>Days</th><th>Knowledge Checks</th><th>Practice Labs</th>${hasWork ? "<th>Case Work</th>" : ""}<th>Review</th><th>Actions</th></tr></thead>
    <tbody>${rows}</tbody></table></div>
    <p class="eash-note">Lessons = steps done of every step in the course · Days = each day's result (green passed, amber in progress, red needs work) · Knowledge Checks and Practice Labs = each one's best score, in course order${hasWork ? " · Case Work = the Lien Desk grader and the process questions" : ""}. View Detail opens the trainee's 🏅 Scorecard, answers${(typeof HAS_DESK === "function" && HAS_DESK()) ? ", Lien Desk case" : ""} and access.</p>`;
}

// 🏆 the batch ranked on the overall score, with a general summary of each trainee's strengths and challenges
const AREAS = [
  { id: "kc", label: "Lesson knowledge", good: "understands the lessons and applies them", gap: "reviewing the lessons until each Knowledge Check is passed" },
  { id: "pr", label: "Practical skills", good: "works the Practice Lab cases the way a specialist would on the job", gap: "practicing the lab cases until they meet the standard" },
  { id: "cw", label: "Case work", good: "handles the case work and process questions in full", gap: "completing the case work and process questions to the standard" }];
const ATTRS = [["Knowledge & Understanding", ["kc"]], ["Practical Execution", ["pr", "cw"]], ["Reliability & Pace", ["pace"]]];
const stars = (v) => v == null ? "N/A (insufficient data)" : (() => { const n = Math.max(1, Math.min(5, Math.round(v / 20))); return "★".repeat(n) + "☆".repeat(5 - n); })();
const andList = (xs) => xs.length > 1 ? xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1] : xs[0] || "";
function summaryOf(s){
  const D = COURSE().days.length, vals = { kc: s.kc, pr: s.pr, cw: s.cw, pace: s.any || s.stepsDone ? Math.round(s.stepsDone / s.steps * 100) : null };
  const have = AREAS.filter((z) => fin(vals[z.id])), good = have.filter((z) => vals[z.id] >= 80), weak = have.filter((z) => vals[z.id] < 70);
  const st = [], ch = [];
  if(good.length) st.push(`Strong in ${andList(good.map((z) => z.label.toLowerCase()))}: ${andList(good.map((z) => z.good))}.`);
  else if(have.length){ const t = have.slice().sort((p, q) => vals[q.id] - vals[p.id])[0]; st.push(`Strongest area so far is ${t.label.toLowerCase()}, though not yet at the standard.`); }
  if(s.c.daysDone >= D) st.push("Has completed every training day.");
  if(weak.length) ch.push(`Needs work on ${andList(weak.map((z) => z.label.toLowerCase()))}: ${andList(weak.map((z) => z.gap))}.`);
  else if(have.length) ch.push("No area below the standard so far.");
  if(s.any && s.c.daysDone < D && s.stepsDone / s.steps < 0.5) ch.push("Is behind the batch's pace: keeping up with each day's work would help.");
  const attrs = ATTRS.map(([l, ids]) => ({ l, v: avg(ids.map((id) => vals[id])) }));
  return { strength: st.length ? st.join(" ") : "No graded work yet to draw strengths from.", challenges: ch.length ? ch.join(" ") : (s.any ? "No significant challenges so far." : "No graded work yet: nothing handed in to assess."), attrs };
}
function ranked(k){
  return members(k, S().showArch).map((r) => ({ r, s: statsOf(r) }))
    .sort((a, b) => (fin(b.s.c.average) ? b.s.c.average : -1) - (fin(a.s.c.average) ? a.s.c.average : -1) || nameOf(a.r).localeCompare(nameOf(b.r)))
    .map((x, i) => Object.assign(x, { rank: i + 1, sm: summaryOf(x.s) }));
}
function ranksHtml(k){
  const rows = ranked(k); if(!rows.length) return `<div class="empty-note">No trainee in this batch yet.</div>`;
  const D = COURSE().days.length, medals = ["🥇", "🥈", "🥉"];
  return `<div class="eash-tw"><table class="eash-t eash-rep"><thead><tr><th>Rank</th><th>Trainee's Name</th><th>Overall Score</th><th>Strength</th><th>Challenges</th><th>General Attribute Rating</th><th>Progress</th></tr></thead>
    <tbody>${rows.map((x) => `<tr><td class="eash-n">${!x.s.any ? "—" : medals[x.rank - 1] || "#" + x.rank}</td><th scope="row">${E(nameOf(x.r))}</th>
      <td class="eash-n ${tone(x.s.c.average)}"><b>${fin(x.s.c.average) ? x.s.c.average : "—"}</b></td>
      <td class="eash-txt">${E(x.sm.strength)}</td><td class="eash-txt">${E(x.sm.challenges)}</td>
      <td class="eash-attr">${x.sm.attrs.map((t) => `<span>${E(t.l)}</span><b${t.v == null ? ` class="eash-na"` : ""}>${E(stars(t.v))}</b>`).join("")}</td>
      <td class="eash-prog">Days passed ${x.s.passed}/${D}<br>Lessons ${x.s.stepsDone}/${x.s.steps}<br>${E(x.s.c.result)}</td></tr>`).join("")}</tbody></table></div>
    <p class="eash-note">Overall Score = the average of the day scores on each trainee's own 🏅 Scorecard (pass mark ${window.CSScore.PASS}). Strength, Challenges and the ratings are a general summary of how each trainee works, not a detail of one piece of work.</p>`;
}

// ⬇ downloads
function save(name, type, text){
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
// (a cell that starts with = + - @ or a tab is kept as text: a spreadsheet would run it as a formula)
const q = (v) => { const t = String(v == null ? "" : v); return `"${(/^[=+\-@\t\r]/.test(t) ? "'" + t : t).replace(/"/g, '""')}"`; };
const safe = (k) => String(k).replace(/[^A-Za-z0-9_-]/g, "_");
function recordsCsv(k){
  const list = members(k, S().showArch); if(!list.length){ toast("Nothing to export yet."); return; }
  const D = COURSE().days;
  const head = ["Trainee", "ID", "Batch", "Access", "Now", "Lessons"].concat(D.map((d) => `Day ${d.day}`), ["Knowledge Checks", "Practice Labs", "Case Work", "Overall", "Result", "Last active"]);
  const lines = [head.map(q).join(",")].concat(list.map((r) => { const s = statsOf(r);
    return [nameOf(r), r.id, batchOf(r), isArch(r) ? "removed" : "active", s.now, `${s.stepsDone}/${s.steps}`].concat(s.c.days.map((d) => fin(d.score) ? d.score : ""),
      [s.kc, s.pr, s.cw, s.c.average, s.c.result, r.lastActive ? new Date(r.lastActive).toISOString() : ""]).map(q).join(","); }));
  save(`records-${safe(k)}.csv`, "text/csv", "﻿" + lines.join("\r\n"));
}
function backupJson(k){
  const list = members(k, true), P = S().progress || {}, A = S().assign || {};
  save(`backup-${safe(k)}.json`, "application/json", JSON.stringify({ course: COURSE().title, batch: k, exportedAt: new Date().toISOString(),
    trainees: list.map((r) => ({ trainee: r, progress: P[r.id] || null, assign: A[r.id] || null })) }, null, 2));
}
function progressCsv(k){
  const rows = ranked(k); if(!rows.length){ toast("Nothing to export yet."); return; }
  const head = ["Rank", "Trainee's Name", "Overall Score", "Strength", "Challenges"].concat(ATTRS.map((a) => a[0]), ["Days passed", "Lessons", "Result"]);
  const lines = [head.map(q).join(",")].concat(rows.map((x) => [x.rank, nameOf(x.r), x.s.c.average, x.sm.strength, x.sm.challenges].concat(x.sm.attrs.map((t) => stars(t.v)),
    [`${x.s.passed}/${COURSE().days.length}`, `${x.s.stepsDone}/${x.s.steps}`, x.s.c.result]).map(q).join(",")));
  save(`progress-report-${safe(k)}.csv`, "text/csv", "﻿" + lines.join("\r\n"));
}
async function archiveBatch(k, restore){
  const list = members(k, true).filter((r) => restore ? isArch(r) : !isArch(r)); if(!list.length) return;
  if(!confirm(restore ? `Restore access for the ${list.length} trainee(s) in ${k}?` : `Remove access for every trainee in ${k} (${list.length})? You can restore it later.`)) return;
  // each record as it is stored now, its access flags only (index.html writeAccess); a row changes once it is saved
  let done = 0, err = "";
  for(const r of list){
    try{ await window.writeAccess(r.id, !!restore); done++; }catch(e){ err = e.message || "Couldn't save."; }
  }
  const what = restore ? "restored" : "archived";
  toast(done === list.length ? (restore ? "Batch restored." : "Batch archived.") : `${done} of ${list.length} ${what}. ${err} Refresh and try again for the rest.`); render();
}

// 📊 Checks & Simulations: each day's simulations and Knowledge Check for the batch, from progress:<id>.practice[<module id>]
// ({ best, missed: [[index, question, the answer given]] }, written by js/cs-practice.js): who took it, who passed (best at the pass
// mark or more), the average best, 📉 the share right in each part of a check, the questions most missed on the trainees' last
// attempts and, for each, the wrong answer given
// most (the trainee's page wrote those words, so they're escaped). A Practice Lab job (js/cs-jobs.js) is scored apart, so it isn't here.
function kcsHtml(k){
  const list = members(k, S().showArch), pass = (window.CSScore && window.CSScore.PASS) || 80;
  const isKc = (m) => /knowledge check/i.test(m.title || "");
  const mods = COURSE().days.flatMap((d) => d.modules.filter((m) => m.kind === "practice" && !(window.CSJobs && window.CSJobs.has && window.CSJobs.has(m))).map((m) => Object.assign({ day: d.day }, m)));
  if(!list.length) return `<div class="empty-note">No trainee in this batch yet.</div>`;
  if(!mods.length) return `<div class="empty-note">This course has no Knowledge Checks or simulations.</div>`;
  const said = (t) => { const v = String(t || "").replace(/\s*\n\s*/g, " · ").replace(/^ · /, "").trim(); return v.length > 160 ? v.slice(0, 157) + "…" : v; };
  return `<div class="eash-kcs">${mods.map((m) => {
    const kc = isKc(m), sim = (window.CS_PRACTICE || {})[m.sim], nq = sim ? sim.scenarios.reduce((a, sc) => a + sc.steps.length, 0) : 0;
    const recs = list.map((r) => (((S().progress || {})[r.id] || {}).practice || {})[m.id]).filter((x) => x && fin(x.best));
    const passed = recs.filter((x) => x.best >= pass).length, best = avg(recs.map((x) => x.best));
    const tally = new Map(), gave = new Map(), seen = recs.filter((x) => Array.isArray(x.missed));
    seen.forEach((x) => { const mine = new Map(); x.missed.filter((y) => Array.isArray(y) && typeof y[1] === "string" && y[1]).forEach((y) => { const q = y[1].slice(0, 200); if(!mine.has(q)) mine.set(q, typeof y[2] === "string" ? said(y[2]) : ""); });
      mine.forEach((a, q) => { tally.set(q, (tally.get(q) || 0) + 1); if(a){ const g = gave.get(q) || new Map(); g.set(a, (g.get(a) || 0) + 1); gave.set(q, g); } }); });
    const top = [...tally].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5);
    // (the wrong answer given most: shown once two trainees gave it, or when the one trainee who missed it gave it)
    const wrong = (q, c) => { const g = [...(gave.get(q) || new Map())].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
      return !g ? "" : g[1] >= 2 ? `<small class="eash-kc-gave">Wrong answer given most (${g[1]}): “${E(g[0])}”</small>` : c === 1 ? `<small class="eash-kc-gave">Answered: “${E(g[0])}”</small>` : ""; };
    const rate = recs.length ? Math.round(100 * passed / recs.length) : null;
    // 🤔 on a check, the attempts since the not-sure mark came in (practice[<module id>].unsure, kept even when empty): a miss not
    // marked was a wrong answer the trainee was sure of (a misunderstanding to clear up, not a guess), and the questions most
    // often got right but marked not sure are where the batch is guessing
    const dRecs = kc ? seen.filter((x) => Array.isArray(x.unsure)) : [], marked = (x, q) => x.unsure.some((y) => Array.isArray(y) && y[1] === q);
    const sure = (q) => { const ms = dRecs.filter((x) => x.missed.some((y) => Array.isArray(y) && typeof y[1] === "string" && y[1].slice(0, 200) === q)), n = ms.filter((x) => !marked(x, q)).length;
      return n ? `<small class="eash-kc-sure" title="Of the trainees who missed it, those who didn't mark it 🤔 not sure: a misunderstanding to clear up, not a guess (counted from attempts since the 🤔 mark came in)">⚠ Sure of a wrong answer: ${n} of the ${ms.length} who missed it</small>` : ""; };
    const lucky = new Map(); dRecs.forEach((x) => { new Set(x.unsure.filter((y) => Array.isArray(y) && y[2] === 1 && typeof y[1] === "string" && y[1]).map((y) => y[1].slice(0, 200))).forEach((q) => lucky.set(q, (lucky.get(q) || 0) + 1)); });
    const luckyList = lucky.size ? `<p class="eash-kc-h">🤔 Right, but not sure, on the last attempt</p><ol class="eash-kc-miss eash-kc-doubt">${[...lucky].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3)
      .map(([q, c]) => `<li><b title="Trainees who got it right but marked it not sure">${c} of ${dRecs.length}</b> ${E(q)}</li>`).join("")}</ol>` : "";
    // 📉 by part: what share of each part of a check the batch got right on their last attempts (js/cs-practice.js partsOf),
    // so a part the whole batch is weak on stands out
    const P = window.CSPractice, byPart = kc && sim && sim.scenarios.length > 1 && P && P.partsOf && seen.length ? sim.scenarios.map((sc, si) => {
      let ok = 0, n = 0; seen.forEach((x) => { const y = P.partsOf(sim, x)[si]; ok += y.ok; n += y.n; }); return { title: sc.title, pc: n ? Math.round(100 * ok / n) : null }; }) : null;
    const parts = byPart ? `<p class="eash-kc-h">By part on the last attempt</p><div class="eash-kc-parts">${byPart.map((y) => `<span class="${tone(y.pc)}">${E(y.title)} <b>${fin(y.pc) ? y.pc + "%" : "—"}</b></span>`).join("")}</div>` : "";
    // 🚩 the questions trainees reported from their review (progress:<id> reports, one a trainee a question): most reported first,
    // with who sent each, what they said is wrong and their note
    const reasons = (window.CSPractice && window.CSPractice.reasons) || {}, reps = new Map(), why = (v) => Object.prototype.hasOwnProperty.call(reasons, String(v || "")) ? reasons[v] : "Something else";
    list.forEach((r) => { const l = ((S().progress || {})[r.id] || {}).reports; if(!Array.isArray(l)) return;
      l.filter((x) => x && x.m === m.id && typeof x.q === "string" && x.q).forEach((x) => { const q = x.q.slice(0, 200), e = reps.get(q) || [];
        e.push({ who: nameOf(r), why: x.why, note: typeof x.note === "string" ? x.note.slice(0, 300) : "", at: typeof x.at === "string" ? x.at.slice(0, 10) : "" }); reps.set(q, e); }); });
    const repList = reps.size ? `<p class="eash-kc-h">🚩 Reported by trainees</p><ol class="eash-kc-miss eash-kc-rep">${[...reps].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
      .map(([q, e]) => `<li><b>${e.length} report${e.length === 1 ? "" : "s"}</b> ${E(q)}${e.map((x) => `<small class="eash-kc-gave">${E(x.who)}${x.at ? ` (${E(x.at)})` : ""}: ${E(why(x.why))}${x.note ? ` · “${E(x.note)}”` : ""}</small>`).join("")}</li>`).join("")}</ol>` : "";
    return `<article class="eash-kc${kc ? "" : " eash-kc-sim"}"><h4>${kc ? "✍️" : "🎯"} Day ${m.day} · ${E(m.title)}${nq ? ` <small>${nq} ${kc ? "questions" : "steps"} · ${pass} to pass</small>` : ""}</h4>
      <div class="eash-kc-stats"><span>Taken <b>${recs.length}</b> of ${list.length}</span><span class="${tone(rate)}">${kc ? "Passed" : "Scored 80+"} <b>${passed}</b>${fin(rate) ? ` (${rate}%)` : ""}</span><span class="${tone(best)}">Average best <b>${fin(best) ? best : "—"}</b></span></div>${parts}
      ${top.length ? `<p class="eash-kc-h">Most missed on the last attempt</p><ol class="eash-kc-miss">${top.map(([q, c]) => `<li><b title="Trainees who missed it on their last attempt">${c} of ${seen.length}</b> ${E(q)}${wrong(q, c)}${sure(q)}</li>`).join("")}</ol>`
        : `<p class="eash-kc-none">${!recs.length ? "Not taken yet." : seen.length ? `✅ No ${kc ? "question" : "step"} missed on the trainees' last attempts.` : `The most-missed ${kc ? "questions" : "steps"} fill in from each trainee's next attempt.`}</p>`}${luckyList}${repList}
    </article>`; }).join("")}${drillsHtml(list)}</div>`;
}
// 🧮 Number drills and 🎲 mixed reviews (js/cs-practice.js, not graded): who practised, how often, and what's right in each
// calculation across the batch (progress:<id> drills: { runs, types: { <drill>: [right, tried] } } and mix: { runs, fixed, looks, kept }:
// 🗓 the second looks, misses put right a day or more before, dealt and got right again)
function drillsHtml(list){
  const kinds = window.CSPractice && window.CSPractice.kinds ? window.CSPractice.kinds() : [];
  if(!kinds.length) return "";
  const P = (r) => (S().progress || {})[r.id] || {}, ok = (x) => x && typeof x === "object" && fin(Number(x.runs)) && Number(x.runs) > 0;
  const dr = list.map((r) => P(r).drills).filter(ok), mx = list.map((r) => P(r).mix).filter(ok), tot = (a, f) => a.reduce((n, x) => n + (fin(Number(x[f])) ? Number(x[f]) : 0), 0);
  return `<article class="eash-kc eash-kc-dr"><h4>🧮 Number drills &amp; 🎲 mixed reviews <small>fresh figures, and questions across days · not graded</small></h4>
    <div class="eash-kc-stats"><span>Drilled <b>${dr.length}</b> of ${list.length}</span><span>Drill rounds <b>${tot(dr, "runs")}</b></span>${tot(dr, "hints") ? `<span>💡 Hints opened <b>${tot(dr, "hints")}</b></span>` : ""}<span>Mixed reviews <b>${tot(mx, "runs")}</b> by ${mx.length}</span><span>Misses put right in a mix <b>${tot(mx, "fixed")}</b></span>${tot(mx, "doubts") ? `<span>🤔 Not-sure ones right in a mix <b>${tot(mx, "doubtsRight")}</b> of ${tot(mx, "doubts")}</span>` : ""}<span>Second looks kept <b>${tot(mx, "kept")}</b>${tot(mx, "looks") ? ` of ${tot(mx, "looks")}` : ""}</span></div>
    <p class="eash-kc-h">Right, by calculation (every round in the batch)</p><ol class="eash-kc-miss eash-kc-drl">${kinds.map((x) => {
      const g = dr.map((d) => (d.types || {})[x.k]).filter((t) => Array.isArray(t) && fin(t[0]) && fin(t[1]) && t[1] > 0), right = g.reduce((a, t) => a + t[0], 0), n = g.reduce((a, t) => a + t[1], 0), pc = n ? Math.round(100 * right / n) : null;
      const hint = g.reduce((a, t) => a + (fin(Number(t[2])) ? Number(t[2]) : 0), 0);   // (💡 [right, tried, with a hint])
      return `<li data-k="${E(x.k)}"><span class="eash-drl-pc ${tone(pc)}">${fin(pc) ? pc + "%" : "—"}</span> ${E(x.icon + " " + x.name)} <small class="eash-kc-gave">Day ${x.day} lesson · ${n ? `${right} of ${n} right${hint ? ` · 💡 ${hint} with a hint` : ""} · ${g.length} trainee${g.length === 1 ? "" : "s"}` : "not drilled yet"}</small></li>`; }).join("")}</ol></article>`;
}

const SUBS = [["cards", "🏅 Scorecards"], ["ranks", "🏆 Rankings & Progress Report"], ["people", "👥 Trainees & Actions"], ["sheet", "📋 Batch Sheet"], ["weekly", "📈 Weekly Progress & Ranking"], ["kcs", "📊 Checks & Simulations"]];
const AMC = [["files", "🗂 Trainee Files"], ["videos", "🎬 Videos"], ["links", "⚙ Course Links"]];
function pills(sec){
  return `<div class="eash-pills" role="tablist">
    <button type="button" role="tab" class="eash-pill ${sec === "score" ? "on" : ""}" onclick="LSHAdmin.go('score')">🏅 Scorecard</button>
    <button type="button" role="tab" class="eash-pill ${sec === "admin" ? "on" : ""}" onclick="LSHAdmin.go('admin')">🛡 Admin Master Control</button></div>`;
}
const strip = (list, on, fn) => `<nav class="eash-subs" role="tablist">${list.map(([id, l]) => `<button type="button" role="tab" class="eash-sub-b ${on === id ? "on" : ""}" onclick="LSHAdmin.${fn}('${id}')">${l}</button>`).join("")}</nav>`;
const banner = (title, sub, acts, extraK) => `<div class="eash-banner${extraK ? " eash-amc-banner" : ""}"><div class="eash-banner-t"><p class="eash-k">${E(KICKER())}${extraK ? " · Admin Master Control" : ""}</p><h2>${title}</h2>${sub ? `<p class="eash-sub">${sub}</p>` : ""}</div>${acts ? `<div class="eash-acts">${acts}</div>` : ""}</div>`;
const part = (id, title, note, html) => `<section class="eash-part" id="eash-${id}"><h3 class="eash-h">${title}</h3>${note ? `<p class="eash-note">${note}</p>` : ""}${html}</section>`;

function scoreHtml(){
  const sub = SUBS.some((x) => x[0] === S().scSub) ? S().scSub : "cards";
  if(sub === "cards") return `<div class="eash-page">${strip(SUBS, sub, "sub")}<div class="adm-sc">${window.CSScore.adminView()}</div></div>`;
  if(S().rows == null) return `<div class="eash-page">${strip(SUBS, sub, "sub")}<div class="eash-part" style="text-align:center">Loading the trainees…</div></div>`;
  const k = pickBatch();
  if(!k) return `<div class="eash-page">${banner("🏅 Scorecard", "", "")}${strip(SUBS, sub, "sub")}<div class="empty-note">No trainees yet: a batch appears here as trainees sign in from the Training Portal.</div></div>`;
  // 📋 Batch Sheet and 📈 Weekly Progress & Ranking (js/cs-tracking.js): their own navy header
  if((sub === "sheet" || sub === "weekly") && window.CSTrack)
    return `<div class="eash-page">${strip(SUBS, sub, "sub")}${window.CSTrack.html(sub, k, { members, batches, statsOf, summaryOf })}</div>`;
  const live = members(k, false), all = members(k, true), kq = Q(k);
  const opts = batches().map((x) => `<option value="${E(x)}" ${x === k ? "selected" : ""}>${E(x)}${members(x, false).length ? "" : " (archived)"}</option>`).join("");
  const acts = `<label class="eash-f">Batch <select onchange="LSHAdmin.batch(this.value)">${opts}</select></label>
    <label class="eash-chk"><input type="checkbox" ${S().showArch ? "checked" : ""} onchange="LSHAdmin.arch(this.checked)"> Include archived</label>
    <button class="btn btn-sm eash-b" onclick="loadAdmin()">🔄 Refresh</button>
    <button class="btn btn-sm eash-b" onclick="LSHAdmin.recordsCsv('${kq}')" title="Spreadsheet of every trainee's progress and scores">⬇ Records (CSV)</button>
    <button class="btn btn-sm eash-b" onclick="LSHAdmin.backupJson('${kq}')" title="Complete backup of this batch's records">⬇ Full backup (JSON)</button>
    <button class="btn btn-sm eash-b" onclick="LSHAdmin.progressCsv('${kq}')">⬇ Progress Report (CSV)</button>
    ${live.length ? `<button class="btn btn-sm eash-b eash-danger" onclick="LSHAdmin.archiveBatch('${kq}')">📦 Archive This Batch</button>`
      : `<button class="btn btn-sm eash-o" onclick="LSHAdmin.archiveBatch('${kq}',true)">↩ Restore batch</button>`}`;
  const head = banner(`🏅 Scorecard · ${E(k)}`, `${live.length} trainee${live.length === 1 ? "" : "s"}${all.length > live.length ? ` · ${all.length - live.length} archived${S().showArch ? "" : " hidden"}` : ""}${S().loading ? " · refreshing…" : ""}`, acts);
  const body = sub === "ranks" ? part("progress", "📊 Progress Report", "Each trainee ranked in the batch, with a general summary of their strengths and challenges.", ranksHtml(k))
    : sub === "kcs" ? part("kcs", "📊 Checks & Simulations", "Each day's simulations (🎯) and Knowledge Check (✍️) for the batch: who has taken it, who passed (their best score counts), the average best score, and the questions the trainees missed most on their last attempt, with the wrong answer given most, to go over with the batch.", kcsHtml(k))
    : part("people", "👥 Trainees & Actions", "Every trainee in the batch: where they are, their scores, and every action on their row: View Detail, ✍️ Answers, Revoke and ♻ Restore.", peopleHtml(k));
  return `<div class="eash-page">${head}${strip(SUBS, sub, "sub")}${body}</div>`;
}
function adminHtml(parts){
  const tab = AMC.some((x) => x[0] === S().amc) ? S().amc : "files";
  const T = { files: ["🗂 Trainee Files", "One trainee's answers, case work and access, in one place."],
    videos: ["🎬 Videos", "Unlock a recorded session for a trainee or a batch."],
    links: ["⚙ Course Links", "Replace a module's deck or video without a deploy."] }[tab];
  return `<div class="eash-page eash-amc">${banner(E(T[0]), E(T[1]), tab === "files" ? `<button class="btn btn-sm eash-b" onclick="loadAdmin()">🔄 Refresh</button>` : "", true)}
    ${strip(AMC, tab, "amc")}<section class="eash-part eash-amc-body">${parts[tab] || ""}</section></div>`;
}

window.LSHAdmin = {
  html(parts){ const sec = S().sec === "admin" ? "admin" : "score"; return pills(sec) + (sec === "admin" ? adminHtml(parts || {}) : scoreHtml()); },
  go(sec){ S().sec = sec; render(); },
  sub(id){ S().sec = "score"; S().scSub = id; render(); },
  amc(id){ S().sec = "admin"; S().amc = id; render(); },
  batch(k){ S().scBatch = k; render(); },
  arch(on){ S().showArch = !!on; render(); },
  recordsCsv, backupJson, progressCsv, archiveBatch, statsOf
};

const st = document.createElement("style"); st.id = "lsh-admin-shell"; st.textContent = `
.eash-pills{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 14px;}
.eash-pill{font:800 15px 'Inter',system-ui,sans-serif;padding:10px 18px;border-radius:999px;border:2px solid #1E2340;background:#fff;color:#1E2340;cursor:pointer;}
.eash-pill.on{background:#1E2340;color:#fff;box-shadow:inset 0 -3px 0 #DB8437;}
.eash-page{display:flex;flex-direction:column;gap:18px;}
.eash-banner{display:flex;flex-wrap:wrap;gap:14px 20px;align-items:flex-end;justify-content:space-between;background:linear-gradient(135deg,#1E2340,#2B3157);color:#fff;border-radius:16px;padding:20px 22px;border-bottom:4px solid #DB8437;}
.eash-k{margin:0;font-size:14px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#F2A65E;}
.eash-banner h2{margin:4px 0 2px;font-size:28px;color:#fff;font-weight:800;}
.eash-sub{margin:0;font-size:15px;font-weight:700;color:#E6E8F2;}
.eash-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}
.eash-f{display:flex;align-items:center;gap:6px;font-weight:800;font-size:14px;color:#E6E8F2;}
.eash-f select{font:700 14px 'Inter',system-ui,sans-serif;padding:7px 10px;border-radius:8px;border:1px solid #4A5070;background:#fff;color:#1E2340;}
.eash-chk{display:flex;align-items:center;gap:6px;font-weight:700;font-size:14px;color:#E6E8F2;cursor:pointer;}
.eash-banner .btn.eash-b{background:#262B45;border:1px solid #5A6080;color:#fff;font-weight:800;}
.eash-banner .btn.eash-b:hover{background:#343A5C;}
.eash-banner .btn.eash-danger{color:#FFD2CC;}
.eash-banner .btn.eash-o{background:#F2A65E;border:1px solid #e0a43a;color:#241304;font-weight:800;}
.eash-subs{display:flex;flex-wrap:wrap;gap:4px;border-bottom:2px solid #DCE0EA;background:#fff;border-radius:12px 12px 0 0;padding:0 8px;}
.eash-sub-b{font:800 15px 'Inter',system-ui,sans-serif;color:#1A2238;background:transparent;border:0;border-bottom:3px solid transparent;margin-bottom:-2px;padding:12px 16px;cursor:pointer;}
.eash-sub-b:hover{color:#1E2340;}
.eash-sub-b.on{color:#1E2340;border-bottom-color:#DB8437;}
.eash-part{background:#fff;color:#141A2E;border:1px solid #DCE0EA;border-radius:14px;padding:16px 18px;box-shadow:0 2px 10px rgba(30,35,64,.06);}
.eash-h{margin:0 0 4px;font-size:19px;font-weight:800;color:#1E2340;}
.eash-note{margin:10px 0 12px;font-size:14px;font-weight:700;color:#1A2238;max-width:110ch;}
.eash-page .empty-note{background:#fff;color:#1A2238;border-radius:12px;padding:20px;font-weight:700;}
.eash-tw{overflow-x:auto;border:1px solid #DCE0EA;border-radius:10px;}
.eash-t{width:100%;min-width:980px;border-collapse:collapse;font:700 14px/1.35 'Inter',system-ui,sans-serif;color:#141A2E;background:#fff;}
.eash-t thead th{background:#262B45;color:#fff;font-weight:800;font-size:12px;letter-spacing:.04em;text-transform:uppercase;text-align:left;padding:10px 12px;border-left:1px solid rgba(255,255,255,.14);border-bottom:2px solid #DB8437;}
.eash-t td,.eash-t tbody th{padding:10px 12px;border-top:1px solid #E4E7EF;text-align:left;vertical-align:top;}
.eash-t tbody th{font-weight:800;color:#1E2340;white-space:nowrap;} .eash-t tbody th small,.eash-t td small{display:block;font-size:12.5px;font-weight:700;color:#1A2238;margin-top:3px;}
.eash-t tbody tr:hover td,.eash-t tbody tr:hover th{background:#F8F9FC;}
.eash-t tr.eash-arch th,.eash-t tr.eash-arch td{background:#F6F6F8;color:#1A2238;} .eash-tagx{color:#A50E0E !important;font-weight:800 !important;}
.eash-t td.eash-n{text-align:center;white-space:nowrap;}
.eash-cells{display:flex;flex-wrap:wrap;gap:4px;max-width:150px;}
.eash-cells > span{min-width:30px;text-align:center;border-radius:6px;padding:3px 5px;font-weight:800;font-size:13px;background:#F1F3F4;color:#1A2238;}
.eash-dc-ok{background:#E6F4EA !important;color:#0B5D1E !important;} .eash-dc-mid{background:#FFF4E0 !important;color:#7A4B00 !important;} .eash-dc-bad{background:#FCE8E6 !important;color:#A50E0E !important;}
.eash-t .eash-hi{background:#E6F4EA;color:#0B5D1E;} .eash-t .eash-mid{background:#FFF4E0;color:#7A4B00;} .eash-t .eash-lo{background:#FCE8E6;color:#A50E0E;}
.eash-res{display:inline-block;border-radius:999px;padding:4px 10px;font-weight:800;font-size:12.5px;white-space:nowrap;}
.eash-res-ok{background:#E6F4EA;color:#0B5D1E;} .eash-res-mid{background:#FFF4E0;color:#7A4B00;} .eash-res-bad{background:#FCE8E6;color:#A50E0E;} .eash-res-none{background:#F1F3F4;color:#1A2238;}
.eash-people .at-act{min-width:250px;}
.eash-people .at-btns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;}
.eash-people .at-btns .btn{width:100%;font-size:13px;font-weight:700;padding:6px 8px;white-space:normal;line-height:1.2;text-align:center;}
.eash-people .at-btns .btn-ghost{background:#fff;color:#1E2340;border:1px solid #C9CED8;} .eash-people .eash-rv{color:#A50E0E !important;}
.eash-rep td.eash-txt{min-width:240px;max-width:380px;line-height:1.45;color:#2E3450;}
.eash-rep td.eash-attr{min-width:210px;} .eash-rep td.eash-attr span{display:block;font-size:13px;color:#46508A;font-weight:700;} .eash-rep td.eash-attr b{display:block;color:#C77A1D;font-size:16px;letter-spacing:1px;margin-bottom:6px;}
.eash-rep td.eash-attr b.eash-na{font-size:13px;letter-spacing:0;color:#1A2238;}
.eash-rep td.eash-prog{white-space:nowrap;font-size:13.5px;}
.eash-kcs{display:grid;grid-template-columns:repeat(auto-fill,minmax(440px,1fr));gap:14px;}
.eash-kc{border:1px solid #DCE0EA;border-radius:12px;padding:14px 16px;background:#FBFBFD;}
.eash-kc h4{margin:0 0 10px;font-size:18px;font-weight:800;color:#1E2340;} .eash-kc h4 small{font-size:13.5px;font-weight:700;color:#1A2238;margin-left:6px;}
.eash-kc-stats,.eash-kc-parts{display:flex;flex-wrap:wrap;gap:6px;}
.eash-kc-stats > span,.eash-kc-parts > span{border-radius:999px;padding:5px 12px;font-weight:700;font-size:14px;background:#F1F3F4;color:#1A2238;}
.eash-kc-stats > span b,.eash-kc-parts > span b{font-weight:900;font-size:15px;}
.eash-kc-stats .eash-hi,.eash-kc-parts .eash-hi{background:#E6F4EA;color:#0B5D1E;} .eash-kc-stats .eash-mid,.eash-kc-parts .eash-mid{background:#FFF4E0;color:#7A4B00;} .eash-kc-stats .eash-lo,.eash-kc-parts .eash-lo{background:#FCE8E6;color:#A50E0E;}
.eash-kc-h{margin:12px 0 4px;font-size:13px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#1A2238;}
.eash-kc-miss{margin:0;padding-left:22px;}
.eash-kc-miss li{padding:6px 0;border-top:1px solid #E4E7EF;font-size:14.5px;font-weight:700;color:#141A2E;line-height:1.4;}
.eash-kc-miss li:first-child{border-top:0;}
.eash-kc-drl{list-style:none;padding-left:0;} .eash-drl-pc{display:inline-block;min-width:54px;margin-right:6px;padding:2px 8px;border-radius:999px;text-align:center;font-weight:900;background:#F1F3F4;color:#1A2238;}
.eash-drl-pc.eash-hi{background:#E6F4EA;color:#0B5D1E;} .eash-drl-pc.eash-mid{background:#FFF4E0;color:#7A4B00;} .eash-drl-pc.eash-lo{background:#FCE8E6;color:#A50E0E;}
.eash-kc-miss li b{display:inline-block;margin-right:6px;border-radius:999px;padding:2px 9px;font-size:12.5px;font-weight:800;background:#FCE8E6;color:#A50E0E;white-space:nowrap;}
.eash-kc-none{margin:12px 0 0;font-size:14px;font-weight:700;color:#1A2238;}
.eash-kc-gave{display:block;margin-top:3px;font-size:13.5px;font-weight:700;color:#7A4B00;}
.eash-kc-sure{display:block;margin-top:3px;font-size:13.5px;font-weight:800;color:#A50E0E;}
.eash-kc-doubt li b{background:#FEF3C7;color:#1A2238;}
.eash-kc-sim{background:#FCFCFE;}
@media (max-width:560px){ .eash-kcs{grid-template-columns:1fr;} }
.eash-amc-banner .eash-sub{max-width:90ch;font-size:14px;line-height:1.5;color:#D9DDEA;margin:4px 0 0;}
.eash-amc-body{display:flex;flex-direction:column;gap:14px;}
.eash-amc-body > .card,.eash-amc-body .card{background:#fff !important;color:#141A2E;box-shadow:none;border:0;margin:0;padding:0;}
.eash-amc-body h2{font-size:18px;color:#1E2340;margin:0 0 6px;}
@media (min-width:1100px){ body:has(.eash-page) main{max-width:none;} }
`;
(document.head || document.documentElement).appendChild(st);
})();
