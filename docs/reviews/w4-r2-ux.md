# Wave 4, round 2: UX review of the screens

Reviewer: UX designer. Date: 22 December 2026.
Source: `test-results/w4-r2/` (run on pushed main, commit 09dc80b, 36/36 passed, 1527 PNG).
Checked against `docs/UI-SPEC.md`, `docs/PRD.md`, `docs/DECISIONS.md` (D-09, D-29, D-38, D-45, D-49, D-50).

## Scope seen

Opened by eye:

- **Full EN set:** `light/en-1280x800`, all 58 files.
- **Full IT set:** `light/it-1024x640`, all 63 files.
- **Seeded states, `states/en-1024x640`:** A-early (7 of 10), B-goal (25 files, all goal states), C-mock (9), D-done (6).
- **Seeded states, other sets:** `states/it-1024x640` B-goal 02, 08, 14, 18, 29 and D-done 03; `states/it-1280x800/B-goal/29`; `states/en-1280x800/B-goal/29`.
- **Variants sampled:** dark (it-1280x800: today, practice wrong, mock figure, debrief, progress; en-1024x640: progress), largest (it-1024x640: 8 screens; en-1024x640: practice wrong, practice hub, debrief all open), keyboard (en-1280x800: 4 focus shots), `light/en-1024x640/31-debrief`.
- **Machine results read:** `index.md`, `summary.txt`, `findings.jsonl` (axe, fit, focus, why, goal texts for every B-goal state in en and it).

Not seen, because not captured: goal state "ready" (Book the exam stop reached), 200% zoom, 390px width, screen reader. Reduced-motion shots were not opened; the machine check (0.01 ms) covers them.

## In line with the spec

- The three round-1 blockers are fixed on Progress and on Today from day two: tight shows the clock, "Tight" / "Tempi stretti" and its own sentence; "Study N minutes a day" comes first when it is enough; empty Mistakes and Words have an action.
- Move date is 7 days or more ahead; "Keep my plan" keeps the true state with a way back; a passed date asks for a new one.
- One filled button per screen everywhere I looked. VERO and FALSO are never coloured. Blue is used for help (with one exception, issue 6).
- Largest text at 1024x640: figure beside the statement, answers and "Next" in view, Why readable under a soft fade.
- Dark theme and focus rings are clear on every sample.
- Rules exist in English; About shows the date and "Development build"; the figures line names no licence; Help says the installer is coming (DEF-30).
- axe 0 violations on 1092 screens; all fit checks pass; every wrong answer has a readable Why.

## Blockers

### B1. Day one: a tight or not-reachable date gets no option and no way to one (US-06, D-49)

- **Where:** `states/*/B-goal/08, 11, 14, 17` (Result) and `07, 16, 19` (Today, day one), en and it.
- **What:** The first-run Result says "Tight" or "Not reachable" with its sentence. It shows no option. Today shows no goal card on day one (D-29). The options exist only on Progress, and nothing points there.
- **Rule broken:** US-06 "Never zero options". D-49 calls a tight or not-reachable message with no action S1, and its unit case names Result. D-50 and UI-SPEC 5.4 say Result carries the sentence only. The two decisions disagree; the learner pays for it.
- **Alternative (my ruling as UX):** keep Result as it is, with one filled button and no card. Add one plain text link under the sentence on tight and not reachable only: "See your options" / "Vedi le opzioni", which opens Progress at "Your goal". Then record one DECISIONS line that changes the D-49 unit case to "sentence and link on Result, options on Today and Progress", accepted by the SME and the Tester.

### B2. Today with the goal card: "Start" is below the fold at 1024x640 (D-38, UI-SPEC 4)

- **Where:** `states/en-1024x640/B-goal/29, 38` (Start cut at the bottom edge); `states/it-1024x640/B-goal/29` and the not-reachable shots (Inizia not visible at all); `states/it-1280x800/B-goal/29` (cut at 800). The run flags the same files as "primary off screen".
- **Rule broken:** D-38 "primary button in view". UI-SPEC 4 says the short layout is the normal case in the Windows app and is designed first.
- **Alternative:** in the short layout, card padding 16px; the helper line and "Keep my plan" share one row; 8px between "Welcome back" and the step count. In Italian keep the two buttons on one row with shorter labels ("65 minuti al giorno", "Sposta l'esame"), or stack them and drop the helper under the move button only. Test: Start fully in view at 1024x640 in en and it with the tight and not-reachable cards.

## Issues

1. **Italian article before 1, 8, 11.** "tra il 31 dicembre e il 11 marzo", "verso il 11 marzo", "entro il 11 gennaio" (`states/it-1024x640/B-goal/02`, `18`, `14`). Must be "l'11", "l'1", "l'8". Wider than the Tester's note: it is in the window, the move button and the not-reachable sentence. Owner: FE, SME to check the strings.
2. **Exam-terms note missing in English Debrief.** UI-SPEC 5.8 and D-45 say the "(all'esame: idoneo / respinto)" line is always shown. EN shows none (`light/en-*/31-debrief`); the code limits it to Italian. Fix: show it in EN too, it helps the English reader most. If the team prefers IT only, I change UI-SPEC 5.8.
3. **No-date window is too wide to be useful.** "between 15 January and 7 September" at 30 minutes a day (`A-early/02`, `B-goal/01`, `02`). Not a spec break (D-50). Proposal for BE, SME, PO: show the early date as the headline and the late date as "at the latest", or narrow it after 5 study days.
4. **Goal card helper line reads as applying to both buttons.** "Your driving school can tell you if this is possible." sits under "Study 65 minutes a day" and "Ask to move" when they are side by side (`B-goal/29`). Put it directly under the move button.
5. **Mock controls jump when a figure is present at 1280x800.** VERO and FALSO sit near y=255 on a text statement and near y=450 with a figure (`dark/it-1280x800/29`, `keyboard/en-1280x800/20`). Carried from round 1. Fix: reserve the figure height in the mock, or use the side layout at this size too.
6. **"Change the date or minutes" is blue on Progress** (`B-goal/18`, `20`). Blue means help only. Use the ink underlined link, like "Keep my plan".
7. **Privacy does not name the Windows update check** (US-15). PO to confirm it moves with the installer at v0.6 (DEF-30) and add it to that scope.
8. **Statement text shows a capital in mid-sentence.** "Lo spazio di frenatura diminuisce Se il conducente ha i riflessi pronti" (`keyboard/en-1280x800/20`). SME to say whether the join of stem and ending may lower the first letter.
9. **Hint 2 on Today still pushes "Start" down about 84px** (inline by D-47). Carried; minor.
10. **Rules "Next" follows the card when the card is short, but is pinned in practice.** Minor; pin it in both.
11. **Capture gaps.** No screen for the goal state "ready", for 200% zoom, for 390px width or for a screen reader. US-18 is not fully shown. Tester to add the seeded "ready" history and the 390px set to the next run.
12. **Note for the SME, no change asked.** At 60 minutes a day, 13 days is "tight" and 12 days is "not reachable", while "on track" needs about two months. The step from tight to not reachable is one day. The wording is honest; the SME may want to check that the tight sentence does not sound encouraging.

## Backward compatibility

No review finding changes stored data or settings. B1 and issue 2 need a DECISIONS line (and UI-SPEC 5.4 or 5.8 text) before the code changes.
