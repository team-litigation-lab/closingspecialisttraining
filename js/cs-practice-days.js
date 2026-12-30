/* 🧪 The Practice page, laid out as the Case Management course's (its 🧪 Practice page):
     · the title bar (the trainee's 🗂 CaseWorX case beside it: the case comes first), then an "Any day" row: the tools any
       day uses (✉️ Email, 📊 Net Sheet). As on the Practice Lab's 🧰 Your tools, there is no ✍️ Drafting Tool, 📁 Case File
       or 📇 Case Profile of its own: ✍️ Drafts are inside ✉️ Email, the case's documents are in Email's 📁 Case File tab
       (Email says both), and the Case Profile is in the top bar;
     · Day 1–5 tabs (each with the day's activities done), then the picked day only:
     · ONE "🛠 Tools for this session" row: each tool the day's activities are worked in, once, opening on the day's
       first activity worked in it (CM's practice-tools rule); a locked day offers no tools;
     · the day's activity cards, each with its own Open button (every card shows it: one row, not a page of twelve).
   🎧 Under the tools row, the day's Live Calls (js/cs-calls.js): practice calls with the counterparts the day teaches,
     each with its best debrief score. Practice only: they are not activities, so they never count toward the day.
   🔒 A day the trainee can't open yet (index.html dayLocked) shows its tab locked and, picked, what is left to open it
   instead of its activities; 🧪 Next activity never points into it.
   The picked day is remembered for this viewer (state.labDay, and this browser); it starts on the trainee's current day,
   the first day not finished. Every activity still opens with goto('lab', id), as before. */
