# Wave 4, review 2: HCI

Reviewer: HCI expert (non-technical users, keyboard and magnifier users).
Screens: `test-results/w4-r2/` (capture on main `09dc80b`, 36 of 36 runs passed, 1527 PNGs).
Checked against: `docs/UI-SPEC.md`, `docs/PRD.md`, `docs/DECISIONS.md` (D-49, D-50 and the rejected or deferred table).

Verdict: no blocker. 10 issues, 2 of them need a DECISIONS line before v0.5 closes (issues 1 and 6).

## Scope seen

Opened by eye:

- `light/en-1280x800`: every screen 01 to 47, with most bottom twins.
- `light/it-1024x640`: every screen 01 to 47, with most bottom twins.
- `states/en-1280x800/B-goal`: 01, 02, 03, 05 to 09, 11, 12, 14, 18, 19, 20, 22, 23, 24, 26, 29, 38.
- `states/it-1024x640/B-goal`: 02, 06, 08, 15, 17, 18, 22, 26, 29, 38. `states/en-1024x640/B-goal`: 29.
- `states/*/A-early`: 02, 03. `C-mock`: 01, 03, 05, 07. `D-done`: 01, 03, 05.
- `largest/it-1024x640`: 06, 10, 14, 18, 29, 37. `largest/en-1024x640`: 18, 38.
- `dark/en-1280x800`: 18, 29. `dark/it-1024x640`: 32, 35, 37.
- `keyboard/en-1280x800`: 05, 12. `keyboard/it-1024x640`: 11, 13, 20, 24.
- `reduced/it-1280x800`: 15.

Read, not opened: `index.md`, `summary.txt`, and the goal texts in `findings.jsonl` (all en and it goal cards and Result lines).

Relied on the Tester for: axe (1092 screens), fit checks, the focus-not-obscured sweep, the full Tab walks, reduced motion timing.

## Blockers

None.

The two blockers of review 1 are fixed on screen:

- B1 (tight state missing): the clock icon with "Tight" / "Tempi stretti" and the SME sentence show on Progress, Today (day 9), Result and the kept line, in en and it.
- B2 (no minutes option, move date one day away): "Study 65 minutes a day" comes first; the move date is at least 7 days after the exam date (for example 28 February to 7 March).

## Issues

### 1. First-run Result warns but offers nothing (Tester finding 1)

- Seen: `states/*/B-goal/08-result-goal-tight.png`, `14-result-goal-not-reachable.png`, `17`.
- Ruling: not a blocker. UI-SPEC 5.4 says "No goal card and no options on this screen" and D-50 (later than D-49) defines the Result text. The screen follows both.
- But the rules clash. D-49 still says "a tight or not-reachable card with no action is S1" and lists Result in its unit case. This needs one line in DECISIONS that says the Result is exempt. SME and Tester must accept it.
- User problem: on day one a learner reads "Not reachable" or "Tight" and has nowhere to go. Today shows no goal notice on day one (D-29). The options are only on Progress, and nothing says so. The tight Result has no follow-on line at all; not reachable has "We will check again after a few days of study."
- Proposal: one plain line under the state on the Result for both states, for example "You can see your options on Progress." No button, so the screen still has one filled button. Give tight the same "check again" line as not reachable.

### 2. Today at 1024x640: the goal card pushes Start below the fold (Tester finding 2)

- Seen: `states/en-1024x640/B-goal/29`, `states/it-1024x640/B-goal/29`, `38`. In Italian the buttons stack, the card is about 340px high, and only the step title or a cut "Inizia" is in view.
- Ruling: not a blocker. No rule says the Today button must be in view, and the screen still has one filled button. US-09 is met after a scroll.
- User problem: 1024x640 is the normal Windows case. Every day until Marco acts, he opens the app to a yellow warning and no Start. A keyboard user gets three extra Tab stops (Study, Ask to move, Keep my plan) before Start.
- Proposal: in the short layout show a compact card on Today: state icon and word, the sentence, and one text link "See your options" that goes to the card on Progress. Or keep the buttons on one row with smaller padding, and join "Welcome back" and the step count into one line. Done looks like: Start is fully in view at 1024x640 in en and it with the card shown.

### 3. Italian article before 8 and 11 is wrong in more places than reported (Tester finding 3)

- "tra il 31 dicembre e il 11 marzo" (`states/it-1024x640/B-goal/02`).
- "Chiedi di spostare l'esame verso il 11 marzo" (`15-progress-goal-not-reachable.png`).
- "non sarai pronto entro il 11 gennaio" (Result and card, `findings.jsonl`).
- Should be "l'11", and "l'8" for the 8th. "Per il" and "La tua data, il" have the same risk.
- Proposal: format the date with its article in one helper ("l'" for 1, 8, 11; "il" otherwise) and use it in every Italian goal string. SME to confirm the wording.

### 4. The no-date window is too wide to help

- Seen: "between 15 January and 7 September" (`light/en-1280x800/09-result.png`), "tra il 17 gennaio e il 15 settembre" (`dark/it-1024x640/37-progress.png`), "between 9 January and 21 August" (`states/en-1280x800/A-early/02`).
- It follows D-50 (the window ends at the first on-track date). But an eight-month window tells Giulia nothing she can plan with, and reads like a fault.
- Proposal for the SME: say one date first and the safe date second, for example "You could be ready by about March. To be safe, plan for September." Or hide the end date until there are enough answers to narrow it. Needs a DECISIONS line.

