# w7-r1 review: SME (Stats page on `w7/stats`, Back links on `w7/back`)

Read at `ce168a5` (`w7/stats`) and `afcbc04` (`w7/back`), against `docs/stories/stats-and-back.md` (D-68, D-69) and
D-70. Question asked: are the numbers and their plain-word explanations correct, and do they mislead about exam
readiness? Read: `src/model/stats.ts`, `src/app/stats.ts`, the `expected()`, `subSkill()` and `onPredict` changes in
`src/model/engine`, the `api.ts` blocks, `Stats.tsx`, and every new EN and IT string. I did not re-run the tests.

## Verdict

- **Blockers: 3** (B1 to B3). All are wording or one-line display fixes; the maths behind them is sound.
- Majors: 3 (M1 to M3). Before the `v0.7` tag, not before merge.
- Minors: 4.
- `w7/back`: wording approved ("Indietro", "Attuale"); no blocker.

What is right and stays: the pass mark ("3 or fewer" / "3 errori o meno") is correct for the patente B quiz; the pass
chance never shows as a percentage; the page gates on 25 check answers like the Result (D-04); the practice honesty
line ("this share can stay flat while you improve") is exactly the warning learners need; the topic order by
expected errors cost (miss rate times questions) is the right order for exam readiness and its lead describes it
correctly; the 0.5 floor per statement matches a true/false exam; the "What these numbers cannot see" card is good.
Mock "the app expected about n that day" reads the start-of-day snapshot, so it is a real before-the-mock guess.
Stats ordering topics by cost while Progress orders weakest first is fine as long as each says how it orders.

## Blockers

| # | Where | Problem | Fix |
|---|---|---|---|
| B1 | `en.json:620`, `it.json:620`; `api.ts:2533` | "Worked out at your first visit today ... It changes tomorrow" is false on this branch: `statsSource().E` reads `derived().goal.E`, which moves with every answer during the day. A learner who answers 40 statements and comes back sees a different number under a line saying it cannot change. | At merge with `w6/fix-1` (D-67), read `goalVerdict().E` and keep `pwLo/pwHi/passLo/passHi` in `GoalHold.E`. Until that merge lands, hide the line. Stats must not ship with the line and without the hold. |
| B2 | `stats.ts:64` `passOf10`; `en.json:617` | n = round(10 x pass) shows "about 10 of 10" from 0.95 and "about 0" under 0.05. "You would pass about 10 of 10 mocks" reads as a certainty, which no estimate can give (and the luck line is under it, not in it). Same at the bottom: "0 of 10" reads as hopeless. | Clamp the shown n, lo and hi to 1..9. At 9 with hi 9 say "9 or more of 10" / "9 o più su 10"; at 1 with lo 1 say "1 or fewer" / "1 o meno". Amend the D-68 checklist line "n = round(10 x pass)". |
| B3 | `en.json:698-699`, `it.json:698-699` (spec line 121) | "It has been too hopeful ... It corrects itself as you answer." Each answer updates the skill estimate, but a steady bias in the guesses is not removed by more answers, so "it corrects itself" is a promise the engine does not keep. Worse, it is reassuring in the one case where the learner should be warned: if single guesses are too hopeful, the exam estimate above is likely too hopeful too. | Hopeful: "It has been too hopeful: you got fewer right than it expected. Read the estimate above as a little better than you are, and trust your mocks more." / "È stata troppo ottimista: ne hai fatte giuste meno del previsto. Considera la stima qui sopra un po' migliore di te e fidati di più delle simulazioni." Careful: "It has been too careful: you got more right than it expected. The estimate above may be a little low." / "È stata troppo prudente: ne hai fatte giuste più del previsto. La stima qui sopra potrebbe essere un po' bassa." |

## Majors

- **M1, the match verdict claims more than it checks** (`en.json:697`). The card checks the guess on single practice
  and mock answers, mostly statements the plan picked. It does not check the pass chance or the expected errors. "Its
  guesses match your answers well" next to "If the exam were today" invites the learner to trust the pass chance.
  Add one line under every verdict: "This checks its guess on single answers. Your mocks check the exam estimate." /
  "Questo controlla la stima sulle singole risposte. Le simulazioni controllano la stima dell'esame."
- **M2, "Non lo so" answers are left out of the guess check** (`ability.ts:415`, `!ev.dk`). A blank counts as an error in
  the exam, and "Non lo so" answers are the ones most likely to be wrong, so leaving them out pushes the result toward
  "match" or "too careful" and hides over-hope. Count them as wrong answers with the guess made before them, or, if the
  team keeps them out, say so in the lead: "'I don't know' answers are not counted here."
- **M3, the line and the band on the day-by-day chart are from different times** (`stats.ts:144-169`, `ability.ts:409`).
  A past point on the line is E at the end of that study day (recorded at the next day's first answer); its band is
  the snapshot from the first visit of that day, before that day's answers. On a good day the line sits below its own
  band and `Math.min(s.lo, mid)` stretches the band down to meet it, so the band looks wider than it was. Pair each past
  point with one source: either the line from the snapshots' `mid` where a snapshot exists, or the band from the next
  study day's snapshot. Today's point is consistent.

## Minors

- m1, `stats.exam.range`: an 80% range (10th to 90th) is not "most likely" / "molto probabilmente". Use "Likely between
  {lo} and {hi}" / "Probabilmente tra {lo} e {hi}". The luck line can then be exact: "About 1 mock in 5 lands outside
  this range: which statements come up is partly luck." / "Circa 1 simulazione su 5 esce da questo intervallo: conta
  anche la fortuna nelle domande estratte."
- m2, `howSure` (`stats.ts:80`): a range wider than 5 with 3 or more answers shows "Too few answers yet". With many
  answers that label is wrong. Use "few" only for under 3 answers, "unsure" for any width over 2. Thresholds otherwise
  approved (2 or less "Fairly sure").
- m3, rule numbers and topic numbers are worked out differently: topics include memory of seen statements, rules use
  skill only (`subSkill`, by design). A topic can read 8 of 10 with its rules at 6 and 7. Add to the rules heading:
  "Rules in this topic, from your skill on the rule (statements you have seen and remember count only in the topic)."
  / "Regole di questo argomento, in base a quanto conosci la regola (le domande già viste e ricordate contano solo
  nell'argomento)." The per-rule method (common shift of the 10th/90th skill on all its statements) is approved.
- m4, Italian: `stats.topics.lead` "per quante domande hanno" reads as "for", not "times": use "quanto spesso li
  sbagli, moltiplicato per quante domande valgono all'esame". `stats.topics.line`: "All'esame, qui probabilmente ne
  faresti giuste da {lo} a {hi} su 10." The other Italian strings are approved; "test iniziale" and "simulazioni" match
  the existing terms.

Grouping guesses by the rounded value (D-70): approved; group names and mean guesses now agree. The two-sided 0.5 in
10 threshold on 300+ answers is about two standard errors: approved.

## `w7/back` (D-69)

- "Indietro" and "Attuale" approved. "In uso" would read slightly more naturally next to a language name; not required.
- Content to verify before merge (Tester, not a veto): after an IT/EN switch on Welcome, the first practice "Why"
  must be in the newly picked language. Only the interface language is covered by e2e today.

## For the record

SME sign-off on D-68/D-70 content follows once B1 to B3 are fixed. B1 depends on the `w6/fix-1` merge. Rulings above
amend the D-68 spec lines on the pass chance (n) and the guess verdicts; the branch owner records them with the next
free D-number at merge.
