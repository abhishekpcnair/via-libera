# Wave 4, review 3: HCI

Reviewer: HCI expert (non-technical users, keyboard and magnifier users).
Screens: `test-results/w4-r3/` (capture on main `1ba28a4`, holds D-51; 1621 PNGs, 1124 screens scanned).
Checked against: `docs/UI-SPEC.md` (updated to D-51), `docs/PRD.md`, `docs/DECISIONS.md` (D-49, D-50, D-51 and the rejected or deferred table).

Verdict: 1 blocker, small, a one-line fix. 9 issues, none new and serious. The D-51 fixes are on screen in en and it.

## Scope seen

Opened by eye, every file, in sheets of four at full size:

- `light/en-1280x800`: all 61 files (screens 01 to 47 with every bottom twin).
- `light/it-1024x640`: all 66 files (screens 01 to 47 with every bottom twin).

Sampled:

- `states/it-1024x640/B-goal`: 02, 06, 08, 09, 10, 16, 22, 23, 26, 33, 37, 41.
- `states/en-1280x800/B-goal`: 03, 05, 08, 09, 16, 17, 22, 27, 28, 33, 37, 45.
- `states/en-1024x640/B-goal`: 09 (also alone, at full size), 30, 33, 37.
- `states/it-1280x800/B-goal`: 12, 13, 25, 33.
- `states/en-1280x800/A-early`: 02, 03, 04, 06. `C-mock`: 03, 05, 06, 07.
- `states/it-1024x640/C-mock`: 01, 02, 04, 05. `D-done`: 01, 03, 04, 05.
- `largest/it-1024x640`: 06, 10, 14, 18, 29, 35, 37, 38.
- `dark/en-1024x640`: 06, 10, 18, 29, 32, 35, 37, 40.
- `keyboard/en-1280x800`: 02, 05, 11, 12, 13, 15, 20, 24.

Read, not opened: `index.md`, `summary.txt`, `goal-table.txt`. For blocker 1 also `src/ui/screens/Progress.tsx` and `src/styles/base.css`.

Relied on the Tester for: axe (1124 screens, no violation), the 1472 fit checks, the focus sweep, the full Tab walks, reduced motion timing, the Italian article check.

