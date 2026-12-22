/* ============================================================
   📚 The Settlement and Liens Specialist course, in the CM course's format:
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
  title: "Settlement and Liens Specialist Training",
  track: "Settlement and Liens Specialist Track",
  headline: "Settlement and Liens Specialist Professional Development Workshop",
  // The trainee's role, as it signs the Lien Desk's letters.
  role: "Settlement and Liens Specialist",
  // The Lien Desk's two rounds of case work count on these days: the release, initial Net Sheet and Reduction Requests
  // on Day 4 (Lien Negotiation), the updated bills, final Net Sheet and Closing Statement on Day 5 (Closing).
  deskDays: { day1: 1, day2: 4, day3: 5 },
  days: [
    {
      day: 1,
      title: "Liens & Lien Balance Verification",
      theme: "Liens, Lien Holders & the LV Request",
      icon: "🔎",
      pickCaseWork: true,   // the Day card's 🧪 Practice Lab pick lists the case work too
      objectives: [
        "Explain what a lien is and why it is paid from the settlement before the client",
        "Name every possible lien holder and what each wants reimbursed",
        "Identify liens from intake: health insurance, Workers' Compensation and Child Support (Medicare, Medicaid and the VA are on Day 3)",
        "Spot pre-settlement funding, third-party funding and prior attorney liens",
        "Tell subrogation from a reduction",
        "Draft and send a Lien Balance Verification (LV) request by e-mail or e-filing, and confirm a balance given by phone in writing",
        "Read a Final Lien Ledger, spot duplicate liens, and keep the balance verification tracker current",
        "Name the LV file and log it with the Notes and Tasks templates",
        "Complete the recorded LV demo in 45 minutes or less"
      ],
      takeaways: [
        "A lien is paid from the settlement before the client is",
        "Identify every lien holder from the intake",
        "Verify every balance in writing with an LV request",
        "Spot duplicate liens and keep the tracker current"
      ],
      topics: [
        { h: "Liens & Lien Holders: What Liens Are, Lien Types, Subrogation and the Case Audit" },
        { h: "Workers' Comp, Child Support, Funding Companies and Prior Attorneys" },
        { h: "Lien Balance Verification: the Request Step by Step, the Final Lien Ledger and Tracking" },
        { h: "Duplicate Liens, ChartSwap and Key Takeaways" },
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
        { id: "d1-deck", kind: "slides", deck: "liens-key", slides: 31, pick: [1, 2, "settlement-key#12", "settlement-key#13", 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 18, 19, 20, 21, "settlement-key#19", 22, 23, 24, 25, 26, 27, "lv-essentials#30", "lv-essentials#31", 28, 29, 30], title: "Liens & Lien Holders",
          note: "What a lien is, who holds one and how to identify them. The health insurance subrogation workflow is taught on Day 2, ERISA and government plans on Day 3, and reductions on Day 4." },
        { id: "d1-video", kind: "video", title: "Liens, Lien Holders & Reductions",
          link: "https://drive.google.com/file/d/1rmdqifC5m_3c9FYDZkrzsUampVKmUMaY/view" },
        { id: "d1-liens-lab", kind: "practice", sim: "lv1-sim", title: "Lien Verification Email Sim", label: "LV Email Sim", note: "Search for John Doe's file in CaseWorX (not settled yet), identify every lien holder, and e-mail each one for a lien balance verification." },
        { id: "d1-lv-deck", kind: "slides", deck: "lv-essentials", slides: 37, pick: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 32, 33, 34, 35, 36, 37, 38, 39], title: "Lien Balance Verification Essentials",
          note: "The key slides of the Medical Lien Balance Verification Training (Days 2 and 3)." },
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
            { h: "🧪 Your Practice Lab job", rows: [
              ["The job", "Balance Verification (LV) Requests, on your assigned case in the 🗂 Lien Desk"],
              ["How", "The attorney gives you the job, not the steps: use what this lesson taught you to decide what it needs"],
              ["Graded", "Automatically from your work, when you submit it. The review then shows what's done and what's still open"]
            ] }
          ] },
        { id: "d1-practice", kind: "practice", sim: "lv", title: "Simulation: LV Request Drill", label: "Simulation",
          note: "Practice the LV request before your recorded demo: the file name, the subject line and the Notes and Tasks entries, checked as you go." },
        { id: "d1-lab", kind: "lab", stage: "day1", title: "Your Case: Verify Every Balance", label: "Case Activity",
          note: "Your assigned case, in the Lien Desk: read every bill, ledger, PIP log and lien letter on file, email each provider and lienholder for a current balance or payoff, and get the updated bill wherever the file is out of date. No Net Sheet yet: that starts on Day 4." },
        { id: "d1-lv-demo", kind: "video", title: "Recorded Demo: Sending a Lien Balance Verification Request", label: "LV Recorded Demo",
          note: "Watch this while you wait for your turn to perform your own LV demo.",
          link: "https://drive.google.com/file/d/1Q55zhsC-Oi2A1kQSo-CoBr3C7DsFmFmv/view" },
        { id: "d1-check", kind: "practice", sim: "cs1-check", title: "Knowledge Check", label: "Knowledge Check", note: "Questions on today's lessons, scored out of 100, with feedback on every answer." },
      ]
    },
    {
      day: 2,
      title: "Health Subrogation",
      theme: "The HI Subro Workflow, PIP & UM/UIM",
      icon: "💊",
      objectives: [
        "Explain a Notice of Lien: why the health plan waits to be repaid from the settlement, and what it covers",
        "Set up a health insurance subrogation claim from intake: the MVA questionnaire, transport, the HI card and member services",
        "Generate and send the Letter of Subrogation with a signed HIPAA and the HI card, and say how it was sent",
        "Confirm receipt within 15 to 30 days, and send a Lien Protection Letter when the company asks for 1P/3P information",
        "Review the subro lien against the bills: send an Abundance Letter for a missing claim, and a Removal Request for an unrelated one",
        "Request the final lien when the case moves to settlement, update the disbursement sheet, and weigh a cost-benefit analysis before fighting a bill",
        "Coordinate health insurance with PIP and UM/UIM"
      ],
      takeaways: [
        "A Notice of Lien means the plan expects repayment from the settlement",
        "Send the Letter of Subrogation with the signed HIPAA and the HI card",
        "Audit the lien against the bills: Abundance Letter or Removal Request",
        "Request the final lien before disbursing"
      ],
      topics: [
        { h: "What Health Insurance Subrogation Is, and Who Handles the Recovery" },
        { h: "Personal Insurance and Spotting a Subrogation Claim" },
        { h: "Initiating Subrogation: LOR, HIPAA & Critical Details" },
        { h: "The HI Subro Workflow: Notice of Lien to the Final Lien and the Ledger" },
        { h: "PIP, UM/UIM & Coordination of Benefits" }
      ],
      modules: [
        { id: "d2-hs-deck", kind: "slides", deck: "hs-essentials", slides: 33, pick: [1, 2, 3, 4, 5, 6, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 53, 54, 55, 56], title: "Health Insurance Subrogation",
          note: "The key slides of the five-day Health Insurance Subrogation Training." },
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
        { id: "d2-practice", kind: "practice", sim: "plans", title: "Simulation: Health Insurance Lien", label: "Simulation",
          note: "On your case: contact the health insurance's Member Services, identify the subrogation company, initiate subrogation with the Letter of Subrogation and the signed HIPAA, and get the plan's lien confirmed in writing." },
        { id: "d2-check", kind: "practice", sim: "cs2-check", title: "Knowledge Check", label: "Knowledge Check", note: "Questions on today's lessons, scored out of 100, with feedback on every answer." },
      ]
    },
    {
      day: 3,
      title: "ERISA & Government Plans",
      theme: "ERISA, Medicare, Medicaid, VA & TRICARE Liens",
      icon: "🏛️",
      objectives: [
        "Tell a self-funded ERISA plan from a fully insured one, and work Medicare, Medicaid, VA and TRICARE liens step by step",
        "Check the plan type before you ask for a reduction: it decides which rules you can lean on",
        "Audit a plan's itemization against the bills, and request the corrected or final lien in writing",
        "Never promise a client an ERISA reduction: escalate to the attorney"
      ],
      topics: [
        { h: "ERISA Plans: Why They Differ, Spotting One, the Workflow and Negotiation" },
        { h: "Medicare: the Conditional Payment Letter, the Demand and the Fixed Percentage Option" },
        { h: "Medicaid: the State's Lien, State Rules and Medicaid vs. Medicare" },
        { h: "Veterans Affairs (VA): the Assertion of Claim to Closure" },
        { h: "LSH portals: MediTrak™ (Medicare), PlanScope™ and SubroLink™ (the ERISA plan), StateClaim™ (Medicaid)" },
        { h: "Health Plan Guide: Whose Law Governs the Reduction" }
      ],
      takeaways: [
        "Check the plan type before asking for a reduction",
        "Self-funded ERISA: federal law and the plan's own terms govern",
        "Fully insured plan: state law governs the reduction",
        "Medicare, Medicaid, VA and TRICARE each follow their own recovery rules",
        "Request the plan documents when the letter doesn't say"
      ],
      trainerNotes: {
        "agenda": ["AM: ERISA & Government Plan Liens (the slides and the recorded session). PM: the LSH portals (PlanScope™ and SubroLink™ for the ERISA plan, MediTrak™ for Medicare, StateClaim™ for Medicaid), the Medicaid and Health Plan Guides, the VA & TRICARE simulation and the Knowledge Check."]
      },
      modules: [
        { id: "d2-deck", kind: "slides", deck: "erisa-key", slides: 23, pick: ["hs-essentials#7", "hs-essentials#10", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21], title: "ERISA Plans",
          note: "ERISA plans: why they differ, self-funded vs. fully insured, spotting one, the workflow and negotiation." },
        { id: "d3-erisa-portal", kind: "practice", sim: "portal-erisa", title: "LSH PlanScope™ & SubroLink™: the ERISA Plan Lien", label: "Portal Activity",
          note: "Classify John's plan on LSH PlanScope™ (the Form 5500 filing search), then work the lien on LSH SubroLink™ (the plan administrator's recovery portal): documents, plan documents, disputes, the reduction request and the close-out." },
        { id: "d3-medicare", kind: "slides", deck: "erisa-key", slides: 12, pick: [22, "hs-essentials#8", "hs-essentials#9", "liens-key#14", "hs-essentials#34", "hs-essentials#35", "hs-essentials#36", "hs-essentials#37", "hs-essentials#38", "hs-essentials#39", 23, 24], title: "Medicare",
          note: "Medicare from intake to the final demand: the Conditional Payment Letter, why it must be paid, and the Fixed Percentage Option." },
        { id: "d3-medicare-portal", kind: "practice", sim: "portal-medicare", title: "LSH MediTrak™: the Medicare Lien", label: "Portal Activity",
          note: "On LSH MediTrak™, the Medicare recovery portal: report the case, upload the Proof of Representation, dispute unrelated claims, submit the settlement, check the Final Demand and pay it within 60 days." },
        { id: "d3-medicaid", kind: "slides", deck: "erisa-key", slides: 18, pick: ["liens-key#15", "liens-key#16", 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, "hs-essentials#40", "hs-essentials#41", "hs-essentials#42", "hs-essentials#43", "hs-essentials#44", "hs-essentials#45"], title: "Medicaid",
          note: "Medicaid's statutory right to be repaid: identifying it, notifying the state, its lien amount and each state's rules." },
        { id: "d3-medicaid-guide", kind: "guide", title: "Medicaid Lien Guide", label: "Medicaid Lien Guide",
          sections: [
            { h: "Where Medicaid's right comes from", rows: [
              ["Federal law", "Every state Medicaid program must seek repayment from liable third parties, and the recipient assigns their medical-payment rights to the state (42 U.S.C. § 1396a(a)(25), § 1396k)"],
              ["State law", "Each state's statute creates the lien, says how notice is given and sets the recovery formula"],
              ["Managed care", "A Medicaid managed care plan (MCO) may assert its own lien for what it paid: confirm whether the state, the MCO or both are claiming"]
            ], p: "Find out at intake whether the client is on Medicaid, and notify the state's Third Party Liability (TPL) unit early." },
            { h: "What the Supreme Court says", rows: [
              ["Arkansas v. Ahlborn (2006)", "The state may recover only from the part of the settlement that is for medical expenses, not the whole settlement"],
              ["Wos v. E.M.A. (2013)", "A state can't take a fixed one-third of every settlement without a way to prove a lower medical share"],
              ["Gallardo v. Marstiller (2022)", "The state may recover from the part for past and future medical expenses"]
            ], p: "Allocation arguments are the attorney's: you flag them, and hold the disputed amount in trust." },
            { h: "State formulas: examples", rows: [
              ["Florida (§ 409.910(11)(f))", "Fees deemed 25% of the recovery; after fees and taxable costs, Medicaid takes half of what remains, capped at what it paid. The attorney can ask an administrative judge for a lower amount"],
              ["Pro-rata states", "Medicaid's lien is reduced by its share of the fees and costs, like Medicare's procurement-cost reduction"],
              ["Every state", "Check the state's own statute and its TPL unit's forms: the formula, the notice and the payment rules differ"]
            ] },
            { h: "The Medicaid lien, step by step", rows: [
              ["1. Notify", "Tell the TPL unit about the claim; get the Notice of Lien and the claims history"],
              ["2. Audit", "Dispute every claim that isn't accident-related, with records"],
              ["3. Report the settlement", "Send the total recovery, the fees and the costs"],
              ["4. Final amount", "Get the state's final lien in writing (apply the formula and check it)"],
              ["5. Pay and release", "Pay from the trust account and get the satisfaction of lien before the client's share goes out"]
            ] },
            { h: "Medicaid vs. Medicare", rows: [
              ["Who runs it", "Medicaid: each state (and its MCOs). Medicare: the federal government"],
              ["Amount", "Medicaid: the state's formula and Ahlborn/Gallardo limits. Medicare: conditional payments less procurement costs"],
              ["Deadline", "Medicaid: the state's rules. Medicare: 60 days from the Final Demand"]
            ] }
          ] },
        { id: "d3-medicaid-portal", kind: "practice", sim: "portal-medicaid", title: "LSH StateClaim™: the Medicaid Lien", label: "Portal Activity",
          note: "On LSH StateClaim™, the state Medicaid recovery portal: find the case, dispute unrelated claims, report the settlement and work the state's recovery formula." },
        { id: "d3-va", kind: "slides", deck: "erisa-key", slides: 11, pick: ["liens-key#17", 35, 36, 37, 38, 39, 40, 41, 42, 43, 44], title: "Veterans Affairs (VA)",
          note: "A VA assertion of claim: identifying VA care, itemized charges, limited negotiation and closing the lien." },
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
        { id: "d3-gov-lab", kind: "practice", sim: "gov-plans", title: "Simulation: VA & TRICARE Letters", label: "Simulation", note: "Act on the VA and TRICARE letters that land on the file." },
        { id: "d3-erisa-check", kind: "practice", sim: "cs3e-check", title: "Knowledge Check", label: "Knowledge Check", note: "Questions on today's lesson, scored out of 100, with feedback on every answer." },
      ]
    },
    {
      day: 4,
      title: "Settlement Negotiation & Reductions",
      theme: "Releases, Process Questions, Reduction Requests & the Initial Net Sheet",
      icon: "⚖️",
      pickCaseWork: true,   // the Day card's 🧪 Practice Lab pick lists the case work too
      objectives: [
        "Explain the post-settlement process, and how you work with attorneys, clients and providers",
        "Explain a settlement release, what the client waives, and why the terms are reviewed with the client",
        "Hold the ethical line: the decision to settle is the client's, and offers and counteroffers belong to the attorney",
        "Tell statutory, contractual and medical provider liens apart, and know the documents a case needs",
        "Work a settled case from the executed release to the Reduction Requests",
        "Square every bill with the PIP log, and draft the initial Net Sheet",
        "Build a persuasive Bill Reduction Request under the firm's naming convention and subject line",
        "Give every reduction a reason and the math, in writing, handle each outcome (approved, rejected or a counter offer), and get a written payoff"
      ],
      topics: [
        { h: "Settlement Negotiation: the Post-Settlement Process, Liens, Resistance, the Release, the Net Sheet and the Closing Statement" },
        { h: "Digital Handouts: Required Documents, Settlement Resistance, Settlement Release, Net Sheet, Closing Statement" },
        { h: "Answering Process Questions (individual activity)" },
        { h: "Reductions: Subrogation vs. Reduction, the Eight Steps and Medical Bill Reductions" },
        { h: "Know Your Tools: the Lien Desk, Case File, PIP Log, Net Sheet, and Email with its Drafts" },
        { h: "Your Case: the Release, the Initial Net Sheet and the Reduction Request" },
        { h: "The Initial Net Sheet" },
        { h: "Reduction & Disbursement Training" }
      ],
      takeaways: [
        "The decision to settle is the client's",
        "Review the release terms with the client",
        "Square every bill with the PIP log",
        "Every reduction needs a reason and the math, in writing",
        "Get the payoff in writing"
      ],
      trainerNotes: {
        "agenda": ["AM: Settlement Negotiation, the Digital Handouts and Answering Process Questions, then the discussion. PM: Reductions, Know Your Tools and Your Case (the release, the initial Net Sheet and the Reduction Request)."],
        "d4-questions": [
          "If time is limited, use only the five ★ Core questions.",
          "After the discussion, send these materials in the training GC: https://drive.google.com/drive/folders/16YmI2zIJYxqbAeyYIaTxzYSapTv7ukz-",
          "Discussion folder: https://drive.google.com/drive/folders/1sQRjiWureRoEK1eyS2t6rG5SCb91QL2w"
        ]
      },
      modules: [
        { id: "d4-deck", kind: "slides", deck: "settlement-key", slides: 32, pick: [1, 2, 3, 4, 5, 6, 7, 8, 9, 15, 16, 17, 18, 20, 21, 28, 29, 30, 31, 32, 33, 34, 35, 37, 38, 39, 40, 44, 45, 46, 47, 48], title: "Settlement Negotiation", group: "AM · Settlement Negotiation & Process Questions",
          note: "Releases, settlement resistance, the net sheet and the closing statement." },
        { id: "d4-practice", kind: "practice", sim: "settlement", title: "Simulation: Settlement Negotiation", label: "Simulation", group: "AM · Settlement Negotiation & Process Questions",
          note: "An offer comes in: prepare what the attorney needs, handle a resistant client and review the release, within your role." },
        { id: "d3-deck", kind: "slides", group: "PM · Lien Negotiation & Reductions", slides: 33, pick: ["liens-key#31", 1, 7, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 21, 23, 24, "settlement-key#22", "settlement-key#23", "settlement-key#24", "settlement-key#25", "settlement-key#26", "settlement-key#27", "hs-essentials#46", "hs-essentials#47", "hs-essentials#48", "hs-essentials#49", "hs-essentials#50", "hs-essentials#51", "hs-essentials#52", 26, 28, 29, 33], deck: "reductions-key", title: "Reductions",
          note: "The reduction lessons from the Lien Negotiator deck: when lien negotiation starts, subrogation vs. reduction, the eight steps from the third-party payors to close-out, and medical bill reductions." },
        { id: "d3-tools", kind: "tools", group: "PM · Lien Negotiation & Reductions", title: "Know Your Tools", label: "Know Your Tools",
          note: "Everything you use to work a settled case, before you start yours.",
          items: [
            { icon: "🗂", name: "Lien Desk", what: "Your assigned case, start to finish: Tasks, Case File, Email (with its Drafts) and the Net Sheet in one place.", how: "Top bar → 🗂 Lien Desk, or the Case Activity step.", go: "desk" },
            { icon: "📁", name: "Case File", what: "The release(s), the settlement letter, itemized bills and ledgers, the PIP log, lien notices and payoff letters, the cost ledger and the retainer.", how: "Check every date: a bill or payoff can be out of date." },
            { icon: "📊", name: "PIP Log", what: "What the PIP carrier paid each provider, and when. The provider's own ledger can lag behind it.", how: "Square every bill with it: charges – PIP – other payments – adjustments = balance owed." },
            { icon: "🧮", name: "Net Sheet", what: "NET SETTLEMENT CALCULATIONS: settlement, fees, expenses, medical bills, non-medical liens, total net settlement.", how: "✓ Check initial sheet (Day 4) and ✓ Check final sheet (Day 5) tell you what ties out." },
            { icon: "✉️", name: "Email", what: "Your inbox for the case: the trainer, each provider's billing office, the lienholders and the client.", how: "Subject: Type of Request | LAST NAME, FIRST NAME. Include the client's full name and DOL." },
            { icon: "✍️", name: "Email › Drafts", what: "Inside Email: write the BILL REDUCTION REQUEST letter and the SETTLEMENT CLOSING STATEMENT, with a live preview, then attach them to your e-mail.", how: "✉️ Email → ✍️ Drafts. Name them: MED - Provider's name - Reduction Request (your first name) · Client's Name – Closing Statement (your name)." },
            { icon: "🔎", name: "NPI Lookup", what: "Find a provider that isn't easily identifiable.", how: "npino.com, or npidb.org.", link: "https://npino.com/" },
            { icon: "🏅", name: "Automated Grader", what: "Scores each round of case work out of 100, with what earned and missed points.", how: "Lien Desk → 📋 Tasks shows your score; it updates as you work." }
          ] },
        { id: "d2-plans-lab", kind: "practice", group: "PM · Lien Negotiation & Reductions", sim: "hs5-sim", title: "Simulation: Draft and Send the Reduction Requests", label: "Simulation", note: "Draft a Reduction Request for every bill you can reduce on your case, and send each one to billing." },
        { id: "d3-practice", kind: "practice", group: "PM · Lien Negotiation & Reductions", sim: "negotiation", title: "Simulation: Reduction Call with a Provider", label: "Simulation",
          note: "Work out the pro-rata figures, then take the call with Riverton Spine & Rehab's billing office: every reduction needs a reason and the math, in writing." },
        { id: "d3-lab", kind: "lab", group: "PM · Lien Negotiation & Reductions", stage: "day2", title: "Your Case: the Release, the Initial Net Sheet and the Reduction Request", label: "Case Activity",
          note: "You're assigned a settled case. Download the Settlement Release(s) and handle the process from there: email the release(s) to your trainer, who sends back the fully executed release. Once it's in, draft the initial Net Sheet, up to the point where you'll send the Reduction Request." },
        { id: "d3-netsheet", kind: "netsheet", group: "PM · Lien Negotiation & Reductions", stage: "initial", title: "The Initial Net Sheet", label: "Initial Net Sheet",
          note: "Work your case's Net Sheet right here: the settlement, the fee, the expenses, and each provider's balance squared with the PIP log. Then ✓ Check initial sheet." },
        { id: "d3-training", kind: "videos", group: "PM · Lien Negotiation & Reductions", title: "Reduction & Disbursement Training", label: "Training Video",
          note: "How reductions are asked for, agreed and paid out of the settlement.",
          items: [
            { title: "Reduction & Disbursement Training", label: "Training Video", link: "https://drive.google.com/file/d/1rv1Vwatczu3JVegzpEA_pAMxwXsO0EIl/view" }
          ] },
        { id: "d4-questions", kind: "questions", title: "Process Questions", label: "Process Questions", group: "AM · Settlement Negotiation & Process Questions",
          naming: "Closing_Specialist_Process_Questions_Answers (your name)",
          // core: the five the facilitator uses when time is limited. keys: the automated grader's key concepts, each
          // a group of words of which any one counts (a stem like "negotiat" matches negotiate / negotiation).
          questions: [
            { q: "Analyze the specific responsibilities of a settlement and liens specialist in relation to the post-settlement process. How do they interact with attorneys, clients, and providers?", core: true, keys: [["post-settlement", "after settlement", "after the settlement", "settlement funds", "disburse"], ["attorney"], ["client"], ["provider", "lienholder", "lien holder"], ["negotiat", "reduc"]] },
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
          ] },
        { id: "d3-check", kind: "practice", sim: "cs3-check", title: "Knowledge Check", label: "Knowledge Check", note: "Questions on today's lessons, scored out of 100, with feedback on every answer." }
      ]
    },
    {
      day: 5,
      title: "Closing & Settlement Demo",
      theme: "Final Net Sheet, Closing Statement & Disbursement",
      icon: "🧾",
      pickCaseWork: true,   // the Day card's 🧪 Practice Lab pick lists the case work too
      objectives: [
        "Request updated bills and payoffs where the file is out of date, and get every final payoff in writing",
        "Get an answer on every Reduction Request and finalize the Net Sheet with the agreed amounts",
        "Draft the Closing Statement and make it match the Net Sheet exactly",
        "Send the Closing Statement with the Settlement Release Form(s) to the client, under the firm's naming conventions",
        "Disburse from the trust account in the right order, once the funds clear, and close every lien in writing",
        "Pass the live demo: Net Sheet, Reduction Request and Closing Statement"
      ],
      takeaways: [
        "Nothing goes out until the funds clear in trust",
        "Request updated bills where the file is out of date",
        "The Closing Statement must match the Net Sheet exactly",
        "Never disburse without the final payoff letter",
        "Follow the naming conventions and subject lines"
      ],
      topics: [
        { h: "The Final Net Sheet & the Closing Statement: Updated Bills, Final Payoffs, Closing Statement Rules and Naming" },
        { h: "Disbursement & the Trust Account: Good Funds, Disputed Funds, the Disbursement Order, Lien Releases and Minors" },
        { h: "Live Demo: Drafting and Sending the Reduction Request and the Closing Statement" },
        { h: "Demo Guide: Naming Conventions, Subject Lines and Letter Templates" },
        { h: "Your Case: Updated Bills, Reductions and the Closing Statement" },
        { h: "The Final Net Sheet" },
        { h: "Shadowing and Training Video Viewing" },
        { h: "Materials for Additional Reference" }
      ],
      trainerNotes: {
        "agenda": ["AM: the two lessons (The Final Net Sheet & the Closing Statement; Disbursement & the Trust Account), the Tutorial Demo Recording and the Demo Guide, then the case activity. PM: the live demo, then Shadowing and Training Video Viewing."],
        "d3-demo": ["Send the Demo Guide's reminders and instructions in the training GC, with the two folders (reference materials, and the completed sample outputs)."],
        "d5-shadowing": ["Communicate with the shadow buddy and give them the list of attendees. Remind trainees in the training GC of their shadowing time and to set the To-Do: Shadowing Settlement and Liens Specialist Role. If no shadowing buddy is available, these recorded shadowing videos stand in for it."],
        "done": [
          "Facilitator's Reference for the Demo (Reduction Request, Settlement Release Forms and Closing Statement). Activity 1.1, Francesse: https://drive.google.com/file/d/1Mtwe--GLG9DbvXzVCMFICvC5mzEVmm6d/view · Activity 1.2, La'norris: https://drive.google.com/file/d/1Vnlead_ANzvmm2XjF0H-cIR6-oBqsBv7/view",
          "Materials for the demo: https://drive.google.com/drive/folders/1sljuF-iV-HRf_i7hLcck8iNBq6TnfHES",
          "The demo answer keys are not on this page. Keep them with the trainers."
        ]
      },
      modules: [
        { id: "d5-cs-deck", kind: "slides", deck: "closing-key", group: "AM · Closing & Disbursement Lessons", title: "The Final Net Sheet & the Closing Statement", label: "Lesson",
          pick: ["settlement-key#36", 1, 2, 3, 4, 5, 6, "settlement-key#41", 7, "settlement-key#42", "settlement-key#43", 8, 9], slides: 13,
          note: "Finalize the Net Sheet with current bills, written payoffs and agreed reductions, then build the Closing Statement from it, to the cent." },
        { id: "d5-disb-deck", kind: "slides", deck: "closing-key", group: "AM · Closing & Disbursement Lessons", title: "Disbursement & the Trust Account", label: "Lesson",
          pick: [10, "reductions-key#3", "settlement-key#10", 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22], slides: 15,
          note: "Follow the money out of the trust account: good funds, disputed funds, the disbursement order through Accounting, lien releases, and the ledger back to $0.00." },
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
            ], pre: "Good day!\n\nWe would like to take this opportunity to thank you for the excellent medical care and treatment provided to our client- LAST NAME, FIRST NAME of the client - DOL mm/dd/yyyy. At this time, we are asking for your assistance in helping us reduce their bill. Kindly see the attached bill reduction request for our client.\n\nIf you have any questions, please do not hesitate to contact us.\n\nHoping for your kind consideration. Thank you.\n\nBest regards,\n[complete name of the VA]\nSettlement and Liens Specialist\n[work email add]\n[office phone #]",
              example: "Good day!\n\nWe would like to take this opportunity to thank you for the excellent medical care and treatment provided to our client, PETIT PAPA, FRANCESSE - DOL 01/23/2023.\n\nAt this time, we are requesting your assistance in reducing their bill. Please see the attached bill reduction request for our client.\n\nIf you have any questions, please do not hesitate to contact us.\n\nWe appreciate your kind consideration and thank you in advance.\n\nBest Regards,\n[Your complete name]\nSettlement and Liens Specialist\n[your work email]\nPhone Number: [office phone #]" },
            { h: "Second half: Final Net Sheet Drafting and Closing Statement Drafting", rows: [
              ["Naming convention", "Client's Name – Closing Statement (your name)"],
              ["Two types of settlement", "Name each Settlement Release Form by its type: Client's Name – Settlement Release Form BI · Client's Name – Settlement Release Form UM"],
              ["Subject line", "LAST NAME, FIRST NAME of the client - Closing Statement and Settlement Release Form/s"],
              ["Example", "DOE, JOHN TEST - Closing Statement and Settlement Release Form/s"]
            ], pre: "Good day!\n\nCongratulations on your case settlement! I hope this message finds you well. Please find attached your closing statement and settlement release for your review and signature. Kindly review the documents, sign them, and return them to me once completed.\n\nIf you have any questions, please feel free to reach out.\n\nThank you for your prompt attention.\n\nBest regards," },
            { h: "Before you close the file: the Disbursement Request to Accounting", rows: [
              ["When", "Once the client's signed Closing Statement is back"],
              ["Send to", "The Accounting Department (it cuts the checks from the trust account)"],
              ["Attach", "The client's signed Closing Statement and the fully executed Settlement Release(s)"],
              ["Subject line", "Disbursement Request | LAST NAME, FIRST NAME of the client"],
              ["Example", "Disbursement Request | DOE, JOHN TEST"],
              ["Before the file closes", "Accounting confirms every check is out and the client's trust ledger is at $0.00; save its Disbursement Ledger to the case file"]
            ] }
          ] },
        { id: "d5-practice", kind: "practice", sim: "disbursement", title: "Simulation: Closing & Disbursement", label: "Simulation", group: "Live Demo · Your Case",
          note: "Before your own case: the order of closing work, the disbursement through Accounting, the trust ledger to $0.00, and the mistakes that stop a disbursement." },
        { id: "d5-lab", kind: "lab", stage: "day3", title: "Your Case: Updated Bills, Reductions and the Closing Statement", label: "Case Activity", group: "Live Demo · Your Case",
          note: "Continue your case, step by step, just like the demo: request updated bills and payoffs where the file is out of date (the provider sends the corrected bill), get an answer on every Reduction Request (send any you haven't yet), finalize the Net Sheet, draft the Closing Statement, send it with the Settlement Release Form(s) to the client, and once it is signed, send Accounting the Disbursement Request before the file closes." },
        { id: "d5-netsheet", kind: "netsheet", stage: "final", title: "The Final Net Sheet", label: "Final Net Sheet", group: "Live Demo · Your Case",
          note: "Finalize your Net Sheet here: the corrected bills, the updated payoffs and each agreed reduction. Then ✓ Check final sheet. Your Closing Statement must match it exactly." },
        { id: "d5-call", kind: "practice", sim: "closing-call", aiCall: "Closing Statement Calls", title: "Call Simulator: Walk the Client Through the Closing Statement", label: "Call Simulator", group: "Live Demo · Your Case",
          note: "Your client calls about the Closing Statement and asks about each line before signing: the fee, the costs, each bill and lien, and the net. Answer from your own final figures, send it for e-signature on LSH SignDesk™, and close the file." },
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
