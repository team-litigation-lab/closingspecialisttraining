/* ============================================================
   🏅 The Scorecard: every graded piece of the Settlement and Liens Specialist Track in one place, against one pass mark.

   For each day: the practice session or simulation (its best score), the case work (the Lien Desk's automated
   grader, Days 4 and 5) and the process questions (the answer grader, Day 4), the day's score (the average of its
   graded pieces), whether the day's steps are done, and a result:
     Passed       the day's steps are done and every graded piece is at the pass mark or above
     Needs work   a graded piece is below the pass mark
     In progress  started, with something still to do
     Not started
   and a remark written from the scores (what to redo, or what's left). The course is "Ready for certification" when
   every day is Passed. The card shows it as the standard "why this score" table: each day's score, result and remark,
   then a row per graded piece with its score, 🧾 why it scored that, ⭐ what was done great, ❌ what was wrong and
   💡 what could have been done better, all written from what was saved (and saying so when a detail wasn't).

   Nothing new is saved: it reads what the course already keeps. The trainee record (trainee:<id>: dayProgress, with
   each day's done flag and the Lien Desk's deskScore) and the progress record (progress:<id>: practice[<module>]
   {best, last, runs}, a hands-on job only once submitted: its review {score, steps}, answerGrades[<module>]
   {score, covered, total, per}, answers, and desk: the Lien Desk's grade by part).
   The pages are the standard LSH Scorecard (js/lsh-scorecard.js, plugged in by js/cs-scorecard-setup.js): trainees open
   🏅 Scorecard in the top bar (their own card); trainers open 🏅 Scorecards (every approved trainee, by batch, read again
   by itself while the page is open), and Admin → ▸ Open shows one trainee's card in the same format.
   ============================================================ */
