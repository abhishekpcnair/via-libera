# Wave 4, review 3: product

Reviewer: Product Owner. Capture: `test-results/w4-r3/` (pushed main `1ba28a4`, holds D-51; 36 runs, 1621 PNGs, 1124 screens scanned).
Checked against `docs/UI-SPEC.md` (at D-51), `docs/PRD.md`, `docs/DECISIONS.md` (D-44 to D-51 and the rejected or changed table).

**Verdict: 1 blocker, small (a one-line fix). 12 issues.** The blocker of review 2 is fixed on screen. With B1 fixed and shown in a capture, the PO accepts the screens.

This is a verdict on the screens only. v0.5.0 stays unsigned for the reasons in `docs/test-reports/v0.5-po.md` (DEF-07 gate, DEF-27 list check, tag order, DEF-28).

## Scope seen

Opened one by one:

- Full EN set: `light/en-1280x800`, all 61 files (screens 01 to 47 with every `-bottom` twin).
- Full IT set: `light/it-1024x640`, all 66 files.
- Seeded states, EN 1280x800:
  - A-early: 01 to 08 (9 of 11 files).
  - B-goal: 01 to 13, 16, 17, 19 to 28, 30, 32 to 35, 37, 41, 44, 45, 46 (day 1 and day 9; every goal state on Progress, Today and Result; all four Result links followed on day 1).
  - C-mock: 01 to 07 (8 of 10 files). D-done: 01 to 05.
- Seeded states, IT 1024x640, B-goal: 02, 06, 08, 09, 20, 21, 22, 26, 33, 37, 45.
- Seeded states, other sizes: EN 1024x640 B-goal 08, 33; IT 1280x800 B-goal 33.
- Variants, sampled: `largest/it-1024x640` (05, 06, 10, 14, 18, 29, 37, 38), `largest/en-1280x800` (33), `dark/it-1280x800` (18, 32, 37), `dark/en-1024x640` (29), `keyboard/en-1024x640` (05, 12, 20), `reduced/it-1280x800` (13).
- Text files: `index.md` header, `summary.txt`, `goal-table.txt`, samples of `findings.jsonl`.

Not seen by eye: the rest of the variant screens, and the light `en-1024x640` and `it-1280x800` sets. For those I rely on the Tester's axe, fit, focus and article checks.

## What conforms

- **Review 2 blocker (no option from a tight or not-reachable Result): fixed.** Both states end with "We will check again after a few days of study." and the ink link "See your options on Progress" / "Vedi le opzioni in Progressi". The link opens Progress with the goal card and its options in view the same day. On-track, no-date and date-passed Results have no link. US-06 holds on day one.
- **Goal card (D-49 to D-51).** Icon, word and sentence agree on Progress, Today and Result, in EN and IT. Tight near the boundary: "Study 65 minutes a day", the move, helper, "Keep my plan". Move only: "Even 120 minutes a day would not make this date safe." sits under the move button. Kept: the state line stays, with the ink link "Change the date or minutes". Date passed: "Set a new date".
- **"Start" under the goal card (review 2 issue 1): fixed at Normal text.** Day 9 with "Welcome back": "Start" / "Inizia" is whole in the window in every shot opened, including the tallest case (`states/it-1024x640/B-goal/33`, button ends at 625 of 640).
- **Italian articles (review 2 issue 2): fixed.** "verso l'11 marzo", "non prima del 17 gennaio", "dal 15 settembre", "entro il 2 gennaio". No wrong article on any Italian screen opened.
- **Debrief exam term in English (review 2 issue 3): fixed.** "(at the exam: respinto)" and "(at the exam: idoneo)".
- **"Written for this app" line (review 2 issue 6): fixed.** Once, last in the panel, in EN and IT practice.
- Journey 1 end to end in both languages: Welcome, Setup, Check, Result, Today with three hints, Practice, practice end, Mock, Debrief, Mistakes, Words, Progress, Rules, Settings, Help, About, Licences, Privacy, backup and restore.
- Empty and end states each carry one action: Today done, Mistakes never practised, Mistakes all learned ("4 learned"), Words, mock chart, debrief with no errors.
- Italian learners now get a Perché on every wrong answer seen.
- Road ticks stop at "You are here" in every state. Timer at 5 minutes shows the clock icon. About shows the year and "Development build". Licences name no licence for the figures.
- Tester finding 2 ("reachable" in the no-date sentence): accepted by the PO. It describes the on-track side only; D-49 bars the word for tight.

## Blockers

### B1. The Result link lands with "Your goal" hidden under the top bar

