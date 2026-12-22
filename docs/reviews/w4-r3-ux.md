# w4-r3 UX review

Reviewer: UX designer. Capture: `test-results/w4-r3/` (commit `1ba28a4`, holds D-51).
Checked against `docs/UI-SPEC.md`, `docs/PRD.md` and DECISIONS up to D-51.

## Verdict

No blocker. Both w4-r2 blockers are fixed. 9 issues, none stops the release.

## Scope seen

By eye:

- Full EN set: `light/en-1280x800`, all 61 files.
- Full IT set: `light/it-1024x640`, all 66 files.
- `states/en-1024x640/B-goal`: 32 of the files (Result, Progress and Today in every goal state, day 1 and day 9, kept, date passed).
- `states/it-1024x640/B-goal`: 08, 09, 20, 22, 33, 37, 45. `states/it-1280x800/B-goal/33`, `states/en-1280x800/B-goal/09`.
- `states/en-1024x640/A-early`: 01 to 06, 08. `C-mock`: 01 to 07 and 07-bottom, plus `en-1280x800/C-mock/07`. `D-done`: 01 to 05.
- Dark: `it-1280x800` 05, 18, 29, 37; `en-1024x640` 32, 35.
- Largest: `it-1024x640` 10, 14, 18, 29, 37; `en-1024x640` 06.
- Keyboard: `it-1024x640` 05, 12, 20, 24. Reduced: `en-1024x640/15`.

From the Tester's numbers, not by eye: axe (0 on 1124 screens), fit checks (1472), tab stops, goal states (40/40), Result link (32/32), "Start" in view (40/40).

Not seen, because not captured: goal state "ready" with a date set, 200% zoom, 390px width, screen reader.

## In line with the spec

- **w4-r2 B1 fixed.** Result in "Tight" and "Not reachable" shows the state line with icon and word, the sentence, "We will check again after a few days of study." and the ink link "See your options on Progress" / "Vedi le opzioni in Progressi". The link is in view at 1024x640. US-06 holds: the learner is never left with zero options.
- **w4-r2 B2 fixed.** Day-9 Today with "Welcome back" and the compact goal card: "Start" / "Inizia" is wholly in view at 1024x640 in every state seen (tallest: IT tight, ends about 623 of 640).
- Goal card: options in the D-51 order; the helper "Your driving school can tell you if this is possible." sits directly under the move button with "Keep my plan" on its row; "Even 120 minutes a day would not make this date safe." shows when the minutes option is hidden. After "Keep my plan": state line, sentence and the ink link "Change the date or minutes".
- Date passed: card with "Set a new date" on Today and Progress.
- Italian date articles are right on every screen seen ("Per il 4 marzo", "verso l'11 marzo", "entro il 25 dicembre", "non prima del 16 gennaio").
- Debrief: "(at the exam: respinto)" / "(at the exam: idoneo)" in EN; time-up line; "No errors. Nothing to review."
- Mock, tall window: VERO/FALSO stay within about 35px between a text and a figure statement (was about 240px).
- Mock timer turns giallo with a clock icon at 5 minutes; no colour on VERO/FALSO anywhere.
- One filled button on every screen seen. Empty states have a next step. Focus ring is clear on VERO, "Avanti", mock dots and Settings radios.
- Dark and largest text: no overlap, no cut text, contrast reads well; the road falls back to the horizontal form in the short layout.

## Blockers

None.

## Issues

1. **"Your goal" heading lands under the top bar after the Result link.**
   - Where: `states/*/B-goal/09, 13, 17, 21` and the day-9 twins, both sizes, both languages.
   - What: `#/progress/goal` scrolls the heading to y = 0 or 1px. The sticky bar (about 60px) covers it. The first thing the learner sees is the "Tight" line, and keyboard focus sits on a hidden heading.
   - Rule: UI-SPEC 5.10 ("scrolled to Your goal, focus on its heading") and 11 / US-18 (focus always visible). Not a blocker: the options are in view and the next Tab lands on them.
   - Alternative: give the heading `scroll-margin-top` of bar height + 16px (the same rule `base.css` already gives to controls). Add a check: heading top is at or below the bar bottom.
   - This also answers the Tester's "primary off screen" flag on these shots: "Go to today's plan" above the fold is correct here, by D-51. The capture check should skip it for `#/progress/goal`.

2. **Mock, short layout: VERO/FALSO still move about 75px.**
   - Where: `light/it-1024x640/27, 28` (text, buttons at about 228) against `29, 30` (tall figure, about 303).
   - D-51 fixed the tall window only.
   - Alternative: keep the statement area at 182px or more in the short layout too. The dots still end near 475 of 640.

3. **Carried: hint 2 pushes "Start" down about 84px** (`light/*/11-today-hint2`). Alternative: put the hint under the step list.

4. **Carried: Rules "Next" is not pinned on short cards**, pinned on long ones (`light/en-1280x800/37, 38`); and a half-faded line sits above the pinned button (`light/it-1024x640/38-rules-last`, `largest/it-1024x640/18`). Alternative: pin always; end the fade on a line boundary.

5. **No-date window is still very wide.** "8 January at the earliest ... from 1 August on" (`states/en-1024x640/A-early/08`), "16 gennaio ... dal 12 settembre" (`largest/it-1024x640/37`). The wording is honest (D-51), but an eight-month window does not help the learner plan. Result and Progress in one run also differ by a day or two. Alternative: after the check, show the early date only and "we will give a safer date after a few days of study".

6. **EN copy: "question" and "statement" are mixed.** "About 2 questions in the exam", "usually 1 question in the exam" next to "10 statements". PO to pick one rule (proposal: "statement" for an item in the app, "question" only for the real exam, which is how the screens already read; then record it).

7. **Privacy does not name the Windows update check (US-15).** Moved to v0.6 with DEF-30. PO to record that the Privacy text ships with that work.

8. **Capture gaps.** Goal "ready" state with a date, 200% zoom, 390px, screen reader. `states/*/A-early/04-mistakes-empty` shows a list of 7 mistakes, not an empty state (the real empty state is in `C-mock/01`): rename or fix the seed.

9. **Minor.**
   - Progress in "Tight" at 1024x640 opened from the tab (`B-goal/06`): the goal card starts at the fold; the options need one scroll.
   - 88px thumbnails of wide figures on Mistakes and Debrief are hard to read; tap to enlarge works.
   - Statements with a capital after a comma or "E'" for "È" are content: SME.

## Backward compatibility

- Nothing in this review asks for a data or storage change. Issues 1 to 4 are CSS and layout only.
- No gate limit is touched.