(function(){
  if(typeof window.viewPracticeLab !== "function") return;
  const KEY = "cs:labDay";
  const TOOL = { mail: ["✉️", "Email"], sheet: ["📊", "Net Sheet"] };
  // ✉️ Email's hint: ✍️ Drafts are inside it, and its window's 📁 Case File tab holds the case's documents
  const withMail = (drafts, docs) => drafts || docs ? "with " + [drafts ? "✍️ Drafts" : "", docs ? "the 📁 Case File tab" : ""].filter(Boolean).join(" and ") : "";
  const days = () => COURSE.days.filter((d) => labMods(d).length);
  function current(){
    const ds = days(); if(!ds.length) return null;
    const ok = (n) => ds.some((d) => d.day === Number(n));
    if(ok(state.labDay)) return Number(state.labDay);
    let saved = null; try{ saved = localStorage.getItem(KEY); }catch(e){}
    if(ok(saved)) return Number(saved);
    const open = !state.isAdmin && state.trainee ? ds.find((d) => !dayDone(d)) : null;
    return (open || ds[0]).day;
  }
  function pick(n){ state.labDay = Number(n); try{ localStorage.setItem(KEY, String(n)); }catch(e){} if(state.view === "practice") render(); }
  const locked = (d) => typeof window.dayLocked === "function" ? !!window.dayLocked(d) : false;
  // the tools a day's activities are worked in: a job's steps (its Lien Desk tabs), a simulation's apps. As on the Practice
  // Lab's 🧰 Your tools, a job's ✍️ Drafts and 📁 Case File steps are worked in ✉️ Email's window (Drafts are inside Email,
  // and its 📁 Case File tab holds the case's documents), so neither is a tool of its own: ✉️ Email names them when one of
  // the day's jobs drafts a letter or opens the documents, and opens on Drafts for a job that drafts but sends no e-mail.
  // (Documents read in any of the case's windows count for every job: the Lien Desk keeps them on the case.)
  function toolsOf(d){
    const out = [], seen = new Set();
    labMods(d).forEach((m) => {
      const j = JOB(m) && CSJobs.JOBS ? CSJobs.JOBS[m.sim] : null;
      if(j){ const docs = !!(CSJobs.brief(m) || {}).docs, uses = (k) => (j.steps || []).some((s) => s.go === k);
        const box = uses("mail") || (docs && !uses("drafts")) ? "mail" : "drafts";
        (j.steps || []).forEach((s) => { const go = s.go === "file" || s.go === "drafts" ? "mail" : s.go, t = TOOL[go]; if(!t) return;
          if(!seen.has(go)){ seen.add(go); out.push({ go, ic: t[0], name: t[1], on: `CSJobs.open('${m.id}','${go === "mail" ? box : go}')` }); }
          if(go === "mail"){ const e = out.find((x) => x.go === "mail"); if(docs) e.docs = true; if(s.go === "drafts") e.drafts = true; } }); }
      else { const b = window.CSPractice && CSPractice.brief ? CSPractice.brief(m) : null;
        ((b && b.apps) || []).forEach((a) => { if(a && !seen.has(a)){ seen.add(a); out.push({ ic: "", name: a, on: `goto('lab','${m.id}')` }); } }); }
    });
    return out;
  }
  function card(d, m){
    const s = labStatus(m), jb = JOB(m) ? CSJobs.brief(m) : null, sim = (window.CS_PRACTICE || {})[m.sim] || {};
    const desc = jb ? jb.ask : (m.note ? forCase(m.note, sim) : sim.intro || "");
    // what the trainee will do: the job's steps, or the simulation's scenarios
    const steps = jb ? (jb.steps || []).map((x) => x.t) : (sim.scenarios || []).map((x) => x.title);
    return `<div class="card lab-card${jb ? " lab-card-job" : ""}" onclick="goto('lab','${m.id}')">
      <div class="lab-card-h"><div class="mh-day">${jb ? "🧰 Work order" : "🎯 Simulation"}</div><div class="mh-title">${esc(jb ? jb.title : labTitle(m))}</div></div>
      <div class="lab-card-b"><div class="pxd-scroll"><p class="lab-desc">${esc(desc)}</p>
        ${steps.length ? `<ol class="pxd-steps">${steps.slice(0, 4).map((t) => `<li>${esc(t)}</li>`).join("")}${steps.length > 4 ? `<li class="pxd-more">+ ${steps.length - 4} more</li>` : ""}</ol>` : ""}</div>
        <p class="pxd-meta">${jb ? `Hands-on job · ${esc(jb.client)}'s case · graded when you submit` : `${(sim.scenarios || []).length} scenario${(sim.scenarios || []).length === 1 ? "" : "s"} · graded automatically`}</p>
        <div class="lab-status ${s.cls}"><span>${s.icon}</span> ${esc(s.text)}</div>
        <button class="btn btn-primary lab-open" onclick="event.stopPropagation(); goto('lab','${m.id}')">${jb ? (s.cls === "st-notstarted" ? "Open the work order" : "Continue the job") : s.cls === "st-notstarted" ? "Open the simulation" : "Open again"} →</button></div></div>`;
  }
  window.viewPracticeLab = function(){
    if(window.CSJobs) CSJobs.sync();
    const ds = days(), n = current(), d = ds.find((x) => x.day === n), desk = HAS_DESK();
    // (🗓 the 🎲 chip says when second looks are ready: misses put right a day or more ago)
    const looks = window.CSPractice && CSPractice.looks ? CSPractice.looks() : 0;
    // (✉️ Email with ✍️ Drafts and the 📁 Case File tab: no Drafting Tool, Case File or Case Profile chip, as on the Practice Lab's 🧰 Your tools)
    const anyDay = (desk ? [["✉️", "Email", "goto('desk');LNDesk.tab('mail')", withMail(true, true)], ["📊", "Net Sheet", "goto('desk');LNDesk.tab('sheet')"]] : [])
      // 🧮 the job's sums on fresh figures, 🎲 questions from the checks taken, across days (js/cs-practice.js: each in a window, not graded)
      .concat(window.CSPractice && CSPractice.drills ? [["🧮", "Number drills", "CSPractice.drills()", "fresh figures"], ["🎲", "Mixed review", "CSPractice.mix()", looks ? `🗓 ${looks} second look${looks === 1 ? "" : "s"}` : "your checks"]] : []);
    const tabs = ds.map((x) => { const ms = labMods(x), done = ms.filter((m) => labStatus(m).cls === "st-done").length;
      return `<button type="button" class="pxd-tab${x.day === n ? " on" : ""}${locked(x) ? " pxd-locked" : ""}" role="tab" aria-selected="${x.day === n}" onclick="CSLabDay.pick(${x.day})"><b>${locked(x) ? "🔒 " : ""}Day ${x.day}</b><small>${esc(x.title)}</small><i>${state.isAdmin && !state.traineeView ? `${ms.length} activit${ms.length === 1 ? "y" : "ies"}` : `${done} / ${ms.length} done`}</i></button>`; }).join("");
    const mods = d ? labMods(d) : [], tools = d && !locked(d) ? toolsOf(d) : [];
    return `<section class="lab-hub pxd"><p class="eyebrow">Practice Lab</p><h1>🧪 ${desk ? "Practice · Work Your Case" : "Practice · Real-World Simulations"}</h1>${desk && window.CSJobs && CSJobs.cwChip ? CSJobs.cwChip() : ""}
      <p class="lab-lead">${desk ? `You're the ${esc(COURSE.role || "Specialist")} on your assigned case. Every activity is a work order from the attorney, done in the real tools and graded automatically from your work.` : `You're the ${esc(COURSE.role || "Specialist")}. Every activity is a real-world simulation on John Doe's file, graded automatically.`}</p>
      ${anyDay.length ? `<div class="pxd-any"><span class="pxd-k">Any day</span>${anyDay.map(([ic, t, on, sub]) => `<button type="button" class="pxd-chip" onclick="${on}">${ic} ${t}${sub ? ` <small>${sub}</small>` : ""} <span aria-hidden="true">↗</span></button>`).join("")}</div>` : ""}
      ${window.CSPractice && CSPractice.reviewPanel ? CSPractice.reviewPanel() : ""}
      <div class="pxd-tabs" role="tablist">${tabs}</div>
      ${d ? `<div class="pxd-day">
        <div class="pxd-head"><h2>Day ${d.day} · ${esc(d.title)}</h2><span class="pxd-n">${mods.length} activit${mods.length === 1 ? "y" : "ies"}</span></div>
        ${tools.length ? `<div class="pxd-tools"><span class="pxd-k">🛠 Tools for this session</span>${tools.map((t) => `<button type="button" class="pxd-tool" onclick="${t.on}">${t.ic ? t.ic + " " : ""}${esc(t.name)}${t.drafts || t.docs ? ` <small>${withMail(t.drafts, t.docs)}</small>` : ""}</button>`).join("")}</div>` : ""}
        ${!locked(d) && window.CSCalls ? CSCalls.dayRow(d) : ""}
        ${locked(d) ? `<div class="pxd-lock" role="note">${esc(window.lockMsg(d))}<ul>${mods.map((m) => `<li>${esc(JOB(m) ? CSJobs.brief(m).title : labTitle(m))}</li>`).join("")}</ul></div>`
          : `<div class="lab-grid pxd-grid" style="--pxd-cols:${Math.max(3, mods.length)}">${mods.map((m) => card(d, m)).join("")}</div>`}
      </div>` : `<div class="card empty">No simulations yet.</div>`}</section>`;
  };
  // 🧪 Next activity (the CM dashboard's pill under the day cards): the first Practice Lab activity not done yet, in day order
  function nextPill(){
    const all = days().flatMap((d) => labMods(d).map((m) => ({ d, m })));
    const x = all.find(({ m }) => labStatus(m).cls !== "st-done");
    // ▶ Continue where you left off sits here too, beside it (on a wide screen the banner keeps to one row: css/cs-academy.css)
    const r = typeof resumeTarget === "function" ? resumeTarget() : null;
    const resume = r ? `<button type="button" class="dash-resume-btn pxd-resume" onclick="resumeDay()" title="Back to ${esc(r.label)}">▶ Continue where you left off<span>${esc(r.label)}</span></button>` : "";
    const next = x && !locked(x.d) ? `<button type="button" class="pxd-next" onclick="goto('lab','${x.m.id}')"><b>🧪 Next activity</b><span>· Day ${x.d.day}: ${esc(JOB(x.m) ? CSJobs.brief(x.m).title : labTitle(x.m))}</span></button>` : "";
    return resume || next ? `<div class="pxd-next-row">${resume}${next}</div>` : "";
  }
  window.CSLabDay = { pick, current, toolsOf, nextPill };

  /* 👤 the practice files named for the trainee's own client. The LSH portal activities (js/portal-practice.js) are already
     worked on the trainee's case; the VA & TRICARE letters (gov-plans) now are too (name and pronouns; an 8-year-old client
     keeps the sample file, whose letters are about an adult). A card's note follows its activity: "Classify Mia's plan …"
     when the activity is Mia's, "John's plan" when it still works John Doe's sample file. */
  const SHE = /^(Jane|Sarah|Elena|Gladys|Sophie|Tricia|Mia|Mary|Carla|Maria)$/;
  function client(){ try{ const c = window.LNDesk && LNDesk.caseOf && LNDesk.caseOf(); return c && c.client && c.client.first ? c.client : null; }catch(e){ return null; } }
  function rename(t, cl){
    const she = (cl.he || (SHE.test(cl.first) ? "she" : "he")) === "she";
    return String(t).replace(/\bJohn Doe\b/g, `${cl.first} ${cl.last}`).replace(/\bJohn\b/g, cl.first).replace(/\bDoe\b/g, cl.last)
      .replace(/\b(his|him|he|His|He|himself)\b/g, (w) => !she ? w : ({ his: "her", him: "her", he: "she", His: "Her", He: "She", himself: "herself" })[w]);
  }
  // a note, for the trainee's client when its activity is (the activity's intro no longer names John Doe)
  function forCase(t, sim){ const cl = client(); return cl && sim && sim.intro && !/\bJohn Doe\b/.test(sim.intro) ? rename(t, cl) : t; }
  window.csForCase = forCase;
  const P = window.CS_PRACTICE, GOV = P && P["gov-plans"];
  if(GOV){
    // (File E's line stays John Doe's: his spouse is the sponsor, and the trainee's client may have no spouse at all)
    const walk = (o, cl) => Array.isArray(o) ? o.map((x) => walk(x, cl)) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, k === "re" || k === "url" || k === "src" ? v : walk(v, cl)])) : typeof o === "string" ? (/^File E · /.test(o) ? o : rename(o, cl)) : o;
    delete P["gov-plans"];
    Object.defineProperty(P, "gov-plans", { enumerable: true, configurable: true, get(){ const cl = client(); return cl && !cl.guardian ? walk(GOV, cl) : GOV; } });
  }
})();