- Screens: every `progress-goal-from-result-*` shot, for example `states/en-1280x800/B-goal/09`, `13`, `17`, `21`, `35`; `states/it-1024x640/B-goal/09`, `21`. `goal-table.txt` gives the focused heading at top 0 or 1 in all 32 cases.
- What the learner sees: the window starts with the state line ("Tight") right under the bar. The section title "Your goal" is behind the bar, and keyboard focus is on that hidden title.
- Rule broken: UI-SPEC 5.10 and D-51 ("opens Progress scrolled to 'Your goal', with focus on its heading"); US-18 ("focus is always visible", "nothing is clipped or covered").
- What still works: the card and its options are in view, so US-06 holds.
- Fix (FE): give the heading a scroll margin of the bar height plus 16px. Tester: assert the heading's top is below the bar, not only that it is in the window. The focus sweep misses this because the heading is not a tab stop.

## Issues

1. **D-51 is still provisional.** It needs the Tester's confirmation and the SME's on three texts: the link wording, "Even 120 minutes a day would not make this date safe.", and the no-date sentence. Until both are recorded, the D-49 amendment is not binding and DEF-07 stays S1.
2. **No-date window is still about eight months at 30 minutes.** "15 January at the earliest ... from 11 September on" (`light/en-1280x800/09-result`); IT "17 gennaio ... 17 settembre". The wording is now honest. Narrowing it is BE's follow-up under D-49; the Tester owes it a defect number and a target.
3. **Debrief gives EN learners no English meaning.** `light/en-1280x800/32-debrief-all-open`, `largest/en-1280x800/33`: an open Why shows the explanation and the fixed line only. Practice shows the meaning; the debrief is "after answering" too (US-13). Proposal: show "English meaning" under Why in each debrief row and add it to UI-SPEC 5.8. SME and UX to rule.
4. **"Start" under the goal card is proven at Normal text only, with 15px to spare.** `states/` is captured at Normal. UI-SPEC 5.5 says "Start stays wholly in view at 1024x640 in both languages" with no size limit. Tester: capture day-9 tight at Large and Larger. UX: if it cannot hold, say "at Normal text" in the spec.
5. **A mock is step 3 on the second study day.** `states/en-1280x800/B-goal/30`, `33`: learner at "about 5 to 11 errors", road at "Trap words", and the plan offers a full mock after the due mistakes. The road puts "Mock-ready" at stop 5. A likely fail this early is hard on a low-confidence learner (P3). SME and BE: intended, or should the first mock wait?
6. **Italian wording assumes a male learner.** "potresti non essere pronto", "non sarai pronto", "Per stare tranquillo". SME to say whether a neutral form is worth it ("potresti non farcela in tempo").
7. **Window differs between Result and Progress on the same day.** EN: 15 January on Result, 16 January on Progress. IT: "dal 17 settembre" on Result, "dal 15 settembre" on Progress. Carried from review 2; BE to confirm it is the one block of study in between.
8. **Italian step title and reason repeat.** "Errori da ripassare, parte 1 di 2" then "Errori da ripassare oggi." (`states/it-1024x640/B-goal/33`). SME: a reason that adds something, or none.
9. **UI-SPEC out of step with the screen.** Hint 3 reads "The Progress tab shows how close you are to the exam."; section 8 says "Here you see how close you are to the exam." UX to bring the spec to the screen.
10. **PRD US-15 edit still owed by the PO.** Help says the installer "is coming"; Privacy does not name the Windows update check. Both move to v0.6 (UI-SPEC 5.12, DEF-30). The PRD edit is outside this review's file.
11. **Capture gaps.** Not captured: the goal "ready" state; the kept line on Today after day one (23 and 25 are day one, where Today has no card); the pace line after 5 study days; the goal card at Large and Larger text. `D-done/04` and `05` are the same shot.
12. **Carried, for the record.** Rules card at 1024x640 shows a half-faded row above the pinned button (`light/it-1024x640/38-rules-last`, `largest/it-1024x640/38-rules-first`; deferred in DECISIONS). "Likely weak" can list 7 of 10 or 9 of 11 right (rule kept by D-44). Version check on a tagged build is open. Mistakes statements are cut at two lines by design.

## Asks

- FE: B1. Tester: the stricter check for B1, issue 4 and issue 11 in the next capture.
- Tester and SME: record acceptance of D-51 (issue 1).
- SME: issues 3, 5, 6, 8.
- UX: issues 3, 4, 9.
- BE: issues 2, 5, 7.
- PO (me): issue 10.
