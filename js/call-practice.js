/* ============================================================
   📞 Day 5's Call Simulator: the closing call, on the trainee's OWN case.
   The client calls back about the Closing Statement. They go through it one line at a time, asking how the money
   was split, before they sign. Then the Closing Statement goes out for e-signature on LSH SignDesk™ (a training
   replica of an e-signature service: a made-up name, a .example address, and a banner that says so). The executed
   copy comes back into the case file, and the file is closed.

   Built from the trainee's assigned case (LNDesk.caseOf()) and their final figures (LNDesk.expected("final"): the
   bills, payoffs and reductions they negotiated), so every trainee hears about their own client's money. Played by
   js/cs-practice.js like any simulation. A scenario with a `phone` is drawn as a call: the caller, the line, and
   the client's question, which 🔊 can read aloud.
   Away from the page (the site checks) it builds from a small built-in John Doe file.
   ============================================================ */
(function () {
  const P = window.CS_PRACTICE = window.CS_PRACTICE || {};
  const r2 = (n) => Math.round(n * 100) / 100;
  // 🔎 slips (js/cs-practice.js): the figures a common mistake gives, kept only where they differ from the answer and from each other
  const slips = (answer, tol, list) => { const room = 2 * tol + 0.005, seen = []; return list.map((x) => [r2(x[0]), x[1]]).filter(([v]) => { if(Math.abs(v - answer) <= room || seen.some((y) => Math.abs(y - v) <= room)) return false; seen.push(v); return true; }); };
  const money = (n) => (Number(n) < 0 ? "-$" : "$") + Math.abs(Number(n) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const SIGN = { name: "LSH SignDesk™", brand: "SIGNDESK", tag: "Send, sign and track documents · LSH training replica",
    url: "https://signdesk.lsh-training.example", color: "#0F5C4D",
    banner: "Training simulation · Not a real e-signature service · Nothing you enter is sent anywhere",
    nav: ["Prepare", "Recipients", "Message", "Status", "Completed"] };

  // the built-in file (for the site checks, away from the Lien Desk)
  const DEMO = (() => {
    const c = { client: { first: "John", last: "Doe", he: "he", phone: "(239) 555-0144", email: "john.doe@mail.example" }, dol: "07/01/2025", caseNo: "LSH-2026-MVA-902661",
      settlements: [{ type: "BI", carrier: "Gulfline Casualty Company", amount: 10000 }], fee: { pct: "33⅓%" }, costs: [{ label: "Filing fees & Summons", amount: 414 }, { label: "Postage", amount: 28.48 }] };
    const rows = [{ p: { name: "Colonnade Post Rehab Center", type: "Chiro" }, want: 700, bal: 1880 }, { p: { name: "Shreeve MRI", type: "MRI" }, want: 250, bal: 743.65 }, { p: { name: "Harbor Pre-Settlement Funding", type: "Pre-settlement funding", lien: true }, want: 1450, bal: 1450 }];
    return { c, gross: 10000, fee: 3333.33, costs: 442.48, rows, net: r2(10000 - 3333.33 - 442.48 - 2400) };
  })();
  function data() {
    try {
      const D = window.LNDesk; if (!D || !D.caseOf) return DEMO;
      const c = D.caseOf(), x = D.expected("final"), got = (((D.job && D.job().w) || {}).got || {}).approved || {};
      // The call is about the statement after the reductions (Day 4): a bill whose Reduction Request has no answer on the
      // trainee's desk yet is taken at the figure billing agrees to (the case's floor), so the client never hears of a
      // statement that leaves them owing money before anything was negotiated.
      const rows = x.rows.map((o) => { const r = o.p.reduce || {}, bal = D.balanceOf ? D.balanceOf(o.p) : o.want;
        const want = r.floor != null && got[o.p.id] == null && o.want > r.floor ? r.floor : o.want;
        return { p: o.p, want, bal }; });
      return { c, gross: x.gross, fee: x.fee, costs: x.costs, net: r2(x.gross - x.fee - x.costs - rows.reduce((s, o) => s + o.want, 0)), rows };
    } catch (e) { return DEMO; }
  }
  // a choice step's options with the right one at a given place (so it isn't always first)
  function opts(at, right, wrongs) { const o = wrongs.slice(0, 3); o.splice(at % (o.length + 1), 0, right); return o; }
  const word = (x) => x.bal > 0 && x.want === 0 ? "waived" : x.want < x.bal - 0.005 ? "reduced" : "paid";
  // why this payee is paid from the settlement: what the client is told, by the kind of payee
  function why(x) {
    const t = x.p.type || "", n = x.p.name;
    if (/funding/i.test(t)) return `That's the payoff of the advance you took from ${n}: what you received plus the fees in the funding agreement you signed. We got their payoff letter and checked it against the agreement.`;
    if (/child support/i.test(t)) return `That's the child support lien: the state asserted it against the settlement, and the law requires it to be paid before you receive your share.`;
    if (/medicare/i.test(t)) return `Medicare paid for accident-related care, and federal law requires it to be repaid from the settlement. We removed unrelated charges and Medicare took off its share of the fees and costs.`;
    if (/medicaid/i.test(t)) return `Medicaid paid for accident-related care, and the state has a right by law to be repaid from the settlement, limited to the medical part of it. We disputed what wasn't related.`;
    if (/workers/i.test(t)) return `Workers' comp paid your medical and wage benefits, and the law gives it a lien on the settlement. We negotiated its share of the fees and costs.`;
    if (/health subro|subrogation/i.test(t)) return `Your health plan paid accident-related bills, and the plan gives it the right to be repaid from the settlement (subrogation). We confirmed every claim was from the accident${word(x) === "reduced" ? " and got it reduced" : ""}.`;
    if (/LOP/.test(t)) return `${n} treated you under a letter of protection: they waited for payment until the case settled, so their bill is paid from the settlement${word(x) === "reduced" ? ", after the reduction we negotiated" : ""}.`;
    if (/lien filed/i.test(t)) return `${n} filed a hospital lien on the claim, so it must be paid from the settlement${word(x) === "reduced" ? ", after the reduction we negotiated" : ""}.`;
    return word(x) === "waived" ? `${n} agreed to write off the balance, so nothing is paid to them and it all stays in your share.`
      : word(x) === "reduced" ? `${n} still had ${money(x.bal)} owing after insurance and PIP paid. We asked them to reduce it, and they agreed to ${money(x.want)}: the difference stays with you.`
      : `That's what's still owed to ${n} after insurance and PIP paid their part. If we didn't pay it from the settlement, they would bill you for it.`;
  }
  // the lesson slide that teaches why this kind of payee is paid from the settlement (a practice round's and the review's "See the slide")
  function whySrc(x) {
    const t = x.p.type || "";
    if (/funding/i.test(t)) return "liens-key#22";
    if (/child support/i.test(t)) return "liens-key#20";
    if (/medicare/i.test(t)) return "erisa-key#24";
    if (/medicaid/i.test(t)) return "liens-key#15";
    if (/workers/i.test(t)) return "liens-key#18";
    if (/health subro|subrogation/i.test(t)) return "hs-essentials#2";
    if (/LOP/.test(t)) return "settlement-key#14";
    if (/lien filed/i.test(t)) return "settlement-key#12";
    return "reductions-key#20";
  }
  function build() {
    const d = data(), c = d.c, cl = c.client || {}, first = cl.first || "the client", full = `${cl.first} ${cl.last}`, he = cl.he || "they";
    const who = cl.guardian ? cl.guardian.split(" (")[0] : full;
    const pct = (c.fee || {}).pct || "the agreed percentage";
    const costLabels = (c.costs || []).map((k) => k.label.toLowerCase()).slice(0, 3).join(", ");
    const paid = d.rows.filter((x) => x.want > 0 || x.bal > 0).sort((a, b) => b.want - a.want);
    const lien = paid.find((x) => x.p.lien), med = paid.filter((x) => !x.p.lien).slice(0, lien ? 2 : 3);
    const ask = [...med, ...(lien ? [lien] : [])];
    const statement = [
      `Closing Statement · ${full}${c.client.spouse ? " and " + c.client.spouse : ""} · Case ${c.caseNo} · DOL ${c.dol}`,
      `Total gross settlement · ${money(d.gross)}`,
      `Attorney fee · ${pct} · ${money(d.fee)}`,
      `Costs and expenses · ${money(d.costs)}`,
      ...d.rows.map((x) => `${x.p.lien ? "Lien" : "Medical bill"} · ${x.p.name} · ${word(x) === "waived" ? `waived (was ${money(x.bal)})` : word(x) === "reduced" ? `reduced from ${money(x.bal)}` : "paid in full"} · ${money(x.want)}`),
      `Total net settlement to the client · ${money(d.net)}`
    ];
    const subj = `${String(cl.last || "").toUpperCase()}, ${String(cl.first || "").toUpperCase()} - Closing Statement`;
    const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    let k = 0;
    const call = { who, number: cl.phone || "", role: cl.guardian ? `Parent and guardian of ${full}` : "Client" };
    const steps1 = [
      { t: "choice", who, via: "call", line: `Hi, this is ${who}. I got your message that the closing statement is ready. Can we go over it before I sign anything?`,
        q: "Before you go over any figures, what do you do?", options: opts(k++, { a: `Verify the caller: full name, date of birth and one more identifier on file, before discussing the money`, ok: true, fb: "Right. Settlement figures are confidential: verify first, every time, even when you recognize the voice." },
          [{ a: "Read the net amount first, so they know the good news", fb: "Not before you've verified who's on the line. A settlement amount is confidential." },
           { a: "Ask them to come in to the office instead", fb: "A call is fine once you've verified them. The client is entitled to have it explained." },
           { a: "Email the statement again and end the call", fb: "They asked for a walk-through. Verify them, then go through it line by line." }]) },
      { t: "number", who, via: "call", line: "Okay. So first, what did my case settle for in total?", q: "What is the total gross settlement?", answer: d.gross, tol: 0.5, unit: "$",
        slips: slips(d.gross, 0.5, (c.settlements || []).length > 1 ? c.settlements.map((s) => [s.amount, `That's the ${s.type} settlement alone: add every settlement together.`]) : []),
        fb: `Every settlement (${(c.settlements || []).map((s) => s.type).join(" and ")}) added together: ${money(d.gross)}. Everything else comes out of this figure.` },
      { t: "choice", who, via: "call", line: `And the attorney fee, ${money(d.fee)}? That seems like a lot.`, src: "closing-key#5", q: "How do you explain the fee?", options: opts(k++, { a: `It's the ${pct} of the gross settlement in the contingency fee agreement ${he} signed: the firm is paid only because the case recovered money`, ok: true, fb: "Right. Point to the signed retainer: the percentage and what it's taken from." },
          [{ a: "It's what the attorney charges by the hour on this case", fb: "Personal injury fees are contingent: a percentage in the signed agreement, not hourly." },
           { a: "It's a standard fee set by the state bar", fb: "The fee is what the client agreed to in the retainer. Explain it from that agreement." },
           { a: "Tell them the attorney will call to discuss the fee", fb: "You can explain it: the percentage is in the agreement they signed. Offer the attorney if they still have concerns." }]) },
      { t: "choice", who, via: "call", line: `What are the costs, ${money(d.costs)}? ${costLabels ? `I see ${costLabels}. ` : ""}I thought the firm paid for those.`, src: "closing-key#5", q: "How do you explain the costs?", options: opts(k++, { a: "The firm advanced those costs to work the case, and the agreement has them repaid from the settlement. Each one is itemized, with a receipt you can see", ok: true, fb: "Right. Costs are advanced and reimbursed, itemized, and the receipts are available." },
          [{ a: "They're the firm's office expenses, split between all clients", fb: "Only case costs actually spent on this case are charged, itemized." },
           { a: "They're part of the attorney fee", fb: "Costs are separate from the fee, listed on their own line." },
           { a: "Costs are paid by the insurance company, so they don't affect you", fb: "They come out of the settlement. Explain what they are, and that they're itemized." }]) },
      ...ask.map((x, i) => ({ t: "choice", who, via: "call", line: x.p.lien ? `And why does ${x.p.name} get ${money(x.want)}? I didn't think I owed them anything.` : `Why does ${x.p.name} get ${money(x.want)}?`,
        src: whySrc(x), q: `How do you explain the ${x.p.name} line?`, options: opts(k++, { a: why(x), ok: true, fb: `Right. Name who it is, why they're owed from the settlement, and how the figure was ${word(x) === "paid" ? "confirmed" : word(x)}.` },
          [{ a: "That's what the insurance company decided to pay them", fb: "The firm pays them from the settlement, under the bill, lien or agreement. Explain that basis." },
           { a: `They're paid first because they're ${x.p.lien ? "the biggest bill" : "a doctor"}`, fb: "The order isn't the reason. Explain why the settlement owes them and how the figure was confirmed." },
           { a: "Tell them not to worry about it, it's all standard", fb: "The client has a right to understand every line before signing. Explain it." }]) })),
      { t: "number", who, via: "call", line: "So after all that, what do I actually get?", q: "What is the client's total net settlement?", answer: d.net, tol: 0.5, unit: "$",
        slips: slips(d.net, 0.5, [[d.gross - d.fee - d.costs, "That leaves out the bills and liens."], [d.gross - d.costs - d.rows.reduce((s, x) => s + x.want, 0), "That leaves out the attorney fee."],
          [d.gross - d.fee - d.rows.reduce((s, x) => s + x.want, 0), "That leaves out the costs."], [d.gross - d.fee - d.costs - d.rows.reduce((s, x) => s + x.bal, 0), "That takes the bills off at their balances: each comes off at what it's paid, after any reduction."]]),
        fb: `The gross, less the fee, the costs and every bill and lien: ${money(d.gross)} − ${money(d.fee)} − ${money(d.costs)} − ${money(r2(d.rows.reduce((s, x) => s + x.want, 0)))} = ${money(d.net)}.` },
      { t: "choice", who, via: "call", line: "Great. Can I pick up my check today and sign then?", src: "closing-key#14", q: "What do you tell them?", options: opts(k++, { a: "Not yet: the closing statement has to be signed first, and the settlement funds must clear the trust account before any check is written. Then we pay the bills and liens and issue your check", ok: true, fb: "Right. Signed closing statement and cleared funds first, then disbursement." },
          [{ a: "Yes, come in and we'll write the check now", fb: "Never disburse before the statement is signed and the funds have cleared trust." },
           { a: "The check will come from the insurance company directly", fb: "The settlement goes into the firm's trust account and the firm disburses it under the signed statement." },
           { a: "Only after every provider has signed the statement", fb: "Providers don't sign the closing statement. The client does, and the funds must clear." }]) },
      { t: "choice", who, via: "call", line: "Okay, that all makes sense. What do I do now?", src: "settlement-key#43", q: "How do you close the call?", options: opts(k++, { a: `Tell ${who.split(" ")[0]} the Closing Statement is coming by email for e-signature${c.client.spouse ? ", for both of them to sign" : ""}, to read it and call with any question before signing, and note the call on the file`, ok: true, fb: "Right. Say what's coming and what to do with it, invite questions, and document the call." },
          [{ a: "Tell them to sign whatever comes and not to read it", fb: "They should read it and ask questions. It's their money." },
           { a: "Hang up: the email explains everything", fb: "Close the call: what's next, an invitation to ask, and a note on the file." },
           { a: "Tell them the attorney will sign it for them", fb: "The client signs their own Closing Statement." }]) }
    ];
    const signers = [{ a: `${full} (the client)${cl.email ? ", " + cl.email : ""}`, ok: !cl.guardian }];
    if (cl.guardian) signers.push({ a: `${who} (parent and natural guardian)`, ok: true });
    if (c.client.spouse) signers.push({ a: `${c.client.spouse} (spouse, on the release)`, ok: true });
    signers.push({ a: "The at-fault driver's insurance adjuster", ok: false }, { a: "Each medical provider on the statement", ok: false });
    const sent = new Date(), dt = `${String(sent.getMonth() + 1).padStart(2, "0")}/${String(sent.getDate()).padStart(2, "0")}/${sent.getFullYear()}`;
    const steps2 = [
      { t: "pick", page: "Prepare", screen: ["Envelope: new · Documents on the file"], src: "closing-key#8", q: "Select every document to send for signature.", items: [
          { a: "Closing Statement (final, matching the Net Sheet)", ok: true }, { a: "Settlement Release Form(s) still unsigned", ok: true },
          { a: "Your Net Sheet worksheet", ok: false }, { a: "The providers' reduction emails", ok: false }],
        fb: "Send what the client signs: the Closing Statement (and any release still unsigned). Your working papers stay on the file." },
      { t: "pick", page: "Recipients", src: cl.guardian ? "closing-key#19" : "closing-key#6", q: "Who signs the Closing Statement?", items: signers.slice(0, 4),
        fb: cl.guardian ? "A minor can't sign: the parent and natural guardian signs for them (and the court approves the settlement where the state requires it)." : `The client signs${c.client.spouse ? ", with the spouse who joined the release" : ""}. Adjusters and providers never sign the client's closing statement.` },
      { t: "fields", page: "Message", src: "closing-key#8", q: "Fill in the envelope as the firm sends it.", fields: [
          { label: "Signer's email", re: `^${esc(cl.email || "john.doe@mail.example")}$`, answer: cl.email || "john.doe@mail.example" },
          { label: "Subject", re: `^${esc(String(cl.last || "").toUpperCase())},\\s*${esc(String(cl.first || "").toUpperCase())}\\s*[-–]\\s*closing statement`, answer: subj + " and Settlement Release Form/s" }] },
      { t: "choice", page: "Status", screen: [`Envelope sent ${dt} · ${full}`, "Status: Delivered · Viewed 2 days ago · Not signed"], src: "settlement-key#43", q: "Two days later the client has viewed it but not signed. What do you do?",
        options: opts(k++, { a: "Call the client: ask if there are questions, explain anything unclear, and resend a reminder from SignDesk", ok: true, fb: "Right. A viewed-but-unsigned statement usually means a question. Call, then remind." },
          [{ a: "Sign it for them so the file can close", fb: "Never. Only the client signs." }, { a: "Disburse anyway: they've seen it", fb: "No disbursement without the signed statement." }, { a: "Void the envelope and wait for them to call", fb: "Follow up. A call usually clears it up." }]) },
      { t: "choice", page: "Completed", issues: { title: "Executed Closing Statement", kind: "release", lines: [`LSH SignDesk™: Certificate of completion · ${full} · signed ${dt}`, ...statement.slice(1), `Signed: ${who}${c.client.spouse ? " and " + c.client.spouse : ""} · audit trail attached`] },
        screen: ["Status: Completed · All signers signed", "Executed Closing Statement and certificate of completion are ready"], src: "closing-key#7", q: "The signed copy is back. What do you check before you disburse?",
        options: opts(k++, { a: "Every signature and date is there, and every figure matches the final Net Sheet to the cent: then save it to the file", ok: true, fb: "Right. Check it, then file it: it's the authority to disburse." },
          [{ a: "Nothing: SignDesk checked it", fb: "The service records signatures; you check what was signed." }, { a: "Only that the net amount is right", fb: "Check every figure and every signature." }, { a: "Send it to the adjuster first", fb: "The closing statement is between the firm and the client." }]) }
    ];
    const steps3 = [
      { t: "order", src: "settlement-key#10", q: "Put the disbursement in order.", items: ["Confirm the settlement funds have cleared the trust account", "Get the final payoff letters for every bill and lien on the statement", "Send Accounting the Disbursement Request with the executed Closing Statement and release(s)", "Accounting pays the fee, the costs, every provider and lien holder, and the client's net, as the statement shows", "Get Accounting's confirmation that the trust ledger is at $0.00, file the paid-in-full confirmations, and close the file in CaseWorX"] },
      { t: "choice", src: "reductions-key#16", q: `What does the file in CaseWorX${c.caseworx ? " (" + c.caseworx + ")" : ""} show when you close it?`, options: opts(k++, { a: "Every lien Paid, the Settlement tab matching the signed statement, the executed statement and Accounting's disbursement confirmation in the Doc Hub, and a Case Note that the funds were disbursed", ok: true, fb: "Right. The file tells the whole story to whoever opens it next." },
          [{ a: "Just a note saying 'closed'", fb: "Update the liens, the settlement figures and the documents too." }, { a: "Nothing: Accounting's trust ledger is enough", fb: "The case file must show it as well." }, { a: "The net sheet only", fb: "Liens, settlement, the executed statement and a note." }]) }
    ];
    return {
      title: "Call Simulator: the Closing Statement",
      intro: `${who} calls about ${cl.guardian ? full + "'s" : he === "she" ? "her" : he === "he" ? "his" : "their"} Closing Statement and goes through it line by line before signing. Answer each question from the statement in your case file. Then send it for e-signature on LSH SignDesk™ and close the file. Built from your own case and your final figures.`,
      scenarios: [
        { title: "The closing call", phone: call, brief: statement, steps: steps1 },
        { title: "Send it for e-signature", site: SIGN, brief: [`E-signature: ${full} · ${cl.email || ""}`, ...statement], steps: steps2 },
        { title: "Disburse and close the file", brief: [`Executed Closing Statement on file · ${full}`, ...statement.slice(1)], steps: steps3 }
      ]
    };
  }
  // rebuilt from the case each time it's read: the trainee's own client and figures
  Object.defineProperty(P, "closing-call", { enumerable: true, configurable: true, get: build });
})();
