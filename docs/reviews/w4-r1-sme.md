# SME review: captures w4-r1

Role: SME (exam accuracy, Italian and English wording). Date: 22/12/2026.
Capture: `test-results/w4-r1/`, local `main` at `32145ef` (not pushed). Checked against `UI-SPEC.md`, `PRD.md` and `DECISIONS.md` up to D-49.

Verdict: **2 blockers, 11 issues.** No exam fact, statement, figure or explanation that I opened is wrong. Both blockers are about what the app says on the exam date.

## 1. Scope seen

- **Full sets, every screen opened**
  - `light/it-1024x640`: all 66 files.
  - `light/en-1024x640`: all 64 files.
  - `states/en-1024x640`: all 55 files (A-early, B-goal, C-mock, D-done).
- **Part**
  - `states/it-1024x640`: 43 of 55 (all of D-done, 9 of 10 C-mock, 7 of 10 A-early, 21 of 29 B-goal; the 12 left out are `-bottom` shots and day-9 repeats of screens I read in English).
- **Variants sampled at full size**: `largest/it-1024x640/29`, `largest/en-1024x640/18`, `dark/en-1024x640/05` and `18`, `dark/it-1280x800/37`, `keyboard/it-1280x800/12`, `reduced/en-1280x800/31`.
- **Also read**: `index.md`, `summary.txt`, the goal strings in `src/i18n/en.json` and `it.json`, `reviewGoal()` in `src/app/api.ts`, `planGoal()` in `src/model/engine/goals.ts`, `content/list-check.json`.
- **How**: the full sets were read as stacked sheets at 78% size. All text was readable. Pixel-level layout is not judged here.
- **Not seen, so not judged**
  - Goal "ready" (Book the exam), and a tight date on the first-run Result (the Tester says neither can be captured yet).
  - A crossing scene and a lettered panel at 1024x640 with Larger text (D-12 asks the SME to judge them). The sets I opened at that size show sign figures only.
  - The pace line, the content notice, the update notice, the install card, error cards, layouts under 720px.

## 2. Blockers

### B1. A tight date is told "you will not be ready" (DEF-07, D-49)

- **Seen**
  - EN `B-goal/04-progress-goal-tight`: "At 60 minutes a day you will not be ready by 24 February." One button: "Ask to move your exam to about 25 February".
  - IT `B-goal/04`: "Con 60 minuti al giorno non sarai pronto entro il 4 marzo." Button: "Chiedi di spostare l'esame verso il 5 marzo".
  - The same on Today on day 9 (`14-day9-today-goal-tight`), and in IT `11-day9-progress-goal-on-track` (20 marzo, move to 21 marzo).
  - Tight and not reachable are the same card: same text, same colour, no icon.
  - `en.json` and `it.json` hold no tight string. `GoalStatus.kind` in `api.ts` has no tight state. The engine has it (`goals.ts`, `state: 'tight'`).
- **Rules broken**
  - D-49 "On screen": tight gets its own text, never the not-reachable text; the states differ by icon and text; "tight renders the tight text and the options on Today, Progress and Result in en and it" is a unit case, S1 if it fails.
  - D-49 and D-09: "Study N minutes a day" is offered when N is 120 or less. Here N is 65 and the button is missing.
  - US-06 and PRD priority 1 (honest). By D-49's own figures about 6 in 10 tight dates can be reached. "You will not be ready" is then wrong more often than right.
- **Why it matters to a learner**: the only advice on a tight date is to ask the driving school to move the exam by one day. No instructor would say that.
- **Fix**
  1. Add the tight text I gave in D-49, unchanged:
     - EN "Your date, {date}, is tight. At {minutes} minutes a day you may not be ready in time."
     - IT "Per il {date} i tempi sono stretti. Con {minutes} minuti al giorno potresti non essere pronto in tempo."
  2. Show it on Today, Progress, the collapsed line after "Keep my plan", and the first-run Result (not `goalReachable`, not `goalHard`).
  3. Take "Study N minutes a day" from `planGoal().addMinutes` (the top of the range with the margin), not from the plain division in `reviewGoal()`.
  4. Give tight and not reachable different icons.
  5. On a tight date put "Study N minutes a day" first. A move of under 7 days is not worth a call to the driving school: when the first date that fits is that close, show the minutes option alone, or round the move to a full week. UX picks; either is fine for me.
