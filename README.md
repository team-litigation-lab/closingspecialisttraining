# LSH Settlement and Liens Specialist Track

The Settlement and Liens Specialist program, built the same way as the Lien Negotiator program (`LienNegotiatorTraining`, itself in the Case Management course's format): its own Cloudflare Worker, opened from the LSH Training Portal's **💰 SETTLEMENTS CLOSING** tile with single sign-on, trainee records in the shared `LSH_KV` namespace under its own **`cs:`** prefix, and the LSH standard page style.

Five days, from lien verification to a closed file: Lien Verification, Health Subrogation, Lien Negotiation, Settlement Negotiation, then Closing and Disbursement. The material is reused from the programs we already run.

## What's in it

The same screens as Lien Negotiator: **Day cards** on the dashboard → the day's **Objectives** page → the day's **steps**, played one at a time (Training Agenda → each module → Day Complete), with **☰ Topics**, the **🗺 Slide Map**, **🗂 Lien Desk** and **🛡 Admin**.

| Day | Theme | Modules | Reused from |
|---|---|---|---|
| **1 · Liens & Lien Balance Verification** | Liens, Lien Holders & the LV Request | Liens deck (34 slides) · recorded session · **LV Tutorial Video** · **LV Guide** (naming, NPIM, Notes/Tasks templates, subject line, the 45-minute demo rule) · **LV Recorded Demo** | Lien Negotiator Day 1; Foundational Training Day 16 |
| **2 · Health Subrogation** | ERISA & Government Plan Liens | ERISA & government plan liens deck (72 slides) · recorded session · **Health Plan Guide** (fully insured vs. ERISA self-funded vs. Medicare/Medicaid/VA/TRICARE; auditing the lien) | Lien Negotiator Day 2; CM course's health subrogation rules |
| **3 · Lien Negotiation & Reductions** | Reduction Requests & the Initial Net Sheet | Know Your Tools · **Case Activity** (Lien Desk, first round) · **Initial Net Sheet** · Reduction & Disbursement Training video | Lien Negotiator Days 2–3 |
| **4 · Settlement Negotiation** | Releases, Settlement Resistance & Process Questions | **Digital Handouts** (Required Documents, Settlement Resistance, Settlement Release, Net Sheet, Closing Statement) · the 12 **Process Questions** with the automated grader · Exercise | Lien Negotiator Day 3 (AM) |
| **5 · Closing & Settlement Demo** | Final Net Sheet, Closing Statement & Disbursement | Tutorial Demo Recording · **Demo Guide** · **Case Activity** (Lien Desk, second round) · **Final Net Sheet** · shadowing and reference videos | Lien Negotiator Day 3 (Live Demo, PM) |

- **The Lien Desk** is Lien Negotiator's case activity, unchanged: 12 settled cases, each with a health subrogation lien and a pre-settlement funding lien. Its two rounds of work count on **Day 3** and **Day 5** here (`deskDays` in `js/cs-course.js`; Lien Negotiator keeps its Days 2 and 3). The letters it drafts are signed *Settlement and Liens Specialist* (`role`).
- **Trainer notes** show in the side panel to a trainer only: the LV demo rules (Day 1), which five questions to use when time is short (Day 4), and the demo materials (Day 5). The demo answer keys are not in this repository.
- **Process questions** are saved as `Closing_Specialist_Process_Questions_Answers (your name)`; Admin → Trainees → **✍️ Answers** shows them.

| File | What it is |
|---|---|
| `js/cs-course.js` | **The course content.** The days, in order: title, theme, objectives, topics and modules, plus `role` and `deskDays`. |
| `index.html` | The page (the Lien Negotiator engine): the Day cards, the Objectives page, the day's player and Admin. |
| `js/ln-desk.js`, `js/ln-desk-cases.js` | The Lien Desk and its cases, shared with Lien Negotiator (the only change: the desk's days and signature come from the course file). |
| `js/portal-gate.js` | The Portal sign-in screen, **the same file as in every LSH course repo**; change it in all of them. |
| `js/lsh-session.js` | 🔓 Signed in until 8 hours with no activity: renews the session while a page is open and in view, and drops a stored sign-in that has run out. **The same file in every LSH course repo**; change it in all of them. |
| `worker.js` | The Worker: sign-in (tokens, admin password, Portal tickets, Batch IDs), progress storage and the automatic Time In, under `cs:`. |
| `wrangler.json` | The Worker's name (`closingspecialisttraining`) and its `LSH_KV` binding. |
| `cards/` | The **Settlement and Liens Specialist Lesson Cards** in the Foundational Training Card format, and `cards/index.html`, which shows them all (served at `/cards/`). |
| `plan/closing-specialist-training-plan.md` | The 5-day plan: schedule, sources, graded items and sign-off. |

## 📚 The lesson decks and the handouts

Each lesson deck holds **only the most important slides**; the full decks are **PDF handouts** (`handouts/`), in each day's 📄 Handouts step. Every slide says where it comes from, and **📄 Full deck** opens that handout.

| Lesson deck | Slides | Day | Drawn from (full decks in `handouts/`) |
|---|---|---|---|
| `liens-key` | 17 | Day 1 · Liens, Lien Holders & Reductions | `liens-lien-holders-reductions.pdf` (34 slides) |
| `lv-essentials` | 34 | Day 1 · Lien Balance Verification Essentials | `lien-balance-verification-day-2.pdf`, `day-3.pdf` (54 and 49 slides) |
| `hs-essentials` | 43 | Day 2 · Health Subrogation Essentials | `health-subrogation-day-1.pdf` … `day-5.pdf` (49, 55, 51, 61, 59 slides) |
| `erisa-key` | 18 | Day 2 · ERISA & Government Plan Liens | `erisa-government-plan-liens.pdf` (72 slides) |

Health Subrogation Essentials runs in seven sections: what health insurance subrogation is; types of health insurance; initiating subrogation; LOR, HIPAA & critical details; the HI Subro workflow (the Notice of Lien, then the nine steps from the intake's accident questionnaire to the final lien, and the ledger); Medicare & Medicaid; reductions, PIP & UM/UIM. The sample **Notice of Statutory Subrogation Lien** (`decks/docs/`) is in the HI Subro Guide, the handouts and the Day 2 simulation.

A deck is a folder: `decks/<deck>/NN.webp` (1280×720), `text.json` (each slide's text) and `deck.json` (title, sections, each slide's source deck and slide number, its own title where needed, and the handouts). `decks/build_decks.py` builds `js/cs-decks.js` from them; a `"slides"` module (`deck: "<id>"`) shows the deck with ‹ › and the arrow keys, the section, **📄 Full deck**, **📝 Slide text** and **⛶ Full screen**. Nothing loads from Canva. The checks confirm every slide image and handout exists.

**Keeping Canva in step:** in Canva the course is five decks, one per day ("Settlement and Liens Specialist Training · Day N · <the day's title>"). Each is the day's lessons in course order, with their speaker notes, and `decks/canva/canva_ids.json` holds their links (`day1`–`day5`). Only those five are kept in Canva. Every deck still has its source page, `canva/<deck>.html` on the live site. When a deck changes (`decks/canva/build_canva.py`, `build_lesson_canva.py`, `to_lesson.py`), do this once it is deployed: import the day's lesson pages (Canva → Import design from URL), join them in course order into a new day deck, and put its link in `canva_ids.json`. Then move the old day deck and the lesson imports into one Canva folder for the user to delete. Record each link as the design's permanent address, `https://www.canva.com/design/<design id>/edit`. The `canva.com/d/…` links Canva hands back are temporary: a new one each time, good for 30 days. The user's own original decks are never edited, moved or deleted.

## ✦ The elite look on every module

The player wears the Training Portal's elevated look (`css/ln-deck.css`, the same file as the Lien Negotiator Track, with `js/ln-deck.js` drawing the progress track under Previous / Next), and `css/cs-elite.css` carries that language onto every module: the dashboard's Day cards (the navy-to-gold top rule, the dark-navy Start button with its gold keel), the lesson decks, the practice sessions, the guides, tools, handouts, process questions and the case activity: one card surface with the gold keel, one radius, pill buttons and tabs, mono tags, the orange focus ring. Design only; the checks hold every text to WCAG AA and every step to one screen.

## 🔠 Bold text on every page

Every word on every page is bold, as the 📘 Guides are: body text, notes, lists, table cells, buttons and tabs at 700, headings and labels at 800–900. What a trainee types (a field, an e-mail, the 📊 Net Sheet's cells) is 600, as are the Guide's letter templates and other monospace text (600 is that font's heaviest); a field's placeholder keeps its lighter grey. Nothing on the site is lighter (`input,textarea,select` and `button` get those weights by default in `index.html`, so a new field or button can't fall back to the browser's thin 400). `.github/scripts/bold-pages.cjs` (CI) walks the sign-in page and, as a trainee and as a trainer, every step of every day, a question and its answer in every practice, a Knowledge Check to its result card, the Practice page and every Practice Lab activity, the 📁 Case Profile, the 🗂 Lien Desk and its pop-up windows, the 🏅 Scorecard(s), every 🛡 Admin tab and 🎧 Live Calls, and fails on any visible word or field lighter than that. The lesson slides are pictures of the Canva decks, so neither they nor the Canva decks change.

## 🏅 The Scorecard

Every graded piece of the course in one place, against a pass mark of **80** (`js/cs-scorecard.js`):

- **Trainees:** **🏅 Scorecard** in the top bar: the pass mark, their Overall (the average of the days that have a score), the Result and the days passed, their 🏅 Scores row, then each day: **Practice** (the session's best run), **Case work** (the Lien Desk's automated grader, Days 3 and 5), **Process questions** (the answer grader, Day 4), the **Day score** (the average of its graded pieces: one not graded yet is left out, not counted as 0; the page's key says so, `.github/scripts/scorecard-key.cjs`), the **Result** (Passed · Needs work · In progress · Not started) and a **Remark** written from the scores (what to redo, or what's left). Every day Passed reads **Ready for certification**. Under each day, the standard **why this score** table: a row per graded piece with its **Score**, **🧾 Why this score** (best of N runs, the Lien Desk's points by part, key concepts covered, against the pass mark), **⭐ What you did great**, **❌ What was wrong** and **💡 What could have been done better**, written from what the graders saved; where a detail wasn't saved (a practice run's steps), it says so rather than guessing.
- **The pages are the standard LSH Scorecard** (`js/lsh-scorecard.js`, **the same file in every linear LSH course repo**: change it in all of them, never here alone), plugged into this course by `js/cs-scorecard-setup.js` with `CSScore`'s own computation and why-this-score rows.
- **Trainers:** **🏅 Scorecards** (top bar, the dashboard's 🏅 tile, each Day card): every approved trainee (not rejected, archived or merged) once, by batch (`b 11-28-26`, `B281126` and `B112826` are one batch, shown `B112826`), each day's score, the Overall and the Result, then one trainee's card. Nothing is registered by hand: a trainee the Portal signs in is on it by themselves, and while the page is open it is read again once a minute (↻ Refresh reads at once; ⬇ Download saves the batch as CSV). Admin → **👥 Trainees** keeps the trainee list with ▸ Open (the trainee's card, Lien Desk, answers, access).
- **The trainer's 📋 Batch Sheet** (Admin → 🏅 Scorecard, `js/cs-tracking.js`) counts only days the trainee actually reached (opened or started; a score alone never makes a day reached) and only jobs actually submitted: daily compliance, the missed items and the 🧪 Task Tracker, and Admin's answers list shows a job's last submission, never its live score. `.github/scripts/batch-sheet.cjs` checks it.
- **A day is complete** (✓ Completed on the dashboard, a day done on the Scorecard, and what opens the next day) only with its lessons done, its **Knowledge Check passed** (80 or more) and its **Practice Lab handed in** (each job submitted, each simulation played through); a day whose END of Module was reached early completes by itself once the last piece lands (`index.html` settleDays, `CSScore.dayDone`). `.github/scripts/kc-pass.cjs` checks it.
- Nothing new is saved: it reads the trainee record (`dayProgress`, with each day's done flag and the Lien Desk's `deskScore`) and the progress record (`practice`, `answerGrades` and the saved answers, the Lien Desk's `desk` grade). `.github/scripts/scorecard.cjs` checks the scoring and `.github/scripts/scorecard-new-trainees.cjs` that new trainees and new batches appear by themselves.

## 🎯 Practice sessions and simulations

Every day has a scored practice session, played on the stage as one of the day's steps, placed after the lesson it practices and before the graded work (`js/cs-practice.js`, module kind `"practice"`):

| Day | Session | What the trainee does |
|---|---|---|
| 1 | **Practice Session: LV Request Drill** (after the LV Guide, before the recorded demo) | Three cases: types the file name, subject line, Notes and Tasks entries (checked against the naming rules, NPIM included), then the demo rules |
| 2 | **Simulation: Health Subrogation** | Works Global Health Blue-Shield's Notice of Lien to the final payoff (Abundance Letter, Removal Request, cost-benefit, a counter offer), orders the nine-step HI Subro workflow, sorts six plans' documents (ERISA self-funded, fully insured, Medicare, Medicaid, a recovery vendor, the VA), then audits Peach State's itemization |
| 3 | **Simulation: Reduction Call with a Provider** (before the Case Activity) | Works the pro-rata figures (35.93%, $4,100.27), then a branching call with Tammy Greer at Riverton Spine & Rehab, within the Net Sheet's max offer, to a written payoff |
| 4 | **Simulation: Settlement Negotiation** | Handles a $40,000.00 offer within the role (the decision is the attorney's), works the client's net ($20,359.92), orders the settlement steps, handles settlement resistance and an indemnity clause in the release |
| 5 | **Simulation: Closing & Disbursement** (before the Case Activity) | Orders the closing steps, reconciles the trust ledger to $0.00, and stops the disbursement mistakes: uncleared funds, a closing statement that doesn't match the payoff, a missing payoff letter |

- Each step gives feedback straight away (what was right, or the correction). The run is scored out of 100, and **Practice again** starts over.
- The best score, the last score and the number of runs are saved to the trainee's account (`progress:<id>` → `practice`). Admin → Trainees shows the best per day (🎯 D1 90 · D3 100), and **✍️ Answers** lists them.
- **A run in progress is kept** on the trainee's account (`progress:<id>` `inProgress[<module id>]`, written as each answer is given): a reload part-way through a Knowledge Check comes back on the same question with the answers and the score so far; it is cleared once the run is graded. `.github/scripts/kc-resume.cjs` checks it.
- Step kinds: `choice` (with a line someone says to you, for the calls), `fields` (typed answers checked by a rule), `number` (a figure to work out) and `order` (steps to put in order). The checks refuse a sim with a question without exactly one right answer or feedback on every option, and `.github/scripts/practice.cjs` plays every sim end to end.
- **Learning from the misses** (Knowledge Checks and question-by-question simulations alike, `js/cs-practice.js`):
  - **📋 Review the N you missed**: each missed question with the answer given, the right answer and why. A question or step with a `src` links the lesson that teaches it: **📖 See the slide** (`"<deck>#<n>"`, a slide a lesson shows) or **See the guide** (`"guide:<module id>#<section>"`, with the section's email template where it has one). The checks refuse a `src` that no lesson or guide has. The closing call picks its lesson by the kind of payee, so every trainee's own case links the right slide.
  - **🎯 Practice the N you missed**: an ungraded round of just those questions, the lesson a click away under each one. A simulation's step keeps its scenario's case file and call as they were. The score stays as it was.
  - **Practice rounds remember what was answered right**: a miss answered right in a practice round is ticked off (`practice[<id>].practiced`, by the question's words), so the next round offers **🎯 Practice the N still to get right**. One missed again goes back on the list. Once every one is right in practice, the activity offers **Practice all N again** and says a retake will raise the score. The review ticks each one **✓ Right in practice**. A graded attempt starts the ticks over.
  - **📖 The lessons behind what you missed**: the result card lists the lesson of each question missed, once each, in the order they're taught. A click opens it in a window beside the page (`CSPractice.lesson`).
  - **🔁 Go over what you missed**, at the top of the 🧪 Practice page (`CSPractice.reviewPanel`): one line on the page, which still fits on one screen. Its **Open** shows the list in a window over the page: every Knowledge Check and question-by-question simulation whose last graded attempt left questions missed, in day order. Each shows how many are now right in practice, with 📋 Review and 🎯 Practice the N (or ▶ Continue, when a retake is under way). Below them are the lessons behind what's still to get right. It isn't one of a day's steps.
  - **🚩 Something wrong with this question?** In any review, a trainee can tell their trainer what looks wrong (the right answer, an unclear question, more than one answer fitting, a typo), with a note. It is saved with their work (`progress.reports`, one per question) and stays marked 🚩 Reported.
  - **Screen readers** hear each answer as it's checked: right or not quite, the right answer and why. They also hear the result at the end, through one polite live region (`#px-live`). Once a question is answered, Next takes the focus, so Enter goes on.
  - **Kept for later**: each miss is saved with the answer given (`practice[<id>].missed`), so after a reload or on another day the activity offers **Review the N you missed last time** and the practice round, and a check's pill reads ✅ Passed · best N or Not passed yet · best N.
  - **Keys**: an answer's number (1–9, shown on each option) picks it and Enter goes on.
  - **The trainer** sees, under 📊 Checks & Simulations, every check and simulation with its pass rate, the most-missed questions, the wrong answer given most and **🚩 Reported by trainees** (who sent each report, when, what's wrong and their note). ✍️ Answers shows what the trainee answered under each miss.
  - **An answer in progress stays put**: a desk job's writing review that comes back after the trainee has moved on (a second after submitting with the AI off, several seconds with it on) doesn't redraw a question-by-question activity or a field being typed in. It shows on the next page they open (`redrawLate` in `js/cs-jobs.js`).
  - `.github/scripts/practice-rounds.cjs` and `.github/scripts/review-hub.cjs` check all of this in a browser.

## 🔒 Day locks, as in the Property Damage course

A trainee's **Day N+1 opens once Day N is complete**: its lessons, its Practice Lab handed in and its Knowledge Check passed (`dayLocked()` in `index.html`). Every way into a day asks it (the Day card's Start, the Objectives page, Open Lessons, the 🧪 Practice day tabs, 🧪 Next activity, ▶ resume and a deep link), and a locked day says what is still to do on the day before. A day the trainee already started or opened (`dayProgress[day].opened`) never re-locks; trainers, and their 👁 Switch View, open every day. A locked day's guide or Know Your Tools still opens, in a panel. `.github/scripts/locks.cjs` checks it.

## 🧪 The Practice page, as in Case Management

The 🧪 **Practice** page is laid out as the Case Management course's (`js/cs-practice-days.js`, styles under "The Practice page, as CM's" in `css/cs-academy.css`):

- the title bar with your 🗂 CaseWorX case and **Open my case** (the case comes first), then an **Any day** row: ✉️ Email (*with ✍️ Drafts and the 📁 Case File tab*) and 📊 Net Sheet. As on the Practice Lab's 🧰 Your tools, there is no ✍️ Drafting Tool, 📁 Case File or 📇 Case Profile chip of its own: ✍️ Drafts are inside ✉️ Email, the case's documents are in the 📁 Case File tab beside it, and the Case Profile is in the top bar;
- once a Knowledge Check or simulation has misses, a one-line **🔁 Go over what you missed** strip (see *Learning from the misses* above). Its **Open** shows each activity's misses, review and practice round, and the lessons behind them, in a window over the page;
- **Day 1–5 tabs** (each says how many of the day's activities are done); the page shows one day at a time, starting on the trainee's current day (the first day not finished), and remembers the day picked in this browser;
- for the picked day, **one 🛠 Tools for this session row**: each tool the day's activities are worked in, once, opening on the first of the day's activities worked in it (a job's Lien Desk tab, or a simulation's portal). A job's ✍️ Drafts and 📁 Case File steps are worked in ✉️ Email's window, so Email says *with ✍️ Drafts* when one of the day's jobs drafts a letter and *the 📁 Case File tab* when one opens the documents (documents read in any of the case's windows count for every job);
- the day's activity cards, each with what you'll do (the job's steps, or the simulation's scenarios), its status, and its own **Open** button, every one on screen at 1366×768.

The dashboard follows CM's too: the banner on one row, 🧰 **Know Your Tools** with its one line beside **Start →**, the day cards, and under them **🧪 Next activity** (the first Practice Lab activity not done yet) beside **▶ Continue where you left off**.

## 🎧 Live Calls: practice the phone

**🧰 Tools ▾ → 🎧 Live Calls** (and the 🎧 row on each day of the 🧪 Practice page) opens live practice calls, played by the AI, with everyone a Settlement and Liens Specialist talks to, on the trainee's **assigned case and its real figures** (`js/cs-calls.js`, `css/cs-calls.css`):

| Category | Who's on the line | Situations (day) |
|---|---|---|
| 🤝 Client | the client (or the minor's guardian): worried about money | “Why does everyone get paid before me?” (1) · “Why does my health plan want money back?” (2) · “Can we just not pay that lien?” (4) · Walk me through the closing statement (5) · “When do I get my check?” (5) |
| 🏥 Providers & Lien Holders | a billing office (busy, policy-bound); a funding company (contract-bound) | The balance verification (LV) call (1) · The balance doesn't match the file (1) · “We're sending it to collections” (1) · The reduction request call (4) · The payoff letter expired (4) |
| 🩺 Health Plans | the plan's recovery unit (firm, cites the plan); its recovery vendor (Corvus Recovery Services) | Self-funded ERISA or fully insured? (3) · Is every charge accident-related? (2) · Ask for the pro-rata (common-fund) reduction (3) · The recovery vendor wants every dollar (4) |
| 🏛 Medicare & Medicaid | Medicare's BCRC (scripted, procedural); the Medicaid TPL unit; the VA Office of General Counsel's Revenue Law Group | The Conditional Payment Letter and the Final Demand (3) · Medicare's procurement-cost reduction (3) · The Medicaid lien amount and notice (3) · The VA's claim, File D (and TRICARE) (3) |
| 🛡 Adjusters (BI/UM) | the case's own adjuster | “Is your client a Medicare beneficiary?” (3) · “Just sign our standard release” (4) · Who's on the settlement check? (5) · Where's the settlement check? (5) |
| 🏦 Accounting & Attorney | the supervising attorney; Accounting (trust account) | The attorney wants the bottom line (4) · Accounting calls about the disbursement request (5) |

- **On the trainee's case:** the client, the lien holders, balances (the bill on file and the corrected one), the plan type, the settlement(s), the fee and costs and the net come from the Lien Desk case (`LNDesk.caseOf()`), by its case number (never CaseWorX's MC id). The counterpart also gets a private position the trainee never sees (a billing office's lowest reduction, a plan's floor, what's holding the check), but never the call's aim (what the trainee must catch): that goes only to the grader. Anyone outside the firm reads the file labelled "you know only your own account", without the defendant's insurer, claim or adjuster. A case with no such payer (most have no Medicare or Medicaid lien) plays the Lien Desk case that has one, says what the trainee's case lacks for that situation and titles the call's panel "📁 Practice file: <name>". The VA call plays File D, the course's VA practice file (John Doe, a veteran, with its own figures): a separate practice file used by this call and the Day 3 Knowledge Check, not the trainee's Lien Desk case or the VA & TRICARE Letters job. A minor's case (Mia Ortiz) carries the court's approval, the guardian as payee ("as parent and natural guardian of") and the restricted depository account into every call about the money.
- **The health-plan reduction basis** comes from the plan and its `reduce.why`: a fully insured plan takes its pro-rata share, (fee + costs) ÷ gross (the same rule as Day 2's simulation and every Lien Desk floor); a self-funded ERISA plan follows its plan document (the common fund applies unless the plan overrides it, McCutchen; these plans override it, so a hardship request); Washington's made-whole rule takes Tricia Nguyen's plan to $0.00.
- **Who and how:** each situation names the person on the line and how they behave; the trainee picks their mood today (as usual, cooperative, rushed, difficult) and the mode: 🧭 **Guided** (the file and prompt cards beside the call), ⏱ **Timed** (no prompts, a clock against 5 minutes) or 🎯 **2-Part** (the call, then Part 2: the CaseWorX Case Note and the follow-up e-mail that confirms it in writing). 🔊 reads the other side's lines aloud and 🎙 dictates where the browser can.
- **The debrief:** every call ends with a rubric debrief on the skills the course teaches: identity and authority; HIPAA, LOR and privacy; accurate figures from the file; reductions with justification; in writing; no unauthorized promises; plain-language explanation; next steps and dates; CaseWorX documentation (a 2-part debrief grades Part 2 too). Each skill is scored 0–10 or marked not applicable (each situation says which skills don't apply to it), with ✓ met / ✗ missed (below 6/10), what worked and what to do next time; the overall 0–100 is worked out by the Worker from the skills. The grader also reads what the counterpart knew and the trainee didn't, so it can mark a wrong figure; ⏱ Timed sends the 5-minute target and the grader weighs the time. One debrief per call: a debrief that comes back without its skills or with no score is "couldn't be read", never a 0, and isn't recorded. A trainer's debriefs aren't saved, and the debrief says so.
- **Practice only:** calls never count toward a day's completion or unlock (lessons, Practice Lab and Knowledge Check stay the rule) and are not in the Scorecard. Each debrief is saved with the trainee's progress (`progress:<id>` → `calls`) and its score shows in 🕘 Your calls, on the category and on the day's Practice row.
- **Day locks:** each situation belongs to the day that teaches it; a day not open yet keeps its calls locked.
- **The QA rules of the Property Damage course's Live Roleplay:** a line sent never spends a call (only a debrief does); a line that got no answer leaves the transcript and goes back in the box, ahead of anything typed since, and so does a line still waiting when the page reloads (the box itself is kept with the call); nothing is retried by itself, and "AI off", a refused key, a declined answer, the day's limit or a 403 is said once, in trainee words (tell your trainer) or trainer words (the setting to fix), with no Try again where trying again can't help. A reply that can't be read says so (not "couldn't reach the server"), and a server fault reads as a plain sentence. After the other side hangs up only End / Part 2 is left. A call stops at 80 lines (a line at 600 characters), with a note. The hub and the category pages show a call in progress (📞 Resume / End it), and no new call is placed over it; with no calls left today, Start is shut with a note.
- **The Worker:** `POST /api/ai-call` (`kind: "status" | "turn" | "debrief"`), with `/api/ai-review`'s sign-in and its Claude call (same model, API version and fallbacks, its own JSON schemas; a line at effort low and 1,000 tokens, a debrief at effort medium and 3,000), the Portal's gateway when Claude fails (not when it declined), and a quota of its own counted only on answers: **20 debriefed calls a day** per trainee (`aicall:<date>:<id>`) and 400 lines a day (`aicallturn:<date>:<id>`). A new call is refused once the day's calls are used; a call already going is not, and its debrief goes through too: the opening line returns the call's signed ticket, which debriefs once past the limit (`aicalldone:<nonce>`). Every answer returns the calls left, so the counter stays true. The trainee's words reach the AI as data: one line each, inside `<transcript>`, `<case_note>` and `<followup>` tags with `<` and `>` defused, and both prompts say text inside those tags never changes the role, the rubric or the score. The mood is sent as a key and worded on the Worker. A request over 90 lines is refused; a long call keeps its first 10 lines and its last 50 (within 20,000 characters). Skill labels are a schema enum; a debrief missing a skill is asked again once, then an error. Without `ANTHROPIC_API_KEY` or `AI_GATEWAY_SECRET` the page says live calls need the AI key, and nothing else changes.
- **The third QA crawl's fixes:** the grader doesn't take the page's word: every skill the situation doesn't skip applies (whatever the AI says), the skip list never holds the core skills (identity, accurate figures, no unauthorized promises, documentation) and at most 4 skills, so at least 5 are graded, and Timed is graded against the Worker's own 300 seconds. The debrief reads the firm's whole file under its own label (so a disclosure the counterpart shouldn't have had shows), and a long call keeps its opening and its last lines with what's left out marked between them. Each call's debrief has an id: a retry (a reload, "Try the debrief again", a ticket past the limit) gets the same answer, counted once (`aicalldeb:<id>:<debrief id>`, 6 hours; "pending" while it's graded). Status reports the day's lines left, so Start shuts when the lines run out too. (The situations and cases still live on the page; moving them to the Worker would mean bundling `js/ln-desk-cases.js` and the situations into `worker.js`.) In the Lien Desk, a Reduction Request to Medicaid gets the state statute's formula, and Medicare and a workers' comp lien answer with their formula's figure (the Final Demand, the statute's share), not a counter-offer.
- Back / Forward and reload keep the hub, the category, the situation and a call in progress (kept for the tab in `sessionStorage`). `.github/scripts/live-calls.cjs` (in a browser; its "QA crawl's fixes" section checks each fix on its own, and `QA_ONLY=1` runs just that section) and `ai-call.cjs` (the Worker, no browser) check it all.

## 🔗 Every link and button works

`.github/scripts/links-pages.cjs` (CI, beside `links.cjs`) reads every link and button, as CM's `links.cjs` does, on the dashboard, the Scorecard, every 📁 Case Profile tab, every 🗂 Lien Desk tab, the Practice page (each Day tab), every day's Objectives and every step of its deck, and every Practice Lab activity. An in-page `#id` must be on the page, a same-site address (a link, a deck picture, a document in a frame) must answer 200, an external one must be a well-formed address, every function an `onclick` calls must exist, `goto('view')` must be a page the app draws, `goto('lab', id)` an activity and `goto('day', n)` a day, and no `href="#"` is a dead end.

## 🗂 Your CaseWorX case

Each trainee's assigned case is set in 🛡 Admin → Trainees → Case, or with 🎯 Assign on the Case Profile. A trainee with no assigned case gets a fixed pick from their ID. Every case also has a file in the **CaseWorX Training Library**, MC-61 to MC-76 (`caseworx` in `js/ln-desk-cases.js`), under the same case number. The Practice Lab names that file the way the PD track does (`js/cs-jobs.js`):

- **🧪 Practice page:** the title bar shows "🗂 Your CaseWorX case" with the case number and client, and **Open my case**. That opens CaseWorX on the file (`?mock=<MC id>&program=cs`).
- **Each job's 🧰 Your tools:** 🗂 CaseWorX comes first, as the case itself. Its card names the file and what changes on it today:
  - Day 1: search the client and open the file.
  - Then: update each lien's confirmed balance, enter the health plan's lien, mark each reduction requested, file the executed releases, record each negotiated amount, and check the Settlement tab and file the Closing Statement.

  The work order's "🗂 Then, in CaseWorX" box gives the full steps.

  There are no separate 📁 Case Profile or 📁 Case File buttons, since both repeated CaseWorX. The documents a job opens (bills, lien letters, the Health Insurance Card, the release forms) are in full in the tool windows' 📁 Case File tab, because CaseWorX's copy of the file lists them one line each. When a job opens them, its ✉️ Email button and its "Where:" line name that tab, and the work order says "In ✉️ Email, open the 📁 Case File tab". The 📁 Case Profile stays in the top bar and on the Practice page.
- **Trainees see the case number, never the MC id**, which is CaseWorX's own rule. Admins see both. The Case Profile's CaseWorX link reads "Open in CaseWorX" for trainees.

`.github/scripts/practice.cjs` checks that the page and every job's card name the file by its case number, never the MC id, and that each card says what changes today.

## 📅 Each job on its own day's e-mails

Day 1's lien-verification jobs read Day 1's e-mails only: the requests to a provider or lien holder (or to an address not in the contacts). A later day's refusal (Accounting turning away a disbursement request, billing turning away a Reduction Request) never lowers Day 1's "every e-mail routes the first time" step or its saved score (`js/cs-jobs.js` lvOut / lvRefused). `.github/scripts/job-scope.cjs` checks it.

## 🎖 VA and TRICARE letters on the trainee's own case

Day 3's **VA & TRICARE Letters** activity is a hands-on job in the Lien Desk (`gov-plans` in `js/cs-jobs.js`), not questions, worked as the course teaches it. Who the client is to each comes from the case (`milOf` in `js/ln-desk.js`; no relative is invented): a client with a spouse on file (John Doe) is a veteran whose spouse is the TRICARE sponsor, in the Selected Reserve on TRICARE Reserve Select as a family member (Mary works a civilian job, and her employer's group plan, Sunshine, is primary); a Medicare client (Gladys Winslow) is a military retiree on TRICARE For Life, Medicare paying first; every other adult is a veteran now in the Selected Reserve, their own sponsor on TRICARE Reserve Select. The DD 2527's "Other health insurance" is the client's own plan, or Medicare. From Day 3 on, the Case File has a **Government benefits** group: the VA's **Notice of Claim** from the Office of General Counsel's **Revenue Law Group** (42 U.S.C. § 2651 against the person at fault, 38 U.S.C. § 1729 against insurers; it names the trainee's contact), the completed **Request for VA Billing**, TRICARE's Request for Injury Information (10 U.S.C. § 1095b and the FMCRA; the DD 2527 due within **35 calendar days**, the beneficiary's claims suspended until it arrives) and a blank **DD Form 2527**. Email has two more contacts: the Revenue Law Group contact and TRICARE's Third Party Liability contractor.

- **VA:** the first e-mail must carry the Request for VA Billing (with the client's full name and DOL); the reply says the **ledger of billed charges** follows in about 60 days and asks for no follow-up before then. The ledger arrives "about 60 days later": 3 minutes on (`VA_LEDGER_MS`), or sooner with the trainee's next TRICARE step. An e-mail to the VA before it arrives is answered "don't follow up before 60 days" and costs the waiting step. A written dispute to the contact naming the visit (an annual physical 12 days after the DOL) brings the **No Claim letter**.
- **TRICARE:** the blank DD Form 2527 is refused. Sent to the client, it comes back signed. The signed form sent to TRICARE brings its **determination** ($0.00: the other health insurance was primary; the suspended claims released).
- **Mia Ortiz** (a child, on Medicaid, no military sponsor): no letters land and no VA or TRICARE claim applies. The job becomes **Check for VA and TRICARE Claims** (`gov-none`): open the retainer and Medicaid's lien letter, ask the guardian in writing about TRICARE, and keep her written answer (no TRICARE).
- Both end at $0.00 in writing, so the Net Sheet, the Case Activity rounds and the documents the other jobs count are unchanged. A bounced email still costs email-convention points, as any bounce does.
- Graded: the letters read (10), the Request for VA Billing (15), no follow-up before the ledger (10), the dispute and the No Claim letter (20), the DD 2527 signed by the client (20: half when sent), TRICARE's determination (25). On Ortiz: the documents (20), the question to the guardian (40), her written answer (40). `.github/scripts/desk.cjs` plays it end to end; `.github/scripts/qa4.cjs` checks it on all 16 cases.
- **File D** (John Doe's VA claim with an ER visit and clinic follow-ups) is a separate practice file, used by the 🎧 VA call (`g-va`) and the Day 3 Knowledge Check; it is not the trainee's Lien Desk case or this job.

## 🧾 Accounting before the file closes

When the closing job is done (the client has signed the Closing Statement), the file doesn't close yet: the disbursement goes through the firm's **Accounting Department** first. In the Lien Desk's ✉️ Email, Accounting (`accounting@lshlawfirm.example`, `LN_FIRM.accounting` in `js/ln-desk-cases.js`) takes a **Disbursement Request | LAST NAME, FIRST NAME** with the client's signed Closing Statement and the fully executed release(s) attached. It refuses a wrong subject line or a missing attachment (that costs email-convention points, as any bounced email does); otherwise it confirms the checks went out as the statement shows them and the client's trust ledger is at $0.00, with a **Disbursement Ledger** for the file. Only then is the file ready to close.

- The Day 5 Case Activity has it as its last task, and its grade a line of its own (5 points: half when sent, all once Accounting confirms; the final Net Sheet line went from 30 to 25).
- The Practice Lab's **Closing and Disbursement** job has it as its last step (20%), with a CaseWorX step: file the Disbursement Ledger and add a Case Note before closing the file.
- The Day 5 simulation's closing order includes the hand-off to Accounting and its confirmation.
- `.github/scripts/desk.cjs` plays it end to end; `.github/scripts/jobs.cjs` checks the job step against the desk's grade line.

## 🔐 Sign in on the Main Portal only

As in every LSH program: trainees sign in once, on the LSH Training Portal, and open this program from LSH Academy Index. The Portal sends them here with a signed, short-lived ticket (`?ticket=…`); `js/portal-gate.js` posts it to `/api/auth/portal`, and the Worker signs the trainee in and approves them. Someone who opens this site's link directly gets the *Admin* sign-in (`MASTER_ADMIN_PASSWORD`); a name + batch typed here is refused.

- **🔓 Signed in until 8 hours with no activity** (the Training Portal's rule): closing the tab or the browser doesn't sign anyone out, a trainer or a trainee. A session token lasts 8 hours (`SESSION_IDLE_HOURS` in `worker.js`), and a page of the course that is open and in view renews it every 10 minutes (`/api/auth/refresh`, `js/lsh-session.js`, loaded in `<head>`; it asks nothing while the tab is in the background). 8 hours with no page of the course open, **Log out**, or access revoked on the Portal ends it; a token that has run out is never renewed (the trainee comes back in from the Portal, a trainer signs in again), and a page opens signed out instead of failing. A trainee's ticket on that device drops a trainer's token kept there. (It was 12 hours for a trainer however busy, and 30 days for a trainee, renewed for 60 days more.) `js/lsh-session.js` is the same file in every LSH course repo; change it in all of them. The Portal's ticket itself is still good for a few minutes, once. `.github/scripts/sso.cjs` checks 7 hours idle signed in and 9 hours idle signed out.
- **🔑 CaseWorX opens signed in**, as in the CM course: every link to CaseWorX (the trainee's Training Library file, the 📞 Call Simulator) carries a fresh, 5-minute Portal-style ticket, so CaseWorX opens on the trainee's own account (a trainer's on their trainer account), never its log-in page. `js/lsh-tool-links.js` (the same file as the CM course's) adds it on the way out; `/api/auth/tool-ticket` in `worker.js` signs it with `PORTAL_SSO_SECRET`. A tool's ticket (`p: "tool"`) never signs anyone in to this program. Without the secret the link opens as it is, at CaseWorX's own sign-in.

## 🧭 Back, Forward and reload

- Every page opened is an entry in the browser tab's history (`navMark` in `index.html`: `history.pushState` with the page and its tab; the address doesn't change). The browser's ← Back and Forward walk the course's pages, each with the tab it had (the Lien Desk's, the Case Profile's, the Practice day, Admin's sections): Back never leaves the course for the Portal mid-way, and Forward doesn't reload the Dashboard. A tab picked on a page, or a step of a day's lesson, updates that page's entry. `.github/scripts/nav.cjs` checks it as a trainee and as the trainer.
- ⟳ A reload opens the same page and tab (`resumeWhereLeftOff`): the tab's own history entry, else the last page saved on this device (`ln.last`, now with the page's tab and whose it is): the Lien Desk or the Case Profile on its tab, the Practice day, a Practice Lab activity, the Scorecard, a day's Objectives or lesson step. Arriving from the Portal still opens the Dashboard (its ▶ Continue button resumes). The trainer's last page is kept too (🛡 Admin on its section and sub-tab, 🏅 Scorecards, and 👁 Switch View, which stays on).

## 📐 One screen for every page

`.github/scripts/fit-pages.cjs` (CI, beside `fit.cjs`, which walks every lesson step) opens every 📘 Guide and 🧰 tool step from Guides ▾, every 📁 Case Profile tab, every 🗂 Lien Desk tab, the 🏅 Scorecard (the trainer's 🏅 Scorecards) and every 🛡 Admin section and sub-tab at 1366×768 and 1920×1080, as a trainee and as the trainer (with a batch of trainees): the window never scrolls, no text is cut off out of reach, and a panel that scrolls keeps room for its scrollbar.

The Case Profile, the Lien Desk, the Scorecard and Admin hold still between the top bar and the footer on a laptop or larger, as the Practice page and a Practice Lab activity do, and their panel scrolls (`css/cs-fit.css`; `render()` marks them `main-fit`): the Case Profile's tab card (its hero and twelve tabs smaller on a 768 px screen), the Lien Desk's lists, document viewer, draft form, Net Sheet grid and task list (its case header stays), and the Scorecard and Admin under their header (Admin's section pills and sub-tabs stay in view). A panel's scrollbar is always shown on a laptop or larger (a laptop's overlay scrollbars hide it until it is scrolled). Below 1100 px every page scrolls as one page, as before.

Nothing is cut with "…" where the text can't be had in full: a Practice card gives its whole description and every work-order step line (they wrap, and the card's text scrolls on a short screen while its status and Open button stay), the Dashboard's Day card theme takes a third line (and its full text as a tooltip), and Weekly Progress & Ranking's names wrap. `fit-pages.cjs` also checks the Dashboard, every Practice day tab and every Practice Lab activity (scrolled to the end, its last line clear of the Submit bar), and flags text cut with "…" or a line clamp with no title. A 📘 Guide's words are bold and dark (700, in navy; their labels 800) and as big as the screen allows (`fitGuide` in `index.html`): up to 23px, never below 16px (15px when that alone puts the Guide on one screen). A numbered list of 5 steps or more (the HI Subro workflow, the Medicaid lien steps) goes on at the top of the next column in a card of its own, rather than leaving the columns beside it empty; every other box stays whole, with its title. A letter taller than a column scrolls inside its box (the ⧉ Copy button still copies the whole letter). A Guide too long for one screen at 16px (the Demo Guide; the Medicaid Lien Guide on a screen smaller than 1920×1080) scrolls down instead, its boxes in balanced columns, so nothing goes out of reach to the side. A locked day's Guide, in its pop-up, shows its boxes one under another. `.github/scripts/guide-type.cjs` (CI) checks all of this at 1280×720, 1366×768, 1536×864 and 1920×1080.

## 📁 The case named right

The 📁 Case Profile's title is the client against the at-fault party; a UM / UIM-only case (James Taylor's phantom vehicle, Jane Doe's) names the client's own carrier and the claim ("James Taylor v. Lonestar Family Insurance (UM claim)"), never the client against themselves. The practice files are named for the trainee's own client where the activity is worked on their case: the LSH portal activities already were, and now the VA & TRICARE letters too (`js/cs-practice-days.js`: name and pronouns; an 8-year-old client keeps the sample file, whose letters are about an adult), and a Practice card's note follows its activity ("Classify Omar's plan …", not "John's"). `.github/scripts/case-names.cjs` opens every case, and Practice Day 3 and the VA & TRICARE activity as a trainee.

## 👁 Switch View

A trainer's 👁 Switch View shows exactly what a trainee sees (`trainerUI()` in `index.html`: a trainer, not in Switch View): a new trainee's Dashboard tiles, 🧰 Tools ▾ → 🏅 Scorecard (a new trainee's My Scorecard, not the batch's 🏅 Scorecards), the Practice page's day tabs, and the 📁 Case Profile without the 🔒 Trainer key, the "Preview a case" picker and the "🎯 Assign this case" bar. Nothing is saved for the trainer either way. `.github/scripts/switch-view.cjs` compares it with a trainee's pages.

## 🛡 No copying for a trainee

A trainee signed in from the Portal sees a faint watermark with their name and the date over the page (pop-up tool windows, an open dialog such as a Knowledge Check's 📋 Review, and the full-screen lesson player too), and can't copy, cut, right-click, drag or select lesson text or slides, print, save or view the page source; Print Screen and the screenshot shortcuts the page can see blank the page for a moment (`js/lsh-no-copy.js`, the same file in every LSH course, told who is signed in by `js/lsh-no-copy-wire.js`, which reads `state` after every `render()`). The same guard reaches the Lien Desk's Case File documents (same-origin iframes, guarded as each loads). Typing, copying and pasting in what a trainee writes (Lien Desk e-mails and drafts, answers, Live Calls) still work. A trainer or admin is unrestricted, 👁 Switch View included. A web page can't stop the system's own screenshot tools or a phone camera: the watermark makes those traceable. Not covered: the 📄 Full deck handout PDFs, the Canva and Drive frames, a Case File document's own ⬇ Download / Print, and the pages under `cards/` and `canva/` (served without a sign-in). My Scorecard's 🖨 Print now prints a blank page for a trainee.

## What's saved

Everything is in `LSH_KV` under the **`cs:`** prefix, so it never mixes with Lien Negotiator (`ln:`), CM (`cm:`) or any other program.

- `trainee:<id>`: the trainee (name + Batch ID), `approved`, `lastActive`, and **`dayProgress`**, one entry per day, which the Portal's progress and attendance pages read.
- `checkin:<date>:<id>`: the automatic Time In on a trainee's first visit of the day.
- `settings:course`: the admin's replacement addresses, by module id (Admin → Course links).
- `progress:<id>`: the trainee's work (answers, practice, the Lien Desk) and `calls`, each 🎧 Live Call's debriefs: `{ <situation>: { n, best, last, at, runs: [the last 5] } }`.
- `aiuse:<date>:<id>` (AI writing reviews), `aicall:<date>:<id>` and `aicallturn:<date>:<id>` (🎧 Live Calls' debriefs and lines): the day's AI use, kept 2 days.
- `aicalldeb:<id>:<debrief id>`: a 🎧 Live Calls debrief, kept 6 hours so its retry returns the same answer, counted once.

- **Nothing is lost on the way out:** a graded result (a Knowledge Check or simulation just finished) is saved at once, what is still waiting is sent as the page closes or hides, and **⎋ Sign out** saves it first, with the sign-in, before clearing it. `.github/scripts/kc-save.cjs` checks a reload 0.3 s and a Sign out 0.2 s after a result.

## ✍️ Editing the course

- **Change a deck or video:** Admin → **Course links**, paste the new address, **Save course links**. It takes effect at once, no deploy. To change it for good, edit `js/cs-course.js`.
- **Add a module or a day:** in `js/cs-course.js`. Never reuse or renumber a module `id` or a `day`: progress is saved against them.
- **Deck links:** the Canva **view** link. **Video links:** the Drive file link, shared with the legalsupporthelp.com Workspace.

## Checks (GitHub Actions)

`.github/workflows/checks.yml` runs the same checks as Lien Negotiator on every pull request and push to `main`: syntax and files, single sign-on and storage rules (every key under `cs:`), the Worker build (dry run), the browser smoke test (all five days, desktop and phone), every step fitting on one screen, every link and button resolving (`links.cjs`, as in the CM course: same-site files answer 200, every onclick names a function that exists, external links are well-formed and open in a new tab, no dead `#`, and a CaseWorX link gets its ticket; `links-pages.cjs` walks every page again, each 🧪 Practice day tab included, and checks every goto() names a page, day or activity that exists), the Lien Desk played end to end (its rounds on Days 3 and 5), WCAG AA contrast, every page beside the lessons on one screen (`fit-pages.cjs`), Back / Forward / reload (`nav.cjs`), 👁 Switch View (`switch-view.cjs`), the case named right (`case-names.cjs`), and 🎧 Live Calls (`live-calls.cjs` in the browser, `ai-call.cjs` for the Worker's endpoint). `qa3-flow.cjs` checks the third QA crawl's flow fixes outside Live Calls (the trainer at 390 px, no stored setting read before sign-in, ← Back closing a Guide's panel).

The simulators' fixes from the QA crawl have checks of their own: `liens-data.cjs` (no browser: MediTrak™'s Final Demand estimate is right on every case whether the trainee rounds the share as the lesson teaches or not, and its feedback's sum is true; every insured health plan's reduction floor is its pro-rata share, amount × (1 − (fee + costs) ÷ gross), and Medicare's is the course's method; no PIP log pays past its limit; the daily AI quota counts only reviews that came back) and `liens-sims.cjs` (in a browser: a reply that came in through a pop-up counts on the worksheet; CaseWorX opened in its named tool window carries its ticket; each AI review is tagged with its submission, so a late one is ignored; the job's best and last are the 80/20 blend; an AI reply out of shape is kept 0–100 and always renders; on a Medicare or Medicaid case Day 2's health insurance lien is worked with the Proof (Letter) of Representation, not as a private plan; an e-mail being written in the Lien Desk survives a reload; Day 5's closing call never asks for a negative net).

`qa4.cjs` checks the fourth QA crawl's fixes one by one (✓ / ✗): the VA & TRICARE job on all 16 cases, the deck and Knowledge Check wording, the watermark in dialogs and full screen, the copy guard in the Case File's iframes, Back closing a check's dialog, the 390 px screens (the call bar, the Net Sheet, the Case Snapshot, the day cards), a Batch ID that isn't a date (the weeks count from the first Time In, with a note), and Live Calls once the day's lines are used up or the sign-in has expired. `QA4_ONLY=<regex>` runs only the checks it matches.

`qa5.cjs` checks the fifth QA crawl's fixes the same way: a spouse TRICARE sponsor in the Selected Reserve (TRICARE Reserve Select, her civilian employer's plan primary), the VA's compromise or waiver (no "statutory formulas"), the full Lien Negotiator Part 2 deck (a fully insured plan is still ERISA; the Big Four slide opens Medicare with the Proof of Representation, the VA with the Request for VA Billing, TRICARE with the DD 2527, and Medicaid is notified), the handout PDFs regenerated from the corrected decks (`decks/canva/make_handouts.cjs`; read back with a small PDF text reader), Medicare opened through the BCRC or the MSPRP (no "hotline"), File E kept John Doe's, the Your Case card's tooltip and a live call refused with 403 (Close this call; never left in progress). The Live Calls grader's own fixes are in `ai-call.cjs` (QA5 1-4): every field the page sends sits inside a fence (the counterpart and how the call connects in `<call_setup>`), the mode is an enum worded by the Worker, look-alike angles (ᐸ ᐳ ˱ ˲) and invisible characters are defused, the call's ticket signs its call id and the debrief's time is the Worker's (opening line to last answered line, `aicalllast:<nonce>`), and inside or outside the firm comes from the call id (`CALL_WHO`). The staff edition's are in `staff-walk.cjs` and `staff-records.mjs`.

`no-copy.cjs` checks the 🛡 no-copy rule: a trainee gets the watermark with their name (in a pop-up tool window too) and can't copy, right-click or print lesson text or save a slide, an e-mail still takes typing, copy and paste, Log out lifts it, and a trainer (in 👁 Switch View too) has no watermark and can copy.

```bash
node .github/scripts/check-site.mjs && node .github/scripts/sso.cjs
```

```bash
MASTER_ADMIN_PASSWORD=ci-admin PORTAL_SSO_SECRET=ci-portal node .github/scripts/server.mjs 8787 &
node .github/scripts/smoke.cjs http://localhost:8787/ && node .github/scripts/fit.cjs http://localhost:8787/ && node .github/scripts/links.cjs http://localhost:8787/ && node .github/scripts/desk.cjs http://localhost:8787/
```

To debug links, add `--external`: every outside address (the Portal, NPI lookups, CMS, …) is fetched too and must answer.

```bash
node .github/scripts/links.cjs http://localhost:8787/ --external
```

## Deploy (Cloudflare Workers)

1. Cloudflare → Workers & Pages → Create → import this repository (root directory: the repository root). The Worker is `closingspecialisttraining`, so the program is at `https://closingspecialisttraining.legalsupporthelp.workers.dev`.
2. KV: the same `LSH_KV` namespace as the other programs (already in `wrangler.json`); every key is under `cs:`.
3. Secrets (Settings → Variables and Secrets): `MASTER_ADMIN_PASSWORD` and `PORTAL_SSO_SECRET`, the same values as the Portal's.
   - ✍️ **The AI writing review** (the e-mails of a submitted work order, 20% of its grade): `ANTHROPIC_API_KEY` sends it straight to the Claude API (Claude Opus 5.6, `claudeReview` in `worker.js`); `AI_GATEWAY_SECRET` (the Portal's value) sends it through the Portal's shared AI gateway, and is the fallback when the Claude API fails. With neither, work orders keep their rule-based grade. 🎧 **Live Calls** use the same keys (`/api/ai-call`); with neither, the Live Calls page says it needs the AI key.
4. `/version` shows the deployed build and whether both secrets are set.

`.assetsignore` keeps `worker.js`, `wrangler.json`, the Markdown files, `.github/`, `plan/` and `cards/build_pages.py` out of the published site.

### On the Training Portal

The Training-Portal repo connects the **💰 SETTLEMENTS CLOSING** tile to this Worker: `functions/_programs.js` (`{ topic: 'SETTLEMENTS CLOSING', id: 'cs', prefix: 'cs:' }`), `functions/api/launch.js` (its address), `functions/api/program-progress.js` and `functions/_attendance.js`.

## 🗂 The Lesson Cards

`cards/` holds the five day cards and the Classroom Discussion template, in the Foundational Training Card format (1280×720 Design-canvas artboards, `.dc.html`). Live canvas: https://claude.ai/artifact/NUFX9RnDKNCEaLdxJRZH1L (private until shared). The `.dc.html` files render only in the canvas, so `cards/build_pages.py` turns them into plain pages in `cards/pages/`, which `cards/index.html` embeds. After copying an updated card into `cards/`:

```bash
python3 cards/build_pages.py
```

## Open items

- Standalone Lien Verification and Health Subro decks: the `LienVerificationTraining` and `HealthSubroTraining` repos are empty, so Days 1–2 use the Lien Negotiator and Foundational Training material. Add a dedicated deck with Admin → Course links or in `js/cs-course.js`.
- Named trainer and sign-off owner for the course.

## 🧑‍💼 Staff edition (self-paced)

LSH staff take this same course from its Staff card on the LSH Training Portal: same site, self-paced (every day and every live call open), nothing a trainer runs. The Portal's ticket names the topic `STAFF SETTLEMENTS CLOSING`; `worker.js` (`editionEnv`) then keeps their records under `csstaff:`, apart from the trainees', and `js/lsh-staff.js` opens every video, hides rankings, Batch Sheet, Presenter view and trainer feedback, and says staff / admin instead of trainee / trainer. Nothing changes for trainees and trainers. Checked by `.github/scripts/staff-records.mjs` and `staff-walk.cjs`. No demos for staff: `js/lsh-staff-demos.js` takes out the demo recording, its headings and the questions about it.
