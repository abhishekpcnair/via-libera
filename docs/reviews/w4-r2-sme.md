# SME review: captures w4-r2

Role: SME (exam accuracy, Italian and English wording). Date: 22/12/2026.
Capture: `test-results/w4-r2/`, `main` at `09dc80b` (pushed). Checked against `UI-SPEC.md`, `PRD.md` and `DECISIONS.md` up to D-50.

Verdict: **1 blocker, 10 issues.** Both blockers of w4-r1 are fixed on screen. No exam fact, statement, figure or explanation that I opened is wrong. The blocker is Italian grammar in the goal sentences.

## 1. Scope seen

- **Full sets, every screen opened**
  - `light/en-1024x640`: all 62 files.
  - `light/it-1024x640`: all 63 files.
  - `states/en-1024x640`: all 99 files (A-early, B-goal, C-mock, D-done).
- **Part**
  - `states/it-1024x640`: 60 of 87 (all of A-early, C-mock and D-done; B-goal day 1 in full and the day-9 tight set; the rest are day-9 repeats of screens read in English).
- **Variants sampled**
  - `largest/it-1024x640`: `06`, `10`, `18`, `29`. `largest/en-1024x640`: `32`, `37`.
  - `dark/en-1280x800/18`, `dark/it-1024x640` mock figure and Progress.
  - `keyboard/it-1280x800/23-debrief`, `reduced/en-1280x800` Result.
  - `states/it-1280x800/B-goal/29-day9-today-goal-tight`.
- **Also read**: `index.md`, `summary.txt`, the goal lines of `findings.jsonl`, `src/model/engine/goals.ts`, the goal and debrief strings in `src/i18n/en.json` and `it.json`, `Debrief.tsx` (exam-terms line), `test-results/gates/gates.md`.
- **How**: sheets of six screens at 75% size. All text was readable. Pixel-level layout is not judged here.
- **Not seen, so not judged**
  - Goal "ready" (Book the exam).
  - The collapsed goal line on Today after "Keep my plan" on a day when Today shows the notice. The two kept shots of Today are on day one, when Today shows no notice (D-29).
  - A crossing scene and a lettered panel at 1024x640 with Larger text (D-12). Still not in the capture.
  - The pace line, the content notice, the update notice, the install card, error cards, layouts under 720px.

## 2. Blockers

### B1. Italian: wrong article before dates on the 1st, 8th and 11th

- **Seen**
  - `states/it-1024x640/B-goal/02-progress-goal-no-date`: "tra il 31 dicembre e il 11 marzo".
  - `B-goal/09`, `12`, `15` (button on the goal card): "Chiedi di spostare l'esame verso il 11 marzo".
- **Cause**: the strings hold a fixed "il" in front of `{date}`. The same fault waits in every string built this way:
  - `review.goal.onTrack` ("La tua data, il {date}"), `review.goal.behind` ("entro il {date}"), `review.goal.tight` ("Per il {date}").
  - `review.goal.noDate`, `noDateGuess`, `noDateBy`, `noDateByGuess` ("tra il {lo} e il {hi}", "verso il {hi}").
  - `review.goal.move` ("verso il {date}"), `daily.pace` ("verso il {date}").
  - `settings.restore.summary_one` and `_other` ("del {date}").
- **Rule broken**: UI-SPEC 7, "Dates and numbers follow the interface language". "il 11 marzo" and "il 8 marzo" are not Italian. They hit about 1 date in 10, on the sentence and the button the learner reads most closely. An Italian reader takes it for machine translation, and then doubts the rest.
- **Fix**: one date helper that returns the date with its article, used by all the strings above.
  - Days 8 and 11: "l'8 marzo", "l'11 marzo"; with "di": "dell'8", "dell'11".
  - Day 1: "il 1° marzo"; with "di": "del 1° marzo".
  - All other days: "il 12 marzo", "del 12 marzo".
  - Unit case: days 1, 8, 11 and 12 through every string in the list, in Italian.
- The first-run Result is not affected ("in questo periodo: 9 gennaio – 21 agosto"). English is not affected.