Not opened: the `reduced` sets (same layout as light; timing is the Tester's check).

## Blockers

### B1. After the Result link, the focused "Your goal" heading is hidden under the top bar

- Seen: every `progress-goal-from-result-*` shot, for example `states/en-1024x640/B-goal/09-progress-goal-from-result-tight.png` and `states/it-1280x800/B-goal/13-...-tight-low.png`. The first thing under the bar is the yellow card ("Tight" / "Tempi stretti"). The heading "Your goal" / "Il tuo obiettivo" is not on screen.
- `goal-table.txt` confirms it: the heading's top is 0 (1 at 1280x800) in all 32 cases. The top bar is sticky and about 60px high, so it covers the heading.
- Cause: `Progress.tsx` calls `scrollIntoView({ block: 'start' })` on the `h2`. The scroll margin in `base.css` covers `a, button, input, select, summary` only, not headings.
- Rules broken:
  - UI-SPEC 5.10 and D-51: the link "opens Progress scrolled to 'Your goal', with focus on its heading". The heading is scrolled under the bar, not into view.
  - UI-SPEC 11: "Focus: 2px ring, 2px offset, always visible." US-18: "focus is always visible", "nothing is clipped or covered".
- User problem:
  - A keyboard user presses Enter on "See your options on Progress" and sees no focus anywhere.
  - A magnifier that follows focus goes to the strip behind the bar.
  - Everyone lands on a yellow card with no title. The card does not say it is the goal the Result spoke of.
- Why a blocker and not an issue: this is the one new path of D-51, the way out that US-06 asks for, and it breaks the focus rule on every one of its 32 captures.
- Fix: give the heading the same scroll margin as the controls (`scroll-margin-top: calc(var(--bar-h) + var(--s-5))`). Done looks like: the heading and its focus ring are fully in view under the bar at 1280x800 and 1024x640, en and it.
- For the Tester: the check should assert the heading's top is at or below the bar's bottom, not that it is 0. The focus sweep skips this heading because it has `tabindex="-1"`; it still takes real focus here.

## Issues

### 1. Capture gaps on the new goal path

Asked for in review 2, still open (the Tester's run):

- The goal card and the Result link in Dark, at Larger text and with keyboard focus on them. `states/` is light and Normal only.
- What the learner sees after pressing "Study 65 minutes a day" or "Ask to move your exam" on Progress and on Today.
- Today after the Result link was used on day one (the hints, and that nothing is lost by leaving the Result without "See today's plan").
- The goal "ready" state and "Book the exam".
- Settings: the exam date row. The top shot ends at its heading and the bottom shot starts at Backup or Keyboard shortcuts, in both full sets.
- 200% zoom and the 390px layout.

### 2. Italian Words: a kept word with nothing to learn

- Seen: `light/it-1024x640/19-practice-word-sheet.png` ("stradale. Questa non è una parola trappola. Puoi comunque tenerla tra le tue parole."), then `35-words.png`: the word with "Nessuna spiegazione per ora." and a filled "Ripassa le parole".
- User problem: Giulia keeps a word, opens Words, and the main button offers a review of a card that explains nothing.
- Follows UI-SPEC 5.9 as written (D-48), so not a blocker.
- Proposal for the SME and UX: when no kept word has a text, make "Ripassa le parole" outlined or hide it. Or say on the sheet, before the word is kept, that there is no explanation for it yet.

### 3. No-date window is still eight months wide

- Seen: "15 January at the earliest. Today a date from 11 September on looks reachable." (`light/en-1280x800/09-result.png`); "non prima del 17 gennaio ... dal 17 settembre in poi" (`light/it-1024x640/09-result.png`).
- The D-51 wording is clearer: the far date now reads as the safe date. The size of the gap is the open model task (D-49 first follow-up, owner BE).
- No new ask. Listed so the target stays visible: the default profile (30 minutes, a middling check) should not show a gap of eight months.

### 4. A timed-out mock still leaves an optimistic goal line

- Seen: `states/en-1280x800/C-mock/06-debrief-time-up-failed.png` (25 errors, 24 not answered), then `07-progress-mock-chart.png`: "At this pace you could be ready by about 27 December", five days away.
- Deferred to BE in the D-51 table. Still on screen. For a learner the two screens contradict each other.

### 5. Half-faded real text above the pinned button (carried, deferred)

Fresh evidence, same defect:

- `light/it-1024x640/38-rules-last.png`: row "Ustionato / Non togli i vestiti attaccati alla pelle" is half hidden above "Fatto".
- `largest/it-1024x640/38-rules-first.png`: "risale. Il veicolo può" half hidden above "Avanti".
- `dark/en-1024x640/18-practice-wrong-why.png` and `keyboard/en-1280x800/12-...`: the English meaning line is half hidden above "Next", with focus already on "Next".
- `light/en-1280x800/22-practice-last.png`: a ghost of the "English meaning" label above "Finish".
- A magnifier user sees a cut line and cannot tell if text is missing. Proposal as before: end the scroll area on a whole line, or show a plain "more below" cue.

### 6. Small figures with text inside (carried, deferred)

- `light/it-1024x640/29-mock-leave.png`: the parking sign with its hours ("7,00-9,00", "9,00-17,00") at 180px. The statement is about those hours.
- `light/it-1024x640/28-mock-figure-answered.png`: the three speed discs in a strip about 60px high.
- The lightbox shows them whole, so the rule holds. In a timed mock the extra click costs time, and nothing says the figure can be enlarged. Proposal: a small "Enlarge" cue on the figure frame.

### 7. Today, tight card: three tab stops before "Start" (carried, ruled in D-51)

- "Start" is in view in every shot seen (it 1024x640 tight ends at 625 of 640). That part of D-51 is met.
- A keyboard user still passes "Study 65", "Ask to move" and "Keep my plan" before "Start", every day until one is chosen. Accepted by D-51; listed for the usability round (US-17).

### 8. Blue links that are not help

- Seen: "Back to Settings", "Back to About", "Open an issue on GitHub", "Read the licence" (`light/en-1280x800/42` to `45`, Italian the same).
- UI-SPEC 2: blue means help only. D-51 made "Change the date or minutes" ink for this reason.
- Small. Proposal: either make the back links ink, or add one line to UI-SPEC 2 that says links on Help, About, Licences and Privacy are blue.

### 9. Italian practice: the fixed line sits inside the Why block

- Seen: `light/it-1024x640/16`, `17`, `22`: "Spiegazione scritta per questa app..." is inside the blue-ruled block, under the report link. In English it sits outside the block (`light/en-1280x800/16-...-bottom.png`).
- The order asked in D-51 (after the report link) is met. Only the nesting differs. Small; align when the panel is next touched.

## Backward compatibility and template impact

Not applicable: this review covers screens only and changes no stored data, setting or build input. The fix for B1 is one style rule.

## Checked and fine

D-51, on screen:

- Result, tight and not reachable, en and it: state icon and word, the sentence, "We will check again after a few days of study." and one ink link "See your options on Progress" / "Vedi le opzioni in Progressi". No card and no option button. On track and date passed have no link.
- Progress after the link: the card and its options are in view (heading aside, see B1).
- Today's compact card: icon and state word lead the sentence on the first line. "Start" / "Inizia" is wholly in view with "Welcome back" at 1024x640 and 1280x800, en and it.
- Helper "Your driving school can tell you if this is possible." sits under the move button, with "Keep my plan" on its row, also when the buttons stack.
- Move-only cards say "Even 120 minutes a day would not make this date safe." / "Neanche 120 minuti al giorno renderebbero sicura questa data."
- After "Keep my plan": state line, sentence and an ink "Change the date or minutes" / "Cambia la data o i minuti".
- Italian dates: "entro l'11 gennaio", "verso l'11 marzo", "Per il 4 marzo", "dal 5 marzo". No wrong article seen.
- English debrief shows "(at the exam: respinto)" and "(at the exam: idoneo)".
- Rank-1 reason: "This costs you the most errors." / "Qui rischi più errori.", and the first Today step matches the first weak topic of the Result.
- Mock at 1280x800: the figure sits beside the text; VERO and FALSO stay put between a short text statement and a figure statement. A five-line text statement still moves them about 35px, which D-51 allows.

Rest of the app:

- One filled button per screen and per sheet. Welcome has two equal buttons. Empty Mistakes, empty Words and "Done for today" use outlined buttons.
- VERO and FALSO stay neutral before and after the answer, with the tick in the mock and "Your answer" / "La tua risposta" in practice. Verdicts have an icon and words.
- Why is open when wrong and folded when right. English meaning comes after the Why on a wrong answer.
- Goal states differ by icon and word. Road ticks stop at "You are here" / "Sei qui". The road is horizontal at 1024x640 and holds at Larger text.
- Mock: timer with a clock icon at 5 minutes, numbered dots, the current dot as a rounded square, "Hand in" filled on the last statement, leave and hand-in sheets with the safe choice filled.
- Debrief order: verdict, exam term, split, weakest topic, one button, the safe line, the rows; "Show all 8 not answered".
- Focus ring is clear on VERO, Start, Next, the report link, a statement word, a mock dot and the Settings choices. Larger text set by keyboard works.
- Dark: figures keep the light ground; check, practice, mock, debrief, Mistakes, Progress, Settings and Result read well.
- Largest text at 1024x640 in Italian: check, practice and mock fit with the 180px figure; Result and Progress wrap without clipping.
- Early stop: "A first guess" tag and "Finish the check (26 of 60)" with "Continue". Empty states, "4 già imparati", Welcome back, date-passed card, backup card.
- Sheets: pause, report, word, reset (RESET / CANCELLA, "Save a copy first" filled), restore ("This copy holds 92 answers").
- Help, About, Licences, Privacy: "A Windows installer is coming.", the check date with its year, "Development build", no licence named for the figures.
