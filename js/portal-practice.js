/* ============================================================
   🌐 Day 3's LSH portals (MediTrak™, PlanScope™, SubroLink™, StateClaim™): the Medicare, ERISA and Medicaid lien work done the way it's done at work, on the
   portal. Each one is a TRAINING REPLICA: a made-up name, a made-up address (.example, so nothing can ever be
   reached), no official seal or logo, and a banner on every page that says it is a simulation. Nothing a
   trainee enters leaves the page.

   Played by js/cs-practice.js like any simulation: a sim (or a scenario) with a `site` is drawn as that website
   (the address bar, the banner, the site's menu with the step's `page` lit, and what the page shows: `screen`),
   with the case file beside it. Steps are the usual kinds (choice, fields, number, order) plus `pick`:
   select every item that applies (items [{a, ok}]), one point per item classified right.

   All names, numbers and IDs are made up for training.
   ============================================================ */
(function () {
  const P = window.CS_PRACTICE = window.CS_PRACTICE || {};
  // 🧮 MediTrak's "estimate the Final Demand" step, from its figures: the answer, the box's tolerance and the feedback come
  // from one formula, done the way the lesson teaches it (the share of procurement costs rounded to a percentage with two
  // decimals, then related payments × (1 − that share)). The tolerance grows with the amount, so the unrounded share
  // (what Medicare's own letter uses) is right too on every case, a large one included. personal() below rebuilds it from
  // each case's own figures.
  const r2 = (n) => Math.round(n * 100) / 100;
  const usd = (n) => "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function demandStep(f){
    const bp = Math.round((f.fees + f.costs) / f.settlement * 10000), pct = bp / 100, share = bp / 10000;
    // (in whole cents and basis points, so a half cent rounds up as on paper)
    const answer = Math.round(Math.round(f.related * 100) * (10000 - bp) / 10000) / 100, exact = r2(f.related * (1 - (f.fees + f.costs) / f.settlement)), tol = r2(Math.max(0.5, f.related * 0.0001));
    // (🔎 slips, as js/cs-practice.js names them: the related payments before the reduction, Medicare's share itself, the share without the costs)
    const room = 2 * tol + 0.005, seen = [], slips = [[f.related, "That's the related payments before the reduction: Medicare takes off its share of the procurement costs."],
      [r2(f.related * share), "That's Medicare's share of the procurement costs: take it off the related payments."], [r2(f.related * (1 - f.fees / f.settlement)), "That leaves the case costs out of the procurement share."]]
      .filter(([v]) => { if(Math.abs(v - answer) <= room || seen.some((y) => Math.abs(y - v) <= room)) return false; seen.push(v); return true; });
    return { t: "number", page: "Final Demand", calc: f, unit: "$", answer, tol, slips,
      q: "Before the letter arrives, estimate the Final Demand. Medicare takes off its share of the procurement costs: related payments × (1 − (fees + costs) ÷ settlement).",
      fb: `(${usd(f.fees)} + ${usd(f.costs)}) ÷ ${usd(f.settlement)} = ${pct.toFixed(2)}%. ${usd(f.related)} × (1 − ${share.toFixed(4)}) = ${usd(answer)}.` +
        (exact !== answer ? " Medicare works it with the unrounded share, so its letter can be off from yours by that rounding alone (cents, not dollars): that still matches." : "") + " Check the letter against your figure." };
  }
  P.demandStep = demandStep;

  const MEDICARE = { name: "LSH MediTrak™", brand: "MEDITRAK", tag: "Medicare recovery: report, dispute, settle, pay · LSH training replica",
    url: "https://meditrak.lsh-training.example", color: "#12395E",
    nav: ["Case Lookup", "Report a Case", "Authorization", "Conditional Payments", "Dispute", "Settlement", "Final Demand", "Payment"] };
  const FILINGS = { name: "LSH PlanScope™", brand: "PLANSCOPE", tag: "Form 5500 plan filing search · LSH training replica",
    url: "https://planscope.lsh-training.example", color: "#2B4C7E",
    nav: ["Search Filings", "Results", "Filing Detail", "Schedules"] };
  const TPA = { name: "LSH SubroLink™", brand: "SUBROLINK", tag: "Health plan recovery portal · Summit Benefit Administrators (fictional)",
    url: "https://subrolink.lsh-training.example", color: "#1F5E55",
    banner: "Training simulation · Fictional company · Not a real website · Nothing you enter is sent anywhere",
    nav: ["Open a Claim", "Documents", "Plan Documents", "Itemized Lien", "Reduction Request", "Payment & Release"] };
  const MEDICAID = { name: "LSH StateClaim™", brand: "STATECLAIM", tag: "State Medicaid Third Party Liability recovery · LSH training replica",
    url: "https://stateclaim.lsh-training.example", color: "#5B2C6F",
    nav: ["Case Search", "Notice of Lien", "Claims History", "Settlement", "Lien Calculator", "Payment & Release"] };

  P["portal-medicare"] = {
    title: "LSH MediTrak™: the Medicare Lien",
    site: MEDICARE,
    intro: "John Doe is on Medicare, and Medicare paid for some of his accident care. Work his Medicare lien on LSH MediTrak™ from start to finish: report the case, authorize the firm, dispute what isn't related, submit the settlement, check the Final Demand and pay it on time. Today's date is 10/05/2026.",
    scenarios: [
      {
        title: "Report the case and dispute the Conditional Payment Letter",
        brief: [
          "Client: John Doe · DOB 04/22/1958 · Medicare Beneficiary Identifier (MBI) 1EG4-TE5-MK72 · Date of injury 03/14/2026 · rear-end collision",
          "Proof of Representation form, John Doe:",
          "· Signed: by John Doe on 04/02/2026",
          "· Authorizes: LSH Law Firm to act for him with Medicare on this injury",
          "Treatment ledger, John Doe:",
          "03/14/2026 · Riverton General ER",
          "04/09/2026 · Riverton Imaging MRI",
          "· 04/2026 to 06/2026 · Riverton PT",
          "· Riverton Orthopedics follow-ups",
          "Intake questionnaire, John Doe:",
          "· Medical history: John has had type 2 diabetes for years, treated by Valley Endocrinology.",
          "· Injuries: Nothing about his eyes was hurt in the crash."
        ],
        steps: [
          { t: "fields", issues: { title: "Case acknowledgment letter", kind: "letter", lines: ["Medicare recovery contractor: Case acknowledgment letter · dated 10/05/2026", "Beneficiary: John Doe · MBI 1EG4-TE5-MK72 · date of injury 03/14/2026", "Medicare case ID: 20261005-0042117", "We have opened a recovery case. Upload a Proof of Representation so we can share conditional payment information with your firm."] }, page: "Report a Case", src: "erisa-key#23", q: "Report John's injury case so the recovery contractor opens a Medicare recovery case. Enter what the file shows.", fields: [
            { label: "Beneficiary last name", re: "^doe$", answer: "Doe" },
            { label: "Medicare Beneficiary Identifier (MBI)", re: "^1EG4\\W*TE5\\W*MK72$", answer: "1EG4-TE5-MK72" },
            { label: "Date of injury (MM/DD/YYYY)", re: "^0?3/14/(20)?26$", answer: "03/14/2026" }
          ] },
          { t: "choice", issues: { title: "Conditional Payment Letter", kind: "ledger", lines: ["Conditional Payment Letter: issued 07/20/2026 · Medicare case ID 20261005-0042117 · total conditional payments $9,950.00", "03/14/2026 · Riverton General ER · neck strain, back contusion · $2,400.00", "04/09/2026 · Riverton Imaging · MRI, cervical spine · $1,650.00", "04/2026 to 06/2026 · Riverton PT · physical therapy, 18 visits · $3,100.00", "03/2026 to 06/2026 · Riverton Orthopedics · cervical sprain follow-ups · $1,000.00", "01/10/2026 · Valley Endocrinology · diabetes management · $1,180.00", "05/22/2026 · Clear Vision Eye Care · routine eye exam · $620.00", "This is not a final demand. Dispute any claim that is not related to the injury."] }, page: "Authorization", screen: ["Case reported · Medicare case ID 20261005-0042117", "Status: the firm can't see claims or dispute them until an authorization is on file"],
            q: "The portal asks for the document that lets the firm see John's conditional payments and dispute them. What do you upload?", options: [
            { a: "The Proof of Representation John signed", ok: true, fb: "Right. The Proof of Representation lets the firm act for John with Medicare: see the conditional payments, dispute them and get the Final Demand." },
            { a: "The HIPAA authorization John signed for Riverton General", fb: "That lets a hospital release records to the firm. Medicare needs its own Proof of Representation." },
            { a: "Nothing: as John's law firm, you're authorized already", fb: "Medicare won't share or discuss John's claims until the Proof of Representation is on file." }
          ] },
          { t: "pick", page: "Conditional Payments", screen: [
              "Conditional Payment Letter · issued 07/20/2026 · total conditional payments $9,950.00",
              "03/14/2026 · Riverton General ER · neck strain, back contusion · $2,400.00",
              "04/09/2026 · Riverton Imaging · MRI, cervical spine · $1,650.00",
              "04/2026 to 06/2026 · Riverton PT · physical therapy, 18 visits · $3,100.00",
              "03/2026 to 06/2026 · Riverton Orthopedics · cervical sprain follow-ups · $1,000.00",
              "01/10/2026 · Valley Endocrinology · diabetes management · $1,180.00",
              "05/22/2026 · Clear Vision Eye Care · routine eye exam · $620.00"],
            src: "erisa-key#23", q: "Select every claim to dispute as unrelated to the accident.", items: [
            { a: "03/14/2026 · Riverton General ER · $2,400.00" },
            { a: "04/09/2026 · Riverton Imaging MRI · $1,650.00" },
            { a: "04/2026 to 06/2026 · Riverton PT · $3,100.00" },
            { a: "03/2026 to 06/2026 · Riverton Orthopedics · $1,000.00" },
            { a: "01/10/2026 · Valley Endocrinology · $1,180.00", ok: true },
            { a: "05/22/2026 · Clear Vision Eye Care · $620.00", ok: true }
          ], fb: "The diabetes visit was before the accident, and the routine eye exam has nothing to do with it. Medicare only recovers for accident-related care, so dispute both." },
          { t: "choice", page: "Dispute", src: "erisa-key#24", q: "What do you send with the dispute?", options: [
            { a: "A short explanation for each claim, with the records that show it's unrelated (the diabetes history and the eye exam)", ok: true, fb: "Right. Name each claim, say why it's unrelated, and attach what proves it. Then watch the portal for the updated conditional payment amount." },
            { a: "The settlement release", fb: "The release says nothing about which care was for the accident. Send the records that show the claims are unrelated." },
            { a: "Nothing: Medicare removes unrelated claims by itself", fb: "It doesn't. Unless you dispute them with support, they stay in the amount Medicare recovers." }
          ] },
          { t: "number", issues: { title: "Dispute decision letter", kind: "letter", lines: ["Medicare recovery contractor: Dispute decision letter · dated 08/28/2026", "Medicare case ID 20261005-0042117", "Removed as unrelated: 01/10/2026 Valley Endocrinology $1,180.00 · 05/22/2026 Clear Vision Eye Care $620.00", "Updated conditional payments: $8,150.00. Submit the settlement information when the case settles."] }, page: "Conditional Payments", screen: ["Dispute decided 08/28/2026: Valley Endocrinology and Clear Vision Eye Care claims removed"],
            q: "After the dispute, what are Medicare's related conditional payments?", answer: 8150, tol: 0.01, unit: "$",
            slips: [[9950, "That's every conditional payment: dispute the Valley Endocrinology and Clear Vision Eye Care claims."], [8770, "That still counts the Clear Vision Eye Care eye exam, unrelated to the accident."], [9330, "That still counts the Valley Endocrinology claim, from before the accident."]], fb: "$2,400.00 + $1,650.00 + $3,100.00 + $1,000.00 = $8,150.00 ($9,950.00 − $1,180.00 − $620.00)." }
        ]
      },
      {
        title: "Submit the settlement, check the Final Demand, pay it",
        brief: [
          "Client: John Doe · Medicare case ID 20261005-0042117 · related conditional payments after the dispute $8,150.00",
          "Release executed: 09/15/2026",
          "· Total settlement: $60,000.00",
          "Retainer agreement, John Doe:",
          "· Attorney fee: 33⅓% · $20,000.00",
          "Case costs ledger, John Doe's case:",
          "· Records, filing fees and postage · $1,500.00"
        ],
        steps: [
          { t: "fields", issues: { title: "Final Demand letter", kind: "letter", lines: ["Medicare recovery contractor: Final Demand letter · dated 10/01/2026", "Medicare case ID 20261005-0042117 · beneficiary John Doe", "Total conditional payments $8,150.00 · procurement costs reduction $2,920.42 · amount due $5,229.58", "Payment is due within 60 days of the date of this letter. Interest is charged from the date of this letter on any amount not paid within 60 days.", "Make the check payable to Medicare and write the Medicare case ID on it."] }, page: "Settlement", src: "hs-essentials#48", q: "Submit the settlement information so Medicare issues its Final Demand.", fields: [
            { label: "Settlement date (MM/DD/YYYY)", re: "^0?9/15/(20)?26$", answer: "09/15/2026" },
            { label: "Total settlement amount", re: "^\\$?\\s?60,?000(\\.00)?$", answer: "$60,000.00" },
            { label: "Attorney fees", re: "^\\$?\\s?20,?000(\\.00)?$", answer: "$20,000.00" },
            { label: "Other procurement costs (besides the attorney fee)", re: "^\\$?\\s?1,?500(\\.00)?$", answer: "$1,500.00" }
          ] },
          Object.assign(demandStep({ related: 8150, fees: 20000, costs: 1500, settlement: 60000 }), { src: "guide:d3-medicaid-guide#Medicaid vs. Medicare" }),
          { t: "choice", page: "Final Demand", screen: ["Final Demand · dated 10/01/2026 · Medicare case ID 20261005-0042117", "Total conditional payments $8,150.00 · procurement costs reduction $2,920.42 · amount due $5,229.58", "Payment is due within 60 days of the date of this letter"],
            src: "guide:d3-medicaid-guide#Medicaid vs. Medicare", q: "When must the Final Demand be paid, and what happens if it isn't?", options: [
            { a: "Within 60 days of the letter (by 11/30/2026). After that, interest runs from the letter's date and the debt can be sent to the Treasury for collection", ok: true, fb: "Right. Pay inside the 60 days. Late, interest is charged from the date of the demand, and an unpaid debt can go to the Treasury. The firm can be liable too." },
            { a: "Whenever the case's other liens are settled", fb: "Medicare's clock doesn't wait for the other liens: 60 days from the Final Demand." },
            { a: "There's no deadline as long as the money is held in trust", fb: "Holding it isn't paying it. Interest starts after 60 days." }
          ] },
          { t: "choice", page: "Final Demand", src: "settlement-key#21", q: "John says he can't afford to lose $5,229.58 of his settlement. What can be done?", options: [
            { a: "Tell the attorney: the attorney can ask Medicare for a waiver (hardship) or a compromise, and the demand is still paid or appealed on time", ok: true, fb: "Right. A waiver or compromise request goes through the attorney, with John's finances. It doesn't stop the 60-day clock, so pay or appeal on time." },
            { a: "Promise John you'll get it cut in half", fb: "Never promise an outcome. A waiver or compromise is the attorney's request, and Medicare decides." },
            { a: "Skip Medicare and pay John in full", fb: "Medicare's right to be repaid comes first. Paying John without resolving it can make the firm pay twice." }
          ] },
          { t: "fields", issues: { title: "Zero-balance letter", kind: "letter", lines: ["Medicare recovery contractor: Zero-balance letter · dated 11/04/2026", "Medicare case ID 20261005-0042117 · beneficiary John Doe", "Payment received: $5,229.58 on 10/29/2026", "Balance due: $0.00. Medicare's recovery for this injury is closed. Keep this letter with the settlement file."] }, page: "Payment", q: "Pay the Final Demand from the trust account. Fill in the payment.", fields: [
            { label: "Payable to", re: "^medicare$", answer: "Medicare" },
            { label: "Amount", re: "^\\$?\\s?5,?229\\.58$", answer: "$5,229.58" },
            { label: "Medicare case ID (on the check or the payment)", re: "^20261005\\W*0042117$", answer: "20261005-0042117" }
          ] },
          { t: "order", page: "Payment", src: "erisa-key#24", q: "Put John's Medicare lien in order, from start to close.", items: [
            "Report the case and upload the Proof of Representation",
            "Review the Conditional Payment Letter and dispute unrelated claims",
            "Submit the settlement information",
            "Check the Final Demand against your estimate",
            "Pay within 60 days with the Medicare case ID",
            "Get the zero-balance confirmation and file it"
          ] }
        ]
      }
    ]
  };

  P["portal-erisa"] = {
    title: "LSH PlanScope™ & SubroLink™: the ERISA Plan Lien",
    intro: "John Doe's health plan paid for his care and wants it back. First find out on LSH PlanScope™ (the Form 5500 filing search) whether his plan is self-funded or fully insured. Then work the lien on LSH SubroLink™, the plan administrator's recovery portal: open the claim, send the right documents, get the plan documents, dispute the unrelated charges and ask for a reduction. Today's date is 10/05/2026.",
    scenarios: [
      {
        title: "Is the plan self-funded? Search its Form 5500",
        site: FILINGS,
        brief: [
          "Client: John Doe · DOL 03/14/2026 · employed by Hartwell Logistics, Inc.",
          "Health insurance card, John Doe:",
          "· Plan: Hartwell Logistics Employee Health Plan",
          "· Group: 77120",
          "· Administered by: Summit Benefit Administrators",
          "W-2, John Doe:",
          "· Employer: Hartwell Logistics, Inc.",
          "· Employer EIN: 58-2210947"
        ],
        steps: [
          { t: "fields", issues: { title: "Form 5500 filing list", kind: "ledger", lines: ["Form 5500 filings: Hartwell Logistics, Inc. · EIN 58-2210947 · plan year 2025", "Plan 501 · Hartwell Logistics Employee Health Plan · filed 07/28/2026", "Plan 001 · Hartwell Logistics 401(k) Savings Plan · filed 07/28/2026"] }, page: "Search Filings", q: "Search for John's employer's plan filings.", fields: [
            { label: "Plan sponsor name", re: "^hartwell logistics(,? inc\\.?)?$", answer: "Hartwell Logistics, Inc." },
            { label: "Sponsor EIN", re: "^58\\W*2210947$", answer: "58-2210947" }
          ] },
          { t: "choice", page: "Results", screen: [
              "2025 · Hartwell Logistics Employee Health Plan · plan 501 · Form 5500 filed 07/28/2026",
              "2025 · Hartwell Logistics 401(k) Savings Plan · plan 001 · Form 5500 filed 07/28/2026"],
            q: "Which filing do you open?", options: [
            { a: "The Employee Health Plan (plan 501)", ok: true, fb: "Right. Health plans are welfare plans, numbered 501 and up. The 401(k) (plan 001) is a retirement plan and has nothing to do with John's medical bills." },
            { a: "The 401(k) Savings Plan (plan 001)", fb: "That's a retirement plan. John's lien comes from the health plan: plan 501." },
            { a: "Either: they're the same plan", fb: "They're separate plans with separate filings. Open the health plan's." }
          ] },
          { t: "choice", issues: { title: "Form 5500 (2025): health plan 501", kind: "form", lines: ["Form 5500 (2025): Hartwell Logistics Employee Health Plan · plan 501", "Line 8b welfare benefit code: 4A (Health)", "Line 9a funding arrangement: (4) General assets of the sponsor", "Line 9b benefit arrangement: (4) General assets of the sponsor", "Schedules attached: C (service providers). Schedule A: none"] }, page: "Filing Detail", screen: [
              "Line 8b · welfare benefit code: 4A (Health)",
              "Line 9a · plan funding arrangement: (4) General assets of the sponsor",
              "Line 9b · plan benefit arrangement: (4) General assets of the sponsor",
              "Schedule A (Insurance Information): none attached · Schedule C attached (service providers)"],
            src: "erisa-key#4", q: "Is John's plan self-funded or fully insured?", options: [
            { a: "Self-funded: benefits are paid from the employer's general assets, and there's no Schedule A insurance contract", ok: true, fb: "Right. A self-funded ERISA plan's terms govern its reimbursement right, and state anti-subrogation and made-whole laws generally don't apply to it. Tell the attorney before any reduction talk." },
            { a: "Fully insured: Summit Benefit Administrators is the insurer", fb: "Summit only administers the plan. Funding code (4) and no Schedule A mean the employer pays the claims: self-funded." },
            { a: "You can't tell from a Form 5500", fb: "You usually can: the funding arrangement and whether a Schedule A insurance contract is attached." }
          ] },
          { t: "pick", page: "Schedules", src: "erisa-key#4", q: "On a filing, which of these point to a fully insured plan? Select all that apply.", items: [
            { a: "A Schedule A showing a health insurance contract and its premiums", ok: true },
            { a: "Funding arrangement code (1): Insurance", ok: true },
            { a: "Funding arrangement code (4): General assets of the sponsor" },
            { a: "A stop-loss policy and nothing else" }
          ], fb: "Insurance contracts (Schedule A, code 1) mean an insurer pays the claims: fully insured, so state law governs. General assets mean self-funded, and a stop-loss policy only protects the employer: the plan is still self-funded." }
        ]
      },
      {
        title: "Work the lien on the administrator's recovery portal",
        site: TPA,
        brief: [
          "Client: John Doe · member ID MBR-448210 · DOL 03/14/2026 · Hartwell Logistics Employee Health Plan (self-funded)",
          "Letter of Representation, John Doe:",
          "· Signed: by John Doe on 04/02/2026",
          "HIPAA Authorization form, John Doe:",
          "· Signed: by John Doe on 04/02/2026",
          "Release executed: 09/15/2026",
          "· Total settlement: $60,000.00, the at-fault driver's policy limits",
          "Figures for the Net Sheet, John Doe's case:",
          "Attorney fee · $20,000.00",
          "Case costs · $1,500.00",
          "CMS note, Summit lien, dated 10/02/2026: From the attorney: you may accept up to $6,000.00 on the Summit lien. Anything over that comes to me."
        ],
        steps: [
          { t: "fields", issues: { title: "Claim acknowledgment", kind: "letter", lines: ["Summit Benefit Administrators: Claim acknowledgment · dated 10/05/2026", "Member: John Doe · MBR-448210 · date of loss 03/14/2026 · claim SBA-SUB-77341", "Upload a Letter of Representation and a HIPAA authorization to discuss this claim."] }, page: "Open a Claim", q: "Open John's subrogation claim on the portal.", fields: [
            { label: "Member ID", re: "^MBR\\W*448210$", answer: "MBR-448210" },
            { label: "Date of loss (MM/DD/YYYY)", re: "^0?3/14/(20)?26$", answer: "03/14/2026" }
          ] },
          { t: "pick", page: "Documents", src: "hs-essentials#17", q: "Upload what the recovery unit needs before it will talk to the firm about John's lien. Select all that apply.", items: [
            { a: "The Letter of Representation John signed", ok: true },
            { a: "The HIPAA Authorization John signed", ok: true },
            { a: "A copy of John's Social Security card" },
            { a: "John's complete medical chart from every provider" }
          ], fb: "The Letter of Representation and the HIPAA authorization let the plan discuss John's claims with the firm. Never send more personal data or records than the plan needs." },
          { t: "choice", issues: { title: "Summary Plan Description: reimbursement provision", kind: "letter", lines: ["Summit Benefit Administrators: Summary Plan Description excerpt · Hartwell Logistics Employee Health Plan · dated 10/07/2026", "Section 9.4 Reimbursement: the Plan shall be reimbursed from any recovery a member receives from a third party for injuries the Plan paid benefits for, up to the benefits paid.", "The Plan's right applies whether or not the member is made whole.", "(The plan document says nothing about attorney fees or costs.)"] }, page: "Plan Documents", src: "erisa-key#14", q: "Before you dispute or negotiate, what do you request from the plan?", options: [
            { a: "The Summary Plan Description and the full plan document in effect on the date of loss", ok: true, fb: "Right. A self-funded plan's reimbursement right comes from its own terms, and the plan document controls. Check its reimbursement, common-fund and made-whole language before you ask for a reduction." },
            { a: "Only the health insurance card", fb: "The card doesn't show the plan's reimbursement terms. Ask for the SPD and the plan document." },
            { a: "Nothing: ERISA liens are always paid in full", fb: "Not always. What the plan can recover, and what you can argue, is in its plan document. Get it." }
          ] },
          { t: "pick", page: "Itemized Lien", screen: [
              "Itemized lien · total $8,155.00",
              "03/14/2026 · Riverton General · emergency room · $3,200.00",
              "04/09/2026 · Riverton Imaging · MRI · $1,900.00",
              "04/2026 to 06/2026 · Riverton PT · physical therapy · $2,600.00",
              "02/02/2026 · Valley Dermatology · skin check · $410.00",
              "05/12/2026 · Valley Pharmacy · flu shot · $45.00"],
            src: "guide:d2-plan-guide#Audit the lien before it's paid", q: "Select every line to dispute as unrelated to the accident.", items: [
            { a: "03/14/2026 · Riverton General ER · $3,200.00" },
            { a: "04/09/2026 · Riverton Imaging MRI · $1,900.00" },
            { a: "04/2026 to 06/2026 · Riverton PT · $2,600.00" },
            { a: "02/02/2026 · Valley Dermatology · $410.00", ok: true },
            { a: "05/12/2026 · Valley Pharmacy flu shot · $45.00", ok: true }
          ], fb: "The skin check was before the accident and the flu shot isn't accident care. Only accident-related charges belong on the lien." },
          { t: "number", issues: { title: "Updated itemized lien", kind: "ledger", lines: ["Summit Benefit Administrators: Updated itemized lien · claim SBA-SUB-77341 · dated 10/12/2026", "03/14/2026 · Riverton General · emergency room · $3,200.00", "04/09/2026 · Riverton Imaging · MRI · $1,900.00", "04/2026 to 06/2026 · Riverton PT · physical therapy · $2,600.00", "Removed on dispute: Valley Dermatology $410.00 · Valley Pharmacy $45.00", "Lien total: $7,700.00"] }, page: "Itemized Lien", q: "After the dispute, what is the related lien?", answer: 7700, tol: 0.01, unit: "$",
            slips: [[8155, "That's the lien as first itemized: take off the Valley Dermatology and Valley Pharmacy charges."], [7745, "That still counts the Valley Pharmacy flu shot, which isn't accident care."], [8110, "That still counts the Valley Dermatology skin check, from before the accident."]], fb: "$3,200.00 + $1,900.00 + $2,600.00 = $7,700.00 ($8,155.00 − $410.00 − $45.00)." },
          { t: "pick", page: "Reduction Request", src: "erisa-key#18", q: "The plan document has no clause that overrides the common fund rule. Which grounds belong in your reduction request? Select all that apply.", items: [
            { a: "A pro-rata share of the procurement costs: the fees and costs it took to recover the money", ok: true },
            { a: "Limited policy limits and hardship: $60,000.00 was all the coverage there was, and John wasn't made whole", ok: true },
            { a: "The state's anti-subrogation statute bars the lien" },
            { a: "The made-whole doctrine applies to every plan automatically" }
          ], fb: "With a self-funded plan silent on the common fund, the plan shares the cost of recovery (US Airways v. McCutchen). Limited limits and hardship are fair negotiating points. State anti-subrogation law generally doesn't reach a self-funded plan, and made-whole applies only if the plan allows it." },
          { t: "choice", issues: { title: "Lien resolution agreement", kind: "letter", lines: ["Summit Benefit Administrators: Lien resolution agreement · claim SBA-SUB-77341 · dated 10/20/2026", "The Plan accepts $5,500.00 in full satisfaction of its lien for John Doe's 03/14/2026 injuries, if paid by 11/19/2026.", "Make the check payable to Summit Benefit Administrators and write the claim number on it."] }, page: "Reduction Request", who: "Summit recovery unit (portal message)", via: "email", line: "We've reviewed your request. The plan will accept $5,500.00 in full satisfaction of its lien if paid within 30 days.",
            src: "settlement-key#5", q: "The attorney's note gives you authority up to $6,000.00. What do you do?", options: [
            { a: "Accept $5,500.00 on the portal, within your authority, and ask for the agreement in writing", ok: true, fb: "Right. It's within the attorney's authority. Accept it, get the final amount and the payment deadline in writing, and note it on the file." },
            { a: "Counter at $3,000.00 without asking anyone", fb: "The offer is already within authority. Pushing on without the attorney risks the deal and the 30-day window." },
            { a: "Tell John the lien is settled at $5,500.00 before you have it in writing", fb: "Get the agreement in writing first. Then update the Net Sheet and tell the client." }
          ] },
          { t: "order", issues: { title: "Lien release", kind: "letter", lines: ["Summit Benefit Administrators: Lien release · claim SBA-SUB-77341 · dated 11/12/2026", "Payment received: $5,500.00. The Plan's lien for John Doe's 03/14/2026 injuries is satisfied and released. Balance: $0.00."] }, page: "Payment & Release", src: "reductions-key#15", q: "Close out the Summit lien in order.", items: [
            "Get the agreed amount and deadline in writing",
            "Update the Net Sheet with the agreed amount",
            "Pay $5,500.00 from the trust account with the claim number",
            "Get the lien release (the zero-balance letter)",
            "File the release in the case file"
          ] }
        ]
      }
    ]
  };

  P["portal-medicaid"] = {
    title: "LSH StateClaim™: the Medicaid Lien",
    site: MEDICAID,
    intro: "Medicaid paid for John Doe's surgery and rehab, and the state wants it back. Work the lien on LSH StateClaim™, the state's Third Party Liability portal: find the case, dispute what isn't related, report the settlement and work out the state's share with its recovery formula (a Florida-style formula). Today's date is 10/26/2026.",
    scenarios: [
      {
        title: "Find the case and dispute the claims history",
        brief: [
          "Client: John Doe · Medicaid ID 9904417231 · DOL 03/14/2026 · hit by a car as a pedestrian",
          "Notice of Lien, State Medicaid Third Party Liability Unit, dated 05/01/2026:",
          "· Lien asserted: $48,200.00",
          "Treatment ledger, John Doe:",
          "03/14/2026 to 03/22/2026 · Riverton General · Trauma surgery and inpatient stay",
          "· 04/2026 · Riverton Rehab · Inpatient rehabilitation",
          "Intake questionnaire, John Doe:",
          "· Medical history: John has asthma (inhalers since childhood).",
          "· Dental: His last dental cleaning was in February."
        ],
        steps: [
          { t: "fields", issues: { title: "Claims history printout", kind: "ledger", lines: ["State Medicaid TPL Unit: Claims history printout · recipient John Doe · Medicaid ID 9904417231 · dated 10/26/2026", "03/14/2026 to 03/22/2026 · Riverton General · trauma surgery and inpatient stay · $39,800.00", "04/2026 · Riverton Rehab · inpatient rehabilitation · $7,600.00", "12/2025 · Valley Pharmacy · asthma inhaler refills · $480.00", "02/2026 · Valley Dental · dental cleaning · $320.00", "Total paid: $48,200.00"] }, page: "Case Search", q: "Find John's recovery case on the portal.", fields: [
            { label: "Medicaid ID", re: "^9904417231$", answer: "9904417231" },
            { label: "Date of loss (MM/DD/YYYY)", re: "^0?3/14/(20)?26$", answer: "03/14/2026" }
          ] },
          { t: "choice", page: "Notice of Lien", src: "guide:d3-medicaid-guide#Where Medicaid's right comes from", q: "Why does the firm answer the state's Notice of Lien now, and not at closing?", options: [
            { a: "Medicaid has a right of recovery by statute: the state must be told about the claim and the settlement, and the firm can be liable if it pays out without resolving the lien", ok: true, fb: "Right. Federal law requires states to seek repayment from liable third parties, and state law gives Medicaid its lien. Acknowledge it, keep the state informed, and resolve it before you disburse." },
            { a: "It's a courtesy: Medicaid liens are optional", fb: "They aren't. Medicaid's recovery right is statutory." },
            { a: "So the state pays the client's medical bills going forward", fb: "The notice is about repaying what Medicaid already paid from the settlement." }
          ] },
          { t: "pick", page: "Claims History", screen: [
              "Claims history · total $48,200.00",
              "03/14/2026 to 03/22/2026 · Riverton General · trauma surgery and inpatient stay · $39,800.00",
              "04/2026 · Riverton Rehab · inpatient rehabilitation · $7,600.00",
              "12/2025 · Valley Pharmacy · asthma inhaler refills · $480.00",
              "02/2026 · Valley Dental · dental cleaning · $320.00"],
            src: "guide:d3-medicaid-guide#The Medicaid lien, step by step", q: "Select every claim to dispute as unrelated to the accident.", items: [
            { a: "Riverton General · trauma surgery and stay · $39,800.00" },
            { a: "Riverton Rehab · inpatient rehab · $7,600.00" },
            { a: "Valley Pharmacy · asthma inhalers (12/2025) · $480.00", ok: true },
            { a: "Valley Dental · cleaning (02/2026) · $320.00", ok: true }
          ], fb: "The inhalers and the cleaning were before the accident and aren't accident care. Dispute them with the records." },
          { t: "number", issues: { title: "Revised claims statement", kind: "letter", lines: ["State Medicaid TPL Unit: Revised claims statement · Medicaid ID 9904417231 · dated 10/30/2026", "Removed as unrelated: Valley Pharmacy $480.00 · Valley Dental $320.00", "Accident-related payments: $47,400.00. Report the settlement to receive the state's final lien amount."] }, page: "Claims History", q: "After the dispute, what are Medicaid's accident-related payments?", answer: 47400, tol: 0.01, unit: "$",
            slips: [[48200, "That's every claim paid: dispute the Valley Pharmacy and Valley Dental claims."], [47720, "That still counts the Valley Dental cleaning, from before the accident."], [47880, "That still counts the Valley Pharmacy inhalers, from before the accident."]], fb: "$39,800.00 + $7,600.00 = $47,400.00 ($48,200.00 − $480.00 − $320.00)." }
        ]
      },
      {
        title: "Report the settlement and work the formula",
        brief: [
          "Client: John Doe · Medicaid ID 9904417231 · Medicaid's related payments after the dispute $47,400.00",
          "Release executed: 10/20/2026",
          "· Total settlement: $90,000.00, the at-fault driver's policy limits",
          "Case costs ledger, John Doe's case:",
          "Taxable costs · $1,500.00",
          "State recovery statute, Florida-style formula:",
          "· Attorney fees are deemed 25% of the recovery.",
          "· After the fees and taxable costs, Medicaid recovers half of what remains, but never more than it paid."
        ],
        steps: [
          { t: "fields", page: "Settlement", src: "guide:d3-medicaid-guide#The Medicaid lien, step by step", q: "Report the settlement to the state.", fields: [
            { label: "Settlement date (MM/DD/YYYY)", re: "^10/20/(20)?26$", answer: "10/20/2026" },
            { label: "Total recovery", re: "^\\$?\\s?90,?000(\\.00)?$", answer: "$90,000.00" },
            { label: "Taxable costs", re: "^\\$?\\s?1,?500(\\.00)?$", answer: "$1,500.00" }
          ] },
          { t: "number", page: "Lien Calculator", src: "guide:d3-medicaid-guide#State formulas: examples", q: "Step 1 of the formula: the deemed attorney fees (25% of the recovery).", answer: 22500, tol: 0.01, unit: "$",
            slips: [[30000, "That's 33⅓%: the formula deems the fees 25% of the recovery, whatever the retainer says."], [36000, "That's 40%: the formula deems the fees 25% of the recovery, whatever the retainer says."]], fb: "$90,000.00 × 25% = $22,500.00. The formula uses 25% whatever the real fee is." },
          { t: "number", page: "Lien Calculator", src: "guide:d3-medicaid-guide#State formulas: examples", q: "Step 2: what remains after the deemed fees and the taxable costs?", answer: 66000, tol: 0.01, unit: "$",
            slips: [[67500, "That leaves the taxable costs in: take them off too."], [88500, "That leaves the deemed fees in: take them off too."], [33000, "That's half of what remains: this step is what remains, before halving."]], fb: "$90,000.00 − $22,500.00 − $1,500.00 = $66,000.00." },
          { t: "number", page: "Lien Calculator", src: "guide:d3-medicaid-guide#State formulas: examples", q: "Step 3: Medicaid's half of what remains.", answer: 33000, tol: 0.01, unit: "$",
            slips: [[66000, "That's what remains: Medicaid's share is half of it."], [47400, "That's what Medicaid paid: this step is its half of what remains."], [45000, "That's half the whole recovery: halve what remains after the deemed fees and the costs."]], fb: "$66,000.00 ÷ 2 = $33,000.00." },
          { t: "choice", issues: { title: "Final lien letter", kind: "letter", lines: ["State Medicaid TPL Unit: Final lien letter · Medicaid ID 9904417231 · dated 11/02/2026", "Recovery $90,000.00 · deemed attorney fees (25%) $22,500.00 · taxable costs $1,500.00 · remaining $66,000.00", "The state's recovery is the lesser of half the remainder ($33,000.00) and its payments ($47,400.00): amount due $33,000.00.", "Pay within 60 days with the Medicaid ID on the check."] }, page: "Lien Calculator", src: "guide:d3-medicaid-guide#State formulas: examples", q: "What does Medicaid recover?", options: [
            { a: "$33,000.00: the formula's half, because it's less than the $47,400.00 Medicaid paid", ok: true, fb: "Right. Medicaid takes the lesser of the formula amount and what it actually paid." },
            { a: "$47,400.00: everything Medicaid paid", fb: "The formula caps it: half of what remains, $33,000.00, is less." },
            { a: "$48,200.00: the amount on the notice", fb: "The notice had unrelated claims, and the formula caps the recovery at $33,000.00." }
          ] },
          { t: "choice", page: "Lien Calculator", src: "guide:d3-medicaid-guide#What the Supreme Court says", q: "John's injuries were worth far more than the $90,000.00 policy limits. Can Medicaid's share come down below the formula?", options: [
            { a: "Possibly, through the attorney: the Supreme Court (Ahlborn, Gallardo) limits Medicaid to the medical-expense part of the settlement, and the state's process (an administrative hearing, in Florida) lets the attorney prove a lower allocation", ok: true, fb: "Right. It's the attorney's call and the attorney's case to make, with evidence of the full value of the claim. Until it's decided, hold the disputed amount in trust." },
            { a: "No: the formula amount can never be challenged", fb: "It can be: the state may only take from the share that represents medical expenses. The attorney decides whether to challenge it." },
            { a: "Yes: just pay what you think is fair", fb: "Never pay less on your own. A lower amount comes from the state's agreement or a ruling, through the attorney." }
          ] },
          { t: "order", issues: { title: "Satisfaction of lien", kind: "letter", lines: ["State Medicaid TPL Unit: Satisfaction of lien · Medicaid ID 9904417231 · dated 11/20/2026", "Payment received: $33,000.00. The state's lien against John Doe's recovery for the 03/14/2026 injuries is satisfied and released."] }, page: "Payment & Release", src: "guide:d3-medicaid-guide#The Medicaid lien, step by step", q: "Close out the Medicaid lien in order.", items: [
            "Report the settlement on the portal",
            "Get the state's final lien amount in writing",
            "Pay it from the trust account with the Medicaid ID and case number",
            "Get the satisfaction of lien (the release)",
            "Disburse the client's share and file the release"
          ] }
        ]
      }
    ]
  };
})();