## 3. Rulings asked by the Tester

### R1. First-run Result: tight and not reachable carry no action (Tester finding 1)

- **Ruling: accepted. The first-run Result is exempt from the options.** D-50 and UI-SPEC 5.4 ("No goal card and no options on this screen") stand.
- **Why**: the Result is a first guess from 60 answers, with one job and one button (US-09). A "move your exam" button on that screen would give the guess more weight than it has. The options are on Progress the same day and on Today from the second day.
- **Conditions**
  1. A DECISIONS entry amends D-49 in two places: "Tight and not reachable both always carry the actions of D-09" applies to the goal card on Today and Progress; the unit case reads "tight renders the tight text on Today, Progress and Result, and the options on Today and Progress". The Tester accepts the same entry.
  2. The Result says where the options are, for both states. Today the not-reachable Result ends with "We will check again after a few days of study." and the tight Result ends with nothing. On day one Today shows no goal card either (D-29), so the learner is told the date is in doubt and is not told what to do. Add after the sentence, for tight and not reachable:
     - EN "Progress shows what you can do. We will check again after a few days of study."
     - IT "In Progressi trovi cosa puoi fare. Ricontrolliamo dopo qualche giorno di studio."
- With both conditions met this is not a blocker.

### R2. Today: "Start" below the fold under the goal card at 1024x640 (Tester finding 2)

- Not a content matter. The card above the route is right for the learner (D-50). UX decides the layout. No objection from the SME either way.

### R3. Italian elision (Tester finding 3)

- Confirmed and wider than reported: see B1.

## 4. Issues

1. **The no-date window is very wide and does not agree with the hours line beside it.**
   - `light/en-1024x640/09-result`: "A first guess: 11 to 43 hours of study to be ready. At 30 minutes a day you could be ready between 15 January and 6 September." 43 hours at 30 minutes a day is the middle of April. 6 September is about 129 hours.
   - Same in `light/it-1024x640/09` (16 gennaio – 16 settembre), `A-early/02` (9 January – 21 August), `B-goal/01` at 60 minutes (31 December – 27 February against 8 to 38 hours).
   - The screen does what D-50 says, and I asked for that rule (option 1). The clash between two sentences on a date is gone. What I did not foresee is the size of the far-date margin at 30 minutes, the default: an eight-month window on the first screen a learner trusts.
   - The cause is the on-track test, not the wording. It is the first follow-up defect of D-49 ("reachable dates are still warned"). Please add this case to that defect as a target BE can measure: the default profile (30 minutes, a middling check) and the end of its window.
   - Until the model moves, the text should say that the far date is the safe one, not the forecast. Proposed, replacing `first-run.result.goalNoDate` and `review.goal.noDateGuess`:
     - EN "At 30 minutes a day: 15 January at the earliest. Today a date from 6 September on looks reachable. This narrows as you study."
     - IT "Con 30 minuti al giorno: non prima del 15 gennaio. Oggi una data dal 6 settembre in poi sembra raggiungibile. La stima si restringe man mano che studi."
   - Must be settled before v1.0. Not a blocker of this round: no rule is broken.
2. **English debrief has no exam-terms line.** `light/en-1024x640/31-debrief`, `states/en-1024x640/C-mock/04` and `06`: nothing under the verdict. Italian shows "(all'esame: idoneo)" and "(all'esame: respinto)". `Debrief.tsx` shows the line only when the language is Italian. UI-SPEC 5.8 and D-45 say "always". The English reader sits the same Italian exam and needs the two words more than the Italian reader does. Show it in English too:
   - "(at the exam: idoneo)" and "(at the exam: respinto)", the Italian word with `lang="it"`.
3. **A tight date with only a far move reads as two different messages.** `B-goal/09-progress-goal-tight-low`: "Your date, 4 January, is tight ... you may not be ready in time", and the one button is "Ask to move your exam to about 27 February", 54 days later. One day earlier (`12`, 3 January) the state is "Not reachable" with the same button. The rule is D-49 as written and I do not ask to change it. The card should say why the date is so far. Add under every move button, above the driving-school line:
   - EN "27 February is the first date that looks reachable today."
   - IT "Il 27 febbraio è la prima data che oggi sembra raggiungibile." (with the article helper of B1)
