# UX review: wave 4, round 1 (`test-results/w4-r1/`)

Reviewed against `docs/UI-SPEC.md`, `docs/PRD.md` and DECISIONS up to D-49.
Capture: local `main` `32145ef`, 1366 PNGs, 36 Playwright tests passed.

Result: **3 blockers, 15 issues.** Everything outside the goal card and the empty Mistakes state is in line with the spec.

## Scope seen

- **Full EN set:** `light/en-1024x640`, all 64 screens.
- **Full IT set:** `light/it-1280x800`, all screens.
- **Seeded states:** `states/en-1280x800` A-early, B-goal, C-mock, D-done (35 screens); `states/it-1024x640` B-goal 04, 09, 14 and C-mock 07.
- **Variants sampled (28 screens):** `dark/` (en-1280x800, it-1024x640), `largest/` (en-1024x640, it-1024x640), `keyboard/` (en-1280x800, it-1024x640), `reduced/it-1280x800`.
- **Machine results read:** `index.md`, `summary.txt`, `findings.jsonl` (996 layout records).
- **Not seen, because not captured:** goal "ready" / Book the exam state, tight state on the first-run Result, 200% zoom, 390px width, screen reader.

### In line with the spec

- One filled button on every screen (0 exceptions in `findings.jsonl`). No horizontal scroll. All 1472 fit checks pass; the figure is never under 180px.
- VERO / FALSO are never coloured. Verdicts carry icon and word. `--blu` is used only for help, `--giallo` only for the goal card, the backup card and the 5-minute timer.
- Welcome, Setup, Check, Result, Today (hints, after block, done, welcome back, backup card), Practice (verdict, Why, English meaning, word sheet, report sheet, pause, end), Practice hub, Mock (confirm, dots, leave, hand in, 5:00, time up), Debrief, Mistakes list, Words, Progress, Rules, Settings, reset dialog, Licences, Privacy, Restore.
- D-45, D-47, D-48 fixes are on screen: "Your answer" label, figure ground in dark, hint 3 floats, "written for this app" line, mock statement area.
- Dark, largest text and keyboard focus rings are correct on every sample.

## Blockers

### B1. The tight goal state is shown as not reachable (D-49 "On screen", US-06)

- Screens: `states/*/B-goal/04-progress-goal-tight`, `05`, `13`, `14-day9-today-goal-tight`.
- Shown: "At 60 minutes a day you will not be ready by 26 February." This is the not-reachable sentence (`review.goal.behind`). There is no tight sentence in `en.json` or `it.json`, and no tight state on Result.
- D-49 requires the tight text ("Your date, {date}, is tight. ...") on Today, Progress and Result, and says the three states differ by icon and text. Today no state has an icon, and tight and not reachable are identical.
- D-49 holds strings and code until the in-repo gate run reproduces the figures. So this may be expected for this round, but the screens cannot be signed off as they are.

**Layout (UX owns it):**

- Tight and not reachable both use the existing `--giallo` card. On track stays a plain ink line. Never green for tight.
- Each state starts with an icon and a short state word, then the sentence:
  - on track: tick, "On track" / "In linea"
  - tight: clock, "Tight" / "Tempi stretti"
  - not reachable: warning triangle, "Not reachable" / "Non raggiungibile"
- Order in the card: state line, sentence, "Study N minutes a day" (when N is 120 or less), "Ask to move your exam to about {date}" with its helper, "Keep my plan".
- After "Keep my plan" the collapsed line keeps the icon and the state word.
- Result uses the same state line above the goal sentence.
- SME to confirm the three state words.

### B2. The tight card has no "Study N minutes a day" option (D-09, D-49, US-06)

- Same screens as B1. At 66 days and 60 minutes the only offer is to move the exam by one day (26 February to 27 February; IT 4 March to 5 March).
- The engine returns 5 extra minutes (65, under the 120 limit) but the card hides it.
- US-06 asks for one or two useful options. A one-day move with no minutes option is not one.
- Fix: show "Study 65 minutes a day" whenever N is 120 or less, as D-49 says.

### B3. Empty Mistakes has no action (US-11, DECISIONS "One action per state")

- `states/*/C-mock/01-mistakes-empty`: only "No mistakes yet. They appear here after your first practice." No button. Empty Words has "Start a practice block".
- `states/*/D-done/03-mistakes-n-learned`: "4 learned" sits above the same "No mistakes yet" text. That is wrong for a learner who has cleared all mistakes.
- Fix:
  - never practised: keep the text, add an outlined "Start a practice block"
  - all learned: "No open mistakes. 4 learned." plus an outlined "Practise more"

## Issues

1. **Goal notice is off screen on Today.** On an 8-step day the goal card and the "date passed" notice sit below the route, under the fold at both sizes (`B-goal/09`, `14`, `16`). The spec says "below the route", so not a break. Proposal: goal notices go above the route; I will change UI-SPEC 5.5 if PO agrees.
2. **Two steps with the same name.** Day 9 lists "Mistakes to review" / "Errori da ripassare" as steps 2 and 3 (`B-goal/09`). Merge them or name the second one.
3. **Missing full stop.** "8 steps, about 45 minutes" under Welcome back; day one has "5 steps, about 20 minutes."
4. **No way back after "Keep my plan".** The collapsed goal line has no link for 7 days. Add a small "Change" link to Settings, exam date.
5. **Hint 2 pushes "Start" down** by about 84px (`11-today-hint2`, `largest/it-1024x640/12-today-hint2`). Hint 3 floats (D-47). Make hint 2 float too.
6. **Mock controls jump with a figure at 1280x800.** VERO / FALSO, Next and the dots move about 150px down between `27-mock-first` and `28-mock-figure-answered`. At 1024x640 the figure sits beside the statement and the jump is 29px. Use the side layout, or reserve the figure height, at 1280x800.
7. **Largest text, 1024x640, wrong answer.** Why is readable above Next, but "English meaning" is cut by the fade and needs a scroll (`largest/en-1024x640/18-practice-wrong-why`). Within the fit rule; tighten the panel if it is cheap.
8. **About: list check date has no year.** "When we last checked (22 December)". US-15 asks for the date; add the year.
9. **Privacy wording.** Privacy still says "the explanation pack"; the report sheet says "the version of the explanations" (D-47). Use one.
10. **Help: "A Windows installer is coming."** US-15 and UI-SPEC 5.12 ask for "Get the Windows app" with the installer button and warnings. The Tester accepted this for v0.5 but no DECISIONS entry moves it. PO to record it.
11. **axe `landmark-unique` on Help** (16 shots): the card and the section share `aria-labelledby="help-windows"` (`Help.tsx` lines 82 and 85). Give one of them its own label.
12. **About shows "Version 0.0.0"** on the untagged build. Show the commit or "development build".
13. **"Your weakest topic" on 3 answers.** Result lists "Other rules and motorways, 1 of 3" above a topic with 1 of 10 right, and Today calls a 1 of 3 topic the weakest. Confirm the ranking with BE and PO (D-44), or say "one of your weak topics" under 5 answers.
14. **UI-SPEC is stale (my task).** To update: 5.12 backup file name `via-libera-progress-YYYY-MM-DD.json` (D-48), 5.6 "Your answer" label, D-43 to D-49 changes, the three goal states in 5.5, 5.10 and 5.11.
15. **Capture gaps for the Tester.** Goal "ready" state, tight on the first-run Result, 200% zoom, 390px width, screen reader. US-18 stays unproven until these exist.
