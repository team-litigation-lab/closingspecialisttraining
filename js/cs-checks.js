Object.assign(window.CS_PRACTICE, {
  "cs1-check": {
    title: "Day 1 Knowledge Check",
    intro: "Check what you learned today about liens, the people who hold them, and how to verify a lien balance.",
    scenarios: [
      {
        title: "Knowledge questions",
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
          ] },
          { t: "choice", q: "What is the ideal completion time for your recorded LV demo?", options: [
            { a: "90 minutes", fb: "The ideal is 45 minutes. Going beyond it is a significant deduction under Time Management & Efficiency." },
            { a: "45 minutes", ok: true, fb: "Right. Going beyond 45 minutes is a significant deduction under Time Management & Efficiency." },
            { a: "There is no time limit, as long as it's accurate", fb: "Time Management & Efficiency is a demo metric: the ideal is 45 minutes." }
          ] },
          { t: "choice", q: "You send an LV request to Brightwater Physical Therapy on 11/26/2026. How do you name the file?", options: [
            { a: "MED - Brightwater Physical Therapy - Lien Balance Verification 11.26.2026 (your first name)", ok: true, fb: "Right. MED – Lien Holder (Provider) – Lien Balance Verification mm.dd.yyyy (your first name)." },
            { a: "John Doe - Brightwater Physical Therapy - Request for Lien Verification", fb: "That's the email subject line. The file is MED – Lien Holder (Provider) – Lien Balance Verification mm.dd.yyyy (your first name)." },
            { a: "MED - Brightwater Physical Therapy - Reduction Request (your first name)", fb: "That's a reduction request. The LV file is MED – Provider – Lien Balance Verification mm.dd.yyyy (your first name)." }
          ] },
          { t: "choice", q: "The lien holder is an NPIM provider, Coastal Pain Center, and the treating doctor is Dr. Reyes. What changes in the LV file name?", options: [
            { a: "Nothing: the doctor's name never goes in the file name", fb: "For an NPIM provider, the doctor's name goes after the provider's name." },
            { a: "The doctor's name replaces the provider's name", fb: "Keep the provider's name. The doctor's name is added after it." },
            { a: "Put the doctor's name after the provider's name: MED - Coastal Pain Center(NPIM Dr. Reyes) - Lien Balance Verification …", ok: true, fb: "Right. The LV Guide's example: MED - RDG(NPIM Dr. Fabito) - Lien Balance Verification 08.17.2022 (jane)." }
          ] },
          { t: "choice", q: "What subject line goes on the LV request email for John Doe's balance with Brightwater Physical Therapy?", options: [
            { a: "Billing Reduction Request | DOE, JOHN", fb: "That's the reduction request. The LV subject is Name of the client - Name of the lien holder - Request for Lien Verification." },
            { a: "John Doe - Brightwater Physical Therapy - Request for Lien Verification", ok: true, fb: "Right. Name of the client - Name of the lien holder (medical provider) - Request for Lien Verification." },
            { a: "MED - Brightwater Physical Therapy - Lien Balance Verification", fb: "That's the start of the file name. The subject line is Client - Lien holder - Request for Lien Verification." }
          ] },
          { t: "choice", q: "John Doe's MRI bill comes back from Harbor Medical Funding, LLC, not the imaging center. Why?", options: [
            { a: "The imaging center sold its invoice, so the funder now holds the right to be repaid", ok: true, fb: "Right. When providers sell their invoices, the right to reimbursement moves to a third party, often a lienholder or medical finance company." },
            { a: "The funder is a collections agency, so the bill can be ignored", fb: "A funder that bought the invoice holds a real lien. Verify it like any other." },
            { a: "It's a mistake: only the treating provider can hold a lien", fb: "Third-party lien funders can hold the lien instead of the provider. Verify the assignment." }
          ] },
          { t: "choice", q: "John Doe had another attorney before the firm took his case. What can that prior attorney claim from the settlement?", options: [
            { a: "Nothing: once he leaves the case, he has no claim", fb: "A prior attorney can hold a lien for work done before withdrawal or substitution." },
            { a: "The full fee as if he had settled the case", fb: "The claim is for the legal work he performed before he withdrew or was substituted." },
            { a: "Costs for the legal work performed before his withdrawal or substitution", ok: true, fb: "Right. Ask in the case audit whether there was a prior attorney on the case." }
          ] },
          { t: "choice", q: "John Doe owes past-due child support. Can the child support agency claim part of his injury settlement?", options: [
            { a: "No: child support only comes from wages", fb: "Past-due child support can attach to any legal settlement." },
            { a: "Yes: past-due child support can attach to any legal settlement", ok: true, fb: "Right. That's why the case audit asks whether the client owes child support." },
            { a: "Only if the client agrees in writing", fb: "The client's agreement isn't needed. Past-due child support can attach to the settlement." }
          ] },
          { t: "choice", q: "A provider has sent John Doe's lien to a collections agency. What do you ask the agency for?", options: [
            { a: "Nothing: deal only with the original provider", fb: "Contact the collections agency that now holds the account, ask for the balance, and get it in writing." },
            { a: "A payment plan for the client", fb: "Your job is to verify the balance: ask for it, and for an email or fax confirmation showing it." },
            { a: "John Doe's balance, and an email or fax confirmation that clearly shows it", ok: true, fb: "Right. A balance from a collections agency is confirmed in writing, like any other." }
          ] },
          { t: "choice", q: "Step 1 of an LV request is to gather the relevant information. What do you gather?", options: [
            { a: "The client's full name, claim number, date of birth and case number; the lien holder's name; the dates of service and the total claimed", ok: true, fb: "Right. The lienholder needs these details to find the account and process the verification." },
            { a: "Only the client's name and the provider's phone number", fb: "The request needs the client's details, the lien holder and the service details: dates and the total claimed." },
            { a: "The settlement amount and the attorney's fee", fb: "Those are for the Net Sheet. The LV request needs client, lien holder and service details." }
          ] },
          { t: "choice", q: "What is ChartSwap used for in lien work?", options: [
            { a: "Filing a lien with the court", fb: "ChartSwap is a records exchange, not a court filing system." },
            { a: "A secure, HIPAA-compliant platform where providers upload bills and lien documents and the firm downloads them for verification", ok: true, fb: "Right. It streamlines records requests and the exchange of lien-related documents." },
            { a: "Paying providers their final balance", fb: "ChartSwap exchanges records, bills and lien documents. It doesn't pay anyone." }
          ] }
        ]
      },
      {
        title: "Process questions",
        brief: ["Put the day's workflow in order, and pick the next step."],
        steps: [
          { t: "order", proc: true, q: "Put the five steps of a Lien Balance Verification request in order.", items: [
            "Gather the client, lien holder and service details",
            "Draft the formal, concise LV request letter",
            "Send it by certified mail, email or fax, keeping a record",
            "Review the response against your own records",
            "Negotiate any discrepancy with the lien holder"
          ] },
          { t: "order", proc: true, q: "Put the CMS steps for an LV request in order.", items: [
            "Open the Meds tab and find the provider",
            "Go to the Medical LOR & Lien Balance Verification section",
            "Select the Lien BV v2 – Provider and Lien Holder (Date) template",
            "Save the letter in the CMS or Drive under the LV naming convention",
            "Log it with the Notes tab and Tasks tab templates"
          ] },
          { t: "choice", proc: true, q: "John Doe has health insurance, went to the ER, and his hospital bill shows the insurer paid part of it. What do you do next?", options: [
            { a: "Wait for the final subrogation lien letter to arrive", fb: "Nothing arrives until a claim is opened. Call the insurer first, then file the claim." },
            { a: "Call the health insurer and check whether it handles the subrogation itself", ok: true, fb: "Right. Then file the subrogation claim, and later get the final subrogation lien letter." },
            { a: "Skip it: the hospital has been paid, so there's no lien", fb: "Paid hospital bills are exactly what the insurer wants back. Call it about subrogation." }
          ] },
          { t: "choice", proc: true, q: "Riverside Orthopedics replies to your LV request with a balance of $2,450.00. Your records show a $300.00 payment it hasn't credited. What do you do next?", options: [
            { a: "Raise the discrepancy with the lien holder and resolve it before the balance is used", ok: true, fb: "Right. Step 5: if there are discrepancies, negotiate with the lien holder to resolve them." },
            { a: "Accept $2,450.00: the lien holder's figure wins", fb: "Review the response against your records. A missed payment is a discrepancy to resolve." },
            { a: "Use $2,150.00 without telling the lien holder", fb: "Resolve it with the lien holder and get the corrected balance in writing." }
          ] },
          { t: "choice", proc: true, q: "You've sent the LV request and saved the letter. What do you do next?", options: [
            { a: "Nothing until the lien holder replies", fb: "Log it now, so the file and the tracker show the request went out." },
            { a: "Email the client a copy of the request", fb: "The request is logged in the CMS and the tracker, not sent to the client." },
            { a: "Log it with the Notes and Tasks templates, and update the balance verification tracker", ok: true, fb: "Right. Precise, accurate notes make later tracking easier, especially if a balance changes." }
          ] }
        ]
      }
    ]
  },

  "cs2-check": {
    title: "Day 2 Knowledge Check",
    intro: "Check what you learned today about health insurance subrogation, Medicare, Medicaid, PIP and the lien workflow.",
    scenarios: [
      {
        title: "Knowledge questions",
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
            { a: "If Medicare's lien isn't paid, it can recover a multiple of the lien amount from any responsible party, including the law firm", ok: true, fb: "Right. The defendant's insurer, the client's insurer or the law firm can be held responsible. The slide calls it treble damages; the federal statute itself provides double damages." },
            { a: "Medicare charges a late fee of 10% a month", fb: "The risk is multiple damages (the slide says up to three times, the statute double) claimed from any responsible party." },
            { a: "Medicare will cancel the client's coverage", fb: "The risk is multiple damages, claimed from any responsible party, the law firm included." }
          ] },
          { t: "choice", q: "John Doe's case settles for $5,000.00, and he's a Medicare member. What option might apply?", options: [
            { a: "Medicare waives its lien entirely", fb: "Medicare doesn't waive it. Under the Fixed Percentage Option it accepts 25% of the settlement." },
            { a: "Medicare takes 50% of the lien amount", fb: "The fixed option is 25% of the settlement amount, not a share of the lien." },
            { a: "Medicare accepts 25% of the settlement, whatever the size of its lien", ok: true, fb: "Right. It's the Fixed Percentage Option for small physical-trauma settlements: the slide says $5,000.00 or less, and since 10/02/2023 the ceiling is $10,000.00. It's quite uncommon." }
          ] },
          { t: "choice", q: "John Doe has both PIP and health insurance. Which usually pays first?", options: [
            { a: "Health insurance, then PIP", fb: "It's the other way round: PIP usually pays first, and health insurance covers what's left after PIP is exhausted." },
            { a: "PIP pays first; health insurance may cover the remaining costs once PIP benefits are exhausted", ok: true, fb: "Right. Coordination of benefits makes sure neither policy pays more than the total medical expenses." },
            { a: "Both pay every bill in full", fb: "Coordination of benefits prevents that: neither policy pays more than the total medical expenses." }
          ] },
          { t: "choice", q: "Medicaid has paid for John Doe's accident care and the case is settling. What should you keep in mind?", options: [
            { a: "Medicaid's lien covers medical and lost wages", fb: "Medicaid liens are limited to medical expenses only." },
            { a: "Every state lets you negotiate a Medicaid lien the same way", fb: "Each state has its own Medicaid recovery process, and not all states allow negotiation." },
            { a: "Its lien is limited to medical expenses, the state's rules control any reduction, and the case isn't closed until the lien release is confirmed", ok: true, fb: "Right. Pay the final lien, get the lien release and satisfaction confirmation, and upload them to the case file and lien tracking system." }
          ] },
          { t: "choice", who: "Notice", line: "Notice of Lien · State Department of Community Health (Medicaid) · Recipient: John Doe", q: "Whose rules govern this lien?", options: [
            { a: "The state's Medicaid recovery statute and process", ok: true, fb: "Right. Medicaid is state-administered: its lien and any reduction follow the state's statute, and not every state allows negotiation." },
            { a: "ERISA: it's a health plan", fb: "Medicaid is a government program, not an ERISA plan." },
            { a: "The treating provider's billing policy", fb: "This is Medicaid's own lien, under state law." }
          ] },
          { t: "choice", who: "Letter", line: "Benefits Coordination & Recovery Center · Conditional Payment Letter · Medicare beneficiary: John Doe", q: "What does this letter mean for the settlement?", options: [
            { a: "Medicare has paid conditionally and must be repaid: review it for unrelated services, and get the final demand before disbursing", ok: true, fb: "Right. Under the Medicare Secondary Payer statute, Medicare pays conditionally when another party is liable, then recovers from the settlement." },
            { a: "It's a courtesy notice: disburse and let Medicare bill the client", fb: "Medicare's claim follows the settlement funds. It has to be resolved before money goes out." },
            { a: "Treat it like an ERISA plan and negotiate under the plan's terms", fb: "Medicare follows its own federal recovery rules, not an ERISA plan's terms." }
          ] },
          { t: "choice", q: "A Notice of Lien arrives from John Doe's health insurer. What is it telling the firm?", options: [
            { a: "That the insurer has denied his accident claims", fb: "It says the opposite: the insurer may have paid accident-related claims and expects to be repaid." },
            { a: "That the insurer may have paid claims tied to the accident, and expects reimbursement when the case concludes", ok: true, fb: "Right. The plan waits for the firm to reimburse it from the settlement when the case resolves." },
            { a: "That John Doe must pay the insurer now, before the case settles", fb: "Repayment comes from the settlement at the end of the case, not from the client up front." }
          ] },
          { t: "choice", q: "Why do you avoid giving the defendant's auto insurance details to John Doe's health insurer?", options: [
            { a: "So the insurer doesn't notify the defendant about the health insurance, which could lead to a lien on the file", ok: true, fb: "Right. If the subrogation department insists on it, decide whether to release it; a Lien Protection Letter can stand in." },
            { a: "Because the health insurer already has them", fb: "It doesn't, and you keep it that way: sharing them can lead the insurer to notify the defendant." },
            { a: "Because sharing insurance details is illegal", fb: "It isn't illegal. It's avoided so the insurer doesn't go to the defendant, which can put a lien on the file." }
          ] },
          { t: "choice", q: "John Doe is a Medicare member. How do you open Medicare subrogation?", options: [
            { a: "Wait until the case settles, then call Medicare", fb: "Medicare subrogation is opened as soon as the case is set up, whether or not he was treated under Medicare." },
            { a: "Ask the treating hospital to notify Medicare", fb: "The firm opens it: send the LOR and HIPAA to the BCRC, or open a claim in the Medicare portal." },
            { a: "Send a Letter of Representation and HIPAA to Medicare's Benefits Coordination & Recovery Center, or open a claim in the Medicare portal", ok: true, fb: "Right. Do it as soon as the case is set up: Medicare clients are the exception to waiting for paid bills." }
          ] },
          { t: "choice", q: "John Doe's case has settled and you've requested Medicare's final lien. What will Medicare ask you to complete?", options: [
            { a: "A new Letter of Representation", fb: "The LOR opened the claim. At settlement, Medicare asks for the Settlement Detail Document." },
            { a: "The Settlement Detail Document, so it can work out what it's owed and whether the case qualifies for a reduction", ok: true, fb: "Right. The settlement details (gross amount, fees and costs) drive Medicare's final demand." },
            { a: "An Abundance Letter", fb: "An Abundance Letter is for a paid claim missing from a lien. Medicare's final demand needs the Settlement Detail Document." }
          ] }
        ]
      },
      {
        title: "Process questions",
        brief: ["Put the day's workflows in order, and pick the next step."],
        steps: [
          { t: "order", proc: true, q: "Put Medicare's lien workflow in order.", items: [
            "Identify Medicare involvement: age 65+, SSDI, ESRD or ALS",
            "Report the injury claim to the BCRC with the accident and client details",
            "Review the Conditional Payment Letter for unrelated services",
            "Dispute unrelated charges with records or physician letters",
            "Receive the Final Demand Letter with the amount owed",
            "Pay, get proof of satisfaction, and upload it to the case file"
          ] },
          { t: "order", proc: true, q: "Put the Medicaid lien steps in order.", items: [
            "Notify the State Medicaid Recovery Unit with the accident, attorney and claim details",
            "Request the statutory lien calculation",
            "Apply the state's own reduction rules",
            "Negotiate, if the state allows it",
            "Pay the agency and get the lien release and satisfaction confirmation"
          ] },
          { t: "choice", proc: true, q: "You sent the Letter of Subrogation, the signed HIPAA and the HI card 20 days ago. What do you do next?", options: [
            { a: "Request the final lien", fb: "The final lien comes when the case moves to settlement. First confirm the letter was received." },
            { a: "Verify with the subrogation company that the letter was received and a case was set up", ok: true, fb: "Right. Confirm receipt within 15 to 30 days. The initial lien typically takes 30 days." },
            { a: "Send the same letter again by fax", fb: "Don't resend blindly. Call to confirm it was received and a case was set up." }
          ] },
          { t: "choice", proc: true, q: "John Doe's case moves to settlement. The health plan's initial lien is in the file. What do you do next?", options: [
            { a: "Request the final lien (some companies want the settlement information first), and update the disbursement sheet", ok: true, fb: "Right. Never issue settlement proceeds without the final payoff letter." },
            { a: "Pay the initial lien amount", fb: "The initial lien can change. Request the final lien before anything is paid." },
            { a: "Close the subrogation claim: the plan was notified", fb: "The claim stays open until the final lien is paid. Request the final lien now." }
          ] },
          { t: "choice", proc: true, q: "An ERISA plan's adjuster turns down your reduction request on a phone call. What is the next step in the escalation flow?", options: [
            { a: "Tell John Doe the plan won't budge", fb: "Don't share ERISA opinions with the client. Follow the escalation flow: supervisor review comes next." },
            { a: "Ask for a supervisor review", ok: true, fb: "Right. Phone call to the adjuster, then supervisor review, then a written justification, then attorney escalation." },
            { a: "Go straight to the attorney", fb: "The attorney is the last step. After the adjuster's no, ask for a supervisor review, then send a written justification." }
          ] }
        ]
      }
    ]
  },

  "cs3-check": {
    title: "Day 4 Knowledge Check",
    intro: "Check what you learned today about lien negotiation, squaring bills and requesting reductions.",
    scenarios: [
      {
        title: "Knowledge questions",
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
          ] },
          { t: "choice", q: "What is a settlement, and why do parties often settle before trial?", options: [
            { a: "A court order setting damages, issued after a jury verdict", fb: "That's a judgment. A settlement is a voluntary agreement that ends the dispute without a trial." },
            { a: "A voluntary agreement that ends the dispute and dismisses any litigation; it's faster, avoids ongoing legal fees, and a jury's verdict isn't guaranteed", ok: true, fb: "Right. The settlement fixes the gross amount that every fee, cost, bill and lien is paid from." },
            { a: "An offer the defendant can withdraw after it's signed", fb: "A settlement is an agreement that ends the dispute. Once the release is signed it's final." }
          ] },
          { t: "choice", q: "A provider agrees on the phone to reduce John Doe's bill. When can you pay the reduced amount?", options: [
            { a: "Right away: a phone agreement is binding", fb: "No payment is made until the provider issues written confirmation of the new, reduced amount." },
            { a: "Once the client approves the figure", fb: "The trigger is the provider's written confirmation, reviewed for accuracy and saved to the case file." },
            { a: "Only after the provider issues written confirmation of the new amount, and you've reviewed it and saved it to the case file", ok: true, fb: "Right. No written payoff, no reduction." }
          ] },
          { t: "choice", q: "What does the subrogation and lien log track?", options: [
            { a: "How much each third party has paid, what payments are still pending, and whether any portion is disputed", ok: true, fb: "Right. It keeps the case organized, so the settlement breakdown later reflects every required repayment." },
            { a: "The client's appointments and treatment notes", fb: "The log tracks money: what each third party paid, what's pending and what's disputed." },
            { a: "Only the liens that have been reduced", fb: "It tracks every third party's payments, pending payments and disputes, reduced or not." }
          ] },
          { t: "choice", q: "How is a reduction request preferably sent?", options: [
            { a: "By text message to the billing manager", fb: "Send it by email or snail mail, so there's a written record." },
            { a: "Only in person at the provider's office", fb: "The deck says email or snail mail is preferred." },
            { a: "By email or snail mail", ok: true, fb: "Right. Then negotiate until the goal is met, and follow up until a response is received." }
          ] },
          { t: "choice", q: "John Doe's medical bills add up to more than his settlement. What is your job?", options: [
            { a: "Tell John Doe he'll get nothing", fb: "Your job is to negotiate with the providers so the client still receives something." },
            { a: "Contact each provider and negotiate reductions so John Doe still receives something from the settlement", ok: true, fb: "Right. It's your job to ask providers for reductions, so he isn't left with nothing, or with debt collectors calling later." },
            { a: "Pay the bills in the order they arrived until the money runs out", fb: "That leaves unpaid bills and no net. Negotiate reductions first." }
          ] },
          { t: "choice", q: "What is true of Letter of Protection (LOP) prices?", options: [
            { a: "They are not regulated, vary widely by provider and region, and insurers often challenge LOP bills in court as inflated", ok: true, fb: "Right. Some states, like Texas and Florida, have seen litigation over excessive LOP charges." },
            { a: "They are capped by federal law at the Medicare rate", fb: "LOP prices are not regulated. They vary widely by provider and region." },
            { a: "They always match the provider's cash price", fb: "LOP prices are usually much higher than cash prices: the deck's table shows LOP rates two to four times the cash rate." }
          ] },
          { t: "choice", q: "A Miami provider bills $2,200.00 for John Doe's cervical MRI under an LOP. The deck's price table shows $550.00 cash for the same scan. How does that help you?", options: [
            { a: "It doesn't: LOP and cash prices can't be compared", fb: "Comparing the final bill to standard pricing is exactly how you set your maximum offer." },
            { a: "It proves the bill is fraudulent", fb: "LOP prices are higher for known reasons (payment risk, expected reductions). The comparison supports a reduction, not a fraud claim." },
            { a: "It's the standard pricing you compare the bill against to set your maximum offer for the reduction", ok: true, fb: "Right. The LOP rate includes a margin for expected reductions, so asking for a reduction is reasonable." }
          ] },
          { t: "choice", q: "The deck's sample request asks a provider to reduce a $7,000.00 bill to $3,000.00 on a $10,000.00 settlement. What reason does it give?", options: [
            { a: "The provider overcharged for the care", fb: "The letter thanks the provider for the care. Its reason is a fair, proportional share of a limited settlement." },
            { a: "A fair and proportional distribution of the limited settlement proceeds, so all liens can be reasonably satisfied", ok: true, fb: "Right. Reduction requests often argue fairness, proportionality to the settlement, or the client's financial need." },
            { a: "The client refuses to pay the full bill", fb: "The argument is proportionality: a limited settlement has to cover every lien and obligation." }
          ] },
          { t: "choice", q: "When should the third-party payors on John Doe's file be identified?", options: [
            { a: "As soon as the file is opened: PIP, health insurance, Medicaid, Medicare and any providers treating on a lien", ok: true, fb: "Right. A thorough intake and a review of the medical bills and insurance information reveal every payor." },
            { a: "Once the case settles", fb: "That's too late to plan. Payors are identified as soon as the personal injury file is opened." },
            { a: "Only when a payor sends a lien letter", fb: "Don't wait for letters. Identify every payor at intake: PIP, health insurance, Medicaid, Medicare and lien providers." }
          ] },
          { t: "choice", q: "You contact a payor to confirm whether it's asserting a subrogation right or lien. What do you ask for?", options: [
            { a: "A verbal yes or no is enough", fb: "Get it in writing, with an itemized ledger or payment summary." },
            { a: "Its settlement offer", fb: "A payor doesn't make settlement offers. Ask for written confirmation and an itemized ledger or payment summary." },
            { a: "Confirmation in writing, with an itemized ledger or a payment summary of the exact amounts paid for the client", ok: true, fb: "Right. Save it in the case file and update it regularly." }
          ] }
        ]
      },
      {
        title: "Process questions",
        brief: ["Put the day's workflow in order, and pick the next step."],
        steps: [
          { t: "order", proc: true, q: "Put these steps of lien work in order, from the subrogation log to close-out.", items: [
            "Track payments in the subrogation and lien log",
            "Prepare for negotiation with records, billing summaries and a preliminary disbursement sheet",
            "Draft and send the reduction request the attorney approves",
            "Get written confirmation of the reduced amount",
            "Update the Final Net Sheet and pay after attorney review",
            "Close out: save the final disbursement sheet, payoff letters and receipts"
          ] },
          { t: "order", proc: true, q: "Put your Day 4 case activity in order.", items: [
            "Download the Settlement Release(s)",
            "Email the release(s) to your trainer",
            "Receive the fully executed release back",
            "Square each bill with the PIP log on the initial Net Sheet",
            "Run ✓ Check initial sheet",
            "Send the Reduction Requests"
          ] },
          { t: "choice", proc: true, q: "You've identified the final bill from Riverton Spine & Rehab. What do you do before you send the reduction request?", options: [
            { a: "Compare the final amount to the standard pricing for that treatment to set your maximum offer", ok: true, fb: "Right. Identify the final bill, compare it to standard pricing (which can vary by state), send the request, then negotiate until the goal is met." },
            { a: "Ask the provider what reduction it usually gives", fb: "Work out your own maximum offer first, from standard pricing." },
            { a: "Pay the bill so the provider is willing to talk", fb: "Nothing is paid before the reduction is agreed in writing." }
          ] },
          { t: "choice", proc: true, q: "You sent a reduction request to a provider a week ago and haven't heard back. What do you do?", options: [
            { a: "Treat silence as a yes and use the reduced figure", fb: "No written confirmation, no reduction. Follow up." },
            { a: "Use the full bill on the Net Sheet and stop asking", fb: "Keep working the reduction: follow up until there's a response." },
            { a: "Follow up, and document all correspondence until a response is received", ok: true, fb: "Right. Every call and email goes in the file until the provider replies." }
          ] },
          { t: "choice", proc: true, q: "The provider's billing office agrees on the phone to reduce John Doe's $4,800.00 balance to $3,600.00. What do you do next?", options: [
            { a: "Update the Final Net Sheet to $3,600.00 and pay it", fb: "Not yet. Get the agreement in writing first." },
            { a: "Ask for written confirmation of the $3,600.00, review it for accuracy, and save it to the case file", ok: true, fb: "Right. Then the reduced figure goes on the Final Net Sheet and is paid after attorney review." },
            { a: "Tell John Doe his net just went up", fb: "Get the written confirmation first: until then, the reduction isn't final." }
          ] }
        ]
      }
    ]
  },

  "cs4-check": {
    title: "Day 3 Knowledge Check",
    intro: "Check what you learned today about ERISA and government plan liens, the post-settlement process, the kinds of liens, the settlement release, the Net Sheet and the closing statement.",
    scenarios: [
      {
        title: "ERISA & Government Plans",
        brief: ["Answer each question from the ERISA & Government Plan Liens slides and the Health Plan Guide."],
        steps: [
          { t: "choice", q: "The plan is self-funded ERISA. Can you lean on the Made Whole Doctrine to reduce the lien?", options: [
            { a: "No: Made Whole (and Common Fund) may not apply to ERISA liens; negotiation depends on the plan documents", ok: true, fb: "Right. Made Whole protects the client first under state law, but federal ERISA can override it." },
            { a: "Yes: Made Whole always protects the client first", fb: "Made Whole is a state law doctrine. It may not apply to a self-funded ERISA plan." },
            { a: "Yes, but only if the settlement is under $10,000.00", fb: "There is no such threshold. Made Whole may not apply to ERISA liens at all." },
          ] },
          { t: "choice", q: "The plan's letter never mentions ERISA. Can you treat the plan as non-ERISA?", options: [
            { a: "Yes: if it isn't mentioned, it isn't ERISA", fb: "That's a common pitfall. ERISA can still apply, so request the plan documents." },
            { a: "Yes, as long as the card shows a big insurer's logo", fb: "Logos like BCBS or UHC don't mean non-ERISA. Request the plan documents." },
            { a: "No: ERISA can still apply, so request the plan documents to confirm", ok: true, fb: "Right. An ERISA card can look like a standard HMO card. The plan documents (the SPD) settle it." },
          ] },
          { t: "choice", q: "John Doe asks whether his ERISA plan will agree to a reduction. What do you do?", options: [
            { a: "Tell him a reduction is likely so he isn't worried", fb: "Don't promise reductions or give ERISA opinions to clients. Escalate to the attorney." },
            { a: "Don't promise a reduction or share ERISA opinions; escalate to the attorney", ok: true, fb: "Right. ERISA's don'ts: promise reductions, apply state law arguments, negotiate without approval, or communicate ERISA opinions to clients." },
            { a: "Explain the state's Made Whole rule to him", fb: "State law arguments may not apply to ERISA, and ERISA opinions aren't shared with the client." },
          ] },
          { t: "choice", who: "EOB", line: "Administered by BCBS of Georgia · Plan Sponsor: Lakeside Freight, Inc. · Self-funded group health plan", q: "What kind of plan is this, and what governs its reduction?", options: [
            { a: "Fully insured BCBS: state law governs", fb: "BCBS is only the administrator (ASO) for a self-funded employer plan. That makes it ERISA self-funded, not state-regulated." },
            { a: "ERISA self-funded: federal law and the plan's own terms; Made Whole and Common Fund may not apply", ok: true, fb: "Right. The employer is the plan sponsor and funds the plan. A BCBS logo doesn't mean non-ERISA." },
            { a: "Medicaid: the state statute governs", fb: "There's no state agency here: an employer plan, self-funded, administered by BCBS." },
          ] },
          { t: "choice", who: "Lien letter", line: "Peach State Health Plan · Fully insured group policy GRP-41208 · Notice of subrogation interest", q: "What governs this plan's reduction?", options: [
            { a: "Federal ERISA preemption: the plan's terms override state law", fb: "That's for a self-funded plan. This policy is fully insured, so state law governs." },
            { a: "Nothing: health plans can't claim a share of a settlement", fb: "It can, through subrogation. The question is whose rules apply: here, the state's." },
            { a: "State law: the insurance company pays the claims, so the state regulates it", ok: true, fb: "Right. Fully insured (non-ERISA): the carrier pays, state law governs, and the lien is easier to reduce." },
          ] },
          { t: "choice", who: "Letter", line: "Equian, on behalf of the Lakeside Freight, Inc. Employee Health Plan · Reimbursement demand: $8,420.00", q: "What do you do before you negotiate?", options: [
            { a: "Pay the $8,420.00 so the file can close", fb: "Never pay an unverified figure. Confirm the plan type and audit the itemization first." },
            { a: "Ignore it: recovery vendors aren't lien holders", fb: "The vendor asserts the plan's rights. Verify the plan and the claim, then negotiate." },
            { a: "Confirm the plan's funding and terms: request the plan documents (SPD) and an itemized lien", ok: true, fb: "Right. Equian is a recovery vendor, not the administrator. The plan's rights come from the plan document, so check it." },
          ] },
          { t: "choice", who: "Letter", line: "Department of Veterans Affairs · Office of General Counsel · Notice of claim for medical care provided", q: "How is this claim handled?", options: [
            { a: "Under state law, like a fully insured plan", fb: "The VA asserts its lien under federal law, 38 U.S.C. §1729, not state insurance law." },
            { a: "As a federal recovery claim: request the itemized charges, and resolve it with the VA before disbursing", ok: true, fb: "Right. Only accident-related care is reimbursed, negotiation is very limited, and the lien isn't closed until the release is confirmed." },
            { a: "John Doe handles it after the settlement", fb: "The claim is paid from the recovery. Resolve it before funds go out." },
          ] },
        ]
      },
      {
        title: "Knowledge questions",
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
          ] },
          { t: "choice", q: "After John Doe signs the settlement release, can he bring another claim for this accident?", options: [
            { a: "Yes, within 30 days of signing", fb: "A signed release is final. He waives further claims for this accident." },
            { a: "No: the release is final and binding once signed", ok: true, fb: "Right. That's why the terms are reviewed with the client before he signs." },
            { a: "Only if his injuries get worse", fb: "The release covers future claims too, even if his injuries get worse." }
          ] },
          { t: "choice", q: "What does John Doe usually give up when he signs the release?", options: [
            { a: "Only his right to a jury trial; he can still claim for new symptoms", fb: "He gives up future claims too, even if his injuries get worse." },
            { a: "His right to the settlement payment", fb: "He gets the payment. In exchange, he gives up his claims against the released parties." },
            { a: "The right to sue the released parties for this accident, and future claims even if his injuries worsen; usually he also promises to pay the liens and hold them harmless", ok: true, fb: "Right. Releases often add statements about Medicare status and payments, too." }
          ] },
          { t: "choice", q: "Reviewing the defense's release, which of these is a point to check and flag for the attorney?", options: [
            { a: "Whether it's general or limited, and whether it also releases UM/UIM or other parties", ok: true, fb: "Right. Also check who indemnifies (\"all liens known and unknown\"?), the Medicare representations, confidentiality, dismissal timing and separate checks to lienholders." },
            { a: "The font and page layout", fb: "Review the terms: general or limited, UM/UIM, indemnity, Medicare, confidentiality, dismissal timing, separate checks." },
            { a: "Nothing: the defense drafts it, so it's standard", fb: "A release gives up the client's rights. Its terms are reviewed, and anything unusual is flagged." }
          ] },
          { t: "choice", q: "Gross settlement $25,000.00, fee $8,333.33, costs $650.00. A provider's balance is $6,400.00. What is the pro-rata ask?", options: [
            { a: "$3,200.00, half the balance", fb: "There's no fixed half. Scale the balance by the net share: $6,400.00 × $16,016.67 ÷ $25,000.00." },
            { a: "$6,400.00, the full balance", fb: "The pro-rata reduction takes off the provider's share of the fee and costs: $6,400.00 × $16,016.67 ÷ $25,000.00." },
            { a: "$4,100.27: $6,400.00 × $16,016.67 ÷ $25,000.00", ok: true, fb: "Right. Fee and costs are 35.93% of the settlement; the ask is the balance times what's left, with the math in writing." }
          ] },
          { t: "choice", q: "A provider agreed on the phone to $3,000.00, but its payoff letter says $3,400.00. What goes on the Closing Statement?", options: [
            { a: "$3,000.00, the figure you agreed", fb: "No written payoff, no reduction. The statement uses the figure in the letter, so get a corrected letter if $3,000.00 was agreed." },
            { a: "$3,400.00, the figure in the letter, until a corrected payoff letter comes in", ok: true, fb: "Right. No written payoff, no reduction: ask the provider for a corrected letter at the agreed figure." },
            { a: "The average, $3,200.00", fb: "Never split the difference. The statement uses the written payoff figure." }
          ] },
          { t: "choice", q: "What does Florida Rule 4-1.5(f)(5) require of a closing statement?", options: [
            { a: "Nothing: closing statements are optional", fb: "Florida requires one, itemized, signed by the client and each lawyer, and kept six years." },
            { a: "That it itemize all costs and fees, be signed by the client and each lawyer, and be kept for six years", ok: true, fb: "Right. ABA Model Rule 1.5(c) also requires a written statement at the end of a contingent fee matter. Requirements vary by state." },
            { a: "Only the client's net, signed by the client", fb: "It itemizes every cost and fee, and every participating lawyer signs too." }
          ] },
          { t: "choice", q: "How does a transparent closing statement show John Doe's deductions?", options: [
            { a: "As one lump sum labeled \"fees and liens\"", fb: "No lump sums. Itemize every deduction and explain it line by line." },
            { a: "Only the total, to keep it simple", fb: "Transparency means every deduction is itemized and explained." },
            { a: "Every deduction itemized, with no lump sums, explained line by line, and signed by him to show he reviewed and agreed", ok: true, fb: "Right. Transparency builds trust and prevents disputes." }
          ] },
          { t: "choice", q: "Why must the Net Sheet match the Closing Statement exactly?", options: [
            { a: "The Closing Statement is what the client signs and what the money follows; any difference means a wrong disbursement", ok: true, fb: "Right. Fix any mismatch from the written payoffs before the client signs." },
            { a: "It doesn't matter: the Net Sheet is only internal", fb: "The Net Sheet's final figures are the ones that go on the Closing Statement. A mismatch means a wrong disbursement." },
            { a: "So the carrier can issue the check", fb: "The carrier needs the release and W-9. The match matters because the money follows the Closing Statement." }
          ] },
          { t: "choice", q: "How far can you go when negotiating a provider's reduction?", options: [
            { a: "As far as the provider will accept", fb: "You negotiate within the max offer the attorney approves, and escalate if the provider won't move." },
            { a: "Only within the max offer the attorney approves", ok: true, fb: "Right. You work under attorney supervision: counter within the max offer, and escalate to the attorney if the provider won't move." },
            { a: "Whatever John Doe tells you to offer", fb: "The max offer comes from the attorney, who advises the client." }
          ] },
          { t: "choice", q: "John Doe's settlement: $40,000.00 gross, fee $13,333.33, costs $486.75, agreed medical bills and liens $5,820.00. What is his net?", options: [
            { a: "$26,666.67", fb: "That only takes off the fee. Subtract the costs and the medical bills and liens too." },
            { a: "$34,180.00", fb: "That only takes off the bills and liens. Subtract the fee and costs too." },
            { a: "$20,359.92", ok: true, fb: "Right. $40,000.00 − $13,333.33 − $486.75 − $5,820.00 = $20,359.92." }
          ] }
        ]
      },
      {
        title: "Process questions",
        brief: ["Put the day's workflow in order, and pick the next step."],
        steps: [
          { t: "order", proc: true, q: "Put the steps from a signed release to a disbursed case in order.", items: [
            "John Doe reviews and signs the release",
            "The signed release and the firm's W-9 go to the carrier",
            "The check is deposited and the funds clear in trust",
            "Every final payoff is in writing and the Closing Statement matches the Net Sheet",
            "John Doe reviews and signs the Closing Statement",
            "Liens and providers are paid, his net is disbursed, and the ledger reconciles to $0.00"
          ] },
          { t: "choice", proc: true, q: "The attorney confirms in writing that John Doe accepted the offer. The defense's release arrives. What do you do next?", options: [
            { a: "Send it to John Doe to sign and return", fb: "Review it first: flag unusual terms for the attorney, and make sure it's explained to him before he signs." },
            { a: "Review it, flag any unusual terms for the attorney, and make sure it's reviewed with John Doe before he signs", ok: true, fb: "Right. Acceptance is confirmed in writing, then the release is reviewed with the client and signed." },
            { a: "Send it to the carrier with the W-9", fb: "The carrier needs the signed release. It's reviewed with the client and signed first." }
          ] },
          { t: "choice", proc: true, q: "You've countered at the attorney's max offer, restating the reason and the math. The provider still won't move. What do you do?", options: [
            { a: "Escalate to the attorney", ok: true, fb: "Right. You negotiate only within the approved max offer; beyond it, the attorney decides." },
            { a: "Raise your offer until the provider agrees", fb: "You can't go past the attorney's max offer. Escalate." },
            { a: "Leave the provider off the Closing Statement", fb: "Never leave a lien off the statement. Escalate to the attorney." }
          ] },
          { t: "choice", proc: true, q: "The release says the law firm will indemnify the defendant for any of John Doe's liens. What do you do?", options: [
            { a: "Strike the clause and send the release back", fb: "Never edit the release yourself. Flag it for the attorney." },
            { a: "Have John Doe sign: it binds the firm, not him", fb: "A clause making the lawyer or firm indemnify is a red flag. Flag it for the attorney before anything is signed." },
            { a: "Flag it to the attorney as a red flag before anything is signed", ok: true, fb: "Right. A clause making the lawyer or firm indemnify is a red flag. Ethics opinions treat it as prohibited." }
          ] },
          { t: "choice", proc: true, q: "The funds have cleared in trust. One lienholder's amount is still disputed. What do you do with that amount?", options: [
            { a: "Pay the lienholder what it claims, to close the file", fb: "Don't pay a disputed figure. Hold it in trust until it's resolved in writing." },
            { a: "Hold it in trust until the dispute is resolved", ok: true, fb: "Right. An unconfirmed or disputed amount stays in trust until it is resolved." },
            { a: "Give it to John Doe and let him deal with the lienholder", fb: "Liens are paid before the client. A disputed amount stays in trust." }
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
        title: "Knowledge questions",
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
            { a: "With your first name only", fb: "Use the full signature: your complete name, Settlement and Liens Specialist, your work email and the office phone number." },
            { a: "With your complete name, Settlement and Liens Specialist, your work email and the office phone number", ok: true, fb: "Right. That's the Demo Guide's signature block." },
            { a: "With the attorney's name", fb: "You sign as yourself, the Settlement and Liens Specialist, with your work email and the office phone number." }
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
          ] },
          { t: "choice", q: "What do you attach to the Reduction Request email you send Medview Inc.?", options: [
            { a: "John Doe's signed Closing Statement", fb: "The Closing Statement goes to the client later. The provider gets the bill reduction request letter." },
            { a: "The bill reduction request letter you drafted, named MED - Medview Inc. - Reduction Request (your first name)", ok: true, fb: "Right. The email asks the provider to see the attached bill reduction request for the client." },
            { a: "Nothing: the email body is the request", fb: "The email points the provider to the attached bill reduction request letter." }
          ] },
          { t: "choice", q: "What does the Closing Statement show?", options: [
            { a: "Only John Doe's net amount", fb: "It's the full financial breakdown: the gross, the fee and how it was computed, each cost, each bill and lien, and the net." },
            { a: "The settlement amount and the attorney's fee", fb: "It also itemizes each cost, each bill and lien at its agreed amount, and the net." },
            { a: "The gross settlement and how the fee was computed, each case cost itemized, each bill and lien at its agreed amount, and the client's net, signed by the client", ok: true, fb: "Right. It's the full financial breakdown of the case." }
          ] },
          { t: "choice", q: "John Doe's fee agreement sets a 33⅓% fee on a $40,000.00 settlement. What fee goes on the Closing Statement?", options: [
            { a: "$13,333.33", ok: true, fb: "Right. $40,000.00 × 33⅓% = $13,333.33, and the statement shows how it was computed." },
            { a: "$13,200.00", fb: "That's 33%. A third of $40,000.00 is $13,333.33." },
            { a: "$16,000.00", fb: "That's 40%. The fee agreement here is 33⅓%: $13,333.33." }
          ] },
          { t: "choice", q: "The settlement check was deposited this morning. When can the disbursements go out?", options: [
            { a: "Today, since the check is in the bank", fb: "Nothing is disbursed until the funds clear in the trust account." },
            { a: "Once the funds clear in the trust account", ok: true, fb: "Right. Paying out before the funds clear pays out money the trust account doesn't have yet." },
            { a: "As soon as the client signs the release", fb: "The release comes before the check. Disbursement waits for the funds to clear in trust." }
          ] },
          { t: "choice", q: "Every payment on John Doe's case has gone out. What should the case's trust ledger show?", options: [
            { a: "The fee, kept in trust for the firm", fb: "The fee is paid out too. The case's trust ledger ends at $0.00." },
            { a: "A small cushion for late bills", fb: "Nothing is left over. An unresolved amount stays in trust only until it's resolved, then the ledger ends at $0.00." },
            { a: "$0.00", ok: true, fb: "Right. Deposited funds minus every payment, the client's net included, leaves $0.00." }
          ] },
          { t: "choice", q: "What should a provider's final payoff letter say before you pay from it?", options: [
            { a: "The lienholder and account, the agreed amount as payment in full with no balance billing, remittance details and an expiry date", ok: true, fb: "Right. After payment, follow it with a zero-balance letter. A client's promise to pay is never a substitute." },
            { a: "Just the amount owed", fb: "It should name the account, state the amount as payment in full with no balance billing, and give remittance details and an expiry date." },
            { a: "A thank-you to the client", fb: "It must be a usable payoff: account, amount in full, no balance billing, remittance details and an expiry date." }
          ] },
          { t: "choice", q: "You've paid each lienholder from its payoff letter. What do you get back?", options: [
            { a: "Nothing: the cleared check is proof enough", fb: "Get a receipt or acknowledgment of satisfaction (a zero-balance letter) from each one." },
            { a: "A receipt or acknowledgment of satisfaction, such as a zero-balance letter, from each one", ok: true, fb: "Right. Save them with the final disbursement sheet and payoff letters in the case file." },
            { a: "A new itemized bill", fb: "The bill is settled. What you need is proof it's satisfied: a receipt or zero-balance letter." }
          ] },
          { t: "choice", who: "John Doe", line: "Do I have to pay taxes on my settlement?", q: "How do you answer?", options: [
            { a: "No, injury settlements are never taxed", fb: "Don't give tax advice. Clients go to a tax adviser." },
            { a: "Yes, on the whole amount", fb: "That's tax advice, which isn't your role. Refer him to a tax adviser." },
            { a: "Explain that you can't advise on taxes, and that he should ask a tax adviser", ok: true, fb: "Right. Clients go to tax advisers, never to the Settlement and Liens Specialist." }
          ] },
          { t: "choice", q: "Why does the carrier ask for the firm's W-9 before it issues the settlement check?", options: [
            { a: "To check the firm's bar license", fb: "The W-9 is a tax form: the carrier reports the gross proceeds it pays the attorney to the IRS." },
            { a: "The carrier reports the gross proceeds it pays to the attorney to the IRS, on Form 1099-MISC", ok: true, fb: "Right. Send the signed release and the W-9 so the check can issue." },
            { a: "To set up direct deposit to the client", fb: "The check is paid to the firm's trust account. The W-9 is for the carrier's tax reporting." }
          ] },
          { t: "choice", q: "How is the live demo split?", options: [
            { a: "One part: the Closing Statement only", fb: "There are two halves: the initial Net Sheet and Reduction Request, then the final Net Sheet and Closing Statement." },
            { a: "First half: the initial Net Sheet and the Medical Reduction Request; second half: the final Net Sheet and the Closing Statement", ok: true, fb: "Right. Keep the Demo Guide's reference materials open: they're the ones used in the sample demo." },
            { a: "First half: the LV request; second half: the Reduction Request", fb: "The LV request was Day 1's demo. Today: initial Net Sheet and Reduction Request, then final Net Sheet and Closing Statement." }
          ] }
        ]
      },
      {
        title: "Process questions",
        brief: ["Put the closing workflow in order, and pick the next step."],
        steps: [
          { t: "order", proc: true, q: "Put your Day 5 case work in order.", items: [
            "Request updated bills and payoffs where the file is out of date",
            "Send the Reduction Requests",
            "Finalize the Net Sheet with the agreed amounts and run ✓ Check final sheet",
            "Draft the Closing Statement to match the final Net Sheet",
            "Email the Closing Statement and Settlement Release Form(s) to John Doe"
          ] },
          { t: "order", proc: true, q: "Put the last stretch of closing in order, from the funds clearing to the ledger.", items: [
            "Confirm the funds have cleared in trust",
            "Pull every final balance again, in writing",
            "Prepare the itemized Closing Statement for attorney review",
            "Go through it with John Doe line by line and get his signature",
            "Disburse, holding back any disputed sum",
            "Collect zero-balance letters and reconcile the ledger to $0.00"
          ] },
          { t: "choice", proc: true, q: "Medview Inc. emails a signed letter agreeing to reduce John Doe's bill. What do you do next?", options: [
            { a: "Email John Doe the good news and close the file", fb: "Not yet. The agreed figure goes on the Final Net Sheet first, then the Closing Statement." },
            { a: "Pay Medview right away", fb: "Payments wait until the funds clear and the client signs the Closing Statement." },
            { a: "Enter the agreed figure from the letter on the Final Net Sheet, then ✓ Check final sheet", ok: true, fb: "Right. Only agreed, written reductions go on the final sheet, and the Closing Statement must match it." }
          ] },
          { t: "choice", proc: true, q: "✓ Check final sheet ties out on John Doe's case. What do you do next?", options: [
            { a: "Draft the Closing Statement to match it exactly, named John Doe – Closing Statement (your name)", ok: true, fb: "Right. Then send it with the Settlement Release Form(s) to the client for review and signature." },
            { a: "Send the Reduction Requests", fb: "Those went out before the sheet was finalized. Next is the Closing Statement." },
            { a: "Disburse the client's net", fb: "Nothing goes out before the client signs the Closing Statement and the funds clear." }
          ] },
          { t: "choice", proc: true, q: "Every lien, provider and the client's net have been paid. What closes the file?", options: [
            { a: "Shredding the paperwork", fb: "Keep it. Save the final disbursement sheet, payoff letters and receipts for audit or future reference." },
            { a: "Confirm every lien is resolved, reconcile the ledger to $0.00, and save the final disbursement sheet, payoff letters and receipts", ok: true, fb: "Right. Close-out means everything is resolved and documented." },
            { a: "Telling the providers the case is over", fb: "Close-out is your own check: every lien resolved, the ledger at $0.00, and the documents saved." }
          ] }
        ]
      }
    ]
  }
});
