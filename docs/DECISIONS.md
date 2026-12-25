**English** · [Italiano](it/DECISIONS.md)

# Decisions

Owner: PO. One entry per settled issue. Rules: the SME has a veto on exam and content accuracy, the Tester has a veto on release blockers, otherwise the PO breaks ties and picks the simplest option that meets `PLAN.md`.

Objection ids: `po` B/M/m, `sme` S-nn, `ux` B/M/m, `qa` QA-nn; FE and BE objections are named by topic.
Where a decision changes `PLAN.md`, the change is also listed in PLAN's last section.

## Round 1 (20/12/2026)

### D-01 Bank size and duplicate ids
- **Issue**: three bank sizes (6,953 / 186 excluded; 6,984 / 146 + 9 duplicates), and a build rule that fails on the real bank.
- **Views**: po B1, sme S-01/S-02/S-23, ux B2, qa QA-01, FE, BE all recounted and agree with the SME. BE adds that "keep the first row" silently picks the chapter for the pair in chapters 15 and 16.
- **Decision**: the v1 bank is **6,984** statements = 7,139 − 146 unverified − 9 duplicate rows. Recounted by the PO: 3,504 true, 2,856 in the sign chapters, 3,919 with a figure. `build-content` dedupes from a committed `content-src/dedupe.json` (qid → kept `chapter:subtopic`, chosen by the SME; the 15/16 pair stays in chapter 15). It fails on a duplicate not listed there or one whose text or answer differs. `content:check` asserts 6,984 rows, 25 chapters, quota sum 30, 3,504 true and no duplicate id. `manifest.json` records the three counts. About shows no count. PLAN's "186" is superseded.
- **Why**: SME veto; one number, counted on the file.

### D-02 Quota table evidence
- **Issue**: the quota table is cited from the circular of the 2024 list, which v1 does not use; 25 of 1,830 collected mock statements do not match the bank.
- **Views**: po M8, sme S-03 (blocker), S-04.
- **Decision**: before v0.2 the SME counts statements per chapter in the 61 collected mocks and writes `docs/audits/quota-<date>.md`. The table is accepted if at least 95% of mocks have exactly 2 in each of the five chapters and 1 elsewhere; otherwise the SME sets the table from the counts and records it here. The same file classifies the 25 unmatched statements; if more than 5 are excluded rows, Step 0 (rebuild from the PDF) is mandatory in v0.2. The SME also confirms the 25 chapters map one to one to ministry topics. About names the table's source.
- **Why**: SME veto. E, the mock draw and selection all rest on this table.
- **Amended (22/12/2026, DEF-05)**, from `docs/audits/quota-2026-12-21.md` section 7, proposed by the SME and asked for by the Tester:
  - The table is accepted on documentary evidence: the DG Motorizzazione table for the 30-statement exam from 20/12/2021 as published by SIDA, and the MIT summary sheet with circular 19281 of 05/07/2024. Both give the same 25 rows: 2 in ministry chapters 5, 12, 13, 17 and 22, 1 elsewhere, total 30. No code change. The SME veto S-03 on the table is lifted.
  - The count on the 61 collected mocks is no longer due before v0.2 and no longer blocks a tag. It moves to when the data exists: the sheets are on another machine, not in the source folder here. It stays owed as a confirmation. Owner: SME, with BE for the matching. The repo owner supplies the export; the SME adds the result to the audit in the wave in which it arrives. Until then it is listed as open at every release sign-off.
  - The acceptance rule does not change: at least 95% of the mocks with exactly 2 in each of the five chapters and 1 elsewhere. If the count fails it, the SME sets the table from the counts and records it here.
  - The 25 unmatched mock statements are classified in the same run. "More than 5 excluded rows makes Step 0 mandatory" stays, for the version then open instead of v0.2.
  - The mock sheets are one learner's own data. Only the per-chapter counts go into the audit; no sheet and no statement list from them enters the repo.
  - Done under D-02: the audit file, and the 25 chapters confirmed one to one with the ministry topics. The row-level finding (459 rows, 6.8%, under a neighbouring chapter title in the 2021 extraction) is open as Minor, for Step 0. Owner: SME and BE.
  - Wording: the soft counts of D-42 ("About N questions in the exam", "Usually 1 question in the exam") stay until the mock count is in; they become plain statements then. About names the source as "the ministry's table for the 30-statement exam in use since 20 December 2021" / "la tabella ministeriale per l'esame a 30 domande in uso dal 20 dicembre 2021" and keeps "still being checked against real exams" until the count is in (FE). EXAM-AND-CONTENT section 2 names the December 2021 table first, then the 2024 summary sheet (SME).
  - At each release the SME re-reads the MIT summary sheet and the MIT list page. A start date for the 2024 list does not change the table.
  - This replaces the last sentence of the D-42 exam-counts point: the audit exists and no longer blocks release.
  - Why: two independent documents agree on all 25 rows and one is the ministry's own. The data for the count cannot be reached now, and a rule that cannot be applied should not hold every tag. The risk stays written down: the counts rest on two documents, not on counted sheets.

### D-03 First run and leaving the check early
- **Issue**: a 60-statement check cannot meet "plan within 2 minutes"; no early exit; the route guard locks the learner in the check.
- **Views**: po B2, ux B1, FE, qa QA-10 all want an exit after 25 answers. They differ before 25: PO goes to Today, UX shows a "continue" card with a skip link, FE and QA resume the check. sme S-19: 15 minutes is too short for a weak reader. SME: no 30-statement check.
- **Decision**:
  - No separate short check (closes OQ8). Check state is `none`, `partial` or `done`.
  - From 25 answers (one per chapter) the Pause sheet offers "See my result now": a Result with a range, labelled "A first guess".
  - Before 25, "Stop for now" goes to Today with a default quota-weighted plan.
  - In both cases the first step of Today is "Finish the check (12 of 60)" until it is done.
  - Check answers count toward day one; Today shows only what is left (ux M5).
  - Intro text: "about 15 to 25 minutes; you can pause". The check never shows a clock.
  - Criteria: at most 4 actions from launch to the first check statement; a plan exists after any exit from the check. The "2 minutes" and "1 minute" criteria are dropped (PLAN v0.3 changes).
- **Why**: PO tie-break: a learner is never locked in, and one rule covers every exit.

### D-04 Result: range, weakest topics, wording
- **Issue**: one number after 60 answers over 656 subtopics overclaims; "3 weakest topics" is mostly chance; "About 7 errors today" reads as errors made today.
- **Views**: sme S-06, ux M6, BE, po B2, qa QA-24. Range rule: "wider than 2" (PO, UX, BE) or "3 or less is a single number" (SME, QA).
- **Decision**:
  - `expected` returns `{mid, lo, hi}` (10th–90th percentile). The UI shows a range whenever `hi − lo > 2`, whatever the answer count.
  - Headline: "If you took the exam today: about 6 to 9 errors. You pass with 3 at most." / "Oggi faresti circa 6-9 errori. Si passa con al massimo 3." Above 10: "More than 10 errors. That is normal at the start."
  - Weak topics on the Result are chapters, worded "likely weak so far", shown only with at least 3 answers and 2 wrong. v0.2 reports how often the true weakest chapter is among the 3 shown; under 60% the Result uses 6 fixed areas.
  - No goal warning card on the first Result; the goal line is a plain sentence. The card may appear on Today from day two.
  - No error number is shown before the check is done or ended early.
- **Why**: SME veto on overclaiming; the stricter range rule is also the simplest to test.

### D-05 What "ready" means
- **Issue**: the planner aims at E = 1.8, the screens say "3 or fewer", and no doc defines ready.
- **Views**: po M1 (E ≤ 1.8 and last 3 mocks at 3 or fewer), qa QA-24 (E ≤ 1.8, band top ≤ 3.0, 2 of 3 mocks passed, 85% gate), sme S-07 (keep the source rule for "Book the exam": 3 mocks in a row with 2 errors or fewer on 3 days; say "aim for 2").
- **Decision**:
  - Planner target: E ≤ 1.8 (`targetE`, constant). "Hours to be ready" means hours to reach it.
  - "Book the exam" is reached when E ≤ 1.8, the top of the range is ≤ 3.0, and the last 3 mocks, on 3 different days, each had 2 errors or fewer.
  - Wherever readiness is shown: "To be safe, aim for about 2 errors or fewer in your mocks." / "Per stare tranquillo, punta a circa 2 errori o meno nelle simulazioni."
  - Before 5 study days the hours line is labelled "a first guess", with the wide range and no single date.
  - Gate: at least 85% of simulated learners shown "Book the exam" pass a simulated mock.
- **Why**: SME veto on the mock rule; the Tester needs a definition to test a false "ready".

### D-06 "Non lo so" and guessing
- **Issue**: "Non lo so" is scored as wrong, but at the exam that learner guesses and is right half the time; lucky guesses close mistakes; E is biased.
- **Views**: sme S-05/S-14/S-22, BE, ux m4, po m9, qa QA-17. BE wanted "Non lo so" in practice too; SME and PO: check only.
- **Decision**:
  - "Non lo so" updates ability as "does not know" and is never a reading slip. In E and pass chance, P(correct) is floored at 0.5. P is clamped to [0.02, 0.98].
  - Offered in the check only (closes OQ4, OQ7). The label follows the interface language ("I don't know"); it is not exam wording.
  - Intro card and Result say: "At the exam, a blank answer counts as an error."
  - A tracked mistake closes after right answers on 3 different days, or 2 right plus 1 right on a sibling with the opposite answer (and stability ≥ 21 days).
  - Check-phase "Non lo so" items enter review labelled "new to you", not as mistakes.
  - Slow answers are judged on time per character; never graded "Hard" from time alone in the first 100 answers.
  - The recall formula is chosen at v0.2 on the simulator between `R + (1−R)·σ` and `max(σ, 0.5 + 0.5·R)`, with a gate on tracked items (D-07).
  - The simulator truth includes guessing, a heavy "Non lo so" persona and a guesser persona.
- **Why**: SME veto. Honesty must not be punished, and E must not be optimistic on items the learner got wrong.

### D-07 One definition of the quality gates
- **Issue**: learners, personas, bins, engine gain, unreachable date and daily targets are defined three or four ways.
- **Views**: po B3, sme S-15, ux M20, qa QA-03/QA-05/QA-12/QA-21, FE, BE. All agree on one table in TEST-PLAN section 5. Numbers differ (300, 500, 600 learners; unreachable recall 0.8 to "zero misses").
- **Decision**: TEST-PLAN section 5 is the only definition; PRD and TECH-DESIGN-BE link to it and carry no numbers.
  - Gate personas (6): novice, returning, weak reader (weak Italian), weak on signs, fast forgetter, irregular. 50 learners each (300), 30 days, fixed seeds. Two guessing personas (heavy "Non lo so", guesser) are gated on ECE ≤ 0.08 and the E gates. Stress personas (priors wrong for one feature, different forgetting curve, no hierarchy) are reported with a limit of ECE 0.10.
  - The Tester owns `tests/calibration/personas.ts` and a held-out seed set that is not used for tuning.
  - ECE: 10 equal-mass bins, predictions made before each answer, from the 61st answer on: ≤ 0.05 overall, ≤ 0.08 per persona, ≤ 0.08 on tracked items alone. Log-loss below the running-accuracy baseline and below legacy `chapterRates`.
  - E: |E − mean of 20 simulated mocks| ≤ 1.5 on average; |E − true simulated E| ≤ 1.0 on average. Single mocks are reported only.
  - Engine gain: lower true E than the port after equal minutes, on the mean and in 5 of 6 personas. The per-run share is reported.
  - Unreachable date: truth = the simulated learner at the stated minutes has true E above 1.8 on the exam date. Recall ≥ 0.95, precision ≥ 0.7, per persona reported. Every case needing more than 1.5 × the available hours is flagged (100%). A miss in a hand-built unit case is S1.
  - Daily targets: met on 75–90% of days per persona.
  - "Book the exam": D-05.
  - Where: the gate run is in `release.yml` `verify` on every tag and in `e2e-manual.yml`; the table goes to the job summary. PR CI runs 40 learners, report only, when `src/model/**`, `content/priors.json` or `tools/simulate/**` change.
  - v0.2 carries an ablation table (full engine, then each part off). A part with no gain beyond seed noise is switched off for v1 (D-22).
- **Why**: Tester veto: a gate must pass or fail without argument. "Zero misses" cannot be tested on a noisy forecast, so clear cases get the 100% rule and the rest a recall limit.

### D-08 Windows install, smoke and update evidence
- **Issue**: PLAN v0.6 and PRD need install, smoke and update proof on Windows; nothing installs or drives the app.
- **Views**: po B4, qa QA-04, FE, BE agree on a Windows job with a silent install and Playwright over CDP. Update proof: in every release (QA), manual at v0.6 (BE), an `-rc` pair (PO).
- **Decision**:
  - `release.yml` gets `windows-smoke` after the Windows build; `publish` needs it. Steps: silent install (`/S`); assert files under `%LOCALAPPDATA%`, nothing in HKLM or Program Files, installer manifest `asInvoker`; start with `WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222`; Playwright `connectOverCDP`; journey 1 (short), journey 3 and one practice block with outbound traffic blocked.
  - Update proof: a manual workflow `update-proof.yml`, run at v0.6 and again at RC. It builds version +0.0.1 with the updater endpoint from a build-time variable, serves it from a local folder, and asserts 50 seeded answers and the same E survive. The log is attached to the test report.
  - "No admin prompt" is reworded to "per-user install without elevation" (what is tested).
  - Fallback if CDP attach fails: installs, starts, window title present, data survives a reinstall; US-16 is reworded to that and the gap is a known risk.
- **Why**: Tester veto. One extra Windows build per release would double the slowest job for a proof that is needed twice.

### D-09 Goal warning and effective minutes
- **Issue**: "exactly two options" (PRD) vs two plus "keep" (UI) vs one above 180 minutes (BE); minutes cannot store "50"; the daily target shrinks quietly; the warning shows on four screens for ever; "move the date" sounds as if the app moves the exam.
- **Views**: po M2/m3/m4/m5, ux M3/M4, sme S-12, qa QA-05, FE, BE.
- **Decision**:
  - Minutes: Setup offers 15/30/45/60; Settings is a stepper from 10 to 120 in steps of 5.
  - After 5 study days `planGoal` uses effective minutes = the lower of the setting and the measured daily mean over the last 14 calendar days (skipped days count 0). The status carries both. Today says once: "You planned 30 minutes a day and study about 12. At this pace you are ready around 20 April."
  - Unreachable: one or two options, never zero, never a lowered target. "Study N minutes a day" only when N ≤ 120; always "Ask to move your exam to about 2 April" / "Chiedi di spostare l'esame verso il 2 aprile" with the helper "Your driving school can tell you if this is possible." The button only changes the date stored in the app. Text link: "Keep my plan".
  - After "Keep my plan" the card collapses to one line of goal status on Progress, which always tells the truth. The full card returns after 7 days or when the gap grows by 10 minutes a day or more.
  - Shown on Today and Progress (and as a sentence on the Result), not in Settings.
  - A passed date shows "Your exam date has passed" with one button "Set a new date". No date shows "between X and Y". `spareMinutes` is dropped.
- **Why**: honest is the first priority; the SME owns the exam-date wording; the Tester's S1 ("shown as reachable") cannot happen because the status line never hides.

### D-10 Budgets and the reference machine
- **Issue**: two machines and two budget sets; timing gates on shared runners will flake.
- **Views**: po M3 (200 KB / 7 MB), FE and qa QA-11 (PRD numbers win), BE (FE numbers), ux M10.
- **Decision**: the PRD table is the only gate, on the PRD machine (2 cores, 4 GB, 1366×768). FE numbers stay as team targets.
  - Size gates in `pr.yml` and `main.yml`: initial JS ≤ 300 KB gzip, precache ≤ 8 MB, installer ≤ 15 MB (checked in `release.yml`).
  - Compute budgets are Vitest benches on a 20,000-event fixture with a 5× margin: plan build ≤ 500 ms, one answer update ≤ 50 ms, full replay ≤ 2 s.
  - Timings (3 s interactive, 100 ms verdict) are measured in WSL with 4× CPU throttle, median of 5 runs, reported each milestone and gated at RC and v1.0.
- **Why**: Tester veto on flaky gates; two of three engineers and the Tester chose the PRD numbers.

### D-11 Window size and narrow screens
- **Issue**: the 1200×760 window does not fit the reference laptop; phones have three answers; 200% zoom at 1024×640 is a 512×320 viewport.
- **Views**: po M4, ux M10/M11/M14, FE (blocker), qa QA-26.
- **Decision**:
  - Tauri window: 1100×680, clamped to the work area, size and position remembered, minimum 1024×640. The short layout (height ≤ 700px) is the primary desktop layout.
  - One fluid fallback below 720px: single column, 16px gutters, figure above the statement, tabs wrap to a second row. One breakpoint (720); the 1000 one is dropped. Closes OQ1 as "works on a phone, not tuned". Under 600px Welcome shows one line: the app is made for a computer screen.
  - Automatic checks at 390×844 on Welcome, Check, Practice, Mock, Today: the first-run journey completes, no horizontal scroll, answer buttons reachable without scrolling. A breach is S2.
  - Pinning (session bar, answers, dot grid) applies only when the viewport is at least 560px high; below that the page scrolls.
  - The no-scroll rule covers statement, figure and answer buttons before the answer, at 1280×800 and 1024×640 at all 3 text sizes, tested with a fixture (longest statement, tallest figure). After the answer the page may scroll and "Next" stays pinned. The English meaning sits inside the verdict panel.
- **Why**: simplest layout that covers a phone, a small window and zoom with one rule.

### D-12 Figures: size, lightbox, alt text, accessibility promise
- **Issue**: figures may shrink to 120px; the bank has no alt text; 56% of statements need a figure; P4 is promised full screen-reader use.
- **Views**: sme S-09/S-24, po M13, ux M13, FE (ship 413 audited descriptions).
- **Decision**:
  - Figure minimum 180px. Every figure opens enlarged on click or Enter (Lightbox, Esc closes) in the check, practice and the mock. The screenshot review adds one crossing and one panel figure at 1024×640 at the largest text size, judged by the SME.
  - v1 promises keyboard-only use, 200% zoom, and an announced verdict and timer. P4 becomes a keyboard and magnifier user. Figures carry a neutral label ("Figure" / "Figura").
  - Described figures and read-aloud go to the post-v1 backlog; the release notes say statements with a figure are not usable with a screen reader alone.
- **Why**: SME veto on readability. Alt text for 413 figures that does not give the answer away is a v1-sized task with no tester behind it.

### D-13 Content audits
- **Issue**: Why for figure statements was written from descriptions; the 2% gate allows reasons that contradict the answer; wrong Why is rated S2.
- **Views**: sme S-08/S-18, qa QA-14, po m18.
- **Decision**:
  - The 413 figure descriptions are audited first, with the picture open.
  - Every Why of a statement with a figure (3,919 in the v1 bank) is checked in both languages with the figure open. Each audit file states how the auditor saw the figure.
  - Class A (contradicts the answer or the rule, or misdescribes a figure): zero in each sample of 300 and zero on figure statements; S1. Class B (meaning shift, hint leak, thin): at most 6 in 300; S2.
  - An automatic polarity check of every Why against the answer key flags items for SME review.
  - The PO plans v0.4 capacity around this task.
- **Why**: SME veto.

### D-14 Pack coverage and a missing Why
- **Issue**: 99% coverage lets about 70 statements ship with no Why; the UI has no state for it.
- **Views**: sme S-17, qa QA-15, BE, po M6.
- **Decision**: `meaning`, `why.en` and `why.it` cover 100% of the 6,984 ids and contain no other id, or the build fails. `gloss` is exempt. `manifest.json` lists the packs each milestone requires (`lang/it` from v0.4). The model exposes `hasWhy(qid, lang)`. A Why hidden by the learner or withdrawn shows "No explanation yet" with the official answer and the report link.
- **Why**: SME and Tester agree.

### D-15 Help text is marked as help; trap rates
- **Issue**: AI-written Why opens on a wrong answer and looks like fact; "sempre: 71% false" teaches a shortcut.
- **Views**: ux M7, sme S-16.
- **Decision**: every Why, English meaning and note carries the line "Explanation written for this app. The official answer is above." The official answer is shown separately in ink, not in the blue help style. Each trap entry shows the true example first, words the rate as "spesso falso, non sempre", and ends with "Non basta la parola: leggi tutta la frase." The traps audit checks the line.
- **Why**: accepted as written.

### D-16 "This explanation looks wrong"
- **Issue**: the link needs a GitHub account and does not say what is sent.
- **Views**: po m13, ux M8, FE, qa QA-18.
- **Decision**: the link opens a small sheet. First action: "Hide this explanation for me" (the `whyFlag` pref, on the device). Second, optional: "Tell us on GitHub (needs a free account)", which shows what is sent: statement id, pack name, language, app version. Nothing is sent by the first click; a test asserts the issue fields.
- **Why**: works for learners without an account.

### D-17 The 2024 list sentence
- **Issue**: "not yet in use" is a dated fact frozen into an offline app.
- **Views**: po M9, sme S-11, qa QA-14.
- **Decision**: the About sentence carries the date of the SME's last check (`listCheckedOn` in `manifest.json`). The go/no-go report has an SME line "MIT list page checked on <date>, source", required for every deployed release. The update banner can carry one content notice, shown once on Today.
- **Why**: SME veto.

### D-18 English topic names and notes
- **Issue**: no pack holds English chapter names; the English notes come from one learner's personal file.
- **Views**: ux M2, SME, BE.
- **Decision**: `content/lang/en/topics.json` holds the 25 chapter names, written by the SME and audited in full. Subtopic titles stay Italian with `lang="it"`. EN rows show both: "Right of way (Precedenza e incroci)". `bank/notes.json` never ships and `build-content` never reads it; `notes.en` is rebuilt from the new `notes.it` in `content-src/`.
- **Why**: SME decision on content.

### D-19 Difficulty priors and E
- **Issue**: two prior formulas; index-aligned arrays break once rows are dropped; "E = 6 for a new learner" is optimistic; E is defined loosely.
- **Views**: sme S-10, BE, qa QA-17.
- **Decision**: EXAM-AND-CONTENT section 6 is the only formula. Source: `content-src/sme-ratings.json` (`{"c:s": {r, why}}`, 656 entries, r from 1 to 5). Output: `content/priors.json` `{version, items: {qid: [b0, trap]}}`. `trap` is 1 for neg, abs and lim. The baseline is the learner prior (`g.mu`), not an item offset; it starts at mean P(wrong) = 0.2 and the SME and BE re-set it at v0.2. E is the mean over all bank items of each chapter. Two hand-computed E cases are written before the code. `content:check` fails if a subtopic has no rating.
- **Why**: SME veto on the formula and the signs.

### D-20 Milestones and mock spacing
- **Issue**: M0 needs 120 answers and the check gives 60; M2's 7% rule keys on the legacy quota; the source M1 is about trap words but PLAN calls stage 2 "Basics"; the mock gap is not a flat 7 days.
- **Views**: sme S-13, ux M18, FE, BE, po.
- **Decision**: M0 = check finished, or ended early with 25 answers or more. M1 keeps its rule and is named "Trap words" / "Parole trappola". M2: 7% for the five quota-2 chapters, 10% elsewhere. Mock gap: 7 days until M2, 3 after M2, 2 from M4. The 120-answer rule is dropped.
- **Why**: SME veto on thresholds; a stage name must say what the rule checks.

### D-21 Store and engine contract
- **Issue**: the UI needs a synchronous snapshot and a stable Today; Dexie is async; the plan is random; engine state after a restore is undefined; two windows can write at once.
- **Views**: FE (blocker), BE, qa QA-07/QA-08/QA-19.
- **Decision**:
  - `openStore()` loads once into an immutable snapshot with a version. The UI uses `engine.getState()`, `engine.subscribe(cb)`, `engine.answer(ev)` and never calls `replay` or `buildPlan`. The verdict is shown from the bank row without waiting for the write. A failed write rolls back and raises a store error. No Web Worker.
  - The day's plan is stored in `kv.plan` with its day and seed (hash of day and event count at build time). It is rebuilt only on a new day, a finished step, a minutes or date change, or a restore.
  - `replay(events, clock)` with events sorted by (ts, sid, seq) is the only definition of engine state. Property test: incremental state equals replay.
  - Every entry point takes `clock: {now, tzOffsetMin}`; `dayOf(ts, clock)` is the only date function; elapsed time is clamped at 0.
  - One writer through a Web Lock; a second window shows "Via Libera is already open in another window". On `versionchange` the old tab closes its database and shows "Reload to continue". Tauri uses the single-instance plugin.
  - `passBand` is computed for Result, Today and Progress only.
- **Why**: FE and BE proposed the same contract; the Tester needs a fixed seed rule.

### D-22 Engine scope
- **Issue**: on-device FSRS refit, per-item difficulty updates and other parts are hard to test for a small gain.
- **Views**: po m15, qa QA-20, BE.
- **Decision**: the v0.2 ablation table decides. FSRS refit and the per-item δ ship off unless they show a gain beyond seed noise; if refit ships it runs inside `replay` at fixed event counts. Tracking stays per item (decay covers subtopics). `ts-fsrs` stays only under 15 KB gzip, else the two formulas are ported with its test vectors. `deviceId` is dropped.
- **Why**: simplest engine the tests can prove. Deviation from PLAN ("refit after about 300 reviews", "each weak subtopic gets a stability") recorded here.

### D-23 Backup format and import
- **Issue**: the backup tuple loses "Non lo so"; import rules contradict; "replace" mode has no screen; the round-trip test cannot pass as written.
- **Views**: BE (blocker), qa QA-09/QA-28, FE, po M14.
- **Decision**:
  - Backup v1 event = `[sid, seq, qid, ok, ms, changed, mode, ts, dk]`. `day` lives on the session. Validation checks `dk` and an explicit mode list. No `cards`, no `deviceId`.
  - `inspectBackup(file)` returns answers, last date, new sessions and problems, with no writes. `importBackup` merges only. `resetAll()` clears Dexie and the localStorage mirrors.
  - File-level faults (not JSON, wrong format, newer version, truncated) refuse the whole file. A session with a bad event is skipped, counted and reported in plain words.
  - Round-trip equality: events by (sid, seq), sessions, tests, prefs, words, and ability, item state and E after replay at the same clock (tolerance 1e-9).
  - A golden backup with a `dk` event is in `tests/store/fixtures/` from v0.1.
- **Why**: US-07 must hold; Reset then Restore covers "replace" with one code path.

### D-24 No legacy data path in the app
- **Issue**: the `cards` table, `store/legacy.ts` and old mode codes exist for one owner's file and would ship to every user for ever.
- **Views**: po M14, BE, qa QA-20.
- **Decision**: the `db.json` converter is `tools/legacy-to-backup.mjs` and writes a normal backup file. No `cards` table, no `legacy.ts` in `src/`. `buildMistakes` takes cards as an argument in the parity test only. `Mode` lists only the codes the new app writes; unknown modes are kept and ignored. The privacy guard scans the whole repo tree in `check`.
- **Why**: all three agree.

### D-25 Restore, backup card, persist, frozen origin
- **Issue**: restore cannot be reached on a fresh profile; a saved file "disappears"; `persist()` has two timings; the web origin is not frozen; web and Windows data are separate.
- **Views**: qa QA-02 (blocker)/QA-19/QA-30, ux M9/M17, FE, BE, po m7.
- **Decision**:
  - Welcome has a text link "I have a saved copy" / "Ho una copia salvata". A successful restore skips setup and lands on Today (the check is step 1 if the file has none). Journey 3 uses this path.
  - Save uses a dated file name and then says where the file went and how to restore it. Reset offers "Save a copy first" as the filled button and accepts RESET or CANCELLA in any case.
  - `persist()` is requested once when the Result is shown (check finished or ended early) and again after install; FE owns it in `platform/`. If refused or unsupported the backup card comes after the first finished study day, else after 3 study days, then monthly.
  - Release rule: the web origin, base path and database name are frozen from the first deployed tag (v0.5.0), like the Tauri origin from 0.6.0. A move needs a release on the old address that prompts a backup first.
  - Help says the web app and the Windows app keep separate progress and how to move it.