/* 👤 Each trainee's own portals: the sims above are the built-in John Doe file. On the page they're read through
   the trainee's assigned case (LNDesk.caseOf()):
   - the client's name, date of birth and pronouns;
   - every date shifted so the date of injury is the case's date of loss (the whole timeline moves with it);
   - every dollar amount scaled by the case's settlement (k = the case's gross ÷ the portal's settlement, to the cent,
     so whole-dollar charges stay whole cents and the sums still tie). The answers, the issued documents and each box's
     rule move with them.
   Away from the page (the site checks), and for Medicare when the client is a minor, it's the built-in file. */
(function () {
  const P = window.CS_PRACTICE, BASE = {}, DOL0 = "03/14/2026";
  const SETTLED = { "portal-medicare": 60000, "portal-erisa": 60000, "portal-medicaid": 90000 };
  const r2 = (n) => Math.round(n * 100) / 100;
  const money = (n) => Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const day = (s) => { const [m, d, y] = s.split("/").map(Number); return Date.UTC(y, m - 1, d); };
  const mdY = (t) => { const x = new Date(t); return `${String(x.getUTCMonth() + 1).padStart(2, "0")}/${String(x.getUTCDate()).padStart(2, "0")}/${x.getUTCFullYear()}`; };
  const reEsc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const F = /^(Jane|Sarah|Elena|Gladys|Sophie|Tricia|Mia|Mary|Carla|Maria)$/;
  function who(c){
    const cl = c.client || {}, he = cl.he || (F.test(cl.first || "") ? "she" : "he");
    return { first: cl.first, last: cl.last, dob: cl.dob, he, minor: !!cl.guardian };
  }
  function personal(id, c){
    const b = BASE[id], p = who(c);
    if(!p.first || (p.minor && id === "portal-medicare")) return b;
    let dol; try{ dol = day(c.dol); }catch(e){ return b; }
    const shift = dol - day(DOL0), months = Math.round(shift / (864e5 * 30.44));
    const gross = (c.settlements || []).reduce((s, x) => s + x.amount, 0);
    const k = Math.min(3, Math.max(0.5, Math.round(gross / SETTLED[id] * 100) / 100)) || 1;
    const she = p.he === "she";
    const text = (s) => s
      .replace(/DOB \d{2}\/\d{2}\/\d{4}/g, "DOB ⟦DOB⟧")
      .replace(/\b(\d{2})\/(\d{2})\/(\d{4})\b|\b(\d{2})\/(\d{4})\b/g, (all, m, d, y, mm, yy) => {
        if(m) return mdY(day(`${m}/${d}/${y}`) + shift);
        const t = new Date(Date.UTC(+yy, +mm - 1 + months, 1)); return `${String(t.getUTCMonth() + 1).padStart(2, "0")}/${t.getUTCFullYear()}`; })
      .replace(/\$([\d,]+\.\d{2})/g, (all, n) => "$" + money(r2(Number(n.replace(/,/g, "")) * k)))
      .replace(/⟦DOB⟧/g, p.dob || "")
      .replace(/\bJohn Doe\b/g, `${p.first} ${p.last}`).replace(/\bJohn\b/g, p.first).replace(/\bDoe\b/g, p.last)
      .replace(/\b(his|him|he|His|He|himself)\b/g, (w) => !she ? w : ({ his: "her", him: "her", he: "she", His: "Her", He: "She", himself: "herself" })[w]);
    const walk = (o) => Array.isArray(o) ? o.map(walk) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([key, v]) => [key, key === "re" || key === "url" || key === "src" ? v : walk(v)])) : typeof o === "string" ? text(o) : o;
    const out = walk(b);
    // under 65 on Medicare: through Social Security disability
    const age = p.dob ? (dol - day(p.dob)) / (864e5 * 365.25) : 99;
    if(id === "portal-medicare" && age < 65) out.intro = out.intro.replace(/ is on Medicare\b/, " is on Medicare through Social Security disability (SSDI)");
    // each box's rule, from its answer: a date, an amount or the client's last name
    out.scenarios.forEach((sc, si) => sc.steps.forEach((st, i) => {
      const was = b.scenarios[si].steps[i];
      // (the Final Demand estimate: worked again from this case's own figures, the answer and its feedback together)
      if(st.t === "number" && was.calc) Object.assign(st, P.demandStep(Object.fromEntries(Object.entries(was.calc).map(([key, v]) => [key, r2(v * k)]))));
      else if(st.t === "number" && st.unit === "$"){ st.answer = r2(was.answer * k); st.tol = Math.max(was.tol, 0.05); if(Array.isArray(was.slips)) st.slips = was.slips.map((x, j) => [r2(x[0] * k), st.slips[j][1]]); }
      if(st.t === "fields") st.fields.forEach((f, j) => { const a0 = was.fields[j].answer;
        if(/^\d{2}\/\d{2}\/\d{4}$/.test(a0)){ const [m, d, y] = f.answer.split("/"); f.re = `^0?${+m}/0?${+d}/(20)?${y.slice(2)}$`; }
        else if(/^\$[\d,]+\.\d{2}$/.test(a0)){ const [i2, c2] = f.answer.slice(1).split("."); f.re = `^\\$?\\s?${i2.split(",").join(",?")}${c2 === "00" ? "(\\.00)?" : "\\." + c2}$`; }
        else if(/^doe$/i.test(a0)) f.re = `^${reEsc(p.last)}$`; });
    }));
    return out;
  }
  Object.keys(SETTLED).forEach((id) => {
    BASE[id] = P[id]; delete P[id];
    Object.defineProperty(P, id, { enumerable: true, configurable: true, get(){ try{ return window.LNDesk && window.LNDesk.caseOf ? personal(id, window.LNDesk.caseOf()) : BASE[id]; }catch(e){ return BASE[id]; } } });
  });
})();
