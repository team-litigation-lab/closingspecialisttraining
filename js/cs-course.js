/* ============================================================
   📚 The Closing Specialist course, in the CM course's format:
   the dashboard's Day cards → a day's Objectives page (what the trainee
   will be able to do, and the day's outline) → the day's steps, one at a
   time: the Training Agenda, then each module, then Day complete.
   This is the one place the course content is written down.

   day        — the day's number. Progress is saved against it (the trainee
                record's dayProgress[<day>], which the Portal reads), so never
                renumber a day.
   title      — the day's title (the Day card's head, the day's pages).
   theme      — the short theme on the Day card's pill and the agenda.
   objectives — "By the end of today you'll be able to …".
   topics     — the day's outline, in deck order, with the slides each covers.
   modules    — the day's modules, in order. Each has a stable id (progress is
                saved against it too) and is one of:
                  kind "slides" — a lesson deck kept on this site: deck is its id in
                                 js/cs-decks.js (the slide images in decks/<deck>/,
                                 built by decks/build_decks.py).
                  kind "practice" — a practice session or simulation, played on the
                                 stage: sim is its id in js/cs-practice.js.
                  kind "deck"  — a Canva deck. link: the Canva view link
                                 (canva.com/design/<id>/<token>/view); the page
                                 embeds it as …/view?embed, so trainees see the
                                 slides, never the editor.
                  kind "video" — a recorded session on Google Drive. link: the
                                 file link (drive.google.com/file/d/<id>/view);
                                 the page embeds it as …/preview. The file must
                                 be shared with whoever takes the course (the
                                 legalsupporthelp.com Workspace, or anyone with
                                 the link), or the player asks them to sign in.
   A module is complete when the trainee moves on from it (Next), and the day
   when they finish its last step.

   An admin can replace a module's address without a deploy: Admin → Course
   links (stored in settings:course by module id; an empty box goes back to
   this file).
   ============================================================ */
