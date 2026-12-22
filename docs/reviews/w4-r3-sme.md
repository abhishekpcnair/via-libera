# w4-r3 review: SME (exam accuracy, Italian and English wording)

Capture: `test-results/w4-r3/`, commit `1ba28a4`. Read against `docs/UI-SPEC.md` (at D-51), `docs/PRD.md`, D-49, D-50, D-51.

## Verdict

- Blockers: none.
- The w4-r2 blocker (Italian date articles) is fixed.
- D-51 wording is confirmed (see Rulings).
- Issues: 8, none new in kind. Most are carried from w4-r2.

## Scope seen

Every screen opened:

- `light/en-1024x640` (69 screens), full EN set.
- `light/it-1024x640` (66 screens), full IT set.
- `states/en-1024x640` (116 screens): A-early, B-goal, C-mock, D-done.
- `states/it-1024x640` (111 screens): the same four histories.

Sampled (36 screens):

- `largest/it-1024x640`: check figure, Result, Today, practice wrong with Perché, mock figure, debrief, Progress, rules card.
- `largest/en-1024x640`: Result, word sheet, mock crossing scene. `largest/it-1280x800`: Result.
- `dark/it-1024x640`: Result, practice wrong, mock figure, Progress. `dark/en-1280x800`: debrief, Today.
- `keyboard/en-1024x640`: Result, practice Next focused, mock dots, debrief. `keyboard/it-1280x800`: debrief.
- `reduced/it-1280x800`: Result, Mistakes.
- `light/*-1280x800`: Result, mock figure, debrief, Progress, practice with Why open.
- `states/*-1280x800/B-goal`: day-9 Today tight, tight low, not reachable high; Result tight; Progress from Result.

Also read: `index.md` (Tester findings 1 to 8), `summary.txt`, the figure rows of `findings.jsonl`.

Not seen, because not captured: see issue 7.

## Blockers

None.

## Rulings on D-51

1. **Link wording: confirmed.** "See your options on Progress" / "Vedi le opzioni in Progressi". Both are correct and plain. The link lands on Progress at "Your goal" with the options in view.
2. **Only-move line: confirmed.** "Even 120 minutes a day would not make this date safe." / "Neanche 120 minuti al giorno renderebbero sicura questa data." The Italian is correct. Optional smoother form, not required: "Neanche con 120 minuti al giorno questa data sarebbe sicura."
3. **D-51's amendment of D-49: confirmed by the SME.** Result names the state, says "We will check again after a few days of study." / "Ricontrolliamo dopo qualche giorno di studio." and points to Progress. No option buttons on Result. This meets my w4-r2 conditions.
4. **No-date text: accepted.** "At N minutes a day: X at the earliest. Today a date from Y on looks reachable. This narrows as you study." "Reachable" is used only for the on-track side, as D-49 requires (Tester finding 2).
5. **DEF-07 stays open at S1** under D-49's hold. This review changes no gate limit. The in-repo gate rows on bases 1000, 5000 and 1,000,000 are still needed.

## Issues

