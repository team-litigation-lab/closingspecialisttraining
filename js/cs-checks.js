Object.assign(window.CS_PRACTICE, {
  "cs1-check": {
    title: "Day 1 Knowledge Check",
    intro: "Check what you learned today about liens, the people who hold them, and how to verify a lien balance.",
    scenarios: [
      {
        title: "Liens, Lien Holders & Lien Balance Verification",
        brief: ["Answer each question from today's lesson slides and the LV Guide."],
        steps: [
          { t: "choice", q: "In a personal injury case, what is a lien?", options: [
            { a: "A bill the client must pay out of pocket before the case settles", fb: "A lien isn't paid up front by the client. It is a claim on part of the settlement, paid from the settlement funds." },
            { a: "A legal claim on part of the settlement by a third party who is owed money, repaid before the client receives the rest", ok: true, fb: "Right. Liens make sure certain parties are repaid from the settlement funds before the injured person gets the rest." },
            { a: "The attorney's fee agreement with the client", fb: "The fee is separate. A lien is a third party's legal claim on part of the settlement." }
          ] },
          { t: "choice", q: "A third-party funding company paid one of John Doe's providers up front. What does it want reimbursed?", options: [
            { a: "What it paid that provider up front: it now holds the lien instead of the provider", ok: true, fb: "Right. The funding company steps into the provider's place and holds the lien for what it paid." },
            { a: "Cash advances it made to John Doe for rent and living costs", fb: "That's pre-settlement funding, an advance to the plaintiff. A third-party funder paid a provider." },
            { a: "Nothing: once the provider is paid, the lien is gone", fb: "The lien doesn't disappear. It moves to the funder, which holds it instead of the provider." }
          ] },
          { t: "choice", q: "John Doe took a pre-settlement funding advance. What happens if he loses the case?", options: [
            { a: "He must repay the advance from his own money", fb: "Pre-settlement funding is non-recourse: if the case is lost, the client owes nothing." },
            { a: "The firm repays it from its own funds", fb: "Neither the firm nor the client owes it on a loss. Repayment comes only from recovered funds." },
            { a: "He owes nothing, because it's non-recourse; repayment is required only if funds are recovered", ok: true, fb: "Right. The company is repaid only if the plaintiff wins or settles. Ask the client, check for funding agreements or notices, and contact the company." }
          ] },
          { t: "choice", q: "A PIP insurer paid $6,000.00 in medical bills. The case settles and the attorney negotiates the $6,000.00 down 50%, to $3,000.00. What is the $3,000.00 the result of?", options: [
            { a: "Subrogation", fb: "Subrogation is the insurer's right to seek repayment of the $6,000.00. Lowering what it accepts is a reduction." },
            { a: "A reduction: a negotiated decrease in what the lienholder accepts as repayment", ok: true, fb: "Right. Subrogation is the right to be repaid; a reduction is the negotiated decrease, so the client keeps more of the net recovery." },
            { a: "A waiver of the lien", fb: "The lien is still paid, just at a lower, agreed amount. That's a reduction." }
          ] },
          { t: "choice", q: "John Doe qualifies for Medicare, but he wasn't transported to the emergency room. Do you submit a subrogation claim?", options: [
            { a: "Yes: contact the Medicare hotline and submit it, whether or not he went to the ER", ok: true, fb: "Right. For a Medicare client, submit the subrogation claim regardless of whether they were transported to the ER." },
            { a: "No: without an ER visit, Medicare has nothing to recover", fb: "Medicare is the exception. The claim is submitted regardless of an ER visit." },
            { a: "Only if a hospital bill shows Medicare paid", fb: "Checking paid hospital bills is the health insurance step. For Medicare, submit the claim regardless." }
          ] },
          { t: "choice", q: "John Doe was treated at a VA facility. Whom do you call about a lien?", options: [
            { a: "The VA's national customer service line", fb: "Each VA facility has its own Revenue Office that handles third-party recoveries. Call that office." },
            { a: "John Doe's treating doctor at the VA", fb: "Recoveries go through the facility's Revenue Office, not the doctor." },
            { a: "The facility's Revenue Office: ask for the Third-Party Liability Unit, whether there's an active lien, and a copy of the lien or billing statement", ok: true, fb: "Right. The Revenue Office handles third-party recoveries: confirm any active lien or subrogation claim and get a copy of it." }
          ] },
          { t: "choice", q: "A provider's billing office verifies John Doe's balance over the phone. What do you do next?", options: [
            { a: "Send a confirmation letter or email to document the verified balance", ok: true, fb: "Right. A balance given by phone is confirmed in writing, for documentation." },
            { a: "Nothing more: a phone confirmation is enough", fb: "Get it in writing. A balance given by phone is followed by a confirmation letter or email." },
            { a: "Ask the client to confirm the balance with the provider", fb: "Verifying the balance is our job, and it is documented by a confirmation letter or email." }
          ] },
          { t: "choice", q: "Where in the CMS do you start the LV request letter?", options: [
            { a: "The Notes tab, using the Notes template", fb: "The Notes tab is where you log the request after it's sent. The letter is drafted from the Meds tab." },
            { a: "The Meds tab: Medical LOR & Lien Balance Verification, then the \"Lien BV v2 – Provider and Lien Holder (Date)\" template", ok: true, fb: "Right. Find the provider in the Meds tab, then pick the Lien BV v2 template in the Medical LOR & Lien Balance Verification section." },
            { a: "The Tasks tab, under the provider's name", fb: "The Tasks tab is for logging. The letter comes from the Lien BV template in the Meds tab." }
          ] },
          { t: "choice", q: "A Final Lien Ledger comes back for a lien that has been fully paid. What should its balance show?", options: [
            { a: "The original charges, so the history is clear", fb: "The ledger lists the charges, payments and adjustments, but the final balance on a satisfied lien is $0." },
            { a: "The amount of the last payment", fb: "The balance is what's still owed. Once the lien is fully paid, that's $0." },
            { a: "$0, showing the lien has been satisfied", ok: true, fb: "Right. Check the ledger for the client, provider, LDT, final balance and date signed, and make sure it's free of discrepancies." }
          ] },
          { t: "choice", q: "Two companies each claim a lien for the same set of John Doe's services. What do you do?", options: [
            { a: "Pay both so neither one complains", fb: "That's double payment. There can be only one valid lienholder for the same services." },
            { a: "Request each claimant's lien documentation (agreement, proof of assignment, filings), compare them, and verify the assignment with the original provider", ok: true, fb: "Right. A bill can be sold to more than one party. Make sure only the legitimate lienholder is paid." },
            { a: "Pay whichever claim arrived first", fb: "Arriving first doesn't make a claim valid. Check the documentation and confirm with the original provider." }
          ] }
        ]
      }
    ]
  },

  "cs2-check": {
    title: "Day 2 Knowledge Check",
    intro: "Check what you learned today about health insurance subrogation, ERISA plans and government plan liens.",
    scenarios: [
      {
        title: "Health Subrogation, ERISA & Government Plans",
        brief: ["Answer each question from today's lesson slides and guides."],
        steps: [
          { t: "choice", q: "John Doe pays for his own health insurance, not through an employer. What should you expect when you open the health insurance claim?", options: [
            { a: "There may be no subrogation claim, so he may owe the insurer nothing", ok: true, fb: "Right. A personal (non-employer) policy may have no subrogation claim. You'll be told when you open the claim, so don't be surprised if there's no lien." },
            { a: "An ERISA lien, since every health plan is ERISA", fb: "ERISA plans are employer-sponsored. A policy the client buys himself may carry no subrogation claim at all." },
            { a: "A Medicare lien", fb: "Medicare is a government program for people 65 and older and some younger people with disabilities, not a privately bought policy." }
          ] },
          { t: "choice", q: "The subrogation company says it needs the 1P/3P insurance information before it will proceed. What can you send instead?", options: [
            { a: "The defendant's claim number, since they asked", fb: "Avoid sharing the defendant's auto insurance details. A Lien Protection Letter answers this request." },
            { a: "A Lien Protection Letter, guaranteeing the lien will be settled when the case resolves", ok: true, fb: "Right. When a company requires 1P/3P information, a Lien Protection Letter assures it the lien will be paid at resolution." },
            { a: "An Abundance Letter", fb: "An Abundance Letter is for a paid claim missing from the lien. Here, send a Lien Protection Letter." }
          ] },
          { t: "choice", q: "A provider had John Doe's health insurance information and billed it correctly, but the claim isn't on the lien yet. What do you do?", options: [
            { a: "Send a Removal Request", fb: "A Removal Request takes an unrelated claim off the lien. This one just hasn't been processed yet." },
            { a: "Add the amount to the lien yourself", fb: "The plan updates its own lien. Give it time to process the claim, then request again." },
            { a: "Allow more time for the claim to process, and request the lien again after a month", ok: true, fb: "Right. If it was billed correctly, claims processing takes time. Request again after 1 month." }
          ] },
          { t: "choice", q: "Why is Medicare's lien letter so important to resolve before disbursing?", options: [
            { a: "If Medicare's lien isn't paid, it can claim up to three times the lien amount from any responsible party, including the law firm", ok: true, fb: "Right. Treble damages: the defendant's insurer, the client's insurer or the law firm can be held responsible." },
            { a: "Medicare charges a late fee of 10% a month", fb: "The risk named in the training is treble damages: up to three times the lien amount." },
            { a: "Medicare will cancel the client's coverage", fb: "The risk is treble damages, claimed from any responsible party, the law firm included." }
          ] },
          { t: "choice", q: "John Doe's case settles for $5,000.00 or less, and he's a Medicare member. What option might apply?", options: [
            { a: "Medicare waives its lien entirely", fb: "Medicare doesn't waive it. Under the fixed percentage option it accepts 25% of the settlement." },
            { a: "Medicare takes 50% of the lien amount", fb: "The fixed option is 25% of the settlement amount, not a share of the lien." },
            { a: "Medicare accepts 25% of the settlement, whatever the size of its lien", ok: true, fb: "Right. It's the fixed percentage option for settlements of $5,000 or less, though this situation is quite uncommon." }
          ] },
          { t: "choice", q: "John Doe has both PIP and health insurance. Which usually pays first?", options: [
            { a: "Health insurance, then PIP", fb: "It's the other way round: PIP usually pays first, and health insurance covers what's left after PIP is exhausted." },
            { a: "PIP pays first; health insurance may cover the remaining costs once PIP benefits are exhausted", ok: true, fb: "Right. Coordination of benefits makes sure neither policy pays more than the total medical expenses." },
            { a: "Both pay every bill in full", fb: "Coordination of benefits prevents that: neither policy pays more than the total medical expenses." }
          ] },
          { t: "choice", q: "The plan is self-funded ERISA. Can you lean on the Made Whole Doctrine to reduce the lien?", options: [
            { a: "No: Made Whole (and Common Fund) may not apply to ERISA liens; negotiation depends on the plan documents", ok: true, fb: "Right. Made Whole protects the client first under state law, but federal ERISA can override it." },
            { a: "Yes: Made Whole always protects the client first", fb: "Made Whole is a state law doctrine. It may not apply to a self-funded ERISA plan." },
            { a: "Yes, but only if the settlement is under $10,000.00", fb: "There is no such threshold. Made Whole may not apply to ERISA liens at all." }
          ] },
          { t: "choice", q: "The plan's letter never mentions ERISA. Can you treat the plan as non-ERISA?", options: [
            { a: "Yes: if it isn't mentioned, it isn't ERISA", fb: "That's a common pitfall. ERISA can still apply, so request the plan documents." },
            { a: "Yes, as long as the card shows a big insurer's logo", fb: "Logos like BCBS or UHC don't mean non-ERISA. Request the plan documents." },
            { a: "No: ERISA can still apply, so request the plan documents to confirm", ok: true, fb: "Right. An ERISA card can look like a standard HMO card. The plan documents (the SPD) settle it." }
          ] },
          { t: "choice", q: "John Doe asks whether his ERISA plan will agree to a reduction. What do you do?", options: [
            { a: "Tell him a reduction is likely so he isn't worried", fb: "Don't promise reductions or give ERISA opinions to clients. Escalate to the attorney." },
            { a: "Don't promise a reduction or share ERISA opinions; escalate to the attorney", ok: true, fb: "Right. ERISA's don'ts: promise reductions, apply state law arguments, negotiate without approval, or communicate ERISA opinions to clients." },
            { a: "Explain the state's Made Whole rule to him", fb: "State law arguments may not apply to ERISA, and ERISA opinions aren't shared with the client." }
          ] },
          { t: "choice", q: "Medicaid has paid for John Doe's accident care and the case is settling. What should you keep in mind?", options: [
            { a: "Medicaid's lien covers medical and lost wages", fb: "Medicaid liens are limited to medical expenses only." },
            { a: "Every state lets you negotiate a Medicaid lien the same way", fb: "Each state has its own Medicaid recovery process, and not all states allow negotiation." },
            { a: "Its lien is limited to medical expenses, the state's rules control any reduction, and the case isn't closed until the lien release is confirmed", ok: true, fb: "Right. Pay the final lien, get the lien release and satisfaction confirmation, and upload them to the case file and lien tracking system." }
          ] }
        ]
      }
    ]
  },

  "cs3-check": {
    title: "Day 3 Knowledge Check",
    intro: "Check what you learned today about lien negotiation, squaring bills and requesting reductions.",
    scenarios: [
      {
        title: "Lien Negotiation & Reductions",
        brief: ["Answer each question from today's lesson slides and Know Your Tools."],
        steps: [
          { t: "choice", q: "When does lien negotiation begin, and when must it be finished?", options: [
            { a: "Right after the settlement negotiations are finalized, and before the client's funds are disbursed", ok: true, fb: "Right. The goal is to reduce the liens legally and ethically, maximizing the client's net recovery, before any money goes out." },
            { a: "At intake, and before the demand is sent", fb: "At intake you identify the payors. Lien negotiation starts once the settlement is finalized." },
            { a: "After the client's net is disbursed", fb: "It must be completed before the client's funds are disbursed." }
          ] },
          { t: "choice", q: "How do you square a provider's bill with the PIP log?", options: [
            { a: "Charges + PIP payments = balance owed", fb: "PIP payments come off the charges, not on top of them." },
            { a: "Charges – PIP – other payments – adjustments = balance owed", ok: true, fb: "Right. Every bill is squared this way before it goes on the Net Sheet." },
            { a: "Use the charges as billed: PIP is handled separately", fb: "What PIP paid comes off the bill. Square it: charges – PIP – other payments – adjustments." }
          ] },
          { t: "choice", q: "A provider bills $3,000.00. The PIP log shows PIP paid $1,800.00, another payment of $200.00 was made, and there's a $100.00 adjustment. What's the balance owed?", options: [
            { a: "$1,200.00", fb: "That only takes off PIP. Subtract the other payment and the adjustment too: $3,000.00 – $1,800.00 – $200.00 – $100.00." },
            { a: "$3,000.00", fb: "That's the charges. Take off PIP, other payments and adjustments." },
            { a: "$900.00", ok: true, fb: "Right. $3,000.00 – $1,800.00 – $200.00 – $100.00 = $900.00." }
          ] },
          { t: "choice", q: "The provider's own ledger doesn't show a PIP payment that the PIP log does. Which do you trust?", options: [
            { a: "Square the bill with the PIP log: the provider's ledger can lag behind it", ok: true, fb: "Right. The PIP log shows what the carrier paid each provider, and when. Check every date: a bill can be out of date." },
            { a: "The provider's ledger: it's the provider's bill", fb: "The provider's ledger can lag behind the PIP log. Square the bill with the PIP log." },
            { a: "Neither: leave the bill off the Net Sheet", fb: "Every bill goes on the Net Sheet, squared with the PIP log." }
          ] },
          { t: "choice", q: "What goes on the initial Net Sheet?", options: [
            { a: "Only the medical bills", fb: "The Net Sheet runs from the settlement down to the net: settlement, fees, expenses, medical bills and liens." },
            { a: "The settlement and the client's net only", fb: "It shows every line between them: fees, expenses, medical bills and liens." },
            { a: "The settlement, the fee, the expenses, the medical bills and the liens, down to the total net settlement", ok: true, fb: "Right. Draft it up to the point where you send the Reduction Requests, then ✓ Check initial sheet." }
          ] },
          { t: "choice", q: "As the case nears settlement, what do you pull together to help the attorney prepare for negotiation?", options: [
            { a: "Only the settlement release", fb: "Negotiation prep needs the records and the figures: medical records, billing summaries, any hardship letter and a preliminary disbursement sheet." },
            { a: "Medical records, billing summaries, any hardship letter from the client, and a preliminary disbursement sheet", ok: true, fb: "Right. That's step 4 of 8, Prepare for Negotiation: show how much remains for the client after deductions." },
            { a: "The demand letter and the police report", fb: "Those build the claim. For lien negotiation, gather the records, billing summaries, hardship letter and preliminary disbursement sheet." }
          ] },
          { t: "choice", q: "How do you work out your maximum offer on a provider's bill?", options: [
            { a: "Compare the final bill to the standard pricing for that treatment, which can vary by state", ok: true, fb: "Right. Identify the final bill or lien and compare it to standard pricing: that sets your maximum offer." },
            { a: "Offer whatever the client says they can afford", fb: "The maximum offer comes from comparing the final bill to standard pricing for the treatment." },
            { a: "Always offer half the bill", fb: "There's no fixed percentage. Compare the final bill to the standard pricing for that treatment." }
          ] },
          { t: "choice", q: "Why are Letter of Protection (LOP) prices usually higher than cash prices?", options: [
            { a: "LOP providers give better care", fb: "The care is the same. LOP prices are higher because of payment risk and the reductions providers expect." },
            { a: "LOP prices are set by state law", fb: "LOP prices are not regulated and vary widely by provider and region." },
            { a: "Delayed payment risk, a higher default rate, and expected attorney negotiations: providers build in a margin for reductions", ok: true, fb: "Right. That margin is part of why a reduction request on an LOP bill is reasonable." }
          ] },
          { t: "choice", q: "John Doe's medical bills are lien-free. Should you still ask for reductions?", options: [
            { a: "No: without a lien, there's nothing to negotiate", fb: "Even lien-free bills are worth negotiating, so the client keeps more of the settlement." },
            { a: "Yes: it's still wise to negotiate them lower and settle them from the total settlement", ok: true, fb: "Right. The goal is a higher net for the client, and no debt collector calls after the case closes." },
            { a: "Only if the bills are higher than the settlement", fb: "Negotiate them whatever their size: every reduction increases the client's net." }
          ] },
          { t: "choice", q: "Every payment has been made. What does close-out (step 8 of 8) require?", options: [
            { a: "Shred the payoff letters: the case is over", fb: "Keep them. A final copy of the disbursement sheet, payoff letters and receipts is saved for audit or future reference." },
            { a: "Nothing: paying the liens closes the case", fb: "Close-out means confirming every lien is resolved and the documentation is complete." },
            { a: "Confirm every lien is resolved, and save the final disbursement sheet, payoff letters and receipts in the case file", ok: true, fb: "Right. The file is kept complete for audit or future reference." }
          ] }
        ]
      }
    ]
  },

  "cs4-check": {
    title: "Day 4 Knowledge Check",
    intro: "Check what you learned today about the post-settlement process, the kinds of liens, the settlement release, the Net Sheet and the closing statement.",
    scenarios: [
      {
        title: "Settlement Negotiation",
        brief: ["Answer each question from today's lesson slides and Digital Handouts."],
        steps: [
          { t: "choice", q: "An ERISA plan's reimbursement clause gives it a claim on John Doe's settlement. What kind of lien is that?", options: [
            { a: "Statutory: created by a law", fb: "Statutory liens come from a law (Medicare, Medicaid, child support, workers' comp). A plan's clause is contractual." },
            { a: "Contractual: created by a policy, plan or agreement", ok: true, fb: "Right. For a contractual lien, the plan's or agreement's terms decide, so get the plan document." },
            { a: "Medical provider: created by a Letter of Protection", fb: "A medical provider lien comes from an LOP or a provider-lien statute. A plan's reimbursement clause is contractual." }
          ] },
          { t: "choice", q: "What does a statutory lien mean legally?", options: [
            { a: "The law sets the amount, caps, notice and priority, and some payors can hold the firm liable if it disburses too early", ok: true, fb: "Right. Medicare, Medicaid, child support and workers' comp are statutory: the law decides." },
            { a: "It can be ignored until the client agrees to pay it", fb: "A statutory lien is set by law, and some payors can hold the firm liable for disbursing too early." },
            { a: "Its terms are whatever the plan document says", fb: "That's a contractual lien. A statutory lien's terms come from the law." }
          ] },
          { t: "choice", q: "John Doe's chiropractor treated him under a Letter of Protection. What does that LOP mean for the firm?", options: [
            { a: "Nothing: the client deals with the chiropractor directly", fb: "An LOP is a promise to pay from the settlement, and the firm must protect known third-party claims." },
            { a: "The chiropractor is paid only if there's money left after the client's net", fb: "Liens are paid from the settlement before the client receives the rest." },
            { a: "It's a promise to pay from the settlement, and the firm must protect known third-party claims", ok: true, fb: "Right. It's a medical provider lien, created by the LOP (or a state provider-lien statute)." }
          ] },
          { t: "choice", q: "A child support lien is served on the insurer just before disbursement. What do you do?", options: [
            { a: "Disburse anyway: it arrived too late", fb: "Past-due child support is a statutory lien that can attach to the settlement. Hold the amount in trust." },
            { a: "Hold the amount in trust and get the child support agency's written payoff", ok: true, fb: "Right. It can be served through automated claim matching, sometimes just before disbursement." },
            { a: "Ask the client whether they want to pay it", fb: "It isn't optional. Hold the amount and get the agency's written payoff." }
          ] },
          { t: "choice", q: "Compared with a simple case, what does a case with third-party liens, child support and extensive treatment add to the documents?", options: [
            { a: "Nothing: every case needs the same documents", fb: "A complex case adds lien notices, itemizations and final demands, the agency's payoff, complete records and a lien log." },
            { a: "Only a second copy of the release", fb: "It adds each lienholder's notices, itemizations and final demands, the child support payoff, complete bills and records, and a lien log." },
            { a: "Each lienholder's notices, itemizations and final demands, the child support agency's written payoff, complete bills and records with unrelated charges flagged, and a lien log", ok: true, fb: "Right. A simple case needs the signed release, itemized bills squared with the PIP log and EOBs, written payoffs, the Net Sheet and the signed Closing Statement." }
          ] },
          { t: "choice", q: "Which of these do providers weigh when deciding on a reduction?", options: [
            { a: "The settlement amount and any policy limit, the total of all liens, what PIP or insurance already paid, client hardship and a prompt lump-sum payment", ok: true, fb: "Right. Back each with documentation: proof of the settlement, a lien summary with the pro-rata math, a flagged ledger and a hardship letter." },
            { a: "How long the firm has worked with them", fb: "Providers weigh the settlement, the total liens, what's already been paid, hardship and prompt payment." },
            { a: "Whether the client was polite during treatment", fb: "The factors are financial: the settlement, the liens against it, prior payments, hardship and prompt payment." }
          ] },
          { t: "choice", q: "You want to send John Doe's hardship letter with a reduction request. What do you need first?", options: [
            { a: "Nothing: it's part of the file", fb: "A hardship letter is sent with the client's consent." },
            { a: "The provider's permission", fb: "It's the client's information. Send it only with the client's consent." },
            { a: "John Doe's consent", ok: true, fb: "Right. A hardship letter is persuasive documentation, sent with the client's consent." }
          ] },
          { t: "choice", q: "What does the carrier usually need before it issues the settlement check?", options: [
            { a: "The Closing Statement signed by the client", fb: "The Closing Statement is for the client. The carrier needs the signed release and the firm's W-9." },
            { a: "The signed release and the firm's W-9", ok: true, fb: "Right. Send the signed release and W-9 to the carrier so the check can issue." },
            { a: "Every provider's final payoff letter", fb: "Payoffs are for the disbursement. The carrier needs the signed release and the W-9." }
          ] },
          { t: "choice", q: "Should the client see the Net Sheet before the lien negotiations are final?", options: [
            { a: "Never: only after every reduction is agreed", fb: "An estimate, clearly labeled, can be shared before, so the client and attorney can weigh the offer." },
            { a: "Yes, as the final figures", fb: "Before negotiations end, it's only an estimate. The final Net Sheet comes once every reduction is agreed in writing." },
            { a: "As a clearly labeled estimate before; the final Net Sheet only once every reduction is agreed in writing", ok: true, fb: "Right. The final figures are the ones that go on the Closing Statement." }
          ] },
          { t: "choice", q: "John Doe is hesitating over the offer. Which of these crosses the ethical line?", options: [
            { a: "Explaining the numbers, the risks and the attorney's recommendation", fb: "That's fine. Pressure, threats, rushing the client to sign or holding funds cross the line." },
            { a: "Holding his funds until he agrees to sign", ok: true, fb: "Right. Never hold funds to force a decision: under ABA Model Rule 1.2(a), whether to settle is the client's decision." },
            { a: "Telling him the attorney will discuss the offer with him", fb: "That's within your role. The line is pressure, threats, rushing or holding funds to force a decision." }
          ] }
        ]
      }
    ]
  },

  "cs5-check": {
    title: "Day 5 Knowledge Check",
    intro: "Check what you learned today about the live demo: the Reduction Request, the Final Net Sheet, the Closing Statement and their naming conventions.",
    scenarios: [
      {
        title: "Closing & the Settlement Demo",
        brief: ["Answer each question from the Demo Guide and today's case work. Client: John Doe."],
        steps: [
          { t: "choice", q: "Your file has an out-of-date bill for one of John Doe's providers. What do you do before you send the Reduction Request?", options: [
            { a: "Request the updated bill and payoff, so the provider sends the corrected bill", ok: true, fb: "Right. Request updated bills and payoffs wherever the file is out of date, then work from the corrected figures." },
            { a: "Use the old bill: the reduction will cover any difference", fb: "A reduction worked from an out-of-date bill is wrong from the start. Request the updated bill first." },
            { a: "Estimate the new balance yourself", fb: "Don't estimate. Request the updated bill and payoff from the provider." }
          ] },
          { t: "choice", q: "How do you name the Reduction Request file for Medview Inc.?", options: [
            { a: "Medview Inc. - Reduction Request - DOE, JOHN", fb: "The format is MED - Provider's name - Reduction Request (your first name only)." },
            { a: "MED - Medview Inc. - Reduction Request (your first name)", ok: true, fb: "Right. MED - Provider's name - Reduction Request, with your first name only in brackets." },
            { a: "MED - Medview Inc. - Lien Balance Verification (your first name)", fb: "That's the LV request's name. A reduction request is MED - Provider's name - Reduction Request (your first name)." }
          ] },
          { t: "choice", q: "What subject line goes on the Reduction Request email?", options: [
            { a: "John Doe - Medview Inc. - Request for Lien Verification", fb: "That's the LV subject line. The reduction request uses Type of Request | LAST NAME, FIRST NAME." },
            { a: "DOE, JOHN - Closing Statement and Settlement Release Form/s", fb: "That's the Closing Statement email. The reduction request is Billing Reduction Request | DOE, JOHN." },
            { a: "Billing Reduction Request | DOE, JOHN", ok: true, fb: "Right. Type of Request | LAST NAME, FIRST NAME of the client." }
          ] },
          { t: "choice", q: "In the Reduction Request email to the provider, how do you identify the client?", options: [
            { a: "By the client's last name, first name and date of loss (DOL)", ok: true, fb: "Right. The template thanks the provider for the care given to the client, LAST NAME, FIRST NAME - DOL mm/dd/yyyy, then asks for help reducing the bill." },
            { a: "By the claim number only", fb: "The template names the client, LAST NAME, FIRST NAME, and gives the DOL." },
            { a: "You don't: the attachment has the details", fb: "The email itself names the client and the DOL, so the provider can find the account." }
          ] },
          { t: "choice", q: "How do you sign the Reduction Request email?", options: [
            { a: "With your first name only", fb: "Use the full signature: your complete name, Closing Specialist, your work email and the office phone number." },
            { a: "With your complete name, Closing Specialist, your work email and the office phone number", ok: true, fb: "Right. That's the Demo Guide's signature block." },
            { a: "With the attorney's name", fb: "You sign as yourself, the Closing Specialist, with your work email and the office phone number." }
          ] },
          { t: "choice", q: "A provider can't be easily identified from the file. Where do you look?", options: [
            { a: "Ask the client to find out", fb: "Look it up yourself: Google search, or the NPI lookup sites (npino.com or npidb.org)." },
            { a: "Leave the provider off the Net Sheet", fb: "Every provider belongs on the Net Sheet. Identify it with Google or an NPI lookup." },
            { a: "Google search, or a National Provider Identifier (NPI) lookup site such as npino.com or npidb.org", ok: true, fb: "Right. The Demo Guide points to these for providers that aren't easily identifiable." }
          ] },
          { t: "choice", q: "What goes into the Final Net Sheet?", options: [
            { a: "The corrected bills, the updated payoffs and each agreed reduction", ok: true, fb: "Right. Then ✓ Check final sheet: your Closing Statement must match it exactly." },
            { a: "The same figures as the initial Net Sheet", fb: "The final sheet replaces them with the corrected bills, updated payoffs and agreed reductions." },
            { a: "The reductions you asked for, before the providers reply", fb: "Only agreed reductions go on the final sheet, with the corrected bills and updated payoffs." }
          ] },
          { t: "choice", q: "How do you name the Closing Statement file?", options: [
            { a: "MED - John Doe - Closing Statement (your first name)", fb: "The MED prefix is for provider documents. It's Client's Name – Closing Statement (your name)." },
            { a: "John Doe – Closing Statement (your name)", ok: true, fb: "Right. Client's Name – Closing Statement (your name)." },
            { a: "Closing Statement | DOE, JOHN", fb: "That reads like a subject line. The file is Client's Name – Closing Statement (your name)." }
          ] },
          { t: "choice", q: "John Doe's case settled on both the BI and UM claims. How do you name the release forms?", options: [
            { a: "One file: John Doe – Settlement Release Forms", fb: "Name each form by its type, one per settlement." },
            { a: "John Doe – Settlement Release Form 1 and Form 2", fb: "Name them by type, BI and UM, not by number." },
            { a: "John Doe – Settlement Release Form BI, and John Doe – Settlement Release Form UM", ok: true, fb: "Right. With two types of settlement, each Settlement Release Form is named by its type." }
          ] },
          { t: "choice", q: "What subject line goes on the email sending John Doe his Closing Statement and releases, and what does it ask him to do?", options: [
            { a: "DOE, JOHN - Closing Statement and Settlement Release Form/s, asking him to review, sign and return the documents", ok: true, fb: "Right. LAST NAME, FIRST NAME - Closing Statement and Settlement Release Form/s. The template congratulates him and asks him to review, sign and return them." },
            { a: "Billing Reduction Request | DOE, JOHN, asking him to call the providers", fb: "That's the reduction request subject line. The client's email asks him to review, sign and return the documents." },
            { a: "Your Settlement Check, telling him his funds are on the way", fb: "The subject is DOE, JOHN - Closing Statement and Settlement Release Form/s, and it asks for his review and signature." }
          ] }
        ]
      }
    ]
  }
});
