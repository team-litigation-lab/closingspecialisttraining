/* ============================================================
   🎯 Practice sessions and simulations, played inside a day's steps (module kind "practice", sim: <id>).

   A sim is a run of scenarios; a scenario is a case brief and its steps, answered one at a time, each with
   feedback before the next. Step kinds:
     choice — a question (optionally a line someone says to you: who + line) and options; one is right (ok: true).
              Every option has feedback (fb). Worth 1 point.
     fields — boxes to type in (a file name, a subject line, a Notes entry …). Each box is checked against its
              rule (re: a regular expression, matched case-insensitively after the text is tidied: dashes made
              plain, spaces squeezed). Worth 1 point per box. answer: what a right answer looks like.
     number — a figure to work out. answer, tol (how close counts), unit ("$" or "%"). Worth 1 point.
     order  — steps to put in order (items, listed in the right order; the page shuffles them). Worth 1
              point per item in its right place.
   The score is the points earned out of the points there are, out of 100. Each run is saved to the trainee's
   progress:<id> as practice[<module id>] = { best, last, runs, at }, and Admin → Trainees → ✍️ Answers shows it.
   ============================================================ */
window.CS_PRACTICE = {
  lv: {
    title: "LV Request Drill",
    intro: "Three of John Doe's lien balance verification requests, worked the way the LV Guide sets them out: draft, name, send and log each one, then check what comes back. Today's date in these cases is 11/26/2026, and (your first name) is your own first name.",
    scenarios: [
      {
        title: "John Doe · Riverside Orthopedics",
        brief: ["Client: John Doe · DOB 04/18/1985 · DOL 06/03/2026 · Claim No. AC-552871 · Case No. 26-0418",
          "Today: 11/26/2026",
          "Meds tab, Riverside Orthopedics:",
          "· Status: treating on a lien",
          "· Dates of service: 06/10/2026 – 09/22/2026",
          "· Amount billed to date: $7,850.00",
          "· Requests by e-mail: billing@riversideortho.example"],
        steps: [
          { t: "choice", q: "You open John's file in the CMS to start the request. Where do you build the letter?", options: [
            { a: "Meds tab → Medical LOR & Lien Balance Verification → Lien BV for Provider and Lien Holder → the \"Lien BV v2 – Provider and Lien Holder (Date)\" template", ok: true, fb: "Right. Start from Riverside's entry in the Meds tab and use the Lien BV v2 template, so every request looks the same and nothing is left out." },
            { a: "Write a fresh e-mail to the billing office from your inbox", fb: "The request is built in the CMS from the Lien BV v2 template in the Meds tab, so it's on file and complete." },
            { a: "Re-use the Letter of Representation that went to Riverside at intake", fb: "An LOR announces representation; it doesn't ask for a balance. Use the Lien BV v2 template in the Meds tab." }
          ] },
          { t: "choice", q: "Your draft shows John's name, the DOL and Riverside's name. What else goes in before it's sent?", options: [
            { a: "John's claim number, date of birth and case number, the dates of service, and the amount claimed to date", ok: true, fb: "Right. The billing office needs enough to find the account and check the figure: full name, claim number, DOB, case number, the dates of service and the amount claimed." },
            { a: "Nothing: the name and DOL are enough to find him", fb: "A name and DOL often aren't enough. Add the claim number, DOB, case number, dates of service and the amount claimed." },
            { a: "The settlement amount, so they know what's available", fb: "An LV request asks for the balance; it doesn't share the settlement. Add the identifiers and service details instead." }
          ] },
          { t: "fields", q: "Name the file and write the e-mail's subject line.", fields: [
            { label: "File name", re: "^med - riverside orthopedics - lien balance verification 11\\.26\\.2026 \\([a-z][a-z .'-]*\\)$", answer: "MED - Riverside Orthopedics - Lien Balance Verification 11.26.2026 (your first name)" },
            { label: "Subject line", re: "^john doe - riverside orthopedics - request for lien verification$", answer: "John Doe - Riverside Orthopedics - Request for Lien Verification" }
          ] },
          { t: "fields", q: "The request is sent. Write the Notes and Tasks entries.", fields: [
            { label: "Notes tab", re: "^sent med - riverside orthopedics - lien balance verification 11\\.26\\.2026\\.? saved in meds and docs tab\\.? thank you\\.? \\([a-z][a-z .'-]*\\)$", answer: "Sent MED - Riverside Orthopedics - Lien Balance Verification 11.26.2026. Saved in Meds and Docs tab. Thank you. (your first name)" },
            { label: "Tasks tab", re: "^11/26/2026 sent lv request to riverside orthopedics\\.? saved in meds and docs tab\\.? thank you\\.? \\([a-z][a-z .'-]*\\)$", answer: "11/26/2026 Sent LV request to Riverside Orthopedics. Saved in Meds and Docs tab. Thank you. (your first name)" }
          ] },
          { t: "order", q: "Put Riverside's request in order, from the file to the tracker.", items: [
            "Locate Riverside Orthopedics in the Meds tab",
            "Open the Lien BV v2 template",
            "Fill in John's identifiers, the dates of service and the amount",
            "E-mail the request with the subject line",
            "Save the letter in the Meds and Docs tab",
            "Log the Notes and Tasks entries",
            "Update the Balance Verification Tracker"
          ] }
        ]
      },
      {
        title: "John Doe · Coastal Pain Center (NPIM)",
        brief: ["Client: John Doe · DOL 06/03/2026",
          "Today: 11/26/2026",
          "Meds tab, Coastal Pain Center:",
          "· Lien holder: Coastal Pain Center, an NPIM provider",
          "· Treating doctor: Dr. Alvarez"],
        steps: [
          { t: "fields", q: "Name the file. Remember the NPIM rule.", fields: [
            { label: "File name", re: "^med - coastal pain center ?\\(npim dr\\.? alvarez\\) - lien balance verification 11\\.26\\.2026 \\([a-z][a-z .'-]*\\)$", answer: "MED - Coastal Pain Center(NPIM Dr. Alvarez) - Lien Balance Verification 11.26.2026 (your first name)" }
          ] },
          { t: "choice", q: "How do you send the request?", options: [
            { a: "By e-mail or e-filing, then apply the Notes and Tasks templates", ok: true, fb: "Right: e-mail or e-filing, and the request isn't done until Notes and Tasks are logged." },
            { a: "By phone, and log it later in the week", fb: "An LV request is sent in writing (e-mail or e-filing) and logged the same day." },
            { a: "Ask John to call the provider for his balance", fb: "Verifying the lien balance is our job, in writing, so the figure is on file." }
          ] },
          { t: "choice", q: "You're writing the Notes entry. Where does the internal link go?", options: [
            { a: "On the filename: highlight it, right-click and paste the internal link", ok: true, fb: "Right. The link sits on the filename, not loose in the entry." },
            { a: "At the end of the entry, after your name", fb: "Highlight the filename itself and paste the internal link there." },
            { a: "Nowhere: the Notes entry is text only", fb: "The Notes entry links the saved file: on the filename." }
          ] },
          { t: "choice", who: "Coastal Pain Center billing", line: "I can see John Doe's account. His balance is $3,240.00. I can't e-mail a ledger until next week.", q: "What do you do with the figure?", options: [
            { a: "Send a confirmation e-mail that puts the $3,240.00 in writing, and keep the request open until the ledger comes", ok: true, fb: "Right. A balance given by phone isn't documentation. Confirm it in writing so the file has a record." },
            { a: "Enter $3,240.00 on the tracker as verified and close the request", fb: "A phone figure isn't verified until it's in writing. Send a confirmation e-mail first." },
            { a: "Ignore it and wait for the ledger", fb: "Use what you were told: confirm it in writing now, and check it against the ledger when it arrives." }
          ] },
          { t: "number", q: "The Final Lien Ledger arrives: charges $450.00 (06/12/2026 consult) + $3,800.00 (07/08/2026 lumbar ESI) + $350.00 (08/19/2026 follow-up) + $1,000.00 (09/16/2026 trigger point injections); PIP payment 07/20/2026 $1,960.00; contractual adjustment 08/01/2026 $400.00. The ledger's \"Balance due\" says $3,640.00. Work the balance yourself: what should it be?", answer: 3240, tol: 0.01, unit: "$", fb: "$450.00 + $3,800.00 + $350.00 + $1,000.00 = $5,600.00 in charges. $5,600.00 − $1,960.00 − $400.00 = $3,240.00. That matches the phone figure; the ledger's $3,640.00 left out the $400.00 adjustment." },
          { t: "choice", q: "The ledger says $3,640.00, but its own lines come to $3,240.00. It's also unsigned. What do you do?", options: [
            { a: "Raise the $400.00 discrepancy with Coastal, and ask for a corrected, signed and dated ledger before you save it as final", ok: true, fb: "Right. Check the client's name, the provider, the last day of treatment, the final balance and the date signed. A ledger with a discrepancy is never filed as final." },
            { a: "Save it as final: it's the provider's document", fb: "The final ledger is a reference for closing the case. A $400.00 error and no signature date means it isn't final yet." },
            { a: "Correct the balance on the ledger yourself and save it", fb: "Never edit the provider's ledger. Ask Coastal to send a corrected, signed one." }
          ] }
        ]
      },
      {
        title: "John Doe · Two liens for one MRI",
        brief: ["Client: John Doe",
          "Today: 11/26/2026",
          "Lien letter, Metro Imaging:",
          "· Service: MRI lumbar spine",
          "· DOS: 07/15/2026",
          "· Invoice: #4471",
          "· Amount: $2,400.00",
          "Lien letter, RDG Holdings, LLC:",
          "· Signs as: \"Assignee of Metro Imaging\"",
          "· DOS: 07/15/2026",
          "· Invoice: #4471",
          "· Amount: $2,400.00"],
        steps: [
          { t: "number", q: "If both letters were paid as written, how much would leave John's settlement for this one MRI?", answer: 4800, tol: 0.01, unit: "$", fb: "$2,400.00 × 2 = $4,800.00: John would pay the same $2,400.00 bill twice. Only one lien holder is valid for one set of services." },
          { t: "choice", q: "What do you do first?", options: [
            { a: "Ask both for their lien documentation (the lien agreement and the proof of assignment), and confirm with Metro Imaging who now holds the debt", ok: true, fb: "Right. Compare the documents' dates and details, and let the original provider confirm the assignment, so only the legitimate lien holder is paid." },
            { a: "Pay Metro Imaging: it's the provider that did the MRI", fb: "If Metro sold the invoice, its right to be paid moved to RDG. Check the assignment before you pay anyone." },
            { a: "Split the $2,400.00 between them", fb: "Only one of them is owed. Find out which one from the documents and the original provider." }
          ] },
          { t: "choice", who: "Metro Imaging billing", line: "We sold invoice #4471 to RDG Holdings on 08/01/2026. Our balance for John Doe is zero.", q: "What do you do?", options: [
            { a: "Ask Metro to confirm the zero balance and the sale in writing, and send the LV request to RDG Holdings", ok: true, fb: "Right. Get Metro's zero balance in writing for the file, and verify the balance with RDG, the lien holder now." },
            { a: "Note it on the tracker and close Metro's lien", fb: "A zero balance given by phone still needs to be confirmed in writing before the lien is closed." },
            { a: "Send the LV request to Metro anyway", fb: "Metro no longer holds the debt. The request goes to RDG Holdings." }
          ] },
          { t: "fields", q: "Write the request to RDG Holdings: the file name (the lien holder, then the provider), the subject line and the Tasks entry.", fields: [
            { label: "File name", re: "^med - rdg holdings(,? llc)? ?\\(metro imaging\\) - lien balance verification 11\\.26\\.2026 \\([a-z][a-z .'-]*\\)$", answer: "MED - RDG Holdings(Metro Imaging) - Lien Balance Verification 11.26.2026 (your first name)" },
            { label: "Subject line", re: "^john doe - rdg holdings(,? llc)?( ?\\(metro imaging\\))? - request for lien verification$", answer: "John Doe - RDG Holdings - Request for Lien Verification" },
            { label: "Tasks tab", re: "^11/26/2026 sent lv request to rdg holdings(,? llc)?( ?\\(metro imaging\\))?\\.? saved in meds and docs tab\\.? thank you\\.? \\([a-z][a-z .'-]*\\)$", answer: "11/26/2026 Sent LV request to RDG Holdings. Saved in Meds and Docs tab. Thank you. (your first name)" }
          ] },
          { t: "choice", q: "It's your recorded LV demo. At 38 minutes the request is sent, but Notes and Tasks aren't logged yet. What do you do?", options: [
            { a: "Log the Notes and Tasks entries now, with the link on the filename, and finish inside 45 minutes", ok: true, fb: "Right. The request isn't done until it's logged, and the ideal time is 45 minutes: going beyond it is a significant deduction." },
            { a: "Stop: the letter is sent, so the demo is complete", fb: "Logging is part of the request, and the demo grades the Notes and Tasks templates. Finish them." },
            { a: "Re-draft the letter to make it perfect, however long it takes", fb: "The letter is sent. Log Notes and Tasks, and keep inside 45 minutes." }
          ] }
        ]
      }
    ]
  },

  plans: {
    title: "Health Subrogation Simulation",
    intro: "Two of John Doe's health insurance liens: work Global Health Blue-Shield's Notice of Lien to the final payoff, then set up and audit Peach State's claim. ERISA and government plan letters are on Day 3.",
    scenarios: [
      {
        title: "Global Health Blue-Shield: Notice of Lien to final payoff",
        brief: ["Client: John Doe · Date of loss: 02/14/2026",
          "Notice of Lien, Global Health Blue-Shield Subrogation Dept.: First-Priority Lien for DOS 02/14/2026 – 05/30/2026",
          "02/14/2026 · Metro General ER · Emergency trauma care · $4,200.00",
          "03/10/2026 · Metropolis Radiology · MRI lumbar/cervical · $850.00",
          "05/12/2026 · Metro Surgical Ctr · Microdiscectomy (facility) · $6,150.00",
          "\"Do not issue settlement proceeds without a final payoff letter from this office.\""],
        steps: [
          { t: "number", q: "Check the plan's total. What does the lien come to?", answer: 11200, tol: 0.01, unit: "$", fb: "$4,200.00 + $850.00 + $6,150.00 = $11,200.00. It matches the notice's total, so save it in the health insurance tab and update the lien amount." },
          { t: "choice", who: "Member services", line: "Thanks for calling. Can you give me the other driver's insurance company and claim number?", q: "What do you say?", options: [
            { a: "You can't give out the defendant's insurance or claim number; you're calling about sending the LOR and HIPAA and whether they handle subrogation", ok: true, fb: "Right. Never provide the defendant's insurance, claim number or other pertinent information." },
            { a: "Give it to them: it helps the plan", fb: "Do not provide the defendant's insurance, claim number or other pertinent information." },
            { a: "Hang up", fb: "Stay on the call: you need to know how to send the LOR and HIPAA, and whether they handle subrogation." }
          ] },
          { t: "choice", q: "John's orthopedic bill shows Global Health paid $1,320.00 on 04/02/2026, but that claim isn't on the lien. What do you send?", options: [
            { a: "An Abundance Letter with the medical bill", ok: true, fb: "Right. When a bill shows a health insurance payment that isn't on the lien, send an Abundance Letter with the bill." },
            { a: "A Removal Request", fb: "A Removal Request takes an unrelated claim off. This one is related and missing." },
            { a: "Nothing: a smaller lien is better for the client", fb: "Every related claim belongs on the lien. Leaving one off now means a surprise at the final payoff." }
          ] },
          { t: "choice", q: "The updated ledger adds a 01/20/2026 dermatology visit, $1,450.00, from before the accident. What do you do?", options: [
            { a: "Send a Subrogation Removal Request for the unrelated claim", ok: true, fb: "Right. Unrelated claims come off the lien with a Removal Request." },
            { a: "Leave it: the plan decides what's on its lien", fb: "Dates and services must link to the incident. Ask for the unrelated claim to be removed." },
            { a: "Subtract it yourself on the Net Sheet", fb: "Get it removed in writing by the plan; the Net Sheet follows the plan's corrected lien." }
          ] },
          { t: "number", q: "Global Health's corrected ledger adds the $1,320.00 orthopedic claim and removes the dermatology visit. What is the lien now?", answer: 12520, tol: 0.01, unit: "$", fb: "$11,200.00 + $1,320.00 = $12,520.00 (the $1,450.00 dermatology visit is off). Save the corrected ledger and update the lien amount." },
          { t: "choice", q: "A $38.00 pharmacy charge looks unrelated, but proving it means requesting records that take weeks. What do you do?", options: [
            { a: "Weigh the cost-benefit: if removing it costs more time than it's worth, let it go and note why", ok: true, fb: "Right. Pick your battles: some bills cost more in time to remove than they're worth." },
            { a: "Always fight every unrelated charge, whatever it takes", fb: "Do a cost-benefit analysis: a $38.00 charge isn't worth weeks of records requests." },
            { a: "Ask the client to pay it separately", fb: "Weigh whether it's worth removing; don't hand the client a bill." }
          ] },
          { t: "choice", q: "The case moves to settlement. What's next with Global Health?", options: [
            { a: "Request the final lien (with the settlement information if they ask), and update the disbursement sheet", ok: true, fb: "Right. The final lien letter confirms the amount to repay; no proceeds go out without the final payoff letter." },
            { a: "Pay the $12,520.00 on the corrected ledger", fb: "A ledger isn't a final payoff. Request the final lien first." },
            { a: "Disburse to the client and pay Global Health later", fb: "The notice is clear: no settlement proceeds without a final payoff letter." }
          ] },
          { t: "choice", who: "Global Health Subrogation Dept.", line: "We can't accept your reduction as asked. We'll take $9,000.00 if you send us the settlement information.", q: "The attorney approved up to $9,500.00 for Global Health. What do you do?", options: [
            { a: "It's within your approved figure: send the settlement information and get $9,000.00 confirmed in a written final payoff letter", ok: true, fb: "Right. A counter offer inside the approved figure can be accepted, but nothing is paid until the agreed amount is in writing." },
            { a: "Pay $9,000.00 today so the offer doesn't lapse", fb: "No payment goes out on a verbal figure. Get the $9,000.00 in a final payoff letter first." },
            { a: "Refuse: you asked for a bigger reduction", fb: "$9,000.00 is inside what the attorney approved. Accept it, in writing, rather than risk the counter offer." }
          ] }
        ]
      },
      {
        title: "Peach State Health Plan: set up and audit",
        brief: ["New file. Client: John Doe · Date of loss: 03/14/2026",
          "Intake MVA questionnaire, John Doe:",
          "· Transported to the hospital: by ambulance to the ER",
          "HI card, John Doe:",
          "· Plan: Peach State Health Plan",
          "· Coverage: fully insured group policy GRP-41208",
          "Itemization, Peach State Health Plan:",
          "· Received: six weeks after the file opened",
          "03/14/2026 · Emergency department · $1,240.00",
          "03/28/2026 · Orthopedic visit · $410.00",
          "01/09/2026 · Annual physical · $210.00",
          "04/11/2026 · Physical therapy · $210.00",
          "Total claimed · $2,070.00"],
        steps: [
          { t: "order", q: "Put Peach State's setup in order, from the new case to the final lien.", items: [
            "Check the intake for the MVA questionnaire",
            "Confirm whether the client was transported to the hospital",
            "Get the health insurance information from member services",
            "Set up the health subro in the CMS",
            "Generate the Letter of Subrogation with the signed HIPAA",
            "Send the letter with the HI card",
            "Confirm receipt within 15 to 30 days",
            "Review the subro lien against the bills",
            "Request the final lien when the case moves to settlement"
          ] },
          { t: "choice", who: "Peach State Subrogation", line: "We received your letter. We can't open the file without the first-party and third-party insurance information.", q: "What do you send?", options: [
            { a: "A Lien Protection Letter, guaranteeing the lien will be settled when the case resolves", ok: true, fb: "Right. When a company requires 1P/3P information, the Lien Protection Letter protects their claim without handing over the defendant's insurance details." },
            { a: "The defendant's carrier and claim number", fb: "Don't share the defendant's auto insurance details. Send a Lien Protection Letter instead." },
            { a: "Nothing until they open the file", fb: "Without a case set up, there's no lien to review later. Send the Lien Protection Letter." }
          ] },
          { t: "number", q: "Audit the itemization against the date of loss. What should Peach State's corrected lien be?", answer: 1860, tol: 0.01, unit: "$", fb: "The 01/09/2026 annual physical ($210.00) is before the accident and unrelated. $2,070.00 − $210.00 = $1,860.00. Request the corrected lien in writing." },
          { t: "number", q: "The case settles for $15,000.00: fee $5,000.00 (33⅓%), costs $400.00. Peach State is fully insured, so the state's common-fund rule lets you ask it to share the procurement costs pro rata. What payoff do you ask for?", answer: 1190.4, tol: 0.5, unit: "$", fb: "($5,000.00 + $400.00) ÷ $15,000.00 = 36%. $1,860.00 × (1 − 0.36) = $1,190.40. That's the ask, with the math shown." },
          { t: "choice", q: "You have the corrected lien and the pro-rata figure. How do you ask?", options: [
            { a: "Send the reduction request in writing with the reason and the math, and get the agreed figure back in writing", ok: true, fb: "Right. A reduction needs a reason and supporting documents, in writing, and a written confirmation back." },
            { a: "Call and ask them nicely to lower it", fb: "'Asking nicely' is not a reduction. Put the reason and the math in writing." },
            { a: "Pay $1,860.00 so the file can close", fb: "The state's rules give John a reduction argument. Request it first." }
          ] }
        ]
      }
    ]
  },

  "gov-plans": {
    title: "VA & TRICARE Letters",
    intro: "The VA and TRICARE letters that land on John Doe's files. (Medicare, Medicaid and the ERISA plan are worked on the LSH portals.) Today's date in these cases is 11/26/2026.",
    scenarios: [
      {
        title: "The VA and TRICARE letters",
        brief: ["File D · Intake: John was taken to the VA Medical Center after the accident and followed up at a VA clinic. No lien letter is on file yet.",
          "File E · John's spouse is active duty; John is covered by TRICARE. A TRICARE contractor letter asks for a completed DD Form 2527 (Statement of Personal Injury: Possible Third Party Liability)."],
        steps: [
          { t: "choice", q: "File D: John was treated at a VA facility, and there is no lien letter yet. What do you do?", options: [
            { a: "Send the VA Office of General Counsel's Revenue Law Group the Request for VA Billing form, then wait for its ledger of billed charges (normally about 60 days)", ok: true, fb: "Right. The Revenue Law Group asserts the VA's claim; the Request for VA Billing starts it, and the ledger of injury-related charges normally takes about 60 days. Confirm the final amount before you disburse." },
            { a: "Nothing: no letter means no VA claim", fb: "The VA has a recovery right (the Federal Medical Care Recovery Act, 42 U.S.C. § 2651, and 38 U.S.C. § 1729) and the firm must notify it. Send the Request for VA Billing before you disburse." },
            { a: "Ask John to pay the VA himself after the case closes", fb: "The VA's claim is on the settlement. Confirm it and resolve it before money goes out." }
          ] },
          { t: "choice", q: "The VA's itemized charges arrive. What do you review them for?", options: [
            { a: "Accident relation, dates of service, and services not covered or unrelated to the accident", ok: true, fb: "Right. Only accident-related treatment can be reimbursed. Dispute the rest with records." },
            { a: "Only the total: the VA's figures are final", fb: "Review every line. Unrelated care comes off with documentation." },
            { a: "Whether the VA is a network provider", fb: "Networks don't matter here. Check each charge against the accident and the dates of service." }
          ] },
          { t: "choice", q: "John asks whether the VA will reduce its claim. What's the right answer for the file?", options: [
            { a: "A compromise or waiver is a written request to the Revenue Law Group (the settlement, the coverage, the fees and costs, the other medical claims), through the attorney", ok: true, fb: "Right. The VA doesn't take off procurement costs by itself: any reduction is a compromise or waiver the Revenue Law Group approves in writing (larger claims need the Department of Justice)." },
            { a: "Promise John a one-third reduction, like the other liens", fb: "Never promise outcomes. VA reductions are limited and go through the attorney." },
            { a: "The VA never reduces, so don't ask", fb: "It can compromise or waive its claim (38 U.S.C. § 1729(c)), on a written request to the Revenue Law Group, through the attorney." }
          ] },
          { t: "choice", q: "File E: what do you do with TRICARE's request?", options: [
            { a: "Flag it to the attorney and help John complete and return the DD Form 2527, then request TRICARE's itemized claim", ok: true, fb: "Right. TRICARE's recovery starts with the DD 2527 statement. Get the itemized claim before anything is paid." },
            { a: "Ignore it: TRICARE is just health insurance with no recovery rights", fb: "TRICARE is a federal program with recovery rights. Answer the DD 2527 request." },
            { a: "Send the defendant's insurer the form to fill in", fb: "The DD 2527 is the injured person's statement. John completes it, with the attorney's review." }
          ] },
          { t: "order", q: "Put the VA lien's close-out in order.", items: [
            "Send the Revenue Law Group the Request for VA Billing",
            "Review the ledger of billed charges and dispute unrelated care in writing",
            "Get the VA's final lien amount in writing",
            "Pay the final amount from the settlement",
            "Get the proof of satisfaction or release",
            "Upload it to the case file and close the lien in the tracker"
          ] }
        ]
      }
    ]
  },

  negotiation: {
    title: "Reduction Call Simulation",
    intro: "John Doe's case has settled, and Riverton Spine & Rehab wants to be paid in full. Square the bill and work out the figures, take the call with the billing office, then work the payoff letter that comes back.",
    scenarios: [
      {
        title: "Square the bill and run the numbers",
        brief: ["Client: John Doe · DOL 05/02/2026 · Gross settlement: $25,000.00 · Fee agreement: 33⅓%",
          "Figures for the Net Sheet, John Doe's case:",
          "Attorney fee · $8,333.33",
          "Case costs · $650.00",
          "Agreed health plan lien · $2,100.00",
          "Ledger, Riverton Spine & Rehab:",
          "Charges · $9,850.00",
          "08/14/2026 · PIP payment · −$2,000.00",
          "Adjustment · −$450.00",
          "Balance · $7,400.00",
          "PIP log, Riverton Spine & Rehab:",
          "08/14/2026 · PIP payment · $2,000.00",
          "10/15/2026 · PIP payment · $1,000.00"],
        steps: [
          { t: "number", q: "Square Riverton's bill with the PIP log (charges − PIP − other payments − adjustments). What does John owe Riverton?", answer: 6400, tol: 0.01, unit: "$", fb: "$9,850.00 − $3,000.00 PIP − $0.00 − $450.00 = $6,400.00. The PIP log shows a second payment Riverton hasn't posted." },
          { t: "choice", q: "Riverton's ledger says $7,400.00. What do you do?", options: [
            { a: "Use the squared $6,400.00 on the Net Sheet, and ask Riverton to post the 10/15/2026 PIP payment and send an updated ledger", ok: true, fb: "Right. The provider's ledger can lag behind the PIP log. Ask for the updated bill so the figures agree in writing." },
            { a: "Use $7,400.00: it's the provider's figure", fb: "Squaring with the PIP log shows $1,000.00 Riverton hasn't posted. Don't negotiate from an overstated balance." },
            { a: "Ask John whether he paid Riverton anything", fb: "The PIP log already shows the missing payment. Get Riverton to post it." }
          ] },
          { t: "number", q: "The procurement costs (fee + costs) are what share of the gross settlement? (to two decimals)", answer: 35.93, tol: 0.02, unit: "%", fb: "($8,333.33 + $650.00) ÷ $25,000.00 = 35.93%." },
          { t: "number", q: "A pro-rata reduction asks the provider to share those costs. What payoff do you ask for?", answer: 4100.27, tol: 1, unit: "$", fb: "$6,400.00 × $16,016.67 ÷ $25,000.00 = $4,100.27. That's the ask, with the math shown." }
        ]
      },
      {
        title: "The call: Tammy Greer, Riverton Spine & Rehab",
        brief: ["Client: John Doe · DOL 05/02/2026 · Gross settlement: $25,000.00",
          "Net Sheet, approved by the attorney:",
          "Riverton Spine & Rehab balance · $6,400.00",
          "Max offer to Riverton · $4,600.00"],
        steps: [
          { t: "choice", who: "Tammy Greer", line: "Riverton Spine & Rehab billing, this is Tammy.", q: "How do you open?", options: [
            { a: "Give your name and firm, John Doe's full name and DOL, and say you're calling about a reduction of the balance on a settled case", ok: true, fb: "Right. Identify the client and DOL first, so she can find the account, then say why you're calling." },
            { a: "\"Can you lower our client's bill?\"", fb: "She can't find the account without the client's name and DOL, and you haven't given a reason." },
            { a: "\"If you don't reduce it, the client won't be able to pay anything.\"", fb: "Don't open with pressure. Identify the case, then make the request with its reason." }
          ] },
          { t: "choice", who: "Tammy Greer", line: "We don't usually reduce more than 10%.", q: "What do you say?", options: [
            { a: "Explain the limited settlement and the pro-rata math, and offer to send the request in writing", ok: true, fb: "Right. The reason and the math are what move a provider: a limited settlement shared fairly among the liens." },
            { a: "Accept 10% to keep things friendly", fb: "10% leaves $5,760.00, above your max offer. Make the case with the math first." },
            { a: "Tell her John will pay the rest himself later", fb: "That's not your call to make, and it leaves the client exposed. Negotiate the balance." }
          ] },
          { t: "fields", who: "Tammy Greer", line: "Send me something in writing and I'll take it to my manager.", q: "Name the Bill Reduction Request and write the e-mail's subject line.", fields: [
            { label: "File name", re: "^med - riverton spine (&|and) rehab - reduction request \\([a-z][a-z .'-]*\\)$", answer: "MED - Riverton Spine & Rehab - Reduction Request (your first name)" },
            { label: "Subject line", re: "^billing reduction request ?\\| ?doe,? john$", answer: "Billing Reduction Request | DOE, JOHN" }
          ] },
          { t: "choice", q: "John told you he's behind on rent since the accident. Should the request include a hardship letter?", options: [
            { a: "Only with John's consent, using no more health information than needed, alongside the settlement amount and the pro-rata math", ok: true, fb: "Right. Hardship is something providers weigh, but the letter goes only with the client's consent." },
            { a: "Yes: write it from what he told you and send it", fb: "A hardship letter is sent with the client's consent. Ask John first." },
            { a: "No: hardship never matters to a provider", fb: "Client hardship is one of the things providers weigh. It can go in, with John's consent." }
          ] },
          { t: "choice", who: "Tammy Greer", line: "My manager can do $4,800.00.", q: "Your max offer is $4,600.00. What do you do?", options: [
            { a: "Counter within your max offer, restating the reason and the math", ok: true, fb: "Right. $4,800.00 is above your max offer, so you can't accept it. Counter, and escalate to the attorney if they won't move." },
            { a: "Accept: it's a big reduction from $6,400.00", fb: "It's above the max offer on your Net Sheet. Accepting it changes the client's net without approval." },
            { a: "Hang up and pay the full balance", fb: "Keep negotiating within your authority. Paying in full gives the client's money away." }
          ] },
          { t: "choice", who: "Tammy Greer", line: "Fine, $4,500.00. We're done here.", q: "Before you close the call?", options: [
            { a: "Ask for the agreed $4,500.00 in a written payoff letter, and update the Net Sheet when it arrives", ok: true, fb: "Right. No written payoff, no reduction: the closing statement uses the figure in the letter." },
            { a: "Thank her and put $4,500.00 on the closing statement", fb: "Get it in writing first. A verbal figure isn't a payoff." },
            { a: "Tell John the bill is settled", fb: "Not until you have the written payoff and the balance is paid from the settlement." }
          ] }
        ]
      },
      {
        title: "The payoff letter",
        brief: ["Client: John Doe · DOL 05/02/2026 · Gross settlement: $25,000.00",
          "Payoff letter, Riverton Spine & Rehab, dated 11/24/2026:",
          "\"Riverton Spine & Rehab agrees to accept $4,500.00 as payment in full for services to John Doe, DOL 05/02/2026, provided payment is received within 30 days of the date of this letter.\"",
          "CMS note, Lakeside Chiropractic: Lakeside, John's other provider, has refused any reduction on its $1,200.00 bill, by phone, after your written request, and on supervisor review."],
        steps: [
          { t: "number", q: "By what percentage did you reduce Riverton's squared balance? (to two decimals)", answer: 29.69, tol: 0.02, unit: "%", fb: "($6,400.00 − $4,500.00) ÷ $6,400.00 = 29.69%: $1,900.00 more for John." },
          { t: "number", q: "Update the Net Sheet: settlement $25,000.00, fee $8,333.33, costs $650.00, health plan $2,100.00, Riverton $4,500.00, Lakeside $1,200.00. What is John's net?", answer: 8216.67, tol: 0.01, unit: "$", fb: "$25,000.00 − $8,333.33 − $650.00 − $2,100.00 − $4,500.00 − $1,200.00 = $8,216.67." },
          { t: "choice", q: "The settlement funds may not clear before 12/24/2026. What do you do about Riverton's 30-day window?", options: [
            { a: "Track the deadline, and if payment can't reach Riverton by 12/24/2026, ask in writing for the payoff to be extended before it lapses", ok: true, fb: "Right. A payoff can go out of date. Keep the agreed figure alive in writing rather than lose the reduction." },
            { a: "Pay Riverton before the funds clear, so you don't miss the window", fb: "Nothing is paid before the funds clear in trust. Ask for an extension instead." },
            { a: "Do nothing: an agreed reduction can't be withdrawn", fb: "The letter makes the reduction conditional on payment within 30 days. Watch the date." }
          ] },
          { t: "choice", q: "Lakeside won't move after the call, the written request and supervisor review. What's next?", options: [
            { a: "Escalate to the attorney with the request, the math and Lakeside's responses", ok: true, fb: "Right. When a provider won't move, the next step is the attorney, with the paper trail." },
            { a: "Offer Lakeside less than the bill on your own, to close it", fb: "Offers outside what's been approved aren't yours to make. Escalate to the attorney." },
            { a: "Leave Lakeside off the Net Sheet until it agrees", fb: "Every bill and lien belongs on the Net Sheet. Keep it at $1,200.00 and escalate." }
          ] }
        ]
      }
    ]
  },

  settlement: {
    title: "Settlement Negotiation Simulation",
    intro: "An offer comes in on John Doe's case. Prepare what the attorney needs, handle John's questions, and review the release, keeping to your role: the amount, offers and counteroffers are the attorney's decisions, and whether to settle is John's.",
    scenarios: [
      {
        title: "The offer: $40,000.00",
        brief: ["Client: John Doe · BI claim · Fee agreement: 33⅓%",
          "Email from the adjuster: \"We've reviewed your demand. We can offer $40,000.00 to resolve the claim. Let me know.\"",
          "Figures for the Net Sheet, John Doe's case:",
          "Case costs · $486.75",
          "Agreed health lien · $1,240.00",
          "Agreed provider payoffs · $4,580.00"],
        steps: [
          { t: "choice", who: "Adjuster", line: "We can offer $40,000.00 to resolve the claim. Let me know.", q: "What do you do?", options: [
            { a: "Log the offer, prepare the Net Sheet at $40,000.00, and send both to the attorney for the decision", ok: true, fb: "Right. You prepare the figures; accepting, rejecting or countering is the attorney's call, with the client." },
            { a: "Counter at the demand amount", fb: "Offers and counteroffers belong to the attorney. Prepare the file and flag the decision." },
            { a: "Accept: the client needs the money", fb: "You never accept an offer. That decision is the attorney's, with the client." }
          ] },
          { t: "number", q: "Start the Net Sheet: what is the attorney fee at $40,000.00?", answer: 13333.33, tol: 0.01, unit: "$", fb: "$40,000.00 × 33⅓% = $13,333.33." },
          { t: "number", q: "What would John net at $40,000.00?", answer: 20359.92, tol: 0.01, unit: "$", fb: "$40,000.00 − $13,333.33 − $486.75 − $1,240.00 − $4,580.00 = $20,359.92." },
          { t: "number", q: "The attorney counters, and the adjuster comes back at $45,000.00. Prepare the Net Sheet at the new figure: what would John net?", answer: 23693.25, tol: 0.01, unit: "$", fb: "Fee: $45,000.00 × 33⅓% = $15,000.00. $45,000.00 − $15,000.00 − $486.75 − $1,240.00 − $4,580.00 = $23,693.25." },
          { t: "choice", who: "Adjuster", line: "So does your client take the $45,000.00? I need an answer today.", q: "How do you answer the adjuster?", options: [
            { a: "That the attorney will respond once John has decided, and pass the deadline to the attorney right away", ok: true, fb: "Right. Acceptance comes from the attorney, on the client's decision, and is confirmed in writing." },
            { a: "\"Yes, he'll take it\"", fb: "You can't accept for John. The decision is his, with the attorney's advice." },
            { a: "\"Not unless you go to $50,000.00\"", fb: "Counteroffers belong to the attorney. Pass it on." }
          ] },
          { t: "order", q: "Put the settlement steps in order.", items: [
            "The offer is logged and the Net Sheet prepared at the offer",
            "The attorney decides with the client",
            "Acceptance is confirmed in writing",
            "The release is reviewed with the client and signed",
            "The settlement check is received",
            "The funds clear in the trust account"
          ] }
        ]
      },
      {
        title: "Settlement resistance",
        brief: ["Net Sheet at $40,000.00, reviewed with John:",
          "Gross settlement · $40,000.00",
          "Attorney fee · −$13,333.33",
          "Case costs · −$486.75",
          "Health lien · −$1,240.00",
          "Provider payoffs · −$4,580.00",
          "John's net · $20,359.92"],
        steps: [
          { t: "choice", who: "John Doe", line: "My cousin got $100,000 for his accident. Why am I only getting $20,000?", q: "How do you respond?", options: [
            { a: "Walk him through the Net Sheet line by line, and tell him the attorney will discuss the offer and the decision with him", ok: true, fb: "Right. Be transparent about every deduction, and leave the advice and the decision to the attorney and the client." },
            { a: "Tell him it's a good offer and he should take it", fb: "Advising on value or pushing acceptance is the attorney's role, and pressure crosses the ethical line." },
            { a: "Tell him his cousin's case doesn't matter", fb: "Acknowledge the concern and explain the figures. The decision stays with the client and the attorney." }
          ] },
          { t: "choice", who: "John Doe", line: "Can you just make the lien go away so I get more?", q: "How do you answer John about the lien?", options: [
            { a: "Explain that the lien has to be repaid from the settlement, and show him the reduction already agreed in writing", ok: true, fb: "Right. Liens are paid before the client, but you work to reduce them, and you show the agreed figures." },
            { a: "Promise to get it waived", fb: "Don't promise an outcome you can't guarantee." },
            { a: "Leave it off the closing statement", fb: "Leaving a lien unpaid exposes the client and the firm. Every lien is on the statement." }
          ] },
          { t: "choice", who: "John Doe", line: "And what's this $486.75? Nobody told me about that.", q: "How do you answer?", options: [
            { a: "Show him each case cost, itemized from the cost ledger, and how the fee agreement provides for them", ok: true, fb: "Right. Itemize every deduction, with no lump sums, and answer every question." },
            { a: "Tell him costs are standard and not worth worrying about", fb: "Transparency builds trust. Show him what each cost was for." },
            { a: "Offer to take the costs off so he's happy", fb: "That isn't your decision. Explain the itemized costs; if he disputes one, raise it with the attorney." }
          ] },
          { t: "choice", who: "John Doe", line: "Just tell me: should I take it or not?", q: "How do you answer John's question about the offer?", options: [
            { a: "That the decision is his, and you'll set up a call with the attorney, who will advise him", ok: true, fb: "Right. You prepare and explain the figures; the attorney advises; the client decides." },
            { a: "\"Take it, you won't get more\"", fb: "That's advice, and it's the attorney's to give. The decision is John's." },
            { a: "\"The firm won't release any money until you agree\"", fb: "Never hold funds or use pressure to force a decision. That crosses the ethical line." }
          ] }
        ]
      },
      {
        title: "The release",
        brief: ["Client: John Doe · Settlement accepted: $45,000.00 · Confirmed in writing by the attorney",
          "Settlement release from the defense, in part:",
          "\"Releasor shall indemnify and hold Releasee harmless from all liens and claims for medical expenses arising from the accident.\"",
          "\"…releases Releasee and all other persons, firms, corporations and insurers, including any claim for uninsured or underinsured motorist benefits.\"",
          "CMS note, UM claim: John's UM claim with his own carrier is still open."],
        steps: [
          { t: "choice", q: "What do you do with the indemnity clause?", options: [
            { a: "Flag it for attorney review, and make sure it's explained to John before he signs", ok: true, fb: "Right. An indemnity clause makes the client responsible for any lien left unpaid. The attorney approves it, and the client must understand it." },
            { a: "Have John sign: releases are standard", fb: "The client gives up rights in a release. Terms like this are reviewed by the attorney and explained first." },
            { a: "Delete the clause and send it back", fb: "You don't edit the release yourself. Flag it for the attorney." }
          ] },
          { t: "choice", q: "The release also lets go of \"all other persons … and insurers\", including UM benefits, while John's UM claim is open. What do you do?", options: [
            { a: "Flag it for the attorney before anything is signed: a general release could give up the UM claim", ok: true, fb: "Right. Check whether a release is general or limited, and whether it releases UM/UIM or other parties. The attorney decides." },
            { a: "Nothing: the UM claim is with a different carrier", fb: "This wording releases other insurers too, which could end the UM claim. Flag it." },
            { a: "Cross out the UM wording before John signs", fb: "Never edit the release yourself. Flag it for the attorney." }
          ] },
          { t: "choice", who: "John Doe", line: "If my back gets worse next year, can I come back for more?", q: "How do you answer John about future claims?", options: [
            { a: "Tell him plainly that once signed the release is final, future claims included, and that the attorney will go over it with him before he signs", ok: true, fb: "Right. A client who signs without understanding is surprised later. Make sure he knows before he signs." },
            { a: "\"Yes, within 30 days\"", fb: "A signed release is final and binding. Don't give him wrong information." },
            { a: "\"Don't worry about it, just sign\"", fb: "The release covers future claims from the accident too. He needs to understand that before he signs." }
          ] },
          { t: "choice", who: "Adjuster", line: "I can't issue the check until I have what I need from your office.", q: "What do you send?", options: [
            { a: "The signed release and the firm's W-9", ok: true, fb: "Right. The carrier usually needs the signed release and the firm's W-9 before it issues the check." },
            { a: "The Net Sheet and closing statement", fb: "Those are internal and for the client. The carrier needs the signed release and the W-9." },
            { a: "John's medical records", fb: "The carrier has its records. To issue the check it needs the signed release and the W-9." }
          ] }
        ]
      }
    ]
  },

  disbursement: {
    title: "Disbursement Simulation",
    intro: "John Doe's case is settled for $40,000.00 and the payoffs are coming in. Square the final figures, check the Closing Statement against the payoff letters, and disburse in the right order. (your first name) is your own first name.",
    scenarios: [
      {
        title: "Square the final figures",
        brief: ["Client: John Doe · BI settlement: $40,000.00 · Fee (33⅓%): $13,333.33",
          "Cost ledger, John Doe's case:",
          "Medical records · $311.75",
          "Police report · $25.00",
          "Filing fee · $150.00",
          "Final lien letter, Global Health Blue-Shield: $1,240.00",
          "Payoff letter, Riverton Spine & Rehab: $3,100.00",
          "Email from Metro Imaging: \"We agree to reduce John Doe's balance to $1,480.00. Our final payoff letter will follow.\""],
        steps: [
          { t: "number", q: "What are the case costs for the Net Sheet?", answer: 486.75, tol: 0.01, unit: "$", fb: "$311.75 + $25.00 + $150.00 = $486.75. Itemize each cost on the Closing Statement too." },
          { t: "number", q: "What do the medical bills and liens come to, at the agreed amounts?", answer: 5820, tol: 0.01, unit: "$", fb: "$1,240.00 + $3,100.00 + $1,480.00 = $5,820.00." },
          { t: "number", q: "What is John's net on the final Net Sheet?", answer: 20359.92, tol: 0.01, unit: "$", fb: "$40,000.00 − $13,333.33 − $486.75 − $5,820.00 = $20,359.92." },
          { t: "fields", q: "Name the Closing Statement and the release, and write the subject line of the e-mail that sends them to John.", fields: [
            { label: "Closing Statement file name", re: "^john doe - closing statement \\([a-z][a-z .'-]*\\)$", answer: "John Doe - Closing Statement (your first name)" },
            { label: "Settlement Release Form file name", re: "^john doe - settlement release form bi$", answer: "John Doe - Settlement Release Form BI" },
            { label: "Subject line", re: "^doe,? john - closing statement and settlement release form(/?s)?$", answer: "DOE, JOHN - Closing Statement and Settlement Release Form/s" }
          ] }
        ]
      },
      {
        title: "Check the Closing Statement",
        brief: ["Your draft Closing Statement, John Doe:",
          "Gross settlement · $40,000.00",
          "Attorney fee · −$13,333.33",
          "Case costs · −$486.75",
          "Global Health Blue-Shield · −$1,240.00",
          "Riverton Spine & Rehab · −$3,100.00",
          "Metro Imaging · −$1,840.00",
          "Client net · $19,999.92",
          "Final lien letter, Global Health Blue-Shield: $1,240.00",
          "Payoff letter, Riverton Spine & Rehab, dated 11/02/2026: $3,100.00, good for 30 days",
          "Email from Metro Imaging: \"We agree to reduce John Doe's balance to $1,480.00. Our final payoff letter will follow.\""],
        steps: [
          { t: "choice", q: "Check the draft against the letters on file. What's wrong?", options: [
            { a: "Metro Imaging is $1,840.00, but its written reduction agreement says $1,480.00: correct it to the agreement before John signs", ok: true, fb: "Right. The Closing Statement must match the Net Sheet and the written agreements and payoffs exactly. Fix any mismatch before the client signs." },
            { a: "The fee is wrong: it should be on the net, not the gross", fb: "The fee is 33⅓% of the gross under the fee agreement: $13,333.33 is right. Check each payoff line against its letter." },
            { a: "Nothing: the figures add up", fb: "They add up, but one line doesn't match its letter. Check every line against the letters." }
          ] },
          { t: "number", q: "How much would the draft have shorted John?", answer: 360, tol: 0.01, unit: "$", fb: "$1,840.00 − $1,480.00 = $360.00. The draft shows $19,999.92; the right net is $20,359.92." },
          { t: "choice", q: "It's 12/04/2026 and the funds haven't cleared. What about Riverton's payoff letter?", options: [
            { a: "It lapsed on 12/02/2026: ask Riverton for an updated payoff in writing before you pay it", ok: true, fb: "Right. A payoff can be out of date. Request an updated one, so the statement and the payment use a current figure." },
            { a: "Pay the $3,100.00 anyway: an agreement is an agreement", fb: "The letter was good for 30 days. Get an updated payoff in writing before paying." },
            { a: "Pay Riverton's original bill to be safe", fb: "That gives up the reduction. Ask for an updated payoff." }
          ] },
          { t: "choice", who: "John Doe", line: "The check came in today, right? Can I get my money this afternoon?", q: "What do you say?", options: [
            { a: "Not until the funds clear in the trust account; you'll let him know as soon as they do", ok: true, fb: "Right. No disbursement goes out before the funds clear." },
            { a: "Yes, you'll cut the check today", fb: "Disbursing before the funds clear pays out money the trust account doesn't have yet." },
            { a: "Pay half now and half later", fb: "Nothing goes out, in part or in full, until the funds clear." }
          ] },
          { t: "choice", q: "The day before disbursement, a child support agency's notice arrives: John owes $2,150.00 in past-due support. What do you do?", options: [
            { a: "Hold $2,150.00 in trust, get the agency's written payoff, and flag it to the attorney: John's net changes", ok: true, fb: "Right. Past-due child support is a statutory lien that can attach to the settlement, sometimes just before disbursement. Hold it until the payoff is in writing." },
            { a: "Disburse as planned: the notice came too late", fb: "A child support lien attaches to the settlement whenever it arrives before the money goes out. Hold the amount." },
            { a: "Tell John to sort it out with the agency himself", fb: "The firm must protect known third-party claims. Hold it in trust and get the payoff." }
          ] }
        ]
      },
      {
        title: "Disburse and close",
        brief: ["Client: John Doe · Corrected Closing Statement: signed · Funds cleared in trust: $40,000.00",
          "Updated payoff letter, Riverton Spine & Rehab: $3,100.00 confirmed",
          "CMS note, Metro Imaging: Metro agreed $1,480.00 in writing, but its final payoff letter hasn't arrived yet."],
        steps: [
          { t: "order", q: "Put the closing steps in order.", items: [
            "The settlement funds clear in the trust account",
            "Finalize the Net Sheet with the agreed payoffs",
            "Draft the Closing Statement to match the Net Sheet exactly",
            "The client signs the Closing Statement and the Settlement Release Form(s)",
            "Send Accounting the Disbursement Request with the signed Closing Statement and executed release(s)",
            "Accounting pays the liens and providers from their payoff letters",
            "Accounting disburses the client's net",
            "Accounting confirms the trust ledger is reconciled to $0.00",
            "Send the closing letter and close the file"
          ] },
          { t: "choice", q: "Everything is ready except Metro Imaging's final payoff letter. What happens to its amount?", options: [
            { a: "Hold $1,480.00 in trust until the written payoff arrives; disburse everything else", ok: true, fb: "Right. The unconfirmed amount stays in trust until the payoff letter is in." },
            { a: "Release it to John to save time", fb: "If Metro later claims it, John and the firm are exposed. Hold it in trust." },
            { a: "Pay Metro the original balance", fb: "Wait for the written payoff. Paying the original balance gives up the reduction." }
          ] },
          { t: "number", q: "Accounting pays the fee, the costs, Global Health, Riverton and John's net. What does the trust ledger show for John's case?", answer: 1480, tol: 0.01, unit: "$", fb: "$40,000.00 − $13,333.33 − $486.75 − $1,240.00 − $3,100.00 − $20,359.92 = $1,480.00: Metro Imaging's amount, held until its payoff letter arrives." },
          { t: "choice", q: "Metro's payoff letter arrives at $1,480.00 and Accounting pays it. The ledger is at $0.00. What's left before the file closes?", options: [
            { a: "Get receipts or acknowledgments of satisfaction, and save Accounting's disbursement ledger, the payoff letters and receipts in the case file", ok: true, fb: "Right. Confirm with Accounting and every lienholder that it's resolved, keep the paper trail for audit, then send the closing letter." },
            { a: "Nothing: the ledger is at $0.00", fb: "A $0.00 ledger isn't the end. Get proof each lien is satisfied and save the documents." },
            { a: "Delete the payoff letters: they're paid", fb: "Keep them. The final disbursement sheet, payoff letters and receipts stay in the case file." }
          ] }
        ]
      }
    ]
  }
};