- **Why**: Tester veto: data loss is the worst failure.

### D-26 Pages deploys from tags only; CI details
- **Issue**: `main.yml` deploys every push to production from v0.0 with no journey run; PR path filters differ; the PR check cannot be required; the Playwright pin is wrong; two tools are called `build-content`.
- **Views**: BE (blocker), FE, qa QA-06/QA-29.
- **Decision**:
  - Pages deploys only inside `release.yml`, after the smoke job, for tags from v0.5.0 that are not `-rc`. `main.yml` builds, checks sizes and uploads the site as an artifact. Until the first deployed tag the Dexie schema may be reset; "additive only" starts there.
  - `pr.yml` paths: `src/**`, `content/**`, `tools/**`, `tests/**`, `package*.json`, `tsconfig*.json`, `vite.config.ts`, `eslint.config.*`, `index.html`, `public/**`, `src-tauri/**`, the workflow files. It also runs `vite build` and the size check.
  - An always-run `gate` job passes at once on docs-only changes and needs `check` otherwise; it is the required status.
  - The local e2e summary is attached per milestone tag, not per PR.
  - `@playwright/test` is pinned to 1.48.2 (matches the cached `chromium-1140`). CI installs its own Chromium, cached by Playwright version.
  - `content:build` (offline, from source, output committed) and `content:check` stay as in BE. Copying and hashing `content/` into `dist/content/` is a Vite build step. The bank version is the manifest hash of `quiz.json` plus `priors.json`.
  - The hard-coded-string lint rule is a warning from v0.1 and an error from v0.4.
  - The updater key is generated once in WSL and stored with `gh secret set` (BE wording). The updater host is removed from the CSP (the updater runs in Rust).
- **Why**: Pages is production; a 0.x build must not create learner databases we then migrate for ever. Deviations from PLAN (deploy on main, results per PR) recorded here.

### D-27 Network allow-list and privacy text
- **Issue**: "no third-party requests" is S1 but undefined; the Windows app calls GitHub for updates.
- **Views**: po M10, qa QA-18, FE.
- **Decision**: allowed hosts are the app's own origin and, in the Windows app, the GitHub Releases host for the update check only. Anything else is S1. Journey 5 asserts the list. The privacy page adds: "The Windows app asks GitHub once a day if there is an update. It sends no study data." Opening the report link is the learner's own click, not an app request.
- **Why**: a rule the Tester can check.

### D-28 Getting the Windows app
- **Issue**: the installer is reachable only from the README; Edge blocks the download before SmartScreen appears; the WebView2 bootstrapper needs internet.
- **Views**: po M11/m17, ux M9, FE.
- **Decision**: the web app's Help & About has "Get the Windows app": first "Use it like an app" (browser install), then one button to the latest installer. It lists both warnings (the Edge download warning and SmartScreen) as text steps with one drawn picture each, no text in the picture. It says the installer may download a Windows component once. Web only; the README links there. The installer is reachable from inside the web app in 2 clicks.
- **Why**: learners meet the warning before they have the app. Drawn pictures keep the bilingual rule.

### D-29 One notice on Today
- **Issue**: Today can stack the goal warning, backup card, update banner, install card and the tour.
- **Views**: po M7/m14, ux M16/m9, FE.
- **Decision**: one notice slot under the route, one notice at a time, priority: goal warning, update, backup, install. None on day one or while the hints are open. A dismissal lasts at least 7 days; the install card appears only after 3 study days and "Not now" dismisses it for good. A quiet status line (not a notice) says "Getting ready to work without internet" until the offline cache is complete, then "Ready to use without internet" once. After 7 idle days Today opens with "Welcome back. Your plan is updated for today."
- **Why**: one thing per screen.

### D-30 Tour becomes three inline hints
- **Issue**: a modal tour with scrim and focus trap is a lot of code and a new accessibility surface.
- **Views**: ux m7 (three inline hints), FE (one hint card).
- **Decision**: three inline hints on Today (the open step, the reason line, the Progress tab), each closed with "Got it"; no scrim, no focus trap; replay from Help.
- **Why**: keeps PLAN's three steps with the least code.

### D-31 Figures on first run
- **Issue**: the check can start before figures are cached; skipping figure statements bends the starting estimate.
- **Views**: BE, qa QA-23, FE.
- **Decision**: the check's "Begin" enables when the figure precache is complete, with a plain progress line. `nextCheckItem` and `buildPlan` take an `available(qid)` filter as a fallback. On a failed image load in the check or practice the UI asks for a replacement item and writes no event; in a mock the placeholder stays. The US-14 test waits for "Ready to use without internet". One e2e case runs with a throttled network.
- **Why**: simplest way to keep the first estimate unbiased.

### D-32 Selection caps, block reasons, exam draw
- **Issue**: the 2-subtopic cap clashes with 40% reviews; block size is 10 or 20; "about 0.4 of your exam errors" is jargon and may not be the true reason; a quota-2 chapter can draw two statements on one figure.
- **Views**: qa QA-16, ux M1, FE, sme S-21.
- **Decision**: the 2-subtopic cap applies to new items; reviews are exempt and capped at 40%. Block size 10. When a subtopic runs out the block fills from the same chapter. Reason codes are a closed list: `share`, `due`, `explore`, `contrast`, `mock`, `rules`, `check`; the code is the largest term of the score. BE returns `{reason, chapter, rank}`. UX writes one sentence per code with no decimals ("Right of way: your weakest topic. 2 questions in the exam."). A Vitest check proves each code has IT and EN strings. In a quota-2 chapter the two mock statements come from different subtopics and different figures.
- **Why**: testable rules and plain words. PLAN's example reason is replaced.

### D-33 Revision screen
- **Issue**: Revision has a route, a model function and a scope line but no screen or story.
- **Views**: po M5 and ux B3 (one small screen), FE (cut it, or spec it).
- **Decision**: one screen "Rules for this topic" / "Regole di questo argomento" at `#/revision/:chapter`: one rule per card, one "Next" button. Reached from a Today step (reason `rules`) and from the Progress topic bars. No list under Practice. PRD adds US-22 under v0.3.
- **Why**: `notes.it` is written and audited; something must show it.

### D-34 Mock rules
- **Issue**: pause, reload and a closed window are undefined for a timed mock; "Hand in" is one click from ending the exam.
- **Views**: po M12, ux B3/M15, sme OQ2, qa QA-22, FE.
- **Decision**:
  - No pause in a mock. The session stores `startedAt` and `deadline`; the display is deadline minus now.
  - "Leave the mock" asks once ("The mock ends and is not counted"). A left mock is stored as abandoned: its answers feed the engine; it is not on the mock chart or in the E-to-mock check.
  - Closed or Back mid-mock: reopening before the deadline resumes with the clock having run (Today shows "Continue" with the time left). After the deadline the mock is abandoned with a notice. Time up while the app is open hands in; unanswered count as errors.
  - An answer marks the button as chosen and stays. "Next" is the filled button until the last statement. "Hand in" is outlined until all 30 are answered and always asks for confirmation.
  - Dots are numbered 1–30 and are one tab stop with arrow keys.
  - Back never opens a dialog: it leaves to Today and the session is saved.
- **Why**: SME: the clock runs as at the exam. A mock that timed out in a closed laptop would be a false fail on the chart.

### D-35 Keyboard and focus
- **Issue**: single-letter keys clash with screen-reader keys and fail WCAG 2.1.4; hints are on the buttons in one doc and in Help in another.
- **Views**: ux M12/m5, po m8, FE, qa QA-25.
- **Decision**: V and F (and N in the check) work only while focus is inside the answer group; a Settings switch "Keyboard shortcuts" (on by default) turns them off; hints are in Help only. No global Enter: focus moves to "Next" after an answer. In the check focus moves to the new statement heading; the statement is not a tab stop. The keyboard-only journey uses Tab and Enter. Playwright asserts the live region once per answer, the timer announcements, dot names and focus on "Next". In the check, "Change my last answer" goes one step back (the store amends the last event of the live check session only).
- **Why**: closes OQ3.

### D-36 v0.1 scope and parity
- **Issue**: v0.1 ports every old screen and v0.3 rewrites them; parity rests on one private file on one machine.
- **Views**: FE, BE, qa QA-13/QA-27, po m2.
- **Decision**: v0.1 ports the model, the store and only the screens US-01 to US-03 need (Today, Session for practice and mock, Debrief, bare Settings with backup), by hand, no codemod. Mistakes, Words and Progress are built once, to spec, in v0.3. Golden parity: the original page code runs locally in a Node `vm` on 20 synthetic histories; the synthetic inputs and the outputs (block ids, modes, sizes, E, milestone) are committed and compared in PR CI. Random draws are compared as sets under quota. The owner-history run stays local; the Tester records its output hash. The ported check count is "all checks of `modeltest.js` and `guidecheck.js`"; the port PR maps each old name to its Vitest case and the test report gives the count.
- **Why**: meets PLAN's "done when" with evidence anyone can repeat. Deviation from PLAN ("screens ported as-is") recorded here.

### D-37 PRD stories, personas and the usability round
- **Issue**: stories miss Settings, reset, updates, install prompts and the no-Why case; PLAN's 6 usability personas do not match the PRD's 4; "within 2 minutes" cannot be measured with agents; headless Chromium cannot install a PWA.
- **Views**: po M6/m10/m11/m12, ux M19, qa QA-25, po m16.
- **Decision**: PRD adds US-20 (Settings and reset), US-21 (updates and install prompts), US-22 (rules); the hints fold into US-10 and the backup reminder into US-03. Usability personas: Giulia (IT), Arjun (EN, weak Italian), Marco (low digital skill), Elena (keyboard-only), a returning learner, an EN first-timer. TEST-PLAN describes the round: each persona gets tasks with a checkable answer from the screenshot; a wrong or unsure answer is a "confused" issue; clicks are counted, not seconds. Install evidence: valid manifest, service worker in control, `beforeinstallprompt` fired, plus one manual install noted in the report. About, Result and the release notes say every number is an estimate, checked on simulated learners only.
- **Why**: criteria the Tester can run.

### D-38 Small UI and FE points
- **Views**: ux m1–m3/m6/m8/m10–m13, sme S-20, po m6/m9, qa QA-26, FE minors.
- **Decision**:
  - Selected answer: 3px ink border, tick icon, `aria-pressed`. Verdict: "Not right. The answer is FALSO." / "Non è giusto. La risposta è FALSO."
  - Italian says "domande"; English says "statements". "Si passa con al massimo 3 errori". "Superato / Non superato", with "(all'esame: idoneo / respinto)" once in the debrief (closes OQ9).
  - Setup: no Skip button (defaults are 30 minutes and no date). Date choices: "No date yet" (preselected), "In about 1 / 2 / 3 months", "Pick a date".
  - Mistakes: grouped by topic, topics by exam weight × open mistakes, rows by due date; a line "34 learned".
  - Theme: Same as system (default), Light, Dark. No motion switch; the system setting decides.
  - Topic bars read "6 of 10 right". Help says one learner per browser profile.
  - Contrast: a Vitest check reads `tokens.css` and asserts the pairs (4.5:1 text, 3:1 controls and graphics). Road progress and half-bars get a non-colour cue or darker tokens.
  - Fonts: four static latin subsets (400 and 600 of each family). One bundle, no `React.lazy`. `Ring` is removed. The error card has "Copy details" (version, route, error text; no answers).
  - Screenshots: FE ships a dev-only `#/dev/gallery` with every screen and state from fixtures. Playwright asserts no horizontal overflow, primary button in view, at most one filled button, answer buttons at least 56px. By-eye review covers default states only.
  - Journeys 1, 2 and 6 gain steps: pause and resume, leaving the check early, mock time-out, a text-size change, changing minutes from the goal warning.
- **Why**: accepted; each is the simpler of the options offered. Removing Skip changes PLAN's wording, not the outcome.

### D-39 Test-plan corrections
- **Views**: BE, qa QA-17/QA-28, sme S-18.
- **Decision**: invariants reworded: "lowering P(wrong) in one chapter with the others fixed lowers E and does not lower pass chance"; "at the same clock, a correct non-review answer does not lower the posterior mean of g + ch + sub for that subtopic, and a wrong one does not raise it". A Why that contradicts the answer or misdescribes a figure is S1; a thin Why is S2. Store tests cover a blocked upgrade and a database newer than the app.
- **Why**: the old wording was false or untestable.

