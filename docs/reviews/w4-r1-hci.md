# Wave 4, review 1: HCI

Reviewer: HCI (non-technical users, keyboard and magnifier users).
Screens: `test-results/w4-r1/` (capture of local `main` `32145ef`).
Checked against `docs/UI-SPEC.md`, `docs/PRD.md`, `docs/DECISIONS.md` (D-01 to D-49).

Verdict: **2 blockers, 12 issues.** Both blockers are the goal card (D-49). Everything else on the walk holds.

## Scope seen

Opened by eye:

- `light/en-1280x800`: every screen, 01 to 47 (a few `-bottom` twins skipped).
- `light/it-1024x640`: every screen, 01 to 47 (a few `-bottom` twins skipped).
- `states/en-1280x800`: all of `A-early`, `B-goal` (01 to 16), `C-mock`, `D-done`.
- `states/it-1024x640`: `B-goal` 04, 08, 14 (top and bottom), `C-mock` 05 and 07, `D-done` 01 and 04.
- `keyboard/en-1280x800`: 01, 02, 05, 06, 10, 12, 13, 15, 20, 22, 24. `keyboard/it-1024x640`: 12.
- `largest/en-1024x640`: 18. `largest/it-1024x640`: 06, 14, 29, 37, 38.
- `dark/en-1280x800`: 29, 32. `dark/it-1024x640`: 37.

