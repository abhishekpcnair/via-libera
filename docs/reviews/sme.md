# Review: SME (exam and content)

Reviewer: SME. Date: 20/12/2026. Docs read: PLAN, PRD, EXAM-AND-CONTENT, UI-SPEC, TECH-DESIGN-FE, TECH-DESIGN-BE, TEST-PLAN.
Numbers marked "recounted" were counted on `patente-src/bank/quiz.json` during this review.
Severity: **blocker** = SME veto until settled; **major** = fix before the story is built; **minor** = fix when convenient.

## Answers to open questions put to the SME
| Question | Answer |
|---|---|
| UI OQ2, mock pause | The real exam has no pause. The clock keeps running. "Stop for now" in a mock abandons it: answers are kept as events, but it is not a scored mock (not in the chart, not in the milestones). |
| UI OQ4, "Non lo so" in practice | No in v1. Check only. In the exam a blank is an error, so practice should train answering. |
| UI OQ6, alt text | Ship a neutral visual description (shape, colours, symbol, layout), never the sign's name or meaning. Built from the audited figure descriptions (S-08). |
| UI OQ7, "Non lo so" in the Result | See S-05: the model treats it as "does not know", but E never assumes worse than a coin flip. The Result says a blank counts as an error at the exam. |
| UI OQ8, short check | No second check length. Keep 60, allow leaving early (PRD US-08 already gives a plan). |
| UI OQ9, pass/fail words | "Superato / Non superato". The official outcome words are "Idoneo / Respinto"; "Respinto" is too harsh for a study aid. |
| BE §10, M0 threshold | M0 "Check" is done when the 60-statement check is finished or 60 own answers exist. Not 120. |
| BE §10, English notes | The personal `notes.json` does not ship. `notes.en` is rebuilt from the new `notes.it` (EXAM §7). |
| FE §13, alt text | Same as OQ6. |

## Objections

### S-01 (blocker) Bank size and exclusion count differ between docs
- PRD §3 says "6,953 of 7,139" in scope and "the 186 unverified questions" out. PLAN risks also say 186.
- EXAM §4 says 146 unverified, 9 duplicate pairs, v1 bank 6,984. Recounted: 146 unverified, 9 duplicate pairs, 6,984 kept. EXAM is right.
- **Proposal**: PRD uses 6,984 and 146. DECISIONS records that PLAN's 186 is superseded. Other docs point to EXAM §4 for the number and do not repeat it.

### S-02 (blocker) Duplicate ids: BE fails the build, EXAM keeps the first row
- BE §7 step 1: "Fail on a duplicate qid". EXAM §4: keep the first row of each of the 9 pairs. The source bank has 9 pairs, so the BE rule fails every build.
- **Proposal**: `build-content` drops the second row when text and answer are equal, and fails only when a duplicate id has a different text or answer. The pair across chapters 15 and 16 stays in chapter 15. `content:check` then fails on any duplicate in the output.

### S-03 (blocker) The quota table is not proven for the list we ship
- `DOUBLE=[4,11,12,16,21]` comes from the summary sheet published with circolare 19281 of 05/07/2024, the circular of the **new** list. We ship the **2021** list. Nothing in the docs shows that exams on the 2021 list use this table.
- E, the mock draw, the selection weights and the M2 threshold all rest on it.
- **Proposal**: before v0.2, test it on the 61 autoscuola mocks already collected (1,830 statements): count statements per chapter per mock. Accept the table if at least 95% of mocks have exactly 2 in each of the five chapters and 1 elsewhere. Write the result in `docs/audits/quota-<date>.md`. If it fails, the SME sets the table from the observed counts and DECISIONS records it. About says where the table comes from.