(function(){
"use strict";
const PASS = 80;
const COURSE = () => window.LN_COURSE;

const isNum = (v) => typeof v === "number" && isFinite(v);
// 🧰 A Practice Lab job (js/cs-jobs.js) is named as the Practice Lab names it, and counts once it is submitted: the score
// of its last submission (its review), never the live grade of work still in progress.
const jobOf = (m) => (window.CSJobs && window.CSJobs.JOBS && window.CSJobs.JOBS[m.sim]) || null;
function jobScore(m, x){
  if(!x || !x.submitted) return null;
  const s = x.review && isNum(x.review.score) ? x.review.score : x.last;
  return isNum(s) ? s : null;
}
// a day's case work is graded once the day is started (an older record can carry a score from before)
const startedDay = (dp) => !!(dp.done || dp.step || Object.keys(dp.modules || {}).length);
const deskOf = (dp) => startedDay(dp) && isNum(dp.deskScore) ? dp.deskScore : null;

/* ✅ When a day is complete (the dashboard's ✓ Completed, the Scorecard's days done, the next day's lock): its lessons
   done (dayProgress[day].done, recorded at END of Module), every Knowledge Check PASSED (its best at the pass mark or
   above) and every Practice Lab activity handed in (a hands-on job submitted, a simulation played through). A record marked
   done before this rule, over a failed check or a job never submitted, isn't complete either. */
const IS_KC = (m) => m.kind === "practice" && /knowledge check/i.test(m.title || "");
const IS_LAB = (m) => m.kind === "practice" && !IS_KC(m);
const dpOf = (d, rec) => ((rec || {}).dayProgress || {})[d.day] || ((rec || {}).dayProgress || {})[String(d.day)] || {};
function kcPassed(m, prog){ const x = ((prog || {}).practice || {})[m.id]; return !!x && isNum(x.best) && x.best >= PASS; }
function labIn(m, prog){ const x = ((prog || {}).practice || {})[m.id]; if(!x) return false; return jobOf(m) || x.job ? !!x.submitted : (x.runs || 0) >= 1 || isNum(x.best); }
// (a staff Practice Lab session added after they finished the day isn't asked of them: js/lsh-staff-demos.js)
const before = (m, dp) => !!(m.since && dp.done && dp.doneAt && String(dp.doneAt) < m.since);
// what is still to do before the day is complete: the Knowledge Checks not passed and the Practice Lab activities not handed in
function leftOf(d, rec, prog){
  return { lessons: !dpOf(d, rec).done, kcs: d.modules.filter((m) => IS_KC(m) && !kcPassed(m, prog)), labs: d.modules.filter((m) => IS_LAB(m) && !labIn(m, prog) && !before(m, dpOf(d, rec))) };
}
function dayDone(d, rec, prog){ const l = leftOf(d, rec, prog); return !l.lessons && !l.kcs.length && !l.labs.length; }

// The graded pieces of a day, in the order the trainee meets them.
function piecesOf(d, rec, prog){
  const dp = ((rec || {}).dayProgress || {})[d.day] || ((rec || {}).dayProgress || {})[String(d.day)] || {};
  const px = (prog || {}).practice || {}, ag = (prog || {}).answerGrades || {};
  const out = [];
  d.modules.forEach((m) => {
    const x = px[m.id], j = m.kind === "practice" && jobOf(m);
    if(!x && before(m, dp)) return;
    if(j) out.push({ kind: "practice", label: "Hands-on job", title: j.title, score: jobScore(m, x), extra: x && x.submitted ? `submitted ${x.runs || 1}×` : "not submitted" });
    else if(m.kind === "practice") out.push({ kind: "practice", label: "Practice", title: (x && x.title) || m.title, score: x ? x.best : null, extra: x ? `${x.runs} run${x.runs === 1 ? "" : "s"}, last ${x.last}` : "" });
    if(m.kind === "lab") out.push({ kind: "case", label: "Case work", title: m.title, score: deskOf(dp), extra: "Lien Desk, automated grader" });
    if(m.kind === "questions") out.push({ kind: "questions", label: "Process questions", title: m.title, score: ag[m.id] ? ag[m.id].score : null, extra: ag[m.id] ? `${ag[m.id].covered} of ${ag[m.id].total} key concepts` : "" });
  });
  return { pieces: out, done: dayDone(d, rec, prog), started: startedDay(dp) };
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

const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const passLine = (v) => v >= PASS ? `${PASS} passes: this passes.` : `${PASS} passes: this is below the pass mark.`;

/* ---------- 🧾 why each score: a row per graded piece, explained from what the course already saved ----------
   Practice: practice[<module>] {best, last, runs} (the run's step-by-step feedback is shown during the run, not saved).
   Case work: the Lien Desk's grade, kept in progress.desk.cases[<case>].grade[<stage>] {score, items: label, max, got, note}.
   Process questions: answerGrades[<module>] {score, covered, total, per: [{c, t, w}]}, and the saved answers (the
   concepts an answer missed are named only when re-checking that answer gives the count the grader saved). */
function deskGrade(prog, stage){
  const d = (prog || {}).desk, w = d && d.cases && d.cases[d.caseId];
  return (w && w.grade && w.grade[stage]) || null;
}
function practiceRow(d, m, prog){
  const r = ((prog || {}).practice || {})[m.id];
  if(jobOf(m)) return jobRow(d, m, r);
  if(!r || !isNum(r.best)) return { name: m.title, sub: "Practice · not run yet", score: null,
    why: ["Not run yet, so it isn't in the day's score."], great: [], wrong: [], better: [`Open ${m.title} in Day ${d.day}'s steps and play it through (${PASS} passes).`] };
  const runs = r.runs || 1, b = r.best;
  return { name: m.title, sub: `Practice · best of ${plural(runs, "run")}`, score: b,
    why: [runs > 1 ? `Best of ${plural(runs, "run")}${isNum(r.last) ? ` (last run ${r.last})` : ""}: a lower run never lowers it.` : "1 run so far.",
      "Points earned out of the points there are, out of 100.", passLine(b)],
    great: b >= 100 ? ["Every step answered right."] : b >= PASS ? [`Passed at ${b}: most of the steps answered right.`] : b > 0 ? [`${b} of the 100 points earned.`] : [],
    wrong: b < 100 ? [`${100 - b} of the 100 points were lost. Which steps were missed wasn't recorded: the session shows each step's feedback during the run only.`] : [],
    better: b >= 100 ? [] : [b >= PASS ? "Practice again to lift the score: read each step's feedback before moving on." : `Go back over the feedback, then practice again: aim for ${PASS} or more.`] };
}
// 🧰 a Practice Lab job (js/cs-jobs.js): hands-on work in the Lien Desk, graded step by step from the work itself when it
// is submitted (the steps of that submission: review.steps)
function jobRow(d, m, r){
  const name = (jobOf(m) || {}).title || m.title, b = jobScore(m, r);
  if(b == null) return { name, sub: "Hands-on job · not submitted", score: null,
    why: ["Not submitted yet, so it isn't in the day's score."], great: [], wrong: [],
    better: [`Finish the job in Day ${d.day}'s Practice Lab, then press 📤 Submit (${PASS} passes).`] };
  const rv = r.review || {}, steps = Array.isArray(rv.steps) ? rv.steps : Array.isArray(r.steps) ? r.steps : [];
  const done = steps.filter((s) => s.got >= s.w), part = steps.filter((s) => s.got > 0 && s.got < s.w), none = steps.filter((s) => !(s.got > 0));
  return { name, sub: `Hands-on job · Lien Desk · submitted ${plural(r.runs || 1, "time")}`, score: b,
    why: [`Graded automatically from the work in the Lien Desk, step by step, when it was submitted${isNum(rv.work) && rv.work !== b ? ` (the work ${rv.work}, with the writing review)` : ""}.`,
      ...steps.map((s) => `${s.t}: ${s.got}/${s.w}`), passLine(b)],
    great: done.map((s) => `Done: ${s.t}.`),
    wrong: [...part.map((s) => `Part done: ${s.t} (${s.got}/${s.w}).`), ...none.map((s) => `Not done yet: ${s.t}.`)],
    better: b >= 100 ? [] : [...part, ...none].slice(0, 3).map((s) => `Finish in the Lien Desk: ${s.t}.`).concat(["Then submit it again."]) };
}
function caseRow(d, m, rec, prog){
  const dp = ((rec || {}).dayProgress || {})[d.day] || ((rec || {}).dayProgress || {})[String(d.day)] || {};
  const s = deskOf(dp);
  if(s == null) return { name: m.title, sub: "Case work · not graded yet", score: null,
    why: ["Not graded yet, so it isn't in the day's score."], great: [], wrong: [], better: ["Work the case in the Lien Desk: the automated grader scores it as you go."] };
  const g = deskGrade(prog, m.stage), items = g && g.score === s && Array.isArray(g.items) ? g.items : null;
  const pts = (i) => `${i.got}/${i.max}`;
  if(!items) return { name: m.title, sub: "Case work · Lien Desk grader", score: s,
    why: [`The Lien Desk's automated grader: ${s} of 100 points.`, passLine(s)],
    great: s >= PASS ? [`Passed at ${s}: most of the case work done right.`] : [],
    wrong: s < 100 ? [`${100 - s} of the 100 points were lost. Which parts lost them wasn't saved with this score.`] : [],
    better: s < 100 ? ["Open the Lien Desk: its score card lists each part's points, so you can see what's left to finish."] : [] };
  const full = items.filter((i) => i.got >= i.max), lost = items.filter((i) => i.got < i.max);
  return { name: m.title, sub: "Case work · Lien Desk grader", score: s,
    why: [`The Lien Desk's automated grader: the points of its ${items.length} parts add up to ${s} of 100.`,
      `By part: ${items.map((i) => pts(i)).join(" · ")}.`, passLine(s)],
    great: full.map((i) => `${i.label}: full marks (${pts(i)}).`),
    wrong: lost.map((i) => `${i.label}: ${pts(i)}${i.note ? ` (${i.note})` : ""}.`),
    better: lost.map((i) => `${i.label}: finish it in the Lien Desk (${Math.round((i.max - i.got) * 10) / 10} points to gain).`) };
}
function questionsRow(d, m, prog){
  const g = ((prog || {}).answerGrades || {})[m.id];
  if(!g || !isNum(g.score)) return { name: m.title, sub: "Process questions · not checked yet", score: null,
    why: ["Not checked yet, so it isn't in the day's score."], great: [], wrong: [], better: ["Answer every question, then press Check to have the answer grader score them."] };
  const s = g.score, per = Array.isArray(g.per) ? g.per : null, qs = m.questions || [];
  const answers = (((prog || {}).answers || {})[m.id]) || [];
  const missedOf = (j, x) => {   // the concepts an answer missed, only when re-checking it matches what the grader saved
    const q = qs[j]; if(!q || typeof window.gradeAnswer !== "function") return [];
    const r = window.gradeAnswer(q, answers[j]); if(r.covered !== x.c || r.total !== x.t) return [];
    return (q.keys || []).filter((_, k) => !r.hit[k]).map((grp) => grp[0]);
  };
  const why = [`The answer grader: ${isNum(g.covered) && isNum(g.total) ? `${g.covered} of ${g.total} key concepts covered` : "the share of key concepts covered"}${per ? ` across ${plural(per.length, "question")}` : ""}.`];
  const short = per ? per.filter((x) => x.w < 25).length : 0;
  if(short) why.push(`${plural(short, "answer")} under 25 words earned at most half.`);
  why.push(passLine(s));
  if(!per) return { name: m.title, sub: "Process questions · answer grader", score: s, why,
    great: s >= PASS ? [`Passed at ${s}: most of the key concepts covered.`] : isNum(g.covered) && g.covered ? [`${g.covered} key concepts covered.`] : [],
    wrong: s < 100 ? [isNum(g.covered) && isNum(g.total) && g.total > g.covered ? `${g.total - g.covered} key concepts not covered. Which questions missed them wasn't saved with this score.` : `${100 - s} of the 100 points were lost. Which questions lost them wasn't saved with this score.`] : [],
    better: s < 100 ? ["Re-read your answers against the lesson, add the missing concepts in full sentences, then Check again."] : [] };
  const great = [], wrong = [], better = [];
  per.forEach((x, j) => {
    const n = `Q${j + 1}`, miss = missedOf(j, x);
    if(x.c >= x.t && x.w >= 25) great.push(`${n}: every key concept covered (${x.c}/${x.t}).`);
    if(x.c < x.t) wrong.push(`${n}: ${x.c} of ${x.t} key concepts${miss.length ? `; missed: ${miss.join(", ")}` : ""}.`);
    if(x.w < 25) wrong.push(`${n}: under 25 words, so it earned at most half.`);
    if(x.c < x.t || x.w < 25) better.push(`${n}: ${[x.c < x.t ? (miss.length ? `cover ${miss.join(", ")}` : "add the missing concepts") : "", x.w < 25 ? "explain it in 25 words or more" : ""].filter(Boolean).join(", and ")}.`);
  });
  if(better.length) better.push("Then press Check again.");
  return { name: m.title, sub: `Process questions · ${plural(per.length, "question")}`, score: s, why, great, wrong, better };
}
function rowsOf(d, rec, prog){
  const out = [];
  d.modules.forEach((m) => {
    if(m.kind === "practice") out.push(practiceRow(d, m, prog));
    if(m.kind === "lab") out.push(caseRow(d, m, rec, prog));
    if(m.kind === "questions") out.push(questionsRow(d, m, prog));
  });
  return out;
}
/* ---------- 🏅 the pages: the standard LSH Scorecard (js/lsh-scorecard.js, set up for this course in js/cs-scorecard-setup.js) ---------- */
// One trainee's card in the standard format (Admin → ▸ Open → 🏅 Scorecard).
function cardHtml(rec, prog){
  const id = (rec || {}).id || "", extra = { ["trainee:" + id]: rec, ["progress:" + id]: prog || {} };
  const c = window.CSScoreSetup.compute(rec || {}, extra);
  return LSHScorecard.cardHtml({ id, name: (rec || {}).name || id, batch: LSHScorecard.batchShow((rec || {}).batch), rec, extra, c });
}

// 📐 The standard page's key (js/lsh-scorecard.js, the same file in every course, says "every activity of the day, one
// not done counts as 0" and "Overall = the average of the days"), said as this course works them out (dayCard, compute):
// a day's score is the average of its graded pieces, a piece not graded yet left out, and Overall the average of the days
// that have a score.
const KEY = [["the day's score, every activity of the day (one not done counts as 0)", "the day's score, the average of its graded pieces (a piece not graded yet is left out, not counted as 0)"],
  ["Overall = the average of the days;", "Overall = the average of the days that have a score;"]];
const keyed = (html) => KEY.reduce((h, [a, b]) => h.split(a).join(b), String(html || ""));

// 🏅 Scorecard, the trainee's own page. It is read again whenever their scores have changed since it was last drawn.
let mineSig = "";
function view(){
  const S = window.state, sig = JSON.stringify(compute(S.trainee, S.progress));
  if(sig !== mineSig){ mineSig = sig; setTimeout(() => LSHScorecard.reloadMine(), 0); }
  return keyed(LSHScorecard.mineHtml());
}

// 🏅 Scorecards, the trainers' page: every approved trainee, by batch, kept up to date by itself.
function adminSection(){ return keyed(LSHScorecard.adminHtml()); }
function adminView(){ return adminSection(); }
function show(id){ openAdmin(); setTimeout(() => LSHScorecard.pick(id), 50); }
function openAdmin(){ window.goto("scorecards"); }

window.CSScore = { PASS, compute, rowsOf, view, cardHtml, adminSection, adminView, show, openAdmin, kcPassed, labIn, leftOf, dayDone, jobScore };
})();
