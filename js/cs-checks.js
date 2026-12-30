Object.assign(window.CS_PRACTICE, {
  "cs1-check": {
    title: "Day 1 Knowledge Check",
    intro: "Check what you learned today about liens, the people who hold them, and how to verify a lien balance.",
    scenarios: [
      {
        title: "Knowledge questions",
        brief: ["Answer each question from today's lesson slides and the LV Guide."],
        steps: [
          { t: "choice", src: "liens-key#1", q: "In a personal injury case, what is a lien?", options: [
            { a: "A bill the client must pay out of pocket before the case settles", fb: "A lien isn't paid up front by the client. It is a claim on part of the settlement, paid from the settlement funds." },
            { a: "A legal claim on part of the settlement by a third party who is owed money, repaid before the client receives the rest", ok: true, fb: "Right. Liens make sure certain parties are repaid from the settlement funds before the injured person gets the rest." },
            { a: "The attorney's fee agreement with the client", fb: "The fee is separate. A lien is a third party's legal claim on part of the settlement." }
          ] },
          { t: "choice", src: "liens-key#6", q: "A third-party funding company paid one of John Doe's providers up front. What does it want reimbursed?", options: [
            { a: "What it paid that provider up front: it now holds the lien instead of the provider", ok: true, fb: "Right. The funding company steps into the provider's place and holds the lien for what it paid." },
            { a: "Cash advances it made to John Doe for rent and living costs", fb: "That's pre-settlement funding, an advance to the plaintiff. A third-party funder paid a provider." },
            { a: "Nothing: once the provider is paid, the lien is gone", fb: "The lien doesn't disappear. It moves to the funder, which holds it instead of the provider." }
          ] },
          { t: "choice", src: "liens-key#24", q: "John Doe took a pre-settlement funding advance. What happens if he loses the case?", options: [
            { a: "He must repay the advance from his own money", fb: "Pre-settlement funding is non-recourse: if the case is lost, the client owes nothing." },
            { a: "The firm repays it from its own funds", fb: "Neither the firm nor the client owes it on a loss. Repayment comes only from recovered funds." },
            { a: "He owes nothing, because it's non-recourse; repayment is required only if funds are recovered", ok: true, fb: "Right. The company is repaid only if the plaintiff wins or settles. Ask the client, check for funding agreements or notices, and contact the company." }
          ] },
          { t: "choice", src: "reductions-key#7", q: "A PIP insurer paid $6,000.00 in medical bills. The case settles and the attorney negotiates the $6,000.00 down 50%, to $3,000.00. What is the $3,000.00 the result of?", options: [
            { a: "Subrogation", fb: "Subrogation is the insurer's right to seek repayment of the $6,000.00. Lowering what it accepts is a reduction." },
            { a: "A reduction: a negotiated decrease in what the lienholder accepts as repayment", ok: true, fb: "Right. Subrogation is the right to be repaid; a reduction is the negotiated decrease, so the client keeps more of the net recovery." },
            { a: "A waiver of the lien", fb: "The lien is still paid, just at a lower, agreed amount. That's a reduction." }
          ] },
          { t: "choice", src: "liens-key#14", q: "John Doe qualifies for Medicare, but he wasn't transported to the emergency room. Do you submit a subrogation claim?", options: [
            { a: "Yes: send Medicare's BCRC the Proof of Representation he signed (or his Consent to Release), or open the case on the Medicare portal (MSPRP), whether or not he went to the ER", ok: true, fb: "Right. For a Medicare client, open the claim regardless of whether they were transported to the ER: the Proof of Representation (or Consent to Release) to the Benefits Coordination & Recovery Center, or the case opened on the MSPRP." },
            { a: "No: without an ER visit, Medicare has nothing to recover", fb: "Medicare is the exception. The claim is submitted regardless of an ER visit." },
            { a: "Only if a hospital bill shows Medicare paid", fb: "Checking paid hospital bills is the health insurance step. For Medicare, submit the claim regardless." }
          ] },
          { t: "choice", src: "erisa-key#38", q: "John Doe was treated at a VA facility. How do you find out about the VA's claim?", options: [
            { a: "The VA's national customer service line", fb: "Customer service doesn't handle recoveries. The VA Office of General Counsel's Revenue Law Group asserts the VA's claim: start with its Request for VA Billing form." },
            { a: "John Doe's treating doctor at the VA", fb: "Recoveries go through the VA Office of General Counsel's Revenue Law Group, not the doctor." },
            { a: "Send the VA Office of General Counsel's Revenue Law Group the Request for VA Billing form; the VA answers with a ledger of billed charges for the injury-related care, normally within 60 days", ok: true, fb: "Right. The Revenue Law Group asserts the VA's claim (the Federal Medical Care Recovery Act, 42 U.S.C. § 2651, and 38 U.S.C. § 1729). The Request for VA Billing starts it; the ledger normally takes about 60 days." }
          ] },
          { t: "choice", src: "lv-essentials#10", q: "A provider's billing office verifies John Doe's balance over the phone. What do you do next?", options: [
            { a: "Send a confirmation letter or email to document the verified balance", ok: true, fb: "Right. A balance given by phone is confirmed in writing, for documentation." },
            { a: "Nothing more: a phone confirmation is enough", fb: "Get it in writing. A balance given by phone is followed by a confirmation letter or email." },
            { a: "Ask the client to confirm the balance with the provider", fb: "Verifying the balance is our job, and it is documented by a confirmation letter or email." }
          ] },
          { t: "choice", src: "lv-essentials#13", q: "Where in the CMS do you start the LV request letter?", options: [
            { a: "The Notes tab, using the Notes template", fb: "The Notes tab is where you log the request after it's sent. The letter is drafted from the Meds tab." },
            { a: "The Meds tab: Medical LOR & Lien Balance Verification, then the \"Lien BV v2 – Provider and Lien Holder (Date)\" template", ok: true, fb: "Right. Find the provider in the Meds tab, then pick the Lien BV v2 template in the Medical LOR & Lien Balance Verification section." },
            { a: "The Tasks tab, under the provider's name", fb: "The Tasks tab is for logging. The letter comes from the Lien BV template in the Meds tab." }
          ] },
          { t: "choice", src: "lv-essentials#23", q: "A Final Lien Ledger comes back for a lien that has been fully paid. What should its balance show?", options: [
            { a: "The original charges, so the history is clear", fb: "The ledger lists the charges, payments and adjustments, but the final balance on a satisfied lien is $0." },
            { a: "The amount of the last payment", fb: "The balance is what's still owed. Once the lien is fully paid, that's $0." },
            { a: "$0, showing the lien has been satisfied", ok: true, fb: "Right. Check the ledger for the client, provider, LDT, final balance and date signed, and make sure it's free of discrepancies." }
          ] },
          { t: "choice", src: "lv-essentials#33", q: "Two companies each claim a lien for the same set of John Doe's services. What do you do?", options: [
            { a: "Pay both so neither one complains", fb: "That's double payment. There can be only one valid lienholder for the same services." },
            { a: "Request each claimant's lien documentation (agreement, proof of assignment, filings), compare them, and verify the assignment with the original provider", ok: true, fb: "Right. A bill can be sold to more than one party. Make sure only the legitimate lienholder is paid." },
            { a: "Pay whichever claim arrived first", fb: "Arriving first doesn't make a claim valid. Check the documentation and confirm with the original provider." }
          ] },
          { t: "choice", q: "What is the ideal completion time for your recorded LV demo?", options: [
            { a: "90 minutes", fb: "The ideal is 45 minutes. Going beyond it is a significant deduction under Time Management & Efficiency." },
            { a: "45 minutes", ok: true, fb: "Right. Going beyond 45 minutes is a significant deduction under Time Management & Efficiency." },
            { a: "There is no time limit, as long as it's accurate", fb: "Time Management & Efficiency is a demo metric: the ideal is 45 minutes." }
          ] },
          { t: "choice", src: "guide:d1-lv-guide#Naming convention", q: "You send an LV request to Brightwater Physical Therapy on 11/26/2026. How do you name the file?", options: [
            { a: "MED - Brightwater Physical Therapy - Lien Balance Verification 11.26.2026 (your first name)", ok: true, fb: "Right. MED – Lien Holder (Provider) – Lien Balance Verification mm.dd.yyyy (your first name)." },
            { a: "John Doe - Brightwater Physical Therapy - Request for Lien Verification", fb: "That's the email subject line. The file is MED – Lien Holder (Provider) – Lien Balance Verification mm.dd.yyyy (your first name)." },
            { a: "MED - Brightwater Physical Therapy - Reduction Request (your first name)", fb: "That's a reduction request. The LV file is MED – Provider – Lien Balance Verification mm.dd.yyyy (your first name)." }
          ] },
          { t: "choice", src: "guide:d1-lv-guide#Naming convention", q: "The lien holder is an NPIM provider, Coastal Pain Center, and the treating doctor is Dr. Reyes. What changes in the LV file name?", options: [
            { a: "Nothing: the doctor's name never goes in the file name", fb: "For an NPIM provider, the doctor's name goes after the provider's name." },
            { a: "The doctor's name replaces the provider's name", fb: "Keep the provider's name. The doctor's name is added after it." },
            { a: "Put the doctor's name after the provider's name: MED - Coastal Pain Center(NPIM Dr. Reyes) - Lien Balance Verification …", ok: true, fb: "Right. The LV Guide's example: MED - RDG(NPIM Dr. Fabito) - Lien Balance Verification 08.17.2022 (jane)." }
          ] },
          { t: "choice", src: "guide:d1-lv-guide#Sending the request", q: "What subject line goes on the LV request email for John Doe's balance with Brightwater Physical Therapy?", options: [
            { a: "Billing Reduction Request | DOE, JOHN", fb: "That's the reduction request. The LV subject is Name of the client - Name of the lien holder - Request for Lien Verification." },
            { a: "John Doe - Brightwater Physical Therapy - Request for Lien Verification", ok: true, fb: "Right. Name of the client - Name of the lien holder (medical provider) - Request for Lien Verification." },
            { a: "MED - Brightwater Physical Therapy - Lien Balance Verification", fb: "That's the start of the file name. The subject line is Client - Lien holder - Request for Lien Verification." }
          ] },
          { t: "choice", src: "lv-essentials#31", q: "John Doe's MRI bill comes back from Harbor Medical Funding, LLC, not the imaging center. Why?", options: [
            { a: "The imaging center sold its invoice, so the funder now holds the right to be repaid", ok: true, fb: "Right. When providers sell their invoices, the right to reimbursement moves to a third party, often a lienholder or medical finance company." },
            { a: "The funder is a collections agency, so the bill can be ignored", fb: "A funder that bought the invoice holds a real lien. Verify it like any other." },
            { a: "It's a mistake: only the treating provider can hold a lien", fb: "Third-party lien funders can hold the lien instead of the provider. Verify the assignment." }
          ] },
          { t: "choice", src: "liens-key#28", q: "John Doe had another attorney before the firm took his case. What can that prior attorney claim from the settlement?", options: [
            { a: "Nothing: once he leaves the case, he has no claim", fb: "A prior attorney can hold a lien for work done before withdrawal or substitution." },
            { a: "The full fee as if he had settled the case", fb: "The claim is for the legal work he performed before he withdrew or was substituted." },
            { a: "Costs for the legal work performed before his withdrawal or substitution", ok: true, fb: "Right. Ask in the case audit whether there was a prior attorney on the case." }
          ] },
          { t: "choice", src: "liens-key#20", q: "John Doe owes past-due child support. Can the child support agency claim part of his injury settlement?", options: [
            { a: "No: child support only comes from wages", fb: "Past-due child support can attach to any legal settlement." },
            { a: "Yes: past-due child support can attach to any legal settlement", ok: true, fb: "Right. That's why the case audit asks whether the client owes child support." },
            { a: "Only if the client agrees in writing", fb: "The client's agreement isn't needed. Past-due child support can attach to the settlement." }
          ] },
          { t: "choice", src: "lv-essentials#6", q: "A provider has sent John Doe's lien to a collections agency. What do you ask the agency for?", options: [
            { a: "Nothing: deal only with the original provider", fb: "Contact the collections agency that now holds the account, ask for the balance, and get it in writing." },
            { a: "A payment plan for the client", fb: "Your job is to verify the balance: ask for it, and for an email or fax confirmation showing it." },
            { a: "John Doe's balance, and an email or fax confirmation that clearly shows it", ok: true, fb: "Right. A balance from a collections agency is confirmed in writing, like any other." }
          ] },
          { t: "choice", src: "lv-essentials#4", q: "Step 1 of an LV request is to gather the relevant information. What do you gather?", options: [
            { a: "The client's full name, claim number, date of birth and case number; the lien holder's name; the dates of service and the total claimed", ok: true, fb: "Right. The lienholder needs these details to find the account and process the verification." },
            { a: "Only the client's name and the provider's phone number", fb: "The request needs the client's details, the lien holder and the service details: dates and the total claimed." },
            { a: "The settlement amount and the attorney's fee", fb: "Those are for the Net Sheet. The LV request needs client, lien holder and service details." }
          ] },
          { t: "choice", src: "lv-essentials#35", q: "What is ChartSwap used for in lien work?", options: [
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
          { t: "order", src: "lv-essentials#4", proc: true, q: "Put the five steps of a Lien Balance Verification request in order.", items: [
            "Gather the client, lien holder and service details",
            "Draft the formal, concise LV request letter",
            "Send it by certified mail, email or fax, keeping a record",
            "Review the response against your own records",
            "Negotiate any discrepancy with the lien holder"
          ] },
          { t: "order", src: "lv-essentials#12", proc: true, q: "Put the CMS steps for an LV request in order.", items: [
            "Open the Meds tab and find the provider",
            "Go to the Medical LOR & Lien Balance Verification section",
            "Select the Lien BV v2 – Provider and Lien Holder (Date) template",
            "Save the letter in the CMS or Drive under the LV naming convention",
            "Log it with the Notes tab and Tasks tab templates"
          ] },
          { t: "choice", src: "liens-key#13", proc: true, q: "John Doe has health insurance, went to the ER, and his hospital bill shows the insurer paid part of it. What do you do next?", options: [
            { a: "Wait for the final subrogation lien letter to arrive", fb: "Nothing arrives until a claim is opened. Call the insurer first, then file the claim." },
            { a: "Call the health insurer and check whether it handles the subrogation itself", ok: true, fb: "Right. Then file the subrogation claim, and later get the final subrogation lien letter." },
            { a: "Skip it: the hospital has been paid, so there's no lien", fb: "Paid hospital bills are exactly what the insurer wants back. Call it about subrogation." }
          ] },
          { t: "choice", src: "lv-essentials#11", proc: true, q: "Riverside Orthopedics replies to your LV request with a balance of $2,450.00. Your records show a $300.00 payment it hasn't credited. What do you do next?", options: [
            { a: "Raise the discrepancy with the lien holder and resolve it before the balance is used", ok: true, fb: "Right. Step 5: if there are discrepancies, negotiate with the lien holder to resolve them." },
            { a: "Accept $2,450.00: the lien holder's figure wins", fb: "Review the response against your records. A missed payment is a discrepancy to resolve." },
            { a: "Use $2,150.00 without telling the lien holder", fb: "Resolve it with the lien holder and get the corrected balance in writing." }
          ] },
          { t: "choice", src: "lv-essentials#26", proc: true, q: "You've sent the LV request and saved the letter. What do you do next?", options: [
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
    rev: 2,
    intro: "Check what you learned today about health insurance subrogation, the HI subro workflow and PIP.",
    scenarios: [
      {
        title: "Knowledge questions",
        brief: ["Answer each question from today's lesson slides and guides."],
        steps: [
          { t: "choice", src: "hs-essentials#11", q: "John Doe pays for his own health insurance, not through an employer. What should you expect when you open the health insurance claim?", options: [
            { a: "There may be no subrogation claim, so he may owe the insurer nothing", ok: true, fb: "Right. A personal (non-employer) policy may have no subrogation claim. You'll be told when you open the claim, so don't be surprised if there's no lien." },
            { a: "An ERISA lien, since every health plan is ERISA", fb: "ERISA plans are employer-sponsored. A policy the client buys himself may carry no subrogation claim at all." },
            { a: "A Medicare lien", fb: "Medicare is a government program for people 65 and older and some younger people with disabilities, not a privately bought policy." }
          ] },
          { t: "choice", src: "hs-essentials#37", q: "The subrogation company says it needs the 1P/3P insurance information before it will proceed. What can you send instead?", options: [
            { a: "The defendant's claim number, since they asked", fb: "Avoid sharing the defendant's auto insurance details. A Lien Protection Letter answers this request." },
            { a: "A Lien Protection Letter, guaranteeing the lien will be settled when the case resolves", ok: true, fb: "Right. When a company requires 1P/3P information, a Lien Protection Letter assures it the lien will be paid at resolution." },
            { a: "An Abundance Letter", fb: "An Abundance Letter is for a paid claim missing from the lien. Here, send a Lien Protection Letter." }
          ] },
          { t: "choice", src: "hs-essentials#39", q: "A provider had John Doe's health insurance information and billed it correctly, but the claim isn't on the lien yet. What do you do?", options: [
            { a: "Send a Removal Request", fb: "A Removal Request takes an unrelated claim off the lien. This one just hasn't been processed yet." },
            { a: "Add the amount to the lien yourself", fb: "The plan updates its own lien. Give it time to process the claim, then request again." },
            { a: "Allow more time for the claim to process, and request the lien again after a month", ok: true, fb: "Right. If it was billed correctly, claims processing takes time. Request again after 1 month." }
          ] },
          { t: "choice", src: "hs-essentials#64", q: "John Doe has both PIP and health insurance. Which usually pays first?", options: [
            { a: "Health insurance, then PIP", fb: "It's the other way round: PIP usually pays first, and health insurance covers what's left after PIP is exhausted." },
            { a: "PIP pays first; health insurance may cover the remaining costs once PIP benefits are exhausted", ok: true, fb: "Right. Coordination of benefits makes sure neither policy pays more than the total medical expenses." },
            { a: "Both pay every bill in full", fb: "Coordination of benefits prevents that: neither policy pays more than the total medical expenses." }
          ] },
          { t: "choice", src: "hs-essentials#26", q: "A Notice of Lien arrives from John Doe's health insurer. What is it telling the firm?", options: [
            { a: "That the insurer has denied his accident claims", fb: "It says the opposite: the insurer may have paid accident-related claims and expects to be repaid." },
            { a: "That the insurer may have paid claims tied to the accident, and expects reimbursement when the case concludes", ok: true, fb: "Right. The plan waits for the firm to reimburse it from the settlement when the case resolves." },
            { a: "That John Doe must pay the insurer now, before the case settles", fb: "Repayment comes from the settlement at the end of the case, not from the client up front." }
          ] },
          { t: "choice", src: "hs-essentials#19", q: "Why do you avoid giving the defendant's auto insurance details to John Doe's health insurer?", options: [
            { a: "So the insurer doesn't notify the defendant about the health insurance, which could lead to a lien on the file", ok: true, fb: "Right. If the subrogation department insists on it, decide whether to release it; a Lien Protection Letter can stand in." },
            { a: "Because the health insurer already has them", fb: "It doesn't, and you keep it that way: sharing them can lead the insurer to notify the defendant." },
            { a: "Because sharing insurance details is illegal", fb: "It isn't illegal. It's avoided so the insurer doesn't go to the defendant, which can put a lien on the file." }
          ] },
          { t: "choice", src: "hs-essentials#1", q: "What is health insurance subrogation?", options: [
            { a: "The health insurer's process for getting repaid, by the at-fault party or its insurance, for the medical expenses it paid for its insured's injury", ok: true, fb: "Right. When someone else is legally responsible for the injury, the health insurer has the right to recover what it paid." },
            { a: "The client's right to have his health insurer pay the at-fault driver's share", fb: "It runs the other way: the health insurer recovers what it paid from the at-fault party or its insurance." },
            { a: "A discount the hospital gives patients who have no insurance", fb: "Subrogation is the insurer's right to be repaid for the medical expenses it paid when another party is liable." }
          ] },
          { t: "choice", src: "hs-essentials#3", q: "Why do you make sure John Doe's hospital bills are submitted to his health insurance?", options: [
            { a: "So the health insurer can deny the claims later", fb: "It's the opposite: the bills get paid, at a discount, so John isn't left with the whole expense." },
            { a: "Health insurance usually pays a discounted amount, so John isn't left owing the full medical bills", ok: true, fb: "Right. What health insurance pays is usually a discounted amount compared with what John would owe on the full bills." },
            { a: "It makes the hospital's lien bigger", fb: "Submitting the bills to health insurance means they're paid at a discount, instead of John owing them in full." }
          ] },
          { t: "choice", src: "hs-essentials#14", q: "John Doe was treated in the ER on the day of the accident. Why does his hospital bill need to reach his health insurance soon?", options: [
            { a: "It doesn't: a claim can go to health insurance any time before the case settles", fb: "There's usually a limit. Providers often have 30 to 90 days from the date of loss to submit the claim." },
            { a: "The health insurer needs the settlement amount before it pays", fb: "The bill is submitted for payment now. Providers often have only 30 to 90 days from the date of loss to submit it." },
            { a: "Providers often have a limited time, typically 30 to 90 days from the date of loss, to submit a claim to the health insurance", ok: true, fb: "Right. Some plans allow more than 90 days, but the aim is the same: every hospital bill goes to health insurance, not to John." }
          ] },
          { t: "choice", src: "hs-essentials#5", q: "John Doe is represented. Who usually recovers his health plan's payments?", options: [
            { a: "A subrogation company working for the health insurer, with the law firm", ok: true, fb: "Right. Subrogation companies recover the costs for the insurer: from the at-fault party's insurance directly, or with the law firm when the client is represented." },
            { a: "John Doe's treating doctor", fb: "Providers bill; they don't recover the plan's payments. A subrogation company does, working with the law firm." },
            { a: "Nobody: once John is represented, the plan loses its right", fb: "Representation doesn't end the plan's right. Its subrogation company works with the law firm to recover." }
          ] },
          { t: "choice", src: "hs-essentials#29", q: "How do you find out how to send the LOR and HIPAA, and whether John Doe's plan handles subrogation itself?", options: [
            { a: "Ask the at-fault driver's insurer", fb: "Keep the defendant's insurer out of it. Call Member Services on the back of John's health insurance card." },
            { a: "Call Member Services, on the number on the back of John's health insurance card", ok: true, fb: "Right. Ask how to send the LOR and HIPAA and whether they handle subrogation, and don't give out the defendant's insurance or claim number." },
            { a: "Wait for the health plan to write to the firm", fb: "Don't wait. Call Member Services on the back of the HI card and get what you need to send the letter." }
          ] },
          { t: "choice", src: "hs-essentials#20", q: "What does the Letter of Representation do in a health insurance subrogation claim?", options: [
            { a: "It asks the plan to confirm the lien balance", fb: "That's a balance verification. The LOR shows the firm represents John and sends all communication to the attorney." },
            { a: "It releases the plan's lien", fb: "Only the plan can release its lien. The LOR establishes the representation and directs communication to the attorney." },
            { a: "It shows the firm represents John Doe and directs all communication to the attorney", ok: true, fb: "Right. It goes to the subrogation department with a signed HIPAA form, and you make sure it was received." }
          ] },
          { t: "pick", src: "hs-essentials#12", q: "Which facts from John Doe's intake point to a health insurance subrogation claim? Select all that apply.", items: [
            { a: "An ambulance (EMS) took him from the scene", ok: true },
            { a: "He was treated in a hospital emergency room", ok: true },
            { a: "X-rays and a CT scan were taken", ok: true },
            { a: "His car was towed to a body shop" },
            { a: "His health insurance paid for his treatment", ok: true }
          ], fb: "EMS or an ambulance, the hospital, the treatments and procedures, and the health insurance are what you look for. The tow is property damage." },
          { t: "choice", src: "hs-essentials#33", q: "You're editing the Letter of Subrogation. What must it say?", options: [
            { a: "How you're sending it: by fax, first-class mail or email", ok: true, fb: "Right. State the method you're using, then attach the signed HIPAA (insert or combine it in Nitro)." },
            { a: "The settlement amount", fb: "The settlement comes much later. The letter states how it's being sent, and goes with the signed HIPAA." },
            { a: "The defendant's policy limits", fb: "Don't share the defendant's insurance details with the plan. State how you're sending the letter." }
          ] },
          { t: "choice", src: "hs-essentials#39", q: "A hospital bill shows John Doe's health plan paid $2,340.00 for his ER visit, but that claim isn't on the plan's lien. What do you send?", options: [
            { a: "Wait a month, then request the lien again", fb: "Waiting is for a claim the plan is still processing. This bill shows the plan already paid: send an Abundance Letter with the medical bill." },
            { a: "A Removal Request", fb: "A Removal Request takes an unrelated claim off. This claim is related and paid but missing: send an Abundance Letter." },
            { a: "An Abundance Letter, with the medical bill", ok: true, fb: "Right. When a bill shows a health insurance payment that isn't on the lien, send the Abundance Letter with the medical bill." }
          ] },
          { t: "choice", src: "hs-essentials#40", q: "The health plan's lien includes a 2025 dermatology visit from before the accident. What do you do?", options: [
            { a: "Send a Removal Request for the unrelated claim", ok: true, fb: "Right. Unrelated claims come off the lien with a Request for Removal." },
            { a: "Send an Abundance Letter", fb: "An Abundance Letter is for a paid, related claim that's missing. An unrelated claim needs a Removal Request." },
            { a: "Leave it: the plan decides what's on its lien", fb: "Check every claim against the accident. An unrelated one comes off with a Removal Request." }
          ] },
          { t: "number", src: "hs-essentials#40", unit: "$", tol: 0.01, answer: 6040, slips: [[6335, "That keeps the 2025 dermatology visit, from before the accident: the plan approved taking it off."]], q: "John Doe's lien lists the hospital ($4,210.00), the ER physician ($650.00), radiology ($1,180.00) and a 2025 dermatology visit from before the accident ($295.00). The plan approves your Removal Request. What is the corrected lien?", fb: "$4,210.00 + $650.00 + $1,180.00 = $6,040.00: the unrelated $295.00 comes off. Update the lien amount in the Health Insurance tab." },
          { t: "choice", src: "hs-essentials#42", q: "An unrelated $35.00 lab charge is on the lien, and getting it removed would take hours of calls and records requests. What does the lesson say?", options: [
            { a: "Fight every unrelated charge, whatever it takes", fb: "Pick your battles. Weigh the bill's amount against the work it takes to remove it." },
            { a: "Weigh the bill's amount against the work it takes to remove it: some bills aren't worth fighting", ok: true, fb: "Right. That's the cost-benefit analysis: pick your battles." },
            { a: "Ask John Doe to call the plan about it", fb: "Removing charges is the firm's job, not the client's. Weigh the amount against the work, and pick your battles." }
          ] },
          { t: "choice", src: "hs-essentials#43", q: "Reviewing the subrogation lien ledger, what do you check?", options: [
            { a: "Only the total at the bottom", fb: "Go line by line: the dates and services must link to the accident, and you check for missing bills." },
            { a: "That the dates and services link to the accident, and whether any bills are missing", ok: true, fb: "Right. Research unfamiliar providers online to see if they're connected to the collision, and request bills and records when you need them (for the demand, for example)." },
            { a: "John Doe's premium payments", fb: "Premiums aren't on the lien. Check that each date and service links to the accident, and look for missing bills." }
          ] },
          { t: "choice", src: "hs-essentials#63", q: "John Doe's health insurer paid his medical expenses, and he has UM/UIM coverage. What can the insurer do?", options: [
            { a: "Nothing more: a health insurer can recover only from the at-fault driver's insurer", fb: "After paying, the health insurer can also assert its subrogation claim against any available UM/UIM coverage." },
            { a: "Assert its subrogation claim to recover what it paid from the UM/UIM coverage", ok: true, fb: "Right. The health insurer looks to any UM/UIM coverage that might be available." },
            { a: "Cancel John's policy", fb: "That isn't how it works. The insurer asserts its subrogation claim against any available UM/UIM coverage." }
          ] }
        ]
      },
      {
        title: "Process questions",
        brief: ["Put the day's workflows in order, and pick the next step."],
        steps: [
          { t: "choice", src: "hs-essentials#36", proc: true, q: "You sent the Letter of Subrogation, the signed HIPAA and the HI card 20 days ago. What do you do next?", options: [
            { a: "Request the final lien", fb: "The final lien comes when the case moves to settlement. First confirm the letter was received." },
            { a: "Verify with the subrogation company that the letter was received and a case was set up", ok: true, fb: "Right. Confirm receipt within 15 to 30 days. The initial lien typically takes 30 days." },
            { a: "Send the same letter again by fax", fb: "Don't resend blindly. Call to confirm it was received and a case was set up." }
          ] },
          { t: "choice", src: "hs-essentials#41", proc: true, q: "John Doe's case moves to settlement. The health plan's initial lien is in the file. What do you do next?", options: [
            { a: "Request the final lien (some companies want the settlement information first), and update the disbursement sheet", ok: true, fb: "Right. Never issue settlement proceeds without the final payoff letter." },
            { a: "Pay the initial lien amount", fb: "The initial lien can change. Request the final lien before anything is paid." },
            { a: "Close the subrogation claim: the plan was notified", fb: "The claim stays open until the final lien is paid. Request the final lien now." }
          ] },
          { t: "order", src: "guide:d2-hi-guide#The workflow, step by step", proc: true, q: "Put the start of the HI subro workflow in order.", items: [
            "Check the intake for the MVA questionnaire",
            "Confirm whether John was transported to a hospital, and by which EMS",
            "Call Member Services on the back of the HI card",
            "Set up the health subro information in the CMS",
            "Generate the Letter of Subrogation and attach the signed HIPAA",
            "Send the letter with the HI card by fax, email or regular mail"
          ] },
          { t: "choice", src: "hs-essentials#38", proc: true, q: "The initial lien arrives from the subrogation company. What do you do first?", options: [
            { a: "Pay it so the plan is satisfied", fb: "Don't pay from an initial lien: it can change. Save it, update the amount, and check every claim against the bills." },
            { a: "Save it in the Health Insurance tab of the CMS, update the lien amount, and check every claim against the medical bills", ok: true, fb: "Right. Then send an Abundance Letter for a paid claim that's missing, or a Removal Request for an unrelated one." },
            { a: "Forward it to John Doe to pay", fb: "Liens are paid from the settlement, and the firm reviews them first: save it, update the amount, check it against the bills." }
          ] },
          { t: "choice", src: "hs-essentials#29", proc: true, q: "Member Services tells you a separate subrogation company handles recoveries for John Doe's plan. What do you do next?", options: [
            { a: "Get the subrogation company's details and send it the Letter of Subrogation, the signed HIPAA and the HI card", ok: true, fb: "Right. The letter goes to whoever handles the plan's subrogation. Then confirm receipt within 15 to 30 days." },
            { a: "Send the letter to Member Services anyway", fb: "Member Services told you who handles it. Send the letter, HIPAA and HI card to that subrogation company." },
            { a: "Stop: if the plan doesn't handle it, there's no lien", fb: "The lien still exists: a subrogation company handles it for the plan. Send your letter there." }
          ] }
        ]
      }
    ]
  },

  "cs3-check": {
    title: "Day 4 Knowledge Check",
    intro: "Check what you learned today about settlement negotiation, the release, squaring bills and requesting reductions.",
    scenarios: [
      {
        title: "Settlement Negotiation",
        brief: ["Answer each question from the Settlement Negotiation slides and the Digital Handouts."],
        steps: [
          { t: "choice", src: "settlement-key#13", q: "What does a statutory lien mean legally?", options: [
            { a: "The law sets the amount, caps, notice and priority, and some payors can hold the firm liable if it disburses too early", ok: true, fb: "Right. Medicare, Medicaid, child support and workers' comp are statutory: the law decides." },
            { a: "It can be ignored until the client agrees to pay it", fb: "A statutory lien is set by law, and some payors can hold the firm liable for disbursing too early." },
            { a: "Its terms are whatever the plan document says", fb: "That's a contractual lien. A statutory lien's terms come from the law." }
          ] },
          { t: "choice", src: "settlement-key#14", q: "John Doe's chiropractor treated him under a Letter of Protection. What does that LOP mean for the firm?", options: [
            { a: "Nothing: the client deals with the chiropractor directly", fb: "An LOP is a promise to pay from the settlement, and the firm must protect known third-party claims." },
            { a: "The chiropractor is paid only if there's money left after the client's net", fb: "Liens are paid from the settlement before the client receives the rest." },
            { a: "It's a promise to pay from the settlement, and the firm must protect known third-party claims", ok: true, fb: "Right. It's a medical provider lien, created by the LOP (or a state provider-lien statute)." }
          ] },
          { t: "choice", src: "settlement-key#19", q: "A child support lien is served on the insurer just before disbursement. What do you do?", options: [
            { a: "Disburse anyway: it arrived too late", fb: "Past-due child support is a statutory lien that can attach to the settlement. Hold the amount in trust." },
            { a: "Hold the amount in trust and get the child support agency's written payoff", ok: true, fb: "Right. It can be served through automated claim matching, sometimes just before disbursement." },
            { a: "Ask the client whether they want to pay it", fb: "It isn't optional. Hold the amount and get the agency's written payoff." }
          ] },
          { t: "choice", src: "settlement-key#17", q: "Compared with a simple case, what does a case with third-party liens, child support and extensive treatment add to the documents?", options: [
            { a: "Nothing: every case needs the same documents", fb: "A complex case adds lien notices, itemizations and final demands, the agency's payoff, complete records and a lien log." },
            { a: "Only a second copy of the release", fb: "It adds each lienholder's notices, itemizations and final demands, the child support payoff, complete bills and records, and a lien log." },
            { a: "Each lienholder's notices, itemizations and final demands, the child support agency's written payoff, complete bills and records with unrelated charges flagged, and a lien log", ok: true, fb: "Right. A simple case needs the signed release, itemized bills squared with the PIP log and EOBs, written payoffs, the Net Sheet and the signed Closing Statement." }
          ] },
          { t: "choice", src: "settlement-key#28", q: "What does the carrier usually need before it issues the settlement check?", options: [
            { a: "The Closing Statement signed by the client", fb: "The Closing Statement is for the client. The carrier needs the signed release and the firm's W-9." },
            { a: "The signed release and the firm's W-9", ok: true, fb: "Right. Send the signed release and W-9 to the carrier so the check can issue." },
            { a: "Every provider's final payoff letter", fb: "Payoffs are for the disbursement. The carrier needs the signed release and the W-9." }
          ] },
          { t: "choice", src: "settlement-key#38", q: "Should the client see the Net Sheet before the lien negotiations are final?", options: [
            { a: "Never: only after every reduction is agreed", fb: "An estimate, clearly labeled, can be shared before, so the client and attorney can weigh the offer." },
            { a: "Yes, as the final figures", fb: "Before negotiations end, it's only an estimate. The final Net Sheet comes once every reduction is agreed in writing." },
            { a: "As a clearly labeled estimate before; the final Net Sheet only once every reduction is agreed in writing", ok: true, fb: "Right. The final figures are the ones that go on the Closing Statement." }
          ] },
          { t: "choice", src: "settlement-key#46", q: "John Doe is hesitating over the offer. Which of these crosses the ethical line?", options: [
            { a: "Explaining the numbers, the risks and the attorney's recommendation", fb: "That's fine. Pressure, threats, rushing the client to sign or holding funds cross the line." },
            { a: "Holding his funds until he agrees to sign", ok: true, fb: "Right. Never hold funds to force a decision: under ABA Model Rule 1.2(a), whether to settle is the client's decision." },
            { a: "Telling him the attorney will discuss the offer with him", fb: "That's within your role. The line is pressure, threats, rushing or holding funds to force a decision." }
          ] },
          { t: "choice", src: "settlement-key#28", q: "After John Doe signs the settlement release, can he bring another claim for this accident?", options: [
            { a: "Yes, within 30 days of signing", fb: "A signed release is final. He waives further claims for this accident." },
            { a: "No: the release is final and binding once signed", ok: true, fb: "Right. That's why the terms are reviewed with the client before he signs." },
            { a: "Only if his injuries get worse", fb: "The release covers future claims too, even if his injuries get worse." }
          ] },
          { t: "choice", src: "settlement-key#29", q: "What does John Doe usually give up when he signs the release?", options: [
            { a: "Only his right to a jury trial; he can still claim for new symptoms", fb: "He gives up future claims too, even if his injuries get worse." },
            { a: "His right to the settlement payment", fb: "He gets the payment. In exchange, he gives up his claims against the released parties." },
            { a: "The right to sue the released parties for this accident, and future claims even if his injuries worsen; usually he also promises to pay the liens and hold them harmless", ok: true, fb: "Right. Releases often add statements about Medicare status and payments, too." }
          ] },
          { t: "choice", src: "settlement-key#32", q: "Reviewing the defense's release, which of these is a point to check and flag for the attorney?", options: [
            { a: "Whether it's general or limited, and whether it also releases UM/UIM or other parties", ok: true, fb: "Right. Also check who indemnifies (\"all liens known and unknown\"?), the Medicare representations, confidentiality, dismissal timing and separate checks to lienholders." },
            { a: "The font and page layout", fb: "Review the terms: general or limited, UM/UIM, indemnity, Medicare, confidentiality, dismissal timing, separate checks." },
            { a: "Nothing: the defense drafts it, so it's standard", fb: "A release gives up the client's rights. Its terms are reviewed, and anything unusual is flagged." }
          ] }
        ]
      },
      {
        title: "Reductions",
        brief: ["Answer each question from the Reductions slides and Know Your Tools."],
        steps: [
          { t: "choice", src: "closing-key#3", q: "How do you square a provider's bill with the PIP log?", options: [
            { a: "Charges + PIP payments = balance owed", fb: "PIP payments come off the charges, not on top of them." },
            { a: "Charges – PIP – other payments – adjustments = balance owed", ok: true, fb: "Right. Every bill is squared this way before it goes on the Net Sheet." },
            { a: "Use the charges as billed: PIP is handled separately", fb: "What PIP paid comes off the bill. Square it: charges – PIP – other payments – adjustments." }
          ] },
          { t: "choice", src: "closing-key#3", q: "A provider bills $3,000.00. The PIP log shows PIP paid $1,800.00, another payment of $200.00 was made, and there's a $100.00 adjustment. What's the balance owed?", options: [
            { a: "$1,200.00", fb: "That only takes off PIP. Subtract the other payment and the adjustment too: $3,000.00 – $1,800.00 – $200.00 – $100.00." },
            { a: "$3,000.00", fb: "That's the charges. Take off PIP, other payments and adjustments." },
            { a: "$900.00", ok: true, fb: "Right. $3,000.00 – $1,800.00 – $200.00 – $100.00 = $900.00." }
          ] },
          { t: "choice", src: "settlement-key#37", q: "What goes on the initial Net Sheet?", options: [
            { a: "Only the medical bills", fb: "The Net Sheet runs from the settlement down to the net: settlement, fees, expenses, medical bills and liens." },
            { a: "The settlement and the client's net only", fb: "It shows every line between them: fees, expenses, medical bills and liens." },
            { a: "The settlement, the fee, the expenses, the medical bills and the liens, down to the total net settlement", ok: true, fb: "Right. Draft it up to the point where you send the Reduction Requests, then ✓ Check initial sheet." }
          ] },
          { t: "choice", src: "reductions-key#23", q: "How do you work out your maximum offer on a provider's bill?", options: [
            { a: "Compare the final bill to the standard pricing for that treatment, which can vary by state", ok: true, fb: "Right. Identify the final bill or lien and compare it to standard pricing: that sets your maximum offer." },
            { a: "Offer whatever the client says they can afford", fb: "The maximum offer comes from comparing the final bill to standard pricing for the treatment." },
            { a: "Always offer half the bill", fb: "There's no fixed percentage. Compare the final bill to the standard pricing for that treatment." }
          ] },
          { t: "choice", src: "reductions-key#26", q: "Why are Letter of Protection (LOP) prices usually higher than cash prices?", options: [
            { a: "LOP providers give better care", fb: "The care is the same. LOP prices are higher because of payment risk and the reductions providers expect." },
            { a: "LOP prices are set by state law", fb: "LOP prices are not regulated and vary widely by provider and region." },
            { a: "Delayed payment risk, a higher default rate, and expected attorney negotiations: providers build in a margin for reductions", ok: true, fb: "Right. That margin is part of why a reduction request on an LOP bill is reasonable." }
          ] },
          { t: "choice", src: "reductions-key#20", q: "John Doe's medical bills are lien-free. Should you still ask for reductions?", options: [
            { a: "No: without a lien, there's nothing to negotiate", fb: "Even lien-free bills are worth negotiating, so the client keeps more of the settlement." },
            { a: "Yes: it's still wise to negotiate them lower and settle them from the total settlement", ok: true, fb: "Right. The goal is a higher net for the client, and no debt collector calls after the case closes." },
            { a: "Only if the bills are higher than the settlement", fb: "Negotiate them whatever their size: every reduction increases the client's net." }
          ] },
          { t: "choice", src: "reductions-key#14", q: "A provider agrees on the phone to reduce John Doe's bill. When can the reduced amount be paid?", options: [
            { a: "Right away: a phone agreement is binding", fb: "No payment is made until the provider issues written confirmation of the new, reduced amount." },
            { a: "Once the client approves the figure", fb: "The trigger is the provider's written confirmation, reviewed for accuracy and saved to the case file." },
            { a: "Only after the provider issues written confirmation of the new amount, and you've reviewed it and saved it to the case file", ok: true, fb: "Right. No written payoff, no reduction." }
          ] },
          { t: "choice", src: "reductions-key#24", q: "How is a reduction request preferably sent?", options: [
            { a: "By text message to the billing manager", fb: "Send it by email or snail mail, so there's a written record." },
            { a: "Only in person at the provider's office", fb: "The deck says email or snail mail is preferred." },
            { a: "By email or snail mail", ok: true, fb: "Right. Then negotiate until the goal is met, and follow up until a response is received." }
          ] },
          { t: "choice", src: "reductions-key#22", q: "John Doe's medical bills add up to more than his settlement. What is your job?", options: [
            { a: "Tell John Doe he'll get nothing", fb: "Your job is to negotiate with the providers so the client still receives something." },
            { a: "Contact each provider and negotiate reductions so John Doe still receives something from the settlement", ok: true, fb: "Right. It's your job to ask providers for reductions, so he isn't left with nothing, or with debt collectors calling later." },
            { a: "Pay the bills in the order they arrived until the money runs out", fb: "That leaves unpaid bills and no net. Negotiate reductions first." }
          ] },
          { t: "choice", src: "reductions-key#29", q: "A Miami provider bills $2,200.00 for John Doe's cervical MRI under an LOP. The deck's price table shows $550.00 cash for the same scan. How does that help you?", options: [
            { a: "It doesn't: LOP and cash prices can't be compared", fb: "Comparing the final bill to standard pricing is exactly how you set your maximum offer." },
            { a: "It proves the bill is fraudulent", fb: "LOP prices are higher for known reasons (payment risk, expected reductions). The comparison supports a reduction, not a fraud claim." },
            { a: "It's the standard pricing you compare the bill against to set your maximum offer for the reduction", ok: true, fb: "Right. The LOP rate includes a margin for expected reductions, so asking for a reduction is reasonable." }
          ] }
        ]
      },
      {
        title: "Process questions",
        brief: ["Choose what you would do next on the job."],
        steps: [
          { t: "choice", src: "settlement-key#8", proc: true, q: "The attorney confirms in writing that John Doe accepted the offer. The defense's release arrives. What do you do next?", options: [
            { a: "Send it to John Doe to sign and return", fb: "Review it first: flag unusual terms for the attorney, and make sure it's explained to him before he signs." },
            { a: "Review it, flag any unusual terms for the attorney, and make sure it's reviewed with John Doe before he signs", ok: true, fb: "Right. Acceptance is confirmed in writing, then the release is reviewed with the client and signed." },
            { a: "Send it to the carrier with the W-9", fb: "The carrier needs the signed release. It's reviewed with the client and signed first." }
          ] },
          { t: "choice", src: "settlement-key#31", proc: true, q: "The release says the law firm will indemnify the defendant for any of John Doe's liens. What do you do?", options: [
            { a: "Strike the clause and send the release back", fb: "Never edit the release yourself. Flag it for the attorney." },
            { a: "Have John Doe sign: it binds the firm, not him", fb: "A clause making the lawyer or firm indemnify is a red flag. Flag it for the attorney before anything is signed." },
            { a: "Flag it to the attorney as a red flag before anything is signed", ok: true, fb: "Right. A clause making the lawyer or firm indemnify is a red flag. Ethics opinions treat it as prohibited." }
          ] },
          { t: "order", proc: true, q: "Put your Day 4 case activity in order.", items: [
            "Download the Settlement Release(s)",
            "Email the release(s) to your trainer",
            "Receive the fully executed release back",
            "Square each bill with the PIP log on the initial Net Sheet",
            "Run ✓ Check initial sheet",
            "Send the Reduction Requests"
          ] },
          { t: "choice", src: "reductions-key#23", proc: true, q: "You've identified the final bill from Riverton Spine & Rehab. What do you do before you send the reduction request?", options: [
            { a: "Compare the final amount to the standard pricing for that treatment to set your maximum offer", ok: true, fb: "Right. Identify the final bill, compare it to standard pricing (which can vary by state), send the request, then negotiate until the goal is met." },
            { a: "Ask the provider what reduction it usually gives", fb: "Work out your own maximum offer first, from standard pricing." },
            { a: "Pay the bill so the provider is willing to talk", fb: "Nothing is paid before the reduction is agreed in writing." }
          ] },
          { t: "choice", src: "reductions-key#14", proc: true, q: "The provider's billing office agrees on the phone to reduce John Doe's $4,800.00 balance to $3,600.00. What do you do next?", options: [
            { a: "Update the Final Net Sheet to $3,600.00 and pay it", fb: "Not yet. Get the agreement in writing first." },
            { a: "Ask for written confirmation of the $3,600.00, review it for accuracy, and save it to the case file", ok: true, fb: "Right. Then the reduced figure goes on the Final Net Sheet and is paid after attorney review." },
            { a: "Tell John Doe his net just went up", fb: "Get the written confirmation first: until then, the reduction isn't final." }
          ] }
        ]
      }
    ]
  },

  "cs3e-check": {
    title: "Day 3 Knowledge Check",
    rev: 2,
    intro: "Check what you learned today about ERISA plans, Medicare, Medicaid and VA liens.",
    scenarios: [
      {
        title: "ERISA & Government Plans",
        brief: ["Answer each question from the ERISA & Government Plan Liens slides and the Health Plan Guide."],
        steps: [
          { t: "choice", src: "erisa-key#1", q: "The plan is self-funded ERISA. Can you lean on the Made Whole Doctrine to reduce the lien?", options: [
            { a: "No: Made Whole (and Common Fund) may not apply to ERISA liens; negotiation depends on the plan documents", ok: true, fb: "Right. Made Whole protects the client first under state law, but federal ERISA can override it." },
            { a: "Yes: Made Whole always protects the client first", fb: "Made Whole is a state law doctrine. It may not apply to a self-funded ERISA plan." },
            { a: "Yes, but only if the settlement is under $10,000.00", fb: "There is no such threshold. Made Whole may not apply to ERISA liens at all." },
          ] },
          { t: "choice", src: "erisa-key#11", q: "The plan's letter never mentions ERISA. Can you treat the plan as non-ERISA?", options: [
            { a: "Yes: if it isn't mentioned, it isn't ERISA", fb: "That's a common pitfall. ERISA can still apply, so request the plan documents." },
            { a: "Yes, as long as the card shows a big insurer's logo", fb: "Logos like BCBS or UHC don't mean non-ERISA. Request the plan documents." },
            { a: "No: ERISA can still apply, so request the plan documents to confirm", ok: true, fb: "Right. An ERISA card can look like a standard HMO card. The plan documents (the SPD) settle it." },
          ] },
          { t: "choice", src: "erisa-key#17", q: "John Doe asks whether his ERISA plan will agree to a reduction. What do you do?", options: [
            { a: "Tell him a reduction is likely so he isn't worried", fb: "Don't promise reductions or give ERISA opinions to clients. Escalate to the attorney." },
            { a: "Don't promise a reduction or share ERISA opinions; escalate to the attorney", ok: true, fb: "Right. ERISA's don'ts: promise reductions, apply state law arguments, negotiate without approval, or communicate ERISA opinions to clients." },
            { a: "Explain the state's Made Whole rule to him", fb: "State law arguments may not apply to ERISA, and ERISA opinions aren't shared with the client." },
          ] },
          { t: "choice", src: "erisa-key#4", who: "EOB", line: "Administered by BCBS of Georgia · Plan Sponsor: Lakeside Freight, Inc. · Self-funded group health plan", q: "What kind of plan is this, and what governs its reduction?", options: [
            { a: "Fully insured BCBS: state law governs", fb: "BCBS is only the administrator (ASO) for a self-funded employer plan. That makes it ERISA self-funded, not state-regulated." },
            { a: "ERISA self-funded: federal law and the plan's own terms; Made Whole and Common Fund may not apply", ok: true, fb: "Right. The employer is the plan sponsor and funds the plan. A BCBS logo doesn't mean non-ERISA." },
            { a: "Medicaid: the state statute governs", fb: "There's no state agency here: an employer plan, self-funded, administered by BCBS." },
          ] },
          { t: "choice", src: "guide:d2-plan-guide#Whose law governs the reduction", who: "Lien letter", line: "Peach State Health Plan · Fully insured group policy GRP-41208 · Notice of subrogation interest", q: "What governs this plan's reduction?", options: [
            { a: "Federal ERISA preemption: the plan's terms override state law", fb: "That's for a self-funded plan. This policy is fully insured, so state law governs." },
            { a: "Nothing: health plans can't claim a share of a settlement", fb: "It can, through subrogation. The question is whose rules apply: here, the state's." },
            { a: "State law: the insurance company pays the claims, so the state regulates it", ok: true, fb: "Right. A fully insured employer plan is still an ERISA plan, but ERISA's savings clause leaves insurance to the states: the carrier pays, state insurance law governs the reduction, and the lien is easier to reduce." },
          ] },
          { t: "choice", src: "erisa-key#11", who: "Letter", line: "Equian, on behalf of the Lakeside Freight, Inc. Employee Health Plan · Reimbursement demand: $8,420.00", q: "What do you do before you negotiate?", options: [
            { a: "Pay the $8,420.00 so the file can close", fb: "Never pay an unverified figure. Confirm the plan type and audit the itemization first." },
            { a: "Ignore it: recovery vendors aren't lien holders", fb: "The vendor asserts the plan's rights. Verify the plan and the claim, then negotiate." },
            { a: "Confirm the plan's funding and terms: request the plan documents (SPD) and an itemized lien", ok: true, fb: "Right. Equian is a recovery vendor, not the administrator. The plan's rights come from the plan document, so check it." },
          ] },
          { t: "choice", src: "erisa-key#37", who: "Letter", line: "Department of Veterans Affairs · Office of General Counsel · Notice of claim for medical care provided", q: "How is this claim handled?", options: [
            { a: "Under state law, like a fully insured plan", fb: "The VA's claim is federal: the Federal Medical Care Recovery Act (42 U.S.C. § 2651) against the person at fault, and 38 U.S.C. § 1729 against insurers (auto, no-fault, workers' comp). State insurance law doesn't govern it." },
            { a: "As a federal recovery claim: send the Revenue Law Group the Request for VA Billing, wait for its ledger of billed charges (about 60 days), and resolve it with the VA before disbursing", ok: true, fb: "Right. The VA's Office of General Counsel's Revenue Law Group asserts it, under 42 U.S.C. § 2651 (the person at fault) and 38 U.S.C. § 1729 (insurers). Don't follow up before the ledger's 60 days; dispute unrelated care in writing to the Revenue Law Group contact named in the Notice of Claim; negotiation is very limited (a written compromise or waiver), and the claim is paid at distribution." },
            { a: "John Doe handles it after the settlement", fb: "The claim is paid from the recovery. Resolve it before funds go out." },
          ] },
          { t: "pick", src: "erisa-key#5", q: "Which of these point to a self-funded ERISA plan? Select all that apply.", items: [
            { a: "The employer is listed as the Plan Sponsor", ok: true },
            { a: "The Summary Plan Description (SPD) says the plan is self-funded", ok: true },
            { a: "Claims are paid from an employer benefit fund", ok: true },
            { a: "The card has a BCBS logo" },
            { a: "The insurance company pays the claims from its own funds" }
          ], fb: "The employer as Plan Sponsor, an SPD that says self-funded, and claims paid from an employer benefit fund all point to a self-funded ERISA plan. A BCBS or UHC logo doesn't tell you either way, and when the insurance company pays the claims, the plan is fully insured: state law governs the reduction." },
          { t: "choice", src: "erisa-key#12", who: "EOB", line: "Claims administered by UMR · Group: Harbor Point Logistics Employee Benefit Plan", q: "What does UMR's name on this EOB tell you?", options: [
            { a: "UMR is a primary ERISA third-party administrator (TPA): the plan is most likely self-funded ERISA, so request the plan documents to confirm", ok: true, fb: "Right. A TPA or ASO usually means ERISA. Meritain is another primary ERISA TPA." },
            { a: "UMR is the recovery vendor, so it controls the lien", fb: "UMR administers the plan; it isn't a recovery vendor like Rawlings or Equian. And the plan's rights come from the plan document, not a vendor." },
            { a: "UMR is an insurance company, so state law governs the reduction", fb: "UMR is a third-party administrator. A TPA or ASO usually means a self-funded ERISA plan: request the plan documents." }
          ] },
          { t: "choice", src: "erisa-key#15", q: "John Doe's ERISA plan has a Summary Plan Description (SPD) that mentions a reimbursement right, but the full plan document is missing or doesn't match the SPD. How can that help John?", options: [
            { a: "It can't: the SPD alone always decides the lien", fb: "Under ERISA, enforcement requires clear and consistent plan terms. A gap between the SPD and the plan document is a reason to ask for a reduction." },
            { a: "Under ERISA, enforcement requires clear and consistent plan terms, so the gap can support a reduction", ok: true, fb: "Right. The administrator may agree to reduce the lien for lack of definitive language. Escalate to the attorney: never negotiate an ERISA lien without approval." },
            { a: "The lien is void, so the settlement can be disbursed without paying it", fb: "It doesn't void the lien. It's a reason to ask for a reduction, with the attorney's approval, before anything is disbursed." }
          ] }
        ]
      },
      {
        title: "Medicare, Medicaid & the VA",
        brief: ["Answer each question from the Medicare, Medicaid and VA slides and the Medicaid Lien Guide."],
        steps: [
          { t: "choice", src: "settlement-key#13", q: "Why is Medicare's lien letter so important to resolve before disbursing?", options: [
            { a: "If Medicare isn't repaid, it can recover its payments from anyone who received the settlement money, the law firm included, and double damages from the primary plan (the insurer)", ok: true, fb: "Right. Under 42 CFR 411.24(g) Medicare recovers the amount from any entity that received payment from the primary payer, including the attorney; the double damages of the Medicare Secondary Payer Act run against the primary plan that should have paid." },
            { a: "Medicare charges a late fee of 10% a month", fb: "The risk is Medicare recovering its payments from whoever received the settlement, the law firm included (and double damages from the primary plan)." },
            { a: "Medicare will cancel the client's coverage", fb: "The main risk is Medicare recovering its payments from whoever received the settlement, the law firm included (and double damages from the primary plan)." }
          ] },
          { t: "choice", src: "hs-essentials#49", q: "John Doe's case settles for $5,000.00, and he's a Medicare member. What option might apply?", options: [
            { a: "Medicare waives its lien entirely", fb: "Medicare doesn't waive it. Under the Fixed Percentage Option it accepts 25% of the settlement." },
            { a: "Medicare takes 50% of the lien amount", fb: "The fixed option is 25% of the settlement amount, not a share of the lien." },
            { a: "Medicare accepts 25% of the settlement, whatever the size of its lien", ok: true, fb: "Right. It's the Fixed Percentage Option for physical-trauma settlements of $10,000.00 or less (the ceiling since 10/02/2023). It's quite uncommon." }
          ] },
          { t: "choice", src: "liens-key#15", q: "Medicaid has paid for John Doe's accident care and the case is settling. What should you keep in mind?", options: [
            { a: "Medicaid's lien covers medical and lost wages", fb: "Medicaid liens are limited to medical expenses only." },
            { a: "Every state lets you negotiate a Medicaid lien the same way", fb: "Each state has its own Medicaid recovery process, and not all states allow negotiation." },
            { a: "Its lien is limited to medical expenses, the state's rules control any reduction, and the case isn't closed until the lien release is confirmed", ok: true, fb: "Right. Pay the final lien, get the lien release and satisfaction confirmation, and upload them to the case file and lien tracking system." }
          ] },
          { t: "choice", src: "erisa-key#29", who: "Notice", line: "Notice of Lien · State Department of Community Health (Medicaid) · Recipient: John Doe", q: "Whose rules govern this lien?", options: [
            { a: "The state's Medicaid recovery statute and process", ok: true, fb: "Right. Medicaid is state-administered: its lien and any reduction follow the state's statute, and not every state allows negotiation." },
            { a: "ERISA: it's a health plan", fb: "Medicaid is a government program, not an ERISA plan." },
            { a: "The treating provider's billing policy", fb: "This is Medicaid's own lien, under state law." }
          ] },
          { t: "choice", src: "hs-essentials#45", who: "Letter", line: "Benefits Coordination & Recovery Center · Conditional Payment Letter · Medicare beneficiary: John Doe", q: "What does this letter mean for the settlement?", options: [
            { a: "Medicare has paid conditionally and must be repaid: review it for unrelated services, and get the final demand before disbursing", ok: true, fb: "Right. Under the Medicare Secondary Payer statute, Medicare pays conditionally when another party is liable, then recovers from the settlement." },
            { a: "It's a courtesy notice: disburse and let Medicare bill the client", fb: "Medicare's claim follows the settlement funds. It has to be resolved before money goes out." },
            { a: "Treat it like an ERISA plan and negotiate under the plan's terms", fb: "Medicare follows its own federal recovery rules, not an ERISA plan's terms." }
          ] },
          { t: "choice", src: "hs-essentials#44", q: "John Doe is a Medicare member. How do you open Medicare subrogation?", options: [
            { a: "Wait until the case settles, then call Medicare", fb: "Medicare subrogation is opened as soon as the case is set up, whether or not he was treated under Medicare." },
            { a: "Ask the treating hospital to notify Medicare", fb: "The firm opens it: send Medicare's BCRC the Proof of Representation John signed (or his Consent to Release), or open the case on the Medicare portal (MSPRP)." },
            { a: "Send Medicare's Benefits Coordination & Recovery Center the Proof of Representation John Doe signed (or his Consent to Release), or open the case on the Medicare Secondary Payer Recovery Portal (MSPRP)", ok: true, fb: "Right. Do it as soon as the case is set up: Medicare clients are the exception to waiting for paid bills. The Proof of Representation lets the firm act for John; a Consent to Release only lets the BCRC share his information with the firm." }
          ] },
          { t: "choice", src: "hs-essentials#48", q: "John Doe's case has settled and you've requested Medicare's final lien. What will Medicare ask you to complete?", options: [
            { a: "A new Proof of Representation", fb: "The Proof of Representation is already on file from when the case was opened. At settlement, Medicare asks for the Settlement Detail Document." },
            { a: "The Settlement Detail Document, so it can work out what it's owed and whether the case qualifies for a reduction", ok: true, fb: "Right. The settlement details (gross amount, fees and costs) drive Medicare's final demand." },
            { a: "An Abundance Letter", fb: "An Abundance Letter is for a paid claim missing from a lien. Medicare's final demand needs the Settlement Detail Document." }
          ] },
          { t: "choice", src: "guide:d3-medicaid-guide#Medicaid vs. Medicare", who: "Letter", line: "Benefits Coordination & Recovery Center · Final Demand · Medicare beneficiary: John Doe · Amount due: $3,184.50", q: "How long do you have to pay it?", options: [
            { a: "60 days from the Final Demand", ok: true, fb: "Right. Medicare's deadline is 60 days from the Final Demand. Pay it, get the proof of satisfaction, and upload it to the case file." },
            { a: "Until John Doe's share has gone out", fb: "Medicare is paid before John's share goes out, within 60 days of the Final Demand." },
            { a: "The state's rules decide", fb: "That's Medicaid. Medicare is federal: 60 days from the Final Demand." }
          ] },
          { t: "number", src: "guide:d3-medicaid-guide#State formulas: examples", unit: "$", tol: 0.01, answer: 14000, slips: [[15000, "That's what Medicaid paid: it takes the lesser of that and its half, $14,000.00."], [28000, "That's what remains: Medicaid takes half of it."], [19000, "That leaves the deemed fees in: take them off before halving."], [12333.33, "That deems the fees 33⅓%: the formula deems them 25%."]], q: "John Doe's Florida case settles for $40,000.00, with $2,000.00 in taxable costs. Medicaid paid $15,000.00. Using the Florida formula in the Medicaid Lien Guide, how much does Medicaid take?", fb: "Fees are deemed 25%: $10,000.00. $40,000.00 − $10,000.00 − $2,000.00 = $28,000.00, and Medicaid takes half: $14,000.00, which is under its cap of what it paid ($15,000.00). The attorney can ask an administrative judge for a lower amount." },
          { t: "choice", src: "erisa-key#41", q: "On File D (the course's VA practice file), John Doe's VA claim is large, and he's facing hardship. What can you expect from the VA?", options: [
            { a: "The same room to negotiate as an ERISA plan", fb: "Negotiation with the VA is very limited compared with ERISA, and most reductions need attorney review." },
            { a: "Maybe a written compromise or waiver under 38 U.S.C. § 1729(c)(1), requested from the Revenue Law Group through the attorney; negotiation is very limited", ok: true, fb: "Right. The VA takes nothing off by formula: a hardship reduction is a compromise or waiver the Revenue Law Group approves in writing (§ 1729(c)(1); larger ones need the Department of Justice). Only accident-related care is reimbursed, so review the ledger of billed charges too." },
            { a: "The VA has to waive its lien when a client is facing hardship", fb: "Nothing makes the VA waive it. It may allow a hardship reduction, but negotiation is very limited and most reductions need attorney review." }
          ] }
        ]
      },
      {
        title: "Process questions",
        brief: ["Put the day's workflows in order, and pick the next step."],
        steps: [
          { t: "order", src: "erisa-key#23", proc: true, q: "Put Medicare's lien workflow in order.", items: [
            "Identify Medicare involvement: age 65+, SSDI, ESRD or ALS",
            "Report the injury claim to the BCRC with the accident and client details",
            "Review the Conditional Payment Letter for unrelated services",
            "Dispute unrelated charges with records or physician letters",
            "Receive the Final Demand Letter with the amount owed",
            "Pay, get proof of satisfaction, and upload it to the case file"
          ] },
          { t: "order", src: "erisa-key#26", proc: true, q: "Put the Medicaid lien steps in order.", items: [
            "Notify the State Medicaid Recovery Unit with the accident, attorney and claim details",
            "Request the statutory lien calculation",
            "Apply the state's own reduction rules",
            "Negotiate, if the state allows it",
            "Pay the agency and get the lien release and satisfaction confirmation"
          ] },
          { t: "choice", src: "erisa-key#18", proc: true, q: "An ERISA plan's adjuster turns down your reduction request on a phone call. What is the next step in the escalation flow?", options: [
            { a: "Tell John Doe the plan won't budge", fb: "Don't share ERISA opinions with the client. Follow the escalation flow: supervisor review comes next." },
            { a: "Ask for a supervisor review", ok: true, fb: "Right. Phone call to the adjuster, then supervisor review, then a written justification, then attorney escalation." },
            { a: "Go straight to the attorney", fb: "The attorney is the last step. After the adjuster's no, ask for a supervisor review, then send a written justification." }
          ] },
          { t: "choice", src: "guide:d3-medicaid-guide#What the Supreme Court says", proc: true, q: "The state Medicaid agency's final lien claims more than the medical part of John Doe's settlement. What do you do?", options: [
            { a: "Flag it for the attorney, and hold the disputed amount in trust", ok: true, fb: "Right. Allocation arguments (Ahlborn, Wos, Gallardo) are the attorney's: you flag them, and hold the disputed amount in trust." },
            { a: "Pay the full amount so the case can close", fb: "Medicaid's recovery is limited to the settlement's medical part. Flag it for the attorney, and hold the disputed amount in trust." },
            { a: "Pay only the medical part yourself, and send the rest to John Doe", fb: "Don't decide the allocation yourself or release the disputed money: flag it for the attorney, and hold the disputed amount in trust." }
          ] },
          { t: "choice", src: "erisa-key#39", proc: true, who: "VA itemized charges", line: "John Doe · Emergency care and MRI after the accident · Routine diabetes follow-up", q: "What do you do before the VA's lien is paid?", options: [
            { a: "Pay it all: the VA decides what's related", fb: "Only accident-related treatment can be reimbursed. Ask the VA to take the diabetes follow-up off, with the documentation." },
            { a: "Ask the VA to take off the diabetes follow-up, with the records that show it isn't accident-related", ok: true, fb: "Right. Only accident-related care can be reimbursed: review the itemized charges for accident relation, dates of service and services not covered, and keep the documentation." },
            { a: "Have John Doe pay for the diabetes care out of his share", fb: "Unrelated care shouldn't be on the lien at all. Ask the VA to take it off, with the documentation." }
          ] }
        ]
      }
    ]
  },

  "cs5-check": {
    title: "Day 5 Knowledge Check",
    intro: "Check what you learned today: closing and disbursement, and the live demo (the Reduction Request, the Final Net Sheet, the Closing Statement and their naming conventions).",
    scenarios: [
      {
        title: "Knowledge questions",
        brief: ["Answer each question from the Demo Guide and today's case work. Client: John Doe."],
        steps: [
          { t: "choice", src: "closing-key#2", q: "Your file has an out-of-date bill for one of John Doe's providers. What do you do before you send the Reduction Request?", options: [
            { a: "Request the updated bill and payoff, so the provider sends the corrected bill", ok: true, fb: "Right. Request updated bills and payoffs wherever the file is out of date, then work from the corrected figures." },
            { a: "Use the old bill: the reduction will cover any difference", fb: "A reduction worked from an out-of-date bill is wrong from the start. Request the updated bill first." },
            { a: "Estimate the new balance yourself", fb: "Don't estimate. Request the updated bill and payoff from the provider." }
          ] },
          { t: "choice", src: "guide:d5-guide#First half: Initial Net Sheet Drafting and Medical Reduction Request", q: "How do you name the Reduction Request file for Medview Inc.?", options: [
            { a: "Medview Inc. - Reduction Request - DOE, JOHN", fb: "The format is MED - Provider's name - Reduction Request (your first name only)." },
            { a: "MED - Medview Inc. - Reduction Request (your first name)", ok: true, fb: "Right. MED - Provider's name - Reduction Request, with your first name only in brackets." },
            { a: "MED - Medview Inc. - Lien Balance Verification (your first name)", fb: "That's the LV request's name. A reduction request is MED - Provider's name - Reduction Request (your first name)." }
          ] },
          { t: "choice", src: "guide:d5-guide#First half: Initial Net Sheet Drafting and Medical Reduction Request", q: "What subject line goes on the Reduction Request email?", options: [
            { a: "John Doe - Medview Inc. - Request for Lien Verification", fb: "That's the LV subject line. The reduction request uses Type of Request | LAST NAME, FIRST NAME." },
            { a: "DOE, JOHN - Closing Statement and Settlement Release Form/s", fb: "That's the Closing Statement email. The reduction request is Billing Reduction Request | DOE, JOHN." },
            { a: "Billing Reduction Request | DOE, JOHN", ok: true, fb: "Right. Type of Request | LAST NAME, FIRST NAME of the client." }
          ] },
          { t: "choice", src: "guide:d5-guide#First half: Initial Net Sheet Drafting and Medical Reduction Request", q: "In the Reduction Request email to the provider, how do you identify the client?", options: [
            { a: "By the client's last name, first name and date of loss (DOL)", ok: true, fb: "Right. The template thanks the provider for the care given to the client, LAST NAME, FIRST NAME - DOL mm/dd/yyyy, then asks for help reducing the bill." },
            { a: "By the claim number only", fb: "The template names the client, LAST NAME, FIRST NAME, and gives the DOL." },
            { a: "You don't: the attachment has the details", fb: "The email itself names the client and the DOL, so the provider can find the account." }
          ] },
          { t: "choice", src: "guide:d5-guide#First half: Initial Net Sheet Drafting and Medical Reduction Request", q: "How do you sign the Reduction Request email?", options: [
            { a: "With your first name only", fb: "Use the full signature: your complete name, Settlement and Liens Specialist, your work email and the office phone number." },
            { a: "With your complete name, Settlement and Liens Specialist, your work email and the office phone number", ok: true, fb: "Right. That's the Demo Guide's signature block." },
            { a: "With the attorney's name", fb: "You sign as yourself, the Settlement and Liens Specialist, with your work email and the office phone number." }
          ] },
          { t: "choice", src: "guide:d5-guide#Reference materials", q: "A provider can't be easily identified from the file. Where do you look?", options: [
            { a: "Ask the client to find out", fb: "Look it up yourself: Google search, or the NPI lookup sites (npino.com or npidb.org)." },
            { a: "Leave the provider off the Net Sheet", fb: "Every provider belongs on the Net Sheet. Identify it with Google or an NPI lookup." },
            { a: "Google search, or a National Provider Identifier (NPI) lookup site such as npino.com or npidb.org", ok: true, fb: "Right. The Demo Guide points to these for providers that aren't easily identifiable." }
          ] },
          { t: "choice", src: "closing-key#1", q: "What goes into the Final Net Sheet?", options: [
            { a: "The corrected bills, the updated payoffs and each agreed reduction", ok: true, fb: "Right. Then ✓ Check final sheet: your Closing Statement must match it exactly." },
            { a: "The same figures as the initial Net Sheet", fb: "The final sheet replaces them with the corrected bills, updated payoffs and agreed reductions." },
            { a: "The reductions you asked for, before the providers reply", fb: "Only agreed reductions go on the final sheet, with the corrected bills and updated payoffs." }
          ] },
          { t: "choice", src: "closing-key#8", q: "How do you name the Closing Statement file?", options: [
            { a: "MED - John Doe - Closing Statement (your first name)", fb: "The MED prefix is for provider documents. It's Client's Name – Closing Statement (your name)." },
            { a: "John Doe – Closing Statement (your name)", ok: true, fb: "Right. Client's Name – Closing Statement (your name)." },
            { a: "Closing Statement | DOE, JOHN", fb: "That reads like a subject line. The file is Client's Name – Closing Statement (your name)." }
          ] },
          { t: "choice", src: "guide:d5-guide#Second half: Final Net Sheet Drafting and Closing Statement Drafting", q: "John Doe's case settled on both the BI and UM claims. How do you name the release forms?", options: [
            { a: "One file: John Doe – Settlement Release Forms", fb: "Name each form by its type, one per settlement." },
            { a: "John Doe – Settlement Release Form 1 and Form 2", fb: "Name them by type, BI and UM, not by number." },
            { a: "John Doe – Settlement Release Form BI, and John Doe – Settlement Release Form UM", ok: true, fb: "Right. With two types of settlement, each Settlement Release Form is named by its type." }
          ] },
          { t: "choice", src: "closing-key#8", q: "What subject line goes on the email sending John Doe his Closing Statement and releases, and what does it ask him to do?", options: [
            { a: "DOE, JOHN - Closing Statement and Settlement Release Form/s, asking him to review, sign and return the documents", ok: true, fb: "Right. LAST NAME, FIRST NAME - Closing Statement and Settlement Release Form/s. The template congratulates him and asks him to review, sign and return them." },
            { a: "Billing Reduction Request | DOE, JOHN, asking him to call the providers", fb: "That's the reduction request subject line. The client's email asks him to review, sign and return the documents." },
            { a: "Your Settlement Check, telling him his funds are on the way", fb: "The subject is DOE, JOHN - Closing Statement and Settlement Release Form/s, and it asks for his review and signature." }
          ] },
          { t: "choice", src: "guide:d5-guide#First half: Initial Net Sheet Drafting and Medical Reduction Request", q: "What do you attach to the Reduction Request email you send Medview Inc.?", options: [
            { a: "John Doe's signed Closing Statement", fb: "The Closing Statement goes to the client later. The provider gets the bill reduction request letter." },
            { a: "The bill reduction request letter you drafted, named MED - Medview Inc. - Reduction Request (your first name)", ok: true, fb: "Right. The email asks the provider to see the attached bill reduction request for the client." },
            { a: "Nothing: the email body is the request", fb: "The email points the provider to the attached bill reduction request letter." }
          ] },
          { t: "choice", src: "closing-key#6", q: "What does the Closing Statement show?", options: [
            { a: "Only John Doe's net amount", fb: "It's the full financial breakdown: the gross, the fee and how it was computed, each cost, each bill and lien, and the net." },
            { a: "The settlement amount and the attorney's fee", fb: "It also itemizes each cost, each bill and lien at its agreed amount, and the net." },
            { a: "The gross settlement and how the fee was computed, each case cost itemized, each bill and lien at its agreed amount, and the client's net, signed by the client", ok: true, fb: "Right. It's the full financial breakdown of the case." }
          ] },
          { t: "choice", src: "settlement-key#37", q: "John Doe's fee agreement sets a 33⅓% fee on a $40,000.00 settlement. What fee goes on the Closing Statement?", options: [
            { a: "$13,333.33", ok: true, fb: "Right. $40,000.00 × 33⅓% = $13,333.33, and the statement shows how it was computed." },
            { a: "$13,200.00", fb: "That's 33%. A third of $40,000.00 is $13,333.33." },
            { a: "$16,000.00", fb: "That's 40%. The fee agreement here is 33⅓%: $13,333.33." }
          ] },
          { t: "choice", src: "closing-key#12", q: "The settlement check was deposited this morning. When can the disbursements go out?", options: [
            { a: "Today, since the check is in the bank", fb: "Nothing is disbursed until the funds clear in the trust account." },
            { a: "Once the funds clear in the trust account", ok: true, fb: "Right. Paying out before the funds clear pays out money the trust account doesn't have yet." },
            { a: "As soon as the client signs the release", fb: "The release comes before the check. Disbursement waits for the funds to clear in trust." }
          ] },
          { t: "choice", src: "closing-key#16", q: "Every payment on John Doe's case has gone out. What should the case's trust ledger show?", options: [
            { a: "The fee, kept in trust for the firm", fb: "The fee is paid out too. The case's trust ledger ends at $0.00." },
            { a: "A small cushion for late bills", fb: "Nothing is left over. An unresolved amount stays in trust only until it's resolved, then the ledger ends at $0.00." },
            { a: "$0.00", ok: true, fb: "Right. Deposited funds minus every payment, the client's net included, leaves $0.00." }
          ] },
          { t: "choice", src: "closing-key#4", q: "What should a provider's final payoff letter say before Accounting pays from it?", options: [
            { a: "The lienholder and account, the agreed amount as payment in full with no balance billing, remittance details and an expiry date", ok: true, fb: "Right. After payment, follow it with a zero-balance letter. A client's promise to pay is never a substitute." },
            { a: "Just the amount owed", fb: "It should name the account, state the amount as payment in full with no balance billing, and give remittance details and an expiry date." },
            { a: "A thank-you to the client", fb: "It must be a usable payoff: account, amount in full, no balance billing, remittance details and an expiry date." }
          ] },
          { t: "choice", src: "closing-key#17", q: "Accounting has paid each lienholder from its payoff letter. What do you get back?", options: [
            { a: "Nothing: the cleared check is proof enough", fb: "Get a receipt or acknowledgment of satisfaction (a zero-balance letter) from each one." },
            { a: "A receipt or acknowledgment of satisfaction, such as a zero-balance letter, from each one", ok: true, fb: "Right. Save them with the final disbursement sheet and payoff letters in the case file." },
            { a: "A new itemized bill", fb: "The bill is settled. What you need is proof it's satisfied: a receipt or zero-balance letter." }
          ] },
          { t: "choice", src: "closing-key#18", who: "John Doe", line: "Do I have to pay taxes on my settlement?", q: "How do you answer?", options: [
            { a: "No, injury settlements are never taxed", fb: "Don't give tax advice. Clients go to a tax adviser." },
            { a: "Yes, on the whole amount", fb: "That's tax advice, which isn't your role. Refer him to a tax adviser." },
            { a: "Explain that you can't advise on taxes, and that he should ask a tax adviser", ok: true, fb: "Right. Clients go to tax advisers, never to the Settlement and Liens Specialist." }
          ] },
          { t: "choice", src: "closing-key#18", q: "Why does the carrier ask for the firm's W-9 before it issues the settlement check?", options: [
            { a: "To check the firm's bar license", fb: "The W-9 is a tax form: the carrier reports the gross proceeds it pays the attorney to the IRS." },
            { a: "The carrier reports the gross proceeds it pays to the attorney to the IRS, on Form 1099-MISC", ok: true, fb: "Right. Send the signed release and the W-9 so the check can issue." },
            { a: "To set up direct deposit to the client", fb: "The check is paid to the firm's trust account. The W-9 is for the carrier's tax reporting." }
          ] },
          { t: "choice", src: "guide:d5-guide", q: "How is the live demo split?", options: [
            { a: "One part: the Closing Statement only", fb: "There are two halves: the initial Net Sheet and Reduction Request, then the final Net Sheet and Closing Statement." },
            { a: "First half: the initial Net Sheet and the Medical Reduction Request; second half: the final Net Sheet and the Closing Statement", ok: true, fb: "Right. Keep the Demo Guide's reference materials open: they're the ones used in the sample demo." },
            { a: "First half: the LV request; second half: the Reduction Request", fb: "The LV request was Day 1's demo. Today: initial Net Sheet and Reduction Request, then final Net Sheet and Closing Statement." }
          ] }
        ]
      },
      {
        title: "Closing & Disbursement",
        brief: ["Answer each question from today's lessons: The Final Net Sheet & the Closing Statement, and Disbursement & the Trust Account. Client: John Doe."],
        steps: [
          { t: "choice", src: "closing-key#4", q: "A provider agreed to a reduction by phone yesterday. Can the figure go on John Doe's Final Net Sheet?", options: [
            { a: "Not until the agreed amount is confirmed in a written payoff letter", ok: true, fb: "Right. No payoff letter, no payment: a verbal figure is not a payoff." },
            { a: "Yes: the provider agreed to it", fb: "A verbal figure isn't final. Get the agreed amount in writing first." },
            { a: "Yes, if you note the call in the file", fb: "A call note isn't a payoff. The Final Net Sheet uses written figures only." }
          ] },
          { t: "choice", src: "closing-key#7", q: "After John signs the Closing Statement, a lienholder's final payoff comes in $120.00 higher. What do you do?", options: [
            { a: "Update the Net Sheet, prepare a new Closing Statement, and have John sign it again before anything goes out", ok: true, fb: "Right. Any change after the client signs means a new Closing Statement, signed again." },
            { a: "Pay the higher figure: it's only $120.00", fb: "John never pays a figure he hasn't seen. Prepare a new Closing Statement for his signature." },
            { a: "Pay the old figure and let the lienholder bill John", fb: "That leaves the lien open. Update the figures and get John's signature on the corrected statement." }
          ] },
          { t: "choice", src: "closing-key#12", q: "The settlement check was deposited this morning. When can the payments go out?", options: [
            { a: "Once the funds have cleared in the trust account, and the signed Closing Statement is on file", ok: true, fb: "Right. Good funds first: paying before the check clears means paying with other clients' money if it bounces." },
            { a: "Today: the check is from an insurance company", fb: "Rules vary by state, and some bar it outright. Wait for the funds to clear unless the attorney says otherwise." },
            { a: "As soon as John asks for his net", fb: "The funds must clear and the signed Closing Statement must be on file first." }
          ] },
          { t: "choice", src: "closing-key#13", q: "A health plan disputes part of what you offered, and the attorney hasn't resolved it yet. What happens to that amount?", options: [
            { a: "The disputed portion stays in trust until it's resolved; the undisputed amounts go out promptly", ok: true, fb: "Right. Hold only what's in dispute, pay the rest, and escalate to the attorney." },
            { a: "It goes to John, who can deal with the plan himself", fb: "A real claim to part of the money keeps that part in trust until the dispute is resolved." },
            { a: "Nothing goes out to anyone until the dispute is resolved", fb: "Undisputed funds go out promptly. Only the disputed portion is held." }
          ] },
          { t: "choice", src: "closing-key#17", q: "Every check has gone out on John Doe's file. What closes each lien?", options: [
            { a: "A written release, satisfaction or zero-balance letter from the lienholder, saved to the file and closed in the tracker", ok: true, fb: "Right. A lien is closed when the lienholder confirms it in writing, not when the check is mailed." },
            { a: "The cleared check", fb: "A cleared check isn't proof the lien is satisfied. Get the release in writing." },
            { a: "Nothing: once it's paid, it's closed", fb: "Without written proof, the client can be billed again later. Get the release." }
          ] }
        ]
      },
      {
        title: "Process questions",
        brief: ["Put the closing workflow in order, and pick the next step."],
        steps: [
          { t: "order", src: "closing-key#1", proc: true, q: "Put your Day 5 case work in order.", items: [
            "Request updated bills and payoffs where the file is out of date",
            "Get an answer on every Reduction Request (send any not yet sent)",
            "Finalize the Net Sheet with the agreed amounts and run ✓ Check final sheet",
            "Draft the Closing Statement to match the final Net Sheet",
            "Email the Closing Statement and Settlement Release Form(s) to John Doe"
          ] },
          { t: "order", src: "closing-key#14", proc: true, q: "Put the last stretch of closing in order, from the funds clearing to the ledger.", items: [
            "Confirm the funds have cleared in trust",
            "Pull every final balance again, in writing",
            "Prepare the itemized Closing Statement for attorney review",
            "Go through it with John Doe line by line and get his signature",
            "Send Accounting the Disbursement Request with the signed Closing Statement and executed release(s)",
            "Accounting disburses, holding back any disputed sum, and the ledger reconciles to $0.00",
            "Collect zero-balance letters and close the file"
          ] },
          { t: "choice", src: "closing-key#1", proc: true, q: "Medview Inc. emails a signed letter agreeing to reduce John Doe's bill. What do you do next?", options: [
            { a: "Email John Doe the good news and close the file", fb: "Not yet. The agreed figure goes on the Final Net Sheet first, then the Closing Statement." },
            { a: "Pay Medview right away", fb: "Payments wait until the funds clear and the client signs the Closing Statement." },
            { a: "Enter the agreed figure from the letter on the Final Net Sheet, then ✓ Check final sheet", ok: true, fb: "Right. Only agreed, written reductions go on the final sheet, and the Closing Statement must match it." }
          ] },
          { t: "choice", src: "closing-key#7", proc: true, q: "✓ Check final sheet ties out on John Doe's case. What do you do next?", options: [
            { a: "Draft the Closing Statement to match it exactly, named John Doe – Closing Statement (your name)", ok: true, fb: "Right. Then send it with the Settlement Release Form(s) to the client for review and signature." },
            { a: "Send the Reduction Requests", fb: "Those went out, and were answered, before the sheet was finalized. Next is the Closing Statement." },
            { a: "Send Accounting the Disbursement Request", fb: "Not yet. Accounting disburses only after the client signs the Closing Statement and the funds clear." }
          ] },
          { t: "choice", src: "guide:d5-guide#Before you close the file: the Disbursement Request to Accounting", proc: true, q: "Accounting has paid every lien, provider and the client's net. What closes the file?", options: [
            { a: "Shredding the paperwork", fb: "Keep it. Save the final disbursement sheet, payoff letters and receipts for audit or future reference." },
            { a: "Confirm every lien is resolved and Accounting's ledger is at $0.00, and save the Disbursement Ledger, payoff letters and receipts", ok: true, fb: "Right. Close-out means everything is resolved and documented." },
            { a: "Telling the providers the case is over", fb: "Close-out is your own check: every lien resolved, Accounting's ledger at $0.00, and the documents saved." }
          ] }
        ]
      }
    ]
  }
});