4. **"Your weakest topic" sits on the topic with the best bar of the three.** `states/en-1024x640/B-goal/01-result-no-date` and Today: Safe distance, 6 of 10 right, is first and is called "Your weakest topic"; Road accidents, 1 of 4 right, is third. The order is the engine's one ranking (D-44), which weighs the exam share, so the order is right and the word is not. The deferred row in DECISIONS (weakest on 3 answers) covers part of it. Proposed for rank 1:
   - EN "This costs you the most errors. About 2 questions in the exam."
   - IT "Qui rischi più errori. Circa 2 domande all'esame."
   - Rank 2 and 3 ("One of your weakest topics") can stay.
5. **A mock that ran out of time does not move the estimate.** `C-mock/06` and `07`: "Not passed: 25 errors" (1 wrong, 24 not answered), and Progress says "At this pace you could be ready by about 27 December", five days away. The knowledge estimate may well be right. The learner still failed on time, and the exam has the same clock. For BE: say whether unanswered statements at time-up count toward readiness. Until then, when the last mock was not passed, Progress should not say "ready by about" a date inside the next week without a second line:
   - EN "Your last mock was not passed. Pass one before you trust this date."
   - IT "L'ultima simulazione non è stata superata. Superane una prima di fidarti di questa data."
6. **EN word sheet still repeats the gloss.** `light/en-1024x640/17-practice-word-sheet`: "not", then "Not. It negates...". DECISIONS gives this edit to the SME (`content/lang/en/traps.json`). The text for "non": "It negates: it flips the meaning of the statement. Read the statement without «non», decide, then flip your answer." The same cut applies to any other entry that starts by repeating its gloss. I will make the edit when a task names that file.
7. **"New to you" rows are still counted as mistakes** (`light/en-1024x640/34-mistakes`: "7 mistakes" with two "New to you" rows). I accepted the count for v1 if the PO records it. The DECISIONS row says "PO to record". Still to do.
8. **Result, tight: the Italian card is three lines of small text with no pointer.** Covered by R1, condition 2. Listed so it is not lost if R1 goes another way.
9. **Capture gaps the SME still needs** (for the Tester):
   - One crossing scene and one lettered panel at `largest`, 1024x640, in practice or the mock, named so they can be found (D-12, asked in w4-r1).
   - Today on day 9 after "Keep my plan", tight and not reachable, to see the collapsed line there.
   - An exam date on the 1st, 8th and 11th in Italian, after B1 is fixed.
10. **Spec drift, no change to the app needed.** UI-SPEC 5.5 still gives the pace line as "you are ready around 20 April" with no article rule; UI-SPEC 5.11 should carry the new lines of R1 and of issues 1 and 3 once they are decided.

## 5. Checked and correct

- **w4-r1 B1 (tight)**: fixed. Tight has its own sentence, clock icon and word on Progress, Today (day 9), the first-run Result and the line after "Keep my plan", in both languages. "Study 65 minutes a day" is first on the tight date next to the boundary. Tight never says "reachable" or "on track".
  - I checked the 65 against `planGoal()`: day 9, 66 days left, first on-track day 73. The top of the range with the margin needs just over 60 minutes, rounded up to 65. The move is at least 7 days and is the first on-track date when that is later.