window.LN_COURSE = {
  title: "Closing Specialist Training",
  track: "Closing Specialist Track",
  headline: "Closing Specialist Professional Development Workshop",
  // The trainee's role, as it signs the Lien Desk's letters.
  role: "Closing Specialist",
  // The Lien Desk's two rounds of case work count on these days: the release, initial Net Sheet and Reduction Requests
  // on Day 3 (Lien Negotiation), the updated bills, final Net Sheet and Closing Statement on Day 5 (Closing).
  deskDays: { day2: 3, day3: 5 },
  days: [
    {
      day: 1,
      title: "Liens & Lien Balance Verification",
      theme: "Liens, Lien Holders & the LV Request",
      icon: "🔎",
      objectives: [
        "Explain what a lien is and why it is paid from the settlement before the client",
        "Name every possible lien holder and what each wants reimbursed",
        "Identify liens from intake: health insurance, Medicare, Medicaid, VA, Workers' Compensation and Child Support",
        "Spot pre-settlement funding, third-party funding and prior attorney liens",
        "Tell subrogation from a reduction",
        "Draft and send a Lien Balance Verification (LV) request by e-mail or e-filing, and confirm a balance given by phone in writing",
        "Read a Final Lien Ledger, spot duplicate liens, and keep the balance verification tracker current",
        "Name the LV file and log it with the Notes and Tasks templates",
        "Complete the recorded LV demo in 45 minutes or less"
      ],
      topics: [
        { h: "What Liens Are and Who Holds Them", slides: "1–6" },
        { h: "Lien Negotiation, Subrogation and Reduction", slides: "7–9" },
        { h: "The Eight Steps: Third-Party Payors to Close-Out", slides: "10–15" },
        { h: "Medical Bill Reductions", slides: "16–17" },
        { h: "Lien Balance Verification Essentials: Why Verify, the Request Step by Step, the CMS, the Final Lien Ledger and Tracking", slides: "LV 1–21" },
        { h: "Who Can Place a Lien, Duplicate Liens, ChartSwap and Key Takeaways", slides: "LV 22–34" },
        { h: "Tutorial Video: Lien Balance Verification Request" },
        { h: "LV Guide: Naming Convention, Notes & Tasks Templates, Subject Line" },
        { h: "Recorded Demo: Sending a Lien Balance Verification Request" }
      ],
      trainerNotes: {
        "agenda": ["AM: the liens deck and recorded session, then the LV Tutorial Video. PM: the recorded LV demo (45 minutes max), then shadowing."],
        "d1-lv-demo": [
          "All trainees must be fully prepared to perform their scheduled demonstrations. A missed demonstration due to unpreparedness counts as a missed performance and is not rescheduled.",
          "The only valid reason to reschedule is a Training Team factor: lack of time in the session, a scheduling conflict the training team caused, or a technical limitation.",
          "LV Demo metric, Time Management & Efficiency: the ideal completion time is 45 minutes. Going beyond it is a significant deduction."
        ]
      },
      modules: [
        { id: "d1-deck", kind: "slides", deck: "liens-key", title: "Liens, Lien Holders & Reductions", slides: 32,
          note: "The key slides. The full deck is in this day's handouts." },
        { id: "d1-video", kind: "video", title: "Liens, Lien Holders & Reductions",
          link: "https://drive.google.com/file/d/1rmdqifC5m_3c9FYDZkrzsUampVKmUMaY/view" },
        { id: "d1-liens-lab", kind: "practice", sim: "lv1-sim", title: "Simulation: Liens and the Settlement Math", label: "Simulation", note: "Work John Doe's settled file: read the incoming documents, send and log the LV requests, then check the balances that come back and work out John's net." },
        { id: "d1-lv-deck", kind: "slides", deck: "lv-essentials", title: "Lien Balance Verification Essentials", slides: 36,
          note: "The key slides of the Medical Lien Balance Verification Training (Days 2 and 3). Both full decks are in this day's handouts." },
        { id: "d1-lv-tutorial", kind: "video", title: "Tutorial Video: Lien Balance Verification Request", label: "LV Tutorial",
          note: "Take notes as you watch: they become your process guide for the demo.",
          link: "https://drive.google.com/file/d/1wRXRh8TySsosyxurXzhtCYwbXDJyN9A9/view" },
        { id: "d1-lv-guide", kind: "guide", title: "LV Guide", label: "LV Guide",
          sections: [
            { h: "Naming convention", rows: [
              ["File name", "MED – Lien Holder(Provider) – Lien Balance Verification mm.dd.yyyy (your first name)"],
              ["NPIM", "Put the doctor's name after the medical provider's name"],
              ["Example", "MED - RDG(NPIM Dr. Fabito) - Lien Balance Verification 08.17.2022 (jane)"]
            ] },
            { h: "Sending the request", rows: [
              ["How", "E-mail or e-filing"],
              ["Subject line", "Name of the client - Name of the lien holder (medical provider) - Request for Lien Verification"]
            ] },
            { h: "Report format, Notes tab", preLabel: "Notes tab template", pre: "Sent filename w/o va's name. Saved in Meds and Docs tab. Thank you. (va's first name)",
              p: "Highlight the filename, right-click and paste the internal link." },
            { h: "Report format, Tasks tab", preLabel: "Tasks tab template", pre: "mm/dd/yyyy Sent LV request to lien holder (medical provider). Saved in Meds and Docs tab. Thank you. (va's first name)" },
            { h: "The demo", rows: [
              ["Time limit", "45 minutes. Going beyond it is a significant deduction under Time Management & Efficiency."],
              ["Graded on", "Drafting, naming, dispatch and the Notes/Tasks templates"],
              ["Be ready", "A demo missed because you weren't prepared counts as a missed performance and is not rescheduled."]
            ] }
          ] },
        { id: "d1-practice", kind: "practice", sim: "lv", title: "Simulation: LV Request Drill", label: "Simulation",
          note: "Practice the LV request before your recorded demo: the file name, the subject line and the Notes and Tasks entries, checked as you go." },
        { id: "d1-lv-demo", kind: "video", title: "Recorded Demo: Sending a Lien Balance Verification Request", label: "LV Recorded Demo",
          note: "Watch this while you wait for your turn to perform your own LV demo.",
          link: "https://drive.google.com/file/d/1Q55zhsC-Oi2A1kQSo-CoBr3C7DsFmFmv/view" },
        { id: "d1-check", kind: "practice", sim: "cs1-check", title: "Knowledge Check", label: "Knowledge Check", note: "Questions on today's lessons, scored out of 100, with feedback on every answer." },
        { id: "d1-handouts", kind: "files", title: "Handouts", label: "Handouts",
          note: "The full deck, to keep and read after the session.",
          items: [
            { title: "The Lien Negotiator Role · Part 1 (full deck)", link: "/handouts/std-ln1.pdf" },
            { title: "Medical Lien Balance Verification Training · Day 1", link: "/handouts/std-lv1.pdf" },
            { title: "Medical Lien Balance Verification Training · Day 2", link: "/handouts/std-lv2.pdf" },
            { title: "Medical Lien Balance Verification Training · Day 3", link: "/handouts/std-lv3.pdf" }
          ] }
      ]
    },
    {
      day: 2,
      title: "Health Subrogation",
      theme: "The HI Subro Workflow, ERISA & Government Plans",
      icon: "💊",
      objectives: [
        "Explain a Notice of Lien: why the health plan waits to be repaid from the settlement, and what it covers",
        "Set up a health insurance subrogation claim from intake: the MVA questionnaire, transport, the HI card and member services",
        "Generate and send the Letter of Subrogation with a signed HIPAA and the HI card, and say how it was sent",
        "Confirm receipt within 15 to 30 days, and send a Lien Protection Letter when the company asks for 1P/3P information",
        "Review the subro lien against the bills: send an Abundance Letter for a missing claim, and a Removal Request for an unrelated one",
        "Request the final lien when the case moves to settlement, update the disbursement sheet, and weigh a cost-benefit analysis before fighting a bill",
        "Request a reduction and handle each outcome: approved, rejected or a counter offer",
        "Tell a self-funded ERISA plan from a fully insured one, and work Medicare, Medicaid, VA and TRICARE liens step by step"
      ],
      topics: [
        { h: "What Health Insurance Subrogation Is", slides: "Essentials 1–6" },
        { h: "Types of Health Insurance", slides: "Essentials 7–10" },
        { h: "Initiating Subrogation", slides: "Essentials 11–14" },
        { h: "LOR, HIPAA & Critical Details", slides: "Essentials 15–18" },
        { h: "The HI Subro Workflow: Notice of Lien to the Final Lien and the Ledger", slides: "Essentials 19–28" },
        { h: "Medicare & Medicaid", slides: "Essentials 29–36" },
        { h: "Reductions, PIP & UM/UIM", slides: "Essentials 37–43" },
        { h: "ERISA Liens: Basics, Verification and Negotiation", slides: "ERISA 1–13" },
        { h: "Government Plans: Medicare, Medicaid & the VA", slides: "ERISA 14–18" },
        { h: "Health Plan Guide: Whose Law Governs the Reduction" }
      ],
      modules: [
        { id: "d2-hs-deck", kind: "slides", deck: "hs-essentials", title: "Health Subrogation Essentials", slides: 53,
          note: "The key slides of the five-day Health Insurance Subrogation Training. Each full deck is in this day's handouts." },
        { id: "d2-hi-guide", kind: "guide", title: "HI Subro Guide", label: "HI Subro Guide",
          sections: [
            { h: "The Notice of Lien", p: "A health plan's notice that it paid accident-related claims and expects to be repaid from the settlement. It is a lien on the settlement: the plan waits for the firm to reimburse it when the case resolves.",
              links: [ { t: "📄 Sample: Notice of Statutory Subrogation Lien (Global Health Blue-Shield)", u: "/decks/docs/notice-of-statutory-subrogation-lien.pdf" } ] },
            { h: "The workflow, step by step", rows: [
              ["1 · Intake", "Check the intake for the MVA questionnaire"],
              ["2 · Transport", "Confirm whether the client was transported to the hospital"],
              ["3 · HI information", "Call member services (the number on the back of the HI card): how to send the LOR and HIPAA, and whether they handle subrogation. Never give out the defendant's insurance or claim number."],
              ["4 · CMS", "Set up the health subro information in the CMS"],
              ["5 · Letter of Subrogation", "Generate it, attach the signed HIPAA, and state how it's sent (fax, first-class mail or email)"],
              ["6 · Send", "Send the letter with the HI card by fax, email or regular mail"],
              ["7 · Confirm receipt", "Verify within 15 to 30 days that it was received and a case set up (the initial lien typically takes 30 days). If the company requires 1P/3P information, send a Lien Protection Letter."],
              ["8 · Review the lien", "Save it in the health insurance tab and update the amount. Every claim (hospital, ER physician, radiology, ambulance) must match the bills. Missing but paid → Abundance Letter. Unrelated → Removal Request."],
              ["9 · Final lien", "When the case moves to settlement, request the final lien (some companies want the settlement information first), and update the disbursement sheet"]
            ] },
            { h: "Before you fight a bill", rows: [
              ["Cost-benefit analysis", "Weigh the bill's amount against the work it takes to remove it. Pick your battles."],
              ["The ledger", "Dates and services must link to the incident; check for missing bills, and request bills and records only when you need them"],
              ["Reduction outcomes", "Approved (pay the reduced amount) · Rejected · Counter offer (they may ask for the settlement information)"],
              ["Before disbursing", "Never issue settlement proceeds without the final payoff letter"]
            ] }
          ] },
        { id: "d2-practice", kind: "practice", sim: "plans", title: "Simulation: Health Subrogation", label: "Simulation",
          note: "Work Global Health Blue-Shield's Notice of Lien to the final payoff, set up and audit Peach State's lien, then act on the ERISA and government plan letters on three files." },
        { id: "d2-deck", kind: "slides", deck: "erisa-key", title: "ERISA & Government Plan Liens", slides: 44,
          note: "The key slides. The full deck is in this day's handouts." },
        { id: "d2-video", kind: "video", title: "Health Subrogation: ERISA & Government Plan Liens",
          link: "https://drive.google.com/file/d/1sUjQCpEqkrvf802Ck23aajx4Z2ox8zgE/view" },
        { id: "d2-plan-guide", kind: "guide", title: "Health Plan Guide", label: "Health Plan Guide",
          sections: [
            { h: "Whose law governs the reduction", rows: [
              ["Fully insured group plan", "State law governs the reduction"],
              ["ERISA self-funded plan", "Federal law and the plan's own terms: the Made Whole and Common Fund doctrines may not apply"],
              ["Medicare, Medicaid, VA & TRICARE", "Each program's own recovery rules and process"]
            ], p: "Check the plan type before you ask for a reduction: it decides which rules you can lean on." },
            { h: "Audit the lien before it's paid", rows: [
              ["Itemization", "Match every charge on the plan's itemization to the bills and the accident's dates of service"],
              ["Unrelated charges", "Ask for any charge unrelated to the accident to be removed"],
              ["Request it in writing", "Request the corrected or final lien in writing, and keep it with the file"]
            ] }
          ] },
        { id: "d2-plans-lab", kind: "practice", sim: "hs5-sim", title: "Simulation: TRICARE, ERISA, Reductions and PIP", label: "Simulation", note: "Work TRICARE, ERISA and personal plans, a reduction request and counter offer, UM/UIM and PIP against health insurance." },
        { id: "d2-check", kind: "practice", sim: "cs2-check", title: "Knowledge Check", label: "Knowledge Check", note: "Questions on today's lessons, scored out of 100, with feedback on every answer." },
        { id: "d2-handouts", kind: "files", title: "Handouts", label: "Handouts",
          note: "The full decks, to keep and read after the session.",
          items: [
            { title: "Health Insurance Subrogation Training · Day 1", link: "/handouts/std-hs1.pdf" },
            { title: "Health Insurance Subrogation Training · Day 2", link: "/handouts/std-hs2.pdf" },
            { title: "Health Insurance Subrogation Training · Day 3", link: "/handouts/std-hs3.pdf" },
            { title: "Health Insurance Subrogation Training · Day 4", link: "/handouts/std-hs4.pdf" },
            { title: "Health Insurance Subrogation Training · Day 5", link: "/handouts/std-hs5.pdf" },
            { title: "The Lien Negotiator Role · Part 2: ERISA & Government Plans (full deck)", link: "/handouts/std-ln2.pdf" },
            { title: "Sample: Notice of Statutory Subrogation Lien", link: "/decks/docs/notice-of-statutory-subrogation-lien.pdf" }
          ] }
      ]
    },
    {
      day: 3,
      title: "Lien Negotiation & Reductions",
      theme: "Reduction Requests & the Initial Net Sheet",
      icon: "🤝",
      objectives: [
        "Work a settled case from the executed release to the Reduction Requests",
        "Square every bill with the PIP log: charges – PIP – other payments – adjustments = balance owed",
        "Draft the initial Net Sheet: settlement, fees, expenses, medical bills and liens",
        "Draft a Bill Reduction Request under the firm's naming convention and subject line",
        "Give every reduction a reason and the math, in writing, and get a written payoff"
      ],
      topics: [
        { h: "Reductions: Subrogation vs. Reduction, the Eight Steps and Medical Bill Reductions", slides: "1–18" },
        { h: "Know Your Tools: the Lien Desk, Case File, PIP Log, Net Sheet, Email and Drafts" },
        { h: "Your Case: the Release, the Initial Net Sheet and the Reduction Request" },
        { h: "The Initial Net Sheet" },
        { h: "Reduction & Disbursement Training" }
      ],
      modules: [
        { id: "d3-deck", kind: "slides", deck: "reductions-key", title: "Reductions", slides: 33,
          note: "The reduction lessons from the Lien Negotiator deck: when lien negotiation starts, subrogation vs. reduction, the eight steps from the third-party payors to close-out, and medical bill reductions." },
        { id: "d3-tools", kind: "tools", title: "Know Your Tools", label: "Know Your Tools",
          note: "Everything you use to work a settled case, before you start yours.",
          items: [
            { icon: "🗂", name: "Lien Desk", what: "Your assigned case, start to finish: Tasks, Case File, Email, Net Sheet and Drafts in one place.", how: "Top bar → 🗂 Lien Desk, or the Case Activity step.", go: "desk" },
            { icon: "📁", name: "Case File", what: "The release(s), the settlement letter, itemized bills and ledgers, the PIP log, lien notices and payoff letters, the cost ledger and the retainer.", how: "Check every date: a bill or payoff can be out of date." },
            { icon: "📊", name: "PIP Log", what: "What the PIP carrier paid each provider, and when. The provider's own ledger can lag behind it.", how: "Square every bill with it: charges – PIP – other payments – adjustments = balance owed." },
            { icon: "🧮", name: "Net Sheet", what: "NET SETTLEMENT CALCULATIONS: settlement, fees, expenses, medical bills, non-medical liens, total net settlement.", how: "✓ Check initial sheet (Day 3) and ✓ Check final sheet (Day 5) tell you what ties out." },
            { icon: "✉️", name: "Email", what: "Your inbox for the case: the trainer, each provider's billing office, the lienholders and the client.", how: "Subject: Type of Request | LAST NAME, FIRST NAME. Include the client's full name and DOL." },
            { icon: "✍️", name: "Drafts", what: "The BILL REDUCTION REQUEST letter and the SETTLEMENT CLOSING STATEMENT, with a live preview.", how: "MED - Provider's name - Reduction Request (your first name) · Client's Name – Closing Statement (your name)." },
            { icon: "🔎", name: "NPI Lookup", what: "Find a provider that isn't easily identifiable.", how: "npino.com, or npidb.org.", link: "https://npino.com/" },
            { icon: "🏅", name: "Automated Grader", what: "Scores each round of case work out of 100, with what earned and missed points.", how: "Lien Desk → 📋 Tasks shows your score; it updates as you work." }
          ] },
        { id: "d3-practice", kind: "practice", sim: "negotiation", title: "Simulation: Reduction Call with a Provider", label: "Simulation",
          note: "Work out the pro-rata figures, then take the call with Riverton Spine & Rehab's billing office: every reduction needs a reason and the math, in writing." },
        { id: "d3-lab", kind: "lab", stage: "day2", title: "Your Case: the Release, the Initial Net Sheet and the Reduction Request", label: "Case Activity",
          note: "You're assigned a settled case. Download the Settlement Release(s) and handle the process from there: email the release(s) to your trainer, who sends back the fully executed release. Once it's in, draft the initial Net Sheet, up to the point where you'll send the Reduction Request." },
        { id: "d3-netsheet", kind: "netsheet", stage: "initial", title: "The Initial Net Sheet", label: "Initial Net Sheet",
          note: "Work your case's Net Sheet right here: the settlement, the fee, the expenses, and each provider's balance squared with the PIP log. Then ✓ Check initial sheet." },
        { id: "d3-training", kind: "videos", title: "Reduction & Disbursement Training", label: "Training Video",
          note: "How reductions are asked for, agreed and paid out of the settlement.",
          items: [
            { title: "Reduction & Disbursement Training", label: "Training Video", link: "https://drive.google.com/file/d/1rv1Vwatczu3JVegzpEA_pAMxwXsO0EIl/view" }
          ] },
        { id: "d3-check", kind: "practice", sim: "cs3-check", title: "Knowledge Check", label: "Knowledge Check", note: "Questions on today's lessons, scored out of 100, with feedback on every answer." }
      ]
    },
    {
      day: 4,
      title: "Settlement Negotiation",
      theme: "Releases, Settlement Resistance & Process Questions",
      icon: "⚖️",
      objectives: [
        "Explain the post-settlement process, and how you work with attorneys, clients and providers",
        "Tell statutory, contractual and medical provider liens apart, and what each means legally",
        "Know the documents a case needs, from a simple case to one with third-party liens, child support and extensive treatment",
        "Build a persuasive reduction request: what providers weigh, and the documentation that moves them",
        "Explain a settlement release, what the client waives, and why the terms are reviewed with the client",
        "Hold the ethical line: the decision to settle is the client's, and offers and counteroffers belong to the attorney"
      ],
      topics: [
        { h: "Settlement Negotiation: the Post-Settlement Process, Liens, Resistance, the Release, the Net Sheet and the Closing Statement" },
        { h: "Digital Handouts: Required Documents, Settlement Resistance, Settlement Release, Net Sheet, Closing Statement" },
        { h: "Answering Process Questions (individual activity)" }
      ],
      trainerNotes: {
        "agenda": ["AM: the Digital Handouts, then Answering Process Questions. PM: the discussion."],
        "d4-questions": [
          "If time is limited, use only the five ★ Core questions.",
          "After the discussion, send these materials in the training GC: https://drive.google.com/drive/folders/16YmI2zIJYxqbAeyYIaTxzYSapTv7ukz-",
          "Discussion folder: https://drive.google.com/drive/folders/1sQRjiWureRoEK1eyS2t6rG5SCb91QL2w"
        ]
      },
      modules: [
        { id: "d4-deck", kind: "slides", deck: "settlement-key", title: "Settlement Negotiation", group: "AM · Answering Process Questions",
          note: "Releases, settlement resistance, the net sheet and the closing statement. The full deck is in this day's handouts." },
        { id: "d4-handouts", kind: "files", title: "Digital Handouts", label: "Digital Handouts", group: "AM · Answering Process Questions",
          note: "Individual activity: read these before you answer the process questions.",
          items: [
            { title: "Required Documents", link: "https://drive.google.com/file/d/1StatfcTr35aMbYdM6_rSTLlSa-spKuz5/view" },
            { title: "Settlement Resistance", link: "https://drive.google.com/file/d/1jBDzp-duJfdKEaCwN8FLQbXGI63cHpk5/view" },
            { title: "Settlement Release", link: "https://drive.google.com/file/d/1jGDi755qwt8voha7AQbcPHjDFiuAC8Du/view" },
            { title: "Net Sheet", link: "https://drive.google.com/file/d/1DoNix0hVil6jPpcPQoiuOd8D4ZhGZ4fC/view" },
            { title: "Closing Statement", link: "https://drive.google.com/file/d/1Mj926nXo1mZoRFFuhfeGdD8xROHX0j4H/view" },
            { title: "Settlement Negotiation (full deck)", link: "/handouts/std-settlement.pdf" }
          ] },
        { id: "d4-practice", kind: "practice", sim: "settlement", title: "Simulation: Settlement Negotiation", label: "Simulation", group: "AM · Answering Process Questions",
          note: "An offer comes in: prepare what the attorney needs, handle a resistant client and review the release, within your role." },
        { id: "d4-check", kind: "practice", sim: "cs4-check", title: "Knowledge Check", label: "Knowledge Check", note: "Questions on today's lesson, scored out of 100, with feedback on every answer." },
        { id: "d4-questions", kind: "questions", title: "Process Questions", label: "Process Questions", group: "AM · Answering Process Questions",
          naming: "Closing_Specialist_Process_Questions_Answers (your name)",
          // core: the five the facilitator uses when time is limited. keys: the automated grader's key concepts, each
          // a group of words of which any one counts (a stem like "negotiat" matches negotiate / negotiation).
          questions: [
            { q: "Analyze the specific responsibilities of a closing specialist in relation to the post-settlement process. How do they interact with attorneys, clients, and providers?", core: true, keys: [["post-settlement", "after settlement", "after the settlement", "settlement funds", "disburse"], ["attorney"], ["client"], ["provider", "lienholder", "lien holder"], ["negotiat", "reduc"]] },
            { q: "Analyze the difference between statutory, contractual, and medical provider liens. What are the legal implications of each?", keys: [["statut"], ["contract"], ["medical provider", "provider lien", "letter of protection", "lop"], ["law", "legal", "enforce"], ["priority", "must be paid", "repay", "reimburs"]] },
            { q: "Compare the documentation required for a simple case with one that includes third-party liens, child support obligations, and extensive treatment.", keys: [["release"], ["net sheet", "closing statement"], ["bill", "ledger", "itemiz"], ["pip", "eob", "payment log"], ["child support", "third-party", "third party", "lien letter", "lien notice"]] },
            { q: "Analyze the typical factors providers consider when agreeing to a medical bill reduction (e.g., settlement amount, client hardship).", core: true, keys: [["settlement amount", "limited settlement", "policy limit"], ["hardship"], ["total", "other liens", "all liens", "lien"], ["paid", "pip", "insurance"], ["prompt", "quick", "fast", "lump"]] },
            { q: "Assess how persuasive documentation (e.g., settlement amount, lien summary, client hardship letter) influences negotiation outcomes.", core: true, keys: [["settlement amount", "settlement"], ["lien summary", "summary"], ["hardship"], ["document", "evidence", "proof"], ["persua", "likel", "accept", "approv"]] },
            { q: "Analyze the purpose of a settlement release and its binding nature once signed. What rights does the client waive?", keys: [["release"], ["final", "binding", "cannot", "no longer"], ["waive", "give up", "gives up", "surrender"], ["future", "further", "additional"], ["claim", "sue", "lawsuit"]] },
            { q: "Evaluate the importance of reviewing the release terms with the client. What issues could arise if the client signs without understanding?", keys: [["review", "explain", "walk"], ["understand"], ["sign"], ["dispute", "complain", "surprise", "confus"], ["liens", "responsib"]] },
            { q: "Analyze how the closing statement reflects the full financial breakdown of a personal injury case.", core: true, keys: [["gross", "settlement amount"], ["fee"], ["cost", "expense"], ["medical", "bill", "lien"], ["net"]] },
            { q: "Evaluate the role of transparency in the closing statement. How does it support trust and prevent disputes?", keys: [["transparen", "clear", "itemiz"], ["trust"], ["dispute", "complain", "question"], ["client"], ["sign", "acknowledg", "agree"]] },
            { q: "Analyze the net sheet's function in summarizing what the client will receive after deductions. Why must it match the closing statement exactly?", core: true, keys: [["net sheet"], ["deduct", "fee", "cost", "lien"], ["receive", "net", "take home", "take-home"], ["match", "same", "consisten", "exact"], ["closing statement"]] },
            { q: "Judge whether the net sheet should be presented before or after lien negotiations are finalized and why.", keys: [["before", "after"], ["final", "finaliz", "agreed", "approved"], ["reduc", "negotiat"], ["accurate", "exact", "change", "estimate"], ["client"]] },
            { q: "Assess whether it's appropriate for the legal team to pressure clients to accept settlements. Where is the ethical boundary?", keys: [["pressure", "coerc", "force"], ["ethic", "professional", "rule"], ["client"], ["decision", "decide", "choice", "informed", "right"], ["attorney", "advice", "advise", "recommend"]] }
          ] }
      ]
    },
    {
      day: 5,
      title: "Closing & Settlement Demo",
      theme: "Final Net Sheet, Closing Statement & Disbursement",
      icon: "🧾",
      objectives: [
        "Request updated bills and payoffs where the file is out of date",
        "Send the Reduction Requests and finalize the Net Sheet with the agreed amounts",
        "Draft the Closing Statement and make it match the Net Sheet exactly",
        "Send the Closing Statement with the Settlement Release Form(s) to the client, under the firm's naming conventions",
        "Pass the live demo: Net Sheet, Reduction Request and Closing Statement"
      ],
      topics: [
        { h: "Live Demo: Drafting and Sending the Reduction Request and the Closing Statement" },
        { h: "Demo Guide: Naming Conventions, Subject Lines and Letter Templates" },
        { h: "Your Case: Updated Bills, Reductions and the Closing Statement" },
        { h: "The Final Net Sheet" },
        { h: "Shadowing and Training Video Viewing" },
        { h: "Materials for Additional Reference" }
      ],
      trainerNotes: {
        "agenda": ["AM: the Tutorial Demo Recording and the Demo Guide, then the case activity. PM: the live demo, then Shadowing and Training Video Viewing."],
        "d3-demo": ["Send the Demo Guide's reminders and instructions in the training GC, with the two folders (reference materials, and the completed sample outputs)."],
        "d5-shadowing": ["Communicate with the shadow buddy and give them the list of attendees. Remind trainees in the training GC of their shadowing time and to set the To-Do: Shadowing Closing Specialist Role. If no shadowing buddy is available, these recorded shadowing videos stand in for it."],
        "done": [
          "Facilitator's Reference for the Demo (Reduction Request, Settlement Release Forms and Closing Statement). Activity 1.1, Francesse: https://drive.google.com/file/d/1Mtwe--GLG9DbvXzVCMFICvC5mzEVmm6d/view · Activity 1.2, La'norris: https://drive.google.com/file/d/1Vnlead_ANzvmm2XjF0H-cIR6-oBqsBv7/view",
          "Materials for the demo: https://drive.google.com/drive/folders/1sljuF-iV-HRf_i7hLcck8iNBq6TnfHES",
          "The demo answer keys are not on this page. Keep them with the trainers."
        ]
      },
      modules: [
        { id: "d3-demo", kind: "video", title: "Drafting and Sending Reduction Request and Closing Statement", label: "Live Demo", group: "Live Demo · Tutorial Demo Recording",
          note: "While you review this recording to prepare for your demo, keep the Demo Guide's reference materials open: they are the ones used in the sample demo.",
          link: "https://drive.google.com/file/d/1EcVjtKuR-cYQ-K3QomaADzBiJ05Apu6X/view" },
        { id: "d5-guide", kind: "guide", title: "Demo Guide", label: "Demo Guide", group: "Live Demo · Reference",
          sections: [
            { h: "Reference materials", links: [
              { t: "📁 Demo Reference Materials", u: "https://drive.google.com/drive/folders/1mWDS1zvxFk09QQZcuT-txI_lNk0N_ebB" },
              { t: "📁 Completed Net Sheet, Reduction Request Letter & Closing Statement (sample demo output)", u: "https://drive.google.com/drive/folders/1d7O-IOP6fVJu8rC08V4INEmJKlV3ocCf" },
              { t: "🔎 NPI lookup: npino.com", u: "https://npino.com/" },
              { t: "🔎 Alternative: npidb.org", u: "https://npidb.org/" }
            ], p: "For medical providers that are not easily identifiable, use Google search or the National Provider Identifier (NPI) lookup sites." },
            { h: "First half: Initial Net Sheet Drafting and Medical Reduction Request", rows: [
              ["Naming convention", "MED - Provider's name - Reduction Request (your first name only)"],
              ["Example", "MED - Medview Inc. - Reduction Request (Michelle)"],
              ["Subject line", "Type of Request | LAST NAME, FIRST NAME of the client"],
              ["Example", "Billing Reduction Request | DOE, JOHN TEST"]
            ], pre: "Good day!\n\nWe would like to take this opportunity to thank you for the excellent medical care and treatment provided to our client- LAST NAME, FIRST NAME of the client - DOL mm/dd/yyyy. At this time, we are asking for your assistance in helping us reduce their bill. Kindly see the attached bill reduction request for our client.\n\nIf you have any questions, please do not hesitate to contact us.\n\nHoping for your kind consideration. Thank you.\n\nBest regards,\n[complete name of the VA]\nClosing Specialist\n[work email add]\n[office phone #]",
              example: "Good day!\n\nWe would like to take this opportunity to thank you for the excellent medical care and treatment provided to our client, PETIT PAPA, FRANCESSE - DOL 01/23/2023.\n\nAt this time, we are requesting your assistance in reducing their bill. Please see the attached bill reduction request for our client.\n\nIf you have any questions, please do not hesitate to contact us.\n\nWe appreciate your kind consideration and thank you in advance.\n\nBest Regards,\n[Your complete name]\nClosing Specialist\n[your work email]\nPhone Number: [office phone #]" },
            { h: "Second half: Final Net Sheet Drafting and Closing Statement Drafting", rows: [
              ["Naming convention", "Client's Name – Closing Statement (your name)"],
              ["Two types of settlement", "Name each Settlement Release Form by its type: Client's Name – Settlement Release Form BI · Client's Name – Settlement Release Form UM"],
              ["Subject line", "LAST NAME, FIRST NAME of the client - Closing Statement and Settlement Release Form/s"],
              ["Example", "DOE, JOHN TEST - Closing Statement and Settlement Release Form/s"]
            ], pre: "Good day!\n\nCongratulations on your case settlement! I hope this message finds you well. Please find attached your closing statement and settlement release for your review and signature. Kindly review the documents, sign them, and return them to me once completed.\n\nIf you have any questions, please feel free to reach out.\n\nThank you for your prompt attention.\n\nBest regards," }
          ] },
        { id: "d5-practice", kind: "practice", sim: "disbursement", title: "Simulation: Closing & Disbursement", label: "Simulation", group: "Live Demo · Your Case",
          note: "Before your own case: the order of closing work, the trust ledger to $0.00, and the mistakes that stop a disbursement." },
        { id: "d5-lab", kind: "lab", stage: "day3", title: "Your Case: Updated Bills, Reductions and the Closing Statement", label: "Case Activity", group: "Live Demo · Your Case",
          note: "Continue your case, step by step, just like the demo: request updated bills and payoffs where the file is out of date (the provider sends the corrected bill), send your Reduction Requests, finalize the Net Sheet, draft the Closing Statement, and send it with the Settlement Release Form(s) to the client." },
        { id: "d5-netsheet", kind: "netsheet", stage: "final", title: "The Final Net Sheet", label: "Final Net Sheet", group: "Live Demo · Your Case",
          note: "Finalize your Net Sheet here: the corrected bills, the updated payoffs and each agreed reduction. Then ✓ Check final sheet. Your Closing Statement must match it exactly." },
        { id: "d5-shadowing", kind: "videos", title: "Shadowing and Training Video Viewing", label: "Training & Shadowing Videos", group: "PM · Shadowing and Training Video Viewing",
          note: "Please go over these videos for your next task.",
          items: [
            { title: "Lien Negotiator Recording", label: "Training Video", link: "https://drive.google.com/file/d/1stDohvUe3okRlq7HB8qU5uTfgD6e3I6h/view" },
            { title: "Kenneth, September 27", label: "Shadowing Video", link: "https://drive.google.com/file/d/1q0J7C0Fz1G7OsPooJLK_1bRg8VaHl-6p/view" }
          ] },
        { id: "d5-check", kind: "practice", sim: "cs5-check", title: "Knowledge Check", label: "Knowledge Check", note: "Questions on today's demo and the closing work, scored out of 100, with feedback on every answer." },
        { id: "d5-reference", kind: "videos", title: "Materials for Additional Reference", label: "Reference Videos", group: "Materials for Additional Reference",
          note: "Shadowing videos for additional reference.",
          items: [
            { title: "Kenneth, September 28", label: "Shadowing Video", link: "https://drive.google.com/file/d/16VEGXqkzxDVLcwadQXNbfWhUPicZweHP/view" },
            { title: "Discussion with Kenneth", label: "Shadowing Video", link: "https://drive.google.com/file/d/1CMfB9tqOFrWamJfm-VZGtRX8wELiWXFa/view" },
            { title: "Bill, August 25, with William Allanigue (more in Tagalog)", label: "Shadowing Video", link: "https://drive.google.com/file/d/1Nq9oXyPmxcll2Yob4PKz3MZ4yNvGCTUh/view" }
          ] }
      ]
    }
  ]
};

/* The embeddable address for a share link. Returns "" for anything that isn't
   a Canva design or a Drive file, so a typo never puts a stranger's page in the frame. */
window.lnEmbed = {
  deck: function(link){
    var m = /^https:\/\/(?:www\.)?canva\.com\/design\/([A-Za-z0-9_-]+)\/([A-Za-z0-9_-]+)/.exec(String(link || "").trim());
    return m ? "https://www.canva.com/design/" + m[1] + "/" + m[2] + "/view?embed" : "";
  },
  video: function(link){
    var s = String(link || "").trim();
    var m = /^https:\/\/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/.exec(s) || /^https:\/\/drive\.google\.com\/open\?id=([A-Za-z0-9_-]+)/.exec(s);
    return m ? "https://drive.google.com/file/d/" + m[1] + "/preview" : "";
  },
  // The embed address for a module of either kind, and the page "Open in a new tab" goes to (the viewer, never the Canva editor).
  embed: function(kind, link){ return kind === "video" ? this.video(link) : this.deck(link); },
  page: function(kind, link){ var e = this.embed(kind, link); return kind === "video" ? e.replace(/\/preview$/, "/view") : e.replace(/\?embed$/, ""); }
};
