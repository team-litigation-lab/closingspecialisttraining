/* ============================================================
   🏅 The Scorecard: every graded piece of the Closing Specialist Track in one place, against one pass mark.

   For each day: the practice session or simulation (its best score), the case work (the Lien Desk's automated
   grader, Days 3 and 5) and the process questions (the answer grader, Day 4), the day's score (the average of its
   graded pieces), whether the day's steps are done, and a result:
     Passed       the day's steps are done and every graded piece is at the pass mark or above
     Needs work   a graded piece is below the pass mark
     In progress  started, with something still to do
     Not started
   and a remark written from the scores (what to redo, or what's left). The course is "Ready for certification" when
   every day is Passed.

   Nothing new is saved: it reads what the course already keeps. The trainee record (trainee:<id>: dayProgress, with
   each day's done flag and the Lien Desk's deskScore) and the progress record (progress:<id>: practice[<module>]
   {best, last, runs}, answerGrades[<module>] {score}).
   Trainees open it from 🏅 Scorecard in the top bar; trainers see every trainee in Admin → 🏅 Scorecards, and
   a trainee's card with View.
   ============================================================ */
(function(){
"use strict";
const PASS = 80;
const E = (t) => window.esc(t);
const COURSE = () => window.LN_COURSE;

// The graded pieces of a day, in the order the trainee meets them.
function piecesOf(d, rec, prog){
  const dp = ((rec || {}).dayProgress || {})[d.day] || ((rec || {}).dayProgress || {})[String(d.day)] || {};
  const px = (prog || {}).practice || {}, ag = (prog || {}).answerGrades || {};
  const out = [];
  d.modules.forEach((m) => {
    if(m.kind === "practice") out.push({ kind: "practice", label: "Practice", title: m.title, score: px[m.id] ? px[m.id].best : null, extra: px[m.id] ? `${px[m.id].runs} run${px[m.id].runs === 1 ? "" : "s"}, last ${px[m.id].last}` : "" });
    if(m.kind === "lab") out.push({ kind: "case", label: "Case work", title: m.title, score: typeof dp.deskScore === "number" ? dp.deskScore : null, extra: "Lien Desk, automated grader" });
    if(m.kind === "questions") out.push({ kind: "questions", label: "Process questions", title: m.title, score: ag[m.id] ? ag[m.id].score : null, extra: ag[m.id] ? `${ag[m.id].covered} of ${ag[m.id].total} key concepts` : "" });
  });
  return { pieces: out, done: !!dp.done, started: !!(dp.done || dp.step || Object.keys(dp.modules || {}).length) };
}

function dayCard(d, rec, prog){
  const { pieces, done, started } = piecesOf(d, rec, prog);
  const scored = pieces.filter((p) => typeof p.score === "number");
  const score = scored.length ? Math.round(scored.reduce((s, p) => s + p.score, 0) / scored.length) : null;
  const low = scored.filter((p) => p.score < PASS), missing = pieces.filter((p) => typeof p.score !== "number");
  let result = "Not started";
  if(low.length) result = "Needs work";
  else if(done && !missing.length) result = "Passed";
  else if(started || scored.length) result = "In progress";
  let remark;
  if(result === "Passed") remark = score >= 95 ? "Excellent: every piece well above the pass mark." : "Passed: every graded piece is at the pass mark or above.";
  else if(result === "Needs work") remark = `Below ${PASS}: ${low.map((p) => `${p.label.toLowerCase()} (${p.score})`).join(", ")}. Go back over the feedback and try again.`;
  else if(result === "In progress") remark = [missing.length ? `Still to do: ${missing.map((p) => p.label.toLowerCase()).join(", ")}.` : "", done ? "" : "Finish the day's steps."].filter(Boolean).join(" ");
  else remark = "Not started yet.";
  return { day: d.day, title: d.title, pieces, score, done, result, remark };
}

function compute(rec, prog){
  const days = COURSE().days.map((d) => dayCard(d, rec, prog));
  const scored = days.filter((x) => typeof x.score === "number");
  const all = days.flatMap((x) => x.pieces), graded = all.filter((p) => typeof p.score === "number");
  return {
    days,
    daysDone: days.filter((x) => x.done).length,
    average: scored.length ? Math.round(scored.reduce((s, x) => s + x.score, 0) / scored.length) : null,
    piecesPassed: graded.filter((p) => p.score >= PASS).length, piecesTotal: all.length,
    result: days.every((x) => x.result === "Passed") ? "Ready for certification" : days.some((x) => x.result === "Needs work") ? "Needs work" : days.some((x) => x.result !== "Not started") ? "In progress" : "Not started"
  };
}

const CLS = { "Passed": "sc-ok", "Ready for certification": "sc-ok", "Needs work": "sc-bad", "In progress": "sc-mid", "Not started": "sc-none" };
const pill = (t) => `<span class="sc-pill ${CLS[t] || "sc-none"}">${E(t)}</span>`;
const num = (v) => typeof v === "number" ? `<b class="sc-num ${v >= PASS ? "sc-ok-t" : "sc-bad-t"}">${v}</b>` : `<span class="sc-dash">—</span>`;
function cell(x, kind){
  const p = x.pieces.find((q) => q.kind === kind);
  if(!p) return `<td class="sc-na">·</td>`;
  return `<td title="${E(p.title + (p.extra ? " · " + p.extra : ""))}">${typeof p.score === "number" ? num(p.score) : `<span class="sc-dash">Not yet</span>`}</td>`;
}

// The card: the totals, then a row per day.
function cardHtml(rec, prog){
  const s = compute(rec, prog), n = COURSE().days.length;
  return `<div class="sc-tiles">
      <div class="sc-tile"><span>Days completed</span><b>${s.daysDone}<small>/${n}</small></b></div>
      <div class="sc-tile"><span>Average score</span><b>${s.average == null ? "—" : s.average}</b></div>
      <div class="sc-tile"><span>Graded pieces passed</span><b>${s.piecesPassed}<small>/${s.piecesTotal}</small></b></div>
      <div class="sc-tile"><span>Result</span>${pill(s.result)}</div>
    </div>
    <div class="table-wrap"><table class="admin-table sc-table"><thead><tr><th>Day</th><th>Practice</th><th>Case work</th><th>Process questions</th><th>Day score</th><th>Result</th><th>Remarks</th></tr></thead><tbody>
      ${s.days.map((x) => `<tr><td><b>Day ${x.day}</b><span class="sc-sub">${E(x.title)}</span></td>${cell(x, "practice")}${cell(x, "case")}${cell(x, "questions")}<td>${num(x.score)}</td><td>${pill(x.result)}</td><td class="sc-remark">${E(x.remark)}</td></tr>`).join("")}
    </tbody></table></div>
    <p class="sc-note">Pass mark: ${PASS} on every graded piece. A day is Passed when its steps are done and every piece is at ${PASS} or above. Practice shows your best run; a lower run never lowers it.</p>`;
}

// 🏅 Scorecard, the trainee's own page.
function view(){
  const S = window.state;
  return `<section class="page-hero"><p class="eyebrow">Scorecard</p><h1>🏅 Your Scorecard</h1>
      <p class="lead">Every graded piece of the course in one place: each day's practice session, case work and process questions, against a pass mark of ${PASS}.</p></section>
    <section class="card sec sc-card">${cardHtml(S.trainee, S.progress)}</section>`;
}

// Admin → 🏅 Scorecards: the batch, a row per trainee.
function adminSection(){
  const S = window.state, rows = S.admin.rows || [], P = S.admin.progress || {};
  const body = !rows.length ? `<tr><td colspan="${COURSE().days.length + 5}">No trainees yet.</td></tr>` : rows.map((r) => {
    const s = compute(r, P[r.id]);
    return `<tr><td>${E(r.name || r.id)}</td><td class="mono">${E(r.batch || "")}</td>${s.days.map((x) => `<td title="${E(x.result)}">${num(x.score)}</td>`).join("")}<td>${s.daysDone}/${s.days.length}</td><td>${num(s.average)}</td><td>${pill(s.result)}</td><td><button class="btn btn-ghost btn-sm" onclick="CSScore.show('${E(r.id)}')">View</button></td></tr>`;
  }).join("");
  return `<section class="card sec" id="sc-admin"><h2>🏅 Scorecards</h2>
      <p class="sc-note">Each day's score is the average of its graded pieces (practice, case work, process questions); pass mark ${PASS}.</p>
      <div class="table-wrap"><table class="admin-table"><thead><tr><th>Name</th><th>Batch</th>${COURSE().days.map((d) => `<th>Day ${d.day}</th>`).join("")}<th>Days done</th><th>Average</th><th>Result</th><th></th></tr></thead><tbody>${body}</tbody></table></div>
    </section>`;
}
function show(id){
  const S = window.state, r = (S.admin.rows || []).find((x) => x.id === id); if(!r) return;
  window.overlay(`<div class="mh-day">${E(r.batch || "")} · Scorecard</div><div class="mh-title">${E(r.name || r.id)}</div>`, `<div class="sc-card">${cardHtml(r, (S.admin.progress || {})[id])}</div>`);
}

// 🏅 the dashboard band's pill, as on the EA / PA Track: a trainee's own Scorecard, or the batch's for a trainer.
function dashPill(){
  const S = window.state;
  if(S.isAdmin) return `<button type="button" class="dash-sc-pill" onclick="CSScore.openAdmin()">🏅 Scorecards<span>The batch · each day's score · result</span></button>`;
  const s = compute(S.trainee, S.progress);
  return `<button type="button" class="dash-sc-pill" onclick="goto('scorecard')">🏅 My Scorecard<span>${s.average == null ? "Practice · Case work · Process questions" : `Average ${s.average} · ${s.daysDone}/${s.days.length} days · ${E(s.result)}`}</span></button>`;
}
function openAdmin(){ window.goto("admin"); setTimeout(() => { const el = document.getElementById("sc-admin"); if(el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 350); }

window.CSScore = { PASS, compute, view, adminSection, show, dashPill, openAdmin };
})();