### S-04 (major) The 25 mock statements that did not match the list are unexplained
- EXAM §3: 1,805 of 1,830 autoscuola mock statements match the 2021 list. The other 25 (1.4%) are not explained. If they are among our 146 excluded rows, a learner will meet statements in the exam that the app never shows (about 0.4 per exam).
- **Proposal**: list the 25 in the same audit file: in the bank and excluded, in the bank and verified with a text difference, or not in the bank. If more than 5 are excluded rows, finish Step 0 (rebuild from the PDF) inside v0.2 instead of leaving it optional.

### S-05 (major) "Non lo so" is scored as wrong, which makes E too high
- BE §4.1 counts "Non lo so" as wrong. In a mock and in the exam the learner must answer and is right half the time. A learner who is honest in the check gets a worse headline than one who guesses. That breaks the PRD's first priority (predictions match mock results).
- The model also has no guessing floor: `P = σ(θ − b)`, while a learner who answers a true/false statement is never below 50%.
- **Proposal**: (a) for θ, keep "Non lo so" as "does not know"; (b) for E and pass chance, floor the predicted P(correct) at 0.5; (c) the simulator gets a persona who uses "Non lo so" often, and the E-to-mock gate must hold for it; (d) Result adds one line: "At the exam, a blank answer counts as an error."

### S-06 (major) Result after 60 answers promises more than the data holds
- 60 answers over 25 chapters and 656 subtopics is about 2 per chapter. "Your 3 weakest topics" is mostly chance at that point. "About 7 errors" as one number is too sharp; PRD US-05 shows a range only below 60 answers, so the Result (exactly 60) shows a single number.
- **Proposal**: Result shows a range ("between 5 and 9 errors") until the 10th–90th band (`passBand`) is 3 errors wide or less. "Weakest topics" on the Result are chapters, worded "likely weak so far", and a chapter appears only with at least 3 answers and 2 wrong. Test: on simulated learners the true weakest chapter is among the 3 shown in at least 60% of runs; if not, the list is replaced by 6 fixed areas (signs, right of way, rules, speed and distance, vehicle and documents, safety).

### S-07 (major) "You pass with 3 or fewer" invites booking at E = 3
- A learner with E = 3 fails about half the time. The engine's ready target is 1.8, but no screen says so; Result, Debrief and Progress only repeat the pass mark.
- **Proposal**: UI-SPEC adds one fixed sentence wherever readiness is shown: "To be safe, aim for about 2 errors or fewer in your mocks." (IT: "Per stare tranquillo, punta a circa 2 errori o meno nelle simulazioni.") "Book the exam" keeps the source rule (3 mocks in a row with 2 errors or fewer on 3 days).

### S-08 (major) Figure-based Why texts: the full check leaves out about 660 figure statements
- `why.json` for every figure statement was written from a description of the picture, not the picture. EXAM §8 fully checks the sign chapters and chapter 13 only. Chapters 5 (242 of 260 with a figure) and 6 (224 of 253) are left to sampling, yet vigile positions are rated "exam killers" in EXAM §6.
- **Proposal**: (a) audit the 413 figure descriptions first, with the picture open; one wrong description spoils every statement on that figure; (b) the full check covers every statement with a figure (3,983 before exclusions), in both languages; (c) the zero-contradiction rule applies to all of them.

### S-09 (major) Figures can shrink to 120px; crossings and panels become unreadable
- UI-SPEC §4: the figure shrinks first, down to 120px. Crossing figures (vehicles lettered A, B, C…), pannelli integrativi and direction signs carry small text that decides the answer.
- **Proposal**: minimum 180px for any figure. Every figure opens enlarged on click or Enter (the `Lightbox` in FE §3) in the Check, practice and the mock. Screenshot review adds one crossing and one panel figure at 1024×640 and the largest text size, judged readable by the SME.

