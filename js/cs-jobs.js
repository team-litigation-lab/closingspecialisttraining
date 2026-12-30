/* 🧰 The Practice Lab as the job itself: every Practice Lab activity is a work order from the attorney, done hands-on in
   the Lien Desk (Case File / CMS, Email with its Drafts, Net Sheet) on the trainee's assigned case, and graded automatically
   from the work: the emails sent and answered, the drafts, the sheet's checks, the signatures. No questions and answers.
   The score lands in progress.practice[<module id>] (same record as before), so the Knowledge Check gate, the Scorecard and
   the Practice Lab statuses keep reading it. Jobs are keyed by the module's sim name, so every track with a Lien Desk
   can use them. */
(function(){
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const st = () => window.state || {};
  const course = () => (typeof COURSE !== "undefined" ? COURSE : window.COURSE) || {};
  const APP = { file: ["📁", "Case File"], mail: ["✉️", "Email"], drafts: ["✉️", "Email › ✍️ Drafts"], sheet: ["📊", "Net Sheet"] };
  // a share of the items done; with nothing to do on this case, the step doesn't apply (null) and drops out of the score
  const share = (list, f) => list.length ? list.reduce((a, x) => a + (f(x) ? 1 : 0), 0) / list.length : null;
  const verified = (x, p) => !!((x.w.got.verified || {})[p.id] || x.w.got.corrected[p.id]);
  const fileDocs = (x) => x.docs.filter((d) => d.group !== "Received by email" && d.group !== "Government benefits");
  const out = (x) => (x.w.mail || []).filter((m) => m.dir === "out");
  /* 📨 Day 1's e-mails (the lien-verification jobs): the requests to a provider or lien holder (or to an address that isn't
     in the case's contacts), never a later day's: a Reduction Request (Day 4), the release to the trainer, the Closing
     Statement to the client, the disbursement request to Accounting (Day 5) or the VA and TRICARE letters (Day 3). Only a refusal answering one of these costs
     Day 1's routing step, so a later day's work never changes an earlier day's job. */
  const low = (v) => String(v || "").trim().toLowerCase();
  const firm = (x) => { const F = window.LN_FIRM || {}; return [F.trainer && F.trainer.email, F.accounting && F.accounting.email, "accounting@lshlawfirm.example", x.c.client && x.c.client.email].filter(Boolean).map(low); };
  // (the VA and TRICARE contacts are Day 3's government letters, not Day 1's lien verification)
  const GOV_MAIL = /@(va-rlg|va-medcenter|tricare-east)\.example$/i;
  const lvOut = (x) => { const f = firm(x); return out(x).filter((m) => !f.includes(low(m.to)) && !GOV_MAIL.test(low(m.to)) && !(m.att || []).some((a) => a.kind === "rr" || a.kind === "cs")); };
  const lvRefused = (x) => { const sent = lvOut(x);
    return (x.w.mail || []).filter((m) => m.dir === "in" && x.refusal.test(m.body || "") && sent.some((o) => low(m.subject) === low("RE: " + (o.subject || "")) && low(m.fromEmail) === low(o.to) || low(m.subject) === low("Undeliverable: " + (o.subject || "")) && /mailer-daemon/i.test(m.fromEmail || ""))); };
  const lvRouting = (x) => { const n = lvOut(x).length, r = lvRefused(x).length; return n ? Math.max(0, 1 - r / 5) : 0; };
  const ck = (x, s) => { const k = x.w.checks[s]; return k && k.total ? k.passed / k.total : 0; };
  const name = (c) => `${c.client.first} ${c.client.last}`;
  const lienP = (x) => x.c.payees.filter((p) => p.lien);
  const provP = (x) => x.c.payees.filter((p) => !p.lien);
  // (a private health plan's subrogation lien: Medicare and Medicaid are government payers, worked their own way: GOV_PLANS)
  const govP = (p) => !!(p.lien && /medicare|medicaid/i.test(p.type || ""));
  const healthP = (x) => lienP(x).filter((p) => /health/i.test(p.type || "") && !govP(p));
  // the health plan's lien notice, and the bill of every provider it paid
  const healthDocs = (x) => (x.docs.some((d) => d.id === "hicard") ? ["hicard"] : []).concat(provP(x).filter((p) => p.health).map((p) => "bill-" + p.id));

  // 🗂 CaseWorX (the firm's CMS): the same client has a file in the CaseWorX Training Library (c.caseworx, MC-61…MC-76).
  // Each activity ends by updating that file. CaseWorX runs on its own site, so this part is the trainer's to check, not auto-graded.
  const CW = "https://lshcasemanagementtraining-trainingcrm.pages.dev/";
  const cwUrl = (c) => c && c.caseworx ? `${CW}?mock=${encodeURIComponent(c.caseworx)}&program=cs&from=cs` : "";
  // a job with cwSearch: the client's file is already in CaseWorX, so the trainee searches for it there (no direct link) and
  // reads it there; every other job's 🗂 CaseWorX card opens the file itself
  const cwHome = `${CW}?program=cs&from=cs`;
  // A trainee knows a CaseWorX file by its case number (the Lien Desk's own, the same in CaseWorX); admins also see its MC id.
  const cwRef = (c) => c.caseNo + (st().isAdmin && c.caseworx ? ` · ${c.caseworx}` : "");
  // what each job changes on the file in CaseWorX, in a few words (the rail's 🗂 CaseWorX card)
  const CW_TODAY = { "lv1-sim": "Search the client and open the file", lv: "Update each lien's confirmed balance", plans: "Enter the health plan's lien", "hs5-sim": "Mark each reduction requested", settlement: "File the executed releases", negotiation: "Record each negotiated amount", "gov-plans": "Close the VA and TRICARE claims at $0.00", disbursement: "Check the Settlement tab, file the Closing Statement" };
  // 🧪 the Practice Lab page: the trainee's file in CaseWorX, by its case number, with Open my case
  function cwChip(){
    const c = window.LNDesk && window.LNDesk.caseOf ? window.LNDesk.caseOf() : null; if(!c || !c.caseworx) return "";
    return `<div class="cw-chip"><span class="cw-k">🗂 Your CaseWorX case</span><b>${E(cwRef(c))} · ${E(name(c))}</b><button type="button" onclick="CSJobs.openCw('${cwUrl(c)}')">Open my case</button></div>`;
  }
  const cwFor = (j, c) => (j.cwSearch ? (c && c.caseworx ? cwHome : "") : cwUrl(c));
  // 📁 a job that opens the case's documents (a Case File step, or a to-do naming the 📁 Case File): they are in full in the
  // tool windows' 📁 Case File tab, beside ✉️ Email
  const usesDocs = (j, c) => j.steps.some((t) => t.go === "file") || (j.todo || []).some((t) => String(typeof t === "function" ? t(c) : t).includes("📁 Case File"));
  const CMS = {
    "lv1-sim": ["Add a Case Note listing who you contacted for lien verification today, and how (e-mail or call)."],
    lv: ["In 🗂 CaseWorX, open the Liens tab and update each lien's amount to the confirmed balance, with its status (Confirmed or Final lien received).", "Add a Case Note with each confirmed balance and the date it was confirmed."],
    plans: ["In 🗂 CaseWorX, open the health plan's lien on the Liens tab: enter the subrogation company, its file number and the lien amount, and set it to Confirmed (lien letter received).", "Add a Case Note naming the subrogation company and the date you sent the Letter of Subrogation and HIPAA authorization."],
    "gov-plans": ["In 🗂 CaseWorX, on the Liens tab, add the VA and TRICARE claims and set each to Closed · No claim, with $0.00 as the final amount.", "File the VA's ledger and No Claim letter, the signed DD Form 2527 and TRICARE's determination in the Doc Hub, and add a Case Note with the date each government payer confirmed $0.00 in writing."],
    "hs5-sim": ["In 🗂 CaseWorX, set each lien or bill you asked to reduce to Reduction requested on the Liens tab.", "Save each Reduction Request in the Doc Hub, and add a Case Note with the date each one was sent."],
    settlement: ["In 🗂 CaseWorX, file each fully executed Settlement Release in the Doc Hub.", "Add a Case Note that the releases are executed, and update the Settlement tab with each settlement amount."],
    negotiation: ["In 🗂 CaseWorX, set each lien or bill to Negotiated (or Waived) on the Liens tab, with the final agreed amount.", "Add a Case Note with each provider's answer and the agreed figure."],
    disbursement: ["In 🗂 CaseWorX, check the Settlement tab against your final Net Sheet: the gross, the fee, the costs, each payoff and the client's net.", "File the Closing Statement in the Doc Hub, and add a Case Note that it was sent to the client for signature.", "Once Accounting confirms the disbursement, file its Disbursement Ledger in the Doc Hub and add a Case Note that the checks are out and the trust ledger is at $0.00. Then close the file."]
  };
  // Each step: what to do, where (the desk tab), its weight, and got(x) → 0..1 from the trainee's own work.
  const JOBS = {
    "lv1-sim": { title: "Lien Verification Email Sim: Identify and E-mail the Lien Holders", when: "Day 1", cwSearch: true,
      ask: (c) => `${name(c)}'s case is still open: it has not settled yet. Get to know the file, find everyone who holds a lien or is owed a balance on it, and reach out to each of them so we know what is owed before any settlement.`,
      // Day 1: the file is already in CaseWorX. The trainee searches for it there, reads it, and verifies each lien by e-mail (or a call)
      todo: [(c) => `In 🗂 CaseWorX, search for your assigned file: ${name(c)}${c.caseworx ? ` (case ${c.caseNo})` : ""}, and open it. It is already set up: there is nothing to upload. The case has not settled yet.`, "Get to know the case: the client, the date of loss, the injuries and the treatment.", "In the Doc Hub, read every document on file: the retainer, the itemized bills and each lien letter. Check the Liens tab.", "From those documents, list every provider and every lien holder on the file: who billed, who sent a lien letter, who paid (PIP, the health plan, Medicare or Medicaid).", "Verify each one. In ✉️ Email, press ✉️ New email and write to each one (or call them). Subject: Client's name - Lien holder - Request for Lien Verification. Put the client's full name and date of loss in every e-mail.", "Read each reply. If one comes back unable to locate the account, add what was missing and send it again."],
      output: "Every provider and lien holder on the file found in CaseWorX and contacted to verify what is owed.",
      steps: [
        { go: "mail", w: 70, t: "Identify every lien holder and provider, and e-mail each one (the client's full name and DOL in every e-mail)", got: (x) => share(x.c.payees, (p) => verified(x, p) || (lvOut(x).some((m) => low(m.to) === low(p.email)) && !lvRefused(x).some((m) => low(m.fromEmail) === low(p.email)))) },
        { go: "mail", w: 30, t: "Every e-mail routes the first time (subject line, client's full name and DOL)", got: lvRouting }
      ] },
    "lv": { title: "Balance Verification (LV) Requests", when: "Day 1",
      ask: (c) => `Before we can close ${name(c)}'s file I need to know exactly what is owed. Verify every balance on the file.`,
      todo: ["In ✉️ Email, open the 📁 Case File tab: check each bill's date and balance against the PIP log, and note which ones are out of date.", "In ✉️ Email, press ✉️ New email to each provider and lien holder asking for the current balance or payoff. Use the LV Guide's subject line, and the client's full name and date of loss.", "Where the bill on file is out of date, ask for an updated itemized bill or payoff.", "Read every reply: an answered request confirms the balance. Re-send anything that bounced, with what was missing.", "Keep each confirmed balance for the Net Sheet."],
      output: "A confirmed current balance or payoff for every provider and lien holder, and an updated bill wherever the file was out of date.",
      steps: [
        { go: "mail", w: 40, t: "Every provider and lienholder confirms a current balance or payoff (your request routed and answered)", got: (x) => share(x.c.payees, (p) => verified(x, p)) },
        { go: "mail", w: 40, t: "Get the updated bill or payoff wherever the file is out of date", got: (x) => share(x.outdated, (p) => x.w.got.corrected[p.id]) },
        { go: "mail", w: 20, t: "Every email routes the first time (subject line, client's full name and DOL, attachments)", got: lvRouting }
      ] },
    "plans": { title: "Work the Health Insurance Lien", when: "Day 2",
      ask: (c) => `${name(c)}'s health insurance paid for some of the care. Find out who handles its subrogation, open the subrogation file, and confirm what the plan claims.`,
      todo: ["In ✉️ Email, open the 📁 Case File tab, then the Health Insurance Card and the bills the plan paid (the bills that show a health insurance payment).", "In ✉️ Email, write to the plan's Member Services (on the back of the card): the client's full name and the date of loss, and ask who handles recovery and subrogation for the plan. Never give out the defendant's insurance or claim number.", "Read the reply: it names the subrogation company and where to send your letter.", "Initiate subrogation: email the subrogation company the Letter of Subrogation with the signed HIPAA authorization (and the card), with the client's full name and DOL.", "Read their reply: the subrogation file is open and the lien notice is attached. Check each claim on it against the date of loss: only accident-related care belongs on the lien."],
      output: "The subrogation company identified, the subrogation file opened with the Letter of Subrogation and HIPAA, and the plan's lien amount confirmed in writing.",
      steps: [
        { go: "file", w: 10, t: "Open the Health Insurance Card and every bill the plan paid in the Case File", got: (x) => share(healthDocs(x), (id) => x.w.viewed[id]) },
        { go: "mail", w: 25, t: "Contact the health insurance's Member Services and identify the subrogation company", got: (x) => x.w.got.hiAsked ? 1 : 0 },
        { go: "mail", w: 35, t: "Initiate subrogation: the Letter of Subrogation and the signed HIPAA sent to the subrogation company", got: (x) => share(healthP(x), (p) => (x.w.got.subroOpened || {})[p.id]) },
        { go: "mail", w: 30, t: "The subrogation company confirms the plan's lien amount (your request routed and answered)", got: (x) => share(healthP(x).length ? healthP(x) : lienP(x), (p) => verified(x, p)) }
      ] },
    "hs5-sim": { title: "Draft and Send the Reduction Requests", when: "Day 4",
      ask: (c) => `Let's bring ${name(c)}'s bills down. Ask for a reduction wherever we can.`,
      todo: ["In ✉️ Email, use the 📁 Case File and 📊 Net Sheet tabs to pick the bills you can reduce: provider balances still owed.", "In ✉️ Email, open ✍️ Drafts and draft a Reduction Request for each one. File name: MED - Provider's name - Reduction Request (your first name). Fill in the client, the date of loss, what PIP paid, the current balance and the amount you are asking for.", "💾 Save each draft.", "In ✉️ Email, send each one to the provider's billing office. Subject: Billing Reduction Request | LAST NAME, FIRST NAME. Attach the Reduction Request.", "Read each reply: billing must accept the request. If it comes back, fix what was missing and send it again."],
      output: "A correct Reduction Request for every bill you can reduce, sent and accepted by billing.",
      steps: [
        { go: "drafts", w: 60, t: "Draft each Reduction Request correctly in Email's Drafts", got: (x) => x.reducible.length ? x.reducible.reduce((a, p) => a + (x.w.drafts.rr[p.id] && x.w.drafts.rr[p.id].file ? Math.max(0, 1 - x.rrIssues(p).length / 4) : 0), 0) / x.reducible.length : null },
        { go: "mail", w: 40, t: "Send each Reduction Request, attached, and billing accepts it (subject line, current balance)", got: (x) => share(x.reducible, (p) => !!x.w.got.answered[p.id]) }
      ] },
    "gov-plans": { title: "Work the VA and TRICARE Letters", when: "Day 3",
      ask: (c) => `Two government letters just landed on ${name(c)}'s file: the VA's Notice of Claim and TRICARE's request for the DD Form 2527. Nothing goes out of trust until each one is resolved in writing. Work them both.`,
      todo: ["In the 📁 Case File, under Government benefits, read the VA's Notice of Claim (from the Office of General Counsel's Revenue Law Group: it names your contact) and TRICARE's letter.",
        "VA, first step: in ✉️ Email, send your Revenue Law Group contact the Request for VA Billing, attached, with the client's full name and date of loss. The ledger of billed charges follows in about 60 days: don't follow up before it comes.",
        "When the ledger arrives, check every line against the date of loss and the injuries. Dispute any visit that isn't accident-related, in writing, to your contact: the date of service and why. Keep the VA's final answer (its No Claim letter).",
        (c) => `TRICARE: the DD Form 2527 is due within 35 calendar days of its letter, and the client's TRICARE claims are suspended until it arrives. Email ${c.client.guardian ? "the guardian" : "the client"} the blank form from the Case File to complete and sign.`,
        "Send the signed form to TRICARE's Third Party Liability contractor with the client's full name and date of loss, and keep its determination on file."],
      output: "The VA's claim and TRICARE's claim each resolved in writing (the VA's No Claim letter and TRICARE's determination), with the client's signed DD Form 2527 on file.",
      steps: [
        { go: "file", w: 10, t: "Read the VA's Notice of Claim and TRICARE's letter in the Case File", got: (x) => share(["gov-va", "gov-tri"].filter((id) => x.docs.some((d) => d.id === id)), (id) => x.w.viewed[id]) },
        { go: "mail", w: 15, t: "VA: send the Revenue Law Group the Request for VA Billing (client's full name and DOL)", got: (x) => govPlans(x).va ? (x.w.got.vaReq || x.w.got.vaItem ? 1 : 0) : null },
        { go: "mail", w: 10, t: "VA: wait for the ledger of billed charges (about 60 days): no follow-up before it comes", got: (x) => govPlans(x).va ? ((x.w.got.vaLedger || x.w.got.vaItem) && !x.w.got.vaEarly ? 1 : 0) : null },
        { go: "mail", w: 20, t: "VA: dispute the visit that isn't accident-related, in writing to your contact, and get the No Claim letter", got: (x) => govPlans(x).va ? (x.w.got.vaClear ? 1 : 0) : null },
        { go: "mail", w: 20, t: "TRICARE: the DD Form 2527 sent to the client, and the signed form back", got: (x) => govPlans(x).tri ? (x.w.got.ddSigned ? 1 : x.w.got.ddSent ? 0.5 : 0) : null },
        { go: "mail", w: 25, t: "TRICARE: the signed DD Form 2527 to its contractor within the 35 days, and its determination in writing", got: (x) => govPlans(x).tri ? (x.w.got.triDone ? 1 : 0) : null }
      ] },
    "settlement": { title: "The Settlement Release Round-Trip", when: "Day 4",
      ask: (c) => `${name(c)}'s settlement needs its paperwork. Take care of the release.`,
      todo: ["In ✉️ Email, open the 📁 Case File tab, then each Settlement Release Form (BI, UM).", "In ✉️ Email, press ✉️ New email to your trainer with every release attached, each named by its type (Client's Name - Settlement Release Form BI / UM).", "Watch for the reply: the fully executed release comes back attached. Open it and keep it on file."],
      output: "The fully executed release(s) on file before anything is disbursed.",
      steps: [
        { go: "file", w: 20, t: "Open the Settlement Release Form(s) in the Case File", got: (x) => share(x.c.settlements, (s) => x.w.viewed["release-" + s.type]) },
        { go: "mail", w: 40, t: "Email the Settlement Release(s) to your trainer, all attached", got: (x) => x.w.got.releaseSent ? 1 : 0 },
        { go: "mail", w: 40, t: "Receive the fully executed release", got: (x) => x.w.got.exec ? 1 : 0 }
      ] },
    "negotiation": { title: "Negotiate the Reductions", when: "Day 4",
      ask: (c) => `Follow up on ${name(c)}'s reduction requests and bring the numbers up to date.`,
      todo: ["In ✉️ Email, open each provider's answer to your Reduction Request.", "Approved: note the agreed amount. Counter-offer: reply to accept it or counter, with your reason. Rejected: reply asking for their best figure.", "Follow up until every request has an answer.", "In the 📊 Net Sheet, enter each agreed amount in the Agreed reduction column as it comes in (0 for a waiver). You finish and check the final sheet on Day 5."],
      output: "An answer on every Reduction Request, with each agreed amount recorded.",
      steps: [
        // (the final Net Sheet isn't graded here: it needs Day 5's updated bills and payoffs, and Day 5's disbursement job grades it)
        { go: "mail", w: 60, t: "Get an answer on every Reduction Request (reply to counter-offers)", got: (x) => share(x.reducible, (p) => x.w.got.approved[p.id] != null) },
        { go: "sheet", w: 40, t: "Enter each agreed amount in the Net Sheet's Agreed reduction column (0 for a waiver)", got: (x) => share(x.reducible, x.agreed) }
      ] },
    "disbursement": { title: "Closing and Disbursement", when: "Day 5",
      ask: (c) => `Close ${name(c)}'s file so we can disburse.`,
      todo: ["In the 📊 Net Sheet, finalize every figure (the corrected bills, the payoffs, the agreed reductions) and press ✓ Check final sheet.", "In ✉️ Email, open ✍️ Drafts and build the Closing Statement from the final Net Sheet: it must match to the cent. File name: Client's Name - Closing Statement (your name).", "In ✉️ Email, send it to the client. Subject: LAST NAME, FIRST NAME - Closing Statement and Settlement Release Form/s. Attach the Closing Statement and the release form(s).", "Wait for the client's signed Closing Statement to come back, and keep it on file.", "Before you close the file, work the disbursement with the Accounting Department: in ✉️ Email, send it a Disbursement Request. Subject: Disbursement Request | LAST NAME, FIRST NAME. Attach the client's signed Closing Statement and the fully executed release(s).", "Wait for Accounting's confirmation that the checks are out and the client's trust ledger is at $0.00, with its Disbursement Ledger. Only then is the file ready to close."],
      output: "A final Net Sheet, a Closing Statement that matches it, sent to the client and signed back, and the disbursement confirmed by Accounting (trust ledger at $0.00) before the file closes.",
      steps: [
        { go: "sheet", w: 25, t: "Finalize the Net Sheet", got: (x) => ck(x, "final") },
        { go: "drafts", w: 25, t: "Draft the Closing Statement: it matches the Net Sheet", got: (x) => x.w.drafts.cs && x.w.drafts.cs.file ? Math.max(0, 1 - x.csIssues().length / 5) : 0 },
        { go: "mail", w: 15, t: "Send the Closing Statement and release form(s) to the client", got: (x) => x.w.got.clientSent || x.w.got.signed ? 1 : 0 },
        { go: "mail", w: 15, t: "Receive the client's signed Closing Statement", got: (x) => x.w.got.signed ? 1 : 0 },
        { go: "mail", w: 20, t: "Before closing the file: the disbursement worked with Accounting (signed Closing Statement and executed release sent; checks out, trust ledger at $0.00)", got: (x) => x.w.got.acctDone ? 1 : x.w.got.acctSent ? 0.5 : 0 }
      ] }
  };

  /* 🏛 Day 2's health insurance lien on a case where the payer is Medicare or Medicaid (and no private plan): not played as
     a private plan (Member Services, Letter of Subrogation, HIPAA) but as Day 3's MediTrak™ / StateClaim™ teach it: the
     signed Proof (Letter) of Representation to the payer, and its Conditional Payment Letter (Notice of Lien) back. */
  const gv = (c) => (window.LNDesk && window.LNDesk.gov ? window.LNDesk.gov(c) : null);
  // 🎖 the VA and TRICARE on the case (js/ln-desk.js milOf): { va, tri, mil }, each null where it doesn't apply
  const govPlans = (x) => (window.LNDesk && window.LNDesk.govPlans ? window.LNDesk.govPlans(x.c) : { va: null, tri: null, mil: {} });
  const GOV_PLANS = {
    title: JOBS.plans.title, when: "Day 2", key: "plans-gov",
    ask: (c) => { const g = gv(c); return `${name(c)}'s accident care was paid by ${g.payer}, a government payer, not a private health plan: there is no Member Services to call and no subrogation company to find. Get ${g.payer} what it needs to deal with us, and confirm in writing what it claims.`; },
    todo: [(c) => `In ✉️ Email, open the 📁 Case File tab, then ${gv(c).payer}'s lien letter, the bills it paid (the ones that show a health insurance payment) and the signed ${gv(c).rep}.`,
      (c) => `${gv(c).payer} is not worked like a health plan: no Letter of Subrogation and no HIPAA. As on Day 3 (${gv(c).medicare ? "MediTrak™" : "StateClaim™"}), the firm first shows it represents the client.`,
      (c) => `In ✉️ Email, write to ${gv(c).p.name}: the client's full name and the date of loss, with the signed ${gv(c).rep} attached.`,
      (c) => `Read the reply: ${gv(c).medicare ? "the Conditional Payment Letter lists what Medicare has paid so far (the Final Demand comes only after the settlement is reported)" : "the Notice of Lien lists what Medicaid paid"}. Check each claim against the date of loss: only accident-related care belongs on it.`],
    output: "The payer authorized to deal with the firm (the signed Proof or Letter of Representation) and its claim confirmed in writing.",
    steps: [
      { go: "file", w: 10, t: "Open the payer's lien letter, the bills it paid and the signed Proof (Letter) of Representation in the Case File", got: (x) => { const g = gv(x.c); return share(["bill-" + g.p.id, "por"].concat(provP(x).filter((p) => p.health).map((p) => "bill-" + p.id)), (id) => x.w.viewed[id]); } },
      { go: "mail", w: 45, t: "Send the payer the signed Proof (Letter) of Representation, with the client's full name and DOL", got: (x) => (x.w.got.porSent || {})[gv(x.c).p.id] ? 1 : 0 },
      { go: "mail", w: 45, t: "The payer confirms its claim in writing (Conditional Payment Letter / Notice of Lien: your request routed and answered)", got: (x) => verified(x, gv(x.c).p) ? 1 : 0 }
    ] };
  CMS["plans-gov"] = ["In 🗂 CaseWorX, open the government payer's lien on the Liens tab: enter the payer (Medicare or Medicaid), its case or claim number if it gave one, and the amount it claims, and set it to Confirmed (lien letter received).", "Add a Case Note with the date you sent the Proof (Letter) of Representation and the amount on the payer's letter."];
  CW_TODAY["plans-gov"] = "Enter the government payer's lien";
  /* 🧒 Day 3's VA and TRICARE job on a case where neither applies (a minor on Medicaid, no military sponsor): no letters
     land, and the job is the check the course asks for before disbursing: confirm in writing that there is no TRICARE. */
  const GOV_NONE = {
    title: "Check for VA and TRICARE Claims", when: "Day 3", key: "gov-none",
    ask: (c) => { const g = gv(c); return `No VA or TRICARE letter has landed on ${name(c)}'s file. ${c.client.first} is a child, so no VA claim applies (VA health care is for veterans), and ${g ? g.payer : "the family's plan"} paid ${c.client.first}'s care. Before anything goes out of trust, confirm in writing that no TRICARE claim applies either.`; },
    todo: [(c) => `In the 📁 Case File, open the Contingency Fee Agreement and ${gv(c) ? gv(c).payer + "'s lien letter" : "the lien letters"}: who signs for ${c.client.first}, and who paid the care.`,
      (c) => `No VA claim: VA health care is for veterans, and ${c.client.first} is a child. Nothing goes to the VA.`,
      (c) => `TRICARE covers a service member's children. In ✉️ Email, ask ${c.client.guardian ? c.client.guardian.split(" (")[0] + " (the guardian)" : "the client"} whether anyone in the family serves in the military, and whether ${c.client.first} has TRICARE or any coverage besides ${gv(c) ? gv(c).payer : "the plan on file"}.`,
      "Keep the answer in writing: with no TRICARE there is no DD Form 2527 and no TRICARE claim."],
    output: "A written confirmation from the guardian that there is no TRICARE coverage (and no VA claim: the client is a child).",
    steps: [
      { go: "file", w: 20, t: "Open the Contingency Fee Agreement and the government payer's lien letter in the Case File", got: (x) => share(["retainer"].concat(gv(x.c) ? ["bill-" + gv(x.c).p.id] : []), (id) => x.w.viewed[id]) },
      { go: "mail", w: 40, t: "Ask the guardian in writing whether the child has TRICARE (a parent in the military) or other coverage", got: (x) => x.w.got.milAsked ? 1 : 0 },
      { go: "mail", w: 40, t: "The guardian confirms in writing: no TRICARE, no VA", got: (x) => x.w.got.milNone ? 1 : 0 }
    ] };
  CMS["gov-none"] = ["In 🗂 CaseWorX, add a Case Note: no VA claim (the client is a child, not a veteran) and no TRICARE coverage, as the guardian confirmed in writing, with the date."];
  CW_TODAY["gov-none"] = "Note: no VA or TRICARE claim";
  const noGov = (c) => { const G = window.LNDesk && window.LNDesk.govPlans ? window.LNDesk.govPlans(c) : null; return !!G && !G.va && !G.tri; };
  const jobFor = (j, c) => (j === JOBS.plans && c && !(window.LNDesk.hiOf && window.LNDesk.hiOf(c)) && gv(c) ? GOV_PLANS : j === JOBS["gov-plans"] && c && noGov(c) ? GOV_NONE : j);
  const jobOf = (m) => m && window.LNDesk && JOBS[m.sim] ? JOBS[m.sim] : null;
  const mods = () => (course().days || []).flatMap((d) => d.modules.filter((m) => m.kind === "practice" && JOBS[m.sim]));
  function result(m){
    let j = jobOf(m); if(!j) return null;
    let x; try{ x = window.LNDesk.job(); }catch(e){ return null; }
    j = jobFor(j, x.c);
    const steps = j.steps.map((s) => { let v = 0; try{ v = s.got(x); }catch(e){} const na = v === null, g = na ? 1 : Math.max(0, Math.min(1, Number(v) || 0)); return Object.assign({}, s, { g, na, pts: na ? 0 : Math.round(s.w * g) }); });
    const live = steps.filter((s) => !s.na), tot = live.reduce((a, s) => a + s.w, 0);
    const score = tot ? Math.round(live.reduce((a, s) => a + s.w * s.g, 0) * 100 / tot) : 0;
    return { j, x, steps, score, key: j.key || m.sim };
  }
  const stepsRec = (r) => r.steps.filter((s) => !s.na).map((s) => ({ t: s.t, w: s.w, got: Math.round(s.w * s.g * 10) / 10 }));
  // ⚙️ the autograder: each job's score, kept as the trainee's practice record (best and latest) whenever the work changes
  function sync(){
    const S = st(); if(!S.progress || S.isAdmin || !window.LNDesk) return;
    S.progress.practice = S.progress.practice || {};
    let changed = false;
    mods().forEach((m) => { const r = result(m); if(!r) return; const p = S.progress.practice[m.id];
      // once submitted, best and last are the grades of the submissions (the work, blended with the writing review when
      // there is one): work done since then counts at the next 📤 Submit, never on its own
      if(p && p.submitted) return;
      if(!p && r.score === 0) return;
      // (runs counts the submissions: none until the first 📤 Submit)
      if(!p || p.last !== r.score || (p.best || 0) < r.score){ S.progress.practice[m.id] = Object.assign({}, p || {}, { best: Math.max((p && p.best) || 0, r.score), last: r.score, runs: 0, at: new Date().toISOString(), sim: m.sim, job: true, title: r.j.title, steps: stepsRec(r) }); changed = true; }
      else if(!p.steps || JSON.stringify(p.steps) !== JSON.stringify(stepsRec(r))){ p.steps = stepsRec(r); p.title = r.j.title; changed = true; } });
    if(changed && typeof window.saveProgress === "function") window.saveProgress();
  }
  // 🪟 a tool opens in its own window beside the worksheet (the right part of the screen), so the trainee works side by side;
  // if the browser blocks pop-ups, it opens in this window as before
  function popup(url, name){
    const sw = (window.screen && screen.availWidth) || 1440, sh = (window.screen && screen.availHeight) || 900, w = Math.max(720, Math.round(sw * 0.56));
    const win = window.open(url, name, `popup=yes,width=${w},height=${sh},left=${Math.max(0, sw - w)},top=0,resizable=yes,scrollbars=yes`);
    if(win){ try{ win.focus(); }catch(e){} return true; } return false;
  }
  function open(id, go){
    const q = go === "profile" ? `?pop=caseprofile&job=${encodeURIComponent(id)}` : `?pop=desk&tab=${encodeURIComponent(go || "")}&job=${encodeURIComponent(id)}`;
    if(popup("/" + q, "cs-tool-" + (go || "desk"))) return;
    const S = st(); S.jobFrom = id;
    if(go === "profile"){ window.goto("caseprofile"); return; }
    if(typeof window.goto === "function") window.goto("desk"); if(go) window.LNDesk.tab(go);
  }
  function openCw(url){ if(!popup(url, "cs-tool-caseworx")) window.open(url, "_blank", "noopener"); }
  function back(){ const S = st(), id = S.jobFrom; S.jobFrom = null; if(id) window.goto("lab", id); else window.goto("practice"); }
  // 📤 one submission at a time: the button is off until the review is back, and for a second at least (a double click
  // submits once, and is reviewed once)
  const sending = {};
  function submit(id){
    const m = (course().days || []).flatMap((d) => d.modules).find((x) => x.id === id), r = result(m), S = st(); if(!r) return;
    if(S.isAdmin){ window.toast("Trainees submit their own work."); return; }
    if(sending[id]) return;
    S.progress.practice = S.progress.practice || {};
    const p = S.progress.practice[id] || {};
    // the best of the earlier submissions (an unsubmitted record's best is only the live work, never a grade)
    const prevBest = p.submitted ? p.best || 0 : 0;
    // 🏷 each submission is tagged, so a review that comes back late, for an older one, is ignored
    const sub = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    // until the writing review is back the grade is the work alone (as it stays if the AI is off or fails)
    S.progress.practice[id] = { best: Math.max(prevBest, r.score), last: r.score, runs: (p.submitted ? p.runs || 0 : 0) + 1, at: new Date().toISOString(), sim: m.sim, job: true, submitted: true, title: r.j.title, steps: stepsRec(r), review: { score: r.score, steps: stepsRec(r), at: new Date().toISOString(), sub } };
    if(typeof window.saveProgress === "function") window.saveProgress();
    const t0 = sending[id] = Date.now();
    aiReview(m, r, prevBest, sub).catch(() => {}).then(() => setTimeout(() => { delete sending[id]; redrawLate(); }, Math.max(0, 1000 - (Date.now() - t0))));
    window.toast(r.score >= 80 ? `✅ Submitted to ${(window.LN_FIRM || {}).attorney || "your attorney"}: ${r.score}/100.` : `Submitted: ${r.score}/100. Passing is 80: read the review, finish the job and submit again.`);
    if(window.render) window.render();
  }
  // ✍️ the AI writing review: the trainee's e-mails for this job, read against a rubric by Claude (straight from the Claude API, or the Portal's shared AI gateway)
  // (worker.js /api/ai-review). The grade becomes 80% the work (the rules above) and 20% the writing. Without AI (not
  // switched on, busy or offline) the job keeps its rule-based grade and says so.
  const AI_W = 0.2;
  function pieces(r){
    const out = (r.x.w.mail || []).filter((x) => x.dir === "out").slice(-6);
    return out.map((x, i) => ({ label: `E-mail ${i + 1} · to ${x.to || "?"} · ${x.subject || "(no subject)"}`,
      text: `To: ${x.to || ""}\nSubject: ${x.subject || ""}\n${(x.att || []).length ? "Attached: " + x.att.map((a) => a.name).join(", ") + "\n" : ""}\n${x.body || ""}` }));
  }
  // 🧮 the job's figures, for the reviewer to check the e-mails' amounts against (the Worker fences them as data): the
  // settlement, the fee and the costs; each bill's or lien's balance on file and today, the lowest it accepts, what it
  // agreed in writing and the amount it is paid; the net before and after the reductions
  const $ = (n) => (n < 0 ? "-" : "") + "$" + Math.abs(Number(n) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function figuresOf(x){
    const D = window.LNDesk; if(!D || !D.expected) return "";
    try{
      const ini = D.expected("initial"), fin = D.expected("final"), appr = (x.w.got && x.w.got.approved) || {};
      const rows = x.c.payees.map((p) => { const i0 = ini.rows.find((y) => y.p.id === p.id), f0 = fin.rows.find((y) => y.p.id === p.id), fl = p.reduce && p.reduce.floor;
        return `- ${p.name}: balance on file ${$(i0 ? i0.want : 0)}; current balance ${$(D.balanceOf ? D.balanceOf(p) : (i0 ? i0.want : 0))}; lowest it accepts ${fl != null ? $(fl) : "no reduction (" + ((p.reduce && p.reduce.policy) || "pay the balance") + ")"}; agreed in writing ${appr[p.id] != null ? $(appr[p.id]) : "nothing yet"}; paid from the settlement ${$(f0 ? f0.want : 0)}`; });
      return [`Gross settlement ${$(fin.gross)}; attorney fees ${$(fin.fee)}; costs ${$(fin.costs)}`].concat(rows, [`Net to the client before reductions ${$(ini.net)}; total net settlement (with what is agreed so far) ${$(fin.net)}`]).join("\n");
    }catch(e){ return ""; }
  }
  // the reply as the page keeps it: scores 0–100, items a list of {label, score, good, fix}; anything else is no review
  const clamp = (v) => { const n = typeof v === "string" && v.trim() !== "" ? Number(v) : v; return typeof n === "number" && Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : null; };
  const txt = (v) => (v == null || typeof v === "object" ? "" : String(v));
  function cleanAi(ai){
    if(!ai || typeof ai !== "object") return null;
    const score = clamp(ai.score); if(score == null) return null;
    const items = (Array.isArray(ai.items) ? ai.items : []).filter((x) => x && typeof x === "object")
      .map((x) => ({ label: txt(x.label), score: clamp(x.score), good: txt(x.good), fix: txt(x.fix) }));
    return { score, summary: txt(ai.summary), items };
  }
  // 🖼 A review that comes back once the trainee has moved on to another activity (a simulation, a Knowledge Check) waits
  // for their next page: redrawing now would wipe what they are in the middle of there (a figure typed, boxes ticked, a
  // line being written). The grade is already saved, so the job's page, the Practice page and the dashboard show it next.
  function redrawLate(){
    if(!window.render) return;
    const a = document.activeElement, typing = !!a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName || "") || a.isContentEditable);
    if(typing || [...document.querySelectorAll(".px-box")].some((b) => b.offsetParent !== null)) return;
    window.render();
  }
  async function aiReview(m, r, prevBest, sub){
    const S = st(), id = m.id, ps = pieces(r), rec = () => (S.progress.practice || {})[id];
    // (the record now in the page may be a newer submission, from this window or another one: then this one is stale)
    const mine = () => { const p = rec(); return p && p.review && p.review.sub === sub ? p : null; };
    if(!ps.length || typeof window.api !== "function") return;
    const c = r.x.c;
    if(!mine()) return;
    mine().review.ai = { pending: true, at: new Date().toISOString() }; if(window.render) window.render();
    let ai = null, err = "";
    try{ ai = await window.api("/api/ai-review", { sim: m.sim, title: r.j.title, ask: r.j.ask(c), pieces: ps, figures: figuresOf(r.x),
      facts: `Client ${name(c)}, date of loss ${c.dol}, case ${c.caseNo}. Lien holders and providers: ${c.payees.map((p) => p.name).join("; ")}.` }); }
    catch(e){ err = /not switched on/i.test(e.message) ? "off" : (e.message || "unavailable"); }
    const p = mine(); if(!p) return;
    const got = cleanAi(ai);
    if(ai && !got && !err) err = "the review came back unreadable";
    if(got){
      const total = Math.round(r.score * (1 - AI_W) + got.score * AI_W);
      p.review.ai = Object.assign(got, { at: new Date().toISOString() });
      p.review.work = r.score; p.review.score = total; p.last = total; p.best = Math.max(prevBest, total);
    } else p.review.ai = { error: err || "unavailable" };
    if(typeof window.saveProgress === "function") window.saveProgress();
    redrawLate();
  }
  function aiHtml(rv){
    const a = rv && rv.ai; if(!a || typeof a !== "object") return "";
    // A review still "pending" after 3 minutes never finished (the page was closed or reloaded meanwhile): say so.
    if(a.pending && Date.now() - Date.parse(a.at || 0) > 180000) return `<section class="jb-ai"><h3>✍️ Writing review <small>AI</small></h3><p class="jb-ai-n">The AI review didn't finish (the page was closed or reloaded while it read). Your grade is the work alone: submit again to have your writing reviewed.</p></section>`;
    if(a.pending) return `<section class="jb-ai"><h3>✍️ Writing review <small>AI</small></h3><p class="jb-ai-n">Reading your e-mails…</p></section>`;
    if(a.error) return a.error === "off" ? "" : `<section class="jb-ai"><h3>✍️ Writing review <small>AI</small></h3><p class="jb-ai-n">The AI review couldn't run this time (${E(a.error)}). Your grade is the work alone; submit again to retry.</p></section>`;
    // (a review saved before replies were checked can hold anything: shown as far as it reads, never an error)
    const v = cleanAi(a); if(!v) return "";
    return `<section class="jb-ai"><h3>✍️ Writing review <small>AI · ${v.score}/100 · counts ${Math.round(AI_W * 100)}% of the grade</small></h3>
      ${v.summary ? `<p class="jb-ai-s">${E(v.summary)}</p>` : ""}
      <ol>${v.items.map((x) => `<li><b>${E(x.label)}</b>${x.score != null ? ` <span class="mono">${x.score}/100</span>` : ""}${x.good ? `<br>✓ ${E(x.good)}` : ""}${x.fix ? `<br>✎ ${E(x.fix)}` : ""}</li>`).join("")}</ol>
      ${rv.work != null ? `<p class="jb-ai-n">Your grade: the work ${E(rv.work)}/100 (80%) + the writing ${v.score}/100 (20%) = <b>${E(rv.score)}/100</b>.</p>` : ""}</section>`;
  }
  function html(m){
    const r = result(m); if(!r) return "";
    const c = r.x.c, F = window.LN_FIRM || {}, S = st(), p = ((S.progress || {}).practice || {})[m.id];
    const rv = p && p.submitted ? (p.review || { score: p.last, steps: p.steps || [] }) : null;
    const who = E((F.attorney || "Your attorney").split(",")[0]);
    const tools = ["file", "mail", "drafts", "sheet"].filter((k) => r.j.steps.some((t) => t.go === k));
    // 🧭 View 4's stage: the header (title, SKILL ACTIVITY, Your Task, 💡 Tips), 📂 Your Case, WHAT TO DO, then the tools and the hand-in
    return `<div class="jb jb-v4">
      <header class="jb-head"><div class="jb-head-t"><div class="jb-head-row"><h2>${E(r.j.title)}</h2><span class="jb-badge">Skill Activity</span></div>
        <p class="jb-sub"><b>Your Task:</b> a work order from ${E(F.attorney || "your attorney")}${F.name ? ` · ${E(F.name)}` : ""} · Re ${E(name(c))} · Case <span class="mono">${E(c.caseNo)}</span></p></div>
        <button type="button" class="jb-tips-b" onclick="CSJobs.tips('${m.id}')">💡 Tips</button></header>
      <section class="jb-order"><div class="jb-mail jb-case"><span class="jb-fold" aria-hidden="true">📂</span><div><div class="jb-yc">Your Case</div><p class="jb-ask">${E(r.j.ask(c))}</p></div></div></section>
      <div class="jb-body"><div class="jb-mid"><section class="jb-todo"><h3>What to do</h3><ol>${(r.j.todo || r.steps.filter((t) => !t.na).map((t) => t.t)).map((t) => `<li><span>${E(typeof t === "function" ? t(c) : t)}</span></li>`).join("")}</ol>
        <p class="jb-where"><b>🧰 Where:</b> ${(cwFor(r.j, c) ? ["🗂 CaseWorX"] : []).concat([...new Set(r.j.steps.map((t) => t.go === "drafts" || t.go === "file" ? "mail" : t.go))].map((k) => k === "mail" ? `✉️ Email${usesDocs(r.j, c) ? " (its 📁 Case File tab)" : ""}` : `${APP[k][0]} ${APP[k][1]}`)).join(" · ")}</p>
        ${CMS[r.key] && cwUrl(c) ? `<div class="jb-cms"><h4>🗂 Then, in CaseWorX <small>case ${E(cwRef(c))}</small></h4><ol>${CMS[r.key].map((t) => `<li><span>${E(t)}</span></li>`).join("")}</ol></div>` : ""}
        ${r.j.output ? `<p class="jb-out"><b>🎯 Hand in:</b> ${E(r.j.output)}</p>` : ""}</section>
      ${rv ? `<section class="jb-steps"><h3>${who}'s review <small>of your last submission</small></h3><ol>
        ${rv.steps.map((t) => { const g = t.w ? t.got / t.w : 0; return `<li class="${g >= 1 ? "ok" : g > 0 ? "part" : ""}"><span class="jb-ic">${g >= 1 ? "✓" : g > 0 ? "◐" : "✗"}</span><span class="jb-t">${E(t.t)}</span><b>${t.got}/${t.w}</b></li>`; }).join("")}
      </ol></section>${aiHtml(rv)}` : ""}</div>
      </div>
      <footer class="jb-actions">
        <aside class="jb-score">${rv ? `<div class="jb-ring ${rv.score >= 80 ? "pass" : ""}" style="--p:${rv.score}"><span>${rv.score}<small>/100</small></span></div>
          <p>${rv.score >= 80 ? "✓ Passing." : "Passing is 80: finish the job and submit again."}${p && p.submitted ? ` <span class="jb-best">Best ${p.best}/100 · submitted ${p.runs}×</span>` : ""}</p>` : `<div class="jb-ring" style="--p:0"><span>–<small>/100</small></span></div><p>Not submitted yet. Passing is 80.</p>`}
          <button class="btn ${rv ? "btn-ghost" : "btn-primary"}" onclick="CSJobs.submit('${m.id}')"${sending[m.id] ? " disabled" : ""}>📤 ${sending[m.id] ? "Submitting…" : rv ? "Submit again" : `Submit to ${who}`}</button>${rv && window.continueDay ? ` <button class="btn btn-primary" onclick="continueDay('${m.id}')">Continue Day ${window.dayOfModule(m.id) || ""} →</button>` : ""}</aside></footer>
    </div>`;
  }
  // 🧰 the work order's tools, for the Practice Lab's left panel: each pops up in its own window beside the worksheet.
  // 🗂 CaseWorX is the case (the client's file, read and updated there), so it comes first on every job; the course's own
  // 📁 Case Profile and 📁 Case File buttons are gone, as they repeated it. The documents a job opens are in the tool
  // windows' 📁 Case File tab, which the Email button names (CaseWorX's copy of the file lists them in one line each).
  function rail(m){
    const r = result(m); if(!r) return ""; const c = r.x.c;
    // ✍️ Drafts are inside ✉️ Email: one Email button (it opens on Drafts when the job writes letters but sends no e-mail itself)
    const uses = (k) => r.j.steps.some((t) => t.go === k), docs = usesDocs(r.j, c);
    const tools = [uses("mail") || (docs && !uses("drafts")) ? "mail" : uses("drafts") ? "drafts" : "", uses("sheet") ? "sheet" : ""].filter(Boolean);
    // (the CaseWorX card names the file, by its case number, and today's change to it; a case with no CaseWorX file keeps
    // the Case Profile)
    const cw = cwFor(r.j, c), today = CW_TODAY[r.key] || "";
    const caseB = cw ? `<button type="button" class="jb-tool jb-cw" onclick="CSJobs.openCw('${cw}')"><span class="jb-cw-h">🗂 CaseWorX${r.j.cwSearch ? " <small>search the client</small>" : ""}</span><small class="jb-cw-f">${E(cwRef(c))} · ${E(name(c))}</small>${today ? `<small class="jb-cw-t">Today: ${E(today)}</small>` : ""}</button>`
      : `<button type="button" class="jb-tool" onclick="CSJobs.open('${m.id}','profile')">📁 Case Profile</button>`;
    const toolB = (k) => k === "sheet" ? `<button type="button" class="jb-tool" onclick="CSJobs.open('${m.id}','sheet')">${APP.sheet[0]} ${APP.sheet[1]}</button>`
      : `<button type="button" class="jb-tool${docs ? " jb-tool2" : ""}" onclick="CSJobs.open('${m.id}','${k}')"><span class="jb-cw-h">✉️ Email</span>${docs ? `<small class="jb-cw-f">📁 Case File tab: the documents</small>` : ""}</button>`;
    return `<div class="jb-rail" aria-label="Your tools"><h3>🧰 Your tools</h3><p class="jb-rail-n">Each opens in its own window beside the worksheet.</p>
      ${caseB}${tools.map(toolB).join("")}</div>`;
  }
  // 💡 Tips: what the attorney checks, and how much each part is worth
  function tips(id){
    const m = (course().days || []).flatMap((d) => d.modules).find((x) => x.id === id), r = result(m); if(!r) return;
    window.overlay(`<div class="mh-day">💡 Tips</div><div class="mh-title">${E(r.j.title)}</div>`,
      `<div class="jb-tips"><p>Graded automatically from your own work when you press <b>📤 Submit</b>: your ${[...new Set(r.j.steps.map((s) => ({ file: "Case File", mail: "emails", drafts: "drafts", sheet: "Net Sheet" })[s.go]))].join(", ").replace(/, ([^,]*)$/, " and $1")}. Passing is <b>80</b>, and you can submit again as often as you like.</p><p>✍️ Where you write e-mails, an AI also reviews your writing (complete, accurate, professional, clear and safe): it counts 20% of the grade, and you get a tip for each e-mail.</p>
      <h4>What gets checked</h4><ol>${r.steps.filter((s) => !s.na).map((s) => `<li><span>${E(s.t)}</span><b class="mono">${s.w} pts</b></li>`).join("")}</ol>
      <p class="jb-tips-n">Your work here is your own case: it shows in the Lien Desk too.</p></div>`);
  }
  // the Skill Activity slide and the Practice Lab card: the steps at a glance
  function brief(m){ const r = result(m); return r ? { title: r.j.title, ask: r.j.ask(r.x.c), client: name(r.x.c), steps: r.steps.filter((s) => !s.na), score: r.score, apps: [...new Set(r.j.steps.map((s) => APP[s.go][0] + " " + APP[s.go][1]))], docs: usesDocs(r.j, r.x.c) } : null; }
  // the bar on top of the Lien Desk while a job is open
  function bar(){ const S = st(), id = S.jobFrom; if(!id) return ""; const m = (course().days || []).flatMap((d) => d.modules).find((x) => x.id === id), r = result(m); if(!r) return "";
    return `<div class="jb-bar"><button class="back-link" onclick="CSJobs.back()">← Back to the work order</button><b>📨 ${E(r.j.title)}</b><span>Submit it from the work order when you're done</span></div>`; }

  const CSS = `
.jb{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1.2fr) 230px;gap:14px;align-items:start;font-family:'League Spartan','Plus Jakarta Sans',system-ui,sans-serif;}
@media (max-width:1100px){ .jb{grid-template-columns:1fr;} }
.jb section,.jb aside{background:#fff;border:1px solid #E2E8F0;border-radius:14px;box-shadow:0 10px 24px -18px rgba(26,34,56,.45);}
.jb-order{border-top:3px solid #E8B84B !important;}
.jb-mail{padding:14px 16px;}
.jb-mhead{display:flex;gap:10px;align-items:center;margin-bottom:8px;font-size:18px;color:#1A2238;}
.jb-tag{background:#1A2238;color:#fff;border-radius:9999px;padding:3px 10px;font-size:12px;font-weight:700;white-space:nowrap;}
.jb dl{display:grid;grid-template-columns:52px 1fr;gap:3px 10px;margin:0 0 10px;font-size:14px;color:#1A2238;}
.jb dt{color:#1A2238;font-weight:700;} .jb dd{margin:0;}
.jb-ask{background:#F8FAFC;border-left:4px solid #D97724;border-radius:8px;padding:10px 12px;margin:0 0 10px;font-size:16px;line-height:1.45;color:#1A2238;font-weight:700;}
.jb-tools{display:flex;flex-wrap:wrap;gap:6px;margin:0;}
.jb-steps{padding:14px 16px;} .jb-steps h3{margin:0 0 8px;color:#1A2238;font-size:18px;} .jb-steps h3 small{font-weight:700;color:#1A2238;font-size:13px;margin-left:6px;}
.jb-steps ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px;}
.jb-steps li{display:grid;grid-template-columns:30px 1fr auto auto;gap:10px;align-items:center;border:1px solid #E2E8F0;border-radius:12px;padding:9px 10px;background:#fff;}
.jb-steps li.next{border-color:#D97724;box-shadow:0 0 0 2px rgba(217,119,36,.15);}
.jb-steps li.ok{background:#F0FDF4;border-color:#BBF7D0;}
.jb-ic{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#1A2238;color:#fff;font-weight:800;font-size:14px;}
.jb-steps li.ok .jb-ic{background:#15803D;} .jb-steps li.part .jb-ic{background:#B45309;}
.jb-t{font-size:15.5px;font-weight:700;color:#1A2238;line-height:1.3;} .jb-t small{display:block;font-weight:700;color:#1A2238;font-size:12.5px;margin-top:2px;}
.jb-steps li b{color:#1A2238;font-size:14px;}
.jb-steps ul.jb-how{margin:4px 0 0;padding-left:22px;display:grid;gap:10px;font-size:15.5px;line-height:1.45;color:#1e293b;list-style:disc;}
.jb-steps .jb-how li{display:list-item;border:0;border-radius:0;padding:0;background:none;}
.jb-score{padding:16px;text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center;}
.jb-ring{--p:0;width:128px;height:128px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#B45309 calc(var(--p)*1%), #E2E8F0 0);}
.jb-ring.pass{background:conic-gradient(#15803D calc(var(--p)*1%), #E2E8F0 0);}
.jb-ring span{width:100px;height:100px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:32px;font-weight:800;color:#1A2238;line-height:1;} .jb-ring small{font-size:13px;color:#1A2238;display:block;}
.jb-score p{margin:0;font-size:13.5px;color:#1A2238;} .jb-best{font-weight:700;} .jb-note{color:#1A2238 !important;font-size:12.5px !important;}
.jb-bar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#1A2238;color:#fff;border-radius:12px;padding:8px 14px;margin:0 0 10px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;}
.jb-bar .back-link{color:#fff;background:transparent;border:1px solid rgba(255,255,255,.4);border-radius:9999px;padding:4px 12px;cursor:pointer;font:inherit;font-weight:700;}
.jb-bar b{color:#E8B84B;} .jb-bar span{margin-left:auto;font-weight:700;}
/* 💻 readable on a laptop: bigger, bolder type */
.jb{grid-template-columns:minmax(0,1.2fr) minmax(0,1.2fr) 260px;gap:16px;}
.jb-mail{padding:18px 20px;} .jb-mhead{font-size:22px;font-weight:800;} .jb-tag{font-size:14px;padding:4px 12px;}
.jb dl{grid-template-columns:64px 1fr;font-size:17px;font-weight:700;gap:5px 12px;} .jb dt{font-weight:800;}
.jb-ask{font-size:20px;font-weight:700;line-height:1.5;padding:14px 16px;}
.jb-tools .btn{font-size:15.5px !important;font-weight:700 !important;padding:8px 14px !important;}
.jb-steps{padding:18px 20px;} .jb-steps h3{font-size:23px;font-weight:800;} .jb-steps h3 small{font-size:15px;font-weight:700;}
.jb-t{font-size:18px;font-weight:700;} .jb-steps li b{font-size:17px;} .jb-ic{width:32px;height:32px;font-size:16px;}
.jb-steps ul.jb-how{font-size:19px;font-weight:700;line-height:1.5;gap:14px;}
.jb-score{padding:20px;gap:10px;} .jb-ring{width:150px;height:150px;} .jb-ring span{width:118px;height:118px;font-size:40px;} .jb-ring small{font-size:15px;}
.jb-score p{font-size:16.5px;font-weight:700;} .jb-note{font-size:14.5px !important;} .jb-score .btn{font-size:17px !important;font-weight:800 !important;}
.jb-bar{font-size:16.5px;padding:10px 16px;}
.jb-mid{display:flex;flex-direction:column;gap:14px;min-width:0;}
.jb-todo{padding:18px 20px;} .jb-todo h3{margin:0 0 10px;color:#1A2238;font-size:23px;font-weight:800;}
.jb-todo ol{margin:0;padding-left:26px;display:grid;gap:10px;font-size:18px;font-weight:700;line-height:1.45;color:#1e293b;}
.jb-todo ol li::marker{color:#B45309;font-weight:800;}
.jb-cms{margin-top:14px;padding:12px 16px;border:1px solid #c7d2fe;background:#eef2ff;border-radius:10px;} .jb-cms h4{margin:0 0 8px;color:#1e3a8a;font-size:18px;font-weight:800;} .jb-cms h4 small{font-weight:700;color:#1A2238;margin-left:6px;} .jb-cms ol{font-size:16px !important;}
.jb-where,.jb-out{margin:12px 0 0;font-size:16.5px;font-weight:700;color:#1e293b;line-height:1.45;} .jb-where b,.jb-out b{color:#1A2238;}
.jb-graded{margin:10px 0 0;font-size:14.5px;font-weight:700;color:#1A2238;}
.jb-yc{font-size:15px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#A4501A;margin:0 0 6px;}
.sa-steps{margin:6px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;}
.sa-steps li{display:flex;gap:8px;align-items:flex-start;font-size:15px;} .sa-steps li i{font-style:normal;font-weight:800;color:#15803D;min-width:18px;}
`;
  if(typeof document !== "undefined" && document.head){ const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }
  window.CSJobs = { JOBS, CMS, cwUrl, cwRef, cwChip, CW_TODAY, has: (m) => !!jobOf(m), result, score: (m) => { const r = result(m); return r ? r.score : 0; }, sync, html, rail, brief, bar, open, openCw, back, submit, tips };
})();