- **w4-r1 B2 (two sentences that clash)**: fixed. The window ends on the first on-track date in all four runs. On track is shown from that date on. See issue 1 for what this costs.
- **Other w4-r1 fixes seen**: the year on the list check date in both languages; "No open mistakes. New ones appear here after practice." under "4 learned"; road ticks only up to "You are here"; due mistakes before the mock after 8 idle days, as "part 1 of 2" and "part 2 of 2"; "could be ready" before 5 study days; "ready by about" when the window starts today; "Oggi non hai errori da ripassare. Puoi esercitarti lo stesso."; EN Privacy "the version of the explanations"; "Development build" / "Versione di sviluppo".
- **Goal words**: "On track / In linea", "Tight / Tempi stretti", "Not reachable / Non raggiungibile". Confirmed as the SME words. "Ricontrolliamo dopo qualche giorno di studio." and "Eccoti di nuovo. Il tuo piano è aggiornato per oggi." are good Italian.
- **Exam facts** on Check intro, Mock confirm, Practice tab, Help, Result, Debrief: 30 statements, 20 minutes, pass with 3 errors at most, a blank counts as an error. EN says "statements", IT says "domande". VERO and FALSO stay Italian in English.
- **Per-topic counts** stay hedged: "About 2 questions", "usually 1 question", "Circa 2", "di solito 1".
- **Rules cards**
  - EN "Seat belts, helmets and safety": belt for driver and all passengers, also on short trips; the airbag does not replace the belt; head restraint at head height; belt and helmet replaced after a hard impact; helmet type-approved and fastened; no petrol or solvents on the helmet. Correct.
  - IT "Sorpasso": the table for dosso, curva, cunetta and strada dissestata; the list of where overtaking is forbidden (bends and humps with poor view on one lane each way, junctions without lights or an officer, level crossings without barriers and without lights, a vehicle stopped for pedestrians, a vehicle already overtaking, the sign or the solid line, the tram at a stop with no island); two carriageways or two lanes each way lift the ban on bends and humps. Correct.
  - Both carry the "written for this app" line.
- **Why and English meaning** on every practice and debrief screen opened agree with the official answer and with the figure. Among them: motor caravans and mirrors; the anti-glare mirror position at night; seat first, then mirrors; mirrors in built-up areas; head restraints and the centre mirror; parking in a disabled bay costs points; a modified engine and exhaust; give way is a "segnale di prescrizione" in both languages.
- **Official answers** on the debrief rows opened are those of the list: 130 km/h with a "carrello appendice"; helmet not required on every quadricycle; cold sweat in shock; load overhang at the front; the "INCIDENTE" display; snow chains that are not type-approved; a motorcycle passenger need not be an adult.
- **Figures** opened: stop, give way (plain and with the "STOP 320 m" panel), priority road, both alternate one-way signs, no overtaking, no buses, lorry weight limit, roundabout, end of cycle and pedestrian path, double bend, road works, fuel station, the river name sign, flood and steep-climb panels, "passo carrabile", bus stop zigzag, double solid line, barrier, "SS 2". Each matches its statement. In Dark they sit on the light ground.
- **About, Help, Privacy, Licences** in both languages: not affiliated with the Ministry or a driving school; numbers are estimates; "checked on simulated learners only"; passing mocks is no guarantee; the 2021 list and its source; no licence named for the figures; the screen-reader limit for figures; "A Windows installer is coming."
- **States**: early Result with "A first guess" and "No clear weak topic yet."; "More than 10 errors. That is normal at the start."; date passed with "Set a new date" on Today and Progress, and the Settings sentence on the Result; Welcome back with no count of missed days; time-up debrief with "1 wrong, 24 not answered"; debrief with no errors; empty Mistakes with "Start a practice block"; empty Words; empty mock chart; "Done for today"; the backup card on day 41.

## 6. Open on the SME side (not screen findings)

- **D-49 and DEF-07**: `test-results/gates/gates.md` (base 1,000,000) now shows every D-49 row passing, with the finite-hours row at 403 of 411 = 0.981. That meets my condition of 0.95 on the held-out base. I still need the same rows on bases 1000 and 5000 and the Tester's report that carries them. Until then my acceptance stays conditional and DEF-07 stays an open S1. No gate limit is changed by this review.
- **List check**: `content/list-check.json` is dated 22/12/2026. Its caveat is unchanged: the portal PDF replaced on 21/09/2026 has not been compared with the 2021 source. The check is repeated before every deployed release (D-17).
- **D-12**: the judgement on a crossing scene and a lettered panel at Larger is still owed, for want of the screens (issue 9).
- **Content edit owed by the SME**: `content/lang/en/traps.json`, issue 6.