### S-10 (major) Difficulty prior: EXAM and BE describe two different formulas
| Point | EXAM §6 | BE §4.1, §4.2 |
|---|---|---|
| Subtopic rating | 1 to 5, (r − 3) × 0.4 | −2 to +2, added raw |
| Zero point | 0 = average statement | `w0` set so a new learner has E = 6.0 |
| Clamp | ±1.5 | none |
| Trap term | neg, abs, lim; abs depends on true/false | `trap` is 1 for neg or abs only; no lim; no true/false interaction |
| Length | per standard deviation, cap +0.3 | "length bucket" |
- **Proposal**: EXAM §6 is the spec (SME veto on the signs). BE keeps `w0` as a separate global offset on top of the clamped `b`. `trap` covers neg, abs and lim. `priors.json` stores `r` 1–5 and the reason line.
- Also: 20% wrong (E = 6) for a learner with no answers is optimistic for a true beginner. Before the check is done, show no number at all.

### S-11 (major) The 2024-list sentence will go stale inside an offline app
- About says the 2024 list "is not yet in use". An installed copy keeps saying it after a start decree. A learner would study the wrong list.
- **Proposal**: the sentence carries the check date ("As of December 2026…"). The go/no-go report (TEST-PLAN §6) adds an SME line: "MIT list page checked on <date>", required at RC and v1.0. If a start date is published, an app update shows a one-time notice on Today.

### S-12 (major) "Move the date" is not the learner's to decide
- UI-SPEC §5.11 offers "Move the date to about 2 April". Exam dates are set through the autoscuola or the Motorizzazione, inside the validity of the application and with a limited number of attempts. The button reads as if the app moves the exam.
- **Proposal**: wording "Ask to move your exam to about 2 April" / "Chiedi di spostare l'esame verso il 2 aprile", with a helper line "Your driving school can tell you if this is possible." The button only changes the date stored in the app. The count stays at two options (PRD US-06).

### S-13 (major) Milestones: thresholds depend on the legacy quota, and names do not map
- M2 in the source uses "7% for chapters with quota ≥ 1.4" (the legacy size-weighted quota, "the two biggest sign chapters"). With the exact table that test picks other chapters.
- M0 needs 120 answers; the check gives 60. M1 in the source is "Reading" (trap words); PLAN's second stage is "Basics".
- BE §4.5 says mocks keep "a 7-day gap"; the source uses 7, then 3, then 2 days near the end. Near the exam a learner needs a mock every 1 to 2 days.
- **Proposal**: M0 = check finished (60). M1 keeps its rule and is named "Trap words" / "Parole trappola", not "Basics". M2: 7% for the five quota-2 chapters, 10% elsewhere. Mock gap: 7 days until M2, 3 days after M2, 2 days from M4. All written in BE §4.7 and UI-SPEC §5.10.

### S-14 (major) A mistake can be closed by two lucky guesses
- BE §4.3 closes a tracked mistake at stability ≥ 21 days with 2 right answers on 2 days. On true/false, pure guessing does that one time in four.
- **Proposal**: closing needs 3 right answers on 3 different days, or 2 right plus 1 right on a sibling with the opposite answer (the "s" mode). Check-phase "Non lo so" items enter review as "new to you", not as mistakes, since the learner never saw the answer.

### S-15 (major) Calibration and gain gates are defined three ways
| Gate | PRD | BE | TEST-PLAN |
|---|---|---|---|
| Learners | 200 runs, 4 types | 200, 6 personas (40 on PR) | at least 500, 5 profiles |
| Bins | not said | 10 equal-mass | 10 equal-width |
| Engine gain | lower E in 80% of runs | lower mean and 5 of 6 personas | "lower E" |
| Unreachable date | zero misses | precision and recall ≥ 0.8 | always warns |
| Achievable days | ≥ 80% | 75–85% | not listed |
- **Proposal**: TEST-PLAN §5 is the one definition; PRD and BE link to it. From the exam side: the simulator must include a weak-Italian reader and a learner with many "Non lo so"; the unreachable gate is PRD's (zero cases shown as reachable; false alarms up to 20%), because a false "you are on track" costs an exam attempt.

