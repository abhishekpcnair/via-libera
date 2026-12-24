# w7-r2 review: SME (Stats page on `w7/stats`, Back links on `w7/back`)

Read at `0cdd151` (`w7/stats`) and `afcbc04` (`w7/back`, unchanged since round 1), against the round 1 SME review
(`docs/reviews/w7-r1-sme.md`), D-72, D-74 and D-75. Question asked: are the numbers and their plain-word explanations
correct, and do they mislead about exam readiness? Read: the diff `e5b00d3..0cdd151` (`src/model/stats.ts`
`passOf10`, `Stats.tsx` `passLine()`, every changed EN and IT string, the story and D-75). I did not re-run the tests.

## Verdict

- Round 1 blockers: B1 closed for this branch (line hidden, carried to the `w6/fix-1` merge), B3 closed for "too
  hopeful". B2 is half closed: the page no longer says "10 of 10" or "0 of 10", but the clamp now overstates at 9.
- **New blockers: 2** (R2-B1, R2-B2). Both are a string or a one-line change.
- Minors: 2. Round 1 majors M1 to M3 and minors m1 to m4 are still open; they stay due before the `v0.7` tag.
- `w7/back`: no change, still approved.

## Round 1 blockers, checked

| # | Status | Note |
|---|---|---|
| B1 held-day line | Closed on this branch | `stats.exam.held` is gone in EN and IT and the card has no such line. Condition: `w7/stats` must not reach a release before the `w6/fix-1` (D-71) merge brings the held E back, because until then Stats moves with every answer while Progress and Today hold for the day, and nothing on the page says so. The Tester confirms the line and the hold together on the merged build (D-75). |
| B2 pass count 1 to 9 | Partly closed, see R2-B2 | `passOf10` keeps n, lo and hi within 1 to 9; the sweep test holds `1 <= lo <= n <= hi <= 9`. |
| B3 guess verdicts | Hopeful closed; careful reopened as R2-B1 | "Read the estimate above as a little better than you are, and trust your mocks more." is right and warns in the right case. |

## New blockers

| # | Where | Problem | Fix |
|---|---|---|---|
| R2-B1 | `stats.guess.careful`, `en.json:702`, `it.json:702`; story line 122 | "The estimate above may be a little low." / "La stima qui sopra potrebbe essere un po' bassa." This was my own round 1 wording and it is wrong. The estimate above is a count of errors ("About {mid} errors in a mock"). If the app has been too careful, the expected errors are a little **high** and the pass count a little low. A learner reads "low" against the big number and thinks they will make more errors than shown. It errs on the safe side, but it says the opposite of what is true. | Mirror the hopeful line: "It has been too careful: you got more right than it expected. Read the estimate above as a little worse than you are." / "È stata troppo prudente: ne hai fatte giuste più del previsto. Considera la stima qui sopra un po' peggiore di te." Update the story and D-75. |
| R2-B2 | `Stats.tsx` `passLine()`; `stats.ts` `passOf10` | Because hi is clamped to 9 and hi >= n, every n = 9 takes the "9 or more" branch. n = 9 comes from any pass from 0.85 up, so a learner at 0.85 to 0.95 (8.5 to 9.5 of 10) is told "9 or more", where round 1 said "about 9". That overstates readiness in the one direction that matters (for example `passOf10(0.86)` gives "you would pass 9 or more"). My round 1 rule "at 9 with hi 9" was meant for the case the clamp removes, not every 9. | Say "9 or more" only when the unclamped `round(10 x pass)` is 10 (pass >= 0.95); for n = 9 below that keep "about 9 (between {lo} and 9)". Same rule at the bottom for "1 or fewer" (unclamped n = 0, pass < 0.05). Pass a flag (`passTop`, `passBottom`) from `passOf10` into the view rather than reading it off the clamped values. Add tests at 0.86 ("about 9") and 0.96 ("9 or more"), and 0.12 ("about 1") and 0.03 ("1 or fewer"). |

## Sign-off on the new pass-line wording

- Approved: "9 or more" / "9 o più" and "1 or fewer" / "1 o meno", as `passTopOne` and `passBottomOne`, once R2-B2 limits
  them to the clamped ends.
- Approved with a change (minor m5): "9 or more (at least {lo})" reads as two numbers fighting ("9 or more, at least
  6"). Use "Out of 10 mocks today, you would pass 9 or more, and likely at least {lo}." / "Su 10 simulazioni oggi, ne
  supereresti 9 o più, e probabilmente almeno {lo}." and "you would pass 1 or fewer, and likely at most {hi}." / "ne
  supereresti 1 o meno, e probabilmente al massimo {hi}." "Likely" matches m1 (an 80% range is "likely", not "most
  likely").

## Minors

- m5: the bracket wording above.
- m6: in the middle case a lower end of 0 is shown as 1 (`passOf10(0.5, 0, 1)` gives "about 5 (between 1 and 9)").
  The upper end at 9 is the safe side; the lower end at 1 slightly flatters the worst case. Acceptable, because the
  luck line sits under it; if R2-B2 adds flags, the lower end may stay unclamped in the middle case ("between 0 and 8").

## What is right and stays

The Exam card keeps the pass chance in words only, the pass mark at 3, and the luck line. The careful/hopeful
thresholds and the 300-answer gate are unchanged and still approved. The new screen tests cover every state the round
1 review asked about, including the IT verdicts.

## For the record

SME sign-off on D-72, D-74 and D-75 content follows once R2-B1 and R2-B2 are fixed; the held-day line is signed off
separately on the `w6/fix-1` merge build. R2-B1 corrects my own round 1 wording; the branch owner records it under
D-75 (or its new number at merge).