- **Note on the hold in D-49**: D-49 keeps strings and code as they are until the in-repo gate run reproduces the figures. The engine half is in (`9afc0e0`). I have not seen that gate report, nor the exact finite-hours figure. Until both the report and the screens are in, DEF-07 stays an open S1 and this round cannot pass. No gate limit is changed by this review.

### B2. Two goal sentences on the same day cannot both be true

- **Seen** (same learner, same day, 60 minutes a day)
  - EN `B-goal/01-progress-goal-no-date`: "At this pace you are ready between 31 December and 29 January."
  - EN `B-goal/04`: with the date 24 February, "you will not be ready by 24 February", move to 25 February.
  - IT `B-goal/01`: "sarai pronto tra il 31 dicembre e il 29 gennaio". IT `B-goal/04`: 4 marzo is not reachable, move to 5 marzo.
  - So the app says "ready by 29 January at the latest", and that a date 4 to 5 weeks later cannot be met.
- **Cause**: `planGoal()` builds the no-date window from the plain hours (`hours.lo`, `hours.hi`). The on-track test multiplies the top of the range by the far margin (`farMargin`, up to 3 times). The first-run Result uses the plain window too ("you could be ready between 16 January and 21 March").
- **Rules broken**: UI-SPEC 5.10 (2) "Goal status ... always tells the truth". PRD priority 1 "honest". US-05. A learner with no date reads the window, books for mid February, enters the date, and is told it cannot be met. One of the two sentences misled them.
- **Tight wording does not cure it**: "ready by 29 January" and "24 February is tight" still clash.
- **Fix, without touching the on-track test (D-49 freezes it)**: the window must use the same margin as the verdict. The rule I ask for: *any date on or after the end of the window is shown on track.* Two ways, BE and UX pick:
  1. The upper end of the window is the first date that passes the on-track test (the same search that gives `moveTo`). The lower end stays.
  2. Drop the upper end: "At this pace, not before {lo}. Set your exam date and we will tell you if it fits." / "Con questo ritmo, non prima del {lo}. Imposta la data dell'esame e ti diciamo se ci stai dentro."
- Applies to Progress (no date), the first-run Result and the pace line. Add a unit case: for each seeded history, the window end entered as exam date gives on track.

## 3. Issues

1. **About: the list check date has no year (D-17).** EN "When we last checked (22 December) it was not yet in use." IT "All'ultimo controllo (22 dicembre)". `43-about`, both languages. In an offline app read a year later this is not a date. Show "22 December 2026" / "22 dicembre 2026". Must be fixed before a tag.
2. **Mistakes: "4 learned" above "No mistakes yet. They appear here after your first practice."** `D-done/03-mistakes-n-learned`, both languages. False for a learner who has practised for weeks. When the learned count is above 0:
   - EN "No open mistakes. New ones appear here after practice."
   - IT "Nessun errore aperto. I nuovi compaiono qui dopo gli esercizi."
3. **Progress road: "Mistakes under control" is ticked while "Trap words" and "All topics" are not, right after a mock with 25 errors.** `C-mock/07-progress-mock-chart`, both languages. A learner who has just read "Not passed: 25 errors" should not read that their mistakes are under control. A later stop should not be ticked before the earlier ones, and a failed mock on the same day should hold this tick.
4. **Today after 8 idle days starts with a full mock, and has two steps both named "Mistakes to review".** `B-goal/09`, `12`, `14`, `16`, both languages. Due mistakes should come before a mock after a long break. The two review steps should be one step, or say what differs ("Mistakes to review, part 2 of 2").
5. **Progress with no date says "you are ready between" on day one.** `A-early/06`, `B-goal/01`. The Result says "could be ready" for the same numbers. Before 5 study days use "could be ready" / "potresti essere pronto" on Progress too. `C-mock/07` reads "ready between 22 December and 27 December" on 22 December: when the first date is today, say "ready by about 27 December" / "pronto verso il 27 dicembre". Goes with B2.
6. **IT: "Oggi non hai errori in scadenza."** `34-mistakes`, `A-early/04`. "In scadenza" is bill language. Use the words of the reason code: "Oggi non hai errori da ripassare. Puoi esercitarti lo stesso."
7. **EN Privacy still says "the explanation pack".** `45-privacy-bottom`. D-47 changed the report sheet to "the version of the explanations"; the Italian Privacy page already says "la versione delle spiegazioni". Use the same words in English.
8. **Rows tagged "New to you" are counted as mistakes.** `34-mistakes`: "8 mistakes" for a topic that holds a "New to you" row, and "Practise 20 of these mistakes". D-06 says these are not mistakes. Minor: count them apart ("7 mistakes, 1 new to you") or leave the tag and accept the count. I accept the count for v1 if the PO records it.
9. **EN word sheet repeats the gloss.** `17-practice-word-sheet`: "not" and then "Not. It negates...". Start the trap text at "It negates: it flips the meaning of the statement."
10. **IT forms are masculine only**: "Sei pronto", "non sarai pronto", "potresti essere pronto", and my own tight text. Standard Italian, and I accept it for v1. One cheap gain: `review.goal.ready` as "Puoi prenotare l'esame." in place of "Sei pronto per prenotare l'esame."
11. **Spec drift, no change to the app needed.** UI-SPEC should take what the app does: the backup file is `via-libera-progress-2026-12-22.json` (5.12 says `via-libera-2027-03-03.json`); the exam-terms line "(all'esame: idoneo / respinto)" is on every debrief (5.8 says once; D-45 says always).

