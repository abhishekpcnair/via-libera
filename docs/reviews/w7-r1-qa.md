# w7-r1 review: Tester (Back in first run `w7/back`, Stats page `w7/stats`)

Read at `afcbc04` (`w7/back`) and `ce168a5` (`w7/stats`), both cut from `origin/w6/engine`, against D-68, D-69, D-70,
`docs/stories/stats-and-back.md` and UI-SPEC 5.1 to 5.3 and 5.14. The question for this round: do the tests cover the
numbers and the states, and is there any regression in first run.

Run by me in WSL (node 22, `PW_LOCAL=1`, `vite preview` on my own port 4461), in a worktree of my own:
- `w7/stats`: `npm ci`, `tsc -b` clean, `npx vitest run` 50 files, 751 passed, 8 skipped.
- `w7/back`: `npx vitest run` 49 files, 734 passed, 8 skipped.
- Trial merge of `w7/back` into `w7/stats` (not committed, aborted after): **no conflicts**. On the merged tree: `tsc -b`
  clean, `check-i18n --strict` 707 keys, 0 errors, 0 warnings, `vitest` on `tests/ui` and `tests/model/stats.test.ts`
  314 passed, build clean, and e2e `first-run-back` (2), `first-run`, `language-pack` (2), `language`, `exam-date`,
  `stats` (3) and `backup`: 11 of 11.
- I did not run the gates. The engine diff is additive (`pwLo/pwHi/passLo/passHi`, `subSkill`, `onPredict`); E, lo, hi
  and pass are computed as before, and the builder's gate table is identical to `w6/engine`.
- I did not run the 100 ms Stats budget on the reference machine (see m3).

## Verdict

**`w7/back`: GO to merge.** No blockers. Two majors to settle before the release that ships it.

**`w7/stats`: not yet.** Two blockers: the screen states are not tested (B1), and one line on the page is not true
until `w6/fix-1` (D-67) is in (B2).

First run: **no regression found.** `first-run`, `language-pack` (DEF-43, both tests) and `language` pass on each
branch and on the two merged. `guard` keeps its old answers for every route once the check has started
(`tests/ui/guard.test.ts`).

## Blockers

**B1 (`w7/stats`): the Stats screen states have no test.** `tests/model/stats.test.ts` covers the numbers well (snapshot
cap, error range, n of 10, how sure, day and week rows, series, calibration gap and verdict, the guess made before its
answer). But on screen only two states are checked: a fresh profile (the "25 check answers" card) and one seeded
history. No UI or e2e test shows any of these:
- the first estimate (`stats.exam.first`) and the "range is shown from {date}" note (`stats.exam.since`);
- the gate under 300 answers with its progress bar (`stats.guess.gate`, `gateBar`), and "no group has 30 answers"
  (`stats.guess.noGroups`);
- the verdicts "too hopeful" and "too careful" rendered on the page (only the model function is tested);
- no mocks yet (`stats.plan.mockNone`), no open mistakes on Stats, no study days in 28 (`stats.practice.daysNone`);
- the error card and its Try again (`stats.error`), and the skeleton;
- "Not sure yet" and "Too few answers yet" in the topic table; the seed gives "Fairly sure" for nearly every topic.

Done means: one component test per state above, with a stubbed `getStats()` view (cheap, no replay), each asserting the
visible text in EN and one in IT; plus the error card's Try again recovering. A second seed with a short, uneven history
in the e2e would also catch the narrow-screen layout of the sparse states.

**B2 (`w7/stats`, merge order): "Worked out at your first visit today, as on Progress. It changes tomorrow."
(`stats.exam.held`) is false on this branch.** `statsSource().E` reads `derived().goal.E`, which moves with each answer
during the day. This line must not reach main before `w6/fix-1` (D-67) and the switch to `goalVerdict().E`, with
`GoalHold.E` keeping `pwLo/pwHi/passLo/passHi` (or the topic and pass ranges collapse to single points). Done means: that
switch at merge, and a test that answers after the first visit leave the Exam card's numbers and the topic ranges the
same that day, and that they change the next day. If `w7/stats` has to merge first, drop the line until then.

## Majors

**M1 (`w7/stats`): a daily snapshot can be written before the estimate exists.** `keepSnapshot` only skips `st.n === 0`.
A learner who stops the check at 10 answers and opens Today the next day gets `currentPlan()` → `derived()` → a snapshot
from 10 check answers. Once past 25, the Exam chart takes its band from that day, a band from before the "25 answers"
gate. Fix: keep no snapshot while `checkState !== 'done'` (or under the same 25 the empty card uses), with a unit test
for the partial-check day.

**M2 (`w7/back`): the spec item "the first practice Why is in the newly picked language" after an EN to IT switch has
no e2e.** Only the interface language and `html lang` are checked. Add it to `first-run-back` test 1 (one practice
answer after the check, its Why in Italian), or have the PO move the item out of D-69.

**M3 (`w7/back`): a Setup draft can be left behind for good.** From the Check intro, Indietro → Setup, change the
minutes, then the browser's Forward to `#/check` and Begin: the check runs with the old minutes (fine, nothing was
submitted), but `setupDraft` stays in settings forever, since Setup cannot be opened again once the check has started,
and it travels in every "Save a copy". Fix: clear the draft when the check begins (or whenever `checkState` leaves
`none`), and test it.

**M4 (both, merge): conflicts are with `w6/fix-3`, not between these two.** `fix-3` also adds a Check-intro link to
Setup (`first-run.check.backToSetup`, after the card) and edits Welcome, Setup and Check. Keep one link, `nav.back` above
the card as in D-69, and re-run `first-run-back` and both `language-pack` tests after that merge; they are the tests that
guard DEF-43.

## Minors

- m1 (`w7/back`): Welcome's effect moves to Setup on any version bump once `prefs.lang === busy`. When the learner picks
  the language that is already Current, an unrelated bump can open Setup before the save resolves. Harmless today (the
  value is the same), but a test pinning "Setup opens only after the save" for that case would keep it so.
- m2 (`w7/stats`, SME): the Italian privacy text says "Niente pubblicità, niente statistiche" while the new tab is
  "Statistiche". English has no clash ("no analytics" against "Stats"). The SME should pick one word, for example "niente
  analisi d'uso" in the privacy text.
- m3 (`w7/stats`): the 100 ms budget at 20,000 answers was measured only in vitest (43 to 81 ms). It still needs a run on
  the reference machine before release.
- m4 (`w7/stats`): `keepSnapshot` writes from inside `derived()` and then copies `statsDaily` back into `prefsDoc`; a
  `prefs.set` resolving in between can drop that day's key from memory (the store keeps it). Only the band point is at
  risk, never an answer. A comment, or applying the write through the same queue as `prefs.set`, would do.
- m5 (`w7/stats`): `expected()` now runs `passChance` on each of its 200 draws for every Today, Result and Progress call.
  It is cheap (one `errorDist` each), but worth one timing line in the perf test so it does not creep.

## Still open with other owners (not Tester items)

- PO: the one-step Back on the Check (to Setup, not to the language); Stats as a Progress sub-tab.
- SME (content veto): "Indietro" and "Attuale"; the pass-chance wording, the honesty lines and all Italian Stats strings;
  the how-sure thresholds; the per-rule range method; grouping guesses by the rounded value; the two topic orders; the
  missing line on how a mistake closes.
- Docs: D-69 lives on `w7/design`, D-70 on `w7/stats`. Neither number clashes on these two branches; check again against
  the `w6/fix-*` branches at merge.