### S-16 (major) Trap-word false rates can teach a wrong shortcut
- EXAM §7 `traps.it` shows the bank's false rate for a word. "Sempre: 71% false" read alone becomes "sempre = falso", wrong 3 times in 10.
- **Proposal**: every trap entry shows the true example first and ends with a fixed line: "Non basta la parola: leggi tutta la frase." The rate is worded "spesso falso, non sempre". The audit of `traps` checks that the line is present.

### S-17 (minor) Missing Why has no defined behaviour
- BE §7 lets a pack ship with 99% coverage (up to 70 statements without Why). UI-SPEC opens Why on every wrong answer.
- **Proposal**: 100% coverage for `why.it` and `why.en` on the v1 bank; the build fails below that. If a Why is withdrawn after a report, the UI shows "No explanation yet" with the report link.

### S-18 (minor) Severity of a wrong Why
- TEST-PLAN §7 lists "wrong Why text" as an S2 example, and also says an SME veto is S1.
- **Proposal**: a Why that contradicts the official answer or misdescribes a figure is S1. A thin or unclear Why is S2.

### S-19 (minor) The check takes longer than "about 15 minutes" for weak readers
- 15 minutes is 15 seconds a statement. The exam allows 40. A B1 reader needs 20 to 25 minutes.
- **Proposal**: "about 15 to 25 minutes; you can pause". The Check never shows a clock.

### S-20 (minor) Italian strings
| Now | Proposed |
|---|---|
| "Oggi circa 7 errori. Si passa con 3 o meno." | "Oggi faresti circa 7 errori. Si passa con al massimo 3." |
| "Si passa con 3 errori o meno" | "Si passa con al massimo 3 errori" |
| "Non superato: 6 errori. Si passa con 3 o meno." | "Non superato: 6 errori. Si passa con al massimo 3." |
- The Italian interface says "domande" (as About already does); learners do not say "affermazioni". EN keeps "statements".

### S-21 (minor) Two statements from a quota-2 chapter should not be near-copies
- `examDraw` picks at random inside a chapter. Two statements from the same subtopic (often the same figure) make the mock unlike the exam.
- **Proposal**: in a quota-2 chapter the two statements come from different subtopics and different figures. Added to the draw invariant in TEST-PLAN §2.

### S-22 (minor) "Slow" answers and weak readers
- BE §4.3 grades a right but slow answer as "Hard" against the learner's median time. Long statements are slow for everyone, most of all for weak-Italian readers.
- **Proposal**: compare time per character, not raw time, and never grade "Hard" from time alone in the first 100 answers.

### S-23 (minor) Corrections to EXAM-AND-CONTENT (my own doc)
- §4: after exclusions the bank has 3,504 true of 6,984 (50.2%, recounted); the build check uses this pair, not 3,572.
- §8: 2,856 sign-chapter statements after exclusions, not 2,841 (recounted).
- §2: add the evidence for the quota table once S-03 is done.

### S-24 (minor) Accessibility persona and the real exam
- P4 is a screen-reader user. The group that most often needs support for this exam is learners with dyslexia, who rely on hearing the text. Nothing in v1 reads statements aloud.
- **Proposal**: keep P4 for keyboard and screen-reader checks. Add "read the statement aloud (Italian voice, on the device)" to the post-v1 backlog and record the gap in DECISIONS.

## Checked and agreed
- 30 statements, 20 minutes, 3 errors or fewer, a blank is an error, statements only in Italian, no help in a mock.
- Excluding all 146 untraceable statements everywhere.
- VERO and FALSO neutral and equal; trap words highlighted only after the answer; English only after the answer.
- The simulator's forgetting curve differs from FSRS, so the engine is not graded against itself.
- The ministry text as the only authority, and the "looks wrong" report link.

## Not verified in this review
- The start status of the 2024 list and the wording of circolare 19281 were taken from the source notes; no web check was run today (see S-11).
- The 61 autoscuola mocks were not re-read; S-03 and S-04 ask for that work.
