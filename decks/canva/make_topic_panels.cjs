// Draws the topic panels (decks/canva/brand/topic-<topic>.jpg, 546×1080): the left panel of a content slide, in place of
// a stock photo. Each one shows the document the topic is about, as a sample (placeholder names only), with the topic's
// icon and a one-line caption, under The Virtual Circle logo bar of the standard panel. build_canva.py uses topic-<topic>.jpg for a
// slide whose topic (concepts.py topic_of) has one.
// Usage: node decks/canva/make_topic_panels.cjs            (needs Playwright)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const DIR = __dirname, BRAND = path.join(DIR, 'brand');
const icon = (n, size = 64, color = '#fff') => {
  const s = fs.readFileSync(path.join(DIR, 'icons', n + '.svg'), 'utf8');
  return s.replace(/width="[^"]*"/, `width="${size}"`).replace(/height="[^"]*"/, `height="${size}"`).replace(/currentColor/g, color).replace(/stroke-width="[^"]*"/, 'stroke-width="1.8"');
};
// topic: [icon, caption, document title, rows [label, value], footer: {kind: 'total'|'sign'|'stamp'|'check', text}]
const T = {
  lien: ['file-dollar', 'A lien: paid from the settlement first', 'Notice of Lien', [['Patient', 'John Doe'], ['Date of loss', '05/31/2023'], ['Services', 'ER visit, X-ray, PT'], ['Amount claimed', '$8,450.00']], { kind: 'stamp', text: 'LIEN ASSERTED' }],
  subrogation: ['shield-check', 'The health plan asks to be repaid', 'Notice of Subrogation Lien', [['Member', 'John Doe'], ['Plan', 'Sample Health Plan'], ['Paid claims', '12'], ['Lien amount', '$6,120.40']], { kind: 'stamp', text: 'REIMBURSE FROM RECOVERY' }],
  reduction: ['receipt', 'Ask for less, with reasons and the math', 'Reduction Request', [['Billed', '$4,800.00'], ['Requested', '$3,200.00'], ['Reason', 'Limited policy, pro-rata fees'], ['Savings to client', '$1,600.00']], { kind: 'check', text: 'APPROVED IN WRITING' }],
  negotiation: ['heart-handshake', 'Every offer and answer, in writing', 'Negotiation Log', [['1st ask', '35% reduction'], ['Counter', '15% reduction'], ['2nd ask', '25% + hardship'], ['Agreed', '25% reduction']], { kind: 'sign', text: 'Agreed in writing' }],
  verification: ['zoom-check', 'Confirm the balance before you pay', 'Lien Balance Verification', [['Provider', 'Sample Imaging LLC'], ['Total charges', '$2,300.00'], ['Paid by insurance', '$900.00'], ['Final balance', '$1,400.00']], { kind: 'sign', text: 'Verified by provider' }],
  settlement: ['cash', 'Gross settlement down to the client\'s net', 'Settlement Statement', [['Gross settlement', '$25,000.00'], ['Fees and costs', '− $8,682.50'], ['Liens and bills', '− $6,400.00'], ['Client\'s net', '$9,917.50']], { kind: 'total', text: 'Client signs before disbursement' }],
  medicare: ['file-text', 'Medicare\'s conditional payments are repaid', 'Conditional Payment Letter', [['Beneficiary', 'John Doe'], ['Medicare ID', '0000-000-0000'], ['Claims listed', '9'], ['Conditional payment', '$3,295.29']], { kind: 'stamp', text: 'FINAL DEMAND TO FOLLOW' }],
  military: ['flag', 'TRICARE seeks repayment from the settlement', 'Statement of Personal Injury', [['Sponsor', 'Military member'], ['Beneficiary', 'John Doe'], ['Injury date', '02/01/2024'], ['Claim', 'Third-party liability']], { kind: 'sign', text: 'Beneficiary signature' }],
  erisa: ['building', 'The plan documents set the plan\'s rights', 'Summary Plan Description', [['Plan type', 'Self-funded'], ['Governed by', 'ERISA (federal)'], ['Reimbursement', 'First-dollar clause'], ['Request', 'Plan document + 5500']], { kind: 'check', text: 'CHECK THE FUNDING' }],
  hipaa: ['lock', 'Records released only with authorization', 'HIPAA Authorization', [['Patient', 'John Doe'], ['Release to', 'Sample Law Firm'], ['Records', 'Bills and medical records'], ['Expires', 'One year from signing']], { kind: 'sign', text: 'Patient signature' }],
  provider: ['stethoscope', 'Every charge must match the accident', 'Itemized Bill', [['DOS 05/31', 'ER visit · $1,250.00'], ['DOS 05/31', 'CT scan · $2,100.00'], ['DOS 06/14', 'Ortho consult · $380.00'], ['Balance', '$3,730.00']], { kind: 'total', text: 'Match each date to the accident' }],
  accident: ['car-crash', 'The claim starts with the accident', 'Accident Intake', [['Date of loss', '05/31/2023'], ['Transported', 'Yes, by ambulance'], ['Health insurance', 'Yes, card on file'], ['PIP / Med-Pay', '$10,000 / $5,000']], { kind: 'check', text: 'MVA QUESTIONNAIRE DONE' }],
};
const foot = (f) => f.kind === 'total' ? `<div class="f total">${f.text}</div>`
  : f.kind === 'sign' ? `<div class="f sign"><span class="scrawl">J. Doe</span><span>${f.text}</span></div>`
  : f.kind === 'check' ? `<div class="f check">${icon('circle-check', 34, '#1E8A4C')}<b>${f.text}</b></div>`
  : `<div class="f stamp">${f.text}</div>`;
