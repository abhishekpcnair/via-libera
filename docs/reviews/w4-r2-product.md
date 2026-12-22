# Wave 4, review 2: product

Reviewer: Product Owner. Capture: `test-results/w4-r2/` (pushed main `09dc80b`, 36/36 runs, 1527 PNGs).
Checked against `docs/UI-SPEC.md`, `docs/PRD.md`, `docs/DECISIONS.md` (D-44 to D-50).

**Verdict: not accepted yet. 1 blocker, 10 issues.** The two blockers of review 1 are fixed on screen.

## Scope seen

Opened one by one:

- Full EN set: `light/en-1280x800`, all 58 screens.
- Full IT set: `light/it-1024x640`, all 64 screens.
- Seeded states, EN 1280x800: A-early (6), B-goal (24, all goal states on Progress, Today and Result), C-mock (all 8), D-done (all 5).
- Seeded states, IT 1024x640: B-goal 02, 06, 08, 17, 18, 22, 26, 29, 38; C-mock 04, 06, 07; D-done 03.
- Seeded states, EN 1024x640: B-goal 06, 29.
- Variants, sampled: `largest/en-1024x640` (10, 14, 29, 33), `keyboard/en-1024x640` (05, 12, 20, 24), `dark/it-1280x800` (16, 32, 37), `dark/en-1024x640` (28), `reduced/it-1280x800` (13).
- `findings.jsonl`: every goal line for en and it (state, text, actions). `summary.txt`.

Not seen by eye: the other variant screens, and `it-1280x800` / `en-1024x640` light sets beyond the samples. For those I rely on the Tester's fit, axe and focus results.

## What conforms

- Journey 1 end to end in both languages: Welcome, Setup, Check, Result, Today with three hints, Practice, practice end, Mock, Debrief, Mistakes, Words, Progress, Rules, Settings, Help, About, Licences, Privacy, backup and restore.
- Goal states (D-49, D-50): icon, word and sentence agree on Progress, Today and Result, in EN and IT. Tight card: "Study 65 minutes a day" first, then the move (7 days or more), helper line, "Keep my plan". Not reachable: the move and "Keep my plan". Kept: state line stays, with "Change the date or minutes". Date passed: "Set a new date".
- Review 1 B1 (goal sentence against the icon) and B2 (ticks past "You are here") are fixed. Road ticks stop at "You are here" in every state seen.
- Debrief: next step under the verdict, time-up notice, no-errors state, exam term line in IT.
- Empty states carry one action (Today done, Mistakes none open, Mistakes never practised, Words, Mocks).
- About shows the year and "Development build"; Licences name no licence for the figures; Privacy is short and plain.
- Dark, largest text, keyboard focus and reduced motion samples read well. No clipped text in any screen opened.

## Blockers

### B1. First-run Result shows "Tight" or "Not reachable" with no option, and day-one Today has none either

- Screens: `states/en-1280x800/B-goal/08-result-goal-tight.png`, `11`, `14`, `17-result-goal-not-reachable.png`; `states/it-1024x640/B-goal/08`, `17`; Today day one: `07-today-goal-tight.png`, `16-today-goal-not-reachable.png` (no goal card; `findings.jsonl` shows no actions).
- What the learner sees: "Not reachable. At 60 minutes a day you will not be ready by 25 December. We will check again after a few days of study." Then "See today's plan", and a plan with no word about the date. The options exist only on Progress, which nothing points to.
- Rule broken: US-06 ("offers one or two options ... plus Keep my plan. Never zero options") and D-49 ("Tight and not reachable both always carry the actions"; "a tight or not-reachable card with no action is S1"; unit case names Result).
- The conflict: D-50 and UI-SPEC 5.4 say the Result shows the state line and sentence only, and UI-SPEC 5.5 says no goal notice on day one. The build follows D-50. The two decisions disagree, so this needs a ruling, not just a fix.
- Proposal (PO): keep the Result light. Under the sentence add one text link, "See your options", that opens the goal card on Progress. No buttons on the Result, no card on day-one Today. Record it as a new DECISIONS entry that amends the D-49 unit case ("Result shows the text and a link to the options") and UI-SPEC 5.4. Tester and SME to accept.
- Until the entry is accepted, DEF-07 stays open at S1.

## Issues

1. **Start is below the fold on Today when the goal card is shown, 1024x640.** `states/it-1024x640/B-goal/29-day9-today-goal-tight.png` (Start not visible), `38-day9-today-goal-not-reachable.png` (Start cut), `en-1024x640/.../29` (Start cut). UI-SPEC wants the first step's Start in view. Proposal: at this height put the two buttons and "Keep my plan" on one row, or collapse the card to the state line plus "See your options" after the first view. UX to choose.
2. **Italian elision in dates.** "tra il 31 dicembre e il 11 marzo" (`states/it-1024x640/B-goal/02-progress-goal-no-date.png`); also "entro il 11 gennaio" in `findings.jsonl` (it, day 9, not reachable). Must be "l'11", "l'1", "l'8". Applies to every date string with an article (no-date range, on track, tight, not reachable, move). SME to confirm the rule; FE to add a helper and a unit case for days 1, 8, 11.
3. **EN debrief lacks "(all'esame: idoneo / respinto)".** `light/en-1280x800/31-debrief.png`, C-mock 03, 04, 06. `Debrief.tsx` renders it only when the language is Italian. UI-SPEC 5.8 and D-45 say always. Show it in EN (the learner meets these words at the exam) or record the exception.
4. **No-date window is too wide to help.** Result at 30 minutes: "between 15 January and 7 September" (`light/en-1280x800/09-result.png`); IT "16 gennaio - 16 settembre". Honest under D-50, but eight months is not a plan. Proposal: when the window is wider than about 8 weeks, say "not before {early date}; we will know more after a week of study". SME and BE to rule.
5. **Window differs between Result and Progress on the same day** (15 Jan - 7 Sep against 16 Jan - 10 Sep; IT similar) after one block. Either expected movement or two code paths. BE to say which; if expected, no change.
6. **"Explanation written for this app" sits in two places.** EN practice: at the end of the panel, after "English meaning". IT practice and both debriefs: inside "Why?", before the report link. UI-SPEC 5.6 says once, at the end of the panel. Pick one.
7. **Rules card at 1024x640 still shows a half-faded row above the pinned Next** (`light/it-1024x640/37-rules-first.png`). Deferred in DECISIONS (wave 4 review 1 row). Carried, no new ask.
8. **US-15 text and the build disagree.** Help says the installer "is coming" and Privacy does not name the Windows update check. The DECISIONS row leaves the move of the installer part to v0.6 with the PO. I owe that PRD edit (US-15 bullets 2 and 3 to v0.6); it is outside this review's file.
9. **Capture gaps.** No PNG shows the whole goal card with its buttons on Progress (cut at the fold; the `-bottom` shot is the page end). Not captured: goal "ready" state; kept state on Today after day one; day-one Result at largest text with a goal state. Add to the next capture.
10. **Carried, for the record.** Version check on a tagged build is still open. Mock dots look about 36px at 1024x640 (Tester confirms the 44px hit area). Wide figures are small in the 88px debrief thumbnail (deferred). "Likely weak" can list 7 of 9 right (rule kept by DECISIONS). EN word sheet for "non" is the SME's content edit.

## Asks

- Tester and SME: accept or change the B1 proposal, so it can be written as a DECISIONS entry.
- SME: issues 2 and 4.
- UX: issue 1.
- FE: issues 3 and 6 after the rulings; issue 2 after the SME.
- BE: issue 5.
- PO (me): PRD edit for issue 8.