### 5. "Tight" with only a far move offered

- Seen: `states/en-1280x800/B-goal/09-progress-goal-tight-low.png`: "Your date, 4 January, is tight" with one action, "Ask to move your exam to about 21 February". The minutes option is hidden because N is over 120 (D-09).
- User problem: "tight" sounds like a small gap, yet the only offer is a seven-week move. One day later the same learner sees "Not reachable" with the same action.
- Proposal for the SME: when N is over 120, add one plain line such as "More minutes a day would not be enough." Or treat that case as not reachable.

### 6. English debrief has no exam-terms line

- Seen: `light/en-1280x800/31-debrief.png` and `states/en-1280x800/C-mock/03-debrief-no-errors.png` have no "(all'esame: respinto / idoneo)". Italian has it (`dark/it-1024x640/32-debrief.png`).
- UI-SPEC 5.8 says "Always, small, on its own line under the verdict" (D-45). `src/ui/screens/Debrief.tsx` renders it only when the language is Italian.
- Ruling: issue, not blocker, because the verdict itself is clear in English. But it does break the word "Always".
- Proposal: show it in English too. Arjun will meet "idoneo" and "respinto" at the real exam and should have seen them once. If the team prefers Italian only, change 5.8 through a DECISIONS line.

### 7. "Change the date or minutes" link is blue

- Seen: `states/en-1280x800/B-goal/18-progress-goal-kept-tight.png`, `20`.
- Blue means help only (UI-SPEC). Other plain links (Keep my plan, Close, Not now) are ink.
- Proposal: make it an ink text link.

### 8. English goal card: the driving-school helper reads as if it belongs to both buttons

- Seen: `states/en-1280x800/B-goal/29`: "Your driving school can tell you if this is possible." sits under the row that holds "Study 65 minutes a day" and "Ask to move your exam".
- In Italian the buttons stack and the helper sits under the move button, which is right.
- Proposal: keep the helper tied to the move button in both layouts (stack the two actions, or put the helper inside the move button's column).

### 9. Carried from review 1, still on screen (deferred in the D-50 table)

Listed so they are not lost. No new ruling asked.

- Half-faded real text above the pinned Next: `light/it-1024x640/37-rules-first.png` (row "Strada / Il fondo è rovinato o"), `largest/en-1024x640/18-practice-wrong-why.png` ("English meaning" label), `largest/en-1024x640/38-rules-first.png`.
- The 88px thumbnail of the wide road-marking figure cannot be read (`light/en-1280x800/34-mistakes-bottom.png`).
- Mock at 1280x800: VERO and FALSO move about 240px between a text statement and a figure statement (`27-mock-first.png` against `28-mock-figure-answered.png`). A keyboard user is not hurt; a mouse or magnifier user must find the buttons again each time.
- Hint 2 inline pushes Start down.

### 10. Italian practice: "written for this app" line sits before the report link

- Seen: `keyboard/it-1024x640/13-practice-report-focused.png`, `reduced/it-1280x800/15-practice-wrong-why.png`. In English the line is at the end of the panel (`dark/en-1280x800/18`).
- Small. Proposal: same order in both languages, with the line at the end.

## Capture gaps

- The goal card is captured only in light theme at Normal text. Not seen in dark, at Larger text, or with keyboard focus on its buttons.
- At 1280x800 the Progress top and bottom shots miss the middle of the goal card (helper line, Keep my plan). I used `findings.jsonl` text for those.
- The goal "ready" state and "Book the exam" are not captured.
- Settings: the exam date field is only partly in the shots.

## Checked and fine

- One filled button per screen and per sheet. Welcome has two equal buttons; Settings has none; empty Mistakes uses an outlined button.
- VERO and FALSO stay neutral before and after the answer, with "Your answer" / "La tua risposta". Verdicts carry an icon and words.
- Why is open when wrong and folded when right. The trap word is marked only after the answer.
- Focus ring is clear on VERO, Next, the report link, the mock dots, Start and the Settings choices (keyboard set). Larger text set by keyboard works.
- Dark theme: practice, mock, debrief, Mistakes and Progress read well; the selected mock answer keeps its tick and thick border.
- Goal states show icon plus word. Road ticks stop at "You are here". The road is horizontal at 1024x640.
- Mock: 5 minutes left shows a clock icon and the time; dots, leave and hand-in sheets are clear. Debrief order is verdict, split, weakest topic, button, safe line, rows.
- Early stop: "A first guess" tag on the Result and "Finish the check (26 of 60)" as step 1 on Today.
- Empty and done states: "Ancora nessun errore", "4 già imparati", "Per oggi hai finito", "Passed: 0 errors. Nothing to review."
- Welcome back line, date-passed card with "Set a new date", backup card with "Non ora".
- Report sheet, word sheets, pause sheets, reset sheet (RESET / CANCELLA with "Save a copy first"), restore sheet and "Restored: 92 answers."
- Help ("A Windows installer is coming."), About (date, "Development build", no licence line on the figures), Licences, Privacy.
- Largest text at 1024x640 in Italian: check, mock and practice fit with the 180px figure.