const page = (k, [ic, cap, title, rows, f]) => `<!doctype html><html><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Caveat:wght@700&display=swap');
*{box-sizing:border-box;margin:0;padding:0;} body{width:546px;height:1080px;overflow:hidden;font-family:'Plus Jakarta Sans',Arial,sans-serif;
 background:radial-gradient(circle at 30% 45%,#2A3B85 0%,#172867 45%,#0B1438 100%);position:relative;}
.logo{position:absolute;left:0;top:0;width:546px;height:170px;background:url(logo.png) 0 0/546px 170px no-repeat;}
.grid{position:absolute;inset:170px 0 0 0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:42px 42px;}
.ring{position:absolute;left:50%;top:232px;transform:translateX(-50%);width:150px;height:150px;border-radius:50%;background:#E0A43A;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 14px rgba(224,164,58,.25),0 18px 40px rgba(0,0,0,.35);z-index:3;}
.paper{position:absolute;left:52px;top:330px;width:442px;background:#fff;border-radius:6px;padding:92px 30px 28px;transform:rotate(-2.5deg);box-shadow:0 26px 60px rgba(0,0,0,.45);}
.paper::after{content:"";position:absolute;right:0;top:0;border-width:0 46px 46px 0;border-style:solid;border-color:#0B1438 #0B1438 #DDD6FE #DDD6FE;}
.sheet2{position:absolute;left:70px;top:350px;width:442px;height:520px;background:#DDD6FE;border-radius:6px;transform:rotate(3deg);opacity:.55;}
h3{font-family:'Outfit';font-weight:800;font-size:31px;color:#0F1B4D;text-transform:uppercase;line-height:1.05;border-bottom:5px solid #E0A43A;padding-bottom:12px;margin-bottom:16px;}
.row{display:flex;justify-content:space-between;gap:10px;padding:11px 0;border-bottom:2px dashed #D9DDE6;font-size:19px;}
.row b{color:#4A5584;font-weight:700;} .row span{color:#0F1B4D;font-weight:800;text-align:right;}
.lines i{display:block;height:9px;background:#EDE9FE;border-radius:5px;margin-top:12px;} .lines i:nth-child(2){width:82%;} .lines i:nth-child(3){width:64%;}
.f{margin-top:20px;} .total{background:#0F1B4D;color:#fff;font-weight:800;font-size:18px;text-align:center;padding:12px;border-radius:6px;}
.sign{display:flex;flex-direction:column;border-top:2px solid #0F1B4D;padding-top:4px;font-size:15px;color:#4A5584;font-weight:700;margin-top:44px;}
.sign .scrawl{font-family:Caveat,cursive;font-size:40px;color:#1F3A8A;margin-top:-50px;}
.check{display:flex;align-items:center;gap:10px;font-size:18px;color:#1E8A4C;}
.stamp{display:inline-block;border:4px solid #C0392B;color:#C0392B;font-weight:800;font-size:19px;letter-spacing:.08em;padding:8px 14px;transform:rotate(-6deg);border-radius:6px;}
.cap{position:absolute;left:34px;right:34px;bottom:40px;text-align:center;font-family:'Outfit';font-weight:800;font-size:30px;line-height:1.12;color:#fff;text-transform:uppercase;}
.cap::before{content:"";display:block;width:90px;height:8px;background:#E0A43A;margin:0 auto 18px;}
.tag{position:absolute;left:34px;right:34px;bottom:160px;text-align:center;font-size:15px;font-weight:800;letter-spacing:.2em;color:#F5C451;}
</style></head><body><div class="logo"></div><div class="grid"></div><div class="sheet2"></div>
<div class="ring">${icon(ic, 84, '#0F1B4D')}</div>
<div class="paper"><h3>${title}</h3>${rows.map(([a, b]) => `<div class="row"><b>${a}</b><span>${b}</span></div>`).join('')}<div class="lines"><i></i><i></i><i></i></div>${foot(f)}</div>
<div class="tag">SAMPLE · PLACEHOLDER DETAILS</div><div class="cap">${cap}</div></body></html>`;

(async () => {
  // The Virtual Circle logo bar of the standard panel, so every panel starts the same way
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 546, height: 1080 } });
  const tmp = path.join(require('os').tmpdir(), 'tvc-topic-panels'); fs.mkdirSync(tmp, { recursive: true });
  await p.setContent(`<body style="margin:0"><canvas id=c width=546 height=170></canvas><img id=i src="data:image/jpeg;base64,${fs.readFileSync(path.join(BRAND, 'panel.jpg')).toString('base64')}"></body>`);
  await p.waitForFunction(() => document.getElementById('i').complete);
  const logo = await p.evaluate(() => { const c = document.getElementById('c'); c.getContext('2d').drawImage(document.getElementById('i'), 0, 0); return c.toDataURL('image/png').split(',')[1]; });
  fs.writeFileSync(path.join(tmp, 'logo.png'), Buffer.from(logo, 'base64'));
  for (const [k, v] of Object.entries(T)) {
    const f = path.join(tmp, k + '.html'); fs.writeFileSync(f, page(k, v));
    await p.goto('file://' + f); await p.waitForTimeout(900);
    await p.screenshot({ path: path.join(BRAND, `topic-${k}.jpg`), type: 'jpeg', quality: 88 });
    console.log('topic-' + k + '.jpg');
  }
  await b.close();
})();