### D-40 Review round fixes (restore, topic names, plan, layout)
- **Views**: Tester, UX, PO, SME review findings on screens 04–35.
- **Decision**:
  - Restore: a session already on the device is "already here", not a failure. "could not be read" is shown only for sessions that failed to parse (`ImportReport.sessionsUnreadable`). Nothing new in the copy: "Everything in this copy is already on this device. Nothing was changed." and no Restore button. Nothing added after a merge: "Nothing new in this copy. Your progress is unchanged." The preview line is "N of them are new to this device" (no double negative).
  - English chapter names come from `content/lang/en/topics.json`, one distinct name per chapter, never from the coarse `topic` tag. `build-content` and the Vite build fail when a name is missing or repeated. The 25 names are a first draft by FE; the SME confirms them (D-18 still holds).
  - Statements: `build-content` restores a lost first word from the 2021 ministry list (`bank/sources/official-ab-2021.json`) when exactly one official statement ends with the damaged text, and upper-cases the first letter. 31 rows fixed (29 lost words, 2 capitals). Any statement left starting lower-case fails both builds.
  - Today's plan is stored once a day with its steps and topics. A language switch only re-renders labels. A restore on the same day keeps the plan. A same-day rebuild (minutes, date, check state) keeps steps already started or done exactly as they were, gives new steps ids that cannot collide with kept ones, and never puts the same topic (or a second mock) in two steps of one day.
  - Day one: the check's minutes count against the day's minutes, and no full mock is planned on a day the check was answered; the day starts with a short block on the weakest topic.
  - Layout: session bar is one row (count never wraps, reason up to two lines, Pause at the column's right edge; timer centred only in the mock). Debrief: weakest-topic line and the one next step right under the verdict; compact review rows (body-size serif, 88px thumbnail that opens the lightbox, Why folded); first 5 wrong answers with "Show all N"; blanks under one folded "N not answered". Result: the button sits under the headline; the fixed lines are small text below the cards.
  - Practice tab: the three cards of UI-SPEC 5.6 ("What the coach suggests" filled, "Choose a topic", "Full mock exam").
- **Why**: blockers from the review round; each fix is the one the reviewers proposed.

### D-41 Review round 2 fixes (restore plan, mock fit, one action, ranking)
- **Views**: Tester, UX, PO, SME review findings on round-2 screens (05-44, 91).
- **Decision**:
  - Restore keeps the saved Today plan. The copy already carries the plan in its settings. On restore, this device's plan wins only when one of its steps was started here today; otherwise the copy's plan for the same day and engine comes back as it was (steps, topics, done state). A step counts as done only when a session has its step id and holds that step's own statements; an id alone ("b1") never ticks a step, so a restored session cannot tick a step of another plan.
  - Mock fit (UI-SPEC 4, D-11): no visible "Mock exam" heading in the session (kept for screen readers); "Statement 11 of 30" is the session bar's only counter; the figure shrinks from 220px to 180px before the statement scrolls; when the statement still runs under the pinned buttons, the pinned block shows an edge and the line "The statement continues: scroll down to read it all."
  - Session bar counter shows the position (1-based) in check, practice and mock; the thin track still fills with answers given.
  - One action per state (US-11): Mistakes with nothing due shows "Nothing is due today. You can still practise them." and a filled "Practise these mistakes (N)" (plain practice, not counted as a due review); "0 learned" is hidden until above 0. The empty Words list has an outlined "Start a practice block" that starts the coach's next step.
  - One ranking: Result's weak list and Today's topic blocks both follow the engine's chapter ranking (share of expected errors). Topic blocks fill their slots in rank order; on day one the top-ranked topic goes first. Ranks 1-3 use "your weakest topic / one of your weakest topics. N questions in the exam."
  - Hints: hint 2 sits directly under the reason line; hint 3 hangs under the Progress tab, notch pointing at it, and reads "The Progress tab shows how close you are to the exam."
  - Progress: the trap-word stop reads "Next: learn to spot trap words such as mai, sempre, solo. They change the answer." (IT to match); topics are compact rows inside one card (name and score on one line, thin bar under it, the row opens Rules); "Go to today's plan" sits above the chart.
  - About date (D-17): the SME writes `content/list-check.json` (`checkedOn`, `source`); `build-content` copies it into `manifest.json` as `listCheckedOn` / `listCheckSource`, and fails with `--strict`; `vite build` fails when `VL_RELEASE=1` and the date is missing.
- **Why**: blockers and issues from review round 2; each fix is the one the reviewers proposed, except where noted in the table below.

### D-42 Review round 3 fixes (live region, practice verdict fit, exam counts)
- **Views**: Tester (run 4, one failed check), UX, PO, SME review findings on round-3 screens.
- **Decision**:
  - Live region (US-02, US-18, UI-SPEC 11): the app empties the one live region on every route change, in a layout effect that runs before the new screen can announce; the practice session also empties it on every new statement and when the session ends, and a pending announcement is dropped. No verdict or "Saved" is ever carried into a mock, the check, the Debrief or Progress. The region stays mounted app-wide because the mock needs it for the 5- and 1-minute warnings and time-up.
  - Practice verdict fit: after the answer the figure becomes a 112px thumbnail beside the statement (it still opens the lightbox), the answer buttons stop being pinned (only "Next" stays pinned), the verdict panel padding is tighter, and when the verdict still runs under "Next" the page scrolls it up (at most until the verdict line is just under the session bar). A soft fade above "Next" shows while part of the page is still below. Check, practice and mock have no visible page heading (the h1 is for screen readers only) and start 16px under the session bar, which removes the empty band above the figure.
  - Session bar: 48px in all three sessions (road, one 39px row, track); the exit button is drawn 32px high with a 44px hit area; the block reason is one line with an ellipsis and the full sentence as a tooltip; the bar shows the English topic name only.
  - Exam counts (D-02, SME veto S-03): until `docs/audits/quota-<date>.md` exists, the app never states a per-topic count as fact: "About N questions in the exam" / "Usually 1 question in the exam" (IT "Circa N" / "Di solito 1"), and About says the counts come from the ministry summary table and are still being checked against real exams. The audit itself is the SME's and BE's task and still blocks release.
  - Today: the reason line no longer repeats the topic when the step title already names it ("One of your weakest topics. About 2 questions in the exam."). "One of your weakest topics" for ranks 2-3 stays (more honest than UI-SPEC 6's "your weakest topic"); UI-SPEC 6 should take the app's wording.
  - Restore from Welcome: Today shows "Restored: N answers." once (quiet line above the route and the live region), in the restored language.
  - English dates are day first (en-GB): "16 January".
  - Debrief: "7 wrong, 20 not answered." sits under the verdict when any statement was left blank. "Why?" is a disclosure row with a chevron and a 44px target in practice and the Debrief.
  - Progress: the mock chart is about 160px high (112px in the short layout); the scale stops at 12 and a taller bar carries its number; the line at 3 and its label are always drawn. Every topic row reserves the chevron column and puts the count line under the name.
  - Smaller fixes: the Progress-tab hint pushes the page down while open so it covers nothing; Welcome hides the top-bar wordmark and the "·" between the two restore links sits outside the underline; Setup hover applies only with a real pointer; the short layout trims the column's bottom padding (Result no longer scrolls); the Practice hub has 16px gaps, tighter cards in the short layout, and the coach card names its next step; Settings group labels share one style (no rule through a legend) and Backup drops the "Restore from a copy" heading; the mock hand-in body no longer asks twice ("20 not answered. They count as errors.").
- **Why**: blockers and issues from review round 3; each fix is the one the reviewers proposed, except where noted in the table below.

### D-43 Wave 2 review round fixes (figure fit, layers, rules, words, dates)
- **Views**: UX, PO, SME and Tester findings on the wave 2 screens at 1024x640 and 1280x800.
- **Decision**:
  - Figures: in the short layout a figure is 180px wide and never higher than the free space above the answers, always scaled whole, never cropped. It keeps the same size and place after the answer (replaces the 112px thumbnail of D-42). "The statement continues" shows only when statement text is really hidden.
  - Lightbox: one shared component; the figure is scaled up to about 80% of the window.
  - Esc closes only the top layer. Pause, Leave and Close react to it only when no dialog is open.
  - Practice: "Next" is fixed at the bottom right of the column in windows at least 560px high; the page keeps room below the verdict.
  - Rules for this topic (US-22): one rule per card, "2 of 3", a "written for this app" line, "Next" then "Done", back to where the learner came from. No placeholder text is left in the app. English offers no rules for now: `content/lang/en/notes.json` still holds one learner's own notes, which D-18 keeps out. English gets them when `notes.en` is rebuilt from `notes.it`.
  - Words (US-13): after the answer in practice, trap words are marked (tint and underline) and every word opens a small sheet: English meaning, or in Italian the trap-word text (true example first, then false, then the fixed line), with "Add to my words". Words that `traps.json` lists with `marked: false` open the text but are not marked.
  - Exam date: three lists (day, month by name, year) in the interface language, in Setup and Settings, instead of the native field, which follows the browser's language.
  - Setup: two even columns; the date lists sit beside "Pick a date", so the button stays in view.
  - Progress road: own tokens for text and lines on the asphalt (`--road-ink`, `--road-ink-2`, `--road-line`); it grows with long names. `tests/ui/tokens.test.ts` checks the token contrast in both themes.
  - Debrief: unanswered statements are listed open, like the wrong ones, with "You did not answer". With errors there is one next step, "Practise these N"; the tabs lead back to Today.
- **Why**: review blockers and issues; each fix is the one the reviewers proposed, except where noted in the table below.

### D-44 Wave 2 second review round fixes (restore, one ranking, fit at Larger, counts)

- Restore: the restored copy keeps its stored plan. Writing a preference rebuilds the plan only when minutes, exam date or check state really changes, and Welcome writes only what the copy lacks. "Restored: N answers." shows once above the route and in the live region; the hints wait until the next visit.
- One ranking: on the day of the check Today starts with Result's weak topics in Result's order, "Your weakest topic" for the first. The size of the day stays the engine's. Topics without a clear weakness come after them and are not called weak.
- Mock fit: at Large and Larger the figure is 180px beside the statement. If the text still does not fit, only the statement scrolls, in a box of whole lines with a soft edge and the cue; the page never scrolls.
- Mock dots: the current one is a rounded square with a 3px border, so it differs from the focus ring (replaces the ring of UI-SPEC 5.7).
- Practice: after an answer the page never scrolls past the top of the statement. The session bar shows only the first sentence of the reason, on two lines if needed.
- Today's greeting drops the repeated "Today:" and adds "The check counts toward today." on that day.
- Counts: a Mistakes topic says "N to review today" only for due ones, else "N mistakes". Debrief says "Show all N wrong" and "Show all N not answered".
- Welcome has no empty bar. "Go to today's plan" sits directly under the road on Progress. The report sheet's buttons are full width and "needs a free account" is in the line below them.
- UI-SPEC should take the greeting, the dot shape and the figure place at Large and Larger.

### D-45 Wave 2 third review round fixes (focus clear of Next, Why first, honest bars)

- Practice, focus: while "Next" is pinned, the page gets a scroll padding of the pinned block plus its fade plus 16px, and a control that takes focus in the verdict panel is scrolled clear of them. The fade stays pointer-free decoration. `tests/e2e/verdict-focus.spec.ts` checks every focused panel control at 1280x800 and 1024x640 and all three text sizes.
- Practice, Why after a wrong answer: the Why comes first and the English meaning after it; "English meaning" is a plain label (no 44px row); "Explanation written for this app" shows once, at the end of the panel; the verdict sits 8px under the answer buttons. The page scrolls until the open Why ends above the fade. Exception to D-44: with a figure the page may go up until the verdict line meets the session bar, so the Why is read in full. The same spec checks the Why's last line at both sizes and all text sizes.
- Practice, chosen answer: once the verdict shows, the chosen button says "Your answer" / "La tua risposta" in place of the tick (a tick reads as "correct"). The mock keeps the tick, as it shows no verdict. UI-SPEC 2 and 5.6 should take this.
- Practice hub: the topic list takes the full card width and "Practise this topic" goes under it.
- Progress topic rows: under 3 answers the bar is an empty dashed line with "Too few answers yet" / "Ancora poche risposte"; the count stays. Italian count is "1 giusta su 1" (plural key).
- Today: with 0 answers the check step is "Take the knowledge check" / "Fai il test iniziale", without a count, and its reason "Take the check for a better plan."; "Finish the check (N of 60)" from 1 answer.
- Debrief: the exam-terms note ("all'esame: respinto") is always on its own small line under the verdict.
- Mock: each dot keeps its drawing and gets a 44px hit area; an answered dot uses the filled-button tokens, so its number is --btn-fg in both themes. The hand-in sheet fills "Hand in" when all 30 are answered and "Go back" when some are blank.
- Figure column in the short layout is 182px, so the image inside its 1px frame is 180px.
- Words: the IT row shows the trap-word text when there is no own note; an empty "Your note" row is not shown until notes can be written.
- Mistakes: rows with a figure show the 88px thumbnail (opens the lightbox); a folded statement ends in an ellipsis and opens whole on click or Enter.
- Rules for this topic: the same soft fade above the pinned "Next" while the card goes on below it; the "written for this app" line sits under the card title, so it is seen without scrolling.
- **Why**: review blockers and issues of the third wave 2 round; each fix is the one the reviewers proposed, except where noted in the table below.

### D-46 The learner's notes are out of the repo (DEF-18 closed)
- **Issue**: `content/lang/en/notes.json` was a copy of one learner's own study notes from the source app. It was in the public repo and in the build, against D-18 (DEF-18, S1).
- **Views**: Tester (veto, S1), PO, SME; the repo owner for the git history.
- **Decision**:
  - DEF-18 is closed. The notes are removed from the tree, from the build and from the whole git history.
  - Tree and build: `build-content` never reads the source app's notes and writes no `lang/en/notes.json`. `tests/model/content.test.ts` fails if the file comes back or holds that text.
  - History: rewritten and force-pushed to GitHub on 21/12/2026, approved by the repo owner. Checked on 22/12/2026: no commit reachable from a branch or tag holds the file.
  - Commit ids from before the rewrite are no longer valid references. Reports that cite them (`a8b3aee`, `ef1e24d`, `581ce7e`) keep the ids as written.
  - Left over: old commit ids may still resolve on GitHub until its own cleanup runs. A clone made before the push still holds the old history.
  - This replaces the sentence in D-43 that says the file still holds the notes. English still has no rules for a topic until `notes.en` is rebuilt from `notes.it` (DEF-21, D-18).
- **Why**: Tester veto; personal content does not belong in a public repo. The history was the owner's call and the owner made it.

### D-47 Wave 3 review round 1 fixes (figure text, debrief rows, topic order, hints)
- **Issue**: blocker of the `w3-r1` capture review. In 166 figures, 497 texts were drawn in `sans-serif` with no fixed width, so their width followed the system font. With DejaVu Sans Bold the hours of 960, 964 and 965 ran over the "giorni festivi" cross and out of the panel; 43 filled its panel edge to edge (PRD "Content accuracy", D-43).
- **Views**: UX, HCI and PO reviewers; SME for the figures.
- **Decision**:
  - Figures: every `<text>` in `content/fig` has `textLength` and `lengthAdjust="spacingAndGlyphs"`, measured in the bundled Archivo (`tools/fit-figure-text.mjs`), so a figure looks the same in any font. 960, 964 and 965 get a narrower hours line with clear space to the cross and the panel edge.
  - Test: `tests/e2e/figure-text.spec.ts` fails if a figure text has no fixed width, or if in Chromium a text leaves the smallest shape it sits on or runs into another shape or text, in Archivo, the system font and DejaVu Sans. Hits of this coarse box test that are drawn that way on purpose (letters beside vehicles in crossing scenes, big digits with small decimals) are listed with a reason in `tests/e2e/figure-text-reviewed.json`, 40 entries, each checked by eye in Archivo and DejaVu Sans. A new hit fails.
  - Open for the SME: re-check the 166 changed figures in the app. Until then the About line and `SOURCES.md` "checked against every statement" refer to the drawings before this change.
  - About: the figures line no longer names a licence ("Figures: original drawings for this app."), as the owner has not decided one. The contact line reads "see your own content here". "Source code on GitHub" and "Read the licence" are 44px targets.
  - Settings, Help and About: the gear is marked as the current tab (ink, 2px underline, `aria-current`); Help and About start with a "Back to Settings" link.
  - Debrief rows: "The answer is FALSO." is plain bold ink, no tick. "Explanation written for this app" sits inside the Why, so a folded Why does not repeat it; in practice in English it stays once at the end of the panel.
  - Progress topics: topics with 3 or more answers first, weakest first; then the rest under a small "Too few answers yet" heading, practised ones first.
  - Today: with 0 answers the check step's reason is "It shows where you stand, so the plan fits you." / "Mostra a che punto sei, così il piano è su misura." The hints wait while the open check step has fewer answers than a Result needs (25), as UI-SPEC 8 says ("first visit after the Result").
  - Hint 3 lies over the page with its left edge and arrow under the Progress tab; the page no longer moves when it opens or closes. It keeps its shadow, as it floats.
  - Report sheet: "the version of the explanations" / "la versione delle spiegazioni" in place of "explanation pack"; the prefilled issue keeps the field name (D-16).
  - Italian: "Cosa consiglia l'istruttore", the same word as Welcome.
  - Mistakes: a statement that is not cut is plain text, so "Last answered" follows it directly; a cut one gets a 44px chevron at the row end ("Show the whole statement") and still opens on a click.
  - Mock: the statement area is at least three lines high, so VERO / FALSO, Next and the dots stay in one place for most statements. A statement that scrolls keeps its box of whole lines (D-44).
  - Settings: the label draws the one focus ring; the radio's own ring is hidden.
- **Why**: review blocker and issues of wave 3 round 1; each fix is the one the reviewers proposed, except where noted in the table below.

### D-48 Wave 3 review round 2 fixes (figure ground, honest About, marked words, road strip)
- **Issue**: four blockers of the `w3-r2` capture review. In Dark the figures sat on `--panel` (#252D34), so black outlines and the A/B/C letters beside panels (121-123, 128-130, 146, 152, 159, 160 and others) fell to about 1.3:1 and statements about "pannello (A)" could not be answered (UI-SPEC 11, PRD accessibility, US-02). About claimed the 2024 list was "not yet in use" with no check date (US-15, D-17), and that the figures were "checked against every statement" while the SME re-check of D-47 is open (PRD "Content accuracy"). The Italian Words list showed trap-word text without the "written for this app" line (UI-SPEC 9, US-13).
- **Views**: UX, HCI and PO reviewers; SME for the list check and the figures.
- **Decision**:
  - Figures: a new token `--fig-ground` (#FCFAF6), set once in `:root` and never themed. The figure frame, the figure image, the 88px thumbnails (Debrief, Mistakes) and the lightbox image paint it in both themes. `tests/ui/tokens.test.ts` fails if a dark block sets it or a figure rule stops using it; `tests/e2e/dark-figures.spec.ts` checks the computed ground of the check figure, its frame and the lightbox in Dark.
  - About, 2024 list: with no `content/list-check.json` the line reads "A new list was published in 2024. This app uses the 2021 list. Ask your driving school which list your exam uses." / "Nel 2024 è stato pubblicato un nuovo listato. Questa app usa quello del 2021. Chiedi alla tua autoscuola quale listato vale per il tuo esame." It claims nothing about use at exams. Still open for the SME: check the MIT / Portale dell'Automobilista page and write `content/list-check.json`; release builds fail without it. If the 2024 list is in use at exams, the SME gives the dated sentence and the PO records the scope decision.
  - About and `content/SOURCES.md`, figures: "The figures are original drawings made for this app." / "Le figure sono disegni originali fatti per questa app." until the SME re-checks the 166 figures changed in D-47 and records it in `fig/index.json`.
  - Words: a row with app-written text is marked in both languages: EN "Meanings written for this app.", IT (trap-word text) "Spiegazioni scritte per questa app." A kept word with no meaning or note shows one plain line, "No explanation yet." / "Nessuna spiegazione per ora.". Unit tests and e2e (`dark-figures.spec.ts` in English, `layers.spec.ts` in Italian).
  - Practice end card, the session loading and error cards and the Mock confirm card carry the road strip (UI-SPEC 1), as the Check intro does (`Page strip`).
  - Today: "The check counts toward today." sits on its own line under the step count, always, so the floating Progress hint never covers it and the page does not move when the hint opens or closes.
  - The fade above the pinned Next (practice, rules cards) is 16px, not 32px, and the scroll keeps text clear of it, so no half-faded line of real text is left.
  - Italian: "tappa / tappe" for Today's steps everywhere (route list label, hint 1, Help, Practice coach line).
  - Statement words: 2px of room each side (taken back by a negative margin) and a 1px focus offset, so the ring does not touch the next word.
- **Why**: review blockers and issues of wave 3 round 2; each fix is the one the reviewers proposed, except where noted in the table below.

### D-49 Unreachable date: three goal states, and what the gate measures (DEF-07)
- **Issue**: DEF-07, open S1 since wave 2. On the held-out seeds the planner flags 968 of 987 reachable dates: precision 0.610 against the limit 0.7 (D-07). BE measured nine options (`docs/reviews/def-07-options.md`). No two-state option reaches 0.7 without showing unreachable dates as on track.
- **Views**: BE (options, recommends B3); Tester, SME and a third reviewer (rulings of 22/12/2026). All three accept B3 with k = 1.3 and reject every two-state option and the fitted split. They differ on C1, on the floor for clear cases and on the wording.
- **Decision**: option **B3**. Three goal states: **on track / tight / not reachable**. Where the rulings differ, the stricter one for the learner is taken; the table below lists each case.
  - **Rule** (`planGoal`):
    - On track: unchanged, the same rule and code path as today (the top of the hours range, with the far margin, fits the time left). Any change to it is a separate decision.
    - Not reachable: not on track, and `hours.mid × 60 > 1.3 × daysLeft × effectiveMinutes` (no far margin).
    - Tight: every other date that is not on track. Exactly 1.3 is tight.
    - k = 1.3 is frozen. It was chosen on seed bases 1000 and 5000. Held-out base 1,000,000 has now been read once. Any later change to k, the far margin, the split or the forecast is tuned on the tuning seeds and judged on a new held-out base that was never looked at, named in a DECISIONS entry before the run.
  - **This changes what the gate measures, not the number.** The precision limit stays 0.7. Until now it counted every date not shown on track. From now on it counts only the dates shown "not reachable". It is not a lower bar: the safety rows are unchanged and four new blocking rows are added.
  - **Truth and clear case, unchanged from D-07**: a date is unreachable when the simulated learner, at the stated minutes, has true E above 1.8 on the exam date. A clear case is a date that needs more than 1.5 × the available hours, or a learner who never reaches the bar. A never-ready learner stays a clear case however close to the bar they end (C1 is rejected).
  - **Seeds**: goal set as today, `tools/simulate.mjs --sets goal --n 30`, 180 learners per seed base, goal read on days 14 and 35. The gate is judged on the held-out base 1,000,000. Bases 1000 and 5000 are run and reported with it.
  - **Gate rows, all blocking** (held-out figures are BE's, from the prototypes):

    | Row | Limit | B3 held-out |
    |---|---|---|
    | Unreachable dates shown on track | 0 | 0 of 1,515 |
    | Clear cases not shown on track | 100% | 941 of 941 |
    | Recall of "not on track" (tight or not reachable) | ≥ 0.95 | 1.000 |
    | Precision of "not reachable" | ≥ 0.7 | 0.747 |
    | Recall of "not reachable" | ≥ 0.7 | 0.733 |
    | Clear cases shown "not reachable", all clear cases | ≥ 0.75 | 719 of 941 = 0.764 |
    | Clear cases with finite hours (the learner does reach the bar, the date needs more than 1.5 × the available hours) shown "not reachable" | ≥ 0.95 | about 0.98, exact figure open |
    | "Tight" share of all goal reads | ≤ 0.45 | 0.40 |

    A miss in a hand-built unit case stays S1.
  - **Reported on every gate run, per persona and per probe day**: precision and recall of "not reachable"; the tight share; the share of tight dates that are truly unreachable (about 41% now); the share of clear cases and of never-ready learners shown tight (222 of 941; 210 of 530); the share of reachable dates shown in each state (on track 19, not reachable 384, of 987); the same for dates at 1.4 × the ready day or later (19 and 91 of 374); status flips between two days in a row for the same learner.
  - **Before this entry takes effect** (BE, then the Tester):
    - The figures come from the repo, not from `~/def07-work`: `tools/simulate.mjs`, `summarizeGoals` and `gates.test.ts` reproduce every row above at exactly k = 1.3, on bases 1000, 5000 and 1,000,000. The state table in the options file was run at k of about 1.28 and is regenerated.
    - Every blocking row passes on all three bases. If one does not, nothing changes and the numbers come back to the PO, the Tester and the SME. No row is loosened without a new entry.
    - BE gives the exact finite-hours figure. Under 0.95 the SME's acceptance is withdrawn.
    - Until then `LIMITS`, `gates.test.ts`, TEST-PLAN section 5, the strings and the code stay as they are, and DEF-07 stays an open S1. The uncommitted v0.5 work is not touched.
  - **On screen** (the SME owns the text, UX the layout; en and it carry the same meaning):
    - On track: `review.goal.onTrack` unchanged, shown only when the unchanged on-track test passes.
    - Tight, new: EN "Your date, {date}, is tight. At {minutes} minutes a day you may not be ready in time." IT "Per il {date} i tempi sono stretti. Con {minutes} minuti al giorno potresti non essere pronto in tempo." It is a warning, never a pass: no "reachable", "on track", "fine", "good", "almost", "nearly", "should", "raggiungibile" or "in linea", and no on-track colour or icon.
    - Not reachable: `review.goal.behind` unchanged (EN "At {minutes} minutes a day you will not be ready by {date}." IT "Con {minutes} minuti al giorno non sarai pronto entro il {date}."). It is tied to the minutes, so it speaks about the plan, not the learner. It never says the exam cannot be passed and never tells the learner to give up the date.
    - Tight and not reachable both always carry the actions of D-09, worked out from the top of the hours range: "Study N minutes a day" only when N ≤ 120; always "Ask to move your exam to about {date}" with the helper "Your driving school can tell you if this is possible."; the text link "Keep my plan". Never zero options, never a lowered target. A tight or not-reachable card with no action is S1.
    - Tight is never shown or counted as on track: Today, Progress, Result, the first-run result, summaries and the gate report. A tight first-run result gets the tight sentence, not `first-run.result.goalReachable`. The collapsed line after "Keep my plan" still says tight. The status line never hides (D-09).
    - The three states differ by icon and text, not by colour alone.
  - **Unit cases, hand-built, each S1 if it fails**: a date needing more than 1.5 × the available hours shows not reachable; a never-ready learner is never on track; a middle estimate above 1.3 × the time left is not reachable, at or just below it is tight; the on-track boundary cases of today pass unchanged; tight renders the tight text and the options on Today, Progress and Result in en and it.
  - **Follow-up defects, opened with DEF-07 and not closed by it** (the Tester numbers them in the next report; owner BE, SME informed; reported only for now, each needs a measured target before v1.0):
    - Reachable dates are still warned: only 19 of 987 are shown on track and 384 are shown not reachable; at 1.4 × the ready day or later, 19 of 374 on track and 91 not reachable. The fitted forecast (A2) or a better far-date rule stays an open model task with these numbers as its target.
    - "Not reachable" precision is 0.42 for the strong persona and 0.64 for returning. BE tests a guard on the tuning seeds.
    - If the reported flip rate between tight and not reachable is high, BE adds a hold rule before release.
  - **Acceptance**:
    - Tester: accepts B3 with k = 1.3, with conditions, all carried above. Provisional until the in-repo gate run reproduces the figures.
    - SME: accepts B3 with k = 1.3, with conditions, all carried above, and gives the tight text. The acceptance takes effect when the Tester accepts this same entry.
    - Rows here that go beyond one role's own ruling, to be confirmed by that role on this entry: for the Tester, the clear-case floor at 0.75 (the Tester ruled 0.70), the finite-hours row and the tight cap; for the SME, the 0.75 floor on all clear cases.
- **Why**: honest is the first priority (D-09). B3 is the only option that keeps the learner safe on both sides: the on-track test is untouched, so no unreachable date is shown as fine, and about 580 reachable dates stop getting "you will not be ready", a message that was wrong more often than right. It is not a clean pass. About 4 in 10 tight dates cannot be reached and "not reachable" is still wrong 1 time in 4, so the wording leads with the risk, the new rows stop "tight" being used as a dumping ground, and the weak points stay open as defects.

### D-50 Wave 4 review round 1 fixes (goal states on screen, one goal calculation, empty Mistakes)
- **Issue**: blockers of the `w4-r1` capture review (UX, HCI, product and SME reviewers). A tight date showed the not-reachable sentence on Today and Progress, with no icon, so tight and not reachable looked the same, and no tight sentence existed on the Result (D-49 "On screen", US-06). The tight card had no "Study N minutes a day" option: `reviewGoal()` worked out the minutes without the far-date margin and against the setting, so at 66 days and 60 minutes it hid the 65 that `planGoal()` returns (D-09). The move was one day away. The no-date window ended at the plain hours while the on-track test uses the margin, so "ready between 31 December and 29 January" and "you will not be ready by 24 February" were shown to the same learner on the same day (UI-SPEC 5.10, US-05). Empty Mistakes had no action, and "4 learned" sat above "No mistakes yet" (US-11).
- **Views**: UX, HCI, product and SME reviewers (`docs/reviews/w4-r1-*.md`); FE.
- **Decision**:
  - Goal states on screen (D-49 as written): `GoalStatus` in `api.ts` has `onTrack`, `tight` and `behind` (not reachable). Tight shows the SME's sentence on Today, Progress, the collapsed line after "Keep my plan" and the first-run Result, in en and it. Each state starts with an icon and a word: tick "On track" / "In linea", clock "Tight" / "Tempi stretti", warning triangle "Not reachable" / "Non raggiungibile" (UX layout; the SME confirms the words). Tight and not reachable use the `--giallo-w` card; on track stays a plain line. The first-run Result shows the state line and, for not reachable, `review.goal.behind` followed by "We will check again after a few days of study."; `first-run.result.goalHard` is removed.
  - One calculation: "Study N minutes a day" is `effective + addMinutes` from `planGoal()` (the top of the hours range with the far-date margin), shown whenever N is 120 or less, first in the card. The "Keep my plan" gap uses the same margin.
  - Move date: the first date that passes the on-track test and at least `MIN_MOVE_DAYS` = 7 days after the exam date (SME: a move of under a week is not worth a call to the driving school). The on-track test itself is unchanged.
  - No-date window: its end is the first date that passes the on-track test, so any date on or after it is shown on track (SME option 1). Before 5 study days Progress says "could be ready"; when the window starts today it says "ready by about {date}". Unit case: for 2,000 random histories the window end, and any later date, entered as the exam date is on track.
  - None of this changes a gate row or `LIMITS`: the rows count the state of a set date, and the on-track test, the split at k = 1.3 and the forecast are untouched. D-49's hold on DEF-07 stands: DEF-07 stays an open S1 until the in-repo gate run on bases 1000, 5000 and 1,000,000 reproduces the figures with the exact finite-hours row.
  - Today: the goal card sits under the step count, above the route, so it is in view on a long day (UX and HCI proposal; changes UI-SPEC 5.5 "below the route"). The other notices stay below the route. The step count always ends with a full stop. Two review blocks are "Mistakes to review, part 1 of 2" and "part 2 of 2". After 7 or more idle days the due mistakes come before the mock; the plan itself (`buildPlan`) is unchanged, only the order of the steps on Today.
  - Progress: after "Keep my plan" the collapsed line keeps the state and has a text link "Change the date or minutes" to Settings. The road ticks stops only up to "You are here"; a later stop reached on its own stays open until the ones before it are done.
  - Mistakes, empty: never practised keeps "No mistakes yet. They appear here after your first practice." with an outlined "Start a practice block"; with learned mistakes it says "No open mistakes. New ones appear here after practice." (SME text) with an outlined "Practise more".
  - About: the list check date carries its year ("22 December 2026"); a build with no version (0.0.0 or dev) says "Development build" / "Versione di sviluppo". EN Privacy says "the version of the explanations", as the report sheet and the Italian page.
  - Help: the v0.5 Windows section is no longer a labelled region, so the card and the section no longer share one label (axe `landmark-unique`).
  - Italian: "Oggi non hai errori da ripassare. Puoi esercitarti lo stesso."; `review.goal.ready` "Puoi prenotare l'esame." (SME).
  - UI-SPEC is brought up to D-50 (sections 2, 3, 4, 5.4 to 5.13, 8, 13). The Italian translation of UI-SPEC and of this entry follows.
  - Tests: `tests/model/engine/goals.test.ts` (tester case 66 days and 60 minutes gives 65 and a move of at least a week; window end on track; move date on track), `tests/ui/review.test.tsx` (tight in en and it with its state and options in order; tight and not reachable differ by icon and word; the kept line; no-date wording; empty Mistakes), `tests/ui/daily.test.tsx` (tight notice in en and it above the route; review parts; full stop), `tests/ui/first-run.test.tsx` (tight and not reachable on the Result in en and it).
- **Why**: review blockers and issues of wave 4 round 1; each fix is the one the reviewers proposed, except where noted in the table below.

### D-51 Wave 4 review round 2 fixes (options from the Result, "Start" in view, Italian articles)
- **Issue**: blockers of the `w4-r2` capture review (UX, HCI, product and SME reviewers). (1) A tight or not-reachable first-run Result gave the state and the sentence and nothing else: no option and no pointer to one, and Today shows no goal card on day one (D-29), so the learner was told the date is in doubt and not what to do (US-06 "never zero options"). D-49 says the two states "always carry the actions" and lists the Result in its unit case, while D-50 and UI-SPEC 5.4 say "sentence only": the two entries conflicted. (2) On Today with the goal card above the route, the first step's "Start" / "Inizia" was cut or below the fold at 1024x640 in en and it, and cut at 800 in Italian at 1280x800 (D-38, UI-SPEC 4: the short layout is designed first). (3) Italian strings put a fixed "il" or "del" before a date: "il 11 marzo", "verso il 8 marzo" (UI-SPEC 7).
- **Views**: Tester and PO (keep the Result light, one text link to the options on Progress, a DECISIONS line amending D-49); SME ruling R1 (the Result is exempt from the options if it says where they are, for both states, and says it checks again); UX (compact card in the short layout); HCI (a collapsed card on Today with one link); FE.
- **Decision**:
  - **Result** (D-50 stands: no goal card and no option buttons on this screen). Tight and not reachable both end with "We will check again after a few days of study." (tight had nothing) and one ink text link, "See your options on Progress" / "Vedi le opzioni in Progressi". It opens `#/progress/goal`: Progress, scrolled to "Your goal", with focus on that heading, where the goal card carries the options the same day. The link says what the SME's pointer "Progress shows what you can do." says, and goes there (SME to confirm the wording).
  - **D-49 amended** in two places. "Tight and not reachable both always carry the actions of D-09" applies to the goal card on Today and Progress; the Result carries the sentence, "We will check again" and the link. The unit case reads: "tight renders the tight text on Today, Progress and Result, the options on Today and Progress, and the link to them on the Result". A tight or not-reachable Result without the link is S1, as a card with no action is. No gate row, limit or `LIMITS` value changes; DEF-07 stays an open S1 under D-49's hold.
  - **Today's goal card, compact** (UX ruling; the options stay on Today, so HCI's collapsed card is not taken): 16px padding and 8px gaps; the state icon and word lead the sentence on its first line; "Welcome back" and the step count are 8px apart; the open step has 16px padding in the short layout. "Start" ends at most about 625px down at 1024x640 for the tallest case (tight, two buttons, two-line Italian sentence, "Welcome back" shown).
  - **Goal card, everywhere** (Today and Progress): the driving-school helper sits directly under the move button, never under both buttons, and "Keep my plan" shares its row. When only the move is offered (the minutes option would be over 120), the card says why, under the move button: "Even 120 minutes a day would not make this date safe." / "Neanche 120 minuti al giorno renderebbero sicura questa data." (FE wording on the UX proposal; SME to confirm). After "Keep my plan", "Change the date or minutes" is an ink text link (blue means help only).
  - **Italian dates**: a placeholder may carry its article, `{date:il}`, `{lo:del}`, `{hi:dal}`; `itDateWithArticle` writes "l'8", "l'11", "dell'8", "dell'11", "dall'8", "dall'11", and "il", "del", "dal" before every other day. The first of the month is "1°" ("il 1° marzo"). Used by `review.goal.onTrack`, `behind`, `tight`, `noDate`, `noDateGuess`, `noDateBy`, `noDateByGuess`, `move`, `daily.pace`, `first-run.result.goalNoDate` and `settings.restore.summary_*`. `tools/check-i18n.mjs` reads `{name:article}` as `{name}`.
  - **No-date window before 5 study days** (SME issue 1, the SME's text): the far date is the safe date, not the forecast. Result and Progress: "At 30 minutes a day: 15 January at the earliest. Today a date from 6 September on looks reachable. This narrows as you study." / "Con 30 minuti al giorno: non prima del 15 gennaio. Oggi una data dal 6 settembre in poi sembra raggiungibile. La stima si restringe man mano che studi." The window itself is unchanged (D-50). The default profile (30 minutes, a middling check) and the end of its window are added as a measured target to D-49's first follow-up defect (owner BE; the Tester numbers it).
  - **Debrief**: the exam's word is shown in English too, "(at the exam: idoneo)" / "(at the exam: respinto)", the word with `lang="it"` (UI-SPEC 5.8 and D-45 say always; the code showed it in Italian only).
  - **Rank-1 reason** (SME issue 4): "This costs you the most errors. About 2 questions in the exam." / "Qui rischi più errori. Circa 2 domande all'esame." The ranking (D-44) is unchanged, so this takes the wording half of the D-50 row deferred to the PO and BE; ranks 2 and 3 keep "One of your weakest topics".
  - **Practice, Italian**: the fixed "written for this app" line is last in the panel, after the report link, as in English.
  - **Mock in a tall window** (carried from w4-r1): the figure sits beside the text at every text size, and the statement area keeps at least 182px, so VERO / FALSO no longer move about 240px between a text and a figure statement at 1280x800. Short layout unchanged.
  - **UI-SPEC** is brought up to D-51 (sections 4, 5.4, 5.5, 5.6, 5.7, 5.8, 5.10, 5.11, 6, 7).
  - **Tests**: `tests/ui/i18n-dates.test.ts` (days 1, 8, 11, 12 and more through every string above, and no Italian string with a bare article before a date); `tests/ui/first-run.test.tsx` (tight and not reachable link to `#/progress/goal` in en and it, with no option buttons; no link for the other states; tight says it checks again); `tests/ui/review.test.tsx` (Progress at `/progress/goal` focuses "Your goal"; the helper sits with the move button and "Keep my plan"; the only-move line in en and it); `tests/ui/mock.test.tsx` (the English exam term); `tests/e2e/goal-fit.spec.ts` (at 1024x640, tight and not reachable, en and it, with "Welcome back": "Start" wholly in view under the card and the helper under the move button; the Result link opens Progress at "Your goal" with the options).
  - **Acceptance**: SME: R1 accepted with its two conditions, this entry and the pointer; the pointer is the link. Tester: this is the Tester's own proposal of w4-r2 and is confirmed on this entry in the next report. Until both have, D-51 is provisional for the D-49 amendment only.
- **Why**: US-06 asks that a learner told the date is in doubt is never left without a way out; the Result stays a first guess with one job and one button, and the way out is one link away the same day. "Start" is the one action of Today and must be in view in the window the Windows app opens with. Wrong articles before dates read as machine translation on the lines a learner reads most closely.

### D-52 Wave 4 review round 3 fixes ("Your goal" clear of the bar, failed mock line, mock answers in place, ink back links)
- **Issue**: blocker of the `w4-r3` capture review (UX and HCI): after the Result link "See your options on Progress" (D-51), `#/progress/goal` scrolled the "Your goal" / "Il tuo obiettivo" heading to the top of the window, under the sticky top bar, with keyboard focus on it (all 32 `progress-goal-from-result-*` shots, heading top at 0 or 1 under a bar of about 60px). The scroll margin of `base.css` covered only `a, button, input, select, summary`. Breaks UI-SPEC 5.10 and D-51 ("scrolled to 'Your goal', with focus on its heading"), UI-SPEC 11 and US-18 (focus always visible, nothing covered). Issues of the same round taken with it: a timed-out mock with 25 errors next to "At this pace you could be ready by about 27 December"; VERO / FALSO moving about 75px between a text and a figure statement in the short mock layout; blue back links that are not help; the Italian step title and its reason repeating; UI-SPEC 8 hint 3 out of step with the screen.
- **Views**: UX and HCI (the margin, and a Tester check that the heading top is at or below the bar's bottom); HCI and SME (the failed-mock line, their text); UX (182px statement area in the short layout); HCI (ink back links or one UI-SPEC line); product (hint 3 text); FE.
- **Decision**:
  - **Focus clear of the bar**: the top scroll margin of `main` controls, `calc(var(--bar-h) + var(--s-5))`, also applies to anything with `tabindex="-1"` in `main`, so the focused "Your goal" heading lands wholly below the bar at every size and in both languages. The capture check's "primary off screen" flag on this route is by design of D-51 (the page opens at the goal, below "Go to today's plan"); the Tester's check skips it for `#/progress/goal`.
  - **Failed last mock** (HCI and SME proposal of w4-r2 and w4-r3, taken now): when the newest counted mock has more than 3 errors, time-up included, Progress adds under an on-track or no-date sentence "Your last mock was not passed. Pass one before you trust this date." / "L'ultima simulazione non è stata superata. Superane una prima di fidarti di questa data." It is a true statement about the exam rule whatever BE decides on unanswered statements, so it no longer waits for that answer; the date itself is unchanged (BE's question stays open). Not on a tight or not-reachable card, which already warns. SME to confirm the text.
  - **Mock, short layout**: the 182px statement area of D-51 applies in every window at least 720px wide, not only above 700px high, so VERO / FALSO stay in place between a text and a figure statement at 1024x640. The fit checks at all three text sizes pass.
  - **Ink back links**: "Back to Settings", "Back to About" and the About link in Help are ink and underlined, as "Change the date or minutes" (D-51). Reference links in the running text of Help, About, Licences and Privacy ("Open an issue on GitHub", licence and source links) stay blue: on those pages they are the help. UI-SPEC 2 says so.
  - **Italian `reason.due`**: "Errori che tornano oggi." (was "Errori da ripassare oggi.", which repeated the step title "Errori da ripassare, parte 1 di 2"). SME to confirm.
  - **UI-SPEC** is brought up to D-52 (sections 2, 5.7, 5.10, 5.11, 6, 8, 11); section 8 hint 3 now reads as the screen, "The Progress tab shows how close you are to the exam."
  - **Tests**: `tests/e2e/goal-fit.spec.ts` (the Result link at 1024x640 and 1280x800: "Your goal" focused and its top at or below the top bar's bottom, then "Il tuo obiettivo" the same in Italian; fails without the margin); `tests/ui/review.test.tsx` (the margin rule covers `[tabindex='-1']` and the goal heading carries it; the failed-mock line in en and it under a no-date sentence, gone after a passed mock and on a tight card).
  - No gate row, limit or `LIMITS` value changes; DEF-07 stays an open S1 under D-49's hold. D-51 stays provisional until the Tester and the SME record their confirmations.
- **Why**: focus that lands under the bar is focus the learner cannot see, on the one route that exists to show the way out (US-06, US-18). A ready date under a failed mock reads as a promise the exam would not keep.

## v0.6 planning (23/12/2026)

### D-53 v0.6 scope, two tracks and file ownership
- **Issue**: v0.6 holds the Windows app (PLAN) and the first items of the team ruling `docs/reviews/parent-model-reuse.md`. Two tracks must work in parallel without editing the same files. Two items were owed from wave 4: the PRD US-15 move, and the Privacy update line.
- **Views**:
  - PO: the stories are `docs/stories/v0.6.md`.
  - BE and FE: one seam PR first, so no track needs the other's files.
  - Tester: the gates stay as they are; the shared docs are edited in one place.
  - SME: no content item enters without its text being confirmed.
- **Decision**:
  - **Scope.** Track W covers the Windows installer, `windows-smoke`, the updater, the update proof and the installer link. Track E covers ruling items #1, #2, #3, #4, #5 and #6, plus the parts of #11 and #12 that #4's ship gate needs.
  - **Not in v0.6.** Simulator fidelity and the stress personas (#13) move to v0.9 with the re-tune. These also wait: the other #11 and #12 metrics, using `fresh` and `missedSubs` for booking or revision (#7, #9), rule names (#8), interleaving (#29), the hygiene list and code signing.
  - **Ownership**:
    - Track W: `src-tauri/**`, `.github/workflows/release.yml`, `.github/scripts/**`, `src/platform/**`, Help, About and Privacy (`src/ui/screens/Help.tsx`, `Help.module.css`, `About.tsx`, `About.module.css`, `Privacy.tsx`), `tests/windows/**` and `docs/WINDOWS.md`.
    - Track E: the rest of `src/` and `tests/`, plus `tools/simulate.mjs`.
    - The PO only, in one docs PR per tag, with no story PR touching them: `package*.json`, `vite.config.ts`, `playwright.config.ts`, the README files, the release notes, PLAN, PRD, TEST-PLAN, TECH-DESIGN, UI-SPEC and DECISIONS, and their Italian mirrors.
  - **Seam PR S0** (Track E, reviewed by both tracks, merged first):
    - The Windows helpers move from `api.ts` to `src/platform/windows.ts`; `api.ts` re-exports them.
    - Stubs for `src/platform/updater.ts` and `UpdateNotice.tsx`.
    - Today mounts the notice at D-29's priority.
    - All of W's strings go into `en.json` and `it.json`.
    - After S0, W asks E for any new string.
  - **PRD US-15** (owed since wave 4): the "Get the Windows app" installer button and the Privacy line on the Windows update check move from v0.5 to v0.6. The Privacy line is already written (`settings.about.privacyUpdate`) and shows from 0.6.0.
  - **Release sequence**: v0.6.0, then v0.6.1. The milestone is done when the v0.6.1 run's update proof is green (D-54).
  - The Italian mirror of D-50 to D-52 is still owed (PO). It goes into the same docs PR.
- **Why**: two tracks with no shared file can merge in any order. A shared doc edited by one person cannot drift.

### D-54 Windows release, updater behaviour and the update proof (amends D-08)
- **Issue**:
  - `release.yml` publishes the Release before any test of the installer.
  - D-08's manual `update-proof.yml` would need a Windows job outside tags, which D-26 rules out. It also proves a locally built pair, not the shipped 0.6.0.
  - The app has no update check yet (US-21).
  - Help's installer button opens a Release page, not the installer.
- **Views**:
  - BE (`be.md`): install the published 0.6.0 and take the real 0.6.1.
  - Tester (`qa.md` QA-04, D-08): a local endpoint is the only way to rehearse, because pre-releases are never offered by `releases/latest`.
  - FE (TECH-DESIGN-FE section 10): an endpoint set at build time, a notice on Today, never during a session.
  - PO: no Windows minutes outside tags.
- **Decision**:
  - **Pipeline**:
    - `windows` builds a draft Release with `latest.json`.
    - `windows-smoke` tests the draft's installer.
    - `publish` checks the assets, verifies the `latest.json` signature against this tag's pubkey, uploads a byte-equal copy `ViaLibera-setup.exe`, undrafts the Release, and checks with `curl` that `releases/latest/download/ViaLibera-setup.exe` returns 200 with the installer's size.
    - `pages` follows.
    - A failed smoke leaves the draft and `latest` unchanged.
  - **DEF-37**: the web smoke runs on the `VL_RELEASE` build of the tag.
  - **Rehearsal** (`update-rehearsal`, on v0.6.0 and on `-rc` tags, before `publish`):
    - Two builds of the tag commit: the tag version, and +0.0.1.
    - Both builds use `tauri build --config` with only the updater endpoint set to `http://127.0.0.1:8787/latest.json`, plus `dangerousInsecureTransportProtocol`. Neither is uploaded to a Release.
    - Install the first and seed 50 answers through the UI. Then a negative control: a wrong signature must end in "The update did not finish", with the version and data unchanged. Then the real update, which must give the new version in About, in the HKCU uninstall entry and in the exe, plus the same 50 events and the same Progress text.
  - **Real proof** (`update-proof`, on the tag after the first Windows release of a minor; for v0.6 that is v0.6.1, after `publish`):
    - Install the published 0.6.0 installer (SHA-256 checked) and seed 50 answers.
    - Verify 0.6.1's `latest.json` against the 0.6.0 pubkey, with a flipped-byte negative control.
    - Take the update through About in the installed app. Assert 0.6.1, 50 events, the same Progress text, and nothing in HKLM or Program Files.
    - The log goes to the Tester's report.
    - This replaces D-08's manual `update-proof.yml`. The RC proof is the rehearsal on the `-rc` tag; a real proof between two RCs is impossible, because the updater never offers pre-releases.
  - **Failure**:
    - Nothing is moved. A fix ships as the next patch.
    - If 0.6.0's own updater is at fault, Help tells 0.6.0 users to download the installer again, and the proof is repeated from the first published version whose updater works.
    - The v0.6 milestone stays open until a real proof passes.
  - **In the app**:
    - The app checks at launch and at most once a day. It never checks or installs during a check, practice or mock session.
    - An offline or failed check is silent.
    - "A new version is ready." [Update] [Not now] sits in the Today notice slot (D-29; "Not now" for 7 days).
    - About in the Windows app has "Check for updates".
    - Install waits for pending writes, closes the database, installs per user (NSIS passive) and relaunches.
    - The update host stays out of the CSP (D-26).
    - The origin `http://tauri.localhost` and the identifier `it.vialibera.app` are frozen from 0.6.0 (D-25), and a unit test fails if either changes.
  - **Installer link**: `INSTALLER_URL` is the stable asset above. Help's numbered steps show from 0.6.0 (D-28).
  - **Windows runner**: only on tags from v0.6.0. No `workflow_dispatch` Windows job (D-26 unchanged).
  - **Known risks, in the report**: the WebView2 download path is not exercised on the runner. A broken 0.6.1 reaches 0.6.0 users before its proof fails, which the rehearsal is there to make unlikely. Journey 3's native dialogs fall back to D-08's reinstall check if they are flaky.
- **Why**: the only proof that counts is the shipped old binary taking the shipped new one through its real endpoint. The rehearsal catches the same faults before anything is published, at the cost of two builds on two kinds of tag.

### D-55 M5 parity and real mock answer data (ruling #1, #2)
- **Issue**:
  - The app's M5 is a copy of `goals.bookTheExam`, and the two differ on short and abandoned mocks, so the gates test code that does not ship.
  - Mock answers are stored with `ms` 0 and `changed` 0. That skews pace, effective minutes and M1, and leaves mock minutes out of the day.
- **Views**: Tester (blocker: the gates must test shipped code), BE, SME (wording of the Debrief line), PO.
- **Decision**:
  - **M5** calls `bookTheExam` through one helper over the counted mocks, with `n` = 30 for every handed-in or timed-out mock; abandoned mocks are left out (D-34). The sim uses the same rule. A parity test over random mock lists, and `LegacyRates` equal to `chapterRates` to 1e-9. M5 changes for some histories: that is a finding, listed by the Tester.
  - **Mock answers**:
    - Each mock stores `ms`, and `changed` as 1 (right to wrong), 2 (another change) or 0.
    - Mock minutes count toward the day and toward effective minutes.
    - The pace window skips `ms = 0`, also on replay.
    - New mock sessions carry `timed: true`. M1's change count, and the reading update from mock events, use only timed mocks.
    - The Debrief line is "Changed answers: {n}, {m} from right to wrong." / "Risposte cambiate: {n}, {m} da giusta a sbagliata.", shown only when n > 0. The SME confirms it.
  - **`ENGINE_VERSION`** becomes `v0.6.0`, so the plan is rebuilt once on update day (D-21).
  - **Gates**: no gate row or `LIMITS` value changes. The D-49 goal set is re-run on bases 1000, 5000 and 1,000,000. If a blocking row fails, the mock-minutes part is held (the stored data still ships) and the numbers go to the PO, the Tester and the SME.
- **Why**: a gate that tests a copy proves nothing. The mock data is a correctness bug, and the ruling puts it first.

### D-56 Mock draw, freshness, no same-day re-ask, true statement on the same rule (ruling #3, #5, #6)
- **Issue**:
  - The mock draw ignores what the learner saw yesterday.
  - Mocks store neither their freshness nor their missed subtopics.
  - A missed item can come back the same day.
  - After a wrong answer the learner never sees a true statement of the same rule.
- **Views**: BE and SME (14-day unseen window), Tester (warm mocks do not inflate skill; the harm is in booking), SME (pedagogy of the card), PO (ruling).
- **Decision**:
  - **Draw**:
    - Items answered in the last 3 days go last, then the least recently seen; never-seen items come first.
    - The quota and figure rules stay (D-32).
    - The 14-day window is a simulator variant only.
  - **Mock rows**:
    - `TestRow.fresh` is true when at least 0.7 of the 30 items were not answered in the 14 days before.
    - `TestRow.missedSubs` holds the subtopics of the wrong and blank items.
    - Rows without the fields count as fresh.
    - In v0.6 nothing uses `fresh` for booking. That is ruling #9 and needs its own entry amending D-05, owned by the SME.
  - **Same day**: a missed qid is not offered again that day, in top-ups or reviews. `ItemState.lastWrongDay` makes sure a right answer on the miss day earns no closing credit. D-06 closing is otherwise unchanged (SME veto in the ruling).
  - **True statement on the same rule**:
    - Practice only, after a wrong answer.
    - It is a VERO sibling on the same subtopic, from the v1 bank, unseen first.
    - It is shown under the Why as "True, on the same rule" / "Vera, sulla stessa regola" (SME to confirm), with the statement in Italian.
    - It is a reading, not a question. It writes no answer event, so replay is unchanged.
    - It is left out of that day's plan, and the mock draw treats it as seen that day.
    - It never appears in the check, a mock or the Debrief.
    - **Amended by D-60**: the sibling must be on the same rule (same figure, or a shared content word), and it is never an open mistake or a reading of the last 14 days. With none left there is no card; nothing falls back in.
- **Why**: these are the ruling's mock-hygiene and error-review points that change no gate limit. Booking stays on D-05 until the SME's own entry.

### D-57 Sibling error review and its ship gate (ruling #4, with #11 and #12 as needed)
- **Issue**: after a mock, "Practise these N" asks the same sentences again. The ruling replaces this with sibling questions on the same rule, but only if the simulator shows a gain (Tester veto). The judgement needs measures that can fail.
- **Views**:
  - BE: mode `'w'`.
  - SME: `'s'` or `'w'`, as long as it is stated; closing unchanged.
  - Tester: the ablation must beat seed noise, with controls that show it can say no.
  - PO: ruling.
- **Decision**:
  - **Design**: as in `docs/stories/v0.6.md` E6.
    - For each wrong subtopic, the rule card, then 3 siblings from the bank: not answered in the last 3 days, unseen first, at least one with the opposite answer. Fallback to the chapter under 4 items.
    - At most 5 subtopics or about 12 minutes. Subtopics missed in 2 of the last 5 mocks come first.
    - The same step comes after practice with errors.
    - Mode `'w'`: the subtopic is updated, the level is not.
    - Exempt from `dedupeTopics` and `mergeBlocks`.
    - A new reason code `errors` joins D-32's closed list, with the sentence "Same rules as your mistakes, new questions." / "Stesse regole degli errori, domande nuove."
  - **Flag**: `TUNE.errSiblings`. Off means today's re-ask.
  - **Tooling**:
    - The simulator runs the error-review step in both arms, and `--ablate errSiblings` runs paired arms (same learners, seeds and minutes).
    - New report-only columns: within-learner AUC, calibration slope, `eceFirst`, and signed E bias on days 10, 20 and 30.
    - Controls: running accuracy fails AUC 0.65; a random planner loses on true E; a sham-sibling arm (siblings from a random other chapter) shows no gain.
    - `buildPlan` invariants and D-06 closing tests.
    - None of the new columns blocks a release. Their limits become blocking only through a later entry, after they are measured on bases 1000 and 5000.
  - **Ship gate**:
    - Tuned on bases 1000 and 5000.
    - Judged once on held-out base **2,000,000**, named here and never run before: 6 gate personas × 50 learners, 30 days, paired.
    - `errSiblings` ships on only if every row holds:

    | Row | Limit |
    |---|---|
    | Mean paired difference in true E at day 30, on minus off | below 0, with the top of its 95% bootstrap interval (2,000 resamples over learners) below 0 |
    | Personas significantly worse (95% interval of the paired difference entirely above 0) | 0 of 6 |
    | All existing release gate rows (TEST-PLAN section 5, D-49) with it on | pass |
    | `eceFirst`, on minus off | at most +0.01 |
    | Within-learner AUC, on minus off | at least −0.01 |
    | Calibration slope with it on | in 0.8–1.2, or no farther from 1 than off |
    | Sham-sibling arm, same base | no gain (its interval reaches 0 or above); otherwise the gate is void and the Tester investigates |

  - **If the gate fails**:
    - The code merges with the flag off.
    - The table goes into the report.
    - The item is revisited in v0.9 with the combined re-tune (#15 to #17), on a new held-out base named before the run.
  - **Gates**: no existing gate row or `LIMITS` value changes.
  - **Acceptance**:
    - The Tester accepts the ship gate as the ruling's own condition. The SME accepts mode `'w'` and the unchanged D-06 closing.
    - Both confirm the numbers of this entry in the next test report. Until then it is provisional, and `errSiblings` stays off.
- **Why**: the change is plausible from A's data (most mock errors come from items never missed before). It still touches selection and the skill update, so it ships only when a paired run on a fresh base shows that it lowers true E and leaves calibration intact.

### D-58 v0.6 Track E: gate re-run bases and the sibling error review verdict (D-49, D-55, D-56, D-57)
- **Issue**: Track E changes what the simulator plans and asks: the unseen-first mock draw (D-56), no same-day re-ask (D-56), the re-ask of a mock's missed statements as the simulated learner's step after every mock (D-57: the error-review step runs in both arms), and the paired error-review ablation. D-49 asks for a gate re-run on the tuning seeds and a held-out base whenever the gate numbers can move.
- **Decision**:
  - **Held-out base for the v0.6 gate re-run: 3,000,000**, named here before the run and never run before. The re-run also covers bases 1000 and 5000 (tuning) and 1,000,000 (wave 4), full sets, 50 learners per persona.
  - The D-57 ablation is judged once on base 2,000,000, as D-57 names it.
  - No gate row or `LIMITS` value changes.
  - **Finding on the first re-run, and what is held**: with the simulated learner taking the re-ask after every mock (the error-review step of D-57, off arm), base 1,000,000 fails two blocking goal-set rows: 3 of 1511 unreachable dates shown on track, and 929 of 932 clear cases not shown on track (all 3 reads from one fastForgetter learner who never gets ready, read on day 35). Bases 1000, 5000 and 3,000,000 pass every blocking row. Run per commit on the 1,000,000 goal set, the D-55 and D-56 changes pass (0 of 1513); the step itself moves the row. So the step is held out of the release gate runs: `TUNE.errStep` (simulator only) is off there, as in D-49, and on in both arms of the D-57 ablation. The app is unchanged: its re-ask after a mock is the one the learner already has. The numbers go to the PO, the Tester and the SME: the gates may be optimistic for learners who take the re-ask.
  - **Base 4,000,000** is named here, before the run, as the held-out base for the final configuration, because 3,000,000 was read before the step was held out.
  - **Second finding, and what is held**: with the step out, base 5000 fails the blocking row "cohort goal cases: unreachable shown reachable", 1 of 287 (bases 1000, 1,000,000 and 4,000,000 pass every blocking row). Run per commit on the base 5000 gate set: before the D-56 draw 0 of 286, with it 1 of 287, and the same-day rule changes nothing. So the unseen-first mock draw is held: `TUNE.unseenDraw` is off, and the plan's mock and the free mock use the plain random draw (D-32). `TestRow.fresh` and `missedSubs` are still stored, and the same-day rule and the "true on the same rule" card ship. The draw comes back with the SME's booking entry (ruling #9) or the v0.9 re-tune, on a new held-out base.
  - **Base 6,000,000** is named here, before the run, as the held-out base for this final configuration, because 4,000,000 was read with the draw on.
- **Results, final configuration** (draw held, step out; 50 learners per persona, all sets, 30 days; goal set 30 per persona):

  | Base | True E engine vs port | ECE | E MAE d10-30 | "Not reachable" precision / recall | Clear shown "not reachable" / with finite hours | Tight share | Book: true pass | Blocking rows |
  |---|---|---|---|---|---|---|---|---|
  | 1000 | 4.902 vs 5.290 | 0.0144 | 0.503 | 0.764 / 0.727 | 0.774 / 0.964 | 0.407 | 0.970 | all pass (timing 603 ms with other jobs on the machine; 282 ms alone with `STRESS_STRICT=1`) |
  | 5000 | 4.794 vs 5.178 | 0.0140 | 0.523 | 0.744 / 0.729 | 0.768 / 0.984 | 0.403 | 0.966 | all pass |
  | 1,000,000 | 4.881 vs 5.260 | 0.0156 | 0.526 | 0.747 / 0.733 | 0.764 / 0.981 | 0.398 | 0.966 | all pass |
  | 6,000,000 (held out) | 4.871 vs 5.245 | 0.0145 | 0.510 | 0.758 / 0.737 | 0.789 / 0.970 | 0.404 | 0.966 | all pass |

  Base 1000 gives the same gate numbers as before Track E. Report-only (D-57): within-learner AUC 0.670 to 0.674 against 0.532 to 0.535 for running accuracy, calibration slope 1.222 to 1.257, `eceFirst` 0.0081 to 0.0105.
- **`errSiblings` verdict: stays off.**
  - Tuning (paired, 300 learners per base). As designed, after mocks and after practice with errors: on − off +0.040 (+0.034 to +0.046) on 1000 and +0.048 (+0.041 to +0.055) on 5000, all 6 personas worse on both. After mocks only (`errPractice` off): −0.014 (−0.020 to −0.008) on 1000, −0.003 (−0.009 to +0.003) on 5000. The judged run used the mock-only variant.
  - Judged on base 2,000,000 (mock-only, paired, 300 learners, run once, with the D-56 draw still on):

    | Row | Value | Result |
    |---|---|---|
    | Mean paired difference in day-30 true E, on − off | −0.012 (−0.019 to −0.005) | pass |
    | Personas significantly worse | 0 of 6 | pass |
    | `eceFirst`, on − off | +0.0009 (0.0083 vs 0.0075) | pass |
    | Within-learner AUC, on − off | +0.0117 (0.6700 vs 0.6583) | pass |
    | Calibration slope with it on | 1.241 (off 0.993) | **fail** |
    | Sham arm, sham − off | −0.005 (−0.012 to +0.002) | pass |
    | Release gate rows with it on | not run, the slope row already fails | — |

  - The gate fails on the slope row, and the gain is small (0.012 of about 5 errors) and does not hold on base 5000. The code merges with `errSiblings` off; the app keeps the re-ask. Revisited in v0.9 (#15 to #17) on a new held-out base.
  - For the Tester: without the re-ask the engine's slope is about 1.25 on every base (table above). The off arm's slope near 1 comes from the re-asked answers, so the slope row as written compares against that. A later entry may want the slope row measured without review modes.
- **Acceptance**: the Tester and the SME confirm these numbers, the two holds and the verdict in the next test report. Until then the entry is provisional; both flags stay off either way.
- **Why**: D-55 and D-56 say that a part which moves a blocking row is held and its numbers are reported. Each hold was found by a run per commit, and each final number comes from a held-out base named before its run.

### D-59 v0.6 review round 1 fixes (S0, W3 and W5 on main, the frozen-origin test, the release plan)
- **Issue**: round 1 (`w5-r1-qa.md` B1 to B5, `w5-r1-ux.md` B1) found the Windows half of v0.6 missing from `main`: no `src/platform/`, `INSTALLER_URL` still on `/releases/latest`, no update notice, no "Check for updates", no updater strings, no `tauri-conf.test.ts`. A tag would fail `windows-smoke` W3.3 and both update jobs on purpose and lose that version number. The release plan also skipped both the rehearsal and the proof on the tag after a failed `v0.6.0`.
- **Views**: Tester (B1 to B5, R1), UX (B1), SME (`w5-r1-sme.md` m4: confirms the S0, W3 and W5 strings once they exist). FE and BE fixed it in one pass across both tracks; the PO allows the one-off breach of the D-53 file split, because S0 was the missing seam and nobody else had open work on these files.
- **Decision**:
  - **S0 seam**: `src/platform/windows.ts` holds `REPO_URL`, `ISSUES_URL`, `INSTALLER_URL`, `isWindowsApp`, `APP_VERSION`, `windowsInstallerPublished` and `openExternal`; `api.ts` re-exports them. `api.ts` gains the seam the updater needs: `whenReady`, `kvGet` / `kvSet`, `localDay`, `daysApart`, `inLiveSession` (the route is the check, a session or the mock) and `closeForUpdate` (pending answer writes land, the database closes, and a function opens it again). `TodayExtras.noticeDay` is false on day one.
  - **W3 updater** (`src/platform/updater.ts`), filling the S0 API:
    - Launch check after the store is ready, then an hourly look whether the local day changed. One check a day (`updateCheckedOn`, written on every attempt, so an offline launch also counts). During a session the check waits and runs on the first route change out of it.
    - Every check failure is `offline`, silent at launch. `updateFound` keeps the found version, so a relaunch the same day still offers it without a new request; "Update" then asks for it.
    - "Update": download (the signature is checked here, so a forged file fails before anything closes), then `closeForUpdate`, then install (NSIS passive), then relaunch. On a failure after the close the database is opened again; the state is `failed`.
    - The plugins load only through `import()` behind `isWindowsApp()`: they are not in the web bundle's initial chunk.
  - **Today** (D-29 order goal → update → backup → install): `UpdateNotice` under the route when an update is ready, on a notice day, with no hint open and no goal card. "Not now" (`updateNotNow`) hides it for 7 days and empties the slot for this visit.
  - **About** in the Windows app starts with an "Updates" card: "Version X", one outlined button ("Check for updates", or "Update" once a version is found or after a failed install) and one status line. Added keys beyond S0's nine, for UX and the SME to confirm in round 2: `update.checking` ("Checking…" / "Controllo in corso…"), `settings.about.updates` and `settings.help.updates` ("Updates" / "Aggiornamenti"), `settings.help.updatesBody` (the Help Updates line).
  - **W5**: `INSTALLER_URL` is `…/releases/latest/download/ViaLibera-setup.exe`. Help's numbered steps already show from 0.6.0 (`windowsInstallerPublished()`); round 1 saw none because it captured a 0.5.1 build. Help gains the Updates line on the web (under the steps) and as its own card in the Windows app.
  - **W2.9, B4**: `src/platform/tauri-conf.test.ts` fails if the identifier changes, if any window sets `useHttpsScheme`, if the frontend is not the bundled `dist/` (the origin), if the Rust side builds its own WebView, if the CSP changes (W3 acceptance 4) or if the updater endpoint changes. PR CI runs `npx vitest run src/platform` (new step in `pr.yml`), so this runs before any tag. The red runs are in `docs/test-reports/v0.6-r1-fixes.md`.
  - **Release plan, B5**: the rules move to `.github/scripts/release-plan.mjs`, read by `meta` from `gh release list` (published = not a draft, not a pre-release):
    - `update-rehearsal` runs on every `-rc` tag, and on every Windows tag while no published release of its `major.minor` exists. A failed `v0.6.0` therefore leaves `v0.6.1` with the rehearsal.
    - `update-proof` runs on the first non-rc tag after the first published release of the minor (exactly one published release of the minor, older than the tag), from that release. A tag that fails before `publish` is fixed forward and the next patch proves again. After a second published release of the minor the proof needs `VL_UPDATE_PROOF`, as D-54 says.
    - Both simulations the Tester asked for ("0.6.0 failed, then 0.6.1" and "0.6.0 published, then 0.6.1") and the other cases are unit tests in `src/platform/release-plan.test.ts`.
    - This amends D-54's "rehearsal on v0.6.0 and on `-rc` tags" and "proof on v0.6.1".
  - **R1, taken (PO)**: the first Windows tag is `v0.6.0-rc.1`, from a green `main` once round 2 passes. It rehearses, stays a pre-release (never `latest`, no Pages) and spends no public version number. `v0.6.0` follows when the Tester records GO on the rc run. This is within D-26 (Windows only on tags from v0.6.0). The release commit sets the version fields to `0.6.0-rc.1`.
  - **Not changed**: no gate row, `LIMITS` value or D-49 rule. The majors of round 1 (qa M1 to M10, ux M1 to M4) stay open with their owners for round 2. M1 is now testable: the W2.6 relaunch can clear `updateCheckedOn` and read it back. Added by D-60 (SME round 2 M2): SME round 1 M1 and M2 (the same-rule card) were open for the v0.6.0 tag too; SME round 1 M3 and M4 (rule card title, opposite sibling always first) are conditions for turning on `TUNE.errSiblings` in v0.9, with the SME's subtopic-to-note mapping in `content/lang/it/notes.json`.
- **Acceptance**: `npm test` and the full local e2e pass, `tests/e2e/windows-app.spec.ts` covers the screens UX B1 names (Today notice with and without the goal card and on day one, "Not now", every About line including "The update did not finish", Help in both builds) at 1280×800, 1024×640 and 390×844 in IT and EN (`VL_CAPTURE=<dir>`). The Tester confirms B1 to B5 closed and UX and the SME confirm the strings in round 2. Until then the entry is provisional.
- **Why**: the stories make S0 the first PR; without it no Windows tag can pass. The plan rule follows the Tester's failure case: the rehearsal guards the first release of a minor, whatever its patch number.

### D-60 v0.6 review round 2 fixes (same-rule card, update retry and helper, W2 checks that test something, PO docs)
- **Issue**: round 2 (`w5-r2-qa.md`, `w5-r2-sme.md`, `w5-r2-ux.md`) held `v0.6.0-rc.1` and `v0.6.0`:
  - SME B1, B2 (round 1 M1, M2): the same-rule card drew any VERO statement of the subtopic (14% of figureless pairs share no content word), and its fallback could show the answer to an open mistake or a reading of the last 14 days.
  - Tester B1: after the rehearsal's negative step About shows only "Update", so the positive step's "Check for updates" could never be pressed; and `installUpdate` kept the failed update handle, so a retry reused the first manifest's signature.
  - Tester B2: in `update-proof` the fresh install's launch check already finds the new release, so the same press fails there too. The fix must be in the v0.6.0 tag, because the published 0.6.0 is the "from" side of every first update.
  - Tester M1 to M4 (round 1, still gating): W2.6 made no check, W2.7 missed every boot, W2.5's fallback rule could not be measured, and `docs/WINDOWS.md` claimed tests that do not exist. M10: no TEST-PLAN rows for the Windows steps, stale TEST-PLAN and README lines, no RELEASE-NOTES.
- **Views**: SME (veto on the card; way out 1 or 2, PO's choice), Tester (veto on B1, B2, M1 to M4; asks M11 and M13 in the same change), UX (no blocker; agrees with the SME; N1, N2 and M1 to M4 before `v0.6.0`). FE and BE fixed it in one pass; the PO takes the SME's way out 1 (fix, no flag).
- **Decision**:
  - **Same-rule card** (`src/model/sameRule.ts`, called from `api.ts` `sameRuleFor`):
    - Left out first: the missed statement, this session and today's plan, every open mistake (tracked, not closed) and every reading shown in the last 14 days. Nothing falls back in.
    - Of the rest a sibling qualifies when it shows the same figure, or shares at least one content word with the missed statement. Content words are 5-letter stems of words of 4+ letters (`stems()` of the rule notes), less Italian function words, the bank's set phrases ("Il segnale raffigurato", "Chi guida un veicolo", "Salvo diversa…") and the words of the subtopic's own name, which every sibling has.
    - Ranked: same figure, then most shared words, then never answered; ties at random. None qualifies: no card.
    - On the current bank, with no history, 3,320 of 3,485 checked FALSO statements still get a card (1,295 of 1,452 without a figure; 2,025 of 2,026 with one).
    - Tests: `tests/model/sameRule.test.ts` (both round 1 examples: the 60 km/h miss never gets the crosswind statement and gets the speed-limit one; the horn miss gets no card; same figure first; every card over the bank shares the figure or a word; every sibling an open mistake gives no card; an open, shown or busy sibling is never replaced by an unrelated one) and a facade test in `tests/ui/sameRule.test.ts` (a card is never an open mistake).
    - The heading "True, on the same rule" / "Vera, sulla stessa regola" stays, for the SME to confirm after re-running the pairing check.
  - **Updater, in the v0.6.0 tag** (`src/platform/updater.ts`):
    - A failed "Update" forgets the update handle. The next "Update" asks the endpoint again, so a retry never reuses a failed file or signature. Unit tests: a bad signature then the right one, "Update" twice, installs the second; a failed install then nothing on offer ends in "none".
    - A version found earlier the same day is offered again only when newer than this build (`isNewer`, a pre-release before its release; Tester M13).
  - **About helper** (`tests/windows/about.ts`, shared by the Windows specs and `tests/e2e/windows-app.spec.ts`): it reads the state About is in. With "Update" shown it returns that line and presses nothing; otherwise it waits out a running check and presses "Check for updates".
    - The rehearsal's and the proof's positive step start the app again first, as a learner's next launch. About then offers the update from `updateFound` and "Update" asks the endpoint.
    - The seed step stores what About shows after the launch check in `state.json`; both summaries print it.
    - New e2e over the stand-in bridge: a bad signature, then the right one, in one session and again after a restart, with the bridge's call log (check, download and install with their handles); and the M13 case.
  - **W2 steps that test something**:
    - W2.6: the step clears `updateCheckedOn` and loads the app again with the firewall rule on. It then asserts the day is stored again and About says "Could not check. Are you online?", and only then that Today shows no notice and no alert (M1).
    - Every `attach()` loads the page again once the request log is on, so every start's boot is in the W2.7 log (M2). Requests between two steps are not, and `WINDOWS.md` says so.
    - W2.5 runs with `--repeat-each 5`; the summary gives the pass count, and 2 failures in 5 meet the D-08 fallback (M3).
    - W3.3 asks the endpoint first: on HTTP 200 it needs "You have the latest version.", otherwise it accepts only "Could not check" and the summary says the real endpoint is not testable before the first release. `WINDOWS.md` "Known risks" names the gap (M11).
    - `tauri-conf.test.ts` checks the window sizes 1100×680 and 1024×640 minimum. `WINDOWS.md` marks the exact start size and the front window as not tested, says "No study data is sent anywhere", and gives the W2.6 and W2.7 lines their real tests, in EN and IT (M4).
  - **PO docs (M10)**: TEST-PLAN section 2 gains one row per Windows step name of `release.yml`, and its strategy, tag-run and report lines follow D-54 and D-59 (EN and IT). README and README.it link the stable installer. `docs/RELEASE-NOTES.md` exists, with the v0.6.0 Windows app and same-rule lines.
  - **Strings** (SME round 2 M1, m1): Italian Help step 2 names the warning «Windows ha protetto il PC», as Windows does; the Help Updates line quotes «Cerca aggiornamenti». The Tester still confirms the SmartScreen title on an Italian Windows before `v0.6.0`.
  - **UI-SPEC** 5.6 (EN, IT) describes the same-rule card and its no-card case; 5.12 says "Update" after a failure asks again, and when a stored find is offered.
  - **Not changed**: no gate row, `LIMITS` value, D-49 rule or stored format; the kv keys are the same. On the web the only change a learner sees is fewer, better-matched same-rule cards.
  - **Still open, with owners**: SME re-runs the pairing check and confirms the D-56 heading. Tester round 2 M5 to M9 (DEF-45 to DEF-49) and M12 (BE, PO records). UX N1 (focus in the update controls), N2 (install step numbers), round 1 M1 and M4, and the minors, before `v0.6.0`. SME round 2 M1 (Italian Windows title) on the rc run.
- **Acceptance**: `npm test`, the full local e2e and `tsc -p tests/windows` pass. The Tester confirms B1, B2 and M1 to M4, M10, M11 and M13 closed, and the SME confirms B1 and B2 closed, in round 3. Until then the entry is provisional.
- **Why**: the SME's way out 1 keeps the card that D-56 ships, on the rule it promises. The updater fixes go into 0.6.0 because that build's updater cannot change after it ships. The W2 checks are the Tester's minimum for an rc run worth its number.

### D-61 v0.6 review round 3 fixes, before the `v0.6.0` tag (predicate words, update focus, step numbers, W2.5 rule, proof hashes, tag timings)
- **Issue**: round 3 (`w5-r3-qa.md`, `w5-r3-sme.md`, `w5-r3-ux.md`) gave GO for `v0.6.0-rc.1` and listed what `v0.6.0` still needs: SME M1 (a lone predicate word makes a "same rule" card, about 4% of first cards), UX R1, N1, N2, M1 and M4, Tester M14 (one W2.5 failure in 5 fails the tag, so the "2 in 5" fallback can never apply), M8 (the proof's hash lookup needs a fully green run and an artifact that expires), M15 and M5 (timing-bound unit tests in the tag's `web` job), M7 (the re-ask out of the gates is not in TEST-PLAN), M12, m2 and m3.
- **Views**: SME (veto on the card; gave the rule and the stem list), UX (R1 defers to the SME; N1, N2, M1, M4), Tester (veto; M14 options (a) or (b), M8 prefers the asset). FE and BE fixed it in one pass; the PO allows the one-off crossing of the D-53 file split again, as in D-59, because every remaining item sat on the `v0.6.0` path.
- **Decision**:
  - **Same-rule card** (`src/model/sameRule.ts`, SME M1): `PREDICATE_STEMS` holds the SME's 22 stems (`indic`, `conse`, `vieta`, `dispo`, `oppor`, `bisog`, `occor`, `compo`, `circo`, `effet`, `inten`, `azion`, `usare`, `vuole`, `neces`, `obbli`, `tener`, `prest`, `propr`, `possi`, `perme`, `prese`); `atten`, `veloc`, `massi`, `dista` and `sosta` stay content words. `sameRuleLink`: the same figure; or, with no figure on the missed statement, one shared stem not in the list or two shared stems of any kind; or, with a figure on the missed statement and another or none on the sibling, two shared stems not in the list. "Two of any kind" does not count the collisions `prest` and `propr`: with them counted, the SME's third example ("migliorare le prestazioni del proprio veicolo") still got the insurance forms. On the bank with no history, 3,218 of 3,485 checked FALSO statements keep a first card (2,004 of 2,026 with a figure, 1,214 of 1,459 without; the SME estimated 3,219). Tests: the SME's three examples give no card or one on the rule, "Caso pioggia" still gets a card, the rule's cases, and the bank-wide test asserts `sameRuleLink`. UX R1's extra stems (`marci`, `opera`, `motoc`, `atten`) are not added: the SME keeps `atten`, and the rest is for the SME's pairing re-run.
  - **Update controls** (UX N1 and minor 6): About has one button whose label changes, with `aria-disabled` and never `disabled`, so the focus stays on it in every state. The Today notice's buttons use `aria-disabled` too. After "Not now", and after a retry that finds nothing, focus goes to the Today heading; the retry also announces "You have the latest version." in the live region. `windows-app.spec.ts` asserts the focus (About by keyboard in all four outcomes, Today after "Non ora"); `tests/windows/about.ts` reads `aria-disabled`.
  - **Help steps** (UX N2): `.step` is `display: list-item` with an inner flex `div`, so the three steps show 1, 2, 3. The web Help test asserts the computed `display`.
  - **Card in view at 1024×640** (UX M1): the verdict scroll also takes the same-rule card. It is read in full when the statement can stay in view (D-45 still first); otherwise at least its heading and two lines clear the fade, as long as the verdict line stays below the session bar. In English at Normal text the whole card does not fit with the statement on screen; that is the branch UX allowed. New `fit.spec.ts` test at 1024×640, Normal, English.
  - **Changed answers** (UX M4, SME round 1 m1): two sentences with a plural on each number: "You changed 8 answers. 4 of the changes made a right answer wrong." / "Hai cambiato 8 risposte. 4 volte una risposta giusta è diventata sbagliata.", and "None of the changes made a right answer wrong." / "Nessuna risposta giusta è diventata sbagliata." for 0. UI-SPEC 5.8 gains the line (EN, IT). The SME confirms the Italian in the next review.
  - **W2.5 rule** (Tester M14, option (a)): W2.5 runs after W2.9, so a run that fails after "Delete all progress" cannot take the other W2 steps down. The step fails the job at 2 or more failures in 5 (the D-08 fallback rule is met); 1 failure is a `::warning::`, a summary line and a defect for the Tester. The D-08 reinstall check now exists: "D-08 reinstall, record the answers", "Silent uninstall keeps the data", "D-08 reinstall, install again", "D-08 reinstall, the same answers and plan" (answer count and Today's plan equal), then W2.7. TEST-PLAN rows in EN and IT. First seen on a runner on `v0.6.0`.
  - **Proof hashes** (Tester M8, the asset): `publish` uploads `SHA256SUMS` as a Release asset and checks it back. `update-proof` reads it from the previous release; for a release without it, it looks through that tag's completed runs for the `release-hashes` artifact. This must be in the `v0.6.0` commit, because v0.6.0 is the first "from" side.
  - **Tag timings** (Tester M15, M5): the tag's `web` job runs `npx vitest run --testTimeout=90000` with `VL_TIMING_SCALE=3`; `draw.test.ts` and `stress.test.ts` scale their own timeouts and limit by it. Main CI keeps the plain limits.
  - **Re-ask out of the gates** (Tester M7, DEF-45): TEST-PLAN section 5 notes (EN, IT) that `TUNE.errStep` is off in the release gate runs (D-58) and what that means.
  - **A red proof** (Tester M12): if a tag's `update-proof` is red, the PO sets the repo variable `VL_UPDATE_PROOF=true` the same day, so the next patch proves again although two releases of the minor are then published. No code change; `release-plan.mjs` already reads it.
  - **Version fields** (Tester m2): the release commit sets `package.json`, `package-lock.json` and `src-tauri/Cargo.toml` (no `Cargo.lock` in the repo). Written in TEST-PLAN.
  - **WINDOWS.md** (Tester m3): "the app's own update check blocked by the firewall, and no request outside the app in the request log", and the reinstall check, in EN and IT.
  - **Not changed**: no gate row, `LIMITS` value, D-49 rule, stored format or kv key. On the web a learner sees fewer same-rule cards, the new "changed answers" sentence, numbered install steps and the card scrolled into view.
- **Acceptance**: `npm test`, typecheck, lint, `tsc -p tests/windows`, `check-i18n` and the full local e2e pass. The SME re-runs the pairing check and confirms the D-56 heading and the Italian "changed answers" line; UX confirms N1, N2, M1 and M4; the Tester confirms M14, M8, M15 and records GO for `v0.6.0` on the rc run and this commit. Until then the entry is provisional.
- **Why**: each item was on the Tester's, the SME's or UX's list for `v0.6.0`. The proof hashes and the updater-facing parts must be in v0.6.0 itself, because a published 0.6.0 cannot change.

### D-62 What the Windows rc runs found (rc.1 to rc.9)
- **Issue**: the rc tags are the first runs of the Windows jobs. `v0.6.0-rc.1` (run 51397027995) stopped in `web`: `tests/model/content.test.ts` fails under `VL_RELEASE=1`, and the `@smoke` `network.spec.ts` expected the pre-0.6 "A Windows installer is coming." and a version without a pre-release suffix. `v0.6.0-rc.2` (run 51410488222) stopped in `windows`: `tauri::generate_context!` needs `serde_json` as a direct dependency. `v0.6.0-rc.3` (run 51508997844) built the installer (3,540,863 bytes, `asInvoker`) and stopped at W2.3: current 7-Zip no longer lists `[NSIS].nsi` and the NSIS headers are compressed, so the name `MicrosoftEdgeWebview2Setup` is not visible.
- **Views**: Tester (each is a fault of the test or the build, none of the app on the web), BE, PO. No tag was moved; each fix goes forward with the next rc number.
- **Decision**:
  - The content test pack carries a dated `listCheckedOn`, so the release guard does not answer first. `network.spec.ts` accepts either the "coming" line (before 0.6.0) or the stable installer link (from 0.6.0), and a version with a pre-release suffix.
  - `src-tauri/Cargo.toml` gains `serde` and `serde_json` as direct dependencies.
  - W2.3's tested form of the WebView2 bootstrapper step is now: the name in the script or strings, else the NSISdl download plugin in `$PLUGINSDIR`. In Tauri's NSIS template that plugin is used only by the `downloadBootstrapper` step. The summary says which form passed and prints the 7-Zip version. This changes a test form, not a gate limit.
  - Found: the Rust side is compiled first on a tag (DEF-50). PR CI is Linux only and has no `cargo check`.
  - `v0.6.0-rc.4` (run 51514766801) installed per user (HKCU `DisplayVersion` and ProductVersion `0.6.0-rc.4`: the pre-release version is taken as given, Tester m4) and stopped at W2.4: no CDP port. `v0.6.0-rc.5` (51519959718) showed why with the new launch diagnostics: the app and WebView2 run and show Welcome (screenshot), nothing listens on 9222. The test now also sets WebView2's `AdditionalBrowserArguments` policy key for the exe, on the runner only (`tests/windows/ps/Enable-Cdp.ps1`). On `v0.6.0-rc.6` (51524965764) W2.4, W2.6, W3.3, W2.8 and W2.9 passed on the installed app.
  - `v0.6.0-rc.6` failed W2.5 in all 5 runs: UI Automation does not expose the dialog's "File name" field, and the Open dialog belongs to the WebView2 process, not the app's. `Dialog.ps1` now finds the dialog of either process and types the path as posted `WM_CHAR` messages, then `IDOK`. Tried locally on Windows 11 against the rc.4 build: the Save dialog returned the typed path and the WebView2 Open dialog closed on it. The W2.5 report path is absolute.
  - `v0.6.0-rc.7` (51541506942): the whole `windows-smoke` job passed, W2.5 5 of 5 and the three D-08 reinstall steps included. The rehearsal stopped at the seed: About is read before the first run is done, and a fresh install shows Welcome. The spec now seeds first.
  - `v0.6.0-rc.8` (51548623557): seed passed, the negative control read "Could not check". The local update server had logged no request: the runner ends a process started in a step when that step ends. Each rehearsal step now starts it again when it does not answer (`tests/windows/ps/Ensure-Serve.ps1`), and a phase that is not offered the update records the updater's own error.
  - `v0.6.0-rc.9` (51556408268): every job green. Rehearsal `0.6.0-rc.9` to `0.6.1-rc.9` on the local endpoint: seed 50, negative control "The update did not finish" with the data unchanged, update installed per user with the same 50 answers and Progress. Published as a pre-release (never `latest`); no Pages deploy. This is the candidate for `v0.6.0`.
- **Acceptance**: the next rc run passes the steps these broke; the Tester reads the rest of TEST-PLAN section 2 on it.
- **Why**: the rc numbers exist to find these without spending a public version number (D-59).

### D-63 `v0.6.1` is the update-proof patch: release notes and version only
- **Issue**: `v0.6.0` is published (run 51565801126, every job green, `releases/latest`). The v0.6 milestone needs the real update proof (W4b, D-54, D-59) on the first patch after it. No defect in the app has been found on `v0.6.0`: the Windows jobs passed, Pages serves 0.6.0, and `@smoke` against the live URL passed 7 of 7 in 2 of 3 runs (one run failed `install.spec.ts` once and passed on its retry, DEF-54).
- **Views**: PO (ship the proof patch now, with nothing that could hide an updater fault behind an app change), Tester (veto; the patch must be built by the same `release.yml` as `v0.6.0`, so a green `update-proof` proves the shipped updater, not a new one), SME (no content change, nothing to rule).
- **Decision**: `v0.6.1` carries only its section of `docs/RELEASE-NOTES.md` and the three version fields. No code, content, workflow or test change. If `update-proof` fails, the fix goes forward as `v0.6.2` (D-54); the plan then proves again from `0.6.0` while it is the only published 0.6 release.
- **Acceptance**: the `v0.6.1` run's `update-proof` job is green, and `docs/test-reports/wave-5-po.md` records its run id, hashes and counts.
- **Why**: the smallest real release; a proof on an unchanged app isolates the updater.

### D-64 `v0.6.1` skipped the update proof; fixed forward in `v0.6.2`
- **Issue**: the `v0.6.1` run (51579248580) was green and published `v0.6.1` as `latest`, but `update-proof` was skipped. The plan was right (`proof=true`, from `0.6.0`; the same plan run locally agrees). The job's `if` had no status function, so GitHub added `success()`, which is false when any ancestor job was skipped: `publish` needs `update-rehearsal`, and the rehearsal is skipped on a proof tag. The job could never run.
- **Views**: Tester (veto; the milestone stays open, D-54), BE (one-line fix, as `publish` and `pages` already do), PO.
- **Decision**:
  - `update-proof` gets `always() &&` in its `if`. No other change to the app, content or tests.
  - `v0.6.2` ships the fix with its release notes and version. `0.6.0` and `0.6.1` are now both published, so the plan proves only with `VL_UPDATE_PROOF=true` (D-54). The PO sets the repo variable for the `v0.6.2` run and removes it after. The proof runs from `0.6.1`, the last published version (D-54). Its app and updater are those of `0.6.0` with only the version changed (D-63), so a pass covers the 0.6.0 updater too.
  - No tag is moved.
- **Acceptance**: the `v0.6.2` run's `update-proof` job is green; `wave-5-po.md` has its evidence.
- **Why**: fix forward (D-54); the smallest change that lets the designed job run.

### D-65 First visit on a phone: "Begin" never waits for the offline cache
- **Issue**: a learner on a phone was stuck on "Preparo le figure…" and asked for a loading bar (Reddit, 24/12/2026). D-31 held "Begin" until the service worker controlled the page. Workbox fills the precache (458 files, 5.0 MB, 414 figures) one request at a time, so the wait is about 458 round trips plus the bytes. Measured on emulated phones (`docs/test-reports/figures-phone.md`): 111 s at 150 ms a request, still 239 of 458 files after 137 s on a slow link, and DEF-44's 70 s on a desktop. One failed request makes the whole install redundant: then nothing more happened, the static line stayed until the 2-minute cap, and Today then said "Ready to use without internet." when it was not.
- **Views**: FE and BE (cause and measurements), UX (a real bar with counts, not a spinner), SME (the Italian lines), Tester (mobile e2e on normal, slow and failing networks), PO.
- **Decision**:
  - "Begin" is enabled at once; the 2-minute cap is gone. Until the worker takes over, the check loads its figures from the network. A figure that fails to load is still swapped for another statement with no event (D-31).
  - Under "Begin", while the app is saved for use without internet: a determinate bar (`role=progressbar`, `aria-valuenow` and `aria-valuemax`, value text "n of N files") and the same count in text. The count is the files in Cache Storage against the files in the sw.js manifest. Files, not figures: the content files come first and take most of a minute on a slow link, so a figure count would sit at 0. The count never goes down. With no total yet the track is empty (never a fill that jumps back) and the text shows the count so far. The bar only changes width (no motion with reduced motion). A status line says "You can begin now: the figures load from the internet."
  - No new file for 30 s (quiz.json alone takes about 18 s at 50 KB/s): "Saving is slow or has stopped. You can begin anyway: the figures load from the internet." Once shown it clears only after two more files, so one large file does not make the line flip back and forth.
  - The install goes redundant (or the worker is gone with none active): the wait ends at once. The bar goes and the line says "We could not save the app for use without internet. You can begin anyway. We will try again the next time you open the app." It promises a retry, not a result: the browser tries again on the next visit and keeps the files it saved.
  - When the worker takes over after the bar showed, the same status line says "Ready to use without internet." for 4 s, then the box goes. The status line is one node that stays mounted, so screen readers hear each change.
  - While the check runs on network figures, the answers wait until the statement's figure has loaded or failed (at most 8 s), so no answer is given to a figure that never showed.
  - Today: "Getting ready to work without internet…" while saving, followed by "120 of 458 files saved." outside the live region; "Ready to use without internet." only when it is true; after a failed install "We could not save the app for use without internet. We will try again the next time you open the app."
  - Before the app mounts, `index.html` shows "Via Libera: caricamento… / loading…", so a slow first visit is not a blank page.
  - Italian: "we" throughout ("Salviamo l'app per usarla anche senza internet: 120 file su 458."), with "anche" so it does not read as if the learner must go offline.
  - The offline journey still waits for a controlling worker before it goes offline.
- **Acceptance**: `src/platform/offline.test.ts`, the Check and Today unit tests and `tests/e2e/figures-load.spec.ts` (Pixel 5 and iPhone 13 emulation in Chromium: normal, slow, one failing figure) pass, with every existing check.
- **Why**: the offline cache never holds a learner, and the bar tells loading from stuck. D-31's unbiased first estimate is kept by the replacement fallback, which only acts on a failed load.
- **Later (BE)**: the precache is sequential; a few parallel requests would cut the first-visit fill several times. One retry in the same visit after a failed install.

## v0.9 engine backlog (24/12/2026)

### D-66 Booking additions and mocks per day (ruling #9, #10; amends D-05)
- **Issue**: D-05's "Book the exam" counts any 3 good mocks, also warm ones (statements seen in the last 14 days) and a run that hides a very bad mock just before it. A learner can also sit mock after mock on one day until three pass. D-56 stores `fresh` and `missedSubs` on each mock and left their use to the SME's own entry.
- **Views**: SME (D-05 owner): fresh mocks, none of the last 5 above 5 errors, and later "no rule missed in 2 of the last 5". PO: the repeated-rule part stays advice on M5 until the simulator shows the 85% gate still holds. Tester: a power curve and a false-ready rate for the old and the new rule. BE: one rule, called by the app's M5 and the simulator (D-55).
- **Decision**:
  - **"Book the exam"** (`goals.bookTheExam`, `BOOK_RULE`): D-05 as before (E ≤ 1.8, top of the range ≤ 3.0, the last 3 full mocks on 3 different days with 2 errors or fewer), and:
    - each of those 3 mocks is fresh (`TestRow.fresh`; a row without the field counts as fresh, D-56);
    - none of the last 5 full mocks has more than 5 errors (`BOOK_MAX_ERRORS`).
  - **Condition (c)**, no rule missed in 2 of the last 5 mocks (`goals.repeatedRules`): advice on Progress when "Book the exam" is the current stop ("Advice before you book: you missed these rules in 2 of your last 5 mocks: …", rule names in Italian), never a condition. `BOOK_RULE.repeat` stays off until a later entry, after the simulator shows the gate row holds with it (the run below reports it).
  - **Mocks per day** (`MOCKS_PER_DAY` = 2, `goals.countedPerDay`): a third mock on one day is scored, charted and debriefed, but it does not count toward M4 or M5. The Debrief says so: "This mock is scored, but it does not count: only the first 2 mocks of a day count toward “Mock-ready” and “Book the exam”." / "Questa simulazione ha il suo risultato, ma non conta: …" (wording as amended by D-78: it names no ordinal, so a 4th or 5th mock is not called "third"). The "an hour apart" and stage gaps of the ruling's mock-gap row amend D-20 and are not in this entry.
  - **Simulator**: each simulated mock carries the `fresh` and `missedSubs` the app would store; the book set reads all three rules (D-05 before, this rule, this rule with (c)) on the same learners and reports, per rule, shown, day, true pass chance and the false-ready share (shown with a true pass chance below 0.85). Report-only rows; the blocking row is still the D-05 gate (true pass ≥ 0.85) on the shipped rule.
  - **Tests**: the D-55 parity test with fresh, missing and stale rows and missed subtopics (4,000 random histories); unit tests for each new part, and a power curve (5 mocks, P(wrong) per statement 0.01 to 0.15): the chance to pass the mock condition falls with the error rate under both rules, and the new rule never passes where D-05 fails.
  - **Copy**: "Next: 3 mocks in a row, on 3 different days, with 2 errors or fewer, and none of your last 5 above 5 errors." (EN, IT). The SME confirms the wording.
- **Why**: a warm mock overstates readiness, and one very bad recent mock is a warning that 3 good ones do not erase. The SME owns D-05; the PO keeps the unmeasured part as advice.
- **Acceptance**: provisional until the SME accepts the rule and its wording and the Tester accepts the gate numbers below (D-67).

### D-67 v0.9 engine backlog: rules step, rule names, milestone checks, weekday dates, mixed blocks (ruling #7, #8, #24, #25, #29; amends D-32, D-33)
- **Issue**: the ruling's v0.9 engine items. A rule missed in mock after mock never gets its own work; the Debrief and Mistakes name only chapters; Progress shows a stop without its numbers; suggested exam dates fall on weekends; a block asks one subtopic after the other.
- **Views**: BE and FE (one pass, one branch), SME (subtopic labels, pedagogy of the rules step), Tester (gate re-run), PO (ruling).
- **Decision**:
  - **#7 Rules missed in 2 of the last 5 mocks** (`goals.repeatedRules` over `TestRow.missedSubs` of the counted mocks):
    - The plan gets a `rules` step (D-33, "Rules for this topic", the chapter of the most repeated rule, when it has rule notes), then one block of at most 10 new statements from at most 3 of those rules (`select.ts` block `repeat`, mode `'w'`, round-robin over the rules, both answers when the rules have them, never answered in the last 3 days, no figure twice).
    - New reason code `repeat` joins D-32's closed list: "Rules you missed in 2 of your last 5 mocks, on new questions." / "Regole sbagliate in 2 delle ultime 5 simulazioni, con domande nuove."
    - New items of those rules are worth ×1.5 in every block (`TUNE.repeatBoost`).
    - Exempt from `dedupeTopics`; a repeated-rules block done today is not planned twice. The plan is rebuilt after a handed-in mock that changes the repeated rules, so the steps come after that mock.
    - Revision "Done" stores the day per chapter (settings key `revised`): it ticks today's rules step, and for the next 3 days neither the step nor the block of that chapter is planned (the ×1.5 stays).
    - `TUNE.repeatRules` turns it off (simulator and tests). The simulator passes the same rules to the plan; its learner never revises, so the block is never held there.
  - **#8 Rule names**: `StatementView.sub` is the bank's Italian subtopic label. The Debrief shows it on each wrong row ("Rule: …", lang `it`; "Topic: …" when the bank has none) and a line with up to 3 rules behind the errors; Mistakes rows show "Rule: …" (the group heading already names the chapter). The SME cleans up the Italian labels; English translations follow, until then the Italian label is shown in both languages.
  - **#24 Milestone checks**: each milestone returns `checks[]` {key, have, need, ok, atMost}, computed with the rule it explains (M5 from `goals.bookFacts`, the same list as `bookTheExam`). Progress shows them under the current stop with a bar (`role="progressbar"`, `aria-valuenow`) and a tick or a cross plus "done" / "not yet" for screen readers. No percent sign (the no-pass-% rule). `src/model/road.ts` is marked legacy.
  - **#25 Weekdays**: the no-date window and `moveTo` move a Saturday or Sunday on to the Monday (`goals.nextWeekday`, UTC days). Only later, so a date that fits still fits; property-tested. The SME confirms whether Saturday sessions exist; until then Saturday counts as weekend.
  - **#29 Mixed order**: the items of a practice block are shuffled across its subtopics, from the plan seed, so the selection and the later blocks are unchanged (`TUNE.mixBlock`). The daily Mixed block (D-32 entry, sim gate) is not in this entry.
  - **`ENGINE_VERSION`** is `v0.9.0`, so the plan is rebuilt on update day (D-21).
  - **Gates**: no gate row or `LIMITS` value changes. #7, #9, #25 and #29 can move gate numbers, so the release gate set is re-run on the tuning bases 1000 and 5000 and on held-out base **9,000,000**, named here before the run and never run before (6 gate personas × 50 learners, all sets, 30 days; goal and book sets 30 per persona). If a blocking row fails, the part that moves it is found by a run per commit and held behind its flag, as in D-58, and a new held-out base is named.
- **Results** (all six items on, D-66 included; 50 learners per persona, all sets, 30 days; goal and book sets 30 per persona; `docs/test-reports/v0.9-engine-backlog.md`):

  | Base | True E engine vs port | ECE | E MAE d10-30 | "Not reachable" precision / recall | Clear shown "not reachable" / with finite hours | Tight share | Book: true pass (shown) | Blocking rows |
  |---|---|---|---|---|---|---|---|---|
  | 1000 | 4.920 vs 5.290 | 0.0139 | 0.531 | 0.750 / 0.704 | 0.757 / 0.961 | 0.419 | 0.971 (41 of 90) | all pass |
  | 5000 | 4.816 vs 5.178 | 0.0143 | 0.503 | 0.748 / 0.741 | 0.781 / 0.962 | 0.388 | 0.969 (35 of 90) | all pass |
  | 9,000,000 (held out, run once) | 4.945 vs 5.307 | 0.0149 | 0.512 | 0.746 / 0.715 | 0.758 / 0.959 | 0.415 | 0.977 (37 of 90) | all pass |

  - Nothing is held. Two blocking rows sit close to their limits on bases 1000 and 9,000,000: recall of "not reachable" (0.704 and 0.715, limit 0.7) and clear cases shown "not reachable" (0.757 and 0.758, limit 0.75). D-58 had 0.727 / 0.737 and 0.774 / 0.789. The Tester decides whether that margin needs a look before the RC.
  - Booking by rule (D-66, report only), D-05 before / ruling #9 / ruling #9 with (c): shown to 42 / 41 / 41 (base 1000), 39 / 35 / 35 (5000), 37 / 37 / 37 (9,000,000) of 90; mean day 35.6 / 39.9 / 40.1, 34.4 / 36.9 / 37.2, 32.7 / 37.7 / 37.8; true pass 0.964 / 0.971 / 0.971, 0.963 / 0.969 / 0.969, 0.970 / 0.977 / 0.977; false ready 0% under all three rules on all three bases. Condition (c) keeps the 0.85 row on these bases, and changes no learner's booking except a later day; a later entry can turn it on (D-66).
  - Report only: within-learner AUC 0.674 / 0.675 / 0.674 (running accuracy 0.537 / 0.536 / 0.537), calibration slope 1.214 / 1.214 / 1.235, `eceFirst` 0.0091 / 0.0081 / 0.0103; mock freshness 0.76 (strong) to 0.90 per persona; the 20,000-answer timing row 78 to 366 ms with other jobs on the machine.
- **Why**: these are the ruling's v0.9 engine rows. Each is small, and each is behind a flag or a test, so one that moves a gate can be held without the others.
- **Acceptance**: provisional until the Tester accepts the gate numbers and the SME accepts the rules step, the rule labels and the weekday rule.

## v0.9 RC fixes (24/12/2026)

### D-68 DEF-07 re-tune for the RC: the on-track test reads a lower bound of the pace, k = 1.2, held-out base 11,000,000 (amends D-49)
- **Issue**: DEF-07 reopened as S1 in `docs/test-reports/v0.9-calibration.md`. On held-out base 7,000,000 three blocking D-49 rows fail: 3 of 1518 unreachable dates shown on track (all `irregular` learners read on day 14), "not reachable" recall 0.6996 (limit 0.7; the tool printed 0.700) and clear cases shown "not reachable" 0.743 (limit 0.75). On the v0.9 engine (D-67) the tuning base 1000 is at 0.704 and 0.757, so the rows sit at their limits.
- **Views**: Tester (G1): no limit moves; any change tuned on 1000 and 5000 only and judged on a new held-out base named here before its run, and 7,000,000 must pass too (9,000,000, read in D-67, does not replace it). BE (G1): the on-track misses come from a noisy 14-day pace two weeks in (a learner who skips more than half the days at random can study most days of the first two weeks), the recall and clear-case misses from k.
- **Decision**:
  - **On-track test, lower bound of the pace** (`goals.paceLow`, `PACE_Z` = 1): the on-track test (D-49 "unchanged" rule) reads the effective minutes minus one standard error of the daily minutes over the same window (skipped days 0), never above the effective minutes, at least 1; before 5 study days it is the setting, as before. The no-date window and `moveTo` use the same test, so a date on or after the window's end is still on track (D-50). The "not reachable" split keeps the plain effective minutes. On the tuning bases a steady learner loses about 10% of the pace in this test, an `irregular` one about 30%; the closest unreachable date to the on-track line moves from 0.54 to 0.38 of it for `irregular` on base 1000; reachable dates shown on track go from 21 to 20 (1000) and 24 to 22 (5000).
  - **k = 1.2** (was 1.3, `NOT_REACHABLE_K`). Chosen on 1000 and 5000 only (offline replay of the goal reads, then the in-repo run below), at the point where the slack of precision, recall and the clear-case row is about equal: precision 0.738 / 0.734, recall 0.742 / 0.777, clear 0.782 / 0.803, finite hours 0.974 / 0.972, tight share 0.378 / 0.348 (replay figures).
  - **Far margin (FAR) unchanged.** U-04 (46 h at 30 minutes a day gives a window of about 9 months, not 3) is answered with a reason, not a looser margin: `GoalStatus.reason` (`studyDays` | `gaps` | `margin`) so the screen can say why in one line. Loosening FAR is an open model task (D-49 follow-up).
  - **The tool**: the D-49 ratio rows print 4 decimals and compare the unrounded value (they already compared unrounded; 0.6996 now shows as 0.6996).
  - **Held-out base 11,000,000**, named here before its run and never run before. The judged run is the full release-gate set with `--strict` on 1000, 5000, 1,000,000, 7,000,000 and 11,000,000 (`node tools/simulate.mjs --n 50 --seed-base <b> --sets gate,guess,stress,bar,goal,book --goal-n 30 --book-n 30 --strict`). Every blocking row must pass on all five. If one fails, nothing changes, DEF-07 stays open and the numbers go to the PO, the Tester and the SME; a further re-tune names another new base.
  - No gate row and no `LIMITS` value changes.
- **Results** (`docs/test-reports/v0.9-calibration-retune.md`, commit `a6e1af9`): every D-49 row passes on 1000, 5000, 1,000,000 and 7,000,000 (7,000,000: 0 of 1519 on track, recall 0.7439, clear 0.7820, precision 0.7362). **Held-out 11,000,000 fails the safety row: 3 of 1519 unreachable dates shown on track** (all `fastForgetter`, read on day 14); its other rows pass (precision 0.7362, recall 0.7571, clear 0.7976). DEF-07 stays an open S1. As decided above nothing more is changed on this base; the next re-tune names another new base. The timing row failed on all five bases under machine load (load 40 to 55); it is re-run alone.
- **Acceptance**: Tester (G1): accepts the method and the base, provisional on the five-base run. SME: to accept (the states and their wording are unchanged; more dates move from tight to not reachable). PO informed.
- **Why**: the safety row failed on learners whose pace the app had over-read; the fix makes the on-track test more careful exactly where the pace is uncertain and costs steady learners little. k is moved, not the limits, and the judgement is on bases the tuning never saw.

### D-69 Compact mock timer below 560 px of height (D-a; amends UI-SPEC 4 "bar not pinned")
- **Issue**: UI-SPEC 4 pins the session bar, answer buttons, dot grid and Next only in windows at least 560px high; below that the page scrolls normally. In a mock this hides the clock as soon as the learner scrolls to a long statement or a figure, in the one screen where time is the rule (20 minutes, D-34). Raised in the v0.9 RC fix list (Mock, G4).
- **Decision**:
  - Below 560px of height (and at 200% zoom), the mock keeps **one compact timer line** pinned at the top of the column: the time left only ("12:34", the same text and `aria` name as the full bar, its minute announcements unchanged), at most one line of the current text size plus 8px padding. Nothing else is pinned: statement, figure, buttons and dot grid scroll as before, and nothing is clipped or covered.
  - At 560px and above the full session bar is unchanged.
  - The compact line uses no colour of its own; the last 2 minutes keep the full bar's warning text, not colour alone.
  - Practice, review and the check are unchanged (no clock there).
- **Owners**: FE builds it (G4, Mock), UX updates UI-SPEC 4 and 5.7 in the same branch, before/after captures at 1024×520, 1280×500 and 200% zoom. The Tester checks it in the a11y pass.
- **Acceptance**: PO (ruling), UX (layout), Tester (a11y, no new blocker). SME: not concerned.
- **Why**: the exam's own rule is visible time; a pinned single line costs about 32px and keeps the "nothing is covered" rule of UI-SPEC 4 for every other part of the screen.

### D-70 V, F and N while focus is on the statement; the practice tab order as built (D-b; amends UI-SPEC 11)
- **Issue**: UI-SPEC 11 says the V/F/N keys work only while focus is inside the answer group and gives the tab order VERO → FALSO → I don't know → Pause. In the check, focus moves to the new statement heading (UI-SPEC 11), so a keyboard learner must press Tab before every answer key; raised by the keyboard-only persona run (v0.9 RC fix list). The tab order the app ships in practice differs from the spec's list in places; the spec, not the app, is out of date.
- **Decision**:
  - The V and F keys (and N in the check) also work while focus is on the statement (its heading or text block, the element focus moves to). They still do nothing anywhere else on the page, never in a text field, and the Settings switch "Keyboard shortcuts" still turns them all off. No global Enter key.
  - The practice tab order stays as built. UI-SPEC 11 is updated to list the order the app has (FE writes it down from the build, the keyboard-only persona run confirms it); no code change to the order.
  - Help's key list adds "also while the statement has focus".
- **Owners**: FE (G3/G4) for the key handler and Help text (IT and EN via t()), UX for UI-SPEC 11, Tester for the keyboard e2e spec.
- **Acceptance**: PO (ruling), UX, Tester. SME: not concerned.
- **Why**: focus already lands on the statement by design; making the keys work there removes a dead key press per statement without a global shortcut.

### D-71 One goal state, "first estimate", held for the day, and a cap on "Study N minutes" (D-c; amends D-09, D-41, D-49, D-50)
- **Issue**: the v0.9 persona round (5 personas) found Result and Progress giving different verdicts for the same learner on the same day, a verdict that improved after a worse practice block or a failed mock (the estimate was recomputed on every answer, with a seed that changed with each answer), a no-date "earliest" day before a date later shown tight, suggested minutes far above the learner's own, and day-one weak topics named on a small share of wrong answers.
- **Decision** (BE in `src/app/api.ts` and `src/model/engine/goals.ts`; screens render, G3 and G5):
  - **One verdict** (`goalVerdict`): Result, Progress, Today and the goal card read one facade function with the same inputs. The check day and mocks count toward study days the same way everywhere (`studyDays` over the engine's days).
  - **Held for the day**: the hours and the expected errors behind the goal are computed at the first read of a day (and again when the check state changes) and held until the day rolls; a restore clears the hold. Doing worse can never improve the verdict on the same day. A failed mock never moves a date earlier: at the next day roll the hours are not below the held ones. Changing the exam date or the minutes still applies at once.
  - **No earliest day before a passed mock**: until a mock has 3 errors or fewer the no-date window gives its end only ("ready by about …"; the facade sets `lo` to `hi`, `earliest: false`).
  - **"First estimate"**: on the first day with answers the goal carries `firstEstimate: true`; Result and Progress label it (EN "First estimate" / IT "Prima stima", G3 and G5 own the strings via t()).
  - **"Study N minutes a day"** is offered only when N is at most the learner's own minutes + 30 (`ADD_CAP`) and at most 120 (D-09). "Ask to move your exam" is always there, so a card never has zero options.
  - **Reason line** (U-04, D-68): `reasonKey` `studyDays` | `gaps` | `margin` for a one-line reason; the strings are the SME's.
  - **Weak topics** (U-11, PO proposal): a topic is weak only with at least 3 answers, 2 wrong and at least a third of them wrong (`isWeak`). Result's "Likely weak so far" and Progress's "weakest first" use one ranking (`rankTopics`: wrong share, then the engine's chapter rank, then exam weight); the day-one plan follows the Result's order (D-41).
- **Acceptance**: PO (ruling, the +30 cap and the 1/3 share are PO proposals). SME: to accept the cap, the 1/3 share, the "first estimate" label and the hidden earliest day (content veto). Tester: accepts the facade tests (`tests/ui/rcFacade.test.ts`), including "Result, then practice 3 of 10, then a failed mock: the same or a worse state".
- **Why**: one learner, one day, one answer to "will I be ready?". An estimate that wobbles with every answer, or gets better after a failed mock, is not honest (D-09), and an option nobody can keep is not an option.

## v0.7 design (24/12/2026)

### D-72 Stats page as a Progress sub-tab (amends UI-SPEC 3, 5.10, 9)
- **Issue**: learners cannot see why the plan picks what it picks, or whether the app's guess about them is right. The parent app has a Stats tab for this; Via Libera has none.
- **Views**: UX (design, place), SME (wording, honesty, the pass-chance exception), BE (what the facade can give or derive on device), PO (navigation). Story: `docs/stories/stats-and-back.md`.
- **Decision**:
  - A Stats page as the second sub-tab of Progress (**Progress | Stats** / **Progressi | Statistiche**, `#/progress/stats`), not a 5th main tab: the four tabs are the daily loop, a 5th costs width at 1024px, and the sub-tab is a pattern learners know from Mistakes | Words.
  - Eight cards (story section 4): today's expected errors with its range over time and mocks on the same chart; practice per day and week; per chapter and per rule likely right of 10 with a range and a how-sure word; mistakes and reviews; mocks; how today's plan was picked; expected against actual right answers after 300 answers; what the numbers cannot see.
  - The numbers of the day are the held values of D-71, so Stats never disagrees with Progress or Today.
  - Pass chance is shown on Stats only, as "about n of 10 mocks" with a range; never a percentage or a headline (exception to UI-SPEC 9).
  - BE adds `getStats()` (appended to `api.ts`), per-chapter and pass ranges from the existing 200 samples, a rule-level helper, a prediction hook in replay (each guess made before its answer), and a daily snapshot under the settings key `statsDaily` (at most 365 days, in backups). No new dependency; `getStats()` under 100 ms at 20,000 events.
- **Acceptance**: provisional. SME: the pass-chance exception, the honesty lines, the IT strings (content veto). PO: the place in navigation. Tester: the seeds and budgets of the story.
- **Why**: a learner who can check the app trusts it for the right reasons; the uncertainty is said out loud, in words, not hidden in one number.

### D-73 Back from Setup and from the Check's start card (amends UI-SPEC 5.1 to 5.3, `guard`)
- **Issue**: after picking a language, a learner cannot go back to change it (persona round, 24/12/2026).
- **Views**: UX, FE, PO. The brief asked for Back to the language choice on both screens.
- **Decision**:
  - Setup gets "Back" / "Indietro" to Welcome. What was entered is kept as a draft (`setupDraft`, written on every change), so the link and the browser's Back behave the same.
  - The Check's start card, before "Begin" only, gets "Back" to Setup (one step back, not straight to the language; PO to confirm). After "Begin" the check is open and Back is gone; language stays changeable in Settings.
  - `guard` allows Welcome and Setup while `checkState` is `none`. Welcome marks the current language with "Current" / "Attuale"; a different language re-loads its help pack and the interface before Setup opens.
- **Acceptance**: PO (one step back on the Check). Tester: the e2e IT → EN → IT switch and the guard unit test of the story.
- **Why**: a choice that cannot be undone on the first screen is the first thing a new learner hits.

### D-74 Stats build notes (D-72 as built on `w7/stats`)
- **Issue**: D-72 left some choices to the build; this records them so the merge and the sign-offs see them.
- **Decision** (FE and BE):
  - **Files**: the facade is a new `src/app/stats.ts` (`getStats()`) over the Today, Mistakes and Progress views plus one appended `statsSource()` in `api.ts`; types in `src/app/statsView.ts`; pure builders in `src/model/stats.ts`; the screen is `Stats.tsx`, `StatsCharts.tsx` (hand-drawn SVG) and its own lazy chunk (about 25 kB, 8 kB gzip). `api.ts` also gets the guess ring in `engState()` and the snapshot write in `derived()`.
  - **Range of the day**: "Most likely between {lo} and {hi}" is the Result's range (10th to 90th percentile of the error count), so Stats and Result show the same three numbers. The band of the chart stores the same range each day.
  - **`statsDaily`** is a map keyed by day, not a list: settings maps merge key by key, so a restore merges the copy's days with this device's. Oldest days beyond 365 are removed with null.
  - **Per rule**: chance right at the mean of the rule's items, skill only (item memory left out), floored at 0.5 as in E; the range uses the spread of the overall, chapter and rule skill together.
  - **Guess groups**: by the guess rounded out of 10 (not cut down), so a group's name and its mean guess agree.
  - **Mistakes card**: the line on how a mistake closes is left out: the Mistakes screen has no such text yet (SME owns the wording, D-56).
  - **Merge with `w6/fix-1` (D-71)**: this branch is cut from `w6/engine`, which has no held E yet, so `statsSource().E` reads `derived().goal.E`. At merge it must read `goalVerdict().E`, and `GoalHold.E` must keep `pwLo`, `pwHi`, `passLo` and `passHi` (else the topic ranges and the pass range collapse to the point values). The line "Worked out at your first visit today" is only true after that merge. Until then it is not shown (D-75).
  - **Not in this branch**: the Back links (D-73) are built on `w7/back`.
- **Checks**: gate tables of `tests/calibration/gates.test.ts` identical to `w6/engine` (the new outputs are additive); `getStats()` 43 to 68 ms at 20,000 answers inside vitest (the Tester's run on the reference machine is still owed).
- **Acceptance**: SME (the rule and guess-group choices, the missing close line), BE (the `api.ts` blocks), Tester (budget run).

### D-75 Stats review round 1 fixes (amends D-72, D-74)
- **Issue**: the w7-r1 SME and Tester reviews of `w7/stats` (`docs/reviews/w7-r1-sme.md`, `docs/reviews/w7-r1-qa.md`) found three wording blockers and untested screen states.
- **Decision**:
  - **"Worked out at your first visit today"** (`stats.exam.held`) is dropped from this branch: `statsSource().E` reads `derived().goal.E`, which moves with each answer, so the line is not true yet. It comes back at the `w6/fix-1` (D-71) merge, with the switch to `goalVerdict().E`, `GoalHold.E` keeping `pwLo/pwHi/passLo/passHi`, and a test that the Exam card and topic ranges hold for the day and change the next day. The Tester confirms on the merged build.
  - **Pass count within 1 to 9**: `passOf10` keeps n, lo and hi within 1 to 9, so the page never says "about 10 of 10" (a certainty) or "about 0" (hopeless). At the top it says "9 or more" / "9 o più", at the bottom "1 or fewer" / "1 o meno" (only at the unclamped ends since D-76). Amends the D-72 checklist rule n = round(10 × pass).
  - **Guess verdicts**: "It corrects itself as you answer" is replaced, because a steady bias in the guesses is not removed by more answers. Hopeful: "Read the estimate above as a little better than you are, and trust your mocks more." Careful: "The estimate above may be a little low." (SME wording, IT in the story; both replaced by D-76.)
  - **Screen state tests**: `tests/ui/statsScreen.test.tsx` renders each Stats state from a stubbed `getStats()` view (first estimate, "range shown from", the gate and its bar, no group with 30 answers, the three verdicts, no mocks, no study days, no open mistakes, not sure yet and too few answers, the clamped pass lines, error with Try again, skeleton, not ready), in EN and once in IT.
- **Acceptance**: SME (the new wording), Tester (the state tests; the held line on the merged build).

### D-76 Stats review round 2 fixes (amends D-75)
- **Issue**: the w7-r2 SME and UX reviews of `w7/stats` (`docs/reviews/w7-r2-sme.md`, `docs/reviews/w7-r2-ux.md`) found two blockers. R2-B1: the "too careful" verdict "The estimate above may be a little low" said the opposite of what is true (the estimate is a count of errors, so a careful app overestimates them), and "above" did not say which card. R2-B2: `hi` is clamped to 9 and `hi >= n`, so every n = 9 (any pass from 0.85) read "9 or more", which overstates readiness.
- **Decision**:
  - **Guess verdicts** say which way it goes, in the learner's terms, and name the card (UX wording, both verdicts). Careful: "You may be doing a little better than the exam estimate at the top shows." / "Forse stai andando un po' meglio di quanto dice la stima d'esame in alto." Hopeful: "You may be doing a little worse than the exam estimate at the top shows, so trust your mocks more." / "Forse stai andando un po' peggio di quanto dice la stima d'esame in alto: fidati di più delle simulazioni." The lead clause ("It has been too careful: ...") stays. This replaces the D-75 verdict wording and the SME's round 2 proposal ("Read the estimate above as a little worse than you are"), which still said "above" and read as judging the learner in IT (R2-m2).
  - **Pass count ends**: `passOf10` also returns `top` (unclamped round(10 × pass) is 10, pass ≥ 0.95) and `bottom` (it is 0, pass < 0.05); the view carries them as `passTop` / `passBottom`, and the Exam card says "9 or more" / "1 or fewer" only then. Any other n = 9 or 1 reads "about 9 (between {lo} and 9)" / "about 1 (between 1 and {hi})". Tests at 0.86, 0.96, 0.12 and 0.03, in `tests/model/stats.test.ts` and on the page.
  - **End brackets** (SME m5): "9 or more, and likely at least {lo}" / "9 o più, e probabilmente almeno {lo}", "1 or fewer, and likely at most {hi}" / "1 o meno, e probabilmente al massimo {hi}".
  - Not changed: m6 (a lower end of 0 in the middle case still shows as 1).
- **Acceptance**: SME (sign-off on the verdict wording, EN and IT, which differs from the SME's own round 2 proposal), Tester (verdict and pass line strings).

## w8 integration (24/12/2026)

### D-77 w8 integration of waves 6 and 7 onto main after v0.6.2 (provisional)
- **Issue**: waves 6 and 7 were built on parallel branches from 4a75811, while main went on to v0.6.2 with D-62 to D-64. The branches had used the same decision numbers, and the FE fix branches had each added their own keys for the same lines of copy.
- **Decision**:
  - **Merge order** on `w8/integrate` from `origin/main`: `w6/engine`, `w6/calib`, `w6/fix-1`, `w6/fix-2`, `w6/fix-3`, `w6/fix-4`, `w6/fix-5`, `w7/design`, `w7/back`, `w7/stats`. `w6/preview` was left out.
  - **Renumbering**: main's D-62 to D-64 keep their numbers. The branch decisions D-62 to D-72 move up by 3, to D-65 to D-75 (D-62→D-65, D-63→D-66, D-64→D-67, D-65→D-68, D-66→D-69, D-67→D-70, D-68→D-71, D-69→D-72, D-70→D-73, D-71→D-74, D-72→D-75). The change covers EN and IT, cross-references, UI-SPEC, stories and code comments. Lines that come from main were not touched.
  - **Copy**: `w6/fix-2` owns the copy. Where `w6/fix-3`, `w6/fix-4` or `w6/fix-5` added a parallel key for the same line, the screen now uses the fix-2 key and the parallel key is dropped. Examples: the Result score and goal lines, mock confirm, Debrief early fail and spread, practice end card, Help phone and Italian, Settings backup, Progress trap and rank note. Keys that add something new stay: `review.goal.firstEstimate` and the reason keys, `mock.toPlan`, `daily.session.toMistakes`, `session.enterCue`, `review.topics.trapLink`, and the mock legend.
  - **Mock legend**: the three-part legend (on screen, answered, not answered) is kept over `mock.legendBlank`. A legend that names only some looks leaves the others to colour alone (WCAG 1.4.1).
  - **Back links**: the Check intro has one "Back" link, per D-73. fix-3's second link under the card is removed. Setup keeps the `w7/back` draft and fix-3's focus on the radio.
  - **Goal state on Stats**: the Exam card and the topic ranges read the goal verdict held for the day (D-71), not the live estimate. The hold now keeps `pwLo`/`pwHi`/`passLo`/`passHi` too. A line says the numbers are worked out at the first visit of the day (`stats.exam.held`). Topic and rule names use `ChapterName`.
  - **Fixes found by the merge**: the mock debrief shows the spread line when the facade names no topic, which is fix-1's `weakestOf` shape. On Today's compact goal card, the no-minutes line and the move helper form one paragraph, and "Keep my plan" sits beside the move button. With the D-71 reason line and the longer fix-2 helper, this keeps the step's "Start" in view at 1024×640. The e2e stand-in updater offers the build's own version plus one patch (for example 0.6.3 on a v0.6.2 build), so its offer is always newer than the build.
  - **Contract**: 28 fix-2 keys stay in `tools/check-i18n.contract.json`, not yet used by a screen (restore, FAQ and check notes, among others). They are a follow-up, not a merge gap.
  - No change to `LIMITS`, the gates or the engine.
- **Acceptance**: SME (copy resolutions, EN and IT), UX (legend, back links, compact card), Tester (renumber map, held E on Stats, test updates). Provisional until all three accept.

### D-78 w8 integration review: held stops and rule rows, the same-rule card under D-45, check keys, copy (provisional)
- **Issue**: the w8 integration review (correctness, SME, Tester, UX) withheld sign-off on 72055e2. Progress' stops read the live E while Stats read the held one, so the two pages disagreed within a day. Stats' rule rows were live under held topic ranges. At the largest text a wrong practice answer with a same-rule card pushed a short statement under the session bar, which breaks D-45: this is a layout bug, not the load flake D-77 took it for. V, F and N did nothing on the check's statement (D-70 was never built there). The sticky Setup bar hid the focused minutes tile at 390×844. Five lines of copy were wrong or misleading.
- **Decision**:
  - **Held stops** (facade behaviour change, SME and Tester): once the check has begun, the milestones are built over the held E of the day (`heldMiles`, D-71), not the live one. This covers the M3 and M5 numbers Progress shows ("Expected errors in the exam"), the done state of M2, M3 and M5, Today's "ready" goal state and the plan's mock gap. A bad block no longer moves a stop or "Book the exam" within a day; the next day, or a change of check state, works them out again. `bookTheExam`, `LIMITS` and the gates are unchanged: only which E of the day it reads. Before the check the live E is used, as before.
  - **Held rule rows**: the hold keeps each rule's chance and range (`subs`, from `subSkill`) next to E, and Stats reads them, so a topic's "7 of 10" and its rules move together. A hold stored before this gains the rule values at its next read. `stats.exam.held` stays true as written.
  - **Daily snapshot**: once the check has begun it is written from the held E, so a carry-over day's series point and its snapshot match.
  - **Same-rule card and D-45**: D-45 stands. A short statement never goes under the session bar for the card. When the card's heading and two lines cannot clear the fade without that, the card is moved down to start below the fade, and the fade says there is more (w6 G4). Only a statement so long that the verdict line itself is hidden may lose its first lines, as before. `fit.spec` now answers practice until a wrong answer brings a same-rule card, at the largest text at 1024×640 and 1280×800, and checks the statement after every wrong answer.
  - **Keys in the check** (D-70): V, F and N work on the check's statement, as in practice and the mock. Help and Settings say the keys work on the answer buttons or the statement.
  - **Focus in view** (WCAG 2.4.11): Setup scrolls a focused control clear of its sticky button bar (`scroll-padding-bottom`); every page keeps focus clear of the sticky top bar (`scroll-padding-top`). Progress' topic rows draw their focus ring inside the row. On Today's goal card the move caution is tied to the move button (`aria-describedby`).
  - **One error in a mock** (the rule line is superseded by D-82: the rules line needs 2 errors): neither the topic line nor the spread line; the rule line names its rule. `weakestOf` returns no topic and no spread for a single error. This amends U-05 for that case only: one error is not "across different topics". The Debrief shows a topic without an Italian rule name with `ChapterName`.
  - **DEF-43 Back case**: a language pack that lands after the learner went on to Setup and came Back to Welcome no longer moves them to Setup again.
  - **Copy** (SME; EN and IT): the no-date goal says "An exam date from {date} on looks reachable…", not "Book the exam from…", which clashed with the "Book the exam" stop. `mock.notCounted` names no ordinal: "This mock is scored, but it does not count: only the first {count} mocks of a day count…". The SME's "You have already done {count} mocks today" was not taken, because a 4th mock has 3 before it. The Help FAQ on booking gives the whole D-66 rule and the private candidate. The `stats.topics.lead` and `stats.mocks.passed_*` Italian lines are rewritten. Minor lines taken: `review.check.bookWorst`, `stats.mistakes.counts`, `stats.guess.*`, `stats.col.*`, `mock.legendCurrent`, `mock.weakRules_*`, `stats.plan.done`, `stats.start`, "di solito in italiano" in the exam FAQ, "In uso" for the current language, and one name ("Errori") for the Mistakes screen in `daily.afterMock`.
  - **Reduced gate tables** printed by `npm test` are labelled "REPORT ONLY", so their FAIL marks are not taken as gate results.
- **Sign-offs recorded from the w8 review** (on 72055e2): SME accepts D-66 (rule and `review.move.book`), D-67 (repeat line, labels, `review.check.*`, the weekday rule), D-68 (states and wording), D-71 (the +30 minute cap, the 1/3 weak share, "Prima stima", no earliest day before a passed mock, `goal.reason.*`, `review.goal.moveHelp`), D-72 (the pass-chance exception, never as %), D-73 ("Indietro"), D-75 and D-76 (the guess verdicts, the 9-or-more and 1-or-fewer ends) and the honesty lines. Tester accepts D-66 and D-67 (gate numbers reproduced on 1000, 5000 and 9,000,000), D-69 and D-70 (mock-clock and keyboard specs), D-71 (facade tests), D-73 (the language switch and the guard), D-75 (state tests and the held line) and D-76 (strings). Still provisional: D-68 (DEF-07 is open on base 11,000,000: 3 of 1519 against 0), D-72 and D-74 (the quiet reference-machine timing run is owed) and D-77 (Tester and UX, with this entry).
- **Not changed**: `LIMITS`, the gates and the engine. DEF-07 stays an open S1, and no release tag is given GO while it is open (D-68). The "20000 answers: ms per call" row still needs one run on a quiet machine before main is pushed.
- **Acceptance**: SME (copy), UX (the moved card, the scroll padding), Tester (held stops, the deterministic `fit.spec`). Provisional until all three accept.

### D-79 Landing w8 on main after v0.6.3: one more renumbering, and the merge with D-65
- **Issue**: main shipped `v0.6.3` with its own D-65 (the offline cache never holds "Begin"), while `w8/integrate` had used D-65 to D-77. Both sides changed the Check intro, the Windows-app e2e stub and its Italian copy.
- **Decision**:
  - **Renumbering**: main's D-65 keeps its number (it is released). The branch decisions D-65 to D-77 move up by 1, to D-66 to D-78 (D-65→D-66, D-66→D-67, D-67→D-68, D-68→D-69, D-69→D-70, D-70→D-71, D-71→D-72, D-72→D-73, D-73→D-74, D-74→D-75, D-75→D-76, D-76→D-77, D-77→D-78), in EN and IT, UI-SPEC, stories, reviews, test reports, tests and code comments. The renumbering line of D-77 keeps its own old map, as a record. Lines from main were not touched.
  - **Check intro**: main's D-65 replaces the held "Begin" (no `aria-disabled`, no "Preparo le figure…" line; the offline bar instead). The single "Back" link to Setup before "Begin" (D-73) stays; UI-SPEC 5.3 carries both.
  - **Windows-app e2e stub**: the branch's offer of the build's own version plus one patch (D-77) is kept over main's fixed 9.0.0; both solve the same "only a newer version is offered" rule. The Italian offline line is the branch's SME wording ("C'è la connessione a internet?").
  - No change to `LIMITS`, the gates or the engine.
- **Acceptance**: Tester (renumber map, the merged Check tests), UX (the intro with the bar and the Back link). Provisional until both accept.

### D-80 v0.9 RC triage: three blockers, four packages, a new held-out base, numbers reserved
- **Issue**: the v0.9 RC round on 0aa7cda (three personas, as the owner cut the round from six; full e2e; calibration re-check; SME content re-audit; accessibility; and the private real-history replay) found three blockers and about twenty majors. The reports also disagreed on some severities and fixes. Every held-out base already run was spent, and 13,000,000 was named outside a DECISIONS entry.
- **Views**: persona 2 rated the early goal advice a blocker, and personas 1 and 3 a major. Persona 3 asked whether the plan should offer a full mock on day 2 at all. BE proposed the DEF-07 margin on `hours.hi`, while UX and the SME objected that this widens every early range shown and makes the clash with Result worse. BE objected to changing what counts as a due mistake during the RC. The SME asked for Italian definitions of technical terms.
- **Decision**:
  - **Blockers**: B-01 DEF-07, B-02 the same-rule card push under load, and B-03 the early goal advice (move the exam about 7 months, "even 120 minutes"). The PO and the Tester keep B-03 as a blocker, because it points to a real-world action on a booked exam.
  - **DEF-07 margin**: `EARLY = { days: 20, m: 1.5 }` applies through a `margin(L, early)` helper in `planGoal` `fits()` and `minutesToAdd` only, not to the shown hours range. The replay gives the same gate result. No `moveTo` and no minutes advice while the curve is a first guess, and `moveTo` is capped at the theory-exam window (the SME confirms its length in D-81).
  - **First mock**: the plan keeps offering the first full mock after the check, as a baseline. The early lines are hidden when the mock starts from a plan step. Persona 3's alternative (no mock on day 2) is not taken.
  - **Held-out base**: 15,000,000 is the new judged base, run once with frozen code. The judged strict set is 1000, 5000, 3,000,000, 11,000,000 and 15,000,000, and every other spent base is rerun for the record. The calibration gates and the e2e runs never share the machine.
  - **Replay findings**: V1, V2, V5, V6 and V7 go into the engine package with synthetic regression tests and the gates on every base. V3 and V4 are dropped on the evidence, and V8 and the replay's open model items are post-v1. No real-history number enters the repo.
  - **Packages**: P-ENGINE (`w9/engine`), P-COPY (`w9/copy`), P-SESSION (`w9/session`) and P-CONTENT (`w9/content`), with disjoint files, as listed in `docs/test-reports/v0.9-rc-triage.md`. Shared docs are written by the integrator only. Each package drafts its entry in `docs/reviews/w9-<package>.md`.
  - **Numbers reserved**: D-81 P-ENGINE, D-82 P-COPY, D-83 P-SESSION, D-84 P-CONTENT.
  - **Deferred** with reasons in the triage report: goal hysteresis, the due-mistakes model change, word taps before the answer, Italian definitions (the PLAN simple-Italian glossary), natural Italian rule names, and the other items listed there.
- **Not changed**: `LIMITS`, the gates, `NOT_REACHABLE_K` and the booking rule. DEF-07 stays an open S1 until P-ENGINE passes the judged run (D-68).
- **Acceptance**: Tester (blockers, held-out base process), SME (the B-03 severity, the first-mock baseline, the deferrals of content work), UX (the margin placement, the deferrals). Provisional until all three accept.

## w9 integration (25/12/2026)

### D-81 P-ENGINE: the DEF-07 early-read margin, no early goal options, the theory-exam window, and the replay engine fixes (amends D-49, D-50, D-68, D-71; closes B-01, B-03 engine part)
- **Issue**: B-01: held-out bases 3,000,000 (2 of 1543) and 11,000,000 (3 of 1519) showed unreachable dates on track, all read on day 14. B-03: in week 1 the goal card told a beginner to move the exam about 7 months and that "even 120 minutes" would not do. The replay (V1, V2, V5 to V7) found imported paper answers ignored, an optimistic recall join, paper tests counted as booking mocks, a starved plan after a restore, and mocks dated by the device day. M-13: every held-out base was spent. M-14: where the margin applies.
- **Views**:
  - BE first proposed the margin on `hours.hi` (the private patch). UX and the SME objected: it widens every early hours range shown and makes the clash with Result worse (D-80).
  - UX: with the margin in `fits()`, the no-date window end ("ready between {lo} and {hi}") also moves later on an early read, because D-50 makes the window end the first date that passes the same test. UX accepts this: the alternative (window without the early margin) breaks D-50, since a date at the window's end could then show "tight". Result's hours range does not move.
  - SME: the theory exam must be passed within 6 months of the licence application, with at most two attempts. The app does not know the application date. The application is on or before today, so no date later than today + 6 months can be inside the window. That makes today + 6 months the loosest safe cap. The SME asks that the card says nothing about the window itself (P-COPY wording).
  - Tester: the margin must be judged on a base named before its run, with frozen code, and 3,000,000 and 11,000,000 must pass too. No limit moves.
  - BE: early reads that fail only because of the early margin get the reason `studyDays`, not `margin` ("the date is far away"), because the date need not be far. UX accepts; "only a few days" is mild at 15 study days, and P-COPY may soften the line.
- **Decision**:
  - **Early-read margin**: `EARLY = { days: 20, m: 1.5 }`, applied through `margin(L, early)` in `planGoal` `fits()` and in `minutesToAdd` only, for a fitted curve (5 to 19 study days). The first guess keeps its own wide range (`wHi` 2.0) and gets no early margin. The hours range, its `lo`, `mid` and `hi`, and the "not reachable" split (`mid` against k × days left) are unchanged. The no-date window end and `moveTo` use the same `fits()`, so D-50 holds: a date on or after the window's end is on track.
  - **No options from a first guess**: below 5 study days a date that is not on track has no `moveTo` and no `addMinutes` (state and reason are kept). P-COPY shows the soft "Prima stima" card (D-82).
  - **Theory-exam window**: `THEORY_WINDOW_MONTHS = 6` from today (calendar months). A `moveTo` past it is not given. A date that is not on track can then have no option at all; the card shows its "no minutes" line only (P-COPY). This amends D-49's "one or two options, never zero".
  - **Reasons**: an early read on track without the early margin gets `studyDays`; a far date that fits plainly keeps `margin`. The no-date window reason follows the same rule.
  - **Replay fixes**: V1, V2, V5, V6 and V7 as ported in section 1, with synthetic regression tests. V3 and V4 off, V8 not done (D-80).
  - **Held-out process (M-13)**: the judged strict set is tuning bases 1000 and 5000, spent held-out bases 3,000,000 and 11,000,000, and the new held-out base 15,000,000 (named in D-80 before any run, never run before, run once with code frozen at `5fe2475`). Every other spent base (1,000,000; 2,000,000; 4,000,000; 6,000,000; 7,000,000; 9,000,000; 13,000,000) is rerun for the record. `node tools/simulate.mjs --n 50 --seed-base <b> --sets gate,guess,stress,bar,goal,book,lapse,import --goal-n 30 --book-n 30 --workers 18 --strict`, one base at a time, never next to an e2e run of this package.
  - **Not changed**: `LIMITS`, the gate rows, `NOT_REACHABLE_K` (1.2), `FAR`, `PACE_Z` and the booking rule. No stored format changes; `ENGINE_VERSION` v0.9.1.
- **Results**: every row of the gate table passes on all 12 bases, with no limit change (section 3 of `docs/reviews/w9-engine.md`). Unreachable dates shown on track: 0 on every base, including 3,000,000 (0 of 1545), 11,000,000 (0 of 1519) and the new held-out 15,000,000 (0 of 1504). On 15,000,000: precision of "not reachable" 0.7306, its recall 0.7699, clear cases shown "not reachable" 0.8060, with finite hours 0.9564, tight share 0.3582, "Book the exam" true pass 0.973. The lowest margins over all bases: precision 0.7195 (1,000,000; limit 0.7), recall 0.7473 (1000; 0.7), clear 0.7657 (2,000,000; 0.75), finite clear 0.9564 (15,000,000; 0.95), tight share 0.3912 (6,000,000; 0.45). Near-bar band (true E over 1.8 to 1.9): 0 on track on every base. Stress row alone with `STRESS_STRICT=1`: replay 186 ms, the slowest view (limit 500). DEF-07 closes as an S1 when the Tester accepts.
- **Why**: the margin makes the on-track test more careful exactly where two or three weeks of answers cannot see a learner slow down, without changing the hours a learner is shown. A beginner gets no rebooking advice from a guess, and never a date the exam rules make impossible.
- **Acceptance**: accepted on the integrated branch by the Tester, the SME and UX (D-85).

### D-82 W9 P-COPY: goal card, mock flow, review screens and UI strings (closes B-03 card part, M-01, M-02, M-06, M-07, M-09, M-17, m-06 to m-21)
- **Issue**: the v0.9 RC round (D-80) found week-one goal advice that pointed to a real-world action (B-03), a one-click exam-date move with no undo (M-01), plan mocks called early (M-02), no word help hint before the answer (M-06), three different due-mistake numbers (M-07), Stats estimates that were mostly the prior (M-09), a wrong trap-word line (M-17) and minor copy, focus and target gaps (m-06 to m-21).
- **Views**: the triage said the trap target "follows the exam bar"; the SME corrected it: the target follows the learner's error rate on statements without trap words, and the note line says that (PO accepted, no gate change). UX read "only the soft text" literally, so the soft card has no state word; the SME agreed. FE and UX applied the same soft rule on the first-run Result, because a verdict and an options link there would bring back the week-one swing; the Tester agreed. UX set the M-09 threshold to the 20 answers of the M2 stop. The IT Undo is "Annulla la modifica" so it is never read as Cancel ("Annulla").
- **Decision**:
  - While the goal is a first guess (under 5 study days) the goal card and the Result are soft: "First estimate" and one line, no state word, no buttons, no options link. "Even 120 minutes a day" goes with `behind` only and says what safe means; `tight` says the date can work but is not safe.
  - Moving the exam date takes two steps (ask, then "I asked my driving school: set the date to …" or Cancel), is announced, and can be undone.
  - A mock started from the plan is never called early; its first debrief is the baseline. `mock.confirmEnglish` shows in English only.
  - A Stats topic needs 20 of the learner's own answers (`TOPIC_OWN_MIN`) before its estimate and rule rows show; under it, "Too few answers yet".
  - Debrief: the topic line needs 2 errors or more and more than half of them; the rules line lists only rules with 2 errors or more. **This supersedes D-78's one-error rule line.**
  - Errori and Stats say how many due mistakes today's plan includes. Stats axes start at the first answer day. The trap gate reads as a share right with a goal.
  - The SME accepted every new and changed EN and IT string (table in `docs/reviews/w9-copy.md`).
- **Not changed**: `LIMITS`, the gates, the engine.
- **Acceptance**: accepted on the integrated branch by the Tester, the SME and UX (D-85).

### D-83 w9 P-SESSION: the same-rule card held below the fade, the mock on phones, focus and targets
- **Issue**: the v0.9 RC round (D-80) found the same-rule card half behind the pinned "Next" at 1024×640 in 3 of 7 loaded full runs (B-02), the mock statement cut into an inner box on phones at large text (M-03), Italian words underlined with no help behind them (M-04), no focus on the first practice statement (M-10), and minor focus, target and labelling gaps (m-22 to m-30).
- **Views**: UX wanted a quieter focus ring on the statement; Tester kept the 2px `--focus` token for its contrast. FE proposed no pin in the mock on phones at every size; UX kept the box at Normale on tall phones. SME asked that an Italian gloss, when it ships, joins the tappable set.
- **Decision**:
  - **B-02**: a card starts "below the fade" when its top is at or below the fade's top, not merely below the clear room over it (a card resting in those 16px was left with its heading under the fade). The verdict effect measures the panel where it lands (its entrance slide taken off), and the push is held against the verdict scroll's resting place in document coordinates from a `ResizeObserver`, 12 frames, `scrollend` and two timers, growing only, cleared only when the card changes, and ended by the learner's first key, tap, click or wheel. `fit.spec` polls `cardReadable` until it holds with the page still, and has a CPU-4× variant. D-45 and D-78 unchanged.
  - **M-03**: under 720px at Grande and Più grande the mock pins nothing; the statement grows and the page scrolls; the figure is 140 to 180px. At Normale the box stays; its cue becomes a button that shows the whole statement (the integrator applies the `Mock.tsx` part after P-COPY).
  - **M-04**: in Italian only marked words and words of the IT trap pack (later also an IT gloss) are underlined and tappable. English unchanged.
  - **M-10, m-22**: the first practice statement takes focus; the statement shows the token ring on `:focus-visible` with a 6px offset.
  - **Targets**: exit hit area 44px centred (m-23); short-window dot gap 8px (m-24); tabs and sub-tabs at least 44px wide, skip link 44px high (m-25); the inline-word and 390px-cell exceptions in UI-SPEC 11 (m-24, m-26).
  - **Labels**: topic practice names the chapter with `ChapterName` (m-27); "Your answer" under the label on phones (m-28); "Settings" next to the gear at every width, amending UI-SPEC 3 (m-29).
  - **Tests**: `language-pack.spec` asserts Back visible in 10 s before the click (m-30).
- **Not changed**: no i18n key, no engine or stored-format change, `LIMITS` and the gates.
- **Acceptance**: accepted on the integrated branch by the Tester, the SME and UX (D-85).

### D-84 w9 content: rule display names, the SME audit fixes and the release record (M-08, M-12, M-15, M-16, m-31, m-32)
- **Issue**: rule labels showed raw key slugs (no accents, typos, Italian only in the EN interface, "Figura 654"). The SME content re-audit of the v0.9 RC found a wrong bend-sign explanation (M-15), a glossary entry that mixes the refuge island and the traffic island (M-16) and thirteen smaller faults (m-31). The live smoke after a release ran main's specs against the released site (M-12), and `wave-5-po.md` had no v0.6.3 section (m-32).
- **Views**: the SME wanted to fix the delineator term in all six rows, not only the one the audit named, so that the six read alike. BE asked that the EN files be edited in the bank and rebuilt, not by hand, with the diff checked row by row. The Tester asked for build checks that keep the rule keys and the accents. The PO asked that the release procedure be written where the v0.6.x releases are recorded.
- **Decision**:
  - **Rule names**: `content/lang/it/rules.json` and `content/lang/en/rules.json` hold one entry per `chapter:sub` key (656). Italian names keep the key text with accents, typos and capitals fixed and a few fixed sign names; one wrong key ("polizia postale") is named as its statements say ("polizia stradale"). The 43 "Figura NNN" labels are `null` and show the topic name. The EN value is a gloss; the EN interface shows it with the Italian name in brackets. `quiz.json` sub strings stay as they are (they are keys). `build-content` checks the keys, the nulls, the accents and the glosses and writes the files back in key order. Natural Italian names stay post-v1.
  - **Content fixes**: the SME wording in `docs/reviews/w9-content.md` section 3. EN files edited in the bank and rebuilt; the bank's `why.json` first synced to the repo; the diff is 9 why, 41 meaning and 8 gloss rows, 1 IT why row and notes rules 27 (EN) and 38 (EN and IT). No answer key changes.
  - **Scope taken by the SME**: all six delineator rows say "complementary signs"; `disimpegnano` and `scalzarsi` are fixed with their headwords.
  - **Release procedure**: after a Pages deploy, the live `@smoke` runs the released tag's specs from a worktree at the tag, after the live bundle carries the tag's version. Written in `docs/test-reports/wave-5-po.md` with the v0.6.3 record and the Still owed list (D-65 "Later (BE)" added).
- **Not changed**: `LIMITS`, the gates, the engine, the answer keys, `quiz.json`.
- **Acceptance**: accepted on the integrated branch by the Tester, the SME and UX (D-85).

### D-85 w9 integration: four packages on main, the integrator's fixes, DEF-07 closed
- **Issue**: the four w9 packages (D-80) and the triage merged into `w9/integrate` with no textual conflict, but four seams were open: the engine read `rules.json` as a bare map while the shipped file is `{ version, lang, note, names }`, so every rule name silently fell back to the bank's slug, and the EN display needs the Italian name too; `word.hintSave` was not wired; the `Mock.tsx` part of M-03 waited for P-COPY; and the EN chapter 8 name still said "Additional" where the SME term is "complementary".
- **Views**: SME: the Italian hint must not promise a meaning that Italian does not have, and a statement with nothing underlined should not invite a tap. UX: the expand cue keeps the existing string (D-80 forbids new keys in P-SESSION); it reads as a button because it is one. Tester: the rule names must be tested on the shipped file shape, not only on a bare map.
- **Decision**:
  - **Rule names** (`api.ts`): `ruleNames()` reads the `names` map of a rules.json (a bare map is still accepted). In English the pack also loads `lang/it/rules.json`, and a named rule shows "EN gloss (IT name)", the IT name falling back to the bank's name; `null` keeps the topic. `revision.test.tsx` now allows that one Italian file in English (the EN notes still never read the Italian notes), and `legacyRestore.test.ts` checks the shipped shape and the brackets.
  - **Word hint** (`Session.tsx`): English keeps `word.hint`. Italian shows `word.hintSave` only when the statement has a word to tap, and no hint when it has none. The key leaves the i18n contract.
  - **Mock expand** (`Mock.tsx`): the P-SESSION patch, with the layout effect re-run on expand, so the box goes at once; a new statement starts boxed again. New `fit.spec.ts` case at 1024×640 Più grande.
  - **Chapter 8 (EN)**: "Complementary and roadworks signs" (SME, D-84 follow-up); the manifest rebuilt with `build-content --strict`, no other content change.
  - **Unowned files kept from the packages**: `tests/model/engine/audit.test.ts` (P-ENGINE), `tests/e2e/layers.spec.ts` and the `api` mock in `tests/ui/daily.test.tsx` (P-SESSION), `tests/e2e/flows.ts`, `fit.spec.ts` and `tests/ui/i18n-dates.test.ts` strings (P-COPY).
  - **D-78**: its one-error rule line is superseded by D-82 (the rules line needs 2 errors).
  - **Acceptance of D-81 to D-84** on the integrated branch, by the Tester, the SME and UX, on the evidence below. **DEF-07 is closed** (Tester and SME): 0 unreachable dates on track on every base, the judged held-out base 15,000,000 included, with no limit change. UX accepts the later no-date window end on early reads (D-81).
- **Results** (local, integrated code):
  - `tsc -b` and `eslint .` clean; `check-i18n --strict` 822 keys, 0 errors, 0 warnings; `npm test` 58 files, 933 passed, 8 skipped.
  - Gates from a frozen worktree at `290db5b` (engine files identical to `w9/engine` `5fe2475`), all 12 bases, `--n 50 --sets gate,guess,stress,bar,goal,book,lapse,import --goal-n 30 --book-n 30 --workers 18 --strict`: every row other than the timing row is byte-identical to the P-ENGINE run on every base, so every D-49 row passes and 0 unreachable dates are shown on track on any base (3,000,000 0 of 1545, 11,000,000 0 of 1519, 15,000,000 0 of 1504). The timing row failed in the run on 1,000,000, 4,000,000 and 11,000,000 (replay 540 to 902 ms) while other projects' CI runners held the machine at load 33 to 45; alone on the quiet machine (load 3.5) `STRESS_STRICT=1` gives replay 203 to 209 ms (limit 500), and base 1,000,000 rerun whole on the quiet machine exits 0 (replay 234 ms).
  - `VL_RELEASE=1` build; full e2e on an own `vite preview` (127.0.0.1:4481, `PW_LOCAL=1 PW_BASE_URL`, 3 workers): 66 passed, 2 skipped (the deployed-site phone cases). The first run found two integration seams, both fixed in tests: `goal-fit.spec.ts`'s 5-study-day journey waited for a move that D-81 rightly no longer gives (the date that fits is past the 6-month window), and the new cue case needed a text longer than the bank's longest to need the box.
- **Known effect** (UX, PO): in the first 20 study days a learner who is behind often gets no "Ask to move" at all, because the pace's lower bound and the far and early margins put the first date that fits past the 6-month window; the card then shows "Keep my plan" and the "no minutes" line only. Accepted as D-81 says; the v1 usability round watches it.

### D-86 v0.9.0 Windows smoke: a renamed restore link, fixed forward as v0.9.1
- **Issue**: the v0.9.0 release run (51763604915) built the installer and the draft Release, but its Windows smoke stopped at the 30-minute job limit: W2.5 (save a copy, reset, restore through the native dialogs) timed out three times at 10 minutes. The installed app was fine. The spec still looked for the Welcome link as "I have a saved copy", while the w9 copy work (m-13, D-82) renamed it "I have used Via Libera before and saved a copy" and made one link per language. `tests/windows` runs only in `release.yml`, so no PR check saw it; the same flow passes on the web build once the name is current.
- **Views**: Tester: a renamed control must fail in a PR, not after a tag; v0.9.0 is not published and stays as it is (tags are never moved). PO: fix forward as v0.9.1 with the same content, no app change. BE: with no 0.9 release published, the update rehearsal runs again on v0.9.1 and the update proof waits for the first tag after it (D-59); nothing else in the release path changes.
- **Decision**:
  - `tests/windows/smoke.spec.ts` W2.5 clicks the English restore link by its exact current name.
  - New `tests/ui/windowsStrings.test.ts` (runs in `npm test` on every PR): every button name, label and text that the Windows specs look for must match an English app string, placeholders filled with sample values. It fails on the old name.
  - v0.9.0 stays an unpublished draft with its tag; v0.9.1 is released from main the v0.6.x way with the v0.9.0 notes plus one line.
- **Acceptance**: Tester and PO, on a green v0.9.1 `release.yml` (Windows smoke included) and the live `@smoke`.

## v1.0 release (25/12/2026)

### D-87 v1.0.0: same app as v0.9.1, and the update proof runs across minors on a new minor's first release
- **Issue**: v1.0.0 has to show that the Windows app a learner already has updates to it. The release plan (D-59) only proves updates inside one major.minor: with no 1.0 release published, v1.0.0 would get the local rehearsal and no real proof, and `VL_UPDATE_PROOF` does not help, because it only repeats a proof inside the minor. The task text names an installed 0.9.0, but 0.9.0 was never published (an unpublished draft, D-86), so no learner has it; 0.9.1 is the same app (D-86) and is the release learners got.
- **Views**: Tester: the update path learners use, 0.9.1 to 1.0.0 on the real endpoint, must be proven in the v1.0.0 run, not on a later patch; a repo variable set for one run is weaker than a rule with a unit test. BE: one rule in `release-plan.mjs`: while no release of the tag's major.minor is published (and not on an -rc), the proof also runs from the newest published release of an older version; the rehearsal still runs, and `update-proof` already runs after `publish`. Cost: one Windows job on the first release of each new minor. PO: accept, no repository setting is changed; v1.0.0 ships the v0.9.1 app with only the version, README and notes changed. SME: no content change, no veto. UX: README and release notes only.
- **Decision**:
  - `release-plan.mjs` gets the cross-minor proof rule; `release-plan.test.ts` covers v1.0.0 (proof from 0.9.1, drafts and pre-releases skipped), a failed v1.0.0 fixed forward by v1.0.1, v1.0.1 after a published v1.0.0, an -rc, and a newer release never used as the source. v0.7.0 now proves from 0.6.1 too.
  - The release v1.0.0 is cut the v0.6.x way. README EN and IT: the web and installer links, SmartScreen steps, privacy with the site-data warning, sources and "not affiliated". Release notes EN and IT for v1.0.0. About and Help show the version from the build (`VITE_APP_VERSION` from the tag), so no string changes.
  - The proof's start is 0.9.1, not 0.9.0. The static check that 1.0.0's `latest.json` verifies against the v0.9.0 pubkey is recorded in the final report.
- **Acceptance**: Tester and PO, on a green v1.0.0 `release.yml` with `update-proof` green from 0.9.1, the stable installer link 200 and the live `@smoke` with the tag's specs. No gate or limit changed.

## Rejected or changed proposals
| Proposal | By | Outcome |
|---|---|---|
| JS 200 KB / precache 7 MB as gates | PO | Changed: PRD numbers 300 KB / 8 MB (D-10) |
| "Non lo so" in practice | BE | Rejected by SME (D-06) |
| "Non lo so" counts as a plain error in E | PO, UX | Changed by SME veto: floor 0.5 (D-06) |
| Ship 413 figure descriptions as alt text in v1 | FE, SME | Post-v1 (D-12) |
| Update test inside every release | QA | Changed: manual workflow at v0.6 and RC (D-08) |
| Gate run on every push to main | QA | Changed: on tags and manual (D-07) |
| 500 or 600 simulated learners | QA | Changed: 300 gate learners plus guessing and stress personas (D-07) |
| Unreachable date "zero misses" | PRD, SME | Changed: 100% on clear cases, recall ≥ 0.95 overall (D-07) |
| Resume the check on every launch before 25 answers | FE, QA, UX | Changed: Today with "Finish the check" as step 1 (D-03) |
| Mock reopened after the deadline is handed in and counted | QA, FE | Changed: abandoned, not counted (D-34) |
| Tabs in a bottom bar on narrow screens | FE | Changed: tabs wrap (D-11) |
| "Use it here" takeover in a second window | FE | Rejected: message only (D-21) |
| Minutes up to 180 | FE, QA | Changed: 120 (D-09) |
| Screenshots in the install help | UX, PRD | Changed: text and drawn pictures (D-28) |
| Cut the Revision screen | FE | Rejected (D-33) |
| One hint card for the tour | FE | Changed: three inline hints (D-30) |
| Keep the 960×600 minimum window | PLAN | Changed: 1024×640 (D-11) |
| Ship why.it, the IT trap-word text and notes.it, and load the pack of the active language (review round) | Reviewer | Deferred, not done by FE: the Italian texts are content the SME writes and audits (D-14, D-18), and none exist yet in `content-src/`. Until they ship, an IT learner sees no Perché; the gap stays open against US-13 and blocks release. FE wires the loader when the files land |
| E2E check that Today is unchanged after a restore and a language switch (review round) | Reviewer | Deferred to the Tester's next round: covered in code (D-40) but not yet by a Playwright journey; the jsdom UI tests do not run on the current Node either |
| Pin the Debrief button at the bottom of the window (review round) | Reviewer | Changed: placed directly under the verdict instead, which keeps it in view without a sticky bar over the review list (D-40) |
| Fail every build when `listCheckedOn` is missing and drop the undated About sentence (review round 2) | Reviewer | Changed: only release builds (`VL_RELEASE=1`) and `build-content --strict` fail. No dated check exists yet and FE must not invent one; failing every build would stop all dev and CI work until the SME adds `content/list-check.json`. The undated sentence stays for dev builds only; a release cannot reach it (D-41) |
| Keep "Practise due mistakes" as the only button, with an outlined "Practise these anyway" (review round 2) | Reviewer | Changed: with nothing due the one button is filled, "Practise these mistakes (N)", since it is then the screen's only action (US-11) |
| Add Large / Larger, dark theme, Italian session, lightbox, Rules, Reset and longest-statement mock shots to `drive.mjs` (review round 2) | Reviewer | Deferred to the Tester: `drive.mjs` is the Tester's file. FE made the mock fit at all three text sizes by shrinking the figure and adding a visible scroll edge; the shots must confirm it |
| Ship the Italian help packs (why.it, trap-word text, notes.it) (review round 2) | Reviewer | Still deferred to the SME (D-14, D-18): no Italian pack exists yet. Until it ships an Italian learner sees "Nessuna spiegazione per ora." with the official answer, never an English Why. US-13 stays not accepted and blocks release |
| Playwright journey: Today before save equals Today after a fresh restore (review round 2) | Reviewer | Deferred to the Tester's next round; the restore fix (D-41) is in code |
| Do not mount the live region at all in the mock or the check (review round 3) | Reviewer | Changed: the region is emptied on every route change and every new practice statement instead (D-42). The mock needs it for the 5- and 1-minute warnings and time-up (UI-SPEC 5.7), so it stays mounted app-wide |
| Playwright assert that the live region is empty on mock statement 1 (review round 3) | Reviewer | Deferred to the Tester: the e2e journeys and `drive.mjs` are the Tester's files, and reaching a mock needs the full first-run journey. FE added a unit test (`src/ui/shared/LiveRegion.test.ts`) and a `data-testid="live-region"` hook for the assert |
| Ship why.it and load the pack by interface language (review round 3) | Reviewer | Still deferred to the SME (D-14, D-18): no Italian pack exists in `content-src/`. FE wires the loader when it lands. Italian stays out of any release until then; US-13 stays not accepted |
| Write `docs/audits/quota-<date>.md` (review round 3) | Reviewer | Not FE's: the quota audit of the 61 mocks is SME and BE work (D-02, S-03) and still blocks release. FE changed the wording so no count reads as fact (D-42) |
| Statement as the visible h1 (lang="it") in check, practice and mock (review round 3) | Reviewer | Rejected: a statement can run to several lines and an h1 would change its type scale; each session keeps a screen-reader-only h1 that names the session, and focus still moves to the statement text on each new statement (UI-SPEC 11) |
| Backup file name `via-libera-YYYY-MM-DD.json` as in UI-SPEC 5.12 (review round 3) | Reviewer | Changed: the code keeps `via-libera-progress-YYYY-MM-DD.json` (store, tests and the saved-file message already use it, and "progress" tells a learner what the file is); UI-SPEC 5.12 should take the code's name |
| Replace the tick on the chosen answer with a "Your answer" label (review round 3) | Reviewer | Deferred to the usability round, as the reviewer proposed: it follows UI-SPEC 5.6 today |
| "new to you" tag on Mistakes rows from "I don't know" in the check (review round 3) | Reviewer | Deferred to the Tester to confirm on a row: no FE change in this round |
| 3 + 2 grid for the Setup date choices (review round 3) | Reviewer | Not changed: the auto-fill grid already gives 3 + 2 tiles of equal width at both target sizes; only the hover fill was fixed |
| Redraw figures 42 and 43 with the panel below the triangle (wave 2 review) | Reviewer | Rejected: in the source bank images the panel of 42 and 43 is above the triangle, as we draw it. Checked side by side, with the other panel figures (89, 91, 150, 164, 182, 217, 280, 282, 901-948), which match too. SME to confirm |
| Weak-topic line and button after the review list, as in UI-SPEC 5.8 (wave 2 review) | Reviewer | Not changed: the button stays under the verdict (D-40), with the weak-topic line as its reason; UI-SPEC 5.8 should take this order |
| Today's total does not match the step sizes, 12 against 11 + 4 (wave 2 review 2) | Reviewer | Rejected: the total is the sum of the shown minutes of the open steps. A closed step shows no size on Today, so the 4 minutes came from another screen |
| Fold the blank answers of a Debrief to one line, "8 not answered" (wave 2 review 2) | Reviewer | Not changed: D-43 lists them, first five open. Only the "Show all" label is fixed (D-44) |
| Mistakes button counts every row listed (wave 2 review 2) | Reviewer | Changed: a block holds 20, so a longer list says "Practise 20 of these mistakes"; up to 20 the button shows the number of rows (D-44) |
| Rules for English: rebuild notes.en and load it; Today run with a rules step (wave 2 review 3) | Reviewer | Not FE's: notes.en is SME content (D-18, D-43) and the loader already reads it when it ships; the Today capture is the Tester's run. US-22 stays not accepted for English |
| Snap the practice fade to a line boundary (wave 2 review 3) | Reviewer | Changed: the page scrolls so the Why ends above the fade instead (D-45), so no line of the Why sits in it; snapping would need line measuring on every resize for the same result |
| Split long rule notes so one card fits 1024x640 at Normal (wave 2 review 3) | Reviewer | Deferred to the SME: the cards are the notes as written (content, D-18). FE added the fade and moved the "written for this app" line up (D-45) |
| Practice hub: English name only in the closed topic list (wave 2 review 3) | Reviewer | Not changed: a native list shows the chosen option's own text; the full-width list (D-45) already shows the whole name at all text sizes |
| Result at Larger: less padding, or the two fixed lines above the cards (wave 2 review 3) | Reviewer | Deferred: the reviewer finds it acceptable at Larger; a layout change of Result needs its own fit check at all sizes, next round |
| Backup file name via-libera-YYYY-MM-DD.json (wave 2 review 3) | Reviewer | Not changed: kept via-libera-progress-YYYY-MM-DD.json as already recorded (review round 3 row above); UX to update UI-SPEC 5.12 |
| Add the all-answered hand-in sheet to the capture run (wave 2 review 3) | Reviewer | Code done (D-45); the shot is the Tester's run |
| Update UI-SPEC to D-42..D-45 (wave 2 review 3) | Reviewer | Not FE's: UX task when assigned |
| Debrief verdict, Italian: put the full stop inside the coloured span (wave 3 review 1) | Reviewer | Rejected: the full stop is already in the same rosso span. A pixel zoom of `largest/it-1024x640/32-debrief.png` shows a rosso dot; at that size the anti-aliasing makes it look dark |
| Practice: VERO and FALSO must not move when the verdict appears (wave 3 review 1) | Reviewer | Rejected: focus already moves to Next with `preventScroll`. The move is the scroll of D-44 and D-45, which brings the open Why and the verdict above the pinned Next; `verdict-focus.spec.ts` checks it. UI-SPEC 5.6 should say the page may scroll to show the verdict |
| Practice, wrong answer: English meaning first, then Why (wave 3 review 1) | Reviewer | Rejected: D-45 puts the Why first after a wrong answer, so the reason sits next to the verdict; the order follows the verdict on purpose. Revisit in the usability round with Arjun (P2) |
| Capture gaps: middle of long pages, unseen states, 200% zoom, 1366x625, 390x844, screen reader, Setup with an empty date (wave 3 review 1) | Reviewer | Not FE's: the captures are the Tester's run (`drive.mjs`). US-18 and the 390x844 PRD line stay unproven until then; Elena (P4) depends on them |
| About footer shows "Version dev" (wave 3 review 1) | Reviewer | Not changed: dev builds have no version; the Tester confirms the tagged build shows the real number |
| UI-SPEC updates from D-43 to D-47 (2, 3, 4, 5.5 to 5.13, 7, 8, 11) and the road height "about 96px, grows with text size" (wave 3 review 1) | Reviewer | Not FE's: UX task when assigned. 5.12 should take `via-libera-progress-YYYY-MM-DD.json`; 5.6 the "Your answer" label |
| Rules note "Level crossing" listed under General definitions (wave 3 review 1) | Reviewer | Not FE's: the chapter tags are content in `content/lang/*/notes.json`; SME to confirm the tag |
| Re-capture the dark set with a lettered figure (121, 146) in the check, the mock and the lightbox (wave 3 review 2) | Reviewer | Not FE's: the captures are the Tester's run (`drive.mjs`); the ground is fixed and tested (D-48) |
| Write `content/list-check.json` after checking the MIT page (wave 3 review 2) | Reviewer | Not FE's: SME content (D-17). FE removed the unverified claim from the no-date line (D-48) |
| Hide "Ripassa le parole" when no kept word has a meaning or note (wave 3 review 2) | Reviewer | Rejected: "Review words" practises the statements the words came from, which is useful with no note. The empty card now says "Nessuna spiegazione per ora." (D-48) |
| English meaning under the VERO and FALSO examples of the word sheet (wave 3 review 2) | Reviewer | Deferred to the SME: the examples and their meanings are content (`traps.json`); FE shows a meaning as soon as the content has one |
| Backup file name via-libera-YYYY-MM-DD.json (wave 3 review 2) | Reviewer | Not changed: kept `via-libera-progress-YYYY-MM-DD.json` as recorded twice above; UX to update UI-SPEC 5.12 |
| Debrief verdict, Italian: full stop inside the coloured span (wave 3 review 2) | Reviewer | Rejected again: the full stop is already in the rosso span (see wave 3 review 1 row) |
| One rule for "question" against "statement" in English (wave 3 review 2) | Reviewer | Not FE's: PO picks the rule and UX updates UI-SPEC 6 and 7; FE aligns About, the report sheet and Progress after that |
| Text-size choice on Welcome or Setup; capture first run at Large and Larger (wave 3 review 2) | Reviewer | Not FE's yet: PO decides in DECISIONS; the capture is the Tester's |
| UI-SPEC updates: 5.8 debrief order, 5.10 road height, D-44 to D-48 (wave 3 review 2) | Reviewer | Not FE's: UX task when assigned |
| Seeded histories for the states not captured (goal warning, empty states, mock at 5:00, 390x844, 200% zoom) (wave 3 review 2) | Reviewer | Not FE's: the Tester's harness |
| Compare of Today before and after a restore should ignore the "Restored" line and the waiting hints (wave 3 review 2) | Reviewer | Not FE's: the Tester's compare in `drive.mjs` |
| English meaning of "segnale di precedenza" reads as "right of way" (wave 3 review 2) | Reviewer | Not FE's: SME wording in the glossary |
| DEF-07: two-state options A1, A2 (both forms), B0, C2, C3 | BE (measured) | Rejected by the Tester and the SME: none reaches 0.7; A2 without the clear rule shows 86 unreachable dates as on track (D-49) |
| DEF-07: B3 with the fitted split | BE (measured) | Rejected for now: fitted to the simulator. It and A2 stay a later model task, judged on a fresh held-out base and on real learners once they exist (D-49) |
| DEF-07: C1, a never-ready learner is a clear case only if true E at the exam is above 2.3 or 2.8 | BE, third reviewer | Rejected by the Tester and the SME: it loosens a safety definition and does not move precision (D-49) |
| DEF-07: floor of 0.70 for clear cases shown "not reachable" | Tester | Changed: 0.75, the third reviewer's ceiling of 25% shown tight, as the stricter one; plus the SME's 0.95 row on clear cases with finite hours. The Tester confirms on the entry (D-49) |
| DEF-07: tight text "you may just make it, or not" | BE | Rejected by all three rulings: too soft. The SME's text is used (D-49) |
| DEF-07: tight text "is too close to call ... you might be ready, or might not" | Third reviewer | Changed: the SME's text, which leads with the risk as the Tester asks; the SME owns the exam-date wording (D-49) |
| DEF-07: not-reachable text "you are unlikely to be ready by {date}" | Third reviewer | Not changed: the SME keeps `review.goal.behind`, which is tied to the minutes a day. The 1-in-4 error stays open in the follow-up defects; the SME may revisit the text with them (D-49) |
| "Likely weak so far" lists mostly-right topics such as 9 of 11; add a threshold or rename the heading (wave 4 review 1) | Reviewer | Rejected: the bar for the exam is about 9 in 10 right (3 errors in 30), so 9 of 11 (82%) and 6 of 10 are below it, and the rule (3 answers, 2 wrong) is the one UI-SPEC 5.4 and D-44 set. The heading already says "likely" and "so far" |
| "Your weakest topic" on 3 answers; soften under 5 answers (wave 4 review 1) | Reviewer | Deferred to the PO and BE: it is the one ranking of D-44, shared by Result and Today. FE changes the wording when the PO picks one |
| Hint 2 floats like hint 3 (wave 4 review 1) | Reviewer | Deferred: a floating hint needs its own fit check at both sizes and three text sizes; hint 2 opens once per learner. Next round |
| Mock at 1280x800: reserve the figure height or use the side layout, so VERO / FALSO do not move about 150px (wave 4 review 1) | Reviewer | Deferred: a layout change of the mock needs the fit checks of D-44 at all sizes again; at 1024x640 the move is 29px. Next round |
| Largest text 1024x640: "English meaning" under the fade after a wrong answer; rules first and last card at 1024x640 with a half-faded line (wave 4 review 1) | Reviewer | Deferred: within the fit rule (the Why is read in full); ending the scroll area on a paragraph edge needs line measuring on every resize, as in the wave 2 review 3 row above. Next round with the hint and mock layout work |
| Fit wide figures by width in the 88px thumbnails (wave 4 review 1) | Reviewer | Deferred: the lightbox shows the figure whole; a wider thumbnail changes the row layout of Debrief and Mistakes. Next round |
| "Get the Windows app" with the installer button in Help (wave 4 review 1) | Reviewer | Not FE's: the installer ships at v0.6 (DEF-30); the Tester accepted the v0.5 text. The PO records the move of US-15's installer part to v0.6 |
| Count "New to you" rows apart from mistakes (wave 4 review 1) | SME | Not changed for v1: the SME accepts the count if the PO records it; PO to record |
| EN word sheet for "non" repeats the gloss (wave 4 review 1) | SME | Not FE's: the trap text is content (`traps.json`, D-18); the SME edits it to start at "It negates" |
| A failed mock on the same day holds the "Mistakes under control" tick (wave 4 review 1) | SME | Not FE's: the milestone rule is BE's. FE now ticks stops only up to "You are here" (D-50), which removes the out-of-order tick seen in the capture |
| Capture gaps: goal "ready", tight on the first-run Result, 200% zoom, 390px, screen reader, D-12 crossing scene and lettered panel at Larger (wave 4 review 1) | Reviewers | Not FE's: the Tester's run (`drive.mjs`). The tight Result now exists to capture (D-50) |
| Drop the upper end of the no-date window, "not before {lo}" (wave 4 review 1) | SME (option 2) | Not taken: option 1, the end is the first date that passes the on-track test (D-50), keeps a date the learner can use and meets the SME's rule |
| First-run Result: give tight and not reachable the goal card and its buttons (D-49 as written) (wave 4 review 2) | Tester, PO | Changed: D-50 stands for the Result; one text link to the options on Progress, and D-49's "always carry the actions" is limited to Today and Progress (D-51) |
| Pointer on the Result: "Progress shows what you can do." / "In Progressi trovi cosa puoi fare." (wave 4 review 2) | SME | Changed: the pointer is the link "See your options on Progress", which says the same and goes there; "We will check again" is kept for both states (D-51). SME to confirm |
| Today on a short window: a collapsed goal card with only the state, the sentence and a link to Progress (wave 4 review 2) | HCI | Not taken: the card keeps its options on Today (D-49) and is made compact instead; "Start" is in view at 1024x640 in en and it (D-51, `goal-fit.spec.ts`) |
| Italian goal buttons on one row with shorter labels (wave 4 review 2) | UX | Not taken: the labels are the SME's; with the buttons stacked, the compact card keeps "Start" in view (D-51) |
| Tight with only a far move: "{date} is the first date that looks reachable today." under every move button (wave 4 review 2) | SME | Changed: "Even 120 minutes a day would not make this date safe.", only when the minutes option is hidden. D-49 bars "reachable" on a tight card, and a line under every move button would cost the row that keeps "Start" in view. SME to confirm the text (D-51) |
| No-date window: lead with one likely date, or narrow it after 5 study days (wave 4 review 2) | UX, HCI, PO | Changed: the SME's wording, earliest date first and the far date as the safe one (D-51); narrowing the window is a model change, added to D-49's first follow-up defect for BE |
| Privacy names the Windows update check (US-15) (wave 4 review 2) | UX | Not FE's: the update check ships with the installer at v0.6 (DEF-30); the PO confirms the move and adds the Privacy line to that scope |
| Lower the first letter where a statement's stem and ending are joined ("diminuisce Se il conducente") (wave 4 review 2) | UX | Not FE's: the statement text is content; the SME rules whether the join may change the case |
| A timed-out mock leaves "ready by about" a date five days away; add "Your last mock was not passed..." (wave 4 review 2) | SME | Deferred to BE: whether unanswered statements at time-up count toward readiness is BE's; the second line waits for that answer |
| Hint 2 pushes "Start" down about 84px (wave 4 review 2, carried) | UX | Deferred again: as the D-50 row; hint 2 opens once per learner and a floating hint needs its own fit check at three text sizes |
| Rules "Next" pinned also when the card is short (wave 4 review 2) | UX | Deferred: a fixed "Next" needs reserved room under every rules card and the fit check at three text sizes; next round with the hint work |
| Half-faded line above the pinned "Next"; 88px thumbnail of a wide figure (wave 4 review 2, carried) | HCI | Deferred: as the D-50 rows |
| Capture gaps: goal "ready", 200% zoom, 390px, screen reader, the goal card in Dark, at Larger and with keyboard focus, the middle of the card at 1280x800, Today on day 9 after "Keep my plan", Italian dates on the 1st, 8th and 11th, the crossing scene and lettered panel at Larger (wave 4 review 2) | Reviewers | Not FE's: the Tester's run. `goal-fit.spec.ts` gives the clock pattern for the day-9 states |
| EN word sheet for "non"; "New to you" rows counted as mistakes (wave 4 review 2, carried) | SME | Not FE's: as the D-50 rows (SME edits `traps.json`; the PO records the count) |
| DEF-07 gate rows on bases 1000 and 5000 (wave 4 review 2) | SME | Not FE's: BE runs them and the Tester reports them; DEF-07 stays an open S1 (D-49) |
| At 60 minutes 13 days is tight and 12 days not reachable while on track needs about two months (wave 4 review 2) | UX | No change asked: for the SME, to check that the tight sentence does not read as encouraging |
| "Ripassa le parole" outlined or hidden when no kept word has a text; or say so on the word sheet before keeping (wave 4 review 3) | HCI | Rejected again (as the D-48 row): the button practises the statements the words came from, which is useful with no text, and it is the screen's only action, so it stays filled (US-11, as Mistakes, D-44). A line on the word sheet is content for the SME and UX |
| Hint 2 under the step list, so "Start" does not move about 84px (wave 4 review 3, carried) | UX | Deferred again: UI-SPEC 8 puts each hint next to the thing it explains (the reason line), and hint 2 opens once per learner; moving or floating it needs the fit check at three text sizes. Usability round |
| Rules "Next" pinned on every card; end the fade on a whole line or add a "more below" cue (wave 4 review 3, carried) | UX, HCI | Deferred: as the D-50 and D-51 rows (line measuring on every resize, reserved room under every card). Usability round |
| No-date window narrower, early date only after the check; Result and Progress a day apart (wave 4 review 3) | UX, HCI, product, SME | Not FE's: the window is BE's model (D-49 first follow-up defect, D-51 measured target); the Tester numbers the defect. The day apart is the study done between the two screens; BE to confirm |
| One rule for "question" against "statement" in English (wave 4 review 3, carried) | UX | Not FE's: the PO records the rule; FE aligns the strings after that |
| Privacy names the Windows update check; PRD US-15 edit (wave 4 review 3, carried) | UX, product | Not FE's: ships with DEF-30 at v0.6; the PO records it and edits the PRD |
| Capture gaps: goal "ready" with a date, 200% zoom, 390px, screen reader, goal card in Dark, at Larger and with focus, the screen after "Study 65 minutes" or "Ask to move", Settings exam date row, Italian "1°", Today after "Keep my plan" on day 9, notices and error cards, "Start" under the card at Large and Larger; `A-early/04-mistakes-empty` shows 7 mistakes; D-done 04 and 05 the same shot (wave 4 review 3) | Reviewers | Not FE's: the Tester's run and seeds |
| Progress "Tight" from the tab at 1024x640 has the options at the fold; 88px thumbnails of wide figures; small figures with text inside the mock with no enlarge cue; crossing letters small at Larger (wave 4 review 3) | UX, HCI, SME | Deferred: the tab opens at the road by design (the link opens at the goal); thumbnails and figure cues as the D-50 row; the crossing scene goes to the Designer against D-12 |
| Statement capitalisation, "E'" for "È", gendered Italian ("pronto", "tranquillo"), EN word sheet gloss repeated (wave 4 review 3) | UX, product, SME | Not FE's: statement text and `content/lang/en/traps.json` are content; the gendered goal strings are the SME's text and change when the SME gives a neutral form |
| Today tight card: three tab stops before "Start" every day (wave 4 review 3) | HCI | Accepted by D-51; listed for the usability round (US-17) |
| Italian practice: "Spiegazione scritta per questa app" inside the blue-ruled Why block (wave 4 review 3) | HCI | Not changed: the order D-51 asks for is met; the nesting is small and goes with the next practice layout change |
| Rank-1 reason "This costs you the most errors." against the bars; softer "You risk the most errors here." (wave 4 review 3) | product | Deferred to the PO and BE: the ranking (D-44) and its wording are theirs; FE changes the string when they pick one |
| Tight-low card helper "6 March is the first date that looks reachable today." (wave 4 review 3) | product | Not taken: as the D-51 row; the 120-minute line covers it, accepted by the reviewer |
| "New to you" rows counted as mistakes (wave 4 review 3, carried) | product | Not FE's: the PO records it (as the D-50 row) |
| English meaning in each debrief row under an open Why (wave 4 review 3) | product | Deferred to the SME and UX to rule; UI-SPEC 5.8 changes with that ruling |
| A full mock as step 3 on the second study day at 5 to 11 errors (wave 4 review 3) | product | Not FE's: the plan is BE's; SME and BE to say whether it is intended |