1. **No-date window is still very wide next to the hours line.** Example: "12 to 45 hours" beside "a date from 17 September on" at 30 minutes a day (`light/it-1024x640/10-result`, `largest/it-1024x640/10-result`). The wording is now honest about which date is safe, so it is not a blocker. The cause is the D-49 follow-up defect (BE). It needs a measured target before v1.0.
2. **A mock failed on time does not touch the ready date.** `states/*/C-mock/07-progress-mock-chart` shows "At this pace you could be ready by about 27 December." / "Con questo ritmo potresti essere pronto verso il 27 dicembre." under a 25-error mock. Proposed second line, still not taken: "Your last mock was not passed. Pass one before you trust this date." / "L'ultima simulazione non è stata superata. Superane una prima di fidarti di questa data." BE to say whether unanswered-at-time-up statements count toward readiness.
3. **EN word sheet repeats the gloss.** `light/en-1024x640/19-practice-word-sheet`: "solo, only / alone" and then "Only. It narrows…". The fix is an SME edit in `content/lang/en/traps.json`. I need a task that names that file.
4. **"New to you" rows are counted as mistakes.** "12 mistakes" in `light/en-1024x640/34-mistakes` includes them. PO to record whether this is accepted.
5. **Rank-1 reason and the bars can disagree.** IT B-goal: Today says "Qui rischi più errori" for Segnali di precedenza (7 su 9), while Incidenti stradali (1 su 3) is the weakest bar and comes first on Progress. Two orders are in the spec (engine ranking and raw weakest first). EN "This costs you the most errors." is firmer than IT "Qui rischi più errori." Softer EN option: "You risk the most errors here." For PO and BE.
6. **Tight-low card does not say why the move date is far.** My w4-r2 helper ("6 March is the first date that looks reachable today.") was not added. The 120-minute line covers most of it. Accepted as is; optional.
7. **Capture gaps still owed.**
   - Goal "ready" state, Book the exam (Tester finding 8).
   - An Italian date on the 1st ("1°"), with and without article.
   - Today on day 9 after "Keep my plan".
   - Lettered level-crossing panel at Larger text, 1024x640.
   - Pace line with a real article case; content, update and install notices; error cards; widths under 720 px.
8. **Crossing scene letters are small at Larger text.** `largest/en-1024x640/29-mock-figure-answered`: the figure stays 180 px and the vehicle letters (R, B, L, D) are about 10 px high while the statement text grows. They are readable and the figure can be enlarged, so it is not a blocker. Designer to check against D-12.

## Checked and correct

- **Exam facts:** 30 statements, 20 minutes, pass with 3 errors at most, a blank counts as an error. Seen on Check intro, Mock confirm, Practice tab, Help, Result footer. IT says "domande", EN says "statements".
- **Statements, VERO and FALSO stay Italian** in EN. EN debrief carries "(at the exam: respinto / idoneo)"; IT "(all'esame: respinto / idoneo)".
- **Italian date articles:** "dell'8 gennaio", "l'11 marzo", "entro l'11 gennaio", "il 12 marzo", "dal 22 agosto in poi", "del 9 gennaio", "verso il 19 marzo". No wrong article seen.
- **Goal states in both languages:** on track, tight, tight low, not reachable, not reachable high, kept, date passed, no date; day 1 and day 9; Today, Result, Progress. State word leads the sentence on Today. "Start" / "Inizia" is in view at 1024x640.
- **Helper line:** "Your driving school can tell you if this is possible." / "La tua autoscuola ti dice se è possibile." sits with "Keep my plan" / "Tieni il mio piano".
- **Official answers on debrief and practice rows** agree with the ministerial list for every row I read (among them: give way is a prescription sign VERO; the STOP sign does not announce a police checkpoint FALSO; motorhomes without mirrors FALSO; luggage on the roof raises consumption VERO; engine left on for air conditioning while parked FALSO; flashing red lights at a half-barrier crossing VERO).
- **Figures match their statements**, light and dark: priority diamond, give way, STOP, roundabout, alternate one-way signs, crossing lights, 6,5 t limit, lane markings, crossing scene.
- **App-written explanations** are correct and marked "Explanation written for this app. The official answer is above." / "Spiegazione scritta per questa app. La risposta ufficiale è qui sopra." The line is last in the panel in IT.
- **Rules cards:** EN "Traffic rules" and IT "Alcol, droga e primo soccorso" (0,5 g/l; zero for the first three years, under 21 and professional drivers) and "Sorpasso" (dosso, curva, cunetta) are correct.
- **Per-topic exam counts are hedged:** "About 2", "usually 1", "Circa 2", "di solito 1".
- **About:** names the Ministero delle Infrastrutture e dei Trasporti, the 2021 list and the list check date. No licence or copyright notice on the figures.
- **Time-up mock:** "Time is up. The mock was handed in." / "Tempo scaduto. La simulazione è stata consegnata." with "1 wrong, 24 not answered" / "1 sbagliata, 24 senza risposta".

## Open on the SME side

- List check caveat stands: the portal PDF replaced on 21/09/2026 has not been compared line by line with the 2021 source.
- `content/lang/en/traps.json` edit for issue 3, once a task names the file.
