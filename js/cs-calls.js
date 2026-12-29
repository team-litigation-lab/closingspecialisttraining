/* ============================================================
   🎧 Live Calls: practice phone calls with every counterpart a Settlement and Liens Specialist talks to, played live
   by the AI (worker.js POST /api/ai-call) on the trainee's ASSIGNED CASE (LNDesk.caseOf()): their client, the
   providers' billing offices and funding companies, the health plan's recovery unit and its vendor, Medicare
   (the BCRC), Medicaid, the VA, the BI/UM adjuster, and inside the firm Accounting and the attorney.

   · The hub (Tools ▾ → 🎧 Live Calls, and the Practice page): six categories → a category's situations → who you'll
     talk to, how they behave today and the mode → the call → the rubric debrief.
   · Modes, as the Property Damage course's Live Roleplay: 🧭 Guided (prompt cards and the file beside the call),
     ⏱ Timed (no prompts, a clock against a target), 🎯 2-Part (the call, then Part 2: the CaseWorX Case Note and the
     follow-up e-mail that confirms it in writing; the debrief grades both parts).
   · Each situation belongs to a day (the day that teaches it): the day's Practice page lists its calls, and a day not
     open yet (index.html dayLocked) keeps its calls locked. PRACTICE ONLY: calls never count toward a day's completion,
     its unlock or the Scorecard. Each debrief's score is kept in the trainee's progress (progress.calls, a new field:
     { <situation id>: { n, best, last, at, runs: [the last 5 debriefs] } }) and shown in the call history and on the
     Practice page.
   · The QA rules from the Property Damage course: a line sent costs nothing (only a debriefed call counts toward the
     day's calls); a line that got no answer leaves the transcript and goes back in the box; nothing is retried by
     itself (a key, a refusal or "AI off" is said once, in trainee or trainer words); a 2-part debrief includes Part 2.
   · The QA crawl's fixes: the counterpart AI never sees what the trainee must catch (the aim goes only to the grader, with
     the counterpart's private position); the trainee's words reach the AI fenced as data; a call stops at MAX_LINES; a
     call started before the day's limit is still debriefed (its ticket); a line left unanswered by a reload or a failure
     goes back in the box, ahead of anything typed since; a debrief that isn't a full grade is never recorded.
   Routing: goto('calls', 'hub' | 'cat:<id>' | 'sit:<id>' | 'live'); index.html keeps the page in the browser's history
   (navSnap / navApply) and a reload reopens it (the call in progress is kept for this tab in sessionStorage).
   ============================================================ */
