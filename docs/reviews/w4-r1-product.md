# Wave 4, review 1: Product Owner

Date: 22 December 2026. Capture: `test-results/w4-r1/`, local `main` at `32145ef` (8 commits ahead of `origin/main`, not pushed).
Checked against `docs/UI-SPEC.md`, `docs/PRD.md` and `docs/DECISIONS.md` (to D-49).

**Verdict: NO-GO. Two blockers, both in the goal status (US-06, D-49, D-09). DEF-07 stays an open S1.**

## Scope seen

Opened screen by screen:

- **Full EN set:** `light/en-1280x800`, all 58 files.
- **Full IT set:** `light/it-1024x640`, all 64 files.
- **Seeded states, EN 1280x800:** `A-early` (8 files), `B-goal` (all 16 states, with the bottoms that hold the goal card), `C-mock` (7 files), `D-done` (4 files).
- **Seeded states, IT:** goal on track, tight and day 9 at both sizes (7 files), `C-mock` time up, `D-done` learned.
- **Variants (samples):** `dark/it-1280x800` (5), `largest/it-1024x640` (6), `keyboard/en-1024x640` (3), `reduced/en-1024x640` (1).
- Read `index.md`, `summary.txt` and `content/list-check.json`.

Not seen, because not captured:

- Goal state "ready" and the "Book the exam" stage reached.
- The tight sentence on the first-run Result (the code has no such branch).
- A day-9 on-track state at IT 1024x640: the file named so shows the warning card (see blocker 1).

Limit of this review: the capture is of unpushed commits. It does not count as a review of a pushed `main`.

What conforms (by eye): Welcome, Setup, Check, Result, Today route and hints, Practice (verdict panel, Why, English meaning, word sheet, report sheet, "Your answer" label by D-45), Practice tab, Mock (confirm, timer, dots, giallo timer with clock icon under 5:00, leave and hand-in sheets), Debrief (passed, not passed, time up, no errors, IT "(all'esame: respinto)"), Mistakes and Words, Progress (road, chart, topic bars), Rules cards, Settings, reset dialog, Help, About, Licences, Privacy, Restore. Goal states no date, on track, not reachable, kept, past date, Welcome back, backup card, and "Done for today" with one outlined button all match the spec. Dark, largest text, keyboard focus and reduced motion samples show no break.

## Blockers

### B1. A tight date is shown as not reachable (D-49, US-06) — DEF-07, S1

- Seen: `states/en-1280x800/B-goal/04-progress-goal-tight.png` ("At 60 minutes a day you will not be ready by 26 February."), `14-day9-today-goal-tight-bottom.png`, and the same in IT ("Con 60 minuti al giorno non sarai pronto entro il 17 marzo.").
- D-49 says: three states; tight has its own text ("Your date, {date}, is tight. ..."); tight is never shown as not reachable; the states differ by icon and text; the first-run Result carries the tight sentence.
- On screen there are two states only. No tight text in `en.json` or `it.json`, no icon on the card, no tight branch on Result.
- Why it matters to the learner: the app says "you will not be ready" and then offers a move of one day (26 to 27 February; 20 to 21 March in `states/it-1024x640/B-goal/11-day9-progress-goal-on-track.png`). A hard "no" for a one-day gap is false alarm, and US-06 promises an honest goal.
- Fix: build the tight state from D-49 as written (text, icon, Result sentence) on Progress, Today and Result. Then the in-repo gate run must reproduce the figures before DEF-07 closes.

### B2. The tight card has no "Study N minutes a day" option (D-09, D-49)

- Seen: same shots as B1. Only "Ask to move your exam to about ..." and "Keep my plan".
- D-09: the study option shows whenever N is 120 or less. D-49: tight and not-reachable actions are worked out from the top of the hours range.
- The Tester's case: 66 days left at 60 minutes; `planGoal` gives 65 minutes, `reviewGoal` gives under 60 and hides the option. The two functions disagree.
- Why it matters: five more minutes a day is the cheapest fix a learner has. The app hides it and sends them to the driving school instead.
- Fix: one calculation for both functions, from the top of the range. Add the unit case to the gate.

## Issues

Ordered by weight. None blocks alone.

1. **Empty Mistakes has no action, and its text can be untrue (US-11).** `states/*/C-mock/01-mistakes-empty.png` shows only a sentence. `D-done/03-mistakes-n-learned.png` shows "4 learned" above "No mistakes yet. They appear here after your first practice." The learner has practised and has had mistakes. Proposal: with learned > 0 say "No open mistakes." and give one outlined "Start a practice block", as Words has.
2. **US-15 is not met as written, and no decision says so.** Help says "A Windows installer is coming."; Privacy does not name the Windows update check (D-27, D-28). Correct while no installer exists. Proposal: a DECISIONS entry that moves these two criteria to v0.6, so the PRD and the screens agree.
3. **About: the list-check date has no year.** "When we last checked (22 December) ..." / "All'ultimo controllo (22 dicembre) ...". D-17 wants a dated fact; an offline app can sit for a year. Add the year. For the SME: `content/list-check.json` notes the portal PDF changed on 21/09/2026 and was not compared.
4. **EN Privacy says "the explanation pack".** IT says "la versione delle spiegazioni" and the report sheet says "the version of the explanations" (D-47, D-48). Align EN (`privacy.report` in `en.json`).
5. **Today on day 9 lists "Mistakes to review" twice** (steps 2 and 3, `B-goal/14-day9-today-goal-tight-bottom.png`, EN and IT). Reads as a bug. Merge into one step or name the difference.
6. **Help: two regions share one label** (axe `landmark-unique`, moderate, 16 shots, new since w3-r3). US-18 holds (no serious or critical), but fix it.
7. **Road: a later stage is ticked before earlier ones.** `C-mock/07-progress-mock-chart.png`: "Mistakes under control" is ticked while "Trap words" is "You are here" and "All topics" is open. UX to say if stages may complete out of order; if yes, UI-SPEC should say so.
8. **Rules cards at 1024x640:** a half-faded line of real text sits above the pinned Next at first view (`light/it-1024x640`, rules first and last). D-48 says none is left. UX to judge.
9. **Mock dots look about 36px at 1024x640.** UI-SPEC 11 asks 44px targets. Tester to measure; UX to decide or record an exception.
10. **About shows "Version 0.0.0"** on this untagged build. Check on the tagged build before release.
11. **Debrief thumbnail of a wide road figure is unreadable** (`light/it-1024x640`, debrief bottom). Minor.
12. **UI-SPEC is behind the decisions:** 5.6 still shows the tick (now "Your answer", D-45); 5.12 backup file name (`via-libera-progress-YYYY-MM-DD.json` is the accepted one); debrief order; the Mistakes "Nothing is due today" variant. UX to update.
13. **Capture gaps for the next run:** goal "ready" state, tight on first-run Result, and a true day-9 on-track seed at IT 1024x640.
14. **Carried:** this review must be repeated on a pushed `main` before a GO.

Note only, no change asked: Result "Likely weak" can list a topic with 9 of 11 right. It follows the rule (3 or more answers, 2 wrong).

## Asks

- FE and BE: B1 and B2 together, one change.
- SME: confirm the tight text on screen once built; look at item 3.
- UX: items 1, 7, 8, 9, 12.
- Tester: items 9, 10, 13; keep DEF-07 open as S1 until the gate run reproduces the figures.