Not opened: `reduced/` (stills cannot show motion; I rely on the Tester's timing check), `light/en-1024x640`, `light/it-1280x800`, most of `dark/` and `largest/`.

Read, not re-run: `index.md`, `summary.txt` (0 serious or critical axe, 1472 fit checks pass, Tab walk with no covered stop).

Not in the capture, so not reviewed: the goal "ready" state with "Book the exam", and a tight date on the first-run Result.

## Blockers

### B1. The tight goal state is not on screen (D-49, US-06)

- A tight date shows the not-reachable sentence, in both languages, on Progress and Today:
  - `states/en-1280x800/B-goal/04-progress-goal-tight.png`: "At 60 minutes a day you will not be ready by 26 February."
  - `states/en-1280x800/B-goal/13-day9-progress-goal-tight.png` and `14-day9-today-goal-tight-bottom.png`: "... will not be ready by 6 March."
  - `states/it-1024x640/B-goal/04-progress-goal-tight.png`: "Con 60 minuti al giorno non sarai pronto entro il 4 marzo."
  - `states/it-1024x640/B-goal/14-day9-today-goal-tight-bottom.png`: "... entro il 12 marzo."
- The D-49 sentence ("Your date, {date}, is tight. ... you may not be ready in time." / "Per il {date} i tempi sono stretti. ...") appears nowhere.
- Tight and not reachable look the same. No state has an icon. D-49 asks that the three states differ by icon and text.
- Effect on the learner: someone with a workable but tight date is told flatly they will fail it. That is false, and it pushes them to move an exam they could pass.
- Tight on Result and first-run Result is not captured, so it cannot be passed.
- Done looks like: the D-49 sentence on Today, Progress, Result and first-run Result, en and it; one icon per state; a capture of each.

### B2. The tight card has no "Study N minutes a day" option, and its move date is one day away (D-09, D-49)

- Same screens as B1. The card offers only "Ask to move your exam to about ...", the helper line and "Keep my plan".
- D-49: tight carries the D-09 actions worked out from the top of the hours range; "Study N minutes a day" is shown when N is 120 or less. The Tester notes the engine returns 5 extra minutes for this case, so the option is due.
- The move date is worked out from the wrong end: exam 26 February gives "Ask to move your exam to about 27 February"; IT 4 marzo gives 5 marzo. Asking a driving school to move an exam by one day is not advice a person can use.
- Done looks like: on a tight date both options show, the minutes option first; the move date comes from the top of the range.

## Issues

1. **Half-faded real text above the pinned Next (D-48).** `light/it-1024x640/37-rules-first.png` ("principali."), `38-rules-last.png` (row "150 km/h"), `largest/it-1024x640/38-rules-first.png` ("risale. Il veicolo può"), `largest/en-1024x640/18-practice-wrong-why.png` (the "English meaning" label). D-48 says no half-faded line of real text is left. Hard to read at magnification. Proposal: end the scroll area on a row or paragraph edge on rules cards; in practice, stop the scroll above the label, not through it.
2. **The goal warning on Today is below the fold.** On day 9 the notice sits under an 8-step route and is off screen at 1280x800 and 1024x640 (`states/en-1280x800/B-goal/12`, `14`, `16`, top shots). It follows the spec ("below the route"), so this is an objection to the spec, not a defect. Proposal: collapse later steps past the fourth behind "Show all N steps" so the one notice is visible on opening, or allow the goal notice directly under the step count. Needs a DECISIONS entry.
3. **Mistakes: "4 learned" next to "No mistakes yet. They appear here after your first practice."** (`states/en-1280x800/D-done/03-mistakes-n-learned.png`). The two lines contradict each other, and the learner has practised. Proposal: when the learned count is above zero, say "No mistakes left to review."
4. **Two route steps with the same name.** Day 9 Today lists "Mistakes to review" twice (steps 2 and 3; IT "Errori da ripassare"). A learner cannot tell them apart. Proposal: merge them, or name the difference ("Mistakes from your mock").
5. **Progress road reads out of order.** `states/en-1280x800/C-mock/07-progress-mock-chart.png`: "Mistakes under control" is ticked while "Trap words" (You are here) and "All topics" before it are open. A road with a done stop ahead of the current one is confusing. Proposal: tick stops only up to "You are here", or say under the road that stops can be finished in any order.
6. **"Likely weak so far" lists topics that are mostly right.** "Safe distance 9 of 11 right" (`states/en-1280x800/A-early/08-result-after-finish.png`), IT "Distanza di sicurezza 6 su 10 giuste". Proposal: list a topic as weak only below a set share right, or change the heading to "Start with these".
7. **Privacy wording (D-47).** EN Privacy still says "the explanation pack"; the report sheet and the IT page say "the version of the explanations". Use the same words.
8. **88px thumbnails of wide figures cannot be read** in Debrief and Mistakes (`light/it-1024x640/31-debrief-bottom.png`, the road-marking figure is two grey bars). The lightbox covers it. Proposal: fit wide figures by width in a wider thumbnail.
9. **About.** "Version 0.0.0", and "When we last checked (22 December)" has no year, so it ages badly.
10. **Backup file name.** Screen shows `via-libera-progress-2026-12-22.json`; UI-SPEC 5.12 shows `via-libera-2027-03-03.json`. Align the spec or the app.
11. **Small wording slips.** "8 steps, about 45 minutes" has no full stop; "5 steps, about 20 minutes." has one. The Mistakes button reads "Practise these mistakes (7)" where the spec has "Practise due mistakes (12)"; the screen version is clearer when nothing is due, so update the spec.
12. **Help page: two regions share one label** (axe moderate `landmark-unique`, 16 screens, Tester finding 3). A screen-reader user hears the same region name twice. One-line fix.

Capture gaps for the next run:

- At 1280x800 the Progress top and bottom shots miss the middle of the goal card (helper and "Keep my plan").
- No capture of the "ready" state or of a tight date on the first-run Result.

## Checked and fine

- One filled button per screen on every screen opened, sheets included.
- VERO and FALSO stay neutral before and after the answer, light and dark. Verdicts carry an icon and words. The mock timer under 5 minutes changes colour and gains a clock icon.
- Focus ring is clear on cards, radio labels, answers, pinned Next, the report link, a statement word, mock dots and sheet buttons. Esc opens Pause with focus on Continue.
- Largest text at 1024x640: statement, figure and answers fit with no scroll; nothing clipped in the IT strings.
- Wrong answer: Why is open, "written for this app" is shown, the trap word is marked only after the answer.
- Mock hand-in and leave sheets, time-up debrief, passed and no-errors debriefs, empty Mistakes and Words, Done for today, Welcome back, backup card, restore, reset sheet with typed word.
- Date passed card, not-reachable card (3 days left) and the kept line "At 60 minutes a day you will not be ready by 25 December." are truthful and have their actions.