## 4. Checked and correct

- **Exam facts** on Check intro, Mock confirm, Practice hub, Help, Result, Debrief: 30 statements, 20 minutes, pass with 3 errors at most, a blank counts as an error, "idoneo / respinto". EN says "statements", IT says "domande". VERO and FALSO stay Italian in English.
- **Per-topic counts** are hedged as D-42 asks: "About 2 questions in the exam", "usually 1 question in the exam", "Circa 2", "di solito 1".
- **Rules cards**
  - IT "Limiti di velocità": 50 / 90 / 110 / 130 and 50 / 90 / 90 / 110 with rain or snow; 70 on some urban roads and 150 on some three-lane motorways with a sign; first three years 100 and 90; mopeds 45. All correct.
  - IT "Da km/h a metri al secondo": 36 is 10, 50 about 14, 72 is 20, 90 is 25, 100 about 28, 130 about 36, 150 about 42; reaction time about one second. Correct.
  - EN "Road accidents", both cards (duties after an accident; rain, aquaplaning, snow, ice, fog). Correct, and they carry the "written for this app" line.
- **Why and English meaning** on every practice and debrief screen opened: each agrees with the official answer and with the figure. Among them: give way is a "segnale di prescrizione"; the yellow diamond does not make you stop; 110 km/h on the motorway in rain for a car with a "carrello appendice"; mirrors in built-up areas; double parking with hazard lights. The trap word sheet for "non" shows a true example first, then a false one, then the fixed line (D-15).
- **Figures** opened: stop, give way (plain and with the 320 m panel), priority road and its end, both signs for alternate one-way traffic, merging traffic, traffic lights ahead, uneven road, police officer, barrier, mountain delineator, zebra crossing, centre line, bus lane, EU border, turn right and turn left, festive-hours panel, coolant and seat-belt symbols. Each matches its statement. In Dark they sit on the light ground (D-48).
- **About and Help**: not affiliated with the Ministry or a driving school; numbers are estimates; "checked on simulated learners only"; passing mocks is no guarantee; the 2021 list and its source; the AI note for help text and figures; no licence named for the figures. All as decided.
- **States**: early Result with "A first guess" and no weak topic claimed; "More than 10 errors. That is normal at the start."; date passed with "Set a new date"; Welcome back with no count of missed days; time-up debrief; empty Mistakes, Words and mock chart; "Done for today".

## 5. Open on the SME side (not screen findings)

- **D-49**: my acceptance stays conditional. I need the in-repo gate report on bases 1000, 5000 and 1,000,000 with the exact finite-hours figure (0.95 or more), then the screens of B1.
- **List check**: `content/list-check.json` is dated 22/12/2026. Its own caveat stays open: the portal PDF was replaced on 21/09/2026 and has not been compared with the 2021 source. The check is repeated before every deployed release (D-17).
- **D-12**: I still owe a judgement on one crossing scene and one lettered panel at 1024x640 with Larger text. Please add both to the next capture (`largest`, practice or mock), named so they can be found.
