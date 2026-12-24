# w7-r2 UX and HCI review (Back links and Stats, round 2)

Reviewer: UX designer, with the HCI checks. Branches: `w7/stats` at `0cdd151` (D-75 fixes on top of round 1) and
`w7/back` at `afcbc04` (unchanged since round 1). Checked for clarity to a non-technical learner, EN and IT wording,
and a11y. Round 1 is `docs/reviews/w7-r1-ux.md`.

Capture (local, not committed): the builder's per-card shots in `test-results/stats-shots/cards/` on `w7/stats`,
re-taken at 11:09 on `0cdd151` (EN and IT, light and dark, 1280x800 and 390x844). I looked at the Exam, Guess and Plan
cards in both languages at both sizes, and read the D-75 diff, `passLine()` in `Stats.tsx` and the new strings.

## Verdict

**Stats: no go from UX until R2-B1 is fixed.** It is a two-string change. S-B1 from round 1 is fixed: the Exam card no
longer says the numbers hold for the day (checked in `stats-exam-en-light-1280x800` and `stats-exam-it-dark-390x844`).
The pass line at the ends reads well. The new "too careful" verdict has a problem, though: a learner can easily read it
as the opposite of what it means.

**Back: go from UX, as in round 1.** Nothing changed on the branch. K1 still needs a PO ruling before merge.

## Blockers

| ID | Branch | What | Fix |
|---|---|---|---|
| R2-B1 | w7/stats | Guess card, "too careful" verdict: "The estimate above may be a little low." / "La stima qui sopra potrebbe essere un po' bassa." (`stats.guess.careful`, D-75). The guess card is the 7th card. The only number a learner thinks of as "the estimate" is the big headline on the first card, "About 7 errors in a mock". Read against that, "a little low" means "you will make more errors", which is the opposite of the truth: the app has been expecting too few right answers, so the errors are overestimated and the pass chance underestimated. Only one reading is right, and the wrong one puts off the very learner who is doing better than shown. "Above" also does not say which card it means. | Say which way it goes, in the learner's terms, and name the card. EN careful: "You may be doing a little better than the exam estimate at the top shows." IT: "Forse stai andando un po' meglio di quanto dice la stima d'esame in alto." Hopeful, to match: EN "You may be doing a little worse than the exam estimate at the top shows, so trust your mocks more." IT "Forse stai andando un po' peggio di quanto dice la stima d'esame in alto: fidati di più delle simulazioni." The SME has the veto on the wording, but the fixed line has to say which way it goes. Update the verdict assertions in `tests/ui/statsScreen.test.tsx`. |

## Round 1 items on `w7/stats`

| ID | Status in round 2 |
|---|---|
| S-B1 held-day line | **Fixed** (hidden; key removed in EN and IT; test in both languages). It comes back at the `w6/fix-1` merge, as D-75 says. The Tester confirms on the merged build. |
| S-m3 guess wording | **Partly fixed.** "Corrects itself" is gone, which is right. The new text causes R2-B1 and R2-m2. "6 in 10: Expected about 6 in 10 right" still says "6 in 10" twice (`stats-guess-en-dark-390x844`). |
| S-M1 27 topic rows, S-M2 range bar with no scale, S-M3 disclosure with no mark | Open, not in D-75. Still majors, still need a PO call (S-M1). |
| S-m1 plan repeats the exam-size fact; "9 statements" next to "135 due" | Open (`stats-plan-en-light-1280x800` unchanged). |
| S-m2 empty weekly axis; band sliver | Open. The band is still a thin bar at the last day (`stats-exam-en-light-1280x800`). |
| S-m4 "3" and "0" labels touch at 390 | Open (`stats-exam-it-dark-390x844`). |
| S-n2 app bar wraps at 390 | Pre-existing, `w6/fix-1`. |

## New findings on `w7/stats`

| ID | Sev | What | Suggestion |
|---|---|---|---|
| R2-m1 | Minor | The pass line at the ends puts two different counts side by side: "you would pass 1 or fewer (at most 2)" / "ne supereresti 1 o meno (al massimo 2)", and "9 or more (at least 7)". A learner can read it as "so is it 1 or 2?". It is true, and much better than "about 0", so this is not a blocker. | Make the bracket clearly the less likely end: EN "1 or fewer (2 on a good day)", "9 or more (7 on a bad day)"; IT "1 o meno (2 in una giornata buona)", "9 o più (7 in una giornata storta)". SME wording call, as D-75 already asks. |
| R2-m2 | Minor (IT) | Hopeful IT: "Considera la stima qui sopra un po' migliore di te" does not read naturally in Italian, and "migliore di te" sounds like it is judging the learner. The EN "Read the estimate above as a little better than you are" is hard to follow on a first read. | Replaced by the R2-B1 wording. |
| R2-n1 | Nit (a11y) | The verdict is a bold `<p>` at the end of the card, after the chart and its table toggle. A screen-reader user hears the three rows, the chart and the table before the conclusion. | Optional: put the verdict right after the lead line, as on the Exam card, where the headline comes first. |

a11y checks that still pass: the new `data-testid="stats-pass"` line is plain text, and nothing new depends on colour.
The cards keep their headings and the contents nav. Contrast in dark mode looks the same as in round 1.

## `w7/back` (unchanged)

K1 (Back from the Check intro shows "Pick a date" and not the relative choice the learner made) is still a **major**.
The PO has to rule on it before merge: either keep the draft until "Start", or accept the date form and record that in
D-73. K2 to K5 are as in round 1.

## Decisions needed

- SME: wording for R2-B1 (both verdicts, EN and IT) and R2-m1; "Attuale" vs "In uso" (K2) is still open.
- PO: K1; S-M1 (show 5 topics, then "Show all").
- Tester: S-B1 on the merged `w6/fix-1` build; recheck the guess verdict test strings after the R2-B1 change.