(function(){
  /* 🎯 The simulation workspace: the trainee works the file at their desk, as the Settlement and Liens Specialist.
     Left, 📂 the case file (the scenario's documents, as they arrived); right, the work in front of them: the call, the
     email or the document (who + line), the decision, the figure to work out (the math can be typed: 4200+850+6150),
     the entry to write, or the steps to order. ✍️ A Knowledge Check is one question at a time, centered.
     One screen: on a laptop or larger the step never scrolls; its type steps down (--px-k) until it fits. */
  const E = (t) => window.esc(t);
  const tidy = (t) => String(t == null ? "" : t).replace(/[‐-―−]/g, "-").replace(/\s+/g, " ").trim();
  const sims = () => window.CS_PRACTICE;
  const runs = {};   // module id -> { at, got: [[earned, worth] per step], answered, input }
  // 🧮 / 🎲 Practice in a window that isn't one of a day's steps (number drills, a mixed review: see below): VIRT[id] = { m: the
  // activity, sim: its questions (drawn when it opens), intro, done, save }. Each is played by this same engine, never graded.
  const VIRT = {};
  const mod = (id) => (VIRT[id] && VIRT[id].m) || (window.moduleById && window.moduleById(id));
  function simOf(m){ return (m && VIRT[m.id] && VIRT[m.id].sim) || sims()[m.sim]; }
  function steps(sim){ return sim.scenarios.flatMap((s, si) => s.steps.map((st, k) => ({ si, k, st }))).map((x, i) => Object.assign(x, { i })); }
  /* 🔀 The questions a run asks, in its order (r.ord: indices into steps). A Knowledge Check taken again asks each part's
     questions in a new order (the parts keep theirs, so the process questions stay last); a 🎯 practice round (r.drill)
     asks only the questions missed. A run with no order (a first attempt, a simulation) asks them as they're written. */
  function plan(sim, r){
    const all = steps(sim), o = r && r.ord;
    if(Array.isArray(o) && o.length && (r.drill || o.length === all.length) && new Set(o).size === o.length && o.every((i) => Number.isInteger(i) && i >= 0 && i < all.length)) return o.map((i) => all[i]);
    return all;
  }
  function deal(sim){
    const all = steps(sim), out = [];
    sim.scenarios.forEach((sc, si) => { const ix = all.filter((x) => x.si === si).map((x) => x.i);
      for(let a = ix.length - 1; a > 0; a--){ const b = Math.floor(Math.random() * (a + 1)); [ix[a], ix[b]] = [ix[b], ix[a]]; }
      out.push(...ix); });
    return out;
  }
  function worth(st){ return st.t === "fields" ? st.fields.length : st.t === "order" || st.t === "pick" ? st.items.length : 1; }
  /* 💾 A run in progress (a Knowledge Check part-way through, a simulation's steps so far) is kept on the trainee's
     account, progress:<id> inProgress[<module id>], each time an answer is given or the run moves on: a reload, another
     window or another day comes back on the same question with the answers and the score so far. It goes once the run
     is graded (practice[<module id>] then holds the result). */
  const KEEP = ["at", "got", "answered", "input", "raw", "started", "pick", "perm", "mix", "ord", "drill", "ans", "part", "unsure", "doubt"];
  function keep(id){
    if(VIRT[id]) return;   // (🧮 / 🎲 a round of a few questions, played in one go: not kept)
    const st = window.state, m = mod(id); if(!st || st.isAdmin || !st.progress || !m) return;
    const r = runs[id], o = { sim: m.sim, rev: (simOf(m) || {}).rev || 0, saved: new Date().toISOString() }; KEEP.forEach((k) => { if(r[k] != null) o[k] = r[k]; });
    st.progress.inProgress = Object.assign({}, st.progress.inProgress || {}, { [id]: o });
    if(typeof window.saveProgress === "function") window.saveProgress();
  }
  function kept(id){
    if(VIRT[id]) return null;
    const st = window.state, m = mod(id), o = st && !st.isAdmin && st.progress && (st.progress.inProgress || {})[id];
    // (a run of an older version of the sim, before its questions changed (rev), starts over: its answers were to other questions)
    if(!o || !m || o.sim !== m.sim || !simOf(m) || (o.rev || 0) !== (simOf(m).rev || 0) || !(o.at >= 0 && o.at < plan(simOf(m), o).length)) return null;
    const r = { at: 0, got: [], answered: false, input: null }; KEEP.forEach((k) => { if(o[k] != null) r[k] = o[k]; });
    r.got = Array.isArray(r.got) ? r.got : []; return r;
  }
  function run(id){ return runs[id] || (runs[id] = kept(id) || { at: 0, got: [], answered: false, input: null }); }
  function saved(id){ return (((window.state || {}).progress || {}).practice || {})[id] || null; }
  const money = (n) => "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmt = (st, v) => st.unit === "$" ? money(v) : st.unit === "%" ? Number(v).toFixed(2) + "%" : String(v);
  // The shuffled order of an order step's items, kept for the run (indices into items).
  function shuffled(r, n){ if(!r.perm || r.perm.length !== n){ const p = [...Array(n).keys()]; for(let i = n - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } if(p.every((x, i) => x === i) && n > 1) [p[0], p[1]] = [p[1], p[0]]; r.perm = p; } return r.perm; }
  // The order a choice step shows its options in, kept for the step (indices into options): any order, so the right one
  // can be anywhere (an option keeps its own number: data-i, and what choose() records).
  function mixed(r, n){ if(!r.mix || r.mix.length !== n){ const p = [...Array(n).keys()]; for(let i = n - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } r.mix = p; } return r.mix; }
  function scoreOf(r){ const e = r.got.reduce((a, g) => a + (g ? g[0] : 0), 0), w = r.got.reduce((a, g) => a + (g ? g[1] : 0), 0); return w ? Math.round(100 * e / w) : 0; }

  // ✍️ a Knowledge Check (questions on the lessons) vs 🎯 a simulation (the real work, on a real file)
  const isCheck = (sim) => /knowledge check/i.test(sim.title || "");
  const icon = (sim) => isCheck(sim) ? "✍️" : "🎯";
  const role = () => ((window.COURSE || window.LN_COURSE || {}).role) || "Specialist";

  // How a line reaches you: a call, an email, or a document on the file (a step can say so itself: via).
  function channel(st){
    if(st.via) return st.via;
    const w = String(st.who || "");
    if(/e-?mail|adjuster|@/i.test(w)) return "email";
    if(/letter|notice|eob|ledger|statement|fax|document|release|payoff|bill\b|bills\b|invoice|form|portal|record|note\b|sheet/i.test(w)) return "doc";
    return "call";
  }
  function channelHtml(st){
    const v = channel(st);
    const head = v === "email" ? `✉️ Email from <b>${E(st.who)}</b>` : v === "doc" ? `📄 On the file: <b>${E(st.who)}</b>` : `📞 On the phone with <b>${E(st.who)}</b>`;
    return `<div class="px-ch px-ch-${v}"><div class="px-ch-h">${head}</div><div class="px-say">${v === "call" ? "“" + E(st.line) + "”" : E(st.line)}</div></div>`;
  }
  // The case file: each brief line as it reads on the document (a "Name: value" line, a ledger line split at " · ", a quote).
  // (a line that opens with "· " carries on the paper above it: the "· " isn't drawn)
  function fileLine(b){
    const t = String(b).replace(/^·\s+/, "");
    if(/^["“]/.test(t)) return `<div class="px-dl px-dq">${E(t)}</div>`;
    const kv = /^([A-Z][A-Za-z'’ /&().-]{1,38}):\s+(.+)$/.exec(t);
    if(kv && !/ · /.test(kv[1])) return `<div class="px-dl px-kv"><span>${E(kv[1])}</span><b>${E(kv[2])}</b></div>`;
    if(/ · /.test(t)){ const c = t.split(" · "); return `<div class="px-dl px-row">${c.map((x, i) => `<span class="${/^[−–-]?\s?\$[\d,]+(\.\d+)?$/.test(x.trim()) ? "px-amt" : i === 0 ? "px-c0" : ""}">${E(x)}</span>`).join("")}</div>`; }
    return `<div class="px-dl">${E(t)}</div>`;
  }
  // 📂 The case file as documents: a scenario's brief, read line by line, becomes the papers on the trainee's desk
  // (a fax, an email, a letter or notice, a ledger, a release, an intake form, a CMS note), each drawn as it looks at work.
  function docKind(t){
    if(/^cms note\b/i.test(t)) return "note";   // ("CMS note, <subject>: …" is a CMS note whatever it mentions, shown without the label)
    if(/\bfax/i.test(t)) return "fax";
    if(/e-?mail|inbox|subject:/i.test(t)) return "email";
    if(/releas(e|or)|indemnif|hold harmless/i.test(t)) return "release";
    if(/ledger|\blog\b|eob|itemi[sz]ation|cost|statement|bill\b|net sheet|closing statement|gross settlement|payoff letters|asserts|lien for dos/i.test(t)) return "ledger";
    if(/letter|notice|payoff|demand|agrees|statute|plan description/i.test(t)) return "letter";
    if(/questionnaire|intake|hi card|insurance card|meds tab|\btab\b|form\b|\bw-2\b|retainer/i.test(t)) return "form";
    if(/call|phone|voicemail/i.test(t)) return "call";
    return "note";
  }
  const KIND = { fax: ["📠", "Fax"], email: ["✉️", "Email"], release: ["📜", "Release"], ledger: ["🧾", "Ledger"], letter: ["📨", "Letter"], form: ["📋", "Form"], call: ["📞", "Call note"], note: ["📝", "CMS note"] };
  function docsOf(sc){
    const head = [], docs = [];
    sc.brief.forEach((b) => {
      const t = String(b);
      if(/^((new|another) file\.\s*)?client:|^today:/i.test(t) || (/^client\b/i.test(t) && !docs.length)) return head.push(t);
      const cont = docs.length && (/^·\s/.test(t) || /^\d{2}\/\d{2}\/\d{4}\s/.test(t) || /^["“…]/.test(t) || /^[A-Z][\w &'.-]+\s·\s.*\$/.test(t) && docs[docs.length - 1].kind === "ledger");
      if(cont) return docs[docs.length - 1].lines.push(t);
      const kind = docKind(t), m = /^(.{3,70}?)(:|\s·\s|,\s(?=dated))/.exec(t), named = m && !/^\d{2}\/\d{2}\/\d{4}$/.test(m[1].trim());
      // (raw: the name as the first line spells it, so a header that shows it can leave it off that line)
      docs.push({ kind, raw: named ? m[1] : "", title: (named ? m[1] : t.slice(0, 48) + (t.length > 48 ? "…" : "")).replace(/^(fax|email|e-mail|letter|notice) from /i, "").replace(/^\w/, (c) => c.toUpperCase()), lines: [t] });
    });
    return { head, docs };
  }
  const cap = (s) => String(s).replace(/^\w/, (c) => c.toUpperCase());
  function paper(d){
    const [ic, label] = KIND[d.kind], l0 = d.lines[0];
    // (the paper's own date: "dated" or "issued" on its first line, or the date that line opens with; never a date the paper only mentions)
    const own = /\b(?:dated|issued) (\d{2}\/\d{2}\/\d{4})\b/i.exec(l0) || /^(?:cms note[^:]*:\s*)?(\d{2}\/\d{2}\/\d{4})\b/i.exec(l0), date = own ? own[1] : "";
    const from = cap((/from ([^,:·"]+)/i.exec(l0) || /^([^:·,']+?)(?:'s|:| ·)/.exec(l0) || ["", d.title])[1].trim());
    // (a header that already shows the paper's whole name isn't repeated on the first line: "Name:", "Name, dated …:" or "Name · " is left off it,
    // and a figure left on its own is labelled from the name: "Final lien letter, X: $1.00" reads "Final lien: $1.00", "Case costs: $1.00" "Total: $1.00")
    // (a paper a step issues has no raw name: it is drawn as written)
    const raw = d.raw || "", rest = raw ? l0.slice(raw.length).replace(/^(,\s*dated \d{2}\/\d{2}\/\d{4})?\s*(:|·)\s*/i, "") : "", name = raw.split(",")[0].replace(/\s+(letter|ledger)$/i, "").trim();
    const lines = raw && (d.kind === "form" || /^(letter|ledger|fax)$/.test(d.kind) && from.toLowerCase() === d.title.toLowerCase())
      ? [/^[−–-]?\$\d/.test(rest) ? `${name.toLowerCase() === raw.trim().toLowerCase() ? "Total" : cap(name)}: ${rest}` : cap(rest)].filter((l) => l.trim()).concat(d.lines.slice(1)) : d.lines;
    const body = lines.map(fileLine).join("");
    // (an email shows its sender once: the body is the message itself, and a subject that only repeats the sender isn't shown)
    if(d.kind === "email"){
      const msg = d.lines.map((l, i) => i ? l : l.replace(/^e-?mail from [^:"]+:\s*/i, "").replace(/^["“]([^"”]*)["”]$/, "$1")).filter((l) => l.trim());
      return `<div class="pp pp-email"><div class="pp-mailh"><b>${E(from)}</b><span>${E(date || "Today")}</span>${d.title.toLowerCase() === from.toLowerCase() ? "" : `<div class="pp-subj">${E(d.title)}</div>`}<small>to me ▾</small></div><div class="pp-b">${msg.map(fileLine).join("")}</div></div>`;
    }
    if(d.kind === "fax") return `<div class="pp pp-fax"><div class="pp-faxh"><b>FAX TRANSMITTAL</b><span>From: ${E(from)}</span><span>Date: ${E(date || "—")}</span><span>Pages: 1 of 1</span></div><div class="pp-b">${body}</div></div>`;
    if(d.kind === "release") return `<div class="pp pp-release"><div class="pp-rh">SETTLEMENT AND RELEASE AGREEMENT</div><div class="pp-b">${body}</div><div class="pp-sig"><span>Releasor</span><span>Date</span></div></div>`;
    if(d.kind === "form") return `<div class="pp pp-form"><div class="pp-fh">${E(d.title)}</div><div class="pp-b">${body}</div></div>`;
    if(d.kind === "note" || d.kind === "call") return `<div class="pp pp-note"><div class="pp-nh">🗂 CMS · Notes · ${E(date || "today")}</div><div class="pp-b">${d.lines.map((l, i) => i ? l : cap(l.replace(/^cms note[^:]*:\s*/i, ""))).map(fileLine).join("")}</div></div>`;
    return `<div class="pp pp-letter"><div class="pp-lh"><b>${E(from)}</b><span>${E(date)}</span></div><div class="pp-b">${body}</div></div>`;
  }
  function trayHtml(id, sc, r, issued){
    if(r.docSc !== sc.title){ r.docSc = sc.title; r.doc = -1; }
    const base = docsOf(sc), head = base.head, docs = base.docs.concat((issued || []).map((d) => ({ kind: d.kind || "letter", title: d.title, lines: d.lines, fresh: true })));
    if(r.newDoc){ r.newDoc = false; r.doc = docs.length - 1; }
    const at = r.doc == null || r.doc < 0 || docs.length < 2 ? -1 : Math.min(r.doc, docs.length - 1);
    return `${head.length ? `<div class="px-hdr">${head.map(fileLine).join("")}</div>` : ""}
      ${docs.length > 1 ? `<div class="px-tray" role="tablist"><button type="button" role="tab" aria-selected="${at < 0}" class="${at < 0 ? "on" : ""}" onclick="CSPractice.doc('${id}',-1)">▦ All papers</button>${docs.map((d, i) => `<button type="button" role="tab" aria-selected="${i === at}" class="${i === at ? "on" : ""}" onclick="CSPractice.doc('${id}',${i})">${d.fresh ? "★ " : ""}${KIND[d.kind][0]} ${E(d.title.length > 28 ? d.title.slice(0, 27) + "…" : d.title)}</button>`).join("")}</div>` : ""}
      <div class="px-papers${at < 0 && docs.length > 1 ? " px-spread" : ""}">${docs.map((d, i) => `<div class="px-paper${d.fresh ? " px-fresh" : ""}" data-i="${i}"${at < 0 || i === at ? "" : " hidden"}>${d.fresh ? `<div class="px-fresh-tag">📄 Issued to you on the portal</div>` : ""}${paper(d)}</div>`).join("")}</div>`;
  }
  // 🖥 Each task in the app it happens in: Mail, the CMS, Drafts, Sheets, the phone, a checklist.
  function appOf(st){
    const labels = (st.fields || []).map((f) => f.label).join(" ");
    if(st.t === "fields") return /subject|to:|e-?mail/i.test(labels) ? ["mail", "✉️ Mail", "New message"] : /notes?|tasks?|log/i.test(labels) ? ["cms", "🗂 CMS", "Notes & Tasks"] : /file name|name the/i.test(labels + st.q) ? ["docs", "✍️ Drafts", "Save as"] : ["cms", "🗂 CMS", "Case entry"];
    if(st.t === "number") return ["sheet", "📊 Sheets", "Net Settlement Calculations"];
    if(st.t === "order") return ["tasks", "✅ Tasks", "Checklist"];
    if(st.who){ const v = channel(st); return v === "call" ? ["phone", "📞 Phone", "Call in progress · " + st.who] : v === "email" ? ["mail", "✉️ Mail", "Inbox"] : ["docs", "📄 Viewer", st.who]; }
    return ["desk", "🧭 Your desk", "Decide"];
  }
  function dots(sim, r){
    const at = plan(sim, r)[r.at].si;
    return `<span class="px-dots" aria-hidden="true">${sim.scenarios.map((s, si) => `<span class="${si < at ? "done" : si === at ? "on" : ""}"></span>`).join("")}</span>`;
  }

  // ✍️ The standard LSH Knowledge Check sheet: a navy header card, then a white worksheet card, centered.
  const course = () => (typeof COURSE !== "undefined" ? COURSE : window.COURSE) || {};
  const kcName = (m) => { const d = (course().days || []).find((x) => x.day === m.day || x.modules.some((y) => y.id === m.id)); return d ? `Day ${d.day} · ${d.title}` : m.title; };
  function kcSheet(m, inner){
    const track = course().track || course().title || "Training";
    return `<div class="px-kcsheet"><header class="px-kc-hero"><span class="px-kc-eye">LSH NEXUS · ${E(String(track).toUpperCase())}</span>
      <h2>${VIRT[m.id] ? E(VIRT[m.id].head) : `✍️ ${E(kcName(m))}`}</h2><p>${VIRT[m.id] ? E(VIRT[m.id].sub) : `Answer every question; each one is graded as you go and your score saves to your account automatically. Finish it with ${E(String((window.CSScore || {}).PASS || 80))} or more before you end the module.`}</p></header>
      <div class="px-kc-card">${inner}</div></div>`;
  }
  const sitesOf = (sim) => [sim.site, ...sim.scenarios.map((x) => x.site)].filter((x, i, a) => x && a.indexOf(x) === i);
  // 🎯 On a check's intro, once it's been taken: the last attempt by part (its questions right), each part a chip that practises
  // it, as on the result card (every question in the part, in a new order, not graded). A simulation's: its last run by scenario,
  // each a chip that runs that scenario's steps again, in order, with its case file (not graded).
  function lastParts(m, sim, prev){
    if(!prev || !Array.isArray(prev.missed) || sim.scenarios.length < 2) return "";
    const pass = PASS(), kc = isCheck(sim);
    return `<p class="px-kc-parts px-kc-last"><span class="px-kc-lab">Your last ${kc ? "attempt, by part" : "run, by scenario"}:</span>${partsOf(sim, prev).map(({ si, title, ok, n, pc }) =>
      `<button type="button" class="px-kc-part ${pc >= pass ? "ok" : "bad"}" data-si="${si}" title="${ok} of ${n} right on your last ${kc ? "attempt. Practice every question in this part" : "run. Practice every step of this scenario, in order"}, not graded" onclick="CSPractice.part('${m.id}', ${si})">${E(title)} <b>${ok}/${n}</b> <span class="px-kc-go">🎯 Practice</span></button>`).join("")}</p>`;
  }
  // (a last attempt by part: each part's questions, how many were right and the share, from practice[<module id>].missed; for
  // the intro's chips above, 📉 the weakest parts in 🔁 Go over what you missed, and the trainer's 📊 by part)
  function partsOf(sim, prev){
    const each = steps(sim), miss = new Set(missedIx(sim, null, prev));
    return sim.scenarios.map((sc, si) => { const ix = each.filter((x) => x.si === si), ok = ix.filter((x) => !miss.has(x.i)).length;
      return { si, title: sc.title, ok, n: ix.length, pc: ix.length ? Math.round(100 * ok / ix.length) : 0 }; });
  }
  // 🤔 The question's bar: Not sure? before it's answered (pressed once marked); once answered, a mark says so
  function doubtHtml(m, r){
    const on = !!(r.unsure || [])[r.at], g = r.got[r.at];
    if(r.answered) return on ? `<span class="px-unsure-tag">🤔 Marked not sure${g && g[0] >= g[1] ? ": it's in your review" : ""}</span>` : "";
    return `<button type="button" class="px-unsure${on ? " on" : ""}" aria-pressed="${on}" title="Not sure of this one? Mark it before you answer: a right answer you weren't sure of comes back in your review (key: ?)" onclick="CSPractice.unsure('${m.id}')">${on ? "🤔 Marked not sure" : "🤔 Not sure?"}</button>`;
  }
  function html(m){
    const v = VIRT[m.id];
    if(v && (!v.sim || !run(m.id).started)) return v.intro(m);   // (🧮 / 🎲 what's in it, before a round starts)
    const sim = simOf(m);
    if(!sim) return `<div class="empty">This practice session isn't set up yet.</div>`;
    const r = run(m.id), all = plan(sim, r), prev = saved(m.id), kc = isCheck(sim);
    if(r.at >= all.length) return v ? v.done(m, sim, r) : doneHtml(m, sim, r);
    if(r.at === 0 && !r.started && kc) return kcSheet(m, `<div class="px-kc-row"><b>${E(kcName(m))}</b><span><span class="px-kc-count">0 of ${all.length} answered</span>${!prev ? `<span class="px-pill">Not started</span>` : prev.best >= PASS() ? `<span class="px-pill px-pill-done">✅ Passed · best ${Number(prev.best) || 0}</span>` : `<span class="px-pill px-pill-on">Not passed yet · best ${Number(prev.best) || 0}</span>`}</span></div>
      <div class="px-kc-intro"><p>${E(sim.intro)}</p>
      <p class="px-meta">${all.filter((x) => !x.st.proc).length} questions + ${all.filter((x) => x.st.proc).length} process questions · graded automatically, out of 100${prev ? ` · your best so far: <b>${prev.best}</b>` : ""}</p>${histHtml(prev)}${lastParts(m, sim, prev)}
      <button class="btn btn-primary" type="button" onclick="CSPractice.start('${m.id}')">${prev ? "Take the Knowledge Check again" : "Start the Knowledge Check"} →</button>${lastReviewHtml(m, sim, prev)}${drillBtn(m, missedIx(sim, r, prev).length, true, leftIx(sim, missedIx(sim, r, prev), prev).length)}${doubtBtn(m, sim, prev)}${KEYS_KC}</div>`);
    if(r.at === 0 && !r.started) return `<div class="px-card px-intro"><h3>${icon(sim)} ${E(sim.title)}</h3>
      ${kc ? "" : sitesOf(sim).length ? `<p class="px-desk">🌐 You're the <b>${E(role())}</b> on the file, working on ${sitesOf(sim).map((x) => `<b>${E(x.name)}</b>`).join(" and ")}: LSH's training replicas of the real portals, with the case file beside you. Each document you request is issued into your case file as you go. Nothing you enter leaves this page.</p>` : `<p class="px-desk">🗂 You're the <b>${E(role())}</b> on the file. Each scenario lands on your desk as it would at work: read the case file, take the call or the email, run the numbers, write the entries, and decide within your authority.</p>`}
      <p>${E(sim.intro)}</p>
      <p class="px-meta">${kc ? `${all.filter((x) => !x.st.proc).length} questions + ${all.filter((x) => x.st.proc).length} process questions` : `${sim.scenarios.length} scenario${sim.scenarios.length === 1 ? "" : "s"} · ${all.length} step${all.length === 1 ? "" : "s"}`} · scored out of 100${prev ? ` · your best so far: <b>${prev.best}</b>` : ""}</p>${kc ? "" : lastParts(m, sim, prev)}
      <div class="px-intro-go"><button class="btn btn-primary" type="button" onclick="CSPractice.start('${m.id}')">${prev ? "Run the simulation again" : "Start the simulation"} →</button>${lastReviewHtml(m, sim, prev)}${drillBtn(m, missedIx(sim, r, prev).length, true, leftIx(sim, missedIx(sim, r, prev), prev).length)}</div>${KEYS_TIP}</div>`;
    const cur = all[r.at], sc = sim.scenarios[cur.si], st = cur.st;
    const app = kc ? null : appOf(st), site = kc ? null : sc.site || sim.site;
    const phone = kc || site ? null : sc.phone;
    const task = site ? siteHtml(m, r, site, st) : phone ? phoneHtml(m, r, phone, st, steps(sim), cur) : kc ? `<div class="px-card px-step">${st.who ? channelHtml(st) : ""}
        ${st.proc ? `<div class="px-tag">🧭 Process question</div>` : ""}<p class="px-q">${E(st.q)}</p>${lookHtml(m, r, st)}${stepHtml(m, r, st)}</div>`
      : `<div class="px-card px-step px-app px-app-${app[0]}"><div class="px-app-bar"><span class="px-tl"><i></i><i></i><i></i></span><b>${app[1]}</b><span>${E(app[2])}</span></div><div class="px-app-body">${st.who ? channelHtml(st) : ""}
        <div class="px-move">Your move</div><p class="px-q">${E(st.q)}</p>${lookHtml(m, r, st)}${stepHtml(m, r, st)}</div></div>`;
    if(kc) return kcSheet(m, `<div class="px-kc-row"><b>${E(kcName(m))}</b><span><span class="px-kc-count">${r.at + (r.answered ? 1 : 0)} of ${all.length} answered</span>${v || r.drill ? `<span class="px-pill px-pill-drill">${v ? v.pill : partOf(sim, r) ? `${r.doubt ? "🤔" : "🎯"} ${E(partOf(sim, r))} · not graded` : "🎯 Practice round · not graded"}</span>` : `<span class="px-pill px-pill-on">In progress</span><span class="px-kc-count">Score so far: ${scoreOf(r)}</span>`}</span></div>
      <div class="px-kc-task"><span class="px-sq"></span>${st.proc ? "🧭 Process question" : "Question"} ${r.at + 1} <small>of ${all.length}</small>${st.fromDay ? ` <small class="px-from">· from Day ${Number(st.fromDay)}'s Knowledge Check</small>` : ""}${st.look ? ` <small class="px-from px-from-look">· 🗓 Second look</small>` : ""}${st.doubt ? ` <small class="px-from px-from-doubt">· 🤔 Not sure last time</small>` : ""}${canDoubt(m.id, sim, r) ? doubtHtml(m, r) : ""}</div>
      <div class="px-work px-work-kc">${task}</div>`);
    return `<div class="px-head"><span class="mono">${v ? `${v.icon} Case` : "🎯 Scenario"} ${cur.si + 1} of ${sim.scenarios.length} ${dots(sim, r)} ${r.drill ? "Practice step" : "Step"} ${r.at + 1} of ${all.length}</span>${v || r.drill ? `<span class="px-pill px-pill-drill">${v ? v.pill : partOf(sim, r) ? `🎯 ${E(partOf(sim, r))} · not graded` : "🎯 Practice round · not graded"}</span>` : `<span class="mono">Score so far: ${scoreOf(r)}</span>`}</div>
      <div class="px-work${site ? " px-work-site" : ""}"><section class="px-file" aria-label="Case file"><div class="px-file-h">📂 Case file · <b>${E(sc.title)}</b></div>
        <div class="px-doc px-brief">${trayHtml(m.id, sc, r, steps(sim).filter((x) => x.st.issues && (x.i < cur.i || (x.i === cur.i && r.answered))).map((x) => x.st.issues))}</div></section>${task}</div>`;
  }

  // 🌐 An LSH portal (a training replica of a portal the job is done on): the address bar, the training banner, the
  // site's own header and menu (the step's page lit), what the page shows (screen), then the task on that page.
  // 📞 A call (a scenario with a phone): the caller on the line, what's been said so far, and their question now (🔊 reads it aloud)
  function phoneHtml(m, r, ph, st, all, cur){
    const before = all.filter((x) => x.si === cur.si && x.i < cur.i && x.st.line), last = before.slice(-2);   // (all: every step of the sim, so a practice round's step has its call so far)
    const said = (x) => x.st.t === "choice" ? (x.st.options.find((o) => o.ok) || {}).a : x.st.t === "number" ? fmt(x.st, x.st.answer) : "";
    const ini = String(ph.who || "").split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase();
    return `<div class="px-card px-step px-phone"><div class="px-call-h"><span class="px-av">${E(ini)}</span><span><b>${E(ph.who)}</b><small>${E(ph.role || "Client")}${ph.number ? " · " + E(ph.number) : ""}</small></span><span class="px-live">● On call · question ${before.length + 1}</span></div>
      <div class="px-call-b">${before.length > last.length ? `<p class="px-earlier">🗨 ${before.length - last.length} earlier question${before.length - last.length === 1 ? "" : "s"} answered</p>` : ""}
        ${last.map((x) => `<div class="px-bub px-them">${E(x.st.line)}</div><div class="px-bub px-you"><b>You:</b> ${E(said(x))}</div>`).join("")}
        <div class="px-bub px-them px-now">${E(st.line)} <button type="button" class="px-say-b" title="Hear it" onclick="CSPractice.say(this.parentNode.firstChild.textContent)">🔊</button></div>
        <div class="px-move">Your move</div><p class="px-q">${E(st.q)}</p>${lookHtml(m, r, st)}${stepHtml(m, r, st)}</div></div>`;
  }
  function siteHtml(m, r, s, st){
    const page = st.page || s.nav[0];
    return `<div class="px-card px-step px-site" style="--site:${E(s.color || "#1F3A5F")}">
      <div class="px-url"><span class="px-tl"><i></i><i></i><i></i></span><span class="px-addr">🔒 ${E(s.url)}${E(st.path || "/" + page.toLowerCase().replace(/[^a-z0-9]+/g, "-"))}</span></div>
      <div class="px-sim-banner" role="note">🧪 ${E(s.banner || "Training simulation · Not a real government website · Nothing you enter is sent anywhere")}</div>
      <div class="px-site-h"><span class="px-site-logo">LSH</span><span><b>${E(s.brand || s.name)}</b><small>${E(s.tag || "")}</small></span><span class="px-site-user">👤 ${E(s.user || "LSH Law Firm · training account")}</span></div>
      <div class="px-site-b"><nav class="px-site-nav" aria-label="${E(s.name)} menu">${s.nav.map((n) => `<span class="${n === page ? "on" : ""}">${E(n)}</span>`).join("")}</nav>
        <div class="px-site-main"><h4>${E(page)}</h4>${(st.screen || []).length ? `<div class="px-screen">${st.screen.map(fileLine).join("")}</div>` : ""}${st.who ? channelHtml(st) : ""}
          <div class="px-move">Your move</div><p class="px-q">${E(st.q)}</p>${lookHtml(m, r, st)}${r.answered && st.issues ? `<div class="px-issued">📄 ${E(s.name)} issued <b>${E(st.issues.title)}</b>. It's in your case file, on the left.</div>` : ""}${stepHtml(m, r, st)}</div></div></div>`;
  }
  function stepHtml(m, r, st){
    const id = m.id, done = r.answered;
    if(st.t === "pick"){
      if(done) return `<ul class="px-picks">${st.items.map((x, i) => { const ok = !!x.ok === !!r.input[i]; return `<li class="${ok ? "ok" : "bad"}">${ok ? "✅" : "✗"} ${r.input[i] ? "☑" : "☐"} ${E(x.short || x.a)}${ok || x.why ? "" : ` <span class="px-should">(${x.ok ? "should be selected" : "should be left out"})</span>`}${x.why ? `<small class="px-why">${E(x.why)}</small>` : ""}</li>`; }).join("")}</ul>
        <div class="px-fb ${st.items.every((x, i) => !!x.ok === !!r.input[i]) ? "ok" : "bad"}">${E(st.fb || "")}</div>${nextBtn(id, st)}`;
      return `<div class="px-picks" role="group" aria-label="Select all that apply">${st.items.map((x, i) => `<label class="px-pick"${i < 9 ? ` data-k="${i + 1}"` : ""}><input type="checkbox" id="px-${id}-p${i}"> <span>${E(x.a)}</span></label>`).join("")}</div>
        <button class="btn btn-primary" type="button" onclick="CSPractice.checkPick('${id}')">Check</button>`;
    }
    if(st.t === "choice"){
      // (asListed: the options in their own order, as the lines of a paper read)
      return `<div class="px-opts" role="group" aria-label="Answers">${(st.asListed ? [...st.options.keys()] : mixed(r, st.options.length)).map((i, n) => { const o = st.options[i];
        const cls = !done ? "" : o.ok ? " ok" : r.input === i ? " bad" : "";
        return `<button class="px-opt${cls}" type="button" data-i="${i}"${!done && n < 9 ? ` data-k="${n + 1}"` : ""} ${done ? "disabled" : `onclick="CSPractice.choose('${id}', ${i})"`}>${E(o.a)}</button>`; }).join("")}</div>
        ${done ? `<div class="px-fb ${st.options[r.input].ok ? "ok" : "bad"}">${st.options[r.input].ok ? "✅ " : "✗ "}${E(st.options[r.input].fb)}</div>${nextBtn(id, st)}` : ""}`;
    }
    if(st.t === "fields"){
      return `<div class="px-fields">${st.fields.map((f, i) => {
        const v = done ? r.input[i] : "", ok = done && fieldOk(f, v);
        return `<label class="field"><span>${E(f.label)}</span><input id="px-${id}-f${i}" ${done ? `value="${E(v)}" disabled` : ""} spellcheck="false" autocomplete="off"></label>
          ${done ? `<div class="px-fb ${ok ? "ok" : "bad"}">${ok ? "✅ Right." : "✗ Expected: <span class=\"mono\">" + E(f.answer) + "</span>"}</div>` : ""}`; }).join("")}</div>
        ${done ? nextBtn(id, st) : `<button class="btn btn-primary" type="button" onclick="CSPractice.checkFields('${id}')">Check</button>`}`;
    }
    if(st.t === "number"){
      const ok = done && Math.abs(r.input - st.answer) <= st.tol, sl = done && !ok ? slipOf(st, r.input) : "";
      return `<label class="field px-num"><span>${st.unit === "$" ? "Amount ($)" : st.unit === "%" ? "Percent (%)" : "Answer"} · 🧮 type the figure or the math</span><input id="px-${id}-n" inputmode="decimal" placeholder="e.g. 4200 + 850 + 6150" ${done ? `value="${E(r.raw != null ? r.raw : r.input)}" disabled` : `oninput="CSPractice.preview('${id}')" onkeydown="if(event.key==='Enter')CSPractice.checkNumber('${id}')"`} autocomplete="off"></label>
        <div class="px-calc" id="px-${id}-calc">${done && r.raw != null && String(r.raw) !== String(r.input) ? "= " + E(fmt(st, r.input)) : ""}</div>
        ${done ? `<div class="px-fb ${ok ? "ok" : "bad"}">${ok ? "✅ " : `✗ The answer is ${E(fmt(st, st.answer))}. `}${sl ? `<b class="px-slip">🔎 ${E(sl)}</b>` : ""}${E(st.fb)}</div>${nextBtn(id, st)}` : `<button class="btn btn-primary" type="button" onclick="CSPractice.checkNumber('${id}')">Check</button>`}`;
    }
    if(st.t === "order"){
      const perm = shuffled(r, st.items.length), picked = r.pick || [];
      if(done) return `<ol class="px-order">${st.items.map((t, i) => { const ok = r.input[i] === i; return `<li class="${ok ? "ok" : "bad"}">${ok ? "✅" : "✗"} ${E(st.items[r.input[i]])}${ok ? "" : ` <span class="px-should">(should be: ${E(t)})</span>`}</li>`; }).join("")}</ol>${nextBtn(id, st)}`;
      return `<p class="px-meta">Click the steps in the order you'd do them.${picked.length ? ` <button class="btn btn-sm btn-ghost" type="button" onclick="CSPractice.unpick('${id}')">↶ Undo</button>` : ""}</p>
        ${picked.length ? `<ol class="px-order">${picked.map((i) => `<li>${E(st.items[i])}</li>`).join("")}</ol>` : ""}
        <div class="px-opts px-opts-order">${perm.filter((i) => !picked.includes(i)).map((i) => `<button class="px-opt" type="button" onclick="CSPractice.pick('${id}', ${i})">${E(st.items[i])}</button>`).join("")}</div>`;
    }
    return "";
  }
  // a name as people type it: José, Begoña and D’Angelo (a phone's apostrophe) read as Jose, Begona and D'Angelo
  const plain = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[‘’ʼ`´]/g, "'");
  function fieldOk(f, v){ try{ return new RegExp(f.re, "i").test(plain(tidy(v)).replace(/\s*-\s*/g, " - ")); }catch(e){ return false; } }
  // (in a 🎯 practice round or the 🎲 mixed review, a question answered: its 📝 note, when it has one or was missed, above Next)
  function nextBtn(id, st){
    const r = st ? run(id) : null, nid = r && r.answered && (r.drill || (VIRT[id] && id === MIX)) ? noteId({ id }, st) : "", g = nid ? r.got[r.at] || [0, 1] : null, q = nid ? qKey(st) : "";
    const note = nid && (noteOf(nid, q) || g[0] < g[1]) ? noteHtml(nid, q) : "";
    return `${note}<div class="px-next"><button class="btn btn-primary" type="button" onclick="CSPractice.next('${id}')">Next →</button></div>`; }
  // A figure as typed: a number, or the math (+ − × ÷, brackets; 12% is 0.12 unless the answer is itself a percent).
  function evalNum(raw, unit){
    let t = String(raw || "").replace(/[$,\s]/g, "").replace(/[×x]/g, "*").replace(/÷/g, "/").replace(/[−–]/g, "-");
    t = unit === "%" ? t.replace(/%/g, "") : t.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");
    if(!t || !/^[0-9+\-*/().]+$/.test(t)) return NaN;
    try{ const v = Function(`"use strict";return (${t});`)(); return typeof v === "number" && isFinite(v) ? Math.round(v * 10000) / 10000 : NaN; }catch(e){ return NaN; }
  }

  /* 📋 After a run: each question missed, the answer given (and why it isn't right), the right answer and why. A Knowledge
     Check also offers a 🎯 practice round of just those questions, and keeps them (practice[<module id>].missed: index
     and words) so the trainer's ✍️ Answers shows them and the next practice round can still find them. */
  const PASS = () => (window.CSScore || {}).PASS || 80;
  const qKey = (st) => tidy((st.who ? st.who + (st.line ? " · " + st.line : "") + " · " : "") + st.q).slice(0, 200);
  function missedIx(sim, r, prev){
    const all = plan(sim, r);
    if(r && r.at >= all.length && Array.isArray(r.got) && r.got.length) return all.filter((x, j) => r.got[j] && r.got[j][0] < r.got[j][1]).map((x) => x.i).sort((a, b) => a - b);   // (just finished: this run's)
    const each = steps(sim), out = [];   // (else the last graded attempt's: by index, or by the words where the check has changed since)
    ((prev || {}).missed || []).forEach((x) => { if(!Array.isArray(x)) return; const k = each[x[0]] && qKey(each[x[0]].st) === x[1] ? x[0] : each.findIndex((y) => qKey(y.st) === x[1]); if(k >= 0 && !out.includes(k)) out.push(k); });
    return out.sort((a, b) => a - b);
  }
  // ✓ What a 🎯 practice round got right: a question missed on the last graded attempt and answered right in practice is kept
  // on the result (practice[<module id>].practiced, by its words) until the next graded attempt, so the next round offers what's
  // left. One missed again in practice goes back on the list.
  // 🗓 And a second look: a miss put right comes back a day or more later (in the 🎲 mixed review), to see that it stuck.
  // (fixedAt: when each miss was put right, by its words; looked: the misses got right again a day or more after that. Missed on
  // its second look, it goes back on the list. A miss put right before second looks began has no date: it's ready for one.)
  const doneSet = (prev) => new Set(Array.isArray((prev || {}).practiced) ? prev.practiced : []);
  function leftIx(sim, ix, prev){ const each = steps(sim), done = doneSet(prev); return ix.filter((k) => each[k] && !done.has(qKey(each[k].st))); }
  /* 🤔 Not sure: on a graded Knowledge Check, a question can be marked before it's answered (the button on the question's bar,
     or the ? key). Right but not sure is a guess that worked, so it isn't left there: the result keeps the questions marked
     (practice[<module id>].unsure: [index, words, 1 right or 0 missed]), and the right ones come back in the review, in a 🎯
     practice round of their own (each one right there is ticked off, as a miss is) and in 🔁 Go over what you missed. A miss
     that wasn't marked was a wrong answer the trainee was sure of: the trainer's 📊 counts those. */
  const canDoubt = (id, sim, r) => !VIRT[id] && isCheck(sim) && !r.drill;
  function unsureIx(sim, r, prev){
    const all = plan(sim, r);
    if(r && !r.drill && r.at >= all.length && Array.isArray(r.got) && r.got.length) return all.filter((x, j) => (r.unsure || [])[j] && r.got[j] && r.got[j][0] >= r.got[j][1]).map((x) => x.i).sort((a, b) => a - b);   // (just finished: this run's)
    const each = steps(sim), out = [];   // (else the last graded attempt's, found as its misses are: by index, or by the words)
    ((prev || {}).unsure || []).forEach((x) => { if(!Array.isArray(x) || !x[2]) return; const k = each[x[0]] && qKey(each[x[0]].st) === x[1] ? x[0] : each.findIndex((y) => qKey(y.st) === x[1]); if(k >= 0 && !out.includes(k)) out.push(k); });
    return out.sort((a, b) => a - b);
  }
  const day0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const fixedOn = (prev, k) => { const at = prev && prev.fixedAt && typeof prev.fixedAt === "object" ? prev.fixedAt[k] : null; return at ? Date.parse(at) : 0; };
  function dueIx(sim, prev){
    if(!prev) return [];
    const each = steps(sim), done = doneSet(prev), looked = new Set(Array.isArray(prev.looked) ? prev.looked : []), t0 = day0();
    return missedIx(sim, null, prev).filter((k) => { const q = each[k] && qKey(each[k].st); return !!q && done.has(q) && !looked.has(q) && fixedOn(prev, q) < t0; });
  }
  function markPracticed(id, st, right){
    const S = window.state, p = S && !S.isAdmin && S.progress && (S.progress.practice || {})[id]; if(!p) return;
    const k = qKey(st), have = Array.isArray(p.practiced) ? p.practiced : [], has = have.includes(k), looked = Array.isArray(p.looked) ? p.looked : [];
    const miss = (p.missed || []).some((x) => Array.isArray(x) && x[1] === k), put = (o) => { S.progress.practice = Object.assign({}, S.progress.practice, { [id]: Object.assign({}, p, o) }); };
    // (right again a day or more after it was put right: its second look, kept)
    if(right && has){ if(miss && !looked.includes(k) && fixedOn(p, k) < day0()) put({ looked: looked.concat(k) }); return; }
    if(right === has) return;
    const at = Object.assign({}, p.fixedAt && typeof p.fixedAt === "object" ? p.fixedAt : {});
    if(right){ if(miss) at[k] = new Date().toISOString(); } else delete at[k];
    put({ practiced: right ? have.concat(k) : have.filter((x) => x !== k), fixedAt: at, looked: looked.filter((x) => x !== k) });
  }
  // 🚩 What a trainee can report about a question, from the review (progress:<id> reports; their trainer sees it under 📊 Checks & Simulations)
  const REP = { wrong: "The right answer looks wrong", unclear: "The question is unclear", two: "More than one answer fits", typo: "A typo, or a wrong name or figure" };
  const repOf = (id, st) => { const S = window.state, l = S && S.progress && Array.isArray(S.progress.reports) ? S.progress.reports : [], q = qKey(st); return l.find((x) => x && x.m === id && x.q === q) || null; };
  function repHtml(m, st, k){
    const S = window.state; if(!S || S.isAdmin || !S.progress || !(k >= 0)) return "";
    if(VIRT[m.id]){ if(!st.from) return ""; m = { id: st.from }; k = st.fromK; }   // (🎲 on its own check; 🧮 a drill's figures are drawn fresh: nothing to report)
    const had = repOf(m.id, st);
    if(had) return `<p class="px-rep-sent">🚩 Reported to your trainer: ${E(Object.prototype.hasOwnProperty.call(REP, had.why || "") ? REP[had.why] : "Something else")}${had.note ? ` · “${E(had.note)}”` : ""}</p>`;
    return `<details class="px-rep"><summary>🚩 Something wrong with this question?</summary><div class="px-rep-b" data-id="${E(m.id)}" data-k="${k}" onchange="const e = this.querySelector('.px-rep-err'); if(e) e.hidden = true"><p class="px-rep-h">Tell your trainer what's wrong with it:</p>
      ${Object.entries(REP).map(([v, t]) => `<label><input type="radio" name="px-rep-${E(m.id)}-${k}" value="${v}"> ${E(t)}</label>`).join("")}
      <textarea maxlength="300" rows="2" aria-label="What you noticed (optional)" placeholder="What did you notice? (optional)"></textarea>
      <p class="px-rep-err" role="alert" hidden></p><button class="btn btn-primary" type="button" onclick="CSPractice.report(this)">🚩 Send to my trainer</button></div></details>`;
  }
  // 📝 A trainee's own note on a question they missed: in their words, what to remember next time (practice[<module id>].notes,
  // by the question's words: { t, at }). Written from the review or after answering in a practice round, it comes back with the
  // question's feedback when it's asked again, and 📝 My notes (🔁 Go over what you missed) lists them all. A graded retake
  // keeps them. Only the trainee and their trainer (✍️ Answers) see them. (🎲 on its own check; 🧮 a drill's figures are drawn
  // fresh: nothing to note against.)
  const NOTE_MAX = 300;
  const noteId = (m, st) => VIRT[m.id] ? (m.id === MIX && st.from) || "" : m.id;
  const notesOf = (id) => { const p = saved(id); return p && p.notes && typeof p.notes === "object" && !Array.isArray(p.notes) ? p.notes : {}; };
  const noteOf = (id, q) => { const n = notesOf(id)[q]; return n && typeof n.t === "string" ? n.t : ""; };
  function noteHtml(id, q){
    const S = window.state; if(!id || !q || !S || S.isAdmin || !S.progress || !saved(id)) return "";
    const t = noteOf(id, q);
    return `<details class="px-note${t ? " px-note-has" : ""}"><summary>${t ? `📝 <b>Your note:</b> ${E(t)} <span class="px-note-ed">Edit</span>` : "📝 Add a note: in your own words, what to remember next time"}</summary>
      <div class="px-note-b" data-id="${E(id)}" data-q="${E(q)}"><textarea maxlength="${NOTE_MAX}" rows="2" aria-label="Your note on this question" placeholder="What tripped you up, and the rule that answers it">${E(t)}</textarea>
      <p class="px-note-go"><button class="btn btn-sm btn-primary" type="button" onclick="CSPractice.note(this)">📝 Save note</button><small>Only you and your trainer see your notes.</small></p></div></details>`;
  }
  const noteFor = (m, st) => noteHtml(noteId(m, st), qKey(st));
  const noRight = (t) => String(t || "").replace(/^Right[.!:,]?\s*/, "");
  // 🔎 Slips: a number step can list the figures a common mistake gives (slips: [[the figure, what it is]]). An answer that is one
  // of them is still wrong, and the feedback names the mistake before the math ("That's the fee alone: add the case costs."), in
  // the step, the review and the last attempt's review. slip() keeps only figures more than twice the step's tolerance from the
  // answer and from each other, so a figure points to one mistake; slipOf() finds the one an answer is, within the tolerance.
  function slip(st, list){
    const room = 2 * st.tol + 0.005, seen = [];
    st.slips = (list || []).map((x) => [Math.round(x[0] * 100) / 100, x[1]]).filter(([v, t]) => { if(!t || !isFinite(v) || Math.abs(v - st.answer) <= room || seen.some((y) => Math.abs(y - v) <= room)) return false; seen.push(v); return true; });
    return st;
  }
  const slipOf = (st, v) => { if(!st || st.t !== "number" || !Array.isArray(st.slips) || typeof v !== "number" || !isFinite(v) || Math.abs(v - st.answer) <= st.tol) return "";
    const s = st.slips.find((x) => Math.abs(v - x[0]) <= st.tol); return s ? s[1] : ""; };
  // (the figure an answer kept in the record ends with: "4200 + 850 = $5,050.00", "$5,050.00", "12.50%")
  const saidNum = (t) => { const g = /(-?[\d,]*\.?\d+)%?$/.exec(String(t || "").trim().replace(/\$/g, "").replace(/−/g, "-")); return g ? Number(g[1].replace(/,/g, "")) : NaN; };
  const slipMine = (st, v) => { const s = slipOf(st, v); return s ? { fb: "🔎 " + s } : null; };
  function gave(st, a){
    const v = a ? a.v : null; if(v == null) return "";
    if(st.t === "choice") return st.options[v] ? st.options[v].a : "";
    if(st.t === "number") return (a.raw != null && tidy(a.raw) !== String(v) ? tidy(a.raw) + " = " : "") + fmt(st, v);
    if(st.t === "fields") return st.fields.map((f, i) => `${f.label}: ${tidy((v || [])[i]) || "(blank)"}`).join(" · ");
    if(st.t === "order") return "\n" + (Array.isArray(v) ? v : []).map((x, n) => `${n + 1}. ${st.items[x]}`).join("\n");
    if(st.t === "pick") return st.items.filter((x, i) => (v || [])[i]).map((x) => x.short || x.a).join("; ") || "(none picked)";   // an item can hold " · " itself
    return "";
  }
  function rightOf(st){
    if(st.t === "choice") return (st.options.find((o) => o.ok) || {}).a || "";
    if(st.t === "number") return fmt(st, st.answer);
    if(st.t === "fields") return st.fields.map((f) => `${f.label}: ${f.answer}`).join(" · ");
    if(st.t === "order") return "Right order:\n" + st.items.map((x, n) => `${n + 1}. ${x}`).join("\n");
    if(st.t === "pick") return "Right picks: " + st.items.filter((x) => x.ok).map((x) => x.short || x.a).join("; ");
    return "";
  }
  // 📖 Where a Knowledge Check question is taught (its src, js/cs-checks.js): "deck#n" is a lesson slide, shown as its picture with
  // the day, lesson and slide number that show it (the check's own day first); "guide:<module id>#<section>" is a guide's section,
  // shown as the guide shows it ("guide:<module id>" alone lists the guide's sections). The check-site guard keeps every src real.
  const lessonSlides = (x) => { const all = window.CS_DECKS || {}, d = all[x.deck]; if(!d) return [];
    const at = (ref) => { const g = /^([a-z0-9-]+)#(\d+)$/.exec(String(ref)), dk = g ? all[g[1]] : d; return dk && dk.slides[(g ? +g[2] : +ref) - 1]; };
    // (as index.html's deckOf: the module's pick, or the whole deck, less any Thank-you slide)
    return (x.pick ? x.pick.map(at).filter(Boolean) : d.slides).filter((sl) => !/^thank you\b/i.test(sl.title || "")); };
  // (what a src points at: { what: "slide" | "guide", where: the day, lesson and place that show it, body: the slide's picture or the guide's words })
  const modOrd = (id) => { let n = 0, at = -1; (((window.LN_COURSE || {}).days) || []).forEach((d) => d.modules.forEach((x) => { if(at < 0 && x.id === id) at = n; n++; })); return at < 0 ? 1e6 : at; };
  function taughtOf(st, m){
    const ref = st && st.src, days = ((window.LN_COURSE || {}).days) || [];
    if(!ref) return null;
    const g = /^guide:([a-z0-9-]+)(?:#(.+))?$/.exec(ref);
    if(g){ let day = 0, mod = null;
      days.forEach((d) => d.modules.forEach((x) => { if(!mod && x.id === g[1] && x.kind === "guide"){ mod = x; day = d.day; } }));
      const secs = mod ? (mod.sections || []).filter((sc) => !g[2] || sc.h === g[2]) : [];
      if(!secs.length) return null;
      // (a section's email template too: where the client is named and how the email is signed)
      const body = g[2] ? secs.map((sc) => `${sc.p ? `<p>${E(sc.p)}</p>` : ""}${sc.rows ? `<table>${sc.rows.map((row) => `<tr><th>${E(row[0])}</th><td>${E(row[1])}</td></tr>`).join("")}</table>` : ""}${sc.pre ? `<p class="px-rvw-pre-h">✉️ The template</p><pre class="px-rvw-pre">${E(sc.pre)}</pre>` : ""}`).join("")
        : `<ul>${secs.map((sc) => `<li>${E(sc.h)}</li>`).join("")}</ul>`;
      return { what: "guide", where: `Day ${day} · ${mod.title}${g[2] ? ` · ${g[2]}` : ""}`, body: `<div class="px-rvw-guide">${body}</div>`, day, ord: modOrd(mod.id) * 1000 + Math.max(0, (mod.sections || []).findIndex((sc) => sc.h === g[2])) }; }
    const n = /^([a-z0-9-]+)#(\d+)$/.exec(ref), dk = n && (window.CS_DECKS || {})[n[1]], sl = dk && dk.slides[+n[2] - 1];
    if(!sl || !sl.img) return null;
    let at = null;
    days.forEach((d) => d.modules.forEach((x) => { if(x.kind !== "slides") return; const k = lessonSlides(x).indexOf(sl);
      if(k >= 0 && (!at || (d.day === (m || {}).day && at.day !== d.day))) at = { day: d.day, title: x.title, k: k + 1, id: x.id }; }));
    return { what: "slide", where: at ? `Day ${at.day} · ${at.title} · slide ${at.k}` : sl.title, body: `<img loading="lazy" src="${E(sl.img)}" alt="${E("Slide: " + sl.title)}">`, day: at ? at.day : 0, ord: at ? modOrd(at.id) * 1000 + at.k : 1e9 };
  }
  function taughtHtml(st, m){ const t = taughtOf(st, m); return t ? `<details class="px-rvw-src"><summary>📖 See the ${t.what} <small>${E(t.where)}</small></summary>${t.body}</details>` : ""; }
  // 📖 In a 🎯 practice round (not graded) the lesson that teaches the question is a click away, before and after answering
  // 📖 What teaches the step, in a round not graded; and 💡 on a number drill's step, its hint: a button until it's answered,
  // the hint itself once opened (it stays with the step, and the round counts it)
  function lookHtml(m, r, st){
    const t = r && (r.drill || VIRT[m.id]) ? taughtOf(st, m) : null, h = !!(st.hint && r && VIRT[m.id]), on = h && !!(r.hint || [])[r.at], ask = h && !on && !r.answered;
    if(!t && !on && !ask) return "";
    return `${t || ask ? `<p class="px-look">${t ? `<button class="btn btn-sm btn-ghost" type="button" onclick="CSPractice.look('${m.id}')">📖 See the ${t.what} <small>${E(t.where)}</small></button>` : ""}${ask ? clueBtn(m) : ""}</p>` : ""}${on ? clueBox(st) : ""}${t ? `
      <dialog class="px-rvw-dlg px-look-dlg" id="px-look-${m.id}" aria-label="${E("The " + t.what + " that teaches this")}" onclick="if(event.target === this) this.close()"><div class="px-rvw-h"><b>📖 ${E(t.where)}</b><button class="btn btn-sm px-rvw-x" type="button" onclick="this.closest('dialog').close()">✕ Close</button></div><div class="px-look-b">${t.body}</div></dialog>` : ""}`;
  }
  const clueBtn = (m) => `<button class="btn btn-sm btn-ghost px-clue-b" type="button" title="How to work it out, not the answer" onclick="CSPractice.clue('${m.id}')">💡 Hint</button>`;
  const clueBox = (st) => `<p class="px-clue" role="note"><b>💡 Hint:</b> ${E(st.hint)}</p>`;
  // One question missed, as the review shows it: the question, the answer given (and why it isn't right), the right answer and why, and 📖 where it's taught
  function missItem(m, st, said, mine, k, done, clue){
    const why = st.t === "choice" ? noRight((st.options.find((o) => o.ok) || {}).fb) : st.fb || "";
    return `<li>${done ? `<span class="px-rvw-done">✓ Right in practice</span>` : ""}${clue ? `<span class="px-rvw-clue">💡 With the hint</span>` : ""}${st.who ? `<span class="px-rvw-who">${E(st.who)}${st.line ? ` · “${E(st.line)}”` : ""}</span>` : ""}<p class="px-rvw-q">${E(st.q)}</p>
        ${said ? `<p class="px-rvw-you">✗ You answered: ${E(said)}${mine && mine.fb ? `<small>${E(mine.fb)}</small>` : ""}</p>` : ""}
        <p class="px-rvw-ok">✅ ${E(rightOf(st))}${why ? `<small>${E(why)}</small>` : ""}</p>${taughtHtml(st, m)}${noteFor(m, st)}${repHtml(m, st, k)}</li>`;
  }
  // 🤔 a question got right but not sure of, in the review: the answer, why, and where it's taught
  function doubtItem(m, st, k, done){
    const why = st.t === "choice" ? noRight((st.options.find((o) => o.ok) || {}).fb) : st.fb || "";
    return `<li class="px-rvw-doubt">${done ? `<span class="px-rvw-done">✓ Right in practice</span>` : ""}<span class="px-rvw-unsure">🤔 Right, but you weren't sure</span>${st.who ? `<span class="px-rvw-who">${E(st.who)}${st.line ? ` · “${E(st.line)}”` : ""}</span>` : ""}<p class="px-rvw-q">${E(st.q)}</p>
        <p class="px-rvw-ok">✅ ${E(rightOf(st))}${why ? `<small>${E(why)}</small>` : ""}</p>${taughtHtml(st, m)}${repHtml(m, st, k)}</li>`;
  }
  const both = (a, b) => a && b ? `the ${a} you missed and ${b} you weren't sure of` : a ? `the ${a} you missed` : `the ${b} you weren't sure of`;
  const reviewDlg = (m, label, head, items) => `<button class="btn btn-ghost px-rvw-open" type="button" onclick="CSPractice.review('${m.id}')">${/^📋/.test(label) ? "" : "📋 "}${label}</button>
      <dialog class="px-rvw-dlg" id="px-rvw-${m.id}" aria-label="Review the questions you missed" onclick="if(event.target === this) this.close()"><div class="px-rvw-h"><b>${head}</b><button class="btn btn-sm px-rvw-x" type="button" onclick="this.closest('dialog').close()">✕ Close</button></div><ol class="px-rvw-list">${items}</ol></dialog>`;
  function reviewHtml(m, sim, r){
    const all = plan(sim, r), miss = all.map((x, j) => [x, j]).filter(([x, j]) => r.got[j] && r.got[j][0] < r.got[j][1]);
    const doubt = r.drill || VIRT[m.id] ? [] : all.filter((x, j) => (r.unsure || [])[j] && r.got[j] && r.got[j][0] >= r.got[j][1]);   // (🤔 right, but marked not sure)
    if(!miss.length && !doubt.length) return "";
    const items = miss.map(([x, j]) => { const st = x.st, a = (r.ans || [])[j]; return missItem(m, st, a ? gave(st, a) : "", st.t === "choice" && a && st.options[a.v] ? st.options[a.v] : st.t === "number" && a ? slipMine(st, a.v) : null, x.i, false, !!(r.hint || [])[j]); }).join("") + doubt.map((x) => doubtItem(m, x.st, x.i)).join("");
    return reviewDlg(m, `Review ${both(miss.length, doubt.length)}`, `📋 Review: ${both(miss.length, doubt.length)} <small>· ${all.length - miss.length} of ${all.length} right</small>`, items);
  }
  // 📋 The last graded attempt's misses, from the trainee's record (practice[<module id>].missed: [index, words, the answer given]), so the
  // review is there after a reload or on another day too. (A question since reworded is found by its words; one gone is left out.)
  function lastReviewHtml(m, sim, prev, label){
    const each = steps(sim), seen = new Set(), items = [], done = doneSet(prev);
    ((prev || {}).missed || []).forEach((x) => { if(!Array.isArray(x)) return; const k = each[x[0]] && qKey(each[x[0]].st) === x[1] ? x[0] : each.findIndex((y) => qKey(y.st) === x[1]);
      if(k < 0 || seen.has(k)) return; seen.add(k); const st = each[k].st, said = typeof x[2] === "string" ? x[2] : "";
      items.push(missItem(m, st, said, st.t === "choice" && said ? st.options.find((o) => tidy(o.a) === tidy(said)) : st.t === "number" && said ? slipMine(st, saidNum(said)) : null, k, done.has(qKey(st)))); });
    const nd = [...seen].filter((k) => done.has(qKey(each[k].st))).length, nm = items.length;
    // (🤔 then the ones right but marked not sure)
    const dbt = unsureIx(sim, null, prev).filter((k) => !seen.has(k)); dbt.forEach((k) => items.push(doubtItem(m, each[k].st, k, done.has(qKey(each[k].st)))));
    return items.length ? reviewDlg(m, label || `Review ${both(nm, dbt.length)} last time`, `📋 Your last attempt: ${both(nm, dbt.length)} <small>· scored ${Number(prev.last) || 0}/100${nd ? ` · ✓ ${nd} now right in practice` : ""}</small>`, items.join("")) : "";
  }
  const KEYS_TIP = `<p class="px-meta px-keys-tip">⌨️ Keys: press an answer's number (1, 2, 3…) to pick it, and Enter to go on.</p>`;
  const KEYS_KC = `<p class="px-meta px-keys-tip">⌨️ Keys: press an answer's number (1, 2, 3…) to pick it, and Enter to go on. 🤔 Not sure of one? Press ? before you answer.</p>`;
  // 🤔 the questions got right but not sure of on the last graded attempt: a practice round of those still to get right in practice
  const doubtBtn = (m, sim, prev) => { const ux = prev ? unsureIx(sim, null, prev) : [], left = leftIx(sim, ux, prev).length; if(!ux.length) return "";
    return left ? `<button class="btn btn-ghost px-doubt-b" type="button" onclick="CSPractice.doubts('${m.id}')">🤔 Practice the ${left} you weren't sure of${left < ux.length ? ` <small>(✓ ${ux.length - left} of ${ux.length} done)</small>` : ""}</button>`
      : `<button class="btn btn-ghost px-doubt-b" type="button" onclick="CSPractice.doubts('${m.id}', true)">🤔 Practice all ${ux.length} you weren't sure of again <small>(✓ each one right in practice)</small></button>`; };
  const rightCount = (sim, r) => { const all = plan(sim, r); return `${all.filter((x, j) => r.got[j] && r.got[j][0] >= r.got[j][1]).length} of ${all.length} right`; };
  // (left: how many of them are still to get right in practice; none left, every one can be practised again)
  const drillBtn = (m, n, last, left) => !n ? "" : left === 0 ? `<button class="btn btn-ghost" type="button" onclick="CSPractice.drill('${m.id}', true)">🎯 Practice all ${n} again <small>(✓ each one right in practice)</small></button>`
    : left != null && left < n ? `<button class="btn btn-ghost" type="button" onclick="CSPractice.drill('${m.id}')">🎯 Practice the ${left} still to get right <small>(✓ ${n - left} of ${n} done)</small></button>`
    : `<button class="btn btn-ghost" type="button" onclick="CSPractice.drill('${m.id}')">🎯 Practice the ${n} you missed${last ? " last time" : ""}</button>`;
  // 📖 The lessons behind the questions missed, once each in the order they're taught; a click opens each beside the page
  const dayOf = (m) => (m && m.day) || (m && window.dayOfModule ? window.dayOfModule(m.id) : 0) || 0;
  function lessonsOf(m, sim, ix){
    const each = steps(sim), out = new Map(), mm = Object.assign({ day: dayOf(m) }, m);
    ix.forEach((k) => { const st = each[k] && each[k].st, t = st && st.src && !out.has(st.src) ? taughtOf(st, mm) : null; if(t) out.set(st.src, Object.assign({ src: st.src }, t)); });
    return [...out.values()];
  }
  const lessonBtn = (l) => `<button type="button" class="px-go-b" data-src="${E(l.src)}" data-day="${Number(l.day) || 0}" onclick="CSPractice.lesson(this.dataset.src, +this.dataset.day)">${l.what === "guide" ? "📘" : "🖼"} ${E(l.where)}</button>`;
  const lessonsHtml = (list, head) => list.length ? `<div class="px-go"><p class="px-go-h">${head}</p><div class="px-go-list">${list.slice().sort((a, b) => a.ord - b.ord).map(lessonBtn).join("")}</div></div>` : "";
  const goHtml = (m, sim, ix, passed) => lessonsHtml(lessonsOf(m, sim, ix), passed ? "📖 The lessons behind what you missed" : "📖 Go over these lessons, then try again");

  // ↩ graded: back to the trainee's day, where they are (index.html: continueDay)
  function dayBtn(m){ const n = window.dayOfModule ? window.dayOfModule(m.id) : null; return n && window.continueDay ? `<button class="btn btn-primary" type="button" onclick="continueDay('${m.id}')">Continue Day ${n} →</button> ` : ""; }
  const partOf = (sim, r) => r && r.drill && r.doubt ? "The ones you weren't sure of" : r && r.drill && Number.isInteger(r.part) && sim && sim.scenarios[r.part] ? sim.scenarios[r.part].title : "";
  // 📈 A Knowledge Check's scores, attempt by attempt (practice[<module id>].hist), once there are two: the pass mark's in green,
  // each says its day, and the last says how it compares with the one before
  function histHtml(prev){
    const h = Array.isArray((prev || {}).hist) ? prev.hist.filter((x) => Array.isArray(x) && Number.isFinite(Number(x[0]))) : []; if(h.length < 2) return "";
    const pass = PASS(), d = Number(h[h.length - 1][0]) - Number(h[h.length - 2][0]);
    const day = (x) => { const t = Date.parse(x[1]); return Number.isFinite(t) ? new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : ""; };
    return `<p class="px-hist">📈 Your attempts${(Number(prev.runs) || 0) > h.length ? ` <small>(the last ${h.length})</small>` : ""}: ${h.map((x) => `<span class="px-hist-s${Number(x[0]) >= pass ? " ok" : ""}"${day(x) ? ` title="${E(day(x))}"` : ""}>${Number(x[0])}</span>`).join(`<span aria-hidden="true"> → </span><span class="px-sr">, then </span>`)}
      <small>${d > 0 ? `▲ up ${d} on the attempt before` : d < 0 ? `▼ down ${-d} on the attempt before` : "the same as the attempt before"}</small></p>`;
  }
  function doneHtml(m, sim, r){
    const s = scoreOf(r), prev = saved(m.id), all = plan(sim, r), pass = PASS(), nMiss = missedIx(sim, r).length;
    // (a simulation's score by scenario; with two or more, each one practises its scenario: every step, in order, not graded)
    const per = isCheck(sim) ? "" : `<div class="px-review">${sim.scenarios.map((sc, si) => { const g = all.map((x, i) => [x, r.got[i]]).filter(([x, g]) => x.si === si && g); const e = g.reduce((a, [, x]) => a + x[0], 0), w = g.reduce((a, [, x]) => a + x[1], 0); const p = w ? Math.round(100 * e / w) : 0;
      return sim.scenarios.length > 1 && !r.drill ? `<button type="button" class="px-rv px-rv-go ${p >= 80 ? "ok" : "bad"}" data-si="${si}" title="Practice every step of this scenario, in order, not graded" onclick="CSPractice.part('${m.id}', ${si})"><span>${E(sc.title)}</span><b>${p}</b><span class="px-kc-go">🎯 Practice</span></button>`
        : `<div class="px-rv ${p >= 80 ? "ok" : "bad"}"><span>${E(sc.title)}</span><b>${p}</b></div>`; }).join("")}</div>`;
    // (a 🎯 practice round: how many of the last graded attempt's misses are now right in practice, and the next round: what's left)
    const gm = r.drill && prev ? missedIx(sim, null, prev) : [], left = gm.length ? leftIx(sim, gm, prev) : [];
    const prog = (kc) => { const got = gm.length - left.length, last = `you missed on your last ${kc ? "attempt" : "run"}`; if(!got) return "";
      return `<p class="px-done-prog">✓ ${left.length ? `<b>${got} of ${gm.length}</b> ${last} ${got === 1 ? "is" : "are"}` : gm.length === 1 ? `The one ${last} is` : `All <b>${gm.length}</b> ${last} are`} now right in practice</p>`; };
    const next = (kc) => `${left.length || !gm.length ? "When you're ready, " : "You've got every one right in practice: "}${kc ? "take the whole check again" : "run the whole simulation again"}${left.length || !gm.length ? "." : " to raise your score."}`;
    const again = gm.length ? drillBtn(m, gm.length, false, left.length) : drillBtn(m, nMiss);
    if(isCheck(sim) && r.drill){ const right = all.filter((x, j) => r.got[j] && r.got[j][0] >= r.got[j][1]).length, pt = partOf(sim, r);
      // (a 🎯 part round: every question of one part; the misses still to get right can be practised after it, as after any round)
      // (🤔 a round of the ones got right but not sure of: the same again, every one of them)
      const more = r.doubt ? `<button class="btn btn-ghost" type="button" onclick="CSPractice.doubts('${m.id}', true)">🤔 ${E(pt)}, again</button>` : pt ? `<button class="btn btn-ghost" type="button" onclick="CSPractice.part('${m.id}', ${Number(r.part)})">🎯 ${E(pt)} again</button>` : "", ic = r.doubt ? "🤔" : "🎯";
      return kcSheet(m, `<div class="px-kc-row"><b>${E(kcName(m))}</b><span><span class="px-kc-count">${all.length} of ${all.length} answered</span><span class="px-pill px-pill-drill">${pt ? `${ic} ${E(pt)} · not graded` : "🎯 Practice round · not graded"}</span></span></div>
      <div class="px-done"><h3>${ic} ${pt ? E(pt) : "Practice round"}: ${right} of ${all.length} right</h3>${prog(true)}<p>Not graded: your Knowledge Check result stays as it was${prev ? ` (best <b>${prev.best}</b>/100)` : ""}. ${next(true)}</p>
      <div class="px-done-go">${dayBtn(m)}${reviewHtml(m, sim, r)}${more}${again}<button class="btn btn-ghost" type="button" onclick="CSPractice.reset('${m.id}')">↻ Take the whole check again</button></div></div>`); }
    // (passed: the best score counts, so a lower retake still passes once the best has)
    if(r.drill){ const right = all.filter((x, j) => r.got[j] && r.got[j][0] >= r.got[j][1]).length, pt = partOf(sim, r);
      // (a 🎯 scenario round: every step of one scenario, in order; the misses still to get right can be practised after it)
      const more = pt ? `<button class="btn btn-ghost" type="button" onclick="CSPractice.part('${m.id}', ${Number(r.part)})">🎯 ${E(pt)} again</button>` : "";
      return `<div class="px-card px-done"><h3>🎯 ${pt ? E(pt) : "Practice round"}: ${right} of ${all.length} right</h3>${prog(false)}<p>Not graded: your simulation score stays as it was${prev ? ` (best <b>${prev.best}</b>/100)` : ""}. ${next(false)}</p>
      <div class="px-done-go">${dayBtn(m)}${reviewHtml(m, sim, r)}${more}${again}<button class="btn btn-ghost" type="button" onclick="CSPractice.reset('${m.id}')">↻ Run the whole simulation again</button></div></div>`; }
    const passed = (prev ? prev.best : s) >= pass, nDoubt = unsureIx(sim, r).length;
    // (each part of the check: its questions right, the same count as "X of Y right", and its share of the points, in green
    // when that share reaches the pass mark, as the score counts them: so a check not passed always shows the part to go over)
    const parts = sim.scenarios.length > 1 ? `<p class="px-kc-parts">${sim.scenarios.map((sc, si) => { const g = all.map((x, j) => x.si === si && r.got[j]).filter(Boolean);
      const ok = g.filter((x) => x[0] >= x[1]).length, w = g.reduce((a, x) => a + x[1], 0), pc = w ? Math.round(100 * g.reduce((a, x) => a + x[0], 0) / w) : 0;
      // (the colour follows the part's points, so the chip shows them too: 4/5 right can be 70% of the points on one day and 90% on another)
      // (and each chip practises its part: every question in it, in a new order, not graded)
      return g.length ? `<button type="button" class="px-kc-part ${pc >= pass ? "ok" : "bad"}" data-si="${si}" title="${ok} of ${g.length} right · ${pc}% of this part's points (green from ${pass}%). Practice every question in this part, not graded" onclick="CSPractice.part('${m.id}', ${si})">${E(sc.title)} <b>${ok}/${g.length}</b> · <b class="px-kc-pc">${pc}%</b> <span class="px-kc-go">🎯 Practice</span></button>` : ""; }).join("")}</p>` : "";
    if(isCheck(sim)) return kcSheet(m, `<div class="px-kc-row"><b>${E(kcName(m))}</b><span><span class="px-kc-count">${all.length} of ${all.length} answered</span><span class="px-pill px-pill-done">Submitted</span></span></div>
      <div class="px-done"><h3>Score: ${s}/100</h3><p class="px-pass ${passed ? "ok" : "bad"}">${passed ? `✅ Passed: ${pass} or more${s < pass && prev ? ` (your best, ${prev.best}, counts)` : ""}` : `✗ Not passed yet: ${pass} to pass`} · ${rightCount(sim, r)}</p>${parts}
      <p>${s >= pass ? "Well done: you know today's lessons." : nMiss ? "Go over what you missed, practice those questions, then take the check again." : "Go back over the feedback, then try again."}${prev ? ` Your best: <b>${prev.best}</b> (${prev.runs} run${prev.runs === 1 ? "" : "s"}).` : ""}</p>${histHtml(prev)}${nDoubt ? `
      <p class="px-unsure-sum">🤔 <b>${nDoubt}</b> right that you weren't sure of: ${nDoubt === 1 ? "it's" : "they're"} in your review, so a lucky guess doesn't stay one.</p>` : ""}
      ${goHtml(m, sim, missedIx(sim, r), passed)}<div class="px-done-go">${dayBtn(m)}${reviewHtml(m, sim, r)}${drillBtn(m, nMiss)}${doubtBtn(m, sim, prev)}<button class="btn btn-ghost" type="button" onclick="CSPractice.reset('${m.id}')">↻ Try again</button></div></div>`);
    return `<div class="px-card px-done"><h3>${icon(sim)} ${E(sim.title)}: ${s}/100</h3>${per}
      <p>${s >= 80 ? (isCheck(sim) ? "Well done: you know today's lessons." : "Well done: you worked the file the way the job needs it.") : "Go back over the feedback, then try again: aim for 80 or more."}${prev ? ` Your best: <b>${prev.best}</b> (${prev.runs} run${prev.runs === 1 ? "" : "s"}).` : ""}</p>
      ${goHtml(m, sim, missedIx(sim, r), s >= pass)}<div class="px-done-go">${dayBtn(m)}${reviewHtml(m, sim, r)}${drillBtn(m, nMiss)}<button class="btn btn-ghost" type="button" onclick="CSPractice.reset('${m.id}')">↻ Try again</button></div></div>`;
  }

  /* 🧮 Number drills: the sums and checks the job asks for, on fresh figures every round (not graded). Each drill is what a
     lesson teaches, and opens on that lesson's day: squaring a Final Lien Ledger and 🧲 sorting a file's liens from its debts
     (Day 1), auditing a health plan's lien and 🔗 matching it to the bills (Day 2), Medicare's Final Demand and Medicaid's recovery formula (Day 3), a pro-rata
     reduction and the Net Sheet (Day 4), the final sheet and the trust ledger, and 🔍 checking a Closing Statement line by line
     (Day 5). A round is two cases, each with its papers in the case file beside the questions; the review shows the math, and
     📖 the slide that teaches it. The
     figures come from a seed (drillCase(kind, seed)), so a case can be drawn again; the check plays them against their math.
     A wrong figure that's a common mistake (a step's 🔎 slips: the fee alone, a line left out, the draft's own figure) is named.
     What a trainee got right, by drill, is kept on their account (progress:<id> drills), for their trainer's 📊 view. */
  const c2 = (x) => Math.round(x * 100) / 100;
  const sumOf = (a) => c2(a.reduce((x, y) => x + y, 0));
  const plus = (a) => a.map(money).join(" + ");
  function rng(seed){ let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function dice(R){
    const int = (lo, hi) => lo + Math.floor(R() * (hi - lo + 1));
    const day0 = Date.UTC(2026, 0, 5) + int(0, 120) * 864e5;   // (a date of loss in 2026)
    const at = (n) => { const d = new Date(day0 + n * 864e5); return `${String(d.getUTCMonth() + 1).padStart(2, "0")}/${String(d.getUTCDate()).padStart(2, "0")}/${d.getUTCFullYear()}`; };
    return { int, at, one: (a) => a[int(0, a.length - 1)], amt: (lo, hi, step) => int(Math.ceil(lo / step), Math.floor(hi / step)) * step, cents: (lo, hi) => int(lo * 100, hi * 100) / 100,
      mix: (a) => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
  }
  // (each provider's services in the order a patient has them: the first is the first visit)
  const PROVS = [["Riverton Spine & Rehab", ["Initial evaluation", "Physical therapy", "Therapeutic exercise", "Spinal decompression", "Re-evaluation"]],
    ["Lakeside Chiropractic", ["Initial exam", "X-ray, cervical", "Chiropractic adjustment", "Therapeutic massage", "Re-exam"]],
    ["Coastal Pain Center", ["Consult", "Lumbar ESI", "Trigger point injections", "Nerve block", "Follow-up"]],
    ["Riverside Orthopedics", ["New patient consult", "Bracing", "Knee injection", "Follow-up visit", "Referral visit"]],
    ["Metro Imaging", ["X-ray, lumbar", "CT head", "MRI lumbar spine", "MRI cervical spine"]]];
  const PLANS = ["Global Health Blue-Shield", "Peach State Health Plan"];
  // (💡 a step's hint: how to work it out, never the answer; shown on request, before the step is answered)
  const SHARE_HINT = "Add the attorney fee and the case costs, divide by the settlement, then multiply by 100. Round to two decimals.";
  const num = (q, answer, src, fb, x) => { const st = Object.assign({ t: "number", unit: "$", tol: 0.01, q, answer: c2(answer), src, fb }, x || {}); return st.slips ? slip(st, st.slips) : st; };
  const CASE = {
    // 🧾 Day 1 · lv-essentials#19: the Final Lien Ledger's charges, credits and balance, and a balance line that's off
    square(T){
      const [prov, serv] = T.one(PROVS), lines = [serv[0]].concat(T.mix(serv.slice(1)).slice(0, T.int(2, 3)).sort((x, y) => serv.indexOf(x) - serv.indexOf(y)));
      let d = T.int(2, 12); const ch = lines.map((s) => { const x = { s, n: d, at: T.at(d), v: T.amt(150, 2400, 5) }; d += T.int(9, 28); return x; });
      const total = sumOf(ch.map((x) => x.v)), two = T.int(0, 1) === 1;
      const pip = [T.cents(total * 0.22, total * 0.34)].concat(two ? [T.cents(total * 0.06, total * 0.14)] : []), adj = T.amt(total * 0.04, total * 0.1, 5);
      // (paid after the care it pays for: the first PIP payment after the first visit, a second after the last; the ledger runs by date)
      const first = ch[0].n, last = ch[ch.length - 1].n, p0 = first + T.int(14, 30), p1 = Math.max(p0, last) + T.int(5, 30), a0 = first + T.int(20, 45);
      const pipAt = [T.at(p0), T.at(p1)], adjAt = T.at(a0), bal = c2(total - sumOf(pip) - adj);
      // (the ledger's Balance due: it leaves out the adjustment it lists, or a PIP payment it never posted)
      const shown = two ? c2(total - pip[0] - adj) : c2(total - pip[0]), off = c2(shown - bal);
      const rows = ch.map((x) => [x.n, `${x.at} · ${x.s} · ${money(x.v)}`]).concat([[p0 + 0.1, `${pipAt[0]} · PIP payment · −${money(pip[0])}`], [a0 + 0.2, `${adjAt} · Contractual adjustment · −${money(adj)}`]]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
      const printed = T.at(Math.max(last, p0, a0) + T.int(3, 20));
      return { title: `John Doe · ${prov}'s Final Lien Ledger`, brief: [`Client: John Doe · DOL ${T.at(0)}`, `Final Lien Ledger, ${prov}, dated ${printed}:`, ...rows, `Balance due · ${money(shown)}`,
          `PIP payment log, John Doe's auto carrier:`, ...pip.map((p, i) => `${pipAt[i]} · Paid ${prov} · ${money(p)}`)],
        steps: [num(`Add up the charges on ${prov}'s Final Lien Ledger. What do they come to?`, total, "lv-essentials#19", `${plus(ch.map((x) => x.v))} = ${money(total)} in charges.`, { hint: "Add the charge lines only, the dated services. The PIP payment, the contractual adjustment and the Balance due aren't charges." }),
          num(`Work the balance yourself: the charges, less every PIP payment in the PIP log and the contractual adjustment. What should it be?`, bal, "lv-essentials#19",
            `${money(total)} − ${pip.map((p) => money(p) + " PIP").join(" − ")} − ${money(adj)} adjustment = ${money(bal)}.`, { hint: "Start from the charges. Take off every payment in the PIP log, posted on the ledger or not, then the contractual adjustment.", slips: [[shown, "That's the ledger's own Balance due: work the balance from the charges, the PIP log and the adjustment yourself."],
              [total - sumOf(pip), "That leaves out the contractual adjustment."], [total - adj, "That leaves out the PIP payments."],
              ...pip.map((p, i) => [total - sumOf(pip) + p - adj, `That leaves out the ${pipAt[i]} PIP payment of ${money(p)}.`]), [total, "That's the charges alone: take off the PIP payments and the adjustment."]] }),
          num(`The ledger's Balance due says ${money(shown)}. How far off is it?`, off, "lv-essentials#19",
            `${money(shown)} − ${money(bal)} = ${money(off)}: ${two ? `the ${pipAt[1]} PIP payment of ${money(pip[1])} in the PIP log isn't posted on the ledger` : `its Balance due leaves out the ${money(adj)} contractual adjustment it lists`}. Raise the ${money(off)} discrepancy with ${prov}, and ask for a corrected, signed and dated ledger.`,
            { hint: "Take the balance you worked out away from the ledger's Balance due.", slips: [[-off, `That's the gap the wrong way round: the ledger's Balance due is ${money(off)} too high.`], [bal, "That's the right balance: the gap is the ledger's figure less it."], [shown, "That's the ledger's own figure: the gap is it less the right balance."]] })] };
    },
    // 🧲 Day 1 · liens-key#2, #4, #21 and #30, lv-essentials#32: the papers in John's file, sorted as the lessons teach. A lien is a
    // claim on the settlement, paid out of it before John is (liens-key#2): his health plan or Medicaid (the one that's subrogation,
    // a payer getting back what it paid for his injury bills: liens-key#3, #4), a provider treating on a letter of protection, a
    // pre-settlement funder, a child support agency or a prior attorney. A debt is his own, tied to no asset: a card, a loan, a bill,
    // back rent. Then the lien log's total, as asserted, and one thing that comes up next: a creditor asking to be paid out of the
    // settlement, a funder's notice for services already on the log, or child support or a prior attorney mentioned at intake with
    // nothing in the file yet.
    liens(T){
      const base = T.int(120, 200), medicaid = T.int(1, 10) <= 3, plan = medicaid ? "State Medicaid" : T.one(PLANS), prov = T.one(PROVS)[0];
      const funder = T.one(["Northgate Case Funding", "Lakeshore Plaintiff Funding"]), firm = T.one(["Marsh & Kent Law Group", "Delgado Injury Law, PLLC"]), of = (x) => /s$/.test(x) ? x + "'" : x + "'s";
      const and = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
      // (each claim: who it's from, what it's for (as the pick and the questions name it), the amount, its paper as filed, and why it is a lien or a debt;
      // a lien's role names it in the subrogation question without saying who paid what)
      const LIEN = {
        sub: { who: plan, role: medicaid ? "John's Medicaid coverage" : "John's health plan", what: "the accident care it paid for", v: T.cents(900, 8500), why: medicaid ? "A lien: Medicaid paid for his accident care, and the law has it repaid out of the settlement." : "A lien: his health plan paid his accident bills, and its terms have it repaid out of the settlement.",
          paper: (d, v) => [`Notice of lien, ${medicaid ? "State Medicaid TPL Unit" : plan}, dated ${d}: ${medicaid ? "Medicaid" : plan} paid for John's accident care, and claims it back out of his settlement`, `· Paid to date: ${money(v)}`] },
        lop: { who: prov, role: "treating John on a letter of protection", what: "treating John on a letter of protection", v: T.cents(1200, 7800), why: "A lien: treating on a letter of protection, it's paid out of the settlement.",
          paper: (d, v) => [`Letter of protection, ${prov}, dated ${d}: ${prov} treats John on a lien, paid out of his settlement`, `· Balance to date: ${money(v)}`] },
        fund: { who: funder, role: "pre-settlement funding", what: "an advance while John's case is pending", v: T.cents(1500, 9000), why: "A lien: it's repaid out of the settlement (non-recourse: nothing if the case is lost).",
          paper: (d, v) => [`Payoff letter, ${funder}, dated ${d}: pre-settlement funding, advanced to John while his case is pending (non-recourse)`, `· Payoff: ${money(v)}`] },
        cs: { who: "County Child Support Services", role: "past-due child support", what: "past-due child support", v: T.cents(800, 9000), why: "A lien: a statutory lien that can attach to the settlement.",
          paper: (d, v) => [`Notice of lien, County Child Support Services, dated ${d}: past-due child support John owes, a lien on any settlement he receives`, `· Past due: ${money(v)}`] },
        pa: { who: firm, role: "John's prior attorney", what: "its work on the case before John changed firms", v: T.cents(600, 4500), why: "A lien: a prior attorney can claim one for its work on the case.",
          paper: (d, v) => [`Notice of lien, ${firm}, dated ${d}: John's attorney on this case until he changed firms, for its fee and costs`, `· Claimed: ${money(v)}`] } };
      const DEBT = {
        card: { who: "Bayview Bank Visa", what: "John's card balance", v: T.cents(400, 6000), why: "A debt: tied to no asset, it stays between John and the bank.",
          paper: (d, v) => [`Card statement, Bayview Bank Visa, dated ${d}: John's credit card`, `· Balance: ${money(v)}`] },
        loan: { who: "Riverbend Credit Union", what: "John's personal loan", v: T.cents(1500, 12000), why: "A debt: tied to no asset, John pays it from his own money.",
          paper: (d, v) => [`Loan statement, Riverbend Credit Union, dated ${d}: John's personal loan`, `· Balance: ${money(v)}`] },
        power: { who: "Tri-County Electric", what: "John's overdue electric bill", v: T.cents(80, 600), why: "A debt: a bill John owes, tied to no asset.",
          paper: (d, v) => [`Past-due notice, Tri-County Electric, dated ${d}: John's electric bill`, `· Past due: ${money(v)}`] },
        phone: { who: "Apex Recovery Services", what: "a collections account for John's old phone", v: T.cents(120, 900), why: "A debt: in collections, but still John's own, not a claim on the settlement.",
          paper: (d, v) => [`Collection letter, Apex Recovery Services, dated ${d}: John's old cell phone account`, `· Amount due: ${money(v)}`] },
        rent: { who: "Elm Street Apartments", what: "John's back rent", v: T.amt(600, 3200, 25), why: "A debt: back rent is between John and his landlord.",
          paper: (d, v) => [`Email from Elm Street Apartments, dated ${d}: "John, your rent is behind. Please pay the ${money(v)} you owe."`] } };
      const lienKeys = ["sub"].concat(T.mix(["lop", "fund", "cs", "pa"]).slice(0, T.int(2, 3))), debtKeys = T.mix(Object.keys(DEBT)).slice(0, 6 - lienKeys.length);
      // (the file runs by date: the liens' papers from a few weeks after the accident on, the debts' statements in the last two months)
      const liens = lienKeys.map((k) => Object.assign({ k, lien: true, n: T.int(15, base - 10) }, LIEN[k])), debts = debtKeys.map((k) => Object.assign({ k, lien: false, n: T.int(base - 60, base - 1) }, DEBT[k]));
      const all = liens.concat(debts), total = sumOf(liens.map((x) => x.v)), names = (a) => and(a.map((x) => x.who));
      const not = { lop: `${prov} is owed for treating John on a lien, but it paid no bills as an insurer: a lien, not subrogation.`, fund: `${funder} advanced John money; it paid no bills as an insurer: a lien, not subrogation.`,
        cs: "The agency collects the support John owes; it paid no bills as an insurer: a lien, not subrogation.", pa: `${firm} is owed for its work on the case; it paid no bills as an insurer: a lien, not subrogation.` };
      const debt = T.one(debts), has = (k) => lienKeys.includes(k), next = T.one(["owe"].concat(has("lop") ? ["dup"] : [], has("cs") ? [] : ["cs"], has("pa") ? [] : ["pa"]));
      const last = {
        owe: { t: "choice", src: "liens-key#2", hint: "Is it a lien on the settlement, or John's own debt? Only liens are held back and paid out of the settlement.", q: `${debt.who} gets in touch about ${debt.what} (${money(debt.v)}), and asks to be paid out of John's settlement. What do you tell them?`, options: [
          { a: "It's John's own debt, not a lien on his settlement: nothing is held back or paid for it out of the settlement. Note it in CMS", ok: true, fb: `Right. A debt is tied to no asset: it stays between John and ${debt.who}, and John pays it from his own money.` },
          { a: `Add it to the lien log, and hold ${money(debt.v)} back for it`, fb: `Only liens are held back and paid out of the settlement. A debt stays between John and ${debt.who}.` },
          { a: "That it will be paid once the settlement clears", fb: "Only liens are paid out of the settlement, before John is. A debt is John's to pay, from his own money." },
          { a: "Ask them for a reduction, as you would a lien", fb: `There's no lien to reduce: the debt stays between John and ${debt.who}.` }] },
        dup: { t: "choice", src: "lv-essentials#32", hint: "Same services, same dates, two claims: a bill can be sold, sometimes more than once. Who can confirm which party holds the right to be paid?", q: `A week later, Harbor Medical Funding, LLC writes: it bought ${of(prov)} invoices for John's care, and holds that lien now: ${money(LIEN.lop.v)}, for the same dates of service. ${of(prov)} balance is on your lien log. What do you do?`, options: [
          { a: `Verify with ${prov} who holds the lien now, and log those services once, under one lienholder`, ok: true, fb: "Right. The same bill can be sold more than once: check with the original provider which party holds the right to be paid, so the same services are paid once." },
          { a: "Log both: each one sent its own lien", fb: "Same services, same dates: a duplicate lien. Only one lienholder is paid for them: verify with the original provider which one." },
          { a: `Swap ${prov} for Harbor Medical Funding on the log, as its letter says`, fb: "Not before you've verified it with the original provider: a bill can be sold more than once, or a notice can be wrong." },
          { a: "Pay whichever sends its payoff letter first", fb: "The valid lienholder is paid, whoever writes first: verify with the original provider which one it is." }] },
        cs: { t: "choice", src: "liens-key#21", hint: "Child support can attach to a settlement, and a lien can exist before its notice reaches you. Who would know whether there's one?", q: "On the intake call, John says he's behind on child support. No notice of lien is in the file. What do you do?", options: [
          { a: "Check with the child support agency whether it has a lien, and add it to the lien log if it does", ok: true, fb: "Right. Child support can attach to the settlement: ask at intake, check with the agency, and watch for a notice of lien." },
          { a: "Nothing for now: with no notice of lien in the file, there's no lien", fb: "A lien can exist before its notice reaches you: check with the agency, and watch for the notice." },
          { a: "Treat it as John's own debt, like a card balance", fb: "Unlike a card balance, past-due child support is a statutory lien that can attach to a settlement." },
          { a: "Hold back what John thinks he owes", fb: "Hold on the agency's written figure, not an estimate: first find out whether there's a lien, and for how much." }] },
        pa: { t: "choice", src: "liens-key#30", hint: "A lawyer who worked on the case before can claim a lien for that work, even after the client changes firms. Who would know?", q: "On the intake call, John mentions another lawyer worked on this case before he came to the firm. Nothing from that firm is in the file. What do you do?", options: [
          { a: "Contact the former attorney to ask whether it claims a lien for its work on the case", ok: true, fb: "Right. A prior attorney can have a lien on the settlement for its work: ask the client, review the file, and contact the former attorney." },
          { a: "Nothing: John let them go, so they're owed nothing", fb: "A prior attorney can claim a lien for its work on the case, even after the client changes firms." },
          { a: "Wait for that firm to send a notice of lien", fb: "Don't wait: contact the former attorney now, so any lien is found before the settlement is paid out." }] } }[next];
      return { title: `John Doe · the papers in his file, DOL ${T.at(0)}`, brief: [`Client: John Doe · BI claim, auto accident · DOL ${T.at(0)}`, `Today: ${T.at(base)}`, ...all.slice().sort((a, b) => a.n - b.n).flatMap((x) => x.paper(T.at(x.n), x.v))],
        steps: [{ t: "pick", src: "liens-key#2", hint: "Ask of each paper: does it claim the settlement itself, to be paid out of it before John is? That's a lien. A debt is John's own, tied to no asset: he pays it from his own money.", q: "Sort the papers in John's file: which of these are liens on his settlement? Select every one.",
            items: T.mix(all).map((x) => ({ a: `${x.who} · ${x.what} · ${money(x.v)}`, short: x.who, ok: x.lien, why: x.why })),
            fb: `${liens.length} liens, each paid out of the settlement before John is, and ${debts.length} debts of his own, tied to no asset.` },
          { t: "choice", src: "liens-key#4", hint: "Subrogation is a payer stepping into John's shoes: it paid his injury bills as an insurer, and gets that back out of the settlement.", q: "Which of John's liens is subrogation: a payer getting back what it paid for his injury bills?",
            options: liens.map((x) => ({ a: `${x.who} · ${x.role}`, ok: x.k === "sub", fb: x.k === "sub" ? `Right. ${medicaid ? "Medicaid" : plan} paid John's injury bills, and its lien is how it gets that back: subrogation. The other liens are owed money, but paid no bills as an insurer.` : not[x.k] })) },
          num("Start the lien log: what do John's liens come to, as asserted?", total, "liens-key#2", `${plus(liens.map((x) => x.v))} = ${money(total)}: ${names(liens)}. The debts aren't liens, so they aren't on the log.`,
            { hint: "Add only the papers you sorted as liens, each at the amount it asserts. Debts don't go on the lien log.", slips: [[sumOf(all.map((x) => x.v)), `That counts John's debts too: ${names(debts)} aren't liens on the settlement.`],
              ...debts.map((x) => [total + x.v, `That counts ${x.who} (${money(x.v)}): a debt of John's, not a lien.`]),
              ...liens.map((x) => [total - x.v, `That leaves out ${x.who} (${money(x.v)}): a lien on the settlement too.`])] }),
          last] };
    },
    // 🩺 Day 2 · hs-essentials#40: the health plan's itemization, what's unrelated to the accident, and the corrected lien
    audit(T){
      // (the ER or the ambulance on the date of loss, then the follow-up care)
      const plan = T.one(PLANS), rel = [T.one(["Emergency department", "Ambulance"])].concat(T.mix(["Orthopedic visit", "Physical therapy", "MRI lumbar spine", "Pain management consult"]).slice(0, T.int(2, 3)));
      let d = 0; const items = rel.map((s, i) => { const x = { s, n: d, at: T.at(d), v: i === 0 ? T.amt(900, 4800, 5) : T.amt(160, 1900, 5) }; d += i ? T.int(6, 24) : T.int(3, 14); return x; });
      const before = T.int(0, 1) === 1, pre = before ? { s: T.one(["Annual physical", "Dermatology visit", "Allergy consult", "Eye exam"]), n: -T.int(20, 200) }
        : { s: T.one(["Routine eye exam", "Allergy consult", "Annual physical", "Flu shot"]), n: T.int(2, d - 1) + 0.5 };
      pre.at = T.at(Math.floor(pre.n)); pre.v = T.amt(95, 460, 5);
      const lines = items.concat([pre]).sort((x, y) => x.n - y.n), dated = T.at(d + T.int(10, 40));
      const total = sumOf(lines.map((x) => x.v)), fixed = c2(total - pre.v), add = { s: T.one(["Orthopedic follow-up", "Physical therapy", "Pain management visit", "X-ray, lumbar"]), at: T.at(d + T.int(45, 70)), v: T.amt(180, 1600, 5) };
      return { title: `John Doe · ${plan}'s lien`, brief: [`Client: John Doe · Date of loss: ${T.at(0)} · Injuries: neck and low back`, `${plan}'s itemization, dated ${dated}, asserts a lien for these dates of service:`, ...lines.map((x) => `${x.at} · ${x.s} · ${money(x.v)}`)],
        steps: [num(`Add up ${plan}'s itemization. What does the lien come to, as asserted?`, total, "hs-essentials#40", `${plus(lines.map((x) => x.v))} = ${money(total)}.`, { hint: "Add every line on the itemization: that's the lien as asserted, before any audit." }),
          num(`Audit it against the date of loss, ${T.at(0)}, and John's injuries. What should ${plan}'s corrected lien be?`, fixed, "hs-essentials#40",
            `The ${pre.at} ${pre.s.toLowerCase()} (${money(pre.v)}) ${before ? "is before the accident" : "has nothing to do with John's neck and back"}, so it's unrelated. ${money(total)} − ${money(pre.v)} = ${money(fixed)}. Send a Request for Removal, and get the corrected lien in writing.`,
            { hint: "Check each line's date against the date of loss, and its care against John's neck and back. Take off any line that's before the accident or unrelated.", slips: [[total, `That's the lien as asserted: take off the ${pre.at} ${pre.s.toLowerCase()} (${money(pre.v)}), ${before ? "from before the accident" : "unrelated to John's neck and back"}.`]] }),
          num(`${plan}'s corrected ledger takes off the ${pre.s.toLowerCase()} and adds a ${add.s.toLowerCase()} claim of ${money(add.v)} (${add.at}). What is the lien now?`, fixed + add.v, "hs-essentials#40",
            `${money(fixed)} + ${money(add.v)} = ${money(fixed + add.v)}. Save the corrected ledger and update the lien amount.`,
            { hint: "Start from the corrected lien, without the line it takes off, then add the new claim.", slips: [[total + add.v, `That keeps the ${pre.s.toLowerCase()} the corrected ledger takes off.`], [fixed, `That leaves out the new ${add.s.toLowerCase()} claim of ${money(add.v)}.`], [total, "That's the lien as first asserted, before the corrected ledger."]] })] };
    },
    // 🔗 Day 2 · hs-essentials#38 and #39 (with #3, #40 and #43): the health plan's lien ledger against John's bills in the Meds tab.
    // What the plan paid for his accident care (what it paid, usually a discounted amount, not what was billed), the paid claim the
    // ledger leaves out (an Abundance Letter, with the bill), the bill still processing (more time: request the lien again in a month),
    // and the lien once it's put right: the claim from before the accident, or that isn't his accident care, comes off (a Request for
    // Removal) and the missing one goes on. Half the time the ledger also has a prescription for his injuries with no bill in the
    // Meds tab yet: it stays.
    match(T){
      const plan = T.one(PLANS), pay = (lo, hi) => { const b = T.int(lo, hi); return { billed: b, paid: T.int(Math.ceil(b * 35), Math.floor(b * 70)) / 100 }; };
      // (the date of loss: the hospital's ER, the ER physician, and the ambulance or the radiology read, or both; then the follow-up care, a week or more apart)
      const dol = [["Metro General Hospital", "emergency department", 2800, 9500], ["Bayside Emergency Physicians", "ER physician", 450, 1600]]
        .concat(T.mix([["Metro EMS", "ambulance", 900, 2600], ["Metro Radiology Associates", T.one(["CT, cervical spine", "X-ray, lumbar"]), 300, 2400]]).slice(0, T.int(1, 2)));
      const later = T.mix([["Riverside Orthopedics", "orthopedic consult", 250, 900], ["Riverton Spine & Rehab", "physical therapy", 180, 1200], ["Coastal Pain Center", "pain management consult", 300, 1400], ["Lakeside Chiropractic", "chiropractic care", 120, 900]]).slice(0, T.int(1, 2));
      let d = 0; const bills = dol.map((x) => Object.assign({ who: x[0], what: x[1], n: 0 }, pay(x[2], x[3]))).concat(later.map((x) => { d += T.int(8, 24); return Object.assign({ who: x[0], what: x[1], n: d }, pay(x[2], x[3])); }));
      bills.forEach((x) => { x.at = T.at(x.n); });
      // (the last bill is still processing; one of the others the plan paid isn't on its ledger)
      const pend = bills[bills.length - 1], paid = bills.slice(0, -1), miss = T.one(paid), sent = T.at(pend.n + T.int(2, 6));
      const before = T.int(0, 1) === 1, u = Object.assign(before ? { n: -T.int(20, 200) } : { n: T.int(1, d + 10) }, T.one(before
        ? [{ who: "Clear Vision Eye Care", what: "routine eye exam" }, { who: "Lakeview Dermatology", what: "skin rash" }, { who: "Metro Family Practice", what: "annual physical" }]
        : [{ who: "Clear Vision Eye Care", what: "routine eye exam" }, { who: "Metro Family Practice", what: "flu shot" }, { who: "Bright Smile Dental", what: "dental cleaning" }]), { paid: T.cents(90, 480) });
      u.at = T.at(u.n);
      const rx = T.int(0, 1) === 1 ? { who: "Harbor Pharmacy", what: T.one(["muscle relaxant", "anti-inflammatory", "pain medication"]), n: T.int(0, 2), paid: T.cents(18, 160) } : null;
      if(rx) rx.at = T.at(rx.n);
      // (the ledger runs by date: the claims it has, the one that isn't John's accident care, and a prescription it may have)
      const led = paid.filter((x) => x !== miss).map((x) => ({ n: x.n, at: x.at, s: `${x.who}: ${x.what}`, v: x.paid })).concat([{ n: u.n, at: u.at, s: `${u.who}: ${u.what}`, v: u.paid }],
        rx ? [{ n: rx.n + 0.5, at: rx.at, s: `${rx.who}: prescription, ${rx.what}`, v: rx.paid }] : []).sort((x, y) => x.n - y.n);
      const dated = T.at(pend.n + T.int(12, 35)), A = sumOf(paid.map((x) => x.paid)), L = sumOf(led.map((x) => x.v)), fixed = c2(L - u.paid + miss.paid);
      const why = before ? "it's before the accident" : "it isn't John's accident care";
      return { title: `John Doe · ${plan}'s lien and the bills`, brief: [`Client: John Doe · Date of loss: ${T.at(0)} · Injuries: neck and low back`,
          `Meds tab, John Doe's medical bills: what each provider billed, and on the right, what ${plan} paid`,
          // (three columns, as the ledger has, so a row fits beside the other paper: what was billed goes with the care)
          ...bills.map((x) => `${x.at} · ${x.who}: ${x.what} (billed ${money(x.billed)}) · ${x === pend ? `sent to ${plan} ${sent}, not processed yet` : money(x.paid)}`),
          `${plan}'s subrogation lien ledger, dated ${dated}: the claims it paid for John`, ...led.map((x) => `${x.at} · ${x.s} · ${money(x.v)}`)],
        steps: [num(`Per the Meds tab, what has ${plan} paid for John's accident care?`, A, "hs-essentials#38",
            `${plus(paid.map((x) => x.paid))} = ${money(A)}. The lien is what ${plan} paid, usually a discounted amount, not what the providers billed; the ${pend.who} bill isn't paid yet.`,
            { hint: "Add the paid amounts, on the right of each Meds tab row, not what the providers billed. A claim not processed yet has nothing paid to count.", slips: [[sumOf(bills.map((x) => x.billed)), `That's what the providers billed: ${plan}'s lien is what it paid, usually a discounted amount.`],
              [sumOf(paid.map((x) => x.billed)), `That's what the providers billed for the paid bills: ${plan}'s lien is what it paid.`],
              [A + pend.billed, `That counts the ${pend.who} bill as billed: ${plan} hasn't paid it yet.`],
              [L, `That's the lien ledger's total: add up what the Meds tab shows ${plan} paid.`],
              [A - miss.paid, `That's only the bills on the ledger: the Meds tab shows ${plan} paid the ${miss.who} bill too.`]] }),
          { t: "choice", src: "hs-essentials#39", asListed: true, hint: "Go down the Meds tab bill by bill, and find each payment on the lien ledger. Look for one the plan paid that has no line on the ledger.", q: `Match ${plan}'s lien ledger to the Meds tab. Which bill shows a payment from ${plan} that isn't on the lien?`,
            options: bills.map((x) => ({ a: `${x.who}: ${x.what} (${x.at})`, ok: x === miss, fb: x === miss ? `Right. The Meds tab shows ${plan} paid ${money(x.paid)} on it, and the ledger has no such claim: send an Abundance Letter with the medical bill.`
              : x === pend ? `${plan} hasn't paid the ${x.who} bill yet: it's still processing, so it isn't missing from the lien.` : `That one is on the ledger: ${x.at} · ${x.who} · ${money(x.paid)}, as the Meds tab shows.` })) },
          { t: "choice", src: "hs-essentials#39", hint: "Has the plan paid this bill yet? An Abundance Letter adds a paid claim the lien left off, and a Request for Removal takes off an unrelated one.", q: `${pend.who} billed ${plan} correctly, with John's health insurance information, on ${sent}, and the claim isn't processed yet. What do you do?`, options: [
            { a: "Allow more time for claims processing, and request the lien again in a month", ok: true, fb: "Right. When a provider has the health insurance information and billed it correctly, give the plan time to process the claim, and request the lien again after a month." },
            { a: "Send an Abundance Letter with the bill", fb: `An Abundance Letter is for a claim the plan has paid but left off the lien. ${plan} hasn't paid this one yet: give it time.` },
            { a: "Send a Request for Removal", fb: "A Request for Removal takes an unrelated claim off the lien. This one is related, and still processing." },
            { a: "Have John pay the bill himself", fb: "The goal is for the health plan to pay the accident bills, not John: it's billed correctly, so give the plan time to process it." }] },
          num(`After your Abundance Letter and your Request for Removal, what should ${plan}'s lien be?`, fixed, "hs-essentials#40",
            `${money(L)} − ${money(u.paid)} (the ${u.at} ${u.what}: ${why}, so it comes off with a Request for Removal) + ${money(miss.paid)} (the ${miss.who} claim, added with your Abundance Letter) = ${money(fixed)}.${rx ? ` The ${rx.at} prescription has no bill in the Meds tab, but it's for John's injuries: it stays (request the bill if you need it for the demand).` : ` The lien now matches what the Meds tab shows ${plan} paid.`}`,
            { hint: "Start from the lien ledger's total. Take off the unrelated claim, at what the plan paid on it, and add the paid claim missing from the ledger, at what the plan paid, not what was billed.", slips: [[L, `That's the lien as asserted: take off the ${u.what} and add the ${miss.who} claim.`],
              [L + miss.paid, `That keeps the ${u.at} ${u.what}: ${why}, so it comes off with a Request for Removal.`],
              [L - u.paid, `That leaves out the ${miss.who} claim the Meds tab shows ${plan} paid: it goes on with the Abundance Letter.`],
              [L - u.paid + miss.billed, `That adds the ${miss.who} bill as billed: ${plan}'s lien has what it paid, ${money(miss.paid)}.`],
              [fixed + pend.billed, `That adds the ${pend.who} bill, which ${plan} hasn't paid yet.`]].concat(rx ? [[fixed - rx.paid, `That takes off the ${rx.what} prescription too: it has no bill in the Meds tab yet, but it's for John's injuries, so it stays.`]] : []) })] };
    },
    // 🏛 Day 3 · erisa-key#23 and the Medicaid guide's "Medicaid vs. Medicare": Medicare's related conditional payments after the
    // dispute, the procurement share, and the Final Demand estimate, worked as MediTrak's (js/portal-practice.js: CS_PRACTICE.demandStep)
    medicare(T){
      // (the ER on the date of loss, then the follow-up care)
      const rel = [["Metro General ER", "neck strain"]].concat(T.mix([["Metro Imaging", "MRI, cervical spine"], ["Riverton Spine & Rehab", "physical therapy"], ["Riverside Orthopedics", "cervical sprain follow-up"], ["Coastal Pain Center", "lumbar ESI"], ["Lakeside Chiropractic", "chiropractic care"]]).slice(0, T.int(2, 3)));
      let d = 0; const care = rel.map((x, i) => { const y = { who: x[0], what: x[1], n: d, at: T.at(d), v: i === 0 ? T.amt(1200, 4800, 5) : T.amt(400, 3600, 5) }; d += T.int(8, 30); return y; });
      const pre = Object.assign({ n: -T.int(30, 200), v: T.amt(150, 1400, 5) }, T.one([{ who: "Valley Endocrinology", what: "diabetes management" }, { who: "Harbor Cardiology", what: "blood pressure follow-up" }]));
      const off = Object.assign({ n: T.int(10, d + 20), v: T.amt(150, 900, 5) }, T.one([{ who: "Clear Vision Eye Care", what: "routine eye exam" }, { who: "Lakeview Dermatology", what: "skin rash" }, { who: "Metro Family Practice", what: "flu shot" }]));
      pre.at = T.at(pre.n); off.at = T.at(off.n);
      const lines = care.concat([pre, off]).sort((x, y) => x.n - y.n), total = sumOf(lines.map((x) => x.v)), related = sumOf(care.map((x) => x.v)), cpl = T.at(Math.max(d, off.n) + T.int(15, 45));
      const S = T.amt(25000, 90000, 500), fee = c2(S / 3), costs = T.cents(300, 2500), bp = Math.round((fee + costs) / S * 10000);
      const guide = "guide:d3-medicaid-guide#Medicaid vs. Medicare", demand = (window.CS_PRACTICE || {}).demandStep;
      return { title: `John Doe · Medicare's Final Demand`, brief: [`Client: John Doe · DOL ${T.at(0)} · Injuries: neck and back`, `Conditional Payment Letter, Medicare, dated ${cpl}: total conditional payments ${money(total)}`,
          ...lines.map((x) => `${x.at} · ${x.who}: ${x.what} · ${money(x.v)}`), `Settlement release: total settlement ${money(S)}`, `Retainer: attorney fee 33⅓% · ${money(fee)}`, `Case costs ledger: records, filing fees and postage · ${money(costs)}`],
        steps: [num(`Dispute what's unrelated to the accident. After the dispute, what are Medicare's related conditional payments?`, related, "erisa-key#23",
            `The ${pre.at} ${pre.what} was before the accident, and the ${off.at} ${off.what} has nothing to do with John's neck and back. ${plus(care.map((x) => x.v))} = ${money(related)} (${money(total)} − ${money(pre.v)} − ${money(off.v)}).`,
            { hint: "Dispute any payment from before the accident, or for care that isn't John's neck and back. Add up the rest.", slips: [[total, `That's every conditional payment: dispute the ${pre.at} ${pre.what} and the ${off.at} ${off.what}.`], [total - pre.v, `That still counts the ${off.at} ${off.what}, unrelated to John's neck and back.`], [total - off.v, `That still counts the ${pre.at} ${pre.what}, from before the accident.`]] }),
          num(`What share of the settlement went to procurement costs, the attorney fee plus the case costs? Answer as a percentage, to two decimals.`, bp / 100, guide,
            `(${money(fee)} + ${money(costs)}) ÷ ${money(S)} = ${(bp / 100).toFixed(2)}%.`, { hint: SHARE_HINT, unit: "%", tol: 0.02,
              slips: [[Math.round(fee / S * 10000) / 100, "That's the attorney fee alone: add the case costs."], [bp / 10000, "That's the share as a decimal: as a percentage, multiply by 100."]] }),
          demand ? Object.assign(demand({ related, fees: fee, costs, settlement: S }), { src: guide, hint: "Medicare takes off its share of the procurement costs: multiply the related payments by (1 − the procurement share as a decimal)." })
            : num(`Before the letter arrives, estimate the Final Demand. Medicare takes off its share of the procurement costs: related payments × (1 − (fees + costs) ÷ settlement).`, Math.round(Math.round(related * 100) * (10000 - bp) / 10000) / 100, guide,
              `${money(related)} × (1 − ${(bp / 10000).toFixed(4)}) = ${money(Math.round(Math.round(related * 100) * (10000 - bp) / 10000) / 100)}.`, { hint: "Medicare takes off its share of the procurement costs: multiply the related payments by (1 − the procurement share as a decimal).", tol: c2(Math.max(0.5, related * 0.0001)) })] };
    },
    // 🏥 Day 3 · guide:d3-medicaid-guide: the state's claims history, the claim that isn't the accident's, and the recovery formula
    // the guide teaches (Florida-style: fees deemed 25%, half of what remains after the fees and the taxable costs, never more than
    // Medicaid paid). The figures are even cents, so the half is exact; about two rounds in five, the half is more than it paid.
    medicaid(T){
      const rel = [["Metro General ER", "emergency care"]].concat(T.mix([["Metro Imaging", "MRI, lumbar spine"], ["Riverside Orthopedics", "orthopedic follow-up"], ["Riverton Spine & Rehab", "physical therapy"], ["Valley Pharmacy", "pain medication"], ["Coastal Pain Center", "lumbar ESI"]]).slice(0, T.int(2, 3)));
      let d = 0; const care = rel.map((x, i) => { const y = { who: x[0], what: x[1], n: d, at: T.at(d), v: i === 0 ? T.amt(2500, 7500, 5) : T.amt(600, 5200, 5) }; d += T.int(7, 28); return y; });
      const before = T.int(0, 1) === 1, off = Object.assign(before ? T.one([{ who: "Valley Dental", what: "dental cleaning" }, { who: "Metro Family Practice", what: "annual checkup" }])
        : T.one([{ who: "Clear Vision Eye Care", what: "routine eye exam" }, { who: "Valley Pharmacy", what: "allergy medication" }, { who: "Lakeview Dermatology", what: "skin rash" }]), { n: before ? -T.int(20, 200) : T.int(5, d + 15), v: T.amt(120, 900, 5) });
      off.at = T.at(off.n);
      const lines = care.concat([off]).sort((x, y) => x.n - y.n), total = sumOf(lines.map((x) => x.v)), R = sumOf(care.map((x) => x.v)), sent = T.at(Math.max(d, off.n) + T.int(15, 45));
      // (top: the settlement at which half of what remains is just what Medicaid paid; above it, the cap applies)
      const costs = T.int(20000, 125000) * 2 / 100, capped = T.int(1, 5) <= 2, top = (2 * R + costs) / 0.75;
      const S = capped ? T.amt(top * 1.2, top * 2.6, 500) : T.amt(top * 0.55, top * 0.92, 500), fee = c2(S / 4), left = c2(S - fee - costs), half = c2(left / 2), owed = Math.min(half, R);
      const guide = "guide:d3-medicaid-guide#State formulas: examples";
      return { title: `John Doe · Medicaid's lien`, brief: [`Client: John Doe · DOL ${T.at(0)} · Medicaid ID 9904417231`, `Notice of Lien, State Medicaid TPL Unit, dated ${sent}: claims paid ${money(total)}`,
          ...lines.map((x) => `${x.at} · ${x.who}: ${x.what} · ${money(x.v)}`), `Settlement release: total settlement ${money(S)}`, `Case costs ledger: taxable costs · ${money(costs)}`,
          "State recovery statute, Florida-style formula:", "· Attorney fees are deemed 25% of the recovery.", "· After the fees and taxable costs, Medicaid recovers half of what remains, but never more than it paid."],
        steps: [num(`Dispute the claim that isn't related to the accident. After the dispute, what has Medicaid paid for John's accident care?`, R, "guide:d3-medicaid-guide#The Medicaid lien, step by step",
            `The ${off.at} ${off.what} ${before ? "was before the accident" : "has nothing to do with the accident"}. ${plus(care.map((x) => x.v))} = ${money(R)} (${money(total)} − ${money(off.v)}).`,
            { hint: "Take off the claim that's from before the accident or isn't for its injuries, then add up the rest.", slips: [[total, `That's every claim paid: dispute the ${off.at} ${off.what}, ${before ? "from before the accident" : "unrelated to the accident"}.`]] }),
          num(`Work the formula. Step 1: the deemed attorney fees.`, fee, guide, `The formula deems the fees 25% of the recovery: 25% of ${money(S)} = ${money(fee)}.`,
            { hint: "Use the statute's deemed fee, not the retainer's: a set share of the whole settlement.", slips: [[S / 3, "That's 33⅓%: the formula deems the fees 25% of the recovery, whatever the retainer says."], [S * 0.4, "That's 40%: the formula deems the fees 25% of the recovery, whatever the retainer says."]] }),
          num(`Step 2: Medicaid's half of what remains after the deemed fees and the taxable costs.`, half, guide, `${money(S)} − ${money(fee)} − ${money(costs)} = ${money(left)}. Half of it: ${money(half)}.`,
            { hint: "From the settlement, take off the deemed fees and the taxable costs, then halve what's left.", slips: [[left, "That's what remains: Medicaid recovers half of it."], [(S - fee) / 2, "That leaves the taxable costs in: take them off before halving."], [(S - costs) / 2, "That leaves the deemed fees in: take them off before halving."], [S / 2, "That's half the settlement: take off the deemed fees and the taxable costs first."]] }),
          num(`What does Medicaid recover?`, owed, guide, owed < half ? `Its half, ${money(half)}, is more than it paid for the accident, ${money(R)}: Medicaid recovers ${money(R)}, never more than it paid.`
            : `The lesser of its half, ${money(half)}, and what it paid for the accident, ${money(R)}: Medicaid recovers ${money(half)}.`,
            { hint: "Compare Medicaid's half with what it paid for the accident: it never recovers more than it paid.", slips: [owed < half ? [half, `That's its half, but Medicaid never recovers more than it paid for the accident: ${money(R)}.`] : [R, `That's what it paid: it recovers the lesser of that and its half, ${money(half)}.`]] })] };
    },
    // ➗ Day 4 · settlement-key#26: the procurement share, the pro-rata ask, and a percentage counter (reductions-key#7)
    prorata(T){
      const S = T.amt(15000, 60000, 500), fee = c2(S / 3), costs = T.cents(250, 1400), B = T.amt(1500, 9000, 5), prov = T.one(PROVS)[0], pc = T.one([20, 25, 30, 35, 40]);
      const net = c2(S - fee - costs), share = Math.round((fee + costs) / S * 10000) / 100, ask = c2(B * net / S), cut = c2(B * (1 - pc / 100));
      return { title: `John Doe · ${prov}'s reduction`, brief: [`Client: John Doe · BI settlement: ${money(S)} · Fee (33⅓%): ${money(fee)}`, `Case costs: ${money(costs)}`, `Balance letter, ${prov}: ${money(B)} for John Doe's treatment, asked in full`],
        steps: [num(`What share of the settlement goes to procurement costs, the fee plus the case costs? Answer as a percentage, to two decimals.`, share, "settlement-key#26",
            `(${money(fee)} + ${money(costs)}) ÷ ${money(S)} = ${share.toFixed(2)}%.`, { hint: SHARE_HINT, unit: "%", tol: 0.02,
              slips: [[Math.round(fee / S * 10000) / 100, "That's the attorney fee alone: add the case costs."], [share / 100, "That's the share as a decimal: as a percentage, multiply by 100."]] }),
          num(`What payoff do you ask ${prov} for, pro rata?`, ask, "settlement-key#26", `${money(S)} − ${money(fee)} − ${money(costs)} = ${money(net)}. ${money(B)} × ${money(net)} ÷ ${money(S)} = ${money(ask)}: the ask, with the math in writing.`, { hint: "Take the fee and the case costs off the settlement. The ask is the bill × what's left ÷ the settlement: the provider shares the procurement costs, as John does.", tol: 0.5,
            slips: [[B - ask, "That's the reduction, not the payoff: the ask is the bill less it."], [B, "That's the bill in full: the pro-rata ask takes off the procurement share."], [B * (S - fee) / S, "That leaves the case costs out of the procurement share."]] }),
          num(`${prov} won't go pro rata, but offers a ${pc}% reduction of its ${money(B)} instead. What would the bill be?`, cut, "reductions-key#7", `${money(B)} × (1 − ${pc / 100}) = ${money(cut)}. Get the agreed figure in writing before it goes on the final sheet.`,
            { hint: "Take the percentage off the bill: the bill × (1 − the percentage ÷ 100). The answer is what's left to pay, not the amount taken off.", slips: [[B * pc / 100, `That's the ${pc}% taken off: the bill is what's left.`]] })] };
    },
    // 📊 Day 4 · settlement-key#35: the Net Sheet: the fee, the client's net, and the net at a new offer
    net(T){
      const S = T.amt(20000, 75000, 500), costs = T.cents(250, 1200), lien = T.cents(600, 4000), pay = T.cents(1500, 9000), S2 = S + T.amt(2500, 10000, 500);
      const fee = c2(S / 3), fee2 = c2(S2 / 3), n1 = c2(S - fee - costs - lien - pay), n2 = c2(S2 - fee2 - costs - lien - pay);
      return { title: `John Doe · the offer: ${money(S)}`, brief: [`Client: John Doe · BI claim · Fee agreement: 33⅓%`, `Email from the adjuster: "We can offer ${money(S)} to settle John Doe's bodily injury claim."`,
          `Figures for the Net Sheet, John Doe's case:`, `Case costs · ${money(costs)}`, `Agreed health lien · ${money(lien)}`, `Agreed provider payoffs · ${money(pay)}`],
        steps: [num(`Start the Net Sheet: what is the attorney fee at ${money(S)}?`, fee, "settlement-key#35", `${money(S)} × 33⅓% = ${money(fee)}.`,
            { hint: "33⅓% is a third: divide the offer by 3.", slips: [[S * 0.33, "That's 33%: the fee is 33⅓%, a third. Divide by 3."], [S * 0.4, "That's 40%: the fee agreement here is 33⅓%."]] }),
          num(`What would John net at ${money(S)}?`, n1, "settlement-key#35", `${money(S)} − ${money(fee)} − ${money(costs)} − ${money(lien)} − ${money(pay)} = ${money(n1)}.`,
            { hint: "From the offer, take off the attorney fee, the case costs, the agreed health lien and the agreed provider payoffs.", slips: [[S - costs - lien - pay, "That leaves out the attorney fee."], [S - fee - lien - pay, "That leaves out the case costs."], [S - fee - costs - pay, "That leaves out the agreed health lien."],
              [S - fee - costs - lien, "That leaves out the agreed provider payoffs."], [S - fee, "That takes off only the fee: the costs, the lien and the payoffs come off too."]] }),
          num(`The attorney counters, and the adjuster comes back at ${money(S2)}. Prepare the Net Sheet at the new figure: what would John net?`, n2, "settlement-key#35",
            `Fee: ${money(S2)} × 33⅓% = ${money(fee2)}. ${money(S2)} − ${money(fee2)} − ${money(costs)} − ${money(lien)} − ${money(pay)} = ${money(n2)}.`,
            { hint: "Work the fee again on the new offer first, then take off the same costs, lien and payoffs.", slips: [[S2 - fee - costs - lien - pay, `That keeps the fee at the first offer's ${money(fee)}: at ${money(S2)} it's ${money(fee2)}.`], [n1, `That's the net at the first offer, ${money(S)}.`], [S2 - costs - lien - pay, "That leaves out the attorney fee."],
              [S2 - fee2 - lien - pay, "That leaves out the case costs."], [S2 - fee2 - costs - pay, "That leaves out the agreed health lien."], [S2 - fee2 - costs - lien, "That leaves out the agreed provider payoffs."]] })] };
    },
    // 🏦 Day 5 · closing-key#5, #7 and #16: the final sheet's costs, bills and liens, the client's net, and what the trust ledger holds
    trust(T){
      const S = T.amt(20000, 75000, 500), fee = c2(S / 3), plan = T.one(PLANS), [p1, p2] = T.mix(PROVS.map((x) => x[0])).slice(0, 2);
      const cost = T.mix([["medical records", T.cents(80, 420)], ["police report", T.one([10, 15, 25])], ["filing fee", T.one([150, 225, 350])], ["postage", T.cents(8, 40)]]).slice(0, 3);
      const C = sumOf(cost.map((x) => x[1])), L = T.cents(600, 4000), P1 = T.cents(1200, 6000), P2 = T.cents(600, 3000), bills = sumOf([L, P1, P2]), net = c2(S - fee - C - bills);
      // (each paper on its own: the cost ledger's lines, the plan's final lien letter, one provider's payoff letter, and the other's
      // reduction agreed by email, its payoff letter still to come)
      return { title: `John Doe · the final figures`, brief: [`Client: John Doe · BI settlement: ${money(S)} · Fee (33⅓%): ${money(fee)}`, `Cost ledger, John Doe's case:`,
          ...cost.map((x) => `${x[0][0].toUpperCase() + x[0].slice(1)} · ${money(x[1])}`), `Final lien letter, ${plan}: ${money(L)}`, `Payoff letter, ${p1}: ${money(P1)}`,
          `Email from ${p2}: "We agree to reduce John Doe's balance to ${money(P2)}. Our final payoff letter will follow."`],
        steps: [num(`What are the case costs for the Net Sheet?`, C, "closing-key#5", `${plus(cost.map((x) => x[1]))} = ${money(C)}. Itemize each cost on the Closing Statement too.`, { hint: "Add every line on the cost ledger." }),
          num(`What do the medical bills and liens come to, at the agreed amounts?`, bills, "closing-key#5", `${plus([L, P1, P2])} = ${money(bills)}.`,
            { hint: "Add each bill and lien at its agreed amount: the plan's final lien letter, the payoff letter, and the reduction agreed by email.", slips: [[L + P1, `That leaves out ${p2}: its reduction is agreed by email, so it goes on at ${money(P2)}.`], [P1 + P2, `That leaves out ${plan}'s final lien.`], [L + P2, `That leaves out the payoff to ${p1}.`], [L + P1 + P2 + C, "That adds in the case costs: just the bills and liens here."]] }),
          num(`What is John's net on the final Net Sheet?`, net, "closing-key#7", `${money(S)} − ${money(fee)} − ${money(C)} − ${money(bills)} = ${money(net)}.`,
            { hint: "From the settlement, take off the attorney fee, the case costs, and the bills and liens at their agreed amounts.", slips: [[S - fee - C - L - P1, `That leaves out the ${money(P2)} agreed with ${p2}.`], [S - C - bills, "That leaves out the attorney fee."], [S - fee - bills, "That leaves out the case costs."]] }),
          num(`The funds clear in trust and John signs. Accounting pays the fee, the costs, ${plan}, ${p1} and John's net, but ${p2}'s final payoff letter hasn't arrived. What does the trust ledger show for John's case?`, P2, "closing-key#16",
            `${money(S)} − ${money(fee)} − ${money(C)} − ${money(L)} − ${money(P1)} − ${money(net)} = ${money(P2)}: ${p2}'s amount, held until its payoff letter arrives.`,
            { hint: "The trust ledger shows what's left: the settlement, less everything Accounting has paid out.", slips: [[0, `Not all of it goes out: the ${money(P2)} for ${p2} stays in trust until its payoff letter arrives.`]] })] };
    },
    // 🔍 Day 5 · closing-key#5, #7 and #9: a Closing Statement checked against the file, line by line, as the lessons teach: the
    // gross from the release, the fee from the retainer's percentage, the costs from the cost ledger, the lien from its final
    // letter, each bill at its current balance and each payoff as its letter says. One line is wrong, one of the slide's common
    // errors: a bill at its old balance, a phone figure for a lien, a cost on twice, the fee off the retainer, a payoff mistyped.
    // The trainee finds it, puts it right, works John's net, and says what happens next: a draft is put right before John signs;
    // a statement he has signed is done again, with the attorney told (closing-key#6, #7 and #22).
    closing(T){
      const S = T.amt(30000, 90000, 500), third = T.int(0, 2) > 0, pct = third ? "33⅓%" : "40%", fee = c2(third ? S / 3 : S * 0.4), wrongPct = third ? "40%" : "33⅓%", wrongFee = c2(third ? S * 0.4 : S / 3);
      const plan = T.one(PLANS), [p1, p2] = T.mix(PROVS.map((x) => x[0])).slice(0, 2), of = (x) => /s$/.test(x) ? x + "'" : x + "'s";
      const cost = T.mix([["Medical records", T.cents(80, 420)], ["Police report", T.one([10, 15, 25])], ["Filing fee", T.one([150, 225, 350])], ["Postage", T.cents(8, 40)]]).slice(0, 3), C = sumOf(cost.map((x) => x[1]));
      const L = T.cents(600, 4000), V = c2(L + (T.int(0, 1) ? 1 : -1) * T.amt(L * 0.08, L * 0.25, 5));   // (the plan's final lien letter, and the figure its rep gave by phone)
      const B0 = T.cents(1800, 6500), B1 = c2(B0 - T.amt(B0 * 0.12, B0 * 0.35, 5));   // (the provider's bill on file, and its current balance on the updated bill)
      // (a payoff mistyped: two neighbouring digits of its dollars swapped, never to a leading zero)
      let P2 = T.cents(600, 3200), swaps = [];
      for(let tries = 0; ; tries++){ const d = String(Math.floor(P2)); swaps = [...d.slice(0, -1)].map((x, i) => i).filter((i) => d[i] !== d[i + 1] && !(i === 0 && d[1] === "0")); if(swaps.length || tries > 5) break; P2 = c2(P2 + 1.11); }
      const err = T.one(["fee", "costs", "lien", "old", "typo"]), signed = T.int(0, 1) === 1;
      const typo = (() => { const d = String(Math.floor(P2)), i = swaps.length ? T.one(swaps) : -1; if(i < 0) return c2(P2 + 9); const s = d.slice(0, i) + d[i + 1] + d[i] + d.slice(i + 2); return c2(+s + (P2 - Math.floor(P2))); })();
      const dup = T.int(0, cost.length - 1);
      // (the dates: the statement's, and every paper it draws on before it; a payoff good for 30 days, still good)
      const base = T.int(210, 270), at = T.at(base), newAt = T.at(base - T.int(2, 12)), oldAt = T.at(base - T.int(60, 120)), lienN = base - T.int(1, 6), lienAt = T.at(lienN), callAt = T.at(lienN - T.int(2, 8)), payAt = T.at(base - T.int(2, 20));
      // (the draft: right but for the one line)
      const D = { fee: err === "fee" ? wrongFee : fee, cost: err === "costs" ? cost.slice(0, dup + 1).concat([cost[dup]], cost.slice(dup + 1)) : cost, lien: err === "lien" ? V : L, p1: err === "old" ? B0 : B1, p2: err === "typo" ? typo : P2 };
      const DC = sumOf(D.cost.map((x) => x[1])), Dnet = c2(S - D.fee - DC - D.lien - D.p1 - D.p2), net = c2(S - fee - C - L - B1 - P2);
      const right = { fee: `Right. The retainer's fee is ${pct} of the gross recovery: ${money(S)} × ${pct} = ${money(fee)}. The draft took ${wrongPct} (${money(wrongFee)}).`,
        costs: `Right. The ${cost[dup][0].toLowerCase()} cost (${money(cost[dup][1])}) is on the draft twice. The cost ledger comes to ${money(C)}.`,
        lien: `Right. ${money(V)} is the figure ${of(plan)} rep gave by phone. A verbal figure isn't a payoff: the final lien letter says ${money(L)}.`,
        old: `Right. ${money(B0)} is the balance on ${of(p1)} ${oldAt} bill. Its updated bill, dated ${newAt}, puts the current balance at ${money(B1)}: every bill goes on at its current balance.`,
        typo: `Right. ${of(p2)} payoff letter says ${money(P2)}; the draft has ${money(typo)}. Every figure matches its paper to the cent.` };
      const fine = { fee: `That line matches its paper: ${pct} of ${money(S)}, as the retainer says, is ${money(fee)}.`, costs: `That line matches its paper: the cost ledger comes to ${money(C)}, each cost once.`,
        lien: `That line matches its paper: ${of(plan)} final lien letter says ${money(L)}.`, old: `That line matches its paper: ${of(p1)} updated bill, dated ${newAt}, says ${money(B1)}.`, typo: `That line matches its paper: ${of(p2)} payoff letter says ${money(P2)}.` };
      const opt = (k, a) => ({ a, ok: k === err, fb: k === err ? right[k] : fine[k] });
      const fix = { fee: [`The attorney fee: what should that line say?`, fee, "closing-key#5", `${money(S)} × ${pct} = ${money(fee)}: the retainer's percentage of the gross recovery.`, [wrongFee, `That's the draft's figure, ${wrongPct} of the gross: the retainer says ${pct}.`], "Work it from the retainer: its percentage of the gross settlement."],
        costs: [`The case costs: what should they come to?`, C, "closing-key#5", `${plus(cost.map((x) => x[1]))} = ${money(C)}: each cost once, as the cost ledger has it.`, [DC, `That's the draft's total, with the ${cost[dup][0].toLowerCase()} cost counted twice.`], "Add the cost ledger's lines, each cost once."],
        lien: [`${of(plan)} lien: what should that line say?`, L, "closing-key#4", `${money(L)}, the final lien letter's figure. No payoff letter, no payment: a figure given by phone isn't a payoff.`, [V, "That's the figure the rep gave by phone: a verbal figure isn't a payoff."], "Use the plan's paper in the file, its final lien letter, not a figure given by phone."],
        old: [`${p1}: what should that line say?`, B1, "closing-key#3", `${money(B1)}, the current balance on ${of(p1)} updated bill, dated ${newAt}.`, [B0, `That's the balance on the old ${oldAt} bill: the updated bill has the current one.`], "Use the current balance, from the provider's most recent bill."],
        typo: [`${p2}: what should that line say?`, P2, "closing-key#5", `${money(P2)}, as ${of(p2)} payoff letter says, to the cent.`, [typo, "That's the draft's figure, with two digits swapped."], "Use the figure in that provider's payoff letter, to the cent."] }[err];
      const next = signed
        ? { t: "choice", hint: "John has already signed. Can a signed statement be fixed by hand? Who needs to know, and what must John sign before any money goes out?", q: `John signed this Closing Statement on ${at}, before the error was found. What happens now?`, src: "closing-key#7", options: [
            { a: "Tell the attorney, then prepare a new Closing Statement with the right figure for John to sign; nothing is paid until he has", ok: true, fb: "Right. Any change after the client signs means a new Closing Statement, signed again, and a figure that changes after signing goes to the attorney." },
            { a: "Correct the figure on the signed copy and send it to Accounting", fb: "A signed statement isn't changed by hand: any change after John signs means a new Closing Statement, signed again." },
            { a: "Disburse as signed: John has already agreed to it", fb: "Every line must match its paper. Stop, tell the attorney, and prepare a new statement for John to sign." },
            { a: "Pay the right figure, and explain the change to John in the closing letter", fb: "Accounting pays as on the signed Closing Statement. John signs the new figures before any money goes out." }] }
        : { t: "choice", hint: "Before a statement goes to John, every line has to match its paper. When does he sign, and when does money go out?", q: `The draft hasn't gone to John yet. What happens now?`, src: "closing-key#6", options: [
            { a: "Correct the line, check every line against its paper again, then send it to John to review and sign", ok: true, fb: "Right. The statement goes to John once every line matches its paper, and he signs it before any money goes out." },
            { a: "Send it to John as it is, and fix the figure at disbursement", fb: "Put it right first: any change after John signs means a new Closing Statement, signed again." },
            { a: "Leave the line, and note the right figure in CMS for Accounting", fb: "Accounting pays as on the Closing Statement, so the statement itself has to be right." }] };
      return { title: `John Doe · the ${signed ? "signed" : "draft"} Closing Statement`, brief: [`Client: John Doe · BI settlement`, `Today: ${signed ? T.at(base + T.int(1, 3)) : at}`, `Settlement release: total settlement ${money(S)}`, `Retainer: attorney fee ${pct} of the gross recovery`,
          `Case costs ledger, John Doe's case:`, ...cost.map((x) => `${x[0]} · ${money(x[1])}`), `CMS note, ${of(plan)} lien: On ${callAt}, ${of(plan)} rep put the lien at about ${money(V)} by phone. The final lien letter will follow.`,
          `Final lien letter, ${plan}, dated ${lienAt}: ${money(L)}`, `Bill, ${p1}, dated ${oldAt}: balance ${money(B0)}`, `Updated bill, ${p1}, dated ${newAt}: current balance ${money(B1)}`, `Payoff letter, ${p2}, dated ${payAt}: ${money(P2)}, good for 30 days`,
          `Closing Statement${signed ? ", signed by John Doe" : " (draft)"}, dated ${at}:`, `· Gross settlement · ${money(S)}`, `· Attorney fee · −${money(D.fee)}`, ...D.cost.map((x) => `· Case cost, ${x[0].toLowerCase()} · −${money(x[1])}`),
          `· ${plan}, final lien · −${money(D.lien)}`, `· ${p1} · −${money(D.p1)}`, `· ${p2} · −${money(D.p2)}`, `· John Doe's net · ${money(Dnet)}`],
        steps: [{ t: "choice", asListed: true, hint: "Check each line against its own paper, to the cent: the gross against the release, the fee against the retainer, the costs against the cost ledger, each lien and bill against its latest letter or bill.", q: `Check the ${signed ? "signed" : "draft"} Closing Statement against the papers in the file, line by line. Which line is wrong?`, src: "closing-key#5", options: [
            { a: `Gross settlement · ${money(S)}`, fb: `That line matches its paper: the release says ${money(S)}.` }, opt("fee", `Attorney fee · ${money(D.fee)}`), opt("costs", `Case costs (${D.cost.length} lines) · ${money(DC)}`),
            opt("lien", `${plan}, final lien · ${money(D.lien)}`), opt("old", `${p1} · ${money(D.p1)}`), opt("typo", `${p2} · ${money(D.p2)}`),
            { a: `John Doe's net · ${money(Dnet)}`, fb: `The net adds up from the draft's own lines: the error is in a line above it.` }] },
          num(fix[0], fix[1], fix[2], fix[3], { hint: fix[5], slips: [fix[4]] }),
          num(`With that line put right, what is John's net?`, net, "closing-key#7", `${money(S)} − ${money(fee)} − ${money(C)} − ${money(L)} − ${money(B1)} − ${money(P2)} = ${money(net)}. The draft said ${money(Dnet)}.`,
            { hint: "With the line put right: from the gross settlement, take off the fee, the case costs, the plan's lien and both providers' figures, each as its paper says.", slips: [[Dnet, "That's the draft's net: work it with the line put right."], [S - C - L - B1 - P2, "That leaves out the attorney fee."], [S - fee - L - B1 - P2, "That leaves out the case costs."],
              [S - fee - C - B1 - P2, `That leaves out ${of(plan)} lien.`], [S - fee - C - L - P2, `That leaves out ${p1}.`], [S - fee - C - L - B1, `That leaves out ${p2}.`]] }),
          next] };
    }
  };
  const KINDS = [{ k: "square", day: 1, icon: "🧾", name: "Square a lien ledger", what: "Charges, PIP payments, adjustments: the balance" },
    { k: "liens", day: 1, icon: "🧲", name: "Liens or debts?", what: "Which papers are liens, the one that's subrogation, the lien log" },
    { k: "audit", day: 2, icon: "🩺", name: "Audit a health plan's lien", what: "The itemization, what's unrelated, the corrected lien" },
    { k: "match", day: 2, icon: "🔗", name: "Match the lien to the bills", what: "What the plan paid, the claim missing, the bill still processing, the corrected lien" },
    { k: "medicare", day: 3, icon: "🏛", name: "Medicare's final demand", what: "Related payments, the procurement share, the estimate" },
    { k: "medicaid", day: 3, icon: "🏥", name: "Medicaid's recovery formula", what: "Related claims, the deemed fees, half of what remains, the cap" },
    { k: "prorata", day: 4, icon: "➗", name: "A pro-rata reduction", what: "The procurement share, the ask, a counter" },
    { k: "net", day: 4, icon: "📊", name: "The Net Sheet", what: "The fee, the client's net, a new offer" },
    { k: "trust", day: 5, icon: "🏦", name: "Final sheet and trust", what: "Costs, bills and liens, the net, the trust ledger" },
    { k: "closing", day: 5, icon: "🔍", name: "Check the Closing Statement", what: "Each line against its paper, the error, the net" }];
  function drillCase(k, seed){ const x = KINDS.find((y) => y.k === k); if(!x) return null; return Object.assign(CASE[k](dice(rng(seed))), { kind: k, seed: seed >>> 0 }); }
  // (a drill opens on the day its lesson is taught: a trainee's day not locked; a trainer opens every one)
  const kindOpen = (x) => !(window.dayLocked && window.dayLocked(x.day));
  const newSeed = () => (Math.floor(Math.random() * 4294967295) ^ Date.now()) >>> 0;
  const DRILL = "cs-drills", MIX = "cs-mix", MIX_N = 10;
  const rightIn = (r, j) => !!(r.got[j] && r.got[j][0] >= r.got[j][1]);
  const hinted = (r, all) => all.filter((x, j) => r.got[j] && (r.hint || [])[j]).length;   // (💡 steps answered with the hint open)
  VIRT[DRILL] = { m: { id: DRILL, title: "🧮 Number drills", kind: "practice" }, icon: "🧮", pill: "🧮 Number drills · not graded", sim: null, kind: "",
    head: "🧮 Number drills", sub: "Fresh figures every round · not graded",
    intro(m){
      const S = window.state, t = (S && S.progress && S.progress.drills && S.progress.drills.types) || {}, open = KINDS.filter(kindOpen);
      return `<div class="px-card px-intro px-dr"><h3>🧮 Number drills</h3>
        <p>The sums and checks the job asks for, on fresh figures every round: two cases of the drill you pick, each with its papers in the case file beside the questions. Stuck on a step? 💡 Hint shows how to work it out, not the answer. The review shows the math, and 📖 the slide that teaches it. Not graded: nothing here changes a score.</p>
        <div class="px-dr-grid">${KINDS.map((x) => { const ok = kindOpen(x), g = Array.isArray(t[x.k]) ? t[x.k] : null;
          return `<button type="button" class="px-dr-k" data-k="${x.k}"${ok ? ` onclick="CSPractice.drills('${x.k}')"` : ` disabled aria-disabled="true"`}><b>${x.icon} ${E(x.name)}</b><span>${E(x.what)}</span><small>${ok ? `Day ${x.day} lesson${g && g[1] ? ` · ${g[0]} of ${g[1]} right so far` : ""}` : `🔒 Opens on Day ${x.day}`}</small></button>`; }).join("")}
          <button type="button" class="px-dr-k px-dr-any" data-k="any"${open.length ? ` onclick="CSPractice.drills('any')"` : " disabled"}><b>🎲 Any</b><span>Two cases from different drills you've opened</span><small>${open.length} of ${KINDS.length} open</small></button></div>${KEYS_TIP}</div>`;
    },
    done(m, sim, r){
      const all = plan(sim, r), right = all.filter((x, j) => rightIn(r, j)).length, miss = all.filter((x, j) => r.got[j] && !rightIn(r, j)).map((x) => x.i), hints = hinted(r, all);
      const per = sim.scenarios.map((sc, si) => { const js = all.map((x, j) => x.si === si ? j : -1).filter((j) => j >= 0), ok = js.filter((j) => rightIn(r, j)).length;
        return `<div class="px-rv ${ok === js.length ? "ok" : "bad"}"><span>${E(sc.title)}</span><b>${ok}/${js.length}</b></div>`; }).join("");
      return `<div class="px-card px-done px-dr-done"><h3>🧮 Number drills: ${right} of ${all.length} right${hints ? ` · 💡 ${hints} with a hint` : ""}</h3><div class="px-review">${per}</div>
        <p>${right === all.length ? `Every figure right. Try new figures${hints ? " without a hint" : ""}, or another drill.` : "Go over the math in the review, then try the same drill on new figures."} Not graded: nothing here changes a score.</p>
        ${lessonsHtml(lessonsOf(m, sim, miss), "📖 The lessons behind what you missed")}
        <div class="px-done-go">${reviewHtml(m, sim, r)}<button class="btn btn-primary" type="button" onclick="CSPractice.drills('${E(this.kind)}')">🧮 New figures</button><button class="btn btn-ghost" type="button" onclick="CSPractice.drills('')">Pick another drill</button></div></div>`;
    },
    save(p, r){
      const sim = this.sim, all = plan(sim, r), d = p.drills && typeof p.drills === "object" ? p.drills : {}, types = Object.assign({}, d.types);
      all.forEach((x, j) => { const k = sim.scenarios[x.si].kind; if(!k || !r.got[j]) return; const g = Array.isArray(types[k]) ? types[k].slice() : [0, 0]; g[0] += rightIn(r, j) ? 1 : 0; g[1] += 1;
        if((r.hint || [])[j]) g[2] = (Number(g[2]) || 0) + 1; types[k] = g; });   // (💡 [right, tried, with a hint]: the third once a hint's been used)
      const used = hinted(r, all), hints = (Number(d.hints) || 0) + used;
      p.drills = Object.assign({ runs: (Number(d.runs) || 0) + 1, at: new Date().toISOString(), last: [all.filter((x, j) => rightIn(r, j)).length, all.length].concat(used ? [used] : []), types }, hints ? { hints } : {});
    } };

  /* 🎲 A mixed review: questions from the Knowledge Checks the trainee has taken, across days, in a new mix (not graded). Up to
     half are the ones still to get right on those checks (their last graded attempt's misses, less what's been put right in a
     🎯 practice round), then 🤔 the ones got right but marked not sure, still to get right in practice (two at least, when there
     are any, even when the misses fill the half); then as many 🗓 second looks, misses put right a day or more ago; the rest
     come from each check in turn. A miss (or a 🤔 one) answered right here is ticked off on its own check, as a practice round
     does, so 🔁 Go over what you missed counts it; a second look right again is kept, and one missed goes back on the list; a
     question reported (🚩) goes against its own check. */
  function mixPool(){
    const S = window.state, all = !S || S.isAdmin, out = [];
    (course().days || []).forEach((d) => d.modules.forEach((m0) => {
      const sim = m0.kind === "practice" ? sims()[m0.sim] : null; if(!sim || !isCheck(sim)) return;
      const prev = saved(m0.id); if(!all && !prev) return;
      out.push({ id: m0.id, day: d.day, each: steps(sim), miss: prev ? leftIx(sim, missedIx(sim, null, prev), prev) : [], doubt: prev ? leftIx(sim, unsureIx(sim, null, prev), prev) : [], due: dueIx(sim, prev) });
    }));
    return out;
  }
  function buildMix(){
    const pool = mixPool(); if(!pool.length) return null;
    const shuffle = (a) => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const out = [], seen = new Set(), half = Math.ceil(MIX_N / 2);
    const add = (c, k) => { seen.add(c.id + "#" + k); out.push(Object.assign({}, c.each[k].st, { from: c.id, fromK: k, fromDay: c.day, miss: c.miss.includes(k), doubt: c.doubt.includes(k), look: c.due.includes(k) })); };
    // (round robin: one from each check in turn, first from what's still to get right, then from the rest)
    const deal = (lists, cap) => { for(let more = true; more && out.length < cap;){ more = false; lists.forEach((l, i) => { while(l.length && seen.has(pool[i].id + "#" + l[0])) l.shift(); if(out.length < cap && l.length){ add(pool[i], l.shift()); more = true; } }); } };
    deal(pool.map((c) => shuffle(c.miss)), half);
    deal(pool.map((c) => shuffle(c.doubt)), Math.min(MIX_N, Math.max(half, out.length + 2)));   // (🤔 then the ones not sure of: the rest of the half, and two even when the misses fill it)
    deal(pool.map((c) => shuffle(c.due)), Math.min(MIX_N, out.length + half));   // (🗓 then up to as many second looks)
    deal(pool.map((c) => shuffle(c.each.map((x) => x.i))), MIX_N);
    return { title: "🎲 Mixed review of your Knowledge Checks", intro: "", scenarios: [{ title: "Mixed review", brief: [], steps: shuffle(out) }] };
  }
  VIRT[MIX] = { m: { id: MIX, title: "🎲 Mixed review", kind: "practice" }, icon: "🎲", pill: "🎲 Mixed review · not graded", sim: null,
    head: "🎲 Mixed review", sub: "Questions from the Knowledge Checks you've taken, across days, in a new mix · not graded",
    intro(m){
      const sim = this.sim;
      if(!sim) return kcSheet(m, `<div class="px-kc-intro px-mx-none"><p>🎲 The mixed review draws on the Knowledge Checks you've taken. Take Day 1's Knowledge Check first, then come back here.</p></div>`);
      const all = steps(sim), miss = all.filter((x) => x.st.miss).length, doubt = all.filter((x) => x.st.doubt).length, look = all.filter((x) => x.st.look).length, days = [...new Set(all.map((x) => x.st.fromDay))].sort((a, b) => a - b);
      const has = [miss ? `the ${miss === 1 ? "one" : miss} you've still to get right` : "", doubt ? `${doubt === 1 ? "one" : doubt} you weren't sure of` : "", look ? `${look === 1 ? "one" : look} for a second look` : ""].filter(Boolean).join(", ").replace(/, (?=[^,]*$)/, " and ");
      return kcSheet(m, `<div class="px-kc-row"><b>🎲 Mixed review</b><span><span class="px-kc-count">0 of ${all.length} answered</span><span class="px-pill px-pill-drill">${this.pill}</span></span></div>
        <div class="px-kc-intro"><p>${all.length} questions from ${days.length === 1 ? `Day ${days[0]}'s Knowledge Check` : `your Knowledge Checks for ${days.map((d) => `Day ${d}`).join(", ").replace(/, (?=[^,]*$)/, " and ")}`}, in a new mix${has ? `, with ${has}` : ""}.</p>
        <p class="px-meta">Not graded: your check results stay as they are.${miss ? " Each one you'd missed and now get right is ticked off in 🔁 Go over what you missed." : ""}${doubt ? " 🤔 Each one you weren't sure of is ticked off once you get it right here." : ""}${look ? " 🗓 A second look is a miss you put right a day or more ago: get it right again and it's kept; miss it and it goes back on your list." : ""}</p>
        <button class="btn btn-primary" type="button" onclick="CSPractice.start('${MIX}')">Start the mixed review →</button>${KEYS_TIP}</div>`);
    },
    done(m, sim, r){
      const all = plan(sim, r), right = all.filter((x, j) => rightIn(r, j)).length, was = all.filter((x) => x.st.miss).length, fixed = all.filter((x, j) => x.st.miss && rightIn(r, j)).length;
      const days = [...new Set(all.map((x) => x.st.fromDay))].sort((a, b) => a - b);
      const per = days.map((d) => { const js = all.map((x, j) => x.st.fromDay === d ? j : -1).filter((j) => j >= 0), ok = js.filter((j) => rightIn(r, j)).length;
        return `<div class="px-rv ${ok === js.length ? "ok" : "bad"}"><span>Day ${d}'s Knowledge Check</span><b>${ok}/${js.length}</b></div>`; }).join("");
      const ls = new Map(); all.forEach((x, j) => { const st = x.st, t = r.got[j] && !rightIn(r, j) && st.src && !ls.has(st.src) ? taughtOf(st, { day: st.fromDay }) : null; if(t) ls.set(st.src, Object.assign({ src: st.src }, t)); });
      const looks = all.filter((x) => x.st.look).length, keptN = all.filter((x, j) => x.st.look && rightIn(r, j)).length, dN = all.filter((x) => x.st.doubt).length, dOk = all.filter((x, j) => x.st.doubt && rightIn(r, j)).length;
      const prog = (!was ? "" : fixed ? `<p class="px-done-prog">✓ <b>${fixed} of ${was}</b> you'd missed on a check ${fixed === 1 ? "is" : "are"} now right: ticked off in 🔁 Go over what you missed</p>`
        : `<p class="px-done-prog">The ${was === 1 ? "one" : was} you'd missed on a check ${was === 1 ? "is" : "are"} still to get right: the review shows why.</p>`)
        + (!dN ? "" : `<p class="px-done-prog px-done-doubt">🤔 <b>${dOk} of ${dN}</b> you weren't sure of ${dOk === 1 ? "is" : "are"} right this time${dOk ? ": ticked off" : ""}${dN - dOk ? ` · ${dN - dOk === 1 ? "one stays" : `${dN - dOk} stay`} on your list to practice` : ""}</p>`)
        + (!looks ? "" : `<p class="px-done-prog px-done-look">🗓 <b>${keptN} of ${looks}</b> second look${looks === 1 ? "" : "s"} right again${keptN ? ": kept" : ""}${looks - keptN ? ` · ${looks - keptN === 1 ? "one goes" : `${looks - keptN} go`} back on your list to get right` : ""}</p>`);
      return kcSheet(m, `<div class="px-kc-row"><b>🎲 Mixed review</b><span><span class="px-kc-count">${all.length} of ${all.length} answered</span><span class="px-pill px-pill-drill">${this.pill}</span></span></div>
        <div class="px-done"><h3>🎲 Mixed review: ${right} of ${all.length} right</h3>${prog}<div class="px-review">${per}</div><p>Not graded: your Knowledge Check results stay as they are.</p>
        ${lessonsHtml([...ls.values()], "📖 The lessons behind what you missed")}
        <div class="px-done-go">${reviewHtml(m, sim, r)}<button class="btn btn-primary" type="button" onclick="CSPractice.mix(true)">🎲 Another mix</button></div></div>`);
    },
    save(p, r){
      const all = plan(this.sim, r), o = p.mix && typeof p.mix === "object" ? p.mix : {};
      p.mix = { runs: (Number(o.runs) || 0) + 1, at: new Date().toISOString(), last: [all.filter((x, j) => rightIn(r, j)).length, all.length], fixed: (Number(o.fixed) || 0) + all.filter((x, j) => x.st.miss && rightIn(r, j)).length,
        looks: (Number(o.looks) || 0) + all.filter((x) => x.st.look).length, kept: (Number(o.kept) || 0) + all.filter((x, j) => x.st.look && rightIn(r, j)).length };
      const dN = all.filter((x) => x.st.doubt).length, doubts = (Number(o.doubts) || 0) + dN;   // (🤔 the ones not sure of: dealt, and got right)
      if(doubts) Object.assign(p.mix, { doubts, doubtsRight: (Number(o.doubtsRight) || 0) + all.filter((x, j) => x.st.doubt && rightIn(r, j)).length });
    } };
  // 🪟 The window both are played in, over the Practice page (one window, kept outside the redrawn page; Back closes it)
  function win(id){
    if(typeof document === "undefined" || !document.body) return;
    const v = VIRT[id]; let d = document.getElementById("px-win");
    if(!d){ d = document.createElement("dialog"); d.id = "px-win"; d.className = "px-rvw-dlg px-win-dlg"; d.addEventListener("click", (e) => { if(e.target === d) d.close(); });
      d.addEventListener("close", () => { if(typeof window.render === "function" && document.querySelector(".pxd")) window.render(); }); document.body.appendChild(d); }
    d.setAttribute("aria-label", v.m.title);
    const again = id === DRILL ? `<button class="btn btn-sm px-rvw-x" type="button" onclick="CSPractice.drills('')">↺ Pick a drill</button>` : "";
    d.innerHTML = `<div class="px-rvw-h"><b>${E(v.m.title)} <small>· not graded</small></b><span class="px-win-x">${again}<button class="btn btn-sm px-rvw-x" type="button" onclick="this.closest('dialog').close()">✕ Close</button></span></div><div class="px-win-b">${window.CSPractice.html(v.m)}</div>`;
    if(!d.open && d.showModal){ d.showModal(); if(window.dialogOpened) window.dialogOpened(d); }
    const box = document.getElementById("px-" + id); fit(box);
    const f = box && (box.querySelector("input:not([disabled])") || box.querySelector(".px-next .btn, .px-dr-k:not([disabled]), .px-kc-intro .btn-primary, .px-done-go .btn-primary")); if(f) f.focus({ preventScroll: true });
  }
  // (a nudge before an answer is checked: a toast on the page; in a window, said in the step, as a toast would sit under the window)
  function hint(id, t){
    const box = typeof document !== "undefined" && document.getElementById("px-" + id), dlg = box && box.closest("dialog");
    if(!dlg) return window.toast(t);
    let el = box.querySelector(".px-hint"); if(!el){ el = document.createElement("p"); el.className = "px-hint"; el.setAttribute("role", "alert"); (box.querySelector(".px-step .px-q") || box).insertAdjacentElement("afterend", el); }
    el.textContent = t;
  }

  // 📐 One screen: on a laptop or larger the step fits the stage without scrolling; its type steps down until it does.
  function fit(el){
    if(!el || !el.isConnected) return;
    const cols = [...el.querySelectorAll(".px-work > *")];
    [el, ...cols].forEach((x) => x.style.removeProperty("--px-k"));
    if(innerWidth < 1000 || innerHeight < 480) return;   // a phone or a tiny window scrolls as before
    const host = el.closest(".stage-body") || el.parentElement; if(!host) return;
    const bottom = () => host.getBoundingClientRect().bottom - 2;
    const over = () => host.scrollHeight - host.clientHeight > 1 || el.scrollHeight - el.clientHeight > 1;
    // each column (the case file, the task) steps its own type down until its bottom is on screen
    const shrink = (c, min) => { let k = parseFloat(c.style.getPropertyValue("--px-k")) || 1; c.style.setProperty("--px-k", String(k)); while(c.getBoundingClientRect().bottom > bottom() && k > min){ k = Math.round((k - 0.04) * 100) / 100; c.style.setProperty("--px-k", String(k)); } };
    cols.forEach((c) => shrink(c, 0.56));
    // then, if anything is still over (the header, an intro or a result card), the whole step, and the columns again
    let k = 1;
    while(over() && k > 0.56){ k = Math.round((k - 0.04) * 100) / 100; el.style.setProperty("--px-k", String(k)); cols.forEach((c) => shrink(c, 0.48)); }
    reveal(el);
  }
  // A panel that scrolls on its own (the call's phone, a portal's page) opens each step at its top, which can leave the
  // question and its answers below the panel's edge. Scroll it to them: the answers' end at the bottom when the whole
  // move fits (the conversation stays above it), else "Your move" at the top.
  function reveal(el){
    el.querySelectorAll(".px-move").forEach((mv) => {
      let sc = mv.parentElement;
      while(sc && sc !== el && !(sc.scrollHeight - sc.clientHeight > 1 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
      if(!sc || sc === el.parentElement) return;
      const top = sc.getBoundingClientRect().top - sc.scrollTop, kids = [...mv.parentElement.children], end = kids[kids.length - 1];
      const moveTop = mv.getBoundingClientRect().top - top, endBottom = end.getBoundingClientRect().bottom - top;
      sc.scrollTop = Math.max(0, Math.min(moveTop - 8, endBottom - sc.clientHeight + 8));
    });
  }
  const fitAll = () => document.querySelectorAll(".px-box").forEach(fit);
  let rt = 0;
  if(typeof window.addEventListener === "function") window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(fitAll, 80); });
  if(typeof document !== "undefined" && typeof document.addEventListener === "function") document.addEventListener("fullscreenchange", () => setTimeout(fitAll, 120));

  // ♿ What a screen reader says after an answer (right or not, the right answer and why) and on the result: one live region,
  // outside the redrawn box, so it is read even as the box is redrawn
  const spoken = (t) => String(t || "").replace(/^[^\p{L}\p{N}]+/u, "").replace(/\s+/g, " ").trim();
  let liveT = null;   // (a message still to come gives way to a newer one: only the latest is read)
  function announce(m, r, el){
    if(!r || typeof document === "undefined" || !document.body) return;
    let msg = "";
    const x = r.answered ? plan(simOf(m), r)[r.at] : null;
    if(x && r.said !== r.at){ r.said = r.at;
      const st = x.st, g = r.got[r.at] || [0, 1], ok = g[0] >= g[1], fb = spoken(st.t === "choice" ? (st.options[r.input] || {}).fb : st.fb);
      const rt = st.t === "order" ? "The right order: " + st.items.map((y, n) => `${n + 1}. ${y}`).join(", ")
        : st.t === "pick" ? "The right picks: " + st.items.filter((y) => y.ok).map((y) => y.short || y.a).join("; ")
        : st.t === "number" ? "The answer is " + fmt(st, st.answer)
        : st.t === "fields" ? "The right answers: " + st.fields.map((f) => `${f.label}: ${f.answer}`).join(", ")
        : "The right answer: " + rightOf(st);
      msg = ok ? "Right. " + noRight(fb) : `Not quite${g[1] > 1 ? `: ${g[0]} of ${g[1]} right` : ""}. ${rt}. ${fb}`; }
    else if(!r.answered && r.said !== "done" && el.querySelector(".px-done h3")){ r.said = "done";
      msg = [...el.querySelectorAll(".px-done h3, .px-done .px-pass, .px-done .px-done-prog")].map((y) => spoken(y.textContent)).filter(Boolean).join(". "); }
    if(msg) tell(el, msg);
  }
  // (said by a screen reader: the polite live region, in the window when one is open)
  function tell(el, msg){
    let live = document.getElementById("px-live");
    if(!live){ live = document.createElement("div"); live.id = "px-live"; live.className = "px-sr"; live.setAttribute("role", "status"); live.setAttribute("aria-live", "polite"); }
    const host = (el && el.closest && el.closest("dialog[open]")) || document.body; if(live.parentNode !== host) host.appendChild(live);   // (in a window (🧮 / 🎲), in it: the page under it is out of reach)
    clearTimeout(liveT); live.textContent = ""; liveT = setTimeout(() => { live.textContent = msg.slice(0, 700); }, 40);
  }
  function redraw(id){
    const el = document.getElementById("px-" + id), m = mod(id); if(!el || !m) return;
    el.innerHTML = html(m); fit(el);
    const f = el.querySelector("input:not([disabled])"), r = runs[id];
    if(f) f.focus({ preventScroll: true });
    else if(r && r.answered){ const nb = el.querySelector(".px-next .btn"); if(nb) nb.focus({ preventScroll: true }); }   // ♿ answered: Next is in focus (Enter goes on)
    announce(m, r, el);
    if(innerWidth < 1000 || innerHeight < 480){ const after = el.querySelector(".px-next, .px-done") || el.querySelector(".px-step"); if(after && after.scrollIntoView) after.scrollIntoView({ block: "nearest" }); }
  }
  function record(id, st, earned){ const r = run(id); r.got[r.at] = [earned, worth(st)]; r.ans = Array.isArray(r.ans) ? r.ans : []; r.ans[r.at] = r.raw != null ? { v: r.input, raw: r.raw } : { v: r.input }; r.answered = true; if(r.drill) markPracticed(id, st, earned >= worth(st)); else if(st.from && (st.miss || st.look || st.doubt)){ markPracticed(st.from, st, earned >= worth(st)); if(typeof window.saveProgress === "function") window.saveProgress(); } if(st.issues){ r.newDoc = true; if(window.toast) window.toast("📄 New document in your case file: " + st.issues.title); } keep(id); }
  function current(id){ const m = mod(id), sim = simOf(m), r = run(id); return plan(sim, r)[r.at].st; }
  function finish(id){
    const m = mod(id), r = run(id), s = scoreOf(r), st = window.state;
    if(st.isAdmin || !st.progress) return;
    const drop = () => { if(st.progress.inProgress && st.progress.inProgress[id]){ st.progress.inProgress = Object.assign({}, st.progress.inProgress); delete st.progress.inProgress[id]; } };
    if(VIRT[id]){ if(VIRT[id].save) VIRT[id].save(st.progress, r); window.saveProgress(true); return; }   // 🧮 / 🎲 not graded: progress.drills / progress.mix
    if(r.drill){ drop(); window.saveProgress(true); return; }   // 🎯 a practice round isn't graded: the check's result stays as it is
    st.progress.practice = st.progress.practice || {};
    const p = st.progress.practice[id] || { best: 0, runs: 0 };
    // (missed: each question not fully right this time, by its index, its words and the answer given, for the trainer's ✍️ Answers and
    // 📊 Checks & Simulations, a 🎯 practice round, and 📋 the trainee's review of their last attempt)
    const missed = plan(simOf(m), r).map((x, j) => [x, r.got[j], (r.ans || [])[j]]).filter(([x, g]) => g && g[0] < g[1])
      .map(([x, g, a]) => { const said = a ? String(gave(x.st, a)).trim().slice(0, 300) : ""; return said ? [x.i, qKey(x.st), said] : [x.i, qKey(x.st)]; });
    // (🤔 a Knowledge Check's questions marked not sure, right or missed, always kept, even none: so a miss not marked is one the trainee was sure of)
    const unsure = isCheck(simOf(m)) ? plan(simOf(m), r).map((x, j) => [x, r.got[j], (r.unsure || [])[j]]).filter(([x, g, u]) => u && g).map(([x, g]) => [x.i, qKey(x.st), g[0] >= g[1] ? 1 : 0]) : null;
    // (📈 a Knowledge Check's scores, attempt by attempt, the last ten: [score, when]; one taken before they were kept starts from its last)
    const when = new Date().toISOString(), was = Array.isArray(p.hist) ? p.hist.filter((x) => Array.isArray(x) && Number.isFinite(Number(x[0]))) : p.runs > 0 && Number.isFinite(Number(p.last)) ? [[Number(p.last), p.at || ""]] : [];
    const hist = isCheck(simOf(m)) ? was.concat([[s, when]]).slice(-10) : null;
    // (📝 the trainee's own notes stay: a retake starts the ticks and second looks over, not what they wrote)
    st.progress.practice[id] = Object.assign({ best: Math.max(p.best || 0, s), last: s, runs: (p.runs || 0) + 1, at: when, sim: m.sim, missed }, unsure ? { unsure } : {}, hist ? { hist } : {}, p.notes && typeof p.notes === "object" && Object.keys(p.notes).length ? { notes: p.notes } : {});
    if(st.progress.inProgress && st.progress.inProgress[id]){ st.progress.inProgress = Object.assign({}, st.progress.inProgress); delete st.progress.inProgress[id]; }   // (graded: no run in progress)
    window.saveProgress(true);   // (a result is saved at once, not a moment later: a reload or Sign out right after keeps it)
    if(window.labRefresh) window.labRefresh(id);
  }

  // 🇺🇸 The module's background: light, over the American flag.
  const FLAG = (() => {
    const W = 1235, H = 650, s = H / 13, cw = 494, ch = 7 * s, G = cw / 12, R = 0.0308 * H;
    let stripes = "", d = "";
    for(let i = 0; i < 13; i += 2) stripes += `<rect y="${(i * s).toFixed(1)}" width="${W}" height="${s.toFixed(1)}" fill="#B22234"/>`;
    for(let row = 0; row < 9; row++) for(let c = 0; c < (row % 2 ? 5 : 6); c++){
      const cx = G * (row % 2 ? 2 * c + 2 : 2 * c + 1), cy = ch / 10 * (row + 1);
      for(let k = 0; k < 10; k++){ const a = Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? R * 0.382 : R; d += (k ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy - rr * Math.sin(a)).toFixed(1); }
      d += "Z";
    }
    return "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="#fff"/>${stripes}<rect width="${cw}" height="${ch.toFixed(1)}" fill="#3C3B6E"/><path fill="#fff" d="${d}"/></svg>`);
  })();
  const K = (px) => `calc(var(--px-k, 1) * ${px})`;
  const CSS = `
/* 🎯✍️ The practice stage (js/cs-practice.js): light, over the American flag; one screen; the simulation workspace */
.stage-shell:has(.px-box),.stage:has(.px-box){background:linear-gradient(180deg, rgba(244,246,249,.87), rgba(244,246,249,.87)), url("${FLAG}") center / cover no-repeat !important;color:#1A2238;}
.stage:has(.px-box)::before{content:none;}
.stage:has(.px-kcsheet) .stage-title{display:none !important;}
.stage-body:has(.px-kcsheet){display:flex !important;flex-direction:column;justify-content:center;}
.px-kcsheet{max-width:920px;width:100%;margin:0 auto;display:flex;flex-direction:column;gap:${K("10px")};font-family:'Plus Jakarta Sans', Inter, system-ui, sans-serif;}
.px-kc-hero{background:#1A2238;border-radius:14px;padding:${K("12px")} ${K("22px")};color:#fff;text-align:center;box-shadow:0 10px 24px -16px rgba(26,34,56,.6);}
.px-kc-eye{display:inline-block;background:linear-gradient(135deg, #E8B84B 0%, #D49A2A 100%);color:#1A2238;border-radius:9999px;padding:2px 12px;font-size:${K("11.5px")};font-weight:800;letter-spacing:.08em;}
.px-kc-hero h2{font-family:Merriweather, Georgia, serif;font-weight:700;font-size:${K("24px")};color:#fff !important;margin:${K("6px")} 0 ${K("4px")};}
.px-kc-hero p{color:#CBD5E1;font-size:${K("13.5px")};font-weight:700;margin:0;}
.px-kc-card{background:#fff;border-radius:14px;border-top:3px solid #E8B84B;box-shadow:0 4px 20px rgba(26,34,56,.08);padding:${K("12px")} ${K("20px")} ${K("14px")};display:flex;flex-direction:column;gap:${K("8px")};}
.px-kc-row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;color:#1A2238;font-size:${K("14px")};}
.px-kc-row > span{display:inline-flex;gap:8px;align-items:center;flex-wrap:wrap;}
.px-kc-count{color:#1A2238;font-weight:700;font-variant-numeric:tabular-nums;}
.px-pill{border-radius:9999px;padding:2px 10px;font-size:${K("11.5px")};font-weight:800;text-transform:uppercase;letter-spacing:.04em;background:#F1F5F9;color:#1A2238;}
.px-pill-on{background:#FEF3C7;color:#B45309;} .px-pill-done{background:#DCFCE7;color:#15803D;}
.px-kc-task .px-unsure{margin-left:auto;background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.75);border-radius:9999px;padding:1px 12px;font:inherit;font-size:${K("13px")};font-weight:800;cursor:pointer;white-space:nowrap;}
.px-kc-task .px-unsure:hover{background:rgba(255,255,255,.14);} .px-kc-task .px-unsure.on{background:#E8B84B;border-color:#E8B84B;color:#1A2238;}
.px-kc-task .px-unsure-tag{margin-left:auto;background:#E8B84B;color:#1A2238;border-radius:9999px;padding:1px 12px;font-size:${K("13px")};font-weight:800;}
.px-unsure-sum{background:#FEF7E6;border:1px solid #E8B84B;border-radius:10px;padding:${K("6px")} 12px;color:#1A2238;font-weight:700;margin:0;}
.px-rvw-unsure{display:inline-block;background:#FEF3C7;color:#1A2238;border-radius:9999px;padding:1px 10px;font-size:13px;font-weight:800;margin-bottom:4px;}
.px-kc-task{background:#1A2238;color:#fff;border-radius:8px;padding:${K("6px")} 14px;font-weight:800;font-size:${K("14.5px")};display:flex;flex-wrap:wrap;align-items:center;gap:8px;}
.px-kc-task small{color:#CBD5E1;font-weight:700;} .px-sq{width:10px;height:10px;background:#3B82F6;border-radius:2px;display:inline-block;}
.px-kcsheet .px-work-kc .px-card{box-shadow:none;border:0;padding:0;}
.px-kcsheet .px-q{color:#1A2238;}
.px-kc-intro,.px-kcsheet .px-done{text-align:center;} .px-kc-intro p{font-size:${K("16px")};font-weight:700;color:#1E293B;margin:0 0 8px;}
.px-kcsheet .btn-primary{background:linear-gradient(135deg, #E8B84B 0%, #D49A2A 100%) !important;color:#1A2238 !important;border:0 !important;}
.stage-shell:has(.px-box){box-shadow:0 18px 40px -24px rgba(20,24,48,.45);border:1px solid #DDE1EC;}
.stage:has(.px-box){box-shadow:none;border:1px solid rgba(30,35,64,.1);}
.stage:has(.px-box) .stage-title{color:#1E2340 !important;text-shadow:none !important;font-size:${K("clamp(20px, 1.6vw, 28px)")} !important;margin-bottom:4px !important;padding-bottom:4px !important;text-align:center;}
.stage:has(.px-box) .stage-title::after{background:#B22234 !important;}
.stage:has(.px-box) .stage-chiprow{display:none !important;}
.stage-module:has(.px-box) .stage-body{overflow-y:auto;}
@media (min-width:1000px) and (min-height:480px){ .stage-module:has(.px-box) .stage-body{overflow:hidden !important;} }
.px-box{display:flex;flex-direction:column;gap:${K("8px")};color:#1E2340;max-width:1500px;width:100%;margin:0 auto;}
.px-card{background:#fff;border-radius:14px;padding:${K("14px")} ${K("22px")};box-shadow:0 6px 22px -12px rgba(20,24,48,.35);border:1px solid #E4E7EF;}
.px-head{display:flex;justify-content:center;align-items:center;gap:${K("26px")};flex-wrap:wrap;color:#1E2340 !important;font-size:${K("15px")} !important;font-weight:800;}
.px-head .mono{color:#1E2340 !important;font-weight:800;background:rgba(255,255,255,.9);border-radius:999px;padding:3px 14px;border:1px solid #E1E4EE;display:inline-flex;align-items:center;gap:8px;}
.px-dots{display:inline-flex;gap:5px;} .px-dots span{width:10px;height:10px;border-radius:50%;background:#D5D9E6;} .px-dots span.on{background:#B22234;} .px-dots span.done{background:#3C3B6E;}
.px-work{display:grid;grid-template-columns:minmax(0, 1.3fr) minmax(0, 1fr);gap:${K("12px")};align-items:start;}
.px-phone{padding:0;overflow:hidden;} .px-call-h{display:flex;align-items:center;gap:12px;padding:10px 16px;background:#0f2a1f;color:#fff;}
.px-call-h small{display:block;color:#a7f3d0;font-size:13px;} .px-av{width:40px;height:40px;border-radius:50%;background:#10b981;display:grid;place-items:center;font-weight:800;}
.px-live{margin-left:auto;color:#6ee7b7;font-weight:700;font-size:13px;} .px-call-b{padding:12px 16px;}
.px-bub{max-width:88%;padding:8px 12px;border-radius:14px;margin:6px 0;font-size:calc(15px * var(--px-k, 1));line-height:1.4;}
.px-them{background:#ecfdf5;border:1px solid #a7f3d0;color:#064e3b;} .px-you{background:#eff6ff;border:1px solid #bfdbfe;color:#1e3a8a;margin-left:auto;}
.px-now{font-weight:700;font-size:calc(17px * var(--px-k, 1));} .px-earlier{margin:0;color:#1A2238;font-size:13px;}
.px-say-b{border:0;background:transparent;cursor:pointer;font-size:16px;padding:0 2px;}
.px-work-site{grid-template-columns:minmax(0, .85fr) minmax(0, 1.5fr);}
.px-work-kc{grid-template-columns:minmax(0, 1fr);max-width:1050px;width:100%;margin:0 auto;}
@media (max-width:999px){ .px-work{grid-template-columns:minmax(0, 1fr);} }
.px-file{background:#FFFDF8;border-radius:14px;border:1px solid #E7DFCF;box-shadow:0 6px 22px -12px rgba(20,24,48,.35);overflow:hidden;}
.px-file-h{background:#1E2340;color:#fff;padding:${K("8px")} ${K("16px")};font-size:${K("15px")};font-weight:700;border-bottom:4px solid #B22234;}
.px-file-h b{color:#F2A65E;}
.px-doc{padding:${K("10px")} ${K("16px")};display:flex;flex-direction:column;gap:${K("5px")};font-size:${K("clamp(15px, calc(.45vw + 10px), 18px)")};line-height:1.35;font-weight:700;}
.px-dl{padding:${K("3px")} 0;border-bottom:1px dashed #E7DFCF;} .px-dl:last-child{border-bottom:0;}
.px-kv{display:grid;grid-template-columns:minmax(6.5em, max-content) 1fr;gap:10px;} .px-kv span{color:#1A2238;font-weight:700;} .px-kv b,.px-doc b{font-weight:800;font-family:inherit !important;text-transform:none !important;letter-spacing:0 !important;font-size:inherit !important;color:#1E2340 !important;}
.px-row{display:flex;gap:12px;flex-wrap:wrap;align-items:baseline;} .px-row .px-c0{font-family:var(--font-mono, ui-monospace, monospace);font-size:.92em;color:#1A2238;}
.px-row .px-amt{margin-left:auto;font-weight:900;font-family:var(--font-mono, ui-monospace, monospace);}
.px-dq{font-style:italic;color:#7A2A1D;border-left:4px solid #B22234;padding-left:10px;background:#FBF4F2;border-bottom:0;border-radius:4px;}
.px-step{display:flex;flex-direction:column;}
.px-ch{border-radius:12px;padding:${K("8px")} ${K("14px")};margin-bottom:${K("8px")};border:1px solid #D9DEEA;background:#F4F6FB;}
.px-ch-h{font-size:${K("13.5px")};font-weight:800;letter-spacing:.03em;color:#3C3B6E;text-transform:uppercase;}
.px-ch-call{background:#EEF6F0;border-color:#CFE5D6;} .px-ch-call .px-ch-h{color:#11734b;}
.px-ch-doc{background:#FFFDF8;border-color:#E7DFCF;} .px-ch-doc .px-ch-h{color:#7A4A1D;}
.px-ch .px-say{display:block;font-size:${K("clamp(16px, calc(.55vw + 10px), 20px)")} !important;font-weight:700;font-style:italic;margin-top:3px;color:#1E2340;}
.px-move{align-self:center;font-size:${K("12.5px")};font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#B22234;}
.px-tag{display:block;width:fit-content;margin:0 auto ${K("6px")};padding:3px 12px;border-radius:999px;background:#1E2340;color:#F2A65E;font-size:${K("13px")};font-weight:900;letter-spacing:.06em;text-transform:uppercase;}
.px-q{font-size:${K("clamp(19px, calc(.9vw + 9px), 26px)")} !important;font-weight:900 !important;text-align:center;line-height:1.3;color:#1E2340;margin:${K("4px")} 0 ${K("10px")} !important;}
.px-opts{display:flex;flex-direction:column;gap:${K("7px")} !important;max-width:900px;width:100%;margin:0 auto;}
.px-opt{text-align:center !important;padding:${K("10px")} ${K("16px")} !important;border-radius:10px;border:1.5px solid #CFD4E2;background:#fff;color:#1E2340;font:inherit;font-size:${K("clamp(15px, calc(.5vw + 10px), 19px)")} !important;font-weight:700;line-height:1.3;cursor:pointer;min-height:${K("42px")};}
.px-opt:hover:not(:disabled),.px-opt:focus-visible{border-color:#B22234;outline:none;background:#FFF8F6;}
.px-opt:disabled{cursor:default;opacity:.72;}
.px-opt.ok{border-color:#11734b;background:#E3F3EA;opacity:1;} .px-opt.bad{border-color:#b10202;background:#FBE4E1;opacity:1;}
.px-opts-order{display:grid !important;grid-template-columns:repeat(auto-fit, minmax(260px, 1fr));max-width:none;}
.px-fb{margin:${K("8px")} auto 0;padding:${K("8px")} ${K("14px")};border-radius:10px;font-size:${K("clamp(14px, calc(.45vw + 10px), 18px)")} !important;font-weight:700;text-align:center;max-width:900px;width:100%;}
.px-fb.ok{background:#E3F3EA;color:#0E5A3A;} .px-fb.bad{background:#FBE4E1;color:#8A1C12;}
.px-fields,.px-num{max-width:900px;width:100%;margin:0 auto;display:flex;flex-direction:column;gap:${K("4px")};}
.px-box .field{margin:0 !important;display:flex;flex-direction:column;gap:${K("3px")};}
.px-fields .px-fb{margin-top:0;padding:${K("4px")} ${K("10px")};}
.px-box .field span{font-size:${K("13px")};font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#1A2238;}
.px-fields .field input,.px-num input{width:100%;font-size:${K("18px")};font-weight:700;padding:${K("9px")} 12px;border-radius:10px;border:1.5px solid #CFD4E2;}
.px-calc{text-align:center;font-weight:900;color:#3C3B6E;font-size:${K("17px")};min-height:${K("22px")};}
.px-order{margin:0 auto ${K("8px")};padding-left:26px;display:flex;flex-direction:column;gap:${K("4px")};font-size:${K("clamp(15px, calc(.45vw + 10px), 18px)")} !important;font-weight:700;max-width:900px;width:100%;}
.px-order li.ok{color:#0E5A3A;} .px-order li.bad{color:#8A1C12;} .px-should{font-size:.85em;color:#1A2238;}
.px-meta{font-size:${K("15px")} !important;font-weight:800 !important;text-align:center;margin:0 0 ${K("6px")};}
.px-next{display:flex;justify-content:center;margin-top:${K("8px")};}
.px-step > .btn-primary{align-self:center;margin-top:${K("8px")};}
.px-box .btn{font-size:${K("16px")};font-weight:800;padding:${K("9px")} 22px;}
.px-intro-go{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:${K("8px")} 10px;margin-top:${K("4px")};}   /* (a simulation's start card: start, review and practice on one row) */
.px-intro,.px-done{text-align:center;max-width:1000px;width:100%;margin:auto;}
.px-intro h3,.px-done h3{margin:0 0 8px;font-size:${K("clamp(22px, calc(1.3vw + 8px), 32px)")} !important;font-weight:900;color:#1E2340;}
.px-intro p,.px-done p{font-size:${K("clamp(16px, calc(.55vw + 10px), 20px)")};font-weight:700;margin:0 0 10px;}
/* 📂 the documents on the desk */
.px-hdr{display:flex;flex-wrap:wrap;gap:4px 14px;padding-bottom:${K("6px")};border-bottom:1px solid #E2E8F0;margin-bottom:${K("6px")};font-size:.9em;}
.px-hdr .px-dl{border:0;padding:0;}
.px-tray{display:flex;flex-wrap:wrap;gap:${K("5px")};margin-bottom:${K("6px")};}
.px-tray button{border:1px solid #CBD5E1;background:#fff;border-radius:8px 8px 2px 2px;padding:${K("4px")} ${K("10px")};font:inherit;font-size:${K("13px")};font-weight:700;color:#1A2238;cursor:pointer;}
.px-tray button.on{background:#1A2238;color:#fff;border-color:#1A2238;}
.px-papers{background:#E5E7EB;border-radius:8px;padding:${K("8px")};}
.px-papers.px-spread{display:grid;grid-template-columns:repeat(auto-fit, minmax(230px, 1fr));gap:${K("8px")};align-items:start;}
.px-spread .pp{font-size:.88em;}
.pp{background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.18);padding:${K("10px")} ${K("16px")};color:#111827;font-size:.95em;position:relative;}
.pp .px-dl{border-bottom:0;padding:${K("2px")} 0;}
.pp-lh{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #1A2238;padding-bottom:${K("4px")};margin-bottom:${K("6px")};} .pp-lh b{font-family:Georgia, serif;font-size:1.1em;color:#1A2238;} .pp-lh span{font-size:.85em;color:#1A2238;}
.pp-faxh{display:grid;grid-template-columns:1fr 1fr;gap:2px 12px;border:2px solid #111;padding:${K("4px")} ${K("8px")};margin-bottom:${K("6px")};font-family:'Courier New', monospace;font-size:.85em;} .pp-faxh b{grid-column:1 / -1;letter-spacing:.2em;}
.pp-fax .pp-b{font-family:'Courier New', monospace;}
.pp-mailh{display:grid;grid-template-columns:1fr auto;gap:0 10px;border-bottom:1px solid #E5E7EB;padding-bottom:${K("4px")};margin-bottom:${K("6px")};} .pp-mailh span,.pp-mailh small{color:#1A2238;font-size:.85em;} .pp-subj{grid-column:1 / -1;font-weight:700;font-size:1.05em;}
.pp-rh{text-align:center;font-family:Georgia, serif;font-weight:700;letter-spacing:.06em;border-bottom:1px solid #111;margin-bottom:${K("6px")};} .pp-release .pp-b{font-family:Georgia, serif;}
.pp-sig{display:flex;gap:30px;margin-top:${K("10px")};} .pp-sig span{flex:1;border-top:1px solid #111;font-size:.8em;color:#1A2238;padding-top:2px;}
.pp-fh{background:#1A2238;color:#fff;font-weight:700;padding:${K("3px")} ${K("8px")};margin:-${K("10px")} -${K("16px")} ${K("6px")};font-size:.9em;}
.pp-form .px-dl{border:1px solid #CBD5E1;border-radius:4px;padding:${K("3px")} ${K("6px")};margin-bottom:${K("3px")};}
.pp-note{background:#FFFBEB;border-left:4px solid #E8B84B;} .pp-nh{font-size:.8em;font-weight:800;color:#B45309;margin-bottom:${K("4px")};}
/* 🖥 the task in its app */
.px-app{padding:0 !important;overflow:hidden;}
.px-app-bar{display:flex;align-items:center;gap:10px;background:#1A2238;color:#fff;padding:${K("6px")} ${K("12px")};font-size:${K("13.5px")};}
.px-app-bar b{color:#E8B84B;} .px-app-bar span:last-child{color:#CBD5E1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}
.px-tl{display:inline-flex;gap:5px;} .px-tl i{width:10px;height:10px;border-radius:50%;background:#FF5F57;} .px-tl i:nth-child(2){background:#FEBC2E;} .px-tl i:nth-child(3){background:#28C840;}
.px-app-body{padding:${K("10px")} ${K("18px")} ${K("12px")};display:flex;flex-direction:column;}
.px-app-mail .px-app-bar{background:#0B57D0;} .px-app-mail .px-app-bar b{color:#fff;}
.px-app-sheet .px-app-bar{background:#0F9D58;} .px-app-sheet .px-app-bar b{color:#fff;}
.px-app-sheet .px-num input{font-family:Arial, sans-serif;border-radius:0 !important;border:2px solid #1A73E8 !important;}
.px-app-phone .px-app-bar{background:#064E3B;} .px-app-phone .px-app-bar b{color:#34D399;}
.px-app-cms .px-app-bar{background:#253052;}
.px-site{padding:0 !important;overflow:hidden;text-align:left;border:1px solid #C9D2E3;}
.px-url{display:flex;align-items:center;gap:10px;background:#E8EBF2;padding:6px 10px;}
.px-addr{flex:1;background:#fff;border-radius:999px;padding:3px 12px;font:700 ${K("13px")} ui-monospace,Menlo,monospace;color:#1A2238;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.px-sim-banner{background:#FFF4CC;color:#6B4E00;font-weight:800;font-size:${K("13px")};padding:4px 12px;border-bottom:1px solid #E9D48A;}
.px-site-h{display:flex;align-items:center;gap:12px;background:var(--site);color:#fff;padding:8px 14px;}
.px-site-h b{display:block;font-size:${K("18px")};} .px-site-h small{display:block;opacity:.85;font-size:${K("12px")};}
.px-site-logo{font:900 ${K("13px")} var(--font-display, inherit);background:#fff;color:var(--site);border-radius:6px;padding:3px 6px;letter-spacing:.04em;}
.px-site-h b{letter-spacing:.08em;}
.px-issued{background:#E8F1FF;border:1px solid #B7CCF2;color:#123A73;border-radius:8px;padding:6px 10px;margin:0 0 8px;font-weight:700;font-size:${K("14px")};}
.px-fresh-tag{background:#123A73;color:#fff;font-weight:800;font-size:${K("12px")};padding:3px 10px;border-radius:6px 6px 0 0;display:inline-block;}
.px-fresh .pp{outline:2px solid #3B82F6;} .px-site-user{margin-left:auto;font-size:${K("12px")};opacity:.9;}
.px-site-b{display:flex;min-height:0;}
.px-site-nav{display:flex;flex-direction:column;gap:2px;background:#F2F4F8;padding:8px 6px;min-width:150px;border-right:1px solid #DDE3EE;}
.px-site-nav span{padding:5px 10px;border-radius:6px;font-size:${K("13px")};color:#1A2238;}
.px-site-nav span.on{background:var(--site);color:#fff;font-weight:800;}
.px-site-main{flex:1;padding:10px 16px;min-width:0;}
.px-site-main h4{margin:0 0 6px;color:var(--site);font-size:${K("19px")};border-bottom:2px solid var(--site);padding-bottom:4px;}
.px-screen{background:#FAFBFD;border:1px solid #DDE3EE;border-radius:8px;padding:6px 10px;margin-bottom:8px;font-size:${K("14px")};font-weight:700;line-height:1.35;}
.px-screen .px-dl:first-child{font-weight:800;color:var(--site);}
.px-site-main .px-q{font-size:${K("17px")};margin:4px 0 8px;} .px-site-main .px-move{margin-top:4px;}
.px-picks{display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:6px;margin:6px 0 10px;padding:0;list-style:none;}
@media (max-width:700px){.px-picks{grid-template-columns:minmax(0, 1fr);}}
.px-pick{display:flex !important;gap:8px;align-items:center;background:#fff;border:1.5px solid #C9D2E3;border-radius:10px;padding:${K("6px")} ${K("10px")} !important;min-height:0 !important;height:auto !important;cursor:pointer;font-weight:700;font-size:${K("15px")};text-align:left;}
.px-pick input{width:18px !important;height:18px !important;min-height:0 !important;margin:0 !important;padding:0 !important;flex:none;}
ul.px-picks li{padding:6px 12px;border-radius:10px;font-weight:700;font-size:${K("15px")};} ul.px-picks li.ok{background:#E3F3EA;color:#0E5A3A;} ul.px-picks li.bad{background:#FBE4E1;color:#8A1C12;}
ul.px-picks li .px-why{display:block;margin-top:2px;font-size:max(13px, .9em);font-weight:700;color:#1A2238;}
.px-slip{display:block;margin-bottom:2px;font-weight:900;}
@media (max-width:700px){.px-site-b{flex-direction:column;}.px-site-nav{flex-direction:row;flex-wrap:wrap;min-width:0;border-right:0;}}
.px-desk{background:#F4F6FB;border-radius:10px;padding:8px 14px;border-left:5px solid #B22234;text-align:left;}
.px-review{display:flex;flex-direction:column;gap:6px;max-width:720px;margin:0 auto 12px;}
.px-rv{display:flex;justify-content:space-between;gap:12px;padding:6px 14px;border-radius:10px;font-weight:800;font-size:${K("17px")};}
.px-rv.ok{background:#E3F3EA;color:#0E5A3A;} .px-rv.bad{background:#FBE4E1;color:#8A1C12;}
button.px-rv{border:1.5px solid transparent;font-family:inherit;cursor:pointer;align-items:center;text-align:left;width:100%;line-height:1.3;} button.px-rv span:first-child{flex:1;}
button.px-rv:hover, button.px-rv:focus-visible{border-color:currentColor;outline:none;}
.px-pill-drill{background:#E0E7FF;color:#3730A3;}
.px-pass{display:inline-block;border-radius:9999px;padding:${K("4px")} ${K("14px")};font-weight:900 !important;font-size:${K("15px")} !important;}
.px-pass.ok{background:#DCFCE7;color:#15803D;} .px-pass.bad{background:#FBE4E1;color:#8A1C12;}
.px-done-go{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;}
.px-kc-parts{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:${K("8px")} 0 0;}
.px-kc-part{border-radius:9999px;padding:${K("3px")} ${K("12px")};font-weight:800;font-size:${K("14.5px")};background:#F1F5F9;color:#1E293B;}
.px-kc-part b{font-weight:900;} .px-kc-part.ok{background:#E3F3EA;color:#0E5A3A;} .px-kc-part.bad{background:#FBE4E1;color:#8A1C12;}
button.px-kc-part{border:1.5px solid transparent;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:6px;line-height:1.3;}
button.px-kc-part:hover,button.px-kc-part:focus-visible{border-color:currentColor;}
.px-kc-go{border-left:1.5px solid currentColor;padding-left:8px;margin-left:2px;font-weight:900;white-space:nowrap;}
.px-kc-last{margin:${K("4px")} 0 ${K("12px")};align-items:center;} .px-kc-lab{font-weight:800;color:#1A2238;font-size:${K("14.5px")};}
/* (a window keeps full-size type, however small the card it opened from was fitted) */
.px-rvw-dlg{--px-k:1;width:min(940px, 94vw);max-height:88vh;border:0;border-radius:16px;padding:0;box-shadow:0 24px 64px rgba(15,23,42,.35);text-align:left;color:#1E293B;}
.px-rvw-dlg::backdrop{background:rgba(15,23,42,.55);}
.px-rvw-h{position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 20px;background:#1E2340;color:#fff;font-size:19px;font-weight:900;}
.px-rvw-h small{font-weight:700;color:#CBD5E1;font-size:15px;}
.px-rvw-x{background:#fff;color:#1E2340;font-weight:800;}
.px-rvw-list{margin:0;padding:6px 26px 20px 50px;}
.px-rvw-list li{margin:16px 0;padding-bottom:14px;border-bottom:1px solid #E2E8F0;font-size:17px;}
.px-rvw-list li:last-child{border-bottom:0;}
.px-rvw-list p{margin:5px 0;font-size:17px;font-weight:800;line-height:1.4;}
.px-rvw-who{display:block;font-size:14px;font-weight:800;color:#1A2238;}
.px-rvw-q{color:#1E2340;font-weight:900 !important;font-size:18px !important;}
.px-rvw-you{color:#8A1C12;} .px-rvw-ok{color:#0E5A3A;} .px-rvw-you, .px-rvw-ok{white-space:pre-line;}
.px-rvw-list small{display:block;margin-top:2px;font-weight:700;color:#1A2238;font-size:15.5px;}
.px-rvw-src{margin:10px 0 2px;border:1px solid #CBD5E1;border-radius:10px;background:#F8FAFC;}
.px-rvw-src summary{cursor:pointer;padding:9px 14px;font-weight:900;font-size:16.5px;color:#1E2340;}
.px-rvw-src summary small{display:inline;margin-left:6px;font-weight:700;font-size:15px;color:#1A2238;}
.px-rvw-src[open] summary{border-bottom:1px solid #E2E8F0;}
.px-rvw-src img{display:block;width:100%;height:auto;border-radius:0 0 10px 10px;background:#fff;}
.px-rvw-guide{padding:6px 14px 12px;}
.px-rvw-guide p, .px-rvw-guide li{font-size:16px !important;font-weight:700 !important;color:#1E293B;}
.px-rvw-guide .px-rvw-pre-h{margin:10px 0 4px;font-size:14px !important;text-transform:uppercase;letter-spacing:.04em;color:#8A5A12 !important;}
.px-rvw-pre{white-space:pre-wrap;word-break:break-word;margin:0;padding:10px 12px;border:1px solid #E2E8F0;border-left:4px solid #E07B1F;border-radius:8px;background:#FFFBF5;font-family:inherit;font-size:15px;font-weight:700;line-height:1.5;color:#1E293B;}
/* 📖 a practice round's lesson link, under the question, and its window */
.px-look{display:flex;align-items:center;gap:8px;margin:${K("2px")} 0 ${K("10px")};}
.px-look .btn{display:inline-flex;align-items:baseline;flex-wrap:wrap;gap:2px 8px;width:auto;max-width:100%;min-height:0;padding:5px 12px;border:1.5px dashed #B6762B;border-radius:999px;background:#FFF8EE;color:#7A4A0E;font-weight:800;text-align:left;line-height:1.3;box-shadow:none;}
.px-look .btn:hover{background:#FDEBD3;}
.px-look .btn small{font-weight:700;color:#7A5A2E;}
.px-look .px-clue-b{flex:none;border:1.5px solid #C99A1E;background:#FFF6D6;color:#1A2238;}
.px-look .px-clue-b:hover{background:#FCE9A8;}
.px-clue{margin:${K("2px")} auto ${K("10px")};max-width:900px;padding:${K("8px")} ${K("14px")};border-left:5px solid #C99A1E;border-radius:10px;background:#FFF6D6;color:#1A2238;font-size:${K("clamp(14px, calc(.45vw + 10px), 18px)")};font-weight:700;line-height:1.4;text-align:left;}
.px-clue b{font-weight:900;}
.px-rvw-clue{display:inline-block;margin:0 6px 4px 0;padding:2px 10px;border-radius:999px;background:#FFF6D6;color:#1A2238;border:1px solid #C99A1E;font-size:14px;font-weight:900;}
.px-look-b{padding:12px 16px 16px;overflow:auto;max-height:calc(88vh - 70px);}
.px-look-b img{display:block;width:100%;height:auto;border-radius:10px;border:1px solid #E2E8F0;background:#fff;}
/* ⌨️ an open question's answers show their key */
.px-opt[data-k]::before,.px-pick[data-k]::before{content:attr(data-k);display:inline-flex;align-items:center;justify-content:center;min-width:1.55em;height:1.55em;margin-right:.55em;border-radius:6px;background:#EEF2FF;color:#3730A3;font-weight:900;font-size:.8em;vertical-align:.08em;}
.px-keys-tip{margin-top:${K("12px")} !important;}
@media (hover: none), (pointer: coarse){ .px-opt[data-k]::before, .px-pick[data-k]::before, .px-keys-tip{display:none;} }
.px-rvw-guide ul{margin:4px 0;padding-left:22px;}
.px-rvw-guide table{width:100%;border-collapse:collapse;}
.px-rvw-guide th, .px-rvw-guide td{padding:7px 8px;border-top:1px solid #E2E8F0;text-align:left;vertical-align:top;font-size:16px;line-height:1.4;}
.px-rvw-guide tr:first-child th, .px-rvw-guide tr:first-child td{border-top:0;}
.px-rvw-guide th{width:30%;font-weight:900;color:#1E2340;} .px-rvw-guide td{font-weight:700;color:#1E293B;}
/* ✓ a miss now right in practice, 🚩 a report, 📖 the lessons behind the misses */
.px-rvw-done{display:inline-block;margin-bottom:4px;padding:2px 10px;border-radius:999px;background:#DCFCE7;color:#15803D;font-size:14px;font-weight:900;}
/* 📝 a note on a question missed: the note itself on the line, to open and edit; in a step, under the feedback, as wide */
.px-note{margin:${K("8px")} auto 0;max-width:900px;width:100%;box-sizing:border-box;border:1.5px solid #C7D2FE;border-radius:10px;background:#EEF2FF;text-align:left;}
.px-note > summary{cursor:pointer;padding:${K("8px")} ${K("14px")};font-weight:800;font-size:${K("15.5px")};color:#1A2238;line-height:1.4;}
.px-note > summary b{font-weight:900;color:#312E81;} .px-note-ed{margin-left:6px;font-size:${K("13.5px")};font-weight:800;color:#3730A3;text-decoration:underline;}
.px-note[open] > summary{border-bottom:1px solid #C7D2FE;} .px-note[open] .px-note-ed{display:none;}
.px-note-b{padding:${K("8px")} ${K("12px")};display:grid;gap:6px;}
.px-note-b textarea{width:100%;box-sizing:border-box;font:inherit;font-size:${K("15px")};font-weight:600;padding:6px 8px;border:1px solid #A5B4FC;border-radius:8px;resize:vertical;color:#1A2238;background:#fff;}
.px-note-go{margin:0;display:flex;gap:10px;align-items:center;flex-wrap:wrap;} .px-note-go .btn{min-height:0;padding:7px 16px;font-size:15px;font-weight:900;} .px-note-go small{font-size:${K("13.5px")};font-weight:700;color:#1A2238;}
.px-notes-h{margin:14px 0 6px;font-size:17px;font-weight:900;color:#1A2238;} .pxr-notes{margin-top:-4px;}
.px-rep{margin:8px 0 0;}
.px-rep > summary{cursor:pointer;display:inline-block;font-size:15px;font-weight:800;color:#8A1C12;}
.px-rep-b{margin-top:6px;padding:10px 12px;border:1px solid #F3C4BE;border-radius:10px;background:#FFF7F6;display:grid;gap:6px;}
.px-rep-b label{display:flex;gap:8px;align-items:center;font-size:15.5px;font-weight:700;color:#1E293B;cursor:pointer;}
.px-rep-b textarea{width:100%;box-sizing:border-box;font:inherit;font-size:15px;font-weight:600;padding:6px 8px;border:1px solid #CBD5E1;border-radius:8px;resize:vertical;}
.px-rep-b .btn{justify-self:start;min-height:0;padding:8px 18px;font-size:15.5px;font-weight:900;}
.px-rvw-list .px-rep-err{margin:0;font-size:15px;color:#8A1C12;}
.px-rep-sent:focus{outline:2px solid #B6762B;outline-offset:3px;border-radius:6px;}
.px-rvw-list .px-rep-h{margin:0;font-size:15.5px;}
.px-rvw-list .px-rep-sent{margin:8px 0 0;font-size:15px;color:#8A1C12;}
.px-done-prog{margin:${K("4px")} 0 !important;font-weight:900 !important;color:#15803D;}
.px-go{margin:${K("10px")} auto 0;max-width:900px;text-align:center;}
.px-go-h{margin:0 0 6px !important;font-weight:900 !important;font-size:${K("16px")} !important;color:#1E2340;}
.px-go-list{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;}
.px-go-b{border:1.5px dashed #B6762B;border-radius:999px;background:#FFF8EE;color:#7A4A0E;font:inherit;font-weight:800;font-size:${K("14.5px")};padding:5px 12px;cursor:pointer;text-align:left;line-height:1.3;}
.px-go-b:hover{background:#FDEBD3;}
.px-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0;}
/* 🔁 the Practice page's "Go over what you missed": a line on the page, the list in a window */
.pxr{margin:0 0 12px;}
.pxr-strip{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;width:100%;padding:12px 16px;border:1px solid #CBD5E1;border-radius:14px;background:#fff;box-shadow:0 1px 2px rgba(15,23,42,.06);font:inherit;font-size:18px;color:#1E2340;text-align:left;cursor:pointer;}
.pxr-strip:hover{border-color:#B6762B;background:#FFFBF5;}
.pxr-strip b{font-weight:900;}
.pxr-sum{font-weight:700;color:#1A2238;font-size:16px;}
.pxr-open{margin-left:auto;align-self:center;border-radius:999px;padding:4px 14px;background:#1E2340;color:#fff;font-weight:900;font-size:15px;}
.pxr-dlg{width:min(1120px, 96vw);}
.pxr-b{padding:14px 18px 18px;}
.pxr-list{margin:0;padding:0;list-style:none;display:grid;gap:8px;}
.pxr-row{display:grid;grid-template-columns:minmax(0, 1.3fr) minmax(0, 1fr) auto;gap:6px 14px;align-items:center;padding:10px 12px;border:1px solid #E2E8F0;border-radius:10px;background:#F8FAFC;}
.pxr-what{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;font-size:16.5px;color:#1E2340;}
.pxr-what .px-pill{font-size:12px;}
.pxr-n{font-size:15.5px;font-weight:700;color:#1A2238;}
.pxr-ok{color:#15803D;} .pxr-look{color:#3730A3;}
.pxr-go{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;align-items:center;}
.pxr-go .btn{min-height:0;padding:7px 14px;font-size:15px;font-weight:900;}
.pxr .px-go{margin-top:14px;}
@media (max-width:800px){ .pxr-row{grid-template-columns:minmax(0, 1fr);} .pxr-go{justify-content:flex-start;} }
.pxr-mix{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:0 0 12px;padding:10px 12px;border:1.5px dashed #B6762B;border-radius:10px;background:#FFFBF5;font-size:15.5px;font-weight:700;color:#1A2238;}
.pxr-mix .btn{min-height:0;padding:7px 14px;font-size:15px;font-weight:900;}
.pxr-weak{border-color:#B42318;background:#FFF8F7;} .pxr-weak .px-kc-part{font-size:15px;}
.pxr-doubt{border-color:#C8901A;background:#FFFBEB;} .pxr-doubt .px-kc-part{font-size:15px;} .px-kc-part.doubt{background:#FEF3C7;color:#1A2238;}
/* 🧮 / 🎲 the practice window over the Practice page: the step fits its body as it fits a day's stage */
.px-win-dlg{width:min(1240px, 96vw);height:min(860px, 92vh);max-height:92vh;overflow:hidden;}
.px-win-dlg[open]{display:flex;flex-direction:column;}
.px-win-x{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;}
.px-win-b{flex:1;min-height:0;overflow:auto;padding:14px 18px 18px;background:#F4F6FB;}
/* a case-file line in the window keeps its amount on the line: the words between wrap instead */
.px-win-b .px-row{flex-wrap:nowrap;}
.px-win-b .px-row>span{min-width:0;}
.px-win-b .px-row>span:not(.px-c0):not(.px-amt){flex:1 1 auto;}
.px-win-b .px-row .px-c0,.px-win-b .px-row .px-amt{flex:none;white-space:nowrap;}
.px-win-b > .px-box{min-height:100%;}
.px-dr p{color:#1A2238;}
.px-dr-grid{display:grid;grid-template-columns:repeat(3, minmax(0, 1fr));gap:10px;margin:14px 0 8px;text-align:left;}
.px-dr-k{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border:1.5px solid #CBD5E1;border-radius:12px;background:#fff;font:inherit;color:#1A2238;cursor:pointer;text-align:left;}
.px-dr-k:hover:not([disabled]){border-color:#B6762B;background:#FFFBF5;}
.px-dr-k b{font-size:${K("18px")};font-weight:900;color:#1E2340;}
.px-dr-k span{font-size:${K("15px")};font-weight:700;color:#1A2238;line-height:1.35;}
.px-dr-k small{font-size:${K("13.5px")};font-weight:800;color:#0E5A3A;}
.px-dr-k[disabled]{cursor:not-allowed;background:#F1F5F9;border-style:dashed;}
.px-dr-k[disabled] small{color:#8A1C12;}
.px-dr-any{border-color:#B6762B;background:#FFF8EE;}
.px-hint{margin:6px 0 0;padding:6px 10px;border-radius:8px;background:#FBE4E1;color:#8A1C12;font-weight:800;font-size:${K("15px")};}
.px-from{font-weight:800;color:#1A2238;}
.px-hist{margin:6px 0 8px;font-size:16px;font-weight:800;color:#1A2238;line-height:1.9;}
.px-hist-s{display:inline-block;min-width:2.4em;padding:0 8px;border-radius:999px;background:#E8EDF5;color:#1A2238;font-weight:900;text-align:center;line-height:1.6;}
.px-hist-s.ok{background:#DCFCE7;color:#15803D;}
.px-hist small{margin-left:6px;font-size:14px;font-weight:800;color:#1A2238;}
.px-mx-none p{font-size:18px;font-weight:800;color:#1A2238;text-align:center;}
@media (max-width:800px){ .px-dr-grid{grid-template-columns:minmax(0, 1fr);} }
`;
  if(typeof document !== "undefined" && document.getElementById && document.createElement && !document.getElementById("px-style")){ const s = document.createElement("style"); s.id = "px-style"; s.textContent = CSS; (document.head || document.documentElement).appendChild(s); }

  // 🎯 What a Skill Activity slide shows: the papers in its case file and the apps its tasks are done in.
  function brief(m){ const sim = simOf(m); if(!sim) return null; const docs = [], apps = [];
    sim.scenarios.forEach((sc) => docsOf(sc).docs.forEach((d) => { const x = KIND[d.kind][0] + " " + d.title; if(!docs.includes(x)) docs.push(x); }));   // (a paper in two scenarios is listed once)
    steps(sim).forEach((x) => { const site = sim.scenarios[x.si].site || sim.site, a = site ? [0, "🌐 " + site.name] : appOf(x.st); if(!apps.includes(a[1])) apps.push(a[1]); });
    return { title: sim.title, intro: sim.intro, scenarios: sim.scenarios.map((sc) => ({ title: sc.title, n: sc.steps.length })), docs, apps, best: (saved(m.id) || {}).best }; }
  if(typeof document !== "undefined" && document.addEventListener) document.addEventListener("keydown", (e) => {
    if(e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.defaultPrevented) return;
    const t = e.target, tag = (t && t.tagName) || "";
    if((/INPUT|TEXTAREA|SELECT/.test(tag) && !(t.type === "checkbox" && t.closest && t.closest(".px-picks"))) || (t && t.isContentEditable) || document.getElementById("overlay")) return;
    // (a window over the page takes the keys only when it is the practice window (🧮 / 🎲), with nothing open over it)
    const open = [...document.querySelectorAll("dialog[open]")];
    const box = open.length ? (open.length === 1 && open[0].id === "px-win" ? open[0].querySelector(".px-box") : null) : [...document.querySelectorAll(".px-box")].find((b) => b.offsetParent !== null); if(!box) return;
    if(e.key === "?"){ const u = box.querySelector(".px-unsure"); if(u){ e.preventDefault(); u.click(); } return; }   // (🤔 not sure of this one)
    if(/^[1-9]$/.test(e.key)){ const o = box.querySelector(`.px-opt[data-k="${e.key}"]:not([disabled])`) || box.querySelector(`.px-pick[data-k="${e.key}"] input:not([disabled])`); if(o){ e.preventDefault(); o.click(); } return; }
    if(e.key === "Enter" && !/BUTTON|A|SUMMARY/.test(tag)){ const b = box.querySelector(".px-next .btn") || box.querySelector(".px-picks + .btn"); if(b){ e.preventDefault(); b.click(); } }
  });
  // 📝 My notes: every note the trainee has written, by day and activity, each with its question, the right answer, 📖 where
  // it's taught, and the note itself to edit (a note on a question since reworded or removed is left out)
  function myNotes(){
    const S = window.state; if(!S || S.isAdmin || !S.progress) return { n: 0, html: "" };
    const groups = [];
    (course().days || []).forEach((d) => d.modules.forEach((m0) => {
      if(m0.kind !== "practice") return; const notes = notesOf(m0.id), qs = Object.keys(notes).filter((q) => noteOf(m0.id, q)); if(!qs.length) return;
      const m = Object.assign({ day: d.day }, m0), sim = simOf(m); if(!sim) return;
      const each = steps(sim), items = qs.map((q) => each.find((x) => qKey(x.st) === q)).filter(Boolean).sort((a, b) => a.i - b.i);
      if(items.length) groups.push({ d, m, sim, items });
    }));
    const n = groups.reduce((a, g) => a + g.items.length, 0); if(!n) return { n, html: "" };
    const item = (m, st) => `<li>${st.who ? `<span class="px-rvw-who">${E(st.who)}${st.line ? ` · “${E(st.line)}”` : ""}</span>` : ""}<p class="px-rvw-q">${E(st.q)}</p>
      <p class="px-rvw-ok">✅ ${E(rightOf(st))}</p>${taughtHtml(st, m)}${noteHtml(m.id, qKey(st))}</li>`;
    return { n, html: `<dialog class="px-rvw-dlg px-notes-dlg" id="px-notes" aria-label="My notes" onclick="if(event.target === this) this.close()"><div class="px-rvw-h"><b>📝 My notes <small>· ${n} note${n === 1 ? "" : "s"}, in your own words</small></b><button class="btn btn-sm px-rvw-x" type="button" onclick="this.closest('dialog').close()">✕ Close</button></div>
      <div class="pxr-b">${groups.map((g) => `<h4 class="px-notes-h">Day ${g.d.day} · ${E(isCheck(g.sim) ? "Knowledge Check" : g.m.title)}</h4><ol class="px-rvw-list">${g.items.map((x) => item(g.m, x.st)).join("")}</ol>`).join("")}</div></dialog>` };
  }
  window.CSPractice = {
    brief,
    doc(id, i){ const r = run(id); r.doc = i; const el = document.getElementById("px-" + id); if(!el) return; el.querySelectorAll(".px-paper").forEach((x) => { x.hidden = i >= 0 && Number(x.dataset.i) !== i; }); const pp = el.querySelector(".px-papers"); if(pp) pp.classList.toggle("px-spread", i < 0); el.querySelectorAll(".px-tray button").forEach((b, j) => { b.classList.toggle("on", j === i + 1); b.setAttribute("aria-selected", String(j === i + 1)); }); fit(el); },
    sims: () => sims(), steps: (sim) => steps(sim), partsOf: (sim, prev) => partsOf(sim, prev), fieldOk, evalNum, fit,
    html: (m) => { setTimeout(() => fit(document.getElementById("px-" + m.id)), 0); return `<div class="px-box" id="px-${m.id}">${html(m)}</div>`; },
    start(id){ const r = run(id), sim = simOf(mod(id)); r.started = true; if(isCheck(sim) && saved(id) && !r.ord && !r.at) r.ord = deal(sim); keep(id); redraw(id); },
    choose(id, i){ const st = current(id), r = run(id); if(r.answered) return; r.input = i; record(id, st, st.options[i].ok ? 1 : 0); redraw(id); },
    checkFields(id){ const st = current(id), r = run(id); const v = st.fields.map((f, i) => (document.getElementById(`px-${id}-f${i}`) || {}).value || "");
      if(v.some((x) => !x.trim())){ hint(id, "Fill in every box first."); return; }
      r.input = v; record(id, st, st.fields.filter((f, i) => fieldOk(f, v[i])).length); redraw(id); },
    preview(id){ const st = current(id), raw = (document.getElementById(`px-${id}-n`) || {}).value || "", out = document.getElementById(`px-${id}-calc`); if(!out) return;
      const v = evalNum(raw, st.unit); out.textContent = /[+\-*/×÷()%]/.test(raw.replace(/^-/, "").replace(st.unit === "%" ? /%$/ : /$^/, "")) && !isNaN(v) ? "= " + fmt(st, v) : ""; },
    say(t){ try{ const u = new SpeechSynthesisUtterance(String(t || "").trim()); u.rate = 1; speechSynthesis.cancel(); speechSynthesis.speak(u); }catch(e){} },
    checkNumber(id){ const st = current(id), r = run(id); if(r.answered) return; const raw = ((document.getElementById(`px-${id}-n`) || {}).value || "").trim(), v = evalNum(raw, st.unit);
      if(raw === "" || isNaN(v)){ hint(id, "Enter a number, or the math (e.g. 4200 + 850)."); return; }
      r.raw = raw; r.input = v; record(id, st, Math.abs(v - st.answer) <= st.tol ? 1 : 0); redraw(id); },
    checkPick(id){ const st = current(id), r = run(id); if(r.answered) return; const v = st.items.map((x, i) => !!(document.getElementById(`px-${id}-p${i}`) || {}).checked);
      r.input = v; record(id, st, st.items.filter((x, i) => !!x.ok === v[i]).length); redraw(id); },
    pick(id, i){ const st = current(id), r = run(id); r.pick = (r.pick || []).concat(i);
      if(r.pick.length === st.items.length){ r.input = r.pick; record(id, st, r.pick.filter((x, j) => x === j).length); }
      redraw(id); },
    unpick(id){ const r = run(id); r.pick = (r.pick || []).slice(0, -1); redraw(id); },
    next(id){ const r = run(id), m = mod(id), n = plan(simOf(m), r).length;
      r.at++; r.answered = false; r.input = null; r.raw = null; r.pick = null; r.perm = null; r.mix = null;
      if(r.at >= n) finish(id); else keep(id); redraw(id); },
    reset(id){ const sim = simOf(mod(id)); runs[id] = { at: 0, got: [], answered: false, input: null, started: true }; if(isCheck(sim)) runs[id].ord = deal(sim); keep(id); redraw(id); },
    // (index.html dialogOpened: Back closes the dialog, not the Knowledge Check)
    review(id){ const d = document.getElementById("px-rvw-" + id); if(d && d.showModal && !d.open){ d.showModal(); if(window.dialogOpened) window.dialogOpened(d); } },
    look(id){ const d = document.getElementById("px-look-" + id); if(d && d.showModal && !d.open){ d.showModal(); if(window.dialogOpened) window.dialogOpened(d); } },
    // 🎯 Practise just the questions missed: not graded, so the check's result stays as it is
    // (the ones already right in an earlier practice round sit it out, unless every one has been, or all is asked: then every question missed)
    drill(id, all){ const sim = simOf(mod(id)), prev = saved(id), r0 = run(id), miss = r0.drill && prev ? missedIx(sim, null, prev) : missedIx(sim, r0, prev), left = leftIx(sim, miss, prev), ix = all || !left.length ? miss : left; if(!ix.length) return;
      runs[id] = { at: 0, got: [], answered: false, input: null, started: true, ord: ix, drill: true }; keep(id); redraw(id); },
    // 🎯 One part of a Knowledge Check, practised: every question in it, in a new order (from the part chips on the result card).
    // Not graded, like any practice round: a miss got right here is ticked off, and the check's result stays as it is.
    // (🎯 a check's part, in a new order; a simulation's scenario, in its own order, since its steps build on each other)
    part(id, si){ const sim = simOf(mod(id)); si = Number(si); if(!sim || VIRT[id] || !Number.isInteger(si) || !sim.scenarios[si]) return;
      const ix = steps(sim).filter((x) => x.si === si).map((x) => x.i); if(isCheck(sim)) for(let a = ix.length - 1; a > 0; a--){ const b = Math.floor(Math.random() * (a + 1)); [ix[a], ix[b]] = [ix[b], ix[a]]; }
      runs[id] = { at: 0, got: [], answered: false, input: null, started: true, ord: ix, drill: true, part: si }; keep(id); redraw(id); },
    // 🤔 Not sure of this one: marked or unmarked before it's answered, on a graded Knowledge Check (the ? key too). Kept with the
    // run; the button changes in place, so nothing typed is lost
    unsure(id){ const r = run(id), m = mod(id), sim = m && simOf(m); if(!sim || !r.started || r.answered || !canDoubt(id, sim, r) || r.at >= plan(sim, r).length) return;
      r.unsure = Array.isArray(r.unsure) ? r.unsure.slice() : []; r.unsure[r.at] = r.unsure[r.at] ? 0 : 1; keep(id);
      const b = typeof document !== "undefined" && document.querySelector(`#px-${id} .px-unsure`), on = !!r.unsure[r.at];
      if(b){ b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "🤔 Marked not sure" : "🤔 Not sure?"; } },
    // 💡 A number drill step's hint, opened before it's answered: shown in place (nothing typed is lost), said aloud, and counted
    clue(id){ const r = run(id), m = mod(id), sim = m && simOf(m); if(!sim || !VIRT[id] || !r.started || r.answered || r.at >= plan(sim, r).length) return;
      const st = plan(sim, r)[r.at].st; if(!st.hint || (r.hint || [])[r.at]) return;
      r.hint = Array.isArray(r.hint) ? r.hint.slice() : []; r.hint[r.at] = 1;
      const el = typeof document !== "undefined" && document.getElementById("px-" + id), b = el && el.querySelector(".px-clue-b"); if(!b) return;
      const row = b.parentNode; row.insertAdjacentHTML("afterend", clueBox(st)); b.remove(); if(!row.children.length) row.remove();
      fit(el);
      const f = el.querySelector(".px-step input:not([disabled]):not([type=checkbox])"), c = el.querySelector(".px-clue");
      if(f){ f.focus({ preventScroll: true }); tell(el, "Hint: " + st.hint); } else if(c){ c.tabIndex = -1; c.focus({ preventScroll: true }); } },
    // 🤔 Practise the questions got right but not sure of on the last graded attempt, in a new order: not graded. The ones already
    // right in practice sit it out, unless every one has been, or all is asked
    doubts(id, all){ const m = mod(id), sim = m && simOf(m), prev = saved(id); if(!sim || !isCheck(sim) || VIRT[id]) return;
      const ux = unsureIx(sim, null, prev), left = leftIx(sim, ux, prev), ix = (all || !left.length ? ux : left).slice(); if(!ix.length) return;
      for(let a = ix.length - 1; a > 0; a--){ const b = Math.floor(Math.random() * (a + 1)); [ix[a], ix[b]] = [ix[b], ix[a]]; }
      runs[id] = { at: 0, got: [], answered: false, input: null, started: true, ord: ix, drill: true, doubt: true }; keep(id); redraw(id); },
    // 📖 A lesson ("deck#n" or "guide:<module id>#<section>") in a window beside the page (one window, kept outside the redrawn page)
    lesson(src, day){ const t = taughtOf({ src }, { day }); if(!t || typeof document === "undefined") return;
      let d = document.getElementById("px-lesson");
      if(!d){ d = document.createElement("dialog"); d.id = "px-lesson"; d.className = "px-rvw-dlg px-look-dlg"; d.addEventListener("click", (e) => { if(e.target === d) d.close(); }); document.body.appendChild(d); }
      d.setAttribute("aria-label", "The " + t.what + " that teaches this");
      d.innerHTML = `<div class="px-rvw-h"><b>📖 ${E(t.where)}</b><button class="btn btn-sm px-rvw-x" type="button" onclick="this.closest('dialog').close()">✕ Close</button></div><div class="px-look-b">${t.body}</div>`;
      if(d.open) d.close(); if(d.showModal) d.showModal(); },
    // 🚩 Report a question to the trainer (one report a question: a new one replaces the trainee's last)
    report(b){ const box = b && b.closest && b.closest(".px-rep-b"), S = window.state; if(!box || !S || S.isAdmin || !S.progress) return;
      const id = box.dataset.id, k = Number(box.dataset.k), m = window.moduleById(id), sim = m && simOf(m), x = sim && steps(sim)[k]; if(!x) return;
      // (said in the form: a toast would sit under the review's window)
      const why = (box.querySelector("input[type=radio]:checked") || {}).value, err = box.querySelector(".px-rep-err");
      if(!Object.prototype.hasOwnProperty.call(REP, why || "")){ if(err){ err.textContent = "Pick what's wrong with it first."; err.hidden = false; } const f = box.querySelector("input[type=radio]"); if(f) f.focus(); return; }
      const note = tidy((box.querySelector("textarea") || {}).value || "").slice(0, 300), q = qKey(x.st);
      S.progress.reports = (Array.isArray(S.progress.reports) ? S.progress.reports : []).filter((y) => !(y && y.m === id && y.q === q)).concat({ m: id, k, q, why, note, at: new Date().toISOString() }).slice(-60);
      if(typeof window.saveProgress === "function") window.saveProgress(true);
      const d = box.closest(".px-rep"), li = d && d.parentNode; if(!d) return;
      d.outerHTML = `<p class="px-rep-sent" role="status" tabindex="-1">🚩 Sent to your trainer: ${E(REP[why])}. Thank you!</p>`;
      const sent = li && li.querySelector(".px-rep-sent"); if(sent) sent.focus(); },
    // 🔁 From the Practice page: an activity's practice round (what's left to get right), or the activity itself. A retake
    // already under way is never replaced by a practice round: the activity opens on it.
    hub(){ const d = document.getElementById("px-hub"); if(d && d.showModal && !d.open) d.showModal(); },
    practise(id){ const r = run(id), m = mod(id), sim = m && simOf(m); if(!sim) return;
      if(!(r.started && !r.drill && (r.at > 0 || r.answered) && r.at < plan(sim, r).length)) window.CSPractice.drill(id);
      window.CSPractice.open(id); },
    // 📉 One part of a check, from the hub's weakest parts: practised (every question in it, in a new order), unless a retake is under way
    practisePart(id, si){ const r = run(id), m = mod(id), sim = m && simOf(m); if(!sim) return;
      if(!(r.started && !r.drill && (r.at > 0 || r.answered) && r.at < plan(sim, r).length)) window.CSPractice.part(id, si);
      window.CSPractice.open(id); },
    // 🤔 From the hub: a check's ones not sure of, practised, unless a retake is under way
    practiseDoubts(id){ const r = run(id), m = mod(id), sim = m && simOf(m); if(!sim) return;
      if(!(r.started && !r.drill && (r.at > 0 || r.answered) && r.at < plan(sim, r).length)) window.CSPractice.doubts(id);
      window.CSPractice.open(id); },
    open(id){ const h = document.getElementById("px-hub"); if(h && h.open) h.close(); if(window.openModule) window.openModule(window.dayOfModule ? window.dayOfModule(id) : 0, id); },
    // 🔁 The Practice page's "Go over what you missed": every Knowledge Check and question-by-question simulation whose last graded
    // attempt left questions missed, in day order, with how many are now right in practice, the review and the practice round a
    // click away, and the lessons behind what's still to get right (once each, in the order they're taught). Trainees only.
    reviewPanel(){
      const S = window.state; if(!S || S.isAdmin || !S.progress) return "";
      const rows = [], lessons = new Map(), pass = PASS(), doubts = [];
      (course().days || []).forEach((d) => d.modules.forEach((m0) => {
        if(m0.kind !== "practice" || (window.CSJobs && CSJobs.has && CSJobs.has(m0))) return;
        const m = Object.assign({ day: d.day }, m0), sim = simOf(m), prev = saved(m.id); if(!sim || !prev) return;
        if(isCheck(sim)){ const ul = leftIx(sim, unsureIx(sim, null, prev), prev); if(ul.length) doubts.push({ d, m, n: ul.length }); }   // (🤔 right, but not sure)
        const miss = missedIx(sim, null, prev); if(!miss.length) return;
        const left = leftIx(sim, miss, prev), r = runs[m.id] || kept(m.id), busy = !!(r && r.started && !r.drill && (r.at > 0 || r.answered) && r.at < plan(sim, r).length);
        rows.push({ d, m, sim, prev, miss, left, busy, due: isCheck(sim) ? dueIx(sim, prev) : [] });
        lessonsOf(m, sim, left).forEach((l) => { if(!lessons.has(l.src)) lessons.set(l.src, l); });
      }));
      const notes = myNotes();   // (📝 the trainee's notes, in a window of their own: still there once nothing is missed)
      // 📉 the weakest parts across the checks taken: each part of a Knowledge Check under the pass mark on its last attempt,
      // weakest first (four at most), each a chip that practises that part, or opens the check on a retake under way
      const weak = rows.filter((x) => isCheck(x.sim) && x.sim.scenarios.length > 1).flatMap((x) => partsOf(x.sim, x.prev).map((y) => Object.assign({ x }, y)))
        .filter((y) => y.n && y.pc < pass).sort((a, b) => a.pc - b.pc || a.x.d.day - b.x.d.day || a.si - b.si).slice(0, 4);
      const weakHtml = weak.length ? `<p class="pxr-mix pxr-weak"><span>📉 Your weakest parts, on your last attempts:</span>${weak.map((y) =>
        `<button type="button" class="px-kc-part bad" data-id="${E(y.x.m.id)}" data-si="${y.si}" title="${y.ok} of ${y.n} right on your last attempt at Day ${y.x.d.day}'s Knowledge Check. Practice every question in this part, not graded" onclick="CSPractice.practisePart('${y.x.m.id}', ${y.si})">Day ${y.x.d.day} · ${E(y.title)} <b>${y.ok}/${y.n}</b> <span class="px-kc-go">🎯 Practice</span></button>`).join("")}</p>` : "";
      // 🤔 the questions got right but marked not sure, on the last attempts: each check's still to get right in practice, a chip
      // that practises them (or opens the check on a retake under way)
      const nd = doubts.reduce((a, x) => a + x.n, 0), dsum = nd ? `🤔 ${nd} you weren't sure of` : "";
      const doubtRow = nd ? `<p class="pxr-mix pxr-doubt"><span>🤔 Right, but you weren't sure, on your last attempts:</span>${doubts.map((x) =>
        `<button type="button" class="px-kc-part doubt" data-id="${E(x.m.id)}" title="${x.n} right on your last attempt at Day ${x.d.day}'s Knowledge Check that you marked not sure. Practice them, not graded" onclick="CSPractice.practiseDoubts('${x.m.id}')">Day ${x.d.day} · <b>${x.n}</b> question${x.n === 1 ? "" : "s"} <span class="px-kc-go">🤔 Practice</span></button>`).join("")}</p>` : "";
      if(!rows.length && !notes.n && !nd) return "";
      const n = rows.reduce((a, x) => a + x.left.length, 0);
      const row = (x) => { const kc = isCheck(x.sim), got = x.miss.length - x.left.length, best = Number(x.prev.best) || 0;
        const pill = kc ? (best >= pass ? `<span class="px-pill px-pill-done">✅ Passed · best ${best}</span>` : `<span class="px-pill">Not passed yet · best ${best}</span>`) : `<span class="px-pill">Best ${best}/100</span>`;
        const go = x.busy ? `<button class="btn btn-sm btn-primary" type="button" onclick="CSPractice.open('${x.m.id}')">▶ Continue your ${kc ? "check" : "run"}</button>`
          : x.left.length ? `<button class="btn btn-sm btn-primary" type="button" onclick="CSPractice.practise('${x.m.id}')">🎯 Practice the ${x.left.length}</button>`
          : `<button class="btn btn-sm btn-primary" type="button" onclick="CSPractice.open('${x.m.id}')">↻ ${kc ? "Take the check again" : "Run it again"}</button>`;
        return `<li class="pxr-row" data-id="${E(x.m.id)}"><div class="pxr-what"><b>Day ${x.d.day} · ${E(kc ? "Knowledge Check" : x.m.title)}</b>${pill}</div>
          <div class="pxr-n">${x.miss.length} missed on your last ${kc ? "attempt" : "run"}${got ? ` · <span class="pxr-ok">✓ ${got} now right in practice</span>` : ""}${x.due.length ? ` · <span class="pxr-look">🗓 ${x.due.length} ready for a second look</span>` : ""}</div>
          <div class="pxr-go">${lastReviewHtml(x.m, x.sim, x.prev, "📋 Review")}${go}</div></li>`; };
      // (one line on the page, which keeps to one screen: the list opens in a window over it, as the review and the lessons do)
      // (🗓 and the second looks ready: misses put right a day or more ago, for the 🎲 mixed review)
      const looks = rows.reduce((a, x) => a + x.due.length, 0), look = looks ? `🗓 ${looks} ready for a second look` : "";
      const sum = (!rows.length ? `✓ Nothing missed on your last attempts${notes.n ? ` · 📝 ${notes.n} note${notes.n === 1 ? "" : "s"}` : ""}`
        : n ? `${n} question${n === 1 ? "" : "s"} still to get right · ${rows.length} activit${rows.length === 1 ? "y" : "ies"}${look ? " · " + look : ""}`
        : look ? `✓ Every miss is now right in practice · ${look}` : "✓ Every miss is now right in practice: take them again to raise your scores") + (dsum ? " · " + dsum : "");
      return `<div class="pxr"><button type="button" class="pxr-strip" aria-haspopup="dialog" onclick="CSPractice.hub()"><b>🔁 Go over what you missed</b><span class="pxr-sum">${sum}</span><span class="pxr-open">Open <span aria-hidden="true">↗</span></span></button>
        <dialog class="px-rvw-dlg pxr-dlg" id="px-hub" aria-label="Go over what you missed" onclick="if(event.target === this) this.close()"><div class="px-rvw-h"><b>🔁 Go over what you missed <small>· ${sum}</small></b><button class="btn btn-sm px-rvw-x" type="button" onclick="this.closest('dialog').close()">✕ Close</button></div>
        <div class="pxr-b">${mixPool().length ? `<p class="pxr-mix"><button class="btn btn-sm btn-primary" type="button" onclick="CSPractice.mix(true)">🎲 Mixed review</button><span>${MIX_N} questions from the Knowledge Checks you've taken, across days, the ones still to get right first${nd ? ", then the 🤔 ones you weren't sure of" : ""}${looks ? ", then your 🗓 second looks" : ""}: each one you get right is ticked off here too.</span></p>` : ""}${notes.n ? `<p class="pxr-mix pxr-notes"><button class="btn btn-sm btn-ghost" type="button" onclick="CSPractice.notes()">📝 My notes (${notes.n})</button><span>What you wrote on the questions you missed, in your own words, with each question and its answer.</span></p>` : ""}${weakHtml}${doubtRow}${rows.length ? `<ol class="pxr-list">${rows.map(row).join("")}</ol>` : ""}${lessonsHtml([...lessons.values()], "📖 The lessons behind what's still to get right")}</div></dialog>${notes.html}</div>`;
    },
    // 🗓 How many second looks are ready across the checks taken (misses put right a day or more ago)
    looks(){ const S = window.state; return !S || S.isAdmin || !S.progress ? 0 : mixPool().reduce((a, c) => a + c.due.length, 0); },
    // 📝 A note saved (or, left empty, removed) from any note box: on the trainee's record at once, and every box for that
    // question on the page shows it (the review, the step, 📝 My notes)
    note(btn){
      const b = btn && btn.closest(".px-note-b"), S = window.state; if(!b || !S || S.isAdmin || !S.progress) return;
      const id = b.dataset.id, q = b.dataset.q, p = saved(id); if(!p || !q) return;
      const t = String((b.querySelector("textarea") || {}).value || "").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, NOTE_MAX);
      const notes = Object.assign({}, notesOf(id)); if(t) notes[q] = { t, at: new Date().toISOString() }; else delete notes[q];
      S.progress.practice = Object.assign({}, S.progress.practice, { [id]: Object.assign({}, p, { notes }) });
      if(typeof window.saveProgress === "function") window.saveProgress();
      document.querySelectorAll(".px-note-b").forEach((x) => { if(x.dataset.id === id && x.dataset.q === q){ const d = x.closest(".px-note"); if(d) d.outerHTML = noteHtml(id, q); } });
      if(window.toast) window.toast(t ? "📝 Note saved" : "📝 Note removed");
    },
    notes(){ const d = document.getElementById("px-notes"); if(d && !d.open) d.showModal(); },
    // (how many notes the trainee has written, across the activities: for a test, or a page that counts them)
    noteCount(){ return myNotes().n; },
    // 🧮 Number drills in their window: drills() picks up a round under way, or the drills; drills("") the drills; drills(kind | "any") a new round
    drills(k){
      const v = VIRT[DRILL], r = runs[DRILL];
      if(k === undefined){ if(!(v.sim && r && r.started && r.at < plan(v.sim, r).length)){ v.sim = null; runs[DRILL] = { at: 0, got: [], answered: false, input: null }; } return win(DRILL); }
      const open = KINDS.filter(kindOpen), x = open.find((y) => y.k === k);
      if(!x && !(k === "any" && open.length)){ v.sim = null; runs[DRILL] = { at: 0, got: [], answered: false, input: null }; return win(DRILL); }
      const two = x ? [x, x] : open.length === 1 ? [open[0], open[0]] : dice(rng(newSeed())).mix(open).slice(0, 2);
      v.kind = k; v.sim = { title: "🧮 Number drills", intro: "", scenarios: two.map((y) => drillCase(y.k, newSeed())) };
      runs[DRILL] = { at: 0, got: [], answered: false, input: null, started: true }; win(DRILL);
    },
    // 🎲 A mixed review in the window: mix() picks up one under way, or draws a new one; mix(true) always a new one
    mix(fresh){
      const v = VIRT[MIX], r = runs[MIX], h = typeof document !== "undefined" && document.getElementById("px-hub"); if(h && h.open) h.close();
      if(fresh || !(v.sim && r && r.started && r.at < plan(v.sim, r).length)){ v.sim = buildMix(); runs[MIX] = { at: 0, got: [], answered: false, input: null }; }
      win(MIX);
    },
    drillCase, kinds: () => KINDS.map((x) => ({ k: x.k, day: x.day, icon: x.icon, name: x.name, open: kindOpen(x) })),
    score: (id) => scoreOf(run(id)),
    reasons: REP,
    // Where a run is: the step index, how many steps, and the step itself (the checks play every sim with it).
    where(id){ const m = mod(id), r = run(id), all = plan(simOf(m), r); return { at: r.at, n: all.length, started: !!r.started, drill: !!r.drill, step: all[r.at] ? all[r.at].st : null }; }
  };
})();