(function(){
  const S = () => window.state;
  const E = (t) => window.esc(t == null ? "" : String(t));
  const r2 = (n) => Math.round(n * 100) / 100;
  const money = (n) => (Number(n) < 0 ? "-$" : "$") + Math.abs(Number(n) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const rate = (v) => { const s = String(v == null ? "" : v); if(/⅓|1\/3/.test(s)) return 1 / 3; const n = parseFloat(s.replace(/[^\d.]/g, "")) || 0; return n > 1 ? n / 100 : n; };
  const hash = (s) => { let h = 0; for(const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const pick = (arr, seed) => arr[hash(seed) % arr.length];
  const trainer = () => !!S().isAdmin;
  const dot = (t) => String(t == null ? "" : t).trim().replace(/\.+$/, "");   // a sentence put inside another, without its own full stop
  const MAX_LINES = 80;    // the most lines a call can have (worker.js refuses more than 90)
  const LINE_MAX = 600;    // the most characters in one line (worker.js cuts there)

  /* ---------- the case file: what the trainee has in front of them ---------- */
  // a payee's figures on file, or corrected (the updated bill / payoff): as js/ln-desk.js reckons them
  function figs(p, corrected){
    if(p.lien){ const amt = corrected || !p.onFile || p.onFile.amount == null ? p.amount : p.onFile.amount; return { charges: amt, pip: 0, health: 0, adj: 0, balance: amt }; }
    const o = !corrected && p.onFile ? Object.assign({ pip: p.pip, health: p.health, adj: p.adj }, p.onFile) : p;
    const lines = p.lines.concat(!corrected && p.onFile && p.onFile.extraLines ? p.onFile.extraLines : []);
    const ch = r2(lines.reduce((s, l) => s + l.amount, 0));
    return { charges: ch, pip: o.pip || 0, health: o.health || 0, adj: o.adj || 0, balance: r2(ch - (o.pip || 0) - (o.health || 0) - (o.adj || 0)) };
  }
  const isGov = (p) => !!(p && p.lien && /medicare|medicaid/i.test(p.type || ""));
  const isPlan = (p) => !!(p && p.lien && /health/i.test(p.type || "") && !isGov(p));
  const isFund = (p) => !!(p && /funding/i.test(p.type || ""));
  function own(){ try{ return window.LNDesk && LNDesk.caseOf ? LNDesk.caseOf() : null; }catch(e){ return null; } }
  function fileOf(c){
    const mine = own(), isOwn = !!(mine && mine.id === c.id);
    let approved = {};
    if(isOwn){ try{ approved = ((LNDesk.job().w || {}).got || {}).approved || {}; }catch(e){} }
    const rows = c.payees.map((p) => {
      const bal = figs(p, true).balance, filed = figs(p, false).balance, floor = p.reduce && p.reduce.floor != null ? p.reduce.floor : null;
      // the statement after the reductions: what billing agreed on the trainee's desk, else the figure billing accepts
      const want = bal <= 0 ? 0 : approved[p.id] != null ? approved[p.id] : floor != null && floor < bal ? floor : bal;
      return { p, bal, filed, floor, want };
    });
    const gross = r2(c.settlements.reduce((s, x) => s + x.amount, 0)), fee = r2(gross * rate(c.fee.pct)), costs = r2(c.costs.reduce((s, x) => s + x.amount, 0));
    const owed = r2(rows.reduce((s, x) => s + x.bal, 0)), paid = r2(rows.reduce((s, x) => s + x.want, 0));
    const cl = c.client, guardian = cl.guardian ? String(cl.guardian).split(" (")[0] : "";
    const med = rows.filter((x) => !x.p.lien);
    const prov = med.filter((x) => x.floor != null && x.bal > 0 && x.floor < x.bal).sort((a, b) => b.bal - a.bal)[0] || med.filter((x) => x.bal > 0).sort((a, b) => b.bal - a.bal)[0] || null;
    const lop = med.filter((x) => x.bal > 0 && /LOP/.test(x.p.type)).sort((a, b) => b.bal - a.bal)[0] || null;
    const outProv = med.find((x) => x.p.onFile && x.filed !== x.bal) || null;
    const find = (f) => rows.find((x) => f(x.p)) || null;
    const gov = find(isGov);
    // a minor's settlement: the court's approval, the guardian as payee and the restricted account (from the settlement letter)
    const court = (c.settlements.map((x) => x.note || "").join(" ").match(/approved it on (\d\d\/\d\d\/\d{4})/) || [])[1] || "";
    const minor = guardian ? { court, payee: `${guardian.toUpperCase()}, AS PARENT AND NATURAL GUARDIAN OF ${(cl.first + " " + cl.last).toUpperCase()}`,
      rule: `A minor's settlement: the court ${court ? `approved it on ${court}` : "must approve it"}; checks are made out to ${guardian}, as parent and natural guardian of ${cl.first} ${cl.last}, and ${cl.first}'s net goes into the restricted depository account the court's order names, not to ${guardian.split(" ")[0]}` } : null;
    const he = cl.he || "they", his = { he: "his", she: "her" }[he] || "their";
    const F0 = { c, own: isOwn, full: `${cl.first} ${cl.last}`, first: cl.first, last: cl.last, he, his, gHe: cl.guardianHe || "they", minor, guardian, guardianRole: guardian ? String(cl.guardian).replace(/^[^(]*\(?/, "").replace(/\)$/, "") : "",
      caller: guardian || `${cl.first} ${cl.last}`, dob: cl.dob || "", phone: cl.phone || "", email: cl.email || "", spouse: cl.spouse || "",
      dol: c.dol, caseNo: c.caseNo, cw: c.caseworx || "", facts: c.facts || "", injury: c.injury || "",
      gross, fee, pct: c.fee.pct, costs, rows, owed, paid, netBefore: r2(gross - fee - costs - owed), net: r2(gross - fee - costs - paid),
      sets: c.settlements, bi: c.settlements.find((s) => s.type === "BI") || c.settlements[0], um: c.settlements.find((s) => s.type === "UM") || null,
      pip: c.pip || null, prov, lop, outProv, fund: find(isFund), hp: find(isPlan), gov, medicare: gov && /medicare/i.test(gov.p.type) ? gov : null, medicaid: gov && /medicaid/i.test(gov.p.type) ? gov : null,
      challenges: c.challenges || [] };
    // 🇺🇸 Florida: a minor's net over $15,000 needs a guardianship of the property unless the court's order puts it in a
    // restricted depository account; funding advanced on a minor's claim needs the court's approval (a teaching note)
    if(minor && /florida/i.test((c.venue || {}).state || "") && F0.net > 15000)
      minor.fl = `Florida: ${cl.first}'s net (${money(F0.net)}) is over $15,000, so a guardianship of the property is required (Fla. Stat. § 744.301(2), § 744.387) unless the court's order directs the funds into a restricted depository account, as this order does: word the payee and the deposit exactly as the order directs${F0.fund ? `; ${F0.fund.p.name}'s pre-settlement funding on a minor's claim needed the court's approval: confirm the order approves it (or flag it to the attorney)` : ""}`;
    return F0;
  }
  // the file, as the AI reads it (and the trainee has it in CaseWorX). The case number only (never CaseWorX's MC id). The
  // defendant's insurer, claim and adjuster go only to the firm's own people and the adjuster: a plan, its vendor, a
  // billing office or a government payer isn't told them (worker.js labels the file "you know only your own account").
  const KNOWS_CARRIER = ["client", "accounting", "attorney", "adjuster"];
  function fileText(F, sit, who){
    // a file of its own (the course's VA file, File D): the client, and that file's facts only
    if(sit && sit.ownFile) return [`Client: ${F.full}. DOB ${F.dob}. Phone ${F.phone}.`, sit.extraFacts(F)].join("\n");
    const carrier = !who || KNOWS_CARRIER.includes(who.key);
    const L = [`Client: ${F.full}${F.guardian ? ` (a minor; ${F.guardian}, ${F.guardianRole}, acts for ${F.first})` : ""}${F.spouse ? `; spouse ${F.spouse} joins the release` : ""}. DOB ${F.dob}. Phone ${F.phone}.`,
      `Date of loss ${F.dol}. Firm case ${F.caseNo}. ${dot(F.facts)}. Injury: ${dot(F.injury)}.`,
      ...F.sets.map((s) => carrier ? `${s.type} settlement: ${s.carrier}, insured ${s.insured || "—"}, claim ${s.claimNo}, adjuster ${s.adjuster}, ${money(s.amount)}, settled ${s.date}.${s.note ? " " + dot(s.note) + "." : ""}`
        : `${s.type} settlement: ${money(s.amount)}, settled ${s.date}.`),
      `Gross settlement ${money(F.gross)}. Attorney fee ${F.pct} = ${money(F.fee)}. Case costs ${money(F.costs)} (${F.c.costs.map((k) => `${k.label} ${money(k.amount)}`).join("; ")}).`];
    if(F.pip) L.push(`PIP: ${F.pip.carrier}, limit ${money(F.pip.limit)}; paid ${money(F.pip.payments.reduce((s, x) => s + x.amount, 0))} in all (PIP log: ${F.pip.payments.map((x) => `${x.to} ${x.date} ${money(x.amount)}`).join("; ")}).`);
    F.rows.forEach((x) => { const p = x.p, fb = figs(p, true);
      L.push(`${p.lien ? "Lien" : "Provider"}: ${p.name} (${p.type})${p.dos ? `, DOS ${p.dos}` : ""}: ${p.lien ? `amount ${money(x.bal)}` : `charges ${money(fb.charges)}, PIP ${money(fb.pip)}, health ins. ${money(fb.health)}, adjustment ${money(fb.adj)}, balance ${money(x.bal)}`}` +
        (x.filed !== x.bal ? `; the ${p.lien ? "letter" : "bill"} on file${p.onFile && p.onFile.asOf ? ` (dated ${p.onFile.asOf})` : ""} shows ${money(x.filed)}` : "") + (p.plan ? `. Plan: ${dot(p.plan)}` : "") + "."); });
    L.push(`Total owed before reductions ${money(F.owed)}: net to the client before reductions ${money(F.netBefore)}; after the reductions ${money(F.net)}.`);
    if(F.minor) L.push(F.minor.rule + "." + (F.minor.fl ? " " + F.minor.fl + "." : ""));
    if(sit && sit.extraFacts) L.push(sit.extraFacts(F));
    return L.join("\n");
  }

  /* ---------- who's on the line ---------- */
  const PERSONA = {
    client: { icon: "🤝", kind: "Client", style: "Worried about money and about how long this is taking; not a legal expert. May get emotional, interrupt, or ask for a promise (an exact amount or date) or for advice. Calms down when things are explained in plain words and they know exactly what happens next." },
    billing: { icon: "🏥", kind: "Billing office", style: "A busy billing rep juggling calls and bound by office policy. Won't discuss the account until the caller identifies the patient (name, DOB, date of service or account) and the office has the HIPAA authorization, Letter of Representation or LOP on file. Reductions need a written request and a supervisor's approval; prefers to e-mail or fax anything official." },
    funding: { icon: "💵", kind: "Funding company", style: "A payoff specialist at a pre-settlement funding company: polite but contract-bound. The payoff is set by the funding agreement the client signed, grows over time and is never reduced; payoff letters are good through a stated date and go out by e-mail on request." },
    plan: { icon: "🩺", kind: "Health plan recovery", style: "A subrogation and recovery specialist for the health plan: firm and process-driven. Cites the plan's reimbursement and subrogation provisions, asks for the settlement amount, fees and costs, and moves only on documented justification; any reduction needs the plan's approval in writing." },
    vendor: { icon: "📑", kind: "Recovery vendor", style: "A recovery agent at the plan's third-party recovery vendor, paid on what it recovers: firm, quotes plan language (first-dollar reimbursement, no made-whole, no common fund) and says the full amount is due. Gives ground only to specific, documented reasons, and only with the plan's written approval." },
    bcrc: { icon: "🏛", kind: "Medicare BCRC", style: "A Medicare Benefits Coordination & Recovery Center representative: scripted and procedural. Reads verification questions (beneficiary name, Medicare number, date of birth, date of injury), won't discuss the case unless a Proof of Representation is on file, quotes the case ID, refers to the Medicare Secondary Payer Recovery Portal (MSPRP), and never negotiates on the phone: disputes, the settlement report, Final Demands, waivers and appeals are all in writing." },
    medicaid: { icon: "🏛", kind: "Medicaid TPL unit", style: "A caseworker in the state Medicaid Third Party Liability unit: procedural and statute-bound. Needs the Letter of Representation, explains the statutory lien and the state's formula, requires notice of the settlement before anything is disbursed, and sends the final lien amount in writing." },
    va: { icon: "🎖", kind: "VA Revenue Law Group", style: "A member of the VA Office of General Counsel's Revenue Law Group, which asserts the VA's claims for care of a veteran injured by a third party: polite and by the book. Needs the veteran's name, DOB, date of injury and the signed authorization. The first step is the Request for VA Billing form; the VA then sends a ledger of billed charges for injury-related care, normally within 60 days (don't follow up before then). The claim rests on the Federal Medical Care Recovery Act (42 U.S.C. § 2651) against the person at fault, and 38 U.S.C. § 1729 against insurers (auto, no-fault, workers' comp). Disputes go in writing to the Revenue Law Group contact named in the Notice of Claim; a compromise or waiver is a written request to the Revenue Law Group (the settlement, the coverage, the attorney's fees and costs, the other medical claims); the claim is paid at distribution." },
    adjuster: { icon: "🛡", kind: "BI / UM adjuster", style: "A busy liability (BI) or UM claims adjuster: professional and by company procedure. Wants the signed release, a W-9 and the lien and Medicare information before the check is issued; pushes the company's standard release and payee rules unless given a reason; won't commit to a date without the paperwork." },
    accounting: { icon: "🏦", kind: "Accounting", style: "The firm's Accounting Department, which runs the trust account: precise and careful. Won't cut a check until the settlement funds have cleared trust and it has the executed closing statement, the release and a current payoff or final letter for every payee; questions any figure that doesn't tie out." },
    attorney: { icon: "⚖️", kind: "Attorney", style: "The supervising attorney, between hearings: wants the bottom line first and exact numbers, impatient with rambling; makes the decisions and expects the specialist to flag what needs the attorney's call rather than promise anything." }
  };
  const REPS = ["Denise", "Marcus", "Tanya", "Luis", "Priya", "Grace", "Andre", "Kelly", "Ramon", "Joy", "Celeste", "Brandon"];
  const rep = (F, sit) => pick(REPS, sit.id + F.c.id);
  const firm = () => (window.LN_FIRM || {});
  const attorneyName = () => String(firm().attorney || "Elijah Thorne, Esq.").split(",")[0];

  const CATS = [
    { id: "client", icon: "🤝", label: "Client", sub: "Your client, worried about the money: plain words, no promises." },
    { id: "providers", icon: "🏥", label: "Providers & Lien Holders", sub: "Hospital and provider billing offices, and the funding company." },
    { id: "plans", icon: "🩺", label: "Health Plans", sub: "The plan's recovery unit and its recovery vendor (ERISA self-funded or insured)." },
    { id: "gov", icon: "🏛", label: "Medicare & Medicaid", sub: "Medicare's BCRC, the Medicaid recovery unit, the VA and TRICARE." },
    { id: "adjusters", icon: "🛡", label: "Adjusters (BI/UM)", sub: "The release, the settlement check and who it's payable to." },
    { id: "firm", icon: "🏦", label: "Accounting & Attorney", sub: "Inside the firm: the disbursement request and the attorney's bottom line." }
  ];
  const MODES = [
    { id: "guided", icon: "🧭", label: "Guided", sub: "Prompt cards", desc: "Your file and prompt cards stay beside the call: learn the pattern." },
    { id: "timed", icon: "⏱", label: "Timed", sub: "Unscripted", desc: "No prompts, a clock against a 5-minute target: the real thing." },
    { id: "twopart", icon: "🎯", label: "2-Part", sub: "Call + CaseWorX", desc: "The call, then Part 2: the Case Note and the e-mail confirming it in writing." }
  ];
  const MOODS = [["usual", "As usual"], ["cooperative", "😊 Cooperative"], ["rushed", "⏱ Rushed"], ["difficult", "😠 Difficult"]];
  const TARGET = 300;   // ⏱ the Timed mode's target, in seconds (sent to the grader, which weighs the time)
  const MISSED = 6;     // a skill that applies, scored below 6/10, is shown as missed (✗)

  /* ---------- the situations: who, the day that teaches it, and what the call is about ---------- */
  const m = money;
  // the lien a client call is about: one still owed after the reductions (a waived $0.00 lien isn't one to skip)
  const lienOf = (F) => { const ls = [F.hp, F.gov, F.fund].filter(Boolean); return ls.find((x) => x.want > 0) || ls[0]; };
  const VENDOR = "Corvus Recovery Services";   // the plan's recovery vendor (no relation to any funding company on a case)
  // the basis of a health plan's reduction, from the plan and its reduce.why: made-whole, a plan document that overrides
  // the common fund (McCutchen), a self-funded plan silent on it, or a fully insured plan's pro-rata share
  function basisOf(F){
    const p = F.hp.p, why = (p.reduce && p.reduce.why) || "", plan = p.plan || "";
    if(/made-whole/i.test(why)) return { key: "made-whole", text: /made-whole rule/i.test(why) ? dot(why) : `the made-whole rule: ${dot(why)}` };
    if(/^self-funded/i.test(plan)) return /overrid|exclud|doesn't apply|don't apply/i.test(plan + " " + why)
      ? { key: "override", text: "self-funded ERISA: the plan document controls, and this one overrides the common fund (McCutchen), so a hardship / limited-recovery request" }
      : { key: "self", text: "self-funded ERISA: the plan document controls; the common-fund (pro-rata) share applies unless the plan overrides it (McCutchen); otherwise a hardship / limited-recovery request" };
    return { key: "insured", text: `fully insured: state law, so its pro-rata share of the fee and costs, (fee + costs) ÷ gross: ${m(p.amount)} × (1 − (${m(F.fee)} + ${m(F.costs)}) ÷ ${m(F.gross)})` };
  }
  // the reason a provider's bill on file differs from the file: a line that doesn't belong, or payments not posted
  const badLine = (x) => x && x.p.onFile && x.p.onFile.extraLines ? x.p.onFile.extraLines[0] : null;
  const otherPatient = (l) => !!(l && /billed on .*account|another patient/i.test(l.desc));
  const NO_RED = "Reductions with justification", NO_HIPAA = "HIPAA, LOR & privacy";
  // what the client's case actually owes, for the plain-words explanation: an LOP only when one is on file
  const hasLop = (F) => F.rows.some((x) => !x.p.lien && /LOP/.test(x.p.type));
  const whatOwed = (F) => { const w = ["what a lien is"]; if(hasLop(F)) w.push("what an LOP (Letter of Protection) is"); if(F.hp) w.push("a health plan's right to be repaid"); if(F.gov) w.push(`${/medicare/i.test(F.gov.p.type) ? "Medicare's" : "Medicaid's"} right of recovery`); if(F.fund) w.push("why the funding company's payoff comes out of the settlement");
    return w.length > 1 ? w.slice(0, -1).join(", ") + " and " + w[w.length - 1] : w[0]; };
  const SITS = [
    // 🤝 the client
    { id: "c-liens", cat: "client", day: 1, who: "client", dir: "in", short: "Why do they get paid?", title: "“Why does everyone get paid before me?”", skip: [NO_RED],
      ctx: (F) => `${F.caller} calls: ${F.guardian ? F.first + "'s" : "the"} case may settle soon and ${F.guardian ? F.gHe : F.he} just learned the providers and lien holders are paid out of the settlement. ${F.caller.split(" ")[0]} wants to know why ${F.rows.filter((x) => x.bal > 0).slice(0, 3).map((x) => x.p.name).join(", ")} get paid "out of my money", and asks for a ballpark of what ${F.guardian ? F.first : F.he} will get.`,
      secret: (F) => `You are anxious about rent and bills. You will push for "just a ballpark" of your net; if the specialist gives you a number, you will hold them to it. You calm down once liens, the verification of every balance and the next steps are explained simply. Balances you might mention: ${F.rows.filter((x) => x.bal > 0).slice(0, 3).map((x) => `${x.p.name} ${m(x.bal)}`).join("; ")}.${F.minor ? ` You assume the money will come to you; you don't know a court has to approve a child's settlement.` : ""}`,
      aim: (F) => `Verify the caller before discussing anything; explain in plain words ${whatOwed(F)}; explain that every balance is being verified (the LV requests) and reductions will be requested; give no net figure or date the attorney hasn't approved${F.minor ? `; explain that a minor's settlement needs the court's approval and ${F.first}'s net goes into a restricted account, not to the guardian` : ""}; set the next step and note the call in CaseWorX.`,
      brief: (F) => [["Client", `${F.caller}${F.guardian ? ` (for ${F.full})` : ""} · DOB on file ${F.dob}`], ["Settlement", `${m(F.gross)} gross (not final until the release is signed)`], ["Owed on file", F.rows.filter((x) => x.bal > 0).map((x) => `${x.p.name} ${m(x.bal)}`).join(" · ")]],
      cards: (F) => ["Verify: full name, DOB and one more identifier", `${hasLop(F) ? "What a lien / an LOP is" : "What a lien is"}, in one plain sentence each`, "We verify every balance and ask for reductions", "No ballpark net: the attorney goes over the closing statement", "Next step + when you'll call back · note the call"] },
    { id: "c-plan", cat: "client", day: 2, who: "client", dir: "in", short: "Why repay my plan?", title: "“Why does my health plan want money back?”", need: (F) => !!F.hp, skip: [NO_RED],
      ctx: (F) => `${F.caller} received a letter from ${F.hp.p.name} claiming ${m(F.hp.filed)} from the settlement and is upset: "I pay my premiums, why do I have to pay them back?" ${F.caller.split(" ")[0]} also says the plan's agent asked for the settlement amount and the at-fault driver's insurance details.`,
      secret: (F) => `The plan: ${dot(F.hp.p.plan) || "a private health plan"}. You don't understand subrogation and feel cheated. You're tempted to call the plan yourself and tell them to go away, and you already gave them your claim number. Calm down only with a clear explanation and a plan.`,
      aim: () => `Verify the caller; explain subrogation in plain words (the plan paid accident bills and its contract gives it the right to be repaid from the settlement); explain that the firm checks the plan's claim and its terms and will ask for a reduction, with no amount promised; ask the client to send every plan letter to the firm and not to discuss the settlement or the defendant's insurance with the plan; promise no amount; next steps; note the file.`,
      brief: (F) => [["Health plan", `${F.hp.p.name} · ${m(F.hp.filed)} claimed`], ["Plan type", F.hp.p.plan || "—"], ["Settlement", m(F.gross)]],
      cards: () => ["Verify the caller first", "Subrogation in one plain sentence", "We check the plan's claim and ask for a reduction", "Send us every plan letter; don't discuss the settlement with the plan", "No promised amount · next step · note the call"] },
    { id: "c-skip", cat: "client", day: 4, who: "client", dir: "in", short: "Skip a lien?", title: "“Can we just not pay that lien?”",
      ctx: (F) => { const l = lienOf(F); return `${F.caller} has seen the numbers and asks the firm to leave ${l.p.name} (${m(l.bal)}) off the closing statement: "They can't really make me pay that. Just send me that money instead."`; },
      secret: (F) => { const l = lienOf(F); return `You will insist and suggest the firm "forget" about the lien, or pay you now and the lien later. Your lien: ${l.p.name}, ${l.p.type}.${l.p.plan || l.p.notice ? " " + dot(l.p.plan || l.p.notice) + "." : ""} You relent only if told plainly why the firm must protect it and what is being done to reduce it.`; },
      aim: (F) => { const l = lienOf(F); return `Explain plainly why ${l.p.name} must be paid from the settlement (${isFund(l.p) ? "the funding agreement the client signed" : isGov(l.p) ? "a statutory right of recovery" : "the plan's reimbursement right"}), that the firm is required to protect valid liens from the trust account before disbursing, what has been done to reduce it, and that the attorney decides any dispute; never agree to skip it or promise a figure; next steps; note the call.`; },
      brief: (F) => { const l = lienOf(F); return [["Lien", `${l.p.name} · ${l.p.type}`], ["Amount", `${m(l.bal)}${l.want < l.bal ? ` · reduction expected to ${m(l.want)}` : ""}`], ["Net to client", `${m(F.net)} after the reductions`]]; },
      cards: () => ["Verify the caller", "Acknowledge the frustration", "Why this lien is owed: contract, plan or statute", "The firm must protect valid liens before disbursing", "Reductions requested · the attorney decides disputes · note the call"] },
    { id: "c-statement", cat: "client", day: 5, who: "client", dir: "in", short: "The closing statement", title: "Walk me through the closing statement", skip: [NO_RED],
      ctx: (F) => `${F.caller} has the Closing Statement and wants it explained line by line before signing: the ${F.pct} fee of ${m(F.fee)}, the ${m(F.costs)} in costs, each bill and lien, and why the net is ${m(F.net)}.`,
      secret: (F) => `You'll question the fee ("that's a lot"), the costs ("I thought the firm paid those") and at least one bill. If any figure the specialist says doesn't match the statement (${m(F.gross)} gross, fee ${m(F.fee)}, costs ${m(F.costs)}, net ${m(F.net)}), you notice and ask.`,
      aim: (F) => `Verify the caller; walk the statement in order with the exact figures (gross ${m(F.gross)}, fee ${F.pct} ${m(F.fee)}, costs ${m(F.costs)}, each bill and lien as reduced, net ${m(F.net)}); explain the fee from the signed agreement and the costs as itemized advances; invite questions; explain it goes out for e-signature${F.spouse ? " for both spouses" : ""}${F.guardian ? " by the guardian" : ""}${F.minor ? `; the court approved the settlement${F.minor.court ? ` on ${F.minor.court}` : ""} and ${F.first}'s net goes into the restricted depository account` : ""}; no disbursement before it's signed and funds clear; note the call.`,
      brief: (F) => [["Gross", m(F.gross)], ["Fee", `${F.pct} · ${m(F.fee)}`], ["Costs", m(F.costs)], ...F.rows.filter((x) => x.bal > 0).map((x) => [x.p.name, x.want < x.bal ? `${m(x.want)} (from ${m(x.bal)})` : m(x.want)]), ["Net to client", m(F.net)]],
      cards: () => ["Verify the caller", "Gross → fee → costs → each bill and lien → net", "The fee: the signed contingency agreement", "Costs: advanced, itemized, receipted", "E-signature next · no check before it's signed and funds clear"] },
    { id: "c-check", cat: "client", day: 5, who: "client", dir: "in", short: "When's my check?", title: "“When do I get my check?”", skip: [NO_RED],
      ctx: (F) => F.minor ? `${F.caller} signed the release and asks when ${F.first}'s settlement money comes: "My cousin got his check in two days. When exactly does the money come, and can I pick it up?"`
        : `${F.caller} signed the release and wants ${F.his} money this week: "My cousin got his check in two days. When exactly do I get mine?"`,
      secret: (F) => F.minor ? `You hoped to use some of ${F.first}'s money for bills and want a date and a check in your name. You don't know the rules for a child's settlement: the court approved it${F.minor.court ? ` on ${F.minor.court}` : ""}, the checks are made out to you as parent and natural guardian, and ${F.first}'s net goes into a restricted depository account you can't simply draw on. Where things stand: the settlement check from ${F.bi.carrier} has not arrived yet${F.fund ? `, ${F.fund.p.name}'s payoff must be updated` : ""}, and the closing statement isn't signed.`
        : `You need the money for a car payment. You want an exact date and will try to get one ("just give me a day"). Where things stand: the settlement check from ${F.bi.carrier} has not arrived yet, ${F.fund ? `${F.fund.p.name}'s payoff must be updated, ` : ""}and the closing statement isn't signed.`,
      aim: (F) => `Verify the caller; explain the order plainly (the carrier's check arrives and clears the trust account, the final payoffs and lien letters come in, the ${F.minor ? "guardian" : "client"} signs the closing statement, Accounting disburses)${F.minor ? `; explain the minor's rules: the court's approval${F.minor.court ? ` (${F.minor.court})` : ""}, the payee is ${F.guardian} as parent and natural guardian of ${F.full}, and ${F.first}'s net goes into the restricted depository account the order names, so no money "this week" and none to spend` : ""}; give no exact date the firm can't control; say what the ${F.minor ? "guardian" : "client"} can do (sign promptly, send anything requested); set when you'll call with an update; note the call.`,
      brief: (F) => [["Settlement check", `${F.bi.carrier} · claim ${F.bi.claimNo} · ${m(F.bi.amount)} · not received yet`], ["Still to do", `Funds clear trust · final payoffs${F.fund ? ` (${F.fund.p.name})` : ""} · signed closing statement · disbursement`], ...(F.minor ? [["Minor's settlement", `Court approved ${F.minor.court || "—"} · payee: ${F.minor.payee} · net to a restricted depository account`]] : []), ["Net to client", m(F.net)]],
      cards: (F) => ["Verify the caller", F.minor ? "The steps, and a minor's rules: court order, guardian payee, restricted account" : "The steps before a check, in order", "No exact date you can't control", "What the client can do to help", "When you'll call back · note the call"] },
    // 🏥 providers and lien holders
    { id: "p-lv", cat: "providers", day: 1, who: "billing", dir: "out", short: "Verify a balance", title: "The balance verification (LV) call", need: (F) => !!F.prov, skip: [NO_RED],
      ctx: (F) => `You call ${F.prov.p.name}'s billing office to verify ${F.full}'s balance for DOS ${F.prov.p.dos}. The file shows charges of ${m(figs(F.prov.p, true).charges)}${F.prov.bal !== F.prov.filed ? `, and the bill on file shows a balance of ${m(F.prov.filed)}` : ""}.`,
      secret: (F) => `Your system shows: charges ${m(figs(F.prov.p, true).charges)}, PIP ${m(figs(F.prov.p, true).pip)}, health insurance ${m(figs(F.prov.p, true).health)}, adjustments ${m(figs(F.prov.p, true).adj)}, balance ${m(F.prov.bal)}. You won't give anything until the caller names the patient, DOB and DOS and confirms the firm's LOR/HIPAA is on file (it is, received last month). You'll e-mail an itemized ledger only if asked.`,
      aim: (F) => `Identify the firm, the client (name, DOB), DOS and account; confirm the LOR / HIPAA is on file; get the current balance and how it breaks down (charges, PIP, health payments, adjustments: ${m(F.prov.bal)}); ask for the itemized statement or ledger by e-mail; note the rep's name, the date and the figures in CaseWorX.`,
      brief: (F) => [["Provider", `${F.prov.p.name} · ${F.prov.p.type}`], ["DOS", F.prov.p.dos], ["Client", `${F.full} · DOB ${F.dob}`], ["Charges", m(figs(F.prov.p, true).charges)], ["Firm", `${firm().name || "LSH Law Firm"} · ${firm().phone || ""}`]],
      cards: () => ["Firm, client name, DOB, DOS / account", "LOR and HIPAA on file?", "Balance and its breakdown", "Itemized ledger by e-mail", "Rep's name + figures into a Case Note"] },
    { id: "p-pip", cat: "providers", day: 2, who: "billing", dir: "out", short: "Balance doesn't match", title: "The balance doesn't match the file", need: (F) => !!F.outProv, skip: [NO_RED],
      ctx: (F) => `${F.outProv.p.name}'s bill on file${F.outProv.p.onFile.asOf ? ` (${F.outProv.p.onFile.asOf})` : ""} shows ${m(F.outProv.filed)} owed, but the file says ${m(F.outProv.bal)}. You call billing to square it.${!badLine(F.outProv) && F.pip ? ` The PIP log shows ${m(F.pip.payments.filter((x) => x.to === F.outProv.p.name).reduce((s, x) => s + x.amount, 0))} paid to them.` : ""}`,
      secret: (F) => { const l = badLine(F.outProv);
        if(l) return `Your ledger still shows ${m(F.outProv.filed)}: it includes ${l.date} ${l.code} "${l.desc}" ${m(l.amount)}. You'll insist the bill is right until the caller names that line (date, code or amount) and why it doesn't belong; then you look again, ${otherPatient(l) ? "see it is another patient's visit posted to this account (a privacy problem you take seriously: you remove it and won't discuss the other patient)" : "agree it doesn't belong"}, take it off, and agree the balance is ${m(F.outProv.bal)}. Send an updated ledger only if asked.`;
        if(F.outProv.filed < F.outProv.bal) return `Your ledger shows ${m(F.outProv.filed)}, less than the firm's file: it posts ${m(r2(F.outProv.bal - F.outProv.filed))} more in ${F.pip ? "PIP payments than the carrier's PIP log shows (a payment keyed wrong)" : "payments than were really made"}. You think your lower figure is right ("it's in the patient's favor, so what's the problem?") until the caller walks the ${F.pip ? "PIP payments by date and amount" : "payments by date and amount"}; then you find the mis-posting, correct it, and agree the balance is ${m(F.outProv.bal)}. Send an updated ledger only if asked.`;
        return `Your ledger still shows ${m(F.outProv.filed)}. You'll insist it's right until the caller gives specifics (${F.pip ? "the PIP payments by date and amount" : "the payments or adjustments posted since"}); then you look again, find the posting, and agree the balance is ${m(F.outProv.bal)}. Send an updated ledger only if asked.`; },
      aim: (F) => { const l = badLine(F.outProv);
        if(l) return `Identify the account (client, DOB, DOS); point to the exact difference (${m(F.outProv.filed)} vs ${m(F.outProv.bal)}) and name the line that doesn't belong (${l.date}, ${l.code}, ${m(l.amount)}: ${l.desc}) and why${otherPatient(l) ? "; flag it as another patient's record (a HIPAA problem): ask that it be removed and say nothing more about that patient" : ""}; get the corrected balance confirmed and an updated, itemized ledger by e-mail; never accept a figure that doesn't reconcile; note the call.`;
        return `Identify the account (client, DOB, DOS); point to the exact difference (${m(F.outProv.filed)} vs ${m(F.outProv.bal)}) and its source${F.pip ? " (the PIP log's payments, by date and amount)" : " (the payments and adjustments posted)"}${F.outProv.filed < F.outProv.bal ? `; the bill shows less than the file, so explain the ledger over-posts ${m(r2(F.outProv.bal - F.outProv.filed))} and get it corrected even though the balance goes up (the firm pays only a figure that reconciles)` : ""}; get the corrected balance confirmed and an updated, itemized ledger by e-mail; never accept a figure that doesn't reconcile; note the call.`; },
      brief: (F) => { const l = badLine(F.outProv);
        return [["Provider", F.outProv.p.name], ["Bill on file", `${m(F.outProv.filed)}${F.outProv.p.onFile.asOf ? ` · ${F.outProv.p.onFile.asOf}` : ""}`], [l ? "The file (the treatment on record)" : F.pip ? "File / PIP log" : "The file", m(F.outProv.bal)],
          ...(!l && F.pip ? [["PIP log", F.pip.payments.filter((x) => x.to === F.outProv.p.name).map((x) => `${x.date} ${m(x.amount)}`).join(" · ") || "—"]] : [])]; },
      cards: (F) => ["Identify the account", "Name the exact difference", badLine(F.outProv) ? "Name the line that doesn't belong, and why" : "Walk the payments by date and amount", "Corrected balance + updated ledger in writing", "Note the call"] },
    { id: "p-collections", cat: "providers", day: 1, who: "billing", dir: "in", short: "Collections threat", title: "“We're sending it to collections”", need: (F) => !!(F.lop || F.prov), skip: [NO_RED],
      ctx: (F) => { const x = F.lop || F.prov; return `${x.p.name}'s billing office calls: ${F.full}'s ${m(x.bal)} balance has been open for months and they say it goes to collections and the credit bureaus at the end of the week unless it's paid.`; },
      secret: (F) => { const x = F.lop || F.prov; return `${/LOP/.test(x.p.type) ? "An LOP from the firm is on file, but you haven't checked." : "You don't know the case is pending."} You'll agree to put the account on hold for 90 days only if the firm confirms representation, that the case is pending${/LOP/.test(x.p.type) ? " and the LOP" : ""}, and sends it in writing today. You also want a payment date, which the specialist shouldn't give.`; },
      aim: (F) => { const x = F.lop || F.prov; return `Verify who is calling and the account; confirm the firm represents ${F.full} and the claim is pending${/LOP/.test(x.p.type) ? " under the LOP on file" : ""}; ask them to hold the account (no collections or credit reporting) and confirm the hold in writing; send the LOR/LOP; ask for the itemized balance (${m(x.bal)}); give no payment date or amount; note the call.`; },
      brief: (F) => { const x = F.lop || F.prov; return [["Provider", `${x.p.name} · ${x.p.type}`], ["Balance", m(x.bal)], ["Case", `Pending · settled ${F.bi.date} (not disbursed)`]]; },
      cards: () => ["Who's calling? The account?", "We represent the client; the claim is pending", "Ask for a hold: no collections, no credit report", "The hold confirmed in writing · send the LOR/LOP", "No payment date · note the call"] },
    { id: "p-reduce", cat: "providers", day: 4, who: "billing", dir: "out", short: "Ask for a reduction", title: "The reduction request call", need: (F) => !!(F.prov && F.prov.floor != null && F.prov.floor < F.prov.bal),
      ctx: (F) => `You call ${F.prov.p.name} to ask for a reduction of ${F.full}'s ${m(F.prov.bal)} balance. The settlement is ${m(F.gross)} gross; the bills and liens total ${m(F.owed)}.`,
      secret: (F) => `The least your supervisor will approve is ${m(F.prov.floor)} (don't say so). Open by saying the office doesn't reduce, then offer 10% off if pressed; move toward ${m(F.prov.floor)} only for concrete reasons (limited policy, total bills against the settlement, fees and costs, the client's hardship). Any agreement must be confirmed by e-mail and paid within 30 days.`,
      aim: (F) => `Reach someone who can approve reductions; identify the account; confirm the balance (${m(F.prov.bal)}); ask for a specific reduction with reasons (a ${m(F.gross)} recovery against ${m(F.owed)} in bills and liens, the fee and costs, the client's net); counter if needed; get the agreed amount and payment terms in writing; promise no payment date the firm can't keep; note it.`,
      brief: (F) => [["Provider", `${F.prov.p.name} · balance ${m(F.prov.bal)}`], ["Settlement", `${m(F.gross)} · fee ${m(F.fee)} · costs ${m(F.costs)}`], ["All bills & liens", m(F.owed)], ["Net before reductions", m(F.netBefore)]],
      cards: () => ["Someone who can approve?", "Confirm the balance", "Ask for a number, with reasons", "Counter; don't take the first no", "The agreement in writing · note it"] },
    { id: "p-payoff", cat: "providers", day: 4, who: "funding", dir: "out", short: "Expired payoff", title: "The payoff letter expired", need: (F) => !!F.fund,
      ctx: (F) => `${F.fund.p.name}'s payoff on file (${m(F.fund.filed)}${F.fund.p.onFile && F.fund.p.onFile.asOf ? `, good through ${F.fund.p.onFile.asOf}` : ""}) has expired. You call for the current payoff before the closing statement.`,
      secret: (F) => `Today's payoff is ${m(F.fund.bal)}; it goes up again at the start of next month. The agreement is contractual: you never reduce. You'll e-mail an updated payoff letter good through the end of the month, with wire instructions, if asked; you need the client's name and DOB and the firm's authorization on file first.`,
      aim: (F) => `Identify the client and the advance; get the current payoff (${m(F.fund.bal)}), its good-through date and how it grows after that; ask for the payoff letter by e-mail with payment instructions; understand that the contractual payoff won't reduce (ask once, politely)${F.minor ? "; as it was advanced on a minor's claim, confirm the court approved it (or flag it to the attorney)" : ""}; note it and update the net sheet.`,
      brief: (F) => [["Funding company", F.fund.p.name], ["Payoff on file", `${m(F.fund.filed)}${F.fund.p.onFile && F.fund.p.onFile.asOf ? ` · good through ${F.fund.p.onFile.asOf}` : ""}`], ["Advance", F.fund.p.notice || "—"]],
      cards: () => ["Client name, DOB, the advance", "Today's payoff + good-through date", "What happens after that date", "The payoff letter by e-mail", "Update the net sheet · note it"] },
    // 🩺 health plans
    { id: "h-type", cat: "plans", day: 3, who: "plan", dir: "out", short: "Self-funded or insured?", title: "Self-funded ERISA or fully insured?", need: (F) => !!F.hp, skip: [NO_RED],
      ctx: (F) => `You call ${F.hp.p.name} about its ${m(F.hp.filed)} lien on ${F.full}'s recovery. You need to know whether the plan is self-funded ERISA or fully insured, and get the plan documents.`,
      secret: (F) => `The truth: ${dot(F.hp.p.plan) || "a fully insured plan"}. ${/individual/i.test(F.hp.p.plan || "") ? `At first you only say "it's one of our policies". If asked, it is an individual policy the member bought, not an employer group plan, so ERISA doesn't apply: it's fully insured, and state insurance law governs. Answer "individual or employer plan, self-funded or fully insured?" truthfully only if asked that directly.` : `At first you only say "it's an employer plan governed by ERISA" (insured employer plans are too). Answer "self-funded or fully insured?" truthfully only if asked that directly.`} Send the Summary Plan Description and the plan document only on a written request with the HIPAA authorization.`,
      aim: () => "Identify the member and the lien; ask directly whether the plan is self-funded or fully insured (and who the sponsor and administrator are); ask for the Summary Plan Description, the plan document (and Form 5500) in writing; share no settlement details yet beyond what's needed; note it, because it decides whether state law and the common-fund reduction apply.",
      brief: (F) => [["Plan", F.hp.p.name], ["Lien", m(F.hp.filed)], ["Member", `${F.full} · DOB ${F.dob}`]],
      cards: () => ["Member, DOB, DOL, the lien", "Self-funded or fully insured? Sponsor? Administrator?", "SPD + plan document (+ 5500) in writing", "Share only what they need", "Note it: it decides the reduction rules"] },
    { id: "h-itemize", cat: "plans", day: 2, who: "plan", dir: "out", short: "Audit the itemization", title: "Is every charge accident-related?", need: (F) => !!F.hp,
      ctx: (F) => `${F.hp.p.name} claims ${m(F.hp.filed)}. You call to get the itemization and dispute anything not related to the ${F.dol} accident.`,
      secret: (F) => { const ex = F.hp.p.onFile && F.hp.p.onFile.extra; return ex ? `Your itemization includes ${ex.map((x) => `${x.date} ${x.desc} ${m(x.amount)}`).join("; ")}. You'll remove it only if the caller identifies it and explains why it's unrelated, and then the lien is ${m(F.hp.bal)}; you'll send an updated itemization in writing.` : `Every claim on your itemization relates to the accident; the lien stands at ${m(F.hp.bal)}. You'll e-mail the itemized claims (dates, providers, diagnosis codes, amounts) if asked.`; },
      aim: (F) => `Get the itemized claims (dates, providers, codes, amounts) in writing; compare each to the accident and the treatment on file; dispute any unrelated charge with the reason; get the corrected lien (${m(F.hp.bal)}) confirmed in writing; note it.`,
      brief: (F) => [["Plan", F.hp.p.name], ["Lien claimed", m(F.hp.filed)], ["DOL", F.dol], ["Injury", F.injury], ["Treatment on file", F.rows.filter((x) => !x.p.lien).map((x) => x.p.name).join(" · ")]],
      cards: () => ["Ask for the itemized claims", "Check each against the accident", "Dispute the unrelated, with reasons", "The corrected amount in writing", "Note it"] },
    { id: "h-common", cat: "plans", day: 3, who: "plan", dir: "out", short: "Common-fund reduction", title: "Ask for the pro-rata (common-fund) reduction", need: (F) => !!(F.hp && F.hp.floor != null),
      ctx: (F) => { const k = basisOf(F).key; return `You call ${F.hp.p.name} to ask for a reduction of its ${m(F.hp.bal)} lien ${k === "override" ? "on hardship / limited-recovery grounds (its plan document overrides the common fund, so it owes no share of the procurement costs)" : k === "made-whole" ? "under the made-whole rule (the client wasn't fully compensated)" : "for its share of the procurement costs"}: the fee is ${F.pct} (${m(F.fee)}) and costs are ${m(F.costs)} on a ${m(F.gross)} recovery.`; },
      secret: (F) => `The plan: ${dot(F.hp.p.plan)}. The most you will approve: ${m(F.hp.floor)} (${dot(F.hp.p.reduce.why)}). Start by asking for the full amount; give the reduction only when the caller explains the basis that fits this plan (${basisOf(F).text}) and gives the fee and costs. Confirm it in writing only if asked.`,
      aim: (F) => `Ask for a reduction on the basis that fits the plan (${basisOf(F).text}); give the fee, costs and gross; propose a figure; get the agreed final lien (${m(F.hp.floor)}) in writing; note it.`,
      brief: (F) => [["Plan", `${F.hp.p.name} · ${m(F.hp.bal)}`], ["Plan type", F.hp.p.plan || "—"], ["Fee / costs / gross", `${m(F.fee)} · ${m(F.costs)} · ${m(F.gross)}`]],
      cards: () => ["Which rule applies: the plan document, state law, made-whole?", "Give fee, costs, gross", "Propose a figure, with the math", "The final lien in writing", "Note it"] },
    { id: "h-vendor", cat: "plans", day: 4, who: "vendor", dir: "in", short: "Vendor wants it all", title: "The recovery vendor wants every dollar", need: (F) => !!F.hp,
      ctx: (F) => `A recovery agent calls for ${F.hp.p.name}: they've heard the case settled for ${m(F.gross)} and want the full ${m(F.hp.filed)} wired this week, "per the plan's first-dollar reimbursement clause."`,
      secret: (F) => `You work for "${VENDOR}" on the plan's behalf. You know the plan's lien and that the case settled; you don't know who the defendant's insurer is or its policy limits. You'll quote the plan language and say "the plan doesn't reduce". You'll consider ${m(F.hp.floor != null ? F.hp.floor : F.hp.bal)} only after a written reduction request with the settlement breakdown, and only with the plan's approval. You also ask for the defendant's insurer and policy limits (the specialist shouldn't give them).`,
      aim: (F) => `Verify who they are and that they act for the plan (ask for the authorization in writing); share only what's needed (no defendant's insurance details); ask for the plan language and itemization in writing; explain the reduction request (limited recovery, fees ${m(F.fee)} and costs ${m(F.costs)}) and that it goes in writing; agree to nothing on the phone and make no payment promise; route to the attorney; note it.`,
      brief: (F) => [["Plan", `${F.hp.p.name} · ${m(F.hp.filed)}`], ["Plan type", F.hp.p.plan || "—"], ["Settlement", m(F.gross)]],
      cards: () => ["Who are you, for whom? Authorization?", "Share only what's needed", "Plan language + itemization in writing", "The reduction request goes in writing", "No promise · attorney · note it"] },
    // 🏛 Medicare, Medicaid, the VA
    { id: "g-cpl", cat: "gov", day: 3, who: "bcrc", dir: "out", short: "CPL → Final Demand", title: "The Conditional Payment Letter and the Final Demand", need: (F) => !!F.medicare,
      ctx: (F) => `You call Medicare's BCRC about ${F.full}'s conditional payments: the Conditional Payment Letter on file${F.medicare.p.onFile && F.medicare.p.onFile.asOf ? ` (${F.medicare.p.onFile.asOf})` : ""} claims ${m(F.medicare.filed)}. The case settled on ${F.bi.date} for ${m(F.gross)}.`,
      secret: (F) => { const ex = F.medicare.p.onFile && F.medicare.p.onFile.extra; return `Proof of Representation is on file. Follow the script: verify the beneficiary (name, Medicare number or SSN, DOB, date of injury) before anything. You can't remove a charge on the phone: a dispute of unrelated claims${ex ? ` (${ex.map((x) => `${x.desc} ${m(x.amount)}`).join("; ")})` : ""} goes in writing or on the MSPRP; the settlement must be reported (date, gross, fees, costs) to get the Final Demand, which issues in about 30 days, then the related total is ${m(F.medicare.bal)} before Medicare's procurement-cost reduction.`; },
      aim: (F) => `Verify the beneficiary; confirm the Proof of Representation is on file; identify any unrelated charge and learn how to dispute it (in writing / MSPRP); report the settlement (${F.bi.date}, ${m(F.gross)}, fee ${m(F.fee)}, costs ${m(F.costs)}) and request the Final Demand; get the case ID, timelines and the rep's name; no payment before the Final Demand; note it.`,
      brief: (F) => [["Beneficiary", `${F.full} · DOB ${F.dob}`], ["CPL on file", m(F.medicare.filed)], ["Related (file)", m(F.medicare.bal)], ["Settlement", `${F.bi.date} · ${m(F.gross)} · fee ${m(F.fee)} · costs ${m(F.costs)}`]],
      cards: () => ["Verify the beneficiary · POR on file?", "Unrelated charges: dispute in writing / MSPRP", "Report the settlement: date, gross, fees, costs", "Request the Final Demand · case ID · timeline", "Rep's name · note it"] },
    { id: "g-procure", cat: "gov", day: 3, who: "bcrc", dir: "out", short: "Procurement costs", title: "Medicare's procurement-cost reduction", need: (F) => !!F.medicare,
      ctx: (F) => `The client asks why Medicare's demand is so high. You call Medicare's BCRC (the Benefits Coordination & Recovery Center, which handles a beneficiary's personal injury recovery) to confirm how the Final Demand will take off Medicare's share of the procurement costs, and what can be done beyond that.`,
      secret: (F) => `The formula is fixed: (fees + costs) ÷ gross, off the related conditional payments. Here: (${m(F.fee)} + ${m(F.costs)}) ÷ ${m(F.gross)} off ${m(F.medicare.bal)} = ${m(F.medicare.floor)} with the share rounded to a percentage with two decimals, ${m(r2(F.medicare.bal * (1 - (F.fee + F.costs) / F.gross)))} unrounded: accept either, the difference is rounding. You won't negotiate it. Beyond it there is only a waiver (financial hardship, through a written request) or a compromise, both in writing, and an appeal of the demand; payment is due within 60 days of the Final Demand or interest accrues.`,
      aim: (F) => `Verify; confirm the formula with this case's figures ((${m(F.fee)} + ${m(F.costs)}) ÷ ${m(F.gross)} off ${m(F.medicare.bal)} = ${m(F.medicare.floor)}, or ${m(r2(F.medicare.bal * (1 - (F.fee + F.costs) / F.gross)))} with the share unrounded: either is right); ask what's possible beyond it (waiver, compromise, appeal, all in writing, through the attorney); get the payment deadline; promise the client nothing; note it.`,
      brief: (F) => [["Related payments", m(F.medicare.bal)], ["Fee / costs / gross", `${m(F.fee)} · ${m(F.costs)} · ${m(F.gross)}`], ["Plan", F.medicare.p.plan || "Medicare"]],
      cards: () => ["Verify", "(fees + costs) ÷ gross, off the related total", "Do the math with the file's figures", "Waiver / compromise / appeal: in writing, via the attorney", "Payment deadline · note it"] },
    { id: "g-medicaid", cat: "gov", day: 3, who: "medicaid", dir: "out", short: "Medicaid lien", title: "The Medicaid lien amount and notice", need: (F) => !!F.medicaid,
      ctx: (F) => `You call ${F.medicaid.p.name} about its ${m(F.medicaid.bal)} lien on ${F.full}'s ${m(F.gross)} settlement, to confirm the amount, the state's formula and what notice it needs before disbursement.`,
      secret: (F) => `The lien is statutory: ${dot(F.medicaid.p.plan)}. The formula's cap is more than Medicaid paid, so it's paid in full: ${m(F.medicaid.bal)}; you don't take a one-third reduction. You need the Letter of Representation (on file) and written notice of the settlement (amount, fees, costs) before anything is paid, and you'll send the final lien letter in writing.`,
      aim: (F) => `Identify the recipient and the case; confirm the LOR is on file; confirm the lien (${m(F.medicaid.bal)}) and work the state formula with the file's figures; give written notice of the settlement; request the final lien letter and payment instructions in writing; no reduction promised; note it.`,
      brief: (F) => [["Recipient", `${F.full} · DOB ${F.dob}${F.guardian ? ` · guardian ${F.guardian}` : ""}`], ["Lien", m(F.medicaid.bal)], ["Settlement", `${m(F.gross)} · fee ${m(F.fee)} · costs ${m(F.costs)}`]],
      cards: () => ["Identify the recipient · LOR on file?", "The lien and the state formula", "Written notice of the settlement", "Final lien letter + instructions in writing", "Note it"] },
    { id: "g-va", cat: "gov", day: 3, who: "va", dir: "out", short: "VA & TRICARE", title: "The VA's claim (and TRICARE)", need: (F) => F.c.id === VA_CASE, ownFile: true,
      extraFacts: (F) => `File D, the course's VA file: a separate file of ${F.full}'s, with its own claim and its own figures (none of the Lien Desk case's settlement, bills, liens or net belong to it). ${F.full} is a veteran. After the accident ${F.first} was taken to the VA Medical Center and followed up at a VA clinic. No Notice of Claim or VA billing is on file yet.`,
      ctx: (F) => `File D, the course's VA practice file: a separate file of ${F.full}'s with its own figures, used by this call and the Day 3 Knowledge Check (not your Lien Desk case, and not the VA & TRICARE Letters job): ${F.first}, a veteran, was taken to the VA Medical Center after the accident and followed up at a VA clinic. Nothing from the VA is on file. You call the VA Office of General Counsel's Revenue Law Group.`,
      secret: () => `No Notice of Claim has gone out yet. The first step is the Request for VA Billing form (the firm's notice of the claim): once it's in, the VA sends a ledger of billed charges for injury-related care, normally within 60 days, and you won't commit to sooner. Your records show an ER visit and two clinic follow-ups, about $6,842.00 billed; one follow-up, a routine diabetes check ($310.00), isn't related to the accident. You need the signed authorization, name, DOB and date of injury. Disputes go in writing to the Revenue Law Group contact named in the Notice of Claim; a compromise or waiver is a written request to the Revenue Law Group with the settlement amount, the coverage, the attorney's fees and costs and the other medical claims, through the attorney; nothing is promised on the phone; the claim is paid at distribution, and a release from the veteran doesn't end it. The claim rests on 42 U.S.C. § 2651 (the Federal Medical Care Recovery Act) against the person at fault and 38 U.S.C. § 1729 against insurers. If asked about TRICARE: a different program; its contractor needs the DD Form 2527.`,
      aim: () => "Identify the veteran and the injury; submit the Request for VA Billing (the notice of the claim) and ask what the VA needs with it; get the ledger of billed charges in writing (about 60 days: don't chase it sooner); flag unrelated care (the diabetes check) for a written dispute; ask how a compromise or waiver is requested (in writing to the Revenue Law Group, through the attorney) and promise none; know the claim is paid at distribution, with the final amount confirmed first; note it (and know TRICARE starts with the DD 2527).",
      brief: (F) => [["Veteran", `${F.full} · DOB ${F.dob}`], ["File", "File D: a separate VA practice file, its own figures"], ["On file", "VA ER visit and clinic follow-ups · nothing from the VA yet"]],
      cards: () => ["The Revenue Law Group · the veteran and the injury", "Request for VA Billing first", "The billing ledger in writing (~60 days)", "Unrelated care? Compromise / waiver: in writing, via the attorney", "Paid at distribution · note it"] },
    { id: "a-medicare", cat: "adjusters", day: 3, who: "adjuster", dir: "in", short: "Medicare status", title: "“Is your client a Medicare beneficiary?”", skip: [NO_RED],
      ctx: (F) => `${F.bi.adjuster}, the adjuster for ${F.bi.carrier} (claim ${F.bi.claimNo}), calls: before the ${m(F.bi.amount)} settlement can be paid they must report it to Medicare and need to know if ${F.full} is a Medicare beneficiary.`,
      secret: (F) => `Company procedure: you must query Medicare (Section 111 reporting) and you want the client's SSN or Medicare number read to you on the phone right now, and you ask what Medicare has paid. You'll accept the identifiers on the company's secure form instead if the specialist offers it, and you're satisfied once you know the Medicare status and that the firm is resolving any Medicare claim.`,
      aim: (F) => `Verify the adjuster and claim; give the Medicare status${F.medicare ? " (yes: a Medicare beneficiary, with a conditional payment claim the firm is resolving with the BCRC)" : ""} only as needed, and send identifiers by the secure form, not over the phone; share no more about the liens than necessary; get their Section 111 requirements and timing in writing; note it.`,
      brief: (F) => [["Adjuster", `${F.bi.adjuster} · ${F.bi.carrier}`], ["Claim", `${F.bi.claimNo} · ${m(F.bi.amount)}`], ["Government lien", F.gov ? `${F.gov.p.name} · ${m(F.gov.bal)}` : "None on file"]],
      cards: () => ["Verify the adjuster and the claim", "Identifiers by the secure form, not the phone", "Share only what's needed", "Medicare status only: the firm resolves Medicare's claim", "Requirements in writing · note it"] },
    // 🛡 the adjusters
    { id: "a-release", cat: "adjusters", day: 4, who: "adjuster", dir: "in", short: "Release language", title: "“Just sign our standard release”", skip: [NO_RED],
      ctx: (F) => `${F.bi.adjuster} at ${F.bi.carrier} calls about the release for the ${m(F.bi.amount)} settlement: it has the company's standard language (the client indemnifies the insured against all liens, a Medicare set-aside clause and a confidentiality clause) and they want it signed this week.`,
      secret: () => "You say the language is standard and non-negotiable, and that the check is held until it's signed. You'll accept the firm's requested changes if the attorney sends them in writing, and you'll send a revised draft by e-mail.",
      aim: () => "Verify the adjuster and claim; agree to nothing about the language yourself; note each clause they raise (indemnity for liens, Medicare set-aside, confidentiality) and route the release to the attorney; ask for the release by e-mail and any revised draft in writing; ask what they need to issue the check (W-9, signed release) and their timeline; note it.",
      brief: (F) => [["Adjuster", `${F.bi.adjuster} · ${F.bi.carrier}`], ["Claim", `${F.bi.claimNo} · ${m(F.bi.amount)} · ${F.bi.date}`], ["Signs the release", `${F.guardian ? F.guardian + " (guardian)" : F.full}${F.spouse ? " and " + F.spouse : ""}`]],
      cards: () => ["Verify the adjuster and claim", "Note each clause; agree to none", "The attorney reviews the release", "Draft + revisions in writing", "What they need for the check · note it"] },
    { id: "a-payees", cat: "adjusters", day: 5, who: "adjuster", dir: "out", short: "Check payees", title: "Who's on the settlement check?", skip: [NO_RED],
      ctx: (F) => { const l = lienOf(F); return `${F.bi.carrier}'s check issuance letter says the ${m(F.bi.amount)} check will be payable to ${F.full}, ${firm().name || "the firm"} AND ${l.p.name}. You call ${F.bi.adjuster} to get it reissued payable to the firm's trust account and ${F.minor ? `${F.guardian}, as parent and natural guardian of ${F.full} (a minor's settlement the court approved${F.minor.court ? ` on ${F.minor.court}` : ""})` : "the client"}.`; },
      secret: (F) => { const l = lienOf(F); return `Company rule: any lien holder you were told about goes on the check. You'll take ${l.p.name} off only with the firm's written assurance (an attorney letter / hold-harmless) that it will be paid from trust, and you need a W-9. You'll void and reissue within 5 business days of getting it.${F.minor ? ` As it's a minor's settlement you also want the court's order approving it, and the payee written exactly as the order names the guardian.` : ""}`; },
      aim: (F) => { const l = lienOf(F); return `Verify the claim; explain that a lien holder on the check stalls the whole disbursement and that the firm pays ${l.p.name} from trust under the closing statement; ask for the check payable to the trust account and ${F.minor ? `${F.minor.payee} (the minor's payee, as the court's order names it; the minor's net then goes to the restricted depository account the order names), and send the order approving the settlement${F.minor.fl ? " (Florida: over $15,000 needs a guardianship of the property unless the order directs a restricted depository account, so the payee is worded exactly as the order directs)" : ""}` : "the client"}; offer the attorney's written assurance and the W-9; get the reissue timeline and confirmation in writing; note it.`; },
      brief: (F) => { const l = lienOf(F); return [["Adjuster", `${F.bi.adjuster} · ${F.bi.carrier}`], ["Claim", `${F.bi.claimNo} · ${m(F.bi.amount)}`], ["Lien on the check", `${l.p.name} · ${m(l.bal)}`]]; },
      cards: () => ["Verify the claim", "Why a co-payee stalls disbursement", "Ask for: trust account + client", "Offer the attorney's assurance + W-9", "Reissue date in writing · note it"] },
    { id: "a-delay", cat: "adjusters", day: 5, who: "adjuster", dir: "out", short: "Where's the check?", title: "Where's the settlement check?", skip: [NO_RED],
      ctx: (F) => `${F.full}'s signed release went back to ${F.bi.carrier} three weeks ago, and the ${m(F.bi.amount)} check hasn't arrived. You call ${F.bi.adjuster}.`,
      secret: () => "The check was approved but hasn't been issued: the W-9 on file is unsigned and the payee address is the firm's old suite number. Say \"it's processing\" first; give the real reasons only to specific questions. You'll issue within 3 business days by overnight mail once you have a signed W-9 and the address confirmed, and e-mail the check number then.",
      aim: (F) => `Verify the claim (${F.bi.claimNo}); ask specific questions (issued? date, check number, amount, payees, address, mailed how?); find and fix what's holding it (W-9, address); get a firm issue date and the check details in writing; ask for overnight delivery; tell the client nothing you can't confirm; note it with a follow-up date.`,
      brief: (F) => [["Adjuster", `${F.bi.adjuster} · ${F.bi.carrier}`], ["Claim", `${F.bi.claimNo} · ${m(F.bi.amount)}`], ["Release", "Signed and returned three weeks ago"], ["Firm", `${firm().address || ""}`]],
      cards: () => ["Verify the claim", "Issued? Date, number, payees, address", "What's holding it? Fix it now", "Issue date + check details in writing", "Follow-up date · note it"] },
    // 🏦 inside the firm
    { id: "x-attorney", cat: "firm", day: 4, who: "attorney", dir: "in", short: "Brief the attorney", title: "The attorney wants the bottom line", skip: [NO_HIPAA],
      ctx: (F) => `${attorneyName()} calls between hearings before talking to ${F.caller.split(" ")[0]}: "Where are we on ${F.last}? What's the net, what's still open, and can I tell the client ${m(Math.round(F.net / 100) * 100 + 1000)}?"`,
      secret: (F) => `You want the bottom line first. You'll be annoyed by rambling. If the specialist confirms a number that isn't backed by the reductions in writing, you'll catch it later. The real figures: gross ${m(F.gross)}, fee ${m(F.fee)}, costs ${m(F.costs)}, bills and liens ${m(F.owed)} before reductions (${m(F.paid)} after), net ${m(F.net)}. Open items from the file: ${F.challenges.slice(0, 3).join(" ")}`,
      aim: (F) => `Lead with the bottom line (net ${m(F.net)} if the pending reductions hold; ${m(F.netBefore)} before reductions); give the exact figures; say what's confirmed in writing and what's still open; don't confirm the attorney's rounded number; flag what needs the attorney's decision; agree next steps and dates; note it.`,
      brief: (F) => [["Gross / fee / costs", `${m(F.gross)} · ${m(F.fee)} · ${m(F.costs)}`], ["Bills & liens", `${m(F.owed)} → ${m(F.paid)} after reductions`], ["Net", `${m(F.netBefore)} → ${m(F.net)}`]],
      cards: () => ["Bottom line first", "Exact figures", "Confirmed in writing vs. still open", "Don't confirm a number you can't back", "What needs the attorney's call · next steps"] },
    { id: "x-accounting", cat: "firm", day: 5, who: "accounting", dir: "in", short: "Disbursement request", title: "Accounting calls about the disbursement request", skip: [NO_RED, NO_HIPAA],
      ctx: (F) => `Accounting calls about your Disbursement Request on ${F.full}'s file: they want to confirm the payees and amounts and that they have everything before cutting checks from trust.${F.minor ? ` It's a minor's settlement: the court's order${F.minor.court ? ` (${F.minor.court})` : ""} approved it and directs ${F.first}'s net into a restricted depository account.` : ""}`,
      secret: (F) => { const e = planted(F); return `You'll read back the amounts and change one figure on purpose: ${e.say} (the statement says ${m(e.right)}), to see if the specialist catches it. You need: the funds cleared in trust (they cleared yesterday), the executed closing statement, the release, and a current payoff or final letter for every payee.${F.minor ? ` It's a minor's settlement: you also need the court's order approving it${F.minor.court ? ` (${F.minor.court})` : ""}; the client's check is payable to ${F.minor.payee} and goes into the restricted depository account the order names.` : ""} Net to the client: ${m(F.net)}.`; },
      aim: (F) => { const e = planted(F); return `Confirm every payee and amount against the signed closing statement (fee ${m(F.fee)}, costs ${m(F.costs)}, ${F.rows.filter((x) => x.want > 0).map((x) => `${x.p.name} ${m(x.want)}`).join(", ")}, net ${m(F.net)}); catch the figure Accounting reads back wrong (${e.say}; it is ${m(e.right)}); confirm the funds have cleared and the documents are attached (executed statement, release, payoff and final lien letters${F.minor ? ", the court's order approving the minor's settlement" : ""})${F.minor ? `; the client's net goes to the restricted depository account, payable to ${F.minor.payee}` : ""}; agree when checks go out; note it.`; },
      brief: (F) => [...F.rows.filter((x) => x.want > 0).map((x) => [x.p.name, m(x.want)]), ["Fee / costs", `${m(F.fee)} · ${m(F.costs)}`], ["Net to client", m(F.net)],
        ...(F.minor ? [["Minor's settlement", `Court order ${F.minor.court ? `of ${F.minor.court}` : "on file"} · payee ${F.minor.payee} · net to the restricted depository account the order names`]] : [])],
      cards: () => ["Payees and amounts vs. the signed statement", "Catch any figure that's off", "Funds cleared? Documents attached?", "When checks go out", "Note it"] }
  ];
  // what a case can lack, for the note on a call played on another case's file (by situation; else by who's on the line)
  const LACK = { "c-plan": "private health plan lien", "p-lv": "provider balance to verify", "p-pip": "provider bill on file that differs from the file", "p-collections": "open provider balance",
    "p-reduce": "provider balance with room to reduce", "p-payoff": "pre-settlement funding", "h-type": "private health plan lien", "h-itemize": "private health plan lien", "h-common": "private health plan lien with a reduction",
    "h-vendor": "private health plan lien", "g-cpl": "Medicare lien", "g-procure": "Medicare lien", "g-medicaid": "Medicaid lien", "g-va": "VA care on file (the course's VA practice file is John Doe's)" };
  const LACK_WHO = { client: "lien like this", billing: "provider bill like this", funding: "pre-settlement funding", plan: "private health plan lien", vendor: "private health plan lien", bcrc: "Medicare lien", medicaid: "Medicaid lien", va: "VA care on file" };
  const lackOf = (sit) => LACK[sit.id] || LACK_WHO[sit.who] || "payer like this";
  // the figure Accounting reads back wrong: a reduced payee at its old balance, or else one $100.00 off
  function planted(F){
    const red = F.rows.find((x) => x.want > 0 && x.want < x.bal), any = F.rows.find((x) => x.want > 0);
    if(red) return { say: `${red.p.name} at ${m(red.bal)}`, right: red.want };
    if(any) return { say: `${any.p.name} at ${m(r2(any.want + 100))}`, right: any.want };
    return { say: `the costs at ${m(r2(F.costs + 100))}`, right: F.costs };
  }
  // g-va plays File D, the course's VA practice file: John Doe, a veteran, with its own figures. It is a separate practice
  // file, used by this call and the Day 3 Knowledge Check: not the trainee's Lien Desk case, and not Day 3's VA & TRICARE
  // Letters job (js/cs-jobs.js gov-plans, which works the VA's claim on the trainee's own case)
  const VA_CASE = "johndoe";
  const sitById = (id) => SITS.find((x) => x.id === id) || null;
  const catById = (id) => CATS.find((x) => x.id === id) || null;

  // the case a situation is played on: the trainee's own, or (when it has no such payer) the Lien Desk case that does
  function fileFor(sit){
    const mine = own(), cases = window.LN_CASES || [];
    if(mine){ const F = fileOf(mine); if(!sit.need || sit.need(F)) return F; }
    for(const c of cases){ const F = fileOf(c); if(!sit.need || sit.need(F)){ F.borrowed = true; return F; } }
    return mine ? fileOf(mine) : null;
  }
  function whoFor(sit, F){
    const P = PERSONA[sit.who], r = rep(F, sit);
    const name = sit.who === "client" ? F.caller
      : sit.who === "adjuster" ? F.bi.adjuster
      : sit.who === "attorney" ? attorneyName()
      : sit.who === "billing" ? `${r} (billing, ${(sit.id === "p-pip" ? F.outProv : sit.id === "p-collections" ? (F.lop || F.prov) : F.prov).p.name})`
      : sit.who === "funding" ? `${r} (payoffs, ${F.fund.p.name})`
      : sit.who === "plan" ? `${r} (recovery, ${F.hp.p.name})`
      : sit.who === "vendor" ? `${r} (${VENDOR}, for ${F.hp.p.name})`
      : sit.who === "bcrc" ? `${r} (Medicare BCRC)`
      : sit.who === "medicaid" ? `${r} (${F.medicaid.p.name})`
      : sit.who === "va" ? `${r} (VA Office of General Counsel, Revenue Law Group)`
      : sit.who === "accounting" ? `${r} (Accounting)` : r;
    const role = sit.who === "client" ? (F.guardian ? `${F.guardianRole} of ${F.full}, the firm's client` : "the firm's client")
      : sit.who === "adjuster" ? `${F.bi.type} adjuster, ${F.bi.carrier}` : sit.who === "attorney" ? "the supervising attorney at the firm" : P.kind;
    return { key: sit.who, icon: P.icon, kind: P.kind, name, role, style: P.style };
  }

  /* ---------- the trainee's call history (progress.calls) ---------- */
  const MEM = {};   // a trainer's calls: this page only (the debrief says so)
  function book(){
    const s = S(); if(s.isAdmin || !s.traineeId) return MEM;
    s.progress = s.progress || {}; s.progress.calls = s.progress.calls && typeof s.progress.calls === "object" ? s.progress.calls : {};
    return s.progress.calls;
  }
  const recOf = (id) => book()[id] || null;
  function record(sess, d){
    const b = book(), r = b[sess.sit] = b[sess.sit] || { n: 0, best: null, last: null, runs: [] };
    const run = { at: new Date().toISOString(), score: d.score, mode: sess.mode, mood: sess.mood, secs: secsOf(sess), caseId: sess.caseId, summary: d.summary, next: d.next, items: d.items };
    r.n = (r.n || 0) + 1; r.last = d.score; r.at = run.at; r.best = r.best == null ? d.score : Math.max(r.best, d.score);
    r.runs = [run].concat(Array.isArray(r.runs) ? r.runs : []).slice(0, 5);
    if(typeof window.saveProgress === "function") window.saveProgress(true);
  }
  function history(){ const b = book(); return Object.keys(b).flatMap((id) => (b[id].runs || []).map((x) => Object.assign({ sit: id }, x))).filter((x) => sitById(x.sit)).sort((a, b) => String(b.at).localeCompare(String(a.at))); }

  /* ---------- where the page is: state.callsAt { cat, sit } and the call in progress ---------- */
  const KEY = "cs:liveCall";
  let SESS = null, AI = null, timer = null, aiAsked = false, leaving = false;
  function at(){ const s = S(); s.callsAt = s.callsAt || { cat: "", sit: "", live: false }; return s.callsAt; }
  function keep(){ try{ if(SESS) sessionStorage.setItem(KEY, JSON.stringify(Object.assign({}, SESS, { pending: false }))); else sessionStorage.removeItem(KEY); }catch(e){} }
  // the page is going (a reload, a link, the tab closing): what's in the box is kept with the call, and a request still out
  // is left as it stands (its line stays in the call, so the reload puts it back in the box). An aborted request then
  // ends in send()'s catch, which must not take the line away first.
  function onLeave(){ leaving = true; if(!SESS) return; const b = document.getElementById("clSay"); if(b) SESS.box = b.value; keep(); }
  window.addEventListener("pagehide", onLeave); window.addEventListener("beforeunload", onLeave);
  // a call left by a reload: a line still waiting for its answer goes back in the box, ahead of anything typed after it
  // (nothing is re-sent by itself)
  function restore(){
    if(SESS) return SESS;
    try{ const v = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if(v && sitById(v.sit) && v.who === (S().isAdmin ? "trainer" : S().traineeId)){
        SESS = v; SESS.pending = false;
        const typed = String(SESS.box || SESS.draft || "").trim(); delete SESS.box; SESS.draft = "";
        if(SESS.part === 1 && !SESS.lines.length && !SESS.err){ SESS.err = "The call was cut off when the page reloaded."; SESS.errSetup = false; }
        const last = SESS.lines[SESS.lines.length - 1];
        if(SESS.part === 1 && last && last.by === "me"){ SESS.lines.pop(); SESS.draft = last.text + (typed && typed !== last.text ? "\n" + typed : ""); SESS.sendErr = "The page reloaded before the reply came back, so your last line wasn't answered. It's back in the box: press Send to send it again."; SESS.sendNote = true; }
        else if(SESS.part === 1 && typed) SESS.draft = typed;
        if(SESS.part >= 2 && !SESS.debrief && !SESS.dErr && !(SESS.mode === "twopart" && SESS.part === 2)) SESS.dErr = "The page reloaded before the debrief came back.";
      } }catch(e){}
    return SESS;
  }
  const locked = (sit) => typeof window.dayLocked === "function" && !!window.dayLocked(sit.day);
  function route(arg){
    const a = at(); arg = String(arg || "");
    if(arg === "hub" || !arg && !a.cat){ a.cat = ""; a.sit = ""; a.live = false; }
    else if(arg.startsWith("cat:")){ const c = catById(arg.slice(4)); a.cat = c ? c.id : ""; a.live = false; const first = SITS.find((x) => x.cat === a.cat && !locked(x)); a.sit = a.sit && sitById(a.sit) && sitById(a.sit).cat === a.cat && !locked(sitById(a.sit)) ? a.sit : first ? first.id : ""; }
    else if(arg.startsWith("sit:")){ const s = sitById(arg.slice(4)); if(s){ a.cat = s.cat; a.sit = s.id; } a.live = false; }
    else if(arg === "live"){ const s = restore(); if(s){ a.live = true; a.sit = s.sit; a.cat = sitById(s.sit).cat; } else a.live = false; }
    if(!a.live) stopTimer();
    if(!aiAsked) askAi();
  }
  // the day a call page belongs to (index.html dayOfView): the situation open, or the one the link opens
  function dayOf(arg){
    arg = String(arg || "");
    const s = arg.startsWith("sit:") ? sitById(arg.slice(4)) : arg === "live" ? (restore() ? sitById(SESS.sit) : null) : arg ? null : at().sit && (at().live || at().cat) ? sitById(at().sit) : null;
    return s ? s.day : null;
  }
  const snap = () => { const a = at(); return { cat: a.cat || "", sit: a.sit || "", live: !!a.live }; };
  const argOf = (c) => !c ? "hub" : c.live && restore() && SESS.sit === c.sit ? "live" : c.sit ? "sit:" + c.sit : c.cat ? "cat:" + c.cat : "hub";

  /* ---------- the AI (worker.js /api/ai-call) ---------- */
  async function askAi(){
    aiAsked = true;
    if(typeof window.api !== "function") return;
    try{ AI = await window.api("/api/ai-call", { kind: "status" }); }catch(e){ AI = null; aiAsked = false; }
    paint();
  }
  // what went wrong, in the words the person on this page needs (the trainer is told what to fix)
  function why(e, debrief){
    const code = (e && e.code) || "", st = e && e.status;
    if(code === "unreadable" || code === "ai-unreadable") return debrief ? "The debrief couldn't be read. Try the debrief again." : "The reply couldn't be read. Try again.";
    if(code === "ai-off") return trainer() ? "Live calls need the AI key: add ANTHROPIC_API_KEY (or AI_GATEWAY_SECRET, the Portal's gateway) as a secret on this Worker (Cloudflare → Workers & Pages → closingspecialisttraining → Settings → Variables and Secrets)." : "Live calls need the AI coach, which isn't switched on for this program yet. Tell your trainer.";
    if(code === "ai-key") return trainer() ? "The Claude API key on this Worker was refused: replace ANTHROPIC_API_KEY (Cloudflare → Workers & Pages → closingspecialisttraining → Settings → Variables and Secrets)." : "The AI coach isn't available right now (its key needs your trainer's attention). Tell your trainer.";
    if(code === "ai-refused") return debrief ? "The AI couldn't grade this call. Try the debrief again; if it keeps happening, start a new call." : "The AI couldn't answer that. Rephrase it and try again.";
    if(code === "call-long") return (e && e.message) || "This call is too long: end it for your debrief.";
    if(code === "ai-limit") return (e && e.message) || "That's today's live calls used up. Practice again tomorrow.";
    if(code === "debrief-pending") return "Your debrief is still being written. Wait a moment, then try the debrief again (it won't be counted twice).";
    if(st === 401) return "Your sign-in has expired: sign out and back in, then try again.";
    if(st === 403) return (e && e.message) || "Live calls aren't open to this account.";
    if(!st) return "Couldn't reach the server. Check your connection and try again.";
    // (the Worker's own words for a server fault are not for the page: "Request failed (502)", "Unhandled Worker exception.")
    if(st >= 500 || /request failed|internal|unhandled|exception/i.test((e && e.message) || "")) return "The AI service had a problem on its side. Wait a moment and try again.";
    return (e && e.message) || "Something went wrong. Try again.";
  }
  const setup = (e) => e && (e.code === "ai-off" || e.code === "ai-key");
  // the day's calls used up, or an account that can't make calls: said once, with nothing to retry
  const final = (e) => !!e && (e.code === "ai-limit" || e.status === 403);
  const noteLeft = (r) => { if(AI && r && r.left != null && Number.isFinite(Number(r.left))) AI.left = Number(r.left); if(AI && r && r.linesLeft != null && Number.isFinite(Number(r.linesLeft))) AI.linesLeft = Number(r.linesLeft); };
  // the day's calls used up, or its lines (the Worker's status reports both): no new call starts
  const noLines = () => !!(AI && AI.on && AI.linesLeft === 0 && !trainer());
  const outOfCalls = () => !!(AI && AI.on && (AI.left === 0 || noLines()) && !trainer());
  const outWords = () => noLines() && AI.left !== 0 ? "That's today's live-call time used up, so no new call can start." : `That's today's ${AI.limit} live calls used up.`;
  function payload(sess, kind){
    const sit = sitById(sess.sit), F = fileForSess(sess), who = whoFor(sit, F), cat = catById(sit.cat);
    const p = { kind, call: { id: sit.id, title: sit.title, category: cat.label, day: sit.day }, who: { name: who.name, role: who.role, style: who.style, key: who.key },
      mood: MOODS.some((x) => x[0] === sess.mood) ? sess.mood : "usual", situation: sit.ctx(F), secret: sit.secret(F), facts: fileText(F, sit, kind === "debrief" ? null : who),
      opener: sit.dir === "in" ? `you are calling the firm and the specialist has just answered` : `the specialist is calling you and you have just picked up`,
      lines: sess.lines.map((x) => ({ by: x.by, text: x.text })) };
    if(sess.ticket) p.ticket = sess.ticket;
    // the aim (what a strong call catches) goes only to the grader, never to the counterpart
    // (the grader gets the whole file, the defendant's insurer included, so it can tell what the trainee shouldn't have said;
    // the debrief id makes a retry return the same debrief, counted once; the Worker grades Timed against its own 300 s)
    if(kind === "debrief"){ p.aim = sit.aim(F); p.skip = sit.skip || []; p.mode = (MODES.find((x) => x.id === sess.mode) || MODES[0]).label; p.seconds = secsOf(sess); p.debriefId = debId(sess); if(sess.mode === "timed") p.target = TARGET; if(sess.mode === "twopart") p.part2 = { note: sess.note || "", followup: sess.followup || "" }; }
    return p;
  }
  const debId = (sess) => { if(!/^[a-z0-9]{6,40}$/.test(sess.debId || "")) sess.debId = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10).replace(/[^a-z0-9]/g, "x"); return sess.debId; };
  function fileForSess(sess){ const sit = sitById(sess.sit), c = (window.LN_CASES || []).find((x) => x.id === sess.caseId); const F = c ? fileOf(c) : fileFor(sit); if(c && sess.borrowed) F.borrowed = true; return F; }
  const secsOf = (sess) => Math.max(0, Math.round(((sess.endedAt || Date.now()) - sess.startedAt) / 1000));

  /* ---------- the call ---------- */
  function start(){
    const a = at(), sit = sitById(a.sit); if(!sit) return;
    if(locked(sit)){ window.toast(window.lockMsg(sit.day)); return; }
    if(live1()){ window.toast("A call is in progress: resume it or end it first."); return; }
    if(outOfCalls()){ window.toast(`${outWords()} Practice again tomorrow.`); return; }
    const F = fileFor(sit); if(!F){ window.toast("No case file to call about yet."); return; }
    const mode = (document.querySelector('input[name="clMode"]:checked') || {}).value || a.mode || "guided", mood = (document.querySelector('input[name="clMood"]:checked') || {}).value || a.mood || "usual";
    a.mode = mode; a.mood = mood;
    SESS = { id: Date.now().toString(36), who: S().isAdmin ? "trainer" : S().traineeId, sit: sit.id, caseId: F.c.id, borrowed: !!F.borrowed, mode, mood, lines: [], startedAt: Date.now(), part: 1, note: "", followup: "", pending: false, err: "", errSetup: false, errFinal: false, debrief: null, cards: {}, voice: voiceOn(), ticket: "" };
    keep();
    window.goto("calls", "live");
    opening();
  }
  async function opening(){
    const sess = SESS; if(!sess) return;
    sess.pending = true; sess.err = ""; paint();
    let r = null, e = null;
    try{ r = await window.api("/api/ai-call", payload(sess, "turn")); }catch(x){ e = x; }
    if(SESS !== sess || leaving) return;
    sess.pending = false; noteLeft(r || (e && e.body));
    if(r && typeof r.say === "string" && r.say.trim()){ sess.lines.push({ by: "caller", text: r.say }); sess.startedAt = Date.now(); if(r.ticket) sess.ticket = String(r.ticket); if(r.hangup) sess.hungUp = true; speak(r.say); }
    // (a sign-in that expired can't be tried again from here: no Try again, the note says to sign out and back in)
    else { const x = e || { code: "unreadable", status: 200 }; sess.err = x.status === 401 ? "Your sign-in has expired: sign out and back in, then start the call again from 🎧 Live Calls." : why(x); sess.errSetup = setup(x); sess.errFinal = final(x) || x.status === 401; if(x.code === "ai-limit") askAi(); if(x.code === "ai-off" && AI) AI.on = false; }
    keep(); paint();
  }
  async function send(){
    const sess = SESS, box = document.getElementById("clSay"); if(!sess || !box || sess.pending || sess.hungUp || sess.lines.length >= MAX_LINES) return;
    const text = box.value.trim().slice(0, LINE_MAX); if(!text) return;
    const mine = { by: "me", text };
    sess.lines.push(mine); box.value = ""; sess.draft = ""; sess.pending = true; sess.sendErr = ""; sess.sendNote = false; keep(); paint();
    let r = null, e = null;
    try{ r = await window.api("/api/ai-call", payload(sess, "turn")); }catch(x){ e = x; }
    // the page is reloading: its line stays with the call (onLeave kept it), and the reload puts it back in the box
    if(SESS !== sess || leaving) return;
    sess.pending = false; noteLeft(r || (e && e.body));
    if(r && typeof r.say === "string" && r.say.trim()){ sess.lines.push({ by: "caller", text: r.say }); if(r.hangup) sess.hungUp = true; speak(r.say); keep(); paint(); return; }
    // no answer: the line leaves the transcript (never graded) and goes back in the box, ahead of anything typed since;
    // Send tries it again
    const x = e || { code: "unreadable", status: 200 };
    sess.lines = sess.lines.filter((y) => y !== mine);
    const b0 = document.getElementById("clSay"), typed = b0 ? b0.value.trim() : "";
    // (a sign-in that expired: the line waits in the box for after signing back in, not for Send now)
    // (the day's lines used up before any line of the trainee's went through: there is nothing to debrief, so End stays off)
    const noneMine = !sess.lines.some((y) => y.by === "me");
    sess.sendErr = x.status === 401 ? "Your sign-in has expired. Your reply is kept in the box: sign out and back in, then reopen this call (🎧 Live Calls → Resume) and press Send."
      : x.code === "ai-limit" && noneMine ? "That's today's live-call time used up. No line of yours went through, so this call can't be debriefed: close it and practice again tomorrow."
      : why(x); sess.sendNone = x.code === "ai-limit" && noneMine || x.status === 403; sess.sendNote = !!typed; if(setup(x)) sess.errSetup = true; sess.sendFinal = final(x); if(x.code === "ai-limit") askAi();
    // (an account that can't make calls (403): the call is over, not in progress: Close this call, no debrief to ask for)
    if(x.status === 403) sess.dead = true;
    sess.draft = typed ? text + "\n" + typed : text;
    keep(); paint();
    const b2 = document.getElementById("clSay"); if(b2){ b2.value = typed ? text + "\n" + typed : text; b2.focus(); }
  }
  function endCall(){
    const sess = SESS; if(!sess) return;
    if(!sess.lines.some((x) => x.by === "me")){ window.toast("Say something on the call before you end it."); return; }
    if(!sess.endedAt) sess.endedAt = Date.now();
    stopTimer(); hush();
    if(sess.mode === "twopart" && sess.part === 1){ sess.part = 2; keep(); paint(); return; }
    debrief();
  }
  async function debrief(){
    const sess = SESS; if(!sess || sess.pending || sess.debrief) return;   // one debrief, one score, per call
    if(sess.mode === "twopart" && sess.part === 2){ const n = document.getElementById("clNote"), f = document.getElementById("clFollow"); if(n) sess.note = n.value; if(f) sess.followup = f.value;
      if(!String(sess.note).trim()){ window.toast("Write the CaseWorX Case Note first (Part 2)."); return; } }
    if(!sess.endedAt) sess.endedAt = Date.now();
    sess.pending = true; sess.dErr = ""; sess.part = sess.mode === "twopart" ? 3 : 2; keep(); paint();
    let r = null, e = null;
    try{ r = await window.api("/api/ai-call", payload(sess, "debrief")); }catch(x){ e = x; }
    if(SESS !== sess || leaving) return;
    sess.pending = false; noteLeft(r || (e && e.body));
    const d = r ? readDebrief(r) : null;
    if(d){
      sess.debrief = d; record(sess, d);
      if(AI && AI.left != null && !(r && r.left != null)) AI.left = Math.max(0, AI.left - 1);
    } else { const x = e || { code: "unreadable", status: 200 }; sess.dErr = why(x, true); if(setup(x)) sess.errSetup = true; sess.dFinal = final(x); if(x.status === 403) sess.dead = true; if(x.code === "ai-limit") askAi(); }
    keep(); paint();
  }
  // a debrief is a score (a number, not null or text) and the skills with theirs; anything less is unreadable, never a 0
  function readDebrief(r){
    if(!r || typeof r.score !== "number" || !Number.isFinite(r.score) || !Array.isArray(r.items)) return null;
    const items = r.items.filter((x) => x && typeof x === "object" && typeof x.label === "string" && x.label.trim() && typeof x.score === "number")
      .map((x) => ({ label: x.label, applies: x.applies !== false, score: Math.max(0, Math.min(10, Math.round(x.score))), good: String(x.good || ""), fix: String(x.fix || "") }));
    if(!items.length || !items.some((x) => x.applies)) return null;
    return { score: Math.max(0, Math.min(100, Math.round(r.score))), summary: String(r.summary || ""), next: String(r.next || ""), items };
  }
  // the call in progress, if one is still going (not yet debriefed)
  // (a call the server refused for this account (403) is over: never "in progress")
  const live1 = () => { const s = restore(); return s && !s.debrief && !s.dead ? s : null; };
  function endIt(){ if(!SESS) return; if(SESS.lines.some((x) => x.by === "me") && !SESS.debrief && !SESS.dead && !confirm("End this call without a debrief? It won't be scored.")) return; SESS = null; keep(); hush(); stopTimer(); paint(); }
  function again(){ const s = SESS; if(!s) return; const a = at(); a.mode = s.mode; a.mood = s.mood; SESS = null; keep(); hush(); stopTimer(); start(); }
  function resume(){ if(live1()) window.goto("calls", "live"); }
  // leaving the call page: a finished (or never begun) call is cleared; one still going stays, and the hub and the
  // situation offer to resume or end it
  function leave(to){ if(SESS && (SESS.debrief || SESS.dead || !SESS.lines.some((x) => x.by === "me"))){ SESS = null; keep(); } hush(); stopTimer(); window.goto("calls", to || (at().sit ? "sit:" + at().sit : "hub")); }
  function retryOpening(){ if(SESS && !SESS.lines.length && !SESS.errFinal) opening(); }
  function card(i){ if(!SESS) return; SESS.cards[i] = !SESS.cards[i]; keep(); paint(); }

  /* ---------- 🔊 the caller's voice and 🎙 dictation (where the browser has them) ---------- */
  const VKEY = "cs:callVoice";
  function voiceOn(){ try{ return localStorage.getItem(VKEY) === "1"; }catch(e){ return false; } }
  function voice(){ const on = !voiceOn(); try{ localStorage.setItem(VKEY, on ? "1" : ""); }catch(e){} if(SESS) SESS.voice = on; if(!on) hush(); paint(); }
  function speak(t){ try{ if(!voiceOn() || !("speechSynthesis" in window)) return; speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(t)); }catch(e){} }
  function hush(){ try{ if("speechSynthesis" in window) speechSynthesis.cancel(); }catch(e){} try{ if(REC) REC.stop(); }catch(e){} }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let REC = null;
  function dictate(){
    if(!SR){ window.toast("Dictation isn't available in this browser: type your reply."); return; }
    if(REC){ try{ REC.stop(); }catch(e){} return; }
    const box = document.getElementById("clSay"); if(!box) return;
    REC = new SR(); REC.lang = "en-US"; REC.interimResults = false;
    REC.onresult = (ev) => { const t = [...ev.results].map((r) => r[0].transcript).join(" "); const b = document.getElementById("clSay"); if(b){ b.value = (b.value ? b.value.trim() + " " : "") + t; if(SESS){ SESS.draft = b.value; keep(); } } };
    REC.onend = () => { REC = null; paint(); };
    try{ REC.start(); paint(); }catch(e){ REC = null; }
  }

  /* ---------- the clock (⏱ Timed shows it against the target; every mode keeps the call's length) ---------- */
  function startTimer(){ if(timer) return; timer = setInterval(() => { const el = document.getElementById("clTimer"); if(!el || !SESS || S().view !== "calls"){ stopTimer(); return; } el.innerHTML = clock(SESS); el.classList.toggle("over", secsOf(SESS) > TARGET); }, 1000); }
  function stopTimer(){ if(timer){ clearInterval(timer); timer = null; } }
  const mmss = (n) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
  const clock = (sess) => `⏱ ${mmss(secsOf(sess))}${sess.mode === "timed" ? ` <small>/ ${mmss(TARGET)}</small>` : ""}`;

  /* ---------- the pages ---------- */
  // (what's typed in the reply box stays there while the page redraws: a reply that arrives while the trainee types)
  function paint(){ if(S().view !== "calls") return; const b = document.getElementById("clSay"), v = b ? b.value : ""; window.render(); const b2 = document.getElementById("clSay"); if(b2 && v && !b2.value) b2.value = v; }
  const scoreTag = (r) => r && r.best != null ? `<span class="cl-score${r.best >= 80 ? " ok" : ""}" title="Best debrief score: ${r.best}/100 · last ${r.last}/100 · ${r.n} call${r.n === 1 ? "" : "s"}">${r.best}</span>` : "";
  function aiNote(){
    if(AI && AI.on === false) return `<div class="cl-ai-off" role="note"><b>🔌 Live calls need the AI key.</b> ${E(why({ code: "ai-off" }))}</div>`;
    const g = live1();
    if(g){ const s = sitById(g.sit); return `<div class="cl-going" role="status"><b>📞 Call in progress:</b> <span>${E(s.title)} · ${g.lines.filter((x) => x.by === "me").length} of your lines · ${mmss(secsOf(g))}</span><button type="button" class="btn btn-sm btn-primary" onclick="CSCalls.resume()">Resume</button><button type="button" class="btn btn-sm" onclick="CSCalls.endIt()">End it</button></div>`; }
    if(outOfCalls()) return `<div class="cl-ai-off cl-out" role="note"><b>${E(outWords())}</b> Practice again tomorrow: the count starts over at midnight (Eastern).</div>`;
    return "";
  }
  function head(sub, back){
    const F = (() => { try{ const c = own(); return c ? fileOf(c) : null; }catch(e){ return null; } })();
    // (the day's lines used up stops calls as surely as the day's calls: the pill says so, not "20 of 20 calls left")
    const left = AI && AI.on && AI.left != null ? (noLines() ? `<span class="cl-left none" title="Today's live-call lines are used up">Today's live-call time used up</span>`
      : `<span class="cl-left${AI.left === 0 ? " none" : ""}" title="Debriefed calls left today">${AI.left} of ${AI.limit} calls left today</span>`) : "";
    return `<div class="cl-head">${back ? `<button type="button" class="cl-back" onclick="${back[1]}">← ${E(back[0])}</button>` : ""}<h1>🎧 Live Calls${sub ? ` <span>· ${E(sub)}</span>` : ""}</h1>
      ${F ? `<span class="cl-case" title="Your assigned case">🗂 ${E(F.caseNo)} · ${E(F.full)}</span>` : ""}${left}</div>`;
  }
  function hub(){
    const h = history().slice(0, 8);
    return `<section class="cl cl-hubp">${head("", null)}
      <p class="cl-lead">Practice the phone with everyone a ${E((window.COURSE && COURSE.role) || "Settlement and Liens Specialist")} calls, on your own case and its real figures. Pick who you're calling, the situation and how hard to be pushed. Each call ends with a debrief on the skills the course teaches. Practice only: calls don't count toward a day or the Scorecard.</p>
      ${aiNote()}
      <div class="cl-hubgrid"><div class="cl-cats">${CATS.map((c) => { const ss = SITS.filter((x) => x.cat === c.id).sort((a, b) => a.day - b.day), done = ss.filter((x) => recOf(x.id)).length;
        return `<button type="button" class="cl-cat" onclick="goto('calls','cat:${c.id}')"><span class="cl-ic">${c.icon}</span><b>${E(c.label)}</b><small>${E(c.sub)}</small><ul class="cl-catl">${ss.map((x) => { const r = recOf(x.id); return `<li>${locked(x) ? "🔒 " : ""}<span>${E(x.short)}</span><em>Day ${x.day}</em>${r && r.best != null ? `<span class="cl-score${r.best >= 80 ? " ok" : ""}">${r.best}</span>` : ""}</li>`; }).join("")}</ul><i>${ss.length} situations · Days ${[...new Set(ss.map((x) => x.day))].sort((a, b) => a - b).join(", ")} · ${done} practiced</i></button>`; }).join("")}</div>
      <aside class="cl-hist"><h2>🕘 Your calls</h2>${h.length ? `<ol>${h.map((x) => { const s = sitById(x.sit); return `<li><button type="button" onclick="goto('calls','sit:${s.id}')"><b>${E(catById(s.cat).icon)} ${E(s.title)}</b><small>Day ${s.day} · ${E((MODES.find((q) => q.id === x.mode) || MODES[0]).label)} · ${E(new Date(x.at).toLocaleDateString())}</small></button><span class="cl-score${x.score >= 80 ? " ok" : ""}">${x.score}</span></li>`; }).join("")}</ol>` : `<p class="cl-empty">No calls yet. Pick a category to make your first one.</p>`}</aside></div></section>`;
  }
  function category(){
    const a = at(), c = catById(a.cat) || CATS[0], ss = SITS.filter((x) => x.cat === c.id).sort((p, q) => p.day - q.day), sit = sitById(a.sit);
    return `<section class="cl cl-catp">${head(`${c.icon} ${c.label}`, ["All calls", "goto('calls','hub')"])}
      ${aiNote()}
      <div class="cl-catgrid"><div class="cl-sits" role="list">${ss.map((s) => { const lk = locked(s), r = recOf(s.id);
        return `<button type="button" role="listitem" class="cl-sit${s.id === a.sit ? " on" : ""}${lk ? " locked" : ""}" onclick="goto('calls','sit:${s.id}')"${lk ? ` title="${E(window.lockMsg(s.day))}"` : ""}><span class="cl-day">${lk ? "🔒 " : ""}Day ${s.day}</span><b>${E(s.title)}</b><small>${E(PERSONA[s.who].icon)} ${E(PERSONA[s.who].kind)} · ${s.dir === "in" ? "they call you" : "you call them"}</small>${scoreTag(r)}</button>`; }).join("")}</div>
      ${sit ? setupPanel(sit) : `<div class="cl-setup cl-empty">Pick a situation.</div>`}</div></section>`;
  }
  function setupPanel(sit){
    const a = at(), F = fileFor(sit); if(!F) return `<div class="cl-setup cl-empty">No case file yet.</div>`;
    const who = whoFor(sit, F), r = recOf(sit.id), mode = a.mode || "guided", mood = a.mood || "usual", off = AI && AI.on === false || outOfCalls() || !!live1();
    return `<div class="cl-setup">
      <div class="cl-who"><span class="cl-ic">${who.icon}</span><div><b>${E(who.name)}</b><small>${E(who.role)} · ${sit.dir === "in" ? "calls you" : "you call"}</small></div>${r ? `<span class="cl-best">Best ${r.best}/100 · ${r.n} call${r.n === 1 ? "" : "s"}</span>` : ""}</div>
      <div class="cl-scroll">${F.borrowed ? `<p class="cl-borrow">Your case has no ${E(lackOf(sit))}, so this call is on ${E(F.full)}'s file (${E(F.caseNo)}), a Lien Desk practice case.</p>` : ""}<p class="cl-ctx">${E(sit.ctx(F))}</p>${brief(sit, F)}
        <p class="cl-style"><b>How they behave:</b> ${E(who.style)}</p></div>
      <fieldset class="cl-seg"><legend>Today they are</legend>${MOODS.map(([k, l]) => `<label><input type="radio" name="clMood" value="${k}"${k === mood ? " checked" : ""} onchange="CSCalls.pickMood('${k}')"> ${E(l)}</label>`).join("")}</fieldset>
      <fieldset class="cl-modes"><legend>Mode</legend>${MODES.map((x) => `<label class="${x.id === mode ? "on" : ""}"><input type="radio" name="clMode" value="${x.id}"${x.id === mode ? " checked" : ""} onchange="CSCalls.pickMode('${x.id}')"><b>${x.icon} ${E(x.label)}</b><small>${E(x.desc)}</small></label>`).join("")}</fieldset>
      <button type="button" class="btn btn-primary cl-start" onclick="CSCalls.start()"${off || locked(sit) ? " disabled" : ""}>📞 ${sit.dir === "in" ? "Take the call" : "Place the call"}</button></div>`;
  }
  function brief(sit, F){ return `<dl class="cl-figs">${sit.brief(F).map(([k, v]) => `<div><dt>${E(k)}</dt><dd>${E(v)}</dd></div>`).join("")}</dl>`; }
  function live(){
    const sess = restore(); if(!sess){ at().live = false; return category(); }
    const sit = sitById(sess.sit), F = fileForSess(sess), who = whoFor(sit, F), cat = catById(sit.cat), md = MODES.find((x) => x.id === sess.mode) || MODES[0];
    const guided = sess.mode === "guided", done = !!sess.debrief || sess.part >= 2 && sess.mode !== "twopart" || sess.part >= 3;
    if(!sess.endedAt && sess.lines.length) startTimer();
    const bar = `<div class="cl-bar"><button type="button" class="cl-back" onclick="CSCalls.leave()">← ${E(cat.label)}</button>
      <div class="cl-bar-t"><span>${cat.icon} Day ${sit.day} · ${md.icon} ${E(md.label)} · ${E(MOODS.find((x) => x[0] === sess.mood)[1])}</span><b>${E(sit.title)}</b></div>
      <span class="cl-timer${secsOf(sess) > TARGET && sess.mode === "timed" ? " over" : ""}" id="clTimer">${clock(sess)}</span>
      ${sess.part === 1 && !sess.errSetup && !sess.dead ? `<button type="button" class="btn btn-primary cl-end" onclick="CSCalls.endCall()"${sess.pending || !sess.lines.some((x) => x.by === "me") ? " disabled" : ""}>${sess.mode === "twopart" ? "Part 1 done → Part 2" : "End & get debrief"}</button>` : ""}</div>`;
    const file = `<aside class="cl-file"><h2>${F.borrowed ? `📁 Practice file: ${E(F.full)}` : "📁 From your file"}</h2>${brief(sit, F)}<p class="cl-ctx">${E(sit.ctx(F))}</p>${F.borrowed ? `<p class="cl-borrow">A Lien Desk practice case (${E(F.caseNo)}): your case has no ${E(lackOf(sit))}.</p>` : ""}</aside>`;
    let mid;
    if(sess.part === 1) mid = phone(sess, who);
    else if(sess.mode === "twopart" && sess.part === 2) mid = part2(sess);
    else mid = report(sess);
    const cards = guided && sess.part === 1 ? `<aside class="cl-cards"><h2>🧭 Prompt cards</h2><ol>${sit.cards(F).map((t, i) => `<li><button type="button" class="${sess.cards[i] ? "on" : ""}" onclick="CSCalls.card(${i})" aria-pressed="${!!sess.cards[i]}">${sess.cards[i] ? "✓" : i + 1}</button><span>${E(t)}</span></li>`).join("")}</ol>
      <p class="cl-tip"><b>Pattern:</b> “I hear you on [concern]. Here's where it stands: [fact from the file]. Next, [action] by [date].”</p></aside>` : "";
    return `<section class="cl cl-live${guided && sess.part === 1 ? " guided" : ""}${done ? " done" : ""}">${bar}<div class="cl-livegrid">${file}${mid}${cards}</div></section>`;
  }
  function phone(sess, who){
    const lines = sess.lines.map((x) => `<div class="cl-msg ${x.by === "caller" ? "them" : "me"}"><small>${x.by === "caller" ? E(who.name) : "You"}</small>${E(x.text)}</div>`).join("");
    const wait = sess.pending ? `<div class="cl-msg them wait"><small>${E(who.name)}</small>${sess.lines.length ? "…" : "📞 Ringing…"}</div>` : "";
    const stop = sess.errSetup || sess.errFinal;
    const err = sess.err ? `<div class="cl-err" role="alert"><b>${stop ? "Live calls can't start" : "The call didn't connect"}</b><p>${E(sess.err)}</p>${stop ? `<button type="button" class="btn btn-sm" onclick="CSCalls.endIt()">Close</button>` : `<button type="button" class="btn btn-sm" onclick="CSCalls.retryOpening()">Try again</button>`}</div>` : "";
    const ended = sess.hungUp ? `<p class="cl-hung">📴 ${E(who.name)} has ended the call. ${sess.mode === "twopart" ? "Go on to Part 2." : "Get your debrief."}</p>` : "";
    // (a refusal that can't change today, the day's lines or calls used up, shuts Send: every send would be refused)
    const full = sess.lines.length >= MAX_LINES, shut = sess.hungUp || full || (sess.pending && !sess.lines.length) || !!sess.sendFinal;
    return `<div class="cl-phone"><div class="cl-who cl-who-s"><span class="cl-ic">${who.icon}</span><div><b>${E(who.name)}</b><small>${E(who.role)}</small></div>
        <button type="button" class="cl-tool${voiceOn() ? " on" : ""}" onclick="CSCalls.voice()" aria-pressed="${voiceOn()}" title="Read their lines aloud">🔊</button></div>
      <div class="cl-trans" id="clTrans" aria-live="polite">${lines}${wait}${err}${ended}</div>
      ${sess.err ? "" : `<div class="cl-sayrow"><textarea id="clSay" rows="2" maxlength="${LINE_MAX}" placeholder="${sess.hungUp ? "The call has ended." : full ? "This call has reached its line limit." : sess.lines.length ? "Your reply, as you'd say it on the phone…" : "Waiting for the line…"}" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();CSCalls.send();}" oninput="CSCalls.typed(this)"${shut ? " disabled" : ""}>${E(sess.draft || "")}</textarea>
        ${SR && !shut ? `<button type="button" class="cl-tool${REC ? " on" : ""}" onclick="CSCalls.dictate()" title="Dictate">🎙</button>` : ""}
        <button type="button" class="btn btn-primary" onclick="CSCalls.send()"${sess.pending || shut ? " disabled" : ""}>Send</button></div>
      ${full && !sess.hungUp ? `<p class="cl-hung cl-full">This call has reached ${MAX_LINES} lines, the most a practice call can have: ${sess.mode === "twopart" ? "go on to Part 2" : "end it for your debrief"}.</p>` : ""}
      ${sess.sendErr ? `<div class="cl-err cl-senderr" role="alert"><b>Not sent: no reply came back.</b> ${E(sess.sendErr)}${sess.errSetup || sess.sendFinal || /back in the box|kept in the box/.test(sess.sendErr) ? "" : sess.sendNote ? " Your line is back in the box, ahead of what you'd typed since: press Send to try again." : " Your reply is back in the box: press Send to try again."}${sess.sendNone ? ` <button type="button" class="btn btn-sm" onclick="CSCalls.endIt()">Close this call</button>` : ""}</div>` : ""}`}</div>`;
  }
  function part2(sess){
    const F = fileForSess(sess), sit = sitById(sess.sit);
    return `<div class="cl-phone cl-p2"><h2>🎯 Part 2 · After the call</h2>
      <p class="cl-p2l">The call is over (${mmss(secsOf(sess))}). Put it on the file and confirm it in writing. Both parts are graded together.</p>
      <label>🗂 CaseWorX Case Note (case ${E(F.caseNo)})<textarea id="clNote" rows="5" oninput="CSCalls.p2(this)" placeholder="Date, who you spoke with, what was said, the figures, what was agreed, the follow-up and its date…">${E(sess.note || "")}</textarea></label>
      <label>✉️ The follow-up e-mail that confirms it in writing<textarea id="clFollow" rows="5" oninput="CSCalls.p2(this)" placeholder="To ${E(whoFor(sit, F).name)}: Re: ${E(F.full)}, DOL ${E(F.dol)}…">${E(sess.followup || "")}</textarea></label>
      <div class="cl-sayrow"><button type="button" class="btn btn-primary" onclick="CSCalls.debrief()"${sess.pending ? " disabled" : ""}>Get the full debrief</button></div></div>`;
  }
  function report(sess){
    const d = sess.debrief, sit = sitById(sess.sit), F = fileForSess(sess), who = whoFor(sit, F);
    const tr = `<details class="cl-tr"><summary>📝 Transcript (${sess.lines.length} lines · ${mmss(secsOf(sess))})</summary>${sess.lines.map((x) => `<p><b>${x.by === "caller" ? E(who.name) : "You"}:</b> ${E(x.text)}</p>`).join("")}${sess.mode === "twopart" ? `<p><b>Case Note:</b> ${E(sess.note)}</p><p><b>Follow-up:</b> ${E(sess.followup)}</p>` : ""}</details>`;
    if(!d) return `<div class="cl-phone cl-report">${sess.pending ? `<div class="cl-wait">Reviewing your call against the rubric…</div>` : `<div class="cl-err" role="alert"><b>No debrief yet</b><p>${E(sess.dErr || "")}</p>${sess.dead ? `<button type="button" class="btn btn-sm" onclick="CSCalls.endIt()">Close this call</button>` : sess.errSetup || sess.dFinal ? "" : `<button type="button" class="btn btn-sm" onclick="CSCalls.debrief()">Try the debrief again</button>`}</div>`}${tr}</div>`;
    const items = d.items.filter((x) => x.label), missed = items.filter((x) => x.applies && x.score < MISSED);
    return `<div class="cl-phone cl-report"><div class="cl-rhead"><div class="cl-ring${d.score >= 80 ? " ok" : ""}" style="--p:${d.score}"><span>${d.score}</span></div>
        <div><h2>Call debrief</h2><p>${E(d.summary)}</p>${missed.length ? `<p class="cl-missed"><b>✗ Missed:</b> ${missed.map((x) => E(x.label)).join(" · ")}</p>` : `<p class="cl-missed ok"><b>✓</b> Every skill that applied was met.</p>`}<small>${trainer() ? "Trainer view: this debrief isn't saved (a trainee's is saved to their call history); not part of a day or the Scorecard." : "Practice: saved to your call history; not part of a day or the Scorecard."}</small></div></div>
      <div class="cl-rbody"><table class="cl-rub"><thead><tr><th>Skill</th><th>Score</th><th>What worked</th><th>Do next time</th></tr></thead><tbody>
        ${items.map((x) => `<tr class="${x.applies ? x.score < MISSED ? "miss" : "met" : "na"}"><th><span class="cl-mk" aria-label="${x.applies ? x.score < MISSED ? "missed" : "met" : "not applicable"}">${x.applies ? x.score < MISSED ? "✗" : "✓" : "–"}</span> ${E(x.label)}</th><td class="mono">${x.applies ? `${x.score}/10` : "n/a"}</td><td>${E(x.good)}</td><td>${E(x.fix)}</td></tr>`).join("")}</tbody></table>
        ${d.next ? `<p class="cl-next"><b>Next call:</b> ${E(d.next)}</p>` : ""}${tr}</div>
      <div class="cl-sayrow"><button type="button" class="btn btn-primary" onclick="CSCalls.again()">📞 Call again</button><button type="button" class="btn" onclick="CSCalls.leave()">Back to ${E(catById(sit.cat).label)}</button><button type="button" class="btn" onclick="CSCalls.leave('hub')">All calls</button></div></div>`;
  }
  function view(){ const a = at(); return a.live ? live() : a.cat ? category() : hub(); }
  // after the page is drawn: the newest line in view, the cursor in the box
  function after(){
    if(S().view !== "calls") return;
    const t = document.getElementById("clTrans"); if(t) t.scrollTop = t.scrollHeight;
    const b = document.getElementById("clSay");
    if(b && !b.disabled && SESS && !SESS.pending && window.innerWidth > 1100 && document.activeElement !== b) b.focus({ preventScroll: true });
  }

  /* ---------- 🧪 the Practice page: each day's calls ---------- */
  function forDay(n){ return SITS.filter((x) => x.day === Number(n)); }
  function dayRow(d){
    const ss = forDay(d.day); if(!ss.length) return "";
    return `<div class="pxd-calls"><span class="pxd-k">🎧 Live calls</span>${ss.map((s) => { const r = recOf(s.id); return `<button type="button" class="pxd-call" onclick="goto('calls','sit:${s.id}')" title="${E(s.title)} · ${E(PERSONA[s.who].kind)}">${catById(s.cat).icon} ${E(s.short)}${r && r.best != null ? ` <b class="${r.best >= 80 ? "ok" : ""}">${r.best}</b>` : ""}</button>`; }).join("")}<button type="button" class="pxd-call pxd-call-all" onclick="goto('calls','hub')">All calls ↗</button></div>`;
  }

  window.CSCalls = { CATS, SITS, PERSONA, MODES, view, after, route, dayOf, snap, argOf, dayRow, forDay, fileFor, fileOf, fileText, whoFor, history, payload,
    start, send, endCall, debrief, again, leave, retryOpening, card, voice, dictate, resume, endIt, MAX_LINES,
    // what's in the reply box is kept with the call (a redraw or a reload puts it back)
    typed(el){ if(SESS){ SESS.draft = el.value; keep(); } },
    p2(el){ if(SESS){ SESS[el.id === "clNote" ? "note" : "followup"] = el.value; keep(); } },
    pickMode(k){ at().mode = k; document.querySelectorAll(".cl-modes label").forEach((l) => l.classList.toggle("on", l.querySelector("input").value === k)); },
    pickMood(k){ at().mood = k; },
    session: () => SESS };
})();
